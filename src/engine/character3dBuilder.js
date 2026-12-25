// Velvet & Spotlight — 🧍✨ AAA REALISTIC 3D HUMAN CHARACTER ENGINE
// High-detail sculpted 3D character generator for ALL cast members:
//   • Sculpted anatomical 3D body meshes with overlapping deltoid/elbow/knee joints & SSS skin shading
//   • Articulated 5-fingered 3D hands (sculpted palm + thumb + 4 individually proportioned fingers + nails!)
//   • High-res 36×42 sculpted 3D head + separate glossy 3D eyeballs (iris texture), 3D eyelids/lashes & 3D brows
//   • 1024×1024 portrait-color-matched UV face texture with seamless feathered blending
//   • Dense multi-layered wispy 3D hair strands + hairpins/ribbons across 9 hairstyles
//   • 7 richly detailed, multi-layered SFW clothed outfits with 512×512 baked fabric folds, denim, plaid & knit!

import { hexToRgb, mat4 } from './velvetWebGl3d.js';

// =========================================================================
// 1. SMOOTH HIGH-RESOLUTION LOFTED 3D MESH BUILDERS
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

  // Guarantee EVERY lofted mesh (head, torso, clothes, hairCap, cushions, boots, limbs) has OUTWARD winding & normals!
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
// 2. HIGH-RES ANATOMICAL TORSO, 5-FINGER HANDS, 36×42 HEAD, EYES & GARMENTS
// =========================================================================
function buildAnatomicalTorsoGeom({ feminine = true, inflate = 0.0, clothFolds = 0.0, vMin = 0.0, vMax = 1.0 } = {}) {
  const height = 0.65;
  return buildLoftGeom(30, 32, (theta, _u, vRaw) => {
    const v = vMin + (vMax - vMin) * vRaw;
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const y = v * height;

    let rx, rz, zShift = 0;
    if (feminine) {
      rx =
        0.132 +
        0.052 * gauss(v, 0.13, 0.135) - // sculpted hip curve
        0.058 * gauss(v, 0.41, 0.125) + // refined waist taper
        0.038 * gauss(v, 0.72, 0.145) + // ribcage
        0.028 * gauss(v, 0.87, 0.085) - // graceful clavicle & shoulder line
        0.105 * gauss(v, 1.0, 0.082);   // neck base

      rz =
        0.088 +
        0.036 * gauss(v, 0.13, 0.135) -
        0.027 * gauss(v, 0.41, 0.125) +
        0.028 * gauss(v, 0.70, 0.135) -
        0.052 * gauss(v, 1.0, 0.082);

      zShift = 0.015 * Math.sin(v * Math.PI * 1.9 - 0.5);
    } else {
      rx =
        0.148 +
        0.018 * gauss(v, 0.14, 0.14) -
        0.026 * gauss(v, 0.38, 0.135) +
        0.072 * gauss(v, 0.79, 0.155) -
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
      const sideTwin = Math.pow(Math.max(0, Math.cos((Math.abs(sinT) - 0.44) * 2.75)), 1.65);
      if (feminine) {
        frontBump += 0.052 * gauss(v, 0.67, 0.102) * sideTwin * Math.pow(cosT, 0.78);
        frontBump += 0.013 * gauss(v, 0.68, 0.11) * Math.pow(cosT, 1.4);
        // Collarbone definition near neck base
        frontBump += 0.006 * gauss(v, 0.87, 0.03) * Math.abs(sinT) * cosT;
        frontBump += 0.010 * gauss(v, 0.24, 0.12) * Math.pow(cosT, 1.2);
      } else {
        frontBump += 0.030 * gauss(v, 0.72, 0.10) * (0.45 + 0.55 * sideTwin) * cosT;
        frontBump += 0.011 * gauss(v, 0.44, 0.16) * cosT;
      }
    } else {
      const backCos = -cosT;
      const gluteTwin = Math.pow(Math.max(0, Math.cos((Math.abs(sinT) - 0.42) * 2.5)), 1.5);
      backBump += (feminine ? 0.048 : 0.028) * gauss(v, 0.13, 0.115) * (0.35 + 0.65 * gluteTwin) * backCos;
      backBump += 0.016 * gauss(v, 0.77, 0.12) * backCos;
      backBump -= 0.009 * gauss(v, 0.44, 0.18) * Math.pow(backCos, 3.0);
    }

    // Subtle organic garment drape creases when rendering jackets/sweaters/tops!
    const fold = clothFolds > 0 ? Math.sin(v * 26 + theta * 2) * clothFolds * (1 - gauss(v, 0.68, 0.14) * 0.6) : 0;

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

// TRUE SCULPTED HUMAN PALM & INDIVIDUAL TAPERED FINGER MESHES!
function buildSculptedPalmGeom() {
  // Local Y runs +0.014 (seamless wrist overlap) down to -0.084 (knuckle line)
  return buildLoftGeom(10, 16, (theta, _u, v) => {
    const sinT = Math.sin(theta); // width across knuckles (X)
    const cosT = Math.cos(theta); // thickness back-to-palm (Z)
    const y = 0.014 - v * 0.098;
    const halfW = 0.022 + 0.018 * Math.sin(Math.pow(v, 0.72) * Math.PI * 0.86);
    const halfTh = 0.0155 * (1.0 - 0.24 * v) + 0.0035 * gauss(v, 0.35, 0.2) * Math.max(0, cosT);
    const cup = -0.0035 * (1 - sinT * sinT) * v; // natural palm hollow!
    return { x: sinT * halfW, y, z: cosT * halfTh + cup };
  });
}

function buildSculptedFingerGeom() {
  // Unit-length sculpted finger segment (y: 0 -> -1.0) with subtle knuckle swell & tapered fingertip!
  return buildLoftGeom(10, 10, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const y = -v;
    const knuckle = 0.09 * gauss(v, 0.48, 0.12);
    const taper = 1.0 - 0.32 * Math.pow(v, 1.6);
    const rx = 0.145 * taper + knuckle * 0.14;
    const rz = 0.135 * taper + knuckle * 0.12;
    return { x: sinT * rx, y, z: cosT * rz };
  });
}

// HIGH-RES 36×42 SCULPTED REALISTIC 3D HUMAN HEAD (GOLDEN-RATIO PROPORTIONS, EYES, NOSE & LIPS!)
function buildSculptedHeadGeom({ feminine = true } = {}) {
  return buildLoftGeom(36, 42, (theta, _u, v) => {
    const phi = (v - 0.5) * Math.PI;
    const cosP = Math.cos(phi);
    const sinP = Math.sin(phi);
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);

    let rx = (feminine ? 0.091 : 0.096) * cosP;
    let rz = (feminine ? 0.103 : 0.108) * cosP;
    let y = (feminine ? 0.114 : 0.118) * sinP;

    // Soft oval feminine jawline / strong masculine jaw (avoids overly pointy V-chin!)
    const jawTaper = gauss(v, 0.16, 0.14);
    rx *= 1.0 - jawTaper * (feminine ? 0.16 : 0.10);
    // Subtle jaw corner (gonion)
    const jawCorner = gauss(Math.abs(sinT), 0.72, 0.18) * gauss(v, 0.28, 0.075);
    rx += jawCorner * (feminine ? 0.0055 : 0.009);

    // Soft sculpted chin
    const chinFactor = gauss(v, 0.15, 0.068) * Math.pow(Math.max(0, cosT), 3.0);
    y -= chinFactor * 0.0055;
    rz += chinFactor * 0.0075;

    // Fuller back cranium (occiput)
    if (cosT < 0) {
      rz += 0.018 * gauss(v, 0.60, 0.22) * (-cosT);
    }

    if (cosT > 0) {
      // Sculpted cheekbones
      const cheekSide = gauss(Math.abs(sinT), 0.56, 0.22) * gauss(v, 0.45, 0.08);
      rx += cheekSide * (feminine ? 0.0085 : 0.007);
      rz += cheekSide * 0.0075;

      // Subtle cheek contour under cheekbone
      const cheekHollow = gauss(Math.abs(sinT), 0.62, 0.16) * gauss(v, 0.35, 0.065);
      rx -= cheekHollow * 0.003;

      // Brow ridge & orbital eye sockets (seats expressive 3D glossy eyeballs!)
      const brow = gauss(v, 0.60, 0.045) * Math.pow(cosT, 1.4);
      rz += brow * (feminine ? 0.0055 : 0.0105);

      const eyeSocket = gauss(Math.abs(sinT), 0.39, 0.13) * gauss(v, 0.51, 0.050) * Math.pow(cosT, 2.0);
      rz -= eyeSocket * 0.0135;

      // Delicate refined 3D nose (slender bridge + subtle cute tip + soft wings!)
      const noseCenter = Math.pow(Math.max(0, cosT), 28.0);
      const noseBridge = gauss(v, 0.49, 0.058) * noseCenter;
      const noseTip = gauss(v, 0.425, 0.026) * Math.pow(Math.max(0, cosT), 38.0);
      const noseWings = gauss(Math.abs(sinT), 0.115, 0.055) * gauss(v, 0.420, 0.022) * Math.pow(cosT, 10.0);
      rz += noseBridge * 0.0115 + noseTip * 0.0145 + noseWings * 0.0050;

      // Philtrum furrow above upper lip
      const philtrum = gauss(v, 0.375, 0.018) * Math.pow(Math.max(0, cosT), 30.0);
      rz -= philtrum * 0.0025;

      // Natural golden-ratio 3D Cupid's-bow lips (sits ~1/3 below nose, leaving graceful chin below!)
      const lipWidth = gauss(Math.abs(sinT), 0.0, 0.20) * Math.pow(cosT, 5.0);
      const cupidsBow = 1.0 + 0.16 * Math.cos(sinT * 18.0);
      const upperLip = gauss(v, 0.355, 0.018) * lipWidth * cupidsBow;
      const lowerLip = gauss(v, 0.320, 0.021) * lipWidth;
      const lipPart = gauss(v, 0.338, 0.008) * lipWidth;
      rz += upperLip * 0.0105 + lowerLip * 0.0095 - lipPart * 0.0048;
    }

    return { x: sinT * rx, y, z: cosT * rz };
  }, { capBottom: false, capTop: false });
}

// SCULPTED 3D UPPER EYELID / EYELASH CRESCENT
function buildEyelidArcGeom() {
  return buildLoftGeom(6, 14, (theta, _u, v) => {
    // Sleek dark-lashed upper lid hugging the front-top of a 0.0155m eyeball with delicate outer cat-eye wing
    const ang = (v - 0.5) * Math.PI * 0.98;
    const r = 0.0162;
    const x = Math.sin(ang) * r * 1.15;
    const wingLift = Math.pow(Math.abs(v - 0.5) * 2, 2.0) * 0.0022;
    const y = Math.cos(ang) * r * 0.58 + wingLift + Math.sin(theta) * 0.0026;
    const z = Math.cos(ang) * r * 0.96 + Math.cos(theta) * 0.0024;
    return { x, y, z };
  }, { autoOutward: false });
}

function buildSkirtGeom({ length = 0.42, topRx = 0.145, topRz = 0.105, botRx = 0.255, botRz = 0.205, pleats = 14, ruffle = 0.012 } = {}) {
  return buildLoftGeom(18, 36, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const y = -v * length;
    const flare = Math.pow(v, 0.84);
    const pleatWave = pleats > 0 ? Math.sin(theta * pleats) * ruffle * flare : 0;
    const hemLift = Math.cos(theta * pleats) * ruffle * 0.35 * v * v;
    const rx = topRx + (botRx - topRx) * flare + pleatWave;
    const rz = topRz + (botRz - topRz) * flare + pleatWave;
    return { x: sinT * rx, y: y + hemLift, z: cosT * rz };
  }, { capBottom: false, capTop: true });
}

