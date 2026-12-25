// Velvet & Spotlight — 🧍✨ PROCEDURAL 3D HUMAN CHARACTER MESH, UV FACE, 3D HAIR & SFW OUTFIT ENGINE
// Generates contoured anatomical 3D human figures, 3D sculpted heads with portrait-matched UV textures,
// 9 true 3D hairstyles, and 5 swappable fully-clothed SFW studio outfits for EVERY character in the cast!

import { hexToRgb, mat4 } from './velvetWebGl3d.js';

// =========================================================================
// 1. SMOOTH LOFTED ORGANIC 3D MESH GENERATORS (WITH ANALYTIC SMOOTH NORMALS)
// =========================================================================
function computeSmoothNormals(pos, idx) {
  const norm = new Float32Array(pos.length);
  for (let i = 0; i < idx.length; i += 3) {
    const ia = idx[i] * 3;
    const ib = idx[i + 1] * 3;
    const ic = idx[i + 2] * 3;
    const ax = pos[ia], ay = pos[ia + 1], az = pos[ia + 2];
    const bx = pos[ib], by = pos[ib + 1], bz = pos[ib + 2];
    const cx = pos[ic], cy = pos[ic + 1], cz = pos[ic + 2];
    const e1x = bx - ax, e1y = by - ay, e1z = bz - az;
    const e2x = cx - ax, e2y = cy - ay, e2z = cz - az;
    const nx = e1y * e2z - e1z * e2y;
    const ny = e1z * e2x - e1x * e2z;
    const nz = e1x * e2y - e1y * e2x;
    norm[ia] += nx; norm[ia + 1] += ny; norm[ia + 2] += nz;
    norm[ib] += nx; norm[ib + 1] += ny; norm[ib + 2] += nz;
    norm[ic] += nx; norm[ic + 1] += ny; norm[ic + 2] += nz;
  }
  for (let i = 0; i < norm.length; i += 3) {
    const l = Math.hypot(norm[i], norm[i + 1], norm[i + 2]) || 1;
    norm[i] /= l;
    norm[i + 1] /= l;
    norm[i + 2] /= l;
  }
  return Array.from(norm);
}

/**
 * Builds a closed high-resolution lofted 3D surface from stacked cross-section rings.
 * Each ring function evaluates (theta, v) -> { x, y, z }.
 */
function buildLoftGeom(ringCount, segs, evalRingPoint, { capBottom = true, capTop = true } = {}) {
  const pos = [];
  const uv = [];
  const idx = [];

  for (let r = 0; r <= ringCount; r++) {
    const v = r / ringCount;
    for (let s = 0; s <= segs; s++) {
      const u = s / segs;
      // theta = 0 at +Z (front center), sweeping counter-clockwise around +Y
      const theta = (u - 0.5) * Math.PI * 2;
      const pt = evalRingPoint(theta, u, v);
      pos.push(pt.x, pt.y, pt.z);
      uv.push(u, 1 - v);
    }
  }

  const stride = segs + 1;
  for (let r = 0; r < ringCount; r++) {
    for (let s = 0; s < segs; s++) {
      const a = r * stride + s;
      const b = a + 1;
      const c = (r + 1) * stride + s;
      const d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }

  if (capBottom) {
    const bCenterIdx = pos.length / 3;
    const p0 = evalRingPoint(0, 0.5, 0);
    pos.push(0, p0.y, p0.z * 0.25);
    uv.push(0.5, 1.0);
    for (let s = 0; s < segs; s++) {
      idx.push(bCenterIdx, s + 1, s);
    }
  }

  if (capTop) {
    const tCenterIdx = pos.length / 3;
    const topStart = ringCount * stride;
    const p1 = evalRingPoint(0, 0.5, 1);
    pos.push(0, p1.y, p1.z * 0.25);
    uv.push(0.5, 0.0);
    for (let s = 0; s < segs; s++) {
      idx.push(tCenterIdx, topStart + s, topStart + s + 1);
    }
  }

  const norm = computeSmoothNormals(pos, idx);
  return { pos, norm, uv, idx };
}

function gauss(x, mu, sigma) {
  const d = (x - mu) / sigma;
  return Math.exp(-0.5 * d * d);
}

// =========================================================================
// 2. ANATOMICAL HUMAN TORSO, LIMBS, SKIRT, SHOE & 3D SCULPTED HEAD MESHES
// =========================================================================
function buildAnatomicalTorsoGeom({ feminine = true, inflate = 0.0 } = {}) {
  // Local Y runs 0.0 (lower pelvis) to 0.64 (base of neck)
  const height = 0.64;
  return buildLoftGeom(26, 28, (theta, _u, v) => {
    const sinT = Math.sin(theta); // left/right (-1..1)
    const cosT = Math.cos(theta); // front (+1) / back (-1)
    const y = v * height;

    // Base elliptical width (rx) and depth (rz) along anatomical height v (0=pelvis..1=neck)
    let rx, rz, zShift = 0;
    if (feminine) {
      rx =
        0.132 +
        0.048 * gauss(v, 0.14, 0.14) - // sculpted hip curve
        0.056 * gauss(v, 0.42, 0.13) + // natural hourglass waist
        0.036 * gauss(v, 0.72, 0.15) + // ribcage & shoulder breadth
        0.022 * gauss(v, 0.87, 0.09) - // deltoid shelf
        0.102 * gauss(v, 1.0, 0.085);  // tapered collar -> neck

      rz =
        0.088 +
        0.034 * gauss(v, 0.14, 0.14) - // pelvis depth
        0.026 * gauss(v, 0.42, 0.13) + // waist depth
        0.026 * gauss(v, 0.70, 0.14) - // upper chest
        0.052 * gauss(v, 1.0, 0.085);  // neck taper

      // Natural lordosis S-curve of the spine
      zShift = 0.014 * Math.sin(v * Math.PI * 1.9 - 0.5);
    } else {
      rx =
        0.145 +
        0.018 * gauss(v, 0.15, 0.14) -
        0.024 * gauss(v, 0.38, 0.14) +
        0.068 * gauss(v, 0.78, 0.16) - // athletic V-taper shoulders
        0.112 * gauss(v, 1.0, 0.085);

      rz =
        0.098 +
        0.014 * gauss(v, 0.16, 0.14) -
        0.012 * gauss(v, 0.40, 0.14) +
        0.038 * gauss(v, 0.74, 0.15) -
        0.058 * gauss(v, 1.0, 0.085);

      zShift = 0.010 * Math.sin(v * Math.PI * 1.8 - 0.4);
    }

    // Anatomical front/back sculpting (subtle contoured chest/pectorals, glutes, spine furrow)
    let frontBump = 0;
    let backBump = 0;
    if (cosT > 0) {
      const sideTwin = Math.pow(Math.max(0, Math.cos((Math.abs(sinT) - 0.46) * 2.7)), 1.7);
      if (feminine) {
        // Contoured clothed bust silhouette (tasteful natural proportion)
        frontBump += 0.048 * gauss(v, 0.67, 0.105) * sideTwin * Math.pow(cosT, 0.8);
        // Gentle rib/sternum bridge
        frontBump += 0.012 * gauss(v, 0.68, 0.11) * Math.pow(cosT, 1.4);
        // Subtle lower abdomen contour
        frontBump += 0.010 * gauss(v, 0.24, 0.12) * Math.pow(cosT, 1.2);
      } else {
        // Sculpted athletic pectoral plates
        frontBump += 0.028 * gauss(v, 0.72, 0.10) * (0.45 + 0.55 * sideTwin) * cosT;
        frontBump += 0.010 * gauss(v, 0.42, 0.16) * cosT;
      }
    } else {
      const backCos = -cosT;
      const gluteTwin = Math.pow(Math.max(0, Math.cos((Math.abs(sinT) - 0.42) * 2.5)), 1.5);
      // Contoured lower hip / glute shape + subtle spine groove
      const gluteAmt = feminine ? 0.044 : 0.026;
      backBump += gluteAmt * gauss(v, 0.14, 0.115) * (0.35 + 0.65 * gluteTwin) * backCos;
      // Shoulder blade fullness
      backBump += 0.014 * gauss(v, 0.76, 0.12) * backCos;
      // Gentle lumbar spine crease
      backBump -= 0.008 * gauss(v, 0.44, 0.18) * Math.pow(backCos, 3.0);
    }

    const rX = Math.max(0.022, rx + inflate);
    const rZ = Math.max(0.022, rz + inflate);
    const x = sinT * rX;
    let z = cosT * rZ + zShift;
    if (cosT >= 0) z += frontBump;
    else z -= backBump;

    return { x, y, z };
  });
}

function buildSculptedLimbGeom(length, rTop, rMid, rBot, { kneeBulge = 0.006, forwardCurve = 0.0 } = {}) {
  // Local Y runs 0 (joint top) down to -length (joint bottom)
  return buildLoftGeom(14, 16, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const y = -v * length;
    const tBase =
      v < 0.5
        ? rTop + (rMid - rTop) * (v * 2)
        : rMid + (rBot - rMid) * ((v - 0.5) * 2);
    const muscle = kneeBulge * Math.sin(v * Math.PI);
    const rx = Math.max(0.014, tBase + muscle * 0.75);
    const rz = Math.max(0.014, (tBase + muscle) * 1.05);
    const zCurve = Math.sin(v * Math.PI) * forwardCurve;
    return { x: sinT * rx, y, z: cosT * rz + zCurve };
  });
}

