// Velvet & Spotlight — 🧍✨ AAA REALISTIC 3D HUMAN CHARACTER ENGINE V3
// High-detail sculpted 3D character generator for ALL cast members:
//   • Hourglass feminine & athletic masculine anatomical meshes + ethnic/regional facial & body morphs
//   • Articulated 5-fingered 3D hands with realistic sculpted almond fingernails on all 10 fingers
//   • Openable 3D mouth with pearly upper & lower teeth rows, sculpted pink tongue & real-time lip-sync!
//   • 8 vivid 3D facial emotions (animated 3D eyebrows, eyelids, eye gaze, cheek blush & mouth expressions)
//   • Multi-layered realistic silky/curly 3D hair across 10 hairstyles + hairpins & ribbons
//   • 9 richly detailed, feminine-tailored SFW clothed outfits + 12 expressive studio poses
//   • Live world-space body handle export (head, shoulders, hands, torso, feet) for direct 3D grab-and-drag!

import { hexToRgb, mat4 } from './velvetWebGl3d.js';

// =========================================================================
// 1. SMOOTH HIGH-RESOLUTION LOFTED 3D MESH BUILDERS (AUTO-OUTWARD WINDING!)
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

function buildLoftGeom(ringCount, segs, evalRingPoint, { capBottom = true, capTop = true, autoOutward = true } = {}) {
  const pos = [];
  const uv = [];
  const idx = [];

  for (let r = 0; r <= ringCount; r++) {
    const v = r / ringCount;
    for (let s = 0; s <= segs; s++) {
      const u = s / segs;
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
    for (let s = 0; s < segs; s++) idx.push(bCenterIdx, s + 1, s);
  }
  if (capTop) {
    const tCenterIdx = pos.length / 3;
    const topStart = ringCount * stride;
    const p1 = evalRingPoint(0, 0.5, 1);
    pos.push(0, p1.y, p1.z * 0.25);
    uv.push(0.5, 0.0);
    for (let s = 0; s < segs; s++) idx.push(tCenterIdx, topStart + s, topStart + s + 1);
  }

  let norm = computeSmoothNormals(pos, idx);

  if (autoOutward && pos.length >= 9) {
    let cx = 0, cy = 0, cz = 0;
    const vCount = pos.length / 3;
    for (let i = 0; i < pos.length; i += 3) {
      cx += pos[i]; cy += pos[i + 1]; cz += pos[i + 2];
    }
    cx /= vCount; cy /= vCount; cz /= vCount;
    let outwardScore = 0;
    for (let i = 0; i < pos.length; i += 3) {
      outwardScore += (pos[i] - cx) * norm[i] + (pos[i + 1] - cy) * norm[i + 1] + (pos[i + 2] - cz) * norm[i + 2];
    }
    if (outwardScore < 0) {
      for (let i = 0; i < idx.length; i += 3) {
        const tmp = idx[i + 1];
        idx[i + 1] = idx[i + 2];
        idx[i + 2] = tmp;
      }
      norm = computeSmoothNormals(pos, idx);
    }
  }

  return { pos, norm, uv, idx };
}

function gauss(x, mu, sigma) {
  const d = (x - mu) / sigma;
  return Math.exp(-0.5 * d * d);
}

// =========================================================================
// 2. HOURGLASS ANATOMICAL TORSO, 5-FINGER HANDS + NAILS, HERITAGE HEADS,
//    OPENABLE MOUTH (TEETH + TONGUE + LIPS), 3D BROWS & FEMININE GARMENTS
// =========================================================================
function buildAnatomicalTorsoGeom({
  feminine = true,
  inflate = 0.0,
  clothFolds = 0.0,
  vMin = 0.0,
  vMax = 1.0,
  sweetheartCut = false,
  curveScale = 1.0
} = {}) {
  const height = 0.65;
  return buildLoftGeom(32, 34, (theta, _u, vRaw) => {
    const v = vMin + (vMax - vMin) * vRaw;
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    // Optional feminine sweetheart / scoop neckline dipped cleanly at center front collarbone!
    let y = v * height;
    if (sweetheartCut && vRaw > 0.84 && cosT > 0.05) {
      const dip = Math.pow(cosT, 1.8) * (vRaw - 0.84) / 0.16;
      const heartCenter = 1.0 - 0.25 * gauss(Math.abs(sinT), 0.34, 0.20);
      y -= dip * 0.072 * heartCenter;
    }

    let rx, rz, zShift = 0;
    if (feminine) {
      // Sculpted classic hourglass feminine figure: slender pinched waist, rounded bust & curved hips!
      const cs = curveScale;
      rx =
        0.124 +
        0.068 * cs * gauss(v, 0.125, 0.132) - // graceful feminine hip flare
        0.066 * gauss(v, 0.415, 0.118) +      // sleek hourglass waist taper
        0.036 * gauss(v, 0.725, 0.140) +      // ribcage
        0.024 * gauss(v, 0.875, 0.082) -      // delicate feminine shoulders & clavicle
        0.100 * gauss(v, 1.0, 0.080);         // slender neck base

      rz =
        0.084 +
        0.044 * cs * gauss(v, 0.125, 0.132) -
        0.031 * gauss(v, 0.415, 0.118) +
        0.028 * gauss(v, 0.70, 0.132) -
        0.050 * gauss(v, 1.0, 0.080);

      // Natural graceful S-curve spine posture (subtle lumbar arch!)
      zShift = 0.019 * Math.sin(v * Math.PI * 1.92 - 0.55);
    } else {
      rx =
        0.148 +
        0.018 * gauss(v, 0.14, 0.14) -
        0.026 * gauss(v, 0.38, 0.135) +
        0.074 * gauss(v, 0.79, 0.155) -
        0.114 * gauss(v, 1.0, 0.082);

      rz =
        0.100 +
        0.015 * gauss(v, 0.15, 0.14) -
        0.012 * gauss(v, 0.39, 0.14) +
        0.040 * gauss(v, 0.74, 0.15) -
        0.058 * gauss(v, 1.0, 0.082);

      zShift = 0.011 * Math.sin(v * Math.PI * 1.8 - 0.4);
    }

    let frontBump = 0;
    let backBump = 0;
    if (cosT > 0) {
      const sideTwin = Math.pow(Math.max(0, Math.cos((Math.abs(sinT) - 0.43) * 2.85)), 1.55);
      if (feminine) {
        // Sculpted feminine bust silhouette (smooth hourglass balance, fitted cleanly inside clothed garments!)
        frontBump += 0.062 * curveScale * gauss(v, 0.665, 0.098) * sideTwin * Math.pow(cosT, 0.74);
        frontBump += 0.014 * gauss(v, 0.675, 0.105) * Math.pow(cosT, 1.4);
        // Delicate collarbone contour
        frontBump += 0.006 * gauss(v, 0.875, 0.028) * Math.abs(sinT) * cosT;
        // Soft toned lower belly curve
        frontBump += 0.008 * gauss(v, 0.22, 0.11) * Math.pow(cosT, 1.2);
      } else {
        frontBump += 0.032 * gauss(v, 0.72, 0.10) * (0.45 + 0.55 * sideTwin) * cosT;
        frontBump += 0.011 * gauss(v, 0.44, 0.16) * cosT;
      }
    } else {
      const backCos = -cosT;
      const gluteTwin = Math.pow(Math.max(0, Math.cos((Math.abs(sinT) - 0.41) * 2.55)), 1.45);
      backBump += (feminine ? 0.056 * curveScale : 0.028) * gauss(v, 0.125, 0.112) * (0.34 + 0.66 * gluteTwin) * backCos;
      backBump += 0.014 * gauss(v, 0.77, 0.12) * backCos;
      // Graceful lower-back dimple / hourglass spine hollow
      backBump -= (feminine ? 0.013 : 0.009) * gauss(v, 0.43, 0.16) * Math.pow(backCos, 3.0);
    }

    const fold = clothFolds > 0 ? Math.sin(v * 26 + theta * 2) * clothFolds * (1 - gauss(v, 0.67, 0.14) * 0.62) : 0;

    const rX = Math.max(0.022, rx + inflate + fold);
    const rZ = Math.max(0.022, rz + inflate + fold);
    const x = sinT * rX;
    let z = cosT * rZ + zShift;
    if (cosT >= 0) z += frontBump;
    else z -= backBump;
    return { x, y, z };
  }, { capBottom: vMin <= 0.01, capTop: vMax >= 0.99 });
}

function buildSculptedLimbGeom(length, rTop, rMid, rBot, { kneeBulge = 0.007, forwardCurve = 0.0, anklePinch = 0.0, topExtend = 0.022, botExtend = 0.018 } = {}) {
  return buildLoftGeom(18, 20, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const y = topExtend - v * (length + topExtend + botExtend);
    const tBase =
      v < 0.5
        ? rTop + (rMid - rTop) * (v * 2)
        : rMid + (rBot - rMid) * ((v - 0.5) * 2);
    const endRound = (v < 0.08 ? 0.86 + 0.14 * (v / 0.08) : 1.0) * (v > 0.92 ? 0.88 + 0.12 * ((1 - v) / 0.08) : 1.0);
    const muscle = kneeBulge * Math.sin(v * Math.PI) + (v > 0.65 ? -anklePinch * gauss(v, 0.88, 0.10) : 0);
    const rx = Math.max(0.012, (tBase + muscle * 0.78) * endRound);
    const rz = Math.max(0.012, (tBase + muscle) * 1.06 * endRound);
    const zCurve = Math.sin(v * Math.PI) * forwardCurve;
    return { x: sinT * rx, y, z: cosT * rz + zCurve };
  });
}

// TRUE SCULPTED HUMAN PALM, TAPERED FINGERS & CURVED ALMOND FINGERNAILS!
function buildSculptedPalmGeom() {
  return buildLoftGeom(10, 16, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const y = 0.014 - v * 0.098;
    const halfW = 0.021 + 0.0175 * Math.sin(Math.pow(v, 0.72) * Math.PI * 0.86);
    const halfTh = 0.0145 * (1.0 - 0.25 * v) + 0.0035 * gauss(v, 0.35, 0.2) * Math.max(0, cosT);
    const cup = -0.0035 * (1 - sinT * sinT) * v;
    return { x: sinT * halfW, y, z: cosT * halfTh + cup };
  });
}

function buildSculptedFingerGeom() {
  return buildLoftGeom(10, 10, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const y = -v;
    const knuckle = 0.085 * gauss(v, 0.48, 0.12);
    const taper = 1.0 - 0.32 * Math.pow(v, 1.6);
    const rx = 0.145 * taper + knuckle * 0.14;
    const rz = 0.135 * taper + knuckle * 0.12;
    return { x: sinT * rx, y, z: cosT * rz };
  });
}

// Realistic curved almond-shaped fingernail plate sitting cleanly on the fingertip!
function buildSculptedNailGeom() {
  return buildLoftGeom(6, 10, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const y = -v * 0.34;
    // Almond tip taper (widest at cuticle/mid, gracefully rounded almond tip!)
    const w = 0.108 * Math.sin(Math.pow(v, 0.75) * Math.PI * 0.92 + 0.15);
    const th = 0.022 * (1 - 0.4 * v);
    const arch = -0.020 * (1 - sinT * sinT);
    return { x: sinT * w, y, z: cosT * th + arch };
  });
}

// HERITAGE-MORPHED 36×42 SCULPTED 3D HUMAN HEAD (WITH ORAL RECESS FOR TEETH & TONGUE!)
function buildSculptedHeadGeom({ feminine = true, morph = {} } = {}) {
  const {
    cheekBoost = 1.0,
    noseWidth = 1.0,
    noseBridge = 1.0,
    lipFull = 1.0,
    jawSoft = 1.0,
    eyeTilt = 0.0,
    faceWidth = 1.0
  } = morph;

  return buildLoftGeom(36, 42, (theta, _u, v) => {
    const phi = (v - 0.5) * Math.PI;
    const cosP = Math.cos(phi);
    const sinP = Math.sin(phi);
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);

    let rx = (feminine ? 0.090 : 0.096) * faceWidth * cosP;
    let rz = (feminine ? 0.103 : 0.108) * cosP;
    let y = (feminine ? 0.114 : 0.118) * sinP;

    // Soft oval/heart feminine jawline or defined masculine jaw
    const jawTaper = gauss(v, 0.16, 0.14);
    rx *= 1.0 - jawTaper * (feminine ? 0.165 * jawSoft : 0.10);
    const jawCorner = gauss(Math.abs(sinT), 0.72, 0.18) * gauss(v, 0.28, 0.075);
    rx += jawCorner * (feminine ? 0.0045 / jawSoft : 0.009);

    // Soft sculpted chin
    const chinFactor = gauss(v, 0.15, 0.068) * Math.pow(Math.max(0, cosT), 3.0);
    y -= chinFactor * 0.0055;
    rz += chinFactor * 0.0075;

    // Fuller back cranium (occiput)
    if (cosT < 0) {
      rz += 0.018 * gauss(v, 0.60, 0.22) * (-cosT);
    }

    if (cosT > 0) {
      // Heritage-sculpted cheekbones
      const cheekSide = gauss(Math.abs(sinT), 0.55, 0.22) * gauss(v, 0.455, 0.08);
      rx += cheekSide * (feminine ? 0.0085 : 0.007) * cheekBoost;
      rz += cheekSide * 0.0078 * cheekBoost;

      const cheekHollow = gauss(Math.abs(sinT), 0.62, 0.16) * gauss(v, 0.35, 0.065);
      rx -= cheekHollow * 0.0032;

      // Brow ridge & orbital eye sockets (with heritage almond tilt!)
      const brow = gauss(v, 0.60, 0.045) * Math.pow(cosT, 1.4);
      rz += brow * (feminine ? 0.0055 : 0.0105);

      const tiltedV = v - Math.abs(sinT) * eyeTilt * 0.035;
      const eyeSocket = gauss(Math.abs(sinT), 0.39, 0.13) * gauss(tiltedV, 0.51, 0.050) * Math.pow(cosT, 2.0);
      rz -= eyeSocket * 0.0138;

      // Heritage-sculpted 3D nose (bridge height + delicate tip + authentic alar wing width!)
      const noseCenter = Math.pow(Math.max(0, cosT), 26.0 / Math.max(0.75, noseWidth));
      const noseBridgeAmt = gauss(v, 0.49, 0.058) * noseCenter * noseBridge;
      const noseTip = gauss(v, 0.425, 0.026) * Math.pow(Math.max(0, cosT), 34.0 / Math.max(0.75, noseWidth));
      const noseWings = gauss(Math.abs(sinT), 0.115 * noseWidth, 0.055 * noseWidth) * gauss(v, 0.420, 0.022) * Math.pow(cosT, 9.0);
      rz += noseBridgeAmt * 0.0115 + noseTip * 0.0145 + noseWings * 0.0055 * noseWidth;

      // Philtrum furrow above upper lip
      const philtrum = gauss(v, 0.378, 0.017) * Math.pow(Math.max(0, cosT), 30.0);
      rz -= philtrum * 0.0026;

      // Subtle oral recess between lips so the articulated 3D lips, teeth & pink tongue seat cleanly without z-fighting!
      const mouthMask = gauss(Math.abs(sinT), 0.0, 0.21) * Math.pow(cosT, 5.0);
      const oralPocket = gauss(v, 0.336, 0.022) * mouthMask;
      const upperRidge = gauss(v, 0.362, 0.016) * mouthMask * lipFull;
      const lowerRidge = gauss(v, 0.308, 0.018) * mouthMask * lipFull;
      rz += upperRidge * 0.0085 + lowerRidge * 0.0075 - oralPocket * 0.0085;
    }

    return { x: sinT * rx, y, z: cosT * rz };
  }, { capBottom: false, capTop: false });
}

// SCULPTED 3D UPPER/LOWER EYELID CRESCENT
function buildEyelidArcGeom() {
  return buildLoftGeom(6, 14, (theta, _u, v) => {
    const ang = (v - 0.5) * Math.PI * 0.98;
    const r = 0.0162;
    const x = Math.sin(ang) * r * 1.16;
    const wingLift = Math.pow(Math.abs(v - 0.5) * 2, 2.0) * 0.0022;
    const y = Math.cos(ang) * r * 0.58 + wingLift + Math.sin(theta) * 0.0025;
    const z = Math.cos(ang) * r * 0.96 + Math.cos(theta) * 0.0023;
    return { x, y, z };
  }, { autoOutward: false });
}

// SCULPTED 3D ANIMATED EYEBROW ARCH (SYMMETRIC OUTWARD WINDING — WORKS WITH POSITIVE SCALE ON BOTH SIDES!)
function buildSculptedBrowGeom() {
  return buildLoftGeom(6, 12, (theta, _u, v) => {
    const t = v - 0.5; // -0.5..+0.5
    const x = t * 0.040;
    const arch = Math.cos(t * Math.PI) * 0.0048;
    const taper = Math.max(0.28, Math.cos(t * Math.PI * 0.92));
    const ry = 0.0025 * taper;
    const rz = 0.0022 * taper;
    const zCurve = -t * t * 0.018;
    return { x, y: arch + Math.sin(theta) * ry, z: zCurve + Math.cos(theta) * rz };
  }, { autoOutward: false });
}