// SCULPTED KNEE-HIGH / ANKLE BOOT & DETAILED SNEAKER / HEEL MESHES!
function buildSculptedBootGeom({ tall = true, heel = 0.032 } = {}) {
  return buildLoftGeom(16, 18, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    // v=0 sole/toe-to-heel foot base; v=0..1 rises up calf if tall
    const y = v * (tall ? 0.38 : 0.14);
    const cuffFlare = tall ? 0.008 * gauss(v, 0.96, 0.06) : 0.004 * gauss(v, 0.95, 0.08);
    const calfSwell = tall ? 0.016 * gauss(v, 0.65, 0.22) : 0;
    const anklePinch = 0.010 * gauss(v, 0.24, 0.10);
    const rx = 0.044 + calfSwell - anklePinch + cuffFlare;
    const rz = 0.048 + calfSwell * 1.15 - anklePinch + cuffFlare;
    const zShift = v < 0.25 ? (0.25 - v) * 0.18 : 0;
    return { x: sinT * rx, y: y + heel * 0.25, z: cosT * rz + zShift };
  }, { capBottom: true, capTop: false });
}

function buildSculptedShoeGeom() {
  return buildLoftGeom(12, 16, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const z = -0.058 + v * 0.22;
    const halfW = 0.045 * (0.76 + 0.34 * Math.sin(v * Math.PI * 0.85)) * (1 - 0.34 * Math.pow(v, 3));
    const topH = 0.060 * (1 - 0.58 * Math.pow(v, 1.35));
    const y = cosT >= 0 ? cosT * topH : Math.max(-0.014, cosT * 0.014);
    return { x: sinT * halfW, y: y + 0.014, z };
  });
}

function buildHairCapGeom() {
  return buildLoftGeom(20, 32, (theta, _u, v) => {
    // Keep front hairline gracefully high above forehead & eyebrows, sweeping low across temples & nape!
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const frontLift = Math.pow(Math.max(0, cosT), 1.5) * 0.54;
    const phiMin = -0.26 + frontLift;
    const phi = phiMin + v * (Math.PI * 0.5 - phiMin);
    const cosP = Math.cos(phi);
    const sinP = Math.sin(phi);

    const rBase = 0.106;
    const backVol = cosT < 0 ? (-cosT) * 0.022 * (1 - v * 0.30) : 0;
    const strandRipple = Math.sin(theta * 14 + v * 6) * 0.0028;
    const rx = (rBase * 0.92 + strandRipple) * cosP;
    const rz = (rBase * 1.07 + backVol + strandRipple) * cosP;
    const y = 0.128 * sinP + 0.009;
    return { x: sinT * rx, y, z: cosT * rz };
  }, { capBottom: false, capTop: true });
}

function buildHairStrandGeom({ length = 0.42, width = 0.058, thickness = 0.020, waveAmp = 0.020, waveFreq = 7.5, curveBack = -0.035 } = {}) {
  return buildLoftGeom(16, 12, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    // Razor-tapered wispy anime/Tekken hair lock tip!
    const taper = Math.sin(Math.pow(v, 0.62) * Math.PI * 0.94 + 0.14) * (1 - 0.72 * Math.pow(v, 2.2));
    const w = width * Math.max(0.08, taper);
    const th = thickness * Math.max(0.10, taper);
    const y = -v * length;
    const zWave = Math.sin(v * waveFreq) * waveAmp * v + v * v * curveBack;
    const xWave = Math.cos(v * waveFreq * 0.75) * waveAmp * 0.55 * v;
    return { x: sinT * w + xWave, y, z: cosT * th + zWave };
  });
}

function buildBraidGeom(length = 0.40) {
  return buildLoftGeom(24, 12, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const plait = 1 + 0.28 * Math.sin(v * Math.PI * 16);
    const taper = 1 - 0.52 * Math.pow(v, 1.8);
    const r = 0.021 * plait * taper;
    const y = -v * length;
    const zig = Math.sin(v * Math.PI * 16) * 0.006 * taper;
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

export function ensureCharacter3dMeshes(engine) {
  if (engine._char3dMeshes) return engine._char3dMeshes;
  const m = {
    torsoF: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0 })),
    torsoM: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: false, inflate: 0 })),
    topF: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0.013, clothFolds: 0.0022, vMin: 0.06, vMax: 0.90 })),
    topM: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: false, inflate: 0.016, clothFolds: 0.0026, vMin: 0.05, vMax: 0.92 })),
    sweaterF: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0.028, clothFolds: 0.0045, vMin: 0.02, vMax: 0.96 })),
    sweaterM: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: false, inflate: 0.032, clothFolds: 0.0048, vMin: 0.02, vMax: 0.96 })),
    jacketF: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0.024, clothFolds: 0.0032, vMin: 0.14, vMax: 0.92 })),
    jacketM: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: false, inflate: 0.028, clothFolds: 0.0036, vMin: 0.12, vMax: 0.93 })),
    headF: engine.uploadMesh(buildSculptedHeadGeom({ feminine: true })),
    headM: engine.uploadMesh(buildSculptedHeadGeom({ feminine: false })),
    eyelid: engine.uploadMesh(buildEyelidArcGeom()),
    neck: engine.uploadMesh(buildSculptedLimbGeom(0.12, 0.046, 0.045, 0.056, { kneeBulge: 0.0 })),
    upperArmF: engine.uploadMesh(buildSculptedLimbGeom(0.28, 0.047, 0.041, 0.036, { kneeBulge: 0.006 })),
    upperArmM: engine.uploadMesh(buildSculptedLimbGeom(0.30, 0.060, 0.054, 0.044, { kneeBulge: 0.009 })),
    forearmF: engine.uploadMesh(buildSculptedLimbGeom(0.255, 0.037, 0.032, 0.023, { kneeBulge: 0.005 })),
    forearmM: engine.uploadMesh(buildSculptedLimbGeom(0.275, 0.046, 0.040, 0.028, { kneeBulge: 0.007 })),
    palm: engine.uploadMesh(buildSculptedPalmGeom()),
    finger: engine.uploadMesh(buildSculptedFingerGeom()),
    thighF: engine.uploadMesh(buildSculptedLimbGeom(0.43, 0.090, 0.074, 0.054, { kneeBulge: 0.010, forwardCurve: 0.011 })),
    thighM: engine.uploadMesh(buildSculptedLimbGeom(0.44, 0.094, 0.079, 0.058, { kneeBulge: 0.011, forwardCurve: 0.010 })),
    calfF: engine.uploadMesh(buildSculptedLimbGeom(0.42, 0.054, 0.054, 0.032, { kneeBulge: 0.010, forwardCurve: -0.011, anklePinch: 0.006 })),
    calfM: engine.uploadMesh(buildSculptedLimbGeom(0.43, 0.058, 0.059, 0.037, { kneeBulge: 0.010, forwardCurve: -0.010, anklePinch: 0.005 })),
    skirtMini: engine.uploadMesh(buildSkirtGeom({ length: 0.34, topRx: 0.182, topRz: 0.136, botRx: 0.248, botRz: 0.202, pleats: 16, ruffle: 0.013 })),
    skirtGown: engine.uploadMesh(buildSkirtGeom({ length: 0.80, topRx: 0.182, topRz: 0.136, botRx: 0.34, botRz: 0.28, pleats: 12, ruffle: 0.018 })),
    bootTall: engine.uploadMesh(buildSculptedBootGeom({ tall: true, heel: 0.036 })),
    bootAnkle: engine.uploadMesh(buildSculptedBootGeom({ tall: false, heel: 0.024 })),
    shoe: engine.uploadMesh(buildSculptedShoeGeom()),
    hairCap: engine.uploadMesh(buildHairCapGeom()),
    hairLong: engine.uploadMesh(buildHairStrandGeom({ length: 0.44, width: 0.062, thickness: 0.022, waveAmp: 0.022, waveFreq: 8.0, curveBack: -0.038 })),
    hairWisp: engine.uploadMesh(buildHairStrandGeom({ length: 0.30, width: 0.038, thickness: 0.015, waveAmp: 0.016, waveFreq: 6.5, curveBack: -0.018 })),
    hairMed: engine.uploadMesh(buildHairStrandGeom({ length: 0.24, width: 0.056, thickness: 0.020, waveAmp: 0.014, waveFreq: 6.0, curveBack: -0.02 })),
    hairBang: engine.uploadMesh(buildHairStrandGeom({ length: 0.088, width: 0.036, thickness: 0.010, waveAmp: 0.008, waveFreq: 4.0, curveBack: 0.012 })),
    hairBraid: engine.uploadMesh(buildBraidGeom(0.40)),
    cushion: engine.uploadMesh(buildTuftedCushionGeom(1.0, 0.34, 0.82))
  };
  engine._char3dMeshes = m;
  return m;
}