function buildSculptedHeadGeom({ feminine = true } = {}) {
  // Centered at head center, height ~0.235m (-0.118 chin .. +0.122 crown)
  return buildLoftGeom(28, 34, (theta, _u, v) => {
    // phi from -PI/2 (chin bottom) to +PI/2 (crown top)
    const phi = (v - 0.5) * Math.PI;
    const cosP = Math.cos(phi);
    const sinP = Math.sin(phi);
    const sinT = Math.sin(theta); // left/right
    const cosT = Math.cos(theta); // front (+1) / back (-1)

    // Base human skull proportions (slightly taller & deeper than a sphere)
    let rx = (feminine ? 0.088 : 0.094) * cosP;
    let rz = (feminine ? 0.104 : 0.108) * cosP;
    let y = 0.118 * sinP;

    // Taper lower jawline gracefully toward chin (v in 0.05..0.42)
    const jawTaper = gauss(v, 0.16, 0.14);
    rx *= 1.0 - jawTaper * (feminine ? 0.24 : 0.13);
    // Elongate chin slightly downward & forward
    const chinFactor = gauss(v, 0.14, 0.08) * Math.pow(Math.max(0, cosT), 2.5);
    y -= chinFactor * 0.012;
    rz += chinFactor * 0.012;

    // Deeper back cranium (occiput)
    if (cosT < 0) {
      rz += 0.016 * gauss(v, 0.62, 0.22) * (-cosT);
    }

    // Cheekbone fullness
    if (cosT > 0) {
      const cheekSide = gauss(Math.abs(sinT), 0.58, 0.24) * gauss(v, 0.45, 0.09);
      rx += cheekSide * (feminine ? 0.0085 : 0.007);
      rz += cheekSide * 0.007;

      // Subtle brow ridge & recessed eye sockets!
      const brow = gauss(v, 0.59, 0.05) * Math.pow(cosT, 1.5);
      rz += brow * (feminine ? 0.005 : 0.009);
      const eyeSocket = gauss(Math.abs(sinT), 0.34, 0.14) * gauss(v, 0.51, 0.052) * Math.pow(cosT, 2.0);
      rz -= eyeSocket * 0.0085;

      // True 3D sculpted nose bridge & nose tip!
      const noseCenter = Math.pow(Math.max(0, cosT), 18.0);
      const noseBridge = gauss(v, 0.48, 0.07) * noseCenter;
      const noseTip = gauss(v, 0.41, 0.036) * Math.pow(Math.max(0, cosT), 26.0);
      rz += noseBridge * 0.015 + noseTip * 0.020;

      // Sculpted upper & lower lips!
      const lipWidth = gauss(Math.abs(sinT), 0.0, 0.22) * Math.pow(cosT, 4.0);
      const upperLip = gauss(v, 0.305, 0.022) * lipWidth;
      const lowerLip = gauss(v, 0.268, 0.024) * lipWidth;
      const lipPart = gauss(v, 0.287, 0.010) * lipWidth;
      rz += (upperLip * 0.0105 + lowerLip * 0.0095 - lipPart * 0.0045);
    }

    return { x: sinT * rx, y, z: cosT * rz };
  }, { capBottom: false, capTop: false });
}

function buildSkirtGeom({ length = 0.42, topRx = 0.145, topRz = 0.105, botRx = 0.245, botRz = 0.195, pleats = 10 } = {}) {
  // Local Y runs 0 (waist) down to -length (hem)
  return buildLoftGeom(14, 30, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const y = -v * length;
    const flare = Math.pow(v, 0.85);
    const pleatWave = pleats > 0 ? Math.sin(theta * pleats) * 0.009 * flare : 0;
    const rx = topRx + (botRx - topRx) * flare + pleatWave;
    const rz = topRz + (botRz - topRz) * flare + pleatWave;
    return { x: sinT * rx, y, z: cosT * rz };
  }, { capBottom: false, capTop: true });
}

function buildSculptedShoeGeom() {
  return buildLoftGeom(10, 14, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    // v=0 heel, v=1 toe
    const z = -0.055 + v * 0.21;
    const halfW = 0.044 * (0.78 + 0.32 * Math.sin(v * Math.PI * 0.85)) * (1 - 0.32 * Math.pow(v, 3));
    const topH = 0.058 * (1 - 0.58 * Math.pow(v, 1.35));
    const y = cosT >= 0 ? cosT * topH : Math.max(-0.012, cosT * 0.012);
    return { x: sinT * halfW, y: y + 0.012, z };
  });
}

function buildHairCapGeom() {
  // Sculpted outer hair shell wrapping crown, sides & back of head (never covering the face!)
  return buildLoftGeom(18, 28, (theta, _u, v) => {
    const phi = -0.22 + v * (Math.PI * 0.5 + 0.22);
    const cosP = Math.cos(phi);
    const sinP = Math.sin(phi);
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);

    let rBase = 0.114;
    // Carve open forehead/face window cleanly on front (+Z)
    if (cosT > 0.15) {
      const faceCut = Math.max(0, 1 - v * 1.45) * Math.pow(cosT, 1.4);
      rBase -= faceCut * 0.022;
    }
    // Fuller volume on back & crown
    const backVol = cosT < 0 ? (-cosT) * 0.018 * (1 - v * 0.35) : 0;
    const wave = Math.sin(theta * 9 + v * 5) * 0.003;
    const rx = (rBase * 0.90 + wave) * cosP;
    const rz = (rBase * 1.05 + backVol + wave) * cosP;
    const y = 0.128 * sinP + 0.008;
    return { x: sinT * rx, y, z: cosT * rz };
  }, { capBottom: false, capTop: true });
}

function buildHairStrandGeom({ length = 0.36, width = 0.068, thickness = 0.026, waveAmp = 0.018, waveFreq = 7.0, curveBack = -0.04 } = {}) {
  // Curved sculpted ribbon-lock hanging from (0,0,0) down to y=-length
  return buildLoftGeom(14, 12, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const taper = Math.sin(Math.pow(v, 0.72) * Math.PI * 0.92 + 0.18);
    const w = width * Math.max(0.18, taper);
    const th = thickness * Math.max(0.22, taper);
    const y = -v * length;
    const zWave = Math.sin(v * waveFreq) * waveAmp * v + v * v * curveBack;
    const xWave = Math.cos(v * waveFreq * 0.7) * waveAmp * 0.55 * v;
    return { x: sinT * w + xWave, y, z: cosT * th + zWave };
  });
}

function buildBraidGeom(length = 0.36) {
  return buildLoftGeom(20, 12, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const plait = 1 + 0.24 * Math.sin(v * Math.PI * 14);
    const taper = 1 - 0.45 * Math.pow(v, 1.8);
    const r = 0.024 * plait * taper;
    const y = -v * length;
    const zig = Math.sin(v * Math.PI * 14) * 0.006 * taper;
    return { x: sinT * r + zig, y, z: cosT * r };
  });
}

function buildTuftedCushionGeom(w = 1.0, h = 0.35, d = 0.8) {
  // Smooth rounded tufted leather/velvet cushion for the studio couch!
  return buildLoftGeom(14, 24, (theta, _u, v) => {
    const phi = (v - 0.5) * Math.PI;
    const cosP = Math.cos(phi);
    const sinP = Math.sin(phi);
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    // Superellipsoid pillow shape
    const sgn = (n) => (n < 0 ? -1 : 1);
    const sx = sgn(sinT) * Math.pow(Math.abs(sinT), 0.55) * Math.pow(Math.max(0.0001, cosP), 0.55);
    const sz = sgn(cosT) * Math.pow(Math.abs(cosT), 0.55) * Math.pow(Math.max(0.0001, cosP), 0.55);
    const sy = sgn(sinP) * Math.pow(Math.abs(sinP), 0.58);
    // Subtle tufted dimples on top face
    const tuft = sinP > 0.3 ? -0.018 * Math.pow(Math.sin(sx * Math.PI * 2) * Math.cos(sz * Math.PI * 1.5), 2) : 0;
    return { x: sx * (w * 0.5), y: sy * (h * 0.5) + tuft, z: sz * (d * 0.5) };
  }, { capBottom: false, capTop: false });
}