// SCULPTED 3D UPPER & LOWER LIPS (ARTICULATED FOR LIP-SYNC + EMOTIONS!)
function buildSculptedLipGeom({ upper = true } = {}) {
  return buildLoftGeom(8, 16, (theta, _u, v) => {
    const t = v - 0.5; // -0.5..+0.5 across mouth width
    const x = t * 0.044;
    const archZ = Math.cos(t * Math.PI * 0.92) * 0.0095;
    const pinch = Math.max(0.18, Math.cos(t * Math.PI));
    const bow = upper ? (1.0 - 0.24 * gauss(Math.abs(t), 0.0, 0.09) + 0.14 * gauss(Math.abs(t), 0.14, 0.08)) : 1.0;
    const ry = (upper ? 0.0044 : 0.0052) * pinch * bow;
    const rz = (upper ? 0.0048 : 0.0052) * pinch;
    const yOff = upper ? 0.0012 * bow * pinch : -0.0014 * pinch;
    return { x, y: yOff + Math.sin(theta) * ry, z: archZ + Math.cos(theta) * rz };
  }, { autoOutward: false });
}

// SCULPTED 3D ARCHED TEETH ROW (UPPER & LOWER TEETH INSIDE THE MOUTH!)
function buildTeethArchGeom() {
  return buildLoftGeom(6, 14, (theta, _u, v) => {
    const ang = (v - 0.5) * Math.PI * 0.85;
    const r = 0.021;
    const x = Math.sin(ang) * r * 0.94;
    const z = Math.cos(ang) * r * 0.58;
    const toothSeg = 1.0 + 0.04 * Math.cos(v * Math.PI * 16);
    const y = Math.sin(theta) * 0.0036 * toothSeg;
    const dz = Math.cos(theta) * 0.0024;
    return { x, y, z: z + dz };
  }, { autoOutward: false });
}

// SCULPTED 3D PINK TONGUE (VISIBLE INSIDE OPEN MOUTH DURING SPEECH / SURPRISE / LAUGH!)
function buildTongueGeom() {
  return buildLoftGeom(8, 12, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const z = -0.008 + v * 0.022;
    const w = 0.0115 * Math.sin(Math.pow(v, 0.65) * Math.PI * 0.92 + 0.15);
    const h = 0.0042 * (1 - 0.45 * v);
    const groove = cosT > 0 ? -0.0012 * (1 - sinT * sinT) : 0;
    return { x: sinT * w, y: cosT * h + groove, z };
  });
}

function buildSkirtGeom({ length = 0.42, topRx = 0.145, topRz = 0.105, botRx = 0.255, botRz = 0.205, pleats = 16, ruffle = 0.014, hourglassHug = true } = {}) {
  return buildLoftGeom(20, 38, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const y = -v * length;
    // Hug the feminine hip curve smoothly near top (v=0..0.32), then flare gracefully into pleats!
    const hipHug = hourglassHug ? gauss(v, 0.22, 0.16) * 0.028 : 0;
    const flare = Math.pow(v, 0.80);
    const pleatWave = pleats > 0 ? Math.sin(theta * pleats) * ruffle * flare : 0;
    const hemLift = Math.cos(theta * pleats) * ruffle * 0.35 * v * v;
    const rx = topRx + hipHug + (botRx - topRx) * flare + pleatWave;
    const rz = topRz + hipHug * 0.85 + (botRz - topRz) * flare + pleatWave;
    return { x: sinT * rx, y: y + hemLift, z: cosT * rz };
  }, { capBottom: false, capTop: true });
}

function buildSculptedBootGeom({ tall = true, heel = 0.036 } = {}) {
  return buildLoftGeom(16, 18, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const y = v * (tall ? 0.38 : 0.14);
    const cuffFlare = tall ? 0.008 * gauss(v, 0.96, 0.06) : 0.004 * gauss(v, 0.95, 0.08);
    const calfSwell = tall ? 0.016 * gauss(v, 0.65, 0.22) : 0;
    const anklePinch = 0.011 * gauss(v, 0.24, 0.10);
    const rx = 0.042 + calfSwell - anklePinch + cuffFlare;
    const rz = 0.046 + calfSwell * 1.15 - anklePinch + cuffFlare;
    const zShift = v < 0.25 ? (0.25 - v) * 0.18 : 0;
    return { x: sinT * rx, y: y + heel * 0.25, z: cosT * rz + zShift };
  }, { capBottom: true, capTop: false });
}

function buildSculptedShoeGeom() {
  return buildLoftGeom(12, 16, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const z = -0.056 + v * 0.215;
    const halfW = 0.042 * (0.76 + 0.34 * Math.sin(v * Math.PI * 0.85)) * (1 - 0.38 * Math.pow(v, 2.8));
    const topH = 0.056 * (1 - 0.60 * Math.pow(v, 1.35));
    const y = cosT >= 0 ? cosT * topH : Math.max(-0.012, cosT * 0.012);
    return { x: sinT * halfW, y: y + 0.014, z };
  });
}

// REALISTIC LAYERED HAIR CAP (PARTED CROWN VOLUME + NATURAL FOREHEAD HAIRLINE!)
function buildHairCapGeom() {
  return buildLoftGeom(22, 34, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const frontLift = Math.pow(Math.max(0, cosT), 1.45) * 0.56;
    const phiMin = -0.28 + frontLift;
    const phi = phiMin + v * (Math.PI * 0.5 - phiMin);
    const cosP = Math.cos(phi);
    const sinP = Math.sin(phi);

    // Subtle sculpted side/center hair part indentation on crown + organic wavy locks!
    const partDip = gauss(sinT - 0.12, 0.0, 0.08) * gauss(v, 0.84, 0.16) * 0.007;
    const crownVolume = 0.010 * gauss(v, 0.72, 0.22);
    const rBase = 0.106 + crownVolume - partDip;
    const backVol = cosT < 0 ? (-cosT) * 0.025 * (1 - v * 0.28) : 0;
    const strandRipple = Math.sin(theta * 18 + v * 7) * 0.0032 + Math.cos(theta * 9 - v * 4) * 0.0018;
    const rx = (rBase * 0.93 + strandRipple) * cosP;
    const rz = (rBase * 1.07 + backVol + strandRipple) * cosP;
    const y = 0.129 * sinP + 0.010;
    return { x: sinT * rx, y, z: cosT * rz };
  }, { capBottom: false, capTop: true });
}

function buildHairStrandGeom({ length = 0.44, width = 0.056, thickness = 0.018, waveAmp = 0.022, waveFreq = 7.5, curveBack = -0.032, curlTip = 0.012 } = {}) {
  return buildLoftGeom(18, 12, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const taper = Math.sin(Math.pow(v, 0.58) * Math.PI * 0.95 + 0.12) * (1 - 0.76 * Math.pow(v, 2.1));
    const w = width * Math.max(0.06, taper);
    const th = thickness * Math.max(0.08, taper);
    const y = -v * length;
    const zWave = Math.sin(v * waveFreq) * waveAmp * v + v * v * curveBack + Math.pow(v, 3) * curlTip;
    const xWave = Math.cos(v * waveFreq * 0.75) * waveAmp * 0.62 * v;
    return { x: sinT * w + xWave, y, z: cosT * th + zWave };
  });
}

function buildBraidGeom(length = 0.42) {
  return buildLoftGeom(24, 12, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const plait = 1 + 0.30 * Math.sin(v * Math.PI * 18);
    const taper = 1 - 0.54 * Math.pow(v, 1.8);
    const r = 0.021 * plait * taper;
    const y = -v * length;
    const zig = Math.sin(v * Math.PI * 18) * 0.006 * taper;
    return { x: sinT * r + zig, y, z: cosT * r };
  });
}

function buildTuftedCushionGeom(w = 1.0, h = 0.35, d = 0.8) {
  return buildLoftGeom(14, 24, (theta, _u, v) => {
    const phi = (v - 0.5) * Math.PI;
    const cosP = Math.cos(phi);
    const sinP = Math.sin(phi);
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const sgn = (n) => (n < 0 ? -1 : 1);
    const sx = sgn(sinT) * Math.pow(Math.abs(sinT), 0.55) * Math.pow(Math.max(0.0001, cosP), 0.55);
    const sz = sgn(cosT) * Math.pow(Math.abs(cosT), 0.55) * Math.pow(Math.max(0.0001, cosP), 0.55);
    const sy = sgn(sinP) * Math.pow(Math.abs(sinP), 0.58);
    const tuft = sinP > 0.3 ? -0.018 * Math.pow(Math.sin(sx * Math.PI * 2) * Math.cos(sz * Math.PI * 1.5), 2) : 0;
    return { x: sx * (w * 0.5), y: sy * (h * 0.5) + tuft, z: sz * (d * 0.5) };
  }, { capBottom: false, capTop: false });
}

function buildTeethUvCanvas() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 64;
  const g = c.getContext('2d');
  // Pearly natural enamel ivory gradient with subtle tooth grooves!
  const grad = g.createLinearGradient(0, 0, 0, 64);
  grad.addColorStop(0.0, '#efe7dc');
  grad.addColorStop(0.4, '#fffdf9');
  grad.addColorStop(1.0, '#f3ece4');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 64);
  g.strokeStyle = 'rgba(135, 115, 108, 0.36)';
  g.lineWidth = 2;
  for (let x = 16; x < 128; x += 16) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, 64);
    g.stroke();
  }
  return c;
}

export function ensureCharacter3dMeshes(engine) {
  if (engine._char3dMeshes) return engine._char3dMeshes;
  engine.uploadCanvasTexture('c3d_teeth_tex', buildTeethUvCanvas(), { repeat: false });
  const m = {
    torsoF: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0, curveScale: 1.0 })),
    torsoFCurvy: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0, curveScale: 1.12 })),
    torsoM: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: false, inflate: 0 })),
    topF: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0.012, clothFolds: 0.0020, vMin: 0.06, vMax: 0.90, sweetheartCut: true })),
    topFCurvy: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0.012, clothFolds: 0.0020, vMin: 0.06, vMax: 0.90, sweetheartCut: true, curveScale: 1.12 })),
    topM: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: false, inflate: 0.016, clothFolds: 0.0026, vMin: 0.05, vMax: 0.92 })),
    sweaterF: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0.024, clothFolds: 0.0042, vMin: 0.02, vMax: 0.95 })),
    sweaterM: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: false, inflate: 0.030, clothFolds: 0.0048, vMin: 0.02, vMax: 0.96 })),
    jacketF: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0.022, clothFolds: 0.0028, vMin: 0.28, vMax: 0.91, sweetheartCut: true })),
    jacketM: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: false, inflate: 0.028, clothFolds: 0.0036, vMin: 0.12, vMax: 0.93 })),
    headCache: {},
    eyelid: engine.uploadMesh(buildEyelidArcGeom()),
    brow: engine.uploadMesh(buildSculptedBrowGeom()),
    lipUpper: engine.uploadMesh(buildSculptedLipGeom({ upper: true })),
    lipLower: engine.uploadMesh(buildSculptedLipGeom({ upper: false })),
    teeth: engine.uploadMesh(buildTeethArchGeom()),
    tongue: engine.uploadMesh(buildTongueGeom()),
    neck: engine.uploadMesh(buildSculptedLimbGeom(0.12, 0.042, 0.042, 0.052, { kneeBulge: 0.0 })),
    upperArmF: engine.uploadMesh(buildSculptedLimbGeom(0.28, 0.044, 0.039, 0.034, { kneeBulge: 0.005 })),
    upperArmM: engine.uploadMesh(buildSculptedLimbGeom(0.30, 0.060, 0.054, 0.044, { kneeBulge: 0.009 })),
    forearmF: engine.uploadMesh(buildSculptedLimbGeom(0.255, 0.035, 0.030, 0.021, { kneeBulge: 0.004 })),
    forearmM: engine.uploadMesh(buildSculptedLimbGeom(0.275, 0.046, 0.040, 0.028, { kneeBulge: 0.007 })),
    palm: engine.uploadMesh(buildSculptedPalmGeom()),
    finger: engine.uploadMesh(buildSculptedFingerGeom()),
    nail: engine.uploadMesh(buildSculptedNailGeom()),
    thighF: engine.uploadMesh(buildSculptedLimbGeom(0.43, 0.095, 0.076, 0.053, { kneeBulge: 0.011, forwardCurve: 0.012 })),
    thighM: engine.uploadMesh(buildSculptedLimbGeom(0.44, 0.094, 0.079, 0.058, { kneeBulge: 0.011, forwardCurve: 0.010 })),
    calfF: engine.uploadMesh(buildSculptedLimbGeom(0.42, 0.053, 0.054, 0.029, { kneeBulge: 0.011, forwardCurve: -0.011, anklePinch: 0.007 })),
    calfM: engine.uploadMesh(buildSculptedLimbGeom(0.43, 0.058, 0.059, 0.037, { kneeBulge: 0.010, forwardCurve: -0.010, anklePinch: 0.005 })),
    skirtMini: engine.uploadMesh(buildSkirtGeom({ length: 0.35, topRx: 0.145, topRz: 0.112, botRx: 0.255, botRz: 0.212, pleats: 18, ruffle: 0.015, hourglassHug: true })),
    skirtFlared: engine.uploadMesh(buildSkirtGeom({ length: 0.48, topRx: 0.145, topRz: 0.112, botRx: 0.315, botRz: 0.265, pleats: 22, ruffle: 0.019, hourglassHug: true })),
    skirtGown: engine.uploadMesh(buildSkirtGeom({ length: 0.84, topRx: 0.145, topRz: 0.112, botRx: 0.35, botRz: 0.29, pleats: 14, ruffle: 0.020, hourglassHug: true })),
    bootTall: engine.uploadMesh(buildSculptedBootGeom({ tall: true, heel: 0.040 })),
    bootAnkle: engine.uploadMesh(buildSculptedBootGeom({ tall: false, heel: 0.028 })),
    shoe: engine.uploadMesh(buildSculptedShoeGeom()),
    hairCap: engine.uploadMesh(buildHairCapGeom()),
    hairLong: engine.uploadMesh(buildHairStrandGeom({ length: 0.46, width: 0.060, thickness: 0.020, waveAmp: 0.024, waveFreq: 8.5, curveBack: -0.032, curlTip: 0.018 })),
    hairFront: engine.uploadMesh(buildHairStrandGeom({ length: 0.36, width: 0.038, thickness: 0.014, waveAmp: 0.016, waveFreq: 7.0, curveBack: 0.018, curlTip: 0.010 })),
    hairWisp: engine.uploadMesh(buildHairStrandGeom({ length: 0.28, width: 0.030, thickness: 0.012, waveAmp: 0.014, waveFreq: 6.5, curveBack: -0.012, curlTip: 0.008 })),
    hairMed: engine.uploadMesh(buildHairStrandGeom({ length: 0.24, width: 0.056, thickness: 0.019, waveAmp: 0.014, waveFreq: 6.0, curveBack: -0.018, curlTip: 0.012 })),
    hairBang: engine.uploadMesh(buildHairStrandGeom({ length: 0.088, width: 0.034, thickness: 0.009, waveAmp: 0.007, waveFreq: 4.0, curveBack: 0.012, curlTip: 0.004 })),
    hairBraid: engine.uploadMesh(buildBraidGeom(0.42)),
    cushion: engine.uploadMesh(buildTuftedCushionGeom(1.0, 0.34, 0.82))
  };
  engine._char3dMeshes = m;
  return m;
}

function getHeritageHeadMesh(engine, M, feminine, heritageId, morph) {
  const key = `${feminine ? 'f' : 'm'}_${heritageId || 'western'}`;
  if (!M.headCache[key]) {
    M.headCache[key] = engine.uploadMesh(buildSculptedHeadGeom({ feminine, morph }));
  }
  return M.headCache[key];
}

// =========================================================================
// 3. EMOTIONS, PERSONALITIES, ETHNIC/REGIONAL FEATURES, OUTFITS & HAIRSTYLES
// =========================================================================
export const STUDIO_EMOTIONS = [
  { id: 'happy', icon: '😊', label: 'Happy', voiceEmo: 'joyful_excited' },
  { id: 'flirty', icon: '😏', label: 'Flirty', voiceEmo: 'playful_tease' },
  { id: 'confident', icon: '😎', label: 'Confident', voiceEmo: 'dominant_command' },
  { id: 'surprised', icon: '😮', label: 'Surprised', voiceEmo: 'surprised_gasp' },
  { id: 'shy', icon: '🥺', label: 'Shy', voiceEmo: 'pleading_vulnerable' },
  { id: 'angry', icon: '😠', label: 'Fierce', voiceEmo: 'angry_fierce' },
  { id: 'sad', icon: '😢', label: 'Emotional', voiceEmo: 'sad_melancholic' },
  { id: 'neutral', icon: '😌', label: 'Calm', voiceEmo: 'tender_love' }
];

