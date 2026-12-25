// Velvet & Spotlight — 🧍✨ AAA REALISTIC 3D HIGH-FASHION MODEL & CASTING ENGINE V4
// High-detail sculpted 3D character generator for ALL cast members:
//   • Sculpted hourglass feminine & athletic masculine anatomical meshes + ethnic/regional morphs
//   • Articulated 5-fingered 3D hands with long salon stiletto/coffin acrylic fingernails
//   • Openable 3D mouth with pearly upper & lower teeth rows, pink tongue, plump glossy lips & real-time lip-sync!
//   • 3 Live Glam Makeup Looks (Full Glam Doll, Runway Editorial, Clean Casting) + dewy champagne skin highlight!
//   • 12 Voluminous 3D Hairstyles (Big Glam Blowout, Y2K Tiara Ponytail, Silky Waves, Braids, Curls & more)
//   • 11 High-Fashion Y2K Glam, Couture & Model Casting SFW Outfits (crushed velvet, ruby sequins, patent vinyl, leather corset, casting black!)
//   • Live world-space body handle export (16 touch points) for direct 3D grab-and-drag!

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

// Salon-length glossy stiletto/coffin acrylic fingernail plate sitting sleekly on every fingertip!
function buildSculptedNailGeom() {
  return buildLoftGeom(7, 10, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const y = -v * 0.48;
    // Sleek salon almond/stiletto taper (glossy arched surface protruding gracefully past fingertip!)
    const w = 0.118 * Math.sin(Math.pow(v, 0.72) * Math.PI * 0.90 + 0.16) * (1.0 - 0.34 * Math.pow(v, 2.2));
    const th = 0.025 * (1 - 0.38 * v);
    const arch = -0.022 * (1 - sinT * sinT);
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

// SCULPTED 3D GLAMOROUS CAT-EYE WINGED EYELID & LUSH LASH ARC
function buildEyelidArcGeom() {
  return buildLoftGeom(8, 16, (theta, _u, v) => {
    const ang = (v - 0.5) * Math.PI * 1.06;
    const r = 0.0168;
    const x = Math.sin(ang) * r * 1.24;
    const wingLift = Math.pow(Math.abs(v - 0.5) * 2, 1.9) * 0.0038;
    const lashThick = 0.0031 * (0.78 + 0.44 * Math.abs(v - 0.5) * 2);
    const y = Math.cos(ang) * r * 0.58 + wingLift + Math.sin(theta) * lashThick;
    const z = Math.cos(ang) * r * 0.96 + Math.cos(theta) * (lashThick * 0.92);
    return { x, y, z };
  }, { autoOutward: false });
}

// SCULPTED 3D ANIMATED EYEBROW ARCH (SYMMETRIC OUTWARD WINDING — WORKS WITH POSITIVE SCALE ON BOTH SIDES!)
function buildSculptedBrowGeom() {
  return buildLoftGeom(6, 12, (theta, _u, v) => {
    const t = v - 0.5; // -0.5..+0.5
    const x = t * 0.042;
    const arch = Math.cos(t * Math.PI) * 0.0056;
    const taper = Math.max(0.24, Math.cos(t * Math.PI * 0.92));
    const ry = 0.0026 * taper;
    const rz = 0.0023 * taper;
    const zCurve = -t * t * 0.018;
    return { x, y: arch + Math.sin(theta) * ry, z: zCurve + Math.cos(theta) * rz };
  }, { autoOutward: false });
}

// SCULPTED PLUMP GLOSSY 3D UPPER & LOWER MODEL LIPS (ARTICULATED FOR LIP-SYNC + EMOTIONS!)
function buildSculptedLipGeom({ upper = true } = {}) {
  return buildLoftGeom(9, 18, (theta, _u, v) => {
    const t = v - 0.5; // -0.5..+0.5 across mouth width
    const x = t * 0.046;
    const archZ = Math.cos(t * Math.PI * 0.90) * 0.0102;
    const pinch = Math.max(0.20, Math.cos(t * Math.PI));
    const bow = upper ? (1.0 - 0.22 * gauss(Math.abs(t), 0.0, 0.085) + 0.18 * gauss(Math.abs(t), 0.14, 0.085)) : 1.0;
    const ry = (upper ? 0.0052 : 0.0064) * pinch * bow;
    const rz = (upper ? 0.0056 : 0.0062) * pinch;
    const yOff = upper ? 0.0014 * bow * pinch : -0.0016 * pinch;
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

// CURVE-HUGGING HOURGLASS BODYCON / PENCIL MINI SKIRT (ULTRA-SLEEK RUNWAY FIT!)
function buildBodyconMiniGeom({ length = 0.36 } = {}) {
  return buildLoftGeom(22, 36, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const y = -v * length;
    // Cinched waist (~0.138) -> sleek hourglass hip (~0.196) -> taut mid-thigh hem (~0.156)!
    const hipCurve = gauss(v, 0.30, 0.22);
    const ruche = Math.sin(v * Math.PI * 16) * 0.0012;
    const rx = 0.114 + 0.066 * hipCurve + 0.042 * Math.pow(v, 0.85) + ruche;
    let rz = 0.086 + 0.048 * hipCurve + 0.034 * Math.pow(v, 0.85) + ruche;
    if (cosT < 0) rz += 0.018 * gauss(v, 0.32, 0.22) * (-cosT);
    return { x: sinT * rx, y, z: cosT * rz };
  }, { capBottom: false, capTop: true });
}

// SMOOTH 3D TORUS RING (FOR STUDIO RING-LIGHT & FLOOR SPOTLIGHT SELECTION RING!)
function buildTorusRingGeom(radius = 0.56, tube = 0.024, { flatXZ = true } = {}) {
  return buildLoftGeom(36, 12, (theta, _u, v) => {
    const ringA = v * Math.PI * 2;
    const ct = Math.cos(theta), st = Math.sin(theta);
    const cr = Math.cos(ringA), sr = Math.sin(ringA);
    if (flatXZ) {
      const r = radius + ct * tube;
      return { x: cr * r, y: st * tube * 0.45, z: sr * r };
    }
    const r = radius + ct * tube;
    return { x: cr * r, y: sr * r, z: st * tube };
  }, { capBottom: false, capTop: false, autoOutward: false });
}

// HIGH-FASHION POINTED-TOE STILETTO PUMP VAMP (PAIRED WITH SLIM TALL STILETTO HEEL!)
function buildStilettoPumpGeom() {
  return buildLoftGeom(14, 16, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const z = -0.048 + v * 0.228;
    // Sleek narrow pointed fashion toe + sculpted arched instep!
    const archLift = (1.0 - v) * (1.0 - v) * 0.056;
    const halfW = 0.036 * (0.74 + 0.32 * Math.sin(v * Math.PI * 0.72)) * (1.0 - 0.78 * Math.pow(v, 2.2));
    const vampCut = v > 0.22 && v < 0.64 ? 0.42 : 1.0;
    const topH = 0.044 * (1.0 - 0.68 * Math.pow(v, 1.35)) * vampCut;
    const y = (cosT >= 0 ? cosT * topH : Math.max(-0.009, cosT * 0.009)) + archLift;
    return { x: sinT * halfW, y: y + 0.008, z };
  });
}

// SCULPTED STATEMENT HOOP EARRING RING (GOLD / DIAMOND SILVER GLAM!)
function buildHoopEarringGeom(radius = 0.021, tube = 0.0026) {
  return buildLoftGeom(18, 10, (theta, _u, v) => {
    const ringA = v * Math.PI * 2;
    const cy = Math.cos(ringA) * radius;
    const cz = Math.sin(ringA) * radius;
    const rTube = tube;
    const ny = Math.cos(ringA);
    const nz = Math.sin(ringA);
    const x = Math.sin(theta) * rTube;
    const y = cy + ny * Math.cos(theta) * rTube;
    const z = cz + nz * Math.cos(theta) * rTube;
    return { x, y, z };
  }, { capBottom: false, capTop: false, autoOutward: false });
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
    skirtBodycon: engine.uploadMesh(buildBodyconMiniGeom({ length: 0.37 })),
    skirtPencil: engine.uploadMesh(buildBodyconMiniGeom({ length: 0.49 })),
    skirtFlared: engine.uploadMesh(buildSkirtGeom({ length: 0.48, topRx: 0.145, topRz: 0.112, botRx: 0.315, botRz: 0.265, pleats: 22, ruffle: 0.019, hourglassHug: true })),
    skirtGown: engine.uploadMesh(buildSkirtGeom({ length: 0.84, topRx: 0.145, topRz: 0.112, botRx: 0.35, botRz: 0.29, pleats: 14, ruffle: 0.020, hourglassHug: true })),
    bootTall: engine.uploadMesh(buildSculptedBootGeom({ tall: true, heel: 0.040 })),
    bootAnkle: engine.uploadMesh(buildSculptedBootGeom({ tall: false, heel: 0.028 })),
    shoe: engine.uploadMesh(buildSculptedShoeGeom()),
    stiletto: engine.uploadMesh(buildStilettoPumpGeom()),
    hoop: engine.uploadMesh(buildHoopEarringGeom(0.021, 0.0026)),
    spotRing: engine.uploadMesh(buildTorusRingGeom(0.50, 0.018, { flatXZ: true })),
    ringLight: engine.uploadMesh(buildTorusRingGeom(0.28, 0.028, { flatXZ: false })),
    hairCap: engine.uploadMesh(buildHairCapGeom()),
    hairLong: engine.uploadMesh(buildHairStrandGeom({ length: 0.48, width: 0.064, thickness: 0.022, waveAmp: 0.028, waveFreq: 8.8, curveBack: -0.032, curlTip: 0.020 })),
    hairBlowout: engine.uploadMesh(buildHairStrandGeom({ length: 0.52, width: 0.080, thickness: 0.029, waveAmp: 0.038, waveFreq: 9.6, curveBack: -0.026, curlTip: 0.028 })),
    hairFront: engine.uploadMesh(buildHairStrandGeom({ length: 0.40, width: 0.046, thickness: 0.018, waveAmp: 0.022, waveFreq: 7.6, curveBack: 0.018, curlTip: 0.016 })),
    hairWisp: engine.uploadMesh(buildHairStrandGeom({ length: 0.30, width: 0.034, thickness: 0.014, waveAmp: 0.018, waveFreq: 7.0, curveBack: -0.012, curlTip: 0.012 })),
    hairMed: engine.uploadMesh(buildHairStrandGeom({ length: 0.24, width: 0.056, thickness: 0.019, waveAmp: 0.014, waveFreq: 6.0, curveBack: -0.018, curlTip: 0.012 })),
    hairBang: engine.uploadMesh(buildHairStrandGeom({ length: 0.094, width: 0.040, thickness: 0.012, waveAmp: 0.010, waveFreq: 4.5, curveBack: 0.012, curlTip: 0.006 })),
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

export const STUDIO_MAKEUP_STYLES = [
  { id: 'full_glam', icon: '💋', label: 'Full Glam Doll' },
  { id: 'editorial', icon: '✨', label: 'Runway Editorial' },
  { id: 'natural_model', icon: '🌸', label: 'Clean Casting' }
];

export const STUDIO_SFW_OUTFITS = [
  { id: 'pink_velvet', icon: '🎀', label: 'Y2K Pink Velvet', desc: 'Hot-pink crushed velvet bodycon mini dress, rhinestone choker, crystal tiara & pink stilettos' },
  { id: 'leather_corset', icon: '🖤', label: 'Leather Corset', desc: 'Glossy black faux-leather sweetheart corset, fitted pencil skirt, designer glasses & stilettos' },
  { id: 'sequin_mini', icon: '✨', label: 'Ruby Sequin Mini', desc: 'Sparkling crimson sequined bodycon mini dress with silver crystal neckline trim & heels' },
  { id: 'white_glam', icon: '🤍', label: 'White Fur & Glam', desc: 'Icy white couture bodycon mini, fluffy white faux-fur arm cuffs, crystal waist chain & stilettos' },
  { id: 'vinyl_glam', icon: '🖤', label: 'Vinyl Couture', desc: 'Liquid-shine black patent vinyl asymmetric couture mini dress with single glossy sleeve' },
  { id: 'casting_black', icon: '📸', label: 'Casting Call Black', desc: 'Authentic model-agency black fitted casting bodysuit, tailored black trousers & pointed stilettos' },
  { id: 'corset_denim', icon: '🤎', label: 'Corset & Denim', desc: 'Sculpted bronze bustier corset, layered denim mini-over-jeans & glamorous aviator sunglasses' },
  { id: 'satin_blazer', icon: '🤍', label: 'Satin Model Blazer', desc: 'Ivory silk-satin tailored deep-V runway blazer, sleek trousers & sculpted gold statement earrings' },
  { id: 'sundress', icon: '🌸', label: 'Pastel Casting Mini', desc: 'Bright pastel-pink studio ruffled mini set with glossy pink stiletto pumps' },
  { id: 'gala', icon: '🌟', label: 'Red Carpet Gala', desc: 'Hourglass satin mermaid evening gown with gold couture lace, opera gloves & stilettos' },
  { id: 'lounge', icon: '🧶', label: 'Model Off-Duty', desc: 'Cozy cable-knit off-duty model turtleneck, sleek trousers & heeled ankle boots' }
];

export const STUDIO_HAIRSTYLES = [
  { id: 'auto', label: 'Auto (Glam Style)' },
  { id: 'y2k_tiara_pony', label: '👑 Y2K Tiara Ponytail' },
  { id: 'glam_blowout', label: '💁‍♀️ Big Glam Blowout' },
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
    ? (heritageId === 'african' ? [0.76, 0.24, 0.36] : [0.90, 0.30, 0.48])
    : [skin[0] * 0.84, skin[1] * 0.74, skin[2] * 0.72];

  const acc = hexToRgb(charDef?.accent || '#f0b85b', 1).slice(0, 3);
  const darkBase = [0.15 + (h % 5) * 0.03, 0.12 + ((h >> 3) % 4) * 0.03, 0.22 + ((h >> 6) % 5) * 0.04];

  // Glamorous salon acrylic nail polish shade per character!
  const nailShades = [
    [0.98, 0.36, 0.64], // Y2K hot bubblegum pink acrylics
    [0.90, 0.12, 0.28], // runway ruby stiletto red
    [0.98, 0.82, 0.88], // pearlescent French milk-pink gloss
    [0.96, 0.48, 0.66], // Barbie rose gloss
    [0.98, 0.94, 0.96], // icy chrome white salon tip
    [Math.min(1, acc[0] * 0.94 + 0.06), Math.min(1, acc[1] * 0.50 + 0.14), Math.min(1, acc[2] * 0.70 + 0.14)]
  ];
  const nailCol = isFemale
    ? nailShades[h % nailShades.length]
    : [skin[0] * 0.96, skin[1] * 0.90, skin[2] * 0.88];

  return {
    isFemale,
    heritageId,
    heritageLabel: heritage.label,
    morph: heritage.morph,
    curveScale: Math.max(heritage.curveScale || 1.0, isFemale ? 1.08 : 1.0),
    eyeTiltRad: heritage.eyeTiltRad,
    personalityId,
    personality,
    skin,
    hair,
    eyes,
    lip,
    hairstyle,
    makeupStyle: 'full_glam',
    outfitPrimary: acc,
    outfitSecondary: darkBase,
    outfitTrim: [0.98, 0.88, 0.56],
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
// 1024×1024 HIGH-FASHION GLAM MAKEUP, DEWY SKIN & ANATOMY UV
// Supports 3 live looks: 'full_glam' (Glam Doll), 'editorial' (Runway), 'natural_model' (Clean Casting)
// =========================================================================
function buildHeadFaceUvCanvas(profile, portraitImg = null, makeupStyle = 'full_glam') {
  const W = 1024;
  const H = 1024;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');

  const isGlam = profile.isFemale && makeupStyle === 'full_glam';
  const isEdit = profile.isFemale && makeupStyle === 'editorial';

  // Radiant airbrushed bronzed model complexion (subtle honey warmth in glam/editorial!)
  const skRaw = profile.skin;
  const sk = isGlam
    ? [Math.min(1, skRaw[0] * 1.03), Math.min(1, skRaw[1] * 0.985), Math.min(1, skRaw[2] * 0.94)]
    : skRaw;
  const skDark = [sk[0] * 0.77, sk[1] * 0.71, sk[2] * 0.67];
  const skMid = [sk[0] * 0.94, sk[1] * 0.91, sk[2] * 0.89];
  const skHi = [Math.min(1, sk[0] * 1.11), Math.min(1, sk[1] * 1.08), Math.min(1, sk[2] * 1.05)];

  const baseGrad = g.createLinearGradient(0, 0, 0, H);
  baseGrad.addColorStop(0.0, rgbArrToCss(skDark));
  baseGrad.addColorStop(0.24, rgbArrToCss(skHi));
  baseGrad.addColorStop(0.64, rgbArrToCss(sk));
  baseGrad.addColorStop(0.86, rgbArrToCss(skMid));
  baseGrad.addColorStop(1.0, rgbArrToCss(skDark));
  g.fillStyle = baseGrad;
  g.fillRect(0, 0, W, H);

  // Airbrushed editorial skin micro-luminance (ultra-smooth dewy glow!)
  for (let i = 0; i < 3200; i++) {
    const px = ((i * 137) % W);
    const py = ((i * 293 + ((i >> 5) * 47)) % H);
    g.fillStyle = i % 2 === 0 ? 'rgba(255,248,242,0.022)' : 'rgba(78,38,24,0.016)';
    g.fillRect(px, py, 2, 2);
  }

  const drawSoftRadial = (cx, cy, r, col) => {
    const rg = g.createRadialGradient(cx, cy, 4, cx, cy, r);
    rg.addColorStop(0, col);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  };

  if (profile.isFemale) {
    // Sculpted Runway Bronzer Contour (cheek hollows, temples, jawline & slim nose bridge sides!)
    const contourAlpha = isGlam ? 0.34 : isEdit ? 0.28 : 0.14;
    drawSoftRadial(370, 595, 72, `rgba(92,42,26,${contourAlpha})`);
    drawSoftRadial(654, 595, 72, `rgba(92,42,26,${contourAlpha})`);
    drawSoftRadial(352, 420, 66, `rgba(98,48,30,${contourAlpha * 0.72})`);
    drawSoftRadial(672, 420, 66, `rgba(98,48,30,${contourAlpha * 0.72})`);
    drawSoftRadial(490, 548, 20, `rgba(82,38,26,${contourAlpha * 0.65})`);
    drawSoftRadial(534, 548, 20, `rgba(82,38,26,${contourAlpha * 0.65})`);

    // Glamorous High-Swept Rose / Berry Doll Blush!
    const blushCol = isGlam
      ? 'rgba(242,78,134,0.40)'
      : isEdit
        ? 'rgba(224,96,92,0.34)'
        : 'rgba(232,110,126,0.22)';
    drawSoftRadial(410, 554, 78, blushCol);
    drawSoftRadial(614, 554, 78, blushCol);

    // Shimmering Dewy Champagne Highlighter (upper cheekbones, nose bridge, nose tip, forehead, chin, Cupid's bow!)
    const hiA = isGlam ? 0.44 : isEdit ? 0.36 : 0.22;
    drawSoftRadial(404, 526, 52, `rgba(255,244,228,${hiA})`);
    drawSoftRadial(620, 526, 52, `rgba(255,244,228,${hiA})`);
    drawSoftRadial(512, 466, 58, `rgba(255,246,236,${hiA * 0.72})`);
    drawSoftRadial(512, 546, 16, `rgba(255,248,238,${hiA * 0.95})`);
    drawSoftRadial(512, 578, 20, `rgba(255,250,242,${hiA})`);
    drawSoftRadial(512, 646, 18, `rgba(255,246,236,${hiA * 0.75})`);
    drawSoftRadial(512, 746, 36, `rgba(255,244,234,${hiA * 0.62})`);

    // Glam Smoky Rose-Gold / Bronze Cut-Crease Eyeshadow sweeping out to cat-eye tail!
    if (isGlam || isEdit) {
      const shOuter = isGlam ? 'rgba(132,36,84,0.58)' : 'rgba(116,58,36,0.52)';
      const shMid = isGlam ? 'rgba(226,112,158,0.44)' : 'rgba(196,128,84,0.40)';
      const shInner = 'rgba(255,232,204,0.52)';
      [444, 580].forEach((ex, idx) => {
        const dir = idx === 0 ? -1 : 1;
        drawSoftRadial(ex + dir * 24, 488, 56, shOuter);
        drawSoftRadial(ex, 482, 44, shMid);
        drawSoftRadial(ex - dir * 28, 502, 22, shInner);
        // Brow-bone champagne shimmer highlight right below arch!
        drawSoftRadial(ex + dir * 8, 452, 34, 'rgba(255,244,228,0.34)');
      });
    } else {
      drawSoftRadial(444, 498, 42, 'rgba(105,62,68,0.28)');
      drawSoftRadial(580, 498, 42, 'rgba(105,62,68,0.28)');
    }
  } else {
    drawSoftRadial(420, 560, 76, 'rgba(195,105,95,0.12)');
    drawSoftRadial(604, 560, 76, 'rgba(195,105,95,0.12)');
    drawSoftRadial(512, 470, 52, 'rgba(255,248,240,0.18)');
    drawSoftRadial(444, 502, 46, 'rgba(62,40,34,0.28)');
    drawSoftRadial(580, 502, 46, 'rgba(62,40,34,0.28)');
  }
  drawSoftRadial(512, 602, 20, 'rgba(65,30,24,0.20)');

  // Gentle portrait complexion blend (preserves character identity without doubling 3D eyes/brows/mouth!)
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
      mask.addColorStop(0.0, 'rgba(0,0,0,0.30)');
      mask.addColorStop(0.60, 'rgba(0,0,0,0.15)');
      mask.addColorStop(1.0, 'rgba(0,0,0,0.0)');
      tg.fillStyle = mask;
      tg.fillRect(0, 0, 512, 512);
      g.save();
      g.globalAlpha = 0.24;
      g.drawImage(tmp, 512 - 150, 360, 300, 320);
      g.restore();
    } catch {}
  }

  g.save();
  // Dramatic Winged Cat-Eye Siren Eyeliner, Cut-Crease Fold & Lower Smoked Liner!
  const tiltPx = (profile.morph?.eyeTilt || 0) * 18;
  [444, 580].forEach((ex, idx) => {
    const dir = idx === 0 ? -1 : 1;
    // Defined cut-crease eyelid fold
    g.strokeStyle = isGlam ? 'rgba(62, 18, 36, 0.58)' : 'rgba(54, 24, 28, 0.44)';
    g.lineWidth = isGlam ? 4.2 : 3.0;
    g.beginPath();
    g.moveTo(ex - dir * 32, 480);
    g.quadraticCurveTo(ex, 458 - tiltPx * 0.2, ex + dir * 38, 474 - tiltPx * 0.5);
    g.stroke();

    // Jet-black dramatic winged cat-eye liner!
    g.strokeStyle = 'rgba(10, 4, 8, 0.96)';
    g.lineWidth = isGlam ? 12.0 : isEdit ? 10.0 : profile.isFemale ? 7.5 : 5.2;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(ex - dir * 34, 504);
    g.quadraticCurveTo(ex, 474, ex + dir * 36, 498 - tiltPx * 0.6);
    if (profile.isFemale) {
      const wingLen = isGlam ? 54 : isEdit ? 50 : 42;
      const wingY = isGlam ? 476 : isEdit ? 480 : 488;
      g.lineTo(ex + dir * wingLen, wingY - tiltPx * 0.85);
    }
    g.stroke();

    // Inner corner siren flick + pearlescent shimmer dot!
    if (isGlam || isEdit) {
      g.fillStyle = 'rgba(255, 248, 240, 0.85)';
      g.beginPath();
      g.arc(ex - dir * 31, 505, 5.4, 0, Math.PI * 2);
      g.fill();
    } else {
      g.fillStyle = 'rgba(212, 126, 134, 0.55)';
      g.beginPath();
      g.arc(ex - dir * 30, 505, 4.6, 0, Math.PI * 2);
      g.fill();
    }

    // Smoked lower lash line (winged into outer cat-eye on Full Glam!)
    g.strokeStyle = isGlam ? 'rgba(28, 10, 18, 0.72)' : 'rgba(72, 34, 40, 0.48)';
    g.lineWidth = isGlam ? 4.4 : 3.0;
    g.beginPath();
    g.moveTo(ex - 28, 514);
    g.quadraticCurveTo(ex, 526, ex + 28, 514);
    g.stroke();
  });

  // Heritage-scaled nostrils
  const nw = profile.morph?.noseWidth || 1.0;
  g.fillStyle = 'rgba(56, 22, 18, 0.50)';
  g.beginPath();
  g.ellipse(512 - 11.5 * nw, 592, 6.8 * nw, 4.0, 0.25, 0, Math.PI * 2);
  g.ellipse(512 + 11.5 * nw, 592, 6.8 * nw, 4.0, -0.25, 0, Math.PI * 2);
  g.fill();

  // Overlined glam lip-liner contour halo + warm dark oral cavity behind 3D lips/teeth/tongue!
  if (isGlam || isEdit) {
    g.fillStyle = 'rgba(162, 54, 78, 0.26)';
    g.beginPath();
    g.ellipse(512, 676, 52, 26, 0, 0, Math.PI * 2);
    g.fill();
  }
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
  const hairTop = g.createLinearGradient(0, 0, 0, 242);
  hairTop.addColorStop(0.0, rgbArrToCss(profile.hair));
  hairTop.addColorStop(0.54, rgbArrToCss(profile.hair));
  hairTop.addColorStop(1.0, 'rgba(0,0,0,0)');
  g.fillStyle = hairTop;
  g.fillRect(0, 0, W, 242);

  return c;
}

export function updateCharacterMakeupTexture(engine, profile, makeupStyle = 'full_glam') {
  if (!engine || engine._disposed || !profile) return;
  profile.makeupStyle = makeupStyle;
  try {
    engine.uploadCanvasTexture(
      profile.faceTexKey,
      buildHeadFaceUvCanvas(profile, profile._portraitImg || null, makeupStyle),
      { repeat: false }
    );
  } catch {}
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
  // Dual glossy salon blowout Kajiya-Kay specular sheen ribbons!
  [115, 278].forEach((hy, i) => {
    const sh = g.createLinearGradient(0, hy - 38, 0, hy + 38);
    sh.addColorStop(0.0, 'rgba(255,252,248,0)');
    sh.addColorStop(0.5, i === 0 ? 'rgba(255,250,242,0.36)' : 'rgba(255,246,236,0.20)');
    sh.addColorStop(1.0, 'rgba(255,252,248,0)');
    g.fillStyle = sh;
    g.fillRect(0, hy - 38, S, 76);
  });
  return c;
}

export function buildFabricTextureCanvas(baseRgb, style = 'pink_velvet', trimRgb = [0.98, 0.88, 0.56]) {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const g = c.getContext('2d');
  g.fillStyle = rgbArrToCss(baseRgb);
  g.fillRect(0, 0, S, S);

  if (style === 'pink_velvet') {
    // Photo 1: Lush Y2K hot-pink crushed velvet with silky sheen folds & crystal neckline sparkle!
    const vGrad = g.createLinearGradient(0, 0, S, S);
    vGrad.addColorStop(0.0, 'rgba(255,148,205,0.42)');
    vGrad.addColorStop(0.32, 'rgba(232,52,132,0.22)');
    vGrad.addColorStop(0.58, 'rgba(255,176,220,0.44)');
    vGrad.addColorStop(0.82, 'rgba(182,24,96,0.30)');
    vGrad.addColorStop(1.0, 'rgba(255,152,210,0.36)');
    g.fillStyle = vGrad;
    g.fillRect(0, 0, S, S);
    // Soft ruched crushed-velvet diagonal waves
    for (let y = 0; y < S; y += 18) {
      g.strokeStyle = y % 36 === 0 ? 'rgba(255,215,238,0.22)' : 'rgba(130,12,68,0.18)';
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(170, y + 12, 340, y - 10, S, y + 4);
      g.stroke();
    }
    // Delicate silver rhinestone sweetheart trim!
    for (let x = 148; x <= 364; x += 11) {
      const dip = Math.max(0, 34 - Math.abs(x - 256) * 0.28);
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(x, 58 + dip, 3.6, 0, Math.PI * 2); g.fill();
    }
  } else if (style === 'sequin_mini') {
    // Photo 5: Sparkling crimson-ruby micro-sequin bodycon dress with dazzling silver crystal V-trim!
    g.fillStyle = '#990b24';
    g.fillRect(0, 0, S, S);
    for (let y = 6; y < S; y += 11) {
      const xOff = ((y / 11) % 2) * 5;
      for (let x = xOff; x < S; x += 11) {
        const spark = ((x * 19 + y * 37) % 13);
        g.fillStyle = spark === 0
          ? '#ffd8e4'
          : spark < 4
            ? '#f43f5e'
            : spark < 9
              ? '#be123c'
              : '#6b071c';
        g.beginPath(); g.arc(x, y, 4.4, 0, Math.PI * 2); g.fill();
      }
    }
    // Dazzling silver-crystal sweetheart chevron panels across bust!
    g.strokeStyle = '#f8fafc';
    g.lineWidth = 14;
    g.beginPath();
    g.moveTo(156, 62); g.quadraticCurveTo(212, 82, 256, 198);
    g.moveTo(356, 62); g.quadraticCurveTo(300, 82, 256, 198);
    g.stroke();
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(156 + t * 100, 62 + t * t * 136, 4.2, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(356 - t * 100, 62 + t * t * 136, 4.2, 0, Math.PI * 2); g.fill();
    }
  } else if (style === 'leather_corset') {
    // Photo 6: Glossy jet-black faux-leather sweetheart bustier with vertical structured corset boning!
    const lg = g.createLinearGradient(0, 0, S, 0);
    lg.addColorStop(0.0, '#101016');
    lg.addColorStop(0.28, '#282834');
    lg.addColorStop(0.50, '#14141c');
    lg.addColorStop(0.76, '#2a2a36');
    lg.addColorStop(1.0, '#0e0e14');
    g.fillStyle = lg;
    g.fillRect(0, 0, S, S);
    // Structured vertical corset boning channels & subtle silver stitching!
    [136, 196, 256, 316, 376].forEach((bx) => {
      g.fillStyle = 'rgba(0,0,0,0.62)';
      g.fillRect(bx - 5, 60, 10, S - 60);
      g.strokeStyle = 'rgba(210,218,235,0.28)';
      g.lineWidth = 1.6;
      g.setLineDash([6, 4]);
      g.beginPath();
      g.moveTo(bx - 7, 60); g.lineTo(bx - 7, S);
      g.moveTo(bx + 7, 60); g.lineTo(bx + 7, S);
      g.stroke();
    });
    g.setLineDash([]);
    // Sculpted sweetheart leather cup seams
    g.strokeStyle = 'rgba(255,255,255,0.26)';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(204, 152, 54, Math.PI * 0.1, Math.PI * 0.9);
    g.stroke();
    g.beginPath();
    g.arc(308, 152, 54, Math.PI * 0.1, Math.PI * 0.9);
    g.stroke();
  } else if (style === 'vinyl_glam') {
    // Photo 4: Mirror-shine liquid black patent vinyl couture with bold specular highlights!
    const vg = g.createLinearGradient(0, 0, S, S * 0.6);
    vg.addColorStop(0.0, '#07070c');
    vg.addColorStop(0.22, '#2d2d3d');
    vg.addColorStop(0.32, '#5a5a70');
    vg.addColorStop(0.42, '#0a0a10');
    vg.addColorStop(0.72, '#262634');
    vg.addColorStop(0.84, '#4c4c60');
    vg.addColorStop(1.0, '#06060a');
    g.fillStyle = vg;
    g.fillRect(0, 0, S, S);
    // Crisp high-fashion vinyl diagonal seam creases
    g.strokeStyle = 'rgba(255,255,255,0.34)';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(150, 90); g.quadraticCurveTo(256, 220, 368, 100);
    g.moveTo(120, 310); g.quadraticCurveTo(256, 280, 392, 340);
    g.stroke();
  } else if (style === 'white_glam') {
    // Photo 3: Icy couture white satin mini with silver-diamond halter & waist sparkle!
    const wg = g.createLinearGradient(0, 0, S, 0);
    wg.addColorStop(0.0, '#e8ecf6');
    wg.addColorStop(0.35, '#ffffff');
    wg.addColorStop(0.65, '#f2f5fc');
    wg.addColorStop(1.0, '#dde4f2');
    g.fillStyle = wg;
    g.fillRect(0, 0, S, S);
    // Shimmering diamond silver cross-straps & waist chain!
    g.strokeStyle = 'rgba(180,205,235,0.55)';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(205, 55); g.lineTo(256, 240); g.lineTo(307, 55);
    g.stroke();
    for (let x = 24; x < S; x += 18) {
      g.fillStyle = '#d8ecff';
      g.beginPath(); g.arc(x, 382, 4.2, 0, Math.PI * 2); g.fill();
    }
  } else if (style === 'casting_black') {
    // Photo 10: Authentic model casting-call matte-satin fitted black agency bodysuit!
    const cg = g.createLinearGradient(0, 0, S, 0);
    cg.addColorStop(0.0, '#121218');
    cg.addColorStop(0.5, '#1e1e26');
    cg.addColorStop(1.0, '#101016');
    g.fillStyle = cg;
    g.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y += 6) {
      g.fillStyle = y % 12 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.05)';
      g.fillRect(0, y, S, 2);
    }
  } else if (style === 'corset_denim') {
    // Photo 7: Sculpted bronze/camel bustier corset with contoured princess seams!
    const bg = g.createLinearGradient(0, 0, S, 0);
    bg.addColorStop(0.0, '#7c4328');
    bg.addColorStop(0.35, '#a8603c');
    bg.addColorStop(0.65, '#965132');
    bg.addColorStop(1.0, '#723b22');
    g.fillStyle = bg;
    g.fillRect(0, 0, S, S);
    g.strokeStyle = 'rgba(54,24,12,0.55)';
    g.lineWidth = 4;
    [194, 256, 318].forEach((bx) => {
      g.beginPath(); g.moveTo(bx, 70); g.lineTo(bx, S); g.stroke();
    });
    g.strokeStyle = 'rgba(255,220,188,0.28)';
    g.lineWidth = 2.5;
    g.beginPath();
    g.arc(204, 155, 52, Math.PI * 0.1, Math.PI * 0.9);
    g.stroke();
    g.beginPath();
    g.arc(308, 155, 52, Math.PI * 0.1, Math.PI * 0.9);
    g.stroke();
  } else if (style === 'satin_blazer') {
    // Photo 8: Ivory silk-satin runway model blazer with sharp tailored deep-V lapels!
    const ig = g.createLinearGradient(0, 0, S, S);
    ig.addColorStop(0.0, '#fffdf9');
    ig.addColorStop(0.5, '#f6efe4');
    ig.addColorStop(1.0, '#e8dfd2');
    g.fillStyle = ig;
    g.fillRect(0, 0, S, S);
    // Tailored silk blazer lapel lines + crisp champagne stitch
    g.strokeStyle = 'rgba(182,162,138,0.52)';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(205, 16); g.lineTo(256, 265); g.lineTo(307, 16);
    g.moveTo(175, 42); g.lineTo(246, 265);
    g.moveTo(337, 42); g.lineTo(266, 265);
    g.stroke();
    g.fillStyle = '#e5c168';
    g.beginPath(); g.arc(256, 318, 9, 0, Math.PI * 2); g.fill();
  } else if (style === 'sundress') {
    // Photo 2: Bright pastel bubblegum-pink casting ruffled mini & crop set!
    const bg = g.createLinearGradient(0, 0, 0, S);
    bg.addColorStop(0.0, '#ff86bc');
    bg.addColorStop(0.5, '#f464a4');
    bg.addColorStop(1.0, '#e64c92');
    g.fillStyle = bg;
    g.fillRect(0, 0, S, S);
    // Cute white satin ribbon bow detail + ruffled white lace hem trim!
    g.fillStyle = 'rgba(255,244,250,0.88)';
    g.fillRect(0, 472, S, 12);
    for (let x = 10; x < S; x += 20) {
      g.beginPath(); g.arc(x, 492, 9, 0, Math.PI * 2); g.fill();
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
      foldG.addColorStop(i / 16, i % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.20)');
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
  } else {
    // High-Fashion Satin Couture fallback
    const drape = g.createLinearGradient(0, 0, S, 0);
    for (let i = 0; i <= 12; i++) {
      drape.addColorStop(i / 12, i % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.10)');
    }
    g.fillStyle = drape;
    g.fillRect(0, 0, S, S);
    for (let x = 152; x <= 360; x += 13) {
      const dip = Math.max(0, 32 - Math.abs(x - 256) * 0.25);
      g.fillStyle = 'rgba(255,250,244,0.78)';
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
    profile._portraitImg = imgEl || profile._portraitImg || null;
    try {
      engine.uploadCanvasTexture(profile.faceTexKey, buildHeadFaceUvCanvas(profile, profile._portraitImg, profile.makeupStyle || 'full_glam'), { repeat: false });
      engine.uploadCanvasTexture(profile.eyeTexKey, buildEyeballUvCanvas(profile.eyes), { repeat: false });
      engine.uploadCanvasTexture(profile.hairTexKey, buildHairStrandTextureCanvas(profile.hair), { repeat: true });
      engine.uploadCanvasTexture(profile.denimTexKey, buildDenimPantsCanvas([0.19, 0.34, 0.56]), { repeat: true });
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

function getOutfitPalette(profile, outfitId = 'pink_velvet') {
  const p = profile.outfitPrimary;
  const trim = profile.outfitTrim;
  const oid = outfitId === 'signature' ? 'pink_velvet' : outfitId;

  // 1. Photo 1: Y2K Hot-Pink Crushed Velvet Bodycon Mini + Long Sleeves + Rhinestone Choker + Crystal Tiara + Stilettos!
  if (oid === 'pink_velvet') {
    return profile.isFemale
      ? {
          top: [0.97, 0.34, 0.64],
          bottom: [0.97, 0.34, 0.64],
          jacket: null,
          shoes: [0.96, 0.28, 0.58],
          trim: [0.96, 0.98, 1.0],
          skirt: 'bodycon',
          sameSkirtTex: true,
          boots: 'stiletto',
          longSleeves: true,
          rhinestoneChoker: true,
          tiara: true,
          hoops: true,
          procTex: 7.0,
          roughness: 0.34,
          metalness: 0.14
        }
      : { top: [0.94, 0.94, 0.98], bottom: [0.12, 0.12, 0.16], jacket: [0.14, 0.14, 0.18], shoes: [0.10, 0.10, 0.12], trim: [0.94, 0.84, 0.48], skirt: null, boots: 'shoe', longSleeves: true, roughness: 0.42 };
  }

  // 2. Photo 6: Glossy Black Faux-Leather Sweetheart Corset + Fitted Black Pencil Skirt + Chic Designer Glasses + Stilettos!
  if (oid === 'leather_corset') {
    return profile.isFemale
      ? {
          top: [0.09, 0.09, 0.12],
          bottom: [0.08, 0.08, 0.11],
          jacket: null,
          shoes: [0.07, 0.07, 0.09],
          trim: [0.92, 0.94, 0.98],
          skirt: 'pencil',
          boots: 'stiletto',
          sleeveless: true,
          glassesStyle: 'designer',
          hoops: false,
          procTex: 6.0,
          roughness: 0.14,
          metalness: 0.24
        }
      : { top: [0.10, 0.10, 0.13], bottom: [0.09, 0.09, 0.12], jacket: [0.08, 0.08, 0.11], shoes: [0.08, 0.08, 0.10], trim: [0.88, 0.90, 0.94], skirt: null, boots: 'ankle', longSleeves: true, roughness: 0.20 };
  }

  // 3. Photo 5: Sparkling Crimson-Ruby Micro-Sequin Bodycon Mini + Silver Crystal Neckline + Hoops + Strappy Stilettos!
  if (oid === 'sequin_mini') {
    return profile.isFemale
      ? {
          top: [0.84, 0.08, 0.22],
          bottom: [0.84, 0.08, 0.22],
          jacket: null,
          shoes: [0.88, 0.10, 0.24],
          trim: [0.96, 0.98, 1.0],
          skirt: 'bodycon',
          sameSkirtTex: true,
          boots: 'stiletto',
          sleeveless: true,
          rhinestoneChoker: true,
          hoops: true,
          procTex: 7.0,
          roughness: 0.24,
          metalness: 0.34
        }
      : { top: [0.58, 0.08, 0.16], bottom: [0.10, 0.10, 0.14], jacket: [0.12, 0.10, 0.14], shoes: [0.08, 0.08, 0.10], trim: [0.94, 0.84, 0.50], skirt: null, boots: 'shoe', longSleeves: true, roughness: 0.36 };
  }

  // 4. Photo 3: Icy White Couture Bodycon Mini + Fluffy White Faux-Fur Arm Cuffs + Silver Waist Chain + Hoops + White Stilettos!
  if (oid === 'white_glam') {
    return profile.isFemale
      ? {
          top: [0.98, 0.98, 1.0],
          bottom: [0.98, 0.98, 1.0],
          jacket: null,
          shoes: [0.98, 0.98, 1.0],
          trim: [0.90, 0.95, 1.0],
          skirt: 'bodycon',
          sameSkirtTex: true,
          boots: 'stiletto',
          sleeveless: true,
          furCuffs: true,
          rhinestoneChoker: true,
          hoops: true,
          procTex: 7.0,
          roughness: 0.28,
          metalness: 0.12
        }
      : { top: [0.96, 0.96, 0.98], bottom: [0.92, 0.93, 0.96], jacket: [0.96, 0.96, 0.98], shoes: [0.94, 0.94, 0.96], trim: [0.88, 0.90, 0.96], skirt: null, boots: 'shoe', longSleeves: true, roughness: 0.38 };
  }

  // 5. Photo 4: Mirror-Shine Liquid Black Patent Vinyl Asymmetric Couture Mini (One Glossy Long Sleeve!) + Stilettos!
  if (oid === 'vinyl_glam') {
    return profile.isFemale
      ? {
          top: [0.06, 0.06, 0.09],
          bottom: [0.06, 0.06, 0.09],
          jacket: null,
          shoes: [0.06, 0.06, 0.09],
          trim: [0.94, 0.96, 1.0],
          skirt: 'bodycon',
          sameSkirtTex: true,
          boots: 'stiletto',
          asymmetricSleeve: true,
          rhinestoneChoker: true,
          hoops: true,
          procTex: 6.0,
          roughness: 0.08,
          metalness: 0.36
        }
      : { top: [0.08, 0.08, 0.11], bottom: [0.08, 0.08, 0.11], jacket: [0.08, 0.08, 0.12], shoes: [0.08, 0.08, 0.10], trim: [0.85, 0.88, 0.95], skirt: null, boots: 'ankle', longSleeves: true, roughness: 0.14 };
  }

  // 6. Photo 10: Authentic Model Casting Call Black Bodysuit Tank + Tailored Black Casting Leggings/Trousers + Pointed Black Stilettos!
  if (oid === 'casting_black') {
    return {
      top: [0.09, 0.09, 0.12],
      bottom: [0.08, 0.08, 0.11],
      jacket: null,
      shoes: [0.06, 0.06, 0.08],
      trim: [0.90, 0.84, 0.62],
      skirt: null,
      boots: profile.isFemale ? 'stiletto' : 'shoe',
      sleeveless: profile.isFemale,
      hoops: profile.isFemale,
      procTex: 6.0,
      roughness: 0.42,
      metalness: 0.06
    };
  }

  // 7. Photo 7: Sculpted Bronze Bustier Corset + Blue Denim Layered Mini-Over-Jeans + Oversized Aviator Sunglasses + Gold Watch!
  if (oid === 'corset_denim') {
    return profile.isFemale
      ? {
          top: [0.64, 0.36, 0.22],
          bottom: [0.20, 0.36, 0.60],
          jacket: null,
          shoes: [0.76, 0.56, 0.36],
          trim: [0.96, 0.82, 0.42],
          skirt: 'bodycon',
          denim: true,
          denimOverJeans: true,
          boots: 'stiletto',
          sleeveless: true,
          glassesStyle: 'aviator',
          hoops: true,
          procTex: 6.0,
          roughness: 0.34,
          metalness: 0.10
        }
      : { top: [0.58, 0.36, 0.24], bottom: [0.18, 0.32, 0.54], jacket: null, shoes: [0.52, 0.34, 0.20], trim: [0.92, 0.80, 0.44], skirt: null, denim: true, boots: 'ankle', glassesStyle: 'aviator', roughness: 0.54 };
  }

  // 8. Photo 8: Ivory Silk-Satin Deep-V Runway Model Blazer + Fitted Ivory Trousers + Gold Statement Earrings & Stilettos!
  if (oid === 'satin_blazer') {
    return {
      top: [0.98, 0.96, 0.92],
      bottom: [0.96, 0.94, 0.90],
      jacket: [0.98, 0.96, 0.92],
      shoes: [0.94, 0.80, 0.46],
      trim: [0.96, 0.82, 0.42],
      skirt: null,
      boots: profile.isFemale ? 'stiletto' : 'shoe',
      longSleeves: true,
      hoops: profile.isFemale,
      procTex: 6.0,
      roughness: 0.22,
      metalness: 0.14
    };
  }

  // 9. Photo 2: Bright Pastel-Pink Ruffled Casting Mini + Pink Stiletto Pumps!
  if (oid === 'sundress') {
    return profile.isFemale
      ? { top: [0.98, 0.46, 0.72], bottom: [0.98, 0.46, 0.72], jacket: null, shoes: [0.98, 0.32, 0.62], trim: [1.0, 0.96, 0.98], skirt: 'mini', sameSkirtTex: true, boots: 'stiletto', ribbonBow: true, sleeveless: true, hoops: true, procTex: 6.0, roughness: 0.36 }
      : { top: [0.92, 0.90, 0.84], bottom: [0.24, 0.30, 0.38], jacket: null, shoes: [0.54, 0.36, 0.22], trim: [0.88, 0.76, 0.50], skirt: null, boots: 'shoe', roughness: 0.60 };
  }

  // 10. Red Carpet Gala Evening Gown + Opera Satin Gloves + Stilettos!
  if (oid === 'gala') {
    return profile.isFemale
      ? { top: [p[0] * 0.88 + 0.10, p[1] * 0.32, p[2] * 0.48 + 0.10], bottom: [p[0] * 0.85 + 0.08, p[1] * 0.30, p[2] * 0.44 + 0.08], jacket: null, shoes: [0.96, 0.82, 0.42], trim: [0.98, 0.88, 0.52], skirt: 'gown', sameSkirtTex: true, boots: 'stiletto', satinGloves: true, sleeveless: true, ribbonBow: true, rhinestoneChoker: true, hoops: true, procTex: 7.0, roughness: 0.22, metalness: 0.22 }
      : { top: [0.95, 0.96, 0.98], bottom: [0.09, 0.10, 0.14], jacket: [0.10, 0.11, 0.16], shoes: [0.08, 0.08, 0.10], trim: [0.95, 0.82, 0.42], skirt: null, boots: 'shoe', longSleeves: true, roughness: 0.36 };
  }

  // 11. Model Off-Duty Cable-Knit Cozy Sweater + Sleek Trousers + Ankle Boots
  return {
    top: [0.92, 0.86, 0.80],
    bottom: [0.14, 0.15, 0.20],
    jacket: null,
    shoes: [0.14, 0.12, 0.15],
    trim: [0.94, 0.88, 0.80],
    skirt: null,
    boots: 'ankle',
    longSleeves: true,
    sweater: true,
    hoops: profile.isFemale,
    procTex: 6.0,
    roughness: 0.76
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
    roughness: 0.06,
    metalness: 0.24,
    procTex: 6.0
  };

  // Sculpted 2-Segment Thumb + Glossy Salon Stiletto Thumbnail!
  const thumbSide = -side;
  mulTRS(_mFing, _mHand, thumbSide * 0.032, -0.022, 0.012, -0.22 + curl * 0.35, 0, thumbSide * (0.56 - curl * 0.18), 0.056, 0.036, 0.056);
  engine.drawMesh(M.finger, _mFing, gloveMat || skinMat);
  mulTRS(_mTmp, _mFing, 0, -0.90, 0, curl * 0.42, 0, -thumbSide * 0.12, 0.88, 0.78, 0.88);
  engine.drawMesh(M.finger, _mTmp, skinMat);
  mulTRS(_mFing, _mTmp, 0, -0.78, -0.108, 0.05, 0, 0, 1.08, fem ? 1.32 : 0.82, 1.0);
  engine.drawMesh(M.nail, _mFing, nailMat);

  // 4 Articulated Fingers (Index, Middle, Ring, Pinky) + Long Glossy Salon Acrylic Stiletto Nails!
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
    // Long glossy salon stiletto/coffin acrylic nail extending cleanly past fingertip!
    mulTRS(_mFing, _mTmp, 0, -0.76, -0.108, 0.06, 0, 0, 1.10, fem ? 1.38 : 0.80, 1.0);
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
  const effOutfitId = outfitId === 'signature' ? 'pink_velvet' : outfitId;
  const pal = getOutfitPalette(profile, effOutfitId);
  const hairStyle = hairOverride && hairOverride !== 'auto' ? hairOverride : profile.hairstyle;
  const dp = dragPose || {};
  const effortBoost = 0.8 + Math.max(0, Math.min(1, effortLevel)) * 0.45;
  const persSway = (profile.personality?.idleSway || 1.0) * effortBoost;
  const useCurvy = fem && (profile.curveScale || 1.0) >= 1.06;
  const makeupMode = profile.makeupStyle || 'full_glam';

  const skinCol = [profile.skin[0], profile.skin[1], profile.skin[2], 1];
  const botCol = [pal.bottom[0], pal.bottom[1], pal.bottom[2], 1];
  const shoeCol = [pal.shoes[0], pal.shoes[1], pal.shoes[2], 1];
  const trimCol = [pal.trim[0], pal.trim[1], pal.trim[2], 1];
  const nailCol = [profile.nailCol[0], profile.nailCol[1], profile.nailCol[2], 1];
  const fabTex = profile.fabricTexKeys?.[effOutfitId] || null;
  const clothProcTex = pal.procTex || 6.0;

  // Dewy luminous model skin with warm champagne highlighter sheen on female models!
  const skinMat = { color: skinCol, roughness: fem ? 0.36 : 0.48, metalness: 0.0, procTex: 5.0 };
  const topMat = {
    color: [1, 1, 1, 1],
    texKey: fabTex,
    uvScale: [1, 1],
    roughness: pal.roughness ?? 0.36,
    metalness: pal.metalness ?? (effOutfitId === 'gala' ? 0.22 : 0.06),
    procTex: clothProcTex
  };
  const botMat = pal.denim
    ? { color: [1, 1, 1, 1], texKey: profile.denimTexKey, uvScale: [2, 2], roughness: 0.62, metalness: 0.04, procTex: 6.0 }
    : { color: botCol, roughness: pal.roughness ?? 0.36, metalness: pal.metalness ?? 0.08, procTex: clothProcTex };
  const shoeMat = { color: shoeCol, roughness: 0.14, metalness: 0.28, procTex: 6.0 };
  const trimMat = { color: trimCol, roughness: 0.14, metalness: 0.88, emissive: 0.10, procTex: 6.0 };
  const diamondMat = { color: [0.97, 0.99, 1.0, 1], roughness: 0.06, metalness: 0.94, emissive: 0.36, procTex: 7.0 };
  const furMat = { color: [0.99, 0.99, 1.0, 1], roughness: 0.88, metalness: 0.0, procTex: 6.0 };
  const gloveMat = pal.gloves
    ? { color: [0.12, 0.11, 0.14, 1], roughness: 0.42, metalness: 0.12, procTex: 6.0 }
    : pal.satinGloves
      ? { color: [pal.top[0] * 0.92, pal.top[1] * 0.85, pal.top[2] * 0.92, 1], roughness: 0.22, metalness: 0.18, procTex: 6.0 }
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
    engine.drawPart(M.spotRing, x, 0.024, z, 0, time * 2.2, 0, 0.85 * s, 1, 0.85 * s, {
      color: [0.38, 0.88, 1.0, 0.92],
      emissive: 1.05,
      roughness: 0.15
    });
  }
  if (selected) {
    const pulse = 1.0 + Math.sin(time * 4.2) * 0.05;
    engine.drawPart(M.spotRing, x, 0.025, z, 0, time * 0.6, 0, 1.05 * s * pulse, 1, 1.05 * s * pulse, {
      color: [0.98, 0.84, 0.36, 0.94],
      emissive: 1.08,
      roughness: 0.15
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

  // Glamorous Rhinestone Choker / Diamond Necklace / Satin Blazer Lapels / Turtleneck!
  if (pal.sweater) {
    engine.drawChild('cyl', _mTorso, 0, 0.655, 0.002, 0, 0, 0, 0.128, 0.105, 0.128, topMat);
  } else if (fem) {
    if (pal.rhinestoneChoker) {
      // Iconic Y2K Sparkling Multi-Row Rhinestone Choker (Photo 1 & 3!)
      const chBase = effOutfitId === 'pink_velvet' ? { color: [0.96, 0.36, 0.66, 1], roughness: 0.32, procTex: 7.0 } : { color: [0.16, 0.14, 0.20, 1], roughness: 0.25, procTex: 6.0 };
      engine.drawChild('cyl', _mTorso, 0, 0.642, 0.004, 0, 0, 0, 0.102, 0.032, 0.102, chBase);
      for (let gi = 0; gi < 12; gi++) {
        const ga = (gi / 12) * Math.PI * 2;
        engine.drawChild('sphere', _mTorso, Math.sin(ga) * 0.053, 0.651, 0.004 + Math.cos(ga) * 0.053, 0, 0, 0, 0.010, 0.010, 0.010, diamondMat);
        engine.drawChild('sphere', _mTorso, Math.sin(ga + 0.26) * 0.053, 0.633, 0.004 + Math.cos(ga + 0.26) * 0.053, 0, 0, 0, 0.010, 0.010, 0.010, diamondMat);
      }
    } else {
      // Delicate gold/diamond pendant necklace resting at dewy collarbone!
      engine.drawChild('cyl', _mTorso, 0, 0.634, 0.004, 0, 0, 0, 0.098, 0.009, 0.098, trimMat);
      engine.drawChild('sphere', _mTorso, 0, 0.614, 0.060, 0, 0, 0, 0.018, 0.022, 0.014, diamondMat);
    }
  }

  if (pal.jacket) {
    engine.drawMesh(fem ? M.jacketF : M.jacketM, _mTorso, { color: [pal.jacket[0], pal.jacket[1], pal.jacket[2], 1], roughness: pal.roughness ?? 0.28, metalness: pal.metalness ?? 0.10, procTex: 6.0 });
  }

  // Slender Hourglass Waist Belt / Sparkling Crystal Waist Chain / Satin Bow!
  const waistY = 0.268;
  const beltMat = pal.ribbonBow
    ? { color: [pal.trim[0], pal.trim[1], pal.trim[2], 1], roughness: 0.24, metalness: 0.18, procTex: 6.0 }
    : pal.furCuffs
      ? diamondMat
      : { color: [0.12, 0.10, 0.12, 1], roughness: 0.18, metalness: 0.34, procTex: 6.0 };
  if (effOutfitId !== 'pink_velvet' && effOutfitId !== 'sequin_mini' && effOutfitId !== 'casting_black') {
    engine.drawChild('cyl', _mTorso, 0, waistY, 0.006, 0, 0, 0, fem ? 0.214 : 0.285, pal.furCuffs ? 0.020 : 0.034, fem ? 0.168 : 0.215, beltMat);
    if (pal.ribbonBow) {
      engine.drawChild('sphere', _mTorso, -0.024, waistY, 0.095, 0, 0.2, 0.25, 0.044, 0.026, 0.022, beltMat);
      engine.drawChild('sphere', _mTorso, 0.024, waistY, 0.095, 0, -0.2, -0.25, 0.044, 0.026, 0.022, beltMat);
      engine.drawChild('sphere', _mTorso, 0, waistY, 0.098, 0, 0, 0, 0.020, 0.020, 0.020, trimMat);
    } else {
      engine.drawChild('box', _mTorso, 0, waistY, fem ? 0.092 : 0.116, 0, 0, 0, 0.046, 0.036, 0.018, trimMat);
    }
  }

  // Curve-Hugging Bodycon Mini / Pencil Skirt / Flared Mini / Mermaid Gown (anchored cleanly at slender hourglass waist!)
  if (pal.skirt) {
    const skMesh = pal.skirt === 'gown'
      ? M.skirtGown
      : pal.skirt === 'bodycon'
        ? M.skirtBodycon
        : pal.skirt === 'pencil'
          ? M.skirtPencil
          : pal.skirt === 'flared'
            ? M.skirtFlared
            : M.skirtMini;
    const isTight = pal.skirt === 'bodycon' || pal.skirt === 'pencil';
    const skPitch = isSeated ? (isTight ? -1.36 : -1.16) : 0;
    const skY = isSeated ? (isTight ? 0.14 : 0.18) : 0.258;
    const skZ = isSeated ? (isTight ? 0.12 : 0.06) : 0.005;
    const skSy = isSeated && isTight ? 0.66 : 1.0;
    const skSz = isSeated && isTight ? 0.82 : 1.0;
    mulTRS(_mJoint, _mRoot, 0, skY, skZ, skPitch, 0, 0, 1, skSy, skSz);
    const skMat = pal.sameSkirtTex ? topMat : botMat;
    engine.drawMesh(skMesh, _mJoint, skMat);
  }

  // 2. ARTICULATED LEGS WITH SEAMLESS KNEE CAPS, POINTED STILETTO PUMPS & DRAG POSING!
  const hipX = fem ? 0.094 : 0.106;
  const thighMesh = fem ? M.thighF : M.thighM;
  const calfMesh = fem ? M.calfF : M.calfM;
  const legsClothed = !pal.skirt || Boolean(pal.denimOverJeans);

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
    } else if (pal.boots === 'stiletto') {
      // High-Fashion Pointed-Toe Stiletto Pump + Tall Slim Stiletto Heel Spike + Ankle Strap!
      mulTRS(_mJoint, _mJoint2, 0, -0.418, 0.012, isSeated ? 0.12 : 0, 0, 0, 1, 1, 1);
      engine.drawMesh(M.stiletto, _mJoint, shoeMat);
      // Slim metallic-tipped stiletto heel spike!
      engine.drawChild('cyl', _mJoint, 0, 0.012, -0.044, 0.06, 0, 0, 0.013, 0.096, 0.013, shoeMat);
      engine.drawChild('cyl', _mJoint, 0, -0.034, -0.047, 0, 0, 0, 0.011, 0.010, 0.011, trimMat);
      if (effOutfitId === 'sequin_mini' || effOutfitId === 'white_glam' || effOutfitId === 'gala') {
        engine.drawChild('cyl', _mJoint, 0, 0.072, -0.005, 0, 0, 0, 0.068, 0.011, 0.070, trimMat);
      }
      if (side < 0) handles.footL = matPos(_mJoint);
      else handles.footR = matPos(_mJoint);
    } else {
      mulTRS(_mJoint, _mJoint2, 0, -0.415, 0.015, isSeated ? 0.06 : 0, 0, 0, 1, 1, 1);
      engine.drawMesh(M.shoe, _mJoint, shoeMat);
      engine.drawChild('box', _mJoint, 0, 0.008, 0.045, 0, 0, 0, 0.088, 0.016, 0.215, { color: [0.95, 0.96, 0.98, 1], roughness: 0.45, procTex: 6.0 });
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

  // 3. ARTICULATED ARMS WITH DELTOID CAPS, ASYMMETRIC VINYL SLEEVE, FAUX-FUR CUFFS, 5-FINGERED HANDS + SALON ACRYLICS!
  const shX = fem ? 0.150 : 0.194;
  const shY = 0.546;
  const uArmMesh = fem ? M.upperArmF : M.upperArmM;
  const fArmMesh = fem ? M.forearmF : M.forearmM;
  const bothLongSleeves = Boolean(pal.longSleeves || pal.jacket || pal.sweater);
  const shortSleeves = false;
  const sleeveMat = pal.jacket
    ? { color: [pal.jacket[0], pal.jacket[1], pal.jacket[2], 1], roughness: pal.roughness ?? 0.28, metalness: pal.metalness ?? 0.12, procTex: clothProcTex }
    : topMat;

  [-1, 1].forEach((side) => {
    const longSleeves = bothLongSleeves || (pal.asymmetricSleeve && side > 0);
    const uArmMat = longSleeves ? sleeveMat : skinMat;
    const fArmMat = longSleeves ? sleeveMat : pal.satinGloves ? gloveMat : skinMat;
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

    // Photo 3: Plush Fluffy White Faux-Fur Arm Cuffs wrapped luxuriously around elbows/forearms!
    if (pal.furCuffs) {
      for (let fi = 0; fi < 6; fi++) {
        const fa = (fi / 6) * Math.PI * 2;
        engine.drawChild('sphereHi', _mJoint2, Math.cos(fa) * 0.038, -0.055 - (fi % 2) * 0.025, Math.sin(fa) * 0.038, 0, 0, 0, 0.095, 0.115, 0.095, furMat);
      }
      engine.drawChild('cyl', _mJoint2, 0, -0.228, 0, 0, 0, 0, 0.056, 0.022, 0.056, diamondMat);
    } else if (side < 0) {
      // Sparkling diamond tennis bracelet / luxury gold watch on left wrist!
      engine.drawChild('cyl', _mJoint2, 0, -0.232, 0, 0, 0, 0, fem ? 0.054 : 0.068, 0.018, fem ? 0.052 : 0.066, pal.rhinestoneChoker ? diamondMat : trimMat);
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
  const headRough = !fem ? 0.48 : makeupMode === 'full_glam' ? 0.33 : makeupMode === 'editorial' ? 0.37 : 0.43;
  engine.drawMesh(headMesh, _mHead, {
    color: [1, 1, 1, 1],
    texKey: profile.faceTexKey,
    uvScale: [1, 1],
    roughness: headRough,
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
  const glamPlump = !fem ? 0.88 : makeupMode === 'full_glam' ? 1.18 : makeupMode === 'editorial' ? 1.10 : 1.02;
  const lipFull = (profile.morph?.lipFull || 1.0) * glamPlump;
  const mouthY = -0.056;
  const mouthZ = fem ? 0.0805 : 0.0845;

  const lipMat = {
    color: [profile.lip[0], profile.lip[1], profile.lip[2], 1],
    roughness: !fem ? 0.45 : makeupMode === 'full_glam' ? 0.06 : 0.12,
    metalness: !fem ? 0.0 : makeupMode === 'full_glam' ? 0.16 : 0.10,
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

  // Sculpted 3D Ears + Statement Glam Hoop Earrings / Sculpted Gold Drops!
  [-1, 1].forEach((sd) => {
    engine.drawChild('sphere', _mHead, sd * 0.089, -0.004, -0.006, 0, 0, -sd * 0.14, 0.023, 0.052, 0.032, skinMat);
    if (fem) {
      if (pal.hoops !== false) {
        mulTRS(_mJoint, _mHead, sd * 0.095, -0.044, -0.002, 0, sd * 0.25, -sd * 0.08, 1.0, 1.05, 1.0);
        engine.drawMesh(M.hoop, _mJoint, pal.rhinestoneChoker ? diamondMat : trimMat);
      } else {
        engine.drawChild('sphere', _mHead, sd * 0.092, -0.034, -0.002, 0, 0, 0, 0.013, 0.018, 0.013, diamondMat);
      }
    }
  });

  // Chic Cat-Eye Designer Glasses (Photo 6), Glam Oversized Aviator Sunglasses (Photo 7), or Nerd Glasses!
  const glMode = pal.glassesStyle || (profile.glasses ? 'designer' : null);
  if (glMode === 'aviator') {
    const lensMat = { color: [0.16, 0.10, 0.06, 0.86], roughness: 0.05, metalness: 0.72, procTex: 6.0 };
    const goldRim = { color: [0.96, 0.82, 0.40, 1], roughness: 0.12, metalness: 0.92, procTex: 6.0 };
    [-1, 1].forEach((sd) => {
      engine.drawChild('sphere', _mHead, sd * 0.038, 0.004, 0.106, 0, -sd * 0.12, -sd * 0.08, 0.052, 0.042, 0.008, lensMat);
      engine.drawChild('box', _mHead, sd * 0.038, 0.025, 0.108, 0, -sd * 0.12, 0, 0.050, 0.004, 0.005, goldRim);
      engine.drawChild('box', _mHead, sd * 0.072, 0.012, 0.058, 0, 0, 0, 0.004, 0.004, 0.105, goldRim);
    });
    engine.drawChild('box', _mHead, 0, 0.022, 0.111, 0, 0, 0, 0.032, 0.004, 0.005, goldRim);
  } else if (glMode === 'designer') {
    const glFrame = { color: [0.06, 0.06, 0.09, 1], roughness: 0.10, metalness: 0.42, procTex: 6.0 };
    [-1, 1].forEach((sd) => {
      // Sleek open designer cat-eye rim (top, bottom, outer cat-eye wing & inner bridge — never hides glamorous eyes!)
      engine.drawChild('box', _mHead, sd * 0.037, 0.021, 0.107, 0, -sd * 0.12, sd * 0.14, 0.048, 0.005, 0.006, glFrame);
      engine.drawChild('box', _mHead, sd * 0.036, -0.012, 0.106, 0, -sd * 0.12, -sd * 0.06, 0.044, 0.004, 0.005, glFrame);
      engine.drawChild('box', _mHead, sd * 0.059, 0.005, 0.102, 0, -sd * 0.12, sd * 0.08, 0.005, 0.034, 0.006, glFrame);
      engine.drawChild('box', _mHead, sd * 0.014, 0.005, 0.109, 0, 0, 0, 0.004, 0.030, 0.005, glFrame);
      engine.drawChild('box', _mHead, sd * 0.066, 0.012, 0.055, 0, 0, 0, 0.004, 0.005, 0.102, glFrame);
    });
    engine.drawChild('box', _mHead, 0, 0.012, 0.110, 0, 0, 0, 0.028, 0.005, 0.005, glFrame);
  }

  // 5. ULTRA-VOLUMINOUS SALON BLOWOUT & Y2K TIARA 3D HAIR + SPARKLING CRYSTAL TIARA HEADBAND!
  const hairMat = {
    color: [1, 1, 1, 1],
    texKey: profile.hairTexKey,
    uvScale: [2, 2],
    roughness: 0.24,
    metalness: 0.12,
    procTex: 6.0
  };
  const hairSway = Math.sin(time * 2.4 + walkPhase) * (0.04 + speedRatio * 0.12);

  engine.drawMesh(M.hairCap, _mHead, hairMat);

  // Sparkling Y2K Diamond Crystal Tiara Headband (Photo 1 — shown on Y2K Tiara Ponytail or Pink Velvet look!)
  if (fem && (hairStyle === 'y2k_tiara_pony' || pal.tiara)) {
    for (let ti = -5; ti <= 5; ti++) {
      const ta = ti * 0.22;
      const archH = Math.cos(ta) * 0.022;
      const tx = Math.sin(ta) * 0.098;
      const ty = 0.096 + archH;
      const tz = 0.042 + Math.cos(ta) * 0.046;
      const gemS = ti === 0 ? 0.017 : Math.abs(ti) <= 2 ? 0.013 : 0.009;
      engine.drawChild('sphere', _mHead, tx, ty, tz, 0, 0, 0, gemS, gemS * 1.45, gemS * 0.8, diamondMat);
    }
  }

  if (hairStyle === 'y2k_tiara_pony') {
    // Photo 1: Towering Paris-Hilton Sky-High Glossy Ponytail + Open Face-Framing Blowout Waves (reveals choker & jawline!)
    engine.drawChild('sphereHi', _mHead, 0, 0.175, -0.026, -0.15, 0, 0, 0.126, 0.120, 0.126, hairMat);
    engine.drawChild('cyl', _mHead, 0, 0.145, -0.040, -0.45, 0, 0, 0.076, 0.024, 0.076, diamondMat);
    // Cascading dense high blowout ponytail layers fanning cleanly behind head & shoulders!
    for (let pi = -2; pi <= 2; pi++) {
      mulTRS(_mJoint, _mHead, pi * 0.038, 0.192, -0.068 - Math.abs(pi) * 0.008, 0.34 + Math.abs(hairSway) * 0.35, pi * 0.28, hairSway + pi * 0.18, 1.12, 1.24, 1.08);
      engine.drawMesh(M.hairBlowout, _mJoint, hairMat);
    }
    // Signature glossy shoulder blowout cascades sweeping OUTSIDE the jawline so face, neck & rhinestone choker shine!
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.118, 0.074, -0.016, 0.08, sd * 0.30, sd * 0.14, 1.05, 1.22, 1.02);
      engine.drawMesh(M.hairBlowout, _mJoint, hairMat);
      mulTRS(_mJoint, _mHead, sd * 0.098, 0.068, 0.020, 0.02, sd * 0.42, sd * 0.10, 0.86, 1.08, 0.84);
      engine.drawMesh(M.hairFront, _mJoint, hairMat);
      // Smoothly swept side temple hairline fringe (never sticks forward!)
      mulTRS(_mJoint, _mHead, sd * 0.060, 0.096, 0.058, 0.14, sd * 0.42, sd * 0.56, 0.84, 0.78, 0.78);
      engine.drawMesh(M.hairBang, _mJoint, hairMat);
    });
  } else if (hairStyle === 'glam_blowout') {
    // Photos 3, 4 & 7: Massive Voluminous Hollywood Salon Blowout Waves framing face openly!
    engine.drawChild('sphereHi', _mHead, -0.028, 0.122, 0.002, 0, 0, 0.14, 0.130, 0.090, 0.145, hairMat);
    engine.drawChild('sphereHi', _mHead, 0.028, 0.122, 0.002, 0, 0, -0.14, 0.130, 0.090, 0.145, hairMat);
    for (let i = -5; i <= 5; i++) {
      const ang = i * 0.23;
      const hx = Math.sin(ang) * 0.112;
      const hz = -Math.cos(ang) * 0.100 - 0.014;
      mulTRS(_mJoint, _mHead, hx, 0.062 - Math.abs(i) * 0.003, hz, 0.14 + Math.abs(hairSway) * 0.32, ang * 0.85, hairSway * 0.45 + Math.sign(i) * 0.10, 1.08, 1.14, 1.04);
      engine.drawMesh(M.hairBlowout, _mJoint, hairMat);
    }
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.122, 0.068, -0.012, 0.06, sd * 0.30, sd * 0.16, 1.08, 1.12, 1.04);
      engine.drawMesh(M.hairBlowout, _mJoint, hairMat);
      mulTRS(_mJoint, _mHead, sd * 0.100, 0.070, 0.024, 0.0, sd * 0.44, sd * 0.10, 0.88, 1.02, 0.86);
      engine.drawMesh(M.hairFront, _mJoint, hairMat);
      mulTRS(_mJoint, _mHead, sd * 0.062, 0.098, 0.058, 0.14, sd * 0.44, sd * 0.56, 0.88, 0.82, 0.80);
      engine.drawMesh(M.hairBang, _mJoint, hairMat);
    });
  } else if (hairStyle === 'long_wavy' || hairStyle === 'goth_bangs') {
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