// Upload shared high-res character & studio furniture meshes once per WebGL engine!
export function ensureCharacter3dMeshes(engine) {
  if (engine._char3dMeshes) return engine._char3dMeshes;
  const m = {
    torsoF: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0 })),
    torsoM: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: false, inflate: 0 })),
    topF: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0.015 })),
    topM: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: false, inflate: 0.017 })),
    jacketF: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0.027 })),
    jacketM: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: false, inflate: 0.030 })),
    headF: engine.uploadMesh(buildSculptedHeadGeom({ feminine: true })),
    headM: engine.uploadMesh(buildSculptedHeadGeom({ feminine: false })),
    neck: engine.uploadMesh(buildSculptedLimbGeom(0.11, 0.048, 0.046, 0.055, { kneeBulge: 0.0 })),
    upperArmF: engine.uploadMesh(buildSculptedLimbGeom(0.28, 0.046, 0.040, 0.035, { kneeBulge: 0.005 })),
    upperArmM: engine.uploadMesh(buildSculptedLimbGeom(0.30, 0.058, 0.052, 0.043, { kneeBulge: 0.008 })),
    forearmF: engine.uploadMesh(buildSculptedLimbGeom(0.26, 0.036, 0.031, 0.023, { kneeBulge: 0.004 })),
    forearmM: engine.uploadMesh(buildSculptedLimbGeom(0.28, 0.045, 0.039, 0.028, { kneeBulge: 0.006 })),
    thighF: engine.uploadMesh(buildSculptedLimbGeom(0.43, 0.088, 0.072, 0.054, { kneeBulge: 0.009, forwardCurve: 0.010 })),
    thighM: engine.uploadMesh(buildSculptedLimbGeom(0.44, 0.092, 0.078, 0.058, { kneeBulge: 0.010, forwardCurve: 0.009 })),
    calfF: engine.uploadMesh(buildSculptedLimbGeom(0.42, 0.054, 0.052, 0.033, { kneeBulge: 0.008, forwardCurve: -0.010 })),
    calfM: engine.uploadMesh(buildSculptedLimbGeom(0.43, 0.058, 0.058, 0.038, { kneeBulge: 0.009, forwardCurve: -0.009 })),
    skirtMini: engine.uploadMesh(buildSkirtGeom({ length: 0.34, topRx: 0.155, topRz: 0.118, botRx: 0.215, botRz: 0.175, pleats: 12 })),
    skirtGown: engine.uploadMesh(buildSkirtGeom({ length: 0.78, topRx: 0.155, topRz: 0.118, botRx: 0.31, botRz: 0.26, pleats: 8 })),
    shoe: engine.uploadMesh(buildSculptedShoeGeom()),
    hairCap: engine.uploadMesh(buildHairCapGeom()),
    hairLong: engine.uploadMesh(buildHairStrandGeom({ length: 0.42, width: 0.074, thickness: 0.028, waveAmp: 0.022, waveFreq: 7.5, curveBack: -0.035 })),
    hairMed: engine.uploadMesh(buildHairStrandGeom({ length: 0.24, width: 0.064, thickness: 0.025, waveAmp: 0.014, waveFreq: 6.0, curveBack: -0.02 })),
    hairBang: engine.uploadMesh(buildHairStrandGeom({ length: 0.14, width: 0.048, thickness: 0.018, waveAmp: 0.010, waveFreq: 4.5, curveBack: 0.025 })),
    hairBraid: engine.uploadMesh(buildBraidGeom(0.38)),
    cushion: engine.uploadMesh(buildTuftedCushionGeom(1.0, 0.34, 0.82))
  };
  engine._char3dMeshes = m;
  return m;
}

// =========================================================================
// 3. CHARACTER APPEARANCE PROFILE + PORTRAIT PIXEL SAMPLING + UV TEXTURES
// =========================================================================
export const STUDIO_SFW_OUTFITS = [
  { id: 'signature', icon: '✨', label: 'Signature Stage', desc: 'Tailored studio outfit matched to character preview palette' },
  { id: 'gala', icon: '🌟', label: 'Red Carpet Gala', desc: 'Floor-length evening gown or velvet tuxedo' },
  { id: 'street', icon: '🎧', label: 'Rehearsal Street', desc: 'Studio jacket, tee & tailored rehearsal trousers/skirt' },
  { id: 'athleisure', icon: '🏃', label: 'Studio Athleisure', desc: 'Fitted zip warm-up top & choreography leggings/joggers' },
  { id: 'lounge', icon: '☕', label: 'Cozy Loungewear', desc: 'Soft knit sweater & relaxed studio loungewear' }
];

export const STUDIO_HAIRSTYLES = [
  { id: 'auto', label: 'Auto (Portrait Style)' },
  { id: 'long_wavy', label: 'Long Wavy' },
  { id: 'high_bun', label: 'High Bun' },
  { id: 'twin_braids', label: 'Twin Braids' },
  { id: 'ponytail', label: 'Ponytail' },
  { id: 'twintails', label: 'Twin-Tails' },
  { id: 'sleek_bob', label: 'Sleek Bob' },
  { id: 'curly_voluminous', label: 'Voluminous Curls' },
  { id: 'goth_bangs', label: 'Layered Bangs' },
  { id: 'short_styled', label: 'Short Styled' }
];