export const STUDIO_PERSONALITIES = {
  warm_charming: {
    id: 'warm_charming',
    icon: '💫',
    label: 'Warm & Charming',
    defaultEmotion: 'happy',
    voiceEmo: 'tender_love',
    idleSway: 1.0,
    traits: 'affectionate, gracious, loves collaborating with the director'
  },
  playful_tease: {
    id: 'playful_tease',
    icon: '✨',
    label: 'Playful & Teasing',
    defaultEmotion: 'flirty',
    voiceEmo: 'playful_tease',
    idleSway: 1.25,
    traits: 'witty, mischievous, loves banter and striking bold poses'
  },
  confident_diva: {
    id: 'confident_diva',
    icon: '👑',
    label: 'Confident Star',
    defaultEmotion: 'confident',
    voiceEmo: 'dominant_command',
    idleSway: 0.9,
    traits: 'poised, glamorous, commands the spotlight effortlessly'
  },
  shy_sweet: {
    id: 'shy_sweet',
    icon: '🌸',
    label: 'Sweet & Gentle',
    defaultEmotion: 'shy',
    voiceEmo: 'pleading_vulnerable',
    idleSway: 0.72,
    traits: 'soft-spoken, eager to please, blushes easily at compliments'
  },
  energetic_bubbly: {
    id: 'energetic_bubbly',
    icon: '⚡',
    label: 'Energetic & Bubbly',
    defaultEmotion: 'happy',
    voiceEmo: 'joyful_excited',
    idleSway: 1.45,
    traits: 'upbeat, expressive, bounces with excitement on set'
  },
  cool_mysterious: {
    id: 'cool_mysterious',
    icon: '🌙',
    label: 'Cool & Mysterious',
    defaultEmotion: 'neutral',
    voiceEmo: 'mysterious_sultry',
    idleSway: 0.65,
    traits: 'calm, enigmatic, intense eye contact and smooth delivery'
  },
  bold_leader: {
    id: 'bold_leader',
    icon: '🔥',
    label: 'Fierce & Bold',
    defaultEmotion: 'confident',
    voiceEmo: 'angry_fierce',
    idleSway: 0.95,
    traits: 'fearless, athletic, loves action cues and dramatic takes'
  },
  nerdy_quirky: {
    id: 'nerdy_quirky',
    icon: '🎮',
    label: 'Nerdy & Quirky',
    defaultEmotion: 'happy',
    voiceEmo: 'friendly_buddy',
    idleSway: 1.15,
    traits: 'clever, playful gamer energy, loves fun trivia and creative scenes'
  }
};

export const HERITAGE_PROFILES = {
  east_asian: {
    id: 'east_asian',
    label: 'East Asian',
    morph: { cheekBoost: 1.15, noseWidth: 0.88, noseBridge: 0.86, lipFull: 0.98, jawSoft: 1.14, eyeTilt: 0.16, faceWidth: 0.98 },
    curveScale: 0.98,
    eyeTiltRad: 0.13
  },
  southeast_asian: {
    id: 'southeast_asian',
    label: 'Southeast Asian',
    morph: { cheekBoost: 1.10, noseWidth: 1.04, noseBridge: 0.90, lipFull: 1.12, jawSoft: 1.06, eyeTilt: 0.09, faceWidth: 1.00 },
    curveScale: 1.05,
    eyeTiltRad: 0.07
  },
  african: {
    id: 'african',
    label: 'African / Black',
    morph: { cheekBoost: 1.22, noseWidth: 1.24, noseBridge: 0.88, lipFull: 1.32, jawSoft: 0.96, eyeTilt: 0.02, faceWidth: 1.02 },
    curveScale: 1.12,
    eyeTiltRad: 0.02
  },
  south_asian: {
    id: 'south_asian',
    label: 'South Asian',
    morph: { cheekBoost: 1.06, noseWidth: 1.02, noseBridge: 1.08, lipFull: 1.12, jawSoft: 1.02, eyeTilt: 0.05, faceWidth: 0.99 },
    curveScale: 1.05,
    eyeTiltRad: 0.04
  },
  latina: {
    id: 'latina',
    label: 'Latina / Hispanic',
    morph: { cheekBoost: 1.12, noseWidth: 1.00, noseBridge: 1.02, lipFull: 1.18, jawSoft: 1.04, eyeTilt: 0.05, faceWidth: 1.00 },
    curveScale: 1.12,
    eyeTiltRad: 0.04
  },
  middle_eastern: {
    id: 'middle_eastern',
    label: 'Middle Eastern / N. African',
    morph: { cheekBoost: 1.08, noseWidth: 0.96, noseBridge: 1.14, lipFull: 1.14, jawSoft: 1.00, eyeTilt: 0.06, faceWidth: 0.99 },
    curveScale: 1.06,
    eyeTiltRad: 0.05
  },
  slavic: {
    id: 'slavic',
    label: 'Slavic / Eastern Euro',
    morph: { cheekBoost: 1.18, noseWidth: 0.90, noseBridge: 1.04, lipFull: 1.06, jawSoft: 1.08, eyeTilt: 0.06, faceWidth: 1.01 },
    curveScale: 1.04,
    eyeTiltRad: 0.05
  },
  nordic: {
    id: 'nordic',
    label: 'Nordic / Northern Euro',
    morph: { cheekBoost: 1.08, noseWidth: 0.90, noseBridge: 1.08, lipFull: 0.96, jawSoft: 0.95, eyeTilt: 0.01, faceWidth: 1.00 },
    curveScale: 1.02,
    eyeTiltRad: 0.0
  },
  mediterranean: {
    id: 'mediterranean',
    label: 'Mediterranean',
    morph: { cheekBoost: 1.08, noseWidth: 0.96, noseBridge: 1.10, lipFull: 1.10, jawSoft: 1.00, eyeTilt: 0.03, faceWidth: 1.00 },
    curveScale: 1.08,
    eyeTiltRad: 0.02
  },
  western: {
    id: 'western',
    label: 'International',
    morph: { cheekBoost: 1.04, noseWidth: 0.96, noseBridge: 1.02, lipFull: 1.04, jawSoft: 1.04, eyeTilt: 0.02, faceWidth: 1.00 },
    curveScale: 1.04,
    eyeTiltRad: 0.01
  }
};

export const STUDIO_SFW_OUTFITS = [
  { id: 'signature', icon: '✨', label: 'Signature Dress', desc: 'Fitted feminine sweetheart hourglass stage dress with ribbon bow & boots' },
  { id: 'sundress', icon: '🌸', label: 'Floral Sundress', desc: 'Romantic off-shoulder hourglass sundress with floral print & ruffled skirt' },
  { id: 'chic_blazer', icon: '🎀', label: 'Chic Blazer & Skirt', desc: 'Tailored hourglass cropped blazer, silk blouse & high-waist pleated mini skirt' },
  { id: 'gala', icon: '🌟', label: 'Red Carpet Gala', desc: 'Hourglass satin mermaid evening gown with gold lace, satin gloves & heels' },
  { id: 'street', icon: '🧥', label: 'Plaid & Denim', desc: 'Fitted hourglass plaid flannel shirt, stitched jeans & heeled ankle boots' },
  { id: 'action', icon: '🥾', label: 'Action Couture', desc: 'Fitted adventure top, leather harness, pleated skirt, fingerless gloves & knee boots' },
  { id: 'royal', icon: '👑', label: 'Royal Couture', desc: 'Gold pauldrons, sweetheart embroidered velvet corset & flowing royal gown' },
  { id: 'athleisure', icon: '🏃', label: 'Athleisure', desc: 'Sculpted hourglass crop-zip jacket, high-waist leggings & trainers' },
  { id: 'lounge', icon: '🧶', label: 'Cable-Knit Cozy', desc: 'Soft hourglass cable-knit turtleneck sweater, sleek trousers & ankle boots' }
];

export const STUDIO_HAIRSTYLES = [
  { id: 'auto', label: 'Auto (Portrait Style)' },
  { id: 'long_wavy', label: 'Long Silky Waves' },
  { id: 'high_bun', label: 'Chic High Bun' },
  { id: 'twin_braids', label: 'Twin Braids' },
  { id: 'ponytail', label: 'High Ponytail' },
  { id: 'twintails', label: 'Twin-Tails' },
  { id: 'sleek_bob', label: 'Sleek Parisian Bob' },
  { id: 'curly_voluminous', label: 'Natural Curls / Afro' },
  { id: 'afro_puffs', label: 'Twin Curly Puffs' },
  { id: 'goth_bangs', label: 'Layered Waves & Bangs' },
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

function rgbArrToCss(rgb, a = 1) {
  const r = Math.round(Math.max(0, Math.min(255, rgb[0] * 255)));
  const g = Math.round(Math.max(0, Math.min(255, rgb[1] * 255)));
  const b = Math.round(Math.max(0, Math.min(255, rgb[2] * 255)));
  return a < 1 ? `rgba(${r},${g},${b},${a})` : `rgb(${r},${g},${b})`;
}

function inferCharacterDefaults(charDef) {
  const txt = `${charDef?.name || ''} ${charDef?.origin || ''} ${charDef?.city || ''} ${charDef?.countryCode || ''} ${charDef?.continent || ''} ${charDef?.archetype || ''} ${charDef?.role || ''} ${charDef?.bio || ''} ${charDef?.tagline || ''}`.toLowerCase();
  const h = hashStr(charDef?.id || charDef?.name || 'star');
  const isFemale = String(charDef?.gender || 'female').toLowerCase() !== 'male';

  // 1. Authentic Ethnic / Regional Heritage & Skin Tone!
  let heritageId = 'western';
  let skin = [0.90, 0.74, 0.62];
  if (/(nigeria|kenya|ghana|ethiopia|eritrea|senegal|south africa|cameroon|uganda|jamaica|haiti|tanzania|angola|zimbabwe|congo|black|afro|african|wakanda|ororo|shuri|saba tekle)/i.test(txt)) {
    heritageId = 'african';
    const shades = [[0.42, 0.27, 0.19], [0.51, 0.34, 0.24], [0.35, 0.22, 0.16], [0.58, 0.40, 0.29]];
    skin = shades[h % shades.length];
  } else if (/(japan|korea|china|taiwan|hong kong|tokyo|seoul|shanghai|osaka|kyoto|busan|beijing|asian)/i.test(txt)) {
    heritageId = 'east_asian';
    const shades = [[0.93, 0.81, 0.72], [0.90, 0.76, 0.65], [0.94, 0.83, 0.75]];
    skin = shades[h % shades.length];
  } else if (/(philippines|filipino|iloilo|ilonggo|manila|cebu|davao|graxdre|vietnam|thailand|indonesia|malaysia|singapore|cambodia|myanmar|laos)/i.test(txt)) {
    heritageId = 'southeast_asian';
    const shades = [[0.82, 0.63, 0.49], [0.77, 0.58, 0.44], [0.85, 0.68, 0.54]];
    skin = shades[h % shades.length];
  } else if (/(india|pakistan|sri lanka|bangladesh|nepal|tamil|mumbai|delhi|bollywood)/i.test(txt)) {
    heritageId = 'south_asian';
    const shades = [[0.68, 0.48, 0.35], [0.62, 0.43, 0.31], [0.74, 0.54, 0.40]];
    skin = shades[h % shades.length];
  } else if (/(brazil|mexico|colombia|argentina|chile|peru|venezuela|cuba|puerto rico|dominican|latina|hispanic|rio|bogota)/i.test(txt)) {
    heritageId = 'latina';
    const shades = [[0.83, 0.64, 0.50], [0.78, 0.58, 0.44], [0.87, 0.70, 0.57]];
    skin = shades[h % shades.length];
  } else if (/(morocco|egypt|arab|lebanon|turkey|iran|persia|jordan|dubai|tunisia|algeria|istanbul|cairo)/i.test(txt)) {
    heritageId = 'middle_eastern';
    const shades = [[0.82, 0.64, 0.51], [0.86, 0.69, 0.56]];
    skin = shades[h % shades.length];
  } else if (/(russia|ukraine|poland|czech|serbia|croatia|bulgaria|belarus|moscow|kyiv|warsaw|slavic|morozova)/i.test(txt)) {
    heritageId = 'slavic';
    const shades = [[0.94, 0.81, 0.73], [0.92, 0.78, 0.69]];
    skin = shades[h % shades.length];
  } else if (/(sweden|norway|denmark|finland|iceland|nordic|stockholm|oslo|helsinki)/i.test(txt)) {
    heritageId = 'nordic';
    skin = [0.95, 0.82, 0.74];
  } else if (/(italy|spain|greece|portugal|sicily|rome|madrid|athens|lisbon|mediterranean)/i.test(txt)) {
    heritageId = 'mediterranean';
    skin = [0.86, 0.69, 0.56];
  } else if (/(goth|vampire|undead|luna|raven|night)/i.test(txt)) {
    heritageId = 'western';
    skin = [0.92, 0.84, 0.80];
  } else {
    const shades = [[0.92, 0.77, 0.67], [0.89, 0.73, 0.61], [0.94, 0.80, 0.71]];
    skin = shades[h % shades.length];
  }

  const heritage = HERITAGE_PROFILES[heritageId] || HERITAGE_PROFILES.western;

  // 2. Authentic Personality Archetype!
  let personalityId = 'warm_charming';
  if (/(submissive|shy|sweet|gentle|nurse|innocent|devoted|caring|soft|kind)/i.test(txt)) {
    personalityId = 'shy_sweet';
  } else if (/(harley|giggles|chaotic|bubbly|idol|cheer|kawaii|energetic|hyper|party|pop)/i.test(txt)) {
    personalityId = 'energetic_bubbly';
  } else if (/(flirt|tease|seduct|vixen|charm|playful|mischiev|siren|muse|romance)/i.test(txt)) {
    personalityId = 'playful_tease';
  } else if (/(queen|diva|royalty|princess|empress|glam|superstar|sovereign|ceo|boss|luxury)/i.test(txt)) {
    personalityId = 'confident_diva';
  } else if (/(goth|noir|mysterious|shadow|assassin|widow|vampire|witch|dark|enigmatic|cyber)/i.test(txt)) {
    personalityId = 'cool_mysterious';
  } else if (/(warrior|fighter|soldier|commander|tactical|action|hero|fierce|athlete|champion)/i.test(txt)) {
    personalityId = 'bold_leader';
  } else if (/(nerd|gamer|cosplay|hacker|scientist|coder|streamer|zerg|protoss|terran|wow|druid|rogue|mt-|goldmaster)/i.test(txt)) {
    personalityId = 'nerdy_quirky';
  } else {
    const pKeys = Object.keys(STUDIO_PERSONALITIES);
    personalityId = pKeys[h % pKeys.length];
  }
  const personality = STUDIO_PERSONALITIES[personalityId] || STUDIO_PERSONALITIES.warm_charming;

  // 3. Hair color (avoid false positives on words like "silver screen" or "storm"!)
  let hair = [0.14, 0.10, 0.09];
  if (/(blonde|supergirl|golden hair|nordic|sweden|norway|barbie)/i.test(txt)) hair = [0.85, 0.70, 0.38];
  else if (/(redhead|ginger|crimson hair|black widow|batgirl|barbara|jean grey|wanda|poison ivy|scarlet witch)/i.test(txt)) hair = [0.68, 0.21, 0.14];
  else if (/(silver hair|white hair|platinum hair|platinum blonde|ororo|snow queen|watcher)/i.test(txt)) hair = [0.84, 0.86, 0.92];
  else if (/(pink hair|pastel hair|harley quinn|kawaii idol)/i.test(txt)) hair = [0.90, 0.40, 0.66];
  else if (/(blue hair|cyberpunk|jinx)/i.test(txt)) hair = [0.22, 0.48, 0.88];
  else if (/(purple hair|violet hair|raven|amethyst)/i.test(txt)) hair = [0.44, 0.22, 0.66];
  else if (/(brown hair|brunette|chestnut)/i.test(txt)) hair = [0.30, 0.19, 0.13];
  else if (heritageId === 'east_asian' || heritageId === 'southeast_asian' || heritageId === 'african' || heritageId === 'south_asian') {
    const darkHairs = [[0.09, 0.07, 0.07], [0.14, 0.09, 0.07], [0.20, 0.12, 0.09]];
    hair = darkHairs[h % darkHairs.length];
  } else {
    const hairs = [[0.11, 0.09, 0.09], [0.26, 0.16, 0.11], [0.38, 0.24, 0.15], [0.56, 0.38, 0.20]];
    hair = hairs[h % hairs.length];
  }

  // 4. Heritage & Personality-Matched 3D Hairstyle
  let hairstyle = isFemale ? 'long_wavy' : 'short_styled';
  if (!isFemale) {
    hairstyle = /(long|metal|rock|wizard|elf|samurai)/i.test(txt) ? 'ponytail' : 'short_styled';
  } else if (heritageId === 'african' && !/(straight|bob|bun)/i.test(txt)) {
    const afStyles = ['curly_voluminous', 'afro_puffs', 'twin_braids', 'high_bun'];
    hairstyle = afStyles[h % afStyles.length];
  } else if (/(bun|ballerina|elegant|geisha|classical|opera|royal)/i.test(txt)) {
    hairstyle = 'high_bun';
  } else if (/(braid|viking|nordic|folklore|warrior|archer)/i.test(txt)) {
    hairstyle = 'twin_braids';
  } else if (/(harley|twintail|cosplay|anime|idol|gamer|kawaii)/i.test(txt)) {
    hairstyle = 'twintails';
  } else if (/(ponytail|athlete|sport|runner|trainer|agent|widow|soldier)/i.test(txt)) {
    hairstyle = 'ponytail';
  } else if (/(bob|noir|paris|french|cyber|velvet|jazz)/i.test(txt)) {
    hairstyle = 'sleek_bob';
  } else if (/(afro|curly|curls|jamaica|brazil|samba|disco)/i.test(txt)) {
    hairstyle = 'curly_voluminous';
  } else if (/(goth|metal|punk|emo|dark|witch|sorceress|raven)/i.test(txt)) {
    hairstyle = 'goth_bangs';
  } else {
    const fStyles = ['long_wavy', 'high_bun', 'ponytail', 'sleek_bob', 'twin_braids', 'twintails'];
    hairstyle = fStyles[h % fStyles.length];
  }

  // Heritage-appropriate natural eye colors (rich warm brown/amber for Asian/African/Latina unless fantasy/European!)
  const darkEyePalette = [[0.24, 0.14, 0.09], [0.34, 0.20, 0.11], [0.46, 0.28, 0.12]];
  const variedEyePalette = [[0.26, 0.16, 0.10], [0.16, 0.48, 0.80], [0.16, 0.56, 0.36], [0.48, 0.32, 0.14], [0.48, 0.26, 0.72]];
  const useDarkEyes = (heritageId === 'east_asian' || heritageId === 'southeast_asian' || heritageId === 'african' || heritageId === 'south_asian') && !/(cyber|anime|magic|elf|witch|cosplay)/i.test(txt);
  const eyes = useDarkEyes ? darkEyePalette[h % darkEyePalette.length] : variedEyePalette[h % variedEyePalette.length];

  const lip = isFemale
    ? (heritageId === 'african' ? [0.64, 0.26, 0.34] : [0.80, 0.32, 0.42])
    : [skin[0] * 0.84, skin[1] * 0.74, skin[2] * 0.72];

  const acc = hexToRgb(charDef?.accent || '#f0b85b', 1).slice(0, 3);
  const darkBase = [0.15 + (h % 5) * 0.03, 0.12 + ((h >> 3) % 4) * 0.03, 0.22 + ((h >> 6) % 5) * 0.04];

  // Manicured glossy nail polish shade per character!
  const nailShades = [
    [0.86, 0.14, 0.28], // classic ruby red
    [0.94, 0.48, 0.62], // rose pink gloss
    [0.96, 0.80, 0.84], // french pearlescent blush
    [0.52, 0.12, 0.38], // velvet berry plum
    [0.92, 0.36, 0.32], // coral glam
    [Math.min(1, acc[0] * 0.92 + 0.08), Math.min(1, acc[1] * 0.55 + 0.10), Math.min(1, acc[2] * 0.65 + 0.12)]
  ];
  const nailCol = isFemale
    ? nailShades[h % nailShades.length]
    : [skin[0] * 0.96, skin[1] * 0.90, skin[2] * 0.88];

  return {
    isFemale,
    heritageId,
    heritageLabel: heritage.label,
    morph: heritage.morph,
    curveScale: heritage.curveScale,
    eyeTiltRad: heritage.eyeTiltRad,
    personalityId,
    personality,
    skin,
    hair,
    eyes,
    lip,
    hairstyle,
    outfitPrimary: acc,
    outfitSecondary: darkBase,
    outfitTrim: [0.96, 0.84, 0.46],
    nailCol,
    usesSkirt: isFemale,
    glasses: /(nerd|glasses|scientist|professor|coder|librarian|oracle|barbara)/i.test(txt)
  };
}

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

    const isSkinPx = (r, gr, b) => {
      const luma = r * 0.3 + gr * 0.59 + b * 0.11;
      return luma > 0.16 && luma < 0.93 && r >= gr * 0.95 && r >= b * 1.04 && (r - b) < 0.48;
    };

    const sampledSkin = avgBox(0.36, 0.28, 0.64, 0.52, isSkinPx);
    const sampledHair = avgBox(0.34, 0.12, 0.66, 0.26, (r, gr, b) => {
      const luma = r * 0.3 + gr * 0.59 + b * 0.11;
      return luma > 0.04 && luma < 0.58 && !(b > r * 1.25 && b > gr * 1.25);
    });
    const sampledOutfit = avgBox(0.28, 0.70, 0.72, 0.94, (r, gr, b) => (r + gr + b) > 0.10);

    const mix = (a, b, t) => [a[0] * (1 - t) + b[0] * t, a[1] * (1 - t) + b[1] * t, a[2] * (1 - t) + b[2] * t];
    return {
      skin: sampledSkin ? mix(fallback.skin, sampledSkin, 0.68) : fallback.skin,
      hair: sampledHair ? mix(fallback.hair, sampledHair, 0.38) : fallback.hair,
      outfitPrimary: sampledOutfit ? mix(fallback.outfitPrimary, sampledOutfit, 0.72) : fallback.outfitPrimary
    };
  } catch {
    return null;
  }
}