// =========================================================================
// 3. OUTFITS, HAIRSTYLES, PORTRAIT SAMPLING & 1024px / 512px PBR UV TEXTURES
// =========================================================================
export const STUDIO_SFW_OUTFITS = [
  { id: 'signature', icon: '✨', label: 'Signature Stage', desc: 'Tailored studio outfit matched to character portrait colors' },
  { id: 'gala', icon: '🌟', label: 'Red Carpet Gala', desc: 'Pleated satin evening gown with gold trim or velvet tuxedo' },
  { id: 'street', icon: '🧥', label: 'Plaid & Denim', desc: 'Button-up plaid flannel shirt, stitched jeans & boots/sneakers' },
  { id: 'action', icon: '🥾', label: 'Action Couture', desc: 'Adventure top, belted utility gear, fingerless gloves & lace boots' },
  { id: 'royal', icon: '👑', label: 'Royal Couture', desc: 'Gold pauldrons, embroidered bodice & royal pleated skirt/tunic' },
  { id: 'athleisure', icon: '🏃', label: 'Athleisure', desc: 'Performance zip top, athletic leggings/joggers & studio trainers' },
  { id: 'lounge', icon: '🧶', label: 'Cable-Knit Cozy', desc: 'Chunky cable-knit turtleneck sweater, dark trousers & ankle boots' }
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

function rgbArrToCss(rgb, a = 1) {
  const r = Math.round(Math.max(0, Math.min(255, rgb[0] * 255)));
  const g = Math.round(Math.max(0, Math.min(255, rgb[1] * 255)));
  const b = Math.round(Math.max(0, Math.min(255, rgb[2] * 255)));
  return a < 1 ? `rgba(${r},${g},${b},${a})` : `rgb(${r},${g},${b})`;
}

function inferCharacterDefaults(charDef) {
  const txt = `${charDef?.name || ''} ${charDef?.origin || ''} ${charDef?.continent || ''} ${charDef?.archetype || ''} ${charDef?.role || ''} ${charDef?.bio || ''} ${charDef?.tagline || ''}`.toLowerCase();
  const h = hashStr(charDef?.id || charDef?.name || 'star');
  const isFemale = String(charDef?.gender || 'female').toLowerCase() !== 'male';

  let skin = [0.89, 0.72, 0.60];
  if (/(nigeria|kenya|ghana|ethiopia|senegal|south africa|cameroon|uganda|jamaica|haiti|black|afro|african|wakanda|storm|shuri)/i.test(txt)) {
    const shades = [[0.43, 0.28, 0.20], [0.52, 0.34, 0.24], [0.37, 0.24, 0.17]];
    skin = shades[h % shades.length];
  } else if (/(india|pakistan|sri lanka|bangladesh|nepal|tamil|mumbai|delhi)/i.test(txt)) {
    const shades = [[0.69, 0.49, 0.36], [0.63, 0.44, 0.32]];
    skin = shades[h % shades.length];
  } else if (/(philippines|filipino|iloilo|ilonggo|manila|vietnam|thailand|indonesia|malaysia|singapore|brazil|mexico|colombia|latina|spain|italy|greece|morocco|egypt|arab|turkey)/i.test(txt)) {
    const shades = [[0.82, 0.63, 0.49], [0.77, 0.57, 0.43], [0.85, 0.67, 0.53]];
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

  let hair = [0.14, 0.10, 0.09];
  if (/(blonde|supergirl|golden hair|nordic|sweden|norway|barbie)/i.test(txt)) hair = [0.85, 0.70, 0.38];
  else if (/(redhead|ginger|crimson hair|black widow|batgirl|barbara|jean grey|wanda|poison ivy|scarlet witch)/i.test(txt)) hair = [0.68, 0.21, 0.14];
  else if (/(silver hair|white hair|platinum hair|platinum blonde|ororo|snow queen|watcher)/i.test(txt)) hair = [0.84, 0.86, 0.92];
  else if (/(pink hair|pastel hair|harley quinn|kawaii idol)/i.test(txt)) hair = [0.90, 0.40, 0.66];
  else if (/(blue hair|cyberpunk|jinx)/i.test(txt)) hair = [0.22, 0.48, 0.88];
  else if (/(purple hair|violet hair|raven|amethyst)/i.test(txt)) hair = [0.44, 0.22, 0.66];
  else if (/(brown hair|brunette|chestnut)/i.test(txt)) hair = [0.30, 0.19, 0.13];
  else {
    const hairs = [[0.11, 0.09, 0.09], [0.26, 0.16, 0.11], [0.38, 0.24, 0.15], [0.16, 0.11, 0.10]];
    hair = hairs[h % hairs.length];
  }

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

  const eyes = [
    [0.28, 0.18, 0.12],
    [0.18, 0.48, 0.78],
    [0.18, 0.56, 0.36],
    [0.52, 0.34, 0.14],
    [0.54, 0.26, 0.74]
  ][h % 5];
  const lip = isFemale ? [0.78, 0.34, 0.42] : [skin[0] * 0.84, skin[1] * 0.74, skin[2] * 0.72];
  const acc = hexToRgb(charDef?.accent || '#f0b85b', 1).slice(0, 3);
  const darkBase = [0.14 + (h % 5) * 0.03, 0.14 + ((h >> 3) % 4) * 0.03, 0.22 + ((h >> 6) % 5) * 0.04];

  return {
    isFemale,
    skin,
    hair,
    eyes,
    lip,
    hairstyle,
    outfitPrimary: acc,
    outfitSecondary: darkBase,
    outfitTrim: [0.96, 0.84, 0.46],
    nailCol: isFemale ? [Math.min(1, acc[0] * 0.9 + 0.1), Math.min(1, acc[1] * 0.65 + 0.1), Math.min(1, acc[2] * 0.65 + 0.1)] : [skin[0] * 0.96, skin[1] * 0.90, skin[2] * 0.88],
    usesSkirt: isFemale && (h % 3 !== 0),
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
      return luma > 0.18 && luma < 0.93 && r >= gr * 0.95 && r >= b * 1.04 && (r - b) < 0.45;
    };

    const sampledSkin = avgBox(0.36, 0.28, 0.64, 0.52, isSkinPx);
    // Avoid bright studio backdrop bokeh pixels when sampling portrait hair color!
    const sampledHair = avgBox(0.34, 0.12, 0.66, 0.26, (r, gr, b) => {
      const luma = r * 0.3 + gr * 0.59 + b * 0.11;
      return luma > 0.04 && luma < 0.62 && !(b > r * 1.25 && b > gr * 1.25);
    });
    const sampledOutfit = avgBox(0.28, 0.70, 0.72, 0.94, (r, gr, b) => (r + gr + b) > 0.10);

    const mix = (a, b, t) => [a[0] * (1 - t) + b[0] * t, a[1] * (1 - t) + b[1] * t, a[2] * (1 - t) + b[2] * t];
    return {
      skin: sampledSkin ? mix(fallback.skin, sampledSkin, 0.74) : fallback.skin,
      hair: sampledHair ? mix(fallback.hair, sampledHair, 0.45) : fallback.hair,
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
  // Natural sclera with subtle pink corner warmth
  const scG = g.createRadialGradient(128, 128, 16, 128, 128, 128);
  scG.addColorStop(0.0, '#ffffff');
  scG.addColorStop(0.65, '#f6f5f4');
  scG.addColorStop(1.0, '#e2c8ca');
  g.fillStyle = scG;
  g.fillRect(0, 0, S, S);

  // Equirectangular sphereHi spans 360° in U (x) and 180° in V (y),
  // so scaling X by 0.5 around (128, 128) guarantees a perfectly circular expressive iris & pupil!
  g.save();
  g.translate(128, 128);
  g.scale(0.5, 1.0);
  // Deep dark limbal outer iris ring (Tekken/Tomb Raider crisp eye definition!)
  g.fillStyle = rgbArrToCss([eyeRgb[0] * 0.22, eyeRgb[1] * 0.22, eyeRgb[2] * 0.22]);
  g.beginPath(); g.arc(0, 0, 52, 0, Math.PI * 2); g.fill();
  // Rich layered iris gradient
  const ig = g.createRadialGradient(0, 7, 6, 0, 0, 45);
  ig.addColorStop(0.0, rgbArrToCss([Math.min(1, eyeRgb[0] * 1.48), Math.min(1, eyeRgb[1] * 1.48), Math.min(1, eyeRgb[2] * 1.48)]));
  ig.addColorStop(0.60, rgbArrToCss(eyeRgb));
  ig.addColorStop(1.0, rgbArrToCss([eyeRgb[0] * 0.34, eyeRgb[1] * 0.34, eyeRgb[2] * 0.34]));
  g.fillStyle = ig;
  g.beginPath(); g.arc(0, 0, 45, 0, Math.PI * 2); g.fill();
  // Radial iris fibers!
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    g.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.24)' : 'rgba(0,0,0,0.24)';
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(Math.cos(a) * 19, Math.sin(a) * 19);
    g.lineTo(Math.cos(a) * 44, Math.sin(a) * 44);
    g.stroke();
  }
  // Deep glossy pupil
  g.fillStyle = '#05060b';
  g.beginPath(); g.arc(0, 0, 21, 0, Math.PI * 2); g.fill();
  // Crisp double studio softbox specular catchlights!
  g.fillStyle = '#ffffff';
  g.beginPath(); g.arc(-14, -14, 9.2, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.82)';
  g.beginPath(); g.arc(13, 12, 4.4, 0, Math.PI * 2); g.fill();
  g.restore();
  return c;
}

// =========================================================================
// 1024×1024 REALISTIC PORTRAIT-MATCHED 3D HEAD SKIN & FACIAL DETAIL UV!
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
  const skHi = [Math.min(1, sk[0] * 1.10), Math.min(1, sk[1] * 1.07), Math.min(1, sk[2] * 1.04)];

  // Smooth anatomical skin gradient
  const baseGrad = g.createLinearGradient(0, 0, 0, H);
  baseGrad.addColorStop(0.0, rgbArrToCss(skDark));
  baseGrad.addColorStop(0.24, rgbArrToCss(skHi));
  baseGrad.addColorStop(0.64, rgbArrToCss(sk));
  baseGrad.addColorStop(0.86, rgbArrToCss(skMid));
  baseGrad.addColorStop(1.0, rgbArrToCss(skDark));
  g.fillStyle = baseGrad;
  g.fillRect(0, 0, W, H);

  // Fine organic skin pore stipple (ultra-subtle at 1024px)
  for (let i = 0; i < 4800; i++) {
    const px = ((i * 137) % W);
    const py = ((i * 293 + ((i >> 5) * 47)) % H);
    g.fillStyle = i % 2 === 0 ? 'rgba(255,248,242,0.028)' : 'rgba(70,35,25,0.028)';
    g.fillRect(px, py, 2, 2);
  }

  const drawSoftRadial = (cx, cy, r, col) => {
    const rg = g.createRadialGradient(cx, cy, 4, cx, cy, r);
    rg.addColorStop(0, col);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  };

  // Realistic makeup/anatomy contour zones (cheeks, temples, nose bridge, jawline AO)
  drawSoftRadial(422, 562, 74, profile.isFemale ? 'rgba(225,95,112,0.24)' : 'rgba(195,105,95,0.12)');
  drawSoftRadial(602, 562, 74, profile.isFemale ? 'rgba(225,95,112,0.24)' : 'rgba(195,105,95,0.12)');
  drawSoftRadial(512, 470, 52, 'rgba(255,248,240,0.20)'); // Forehead & nose bridge glow
  drawSoftRadial(512, 578, 22, 'rgba(255,248,242,0.22)'); // Nose tip specular highlight
  drawSoftRadial(512, 602, 22, 'rgba(65,30,24,0.22)');    // Under-nose shadow
  drawSoftRadial(512, 745, 36, 'rgba(255,245,238,0.16)'); // Soft chin highlight
  // Soft smoky eye socket shading around wider-set 3D eyeball seats (u = 0.5 ± 0.066 -> 444 & 580!)
  drawSoftRadial(444, 502, 48, profile.isFemale ? 'rgba(92,42,64,0.38)' : 'rgba(62,40,34,0.28)');
  drawSoftRadial(580, 502, 48, profile.isFemale ? 'rgba(92,42,64,0.38)' : 'rgba(62,40,34,0.28)');
  // Subtle sculpted nose-bridge side contours
  drawSoftRadial(494, 550, 18, 'rgba(68,36,28,0.15)');
  drawSoftRadial(530, 550, 18, 'rgba(68,36,28,0.15)');

  // Gentle portrait complexion warmth overlay (softly feathered so it never doubles 3D eyes or 3D lips!)
  let hasPortrait = false;
  if (portraitImg && portraitImg.complete && portraitImg.naturalWidth > 40) {
    try {
      const iw = portraitImg.naturalWidth;
      const ih = portraitImg.naturalHeight;
      const tmp = document.createElement('canvas');
      tmp.width = 512;
      tmp.height = 512;
      const tg = tmp.getContext('2d');
      tg.drawImage(portraitImg, iw * 0.26, ih * 0.16, iw * 0.48, ih * 0.44, 0, 0, 512, 512);
      tg.globalCompositeOperation = 'destination-in';
      const mask = tg.createRadialGradient(256, 268, 60, 256, 268, 220);
      mask.addColorStop(0.0, 'rgba(0,0,0,0.45)');
      mask.addColorStop(0.55, 'rgba(0,0,0,0.30)');
      mask.addColorStop(0.85, 'rgba(0,0,0,0.08)');
      mask.addColorStop(1.0, 'rgba(0,0,0,0.0)');
      tg.fillStyle = mask;
      tg.fillRect(0, 0, 512, 512);

      g.save();
      g.globalAlpha = 0.34;
      g.drawImage(tmp, 512 - 160, 340, 320, 360);
      g.restore();
      hasPortrait = true;
    } catch {
      hasPortrait = false;
    }
  }

  // Sculpted natural eyebrows with crisp arch (aligned right above 444 & 580!)
  g.save();
  g.strokeStyle = rgbArrToCss([profile.hair[0] * 0.56, profile.hair[1] * 0.56, profile.hair[2] * 0.56], 0.94);
  g.lineCap = 'round';
  g.lineWidth = profile.isFemale ? 9.5 : 14.0;
  g.beginPath();
  g.moveTo(392, 438);
  g.quadraticCurveTo(442, 412, 484, 432);
  g.moveTo(540, 432);
  g.quadraticCurveTo(582, 412, 632, 438);
  g.stroke();

  // Crisp upper eyelid crease, dark eyeliner wing & subtle lower waterline framing the 3D glossy eyeballs!
  [444, 580].forEach((ex, idx) => {
    const dir = idx === 0 ? -1 : 1;
    // Upper eyelid fold crease
    g.strokeStyle = 'rgba(54, 24, 28, 0.52)';
    g.lineWidth = 3.5;
    g.beginPath();
    g.moveTo(ex - 34, 478);
    g.quadraticCurveTo(ex, 458, ex + 34, 478);
    g.stroke();
    // Crisp dark eyeliner & winged lash base
    g.strokeStyle = 'rgba(20, 8, 12, 0.90)';
    g.lineWidth = profile.isFemale ? 9.0 : 5.5;
    g.beginPath();
    g.moveTo(ex - 34, 502);
    g.quadraticCurveTo(ex, 476, ex + 34, 502);
    if (profile.isFemale) {
      g.lineTo(ex + dir * 42, 492);
    }
    g.stroke();
    // Inner tear-duct pinkness + lower lash waterline
    g.fillStyle = 'rgba(210, 128, 134, 0.55)';
    g.beginPath();
    g.arc(ex - dir * 30, 504, 5, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(72, 34, 40, 0.52)';
    g.lineWidth = 3.4;
    g.beginPath();
    g.moveTo(ex - 28, 512);
    g.quadraticCurveTo(ex, 524, ex + 28, 512);
    g.stroke();
  });

  // Refined delicate nostrils (aligned to nose tip v=0.42 -> y=592!)
  g.fillStyle = 'rgba(58, 24, 20, 0.52)';
  g.beginPath();
  g.ellipse(500, 592, 7.5, 4.2, 0.25, 0, Math.PI * 2);
  g.ellipse(524, 592, 7.5, 4.2, -0.25, 0, Math.PI * 2);
  g.fill();

  // Luscious shaded 3D Cupid's-bow lips aligned directly onto golden-ratio sculpted 3D lip geometry (v=0.338 -> y=674)!
  g.globalAlpha = 0.96;
  const lipGrad = g.createLinearGradient(512, 654, 512, 706);
  lipGrad.addColorStop(0.0, rgbArrToCss([profile.lip[0] * 0.82, profile.lip[1] * 0.74, profile.lip[2] * 0.78]));
  lipGrad.addColorStop(0.5, rgbArrToCss(profile.lip));
  lipGrad.addColorStop(1.0, rgbArrToCss([Math.min(1, profile.lip[0] * 1.18), Math.min(1, profile.lip[1] * 1.12), Math.min(1, profile.lip[2] * 1.12)]));
  g.fillStyle = lipGrad;
  g.beginPath();
  g.moveTo(462, 674);
  g.quadraticCurveTo(488, 652, 512, 663);
  g.quadraticCurveTo(536, 652, 562, 674);
  g.quadraticCurveTo(512, 710, 462, 674);
  g.closePath();
  g.fill();
  // Crisp lip parting line & subtle pearl lip gloss
  g.strokeStyle = 'rgba(52, 12, 20, 0.72)';
  g.lineWidth = 3.6;
  g.beginPath();
  g.moveTo(466, 674);
  g.quadraticCurveTo(512, 683, 558, 674);
  g.stroke();
  g.fillStyle = 'rgba(255, 242, 248, 0.58)';
  g.beginPath();
  g.ellipse(512, 688, 22, 6, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();

  // Seamless hairline crown blend (stays high above forehead eyebrows!)
  const hairTop = g.createLinearGradient(0, 0, 0, 260);
  hairTop.addColorStop(0.0, rgbArrToCss(profile.hair));
  hairTop.addColorStop(0.54, rgbArrToCss(profile.hair));
  hairTop.addColorStop(1.0, 'rgba(0,0,0,0)');
  g.fillStyle = hairTop;
  g.fillRect(0, 0, W, 260);

  return c;
}

// =========================================================================
// 512×512 HIGH-DETAIL ANISOTROPIC HAIR & BAKED CLOTHING UV TEXTURES
// =========================================================================
export function buildHairStrandTextureCanvas(hairRgb) {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const g = c.getContext('2d');
  // Root-to-tip rich depth gradient
  const grad = g.createLinearGradient(0, 0, 0, S);
  grad.addColorStop(0.0, rgbArrToCss([hairRgb[0] * 0.72, hairRgb[1] * 0.72, hairRgb[2] * 0.72]));
  grad.addColorStop(0.45, rgbArrToCss(hairRgb));
  grad.addColorStop(1.0, rgbArrToCss([Math.min(1, hairRgb[0] * 1.15), Math.min(1, hairRgb[1] * 1.12), Math.min(1, hairRgb[2] * 1.10)]));
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);

  // Fine layered vertical silky hair fibers
  for (let x = 0; x < S; x += 2) {
    const t = Math.sin(x * 0.27) * 0.5 + 0.5;
    const t2 = Math.cos(x * 0.71) * 0.5 + 0.5;
    g.fillStyle = t > 0.45
      ? `rgba(255,255,255,${0.04 + t * t2 * 0.14})`
      : `rgba(0,0,0,${0.06 + (1 - t) * 0.18})`;
    g.fillRect(x, 0, 2, S);
  }
  // Dual anisotropic studio sheen bands (Tekken 8 hair highlight look!)
  [125, 295].forEach((hy, i) => {
    const sh = g.createLinearGradient(0, hy - 36, 0, hy + 36);
    sh.addColorStop(0.0, 'rgba(255,255,255,0)');
    sh.addColorStop(0.5, i === 0 ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.14)');
    sh.addColorStop(1.0, 'rgba(255,255,255,0)');
    g.fillStyle = sh;
    g.fillRect(0, hy - 36, S, 72);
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

  if (style === 'street') {
    // Authentic woven Blue/Accent Plaid Flannel Shirt (like Image 1!)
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
    // Vertical button placket & crisp buttons down center front (u=0.5 -> x=256)
    g.fillStyle = 'rgba(0,0,0,0.22)';
    g.fillRect(244, 0, 24, S);
    for (let by = 52; by < S - 40; by += 66) {
      g.fillStyle = '#f8fafc';
      g.beginPath(); g.arc(256, by, 6, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(0,0,0,0.4)'; g.lineWidth = 1.5; g.stroke();
    }
  } else if (style === 'lounge') {
    // Authentic Chunky Cable-Knit Turtleneck Sweater (like Image 1!)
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
    // Rich pleated satin folds + intricate gold filigree embroidery border (like Zelda / Tekken Alisa!)
    const foldG = g.createLinearGradient(0, 0, S, 0);
    for (let i = 0; i <= 16; i++) {
      foldG.addColorStop(i / 16, i % 2 === 0 ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.20)');
    }
    g.fillStyle = foldG;
    g.fillRect(0, 0, S, S);
    // Ornamental gold trim bands & diamond motifs along hem & neckline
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
    // Tactical ribbed adventure top with contrast stitching & subtle woven texture (like Tomb Raider / Tekken!)
    for (let x = 0; x < S; x += 6) {
      g.fillStyle = x % 12 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.12)';
      g.fillRect(x, 0, 3, S);
    }
    // Center seam & stitched panel lines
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
    // Crisp athletic side stripes & center front zipper
    g.fillStyle = 'rgba(255,255,255,0.88)';
    g.fillRect(122, 0, 14, S);
    g.fillRect(376, 0, 14, S);
    g.fillStyle = '#cbd5e1';
    g.fillRect(253, 0, 6, S);
  } else {
    // Tailored Signature Stage fine twill + soft drape creases + delicate beaded neckline & hem trim!
    for (let y = 0; y < S; y += 4) {
      g.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.065)';
      g.fillRect(0, y, S, 2);
    }
    const drape = g.createLinearGradient(0, 0, S, 0);
    for (let i = 0; i <= 10; i++) {
      drape.addColorStop(i / 10, i % 2 === 0 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.09)');
    }
    g.fillStyle = drape;
    g.fillRect(0, 0, S, S);
    // Subtle shimmering collar beading (like Image 1 center woman!)
    for (let x = 160; x <= 352; x += 14) {
      g.fillStyle = 'rgba(255,255,255,0.58)';
      g.beginPath(); g.arc(x, 66 + Math.abs(x - 256) * 0.08, 3, 0, Math.PI * 2); g.fill();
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
  // Diagonal denim twill grain + subtle worn knee highlight + contrast gold outer-seam stitching!
  for (let y = 0; y < S; y += 3) {
    g.fillStyle = y % 6 === 0 ? 'rgba(255,255,255,0.055)' : 'rgba(0,0,0,0.075)';
    g.fillRect(0, y, S, 1.5);
  }
  const wash = g.createRadialGradient(128, 128, 10, 128, 128, 92);
  wash.addColorStop(0, 'rgba(220,232,248,0.16)');
  wash.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = wash;
  g.fillRect(0, 0, S, S);
  // Double amber jean seam stitch along sides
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
    } catch {
      // Ignore if context disposed
    }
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
  if (outfitId === 'gala') {
    return profile.isFemale
      ? { top: [p[0] * 0.90 + 0.08, p[1] * 0.38, p[2] * 0.50 + 0.08], bottom: [p[0] * 0.85 + 0.06, p[1] * 0.34, p[2] * 0.45 + 0.06], jacket: null, shoes: [0.85, 0.72, 0.36], trim: [0.98, 0.88, 0.50], skirt: 'gown', boots: 'ankle', gloves: false, denim: false, roughness: 0.28 }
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
      roughness: 0.72
    };
  }
  if (outfitId === 'action') {
    return {
      top: [0.34, 0.30, 0.24],
      bottom: [0.22, 0.20, 0.18],
      jacket: null,
      shoes: [0.12, 0.11, 0.12],
      trim: [0.78, 0.68, 0.44],
      skirt: profile.isFemale ? 'mini' : null,
      boots: 'tall',
      gloves: true,
      denim: false,
      roughness: 0.56
    };
  }
  if (outfitId === 'royal') {
    return {
      top: [0.46, 0.24, 0.46],
      bottom: [0.92, 0.90, 0.84],
      jacket: null,
      shoes: [0.28, 0.18, 0.14],
      trim: [0.94, 0.78, 0.32],
      skirt: profile.isFemale ? 'gown' : null,
      boots: 'tall',
      gloves: true,
      denim: false,
      pauldrons: true,
      roughness: 0.42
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
      roughness: 0.52
    };
  }
  if (outfitId === 'lounge') {
    return {
      top: [0.89, 0.83, 0.76],
      bottom: [0.16, 0.18, 0.24],
      jacket: null,
      shoes: [0.16, 0.14, 0.16],
      trim: [0.94, 0.88, 0.80],
      skirt: null,
      boots: 'ankle',
      gloves: false,
      denim: false,
      sweater: true,
      roughness: 0.84
    };
  }
  return {
    top: p,
    bottom: s,
    jacket: profile.isFemale ? null : [s[0] * 1.15, s[1] * 1.15, s[2] * 1.15],
    shoes: [0.12, 0.10, 0.14],
    trim,
    skirt: profile.usesSkirt ? 'mini' : null,
    boots: profile.isFemale ? 'tall' : 'shoe',
    gloves: false,
    denim: !profile.usesSkirt,
    roughness: 0.52
  };
}

// =========================================================================
// 5. DRAW REALISTIC ARTICULATED 3D CHARACTER (5-FINGER HANDS, 3D EYES, HAIR & OUTFITS!)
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

// Renders an articulated 5-fingered sculpted human hand (palm + thumb + 4 individually proportioned fingers + nails!)
function drawRealisticHand3D(engine, M, parentForearmMat, {
  side = 1,
  skinMat,
  gloveMat = null,
  nailCol = [0.95, 0.72, 0.75, 1],
  curl = 0.32,
  splay = 0.08,
  fem = true
} = {}) {
  const hs = fem ? 0.94 : 1.08;
  // Palm anchored cleanly at wrist (-0.255 along forearm)
  mulTRS(_mHand, parentForearmMat, 0, -0.252, 0.004, 0.06, side * 0.18, 0, hs, hs, hs);
  engine.drawMesh(M.palm, _mHand, gloveMat || skinMat);

  // Sculpted 2-Segment Thumb (angled organically out on inner side of palm + manicured tip!)
  const thumbSide = -side;
  mulTRS(_mFing, _mHand, thumbSide * 0.032, -0.022, 0.012, -0.22 + curl * 0.35, 0, thumbSide * (0.56 - curl * 0.18), 0.056, 0.036, 0.056);
  engine.drawMesh(M.finger, _mFing, gloveMat || skinMat);
  mulTRS(_mTmp, _mFing, 0, -0.90, 0, curl * 0.42, 0, -thumbSide * 0.12, 0.88, 0.78, 0.88);
  engine.drawMesh(M.finger, _mTmp, skinMat);
  if (fem) {
    engine.drawChild('box', _mTmp, 0, -0.82, -0.115, 0, 0, 0, 0.15, 0.24, 0.035, {
      color: nailCol,
      roughness: 0.16,
      metalness: 0.12,
      procTex: 6.0
    });
  }

  // 4 Articulated Fingers (Index, Middle, Ring, Pinky) with realistic close natural proportions & manicured tips!
  const specs = [
    { x: -side * 0.021, len: 0.070, rad: 0.049, sp: -side * (splay * 1.2) },
    { x: -side * 0.007, len: 0.077, rad: 0.050, sp: -side * (splay * 0.35) },
    { x:  side * 0.007, len: 0.072, rad: 0.048, sp:  side * (splay * 0.45) },
    { x:  side * 0.020, len: 0.057, rad: 0.042, sp:  side * (splay * 1.3) }
  ];
  specs.forEach((f, idx) => {
    const fCurl = curl + idx * 0.06;
    // Proximal + Mid phalanx
    mulTRS(_mFing, _mHand, f.x, -0.078, 0.002, fCurl * 0.85, 0, f.sp, f.rad, f.len * 0.58, f.rad);
    engine.drawMesh(M.finger, _mFing, gloveMat || skinMat);
    // Distal fingertip phalanx (bare fingertip peeks out on fingerless gloves!)
    mulTRS(_mTmp, _mFing, 0, -0.92, 0, fCurl * 0.65, 0, 0, 0.90, 0.78, 0.90);
    engine.drawMesh(M.finger, _mTmp, skinMat);
    // Subtle manicured fingernail highlight on back of fingertip
    if (fem) {
      engine.drawChild('box', _mTmp, 0, -0.82, -0.115, 0, 0, 0, 0.15, 0.24, 0.035, {
        color: nailCol,
        roughness: 0.16,
        metalness: 0.12,
        procTex: 6.0
      });
    }
  });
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
  outfitId = 'signature',
  hairOverride = 'auto',
  speaking = false,
  selected = false,
  scale = 1.0
} = {}) {
  const M = ensureCharacter3dMeshes(engine);
  const fem = Boolean(profile.isFemale);
  const s = scale * (fem ? 0.97 : 1.04);
  const pal = getOutfitPalette(profile, outfitId);
  const hairStyle = hairOverride && hairOverride !== 'auto' ? hairOverride : profile.hairstyle;

  const skinCol = [profile.skin[0], profile.skin[1], profile.skin[2], 1];
  const topCol = [pal.top[0], pal.top[1], pal.top[2], 1];
  const botCol = [pal.bottom[0], pal.bottom[1], pal.bottom[2], 1];
  const shoeCol = [pal.shoes[0], pal.shoes[1], pal.shoes[2], 1];
  const trimCol = [pal.trim[0], pal.trim[1], pal.trim[2], 1];
  const nailCol = [profile.nailCol[0], profile.nailCol[1], profile.nailCol[2], 1];
  const fabTex = profile.fabricTexKeys?.[outfitId] || null;

  // Material presets using GPU Mode 5 (Human Skin SSS) & Mode 6 (Clean Fabric/Hair)!
  const skinMat = { color: skinCol, roughness: 0.54, metalness: 0.0, procTex: 5.0 };
  const topMat = { color: [1, 1, 1, 1], texKey: fabTex, uvScale: [1, 1], roughness: pal.roughness, metalness: outfitId === 'gala' ? 0.16 : 0.04, procTex: 6.0 };
  const botMat = pal.denim
    ? { color: [1, 1, 1, 1], texKey: profile.denimTexKey, uvScale: [2, 2], roughness: 0.74, metalness: 0.02, procTex: 6.0 }
    : { color: botCol, roughness: pal.roughness, metalness: 0.05, procTex: 6.0 };
  const shoeMat = { color: shoeCol, roughness: 0.28, metalness: 0.18, procTex: 6.0 };
  const trimMat = { color: trimCol, roughness: 0.24, metalness: 0.72, procTex: 6.0 };
  const gloveMat = pal.gloves ? { color: [0.12, 0.11, 0.14, 1], roughness: 0.42, metalness: 0.12, procTex: 6.0 } : null;

  const isSeated = pose === 'seated' && speedRatio < 0.08;
  const breath = Math.sin(time * 2.1 + (profile.charId.length || 1)) * 0.008;
  const stride = Math.sin(walkPhase) * Math.min(1, speedRatio);
  const walkBob = Math.abs(Math.cos(walkPhase)) * Math.min(1, speedRatio) * 0.042;

  // Ground contact shadow + golden selection ring
  engine.drawPart('plane', x, 0.022, z, 0, 0, 0, 1.05 * s, 1, 1.05 * s, {
    color: [0.02, 0.015, 0.03, 0.54],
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

  const pelvisY = isSeated ? 0.50 : 0.89 + walkBob;
  const rootPitch = isSeated ? -0.07 : Math.min(1, speedRatio) * 0.06;
  const hipSway = isSeated ? 0 : Math.sin(walkPhase) * Math.min(1, speedRatio) * 0.045 + (pose === 'spotlight' ? 0.075 : 0);
  mat4.fromTRS(_mRoot, x, y + pelvisY, z, rootPitch, yaw, hipSway, s, s, s);

  const torsoPitch = pose === 'rehearse' ? Math.sin(time * 3.1) * 0.04 : 0;
  const torsoYaw = pose === 'spotlight' ? 0.15 : Math.sin(time * 0.9) * 0.035;
  mulTRS(_mTorso, _mRoot, 0, 0.0, 0, torsoPitch, torsoYaw, 0, 1, 1 + breath, 1);

  // 1. ANATOMICAL TORSO + MULTI-LAYERED CLOTHING (ALWAYS CLOTHED!)
  engine.drawMesh(fem ? M.torsoF : M.torsoM, _mTorso, skinMat);
  const garmentTorsoMesh = pal.sweater
    ? (fem ? M.sweaterF : M.sweaterM)
    : (fem ? M.topF : M.topM);
  engine.drawMesh(garmentTorsoMesh, _mTorso, topMat);

  // Sculpted Turtleneck Collar (Loungewear) or Sleek Fitted Shirt/Blazer Collar & Choker
  if (pal.sweater) {
    engine.drawChild('cyl', _mTorso, 0, 0.655, 0.002, 0, 0, 0, 0.135, 0.105, 0.135, topMat);
  } else {
    if (outfitId === 'street' || outfitId === 'gala' || outfitId === 'royal') {
      engine.drawChild('cyl', _mTorso, 0, 0.592, 0.005, 0.06, 0, 0, 0.138, 0.034, 0.122, outfitId === 'street' ? topMat : trimMat);
    }
    // Delicate Studio Choker / Pendant Necklace (like Images 6, 7, 9!)
    if (fem) {
      engine.drawChild('cyl', _mTorso, 0, 0.635, 0.004, 0, 0, 0, 0.102, 0.013, 0.102, { color: [0.10, 0.08, 0.12, 1], roughness: 0.35, procTex: 6.0 });
      engine.drawChild('sphere', _mTorso, 0, 0.618, 0.062, 0, 0, 0, 0.020, 0.020, 0.015, trimMat);
    }
  }

  // Optional Tailored Jacket / Blazer Shell
  if (pal.jacket) {
    engine.drawMesh(fem ? M.jacketF : M.jacketM, _mTorso, { color: [pal.jacket[0], pal.jacket[1], pal.jacket[2], 1], roughness: 0.54, procTex: 6.0 });
  }

  // Optional Action Straps or Royal Couture Gold Pauldrons & Tabard!
  if (outfitId === 'action') {
    [-0.084, 0.084].forEach((sx) => {
      engine.drawChild('box', _mTorso, sx, 0.44, 0.076, 0.14, 0, sx > 0 ? -0.14 : 0.14, 0.022, 0.36, 0.018, { color: [0.22, 0.14, 0.10, 1], roughness: 0.42, procTex: 6.0 });
    });
  } else if (pal.pauldrons) {
    [-1, 1].forEach((sd) => {
      engine.drawChild('sphereHi', _mTorso, sd * (fem ? 0.205 : 0.24), 0.575, 0, 0, 0, -sd * 0.28, 0.13, 0.085, 0.135, trimMat);
    });
  }

  // Sculpted Waist Belt + Metallic Buckle (with action side pouches!)
  const beltMat = { color: [0.14, 0.11, 0.10, 1], roughness: 0.34, metalness: 0.18, procTex: 6.0 };
  engine.drawChild('cyl', _mTorso, 0, 0.225, 0.005, 0, 0, 0, fem ? 0.255 : 0.295, 0.048, fem ? 0.195 : 0.225, beltMat);
  engine.drawChild('box', _mTorso, 0, 0.225, fem ? 0.102 : 0.118, 0, 0, 0, 0.056, 0.046, 0.020, trimMat);
  if (outfitId === 'action') {
    engine.drawChild('box', _mTorso, -0.145, 0.20, 0.03, 0, 0.2, 0, 0.055, 0.085, 0.055, beltMat);
    engine.drawChild('box', _mTorso, 0.145, 0.20, 0.03, 0, -0.2, 0, 0.055, 0.085, 0.055, beltMat);
  }

  // Pleated Skirt / Floor-Length Gown Mesh (with royal embroidered front sash!)
  if (pal.skirt) {
    const skMesh = pal.skirt === 'gown' ? M.skirtGown : M.skirtMini;
    const skPitch = isSeated ? -1.16 : 0;
    const skY = isSeated ? 0.15 : 0.20;
    const skZ = isSeated ? 0.06 : 0;
    mulTRS(_mJoint, _mRoot, 0, skY, skZ, skPitch, 0, 0, 1, 1, 1);
    engine.drawMesh(skMesh, _mJoint, pal.skirt === 'gown' ? topMat : botMat);
    if (pal.pauldrons && !isSeated) {
      engine.drawChild('box', _mJoint, 0, -0.34, 0.165, -0.14, 0, 0, 0.14, 0.62, 0.02, trimMat);
    }
  }

  // 2. ARTICULATED LEGS WITH SEAMLESS KNEE CAPS & SCULPTED BOOTS / SNEAKERS!
  const hipX = fem ? 0.095 : 0.106;
  const thighMesh = fem ? M.thighF : M.thighM;
  const calfMesh = fem ? M.calfF : M.calfM;
  const legsClothed = !pal.skirt;

  [-1, 1].forEach((side) => {
    let thighPitch = side < 0 ? stride * 0.56 : -stride * 0.56;
    let kneePitch = side < 0 ? Math.max(0, -stride * 0.52) : Math.max(0, stride * 0.52);
    let hipRoll = 0;

    if (isSeated) {
      thighPitch = -1.48;
      kneePitch = 1.44;
      hipRoll = side * (fem ? 0.035 : 0.085);
    } else if (pose === 'spotlight' && side > 0) {
      thighPitch = -0.14;
      kneePitch = 0.18;
      hipRoll = 0.075;
    }

    mulTRS(_mJoint, _mRoot, side * hipX, 0.05, 0, thighPitch, 0, hipRoll, 1, 1, 1);
    engine.drawMesh(thighMesh, _mJoint, legsClothed ? botMat : skinMat);
    // Smooth overlapping knee joint cap
    engine.drawChild('sphere', _mJoint, 0, -0.415, 0.008, 0, 0, 0, 0.098, 0.096, 0.098, legsClothed ? botMat : skinMat);

    mulTRS(_mJoint2, _mJoint, 0, -0.415, 0, kneePitch, 0, 0, 1, 1, 1);
    engine.drawMesh(calfMesh, _mJoint2, legsClothed ? botMat : skinMat);

    // Sculpted Tall Boots, Ankle Boots, or Detailed Sneakers!
    if (pal.boots === 'tall' || pal.boots === 'ankle') {
      mulTRS(_mJoint, _mJoint2, 0, -0.415, 0.008, isSeated ? 0.06 : 0, 0, 0, 1, 1, 1);
      engine.drawMesh(pal.boots === 'tall' ? M.bootTall : M.bootAnkle, _mJoint, shoeMat);
      engine.drawMesh(M.shoe, _mJoint, shoeMat);
      // Boot gold/metal cuff strap
      engine.drawChild('cyl', _mJoint, 0, pal.boots === 'tall' ? 0.35 : 0.125, 0, 0, 0, 0, 0.115, 0.018, 0.122, trimMat);
    } else {
      mulTRS(_mJoint, _mJoint2, 0, -0.415, 0.015, isSeated ? 0.06 : 0, 0, 0, 1, 1, 1);
      engine.drawMesh(M.shoe, _mJoint, shoeMat);
      // White rubber sneaker sole trim
      engine.drawChild('box', _mJoint, 0, 0.008, 0.045, 0, 0, 0, 0.092, 0.018, 0.225, { color: [0.95, 0.96, 0.98, 1], roughness: 0.45, procTex: 6.0 });
    }
  });

  // 3. ARTICULATED ARMS WITH SEAMLESS DELTOID CAPS, ELBOWS, WRIST WATCH & REAL 5-FINGERED HANDS!
  const shX = fem ? 0.156 : 0.194;
  const shY = 0.548;
  const uArmMesh = fem ? M.upperArmF : M.upperArmM;
  const fArmMesh = fem ? M.forearmF : M.forearmM;
  const longSleeves = outfitId === 'lounge' || outfitId === 'street' || (!fem && outfitId === 'gala') || Boolean(pal.jacket) || outfitId === 'royal';
  const shortSleeves = outfitId === 'signature' || outfitId === 'action' || outfitId === 'athleisure';
  const uArmMat = longSleeves
    ? (pal.jacket ? { color: [pal.jacket[0], pal.jacket[1], pal.jacket[2], 1], roughness: 0.54, procTex: 6.0 } : topMat)
    : shortSleeves ? topMat : skinMat;
  const fArmMat = longSleeves ? uArmMat : skinMat;

  [-1, 1].forEach((side) => {
    let shPitch = side < 0 ? -stride * 0.48 : stride * 0.48;
    let shRoll = side * 0.13;
    let elPitch = -0.18 - Math.abs(stride) * 0.22;
    let handCurl = 0.34;
    let handSplay = 0.07;

    if (isSeated) {
      shPitch = -0.45;
      shRoll = side * 0.17;
      elPitch = -0.84;
      handCurl = 0.26;
    } else if (pose === 'wave' && side > 0) {
      shPitch = -2.18;
      shRoll = 0.52 + Math.sin(time * 7.2) * 0.18;
      elPitch = -0.88 + Math.sin(time * 7.2) * 0.20;
      handCurl = 0.05;
      handSplay = 0.15;
    } else if ((pose === 'confident' || pose === 'spotlight') && (side < 0 || pose === 'confident')) {
      shPitch = -0.25;
      shRoll = side * 0.58;
      elPitch = -1.14;
      handCurl = 0.42;
    } else if (pose === 'rehearse' || speaking) {
      shPitch = -0.68 + Math.sin(time * 4.2 + side) * 0.18;
      shRoll = side * 0.24;
      elPitch = -0.95 + Math.cos(time * 3.8 + side) * 0.16;
      handCurl = 0.18;
      handSplay = 0.12;
    }

    // Smooth overlapping sculpted deltoid shoulder cap (bridges torso & arm seamlessly!)
    engine.drawChild('sphere', _mTorso, side * (shX - 0.008), shY + 0.002, 0, 0, 0, 0, fem ? 0.106 : 0.128, fem ? 0.102 : 0.124, fem ? 0.106 : 0.126, uArmMat);

    mulTRS(_mJoint, _mTorso, side * shX, shY, 0, shPitch, 0, shRoll, 1, 1, 1);
    engine.drawMesh(uArmMesh, _mJoint, uArmMat);
    // Crisp sleeve cuff ring when wearing rolled / short sleeves!
    if (shortSleeves && !longSleeves) {
      engine.drawChild('cyl', _mJoint, 0, -0.245, 0, 0, 0, 0, fem ? 0.082 : 0.096, 0.022, fem ? 0.084 : 0.098, topMat);
    }
    // Smooth elbow joint cap
    engine.drawChild('sphere', _mJoint, 0, -0.268, 0, 0, 0, 0, fem ? 0.072 : 0.086, fem ? 0.072 : 0.086, fem ? 0.072 : 0.086, fArmMat);

    mulTRS(_mJoint2, _mJoint, 0, -0.268, 0, elPitch, 0, 0, 1, 1, 1);
    engine.drawMesh(fArmMesh, _mJoint2, fArmMat);

    // Subtle wristwatch / bracelet on left wrist (like Image 1!)
    if (side < 0) {
      engine.drawChild('cyl', _mJoint2, 0, -0.232, 0, 0, 0, 0, fem ? 0.056 : 0.068, 0.016, fem ? 0.054 : 0.066, trimMat);
    }

    // TRUE ARTICULATED 5-FINGERED 3D HUMAN HAND!
    drawRealisticHand3D(engine, M, _mJoint2, {
      side,
      skinMat,
      gloveMat,
      nailCol,
      curl: handCurl,
      splay: handSplay,
      fem
    });
  });

  // 4. NECK + 36×42 SCULPTED 3D HEAD + SEPARATE 3D GLOSSY EYEBALLS, EYELIDS & 1024px UV FACE!
  mulTRS(_mJoint, _mTorso, 0, 0.705, 0, 0, 0, 0, 1, 1, 1);
  engine.drawMesh(M.neck, _mJoint, skinMat);

  const headNod = speaking ? Math.sin(time * 9.5) * 0.062 : Math.sin(time * 1.3) * 0.022;
  const headTurn = pose === 'spotlight' ? -0.10 : Math.sin(time * 0.8 + (profile.charId.length || 0)) * 0.075;
  mulTRS(_mHead, _mTorso, 0, 0.782, 0.008, headNod, headTurn, 0, 1, 1, 1);

  engine.drawMesh(fem ? M.headF : M.headM, _mHead, {
    color: [1, 1, 1, 1],
    texKey: profile.faceTexKey,
    uvScale: [1, 1],
    roughness: 0.50,
    metalness: 0.0,
    procTex: 5.0
  });

  // REAL 3D GLOSSY EYEBALLS (wider-set expressive eyes recessed cleanly inside orbital sockets!) + 3D UPPER EYELIDS/LASHES!
  // On sphereHi, u=0.5 sits on -X, so ry = +PI/2 aims the circular iris & catchlights straight forward (+Z)!
  const eyeX = fem ? 0.0355 : 0.037;
  const eyeY = 0.004;
  const eyeZ = fem ? 0.0810 : 0.0850;
  // Natural periodic blink every ~4.3 seconds!
  const blinkPhase = (time + (profile.charId.length || 1) * 0.7) % 4.3;
  const isBlinking = blinkPhase > 4.16;
  const eyeMat = { color: [1, 1, 1, 1], texKey: profile.eyeTexKey, uvScale: [1, 1], roughness: 0.04, metalness: 0.08, procTex: 6.0 };
  const lashMat = { color: [0.05, 0.03, 0.06, 1], roughness: 0.38, procTex: 6.0 };

  [-1, 1].forEach((sd) => {
    // 3D Glossy Eyeball aimed directly forward (+Z)
    engine.drawChild('sphereHi', _mHead, sd * eyeX, eyeY, eyeZ, 0, Math.PI * 0.5, 0, 0.030, isBlinking ? 0.005 : 0.030, 0.030, eyeMat);
    // 3D Sculpted Upper Eyelid & Eyelash Rim
    mulTRS(_mJoint, _mHead, sd * eyeX, eyeY + (isBlinking ? -0.001 : 0.0042), eyeZ + 0.0014, isBlinking ? 0.35 : -0.06, sd * 0.14, -sd * 0.06, 1.0, 1.0, 1.0);
    engine.drawMesh(M.eyelid, _mJoint, lashMat);
  });

  // Sculpted 3D Left & Right Ears
  engine.drawChild('sphere', _mHead, -0.088, -0.004, -0.006, 0, 0, 0.14, 0.024, 0.054, 0.034, skinMat);
  engine.drawChild('sphere', _mHead, 0.088, -0.004, -0.006, 0, 0, -0.14, 0.024, 0.054, 0.034, skinMat);

  if (profile.glasses) {
    const glFrame = [0.12, 0.12, 0.16, 1];
    engine.drawChild('box', _mHead, -0.033, 0.010, 0.107, 0, 0.08, 0, 0.044, 0.028, 0.007, { color: glFrame, roughness: 0.18, metalness: 0.72, procTex: 6.0 });
    engine.drawChild('box', _mHead, 0.033, 0.010, 0.107, 0, -0.08, 0, 0.044, 0.028, 0.007, { color: glFrame, roughness: 0.18, metalness: 0.72, procTex: 6.0 });
    engine.drawChild('box', _mHead, 0, 0.012, 0.109, 0, 0, 0, 0.026, 0.006, 0.006, { color: glFrame, roughness: 0.18, metalness: 0.72, procTex: 6.0 });
  }

  // 5. DENSE MULTI-LAYERED WISPY 3D HAIR STRANDS & STUDIO HAIR ACCESSORIES!
  const hairMat = {
    color: [1, 1, 1, 1],
    texKey: profile.hairTexKey,
    uvScale: [2, 2],
    roughness: 0.36,
    metalness: 0.08,
    procTex: 6.0
  };
  const hairSway = Math.sin(time * 2.4 + walkPhase) * (0.04 + speedRatio * 0.12);

  // Sculpted cranial hair base
  engine.drawMesh(M.hairCap, _mHead, hairMat);

  if (hairStyle === 'long_wavy' || hairStyle === 'goth_bangs') {
    // 9 layered sweeping wavy locks across back & shoulders (Tekken / Tomb Raider volume!)
    for (let i = -4; i <= 4; i++) {
      const ang = i * 0.24;
      const hx = Math.sin(ang) * 0.098;
      const hz = -Math.cos(ang) * 0.095 - 0.012;
      mulTRS(_mJoint, _mHead, hx, 0.032 - Math.abs(i) * 0.004, hz, 0.14 + Math.abs(hairSway) * 0.4, ang * 0.85, hairSway * 0.55, 0.96, 1.08, 0.95);
      engine.drawMesh(M.hairLong, _mJoint, hairMat);
    }
    // Delicate cheek-framing front wisps!
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.086, 0.042, 0.036, 0.06, sd * 0.38, -sd * 0.10, 0.85, 0.92, 0.85);
      engine.drawMesh(M.hairWisp, _mJoint, hairMat);
      mulTRS(_mJoint, _mHead, sd * 0.078, 0.056, 0.062, -0.05, sd * 0.45, -sd * 0.16, 0.65, 0.68, 0.65);
      engine.drawMesh(M.hairBang, _mJoint, hairMat);
    });
    // Delicate side-swept parted bangs above eyebrows (never covering the 3D eyes!)
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.048, 0.106, 0.074, -0.26, sd * 0.34, sd * 0.44, 0.92, hairStyle === 'goth_bangs' ? 0.98 : 0.84, 0.90);
      engine.drawMesh(M.hairBang, _mJoint, hairMat);
    });
  } else if (hairStyle === 'high_bun') {
    engine.drawChild('sphereHi', _mHead, 0, 0.156, -0.045, 0, 0, 0, 0.132, 0.114, 0.132, hairMat);
    engine.drawChild('cyl', _mHead, 0, 0.118, -0.038, 0.24, 0, 0, 0.112, 0.022, 0.112, trimMat);
    // Decorative studio hair pin!
    engine.drawChild('cyl', _mHead, 0.04, 0.16, -0.04, 0, 0, 0.65, 0.010, 0.18, 0.010, trimMat);
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.078, 0.056, 0.048, -0.06, sd * 0.36, -sd * 0.12, 0.66, 0.92, 0.66);
      engine.drawMesh(M.hairBang, _mJoint, hairMat);
    });
  } else if (hairStyle === 'twin_braids') {
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.088, -0.012, 0.024, -0.08, 0, sd * (0.14 + hairSway * 0.35), 1.08, 1.08, 1.08);
      engine.drawMesh(M.hairBraid, _mJoint, hairMat);
      engine.drawChild('sphere', _mJoint, 0, -0.36, 0, 0, 0, 0, 0.038, 0.026, 0.038, trimMat);
      mulTRS(_mJoint, _mHead, sd * 0.052, 0.104, 0.072, -0.22, sd * 0.32, sd * 0.38, 0.78, 0.82, 0.78);
      engine.drawMesh(M.hairBang, _mJoint, hairMat);
    });
  } else if (hairStyle === 'ponytail') {
    engine.drawChild('cyl', _mHead, 0, 0.082, -0.105, -0.65, 0, 0, 0.062, 0.028, 0.062, trimMat);
    [-0.025, 0.0, 0.025].forEach((px, pi) => {
      mulTRS(_mJoint, _mHead, px, 0.078, -0.124, 0.42 + Math.abs(hairSway) * 0.5, (pi - 1) * 0.22, hairSway + (pi - 1) * 0.08, 1.05, 1.12, 1.05);
      engine.drawMesh(M.hairLong, _mJoint, hairMat);
    });
    // Swept framing front strands (like Nina Williams Image 3 — beside cheeks, never blocking eyes!)
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.078, 0.066, 0.052, -0.04, sd * 0.40, -sd * 0.10, 0.74, 1.05, 0.74);
      engine.drawMesh(M.hairBang, _mJoint, hairMat);
    });
  } else if (hairStyle === 'twintails') {
    [-1, 1].forEach((sd) => {
      engine.drawChild('sphere', _mHead, sd * 0.108, 0.082, -0.026, 0, 0, 0, 0.048, 0.048, 0.048, trimMat);
      mulTRS(_mJoint, _mHead, sd * 0.114, 0.074, -0.030, 0.12, sd * 0.2, sd * (0.34 + hairSway * 0.5), 1.05, 1.02, 1.05);
      engine.drawMesh(M.hairLong, _mJoint, hairMat);
      mulTRS(_mJoint, _mHead, sd * 0.116, 0.066, -0.042, 0.20, sd * 0.32, sd * (0.44 + hairSway * 0.5), 0.82, 0.92, 0.82);
      engine.drawMesh(M.hairWisp, _mJoint, hairMat);
      mulTRS(_mJoint, _mHead, sd * 0.048, 0.104, 0.074, -0.24, sd * 0.30, sd * 0.40, 0.84, 0.82, 0.84);
      engine.drawMesh(M.hairBang, _mJoint, hairMat);
    });
  } else if (hairStyle === 'sleek_bob') {
    for (let i = -3; i <= 3; i++) {
      const ang = i * 0.32;
      mulTRS(_mJoint, _mHead, Math.sin(ang) * 0.095, 0.046, -Math.cos(ang) * 0.078 - 0.008, 0.04, ang, 0, 1.02, 0.98, 1.0);
      engine.drawMesh(M.hairMed, _mJoint, hairMat);
    }
    // Side-parted sleek chic bob framing locks beside temples & high swept forehead fringe (clear eyes!)
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.086, 0.054, 0.034, 0.02, sd * 0.42, -sd * 0.08, 0.78, 0.82, 0.78);
      engine.drawMesh(M.hairMed, _mJoint, hairMat);
      mulTRS(_mJoint, _mHead, sd * 0.048, 0.106, 0.074, -0.26, sd * 0.36, sd * 0.46, 0.86, 0.78, 0.84);
      engine.drawMesh(M.hairBang, _mJoint, hairMat);
    });
  } else if (hairStyle === 'curly_voluminous') {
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
    // Textured realistic short men's/crop hair with layered front sweep
    engine.drawChild('sphereHi', _mHead, 0.010, 0.094, 0.022, -0.12, 0.18, -0.08, 0.178, 0.088, 0.190, hairMat);
    [-0.038, 0.0, 0.040].forEach((bx, bi) => {
      mulTRS(_mJoint, _mHead, bx, 0.106, 0.072, -0.45, (bi - 1) * 0.25, -0.25, 0.88, 0.52, 0.88);
      engine.drawMesh(M.hairBang, _mJoint, hairMat);
    });
  }

  return {
    headWorldY: y + pelvisY + 0.86 * s,
    waistWorldY: y + pelvisY + 0.18 * s
  };
}