function hashStr(s = '') {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function rgbArrToCss(rgb) {
  const r = Math.round(Math.max(0, Math.min(255, rgb[0] * 255)));
  const g = Math.round(Math.max(0, Math.min(255, rgb[1] * 255)));
  const b = Math.round(Math.max(0, Math.min(255, rgb[2] * 255)));
  return `rgb(${r},${g},${b})`;
}

function inferCharacterDefaults(charDef) {
  const txt = `${charDef?.name || ''} ${charDef?.origin || ''} ${charDef?.continent || ''} ${charDef?.archetype || ''} ${charDef?.role || ''} ${charDef?.bio || ''} ${charDef?.tagline || ''}`.toLowerCase();
  const h = hashStr(charDef?.id || charDef?.name || 'star');
  const isFemale = String(charDef?.gender || 'female').toLowerCase() !== 'male';

  // Regional & trait-respectful natural skin baseline (further refined live when portrait loads!)
  let skin = [0.89, 0.72, 0.60];
  if (/(nigeria|kenya|ghana|ethiopia|senegal|south africa|cameroon|uganda|jamaica|haiti|black|afro|african|wakanda|storm|shuri)/i.test(txt)) {
    const shades = [[0.42, 0.27, 0.19], [0.50, 0.33, 0.23], [0.36, 0.23, 0.16]];
    skin = shades[h % shades.length];
  } else if (/(india|pakistan|sri lanka|bangladesh|nepal|tamil|mumbai|delhi)/i.test(txt)) {
    const shades = [[0.68, 0.48, 0.35], [0.62, 0.43, 0.31]];
    skin = shades[h % shades.length];
  } else if (/(philippines|filipino|iloilo|ilonggo|manila|vietnam|thailand|indonesia|malaysia|singapore|brazil|mexico|colombia|latina|spain|italy|greece|morocco|egypt|arab|turkey)/i.test(txt)) {
    const shades = [[0.82, 0.62, 0.48], [0.76, 0.56, 0.42], [0.85, 0.66, 0.52]];
    skin = shades[h % shades.length];
  } else if (/(japan|korea|china|taiwan|tokyo|seoul|shanghai|asian)/i.test(txt)) {
    const shades = [[0.92, 0.79, 0.69], [0.89, 0.75, 0.64]];
    skin = shades[h % shades.length];
  } else if (/(goth|vampire|undead|luna|raven|night)/i.test(txt)) {
    skin = [0.91, 0.83, 0.79];
  } else {
    const shades = [[0.92, 0.76, 0.66], [0.88, 0.71, 0.59], [0.94, 0.80, 0.71]];
    skin = shades[h % shades.length];
  }

  // Hair color inference
  let hair = [0.14, 0.10, 0.09];
  if (/(blonde|supergirl|golden hair|nordic|sweden|norway|barbie)/i.test(txt)) hair = [0.84, 0.70, 0.38];
  else if (/(redhead|ginger|crimson hair|widow|batgirl|barbara|jean grey|wanda|poison ivy|scarlet)/i.test(txt)) hair = [0.66, 0.20, 0.14];
  else if (/(silver|white hair|platinum|storm|snow|frost|watcher)/i.test(txt)) hair = [0.84, 0.86, 0.92];
  else if (/(pink|pastel|harley|idol|kawaii|cosplay)/i.test(txt)) hair = [0.88, 0.38, 0.64];
  else if (/(blue hair|cyber|neon|jinx|vi|arcane)/i.test(txt)) hair = [0.22, 0.46, 0.86];
  else if (/(purple|violet|raven|amethyst)/i.test(txt)) hair = [0.42, 0.20, 0.62];
  else if (/(brown|brunette|chestnut|warm)/i.test(txt)) hair = [0.30, 0.19, 0.13];
  else {
    const hairs = [[0.11, 0.09, 0.09], [0.26, 0.16, 0.11], [0.38, 0.24, 0.15], [0.16, 0.11, 0.10]];
    hair = hairs[h % hairs.length];
  }

  // Hairstyle inference
  let hairstyle = isFemale ? 'long_wavy' : 'short_styled';
  if (!isFemale) {
    hairstyle = /(metal|rock|samurai|long hair|wizard|thor|dracula)/i.test(txt) ? 'long_wavy' : 'short_styled';
  } else if (/(bun|ballet|classic|librarian|nurse|teacher|executive|ceo)/i.test(txt)) {
    hairstyle = 'high_bun';
  } else if (/(braid|viking|nordic|folklore|warrior|archer)/i.test(txt)) {
    hairstyle = 'twin_braids';
  } else if (/(harley|twintail|cosplay|anime|idol|gamer|kawaii)/i.test(txt)) {
    hairstyle = 'twintails';
  } else if (/(ponytail|athlete|sport|runner|trainer|agent|widow|soldier)/i.test(txt)) {
    hairstyle = 'ponytail';
  } else if (/(bob|noir|paris|french|cyber|velvet|jazz)/i.test(txt)) {
    hairstyle = 'sleek_bob';
  } else if (/(afro|curly|curls|jamaica|nigeria|kenya|brazil|samba|disco)/i.test(txt)) {
    hairstyle = 'curly_voluminous';
  } else if (/(goth|metal|punk|emo|dark|witch|sorceress|raven)/i.test(txt)) {
    hairstyle = 'goth_bangs';
  } else {
    const fStyles = ['long_wavy', 'high_bun', 'ponytail', 'sleek_bob', 'twin_braids', 'twintails'];
    hairstyle = fStyles[h % fStyles.length];
  }

  // Eye & lip colors
  const eyes = [
    [0.24, 0.16, 0.11],
    [0.18, 0.42, 0.66],
    [0.18, 0.48, 0.34],
    [0.42, 0.28, 0.14],
    [0.46, 0.24, 0.64]
  ][h % 5];
  const lip = isFemale ? [0.76, 0.34, 0.40] : [skin[0] * 0.84, skin[1] * 0.74, skin[2] * 0.72];

  // Signature outfit colors from character accent + tasteful complement
  const acc = hexToRgb(charDef?.accent || '#f0b85b', 1).slice(0, 3);
  const darkBase = [0.12 + (h % 5) * 0.03, 0.11 + ((h >> 3) % 4) * 0.03, 0.18 + ((h >> 6) % 5) * 0.04];

  return {
    isFemale,
    skin,
    hair,
    eyes,
    lip,
    hairstyle,
    outfitPrimary: acc,
    outfitSecondary: darkBase,
    outfitTrim: [0.95, 0.84, 0.48],
    usesSkirt: isFemale && (h % 3 !== 0),
    glasses: /(nerd|glasses|scientist|professor|coder|librarian|oracle|barbara)/i.test(txt)
  };
}

/**
 * Samples median skin tone, hair color, and garment color from the character's preview portrait image.
 */
function samplePortraitColors(img, fallback) {
  try {
    const sw = 96;
    const sh = 96;
    const c = document.createElement('canvas');
    c.width = sw;
    c.height = sh;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0, sw, sh);
    const data = g.getImageData(0, 0, sw, sh).data;

    const avgBox = (x0, y0, x1, y1, filterFn = null) => {
      let r = 0, gr = 0, b = 0, n = 0;
      for (let y = Math.floor(y0 * sh); y < Math.floor(y1 * sh); y++) {
        for (let x = Math.floor(x0 * sw); x < Math.floor(x1 * sw); x++) {
          const i = (y * sw + x) * 4;
          const pr = data[i] / 255, pg = data[i + 1] / 255, pb = data[i + 2] / 255;
          if (filterFn && !filterFn(pr, pg, pb)) continue;
          r += pr; gr += pg; b += pb; n++;
        }
      }
      return n >= 12 ? [r / n, gr / n, b / n] : null;
    };

    // Skin check: warm human skin chromaticity (R >= G >= B*0.85, moderate luma)
    const isSkinPx = (r, gr, b) => {
      const luma = r * 0.3 + gr * 0.59 + b * 0.11;
      return luma > 0.18 && luma < 0.94 && r >= gr * 0.96 && r >= b * 1.04 && (r - b) < 0.45;
    };

    const sampledSkin = avgBox(0.36, 0.28, 0.64, 0.52, isSkinPx);
    const sampledHair = avgBox(0.28, 0.07, 0.72, 0.24, (r, gr, b) => (r + gr + b) > 0.12 && (r + gr + b) < 2.85);
    const sampledOutfit = avgBox(0.26, 0.68, 0.74, 0.94, (r, gr, b) => (r + gr + b) > 0.10);

    const mix = (a, b, t) => [a[0] * (1 - t) + b[0] * t, a[1] * (1 - t) + b[1] * t, a[2] * (1 - t) + b[2] * t];
    return {
      skin: sampledSkin ? mix(fallback.skin, sampledSkin, 0.78) : fallback.skin,
      hair: sampledHair ? mix(fallback.hair, sampledHair, 0.72) : fallback.hair,
      outfitPrimary: sampledOutfit ? mix(fallback.outfitPrimary, sampledOutfit, 0.74) : fallback.outfitPrimary
    };
  } catch {
    return null;
  }
}

/**
 * Generates a cohesive 512x512 UV-mapped 3D Head & Face Texture!
 * Uses smooth skin base + anatomical shading + sculpted eyes/brows/lips AND seamlessly blends
 * the character's preview portrait facial features onto the 3D UV face region (no flat cutout!).
 */