// =========================================================================
// HYPER-REALISTIC 256×256 3D EYEBALL IRIS TEXTURE (2:1 EQUIRECTANGULAR ASPECT!)
// =========================================================================
function buildEyeballUvCanvas(eyeRgb) {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const g = c.getContext('2d');
  const scG = g.createRadialGradient(128, 128, 16, 128, 128, 128);
  scG.addColorStop(0.0, '#ffffff');
  scG.addColorStop(0.65, '#f6f5f4');
  scG.addColorStop(1.0, '#e2c8ca');
  g.fillStyle = scG;
  g.fillRect(0, 0, S, S);

  g.save();
  g.translate(128, 128);
  g.scale(0.5, 1.0);
  g.fillStyle = rgbArrToCss([eyeRgb[0] * 0.22, eyeRgb[1] * 0.22, eyeRgb[2] * 0.22]);
  g.beginPath(); g.arc(0, 0, 52, 0, Math.PI * 2); g.fill();
  const ig = g.createRadialGradient(0, 7, 6, 0, 0, 45);
  ig.addColorStop(0.0, rgbArrToCss([Math.min(1, eyeRgb[0] * 1.48), Math.min(1, eyeRgb[1] * 1.48), Math.min(1, eyeRgb[2] * 1.48)]));
  ig.addColorStop(0.60, rgbArrToCss(eyeRgb));
  ig.addColorStop(1.0, rgbArrToCss([eyeRgb[0] * 0.34, eyeRgb[1] * 0.34, eyeRgb[2] * 0.34]));
  g.fillStyle = ig;
  g.beginPath(); g.arc(0, 0, 45, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    g.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.24)' : 'rgba(0,0,0,0.24)';
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(Math.cos(a) * 19, Math.sin(a) * 19);
    g.lineTo(Math.cos(a) * 44, Math.sin(a) * 44);
    g.stroke();
  }
  g.fillStyle = '#05060b';
  g.beginPath(); g.arc(0, 0, 21, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffffff';
  g.beginPath(); g.arc(-14, -14, 9.2, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.82)';
  g.beginPath(); g.arc(13, 12, 4.4, 0, Math.PI * 2); g.fill();
  g.restore();
  return c;
}

// =========================================================================
// 1024×1024 HERITAGE-ACCURATE 3D HEAD SKIN, MAKEUP & ANATOMY UV
// (Note: Brows & articulated lips are rendered as true 3D meshes so they animate!)
// =========================================================================
function buildHeadFaceUvCanvas(profile, portraitImg = null) {
  const W = 1024;
  const H = 1024;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');

  const sk = profile.skin;
  const skDark = [sk[0] * 0.78, sk[1] * 0.73, sk[2] * 0.70];
  const skMid = [sk[0] * 0.94, sk[1] * 0.92, sk[2] * 0.91];
  const skHi = [Math.min(1, sk[0] * 1.09), Math.min(1, sk[1] * 1.06), Math.min(1, sk[2] * 1.03)];

  const baseGrad = g.createLinearGradient(0, 0, 0, H);
  baseGrad.addColorStop(0.0, rgbArrToCss(skDark));
  baseGrad.addColorStop(0.24, rgbArrToCss(skHi));
  baseGrad.addColorStop(0.64, rgbArrToCss(sk));
  baseGrad.addColorStop(0.86, rgbArrToCss(skMid));
  baseGrad.addColorStop(1.0, rgbArrToCss(skDark));
  g.fillStyle = baseGrad;
  g.fillRect(0, 0, W, H);

  // Subtle organic skin pore texture
  for (let i = 0; i < 4600; i++) {
    const px = ((i * 137) % W);
    const py = ((i * 293 + ((i >> 5) * 47)) % H);
    g.fillStyle = i % 2 === 0 ? 'rgba(255,248,242,0.025)' : 'rgba(70,35,25,0.025)';
    g.fillRect(px, py, 2, 2);
  }

  const drawSoftRadial = (cx, cy, r, col) => {
    const rg = g.createRadialGradient(cx, cy, 4, cx, cy, r);
    rg.addColorStop(0, col);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  };

  // Sculpted natural rosy cheeks, nose-bridge highlight, under-nose & chin contour
  drawSoftRadial(420, 560, 76, profile.isFemale ? 'rgba(225,88,108,0.28)' : 'rgba(195,105,95,0.12)');
  drawSoftRadial(604, 560, 76, profile.isFemale ? 'rgba(225,88,108,0.28)' : 'rgba(195,105,95,0.12)');
  drawSoftRadial(512, 470, 52, 'rgba(255,248,240,0.20)');
  drawSoftRadial(512, 578, 22, 'rgba(255,248,242,0.22)');
  drawSoftRadial(512, 602, 22, 'rgba(65,30,24,0.22)');
  drawSoftRadial(512, 748, 36, 'rgba(255,245,238,0.16)');
  // Soft smoky eye socket shading around 3D eyeball seats
  drawSoftRadial(444, 502, 48, profile.isFemale ? 'rgba(92,42,64,0.38)' : 'rgba(62,40,34,0.28)');
  drawSoftRadial(580, 502, 48, profile.isFemale ? 'rgba(92,42,64,0.38)' : 'rgba(62,40,34,0.28)');
  drawSoftRadial(494, 550, 18, 'rgba(68,36,28,0.15)');
  drawSoftRadial(530, 550, 18, 'rgba(68,36,28,0.15)');

  // Gentle portrait complexion blend (never doubles animated 3D eyes/brows/mouth!)
  if (portraitImg && portraitImg.complete && portraitImg.naturalWidth > 40) {
    try {
      const iw = portraitImg.naturalWidth;
      const ih = portraitImg.naturalHeight;
      const tmp = document.createElement('canvas');
      tmp.width = 512;
      tmp.height = 512;
      const tg = tmp.getContext('2d');
      tg.drawImage(portraitImg, iw * 0.28, ih * 0.20, iw * 0.44, ih * 0.36, 0, 0, 512, 512);
      tg.globalCompositeOperation = 'destination-in';
      const mask = tg.createRadialGradient(256, 256, 48, 256, 256, 200);
      mask.addColorStop(0.0, 'rgba(0,0,0,0.34)');
      mask.addColorStop(0.60, 'rgba(0,0,0,0.18)');
      mask.addColorStop(1.0, 'rgba(0,0,0,0.0)');
      tg.fillStyle = mask;
      tg.fillRect(0, 0, 512, 512);
      g.save();
      g.globalAlpha = 0.26;
      g.drawImage(tmp, 512 - 150, 360, 300, 320);
      g.restore();
    } catch {}
  }

  g.save();
  // Crisp eyeliner wing, eyelid fold crease & lower waterline framing 3D eyeballs!
  const tiltPx = (profile.morph?.eyeTilt || 0) * 18;
  [444, 580].forEach((ex, idx) => {
    const dir = idx === 0 ? -1 : 1;
    // Upper eyelid crease (softer/closer for East Asian monolid/almond heritage!)
    g.strokeStyle = 'rgba(54, 24, 28, 0.48)';
    g.lineWidth = 3.2;
    g.beginPath();
    g.moveTo(ex - dir * 32, 482);
    g.quadraticCurveTo(ex, 462 - tiltPx * 0.2, ex + dir * 34, 478 - tiltPx * 0.5);
    g.stroke();
    // Crisp dark eyeliner & feminine winged outer lash
    g.strokeStyle = 'rgba(18, 8, 12, 0.90)';
    g.lineWidth = profile.isFemale ? 9.0 : 5.5;
    g.beginPath();
    g.moveTo(ex - dir * 32, 504);
    g.quadraticCurveTo(ex, 476, ex + dir * 34, 500 - tiltPx * 0.6);
    if (profile.isFemale) {
      g.lineTo(ex + dir * 44, 488 - tiltPx * 0.8);
    }
    g.stroke();
    // Inner tear-duct & lower lash line
    g.fillStyle = 'rgba(212, 126, 134, 0.55)';
    g.beginPath();
    g.arc(ex - dir * 30, 505, 4.8, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(72, 34, 40, 0.50)';
    g.lineWidth = 3.2;
    g.beginPath();
    g.moveTo(ex - 28, 513);
    g.quadraticCurveTo(ex, 524, ex + 28, 513);
    g.stroke();
  });

  // Heritage-scaled nostrils
  const nw = profile.morph?.noseWidth || 1.0;
  g.fillStyle = 'rgba(56, 22, 18, 0.54)';
  g.beginPath();
  g.ellipse(512 - 12 * nw, 592, 7.2 * nw, 4.2, 0.25, 0, Math.PI * 2);
  g.ellipse(512 + 12 * nw, 592, 7.2 * nw, 4.2, -0.25, 0, Math.PI * 2);
  g.fill();

  // Warm dark oral cavity backing right behind the articulated 3D lips, teeth & tongue!
  const mouthBg = g.createRadialGradient(512, 676, 6, 512, 676, 42);
  mouthBg.addColorStop(0.0, 'rgba(64, 14, 24, 0.92)');
  mouthBg.addColorStop(0.75, 'rgba(92, 24, 34, 0.68)');
  mouthBg.addColorStop(1.0, 'rgba(92, 24, 34, 0.0)');
  g.fillStyle = mouthBg;
  g.beginPath();
  g.ellipse(512, 676, 42, 20, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();

  // Seamless hairline crown blend (stays gracefully above brows!)
  const hairTop = g.createLinearGradient(0, 0, 0, 245);
  hairTop.addColorStop(0.0, rgbArrToCss(profile.hair));
  hairTop.addColorStop(0.54, rgbArrToCss(profile.hair));
  hairTop.addColorStop(1.0, 'rgba(0,0,0,0)');
  g.fillStyle = hairTop;
  g.fillRect(0, 0, W, 245);

  return c;
}

// =========================================================================
// 512×512 REALISTIC MULTI-TONE SILKY HAIR & FEMININE CLOTHING TEXTURES
// =========================================================================
export function buildHairStrandTextureCanvas(hairRgb) {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const g = c.getContext('2d');
  // Natural root-to-tip dimensional color depth
  const grad = g.createLinearGradient(0, 0, 0, S);
  grad.addColorStop(0.0, rgbArrToCss([hairRgb[0] * 0.65, hairRgb[1] * 0.65, hairRgb[2] * 0.65]));
  grad.addColorStop(0.38, rgbArrToCss(hairRgb));
  grad.addColorStop(0.78, rgbArrToCss([Math.min(1, hairRgb[0] * 1.14), Math.min(1, hairRgb[1] * 1.10), Math.min(1, hairRgb[2] * 1.08)]));
  grad.addColorStop(1.0, rgbArrToCss([hairRgb[0] * 0.88, hairRgb[1] * 0.86, hairRgb[2] * 0.84]));
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);

  // Ultra-fine multi-tone silky hair fibers (layered warm highlights & deep lowlights!)
  for (let x = 0; x < S; x += 2) {
    const f1 = Math.sin(x * 0.23) * 0.5 + 0.5;
    const f2 = Math.cos(x * 0.67 + 0.9) * 0.5 + 0.5;
    const f3 = Math.sin(x * 1.41) * 0.5 + 0.5;
    if (f1 * f2 > 0.36) {
      g.fillStyle = `rgba(255,244,230,${0.05 + f3 * 0.16})`;
    } else {
      g.fillStyle = `rgba(10,6,8,${0.08 + (1 - f1) * 0.24})`;
    }
    g.fillRect(x, 0, 1.8, S);
  }
  // Dual anisotropic Kajiya-Kay specular hair sheen ribbons!
  [120, 290].forEach((hy, i) => {
    const sh = g.createLinearGradient(0, hy - 34, 0, hy + 34);
    sh.addColorStop(0.0, 'rgba(255,250,244,0)');
    sh.addColorStop(0.5, i === 0 ? 'rgba(255,248,238,0.26)' : 'rgba(255,244,232,0.13)');
    sh.addColorStop(1.0, 'rgba(255,250,244,0)');
    g.fillStyle = sh;
    g.fillRect(0, hy - 34, S, 68);
  });
  return c;
}

export function buildFabricTextureCanvas(baseRgb, style = 'signature', trimRgb = [0.95, 0.84, 0.48]) {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const g = c.getContext('2d');
  g.fillStyle = rgbArrToCss(baseRgb);
  g.fillRect(0, 0, S, S);

  if (style === 'sundress') {
    // Romantic pastel floral sundress with delicate rosebuds, vines & scalloped lace hem!
    const bg = g.createLinearGradient(0, 0, 0, S);
    bg.addColorStop(0.0, rgbArrToCss([Math.min(1, baseRgb[0] * 1.08), Math.min(1, baseRgb[1] * 1.06), Math.min(1, baseRgb[2] * 1.08)]));
    bg.addColorStop(1.0, rgbArrToCss(baseRgb));
    g.fillStyle = bg;
    g.fillRect(0, 0, S, S);
    for (let fy = 36; fy < S - 48; fy += 72) {
      for (let fx = 36; fx < S; fx += 72) {
        const ox = fx + ((fy / 72) % 2) * 32;
        // Tiny leaf pair
        g.fillStyle = 'rgba(72, 152, 92, 0.55)';
        g.beginPath(); g.ellipse(ox - 10, fy + 8, 9, 4, -0.5, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.ellipse(ox + 10, fy + 8, 9, 4, 0.5, 0, Math.PI * 2); g.fill();
        // Delicate 5-petal blossom
        g.fillStyle = 'rgba(255, 240, 248, 0.86)';
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * Math.PI * 2;
          g.beginPath(); g.arc(ox + Math.cos(a) * 7, fy + Math.sin(a) * 7, 5.5, 0, Math.PI * 2); g.fill();
        }
        g.fillStyle = '#fbbf24';
        g.beginPath(); g.arc(ox, fy, 4, 0, Math.PI * 2); g.fill();
      }
    }
    // Delicate white eyelet lace border at hem!
    g.fillStyle = 'rgba(255,255,255,0.85)';
    g.fillRect(0, 474, S, 10);
    for (let x = 10; x < S; x += 20) {
      g.beginPath(); g.arc(x, 492, 8, 0, Math.PI * 2); g.fill();
    }
  } else if (style === 'chic_blazer') {
    // Crisp luxury woven tweed/bouclé blazer pattern with pearl buttons & gold trim!
    for (let y = 0; y < S; y += 8) {
      g.fillStyle = y % 16 === 0 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.12)';
      g.fillRect(0, y, S, 3);
    }
    for (let x = 0; x < S; x += 8) {
      g.fillStyle = x % 16 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.09)';
      g.fillRect(x, 0, 3, S);
    }
    // Center cream silk blouse V-peek + double-breasted gold buttons!
    g.fillStyle = '#fff9f2';
    g.beginPath(); g.moveTo(222, 0); g.lineTo(290, 0); g.lineTo(256, 250); g.closePath(); g.fill();
    [224, 288].forEach((bx) => {
      [270, 340, 410].forEach((by) => {
        g.fillStyle = rgbArrToCss(trimRgb);
        g.beginPath(); g.arc(bx, by, 7, 0, Math.PI * 2); g.fill();
      });
    });
  } else if (style === 'street') {
    g.fillStyle = rgbArrToCss([baseRgb[0] * 0.35 + 0.08, baseRgb[1] * 0.45 + 0.14, Math.min(1, baseRgb[2] * 0.7 + 0.35)]);
    g.fillRect(0, 0, S, S);
    for (let i = 0; i < S; i += 64) {
      g.fillStyle = 'rgba(255,255,255,0.38)';
      g.fillRect(i, 0, 22, S);
      g.fillRect(0, i, S, 22);
      g.fillStyle = 'rgba(15,24,48,0.42)';
      g.fillRect(i + 28, 0, 14, S);
      g.fillRect(0, i + 28, S, 14);
      g.fillStyle = rgbArrToCss(trimRgb, 0.45);
      g.fillRect(i + 48, 0, 4, S);
      g.fillRect(0, i + 48, S, 4);
    }
    g.fillStyle = 'rgba(0,0,0,0.22)';
    g.fillRect(244, 0, 24, S);
    for (let by = 52; by < S - 40; by += 66) {
      g.fillStyle = '#f8fafc';
      g.beginPath(); g.arc(256, by, 6, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(0,0,0,0.4)'; g.lineWidth = 1.5; g.stroke();
    }
  } else if (style === 'lounge') {
    for (let x = 0; x < S; x += 24) {
      for (let y = 0; y < S; y += 16) {
        const shift = ((x / 24) % 2) * 8;
        g.strokeStyle = 'rgba(255,255,255,0.22)';
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(x + 4, y + shift);
        g.lineTo(x + 12, y + 10 + shift);
        g.lineTo(x + 20, y + shift);
        g.stroke();
        g.strokeStyle = 'rgba(40,28,22,0.20)';
        g.lineWidth = 2.5;
        g.beginPath();
        g.moveTo(x + 4, y + 5 + shift);
        g.lineTo(x + 12, y + 15 + shift);
        g.lineTo(x + 20, y + 5 + shift);
        g.stroke();
      }
    }
  } else if (style === 'gala' || style === 'royal') {
    const foldG = g.createLinearGradient(0, 0, S, 0);
    for (let i = 0; i <= 16; i++) {
      foldG.addColorStop(i / 16, i % 2 === 0 ? 'rgba(255,255,255,0.20)' : 'rgba(0,0,0,0.20)');
    }
    g.fillStyle = foldG;
    g.fillRect(0, 0, S, S);
    g.fillStyle = rgbArrToCss(trimRgb);
    g.fillRect(0, 456, S, 10);
    g.fillRect(0, 488, S, 6);
    g.strokeStyle = rgbArrToCss(trimRgb);
    g.lineWidth = 3;
    for (let x = 16; x < S; x += 32) {
      g.beginPath();
      g.moveTo(x, 466); g.lineTo(x + 12, 477); g.lineTo(x, 488); g.lineTo(x - 12, 477); g.closePath();
      g.stroke();
    }
  } else if (style === 'action') {
    for (let x = 0; x < S; x += 6) {
      g.fillStyle = x % 12 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.12)';
      g.fillRect(x, 0, 3, S);
    }
    g.strokeStyle = 'rgba(255,255,255,0.25)';
    g.setLineDash([8, 6]);
    g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(190, 0); g.lineTo(190, S); g.moveTo(322, 0); g.lineTo(322, S); g.stroke();
    g.setLineDash([]);
  } else if (style === 'athleisure') {
    for (let y = 0; y < S; y += 8) {
      for (let x = 0; x < S; x += 8) {
        g.fillStyle = 'rgba(0,0,0,0.14)';
        g.fillRect(x, y, 3, 3);
      }
    }
    g.fillStyle = 'rgba(255,255,255,0.88)';
    g.fillRect(122, 0, 14, S);
    g.fillRect(376, 0, 14, S);
    g.fillStyle = '#cbd5e1';
    g.fillRect(253, 0, 6, S);
  } else {
    // Feminine Signature Stage silk satin + delicate corset seam contours + beaded lace sweetheart neckline!
    for (let y = 0; y < S; y += 4) {
      g.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.065)';
      g.fillRect(0, y, S, 2);
    }
    const drape = g.createLinearGradient(0, 0, S, 0);
    for (let i = 0; i <= 12; i++) {
      drape.addColorStop(i / 12, i % 2 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.10)');
    }
    g.fillStyle = drape;
    g.fillRect(0, 0, S, S);
    // Feminine princess seam piping
    g.strokeStyle = 'rgba(255,245,235,0.26)';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(202, 70); g.quadraticCurveTo(212, 260, 224, 480);
    g.moveTo(310, 70); g.quadraticCurveTo(300, 260, 288, 480);
    g.stroke();
    // Delicate shimmering pearl beading along sweetheart neckline!
    for (let x = 152; x <= 360; x += 13) {
      const dip = Math.max(0, 32 - Math.abs(x - 256) * 0.25);
      g.fillStyle = 'rgba(255,250,244,0.72)';
      g.beginPath(); g.arc(x, 62 + dip, 3.2, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = rgbArrToCss(trimRgb);
    g.fillRect(0, 480, S, 8);
  }
  return c;
}