function buildHeadFaceUvCanvas(profile, portraitImg = null) {
  const W = 512;
  const H = 512;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');

  const sk = profile.skin;
  const skDark = [sk[0] * 0.78, sk[1] * 0.74, sk[2] * 0.72];
  const skHi = [Math.min(1, sk[0] * 1.12), Math.min(1, sk[1] * 1.10), Math.min(1, sk[2] * 1.08)];

  // 1. Seamless full-head skin gradient (crown to chin + soft back-of-head AO)
  const baseGrad = g.createLinearGradient(0, 0, 0, H);
  baseGrad.addColorStop(0.0, rgbArrToCss(skDark));
  baseGrad.addColorStop(0.28, rgbArrToCss(skHi));
  baseGrad.addColorStop(0.68, rgbArrToCss(sk));
  baseGrad.addColorStop(1.0, rgbArrToCss(skDark));
  g.fillStyle = baseGrad;
  g.fillRect(0, 0, W, H);

  // Subtle pore / skin-grain micro texture so head looks organic, never plastic!
  for (let i = 0; i < 2400; i++) {
    const px = ((i * 73) % W);
    const py = ((i * 197 + ((i >> 4) * 31)) % H);
    g.fillStyle = i % 2 === 0 ? 'rgba(255,245,235,0.032)' : 'rgba(60,30,20,0.032)';
    g.fillRect(px, py, 2, 2);
  }

  // Warm rosy cheek subsurface glow (centered around face u=0.5)
  const drawGlow = (cx, cy, rad, col) => {
    const rg = g.createRadialGradient(cx, cy, 2, cx, cy, rad);
    rg.addColorStop(0, col);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg;
    g.beginPath();
    g.arc(cx, cy, rad, 0, Math.PI * 2);
    g.fill();
  };
  drawGlow(214, 286, 36, profile.isFemale ? 'rgba(232,110,125,0.22)' : 'rgba(210,115,100,0.12)');
  drawGlow(298, 286, 36, profile.isFemale ? 'rgba(232,110,125,0.22)' : 'rgba(210,115,100,0.12)');
  // Nose bridge highlight & under-nose soft shadow
  drawGlow(256, 274, 18, 'rgba(255,248,240,0.20)');
  drawGlow(256, 314, 15, 'rgba(65,35,28,0.16)');

  // 2. If portrait image loaded, seamlessly project & feather its face region into the 3D UV face oval!
  let projectedPortrait = false;
  if (portraitImg && portraitImg.complete && portraitImg.naturalWidth > 32) {
    try {
      const iw = portraitImg.naturalWidth;
      const ih = portraitImg.naturalHeight;
      // Crop portrait's face zone cleanly onto an offscreen oval with wide feathered alpha edge
      const tmp = document.createElement('canvas');
      tmp.width = 256;
      tmp.height = 256;
      const tg = tmp.getContext('2d');
      // Portrait faces in studio photos sit roughly at center-X, upper-middle Y (0.14..0.64)
      const sx = iw * 0.24;
      const sy = ih * 0.13;
      const sw = iw * 0.52;
      const sh = ih * 0.48;
      tg.drawImage(portraitImg, sx, sy, sw, sh, 0, 0, 256, 256);

      // Soft feathered elliptical alpha mask so portrait blends organically into the 3D skin UV!
      tg.globalCompositeOperation = 'destination-in';
      const mask = tg.createRadialGradient(128, 132, 42, 128, 132, 118);
      mask.addColorStop(0.0, 'rgba(0,0,0,0.92)');
      mask.addColorStop(0.55, 'rgba(0,0,0,0.78)');
      mask.addColorStop(0.82, 'rgba(0,0,0,0.28)');
      mask.addColorStop(1.0, 'rgba(0,0,0,0.0)');
      tg.fillStyle = mask;
      tg.fillRect(0, 0, 256, 256);

      g.save();
      g.globalAlpha = 0.86;
      g.drawImage(tmp, 256 - 92, 158, 184, 212);
      g.restore();
      projectedPortrait = true;
    } catch {
      projectedPortrait = false;
    }
  }

  // 3. Crisp sculpted anatomical eye, brow & lip details (full strength if procedural, subtle enhancement over portrait!)
  const detailAlpha = projectedPortrait ? 0.32 : 0.96;
  g.save();
  g.globalAlpha = detailAlpha;

  // Eyebrows matching hair color
  g.strokeStyle = rgbArrToCss([profile.hair[0] * 0.72, profile.hair[1] * 0.72, profile.hair[2] * 0.72]);
  g.lineWidth = profile.isFemale ? 5.0 : 6.5;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(192, 224);
  g.quadraticCurveTo(214, 212, 236, 222);
  g.moveTo(276, 222);
  g.quadraticCurveTo(298, 212, 320, 224);
  g.stroke();

  // Left & Right Eyes (sclera, colored iris, pupil, specular catchlight, lash line!)
  [215, 297].forEach((ex) => {
    // Upper eyelid shadow
    g.fillStyle = 'rgba(42,24,22,0.38)';
    g.beginPath();
    g.ellipse(ex, 248, 20, 12, 0, 0, Math.PI * 2);
    g.fill();
    // Sclera
    g.fillStyle = '#f8fafc';
    g.beginPath();
    g.ellipse(ex, 250, 17, 9.5, 0, 0, Math.PI * 2);
    g.fill();
    // Colored iris
    g.fillStyle = rgbArrToCss(profile.eyes);
    g.beginPath();
    g.arc(ex, 250, 7.6, 0, Math.PI * 2);
    g.fill();
    // Pupil
    g.fillStyle = '#090d16';
    g.beginPath();
    g.arc(ex, 250, 3.8, 0, Math.PI * 2);
    g.fill();
    // Crisp studio spotlight catchlight
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(ex - 2.6, 247.5, 2.2, 0, Math.PI * 2);
    g.fill();
    // Upper lash line
    g.strokeStyle = '#18121a';
    g.lineWidth = profile.isFemale ? 3.8 : 2.6;
    g.beginPath();
    g.moveTo(ex - 18, 249);
    g.quadraticCurveTo(ex, 238, ex + 18, 249);
    g.stroke();
  });

  // Subtle nose nostrils & tip
  g.fillStyle = 'rgba(72,38,32,0.34)';
  g.beginPath();
  g.ellipse(249, 305, 4.2, 2.4, 0.25, 0, Math.PI * 2);
  g.ellipse(263, 305, 4.2, 2.4, -0.25, 0, Math.PI * 2);
  g.fill();

  // Sculpted lips with subtle Cupid's bow & glossy highlight
  g.fillStyle = rgbArrToCss(profile.lip);
  g.beginPath();
  g.moveTo(230, 344);
  g.quadraticCurveTo(244, 333, 256, 338);
  g.quadraticCurveTo(268, 333, 282, 344);
  g.quadraticCurveTo(256, 360, 230, 344);
  g.closePath();
  g.fill();
  g.strokeStyle = 'rgba(55,18,24,0.45)';
  g.lineWidth = 1.8;
  g.beginPath();
  g.moveTo(232, 344);
  g.quadraticCurveTo(256, 348, 280, 344);
  g.stroke();
  g.fillStyle = 'rgba(255,240,245,0.38)';
  g.beginPath();
  g.ellipse(256, 349, 10, 2.5, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();

  // Hairline crown tint at very top & back of UV so scalp meets 3D hair seamlessly!
  const hairTop = g.createLinearGradient(0, 0, 0, 148);
  hairTop.addColorStop(0.0, rgbArrToCss(profile.hair));
  hairTop.addColorStop(0.55, rgbArrToCss(profile.hair));
  hairTop.addColorStop(1.0, 'rgba(0,0,0,0)');
  g.fillStyle = hairTop;
  g.fillRect(0, 0, W, 148);

  return c;
}

/**
 * Generates an anisotropic silky 3D hair strand UV texture!
 */
export function buildHairStrandTextureCanvas(hairRgb) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = rgbArrToCss(hairRgb);
  g.fillRect(0, 0, 256, 256);

  for (let x = 0; x < 256; x += 2) {
    const t = Math.sin(x * 0.37) * 0.5 + 0.5;
    g.fillStyle = t > 0.5
      ? `rgba(255,255,255,${0.05 + t * 0.10})`
      : `rgba(0,0,0,${0.06 + (1 - t) * 0.14})`;
    g.fillRect(x, 0, 2, 256);
  }
  // Anisotropic specular sheen ribbon across mid-hair
  const sheen = g.createLinearGradient(0, 56, 0, 145);
  sheen.addColorStop(0.0, 'rgba(255,255,255,0)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0.22)');
  sheen.addColorStop(1.0, 'rgba(255,255,255,0)');
  g.fillStyle = sheen;
  g.fillRect(0, 56, 256, 89);
  return c;
}

/**
 * Generates a woven fabric UV texture (twill, satin, denim, athletic mesh, or cozy knit).
 */
export function buildFabricTextureCanvas(baseRgb, style = 'signature', trimRgb = [0.95, 0.84, 0.48]) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = rgbArrToCss(baseRgb);
  g.fillRect(0, 0, 256, 256);

  if (style === 'gala') {
    // Silky vertical satin folds & soft gold hem trim
    const grad = g.createLinearGradient(0, 0, 256, 0);
    for (let i = 0; i <= 8; i++) {
      grad.addColorStop(i / 8, i % 2 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.14)');
    }
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = rgbArrToCss(trimRgb);
    g.fillRect(0, 236, 256, 8);
  } else if (style === 'lounge') {
    // Cozy ribbed knit sweater texture
    for (let x = 0; x < 256; x += 6) {
      g.fillStyle = 'rgba(255,255,255,0.09)';
      g.fillRect(x, 0, 2, 256);
      g.fillStyle = 'rgba(0,0,0,0.11)';
      g.fillRect(x + 3, 0, 2, 256);
    }
    for (let y = 0; y < 256; y += 8) {
      g.fillStyle = 'rgba(255,255,255,0.05)';
      g.fillRect(0, y, 256, 2);
    }
  } else if (style === 'athleisure') {
    // Perforated breathable performance weave + racing stripe
    for (let y = 0; y < 256; y += 6) {
      for (let x = 0; x < 256; x += 6) {
        g.fillStyle = 'rgba(0,0,0,0.12)';
        g.fillRect(x, y, 2, 2);
      }
    }
    g.fillStyle = 'rgba(255,255,255,0.85)';
    g.fillRect(122, 0, 12, 256);
  } else {
    // Tailored fine suiting twill + subtle seam accent
    for (let y = 0; y < 256; y += 4) {
      g.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)';
      g.fillRect(0, y, 256, 2);
    }
    for (let x = 0; x < 256; x += 4) {
      g.fillStyle = x % 8 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)';
      g.fillRect(x, 0, 2, 256);
    }
    g.fillStyle = rgbArrToCss(trimRgb);
    g.fillRect(0, 240, 256, 5);
  }
  return c;
}

// =========================================================================
// 4. CHARACTER 3D RIG MANAGER (CACHES PORTRAIT-MATCHED TEXTURES PER ENGINE)
// =========================================================================
export function createCharacter3dProfile(engine, charDef) {
  const defaults = inferCharacterDefaults(charDef);
  const keyBase = `c3d_${charDef?.id || 'star'}_${Math.floor(Math.random() * 1e6)}`;
  const profile = {
    ...defaults,
    charId: charDef?.id || 'star',
    name: charDef?.name || 'Star',
    portrait: charDef?.portrait || '',
    faceTexKey: `${keyBase}_face`,
    hairTexKey: `${keyBase}_hair`,
    fabricTexKeys: {},
    portraitLoaded: false
  };

  const uploadTextures = (imgEl = null) => {
    if (engine._disposed) return;
    try {
      const faceCanvas = buildHeadFaceUvCanvas(profile, imgEl);
      engine.uploadCanvasTexture(profile.faceTexKey, faceCanvas, { repeat: false });
      const hairCanvas = buildHairStrandTextureCanvas(profile.hair);
      engine.uploadCanvasTexture(profile.hairTexKey, hairCanvas, { repeat: true });
      STUDIO_SFW_OUTFITS.forEach((o) => {
        const colors = getOutfitPalette(profile, o.id);
        const fKey = `${keyBase}_fab_${o.id}`;
        engine.uploadCanvasTexture(fKey, buildFabricTextureCanvas(colors.top, o.id, colors.trim), { repeat: true });
        profile.fabricTexKeys[o.id] = fKey;
      });
    } catch {
      // Ignore if context lost during modal teardown
    }
  };

  // Immediate procedural UV upload so Frame 1 already looks crisp & detailed!
  uploadTextures(null);

  // Async portrait load -> samples real portrait skin/hair/outfit colors & blends facial features onto 3D UV head!
  if (profile.portrait && typeof Image !== 'undefined') {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (engine._disposed) return;
      const sampled = samplePortraitColors(img, profile);
      if (sampled) {
        profile.skin = sampled.skin;
        profile.hair = sampled.hair;
        profile.outfitPrimary = sampled.outfitPrimary;
      }
      profile.portraitLoaded = true;
      uploadTextures(img);
    };
    img.src = profile.portrait;
  }

  return profile;
}

function getOutfitPalette(profile, outfitId = 'signature') {
  const p = profile.outfitPrimary;
  const s = profile.outfitSecondary;
  const trim = profile.outfitTrim;
  if (outfitId === 'gala') {
    return profile.isFemale
      ? { top: [p[0] * 0.92 + 0.08, p[1] * 0.45, p[2] * 0.55 + 0.08], bottom: [p[0] * 0.88 + 0.06, p[1] * 0.40, p[2] * 0.50 + 0.06], jacket: null, shoes: [0.85, 0.72, 0.36], trim: [0.98, 0.88, 0.52], skirt: 'gown', roughness: 0.28 }
      : { top: [0.95, 0.96, 0.98], bottom: [0.09, 0.10, 0.14], jacket: [0.11, 0.12, 0.18], shoes: [0.08, 0.08, 0.10], trim: [0.95, 0.82, 0.42], skirt: null, roughness: 0.38 };
  }
  if (outfitId === 'street') {
    return {
      top: [0.94, 0.94, 0.96],
      bottom: [0.16, 0.26, 0.44],
      jacket: [p[0] * 0.85, p[1] * 0.85, p[2] * 0.85],
      shoes: [0.92, 0.93, 0.95],
      trim: [0.95, 0.82, 0.42],
      skirt: profile.isFemale && profile.usesSkirt ? 'mini' : null,
      roughness: 0.68
    };
  }
  if (outfitId === 'athleisure') {
    return {
      top: [p[0] * 0.9 + 0.08, p[1] * 0.9 + 0.08, p[2] * 0.9 + 0.08],
      bottom: [0.13, 0.14, 0.19],
      jacket: null,
      shoes: [0.95, 0.96, 0.98],
      trim: [0.45, 0.88, 0.98],
      skirt: null,
      roughness: 0.54
    };
  }
  if (outfitId === 'lounge') {
    return {
      top: [0.86, 0.78, 0.72],
      bottom: [0.24, 0.21, 0.28],
      jacket: null,
      shoes: [0.32, 0.24, 0.22],
      trim: [0.96, 0.90, 0.82],
      skirt: null,
      roughness: 0.82
    };
  }
  // Default: Signature Stage Outfit tailored from preview portrait!
  return {
    top: p,
    bottom: s,
    jacket: profile.isFemale ? null : [s[0] * 1.15, s[1] * 1.15, s[2] * 1.15],
    shoes: [0.12, 0.10, 0.14],
    trim,
    skirt: profile.usesSkirt ? 'mini' : null,
    roughness: 0.52
  };
}

// =========================================================================
// 5. DRAW ARTICULATED ANATOMICAL 3D CHARACTER (BODY + UV HEAD + 3D HAIR + SFW OUTFIT!)
// =========================================================================
const _mRoot = mat4.create();
const _mTorso = mat4.create();
const _mHead = mat4.create();
const _mJoint = mat4.create();
const _mJoint2 = mat4.create();
const _mTmp = mat4.create();

function mulTRS(out, parent, tx, ty, tz, rx, ry, rz, sx = 1, sy = 1, sz = 1) {
  mat4.fromTRS(_mTmp, tx, ty, tz, rx, ry, rz, sx, sy, sz);
  mat4.multiply(out, parent, _mTmp);
  return out;
}