function buildDenimPantsCanvas(baseRgb) {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const g = c.getContext('2d');
  g.fillStyle = rgbArrToCss(baseRgb);
  g.fillRect(0, 0, S, S);
  for (let y = 0; y < S; y += 3) {
    g.fillStyle = y % 6 === 0 ? 'rgba(255,255,255,0.055)' : 'rgba(0,0,0,0.075)';
    g.fillRect(0, y, S, 1.5);
  }
  const wash = g.createRadialGradient(128, 128, 10, 128, 128, 92);
  wash.addColorStop(0, 'rgba(220,232,248,0.16)');
  wash.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = wash;
  g.fillRect(0, 0, S, S);
  g.strokeStyle = 'rgba(218, 165, 76, 0.55)';
  g.setLineDash([5, 4]);
  g.lineWidth = 2;
  g.beginPath(); g.moveTo(64, 0); g.lineTo(64, S); g.moveTo(192, 0); g.lineTo(192, S); g.stroke();
  return c;
}

// =========================================================================
// 4. CHARACTER 3D PROFILE & TEXTURE CACHE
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
    eyeTexKey: `${keyBase}_eye`,
    hairTexKey: `${keyBase}_hair`,
    denimTexKey: `${keyBase}_denim`,
    fabricTexKeys: {},
    portraitLoaded: false
  };

  const uploadTextures = (imgEl = null) => {
    if (engine._disposed) return;
    try {
      engine.uploadCanvasTexture(profile.faceTexKey, buildHeadFaceUvCanvas(profile, imgEl), { repeat: false });
      engine.uploadCanvasTexture(profile.eyeTexKey, buildEyeballUvCanvas(profile.eyes), { repeat: false });
      engine.uploadCanvasTexture(profile.hairTexKey, buildHairStrandTextureCanvas(profile.hair), { repeat: true });
      engine.uploadCanvasTexture(profile.denimTexKey, buildDenimPantsCanvas([0.16, 0.24, 0.38]), { repeat: true });
      STUDIO_SFW_OUTFITS.forEach((o) => {
        const colors = getOutfitPalette(profile, o.id);
        const fKey = `${keyBase}_fab_${o.id}`;
        engine.uploadCanvasTexture(fKey, buildFabricTextureCanvas(colors.top, o.id, colors.trim), { repeat: true });
        profile.fabricTexKeys[o.id] = fKey;
      });
    } catch {}
  };

  uploadTextures(null);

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
  if (outfitId === 'sundress') {
    return profile.isFemale
      ? { top: [0.95, 0.64, 0.74], bottom: [0.95, 0.64, 0.74], jacket: null, shoes: [0.92, 0.78, 0.64], trim: [1.0, 0.96, 0.94], skirt: 'flared', boots: 'shoe', gloves: false, denim: false, ribbonBow: true, sleeveless: true, roughness: 0.44 }
      : { top: [0.92, 0.90, 0.84], bottom: [0.24, 0.30, 0.38], jacket: null, shoes: [0.54, 0.36, 0.22], trim: [0.88, 0.76, 0.50], skirt: null, boots: 'shoe', gloves: false, denim: false, roughness: 0.62 };
  }
  if (outfitId === 'chic_blazer') {
    return profile.isFemale
      ? { top: [0.88, 0.22, 0.40], bottom: [0.14, 0.12, 0.18], jacket: [0.88, 0.22, 0.40], shoes: [0.14, 0.10, 0.14], trim: [0.96, 0.84, 0.46], skirt: 'mini', boots: 'ankle', gloves: false, denim: false, ribbonBow: false, roughness: 0.42 }
      : { top: [0.96, 0.96, 0.98], bottom: [0.14, 0.16, 0.22], jacket: [0.16, 0.20, 0.30], shoes: [0.12, 0.10, 0.10], trim: [0.94, 0.82, 0.44], skirt: null, boots: 'shoe', gloves: false, denim: false, roughness: 0.44 };
  }
  if (outfitId === 'gala') {
    return profile.isFemale
      ? { top: [p[0] * 0.88 + 0.10, p[1] * 0.34, p[2] * 0.48 + 0.10], bottom: [p[0] * 0.85 + 0.08, p[1] * 0.32, p[2] * 0.44 + 0.08], jacket: null, shoes: [0.90, 0.76, 0.38], trim: [0.98, 0.88, 0.50], skirt: 'gown', boots: 'ankle', gloves: false, satinGloves: true, denim: false, sleeveless: true, ribbonBow: true, roughness: 0.24 }
      : { top: [0.95, 0.96, 0.98], bottom: [0.09, 0.10, 0.14], jacket: [0.10, 0.11, 0.16], shoes: [0.08, 0.08, 0.10], trim: [0.95, 0.82, 0.42], skirt: null, boots: 'shoe', gloves: false, denim: false, roughness: 0.38 };
  }
  if (outfitId === 'street') {
    return {
      top: [0.24, 0.38, 0.64],
      bottom: [0.18, 0.26, 0.40],
      jacket: null,
      shoes: profile.isFemale ? [0.64, 0.38, 0.18] : [0.92, 0.92, 0.94],
      trim: [0.88, 0.78, 0.55],
      skirt: null,
      boots: profile.isFemale ? 'ankle' : 'shoe',
      gloves: false,
      denim: true,
      roughness: 0.70
    };
  }
  if (outfitId === 'action') {
    return {
      top: [0.34, 0.30, 0.24],
      bottom: [0.22, 0.20, 0.18],
      jacket: null,
      shoes: [0.12, 0.11, 0.12],
      trim: [0.82, 0.70, 0.44],
      skirt: profile.isFemale ? 'mini' : null,
      boots: 'tall',
      gloves: true,
      denim: false,
      roughness: 0.52
    };
  }
  if (outfitId === 'royal') {
    return {
      top: [0.48, 0.20, 0.46],
      bottom: [0.92, 0.90, 0.84],
      jacket: null,
      shoes: [0.28, 0.18, 0.14],
      trim: [0.96, 0.80, 0.34],
      skirt: profile.isFemale ? 'gown' : null,
      boots: 'tall',
      gloves: true,
      denim: false,
      pauldrons: true,
      roughness: 0.38
    };
  }
  if (outfitId === 'athleisure') {
    return {
      top: [p[0] * 0.88 + 0.08, p[1] * 0.88 + 0.08, p[2] * 0.88 + 0.08],
      bottom: [0.13, 0.14, 0.19],
      jacket: null,
      shoes: [0.95, 0.96, 0.98],
      trim: [0.42, 0.86, 0.98],
      skirt: null,
      boots: 'shoe',
      gloves: false,
      denim: false,
      roughness: 0.48
    };
  }
  if (outfitId === 'lounge') {
    return {
      top: [0.90, 0.84, 0.78],
      bottom: [0.16, 0.18, 0.24],
      jacket: null,
      shoes: [0.16, 0.14, 0.16],
      trim: [0.94, 0.88, 0.80],
      skirt: null,
      boots: 'ankle',
      gloves: false,
      denim: false,
      sweater: true,
      roughness: 0.80
    };
  }
  return {
    top: p,
    bottom: profile.isFemale ? [p[0] * 0.85, p[1] * 0.82, p[2] * 0.88] : s,
    jacket: profile.isFemale ? null : [s[0] * 1.15, s[1] * 1.15, s[2] * 1.15],
    shoes: [0.14, 0.10, 0.16],
    trim,
    skirt: profile.isFemale ? 'flared' : null,
    boots: profile.isFemale ? 'tall' : 'shoe',
    gloves: false,
    denim: !profile.isFemale,
    ribbonBow: profile.isFemale,
    sleeveless: profile.isFemale,
    roughness: 0.40
  };
}

// =========================================================================
// 5. DRAW REALISTIC ARTICULATED 3D CHARACTER (5-FINGER HANDS + NAILS,
//    OPENABLE MOUTH WITH TEETH & TONGUE, EMOTIONS, LIP-SYNC & DRAG HANDLES!)
// =========================================================================
const _mRoot = mat4.create();
const _mTorso = mat4.create();
const _mHead = mat4.create();
const _mJoint = mat4.create();
const _mJoint2 = mat4.create();
const _mHand = mat4.create();
const _mFing = mat4.create();
const _mTmp = mat4.create();

function mulTRS(out, parent, tx, ty, tz, rx, ry, rz, sx = 1, sy = 1, sz = 1) {
  mat4.fromTRS(_mTmp, tx, ty, tz, rx, ry, rz, sx, sy, sz);
  mat4.multiply(out, parent, _mTmp);
  return out;
}

function matPos(m) {
  return [m[12], m[13], m[14]];
}