export function drawDetailedCharacter3D(engine, profile, {
  x = 0,
  y = 0,
  z = 0,
  yaw = 0,
  time = 0,
  walkPhase = 0,
  speedRatio = 0,
  pose = 'standing', // 'standing' | 'seated' | 'spotlight' | 'wave' | 'confident' | 'rehearse'
  outfitId = 'signature',
  hairOverride = 'auto',
  speaking = false,
  selected = false,
  scale = 1.0
} = {}) {
  const M = ensureCharacter3dMeshes(engine);
  const fem = Boolean(profile.isFemale);
  const s = scale * (fem ? 0.96 : 1.03);
  const pal = getOutfitPalette(profile, outfitId);
  const hairStyle = hairOverride && hairOverride !== 'auto' ? hairOverride : profile.hairstyle;

  const skinCol = [profile.skin[0], profile.skin[1], profile.skin[2], 1];
  const hairCol = [profile.hair[0], profile.hair[1], profile.hair[2], 1];
  const topCol = [pal.top[0], pal.top[1], pal.top[2], 1];
  const botCol = [pal.bottom[0], pal.bottom[1], pal.bottom[2], 1];
  const shoeCol = [pal.shoes[0], pal.shoes[1], pal.shoes[2], 1];
  const trimCol = [pal.trim[0], pal.trim[1], pal.trim[2], 1];
  const fabTex = profile.fabricTexKeys?.[outfitId] || null;

  const isSeated = pose === 'seated' && speedRatio < 0.08;
  const breath = Math.sin(time * 2.1 + (profile.charId.length || 1)) * 0.008;
  const stride = Math.sin(walkPhase) * Math.min(1, speedRatio);
  const walkBob = Math.abs(Math.cos(walkPhase)) * Math.min(1, speedRatio) * 0.045;

  // Ground contact soft shadow + selection spotlight ring!
  engine.drawPart('plane', x, 0.022, z, 0, 0, 0, 1.05 * s, 1, 1.05 * s, {
    color: [0.02, 0.015, 0.03, 0.52],
    roughness: 1.0,
    alphaMask: 1.0
  });
  if (selected) {
    const pulse = 1.08 + Math.sin(time * 4.5) * 0.07;
    engine.drawPart('plane', x, 0.028, z, 0, time * 0.8, 0, 1.25 * s * pulse, 1, 1.25 * s * pulse, {
      color: [0.98, 0.82, 0.32, 0.82],
      emissive: 1.25,
      alphaMask: 2.0
    });
  }

  // Pelvis root height (standing: legs 0.43+0.42+0.06 = 0.91m; seated on couch: ~0.50m)
  const pelvisY = isSeated ? 0.50 : 0.89 + walkBob;
  const rootPitch = isSeated ? -0.07 : Math.min(1, speedRatio) * 0.06;
  const hipSway = isSeated ? 0 : Math.sin(walkPhase) * Math.min(1, speedRatio) * 0.045 + (pose === 'spotlight' ? 0.07 : 0);
  mat4.fromTRS(_mRoot, x, y + pelvisY, z, rootPitch, yaw, hipSway, s, s, s);

  // Spine / Torso transform
  const torsoPitch = pose === 'rehearse' ? Math.sin(time * 3.1) * 0.04 : 0;
  const torsoYaw = pose === 'spotlight' ? 0.14 : Math.sin(time * 0.9) * 0.04;
  mulTRS(_mTorso, _mRoot, 0, 0.0, 0, torsoPitch, torsoYaw, 0, 1, 1 + breath, 1);

  // 1. ANATOMICAL TORSO + FITTED 3D CLOTHING LAYER (ALWAYS CLOTHED!)
  const torsoMesh = fem ? M.torsoF : M.torsoM;
  const topMesh = fem ? M.topF : M.topM;
  engine.drawMesh(torsoMesh, _mTorso, { color: skinCol, roughness: 0.62, metalness: 0.02 });
  // Fitted sculpted top/dress bodice over torso with UV fabric weave!
  engine.drawMesh(topMesh, _mTorso, {
    color: [1, 1, 1, 1],
    texKey: fabTex,
    uvScale: [2, 2],
    roughness: pal.roughness,
    metalness: outfitId === 'gala' ? 0.18 : 0.05
  });

  // Optional 3D Tailored Jacket / Blazer Layer + Collar Lapels
  if (pal.jacket || outfitId === 'street' || outfitId === 'signature') {
    const jCol = pal.jacket ? [pal.jacket[0], pal.jacket[1], pal.jacket[2], 1] : topCol;
    if (pal.jacket) {
      engine.drawMesh(fem ? M.jacketF : M.jacketM, _mTorso, { color: jCol, roughness: 0.56, metalness: 0.06 });
    }
    // Crisp sculpted collar / lapels / neckline accent
    engine.drawChild('box', _mTorso, -0.065, 0.51, 0.098, 0.12, 0.25, -0.22, 0.055, 0.17, 0.022, { color: trimCol, roughness: 0.42, metalness: 0.2 });
    engine.drawChild('box', _mTorso, 0.065, 0.51, 0.098, 0.12, -0.25, 0.22, 0.055, 0.17, 0.022, { color: trimCol, roughness: 0.42, metalness: 0.2 });
  }

  // Sculpted Waist Belt & Metallic Buckle
  engine.drawChild('cyl', _mTorso, 0, 0.23, 0.005, 0, 0, 0, fem ? 0.24 : 0.28, 0.045, fem ? 0.185 : 0.215, { color: botCol, roughness: 0.35, metalness: 0.22 });
  engine.drawChild('box', _mTorso, 0, 0.23, fem ? 0.096 : 0.112, 0, 0, 0, 0.048, 0.042, 0.018, { color: trimCol, roughness: 0.22, metalness: 0.78 });

  // Skirt or Gown Mesh (if outfit uses skirt/gown!)
  if (pal.skirt) {
    const skMesh = pal.skirt === 'gown' ? M.skirtGown : M.skirtMini;
    const skPitch = isSeated ? -1.18 : 0;
    const skY = isSeated ? 0.14 : 0.18;
    const skZ = isSeated ? 0.06 : 0;
    mulTRS(_mJoint, _mRoot, 0, skY, skZ, skPitch, 0, 0, 1, 1, 1);
    engine.drawMesh(skMesh, _mJoint, {
      color: pal.skirt === 'gown' ? [1, 1, 1, 1] : botCol,
      texKey: pal.skirt === 'gown' ? fabTex : null,
      uvScale: [2, 2],
      roughness: pal.roughness,
      metalness: pal.skirt === 'gown' ? 0.2 : 0.04
    });
  }

  // 2. ARTICULATED LEGS (THIGHS, CALVES & SCULPTED SHOES)
  const hipX = fem ? 0.095 : 0.105;
  const thighMesh = fem ? M.thighF : M.thighM;
  const calfMesh = fem ? M.calfF : M.calfM;
  const legsClothed = !pal.skirt;
  const thighCol = legsClothed ? botCol : skinCol;
  const calfCol = legsClothed ? botCol : skinCol;

  [-1, 1].forEach((side) => {
    let thighPitch = side < 0 ? stride * 0.56 : -stride * 0.56;
    let kneePitch = side < 0 ? Math.max(0, -stride * 0.52) : Math.max(0, stride * 0.52);
    let hipRoll = 0;

    if (isSeated) {
      thighPitch = -1.48; // Legs forward on studio sofa!
      kneePitch = 1.44;   // Knees bent down gracefully toward floor!
      hipRoll = side * (fem ? 0.04 : 0.09);
    } else if (pose === 'spotlight' && side > 0) {
      thighPitch = -0.14;
      kneePitch = 0.18;
      hipRoll = 0.07;
    }

    mulTRS(_mJoint, _mRoot, side * hipX, 0.04, 0, thighPitch, 0, hipRoll, 1, 1, 1);
    engine.drawMesh(thighMesh, _mJoint, { color: thighCol, roughness: legsClothed ? pal.roughness : 0.62 });

    mulTRS(_mJoint2, _mJoint, 0, -0.41, 0, kneePitch, 0, 0, 1, 1, 1);
    engine.drawMesh(calfMesh, _mJoint2, { color: calfCol, roughness: legsClothed ? pal.roughness : 0.62 });

    // Sculpted 3D Shoes / Boots / Heels
    mulTRS(_mJoint, _mJoint2, 0, -0.41, 0.015, isSeated ? 0.06 : 0, 0, 0, 1, 1, 1);
    engine.drawMesh(M.shoe, _mJoint, { color: shoeCol, roughness: 0.34, metalness: 0.22 });
  });

  // 3. ARTICULATED ARMS (SHOULDERS, UPPER ARMS, FOREARMS & HANDS)
  const shX = fem ? 0.188 : 0.222;
  const shY = 0.555;
  const uArmMesh = fem ? M.upperArmF : M.upperArmM;
  const fArmMesh = fem ? M.forearmF : M.forearmM;
  const longSleeves = outfitId === 'lounge' || outfitId === 'street' || (!fem && outfitId === 'gala') || Boolean(pal.jacket);
  const uArmCol = longSleeves ? (pal.jacket ? [pal.jacket[0], pal.jacket[1], pal.jacket[2], 1] : topCol) : skinCol;
  const fArmCol = longSleeves ? uArmCol : skinCol;

  [-1, 1].forEach((side) => {
    let shPitch = side < 0 ? -stride * 0.48 : stride * 0.48;
    let shRoll = side * 0.14;
    let elPitch = -0.18 - Math.abs(stride) * 0.22;

    if (isSeated) {
      shPitch = -0.45;
      shRoll = side * 0.18;
      elPitch = -0.82; // Forearms resting naturally on lap / sofa cushions
    } else if (pose === 'wave' && side > 0) {
      shPitch = -2.45;
      shRoll = 0.42 + Math.sin(time * 7.5) * 0.22;
      elPitch = -0.55 + Math.sin(time * 7.5) * 0.25;
    } else if ((pose === 'confident' || pose === 'spotlight') && (side < 0 || pose === 'confident')) {
      shPitch = -0.25;
      shRoll = side * 0.58;
      elPitch = -1.12;
    } else if (pose === 'rehearse' || speaking) {
      shPitch = -0.68 + Math.sin(time * 4.2 + side) * 0.18;
      shRoll = side * 0.24;
      elPitch = -0.95 + Math.cos(time * 3.8 + side) * 0.16;
    }

    mulTRS(_mJoint, _mTorso, side * shX, shY, 0, shPitch, 0, shRoll, 1, 1, 1);
    engine.drawMesh(uArmMesh, _mJoint, { color: uArmCol, roughness: longSleeves ? pal.roughness : 0.62 });

    mulTRS(_mJoint2, _mJoint, 0, -0.265, 0, elPitch, 0, 0, 1, 1, 1);
    engine.drawMesh(fArmMesh, _mJoint2, { color: fArmCol, roughness: longSleeves ? pal.roughness : 0.62 });

    // Sculpted palm/hand at wrist
    engine.drawChild('sphere', _mJoint2, 0, -0.265, 0.01, 0, 0, 0, 0.048, 0.072, 0.036, { color: skinCol, roughness: 0.64 });
  });

  // 4. NECK + 3D SCULPTED HEAD WITH PORTRAIT-MATCHED UV FACE TEXTURE!
  mulTRS(_mJoint, _mTorso, 0, 0.695, 0, 0, 0, 0, 1, 1, 1);
  engine.drawMesh(M.neck, _mJoint, { color: skinCol, roughness: 0.62 });

  const headNod = speaking ? Math.sin(time * 9.5) * 0.065 : Math.sin(time * 1.3) * 0.025;
  const headTurn = pose === 'spotlight' ? -0.10 : Math.sin(time * 0.8 + (profile.charId.length || 0)) * 0.08;
  mulTRS(_mHead, _mTorso, 0, 0.775, 0.008, headNod, headTurn, 0, 1, 1, 1);

  engine.drawMesh(fem ? M.headF : M.headM, _mHead, {
    color: [1, 1, 1, 1],
    texKey: profile.faceTexKey,
    uvScale: [1, 1],
    roughness: 0.58,
    metalness: 0.02
  });

  // Sculpted 3D Left & Right Ears
  engine.drawChild('sphere', _mHead, -0.088, -0.004, -0.006, 0, 0, 0.14, 0.024, 0.052, 0.034, { color: skinCol, roughness: 0.62 });
  engine.drawChild('sphere', _mHead, 0.088, -0.004, -0.006, 0, 0, -0.14, 0.024, 0.052, 0.034, { color: skinCol, roughness: 0.62 });

  // Optional 3D Studio Glasses for nerdy/bespectacled characters
  if (profile.glasses) {
    const glFrame = [0.12, 0.12, 0.16, 1];
    engine.drawChild('box', _mHead, -0.034, 0.012, 0.104, 0, 0.08, 0, 0.044, 0.028, 0.008, { color: glFrame, roughness: 0.2, metalness: 0.7 });
    engine.drawChild('box', _mHead, 0.034, 0.012, 0.104, 0, -0.08, 0, 0.044, 0.028, 0.008, { color: glFrame, roughness: 0.2, metalness: 0.7 });
    engine.drawChild('box', _mHead, 0, 0.014, 0.106, 0, 0, 0, 0.026, 0.006, 0.006, { color: glFrame, roughness: 0.2, metalness: 0.7 });
  }

  // 5. TRUE 3D SCULPTED HAIR GEOMETRY MATCHING CHARACTER HAIRSTYLE!
  const hairMat = {
    color: [1, 1, 1, 1],
    texKey: profile.hairTexKey,
    uvScale: [2, 2],
    roughness: 0.42,
    metalness: 0.08
  };
  const hairSway = Math.sin(time * 2.4 + walkPhase) * (0.04 + speedRatio * 0.12);

  // Base sculpted cranial hair shell
  engine.drawMesh(M.hairCap, _mHead, hairMat);

  if (hairStyle === 'long_wavy' || hairStyle === 'goth_bangs') {
    // 5 lush layered wavy locks cascading over back & shoulders + front framing bangs!
    [-0.085, -0.042, 0, 0.042, 0.085].forEach((hx, i) => {
      const hz = -0.075 - Math.cos(i - 2) * 0.028;
      mulTRS(_mJoint, _mHead, hx, 0.02, hz, 0.14 + Math.abs(hairSway) * 0.4, (i - 2) * 0.18, hairSway * 0.5, 1.05, 1.05, 1.0);
      engine.drawMesh(M.hairLong, _mJoint, hairMat);
    });
    // Side framing locks
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.088, 0.035, 0.028, 0.08, sd * 0.35, -sd * 0.12, 0.82, 0.85, 0.82);
      engine.drawMesh(M.hairMed, _mJoint, hairMat);
    });
    // Front swept bangs (extra bold for goth_bangs)
    mulTRS(_mJoint, _mHead, hairStyle === 'goth_bangs' ? -0.025 : 0.035, 0.095, 0.082, -0.22, 0.28, -0.24, 1.15, 0.95, 1.0);
    engine.drawMesh(M.hairBang, _mJoint, hairMat);
    if (hairStyle === 'goth_bangs') {
      mulTRS(_mJoint, _mHead, 0.032, 0.092, 0.084, -0.24, -0.22, 0.18, 1.1, 1.05, 1.0);
      engine.drawMesh(M.hairBang, _mJoint, hairMat);
    }
  } else if (hairStyle === 'high_bun') {
    // Voluminous sculpted top bun + golden velvet hair tie + soft front framing wisps
    engine.drawChild('sphereHi', _mHead, 0, 0.155, -0.045, 0, 0, 0, 0.13, 0.115, 0.13, hairMat);
    engine.drawChild('cyl', _mHead, 0, 0.118, -0.038, 0.24, 0, 0, 0.11, 0.022, 0.11, { color: trimCol, roughness: 0.32, metalness: 0.45 });
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.072, 0.055, 0.068, -0.1, sd * 0.25, -sd * 0.18, 0.65, 0.72, 0.65);
      engine.drawMesh(M.hairBang, _mJoint, hairMat);
    });
  } else if (hairStyle === 'twin_braids') {
    // Twin 3D sculpted braided plaits draping over both shoulders with ribbon ties!
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.088, -0.015, 0.012, -0.06, 0, sd * (0.14 + hairSway * 0.35), 1.05, 1.05, 1.05);
      engine.drawMesh(M.hairBraid, _mJoint, hairMat);
      engine.drawChild('sphere', _mJoint, 0, -0.34, 0, 0, 0, 0, 0.038, 0.026, 0.038, { color: trimCol, roughness: 0.4 });
    });
  } else if (hairStyle === 'ponytail') {
    // Swept-back high 3D ponytail ribbon + tie!
    engine.drawChild('cyl', _mHead, 0, 0.078, -0.105, -0.65, 0, 0, 0.062, 0.026, 0.062, { color: trimCol, roughness: 0.35, metalness: 0.4 });
    mulTRS(_mJoint, _mHead, 0, 0.075, -0.125, 0.42 + Math.abs(hairSway) * 0.5, 0, hairSway, 1.25, 1.08, 1.25);
    engine.drawMesh(M.hairLong, _mJoint, hairMat);
  } else if (hairStyle === 'twintails') {
    // Bouncy left & right high 3D twintails with matching velvet ties!
    [-1, 1].forEach((sd) => {
      engine.drawChild('sphere', _mHead, sd * 0.108, 0.082, -0.028, 0, 0, 0, 0.045, 0.045, 0.045, { color: trimCol, roughness: 0.35 });
      mulTRS(_mJoint, _mHead, sd * 0.115, 0.072, -0.032, 0.12, sd * 0.2, sd * (0.34 + hairSway * 0.5), 1.02, 0.96, 1.02);
      engine.drawMesh(M.hairLong, _mJoint, hairMat);
    });
    mulTRS(_mJoint, _mHead, 0, 0.095, 0.088, -0.22, 0, 0, 1.25, 0.82, 1.0);
    engine.drawMesh(M.hairBang, _mJoint, hairMat);
  } else if (hairStyle === 'sleek_bob') {
    // Sculpted chin-length 3D bob shell wrapping back & cheeks
    [-0.088, -0.048, 0, 0.048, 0.088].forEach((hx, i) => {
      mulTRS(_mJoint, _mHead, hx, 0.035, -0.048 - Math.cos((i - 2) * 0.7) * 0.035, 0.05, (i - 2) * 0.25, 0, 1.05, 0.92, 1.0);
      engine.drawMesh(M.hairMed, _mJoint, hairMat);
    });
    mulTRS(_mJoint, _mHead, 0.025, 0.095, 0.085, -0.2, -0.18, 0.15, 1.18, 0.85, 1.0);
    engine.drawMesh(M.hairBang, _mJoint, hairMat);
  } else if (hairStyle === 'curly_voluminous') {
    // Lush sculpted 3D curl cloud framing head
    const curlPts = [
      [-0.105, 0.065, -0.02], [0.105, 0.065, -0.02],
      [-0.115, 0.005, -0.03], [0.115, 0.005, -0.03],
      [-0.095, -0.055, -0.04], [0.095, -0.055, -0.04],
      [-0.055, 0.125, -0.01], [0.055, 0.125, -0.01],
      [0.0, 0.135, -0.05], [0.0, 0.045, -0.115],
      [-0.06, 0.03, -0.105], [0.06, 0.03, -0.105]
    ];
    curlPts.forEach(([cx, cy, cz], idx) => {
      const sz = 0.095 + (idx % 3) * 0.016;
      engine.drawChild('sphere', _mHead, cx, cy, cz, 0, 0, 0, sz, sz * 0.96, sz, hairMat);
    });
  } else {
    // Short styled sculpted hair (tousled side-part / textured crown volume)
    engine.drawChild('sphereHi', _mHead, 0.012, 0.092, 0.022, -0.12, 0.18, -0.08, 0.175, 0.088, 0.185, hairMat);
    engine.drawChild('sphere', _mHead, -0.038, 0.082, 0.068, -0.22, 0.35, -0.18, 0.095, 0.055, 0.085, hairMat);
  }

  return {
    headWorldY: y + pelvisY + 0.86 * s,
    waistWorldY: y + pelvisY + 0.18 * s
  };
}