// Renders an articulated 5-fingered sculpted human hand with clearly visible curved almond fingernails on ALL 5 fingers!
function drawRealisticHand3D(engine, M, parentForearmMat, {
  side = 1,
  skinMat,
  gloveMat = null,
  nailCol = [0.90, 0.24, 0.40, 1],
  curl = 0.32,
  splay = 0.08,
  peaceSign = false,
  fem = true
} = {}) {
  const hs = fem ? 0.94 : 1.08;
  mulTRS(_mHand, parentForearmMat, 0, -0.252, 0.004, 0.06, side * 0.18, 0, hs, hs, hs);
  engine.drawMesh(M.palm, _mHand, gloveMat || skinMat);

  const nailMat = {
    color: nailCol,
    roughness: 0.10,
    metalness: 0.16,
    procTex: 6.0
  };

  // Sculpted 2-Segment Thumb + Glossy Curved Thumbnail!
  const thumbSide = -side;
  mulTRS(_mFing, _mHand, thumbSide * 0.032, -0.022, 0.012, -0.22 + curl * 0.35, 0, thumbSide * (0.56 - curl * 0.18), 0.056, 0.036, 0.056);
  engine.drawMesh(M.finger, _mFing, gloveMat || skinMat);
  mulTRS(_mTmp, _mFing, 0, -0.90, 0, curl * 0.42, 0, -thumbSide * 0.12, 0.88, 0.78, 0.88);
  engine.drawMesh(M.finger, _mTmp, skinMat);
  mulTRS(_mFing, _mTmp, 0, -0.78, -0.108, 0.05, 0, 0, 1.05, fem ? 1.15 : 0.82, 1.0);
  engine.drawMesh(M.nail, _mFing, nailMat);

  // 4 Articulated Fingers (Index, Middle, Ring, Pinky) + Clearly Visible Curved Manicured Nails!
  const specs = [
    { x: -side * 0.021, len: 0.070, rad: 0.049, sp: -side * (peaceSign ? 0.22 : splay * 1.2) },
    { x: -side * 0.007, len: 0.077, rad: 0.050, sp:  side * (peaceSign ? 0.18 : -splay * 0.35) },
    { x:  side * 0.007, len: 0.072, rad: 0.048, sp:  side * (splay * 0.45) },
    { x:  side * 0.020, len: 0.057, rad: 0.042, sp:  side * (splay * 1.3) }
  ];
  specs.forEach((f, idx) => {
    const fCurl = peaceSign ? (idx <= 1 ? 0.02 : 1.15) : (curl + idx * 0.06);
    mulTRS(_mFing, _mHand, f.x, -0.078, 0.002, fCurl * 0.85, 0, f.sp, f.rad, f.len * 0.58, f.rad);
    engine.drawMesh(M.finger, _mFing, gloveMat || skinMat);
    mulTRS(_mTmp, _mFing, 0, -0.92, 0, fCurl * 0.65, 0, 0, 0.90, 0.78, 0.90);
    engine.drawMesh(M.finger, _mTmp, skinMat);
    // Curved sculpted almond nail on every fingertip!
    mulTRS(_mFing, _mTmp, 0, -0.76, -0.108, 0.06, 0, 0, 1.06, fem ? 1.22 : 0.80, 1.0);
    engine.drawMesh(M.nail, _mFing, nailMat);
  });

  return matPos(_mHand);
}

export function drawDetailedCharacter3D(engine, profile, {
  x = 0,
  y = 0,
  z = 0,
  yaw = 0,
  time = 0,
  walkPhase = 0,
  speedRatio = 0,
  pose = 'standing',
  emotion = 'happy',
  lipSync = 0,
  outfitId = 'signature',
  hairOverride = 'auto',
  speaking = false,
  selected = false,
  dragPose = null,
  landSquish = 0,
  effortLevel = 0.65,
  scale = 1.0
} = {}) {
  const M = ensureCharacter3dMeshes(engine);
  const fem = Boolean(profile.isFemale);
  const s = scale * (fem ? 0.97 : 1.04);
  const pal = getOutfitPalette(profile, outfitId);
  const hairStyle = hairOverride && hairOverride !== 'auto' ? hairOverride : profile.hairstyle;
  const dp = dragPose || {};
  const effortBoost = 0.8 + Math.max(0, Math.min(1, effortLevel)) * 0.45;
  const persSway = (profile.personality?.idleSway || 1.0) * effortBoost;
  const useCurvy = fem && (profile.curveScale || 1.0) >= 1.08;

  const skinCol = [profile.skin[0], profile.skin[1], profile.skin[2], 1];
  const botCol = [pal.bottom[0], pal.bottom[1], pal.bottom[2], 1];
  const shoeCol = [pal.shoes[0], pal.shoes[1], pal.shoes[2], 1];
  const trimCol = [pal.trim[0], pal.trim[1], pal.trim[2], 1];
  const nailCol = [profile.nailCol[0], profile.nailCol[1], profile.nailCol[2], 1];
  const fabTex = profile.fabricTexKeys?.[outfitId] || null;

  const skinMat = { color: skinCol, roughness: 0.50, metalness: 0.0, procTex: 5.0 };
  const topMat = { color: [1, 1, 1, 1], texKey: fabTex, uvScale: [1, 1], roughness: pal.roughness, metalness: outfitId === 'gala' ? 0.18 : 0.04, procTex: 6.0 };
  const botMat = pal.denim
    ? { color: [1, 1, 1, 1], texKey: profile.denimTexKey, uvScale: [2, 2], roughness: 0.72, metalness: 0.02, procTex: 6.0 }
    : { color: botCol, roughness: pal.roughness, metalness: 0.05, procTex: 6.0 };
  const shoeMat = { color: shoeCol, roughness: 0.24, metalness: 0.20, procTex: 6.0 };
  const trimMat = { color: trimCol, roughness: 0.22, metalness: 0.76, procTex: 6.0 };
  const gloveMat = pal.gloves
    ? { color: [0.12, 0.11, 0.14, 1], roughness: 0.42, metalness: 0.12, procTex: 6.0 }
    : pal.satinGloves
      ? { color: [pal.top[0] * 0.92, pal.top[1] * 0.85, pal.top[2] * 0.92, 1], roughness: 0.24, metalness: 0.16, procTex: 6.0 }
      : null;

  const isSeated = (pose === 'seated' || pose === 'couch_lounge') && speedRatio < 0.08;
  const breath = Math.sin(time * 2.1 + (profile.charId.length || 1)) * 0.008;
  const stride = Math.sin(walkPhase) * Math.min(1, speedRatio);
  const walkBob = Math.abs(Math.cos(walkPhase)) * Math.min(1, speedRatio) * 0.042;

  // Dynamic Directional Soft Shadows + Altitude-Aware Gravity Shadow & Drop Ring!
  const alt = Math.max(0, y);
  const shadowFade = Math.max(0.18, 1.0 - alt * 0.36);
  const shadowSpread = 1.0 + alt * 0.42;
  // 1. Primary elongated Hollywood Softbox Directional Shadow (cast opposite sunDir [0.34, 0.84, 0.54])
  const shOffX = -0.34 - alt * 0.28;
  const shOffZ = -0.52 - alt * 0.38;
  const shLen = (isSeated ? 1.05 : 1.68) * s * shadowSpread;
  const shWid = 0.86 * s * shadowSpread;
  engine.drawPart('plane', x + shOffX, 0.019, z + shOffZ, 0, 0.56, 0, shWid, 1, shLen, {
    color: [0.015, 0.01, 0.028, 0.44 * shadowFade],
    roughness: 1.0,
    alphaMask: 1.0
  });
  // 2. Soft Secondary Rim-Light Fill Shadow (cast opposite second studio softbox)
  engine.drawPart('plane', x + 0.24 + alt * 0.16, 0.018, z - 0.32 - alt * 0.20, 0, -0.48, 0, 0.72 * s * shadowSpread, 1, 1.15 * s * shadowSpread, {
    color: [0.02, 0.012, 0.035, 0.24 * shadowFade],
    roughness: 1.0,
    alphaMask: 1.0
  });
  // 3. Direct Under-Body Ambient Occlusion Contact Shadow
  engine.drawPart('plane', x, 0.022, z, 0, 0, 0, 1.08 * s * shadowSpread, 1, 1.02 * s * shadowSpread, {
    color: [0.01, 0.008, 0.02, 0.62 * shadowFade],
    roughness: 1.0,
    alphaMask: 1.0
  });
  // 4. Airborne Gravity Drop Target Ring when lifted above floor!
  if (alt > 0.06) {
    engine.drawPart('plane', x, 0.026, z, 0, time * 2.2, 0, 0.72 * s, 1, 0.72 * s, {
      color: [0.38, 0.88, 1.0, 0.65],
      emissive: 1.1,
      alphaMask: 2.0
    });
  }
  if (selected) {
    const pulse = 1.08 + Math.sin(time * 4.5) * 0.07;
    engine.drawPart('plane', x, 0.028, z, 0, time * 0.8, 0, 1.25 * s * pulse, 1, 1.25 * s * pulse, {
      color: [0.98, 0.82, 0.32, 0.82],
      emissive: 1.25,
      alphaMask: 2.0
    });
  }

  const squishDrop = Math.max(0, landSquish) * 0.085;
  let pelvisY = (isSeated ? 0.50 : 0.89 + walkBob) - squishDrop;
  let rootPitch = (isSeated ? (pose === 'couch_lounge' ? -0.18 : -0.07) : Math.min(1, speedRatio) * 0.06) + (dp.hipPitch || 0) + squishDrop * 0.8;
  let hipSway = (isSeated
    ? (pose === 'couch_lounge' ? 0.12 : 0)
    : Math.sin(walkPhase) * Math.min(1, speedRatio) * 0.045 +
      (pose === 'spotlight' ? 0.095 : pose === 'ballet' ? -0.07 : pose === 'shy_pose' ? 0.05 : 0) +
      Math.sin(time * 1.4) * 0.016 * persSway) + (dp.hipRoll || 0);
  if (pose === 'bow') {
    pelvisY = 0.82 - squishDrop;
    rootPitch = 0.34 + (dp.hipPitch || 0);
  } else if (pose === 'hero') {
    pelvisY = 0.85 - squishDrop;
  }

  mat4.fromTRS(_mRoot, x, y + pelvisY, z, rootPitch, yaw, hipSway, s, s, s);

  const baseTorsoPitch =
    (pose === 'rehearse' ? Math.sin(time * 3.1) * 0.04 : 0) +
    (pose === 'bow' ? 0.24 : 0) +
    (pose === 'couch_lounge' ? -0.12 : 0) +
    (emotion === 'sad' ? 0.08 : emotion === 'confident' ? -0.05 : 0);
  const baseTorsoYaw =
    (pose === 'spotlight' ? 0.18 : pose === 'hero' ? -0.22 : pose === 'ballet' ? 0.14 : 0) +
    Math.sin(time * 0.9) * 0.035 * persSway;
  const baseTorsoRoll = pose === 'couch_lounge' ? -0.14 : pose === 'shy_pose' ? 0.06 : 0;

  mulTRS(
    _mTorso,
    _mRoot,
    0,
    0.0,
    0,
    baseTorsoPitch + (dp.torsoPitch || 0) + (dp.chestPitch || 0),
    baseTorsoYaw + (dp.torsoYaw || 0) + (dp.chestYaw || 0),
    baseTorsoRoll + (dp.torsoRoll || 0),
    1,
    1 + breath,
    1
  );

  // 16 Interactive 3D Touch & Pose Handle Positions (live world XYZ!)
  const handles = {
    waist: matPos(_mTorso),
    chest: [x, y + pelvisY + 0.44 * s, z],
    hipL: [x - 0.14 * s, y + pelvisY + 0.10 * s, z],
    hipR: [x + 0.14 * s, y + pelvisY + 0.10 * s, z],
    neck: [x, y + pelvisY + 0.66 * s, z],
    head: [x, y + pelvisY + 0.78 * s, z],
    chin: [x, y + pelvisY + 0.72 * s, z],
    shoulderL: [x, y + pelvisY + 0.55 * s, z],
    shoulderR: [x, y + pelvisY + 0.55 * s, z],
    elbowL: [x, y + pelvisY + 0.35 * s, z],
    elbowR: [x, y + pelvisY + 0.35 * s, z],
    handL: [x, y + pelvisY + 0.20 * s, z],
    handR: [x, y + pelvisY + 0.20 * s, z],
    kneeL: [x, y + pelvisY - 0.38 * s, z],
    kneeR: [x, y + pelvisY - 0.38 * s, z],
    footL: [x, y + 0.1, z],
    footR: [x, y + 0.1, z]
  };
  mulTRS(_mJoint, _mTorso, 0, 0.26, 0.02, 0, 0, 0, 1, 1, 1);
  handles.waist = matPos(_mJoint);
  mulTRS(_mJoint, _mTorso, 0, 0.44, 0.09, 0, 0, 0, 1, 1, 1);
  handles.chest = matPos(_mJoint);
  mulTRS(_mJoint, _mTorso, -0.155, 0.10, 0.02, 0, 0, 0, 1, 1, 1);
  handles.hipL = matPos(_mJoint);
  mulTRS(_mJoint, _mTorso, 0.155, 0.10, 0.02, 0, 0, 0, 1, 1, 1);
  handles.hipR = matPos(_mJoint);

  // 1. HOURGLASS ANATOMICAL TORSO + FEMININE TAILORED CLOTHING (ALWAYS CLOTHED!)
  engine.drawMesh(fem ? (useCurvy ? M.torsoFCurvy : M.torsoF) : M.torsoM, _mTorso, skinMat);
  const garmentTorsoMesh = pal.sweater
    ? (fem ? M.sweaterF : M.sweaterM)
    : (fem ? (useCurvy ? M.topFCurvy : M.topF) : M.topM);
  engine.drawMesh(garmentTorsoMesh, _mTorso, topMat);

  // Feminine Turtleneck / Pearl Choker / Sweetheart Collar & Waist Ribbon Bow!
  if (pal.sweater) {
    engine.drawChild('cyl', _mTorso, 0, 0.655, 0.002, 0, 0, 0, 0.128, 0.105, 0.128, topMat);
  } else {
    if (outfitId === 'street' || outfitId === 'royal') {
      engine.drawChild('cyl', _mTorso, 0, 0.592, 0.005, 0.06, 0, 0, 0.132, 0.032, 0.118, outfitId === 'street' ? topMat : trimMat);
    }
    if (fem) {
      // Delicate pearl/velvet choker & shimmering teardrop pendant resting at collarbone!
      engine.drawChild('cyl', _mTorso, 0, 0.635, 0.004, 0, 0, 0, 0.098, 0.012, 0.098, { color: [0.12, 0.08, 0.14, 1], roughness: 0.30, procTex: 6.0 });
      engine.drawChild('sphere', _mTorso, 0, 0.616, 0.060, 0, 0, 0, 0.020, 0.022, 0.015, trimMat);
    }
  }

  if (pal.jacket) {
    engine.drawMesh(fem ? M.jacketF : M.jacketM, _mTorso, { color: [pal.jacket[0], pal.jacket[1], pal.jacket[2], 1], roughness: 0.44, procTex: 6.0 });
  }

  if (outfitId === 'action') {
    [-0.082, 0.082].forEach((sx) => {
      engine.drawChild('box', _mTorso, sx, 0.44, 0.076, 0.14, 0, sx > 0 ? -0.14 : 0.14, 0.022, 0.36, 0.018, { color: [0.22, 0.14, 0.10, 1], roughness: 0.42, procTex: 6.0 });
    });
  } else if (pal.pauldrons) {
    [-1, 1].forEach((sd) => {
      engine.drawChild('sphereHi', _mTorso, sd * (fem ? 0.188 : 0.23), 0.568, 0, 0, 0, -sd * 0.28, 0.125, 0.082, 0.128, trimMat);
    });
  }

  // Slender Hourglass Waist Belt / Feminine Satin Waist Ribbon & Bow!
  const waistY = 0.268;
  const beltMat = pal.ribbonBow
    ? { color: [pal.trim[0], pal.trim[1], pal.trim[2], 1], roughness: 0.28, metalness: 0.18, procTex: 6.0 }
    : { color: [0.14, 0.11, 0.10, 1], roughness: 0.34, metalness: 0.18, procTex: 6.0 };
  engine.drawChild('cyl', _mTorso, 0, waistY, 0.006, 0, 0, 0, fem ? 0.215 : 0.285, 0.038, fem ? 0.168 : 0.215, beltMat);
  if (pal.ribbonBow) {
    // Cute sculpted satin bow loops at slender hourglass waist!
    engine.drawChild('sphere', _mTorso, -0.024, waistY, 0.095, 0, 0.2, 0.25, 0.044, 0.026, 0.022, beltMat);
    engine.drawChild('sphere', _mTorso, 0.024, waistY, 0.095, 0, -0.2, -0.25, 0.044, 0.026, 0.022, beltMat);
    engine.drawChild('sphere', _mTorso, 0, waistY, 0.098, 0, 0, 0, 0.020, 0.020, 0.020, trimMat);
  } else {
    engine.drawChild('box', _mTorso, 0, waistY, fem ? 0.092 : 0.116, 0, 0, 0, 0.048, 0.040, 0.018, trimMat);
  }
  if (outfitId === 'action') {
    engine.drawChild('box', _mTorso, -0.145, 0.21, 0.03, 0, 0.2, 0, 0.052, 0.082, 0.052, beltMat);
    engine.drawChild('box', _mTorso, 0.145, 0.21, 0.03, 0, -0.2, 0, 0.052, 0.082, 0.052, beltMat);
  }

  // Feminine Hourglass Flared Pleated Skirt / Sundress / Evening Gown (anchored cleanly at slender waist!)
  if (pal.skirt) {
    const skMesh = pal.skirt === 'gown' ? M.skirtGown : pal.skirt === 'flared' ? M.skirtFlared : M.skirtMini;
    const skPitch = isSeated ? -1.16 : 0;
    const skY = isSeated ? 0.18 : 0.255;
    const skZ = isSeated ? 0.06 : 0.005;
    mulTRS(_mJoint, _mRoot, 0, skY, skZ, skPitch, 0, 0, 1, 1, 1);
    const skMat = (pal.skirt === 'gown' || outfitId === 'sundress' || outfitId === 'signature') ? topMat : botMat;
    engine.drawMesh(skMesh, _mJoint, skMat);
    if (pal.pauldrons && !isSeated) {
      engine.drawChild('box', _mJoint, 0, -0.34, 0.175, -0.14, 0, 0, 0.13, 0.62, 0.02, trimMat);
    }
  }

  // 2. ARTICULATED LEGS WITH SEAMLESS KNEE CAPS, HEELS / BOOTS & DRAG POSING!
  const hipX = fem ? 0.094 : 0.106;
  const thighMesh = fem ? M.thighF : M.thighM;
  const calfMesh = fem ? M.calfF : M.calfM;
  const legsClothed = !pal.skirt;

  [-1, 1].forEach((side) => {
    let thighPitch = side < 0 ? stride * 0.56 : -stride * 0.56;
    let kneePitch = side < 0 ? Math.max(0, -stride * 0.52) : Math.max(0, stride * 0.52);
    let hipRoll = 0;

    if (isSeated) {
      thighPitch = pose === 'couch_lounge' ? (side > 0 ? -1.28 : -1.52) : -1.48;
      kneePitch = pose === 'couch_lounge' ? (side > 0 ? 1.12 : 1.48) : 1.44;
      hipRoll = side * (pose === 'couch_lounge' ? 0.02 : fem ? 0.025 : 0.085);
    } else if (pose === 'spotlight' && side > 0) {
      thighPitch = -0.16;
      kneePitch = 0.22;
      hipRoll = 0.085;
    } else if (pose === 'ballet' && side > 0) {
      thighPitch = -0.34;
      kneePitch = 0.58;
      hipRoll = 0.18;
    } else if (pose === 'hero') {
      thighPitch = side < 0 ? -0.22 : 0.24;
      kneePitch = side < 0 ? 0.28 : 0.14;
      hipRoll = side * 0.14;
    } else if (pose === 'bow' && side > 0) {
      thighPitch = 0.26;
      kneePitch = 0.32;
      hipRoll = -0.06;
    } else if (pose === 'shy_pose') {
      hipRoll = -side * 0.035;
      kneePitch = 0.08;
    }

    // Apply direct 3D drag offsets for left/right leg!
    if (side < 0) {
      thighPitch += dp.legLPitch || 0;
      hipRoll += dp.legLRoll || 0;
      kneePitch = Math.max(0, kneePitch + (dp.kneeL || 0));
    } else {
      thighPitch += dp.legRPitch || 0;
      hipRoll += dp.legRRoll || 0;
      kneePitch = Math.max(0, kneePitch + (dp.kneeR || 0));
    }

    mulTRS(_mJoint, _mRoot, side * hipX, 0.05, 0, thighPitch, 0, hipRoll, 1, 1, 1);
    engine.drawMesh(thighMesh, _mJoint, legsClothed ? botMat : skinMat);
    engine.drawChild('sphere', _mJoint, 0, -0.415, 0.008, 0, 0, 0, 0.095, 0.094, 0.095, legsClothed ? botMat : skinMat);

    mulTRS(_mJoint2, _mJoint, 0, -0.415, 0, kneePitch + squishDrop * 2.2, 0, 0, 1, 1, 1);
    if (side < 0) handles.kneeL = matPos(_mJoint2);
    else handles.kneeR = matPos(_mJoint2);
    engine.drawMesh(calfMesh, _mJoint2, legsClothed ? botMat : skinMat);

    if (pal.boots === 'tall' || pal.boots === 'ankle') {
      mulTRS(_mJoint, _mJoint2, 0, -0.415, 0.008, isSeated ? 0.06 : 0, 0, 0, 1, 1, 1);
      engine.drawMesh(pal.boots === 'tall' ? M.bootTall : M.bootAnkle, _mJoint, shoeMat);
      engine.drawMesh(M.shoe, _mJoint, shoeMat);
      engine.drawChild('cyl', _mJoint, 0, pal.boots === 'tall' ? 0.35 : 0.125, 0, 0, 0, 0, 0.112, 0.016, 0.118, trimMat);
      if (side < 0) handles.footL = matPos(_mJoint);
      else handles.footR = matPos(_mJoint);
    } else {
      mulTRS(_mJoint, _mJoint2, 0, -0.415, 0.015, isSeated ? 0.06 : 0, 0, 0, 1, 1, 1);
      engine.drawMesh(M.shoe, _mJoint, shoeMat);
      if (fem && (outfitId === 'sundress' || outfitId === 'gala')) {
        // Delicate ankle strap & slim heel!
        engine.drawChild('cyl', _mJoint, 0, 0.075, -0.005, 0, 0, 0, 0.072, 0.012, 0.074, trimMat);
        engine.drawChild('cyl', _mJoint, 0, -0.010, -0.042, 0, 0, 0, 0.018, 0.042, 0.018, shoeMat);
      } else {
        engine.drawChild('box', _mJoint, 0, 0.008, 0.045, 0, 0, 0, 0.088, 0.016, 0.215, { color: [0.95, 0.96, 0.98, 1], roughness: 0.45, procTex: 6.0 });
      }
      if (side < 0) handles.footL = matPos(_mJoint);
      else handles.footR = matPos(_mJoint);
    }
    // Per-foot grounded AO shadow directly underneath each heel/boot!
    if (!isSeated && alt < 0.85) {
      const fPos = side < 0 ? handles.footL : handles.footR;
      engine.drawPart('plane', fPos[0], 0.023, fPos[2], 0, yaw, 0, 0.26 * s, 1, 0.34 * s, {
        color: [0.01, 0.008, 0.02, 0.48 * shadowFade],
        roughness: 1.0,
        alphaMask: 1.0
      });
    }
  });

  // 3. ARTICULATED ARMS WITH SEAMLESS DELTOID CAPS, ELBOWS, 5-FINGERED HANDS + MANICURED NAILS!
  const shX = fem ? 0.150 : 0.194;
  const shY = 0.546;
  const uArmMesh = fem ? M.upperArmF : M.upperArmM;
  const fArmMesh = fem ? M.forearmF : M.forearmM;
  const longSleeves = outfitId === 'lounge' || outfitId === 'street' || outfitId === 'chic_blazer' || (!fem && outfitId === 'gala') || Boolean(pal.jacket) || outfitId === 'royal';
  const shortSleeves = !pal.sleeveless && (outfitId === 'action' || outfitId === 'athleisure');
  const uArmMat = longSleeves
    ? (pal.jacket ? { color: [pal.jacket[0], pal.jacket[1], pal.jacket[2], 1], roughness: 0.46, procTex: 6.0 } : topMat)
    : shortSleeves ? topMat : skinMat;
  const fArmMat = longSleeves ? uArmMat : pal.satinGloves ? gloveMat : skinMat;

  [-1, 1].forEach((side) => {
    let shPitch = side < 0 ? -stride * 0.48 : stride * 0.48;
    let shRoll = side * 0.12;
    let elPitch = -0.18 - Math.abs(stride) * 0.22;
    let handCurl = 0.30;
    let handSplay = 0.08;
    let peaceSign = false;

    if (isSeated) {
      if (pose === 'couch_lounge') {
        shPitch = side < 0 ? -0.30 : -0.62;
        shRoll = side < 0 ? -0.45 : 0.22;
        elPitch = side < 0 ? -0.42 : -1.05;
        handCurl = 0.18;
      } else {
        shPitch = -0.45;
        shRoll = side * 0.17;
        elPitch = -0.84;
        handCurl = 0.24;
      }
    } else if (pose === 'wave' && side > 0) {
      shPitch = -2.18;
      shRoll = 0.52 + Math.sin(time * 7.2) * 0.18;
      elPitch = -0.88 + Math.sin(time * 7.2) * 0.20;
      handCurl = 0.04;
      handSplay = 0.15;
    } else if (pose === 'peace' && side > 0) {
      shPitch = -1.65;
      shRoll = 0.32;
      elPitch = -1.48;
      handCurl = 0.05;
      peaceSign = true;
    } else if (pose === 'peace' && side < 0) {
      shPitch = -0.24;
      shRoll = -0.52;
      elPitch = -1.08;
    } else if (pose === 'ballet') {
      shPitch = side > 0 ? -2.48 : -1.25;
      shRoll = side * (side > 0 ? 0.34 : 0.82);
      elPitch = side > 0 ? -0.68 : -0.42;
      handCurl = 0.10;
      handSplay = 0.12;
    } else if (pose === 'hero') {
      shPitch = side < 0 ? -0.85 : -1.45;
      shRoll = side * 0.38;
      elPitch = side < 0 ? -1.10 : -0.52;
      handCurl = 0.85;
    } else if (pose === 'shy_pose') {
      shPitch = -0.58;
      shRoll = -side * 0.22;
      elPitch = -1.18;
      handCurl = 0.22;
    } else if (pose === 'bow') {
      shPitch = 0.18;
      shRoll = side * 0.44;
      elPitch = -0.35;
      handCurl = 0.12;
    } else if ((pose === 'confident' || pose === 'spotlight') && (side < 0 || pose === 'confident')) {
      shPitch = -0.25;
      shRoll = side * 0.56;
      elPitch = -1.14;
      handCurl = 0.38;
    } else if (pose === 'rehearse' || speaking) {
      shPitch = -0.68 + Math.sin(time * 4.2 + side) * 0.18;
      shRoll = side * 0.24;
      elPitch = -0.95 + Math.cos(time * 3.8 + side) * 0.16;
      handCurl = 0.16;
      handSplay = 0.12;
    }

    // Apply direct 3D grab-and-drag pose offsets!
    if (side < 0) {
      shPitch += dp.armLPitch || 0;
      shRoll += dp.armLRoll || 0;
      elPitch += dp.elbowL || 0;
    } else {
      shPitch += dp.armRPitch || 0;
      shRoll += dp.armRRoll || 0;
      elPitch += dp.elbowR || 0;
    }

    // Smooth overlapping deltoid shoulder cap!
    mulTRS(_mJoint, _mTorso, side * (shX - 0.008), shY + 0.002, 0, 0, 0, 0, 1, 1, 1);
    if (side < 0) handles.shoulderL = matPos(_mJoint);
    else handles.shoulderR = matPos(_mJoint);
    engine.drawChild('sphere', _mTorso, side * (shX - 0.008), shY + 0.002, 0, 0, 0, 0, fem ? 0.098 : 0.126, fem ? 0.094 : 0.122, fem ? 0.098 : 0.124, uArmMat);

    mulTRS(_mJoint, _mTorso, side * shX, shY, 0, shPitch, 0, shRoll, 1, 1, 1);
    engine.drawMesh(uArmMesh, _mJoint, uArmMat);
    if (shortSleeves && !longSleeves) {
      engine.drawChild('cyl', _mJoint, 0, -0.245, 0, 0, 0, 0, fem ? 0.078 : 0.094, 0.022, fem ? 0.080 : 0.096, topMat);
    }
    engine.drawChild('sphere', _mJoint, 0, -0.268, 0, 0, 0, 0, fem ? 0.068 : 0.084, fem ? 0.068 : 0.084, fem ? 0.068 : 0.084, fArmMat);

    mulTRS(_mJoint2, _mJoint, 0, -0.268, 0, elPitch, 0, 0, 1, 1, 1);
    if (side < 0) handles.elbowL = matPos(_mJoint2);
    else handles.elbowR = matPos(_mJoint2);
    engine.drawMesh(fArmMesh, _mJoint2, fArmMat);

    if (side < 0) {
      engine.drawChild('cyl', _mJoint2, 0, -0.232, 0, 0, 0, 0, fem ? 0.052 : 0.066, 0.015, fem ? 0.050 : 0.064, trimMat);
    }

    const handWorld = drawRealisticHand3D(engine, M, _mJoint2, {
      side,
      skinMat,
      gloveMat,
      nailCol,
      curl: handCurl,
      splay: handSplay,
      peaceSign,
      fem
    });
    if (side < 0) handles.handL = handWorld;
    else handles.handR = handWorld;
  });

  // 4. NECK + HERITAGE-MORPHED 3D HEAD + 8 EMOTIONS + OPENABLE MOUTH (TEETH & TONGUE!) + LIP-SYNC!
  mulTRS(_mJoint, _mTorso, 0, 0.705, 0, (dp.neckPitch || 0), 0, (dp.neckRoll || 0), 1, 1, 1);
  handles.neck = matPos(_mJoint);
  engine.drawMesh(M.neck, _mJoint, skinMat);

  const emoHeadTilt = (emotion === 'shy' ? 0.14 : emotion === 'flirty' ? -0.10 : emotion === 'sad' ? 0.06 : 0) + (dp.neckRoll || 0);
  const emoHeadPitch = emotion === 'sad' ? 0.14 : emotion === 'shy' ? 0.09 : emotion === 'confident' ? -0.06 : 0;
  const headNod = (speaking ? Math.sin(time * 9.0) * 0.048 : Math.sin(time * 1.3) * 0.020) + emoHeadPitch + (dp.headPitch || 0) + (dp.chinPitch || 0) + (dp.neckPitch || 0);
  const headTurn = (pose === 'spotlight' ? -0.10 : Math.sin(time * 0.8 + (profile.charId.length || 0)) * 0.065 * persSway) + (dp.headYaw || 0) + (dp.chinYaw || 0);
  mulTRS(_mHead, _mTorso, 0, 0.782, 0.008, headNod, headTurn, emoHeadTilt, 1, 1, 1);
  handles.head = matPos(_mHead);
  mulTRS(_mJoint, _mHead, 0, -0.072, 0.092, 0, 0, 0, 1, 1, 1);
  handles.chin = matPos(_mJoint);

  const headMesh = getHeritageHeadMesh(engine, M, fem, profile.heritageId, profile.morph);
  engine.drawMesh(headMesh, _mHead, {
    color: [1, 1, 1, 1],
    texKey: profile.faceTexKey,
    uvScale: [1, 1],
    roughness: 0.48,
    metalness: 0.0,
    procTex: 5.0
  });

  // 4A. REAL 3D GLOSSY EYEBALLS + EMOTION-REACTIVE EYELIDS + 3D SCULPTED ANIMATED EYEBROWS!
  const eyeX = fem ? 0.0355 : 0.037;
  const eyeY = 0.004;
  const eyeZ = fem ? 0.0812 : 0.0852;
  const blinkPhase = (time + (profile.charId.length || 1) * 0.7) % 4.3;
  const isBlinking = blinkPhase > 4.16;
  const isWinking = emotion === 'flirty' && ((time + (profile.charId.length || 0)) % 6.2 > 5.75);
  const eyeMat = { color: [1, 1, 1, 1], texKey: profile.eyeTexKey, uvScale: [1, 1], roughness: 0.04, metalness: 0.08, procTex: 6.0 };
  const lashMat = { color: [0.05, 0.03, 0.06, 1], roughness: 0.36, procTex: 6.0 };
  const browMat = { color: [profile.hair[0] * 0.62, profile.hair[1] * 0.62, profile.hair[2] * 0.62, 1], roughness: 0.54, procTex: 6.0 };

  const eyeOpenScale = emotion === 'surprised' ? 1.12 : emotion === 'flirty' ? 0.84 : emotion === 'happy' ? 0.90 : emotion === 'angry' ? 0.86 : 1.0;
  const lidPitchBase = emotion === 'surprised' ? -0.24 : emotion === 'flirty' ? 0.14 : emotion === 'sad' ? 0.10 : emotion === 'angry' ? 0.16 : -0.06;
  const gazeYaw = Math.sin(time * 0.7) * 0.06;

  [-1, 1].forEach((sd) => {
    const shut = isBlinking || (isWinking && sd > 0);
    const tiltZ = sd * (profile.eyeTiltRad || 0.02);
    // 3D Glossy Eyeball aimed directly forward (+Z) with subtle natural gaze!
    engine.drawChild('sphereHi', _mHead, sd * eyeX, eyeY, eyeZ, 0, Math.PI * 0.5 + gazeYaw, 0, 0.030, shut ? 0.005 : 0.030 * eyeOpenScale, 0.030, eyeMat);
    // 3D Sculpted Upper Eyelid & Eyelash Rim
    const lidPitch = shut ? 0.36 : lidPitchBase;
    const lidRoll = -sd * 0.06 + tiltZ + (emotion === 'angry' ? -sd * 0.14 : emotion === 'sad' ? sd * 0.12 : 0);
    mulTRS(_mJoint, _mHead, sd * eyeX, eyeY + (shut ? -0.001 : 0.0044), eyeZ + 0.0015, lidPitch, sd * 0.14, lidRoll, 1.0, 1.0, 1.0);
    engine.drawMesh(M.eyelid, _mJoint, lashMat);

    // 3D Sculpted Animated Eyebrow (raises, arches, knits or tilts per emotion!)
    let browY = 0.029;
    let browRoll = tiltZ * 0.6;
    if (emotion === 'surprised') browY = 0.036;
    else if (emotion === 'happy') browY = 0.032;
    else if (emotion === 'angry') { browY = 0.025; browRoll = -sd * 0.24; }
    else if (emotion === 'sad' || emotion === 'shy') { browY = 0.031; browRoll = sd * 0.20; }
    else if (emotion === 'flirty' || emotion === 'confident') { browY = sd > 0 ? 0.034 : 0.029; browRoll = sd > 0 ? 0.10 : -0.06; }

    mulTRS(_mJoint, _mHead, sd * (eyeX + 0.001), browY, eyeZ + 0.013, 0, sd * 0.24, browRoll, 1.0, fem ? 0.92 : 1.35, 1.0);
    engine.drawMesh(M.brow, _mJoint, browMat);
  });

  // Soft 3D Cheek Blush Glow for Shy / Happy / Flirty emotions!
  if (fem && (emotion === 'shy' || emotion === 'happy' || emotion === 'flirty')) {
    const blushA = emotion === 'shy' ? 0.44 : 0.24;
    [-1, 1].forEach((sd) => {
      engine.drawChild('sphere', _mHead, sd * 0.048, -0.018, 0.077, 0, 0, 0, 0.024, 0.014, 0.008, {
        color: [0.95, 0.42, 0.52, blushA],
        roughness: 0.7,
        procTex: 5.0
      });
    });
  }

  // 4B. REALISTIC OPENABLE 3D MOUTH WITH PEARLY UPPER/LOWER TEETH, PINK TONGUE & LIVE LIP-SYNC!!
  const emoMouthOpen =
    emotion === 'surprised' ? 0.62 :
    emotion === 'happy' ? 0.24 :
    emotion === 'angry' ? 0.34 :
    emotion === 'flirty' ? 0.12 : 0.0;
  const liveLip = Math.max(0, Math.min(1, lipSync || (speaking ? (0.35 + 0.35 * Math.sin(time * 16.5) + 0.2 * Math.sin(time * 25.0)) : 0)));
  const mouthOpen = Math.min(1.0, Math.max(emoMouthOpen, liveLip * 0.95));
  const mouthSmile =
    emotion === 'happy' ? 0.26 :
    emotion === 'flirty' ? 0.18 :
    emotion === 'confident' ? 0.12 :
    emotion === 'sad' ? -0.18 :
    emotion === 'angry' ? -0.14 :
    emotion === 'shy' ? 0.08 : 0.04;
  const mouthWidthScale = (emotion === 'surprised' && liveLip < 0.1) ? 0.72 : (1.0 + mouthSmile * 0.35 - mouthOpen * 0.12);
  const lipFull = (profile.morph?.lipFull || 1.0) * (fem ? 1.04 : 0.88);
  const mouthY = -0.056;
  const mouthZ = fem ? 0.0805 : 0.0845;

  const lipMat = {
    color: [profile.lip[0], profile.lip[1], profile.lip[2], 1],
    roughness: fem ? 0.16 : 0.45,
    metalness: fem ? 0.08 : 0.0,
    procTex: 6.0
  };
  const teethMat = {
    color: [1.0, 0.99, 0.96, 1],
    texKey: 'c3d_teeth_tex',
    roughness: 0.12,
    metalness: 0.06,
    emissive: 0.12,
    procTex: 6.0
  };
  const tongueMat = {
    color: [0.92, 0.44, 0.52, 1],
    roughness: 0.22,
    metalness: 0.04,
    emissive: 0.05,
    procTex: 5.0
  };
  const cavityMat = {
    color: [0.16, 0.02, 0.05, 1],
    roughness: 0.92,
    procTex: 6.0
  };

  // When mouth opens (speaking, smiling broadly, surprised, fierce), reveal dark interior cavity + upper/lower teeth + pink tongue!
  if (mouthOpen > 0.06) {
    const openDrop = mouthOpen * 0.0155;
    // Deep rose-crimson inner oral cavity sitting cleanly inside the oral recess
    engine.drawChild('sphere', _mHead, 0, mouthY - openDrop * 0.45, mouthZ + 0.0015, 0, 0, 0, 0.036 * mouthWidthScale, 0.010 + openDrop * 1.18, 0.014, cavityMat);
    // Pearly-white Upper Teeth Row (tucked cleanly right beneath upper lip!)
    mulTRS(_mJoint, _mHead, 0, mouthY + 0.0018, mouthZ - 0.0020, 0, 0, 0, 0.92 * mouthWidthScale, 0.92, 0.92);
    engine.drawMesh(M.teeth, _mJoint, teethMat);
    // Pearly-white Lower Teeth Row (moves downward smoothly with jaw!)
    if (mouthOpen > 0.14) {
      mulTRS(_mJoint, _mHead, 0, mouthY - openDrop * 0.92, mouthZ - 0.0024, 0.08, 0, 0, 0.86 * mouthWidthScale, 0.84, 0.88);
      engine.drawMesh(M.teeth, _mJoint, teethMat);
    }
    // Realistic Sculpted 3D Pink Tongue nestled inside the open mouth (subtly animates during speech!)
    const tongueLift = Math.sin(time * 14.0) * 0.0018 * (speaking ? 1 : 0.2);
    mulTRS(_mJoint, _mHead, 0, mouthY - openDrop * 0.58 + tongueLift, mouthZ - 0.0032, 0.14, 0, 0, 0.94 * mouthWidthScale, 0.98, 0.96);
    engine.drawMesh(M.tongue, _mJoint, tongueMat);
  }

  // Sculpted 3D Upper Lip (Cupid's-bow arc) & Articulated 3D Lower Lip (opens smoothly with live lip-sync!)
  mulTRS(_mJoint, _mHead, 0, mouthY + 0.0028 + mouthOpen * 0.0022, mouthZ, -mouthSmile * 0.35, 0, 0, mouthWidthScale, lipFull, 1.0);
  engine.drawMesh(M.lipUpper, _mJoint, lipMat);

  mulTRS(_mJoint, _mHead, 0, mouthY - 0.0026 - mouthOpen * 0.0145, mouthZ - mouthOpen * 0.0015, mouthSmile * 0.45 + mouthOpen * 0.18, 0, 0, mouthWidthScale * 0.95, lipFull, 1.0);
  engine.drawMesh(M.lipLower, _mJoint, lipMat);

  // Sculpted 3D Ears + Delicate Feminine Pearl Drop Earrings!
  [-1, 1].forEach((sd) => {
    engine.drawChild('sphere', _mHead, sd * 0.089, -0.004, -0.006, 0, 0, -sd * 0.14, 0.023, 0.052, 0.032, skinMat);
    if (fem) {
      engine.drawChild('sphere', _mHead, sd * 0.091, -0.032, -0.002, 0, 0, 0, 0.012, 0.015, 0.012, trimMat);
    }
  });

  if (profile.glasses) {
    const glFrame = [0.12, 0.12, 0.16, 1];
    engine.drawChild('box', _mHead, -0.035, 0.007, 0.107, 0, 0.08, 0, 0.044, 0.028, 0.007, { color: glFrame, roughness: 0.18, metalness: 0.72, procTex: 6.0 });
    engine.drawChild('box', _mHead, 0.035, 0.007, 0.107, 0, -0.08, 0, 0.044, 0.028, 0.007, { color: glFrame, roughness: 0.18, metalness: 0.72, procTex: 6.0 });
    engine.drawChild('box', _mHead, 0, 0.009, 0.109, 0, 0, 0, 0.026, 0.006, 0.006, { color: glFrame, roughness: 0.18, metalness: 0.72, procTex: 6.0 });
  }

  // 5. DENSE MULTI-LAYERED REALISTIC 3D HAIR + FRONT SHOULDER WAVES + ACCESSORIES!
  const hairMat = {
    color: [1, 1, 1, 1],
    texKey: profile.hairTexKey,
    uvScale: [2, 2],
    roughness: 0.34,
    metalness: 0.08,
    procTex: 6.0
  };
  const hairSway = Math.sin(time * 2.4 + walkPhase) * (0.04 + speedRatio * 0.12);

  engine.drawMesh(M.hairCap, _mHead, hairMat);

  if (hairStyle === 'long_wavy' || hairStyle === 'goth_bangs') {
    for (let i = -4; i <= 4; i++) {
      const ang = i * 0.24;
      const hx = Math.sin(ang) * 0.098;
      const hz = -Math.cos(ang) * 0.094 - 0.012;
      mulTRS(_mJoint, _mHead, hx, 0.038 - Math.abs(i) * 0.003, hz, 0.12 + Math.abs(hairSway) * 0.35, ang * 0.85, hairSway * 0.5, 0.98, 1.10, 0.96);
      engine.drawMesh(M.hairLong, _mJoint, hairMat);
    }
    // Cascading romantic front shoulder waves & delicate cheek tendrils (framing the face naturally!)
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.090, 0.048, 0.024, 0.02, sd * 0.34, -sd * 0.08, 0.92, 1.04, 0.92);
      engine.drawMesh(M.hairFront, _mJoint, hairMat);
      mulTRS(_mJoint, _mHead, sd * 0.084, 0.052, 0.048, -0.04, sd * 0.42, -sd * 0.12, 0.78, 0.92, 0.78);
      engine.drawMesh(M.hairWisp, _mJoint, hairMat);
      // Side-swept parted crown fringe well above brows
      mulTRS(_mJoint, _mHead, sd * 0.048, 0.106, 0.072, -0.26, sd * 0.34, sd * 0.46, 0.90, hairStyle === 'goth_bangs' ? 0.96 : 0.82, 0.88);
      engine.drawMesh(M.hairBang, _mJoint, hairMat);
    });
  } else if (hairStyle === 'high_bun') {
    engine.drawChild('sphereHi', _mHead, 0, 0.156, -0.042, 0, 0, 0, 0.136, 0.118, 0.136, hairMat);
    engine.drawChild('cyl', _mHead, 0, 0.118, -0.036, 0.24, 0, 0, 0.114, 0.020, 0.114, trimMat);
    engine.drawChild('cyl', _mHead, 0.042, 0.160, -0.038, 0, 0, 0.65, 0.010, 0.185, 0.010, trimMat);
    // Soft romantic face-framing temple tendrils & parted sweep!
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.084, 0.056, 0.042, -0.04, sd * 0.38, -sd * 0.10, 0.68, 0.88, 0.68);
      engine.drawMesh(M.hairWisp, _mJoint, hairMat);
      mulTRS(_mJoint, _mHead, sd * 0.046, 0.104, 0.072, -0.24, sd * 0.32, sd * 0.44, 0.82, 0.78, 0.80);
      engine.drawMesh(M.hairBang, _mJoint, hairMat);
    });
  } else if (hairStyle === 'twin_braids') {
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.088, -0.008, 0.026, -0.08, 0, sd * (0.14 + hairSway * 0.35), 1.08, 1.08, 1.08);
      engine.drawMesh(M.hairBraid, _mJoint, hairMat);
      engine.drawChild('sphere', _mJoint, 0, -0.38, 0, 0, 0, 0, 0.036, 0.026, 0.036, trimMat);
      mulTRS(_mJoint, _mHead, sd * 0.052, 0.104, 0.072, -0.22, sd * 0.32, sd * 0.40, 0.80, 0.80, 0.78);
      engine.drawMesh(M.hairBang, _mJoint, hairMat);
    });
  } else if (hairStyle === 'ponytail') {
    engine.drawChild('cyl', _mHead, 0, 0.086, -0.104, -0.65, 0, 0, 0.064, 0.026, 0.064, trimMat);
    [-0.026, 0.0, 0.026].forEach((px, pi) => {
      mulTRS(_mJoint, _mHead, px, 0.082, -0.122, 0.42 + Math.abs(hairSway) * 0.45, (pi - 1) * 0.22, hairSway + (pi - 1) * 0.08, 1.06, 1.14, 1.06);
      engine.drawMesh(M.hairLong, _mJoint, hairMat);
    });
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.084, 0.064, 0.044, -0.04, sd * 0.40, -sd * 0.10, 0.76, 0.96, 0.76);
      engine.drawMesh(M.hairWisp, _mJoint, hairMat);
      mulTRS(_mJoint, _mHead, sd * 0.046, 0.104, 0.072, -0.24, sd * 0.32, sd * 0.44, 0.80, 0.78, 0.80);
      engine.drawMesh(M.hairBang, _mJoint, hairMat);
    });
  } else if (hairStyle === 'twintails') {
    [-1, 1].forEach((sd) => {
      engine.drawChild('sphere', _mHead, sd * 0.108, 0.084, -0.024, 0, 0, 0, 0.046, 0.046, 0.046, trimMat);
      mulTRS(_mJoint, _mHead, sd * 0.114, 0.076, -0.028, 0.12, sd * 0.2, sd * (0.34 + hairSway * 0.45), 1.06, 1.04, 1.06);
      engine.drawMesh(M.hairLong, _mJoint, hairMat);
      mulTRS(_mJoint, _mHead, sd * 0.116, 0.068, -0.040, 0.20, sd * 0.32, sd * (0.44 + hairSway * 0.45), 0.84, 0.92, 0.84);
      engine.drawMesh(M.hairWisp, _mJoint, hairMat);
      mulTRS(_mJoint, _mHead, sd * 0.048, 0.104, 0.072, -0.24, sd * 0.30, sd * 0.42, 0.84, 0.80, 0.82);
      engine.drawMesh(M.hairBang, _mJoint, hairMat);
    });
  } else if (hairStyle === 'sleek_bob') {
    for (let i = -3; i <= 3; i++) {
      const ang = i * 0.32;
      mulTRS(_mJoint, _mHead, Math.sin(ang) * 0.095, 0.048, -Math.cos(ang) * 0.078 - 0.008, 0.04, ang, 0, 1.02, 0.98, 1.0);
      engine.drawMesh(M.hairMed, _mJoint, hairMat);
    }
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.086, 0.056, 0.032, 0.02, sd * 0.42, -sd * 0.08, 0.78, 0.84, 0.78);
      engine.drawMesh(M.hairMed, _mJoint, hairMat);
      mulTRS(_mJoint, _mHead, sd * 0.048, 0.106, 0.072, -0.26, sd * 0.36, sd * 0.46, 0.86, 0.76, 0.82);
      engine.drawMesh(M.hairBang, _mJoint, hairMat);
    });
  } else if (hairStyle === 'afro_puffs') {
    [-1, 1].forEach((sd) => {
      engine.drawChild('cyl', _mHead, sd * 0.095, 0.118, -0.020, 0, 0, -sd * 0.65, 0.056, 0.018, 0.056, trimMat);
      engine.drawChild('sphereHi', _mHead, sd * 0.132, 0.148, -0.025, 0, 0, 0, 0.148, 0.142, 0.144, hairMat);
      engine.drawChild('sphere', _mHead, sd * 0.158, 0.172, -0.015, 0, 0, 0, 0.082, 0.082, 0.082, hairMat);
      engine.drawChild('sphere', _mHead, sd * 0.118, 0.178, -0.048, 0, 0, 0, 0.082, 0.082, 0.082, hairMat);
    });
  } else if (hairStyle === 'curly_voluminous') {
    const curlPts = [
      [-0.106, 0.068, -0.018], [0.106, 0.068, -0.018],
      [-0.118, 0.008, -0.025], [0.118, 0.008, -0.025],
      [-0.102, -0.052, -0.036], [0.102, -0.052, -0.036],
      [-0.062, 0.128, -0.008], [0.062, 0.128, -0.008],
      [0.0, 0.140, -0.048], [0.0, 0.048, -0.118],
      [-0.064, 0.032, -0.108], [0.064, 0.032, -0.108],
      [-0.088, 0.106, -0.062], [0.088, 0.106, -0.062]
    ];
    curlPts.forEach(([cx, cy, cz], idx) => {
      const sz = 0.096 + (idx % 3) * 0.016;
      engine.drawChild('sphere', _mHead, cx, cy, cz, 0, 0, 0, sz, sz * 0.96, sz, hairMat);
    });
  } else {
    engine.drawChild('sphereHi', _mHead, 0.010, 0.094, 0.022, -0.12, 0.18, -0.08, 0.178, 0.088, 0.190, hairMat);
    [-0.038, 0.0, 0.040].forEach((bx, bi) => {
      mulTRS(_mJoint, _mHead, bx, 0.106, 0.072, -0.45, (bi - 1) * 0.25, -0.25, 0.88, 0.52, 0.88);
      engine.drawMesh(M.hairBang, _mJoint, hairMat);
    });
  }

  return {
    headWorldY: y + pelvisY + 0.86 * s,
    waistWorldY: y + pelvisY + 0.18 * s,
    handles
  };
}
