// Velvet & Spotlight — 🧍✨ AAA METAHUMAN / UE5 3D HIGH-FASHION MODEL & CASTING ENGINE V7
// Photorealistic sculpted 3D character engine for ALL cast members:
//   • UE5 / MetaHuman Chromatic SSS Skin + Micro-Pore Detail + Dual-Band Kajiya-Kay Anisotropic Hair Strands & Flyaways
//   • Mathematically Unified Single-Frame Almond 3D Eyes (zero stacked/double eyes!) + Soft Half-Lidded Alluring Gaze
//   • Voluptuous Hourglass Anatomy + Sculpted Bust/Décolleté + Realistic French Chantilly Lace Underwear Under Clothes
//   • Openable 3D mouth with pearly teeth, tongue, softly-parted glossy lips & real-time lip-sync
//   • 10 Emotions (incl. Alluring!) + Bend Over, Over-Shoulder, Glamour Arch, Couch Recline & 4 Studio Table Poses!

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
      uv.push(u, pt.uvV !== undefined ? pt.uvV : 1 - v);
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
    let bx = 0, by = 0, bz = 0;
    for (let s = 0; s < segs; s++) {
      bx += pos[s * 3]; by += pos[s * 3 + 1]; bz += pos[s * 3 + 2];
    }
    pos.push(bx / segs, by / segs, bz / segs);
    uv.push(0.5, 1.0);
    for (let s = 0; s < segs; s++) idx.push(bCenterIdx, s + 1, s);
  }
  if (capTop) {
    const tCenterIdx = pos.length / 3;
    const topStart = ringCount * stride;
    let tx = 0, ty = 0, tz = 0;
    for (let s = 0; s < segs; s++) {
      const k = (topStart + s) * 3;
      tx += pos[k]; ty += pos[k + 1]; tz += pos[k + 2];
    }
    pos.push(tx / segs, ty / segs, tz / segs);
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

function buildGridShellGeom(cols, rows, evalPt) {
  // Clean open parametric surface grid (s: Left->Right 0..1, t: Bottom->Top 0..1 => guaranteed outward +Z CCW winding!)
  const pos = [];
  const uv = [];
  const idx = [];
  for (let r = 0; r <= rows; r++) {
    const t = r / rows;
    for (let c = 0; c <= cols; c++) {
      const s = c / cols;
      const pt = evalPt(s, t);
      pos.push(pt.x, pt.y, pt.z);
      uv.push(s, 1 - t);
    }
  }
  const stride = cols + 1;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = r * stride + c;
      const b = a + 1;
      const cV = (r + 1) * stride + c;
      const d = cV + 1;
      idx.push(a, b, cV, b, d, cV);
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
// 2. HIGH-RES SCULPTED ANATOMICAL BUST/DÉCOLLETÉ TORSO, 48×56 FACES,
//    3D WINGED LASHES, OPENABLE MOUTH & LOW-CUT COUTURE NECKLINES
// =========================================================================
// =========================================================================
// 9 DISTINCT ANATOMICAL BODY BUILD ARCHETYPES (6 FEMALE + 3 MALE)
// Drives real silhouette, height, bust, waist, hip, glute & limb variation across all 446+ stars!
// =========================================================================
export const BODY_BUILD_PRESETS = {
  petite_graceful:  { id: 'petite_graceful',  label: 'Petite',      bustScale: 0.94, hipScale: 0.96, waistScale: 0.92, shoulderScale: 0.92, gluteScale: 0.98, athleticDef: 0.35, limbScale: 0.92, heightMul: 0.91 },
  slim_runway:      { id: 'slim_runway',      label: 'Runway Slim', bustScale: 0.92, hipScale: 0.94, waistScale: 0.90, shoulderScale: 0.97, gluteScale: 0.96, athleticDef: 0.45, limbScale: 0.90, heightMul: 1.03 },
  athletic_toned:   { id: 'athletic_toned',   label: 'Athletic',    bustScale: 0.98, hipScale: 1.00, waistScale: 0.96, shoulderScale: 1.05, gluteScale: 1.08, athleticDef: 1.00, limbScale: 1.02, heightMul: 1.01 },
  hourglass_glam:   { id: 'hourglass_glam',   label: 'Hourglass',   bustScale: 1.12, hipScale: 1.10, waistScale: 0.90, shoulderScale: 0.98, gluteScale: 1.12, athleticDef: 0.45, limbScale: 0.98, heightMul: 0.99 },
  voluptuous_curvy: { id: 'voluptuous_curvy', label: 'Curvy Glam',  bustScale: 1.24, hipScale: 1.18, waistScale: 0.94, shoulderScale: 1.00, gluteScale: 1.22, athleticDef: 0.30, limbScale: 1.06, heightMul: 0.97 },
  tall_statuesque:  { id: 'tall_statuesque',  label: 'Statuesque',  bustScale: 1.10, hipScale: 1.08, waistScale: 0.94, shoulderScale: 1.04, gluteScale: 1.10, athleticDef: 0.65, limbScale: 1.00, heightMul: 1.06 },
  male_lean:        { id: 'male_lean',        label: 'Lean',        bustScale: 0.96, hipScale: 0.96, waistScale: 1.00, shoulderScale: 0.98, gluteScale: 0.94, athleticDef: 0.85, limbScale: 0.94, heightMul: 1.04 },
  male_athletic:    { id: 'male_athletic',    label: 'Athletic',    bustScale: 1.08, hipScale: 0.98, waistScale: 1.02, shoulderScale: 1.06, gluteScale: 0.98, athleticDef: 1.15, limbScale: 1.00, heightMul: 1.08 },
  male_titan:       { id: 'male_titan',       label: 'Broad Hero',  bustScale: 1.18, hipScale: 1.02, waistScale: 1.06, shoulderScale: 1.14, gluteScale: 1.02, athleticDef: 1.38, limbScale: 1.07, heightMul: 1.12 }
};

// =========================================================================
// SHARED TRUE-ANATOMY TORSO EVALUATOR (COMPLEX SCULPTED ANATOMY + SPHERICAL BUST & GLUTES!)
// Includes scapulae (shoulder blades), spinal furrow, costal ribcage, iliac hip crests,
// linea alba & navel, plus per-build body morphs so all 9 body archetypes look unmistakably distinct!
// =========================================================================
function evalTorsoSurfacePt(theta, v, {
  feminine = true,
  inflate = 0.0,
  clothFolds = 0.0,
  neckline = 'none',
  vRaw = v,
  curveScale = 1.0,
  bodyMorph = null,
  height = 0.65
} = {}) {
  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);
  const bm = bodyMorph || (feminine ? BODY_BUILD_PRESETS.hourglass_glam : BODY_BUILD_PRESETS.male_athletic);
  const bBust = (bm.bustScale || 1.0) * curveScale;
  const bHip = (bm.hipScale || 1.0) * curveScale;
  const bWaist = bm.waistScale || 1.0;
  const bSh = bm.shoulderScale || 1.0;
  const bGlute = (bm.gluteScale || 1.0) * curveScale;
  const bAth = bm.athleticDef || 0.45;
  let y = v * height;

  let rx, rz, zShift = 0;
  if (feminine) {
    // Authentic supermodel hourglass: curvy hips, sleek sculpted waist (NEVER collapsed stick-pinch under bust!),
    // solid anatomical thoracic ribcage supporting the lower breasts cleanly, and graceful shoulders!
    rx =
      0.120 +
      0.070 * bHip * gauss(v, 0.148, 0.150) -             // fuller hourglass hip swell
      0.056 * (2.0 - bWaist) * gauss(v, 0.375, 0.092) +   // realistic slim sculpted hourglass waist
      0.025 * gauss(v, 0.558, 0.098) +                    // lower thoracic ribcage bell supporting underbust
      0.030 * bSh * gauss(v, 0.730, 0.132) +              // upper ribcage
      0.022 * bSh * gauss(v, 0.878, 0.085) -              // feminine clavicle shoulders
      0.098 * gauss(v, 1.0, 0.080);                       // slender neck base

    rz =
      0.082 +
      0.036 * bHip * gauss(v, 0.148, 0.150) -
      0.024 * (2.0 - bWaist) * gauss(v, 0.375, 0.092) +
      0.016 * gauss(v, 0.556, 0.092) +                    // forward ribcage support directly below breasts
      0.022 * gauss(v, 0.712, 0.125) -
      0.046 * gauss(v, 1.0, 0.080);

    // Subtle natural feminine S-curve posture (pelvis aligned cleanly over thighs!)
    zShift = 0.017 * Math.sin(v * Math.PI * 1.85 - 0.45);
  } else {
    // True Realistic GQ Athletic Male Silhouette: broad natural shoulders, muscular chest/lats, SOLID athletic waist (never pinched hourglass!), straight masculine hips!
    rx =
      0.156 +
      0.008 * bHip * gauss(v, 0.12, 0.16) -
      0.011 * (2.0 - bWaist) * gauss(v, 0.36, 0.14) +
      0.018 * bSh * gauss(v, 0.66, 0.15) +      // natural athletic lat V-taper
      0.044 * bSh * gauss(v, 0.83, 0.13) -      // broad crisp tailored shoulders (zero boxy shelf!)
      0.095 * gauss(v, 1.0, 0.075);             // thick muscular neck base

    rz =
      0.104 +
      0.008 * bHip * gauss(v, 0.12, 0.16) -
      0.007 * (2.0 - bWaist) * gauss(v, 0.38, 0.14) +
      0.028 * bSh * gauss(v, 0.74, 0.15) -      // athletic deep ribcage
      0.052 * gauss(v, 1.0, 0.078);

    zShift = 0.006 * Math.sin(v * Math.PI * 1.6 - 0.3);
  }

  let frontBump = 0;
  let backBump = 0;
  let xLat = 0;
  const absSinT = Math.abs(sinT);
  if (feminine) {
    // Sculpted subtle lateral ribcage bone ridges (6th–9th ribs wrapping organically along the side ribcage above the waist!)
    const latRibEnv = gauss(v, 0.508, 0.056) * gauss(absSinT, 0.68, 0.22) * Math.max(0.18, cosT + 0.42);
    const ribWave = Math.sin((v - 0.430 + absSinT * 0.052) * 148.0);
    const ribRelief = (0.72 + 0.28 * bAth) * (inflate < 0.004 ? 1.0 : 0.35);
    rx += (0.0046 * gauss(v, 0.514, 0.042) * gauss(absSinT, 0.64, 0.26) + 0.0028 * ribWave * latRibEnv) * ribRelief;
  }
  if (cosT > 0) {
    if (feminine) {
      // ULTRA-ROUND PLUSH SPHERICAL SUPERMODEL BREASTS WITH CLEAN INFRAMAMMARY FOLD (ZERO droopy cone overhang below bra!)
      const uB = (absSinT - 0.442) / 0.495;
      const wRaw = (v - 0.662) / 0.150;
      const wB = wRaw >= 0 ? wRaw * 0.84 : wRaw * 1.24;
      const d2 = uB * uB + wB * wB;
      if (d2 < 1.0) {
        const s0 = 1.0 - d2;
        // True round hemisphere curvature (s0^0.46) gently feathered at perimeter (smoothstep) so fullness stays wide & round, NEVER conical!
        const edgeFea = Math.min(1.0, s0 / 0.32);
        const smoothOuter = edgeFea * edgeFea * (3.0 - 2.0 * edgeFea);
        const sphereDome = Math.pow(s0, 0.45);
        const roundBust = sphereDome * (0.18 + 0.82 * smoothOuter);
        const upperFade = Math.max(0.0, Math.min(1.0, (0.94 - v) / 0.13));
        const bustVal = roundBust * upperFade * Math.pow(cosT, 0.22);
        frontBump += 0.068 * bBust * bustVal;
        y -= 0.0026 * bustVal * (wRaw < 0 ? 0.55 : (1.0 - wRaw * 0.72));
        xLat += Math.sign(sinT) * 0.0078 * bustVal;
        // High-fashion runway clothed fabric-drape bust-apex contour (strictly on clothed garments inflate >= 0.0048, NEVER bare skin!)
        if (inflate >= 0.0048 && inflate <= 0.028) {
          const apexCore = gauss(absSinT, 0.445, 0.044) * gauss(v, 0.654, 0.021) * Math.pow(cosT, 2.6);
          const apexHalo = gauss(absSinT, 0.445, 0.088) * gauss(v, 0.654, 0.042) * Math.pow(cosT, 2.0);
          frontBump += (0.0115 * apexCore + 0.0040 * apexHalo) * bBust;
        }
      }
      // Crisp soft anatomical inframammary crease separating the rounded lower breast cleanly from the ribcage below!
      if (inflate < 0.0045) {
        const infraCrease = gauss(v, 0.538, 0.013) * gauss(absSinT, 0.44, 0.24) * Math.pow(cosT, 1.45);
        frontBump -= 0.0048 * infraCrease;
      }
      // Soft natural chest bridge across sternum so fitted fabric drapes organically instead of pinching inward!
      const sternumBridge = gauss(absSinT, 0.0, 0.26) * gauss(v, 0.656, 0.115) * Math.pow(cosT, 2.0);
      frontBump += (inflate >= 0.009 ? 0.015 : 0.006) * bBust * sternumBridge;

      // Sculpted anatomical collarbones (clavicles), sternal hollow, CURVED COSTAL RIB ARCH + INDIVIDUAL RIBS, epigastric hollow, obliques, iliac crest & navel!
      const clavicle = gauss(v, 0.878, 0.022) * gauss(absSinT, 0.42, 0.25) * Math.pow(cosT, 1.6);
      const throatHollow = gauss(v, 0.892, 0.020) * gauss(absSinT, 0.0, 0.11) * Math.pow(cosT, 3.0);
      const ribTone = (0.72 + 0.28 * bAth) * (inflate < 0.0045 ? 1.0 : 0.35);
      // True sweeping anterior costal margin arch curving down & outward from central xiphoid around the lower ribcage!
      const vCostalArch = 0.532 - 0.096 * Math.pow(Math.min(1.0, absSinT / 0.76), 1.25);
      const costalArch = gauss(v, vCostalArch, 0.022) * gauss(absSinT, 0.42, 0.28) * Math.pow(cosT, 0.85);
      const xiphoidHollow = gauss(absSinT, 0.0, 0.17) * gauss(v, 0.480, 0.044) * Math.pow(cosT, 2.2);
      const antRibEnv = gauss(v, 0.506, 0.052) * gauss(absSinT, 0.58, 0.24) * Math.pow(cosT, 0.65);
      const antRibRidges = Math.max(0, Math.sin((v - 0.430 + absSinT * 0.052) * 148.0)) * antRibEnv;
      const lineaAlba = gauss(absSinT, 0.0, 0.08) * gauss(v, 0.365, 0.105) * Math.pow(cosT, 4.0) * (0.5 + 0.5 * bAth);
      const abTone = gauss(absSinT, 0.22, 0.12) * gauss(v, 0.345, 0.10) * Math.pow(cosT, 2.2) * bAth;
      const iliacCrest = gauss(v, 0.225, 0.036) * gauss(absSinT, 0.72, 0.19) * Math.pow(cosT, 1.4);
      const navel = gauss(absSinT, 0.0, 0.052) * gauss(v, 0.295, 0.018) * Math.pow(cosT, 6.0);
      frontBump += 0.0062 * clavicle - 0.0062 * throatHollow + (0.0076 * costalArch + 0.0026 * antRibRidges - 0.0044 * xiphoidHollow) * ribTone - 0.0024 * lineaAlba + 0.0030 * abTone + 0.0036 * iliacCrest - 0.0040 * navel;
      // Soft natural lower belly contour
      frontBump += 0.005 * gauss(v, 0.20, 0.09) * Math.pow(cosT, 1.2);
    } else {
      // Sculpted Square-Athletic Masculine Pectorals + Lower Pec Shelf + Sternum Line + 6-Pack Abs + V-Line Obliques!
      const pecX = Math.max(0, 1.0 - Math.pow((Math.abs(sinT) - 0.44) / 0.44, 4.0));
      const pecY = gauss(v, 0.728, 0.086) * (v > 0.62 ? 1.0 : 0.45);
      const sternumSplit = gauss(Math.abs(sinT), 0.0, 0.085) * gauss(v, 0.72, 0.095) * Math.pow(cosT, 3.0);
      const pecShelf = gauss(v, 0.635, 0.022) * pecX * Math.pow(cosT, 1.6);
      const collarBoneM = gauss(v, 0.875, 0.022) * gauss(Math.abs(sinT), 0.44, 0.25) * Math.pow(cosT, 1.4);
      const absRow = (0.5 + 0.5 * Math.sin(v * 38.0 - 0.8)) * gauss(v, 0.42, 0.145) * gauss(Math.abs(sinT), 0.19, 0.13) * Math.pow(cosT, 2.4) * bAth;
      const lineaM = gauss(Math.abs(sinT), 0.0, 0.065) * gauss(v, 0.41, 0.15) * Math.pow(cosT, 3.5) * bAth;
      const obliqueV = gauss(Math.abs(sinT), 0.54, 0.15) * gauss(v, 0.32, 0.12) * Math.pow(cosT, 1.5) * bAth;
      frontBump += (0.040 * bBust * pecX * pecY - 0.0085 * sternumSplit - 0.0042 * pecShelf + 0.0075 * collarBoneM) * Math.pow(cosT, 0.75);
      frontBump += (0.011 * bAth * gauss(v, 0.43, 0.14) * cosT) + 0.0068 * absRow - 0.0042 * lineaM + 0.0072 * obliqueV;
    }
  } else {
    const backCos = -cosT;
    if (feminine) {
      // ULTRA-ROUND PLUSH PEACH GLUTES: broad spherical dome + smooth C2 outer feather — ZERO pointiness & seamless thigh blend!
      const uG = (Math.abs(sinT) - 0.355) / 0.545;
      const wGRaw = (v - 0.168) / 0.188;
      const wG = wGRaw >= 0 ? wGRaw * 0.86 : wGRaw * 0.94;
      const dg2 = uG * uG + wG * wG;
      if (dg2 < 1.0) {
        const sg = 1.0 - dg2;
        const gEdge = Math.min(1.0, sg / 0.34);
        const gSmooth = gEdge * gEdge * (3.0 - 2.0 * gEdge);
        const roundGlute = Math.pow(sg, 0.46) * (0.22 + 0.78 * gSmooth);
        backBump += 0.062 * bGlute * roundGlute * Math.pow(backCos, 0.32);
      }
      // Sculpted paired shoulder blades (scapulae) + graceful central spinal furrow + Venus dimples!
      const scapula = gauss(Math.abs(sinT), 0.42, 0.20) * gauss(v, 0.76, 0.088) * Math.pow(backCos, 1.5);
      const spineGroove = gauss(Math.abs(sinT), 0.0, 0.095) * gauss(v, 0.56, 0.24) * Math.pow(backCos, 3.8);
      const erector = gauss(Math.abs(sinT), 0.20, 0.11) * gauss(v, 0.52, 0.18) * Math.pow(backCos, 2.2);
      const venusDimple = gauss(Math.abs(sinT), 0.26, 0.055) * gauss(v, 0.265, 0.022) * Math.pow(backCos, 4.0);
      backBump += 0.0115 * scapula + 0.0048 * erector - 0.0075 * spineGroove - 0.0036 * venusDimple;
      // Graceful lower-back lumbar hollow
      backBump -= 0.017 * gauss(v, 0.42, 0.14) * Math.pow(backCos, 2.6);
    } else {
      const gluteTwin = Math.pow(Math.max(0, Math.cos((Math.abs(sinT) - 0.38) * 2.45)), 1.35);
      backBump += 0.024 * bGlute * gauss(v, 0.135, 0.115) * (0.40 + 0.60 * gluteTwin) * backCos;
      const trapsM = gauss(Math.abs(sinT), 0.34, 0.24) * gauss(v, 0.87, 0.09) * Math.pow(backCos, 1.2);
      const latScap = gauss(Math.abs(sinT), 0.50, 0.22) * gauss(v, 0.74, 0.12) * Math.pow(backCos, 1.3);
      const spineGroove = gauss(Math.abs(sinT), 0.0, 0.095) * gauss(v, 0.56, 0.24) * Math.pow(backCos, 3.5);
      const erectorM = gauss(Math.abs(sinT), 0.21, 0.11) * gauss(v, 0.46, 0.18) * Math.pow(backCos, 2.0);
      backBump += (0.018 * trapsM + 0.022 * latScap + 0.009 * erectorM) * bSh - 0.0095 * spineGroove;
      backBump -= 0.007 * gauss(v, 0.42, 0.14) * Math.pow(backCos, 2.6);
    }
  }

  const fold = clothFolds > 0 ? Math.sin(v * 28 + theta * 2) * clothFolds * (1 - gauss(v, 0.66, 0.15) * 0.72) : 0;
  // Real couture cloth tension bridge: drapes smoothly across cleavage & underbust instead of digging a hard crease!
  const clothTensionZ = (inflate >= 0.009 && feminine && cosT > 0)
    ? (0.0072 * gauss(v, 0.64, 0.15) * Math.pow(cosT, 1.1) + 0.0095 * gauss(Math.abs(sinT), 0.0, 0.26) * gauss(v, 0.63, 0.15) * Math.pow(cosT, 1.8) + 0.0055 * gauss(v, 0.52, 0.065) * Math.pow(cosT, 1.4))
    : 0;
  // Smooth rounded anatomical lower pelvis & gluteal saddle dome (closes cleanly to 0 at pole — ZERO hole or flat disc!)
  let pelvicScaleX = 1.0;
  let pelvicScaleZ = 1.0;
  if (v < 0.0) {
    const tUnder = Math.min(1.0, -v / 0.085);
    const domeCos = Math.max(0.0, Math.cos(tUnder * Math.PI * 0.5));
    pelvicScaleX = Math.pow(domeCos, 0.78);
    pelvicScaleZ = Math.pow(domeCos, 0.62);
    y = -Math.sin(tUnder * Math.PI * 0.5) * 0.048;
  }

  const rX = Math.max(0.0, (rx + inflate + fold) * pelvicScaleX);
  const rZ = Math.max(0.0, (rz + inflate + fold) * pelvicScaleZ);
  const x = sinT * rX + xLat * pelvicScaleX;
  let z = cosT * rZ + zShift * pelvicScaleZ;
  if (cosT >= 0) z += (frontBump + clothTensionZ) * pelvicScaleZ;
  else z -= backBump * pelvicScaleZ;
  return { x, y, z };
}

function evalNecklineTopV(theta, vMax, feminine, neckline) {
  if (neckline === 'none') return vMax;
  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);
  if (!feminine) {
    if (neckline === 'male_suit_v') {
      // Razor-sharp tailored Savile Row gentleman suit V-front opening revealing dress shirt & silk tie underneath!
      const suitV = cosT > 0 ? gauss(Math.abs(sinT), 0.0, 0.25) * 0.385 * Math.pow(cosT, 1.55) : 0.0;
      const collarDip = cosT < 0 ? gauss(Math.abs(sinT), 0.0, 0.42) * 0.025 * (-cosT) : 0.0;
      return vMax - suitV - collarDip;
    }
    if (neckline === 'male_tank') {
      // Athletic muscle tank cut revealing sculpted deltoids, collarbone & traps!
      const frontU = cosT > 0 ? gauss(Math.abs(sinT), 0.0, 0.34) * 0.145 * Math.pow(cosT, 1.3) : 0.0;
      const armT = Math.max(0, Math.min(1, (Math.abs(sinT) - 0.54) / 0.42));
      const armCut = armT * armT * (3.0 - 2.0 * armT) * 0.145;
      return vMax - frontU - armCut;
    }
    return vMax;
  }
  // Smooth continuous shoulder-to-armhole taper (ZERO pointy shoulder-ear flaps!)
  const armT = Math.max(0, Math.min(1, (Math.abs(sinT) - 0.56) / 0.42));
  const armDrop = armT * armT * (3.0 - 2.0 * armT) * 0.072;
  if (neckline === 'corset') {
    const cupArch = cosT > 0 ? gauss(Math.abs(sinT), 0.44, 0.26) * 0.088 * Math.pow(cosT, 0.75) : 0.0;
    const centerHeartDip = cosT > 0 ? gauss(Math.abs(sinT), 0.0, 0.19) * 0.076 * Math.pow(cosT, 2.0) : 0.0;
    const backDip = cosT < 0 ? (-cosT) * 0.042 : 0.0;
    return vMax + cupArch - centerHeartDip - backDip - armDrop * 0.55;
  }
  if (neckline === 'plunge') {
    const frontV = cosT > 0 ? gauss(Math.abs(sinT), 0.0, 0.38) * 0.245 * Math.pow(cosT, 1.35) : 0.0;
    const backScoop = cosT < 0 ? gauss(Math.abs(sinT), 0.0, 0.42) * 0.082 * (-cosT) : 0.0;
    return vMax - frontV - backScoop - armDrop;
  }
  if (neckline === 'scoop') {
    const frontScoop = cosT > 0 ? gauss(Math.abs(sinT), 0.0, 0.46) * 0.155 * Math.pow(cosT, 1.25) : 0.0;
    return vMax - frontScoop - armDrop;
  }
  return vMax;
}

function buildAnatomicalTorsoGeom({
  feminine = true,
  inflate = 0.0,
  clothFolds = 0.0,
  vMin = 0.0,
  vMax = 1.0,
  neckline = 'none', // 'none' | 'scoop' | 'plunge' | 'corset'
  thickHem = false,
  curveScale = 1.0,
  bodyMorph = null
} = {}) {
  const height = 0.65;
  const isNakedBody = inflate <= 0.0005 && vMin <= 0.01;
  const useThickHem = Boolean(thickHem && inflate > 0.005 && neckline !== 'none');
  const rings = useThickHem ? 60 : 56;
  const segs = useThickHem ? 64 : 56;

  return buildLoftGeom(rings, segs, (theta, _u, vRaw) => {
    const vTopLocal = evalNecklineTopV(theta, vMax, feminine, neckline);
    let v;
    let effInflate = inflate;
    let uvV = 1 - vRaw;

    if (isNakedBody) {
      // Extend smoothly underneath the pelvis (-0.085..1.0) so looking up under skirts shows real curved anatomy, NEVER a flat disc!
      v = -0.085 + (vTopLocal + 0.085) * vRaw;
      uvV = Math.max(0, Math.min(1, 1 - v));
    } else if (useThickHem) {
      // REAL 3D ROLLED COUTURE HEM + INNER FABRIC LINING WALL (zero paper-thin jagged clipping at décolleté!)
      if (vRaw <= 0.88) {
        const tOut = vRaw / 0.88;
        v = vMin + (vTopLocal - vMin) * tOut;
        uvV = 1 - tOut;
      } else if (vRaw <= 0.935) {
        // Rounded 3D rolled satin/velvet hem bead curving cleanly outward & over the neckline edge!
        const tRoll = (vRaw - 0.88) / 0.055;
        const ang = tRoll * Math.PI;
        v = vTopLocal + Math.sin(ang) * 0.007;
        effInflate = inflate + 0.0028 * Math.sin(ang) - 0.0052 * (1 - Math.cos(ang)) * 0.5;
        uvV = 0.02;
      } else {
        // Tailored inner fabric lining returning cleanly downward inside the garment (still well outside skin!)
        const tIn = (vRaw - 0.935) / 0.065;
        v = vTopLocal - tIn * 0.036;
        effInflate = Math.max(0.0085, inflate - 0.0052);
        uvV = tIn * 0.08;
      }
    } else {
      v = vMin + (vTopLocal - vMin) * vRaw;
    }

    const pt = evalTorsoSurfacePt(theta, v, { feminine, inflate: effInflate, clothFolds, neckline, vRaw, curveScale, bodyMorph, height });
    pt.uvV = uvV;
    return pt;
  }, { capBottom: isNakedBody, capTop: vMax >= 0.99 && neckline === 'none' });
}

// CRISP 3D CONTRAST NECKLINE PIPING CORD (RAZOR-SHARP FRONT/BACK NECKLINE BOUNDARY — TAPERS CLEANLY AT ARMHOLES!)
function buildNecklinePipingGeom({ vMax = 0.88, neckline = 'plunge', inflate = 0.016, tubeR = 0.0034, curveScale = 1.0, bodyMorph = null } = {}) {
  const height = 0.65;
  return buildLoftGeom(10, 72, (theta, _u, vRaw) => {
    const phi = vRaw * Math.PI * 2;
    const absS = Math.abs(Math.sin(theta));
    const armFade = 1.0 - Math.max(0, Math.min(1, (absS - 0.70) / 0.24));
    const rEff = tubeR * (0.15 + 0.85 * armFade);
    const vEdge = evalNecklineTopV(theta, vMax, true, neckline);
    const vLocal = vEdge + Math.sin(phi) * (rEff / height);
    const infLocal = inflate + 0.0018 * armFade + Math.cos(phi) * rEff;
    return evalTorsoSurfacePt(theta, vLocal, {
      feminine: true,
      inflate: infLocal,
      clothFolds: 0,
      neckline,
      vRaw: 0.9,
      curveScale,
      bodyMorph,
      height
    });
  }, { capBottom: false, capTop: false });
}

// =========================================================================
// SCULPTED 3D HIGH-FASHION UNDERWEAR (SEAMLESS FULL-WRAP HIGH-CUT BRIEFS OVER
// CLOSED ANATOMICAL PELVIC DOME + 3D WAIST/LEG TRIM + UNDERWIRE BALCONETTE BRA!)
// =========================================================================
function buildSculptedBriefsGeom({ inflate = 0.0056, curveScale = 1.0, bodyMorph = null } = {}) {
  const height = 0.65;
  return buildLoftGeom(36, 64, (theta, _u, vRaw) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const absS = Math.abs(sinT);
    // Graceful high-cut sculpted V-waist sweeping up over hip bones (ZERO flat diaper waist!)
    const hipRise = gauss(absS, 0.88, 0.30) * 0.058;
    const frontVDip = cosT > 0 ? gauss(absS, 0.0, 0.34) * 0.040 * Math.pow(cosT, 1.4) : 0;
    const backDip = cosT < 0 ? gauss(absS, 0.0, 0.36) * 0.024 * (-cosT) : 0;
    const vTop = 0.218 + hipRise - frontVDip - backDip;

    // Smooth high-cut leg arch on outer hips while keeping front/back center seamlessly closed down to the rounded pelvic pole (-0.085)!
    const sArch = Math.max(0, Math.min(1, (absS - 0.26) / 0.74));
    const smoothArch = sArch * sArch * (3.0 - 2.0 * sArch);
    const sideLegArch = smoothArch * 0.232;
    const backCheekCurve = cosT < 0 ? gauss(absS, 0.48, 0.24) * 0.036 * Math.pow(-cosT, 0.75) : 0;
    const vBot = Math.min(vTop - 0.036, -0.085 + sideLegArch + backCheekCurve);

    const v = vBot + (vTop - vBot) * vRaw;
    // Crisp sculpted 3D satin-elastic waistband & leg-opening picot trim bead (+2.0mm relief)
    const waistBead = gauss(vRaw, 0.96, 0.045) * 0.0022;
    const legBead = sArch > 0.12 ? gauss(vRaw, 0.04, 0.045) * 0.0018 : 0;
    const pt = evalTorsoSurfacePt(theta, v, {
      feminine: true,
      inflate: inflate + waistBead + legBead,
      clothFolds: 0.0004,
      neckline: 'none',
      vRaw,
      curveScale,
      bodyMorph,
      height
    });
    // Map UV cleanly so lace waistband sits at top (uvV -> 0) and solid satin/lace covers the entire lower gusset (uvV -> 0.55)!
    pt.uvV = 0.06 + (1 - vRaw) * 0.62;
    return pt;
  }, { capBottom: false, capTop: false });
}

function buildSculptedBraGeom({ inflate = 0.0052, curveScale = 1.0, bodyMorph = null } = {}) {
  const height = 0.65;
  return buildLoftGeom(24, 48, (theta, _u, vRaw) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const absS = Math.abs(sinT);

    // Contoured underwire arch cradling 100% of the rounded lower breast right along the inframammary crease (v~0.526) & narrowing to a sleek back clasp strap!
    const underCup = cosT > 0 ? gauss(absS, 0.44, 0.27) * 0.030 * Math.pow(cosT, 0.65) : 0;
    const backBandLift = cosT < 0 ? Math.pow(-cosT, 0.85) * 0.052 : 0;
    const vBot = 0.556 - underCup + backBandLift;

    // Sculpted scalloped demi/balconette cup arch with plunging sweetheart center gore & slim back strap!
    const cupTop = cosT > 0 ? gauss(absS, 0.44, 0.27) * 0.120 * Math.pow(cosT, 0.65) : 0;
    const centerPlunge = cosT > 0 ? gauss(absS, 0.0, 0.14) * 0.048 * Math.pow(cosT, 2.2) : 0;
    const backSlim = cosT < 0 ? Math.pow(-cosT, 0.85) * 0.022 : 0;
    const vTop = Math.max(vBot + 0.044, 0.660 + cupTop - centerPlunge - backSlim);

    const v = vBot + (vTop - vBot) * vRaw;
    const edgeTuck = (vRaw > 0.92 || vRaw < 0.08) ? -0.0012 : 0;
    return evalTorsoSurfacePt(theta, v, {
      feminine: true,
      inflate: inflate + edgeTuck,
      clothFolds: 0.0005,
      neckline: 'none',
      vRaw,
      curveScale,
      bodyMorph,
      height
    });
  }, { capBottom: false, capTop: false });
}

// SCULPTED ANATOMICAL NECK (FEMININE SWAN NECK vs THICKER MUSCULAR MASCULINE NECK WITH TRAPS & ADAM'S APPLE!)
function buildAnatomicalNeckGeom({ feminine = true } = {}) {
  return buildLoftGeom(18, 22, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const y = 0.048 - v * 0.188;
    const trapFlare = Math.pow(v, 2.2) * (feminine ? 0.022 : 0.036);
    const midPinch = -(feminine ? 0.005 : 0.0025) * Math.sin(v * Math.PI);
    const scmTendon = cosT > 0 ? gauss(Math.abs(sinT), 0.36, 0.22) * Math.sin(v * Math.PI) * (feminine ? 0.0038 : 0.0062) : 0;
    const throatDip = cosT > 0 ? gauss(Math.abs(sinT), 0.0, 0.14) * gauss(v, 0.82, 0.18) * 0.0042 : 0;
    const adamsApple = (!feminine && cosT > 0) ? gauss(Math.abs(sinT), 0.0, 0.14) * gauss(v, 0.46, 0.10) * Math.pow(cosT, 3.0) * 0.0048 : 0;
    const baseR = feminine ? 0.043 : 0.056;
    const rx = Math.max(0.032, baseR + midPinch + trapFlare * 1.18);
    const rz = Math.max(0.032, (baseR + 0.002) + midPinch + trapFlare * 0.78 + scmTendon + adamsApple - throatDip);
    const zCurve = -0.005 * Math.sin(v * Math.PI);
    return { x: sinT * rx, y, z: cosT * rz + zCurve };
  });
}

// TRUE HEMISPHERICAL BALL-SOCKET ANATOMICAL LIMBS (ZERO FLAT DOLL-JOINT LIDS, ZERO ELBOW TRIANGLES, ZERO KNEE RINGS!)
// Both ends smoothly close into concentric ball hemispheres centered RIGHT ON the upper (y=0) & lower (y=-length) joint pivots!
function buildSculptedLimbGeom(length, rTop, rMid, rBot, { kneeBulge = 0.007, forwardCurve = 0.0, anklePinch = 0.0, muscleMode = 'generic' } = {}) {
  return buildLoftGeom(32, 24, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);

    // Top exact concentric sphere cap (v: 0..0.14) centered RIGHT ON y = 0 (shoulder / elbow / hip / knee pivot!)
    if (v < 0.14) {
      const ang = (v / 0.14) * (Math.PI * 0.5);
      const rScale = Math.max(0.02, Math.sin(ang));
      const y = Math.cos(ang) * rTop;
      const r = rTop * rScale;
      return { x: sinT * r, y, z: cosT * r };
    }
    // Bottom exact concentric sphere cap (v: 0.86..1.0) centered RIGHT ON y = -length (elbow / wrist / knee / ankle pivot!)
    if (v > 0.86) {
      const ang = ((v - 0.86) / 0.14) * (Math.PI * 0.5);
      const rScale = Math.max(0.02, Math.cos(ang));
      const y = -length - Math.sin(ang) * rBot;
      const r = rBot * rScale;
      return { x: sinT * r, y, z: cosT * r };
    }

    // C1-smooth anatomical muscle shaft spanning exact joint-to-joint length (zero normal kink at joint equators!)
    const t = (v - 0.14) / 0.72;
    const y = -t * length;
    const s1 = t < 0.5 ? (t * 2) : ((t - 0.5) * 2);
    const sm = s1 * s1 * (3.0 - 2.0 * s1);
    const tBase =
      t < 0.5
        ? rTop + (rMid - rTop) * sm
        : rMid + (rBot - rMid) * sm;
    const sinP = Math.sin(t * Math.PI);
    const endFade = sinP * sinP; // C1-zero slope at BOTH t=0 & t=1 -> 100% seamless knee, elbow & shoulder transitions!
    let muscle = kneeBulge * endFade + (t > 0.65 ? -anklePinch * gauss(t, 0.86, 0.10) * endFade : 0);

    // Real directional anatomical muscle contours (vanish with zero slope at joints for invisible seamless shading!)
    let dirFront = 0, dirBack = 0, dirSide = 0;
    if (muscleMode === 'thigh') {
      dirFront += 0.0085 * gauss(t, 0.44, 0.24) * Math.max(0, cosT) * endFade;
      dirBack += 0.0075 * gauss(t, 0.30, 0.22) * Math.max(0, -cosT) * endFade;
      dirSide += 0.0065 * gauss(t, 0.24, 0.18) * Math.abs(sinT) * endFade;
    } else if (muscleMode === 'calf') {
      const calfHead = gauss(t, 0.34, 0.16) * Math.pow(Math.max(0, -cosT), 1.2) * endFade;
      const shinRidge = gauss(Math.abs(sinT), 0.0, 0.24) * endFade * Math.max(0, cosT);
      const achillesPinch = gauss(t, 0.84, 0.10) * Math.abs(sinT) * endFade;
      dirBack += 0.011 * calfHead;
      dirFront += 0.0028 * shinRidge;
      dirSide -= 0.0045 * achillesPinch;
    } else if (muscleMode === 'arm') {
      dirSide += 0.0055 * gauss(t, 0.16, 0.13) * Math.abs(sinT) * endFade;
      dirFront += 0.0038 * gauss(t, 0.48, 0.18) * Math.max(0, cosT) * endFade;
      dirBack += 0.0038 * gauss(t, 0.44, 0.18) * Math.max(0, -cosT) * endFade;
    } else if (muscleMode === 'armM') {
      // Sculpted Masculine Deltoid Cap, Biceps Peak & Horseshoe Triceps!
      dirSide += 0.0115 * gauss(t, 0.18, 0.14) * Math.abs(sinT) * endFade;
      dirFront += 0.0105 * gauss(t, 0.48, 0.17) * Math.pow(Math.max(0, cosT), 1.1) * endFade;
      dirBack += 0.0100 * gauss(t, 0.40, 0.18) * Math.pow(Math.max(0, -cosT), 1.1) * endFade;
    } else if (muscleMode === 'forearm') {
      dirSide += 0.0038 * gauss(t, 0.22, 0.15) * Math.abs(sinT) * endFade;
      dirBack -= 0.0028 * gauss(t, 0.86, 0.12) * Math.abs(cosT) * endFade;
    } else if (muscleMode === 'forearmM') {
      // Muscular Male Brachioradialis & Strong Tapered Wrist!
      dirSide += 0.0085 * gauss(t, 0.24, 0.16) * Math.abs(sinT) * endFade;
      dirFront += 0.0055 * gauss(t, 0.28, 0.16) * Math.max(0, cosT) * endFade;
      dirBack += 0.0050 * gauss(t, 0.26, 0.16) * Math.max(0, -cosT) * endFade;
    }

    const ovalZ = 1.0 + 0.04 * endFade;
    const rx = Math.max(0.011, tBase + muscle * 0.78 + dirSide);
    const rz = Math.max(0.011, (tBase + muscle + (cosT >= 0 ? dirFront : dirBack)) * ovalZ);
    const zCurve = endFade * forwardCurve;
    return { x: sinT * rx, y, z: cosT * rz + zCurve };
  }, { capBottom: false, capTop: false });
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

// HIGH-POLY 48×56 HERITAGE-MORPHED EDITORIAL MODEL HEAD (SCULPTED CHEEKS, NOSE, PHILTRUM & ORAL RECESS!)
function buildSculptedHeadGeom({ feminine = true, morph = {}, charId = '' } = {}) {
  const {
    cheekBoost = 1.0,
    cheekFull = 1.0,
    chinNarrow = 1.0,
    noseWidth = 1.0,
    noseBridge = 1.0,
    noseTipRound = 1.0,
    noseTipUp = 1.0,
    noseAquiline = 0.0,
    noseScale = 1.0,
    lipFull = 1.0,
    jawSoft = 1.0,
    eyeTilt = 0.0,
    faceWidth = 1.0,
    faceLen = 1.0,
    foreheadH = 1.0,
    midfaceProj = 1.0,
    browRidge = 1.0,
    epicanthicFold = 0.0
  } = morph;

  // Subtle organic per-character facial asymmetry (eliminates uncanny mirrored AI-doll look!)
  const aHash = hashStr(`${charId || 'human'}_asym`);
  const asymCheek = (((aHash & 15) / 15) - 0.5) * 0.0022;
  const asymJaw = ((((aHash >> 4) & 15) / 15) - 0.5) * 0.0020;
  const asymNose = ((((aHash >> 8) & 15) / 15) - 0.5) * 0.0011;
  const asymBrow = ((((aHash >> 12) & 15) / 15) - 0.5) * 0.0014;

  // High-poly 68×76 cranial mesh for crisp ethnic nasal wings, bridge ridges, cheekbones & jaw bones!
  return buildLoftGeom(68, 76, (theta, _u, v) => {
    const phi = (v - 0.5) * Math.PI;
    const cosP = Math.cos(phi);
    const sinP = Math.sin(phi);
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);

    // Sub-regional authentic skull proportions + FULLER, STRONGER REAL HUMAN FOREHEAD (vertical frontal bone rising cleanly above brows!)
    let rx = (feminine ? 0.085 : 0.098) * faceWidth * cosP;
    let rz = (feminine ? 0.100 : 0.111) * cosP;
    let y = (feminine ? 0.114 : 0.120) * faceLen * sinP;
    const frontFace = Math.max(0, cosT);
    // Genuine human frontal bone & upright rounded forehead fullness (rises cleanly vertically above brows — ZERO egg slope!)
    const foreheadDome = gauss(v, 0.765, 0.115) * Math.pow(frontFace, 1.05);
    const templeFull = gauss(v, 0.715, 0.110) * gauss(Math.abs(sinT), 0.52, 0.28) * Math.pow(Math.max(0, cosT + 0.18), 1.2);
    rz += foreheadDome * (feminine ? 0.0315 : 0.0320);
    rx += templeFull * 0.0072;
    y += gauss(v, 0.795, 0.145) * 0.0062;
    if (v > 0.56 && foreheadH !== 1.0) {
      const fT = (v - 0.56) / 0.44;
      y += (foreheadH - 1.0) * 0.030 * fT * fT;
    }

    // Distinct jawline & chin architecture: slender tapered chin vs strong wide jaw (balanced human proportions — never pinched or squashed!)
    const jawTaper = gauss(v, 0.195, 0.145);
    rx *= 1.0 - jawTaper * (feminine ? Math.min(0.30, 0.225 * jawSoft * chinNarrow) : 0.055 * (0.60 + 0.40 * jawSoft));
    const lowerCheekSlim = gauss(v, 0.295, 0.092) * gauss(Math.abs(sinT), 0.72, 0.24);
    rx -= lowerCheekSlim * (feminine ? (0.0066 * jawSoft / Math.max(0.72, cheekFull)) : 0.0032);
    // Fuller buccal cheeks (African/Filipina/Southern Chinese/South Indian) vs flatter lean cheeks (Levantine/Nordic/Persian)!
    if (Math.abs(cheekFull - 1.0) > 0.01) {
      const buccal = gauss(v, 0.365, 0.082) * gauss(Math.abs(sinT), 0.58, 0.24) * Math.pow(Math.max(0, cosT + 0.22), 1.2);
      rx += buccal * (cheekFull - 1.0) * 0.0082;
      rz += buccal * (cheekFull - 1.0) * 0.0056;
    }
    const jawCorner = gauss(Math.abs(sinT), 0.74, 0.18) * gauss(v, 0.258, 0.072);
    rx += jawCorner * (feminine ? (0.0074 / Math.max(0.68, jawSoft)) : (0.0185 / Math.max(0.65, jawSoft)));
    rx += asymJaw * Math.sign(sinT) * jawCorner;

    // REALISTIC ANATOMICAL SIDE-PROFILE CHIN & CRISP SUBMENTAL JAWLINE (ZERO hanging double-chin / recessed egg throat!)
    if (v < 0.20) {
      const subT = (0.20 - v) / 0.20;
      const subLift = Math.pow(subT, 1.35) * (feminine ? 0.032 : 0.028);
      y += subLift;
      if (cosT < 0.25) {
        rz *= 1.0 - subT * 0.18;
      }
    }
    const labioCrease = gauss(v, 0.260, 0.024) * Math.pow(frontFace, 3.8);
    const chinTip = gauss(v, 0.194, 0.056) * Math.pow(frontFace, feminine ? (2.15 + chinNarrow * 0.45) : 1.85);
    const chinUnderTuck = gauss(v, 0.118, 0.046) * Math.pow(frontFace, 1.8);
    const mandSweep = gauss(v, 0.218, 0.046) * gauss(Math.abs(sinT), 0.44, 0.34) * Math.pow(Math.max(0, cosT + 0.18), 1.3);
    y -= chinTip * (feminine ? 0.0044 : 0.0074) + mandSweep * (feminine ? 0.0024 : 0.0046);
    rz += chinTip * (feminine ? (0.0115 + (1.15 - midfaceProj * 0.25) * 0.004) : 0.0260) + mandSweep * (feminine ? 0.0056 : 0.0115) - labioCrease * (feminine ? 0.0036 : 0.0048) - chinUnderTuck * 0.0022;
    rx += mandSweep * (feminine ? (0.0054 / Math.max(0.50, jawSoft * chinNarrow)) : 0.0078);

    // Fuller back cranium (occiput)
    if (cosT < 0) {
      rz += 0.018 * gauss(v, 0.60, 0.22) * (-cosT);
    }

    if (cosT > 0) {
      const tiltedV = v - Math.abs(sinT) * eyeTilt * 0.056;
      const eyeSocket = gauss(Math.abs(sinT), 0.39, 0.152) * gauss(tiltedV, 0.508, 0.055) * Math.pow(cosT, 1.90);
      const eyeClearance = 1.0 - Math.min(0.96, eyeSocket * 1.18);

      // Authentic maxillary / midface prognathism vs flatter orthognathic profile!
      if (Math.abs(midfaceProj - 1.0) > 0.01) {
        const mfMask = gauss(v, 0.348, 0.102) * gauss(Math.abs(sinT), 0.0, 0.48) * Math.pow(cosT, 1.6) * eyeClearance;
        rz += (midfaceProj - 1.0) * 0.028 * mfMask;
      }

      // Bold high sculpted zygomatic cheekbones (cleanly below & lateral to eye sockets, graceful natural supermodel silhouette!)
      const cheekSide = gauss(Math.abs(sinT), 0.62, 0.19) * gauss(v, 0.456, 0.064) * eyeClearance;
      const malarFront = gauss(Math.abs(sinT), 0.45, 0.16) * gauss(v, 0.432, 0.044) * Math.pow(cosT, 1.4) * eyeClearance;
      rx += cheekSide * (feminine ? 0.0148 : 0.0135) * cheekBoost + asymCheek * Math.sign(sinT) * cheekSide;
      rz += cheekSide * (feminine ? 0.0086 : 0.0078) * cheekBoost + malarFront * 0.0068 * Math.max(0, cheekBoost - 0.80);

      const cheekHollow = gauss(Math.abs(sinT), 0.60, 0.16) * gauss(v, 0.340, 0.062);
      rx -= cheekHollow * (feminine ? (0.0064 / Math.max(0.70, cheekBoost * cheekFull * 0.80)) : 0.0058);
      rz -= cheekHollow * (feminine ? 0.0028 : 0.0026);

      // Supraorbital brow ridge (graceful feminine arch vs strong masculine ridge — sits smoothly under full upright forehead!)
      const brow = gauss(v, 0.596, 0.036) * Math.pow(cosT, 1.55);
      rz += brow * browRidge * (feminine ? (0.0058 * (1.0 - Math.min(1, epicanthicFold) * 0.42)) : (0.0168 * (1.0 - Math.min(1, epicanthicFold) * 0.25)));
      y += asymBrow * Math.sign(sinT) * brow;

      const upperLidFold = gauss(Math.abs(sinT), 0.39, 0.148) * gauss(tiltedV, 0.568, 0.022) * Math.pow(cosT, 1.95);
      const deepSocketBoost = (noseAquiline > 0.25 && epicanthicFold < 0.05) ? 1.28 : 1.0;
      rz -= eyeSocket * deepSocketBoost * (feminine ? (0.0228 * (1.0 - Math.min(1, epicanthicFold) * 0.22)) : (0.0255 * (1.0 - Math.min(1, epicanthicFold) * 0.20)));
      rz += upperLidFold * (0.0024 + Math.min(1.0, epicanthicFold) * 0.0046);

      // ANATOMICAL NASION DIP + REALISTIC HUMAN 3D NOSE (crisp recessed nasion valley at eye level separating strong forehead from nose; tip always cleanly proud of bridge!)
      const nw = Math.max(0.56, noseWidth * (feminine ? 1.0 : 1.12));
      const ntr = Math.max(0.68, noseTipRound);
      const nSc = Math.max(0.68, Math.min(1.25, noseScale));
      const sinNose = sinT - asymNose * gauss(v, 0.44, 0.06);
      // Clean recessed nasion valley between eyes separating the strong upright forehead cleanly from the nasal bridge!
      const nasionDip = gauss(v, 0.540, 0.026) * gauss(Math.abs(sinNose), 0.0, 0.090) * Math.pow(cosT, 2.8);
      rz -= nasionDip * (feminine ? 0.0068 : 0.0060);
      const bridgeProfile = gauss(Math.abs(sinNose), 0.0, 0.058 * (0.58 + 0.42 * nw)) * Math.pow(cosT, 2.6);
      const tipProfile = gauss(Math.abs(sinNose), 0.0, 0.086 * ntr) * Math.pow(cosT, 2.8);
      // Proportionate anatomical nasal bridge strictly below the nasion (ZERO forehead protrusion or hawk-beak bulge!)
      const noseBridgeAmt = gauss(v, 0.468, 0.032) * bridgeProfile * noseBridge;
      const aquilinePeak = noseAquiline > 0.01 ? gauss(v, 0.472, 0.019) * bridgeProfile * noseAquiline : 0;
      const noseTip = gauss(v, 0.418, 0.026 * (0.82 + 0.18 * ntr)) * tipProfile;
      const noseUnder = gauss(v, 0.393, 0.018) * gauss(Math.abs(sinNose), 0.0, 0.082 * nw) * Math.pow(cosT, 3.6);
      const noseWings = gauss(Math.abs(sinNose), 0.120 * nw, 0.052 * nw) * gauss(v, 0.414, 0.023) * Math.pow(cosT, 4.0);
      const alarGroove = gauss(Math.abs(sinNose), 0.182 * nw, 0.032 * nw) * gauss(v, 0.418, 0.024) * Math.pow(cosT, 4.6);
      const nostrilCave = gauss(Math.abs(sinNose), 0.078 * nw, 0.026 * nw) * gauss(v, 0.398, 0.015) * Math.pow(cosT, 4.8);
      rz += (noseBridgeAmt * (feminine ? 0.0092 : 0.0112)
        + aquilinePeak * 0.0046
        + noseTip * (feminine ? (0.0225 * (0.86 + 0.14 * Math.min(1.5, noseBridge))) : 0.0248)
        + noseWings * 0.0108 * nw
        - alarGroove * 0.0036
        - noseUnder * 0.0034
        - nostrilCave * 0.0030 * Math.min(1.35, nw)) * nSc;
      rx += (noseWings * 0.0175 * Math.max(0, nw - 0.68) + noseTip * 0.0062 * Math.max(0, ntr - 0.88) * Math.sign(sinNose) * Math.min(1, Math.abs(sinNose) * 6.0)) * nSc;
      if (feminine) y += noseTip * 0.0038 * (noseTipUp - 0.85) * nSc;

      // Sculpted philtrum & genuinely recessed oral cavity pocket (prevents face skin from EVER swallowing upper lip, teeth or tongue!)
      const philtrumDip = gauss(v, 0.376, 0.015) * gauss(Math.abs(sinT), 0.0, 0.036) * Math.pow(cosT, 5.0);
      const philtrumCols = gauss(Math.abs(sinT), 0.058, 0.024) * gauss(v, 0.376, 0.016) * Math.pow(cosT, 6.0);
      rz -= philtrumDip * 0.0022;
      rz += philtrumCols * 0.0014;

      const mouthOuterMask = gauss(Math.abs(sinT), 0.0, 0.26 * (0.82 + 0.18 * lipFull)) * Math.pow(cosT, 3.0);
      const oralApertureMask = gauss(Math.abs(sinT), 0.0, 0.175 * (0.85 + 0.15 * lipFull)) * Math.pow(cosT, 3.8);
      const oralPocket = gauss(v, 0.336, 0.017) * oralApertureMask;
      const upperCutaneous = gauss(v, 0.366, 0.020) * mouthOuterMask;
      const lowerCutaneous = gauss(v, 0.300, 0.020) * mouthOuterMask;
      rz += upperCutaneous * 0.0046 + lowerCutaneous * 0.0038 - oralPocket * 0.0082;
    }

    return { x: sinT * rx, y, z: cosT * rz };
  }, { capBottom: false, capTop: false });
}

// =========================================================================
// MATHEMATICALLY UNIFIED SINGLE-FRAME METAHUMAN ALMOND EYE GEOMETRY
// Larger expressive supermodel eyes (R_EYE=0.0159m, Iris ±30°, upper lid naturally
// overlapping top of iris & lower lid kissing bottom iris edge — ZERO stacked/double eyes!).
// =========================================================================
function evalAlmondRimPhi(u, isUpper, eyeStyle = 'standard', side = 1) {
  // Authentic per-heritage 3D eye aperture meeting cleanly at EXACT inner/outer corners (u = ±1)!
  // side > 0 (+X = character's left eye): inner nose corner is u = -1, outer temple is u = +1.
  // side < 0 (-X = character's right eye): inner nose corner is u = +1, outer temple is u = -1.
  const arch = Math.cos(u * Math.PI * 0.5);
  const uFromInner = side > 0 ? u : -u; // -1 = inner nose corner, +1 = outer temple corner
  if (eyeStyle === 'epicanthic') {
    // Unmistakable Mongolian / East Asian epicanthic almond eye: sleek narrower vertical aperture + pronounced inner epicanthic hood + lifted outer almond sweep!
    const innerDrop = Math.max(0, -uFromInner) * 0.165;
    const outerLift = Math.max(0, uFromInner) * 0.105;
    return isUpper
      ? (0.180 * arch + 0.016 - innerDrop + outerLift)
      : (-0.188 * arch + 0.012 - innerDrop * 0.50 + outerLift * 0.72);
  }
  if (eyeStyle === 'almond_lush') {
    // Expressive Filipina / SE Asian / South Asian / East & Southern African warm tilted almond eye!
    const innerSoft = Math.max(0, -uFromInner) * 0.062;
    const outerLift = Math.max(0, uFromInner) * 0.065;
    return isUpper
      ? (0.285 * arch + 0.012 - innerSoft + outerLift)
      : (-0.305 * arch + 0.010 + outerLift * 0.52);
  }
  if (eyeStyle === 'deep_almond') {
    // Dramatic deep-set Levantine / Persian / Gulf / North Indian / Mediterranean wide sculpted almond eye!
    const outerLift = Math.max(0, uFromInner) * 0.052;
    return isUpper
      ? (0.320 * arch + 0.015 + outerLift)
      : (-0.335 * arch + 0.010 + outerLift * 0.40);
  }
  return isUpper ? (0.355 * arch + 0.01) : (-0.375 * arch + 0.01);
}

function buildUpperLidFleshGeom(eyeStyle = 'standard', side = 1) {
  const isEpi = eyeStyle === 'epicanthic';
  return buildGridShellGeom(20, 10, (s, t) => {
    const u = (s - 0.5) * 2.0; // -1..+1 inner->outer corner
    const angX = u * (isEpi ? 1.05 : 0.98);
    const phiRim = evalAlmondRimPhi(u, true, eyeStyle, side);
    const phi = phiRim + t * (1.26 - phiRim); // sweeps cleanly upward into orbital brow bone
    const uFromInner = side > 0 ? u : -u;
    const epiFullness = isEpi ? (0.0019 * Math.sin(t * Math.PI) * (0.55 + 0.65 * Math.max(0, -uFromInner))) : 0;
    const r = 0.01665 + (1.0 - t) * 0.0005 + epiFullness;
    return {
      x: Math.sin(angX) * Math.cos(phi) * r * (isEpi ? 1.22 : 1.13),
      y: Math.sin(phi) * r,
      z: Math.cos(angX) * Math.cos(phi) * r
    };
  });
}

// UNIFIED LUSH LASHLINE & SLEEK CAT-EYE LINER RIBBON (FUSED DIRECTLY TO UPPER LID RIM — 0.0mm MISMATCH!)
function buildEyelidArcGeom(eyeStyle = 'standard', side = 1) {
  const isEpi = eyeStyle === 'epicanthic';
  return buildGridShellGeom(22, 6, (s, t) => {
    const u = (s - 0.5) * 2.0;
    const angX = u * (isEpi ? 1.06 : 1.03);
    const phiRim = evalAlmondRimPhi(u, true, eyeStyle, side);
    const bandW = (isEpi ? 0.125 : 0.145) + 0.085 * Math.pow(Math.abs(u), 1.4);
    const phi = (phiRim - 0.028) + t * bandW;
    // Delicate curled mascara lash sweep seamlessly hugging upper lid rim
    const lashCurl = (1.0 - t) * (0.0014 + 0.0013 * Math.pow(Math.abs(u), 1.4));
    const r = 0.01715 + lashCurl;
    return {
      x: Math.sin(angX) * Math.cos(phi) * r * (isEpi ? 1.18 : 1.13),
      y: Math.sin(phi) * r + (1.0 - t) * Math.pow(Math.abs(u), 2.0) * 0.0015,
      z: Math.cos(angX) * Math.cos(phi) * r
    };
  });
}

// UNIFIED LOWER FLESH EYELID CUSHION (MEETS UPPER LID AT EXACT SAME INNER & OUTER CANTHUS CORNERS!)
function buildLowerEyelidGeom(eyeStyle = 'standard', side = 1) {
  const isEpi = eyeStyle === 'epicanthic';
  return buildGridShellGeom(20, 8, (s, t) => {
    const u = (s - 0.5) * 2.0;
    const angX = u * (isEpi ? 1.02 : 0.98);
    const phiRim = evalAlmondRimPhi(u, false, eyeStyle, side);
    const phi = -1.14 + t * (phiRim - (-1.14)); // Bottom->Top for outward +Z normals!
    const r = 0.01655 + t * 0.00045;
    return {
      x: Math.sin(angX) * Math.cos(phi) * r * (isEpi ? 1.18 : 1.13),
      y: Math.sin(phi) * r,
      z: Math.cos(angX) * Math.cos(phi) * r
    };
  });
}

// ULTRA-REFINED OVERSIZED TOP-MODEL 3D WISPY MINK EYELASH FAN (27 LAYERED FEATHERED CAT-EYE UPPER LASHES + 13 DAINTY LOWER LASHES!)
// Alternating dramatic wispy editorial peaks + lush volume base hairs with needle-fine tapered tips & silky D-curl!
// Mounted directly on the exact same upper/lower eyelid pivot so lashes blink & emote in 100% locked sync!
function buildTopModelLashFanGeom(side = 1, { lower = false, eyeStyle = 'standard' } = {}) {
  const pos = [];
  const norm = [];
  const uv = [];
  const idx = [];
  const isEpi = eyeStyle === 'epicanthic';
  const count = lower ? 13 : 27;
  const segs = lower ? 5 : 7;

  for (let i = 0; i < count; i++) {
    const frac = i / (count - 1); // 0 = inner corner -> 1 = outer temple wing
    const uLocal = -0.88 + frac * 1.92; // inner(-0.88) -> sweeping outer cat-eye wing(+1.04)
    const u = side > 0 ? uLocal : -uLocal;
    const angX = u * (isEpi ? 1.04 : 1.00);
    const phiRim = evalAlmondRimPhi(u, !lower, eyeStyle, side);
    const r0 = lower ? 0.01685 : 0.01730;
    const bx = Math.sin(angX) * Math.cos(phiRim) * r0 * (isEpi ? 1.18 : 1.13);
    const by = Math.sin(phiRim) * r0 + (lower ? -0.00045 : 0.00028);
    const bz = Math.cos(angX) * Math.cos(phiRim) * r0;

    // Multi-layered couture wispy mink length curve:
    // Every 3rd hair is a dramatic editorial wispy peak (+26% longer!) framing plush dense mid-volume lashes!
    const isPeak = !lower && (i % 3 === 1 || i >= count - 4);
    const wispBoost = lower ? (i % 2 === 0 ? 1.08 : 0.86) : (isPeak ? 1.24 : (i % 2 === 0 ? 0.98 : 0.84));
    const microVar = Math.sin(i * 2.37) * 0.06;

    // Realistic human model lash proportions (refined & authentic — eliminates giant identical anime-doll lash wings!)
    const baseLen = lower
      ? (0.0028 + Math.pow(frac, 1.25) * 0.0022)
      : (0.0052 + Math.sin(frac * Math.PI * 0.74) * 0.0058 + Math.pow(frac, 1.65) * 0.0062);
    const len = baseLen * wispBoost;

    // Ultra-refined slender silky lash roots tapering to razor-fine 0.04mm feathered tips (ZERO chunky paddles!)
    const baseW = lower
      ? (0.00056 + frac * 0.00018)
      : ((isPeak ? 0.00116 : 0.00096) + Math.pow(frac, 1.3) * 0.00034);
    const flareOut = side * (lower ? (0.24 + frac * 0.46) : (0.08 + Math.pow(frac, 1.18) * 0.88 + microVar));
    const curlUp = lower ? (-0.54 + microVar * 0.4) : (0.58 + Math.pow(frac, 1.05) * 0.64 + (isPeak ? 0.14 : -0.05) + microVar);

    const baseIdx = pos.length / 3;
    for (let k = 0; k <= segs; k++) {
      const t = k / segs;
      // Needle-fine smooth exponential taper from root to wispy feathered tip!
      const w = baseW * Math.pow(1.0 - t, 1.55) + 0.000045;
      // Silky couture D-curl: sweeps forward from lid, fans gracefully toward temple, and curls skyward at tips!
      const sweepFwd = Math.sin(t * Math.PI * 0.58) * len * (lower ? 0.72 : 0.74);
      const sweepY = (lower ? (-t * 0.58 - t * t * 0.42) : (t * 0.24 + Math.pow(t, 1.85) * curlUp)) * len;
      const sweepX = flareOut * Math.pow(t, 1.12) * len * 0.76;
      const cx = bx + sweepX;
      const cy = by + sweepY;
      const cz = bz + sweepFwd;
      // Subtle sculpted 3D bevel cross-section so ultra-fine lashes catch rim highlights from EVERY angle!
      pos.push(cx - w, cy, cz, cx + w, cy + w * 0.18, cz + w * 0.30);
      const nx = flareOut * 0.35;
      const ny = lower ? -0.58 : 0.76;
      const nz = 0.64;
      norm.push(nx, ny, nz, nx, ny, nz);
      uv.push(0, t, 1, t);
    }
    for (let k = 0; k < segs; k++) {
      const a = baseIdx + k * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      idx.push(a, c, b, b, c, d);
    }
  }
  return { pos, norm, uv, idx };
}

// SUBTLE NATURAL MASCULINE LASHLINE (ZERO CAT-EYE WING, ZERO FLARED MASCARA CURL!)
function buildMaleEyelidArcGeom(eyeStyle = 'standard', side = 1) {
  const isEpi = eyeStyle === 'epicanthic';
  return buildGridShellGeom(18, 4, (s, t) => {
    const u = (s - 0.5) * 2.0;
    const angX = u * (isEpi ? 1.00 : 0.96);
    const phiRim = evalAlmondRimPhi(u, true, eyeStyle, side);
    const bandW = 0.068;
    const phi = (phiRim - 0.015) + t * bandW;
    const r = 0.01685;
    return {
      x: Math.sin(angX) * Math.cos(phi) * r * (isEpi ? 1.18 : 1.13),
      y: Math.sin(phi) * r,
      z: Math.cos(angX) * Math.cos(phi) * r
    };
  });
}

// SCULPTED 3D ANIMATED EYEBROW ARCH (HIGH ARCHED MENA/SOUTH ASIAN, STRAIGHT EAST ASIAN, STANDARD, & HEAVY MASCULINE!)
function buildSculptedBrowGeom({ feminine = true, style = 'standard' } = {}) {
  return buildLoftGeom(6, 14, (theta, _u, v) => {
    const t = v - 0.5; // -0.5..+0.5
    const widthMul = style === 'arched' ? 1.10 : style === 'straight' ? 0.98 : 1.0;
    const x = t * (feminine ? 0.041 : 0.046) * widthMul;
    const archH = !feminine ? 0.0016 : style === 'arched' ? 0.0082 : style === 'straight' ? 0.0020 : 0.0046;
    const arch = Math.cos((t - (style === 'arched' ? 0.08 : 0.0)) * Math.PI) * archH;
    const taper = Math.max(feminine ? (style === 'arched' ? 0.24 : 0.18) : 0.42, Math.cos(t * Math.PI * (feminine ? 0.92 : 0.78)));
    const ry = (feminine ? 0.0022 : 0.0038) * taper;
    const rz = (feminine ? 0.0019 : 0.0032) * taper;
    const zCurve = -t * t * 0.020;
    return { x, y: arch + Math.sin(theta) * ry, z: zCurve + Math.cos(theta) * rz };
  }, { autoOutward: false });
}

// =========================================================================
// REAL CONTINUOUS CLOSED-CORNER 3D HUMAN MOUTH (ZERO MISSING SIDE CORNERS,
// ZERO PROTRUDING DUCK-BEAK, SMOOTH FACIAL WRAP & HERITAGE-AUTHENTIC LIP FULLNESS & WIDTH!)
// =========================================================================
function buildUnifiedMouthGeom({
  openCenter = 0.06,
  openLeft = 0.0,
  openRight = 0.0,
  widthPout = 0.0,
  lipFull = 1.0,
  lipEvert = 0.25,
  mouthWidth = 1.0,
  smile = 0.08,
  feminine = true
} = {}) {
  const segU = 40; // closed ring around mouth aperture (0..2pi)
  const segV = 12; // cross-section from inner moist mucosa -> vermilion pillow -> outer skin border
  const pos = [];
  const uv = [];
  const idx = [];

  const effWidth = Math.max(-0.85, Math.min(1.0, widthPout + smile * 0.55));
  const baseW = (feminine ? 0.0276 : 0.0308) * Math.max(0.80, Math.min(1.26, mouthWidth));
  const halfW = (baseW + effWidth * 0.0052 - openCenter * 0.0028) * (1.0 + (Math.max(0, openLeft) + Math.max(0, openRight)) * 0.07);
  const poutZ = Math.max(0, -effWidth) * (feminine ? 0.0032 : 0.0014);

  for (let r = 0; r <= segV; r++) {
    const v = r / segV; // 0..0.18 inner mucosa, 0.18..0.78 plush vermilion pillow, 0.78..1.0 anchored root skirt embedded cleanly inside face skin!
    const isSkirt = v > 0.78;
    const bodyV = isSkirt ? 1.0 : (v / 0.78);
    const psi = bodyV * Math.PI;
    const sinV = Math.sin(psi);
    const cosV = Math.cos(psi);
    const skirtT = isSkirt ? (v - 0.78) / 0.22 : 0.0;
    for (let s = 0; s <= segU; s++) {
      const u = s / segU;
      const phi = u * Math.PI * 2;
      const cP = Math.cos(phi); // +1 = right corner, -1 = left corner
      const sP = Math.sin(phi); // +1 = upper lip center, -1 = lower lip center
      const absS = Math.abs(sP);

      // Independent per-zone opening weights (strictly 0 at phi = 0 & phi = pi so corners stay 100% SEALED!)
      const wCenter = Math.pow(absS, 1.32);
      const wLeft = Math.max(0, -cP);
      const wRight = Math.max(0, cP);
      const sideOpenL = Math.max(0, openLeft) * wLeft * Math.pow(absS, 0.72);
      const sideOpenR = Math.max(0, openRight) * wRight * Math.pow(absS, 0.72);
      const cornerLift = (smile * 0.0040 + openLeft * 0.0040 * wLeft * wLeft + openRight * 0.0040 * wRight * wRight) * (1.0 - absS * 0.68);

      const xBase = cP * halfW;
      // Inner lip aperture boundary (upper & lower meet seamlessly at BOTH corners — closed slit when openCenter<=0.04!)
      const effOpenC = openCenter > 0.045 ? (openCenter - 0.045) / 0.955 : 0.0;
      const yAper = sP >= 0
        ? (0.0001 + effOpenC * 0.0052 * wCenter + sideOpenL * 0.0056 + sideOpenR * 0.0056) + cornerLift
        : -(0.0001 + effOpenC * 0.0220 * wCenter + sideOpenL * 0.0135 + sideOpenR * 0.0135) + cornerLift;

      // Sculpted Cupid's bow (feminine) vs firmer, straighter, broader masculine lips!
      const bow = sP >= 0
        ? (feminine
          ? (1.0 - 0.25 * gauss(cP, 0.0, 0.14) + 0.22 * gauss(Math.abs(cP), 0.26, 0.17))
          : (1.0 - 0.10 * gauss(cP, 0.0, 0.16) + 0.08 * gauss(Math.abs(cP), 0.28, 0.20)))
        : (1.0 + (feminine ? 0.16 : 0.06) * gauss(cP, 0.0, 0.38));
      const cornerTaper = 0.20 + 0.80 * Math.pow(absS, feminine ? 0.56 : 0.46);
      const evBoost = 1.0 + Math.max(0, lipEvert) * 0.28;
      const lipThickY = (feminine ? (sP >= 0 ? 0.0058 : 0.0072) : (sP >= 0 ? 0.0033 : 0.0043)) * lipFull * bow * cornerTaper * (0.94 + Math.max(0, lipEvert) * 0.14);
      const lipThickX = (feminine ? 0.0040 : 0.0030) * lipFull * (0.45 + 0.55 * (1.0 - absS));
      const lipDepthZ = (feminine ? (sP >= 0 ? 0.0056 : 0.0060) : (sP >= 0 ? 0.0030 : 0.0033)) * lipFull * evBoost * (0.34 + 0.66 * cornerTaper) + poutZ;

      // Smooth radial sweep + anchored root skirt plunging 10.5mm into the face mesh (ZERO floating lips or side-profile air gap!)
      const radialT = (1.0 - cosV) * 0.5; // 0 inside mouth -> 1 at vermilion outer border
      const evertRoll = Math.sin(radialT * Math.PI) * Math.max(0, lipEvert) * 0.0034 * Math.pow(absS, 0.68);
      const x = xBase + cP * lipThickX * radialT * (1.0 - skirtT * 0.14);
      const y = yAper + sP * (lipThickY * radialT + evertRoll * 0.30) * (1.0 - skirtT * 0.10);
      // Exact 3D facial surface curvature in BOTH X (cheek wrap) AND Y (maxillary-to-chin slope) so lips seat 100% flush from dead-on 90° side profile!
      const faceCurveZ = Math.cos(Math.min(1.08, Math.abs(x) / 0.044) * Math.PI * 0.5) * 0.0142 + y * 0.34;
      const innerTuck = Math.pow(1.0 - radialT, 1.35) * 0.0085;
      const outerSkirtEmbed = skirtT * skirtT * 0.0108 + radialT * 0.0014;
      const zPillow = sinV * lipDepthZ + evertRoll - innerTuck - outerSkirtEmbed;
      const z = faceCurveZ + zPillow;

      pos.push(x, y, z);
      uv.push(u, v);
    }
  }

  const stride = segU + 1;
  for (let r = 0; r < segV; r++) {
    for (let s = 0; s < segU; s++) {
      const a = r * stride + s;
      const b = a + 1;
      const c = (r + 1) * stride + s;
      const d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
  }
  const norm = computeSmoothNormals(pos, idx);
  return { pos, norm, uv, idx };
}

// Legacy compatibility wrapper (kept minimal)
function buildSculptedLipGeom({ upper = true } = {}) {
  return buildUnifiedMouthGeom({ openCenter: 0.05, lipFull: upper ? 1.0 : 1.05 });
}

// CRISP POINTED METALLIC CHROME SPIKE CONE (SEATS FLUSH INTO LEATHER ALT CHOKER — ZERO FLOATING CYLINDERS!)
function buildSpikeConeGeom(radius = 0.0052, height = 0.0165) {
  return buildLoftGeom(8, 12, (theta, _u, v) => {
    const r = radius * Math.max(0.02, 1.0 - v);
    const y = v * height;
    return { x: Math.sin(theta) * r, y, z: Math.cos(theta) * r };
  }, { capBottom: true, capTop: false });
}

// SCULPTED 3D ARCHED TEETH ROW (PROPORTIONAL TO FULLER MODEL MOUTH!)
function buildTeethArchGeom() {
  return buildLoftGeom(6, 14, (theta, _u, v) => {
    const ang = (v - 0.5) * Math.PI * 0.85;
    const r = 0.0245;
    const x = Math.sin(ang) * r * 0.94;
    const z = Math.cos(ang) * r * 0.58;
    const toothSeg = 1.0 + 0.04 * Math.cos(v * Math.PI * 16);
    const y = Math.sin(theta) * 0.0040 * toothSeg;
    const dz = Math.cos(theta) * 0.0026;
    return { x, y, z: z + dz };
  }, { autoOutward: false });
}

// SCULPTED 3D PINK TONGUE (VISIBLE INSIDE OPEN MOUTH DURING SPEECH / SURPRISE / LAUGH!)
function buildTongueGeom() {
  return buildLoftGeom(10, 14, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const z = -0.008 + v * 0.026;
    const w = 0.0142 * Math.sin(Math.pow(v, 0.65) * Math.PI * 0.92 + 0.15);
    const h = 0.0048 * (1 - 0.42 * v);
    const groove = cosT > 0 ? -0.0014 * (1 - sinT * sinT) : 0;
    return { x: sinT * w, y: cosT * h + groove, z };
  });
}

// EXPRESSIVE EXTENDED 3D TONGUE (BROAD, PLUSH, U-ROUNDED TIP CURVING NATURALLY OVER LOWER LIP — ZERO POINTY TRIANGLE!)
function buildTongueExtendedGeom() {
  return buildLoftGeom(22, 22, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    // Broad soft anatomical silhouette: full width along body (v=0..0.66), then smooth semicircular U-rounded tip (v=0.66..1.0)!
    const tipT = v > 0.66 ? Math.min(0.995, (v - 0.66) / 0.34) : 0;
    const tipRound = Math.sqrt(Math.max(0.012, 1.0 - tipT * tipT));
    const rootEase = v < 0.12 ? (0.82 + 0.18 * Math.sin((v / 0.12) * Math.PI * 0.5)) : 1.0;
    const bodyTaper = 1.0 - 0.08 * Math.min(1.0, v / 0.66);
    const w = 0.0152 * rootEase * bodyTaper * tipRound;
    // Cushioned fleshy height (stays softly plump out to the rounded U-tip!)
    const h = 0.0058 * (1.0 - 0.28 * v) * Math.pow(tipRound, 0.42);
    // Organic forward reach + graceful downward curve resting softly over the lower lip
    const z = -0.008 + v * 0.038 - Math.pow(v, 2.4) * 0.004;
    const yArc = -Math.pow(Math.max(0, v - 0.16) / 0.84, 1.65) * 0.0175;
    // Subtle anatomical median dorsal groove down the center of the tongue
    const groove = cosT > 0 ? -0.0019 * Math.pow(1 - sinT * sinT, 2.0) * Math.sin(Math.min(1, v * 1.08) * Math.PI) : 0;
    return { x: sinT * w, y: yArc + cosT * h + groove, z };
  });
}

// BUTTER-SMOOTH 72-SEGMENT PER-BUILD DOUBLE-SIDED LINED SKIRT (ZERO HIP/GLUTE CLIPPING ON ANY BUILD,
// ZERO SAWTOOTH PLEATS, ZERO FLAT WAIST CAP, REAL ROLLED HEM + DARKER INNER SILK LINING!)
function buildSkirtGeom({ length = 0.42, topRx = 0.145, topRz = 0.105, botRx = 0.255, botRz = 0.205, pleats = 10, ruffle = 0.012, hourglassHug = true, bodyMorph = null } = {}) {
  const waistY = 0.258;
  const torsoH = 0.65;
  const evalSkirtPt = (theta, tLen, inset = 0.0) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const y = -tLen * length;
    const flare = Math.pow(tLen, 0.80);
    // Smooth organic silk/velvet drape folds (6-7 radial segments per wave — ZERO jagged triangular zigzags!)
    const softWave = pleats > 0
      ? (Math.sin(theta * pleats) * 0.72 + Math.sin(theta * (pleats * 0.5) + 0.9) * 0.28) * ruffle * flare
      : 0;
    const hemLift = pleats > 0 ? Math.cos(theta * pleats) * ruffle * 0.22 * tLen * tLen : 0;

    // Fit upper waist & hip section directly over the character's exact build anatomy (+26mm clearance -> ZERO glute/brief clipping!)
    const yTorso = waistY + y;
    const vT = Math.max(0.0, Math.min(0.42, yTorso / torsoH));
    const hipPt = evalTorsoSurfacePt(theta, vT, {
      feminine: true,
      inflate: Math.max(0.016, 0.026 - inset),
      bodyMorph,
      height: torsoH
    });
    const hipFitW = Math.max(0.0, 1.0 - Math.min(1.0, tLen / 0.42));
    const smoothFit = hipFitW * hipFitW * (3.0 - 2.0 * hipFitW);

    const bHip = bodyMorph?.hipScale || 1.0;
    const bGlute = bodyMorph?.gluteScale || 1.0;
    const hipHug = hourglassHug ? gauss(tLen, 0.22, 0.16) * 0.032 * bHip : 0;
    const rxFlare = Math.max(0.07, topRx * bHip + hipHug + (botRx * (0.65 + 0.35 * bHip) - topRx * bHip) * flare + softWave - inset);
    const rzFlare = Math.max(0.07, topRz * bGlute + hipHug * 0.90 + (botRz * (0.65 + 0.35 * bGlute) - topRz * bGlute) * flare + softWave - inset);
    const xF = sinT * rxFlare;
    const zF = cosT * rzFlare;
    // Guarantee skirt NEVER shrinks inside hipPt across the hip band!
    const xOut = hipPt.x * smoothFit + xF * (1 - smoothFit);
    const zOut = (hipPt.z - 0.003) * smoothFit + zF * (1 - smoothFit);
    const outX = Math.abs(xOut) < Math.abs(hipPt.x) && yTorso >= -0.02 ? hipPt.x : xOut;
    const outZ = (cosT < 0 ? Math.min(zOut, hipPt.z - 0.002) : Math.max(zOut, hipPt.z + 0.002));
    return { x: outX, y: y + hemLift, z: yTorso >= -0.02 ? outZ : zOut };
  };

  return buildLoftGeom(32, 72, (theta, _u, vRaw) => {
    if (vRaw <= 0.70) {
      const tLen = vRaw / 0.70;
      const pt = evalSkirtPt(theta, tLen, 0.0);
      pt.uvV = 1.0 - tLen; // 1.0 at waist -> 0.0 at hem
      return pt;
    }
    if (vRaw <= 0.76) {
      // Smooth rounded 3D folded bottom couture hem!
      const tHem = (vRaw - 0.70) / 0.06;
      const ang = tHem * Math.PI;
      const pt = evalSkirtPt(theta, 1.0, (1 - Math.cos(ang)) * 0.0032);
      pt.y -= Math.sin(ang) * 0.0032;
      pt.uvV = 0.0;
      return pt;
    }
    // Tailored inner silk lining returning from hem up toward waist (OPEN WAIST — never plugs underside!)
    const tBack = (vRaw - 0.76) / 0.24;
    const tLen = 1.0 - tBack * 0.94;
    const pt = evalSkirtPt(theta, tLen, 0.0064);
    pt.uvV = 1.0 - tLen;
    return pt;
  }, { capBottom: false, capTop: false });
}

// CURVE-HUGGING STRETCH-KNIT DOUBLE-SIDED HOURGLASS BODYCON / PENCIL SKIRT (SLEEK STRETCHY FIT — ZERO RIGID LAMPSHADE!)
function buildBodyconMiniGeom({ length = 0.36, curveScale = 1.0, bodyMorph = null } = {}) {
  const waistY = 0.258;
  const torsoH = 0.65;
  const vPeak = 0.155; // Fullest rounded hip & glute peak — sleek jersey fit hugs curves cleanly & tapers smoothly onto thighs!
  const evalBodyconPt = (theta, tLen, inset = 0.0) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const yLocal = -tLen * length;
    const yTorso = waistY + yLocal;
    const ruche = Math.sin(tLen * Math.PI * 16) * 0.0004;
    const effInf = Math.max(0.010, 0.016 + ruche - inset);
    const peakPt = evalTorsoSurfacePt(theta, vPeak, {
      feminine: true,
      inflate: effInf,
      curveScale,
      bodyMorph,
      height: torsoH
    });
    if (yTorso >= vPeak * torsoH) {
      const vT = Math.min(0.42, yTorso / torsoH);
      const pt = evalTorsoSurfacePt(theta, vT, {
        feminine: true,
        inflate: effInf,
        curveScale,
        bodyMorph,
        height: torsoH
      });
      return { x: pt.x, y: yLocal, z: pt.z };
    }
    // Below fullest glute/hip apex: sleek natural stretch-fabric curve hugging under rounded glutes onto thighs (ZERO bulky barrel!)
    const drop = Math.min(1.0, (vPeak * torsoH - yTorso) / Math.max(0.10, length - waistY + vPeak * torsoH));
    const bHip = bodyMorph?.hipScale || 1.0;
    const minSideX = (0.092 * (0.50 + 0.50 * bHip) + 0.106 * (bodyMorph?.limbScale || 1.0) - inset) * Math.abs(sinT);
    const xRaw = peakPt.x * (1.0 - 0.12 * drop);
    const xOut = Math.abs(xRaw) < minSideX ? Math.sign(sinT) * minSideX : xRaw;
    const zTaper = cosT < 0 ? (1.0 - 0.14 * Math.pow(drop, 0.85)) : (1.0 - 0.10 * drop);
    const zOut = peakPt.z * zTaper + (cosT >= 0 ? 0.004 * drop : -0.003 * drop);
    return { x: xOut, y: yLocal, z: zOut };
  };

  return buildLoftGeom(38, 64, (theta, _u, vRaw) => {
    if (vRaw <= 0.76) {
      const tLen = vRaw / 0.76;
      const pt = evalBodyconPt(theta, tLen, 0.0);
      pt.uvV = 1.0 - tLen;
      return pt;
    }
    if (vRaw <= 0.82) {
      const tHem = (vRaw - 0.76) / 0.06;
      const ang = tHem * Math.PI;
      const pt = evalBodyconPt(theta, 1.0, (1 - Math.cos(ang)) * 0.0030);
      pt.y -= Math.sin(ang) * 0.0028;
      pt.uvV = 0.0;
      return pt;
    }
    const tBack = (vRaw - 0.82) / 0.18;
    const tLen = 1.0 - tBack * 0.86;
    const pt = evalBodyconPt(theta, tLen, 0.0060);
    pt.uvV = 1.0 - tLen;
    return pt;
  }, { capBottom: false, capTop: false });
}

// SCULPTED 3D GLAM COWBOY HAT (CURVED WESTERN BRIM + INDENTED TEARDROP CROWN!)
function buildCowboyHatGeom() {
  return buildLoftGeom(24, 36, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    if (v <= 0.45) {
      // Sweeping curved western brim (curls stylishly UP on left/right sides, dips gently front/back!)
      const tb = v / 0.45; // 0 = outer brim edge -> 1 = hatband base
      const r = 0.215 - tb * 0.110;
      const sideCurl = Math.pow(Math.abs(sinT), 1.6) * (1.0 - tb) * 0.044;
      const frontDip = Math.pow(Math.abs(cosT), 2.0) * (1.0 - tb) * -0.014;
      return { x: sinT * r * 0.96, y: sideCurl + frontDip, z: cosT * r * 1.12 };
    }
    // Contoured pinched western crown with center crease!
    const tc = (v - 0.45) / 0.55; // 0 = hatband -> 1 = crown top
    const r = (0.105 - tc * 0.022) * Math.max(0.05, Math.cos(Math.pow(tc, 3.2) * Math.PI * 0.5));
    const frontPinch = cosT > 0 ? Math.pow(Math.abs(sinT), 1.2) * tc * 0.014 : 0;
    const topCrease = tc > 0.72 ? -gauss(Math.abs(sinT), 0.0, 0.34) * (tc - 0.72) * 0.055 : 0;
    const y = Math.sin(tc * Math.PI * 0.5) * 0.095 + topCrease;
    return { x: sinT * Math.max(0.008, r * 0.94 - frontPinch), y, z: cosT * r * 1.10 };
  }, { capBottom: false, capTop: true });
}

// SCULPTED 3D CLASSIC GENTLEMAN FEDORA HAT (CRISP SNAP BRIM + PINCHED CROWN!)
function buildMaleFedoraGeom() {
  return buildLoftGeom(24, 36, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    if (v <= 0.42) {
      const tb = v / 0.42;
      const r = 0.186 - tb * 0.078;
      // Classic gentleman snap-brim: dips slightly at front (+Z), tilts sleekly up at rear (-Z)!
      const brimTilt = -cosT * (1.0 - tb) * 0.018;
      return { x: sinT * r * 0.96, y: brimTilt, z: cosT * r * 1.12 };
    }
    const tc = (v - 0.42) / 0.58;
    const r = (0.108 - tc * 0.020) * Math.max(0.05, Math.cos(Math.pow(tc, 3.0) * Math.PI * 0.5));
    const frontPinch = cosT > 0 ? Math.pow(Math.abs(sinT), 1.3) * tc * 0.016 : 0;
    const centerDent = tc > 0.70 ? -gauss(Math.abs(sinT), 0.0, 0.30) * (tc - 0.70) * 0.058 : 0;
    const y = Math.sin(tc * Math.PI * 0.5) * 0.098 + centerDent;
    return { x: sinT * Math.max(0.008, r * 0.96 - frontPinch), y, z: cosT * r * 1.10 };
  }, { capBottom: false, capTop: true });
}

// SCULPTED 3D SAVILE ROW SILK NECKTIE (WINDSOR KNOT + TAPERED SILK BLADE HUGGING MALE CHEST!)
function buildMaleNecktieGeom() {
  return buildLoftGeom(20, 12, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    // v: 0 = Windsor knot at collar -> 0.84 = widest blade -> 1.0 = sharp pointed tip at belt!
    const y = -v * 0.365;
    let halfW;
    let thick;
    if (v < 0.11) {
      const tk = v / 0.11;
      halfW = 0.022 - tk * 0.008;
      thick = 0.013 - tk * 0.006;
    } else if (v < 0.86) {
      const tb = (v - 0.11) / 0.75;
      halfW = 0.014 + tb * 0.022;
      thick = 0.0065;
    } else {
      const tp = (v - 0.86) / 0.14;
      halfW = Math.max(0.0018, 0.036 * (1.0 - tp));
      thick = 0.0055 * (1.0 - tp * 0.45);
    }
    // Curves gently outward over muscular pectorals & settles smoothly down to waist!
    const chestDrapeZ = Math.sin(Math.min(1.0, v * 1.45) * Math.PI) * 0.026 - v * 0.018;
    return { x: sinT * halfW, y, z: cosT * thick + chestDrapeZ };
  }, { capBottom: true, capTop: true });
}

// SCULPTED 3D COSPLAY NEKO CAT EAR (CURVED PLUSH TRIANGULAR EAR!)
function buildCatEarGeom() {
  return buildLoftGeom(12, 16, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const taper = Math.max(0.06, Math.pow(1.0 - v, 0.92));
    const rx = 0.032 * taper;
    const rz = 0.016 * taper;
    const y = v * 0.068;
    const cupBack = cosT > 0 ? -0.006 * Math.sin(v * Math.PI) * cosT : 0;
    return { x: sinT * rx, y, z: cosT * rz + cupBack };
  }, { capBottom: true, capTop: true });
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

// =========================================================================
// SCULPTED 3D ARCHED HUMAN HIGH-HEEL FOOT + LOUBOUTIN-STYLE STILETTO PUMP SUITE!
// All foot-space coordinates share exact ankle pivot (0, 0, 0) & floor contact plane (y = -0.118)!
// ZERO calf stump poking down, ZERO floating ski shoe, 100% seamless ankle -> arched instep -> stiletto!
// =========================================================================
function evalArchedFootSpine(v) {
  // v: 0 = posterior heel cup (z = -0.036), 0.18 = directly beneath ankle (z = 0.000),
  // 0.72 = ball of foot resting flush on sole (z = +0.106), 1.0 = delicate rounded toe tips (z = +0.162)!
  const z = -0.036 + v * 0.198;
  const archT = Math.min(1.0, v / 0.70);
  const sArch = archT * archT * (3.0 - 2.0 * archT);
  const ySole = -0.024 - 0.086 * sArch; // -0.024 at heel -> -0.110 at forefoot/ball (nested cleanly inside y = -0.118 sole!)
  // Sensual curved dorsal instep: connects cleanly into ankle (+0.024 at v=0.18) & slopes smoothly into toebox (-0.098 at v=1)!
  const ankleRise = gauss(v, 0.17, 0.13) * 0.056;
  const instepSlope = (1.0 - sArch) * 0.022;
  const toeThin = 0.012 + 0.018 * (1.0 - Math.pow(v, 1.55));
  const yTop = ySole + toeThin + ankleRise + instepSlope * (v > 0.14 ? 1.0 : 0.4);
  const halfW = (0.023 + 0.006 * gauss(v, 0.17, 0.14) - 0.003 * gauss(v, 0.44, 0.12) + 0.010 * gauss(v, 0.73, 0.14))
    * (1.0 - 0.68 * Math.pow(Math.max(0, (v - 0.74) / 0.26), 1.85));
  return { z, ySole, yTop, halfW: Math.max(0.006, halfW) };
}

function buildArchedHeelFootGeom() {
  return buildLoftGeom(24, 20, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const sp = evalArchedFootSpine(v);
    // Smooth rounded heel at v=0 & delicate tapered toes at v=1
    const endT = (v < 0.07 ? Math.sin((v / 0.07) * Math.PI * 0.5) : 1.0)
      * (v > 0.93 ? Math.sin(((1.0 - v) / 0.07) * Math.PI * 0.5) : 1.0);
    const effW = sp.halfW * (0.28 + 0.72 * endT);
    const midY = (sp.yTop + sp.ySole) * 0.5;
    const radY = Math.max(0.005, (sp.yTop - sp.ySole) * 0.5) * (0.35 + 0.65 * endT);
    // Slightly fuller dorsal tendon ridge & softer flat plantar ball under forefoot!
    const yOff = cosT >= 0 ? Math.pow(cosT, 0.85) * radY : -Math.pow(-cosT, 0.92) * radY;
    return { x: sinT * effW, y: midY + yOff, z: sp.z };
  }, { capBottom: true, capTop: true });
}

// 1. SEXY LOW-CUT POINTED-TOE STILETTO VAMP (LOUBOUTIN SO KATE TOE-CLEAVAGE CUT!)
function buildStilettoPumpGeom() {
  return buildLoftGeom(18, 22, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    // Encloses forefoot & elongated pointed fashion toebox (z = +0.068 .. +0.194), floor sole at y = -0.118!
    const z = 0.066 + v * 0.128;
    // Sleek curved almond vamp throat opening at rear (v = 0..0.28) exposing sensual bare arched instep!
    const throatDip = v < 0.28 ? Math.pow(1.0 - v / 0.28, 1.5) * 0.015 * Math.pow(Math.max(0, cosT), 1.6) : 0;
    const archRise = v < 0.25 ? Math.pow(1.0 - v / 0.25, 1.6) * 0.016 : 0;
    const yBot = -0.117 + archRise;
    // Narrow razor-chic pointed fashion toebox (+5mm outside bare toes so skin NEVER pokes out!)
    const halfW = (0.0365 * (0.94 + 0.10 * Math.sin(v * Math.PI * 0.65))) * (1.0 - 0.84 * Math.pow(v, 1.65));
    const topH = Math.max(0.007, 0.044 * (1.0 - 0.68 * Math.pow(v, 1.15)) - throatDip);
    const y = cosT >= 0 ? (yBot + 0.008 + Math.pow(cosT, 0.78) * topH) : (yBot + (1.0 + cosT) * 0.008);
    return { x: sinT * Math.max(0.0045, halfW), y, z };
  }, { capBottom: false, capTop: true });
}

// 2. CONTOURED D'ORSAY STILETTO HEEL COUNTER CUP (HUGS BACK OF HEEL & SWOOPS LOW ALONG ARCH!)
function buildStilettoCounterGeom() {
  return buildLoftGeom(16, 22, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const z = -0.044 + v * 0.088; // wraps seamlessly from posterior heel (-0.044) to mid-arch (+0.044)
    const archDrop = Math.pow(v, 1.35) * 0.046;
    const ySeat = -0.025 - archDrop;
    // High contoured Achilles heel back at v = 0..0.35 swooping sharply DOWN along the sides (classic d'Orsay cut!)
    const backCup = Math.pow(1.0 - v, 1.85) * 0.046;
    const sideFlare = (1.0 - Math.max(0, cosT)) * Math.pow(1.0 - v, 1.35) * 0.012;
    const halfW = (0.0315 * (0.86 + 0.16 * Math.sin(v * Math.PI))) * (1.0 - 0.18 * v);
    const y = cosT >= 0
      ? (ySeat + 0.006 + Math.pow(cosT, 1.2) * (0.005 + backCup * (v < 0.35 ? 1.0 : 0.25)) + sideFlare)
      : (ySeat + (1.0 + cosT) * 0.006);
    return { x: sinT * halfW, y, z };
  }, { capBottom: true, capTop: false });
}

// 3. CONTINUOUS SCULPTED ARCHED RUNWAY SOLE (ICONIC GLOSSY CRIMSON-RED LOUBOUTIN UNDERSIDE!)
function buildStilettoSoleGeom() {
  return buildLoftGeom(24, 14, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    // Continuous sleek arched sole from heel seat (-0.042, y=-0.027) -> hollow arch -> flat ball & pointed toe (+0.194, y=-0.118)!
    const z = -0.042 + v * 0.236;
    const archT = Math.min(1.0, v / 0.62);
    const sArch = archT * archT * (3.0 - 2.0 * archT);
    const yBot = -0.027 - 0.091 * sArch; // lands EXACTLY flush on floor y = -0.118 across entire ball & toe!
    const halfW = (0.026 + 0.011 * gauss(v, 0.64, 0.16) - 0.006 * gauss(v, 0.34, 0.12))
      * (1.0 - 0.84 * Math.pow(Math.max(0, (v - 0.62) / 0.38), 1.65));
    const thick = 0.0065 * (1.0 - 0.30 * Math.pow(v, 2.0));
    const y = yBot + (cosT * 0.5 + 0.5) * thick;
    return { x: sinT * Math.max(0.004, halfW), y, z };
  }, { capBottom: true, capTop: true });
}

// 4. TALL TAPERED 10CM STILETTO HEEL SPIKE (SEAMLESSLY FLARED INTO HEEL CUP -> LANDS FLUSH AT y = -0.118!)
function buildStilettoSpikeGeom() {
  return buildLoftGeom(16, 16, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const y = -0.018 - v * 0.100; // top fused inside heel cup (-0.018) -> bottom tip flush on floor (-0.118)!
    // Dramatic flared luxury stiletto top curving inward to a sleek 9mm runway needle spike!
    const topFlare = Math.pow(1.0 - v, 4.2) * 0.014;
    const rx = 0.0046 + 0.0024 * (1.0 - v) + topFlare * 0.85;
    const rz = 0.0048 + 0.0032 * (1.0 - v) + topFlare * 1.15;
    const zCurve = -0.026 - Math.pow(v, 0.75) * 0.009 + Math.pow(1.0 - v, 3.0) * 0.004;
    return { x: sinT * rx, y, z: zCurve + cosT * rz };
  }, { capBottom: true, capTop: true });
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

// SEXY HIGH-HEEL STILETTO BOOTS (SHARES EXACT ANKLE PIVOT & -0.118 FLOOR PLANE!)
function buildSculptedBootGeom({ tall = true } = {}) {
  return buildLoftGeom(20, 20, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const y = -0.032 + v * (tall ? 0.365 : 0.145);
    const cuffFlare = tall ? 0.007 * gauss(v, 0.96, 0.06) : 0.004 * gauss(v, 0.95, 0.08);
    const calfSwell = tall ? 0.018 * gauss(v, 0.65, 0.22) : 0;
    const anklePinch = 0.006 * gauss(v, 0.20, 0.10);
    const rx = 0.035 + calfSwell - anklePinch + cuffFlare;
    const rz = 0.039 + calfSwell * 1.12 - anklePinch + cuffFlare;
    const zShift = v < 0.20 ? (0.20 - v) * 0.06 : 0;
    return { x: sinT * rx, y, z: cosT * rz + zShift };
  }, { capBottom: true, capTop: false });
}

// SLEEK ANKLE-SEATED DRESS SHOE / PLATFORM SNEAKER (BOTTOM FLUSH AT y = -0.118, ANKLE COLLAR AT y = +0.015!)
function buildSculptedShoeGeom() {
  return buildLoftGeom(16, 18, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const z = -0.052 + v * 0.226;
    const halfW = 0.041 * (0.78 + 0.30 * Math.sin(v * Math.PI * 0.85)) * (1 - 0.42 * Math.pow(v, 2.5));
    const ankleCollar = gauss(v, 0.22, 0.14) * 0.062;
    const topH = 0.068 * (1 - 0.56 * Math.pow(v, 1.30)) + ankleCollar;
    const yBot = -0.118;
    const y = cosT >= 0 ? (yBot + 0.018 + cosT * topH) : (yBot + (1.0 + cosT) * 0.018);
    return { x: sinT * halfW, y, z };
  });
}

// COMPLEX LAYERED HAIR CAP (32 SCULPTED STRAND BUNDLES + PARTING CREASE + WISPY NAPE HAIRLINE!)
function buildHairCapGeom() {
  return buildLoftGeom(28, 46, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const frontLift = Math.pow(Math.max(0, cosT), 1.35) * 0.76;
    const backDrop = cosT < 0 ? Math.pow(-cosT, 1.15) * 0.36 : 0;
    const phiMin = -0.26 + frontLift - backDrop;
    const phi = phiMin + v * (Math.PI * 0.5 - phiMin);
    const cosP = Math.cos(phi);
    const sinP = Math.sin(phi);

    // Sculpted natural side/center parting crease + crown lift + generous upright frontal dome clearance over ALL skull widths/forehead heights!
    const partDip = gauss(sinT - 0.12, 0.0, 0.07) * gauss(v, 0.85, 0.16) * 0.0075;
    const crownVolume = 0.013 * gauss(v, 0.70, 0.24);
    const rBase = 0.110 + crownVolume - partDip;
    const backVol = cosT < 0 ? (-cosT) * 0.026 * (1 - v * 0.26) : 0;
    const edgeHug = 0.88 + 0.12 * Math.min(1.0, v / 0.14);
    const frontDomeCap = cosT > 0 ? gauss(phi, 0.82, 0.42) * Math.pow(cosT, 1.0) * 0.039 * edgeHug : 0;
    const strandRipple = Math.sin(theta * 32 + v * 6) * 0.0024 + Math.cos(theta * 14 - v * 5) * 0.0016;
    const rx = (rBase * 0.96 + strandRipple) * cosP + frontDomeCap * 0.42;
    const rz = (rBase * 1.08 + backVol + strandRipple) * cosP + frontDomeCap;
    const y = 0.132 * sinP + 0.013;
    return { x: sinT * rx, y, z: cosT * rz };
  }, { capBottom: false, capTop: true });
}

// TRUE 3D HELICAL SPIRAL-TWISTED COIL CHIGNON BUN (REPLACES PLAIN SPHERES WITH COMPLEX SCULPTED HAIR COILS!)
function buildTwistedBunGeom() {
  return buildLoftGeom(32, 32, (theta, _u, v) => {
    const phi = (v - 0.5) * Math.PI;
    const cosP = Math.cos(phi);
    const sinP = Math.sin(phi);
    // Helical braided coil ridges spiraling upward around the chignon!
    const coil = 1.0 + 0.14 * Math.sin(theta * 5 + v * Math.PI * 7.5) + 0.07 * Math.cos(theta * 11 - v * 12);
    const r = 0.068 * coil * (0.94 + 0.12 * Math.sin(v * Math.PI));
    return {
      x: Math.sin(theta) * cosP * r,
      y: sinP * 0.056 * (0.95 + 0.08 * Math.sin(theta * 5 + v * 14)),
      z: Math.cos(theta) * cosP * r
    };
  }, { capBottom: true, capTop: true });
}

// TRUE HIGH-FREQUENCY 4C COILY / KINKY NATURAL AFRO CLUSTER MESH (TIGHT ORGANIC 4C COIL TEXTURE — ZERO SMOOTH PASTRY BUN!)
function build4CCoilClusterGeom() {
  return buildLoftGeom(40, 36, (theta, _u, v) => {
    const phi = (v - 0.5) * Math.PI;
    const cosP = Math.cos(phi);
    const sinP = Math.sin(phi);
    // Multi-octave tight 4C kinky-coily surface bumps (dense tactile natural coil puffs!)
    const kink1 = Math.sin(theta * 14 + v * 28.0) * Math.cos(theta * 9 - v * 22.0);
    const kink2 = Math.sin(theta * 23 - v * 41.0 + 1.3) * 0.55;
    const kink3 = Math.cos(theta * 31 + v * 53.0) * 0.35;
    const puff = 1.0 + 0.16 * kink1 + 0.11 * kink2 + 0.07 * kink3;
    const r = 0.064 * puff;
    return {
      x: Math.sin(theta) * cosP * r,
      y: sinP * 0.060 * (1.0 + 0.14 * kink1 + 0.08 * kink2),
      z: Math.cos(theta) * cosP * r
    };
  }, { capBottom: true, capTop: true });
}

// TRUE 3D HOLLYWOOD SPIRAL CORKSCREW / S-WAVE RIBBON CURL LOCK (MULTI-DEPTH VOLUME & SILKY TAPERED TIP — ZERO CAP ARTIFACTS!)
function buildSpiralCurlGeom({ length = 0.44, radius = 0.026, turns = 2.6, width = 0.030, thickness = 0.012 } = {}) {
  return buildLoftGeom(30, 16, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const angle = v * turns * Math.PI * 2;
    const amp = radius * Math.pow(v, 0.72) * (1.0 - 0.35 * v);
    const cx = Math.sin(angle) * amp;
    const cz = Math.cos(angle) * amp - amp * 0.5;
    const taper = Math.sin(Math.pow(v, 0.55) * Math.PI * 0.94 + 0.14) * (1.0 - 0.88 * Math.pow(v, 2.0));
    const flute = 1.0 + 0.16 * Math.sin(theta * 6 + v * 10);
    const w = width * Math.max(0.025, taper) * flute;
    const th = thickness * Math.max(0.025, taper);
    return { x: cx + sinT * w, y: -v * length, z: cz + cosT * th };
  }, { capBottom: true, capTop: false });
}

// ELEGANT PARISIAN VERTICAL FRENCH TWIST UPDO ROLL!
function buildFrenchTwistGeom() {
  return buildLoftGeom(26, 22, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const y = -0.065 + v * 0.185;
    const bulge = Math.sin(v * Math.PI);
    const twistRidge = 1.0 + 0.12 * Math.sin(theta * 4 + v * Math.PI * 5);
    const rx = (0.022 + 0.036 * bulge) * twistRidge;
    const rz = (0.020 + 0.032 * bulge) * twistRidge;
    const sweepX = Math.sin(v * Math.PI) * 0.012;
    return { x: sinT * rx + sweepX, y, z: cosT * rz };
  }, { capBottom: true, capTop: true });
}

function buildHairStrandGeom({ length = 0.44, width = 0.056, thickness = 0.018, waveAmp = 0.022, waveFreq = 7.5, curveBack = -0.032, curlTip = 0.012 } = {}) {
  return buildLoftGeom(24, 18, (theta, _u, v) => {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const taper = Math.sin(Math.pow(v, 0.58) * Math.PI * 0.95 + 0.12) * (1 - 0.90 * Math.pow(v, 2.1));
    const w = width * Math.max(0.02, taper);
    const th = thickness * Math.max(0.025, taper);
    const y = -v * length;
    const zWave = Math.sin(v * waveFreq) * waveAmp * v + v * v * curveBack + Math.pow(v, 3) * curlTip;
    const xWave = Math.cos(v * waveFreq * 0.75) * waveAmp * 0.62 * v;
    return { x: sinT * w + xWave, y, z: cosT * th + zWave };
  }, { capBottom: true, capTop: false });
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
    torsoF: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0, curveScale: 1.00 })),
    torsoFCurvy: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0, curveScale: 1.14 })),
    torsoM: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: false, inflate: 0 })),
    // Realistic French Chantilly Lace Foundation Underwear (Balconette Bra + High-Cut Lace Briefs) snug underneath garments!
    lingerieTopF: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0.0045, clothFolds: 0.0005, vMin: 0.55, vMax: 0.68, neckline: 'lingerie_bra', curveScale: 1.00 })),
    lingerieTopFCurvy: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0.0045, clothFolds: 0.0005, vMin: 0.55, vMax: 0.68, neckline: 'lingerie_bra', curveScale: 1.14 })),
    lingerieBotF: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0.0045, clothFolds: 0.0005, vMin: 0.0, vMax: 0.24, neckline: 'none', curveScale: 1.00 })),
    lingerieBotFCurvy: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0.0045, clothFolds: 0.0005, vMin: 0.0, vMax: 0.24, neckline: 'none', curveScale: 1.14 })),
    topF: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0.011, clothFolds: 0.0018, vMin: 0.06, vMax: 0.88, neckline: 'scoop', curveScale: 1.00 })),
    topFCurvy: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0.011, clothFolds: 0.0018, vMin: 0.06, vMax: 0.88, neckline: 'scoop', curveScale: 1.14 })),
    topPlungeF: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0.011, clothFolds: 0.0018, vMin: 0.06, vMax: 0.88, neckline: 'plunge', curveScale: 1.00 })),
    topPlungeFCurvy: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0.011, clothFolds: 0.0018, vMin: 0.06, vMax: 0.88, neckline: 'plunge', curveScale: 1.14 })),
    topCorsetF: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0.011, clothFolds: 0.0015, vMin: 0.14, vMax: 0.72, neckline: 'corset', curveScale: 1.00 })),
    topCorsetFCurvy: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0.011, clothFolds: 0.0015, vMin: 0.14, vMax: 0.72, neckline: 'corset', curveScale: 1.14 })),
    topM: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: false, inflate: 0.016, clothFolds: 0.0026, vMin: 0.05, vMax: 0.92 })),
    sweaterF: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0.022, clothFolds: 0.0040, vMin: 0.02, vMax: 0.95, curveScale: 1.10 })),
    sweaterM: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: false, inflate: 0.030, clothFolds: 0.0048, vMin: 0.02, vMax: 0.96 })),
    jacketF: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0.020, clothFolds: 0.0024, vMin: 0.24, vMax: 0.89, neckline: 'plunge', curveScale: 1.12 })),
    jacketM: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: false, inflate: 0.028, clothFolds: 0.0036, vMin: 0.12, vMax: 0.93 })),
    buildCache: {},
    headCache: {},
    upperLidFlesh: engine.uploadMesh(buildUpperLidFleshGeom('standard', 1)),
    upperLidFleshEpiL: engine.uploadMesh(buildUpperLidFleshGeom('epicanthic', -1)),
    upperLidFleshEpiR: engine.uploadMesh(buildUpperLidFleshGeom('epicanthic', 1)),
    upperLidFleshLushL: engine.uploadMesh(buildUpperLidFleshGeom('almond_lush', -1)),
    upperLidFleshLushR: engine.uploadMesh(buildUpperLidFleshGeom('almond_lush', 1)),
    upperLidFleshDeepL: engine.uploadMesh(buildUpperLidFleshGeom('deep_almond', -1)),
    upperLidFleshDeepR: engine.uploadMesh(buildUpperLidFleshGeom('deep_almond', 1)),
    eyelid: engine.uploadMesh(buildEyelidArcGeom('standard', 1)),
    eyelidEpiL: engine.uploadMesh(buildEyelidArcGeom('epicanthic', -1)),
    eyelidEpiR: engine.uploadMesh(buildEyelidArcGeom('epicanthic', 1)),
    eyelidLushL: engine.uploadMesh(buildEyelidArcGeom('almond_lush', -1)),
    eyelidLushR: engine.uploadMesh(buildEyelidArcGeom('almond_lush', 1)),
    eyelidDeepL: engine.uploadMesh(buildEyelidArcGeom('deep_almond', -1)),
    eyelidDeepR: engine.uploadMesh(buildEyelidArcGeom('deep_almond', 1)),
    eyelidMale: engine.uploadMesh(buildMaleEyelidArcGeom('standard', 1)),
    eyelidMaleEpiL: engine.uploadMesh(buildMaleEyelidArcGeom('epicanthic', -1)),
    eyelidMaleEpiR: engine.uploadMesh(buildMaleEyelidArcGeom('epicanthic', 1)),
    eyelidLower: engine.uploadMesh(buildLowerEyelidGeom('standard', 1)),
    eyelidLowerEpiL: engine.uploadMesh(buildLowerEyelidGeom('epicanthic', -1)),
    eyelidLowerEpiR: engine.uploadMesh(buildLowerEyelidGeom('epicanthic', 1)),
    eyelidLowerLushL: engine.uploadMesh(buildLowerEyelidGeom('almond_lush', -1)),
    eyelidLowerLushR: engine.uploadMesh(buildLowerEyelidGeom('almond_lush', 1)),
    eyelidLowerDeepL: engine.uploadMesh(buildLowerEyelidGeom('deep_almond', -1)),
    eyelidLowerDeepR: engine.uploadMesh(buildLowerEyelidGeom('deep_almond', 1)),
    lashFanL: engine.uploadMesh(buildTopModelLashFanGeom(-1, { lower: false, eyeStyle: 'standard' })),
    lashFanR: engine.uploadMesh(buildTopModelLashFanGeom(1, { lower: false, eyeStyle: 'standard' })),
    lashFanEpiL: engine.uploadMesh(buildTopModelLashFanGeom(-1, { lower: false, eyeStyle: 'epicanthic' })),
    lashFanEpiR: engine.uploadMesh(buildTopModelLashFanGeom(1, { lower: false, eyeStyle: 'epicanthic' })),
    lashFanLushL: engine.uploadMesh(buildTopModelLashFanGeom(-1, { lower: false, eyeStyle: 'almond_lush' })),
    lashFanLushR: engine.uploadMesh(buildTopModelLashFanGeom(1, { lower: false, eyeStyle: 'almond_lush' })),
    lashFanDeepL: engine.uploadMesh(buildTopModelLashFanGeom(-1, { lower: false, eyeStyle: 'deep_almond' })),
    lashFanDeepR: engine.uploadMesh(buildTopModelLashFanGeom(1, { lower: false, eyeStyle: 'deep_almond' })),
    lowerLashL: engine.uploadMesh(buildTopModelLashFanGeom(-1, { lower: true, eyeStyle: 'standard' })),
    lowerLashR: engine.uploadMesh(buildTopModelLashFanGeom(1, { lower: true, eyeStyle: 'standard' })),
    lowerLashEpiL: engine.uploadMesh(buildTopModelLashFanGeom(-1, { lower: true, eyeStyle: 'epicanthic' })),
    lowerLashEpiR: engine.uploadMesh(buildTopModelLashFanGeom(1, { lower: true, eyeStyle: 'epicanthic' })),
    brow: engine.uploadMesh(buildSculptedBrowGeom({ feminine: true, style: 'standard' })),
    browArched: engine.uploadMesh(buildSculptedBrowGeom({ feminine: true, style: 'arched' })),
    browStraight: engine.uploadMesh(buildSculptedBrowGeom({ feminine: true, style: 'straight' })),
    browMale: engine.uploadMesh(buildSculptedBrowGeom({ feminine: false })),
    mouthRing: engine.uploadMesh(buildUnifiedMouthGeom()),
    lipUpper: engine.uploadMesh(buildSculptedLipGeom({ upper: true })),
    lipLower: engine.uploadMesh(buildSculptedLipGeom({ upper: false })),
    teeth: engine.uploadMesh(buildTeethArchGeom()),
    tongue: engine.uploadMesh(buildTongueGeom()),
    tongueLong: engine.uploadMesh(buildTongueExtendedGeom()),
    spike: engine.uploadMesh(buildSpikeConeGeom(0.0052, 0.0165)),
    neck: engine.uploadMesh(buildAnatomicalNeckGeom({ feminine: true })),
    neckM: engine.uploadMesh(buildAnatomicalNeckGeom({ feminine: false })),
    upperArmF: engine.uploadMesh(buildSculptedLimbGeom(0.268, 0.044, 0.0395, 0.036, { kneeBulge: 0.005, muscleMode: 'arm' })),
    upperArmM: engine.uploadMesh(buildSculptedLimbGeom(0.296, 0.057, 0.0535, 0.045, { kneeBulge: 0.010, muscleMode: 'armM' })),
    forearmF: engine.uploadMesh(buildSculptedLimbGeom(0.252, 0.0345, 0.030, 0.021, { kneeBulge: 0.004, muscleMode: 'forearm' })),
    forearmM: engine.uploadMesh(buildSculptedLimbGeom(0.272, 0.0435, 0.040, 0.030, { kneeBulge: 0.008, muscleMode: 'forearmM' })),
    palm: engine.uploadMesh(buildSculptedPalmGeom()),
    finger: engine.uploadMesh(buildSculptedFingerGeom()),
    nail: engine.uploadMesh(buildSculptedNailGeom()),
    thighF: engine.uploadMesh(buildSculptedLimbGeom(0.415, 0.100, 0.079, 0.055, { kneeBulge: 0.011, forwardCurve: 0.012, muscleMode: 'thigh' })),
    thighM: engine.uploadMesh(buildSculptedLimbGeom(0.415, 0.088, 0.078, 0.057, { kneeBulge: 0.010, forwardCurve: 0.008, muscleMode: 'thigh' })),
    calfF: engine.uploadMesh(buildSculptedLimbGeom(0.378, 0.053, 0.052, 0.028, { kneeBulge: 0.011, forwardCurve: -0.010, anklePinch: 0.006, muscleMode: 'calf' })),
    calfM: engine.uploadMesh(buildSculptedLimbGeom(0.378, 0.055, 0.056, 0.036, { kneeBulge: 0.010, forwardCurve: -0.008, anklePinch: 0.005, muscleMode: 'calf' })),
    skirtMini: engine.uploadMesh(buildSkirtGeom({ length: 0.35, topRx: 0.152, topRz: 0.124, botRx: 0.258, botRz: 0.220, pleats: 10, ruffle: 0.011, hourglassHug: true })),
    skirtBodycon: engine.uploadMesh(buildBodyconMiniGeom({ length: 0.37, curveScale: 1.0 })),
    skirtPencil: engine.uploadMesh(buildBodyconMiniGeom({ length: 0.49, curveScale: 1.0 })),
    skirtFlared: engine.uploadMesh(buildSkirtGeom({ length: 0.48, topRx: 0.145, topRz: 0.112, botRx: 0.315, botRz: 0.265, pleats: 12, ruffle: 0.014, hourglassHug: true })),
    skirtGown: engine.uploadMesh(buildSkirtGeom({ length: 0.84, topRx: 0.145, topRz: 0.112, botRx: 0.35, botRz: 0.29, pleats: 10, ruffle: 0.015, hourglassHug: true })),
    bootTall: engine.uploadMesh(buildSculptedBootGeom({ tall: true })),
    bootAnkle: engine.uploadMesh(buildSculptedBootGeom({ tall: false })),
    shoe: engine.uploadMesh(buildSculptedShoeGeom()),
    archedFootF: engine.uploadMesh(buildArchedHeelFootGeom()),
    stiletto: engine.uploadMesh(buildStilettoPumpGeom()),
    stilettoCounter: engine.uploadMesh(buildStilettoCounterGeom()),
    stilettoSole: engine.uploadMesh(buildStilettoSoleGeom()),
    stilettoSpike: engine.uploadMesh(buildStilettoSpikeGeom()),
    hoop: engine.uploadMesh(buildHoopEarringGeom(0.021, 0.0026)),
    glassRim: engine.uploadMesh(buildTorusRingGeom(0.0215, 0.00175, { flatXZ: false })),
    glassRimBig: engine.uploadMesh(buildTorusRingGeom(0.0285, 0.00180, { flatXZ: false })),
    cowboyHat: engine.uploadMesh(buildCowboyHatGeom()),
    maleFedora: engine.uploadMesh(buildMaleFedoraGeom()),
    maleTie: engine.uploadMesh(buildMaleNecktieGeom()),
    catEar: engine.uploadMesh(buildCatEarGeom()),
    spotRing: engine.uploadMesh(buildTorusRingGeom(0.50, 0.018, { flatXZ: true })),
    ringLight: engine.uploadMesh(buildTorusRingGeom(0.28, 0.028, { flatXZ: false })),
    hairCap: engine.uploadMesh(buildHairCapGeom()),
    hairTwistedBun: engine.uploadMesh(buildTwistedBunGeom()),
    hair4CCluster: engine.uploadMesh(build4CCoilClusterGeom()),
    hairFrenchTwist: engine.uploadMesh(buildFrenchTwistGeom()),
    hairSpiralLong: engine.uploadMesh(buildSpiralCurlGeom({ length: 0.48, radius: 0.028, turns: 2.6, width: 0.032, thickness: 0.013 })),
    hairSpiralShort: engine.uploadMesh(buildSpiralCurlGeom({ length: 0.24, radius: 0.020, turns: 2.2, width: 0.024, thickness: 0.010 })),
    hairLong: engine.uploadMesh(buildHairStrandGeom({ length: 0.48, width: 0.064, thickness: 0.022, waveAmp: 0.028, waveFreq: 8.8, curveBack: -0.032, curlTip: 0.020 })),
    hairBlowout: engine.uploadMesh(buildHairStrandGeom({ length: 0.52, width: 0.080, thickness: 0.029, waveAmp: 0.038, waveFreq: 9.6, curveBack: -0.026, curlTip: 0.028 })),
    hairFront: engine.uploadMesh(buildHairStrandGeom({ length: 0.36, width: 0.044, thickness: 0.016, waveAmp: 0.020, waveFreq: 7.4, curveBack: 0.056, curlTip: 0.024 })),
    hairWisp: engine.uploadMesh(buildHairStrandGeom({ length: 0.30, width: 0.034, thickness: 0.014, waveAmp: 0.018, waveFreq: 7.0, curveBack: -0.012, curlTip: 0.012 })),
    hairFlyaway: engine.uploadMesh(buildHairStrandGeom({ length: 0.22, width: 0.014, thickness: 0.005, waveAmp: 0.024, waveFreq: 10.5, curveBack: 0.012, curlTip: 0.018 })),
    hairMed: engine.uploadMesh(buildHairStrandGeom({ length: 0.24, width: 0.056, thickness: 0.019, waveAmp: 0.014, waveFreq: 6.0, curveBack: -0.018, curlTip: 0.012 })),
    hairBang: engine.uploadMesh(buildHairStrandGeom({ length: 0.094, width: 0.040, thickness: 0.012, waveAmp: 0.010, waveFreq: 4.5, curveBack: 0.012, curlTip: 0.006 })),
    hairBraid: engine.uploadMesh(buildBraidGeom(0.42)),
    cushion: engine.uploadMesh(buildTuftedCushionGeom(1.0, 0.34, 0.82))
  };
  engine._char3dMeshes = m;
  return m;
}

// Per-build fitted body + sculpted lingerie + zero-clipping garment cache (all 9 body builds!)
function getBuildBodyMeshes(engine, M, feminine, buildId) {
  const key = `${feminine ? 'f' : 'm'}_${buildId || (feminine ? 'hourglass_glam' : 'male_athletic')}`;
  if (!M.buildCache[key]) {
    const bm = BODY_BUILD_PRESETS[buildId] || (feminine ? BODY_BUILD_PRESETS.hourglass_glam : BODY_BUILD_PRESETS.male_athletic);
    if (feminine) {
      M.buildCache[key] = {
        torso: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0, bodyMorph: bm })),
        bra: engine.uploadMesh(buildSculptedBraGeom({ inflate: 0.0056, bodyMorph: bm })),
        briefs: engine.uploadMesh(buildSculptedBriefsGeom({ inflate: 0.0054, bodyMorph: bm })),
        top: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0.0165, clothFolds: 0.0004, vMin: 0.06, vMax: 0.88, neckline: 'scoop', thickHem: true, bodyMorph: bm })),
        topPlunge: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0.0165, clothFolds: 0.0004, vMin: 0.06, vMax: 0.88, neckline: 'plunge', thickHem: true, bodyMorph: bm })),
        topCorset: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0.0165, clothFolds: 0.0004, vMin: 0.14, vMax: 0.72, neckline: 'corset', thickHem: true, bodyMorph: bm })),
        topScoopTrim: engine.uploadMesh(buildNecklinePipingGeom({ vMax: 0.88, neckline: 'scoop', inflate: 0.0175, tubeR: 0.0034, bodyMorph: bm })),
        topPlungeTrim: engine.uploadMesh(buildNecklinePipingGeom({ vMax: 0.88, neckline: 'plunge', inflate: 0.0175, tubeR: 0.0036, bodyMorph: bm })),
        topCorsetTrim: engine.uploadMesh(buildNecklinePipingGeom({ vMax: 0.72, neckline: 'corset', inflate: 0.0175, tubeR: 0.0036, bodyMorph: bm })),
        sweater: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0.024, clothFolds: 0.0040, vMin: 0.02, vMax: 0.95, bodyMorph: bm })),
        jacket: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: true, inflate: 0.024, clothFolds: 0.0024, vMin: 0.24, vMax: 0.89, neckline: 'plunge', thickHem: true, bodyMorph: bm })),
        skirtBodycon: engine.uploadMesh(buildBodyconMiniGeom({ length: 0.37, bodyMorph: bm })),
        skirtPencil: engine.uploadMesh(buildBodyconMiniGeom({ length: 0.49, bodyMorph: bm })),
        skirtMini: engine.uploadMesh(buildSkirtGeom({ length: 0.35, topRx: 0.152, topRz: 0.124, botRx: 0.258, botRz: 0.220, pleats: 10, ruffle: 0.011, hourglassHug: true, bodyMorph: bm })),
        skirtFlared: engine.uploadMesh(buildSkirtGeom({ length: 0.48, topRx: 0.148, topRz: 0.118, botRx: 0.315, botRz: 0.265, pleats: 12, ruffle: 0.014, hourglassHug: true, bodyMorph: bm })),
        skirtGown: engine.uploadMesh(buildSkirtGeom({ length: 0.84, topRx: 0.148, topRz: 0.118, botRx: 0.35, botRz: 0.29, pleats: 10, ruffle: 0.015, hourglassHug: true, bodyMorph: bm }))
      };
    } else {
      M.buildCache[key] = {
        torso: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: false, inflate: 0, bodyMorph: bm })),
        // Full seamless tailored male trousers pelvis (closes cleanly down to -0.085 so ZERO bare skin gap ever appears at hips/crotch!)
        malePantsPelvis: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: false, inflate: 0.016, clothFolds: 0.0012, vMin: -0.085, vMax: 0.37, bodyMorph: bm })),
        // Shirt/Tee neatly ends at waistband (vMin: 0.28) so jeans, chinos & dress trousers show cleanly below the belt!
        top: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: false, inflate: 0.013, clothFolds: 0.0016, vMin: 0.28, vMax: 0.94, bodyMorph: bm })),
        tankTop: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: false, inflate: 0.011, clothFolds: 0.0012, vMin: 0.28, vMax: 0.90, neckline: 'male_tank', bodyMorph: bm })),
        sweater: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: false, inflate: 0.022, clothFolds: 0.0032, vMin: 0.24, vMax: 0.96, bodyMorph: bm })),
        jacket: engine.uploadMesh(buildAnatomicalTorsoGeom({ feminine: false, inflate: 0.025, clothFolds: 0.0020, vMin: 0.06, vMax: 0.94, neckline: 'male_suit_v', bodyMorph: bm }))
      };
    }
  }
  return M.buildCache[key];
}

// Per-character unique 3D skull & facial structure cache (distinct jaw, cheeks, nose & width per star!)
function getHeritageHeadMesh(engine, M, feminine, heritageId, morph, charId = '') {
  const key = `${feminine ? 'f' : 'm'}_${heritageId || 'western'}_${charId || 'base'}`;
  if (!M.headCache[key]) {
    const keys = Object.keys(M.headCache);
    if (keys.length > 48) {
      delete M.headCache[keys[0]];
    }
    M.headCache[key] = engine.uploadMesh(buildSculptedHeadGeom({ feminine, morph, charId }));
  }
  return M.headCache[key];
}

// =========================================================================
// 3. EMOTIONS, PERSONALITIES, ETHNIC/REGIONAL FEATURES, OUTFITS & HAIRSTYLES
// =========================================================================
export const STUDIO_EMOTIONS = [
  { id: 'alluring', icon: '✨', label: 'Alluring', voiceEmo: 'mysterious_sultry' },
  { id: 'happy', icon: '😊', label: 'Happy', voiceEmo: 'joyful_excited' },
  { id: 'flirty', icon: '😏', label: 'Flirty', voiceEmo: 'playful_tease' },
  { id: 'submissive', icon: '🎀', label: 'Submissive', voiceEmo: 'pleading_vulnerable' },
  { id: 'bliss_closed', icon: '😌', label: 'Closed Blush', voiceEmo: 'whisper_passionate' },
  { id: 'upward_awe', icon: '🥺', label: 'Upward Gasp', voiceEmo: 'pleading_vulnerable' },
  { id: 'pleading', icon: '🥹', label: 'Pleading', voiceEmo: 'sad_melancholic' },
  { id: 'playful_tongue', icon: '😜', label: 'Tongue Out', voiceEmo: 'playful_tease' },
  { id: 'confident', icon: '😎', label: 'Confident', voiceEmo: 'dominant_command' },
  { id: 'surprised', icon: '😮', label: 'Surprised', voiceEmo: 'surprised_gasp' },
  { id: 'shy', icon: '🫣', label: 'Shy', voiceEmo: 'pleading_vulnerable' },
  { id: 'angry', icon: '😠', label: 'Fierce', voiceEmo: 'angry_fierce' },
  { id: 'sad', icon: '😢', label: 'Emotional', voiceEmo: 'sad_melancholic' },
  { id: 'neutral', icon: '🙂', label: 'Calm', voiceEmo: 'tender_love' }
];

export const STUDIO_ACCESSORIES = [
  { id: 'auto', icon: '✨', label: 'Outfit Match', desc: 'Signature jewelry matched to the active couture look' },
  { id: 'pearl_gold_glam', icon: '🤍', label: 'Pearl Headband & Gold Choker', desc: 'Luminous pearl headband, sculpted 18K gold choker & gold hoops' },
  { id: 'round_glasses', icon: '👓', label: 'Round Circle Glasses', desc: 'Chic thin circular wire glasses hooked smoothly over both ears + delicate gold pendant' },
  { id: 'classy_bondage', icon: '🎀', label: 'Classy Silk Rope & Cuffs', desc: 'Tasteful high-fashion crimson shibari silk harness worn over clothes, velvet wrist cuffs & O-ring collar' },
  { id: 'goth_emo_pack', icon: '🦇', label: 'Goth Cross & Round Shades', desc: 'Ornate silver gothic cross choker, dark circular goth shades seated to ears, spiked cuffs & garter' },
  { id: 'cosplay_neko', icon: '🐱', label: 'Cosplay Cat Ears & Bell', desc: 'Plush sculpted 3D cosplay neko cat ears headband + golden bell collar & cuffs' },
  { id: 'country_hat', icon: '🤠', label: 'Glam Cowboy Hat & Turquoise', desc: 'Sculpted 3D western cowboy hat + turquoise medallion choker & gold hoops' },
  { id: 'heritage_crown', icon: '👑', label: 'Cultural Heritage Jewels', desc: 'Authentic ethnic headpiece & jewelry matched to her country/origin (kanzashi, maang tikka, floral crown, royal gold)' },
  { id: 'heart_choker', icon: '💖', label: 'Heart O-Ring Choker', desc: 'Glossy leather collar choker with silver O-ring, heart charm, décolleté chain, hoops & garter' },
  { id: 'studded_choker', icon: '⛓️', label: 'Spiked Alt Collar', desc: 'Alt-glam black leather collar with sharp chrome cone spikes, O-ring, silver curb chain, cuffs & garter' },
  { id: 'chain_collar', icon: '🖤', label: 'Chains & Face Veil', desc: 'Alt couture O-ring collar with flush spikes, layered silver curb chains & editorial cheek chains' },
  { id: 'diamond_collar', icon: '💎', label: 'Diamond Collar & Tiara', desc: 'Y2K 3-row diamond tennis choker, crystal tiara headband, waist chain & diamond hoops' },
  { id: 'lace_choker', icon: '🥀', label: 'Velvet Cameo & Glasses', desc: 'Goth-glam velvet ribbon choker with ruby cameo, cat-eye designer glasses & pearl waist chain' },
  { id: 'gold_goddess', icon: '🌟', label: 'Gold Body Chain & Shades', desc: 'Layered 18K gold décolleté & waist chains, oversized aviators, gold hoops & luxury watch' },
  { id: 'y2k_bunny', icon: '🎀', label: 'Y2K Pink Bow & Shades', desc: 'Hot-pink satin bow headband, rosy Y2K shades, pink heart choker & sparkling pink cuffs' },
  { id: 'bunny_ears', icon: '🐰', label: 'VIP Satin Bunny Ears', desc: 'Tall sculpted 3D satin bunny ears headband with blush satin inner ear & bow tie choker' },
  { id: 'maid_frill', icon: '🧁', label: 'Frilly Maid Headband', desc: 'Classic Akihabara white scalloped lace maid headpiece with twin satin side ribbons' },
  { id: 'cyber_visor', icon: '🤖', label: 'Cyberpunk Holo-Visor', desc: 'Sleek wrap-around glowing neon cyan holographic cyber visor seated to both ears' },
  { id: 'elf_circlet', icon: '🧝‍♀️', label: 'Elven Ears & Circlet', desc: 'Delicate sculpted pointed elven ears & 18K gold emerald fantasy crown circlet' },
  { id: 'devil_horns', icon: '😈', label: 'Goth Demon Horns', desc: 'Glossy sculpted curved crimson-obsidian demon horns & dark crystal choker' },
  { id: 'angel_halo', icon: '😇', label: 'Floating Angel Halo', desc: 'Luminous radiant golden halo floating gracefully above the crown + pearl drops' },
  { id: 'steampunk_goggles', icon: '⚙️', label: 'Steampunk Brass Goggles', desc: 'Detailed Victorian twin brass-and-amber aviator goggles perched on the forehead' },
  { id: 'minimal', icon: '🌸', label: 'Minimal Casting', desc: 'Clean bare neckline for pure model agency polaroids' }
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

// =========================================================================
// 27 AUTHENTIC SUB-REGIONAL ETHNIC & RACIAL 3D HERITAGE ARCHETYPES
// Sub-Saharan Africa (West, East, Southern, Central), MENA (North African, Levantine, Gulf, Persian),
// Europe (Nordic, Southern Euro, Slavic, Celtic, Western), East Asia (Han, S.Chinese/Viet, Japanese, Korean, Mongolian),
// South Asia (North Indian, South Indian, Bengali), Southeast Asia (Thai/Mainland, Filipino/Malay),
// Americas & Oceania (Indigenous American, Polynesian, Aboriginal Australian, Latina)!
// =========================================================================
export const HERITAGE_PROFILES = {
  // Sub-Saharan Africa (4 unmistakable, naturally proportioned regional cranial & facial architectures!)
  west_african: {
    id: 'west_african',
    label: 'West African (Nigeria/Ghana/Senegal)',
    eyeStyle: 'standard',
    browStyle: 'standard',
    browScaleY: 1.44,
    mouthWidth: 1.18,
    lipEvert: 0.68,
    skinRough: 0.30,
    hairVol: 1.24,
    eyeScale: 0.98,
    eyeSpacing: 0.0044,
    eyeDepth: 0.0,
    morph: { cheekBoost: 1.54, cheekFull: 1.20, chinNarrow: 0.84, noseWidth: 1.88, noseBridge: 0.18, noseTipRound: 1.66, noseTipUp: 0.62, noseAquiline: 0.0, lipFull: 1.72, jawSoft: 0.76, eyeTilt: 0.02, faceWidth: 1.05, faceLen: 0.99, foreheadH: 1.04, midfaceProj: 1.42, browRidge: 1.24, epicanthicFold: 0.0 },
    curveScale: 1.18,
    eyeTiltRad: 0.01
  },
  east_african: {
    id: 'east_african',
    label: 'East African (Ethiopia/Kenya/Somalia)',
    eyeStyle: 'almond_lush',
    browStyle: 'arched',
    browScaleY: 1.20,
    mouthWidth: 1.06,
    lipEvert: 0.40,
    skinRough: 0.34,
    hairVol: 1.18,
    eyeScale: 1.01,
    eyeSpacing: 0.0020,
    eyeDepth: -0.0014,
    morph: { cheekBoost: 1.46, cheekFull: 0.96, chinNarrow: 1.08, noseWidth: 0.92, noseBridge: 1.38, noseTipRound: 0.92, noseTipUp: 0.88, noseAquiline: 0.24, lipFull: 1.40, jawSoft: 1.04, eyeTilt: 0.12, faceWidth: 0.93, faceLen: 1.07, foreheadH: 1.18, midfaceProj: 0.96, browRidge: 0.98, epicanthicFold: 0.0 },
    curveScale: 1.05,
    eyeTiltRad: 0.10
  },
  southern_african: {
    id: 'southern_african',
    label: 'Southern African (Zulu/Xhosa/Tswana/Lesotho)',
    eyeStyle: 'almond_lush',
    browStyle: 'standard',
    browScaleY: 1.30,
    mouthWidth: 1.16,
    lipEvert: 0.64,
    skinRough: 0.31,
    hairVol: 1.24,
    eyeScale: 0.96,
    eyeSpacing: 0.0046,
    eyeDepth: 0.0010,
    morph: { cheekBoost: 1.58, cheekFull: 1.22, chinNarrow: 0.84, noseWidth: 1.76, noseBridge: 0.22, noseTipRound: 1.60, noseTipUp: 0.66, noseAquiline: 0.0, lipFull: 1.66, jawSoft: 0.74, eyeTilt: 0.14, faceWidth: 1.06, faceLen: 0.96, foreheadH: 0.98, midfaceProj: 1.34, browRidge: 1.18, epicanthicFold: 0.30 },
    curveScale: 1.17,
    eyeTiltRad: 0.10
  },
  central_african: {
    id: 'central_african',
    label: 'Central African (Congo/Cameroon/Angola)',
    eyeStyle: 'standard',
    browStyle: 'standard',
    browScaleY: 1.48,
    mouthWidth: 1.20,
    lipEvert: 0.72,
    skinRough: 0.29,
    hairVol: 1.26,
    eyeScale: 0.97,
    eyeSpacing: 0.0046,
    eyeDepth: -0.0008,
    morph: { cheekBoost: 1.48, cheekFull: 1.22, chinNarrow: 0.82, noseWidth: 1.92, noseBridge: 0.18, noseTipRound: 1.68, noseTipUp: 0.60, noseAquiline: 0.0, lipFull: 1.76, jawSoft: 0.74, eyeTilt: 0.01, faceWidth: 1.07, faceLen: 0.98, foreheadH: 1.00, midfaceProj: 1.44, browRidge: 1.44, epicanthicFold: 0.0 },
    curveScale: 1.16,
    eyeTiltRad: 0.01
  },

  // North Africa & Middle East (4 distinct profiles!)
  north_african: {
    id: 'north_african',
    label: 'North African (Maghreb/Egypt)',
    eyeStyle: 'deep_almond',
    browStyle: 'arched',
    browScaleY: 1.38,
    mouthWidth: 1.00,
    lipEvert: 0.24,
    skinRough: 0.46,
    hairVol: 1.00,
    eyeScale: 1.02,
    eyeSpacing: -0.0006,
    eyeDepth: -0.0028,
    morph: { cheekBoost: 1.12, cheekFull: 0.96, chinNarrow: 1.06, noseWidth: 0.90, noseBridge: 1.44, noseTipRound: 0.90, noseTipUp: 0.84, noseAquiline: 0.36, lipFull: 1.18, jawSoft: 0.98, eyeTilt: 0.09, faceWidth: 0.97, faceLen: 1.04, foreheadH: 1.04, midfaceProj: 0.96, browRidge: 1.34, epicanthicFold: 0.0 },
    curveScale: 1.09,
    eyeTiltRad: 0.08
  },
  levantine_arab: {
    id: 'levantine_arab',
    label: 'Levantine Arab (Lebanon/Syria/Jordan)',
    eyeStyle: 'deep_almond',
    browStyle: 'arched',
    browScaleY: 1.48,
    mouthWidth: 0.94,
    lipEvert: 0.08,
    skinRough: 0.62,
    hairVol: 0.80,
    eyeScale: 1.00,
    eyeSpacing: -0.0012,
    eyeDepth: -0.0036,
    morph: { cheekBoost: 0.92, cheekFull: 0.86, chinNarrow: 1.12, noseWidth: 0.64, noseBridge: 1.72, noseTipRound: 0.76, noseTipUp: 0.78, noseAquiline: 0.72, lipFull: 0.92, jawSoft: 1.04, eyeTilt: 0.08, faceWidth: 0.94, faceLen: 1.05, foreheadH: 1.05, midfaceProj: 0.90, browRidge: 1.24, epicanthicFold: 0.0 },
    curveScale: 1.08,
    eyeTiltRad: 0.07
  },
  gulf_arab: {
    id: 'gulf_arab',
    label: 'Gulf Arab / Bedouin',
    eyeStyle: 'deep_almond',
    browStyle: 'arched',
    browScaleY: 1.50,
    mouthWidth: 0.96,
    lipEvert: 0.14,
    skinRough: 0.52,
    hairVol: 0.92,
    eyeScale: 1.01,
    eyeSpacing: -0.0010,
    eyeDepth: -0.0036,
    morph: { cheekBoost: 0.98, cheekFull: 0.88, chinNarrow: 1.08, noseWidth: 0.74, noseBridge: 1.76, noseTipRound: 0.80, noseTipUp: 0.70, noseAquiline: 0.82, lipFull: 1.02, jawSoft: 0.88, eyeTilt: 0.07, faceWidth: 0.94, faceLen: 1.07, foreheadH: 1.08, midfaceProj: 0.94, browRidge: 1.38, epicanthicFold: 0.0 },
    curveScale: 1.07,
    eyeTiltRad: 0.07
  },
  persian: {
    id: 'persian',
    label: 'Iranian / Persian',
    eyeStyle: 'deep_almond',
    browStyle: 'arched',
    browScaleY: 1.46,
    mouthWidth: 0.94,
    lipEvert: 0.10,
    skinRough: 0.60,
    hairVol: 0.84,
    eyeScale: 1.02,
    eyeSpacing: -0.0010,
    eyeDepth: -0.0034,
    morph: { cheekBoost: 1.16, cheekFull: 0.88, chinNarrow: 1.12, noseWidth: 0.64, noseBridge: 1.74, noseTipRound: 0.76, noseTipUp: 0.82, noseAquiline: 0.56, lipFull: 0.94, jawSoft: 1.04, eyeTilt: 0.10, faceWidth: 0.93, faceLen: 1.06, foreheadH: 1.06, midfaceProj: 0.90, browRidge: 1.20, epicanthicFold: 0.0 },
    curveScale: 1.07,
    eyeTiltRad: 0.08
  },

  // Europe (5 distinct profiles!)
  nordic: {
    id: 'nordic',
    label: 'Northern European / Nordic',
    eyeStyle: 'standard',
    browStyle: 'standard',
    browScaleY: 0.70,
    mouthWidth: 0.90,
    lipEvert: 0.02,
    skinRough: 0.64,
    hairVol: 0.78,
    eyeScale: 0.94,
    eyeSpacing: -0.0012,
    eyeDepth: -0.0020,
    morph: { cheekBoost: 0.98, cheekFull: 0.86, chinNarrow: 1.12, noseWidth: 0.62, noseBridge: 1.64, noseTipRound: 0.74, noseTipUp: 1.12, noseAquiline: 0.0, lipFull: 0.76, jawSoft: 0.96, eyeTilt: 0.0, faceWidth: 0.94, faceLen: 1.06, foreheadH: 1.18, midfaceProj: 0.90, browRidge: 1.08, epicanthicFold: 0.0 },
    curveScale: 1.01,
    eyeTiltRad: 0.0
  },
  southern_european: {
    id: 'southern_european',
    label: 'Southern European (Italy/Spain/Greece)',
    eyeStyle: 'deep_almond',
    browStyle: 'arched',
    browScaleY: 1.28,
    mouthWidth: 0.98,
    lipEvert: 0.18,
    skinRough: 0.54,
    hairVol: 0.94,
    eyeScale: 0.98,
    eyeSpacing: -0.0008,
    eyeDepth: -0.0024,
    morph: { cheekBoost: 1.06, cheekFull: 0.94, chinNarrow: 1.06, noseWidth: 0.78, noseBridge: 1.50, noseTipRound: 0.86, noseTipUp: 0.88, noseAquiline: 0.46, lipFull: 1.08, jawSoft: 0.98, eyeTilt: 0.04, faceWidth: 0.97, faceLen: 1.04, foreheadH: 1.00, midfaceProj: 0.95, browRidge: 1.28, epicanthicFold: 0.0 },
    curveScale: 1.09,
    eyeTiltRad: 0.03
  },
  slavic: {
    id: 'slavic',
    label: 'Eastern European / Slavic',
    eyeStyle: 'standard',
    browStyle: 'standard',
    browScaleY: 0.86,
    mouthWidth: 0.94,
    lipEvert: 0.14,
    skinRough: 0.60,
    hairVol: 0.84,
    eyeScale: 0.96,
    eyeSpacing: 0.0010,
    eyeDepth: -0.0012,
    morph: { cheekBoost: 1.48, cheekFull: 1.02, chinNarrow: 0.94, noseWidth: 0.84, noseBridge: 1.18, noseTipRound: 0.86, noseTipUp: 1.24, noseAquiline: 0.0, lipFull: 0.98, jawSoft: 0.84, eyeTilt: 0.09, faceWidth: 1.05, faceLen: 0.98, foreheadH: 1.00, midfaceProj: 0.92, browRidge: 1.10, epicanthicFold: 0.0 },
    curveScale: 1.05,
    eyeTiltRad: 0.07
  },
  celtic: {
    id: 'celtic',
    label: 'British / Irish / Celtic',
    eyeStyle: 'standard',
    browStyle: 'standard',
    browScaleY: 0.72,
    mouthWidth: 0.90,
    lipEvert: 0.04,
    skinRough: 0.64,
    hairVol: 0.82,
    eyeScale: 0.95,
    eyeSpacing: -0.0006,
    eyeDepth: -0.0014,
    morph: { cheekBoost: 1.00, cheekFull: 0.94, chinNarrow: 1.08, noseWidth: 0.66, noseBridge: 1.44, noseTipRound: 0.82, noseTipUp: 1.20, noseAquiline: 0.0, lipFull: 0.80, jawSoft: 1.16, eyeTilt: 0.02, faceWidth: 0.98, faceLen: 1.00, foreheadH: 1.08, midfaceProj: 0.92, browRidge: 0.92, epicanthicFold: 0.0 },
    curveScale: 1.04,
    eyeTiltRad: 0.01
  },
  western: {
    id: 'western',
    label: 'Central European / Western',
    eyeStyle: 'standard',
    browStyle: 'standard',
    browScaleY: 0.82,
    mouthWidth: 0.94,
    lipEvert: 0.10,
    skinRough: 0.58,
    hairVol: 0.84,
    eyeScale: 0.95,
    eyeSpacing: -0.0004,
    eyeDepth: -0.0014,
    morph: { cheekBoost: 1.00, cheekFull: 0.92, chinNarrow: 1.06, noseWidth: 0.74, noseBridge: 1.36, noseTipRound: 0.84, noseTipUp: 1.08, noseAquiline: 0.0, lipFull: 0.90, jawSoft: 1.04, eyeTilt: 0.02, faceWidth: 0.97, faceLen: 1.02, foreheadH: 1.04, midfaceProj: 0.94, browRidge: 1.04, epicanthicFold: 0.0 },
    curveScale: 1.04,
    eyeTiltRad: 0.01
  },

  // East Asia (5 distinct profiles!)
  han_chinese: {
    id: 'han_chinese',
    label: 'Han Chinese',
    eyeStyle: 'epicanthic',
    browStyle: 'straight',
    browScaleY: 0.84,
    mouthWidth: 0.90,
    lipEvert: 0.14,
    skinRough: 0.54,
    hairVol: 0.82,
    eyeScale: 0.90,
    eyeSpacing: 0.0040,
    eyeDepth: 0.0032,
    morph: { cheekBoost: 1.34, cheekFull: 1.04, chinNarrow: 1.04, noseWidth: 0.82, noseBridge: 0.30, noseTipRound: 0.94, noseTipUp: 0.86, noseAquiline: 0.0, lipFull: 0.94, jawSoft: 1.18, eyeTilt: 0.26, faceWidth: 1.01, faceLen: 1.00, foreheadH: 1.00, midfaceProj: 0.68, browRidge: 0.62, epicanthicFold: 1.06 },
    curveScale: 0.96,
    eyeTiltRad: 0.22
  },
  southern_chinese_viet: {
    id: 'southern_chinese_viet',
    label: 'Southern Chinese / Vietnamese',
    eyeStyle: 'almond_lush',
    browStyle: 'straight',
    browScaleY: 0.94,
    mouthWidth: 0.96,
    lipEvert: 0.26,
    skinRough: 0.44,
    hairVol: 0.88,
    eyeScale: 0.94,
    eyeSpacing: 0.0030,
    eyeDepth: 0.0020,
    morph: { cheekBoost: 1.38, cheekFull: 1.14, chinNarrow: 1.02, noseWidth: 1.12, noseBridge: 0.42, noseTipRound: 1.22, noseTipUp: 0.84, noseAquiline: 0.0, lipFull: 1.14, jawSoft: 1.16, eyeTilt: 0.20, faceWidth: 1.02, faceLen: 0.97, foreheadH: 0.98, midfaceProj: 0.86, browRidge: 0.72, epicanthicFold: 0.70 },
    curveScale: 0.98,
    eyeTiltRad: 0.16
  },
  japanese: {
    id: 'japanese',
    label: 'Japanese',
    eyeStyle: 'epicanthic',
    browStyle: 'straight',
    browScaleY: 0.76,
    mouthWidth: 0.86,
    lipEvert: 0.10,
    skinRough: 0.60,
    hairVol: 0.80,
    eyeScale: 0.90,
    eyeSpacing: 0.0034,
    eyeDepth: 0.0026,
    morph: { cheekBoost: 1.16, cheekFull: 0.96, chinNarrow: 1.14, noseWidth: 0.74, noseBridge: 0.36, noseTipRound: 0.84, noseTipUp: 0.96, noseAquiline: 0.0, noseScale: 0.80, lipFull: 0.86, jawSoft: 1.26, eyeTilt: 0.22, faceWidth: 0.94, faceLen: 0.98, foreheadH: 1.06, midfaceProj: 0.76, browRidge: 0.64, epicanthicFold: 0.96 },
    curveScale: 0.95,
    eyeTiltRad: 0.19
  },
  korean: {
    id: 'korean',
    label: 'Korean',
    eyeStyle: 'epicanthic',
    browStyle: 'straight',
    browScaleY: 0.84,
    mouthWidth: 0.88,
    lipEvert: 0.12,
    skinRough: 0.50,
    hairVol: 0.84,
    eyeScale: 0.91,
    eyeSpacing: 0.0040,
    eyeDepth: 0.0032,
    morph: { cheekBoost: 1.44, cheekFull: 1.00, chinNarrow: 1.10, noseWidth: 0.78, noseBridge: 0.44, noseTipRound: 0.86, noseTipUp: 0.94, noseAquiline: 0.0, noseScale: 0.82, lipFull: 0.92, jawSoft: 1.22, eyeTilt: 0.26, faceWidth: 0.99, faceLen: 1.01, foreheadH: 1.06, midfaceProj: 0.70, browRidge: 0.64, epicanthicFold: 1.04 },
    curveScale: 0.98,
    eyeTiltRad: 0.22
  },
  mongolian: {
    id: 'mongolian',
    label: 'Mongolian / Central Asian',
    eyeStyle: 'epicanthic',
    browStyle: 'straight',
    browScaleY: 0.98,
    mouthWidth: 0.98,
    lipEvert: 0.20,
    skinRough: 0.48,
    hairVol: 0.90,
    eyeScale: 0.89,
    eyeSpacing: 0.0050,
    eyeDepth: 0.0034,
    morph: { cheekBoost: 1.68, cheekFull: 1.18, chinNarrow: 0.86, noseWidth: 1.16, noseBridge: 0.28, noseTipRound: 1.24, noseTipUp: 0.74, noseAquiline: 0.0, lipFull: 1.02, jawSoft: 0.74, eyeTilt: 0.34, faceWidth: 1.09, faceLen: 0.96, foreheadH: 0.96, midfaceProj: 0.74, browRidge: 0.88, epicanthicFold: 1.20 },
    curveScale: 1.03,
    eyeTiltRad: 0.25
  },

  // South Asia (3 distinct profiles!)
  north_indian: {
    id: 'north_indian',
    label: 'North Indian / Punjabi / Pakistani',
    eyeStyle: 'deep_almond',
    browStyle: 'arched',
    browScaleY: 1.48,
    mouthWidth: 1.02,
    lipEvert: 0.28,
    skinRough: 0.42,
    hairVol: 1.04,
    eyeScale: 1.04,
    eyeSpacing: -0.0006,
    eyeDepth: -0.0028,
    morph: { cheekBoost: 1.14, cheekFull: 0.96, chinNarrow: 1.06, noseWidth: 0.86, noseBridge: 1.60, noseTipRound: 0.88, noseTipUp: 0.84, noseAquiline: 0.60, lipFull: 1.24, jawSoft: 0.96, eyeTilt: 0.09, faceWidth: 0.96, faceLen: 1.05, foreheadH: 1.04, midfaceProj: 0.96, browRidge: 1.24, epicanthicFold: 0.0 },
    curveScale: 1.07,
    eyeTiltRad: 0.08
  },
  south_indian: {
    id: 'south_indian',
    label: 'South Indian / Tamil / Sri Lankan',
    eyeStyle: 'almond_lush',
    browStyle: 'arched',
    browScaleY: 1.46,
    mouthWidth: 1.12,
    lipEvert: 0.48,
    skinRough: 0.34,
    hairVol: 1.14,
    eyeScale: 1.04,
    eyeSpacing: 0.0018,
    eyeDepth: -0.0010,
    morph: { cheekBoost: 1.38, cheekFull: 1.18, chinNarrow: 0.94, noseWidth: 1.46, noseBridge: 0.66, noseTipRound: 1.42, noseTipUp: 0.78, noseAquiline: 0.0, lipFull: 1.50, jawSoft: 1.14, eyeTilt: 0.08, faceWidth: 1.04, faceLen: 0.96, foreheadH: 0.98, midfaceProj: 1.14, browRidge: 1.14, epicanthicFold: 0.0 },
    curveScale: 1.10,
    eyeTiltRad: 0.08
  },
  bengali: {
    id: 'bengali',
    label: 'Bengali / East Indian',
    eyeStyle: 'almond_lush',
    browStyle: 'arched',
    browScaleY: 1.36,
    mouthWidth: 1.06,
    lipEvert: 0.36,
    skinRough: 0.38,
    hairVol: 1.08,
    eyeScale: 1.04,
    eyeSpacing: 0.0012,
    eyeDepth: -0.0012,
    morph: { cheekBoost: 1.38, cheekFull: 1.14, chinNarrow: 0.98, noseWidth: 1.16, noseBridge: 0.94, noseTipRound: 1.20, noseTipUp: 0.84, noseAquiline: 0.0, lipFull: 1.36, jawSoft: 1.14, eyeTilt: 0.10, faceWidth: 1.03, faceLen: 0.97, foreheadH: 1.00, midfaceProj: 1.04, browRidge: 1.02, epicanthicFold: 0.14 },
    curveScale: 1.07,
    eyeTiltRad: 0.09
  },

  // Southeast Asia (2 distinct profiles!)
  thai_mainland_sea: {
    id: 'thai_mainland_sea',
    label: 'Thai / Lao / Cambodian',
    eyeStyle: 'almond_lush',
    browStyle: 'straight',
    browScaleY: 1.02,
    mouthWidth: 1.04,
    lipEvert: 0.34,
    skinRough: 0.38,
    hairVol: 0.94,
    eyeScale: 0.96,
    eyeSpacing: 0.0028,
    eyeDepth: 0.0016,
    morph: { cheekBoost: 1.34, cheekFull: 1.10, chinNarrow: 1.02, noseWidth: 1.30, noseBridge: 0.46, noseTipRound: 1.34, noseTipUp: 0.82, noseAquiline: 0.0, lipFull: 1.32, jawSoft: 1.18, eyeTilt: 0.18, faceWidth: 1.02, faceLen: 0.97, foreheadH: 0.98, midfaceProj: 0.96, browRidge: 0.82, epicanthicFold: 0.54 },
    curveScale: 1.04,
    eyeTiltRad: 0.14
  },
  filipino_malay: {
    id: 'filipino_malay',
    label: 'Filipina / Indonesian / Malay',
    eyeStyle: 'almond_lush',
    browStyle: 'standard',
    browScaleY: 1.16,
    mouthWidth: 1.06,
    lipEvert: 0.38,
    skinRough: 0.36,
    hairVol: 0.98,
    eyeScale: 0.99,
    eyeSpacing: 0.0026,
    eyeDepth: 0.0010,
    // Small, cute Filipina nose: minimal flat bone at top bridge (0.12), soft medium-sized rounded bottom (1.10 / 1.14), overall petite scale (0.76)!
    morph: { cheekBoost: 1.42, cheekFull: 1.16, chinNarrow: 0.98, noseWidth: 1.10, noseBridge: 0.12, noseTipRound: 1.14, noseTipUp: 0.92, noseAquiline: 0.0, noseScale: 0.76, lipFull: 1.38, jawSoft: 1.16, eyeTilt: 0.15, faceWidth: 1.04, faceLen: 0.96, foreheadH: 1.02, midfaceProj: 1.06, browRidge: 0.84, epicanthicFold: 0.28 },
    curveScale: 1.08,
    eyeTiltRad: 0.12
  },

  // Americas & Oceania (4 distinct profiles!)
  indigenous_american: {
    id: 'indigenous_american',
    label: 'Indigenous American / Andean',
    eyeStyle: 'almond_lush',
    browStyle: 'standard',
    browScaleY: 1.24,
    mouthWidth: 1.06,
    lipEvert: 0.32,
    skinRough: 0.42,
    hairVol: 0.96,
    eyeScale: 0.94,
    eyeSpacing: 0.0034,
    eyeDepth: 0.0010,
    morph: { cheekBoost: 1.62, cheekFull: 1.14, chinNarrow: 0.86, noseWidth: 1.32, noseBridge: 1.30, noseTipRound: 1.20, noseTipUp: 0.74, noseAquiline: 0.50, lipFull: 1.34, jawSoft: 0.76, eyeTilt: 0.20, faceWidth: 1.08, faceLen: 0.99, foreheadH: 0.96, midfaceProj: 1.02, browRidge: 1.26, epicanthicFold: 0.48 },
    curveScale: 1.09,
    eyeTiltRad: 0.15
  },
  polynesian: {
    id: 'polynesian',
    label: 'Polynesian / Pacific Islander',
    eyeStyle: 'standard',
    browStyle: 'standard',
    browScaleY: 1.40,
    mouthWidth: 1.16,
    lipEvert: 0.58,
    skinRough: 0.34,
    hairVol: 1.16,
    eyeScale: 0.98,
    eyeSpacing: 0.0034,
    eyeDepth: 0.0,
    morph: { cheekBoost: 1.54, cheekFull: 1.22, chinNarrow: 0.82, noseWidth: 1.64, noseBridge: 0.48, noseTipRound: 1.56, noseTipUp: 0.72, noseAquiline: 0.0, lipFull: 1.60, jawSoft: 0.72, eyeTilt: 0.08, faceWidth: 1.09, faceLen: 1.01, foreheadH: 1.00, midfaceProj: 1.22, browRidge: 1.46, epicanthicFold: 0.16 },
    curveScale: 1.18,
    eyeTiltRad: 0.06
  },
  aboriginal_australian: {
    id: 'aboriginal_australian',
    label: 'Aboriginal Australian',
    eyeStyle: 'standard',
    browStyle: 'standard',
    browScaleY: 1.48,
    mouthWidth: 1.18,
    lipEvert: 0.62,
    skinRough: 0.34,
    hairVol: 1.18,
    eyeScale: 0.95,
    eyeSpacing: 0.0036,
    eyeDepth: -0.0032,
    morph: { cheekBoost: 1.44, cheekFull: 1.14, chinNarrow: 0.84, noseWidth: 1.88, noseBridge: 0.34, noseTipRound: 1.68, noseTipUp: 0.62, noseAquiline: 0.0, lipFull: 1.66, jawSoft: 0.74, eyeTilt: 0.02, faceWidth: 1.07, faceLen: 1.02, foreheadH: 1.18, midfaceProj: 1.36, browRidge: 1.64, epicanthicFold: 0.0 },
    curveScale: 1.11,
    eyeTiltRad: 0.02
  },
  latina: {
    id: 'latina',
    label: 'Latina / Hispanic',
    eyeStyle: 'standard',
    browStyle: 'arched',
    browScaleY: 1.28,
    mouthWidth: 1.06,
    lipEvert: 0.38,
    skinRough: 0.38,
    hairVol: 1.06,
    eyeScale: 1.01,
    eyeSpacing: 0.0008,
    eyeDepth: -0.0010,
    morph: { cheekBoost: 1.34, cheekFull: 1.08, chinNarrow: 1.02, noseWidth: 1.12, noseBridge: 1.02, noseTipRound: 1.10, noseTipUp: 0.94, noseAquiline: 0.18, lipFull: 1.42, jawSoft: 1.00, eyeTilt: 0.08, faceWidth: 1.01, faceLen: 0.99, foreheadH: 1.00, midfaceProj: 1.02, browRidge: 1.10, epicanthicFold: 0.0 },
    curveScale: 1.15,
    eyeTiltRad: 0.07
  }
};

const AFRICAN_HERITAGES = new Set(['west_african', 'east_african', 'southern_african', 'central_african']);
const EAST_ASIAN_HERITAGES = new Set(['han_chinese', 'southern_chinese_viet', 'japanese', 'korean', 'mongolian']);
const SE_ASIAN_HERITAGES = new Set(['thai_mainland_sea', 'filipino_malay']);
const SOUTH_ASIAN_HERITAGES = new Set(['north_indian', 'south_indian', 'bengali']);
const MENA_HERITAGES = new Set(['north_african', 'levantine_arab', 'gulf_arab', 'persian']);
const OCEANIC_INDIG_HERITAGES = new Set(['indigenous_american', 'polynesian', 'aboriginal_australian']);
const DARK_HAIR_HERITAGES = new Set([
  ...AFRICAN_HERITAGES, ...EAST_ASIAN_HERITAGES, ...SE_ASIAN_HERITAGES,
  ...SOUTH_ASIAN_HERITAGES, ...MENA_HERITAGES, ...OCEANIC_INDIG_HERITAGES
]);

export const STUDIO_MALE_ACCESSORIES = [
  { id: 'auto', icon: '✨', label: 'Suit Match', desc: 'Gentleman styling automatically matched to his active suit or casual outfit' },
  { id: 'gentleman_watch', icon: '⌚', label: 'Steel Watch & Tie Bar', desc: 'Polished stainless luxury chronograph wristwatch & gleaming metal tie clip' },
  { id: 'classic_tie_bar', icon: '👔', label: 'Gold Tie Clip & Pocket Square', desc: '18K gold executive tie bar, crisp folded silk pocket square & gold cufflinks' },
  { id: 'round_glasses', icon: '👓', label: 'Round Intellectual Glasses', desc: 'Tailored wire-rimmed circular glasses seated cleanly to both ears + luxury watch' },
  { id: 'exec_shades', icon: '🕶️', label: 'Executive Aviators', desc: 'Dark chrome & gold aviator sunglasses seated to ears + steel chronograph' },
  { id: 'fedora_gent', icon: '🎩', label: 'Classic Gentleman Fedora', desc: 'Structured charcoal/espresso snap-brim gentleman fedora with silk hatband & watch' },
  { id: 'leather_cuff', icon: '🖤', label: 'Leather Cuff & Dog Tag', desc: 'Rugged masculine leather wrist cuff, brushed steel dog-tag chain & dark shades' },
  { id: 'minimal', icon: '✨', label: 'Clean Minimal', desc: 'Clean unaccessorized executive casting look' }
];

export const STUDIO_MALE_GROOMING = [
  { id: 'clean_shave', icon: '🪒', label: 'Clean-Shaven' },
  { id: 'designer_stubble', icon: '🧔', label: 'Designer Stubble' },
  { id: 'trimmed_beard', icon: '🎩', label: 'Executive Beard' }
];

export const STUDIO_MALE_OUTFITS = [
  { id: 'male_bespoke_navy', icon: '👔', label: 'Savile Row Navy Suit', desc: 'Tailored midnight-navy gentleman suit, crisp white dress shirt, crimson silk tie, pocket square & Oxford dress shoes' },
  { id: 'male_charcoal_ceo', icon: '💼', label: 'Charcoal CEO Pinstripe', desc: 'Sharp charcoal pinstripe executive business suit, ice-blue dress shirt, navy silk tie, tie clip & black Oxfords' },
  { id: 'male_tuxedo', icon: '🎩', label: 'Black-Tie Tuxedo', desc: 'Bespoke midnight black peak-lapel evening tuxedo, pleated white shirt, sculpted silk bow tie & patent dress shoes' },
  { id: 'male_ivory_gentleman', icon: '🥂', label: 'Monaco Ivory Dinner Suit', desc: 'Crisp cream bespoke dinner jacket, obsidian dress trousers, black bow tie & gold lapel accent' },
  { id: 'male_smart_business', icon: '🧥', label: 'Business Smart-Casual', desc: 'Tailored camel/espresso sport coat over open-collar white dress shirt, tailored navy chinos & brown leather loafers' },
  { id: 'male_turtleneck_exec', icon: '🖤', label: 'Architect Turtleneck Coat', desc: 'Sleek charcoal executive overcoat over fitted black cashmere turtleneck, tailored trousers & Chelsea boots' },
  { id: 'male_portrait', icon: '🎨', label: 'Portrait Tailored', desc: 'Gentleman tailored blazer & crisp dress shirt color-matched directly to his 2D portrait' },
  { id: 'male_leather_biker', icon: '🏍️', label: 'Black Leather Biker', desc: 'Rugged black moto leather jacket with chrome lapels & zipper over fitted white crewneck tee, indigo jeans & boots' },
  { id: 'male_casual_denim', icon: '👕', label: 'Muscle Tee & Denim', desc: 'Athletic short-sleeve charcoal crewneck tee showcasing sculpted arms & shoulders, indigo denim jeans & sneakers' },
  { id: 'male_henley_chinos', icon: '🍂', label: 'Fitted Henley & Chinos', desc: 'Tailored long-sleeve buttoned burgundy/olive Henley showing muscular pecs, sand chinos & suede desert boots' },
  { id: 'male_street_hoodie', icon: '🧢', label: 'Urban Bomber & Denim', desc: 'Structured dark olive/navy bomber jacket over white tee, dark slim jeans & crisp high-top sneakers' },
  { id: 'male_gym_athletic', icon: '💪', label: 'Athletic Tank & Joggers', desc: 'Fitted masculine sleeveless athletic tank highlighting broad shoulders, biceps & traps + tapered joggers' },
  { id: 'male_cyber_trench', icon: '🤖', label: 'Cyberpunk Neon Trench', desc: 'Obsidian techwear trench coat with glowing cyan circuit lapels over tactical black trousers & combat boots' },
  { id: 'male_samurai_haori', icon: '⚔️', label: 'Modern Samurai Haori', desc: 'Crimson-and-obsidian silk samurai wrap haori jacket with gold brocade trim & dark tailored hakama trousers' },
  { id: 'male_royal_prince', icon: '👑', label: 'Royal Prince Gala Coat', desc: 'Deep sapphire ceremonial royal jacket with 18K gold epaulette trim, crisp white trousers & dress boots' },
  { id: 'male_beach_linen', icon: '🌴', label: 'Riviera Linen Shirt', desc: 'Relaxed open-collar coastal sky-white linen shirt, tailored sand chinos & chestnut leather loafers' },
  { id: 'male_ankara_agbada', icon: '🌍', label: 'Royal Ankara Tunic', desc: 'Vibrant geometric West African royal gold-and-indigo embroidered tunic jacket, dark trousers & dress shoes' },
  { id: 'male_double_breasted_tux', icon: '🥂', label: 'Velvet White-Tie Tux', desc: 'Deep burgundy velvet dinner blazer with black silk lapels, crisp pleated shirt, bow tie & patent shoes' },
  { id: 'male_rockstar_leather', icon: '🎸', label: 'Glam Rock Jacket', desc: 'Silver-studded obsidian rockstar moto jacket over crimson graphic tee, black slim jeans & boots' },
  { id: 'male_athletic_tracksuit', icon: '🏆', label: 'Designer Tracksuit', desc: 'Luxury emerald-and-gold striped athletic couture zip jacket, tapered track pants & crisp white sneakers' },
  { id: 'male_trench_detective', icon: '🧥', label: 'Parisian Wool Trench', desc: 'Structured camel-tan double-breasted wool trench coat over slate turtleneck, charcoal trousers & boots' }
];

export const STUDIO_MALE_HAIRSTYLES = [
  { id: 'auto', label: 'Auto (Masculine)' },
  { id: 'exec_slick', label: '👔 Executive Slick-Back' },
  { id: 'gentleman_part', label: '💼 Classic Side Part' },
  { id: 'short_styled', label: '✂️ Textured Short Crop' },
  { id: 'buzz_fade', label: '💈 Clean Taper Fade' },
  { id: 'male_afro_fade', label: '🌀 4C High-Top Afro Fade' },
  { id: 'male_high_top_fade', label: '💈 90s Tall Flat-Top Fade' },
  { id: 'male_cornrows', label: '⚡ Sleek Sculpted Cornrows' },
  { id: 'male_locs_updo', label: '👑 Pineapple Locs Updo' },
  { id: 'male_dreads', label: '🔥 Textured Locs & Cuffs' },
  { id: 'rugged_wavy', label: '🌊 Rugged Medium Waves' },
  { id: 'male_curtains_90s', label: '💫 90s Center-Part Curtains' },
  { id: 'male_anime_spiky', label: '⚡ Cosplay Spiky Layered' },
  { id: 'ponytail', label: '⚔️ Warrior Low Ponytail' }
];

export const STUDIO_HAIR_COLORS = [
  { id: 'auto', label: 'Portrait Match', swatch: 'linear-gradient(135deg,#fde047,#f472b6,#60a5fa)', rgb: null, hi: null },
  { id: 'jet_black', label: 'Jet Black', swatch: '#0e0e13', rgb: [0.06, 0.06, 0.08], hi: [0.16, 0.16, 0.22] },
  { id: 'espresso_dark', label: 'Espresso Brown', swatch: '#2c1912', rgb: [0.18, 0.10, 0.07], hi: [0.32, 0.20, 0.14] },
  { id: 'rich_chestnut', label: 'Rich Chestnut', swatch: '#5e2f1b', rgb: [0.39, 0.19, 0.11], hi: [0.58, 0.32, 0.18] },
  { id: 'caramel_balayage', label: 'Caramel Balayage', swatch: 'linear-gradient(135deg,#3d2214,#c98a4b)', rgb: [0.34, 0.20, 0.12], hi: [0.82, 0.56, 0.30], ombre: true },
  { id: 'golden_honey', label: 'Honey Blonde', swatch: '#d8a64c', rgb: [0.84, 0.65, 0.30], hi: [0.98, 0.84, 0.50] },
  { id: 'nordic_ash_blonde', label: 'Nordic Ash Blonde', swatch: '#dcd1ba', rgb: [0.86, 0.82, 0.72], hi: [0.96, 0.94, 0.86] },
  { id: 'platinum_ice', label: 'Platinum Ice', swatch: '#eef3ff', rgb: [0.92, 0.94, 0.99], hi: [1.0, 1.0, 1.0] },
  { id: 'snow_white', label: 'Pure Snow White', swatch: '#ffffff', rgb: [0.97, 0.97, 0.99], hi: [1.0, 1.0, 1.0] },
  { id: 'silver_chrome', label: 'Silver Metallic', swatch: '#9ca8be', rgb: [0.62, 0.67, 0.76], hi: [0.88, 0.92, 0.98] },
  { id: 'strawberry_ginger', label: 'Strawberry Ginger', swatch: '#d66e3b', rgb: [0.82, 0.41, 0.22], hi: [0.96, 0.62, 0.38] },
  { id: 'fiery_copper', label: 'Fiery Copper Red', swatch: '#b83214', rgb: [0.74, 0.19, 0.08], hi: [0.94, 0.38, 0.16] },
  { id: 'ruby_crimson', label: 'Ruby Crimson', swatch: '#b50f2b', rgb: [0.72, 0.06, 0.16], hi: [0.96, 0.20, 0.32] },
  { id: 'wine_burgundy', label: 'Deep Burgundy', swatch: '#591029', rgb: [0.36, 0.06, 0.16], hi: [0.60, 0.14, 0.28] },
  { id: 'cherry_cola', label: 'Cherry Cola', swatch: '#4a0d16', rgb: [0.28, 0.05, 0.09], hi: [0.58, 0.10, 0.18] },
  { id: 'rose_gold', label: 'Rose Gold', swatch: '#e59ea9', rgb: [0.88, 0.60, 0.66], hi: [0.99, 0.78, 0.80] },
  { id: 'pastel_pink', label: 'Pastel Baby Pink', swatch: '#f9a8d4', rgb: [0.97, 0.64, 0.82], hi: [1.0, 0.82, 0.92] },
  { id: 'hot_magenta', label: 'Hot Neon Magenta', swatch: '#ec249a', rgb: [0.92, 0.14, 0.60], hi: [1.0, 0.40, 0.78] },
  { id: 'lavender_lilac', label: 'Lavender Lilac', swatch: '#c09bff', rgb: [0.74, 0.58, 0.98], hi: [0.88, 0.78, 1.0] },
  { id: 'royal_amethyst', label: 'Royal Amethyst', swatch: '#6a1cb8', rgb: [0.42, 0.11, 0.74], hi: [0.68, 0.30, 0.96] },
  { id: 'midnight_navy', label: 'Midnight Sapphire', swatch: '#122459', rgb: [0.07, 0.14, 0.36], hi: [0.18, 0.34, 0.70] },
  { id: 'electric_cobalt', label: 'Electric Cobalt', swatch: '#1664f6', rgb: [0.09, 0.39, 0.96], hi: [0.30, 0.66, 1.0] },
  { id: 'cyber_cyan', label: 'Cyber Ice Cyan', swatch: '#18e0f5', rgb: [0.10, 0.86, 0.96], hi: [0.54, 0.98, 1.0] },
  { id: 'mermaid_teal', label: 'Mermaid Teal', swatch: '#0ea59a', rgb: [0.06, 0.64, 0.60], hi: [0.24, 0.88, 0.82] },
  { id: 'emerald_forest', label: 'Emerald Green', swatch: '#0e7a42', rgb: [0.06, 0.48, 0.26], hi: [0.20, 0.78, 0.44] },
  { id: 'neon_lime', label: 'Neon Cyber Lime', swatch: '#84ec16', rgb: [0.52, 0.92, 0.09], hi: [0.78, 1.0, 0.32] },
  { id: 'sunset_ombre', label: 'Sunset Ombré', swatch: 'linear-gradient(135deg,#6a1cb8,#ec249a,#fb923c)', rgb: [0.46, 0.12, 0.68], hi: [0.98, 0.52, 0.22], ombre: true },
  { id: 'split_pink_black', label: 'Split Black & Pink', swatch: 'linear-gradient(90deg,#0f0f15 50%,#f43f9c 50%)', rgb: [0.07, 0.07, 0.10], hi: [0.96, 0.22, 0.62], split: true }
];

export const STUDIO_MAKEUP_STYLES = [
  { id: 'full_glam', icon: '💋', label: 'Full Glam Doll' },
  { id: 'editorial', icon: '✨', label: 'Runway Editorial' },
  { id: 'natural_model', icon: '🌸', label: 'Clean Casting' },
  { id: 'smokey_noir', icon: '🖤', label: 'Heavy Smokey Eyes' },
  { id: 'goth_vamp', icon: '🦇', label: 'Extreme Goth Vamp' },
  { id: 'cyber_neon', icon: '⚡', label: 'Cyber Neon Liner' },
  { id: 'e_girl_blush', icon: '🎀', label: 'Heavy E-Girl Blush' },
  { id: 'drag_cut_crease', icon: '👑', label: 'Extreme Cut-Crease' },
  { id: 'glitter_euphoria', icon: '💎', label: 'Euphoria Rhinestones' },
  { id: 'geisha_kabuki', icon: '🏮', label: 'Crimson Editorial' },
  { id: 'rockstar_smudge', icon: '🎸', label: 'Punk Smudged Kohl' },
  { id: 'sunset_prism', icon: '🌈', label: 'Neon Sunset Prism' }
];

export const STUDIO_SFW_OUTFITS = [
  { id: 'portrait_signature', icon: '🎨', label: 'Portrait Look', desc: 'Dynamically styled & color-matched to this character’s actual 2D portrait, role & bio!' },
  { id: 'couture_lingerie', icon: '🎀', label: 'Couture Lingerie', desc: 'Runway editorial sculpted 3D Chantilly lace underwire balconette bra, high-cut scalloped briefs, satin straps & sheer thigh-highs' },
  { id: 'pink_velvet', icon: '💗', label: 'Y2K Pink Velvet', desc: 'Hot-pink crushed velvet bodycon mini dress, rhinestone choker, crystal tiara & pink stilettos' },
  { id: 'fishnet_studs', icon: '🕸️', label: 'Fishnet & Studs', desc: 'Alt-goth studded black bustier corset, fishnet sleeves & tights, opera leather gloves & stilettos' },
  { id: 'leather_corset', icon: '🖤', label: 'Leather Corset', desc: 'Glossy black faux-leather sweetheart corset, fitted pencil skirt, designer glasses & stilettos' },
  { id: 'sequin_mini', icon: '✨', label: 'Ruby Sequin Mini', desc: 'Sparkling crimson sequined bodycon mini dress with silver crystal neckline trim & heels' },
  { id: 'white_glam', icon: '🤍', label: 'White Couture', desc: 'Form-fitting icy white deep-plunging couture mini dress, pearl headband, 18K gold choker & stilettos' },
  { id: 'vinyl_glam', icon: '🖤', label: 'Vinyl Couture', desc: 'Liquid-shine black patent vinyl asymmetric couture mini dress with single glossy sleeve' },
  { id: 'casting_black', icon: '📸', label: 'Casting Call Black', desc: 'Authentic model-agency black fitted casting bodysuit, tailored black trousers & pointed stilettos' },
  { id: 'corset_denim', icon: '🤎', label: 'Corset & Denim', desc: 'Sculpted bronze bustier corset, layered denim mini-over-jeans & glamorous aviator sunglasses' },
  { id: 'satin_blazer', icon: '🤍', label: 'Satin Model Blazer', desc: 'Ivory silk-satin tailored deep-V runway blazer, sleek trousers & sculpted gold statement earrings' },
  { id: 'sundress', icon: '🌸', label: 'Pastel Casting Mini', desc: 'Bright pastel-pink studio ruffled mini set with glossy pink stiletto pumps' },
  { id: 'gala', icon: '🌟', label: 'Red Carpet Gala', desc: 'Hourglass satin mermaid evening gown with gold couture lace, opera gloves & stilettos' },
  { id: 'goth_velvet_harness', icon: '🦇', label: 'Goth Harness Corset', desc: 'Dark velvet gothic corset with decorative silver-buckled harness straps, fishnet sleeves, flowing goth mini & tall stiletto boots' },
  { id: 'shibari_couture', icon: '🎀', label: 'Classy Silk Rope Couture', desc: 'Chic black runway couture dress wrapped in artistic crimson decorative silk rope knots & velvet wrist ribbons' },
  { id: 'emo_punk_plaid', icon: '🖤', label: 'Emo / Alt Plaid Mini', desc: 'Dark crimson tartan flowing pleated mini skirt, fishnet sleeves & tights, silver chain belt & tall stiletto boots' },
  { id: 'cosplay_magical', icon: '✨', label: 'Cosplay Star Uniform', desc: 'Vibrant anime/cosplay pleated flowy skirt, crisp ribbon trim, sparkling choker & glossy stilettos' },
  { id: 'cosplay_cyberpunk', icon: '🤖', label: 'Cyberpunk Netrunner', desc: 'Obsidian & glowing neon-cyan asymmetric techwear bodysuit, cyber holo-visor & futuristic metallic boots' },
  { id: 'cosplay_kunoichi', icon: '🥷', label: 'Kunoichi Ninja Silk', desc: 'Crimson & obsidian silk kimono-wrap battle corset, gold obi sash, flowing slit mini & thigh-high shinobi boots' },
  { id: 'cosplay_elf_mage', icon: '🧝‍♀️', label: 'Elven Archmage Gown', desc: 'Emerald velvet & 18K gold filigree fantasy corset gown, flowing enchanted skirt, pointed elf ears & emerald circlet' },
  { id: 'cosplay_maid_cafe', icon: '🧁', label: 'Akihabara Maid Couture', desc: 'Classic black satin bodice with crisp ruffled white lace apron, flared pleated mini, lace tights & frilly maid headband' },
  { id: 'cosplay_bunny_vip', icon: '🐰', label: 'VIP Casino Bunny', desc: 'Glossy midnight tuxedo-corset with crisp white collar & satin bow tie, sculpted 3D bunny ears & patent stilettos' },
  { id: 'cosplay_school_idol', icon: '🎀', label: 'Tokyo Idol Seifuku', desc: 'Navy & ivory pleated sailor pop-idol uniform with scarlet silk bow, stage skirt & glossy pumps' },
  { id: 'cosplay_valkyrie', icon: '🛡️', label: 'Valkyrie Battle Glam', desc: 'Burnished silver & royal sapphire armored couture corset, flowing battle mini, silver circlet & metallic tall boots' },
  { id: 'cosplay_steampunk', icon: '⚙️', label: 'Steampunk Aviator', desc: 'Rich mahogany leather & brass-buckled Victorian corset, striped flared skirt, brass goggles & lace-up boots' },
  { id: 'streetwear_y2k', icon: '🎧', label: 'Seoul Streetwear', desc: 'Cropped metallic cyber-silver bomber over fitted dark crop, sleek charcoal cargo trousers & chunky street kicks' },
  { id: 'athleisure_tennis', icon: '🎾', label: 'Tennis Club Glam', desc: 'Crisp icy-white sculpted athletic halter crop, pleated tennis mini skirt, gold bracelet & clean white court shoes' },
  { id: 'boho_festival', icon: '🌻', label: 'Boho Desert Festival', desc: 'Warm sunset-terracotta crochet crop bodice, flowy bohemian maxi skirt, gold coin waist chain & suede ankle boots' },
  { id: 'ballroom_velvet', icon: '🌌', label: 'Midnight Opera Velvet', desc: 'Deep royal sapphire crushed-velvet off-shoulder mermaid evening gown, velvet opera gloves, diamonds & crystal heels' },
  { id: 'country_glam', icon: '🤠', label: 'Country Western Glam', desc: 'Sculpted denim-and-lace western bustier, flowing flared mini, western gold buckle, cowboy hat & suede stiletto boots' },
  { id: 'cultural_silk', icon: '🌺', label: 'Heritage Silk Couture', desc: 'Vibrant cultural brocade & silk couture dress tailored to this star’s authentic nationality & regional origin' },
  { id: 'ankara_royal_gown', icon: '🌍', label: 'West African Ankara Gown', desc: 'Vibrant geometric West African Ankara wax-print royal mermaid gown with 18K gold waist sash & heels' },
  { id: 'silk_qipao_cheongsam', icon: '🐉', label: 'Crimson Silk Qipao', desc: 'Embroidered imperial scarlet-and-gold dragon brocade mandarin-collar qipao dress & satin heels' },
  { id: 'kimono_furisode', icon: '🌸', label: 'Sakura Silk Kimono', desc: 'Delicate blush-sakura floral silk kimono wrap dress cinched with gold-embroidered obi sash & heels' },
  { id: 'sari_lehenga_glam', icon: '🪔', label: 'Royal Zari Lehenga', desc: 'Vibrant magenta-and-gold zari mirror-work couture choli bodice, flowing pleated lehenga gown & gold jewels' },
  { id: 'bavarian_dirndl', icon: '🥨', label: 'Alpine Velvet Dirndl', desc: 'Emerald velvet & crisp ivory lace-trimmed corset dirndl bodice, satin apron flared skirt & heels' },
  { id: 'flamenco_ruffle', icon: '💃', label: 'Flamenco Ruffle Gown', desc: 'Dramatic Spanish crimson-and-black polka-dot tiered ruffle evening gown & scarlet dance heels' },
  { id: 'mermaid_shimmer_gown', icon: '🧜‍♀️', label: 'Iridescent Mermaid Gown', desc: 'Shimmering holographic teal-violet pearl-scale sculpted fishtail evening gown & crystal stilettos' },
  { id: 'trench_noir_chic', icon: '🕵️‍♀️', label: 'Parisian Belted Trench', desc: 'Tailored caramel couture belted double-breasted trench coat dress, sleek sleeves & stiletto boots' },
  { id: 'biker_moto_glam', icon: '🏍️', label: 'Racing Moto Jumpsuit', desc: 'High-contrast cherry-red, crisp white & onyx racing stripe faux-leather bodysuit & tall moto boots' },
  { id: 'ballet_tutu_couture', icon: '🩰', label: 'Prima Ballerina Couture', desc: 'Blush-ivory satin corset bodice, voluminous ruffled tulle ballerina skirt & satin ribbon pumps' },
  { id: 'disco_70s_jumpsuit', icon: '🪩', label: '70s Gold Disco Jumpsuit', desc: 'Dazzling liquid-gold sequin deep-V flared Studio 54 disco jumpsuit & metallic platform heels' },
  { id: 'parisian_tweed_set', icon: '🥐', label: 'Pastel Bouclé Tweed', desc: 'Classic Parisian lilac-pastel woven bouclé tweed jacket, pearl buttons, tailored mini & pumps' },
  { id: 'neon_rave_festival', icon: '🌈', label: 'Holo Rave Festival', desc: 'Iridescent neon magenta-cyan holographic rave crop corset, metallic flared skirt & cyber boots' },
  { id: 'greek_goddess_drape', icon: '🏛️', label: 'Grecian Ivory Chiton', desc: 'Flowing classical ivory pleated goddess gown cinched with 18K gold laurel belt & gold sandals' },
  { id: 'lounge', icon: '🧶', label: 'Model Off-Duty', desc: 'Cozy cable-knit off-duty model turtleneck, sleek trousers & heeled ankle boots' }
];

export const STUDIO_HAIRSTYLES = [
  { id: 'auto', label: 'Auto (Portrait & Bio)' },
  { id: 'guinean_crown_plait', label: '🇬🇳 Guinean Fulani Upward Crest' },
  { id: 'guinean_sculpted_horns', label: '🇬🇳 Guinean Upward Braided Horns' },
  { id: 'african_threading_spires', label: '👑 Vertical Threading Spires' },
  { id: 'high_afro_puff_tower', label: '☁️ High Afro Crown Tower' },
  { id: 'bantu_knots_crown', label: '🌀 Sculpted Bantu Knots' },
  { id: 'cornrow_updo_fountain', label: '✨ Braided Fountain Updo' },
  { id: 'fulani_beaded_braids', label: '💎 Fulani Beaded Crown' },
  { id: 'vertical_mohawk_coils', label: '🔥 Coily Afro-Hawk Updo' },
  { id: 'curly_voluminous', label: '🌀 Natural 4C Afro / Curls' },
  { id: 'box_braids_long', label: '✨ Long Box Braids & Gold Cuffs' },
  { id: 'dreadlocks_long', label: '🔥 Sculpted Locs & Gold Rings' },
  { id: 'braided_crown', label: '👑 4C Braided Crown & Cuffs' },
  { id: 'afro_puffs', label: '🎀 Twin 4C Afro Puffs' },
  { id: 'long_straight_silky', label: '✨ Pin-Straight Silky Long' },
  { id: 'long_wavy', label: '🌊 Long Spiral Waves' },
  { id: 'mermaid_crimped', label: '🧜‍♀️ Extra-Long Mermaid Waves' },
  { id: 'side_swept_hollywood', label: '🎬 Old-Hollywood Side Sweep' },
  { id: 'half_up_half_down', label: '🎀 Half-Up Ribbon Waves' },
  { id: 'glam_blowout', label: '💁‍♀️ Big Glam Blowout' },
  { id: 'y2k_tiara_pony', label: '👑 Y2K Tiara Ponytail' },
  { id: 'space_buns', label: '🪐 Double Space Buns & Waves' },
  { id: 'drill_twintails', label: '🌀 Anime Ojou-Sama Drills' },
  { id: 'high_bun', label: '🤍 Spiral Twisted High Bun' },
  { id: 'victorian_updo_curls', label: '🎀 Royal Ringlets Updo' },
  { id: 'french_braid_halo', label: '🌾 Dutch Halo Crown Braid' },
  { id: 'double_french_braids', label: '⚡ Boxer Double Dutch Braids' },
  { id: 'french_twist', label: '💎 Parisian French Twist' },
  { id: 'hime_cut', label: '🌸 Hime Layered Cut' },
  { id: 'wolf_shag', label: '🐺 Layered Wolf Shag' },
  { id: 'punk_spikes', label: '🖤 Punk Alt Spikes' },
  { id: 'pixie_chic', label: '✂️ Editorial Pixie Crop' },
  { id: 'sleek_bob', label: '🖤 Sleek Parisian Bob' },
  { id: 'twin_braids', label: 'Twin Braids' },
  { id: 'ponytail', label: 'High Ponytail' },
  { id: 'twintails', label: 'Twin-Tails' },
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
  const traitsTxt = Array.isArray(charDef?.personality?.traits) ? charDef.personality.traits.join(' ') : '';
  const kinkTxt = Array.isArray(charDef?.dynamics?.kinkTags) ? charDef.dynamics.kinkTags.join(' ') : '';
  const genreTxt = Array.isArray(charDef?.idealGenres) ? charDef.idealGenres.join(' ') : '';
  const txt = `${charDef?.name || ''} ${charDef?.origin || ''} ${charDef?.city || ''} ${charDef?.countryCode || ''} ${charDef?.continent || ''} ${charDef?.archetype || ''} ${charDef?.role || ''} ${charDef?.bio || ''} ${charDef?.tagline || ''} ${traitsTxt} ${kinkTxt} ${genreTxt} ${charDef?.dynamics?.powerDynamic || ''}`.toLowerCase();
  const h = hashStr(charDef?.id || charDef?.name || 'star');
  const h2 = hashStr(`${charDef?.id || 'star'}_dna`);
  const isFemale = String(charDef?.gender || 'female').toLowerCase() !== 'male';

  // 1. Authentic 27 Sub-Regional Ethnic / Racial Heritages & Melanin/Undertone Palettes
  // (ALWAYS respect explicit African / Asian / MENA / South Asian / Indigenous / Oceanic / Euro roots even for diaspora stars!)
  const charIdLow = String(charDef?.id || '').toLowerCase();
  const origTxt = `${charDef?.origin || ''} ${charDef?.city || ''} ${charDef?.countryCode || ''} ${charDef?.continent || ''} ${charDef?.name || ''}`.toLowerCase();
  const bioRootsTxt = `${origTxt} ${charDef?.bio || ''} ${charDef?.archetype || ''} ${charDef?.role || ''}`.toLowerCase();
  const hSrc = /\b(germany|austria|switzerland|deutsch|berlin|munich|vienna|zurich|france|uk|london|usa|canada|australia|ireland|scotland|netherlands|europe|de|at|ch|gb|us)\b/i.test(origTxt)
    ? origTxt
    : `${origTxt} ${txt}`;
  let heritageId = 'western';
  let skin = [0.90, 0.74, 0.62];

  const isNorthAfricanOnly = /(morocco|marrakech|casablanca|rabat|egypt|cairo|alexandria|tunisia|tunis|algeria|algiers|libya|tripoli|maghreb|berber|\bkenza\b)/i.test(origTxt);
  const isWestAfrican = !isNorthAfricanOnly && (
    /(nigeria|lagos|abuja|yoruba|igbo|hausa|ghana|accra|ghanaisch|senegal|dakar|ivory coast|côte d'ivoire|abidjan|mali|bamako|benin|togo|sierra leone|liberia|gambia|jamaica|kingston|haiti|west african|afrobeat)/i.test(bioRootsTxt) ||
    /\b(amara|imani|aya|adaeze|esinam)\b/i.test(charIdLow)
  );
  const isEastAfrican = !isNorthAfricanOnly && (
    /(ethiopia|addis|amhara|oromo|eritrea|asmara|somalia|mogadishu|kenya|nairobi|mombasa|uganda|kampala|tanzania|zanzibar|dar es salaam|rwanda|kigali|burundi|sudan|khartoum|east african|saba tekle)/i.test(bioRootsTxt) ||
    /\b(selam|zuri|neema|ineza|namono)\b/i.test(charIdLow)
  );
  const isSouthernAfrican = !isNorthAfricanOnly && (
    /(south africa|cape town|johannesburg|pretoria|durban|zulu|xhosa|tswana|khoisan|botswana|gaborone|namibia|windhoek|zimbabwe|harare|zambia|lusaka|malawi|lesotho|eswatini|mozambique|maputo|southern african)/i.test(bioRootsTxt) ||
    /\b(naledi|tangi)\b/i.test(charIdLow)
  );
  const isCentralAfrican = !isNorthAfricanOnly && (
    /(congo|kinshasa|brazzaville|cameroon|douala|yaounde|gabon|libreville|angola|luanda|central african|equatorial guinea|chad|wakanda|ororo|shuri)/i.test(bioRootsTxt) ||
    /\b(mireille|soraya)\b/i.test(charIdLow)
  );
  const isGenericSubSaharan = !isNorthAfricanOnly && (
    /(afro-soul|black heritage|sub-saharan)/i.test(bioRootsTxt) ||
    String(charDef?.continent || '').toLowerCase() === 'africa'
  );

  if (isWestAfrican) {
    heritageId = 'west_african';
    const shades = [[0.155, 0.085, 0.050], [0.185, 0.104, 0.062], [0.215, 0.122, 0.074], [0.135, 0.074, 0.044]];
    skin = charIdLow === 'amara' ? [0.175, 0.098, 0.058] : shades[h % shades.length];
  } else if (isEastAfrican) {
    heritageId = 'east_african';
    const shades = [[0.34, 0.188, 0.115], [0.295, 0.160, 0.098], [0.39, 0.222, 0.138], [0.27, 0.146, 0.088]];
    skin = charIdLow === 'selam' ? [0.34, 0.190, 0.116] : shades[h % shades.length];
  } else if (isSouthernAfrican) {
    heritageId = 'southern_african';
    const shades = [[0.23, 0.130, 0.078], [0.275, 0.158, 0.096], [0.195, 0.110, 0.066]];
    skin = shades[h % shades.length];
  } else if (isCentralAfrican) {
    heritageId = 'central_african';
    const shades = [[0.135, 0.075, 0.046], [0.165, 0.092, 0.056], [0.118, 0.066, 0.040]];
    skin = shades[h % shades.length];
  } else if (isGenericSubSaharan) {
    heritageId = ['west_african', 'east_african', 'southern_african', 'central_african'][h % 4];
    const shades = [[0.18, 0.10, 0.060], [0.33, 0.185, 0.112], [0.24, 0.135, 0.082], [0.14, 0.078, 0.048]];
    skin = shades[h % shades.length];
  } else if (charIdLow === 'hale' || /(mongolia|mongolian|ulaanbaatar|steppe|altani|kazakh|almaty|astana|buryat|kyrgyz|bishkek|uzbek|tashkent|turkmen)/i.test(bioRootsTxt)) {
    heritageId = 'mongolian';
    const shades = [[0.87, 0.73, 0.56], [0.83, 0.68, 0.51], [0.89, 0.76, 0.60]];
    skin = charIdLow === 'hale' ? [0.87, 0.73, 0.57] : shades[h % shades.length];
  } else if (charIdLow === 'graxdre' || /_(ph|id|my)$/i.test(charIdLow) || /(philippines|filipino|filipina|iloilo|ilonggo|hiligaynon|bacolod|manila|cebu|davao|makati|baguio|palawan|graxdre|indonesia|jakarta|bali|surabaya|java|malaysia|kuala lumpur|penang|malay|brunei)/i.test(bioRootsTxt)) {
    heritageId = 'filipino_malay';
    const shades = [[0.67, 0.460, 0.305], [0.62, 0.418, 0.272], [0.72, 0.505, 0.340]];
    skin = charIdLow === 'graxdre' ? [0.68, 0.468, 0.312] : shades[h % shades.length];
  } else if (/(japan|japanese|tokyo|osaka|kyoto|akihabara|kabukicho|yokohama|sapporo|fukuoka|okinawa|nagoya)/i.test(hSrc) || /_jp$/i.test(charIdLow)) {
    heritageId = 'japanese';
    const shades = [[0.97, 0.89, 0.84], [0.95, 0.86, 0.81], [0.96, 0.88, 0.83]];
    skin = shades[h % shades.length];
  } else if (/(korea|korean|seoul|busan|gangnam|hongdae|incheon|jeju|daegu|suwon)/i.test(hSrc) || /_kr$/i.test(charIdLow)) {
    heritageId = 'korean';
    const shades = [[0.96, 0.87, 0.79], [0.94, 0.84, 0.75], [0.97, 0.89, 0.81]];
    skin = shades[h % shades.length];
  } else if (/(vietnam|vietnamese|saigon|ho chi minh|hanoi|da nang|cantonese|hong kong|guangzhou|shenzhen|macau)/i.test(hSrc) || /_vn$/i.test(charIdLow)) {
    heritageId = 'southern_chinese_viet';
    const shades = [[0.84, 0.68, 0.51], [0.79, 0.62, 0.46], [0.87, 0.72, 0.56]];
    skin = shades[h % shades.length];
  } else if (/(china|chinese|beijing|shanghai|taiwan|taipei|chengdu|nanjing|chongqing|wuhan|singapore)/i.test(hSrc) || /_(cn|tw|sg)$/i.test(charIdLow)) {
    heritageId = 'han_chinese';
    const shades = [[0.93, 0.82, 0.63], [0.90, 0.78, 0.59], [0.94, 0.84, 0.66]];
    skin = shades[h % shades.length];
  } else if (/(thailand|thai|bangkok|chiang mai|phuket|laos|vientiane|cambodia|phnom penh|myanmar|yangon)/i.test(hSrc) || /_(th|kh|la|mm)$/i.test(charIdLow)) {
    heritageId = 'thai_mainland_sea';
    const shades = [[0.76, 0.575, 0.395], [0.71, 0.525, 0.355], [0.80, 0.620, 0.435]];
    skin = shades[h % shades.length];
  } else if (/(tamil|chennai|telugu|hyderabad|kerala|malayali|kochi|bangalore|bengaluru|karnataka|sri lanka|colombo|maldives|south india)/i.test(bioRootsTxt)) {
    heritageId = 'south_indian';
    const shades = [[0.44, 0.270, 0.168], [0.38, 0.228, 0.140], [0.51, 0.325, 0.205]];
    skin = shades[h % shades.length];
  } else if (/(bengal|bengali|kolkata|calcutta|bangladesh|dhaka|assam|odisha|east india)/i.test(bioRootsTxt)) {
    heritageId = 'bengali';
    const shades = [[0.56, 0.365, 0.238], [0.51, 0.325, 0.208], [0.62, 0.415, 0.275]];
    skin = shades[h % shades.length];
  } else if (/(india|indian|mumbai|delhi|punjab|punjabi|rajasthan|jaipur|bollywood|pakistan|lahore|karachi|islamabad|nepal|kathmandu|afghanistan|kabul|bhutan)/i.test(bioRootsTxt)) {
    heritageId = 'north_indian';
    const shades = [[0.68, 0.480, 0.330], [0.62, 0.425, 0.285], [0.73, 0.530, 0.375]];
    skin = shades[h % shades.length];
  } else if (isNorthAfricanOnly) {
    heritageId = 'north_african';
    const shades = [[0.74, 0.565, 0.405], [0.79, 0.620, 0.455], [0.69, 0.515, 0.365]];
    skin = shades[h % shades.length];
  } else if (/(iran|iranian|persia|persian|tehran|isfahan|shiraz|kurdish|azerbaijan|baku|armenia|georgia)/i.test(bioRootsTxt)) {
    heritageId = 'persian';
    const shades = [[0.82, 0.670, 0.505], [0.77, 0.615, 0.455], [0.85, 0.705, 0.545]];
    skin = shades[h % shades.length];
  } else if (/(dubai|uae|emirates|saudi|riyadh|jeddah|qatar|doha|kuwait|oman|muscat|bahrain|yemen|bedouin|gulf arab)/i.test(bioRootsTxt)) {
    heritageId = 'gulf_arab';
    const shades = [[0.71, 0.530, 0.375], [0.76, 0.580, 0.420], [0.67, 0.490, 0.340]];
    skin = shades[h % shades.length];
  } else if (/(lebanon|beirut|syria|damascus|palestine|jordan|amman|iraq|baghdad|levant|turkey|turkish|istanbul|ankara|izmir|arab|israel|tel aviv)/i.test(bioRootsTxt)) {
    heritageId = 'levantine_arab';
    const shades = [[0.82, 0.665, 0.500], [0.78, 0.620, 0.460], [0.85, 0.700, 0.540]];
    skin = shades[h % shades.length];
  } else if (/(aboriginal|yolngu|arrernte|noongar|indigenous australian|torres strait)/i.test(bioRootsTxt)) {
    heritageId = 'aboriginal_australian';
    const shades = [[0.20, 0.115, 0.070], [0.16, 0.090, 0.055], [0.24, 0.140, 0.086]];
    skin = shades[h % shades.length];
  } else if (/(samoa|tonga|hawaii|honolulu|maori|fiji|tahiti|polynesia|polynesian|pacific island|cook island|vanuatu|papua)/i.test(bioRootsTxt)) {
    heritageId = 'polynesian';
    const shades = [[0.58, 0.390, 0.258], [0.52, 0.345, 0.225], [0.64, 0.440, 0.295]];
    skin = shades[h % shades.length];
  } else if (/(native american|indigenous|cherokee|navajo|sioux|lakota|inuit|greenland|andean|quechua|bolivia|la paz|cusco|guatemala|mayan|amazonian|ecuador|quito)/i.test(bioRootsTxt)) {
    heritageId = 'indigenous_american';
    const shades = [[0.65, 0.450, 0.305], [0.60, 0.405, 0.270], [0.70, 0.495, 0.345]];
    skin = shades[h % shades.length];
  } else if (/(brazil|mexico|colombia|argentina|chile|peru|venezuela|cuba|puerto rico|dominican|panama|costa rica|uruguay|paraguay|latina|hispanic|rio|bogota|medell)/i.test(hSrc)) {
    heritageId = 'latina';
    const shades = [[0.78, 0.575, 0.415], [0.72, 0.515, 0.365], [0.83, 0.640, 0.480]];
    skin = shades[h % shades.length];
  } else if (/(russia|ukraine|poland|czech|slovakia|serbia|croatia|bulgaria|bosnia|slovenia|montenegro|macedonia|belarus|romania|lithuania|latvia|estonia|hungary|moscow|kyiv|warsaw|prague|belgrade|slavic|morozova)/i.test(hSrc) || /_ru$/i.test(charIdLow)) {
    heritageId = 'slavic';
    const shades = [[0.96, 0.84, 0.79], [0.94, 0.81, 0.75], [0.97, 0.86, 0.81]];
    skin = shades[h % shades.length];
  } else if (/(sweden|norway|denmark|finland|iceland|netherlands|amsterdam|nordic|stockholm|oslo|copenhagen|helsinki|reykjavik|hamburg|bremen|kiel)/i.test(hSrc)) {
    heritageId = 'nordic';
    const shades = [[0.98, 0.87, 0.83], [0.97, 0.85, 0.80]];
    skin = shades[h % shades.length];
  } else if (/(ireland|irish|dublin|cork|scotland|scottish|edinburgh|glasgow|wales|welsh|cardiff|britain|british|england|english|london|manchester|celtic|gaelic)/i.test(hSrc) || /_(ie|gb|uk)$/i.test(charIdLow)) {
    heritageId = 'celtic';
    const shades = [[0.99, 0.88, 0.85], [0.97, 0.85, 0.81]];
    skin = shades[h % shades.length];
  } else if (/(italy|italian|spain|spanish|greece|greek|portugal|portuguese|sicily|rome|milan|naples|madrid|barcelona|athens|lisbon|malta|cyprus|mediterranean)/i.test(hSrc)) {
    heritageId = 'southern_european';
    const shades = [[0.84, 0.675, 0.515], [0.80, 0.630, 0.475], [0.86, 0.705, 0.545]];
    skin = shades[h % shades.length];
  } else if (/(goth|vampire|undead|luna|raven|night)/i.test(hSrc)) {
    heritageId = 'western';
    skin = [0.92, 0.84, 0.80];
  } else {
    const shades = [[0.92, 0.77, 0.67], [0.89, 0.73, 0.61], [0.94, 0.80, 0.71]];
    skin = shades[h % shades.length];
  }

  const heritage = HERITAGE_PROFILES[heritageId] || HERITAGE_PROFILES.western;

  // 2. Real Height (cm) & 9 Distinct 3D Body Build Archetypes inferred from bio, stats, heritage & DNA!
  const cmMatch = txt.match(/\b(1[4-9]\d|20\d)\s*cm\b/i);
  let buildId;
  if (!isFemale) {
    if (/(titan|thanos|doom|hulk|broad|warrior|heavy|gladiator|boxer|wrestl)/i.test(txt) || heritageId === 'polynesian') buildId = 'male_titan';
    else if (/(lean|slim|poet|violin|nerd|hacker|elf|rogue)/i.test(txt)) buildId = 'male_lean';
    else buildId = ['male_athletic', 'male_lean', 'male_titan'][h % 3];
  } else {
    const highDance = (charDef?.stats?.dance || 0) >= 88;
    if ((cmMatch && Number(cmMatch[1]) <= 156) || /(petite|149cm|15\dcm|tiny|kawaii|idol|songbird|cute)/i.test(txt)) {
      buildId = 'petite_graceful';
    } else if (/(curvy|voluptuous|bimbo|pinup|burlesque|samba|brazil|thick|busty|goddess)/i.test(txt) || heritageId === 'polynesian') {
      buildId = 'voluptuous_curvy';
    } else if (/(warrior|fighter|athlete|boxer|widow|supergirl|wonder|amazon|soldier|martial|rogue|heroine)/i.test(txt) || (highDance && h % 2 === 0)) {
      buildId = 'athletic_toned';
    } else if (/(tall|statuesque|runway|supermodel|nordic|sweden|norway|russia|diva|sovereign|queen|vogue)/i.test(txt) || heritageId === 'east_african') {
      buildId = h % 2 === 0 ? 'tall_statuesque' : 'slim_runway';
    } else if (/(ballerina|ballet|slim|slender|paris|french|goth|vampire|elf)/i.test(txt)) {
      buildId = 'slim_runway';
    } else {
      const fBuilds = ['hourglass_glam', 'voluptuous_curvy', 'slim_runway', 'athletic_toned', 'tall_statuesque', 'petite_graceful'];
      const buildBias = (heritageId === 'latina' || AFRICAN_HERITAGES.has(heritageId)) ? 1 : (EAST_ASIAN_HERITAGES.has(heritageId) || SE_ASIAN_HERITAGES.has(heritageId)) ? 5 : 0;
      buildId = fBuilds[(h + buildBias) % fBuilds.length];
    }
  }
  const buildPreset = BODY_BUILD_PRESETS[buildId] || (isFemale ? BODY_BUILD_PRESETS.hourglass_glam : BODY_BUILD_PRESETS.male_athletic);
  let heightCm = cmMatch
    ? Math.max(146, Math.min(202, Number(cmMatch[1])))
    : isFemale
      ? Math.round(166 * buildPreset.heightMul + ((h2 % 9) - 4))
      : Math.round(178 * buildPreset.heightMul + ((h2 % 11) - 5));
  const heightScale = Math.max(0.87, Math.min(1.13, heightCm / 170));

  // Per-character unique 3D Facial DNA layered on top of all 27 sub-regional heritage morphs!
  // Tighter jitter keeps each heritage's distinct racial facial anatomy immediately unmistakable while still unique per star!
  const jitter = (shift, span) => (((h2 >> shift) & 15) / 15 - 0.5) * 2 * span;
  const isSignatureStar = charIdLow === 'hale' || charIdLow === 'graxdre' || charIdLow === 'amara' || charIdLow === 'selam' || charIdLow === 'naledi' || charIdLow === 'mireille';
  const jScale = isSignatureStar ? 0.25 : 0.85;
  const baseM = heritage.morph || {};
  const morph = {
    cheekBoost: (baseM.cheekBoost || 1.04) + jitter(0, 0.07 * jScale),
    cheekFull: (baseM.cheekFull || 1.00) + jitter(1, 0.05 * jScale),
    chinNarrow: (baseM.chinNarrow || 1.00) + jitter(3, 0.05 * jScale),
    noseWidth: (baseM.noseWidth || 0.98) + jitter(4, 0.06 * jScale),
    noseBridge: (baseM.noseBridge || 1.02) + jitter(8, 0.07 * jScale),
    noseTipRound: (baseM.noseTipRound || 1.00) + jitter(10, 0.05 * jScale),
    noseTipUp: (baseM.noseTipUp || 1.00) + jitter(14, 0.05 * jScale),
    noseAquiline: Math.max(0, (baseM.noseAquiline || 0.0) + jitter(2, 0.04 * jScale)),
    noseScale: baseM.noseScale || 1.0,
    lipFull: (baseM.lipFull || 1.06) + jitter(12, 0.08 * jScale),
    jawSoft: (baseM.jawSoft || 1.04) + jitter(16, 0.07 * jScale),
    eyeTilt: (baseM.eyeTilt || 0.02) + jitter(20, 0.025 * jScale),
    faceWidth: (baseM.faceWidth || 1.00) + jitter(24, 0.028 * jScale),
    faceLen: (baseM.faceLen || 1.00) + jitter(6, 0.022 * jScale),
    foreheadH: (baseM.foreheadH || 1.00) + jitter(18, 0.025 * jScale),
    midfaceProj: (baseM.midfaceProj || 1.00) + jitter(22, 0.025 * jScale),
    browRidge: (baseM.browRidge || 1.00) + jitter(26, 0.045 * jScale),
    epicanthicFold: baseM.epicanthicFold || 0.0
  };

  // 3. Authentic Personality Archetype!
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

  // 4. Hair color + Secondary Highlight / Dip-Dye Tips (sub-regional natural pigments!)
  let hair = [0.14, 0.10, 0.09];
  let twoToneHair = null;
  if (/(harley|giggles)/i.test(txt)) {
    hair = [0.88, 0.76, 0.44];
    twoToneHair = [0.92, 0.20, 0.56]; // iconic Harley pink/blue vibe!
  } else if (/(blonde|supergirl|golden hair|barbie|paris)/i.test(txt) || (heritageId === 'nordic' && h % 3 !== 2)) {
    hair = heritageId === 'nordic' ? [[0.86, 0.74, 0.44], [0.76, 0.62, 0.36]][h % 2] : [0.85, 0.70, 0.38];
  } else if (/(redhead|ginger|crimson hair|black widow|batgirl|barbara|jean grey|wanda|poison ivy|scarlet witch)/i.test(txt) || (heritageId === 'celtic' && h % 3 === 0)) {
    hair = [0.68, 0.21, 0.14];
  } else if (/(silver hair|white hair|platinum hair|platinum blonde|ororo|snow queen|watcher|storm)/i.test(txt)) {
    hair = [0.84, 0.86, 0.92];
  } else if (/(pink hair|pastel hair|kawaii idol)/i.test(txt)) {
    hair = [0.90, 0.40, 0.66];
  } else if (/(blue hair|cyberpunk|jinx)/i.test(txt)) {
    hair = [0.22, 0.48, 0.88]; twoToneHair = [0.58, 0.22, 0.86];
  } else if (/(purple hair|violet hair|raven|amethyst)/i.test(txt)) {
    hair = [0.44, 0.22, 0.66];
  } else if (/(brown hair|brunette|chestnut)/i.test(txt)) {
    hair = [0.30, 0.19, 0.13];
  } else if (DARK_HAIR_HERITAGES.has(heritageId)) {
    const darkHairs = [[0.06, 0.048, 0.050], [0.09, 0.065, 0.055], [0.13, 0.085, 0.065]];
    hair = (charIdLow === 'hale' || charIdLow === 'graxdre' || charIdLow === 'amara' || AFRICAN_HERITAGES.has(heritageId) || heritageId === 'mongolian' || heritageId === 'aboriginal_australian')
      ? [0.055, 0.044, 0.046]
      : darkHairs[h % darkHairs.length];
  } else if (heritageId === 'southern_european') {
    const medHairs = [[0.10, 0.075, 0.065], [0.17, 0.11, 0.085], [0.24, 0.15, 0.10]];
    hair = medHairs[h % medHairs.length];
  } else if (heritageId === 'slavic') {
    const slavHairs = [[0.56, 0.42, 0.24], [0.36, 0.24, 0.15], [0.74, 0.58, 0.34], [0.26, 0.17, 0.11]];
    hair = slavHairs[h % slavHairs.length];
  } else if (heritageId === 'celtic') {
    const celtHairs = [[0.64, 0.25, 0.14], [0.34, 0.21, 0.13], [0.72, 0.54, 0.30]];
    hair = celtHairs[h % celtHairs.length];
  } else {
    const hairs = [[0.11, 0.09, 0.09], [0.26, 0.16, 0.11], [0.40, 0.25, 0.15], [0.60, 0.42, 0.22], [0.78, 0.60, 0.32]];
    hair = hairs[h % hairs.length];
  }
  const hairHighlight = twoToneHair || [
    Math.min(1, hair[0] * 1.24 + 0.05),
    Math.min(1, hair[1] * 1.20 + 0.04),
    Math.min(1, hair[2] * 1.16 + 0.03)
  ];

  // 5. Heritage, Role & Subculture-Matched Complex 3D Hairstyle (4C–4B coily/braided vs straight East Asian vs wavy MENA/South Euro/South Indian!)
  let hairstyle = isFemale ? 'long_wavy' : 'gentleman_part';
  if (!isFemale) {
    if (AFRICAN_HERITAGES.has(heritageId) && !/\b(long\s*hair)\b/i.test(txt)) {
      hairstyle = ['male_afro_fade', 'male_high_top_fade', 'male_cornrows', 'male_locs_updo', 'male_dreads', 'buzz_fade'][h % 6];
    } else if (/\b(dread|loc|rasta|jamaica)\b/i.test(txt)) hairstyle = h % 2 === 0 ? 'male_locs_updo' : 'male_dreads';
    else if (/\b(anime|cosplay|cyber|gamer|esport)\b/i.test(txt)) hairstyle = 'male_anime_spiky';
    else if (/\b(long\s*hair|long-haired|metalhead|heavy\s*metal|wizard|samurai|viking|geralt)\b/i.test(txt) || heritageId === 'polynesian') hairstyle = 'ponytail';
    else if (/(ceo|boss|showrunner|executive|suit|aristocrat|paris|royal|gentleman|freder|julian|damien|viktor)/i.test(txt)) hairstyle = h % 2 === 0 ? 'exec_slick' : 'gentleman_part';
    else if (/(athlete|boxer|soldier|tactical|military|marine|gym|fighter|wrestl)/i.test(txt)) hairstyle = 'buzz_fade';
    else if (/(surf|latino|actor|artist|musician|poet|casual|romantic|rafael|mateo|leo)/i.test(txt) || MENA_HERITAGES.has(heritageId) || heritageId === 'southern_european') hairstyle = h % 2 === 0 ? 'rugged_wavy' : 'male_curtains_90s';
    else hairstyle = ['exec_slick', 'gentleman_part', 'short_styled', 'rugged_wavy', 'male_curtains_90s', 'male_anime_spiky'][h % 6];
  } else if (charIdLow === 'hale') {
    hairstyle = 'long_straight_silky';
  } else if (charIdLow === 'graxdre') {
    hairstyle = 'long_wavy';
  } else if (charIdLow === 'amara') {
    hairstyle = 'box_braids_long';
  } else if (/(guinea|conakry|fula|fulani|bissau|senegal|mali|sierra\s*leone|gambia)/i.test(txt)) {
    const guineanStyles = [
      'guinean_crown_plait', 'guinean_sculpted_horns', 'african_threading_spires',
      'high_afro_puff_tower', 'fulani_beaded_braids', 'bantu_knots_crown', 'cornrow_updo_fountain'
    ];
    hairstyle = guineanStyles[h % guineanStyles.length];
  } else if (AFRICAN_HERITAGES.has(heritageId) && !/(straight|bob)/i.test(txt)) {
    // Huge authentic African & Guinean upward natural hair diversity!
    const afStyles = heritageId === 'west_african' || heritageId === 'central_african'
      ? ['guinean_crown_plait', 'guinean_sculpted_horns', 'african_threading_spires', 'high_afro_puff_tower', 'bantu_knots_crown', 'cornrow_updo_fountain', 'fulani_beaded_braids', 'curly_voluminous', 'box_braids_long', 'afro_puffs', 'braided_crown', 'dreadlocks_long']
      : ['high_afro_puff_tower', 'bantu_knots_crown', 'cornrow_updo_fountain', 'curly_voluminous', 'box_braids_long', 'dreadlocks_long', 'afro_puffs', 'braided_crown', 'vertical_mohawk_coils'];
    hairstyle = afStyles[h % afStyles.length];
  } else if (heritageId === 'aboriginal_australian' || heritageId === 'south_indian') {
    hairstyle = ['curly_voluminous', 'long_wavy', 'half_up_half_down', 'side_swept_hollywood'][h % 4];
  } else if (/(punk|mohawk|anarchy|metalhead)/i.test(txt)) {
    hairstyle = ['punk_spikes', 'wolf_shag', 'pixie_chic'][h % 3];
  } else if (/(goth|emo|rock|witch|vampire|raven|alt)/i.test(txt)) {
    hairstyle = ['wolf_shag', 'goth_bangs', 'long_straight_silky', 'space_buns'][h % 4];
  } else if (/(cyber|sci-fi|hacker|netrunner|rave|dj|neon)/i.test(txt)) {
    hairstyle = ['space_buns', 'pixie_chic', 'sleek_bob', 'wolf_shag'][h % 4];
  } else if (/(anime|tokyo|kyoto|geisha|kawaii|shrine|samurai|cosplay|idol|maid)/i.test(txt)) {
    hairstyle = ['hime_cut', 'drill_twintails', 'twintails', 'space_buns', 'half_up_half_down'][h % 5];
  } else if (EAST_ASIAN_HERITAGES.has(heritageId) && h % 2 === 0) {
    hairstyle = ['long_straight_silky', 'hime_cut', 'sleek_bob', 'half_up_half_down'][h % 4];
  } else if (/(paris|french|cabaret|jazz|opera|broadway|aristocrat|classical|hollywood)/i.test(txt)) {
    hairstyle = ['side_swept_hollywood', 'french_twist', 'sleek_bob', 'high_bun'][h % 4];
  } else if (/(bimbo|y2k|barbie|glam|supermodel|diva|princess|queen)/i.test(txt)) {
    hairstyle = ['glam_blowout', 'y2k_tiara_pony', 'side_swept_hollywood', 'half_up_half_down'][h % 4];
  } else if (/(bun|ballerina|elegant|royal|nurse)/i.test(txt)) {
    hairstyle = h % 2 === 0 ? 'high_bun' : 'french_twist';
  } else if (/(braid|viking|nordic|folklore|warrior|archer)/i.test(txt)) {
    hairstyle = h % 2 === 0 ? 'twin_braids' : 'half_up_half_down';
  } else if (/(harley|twintail|gamer)/i.test(txt)) {
    hairstyle = ['twintails', 'drill_twintails', 'space_buns'][h % 3];
  } else if (/(ponytail|athlete|sport|runner|trainer|agent|widow|soldier|tennis)/i.test(txt)) {
    hairstyle = ['ponytail', 'pixie_chic', 'half_up_half_down'][h % 3];
  } else if (/(afro|curly|curls|jamaica|brazil|samba|disco)/i.test(txt)) {
    hairstyle = h % 2 === 0 ? 'curly_voluminous' : 'dreadlocks_long';
  } else {
    const fStyles = [
      'long_straight_silky', 'long_wavy', 'side_swept_hollywood', 'half_up_half_down',
      'glam_blowout', 'space_buns', 'high_bun', 'french_twist',
      'hime_cut', 'wolf_shag', 'pixie_chic', 'ponytail', 'sleek_bob', 'twin_braids'
    ];
    hairstyle = fStyles[h % fStyles.length];
  }

  // 6. Heritage-appropriate natural eye colors + vibrant fantasy/hero overrides!
  const deepDarkEyePalette = [[0.14, 0.08, 0.05], [0.20, 0.11, 0.06], [0.26, 0.15, 0.08]];
  const nordicCelticEyePalette = [[0.18, 0.50, 0.84], [0.26, 0.56, 0.66], [0.18, 0.58, 0.38], [0.42, 0.56, 0.72]];
  const slavicEyePalette = [[0.18, 0.52, 0.80], [0.20, 0.56, 0.38], [0.46, 0.38, 0.18], [0.30, 0.22, 0.14]];
  const variedEyePalette = [[0.26, 0.16, 0.10], [0.16, 0.48, 0.80], [0.16, 0.56, 0.36], [0.48, 0.32, 0.14], [0.48, 0.26, 0.72]];
  const isFantasyEye = /(cyber|anime|magic|elf|witch|cosplay)/i.test(txt);
  const useDarkEyes = (DARK_HAIR_HERITAGES.has(heritageId) || heritageId === 'southern_european') && !isFantasyEye;
  const eyes = charIdLow === 'hale'
    ? [0.14, 0.08, 0.05]
    : charIdLow === 'graxdre'
      ? [0.20, 0.11, 0.06]
      : charIdLow === 'amara' || charIdLow === 'selam'
        ? [0.15, 0.08, 0.05]
        : useDarkEyes
          ? deepDarkEyePalette[h % deepDarkEyePalette.length]
          : (heritageId === 'nordic' || heritageId === 'celtic') && !isFantasyEye
            ? nordicCelticEyePalette[h % nordicCelticEyePalette.length]
            : heritageId === 'slavic' && !isFantasyEye
              ? slavicEyePalette[h % slavicEyePalette.length]
              : variedEyePalette[h % variedEyePalette.length];

  // 7. Distinct Makeup, Lip Tone, Freckles, Beauty Mark & Trait-Matched Default Couture!
  const isAltDark = /(goth|punk|metal|vampire|witch|assassin|noir|dark|emo|leather|rock)/i.test(txt);
  const femLipShades = isAltDark
    ? [[0.38, 0.08, 0.18], [0.22, 0.06, 0.12], [0.56, 0.10, 0.20]] // deep vampy wine / dark berry / crimson
    : [
        [0.74, 0.34, 0.40], // soft editorial dusty rose
        [0.68, 0.28, 0.35], // velvet berry mauve
        [0.78, 0.40, 0.44], // warm satin nude-rose
        [0.76, 0.20, 0.30]  // classic runway crimson-rose
      ];
  const lip = isFemale
    ? (charIdLow === 'graxdre'
      ? [0.76, 0.36, 0.34]
      : charIdLow === 'hale'
        ? [0.78, 0.35, 0.34]
        : (AFRICAN_HERITAGES.has(heritageId) || heritageId === 'aboriginal_australian') && !isAltDark
          ? [0.50, 0.22, 0.21]
          : (SE_ASIAN_HERITAGES.has(heritageId) || SOUTH_ASIAN_HERITAGES.has(heritageId)) && !isAltDark
            ? [0.72, 0.35, 0.34]
            : femLipShades[h % femLipShades.length])
    : [skin[0] * 0.88, skin[1] * 0.78, skin[2] * 0.74];

  const acc = hexToRgb(charDef?.accent || '#f0b85b', 1).slice(0, 3);
  const darkBase = [0.15 + (h % 5) * 0.03, 0.12 + ((h >> 3) % 4) * 0.03, 0.22 + ((h >> 6) % 5) * 0.04];

  // Trait-authentic default outfit, accessory & makeup/grooming so EVERY cast member immediately looks distinct!
  let autoOutfitId = 'portrait_signature';
  let autoAccessory = 'auto';
  let autoMakeup = 'full_glam';
  if (!isFemale) {
    if (/(cyber|hacker|netrunner|sci-fi|neon)/i.test(txt)) {
      autoOutfitId = 'male_cyber_trench';
      autoAccessory = 'exec_shades';
    } else if (/(samurai|ninja|tokyo|kyoto|ronin|martial)/i.test(txt)) {
      autoOutfitId = 'male_samurai_haori';
      autoAccessory = 'auto';
    } else if (/(biker|punk|metal|goth|vampire|rock|rebel|dark|rogue)/i.test(txt)) {
      autoOutfitId = 'male_leather_biker';
      autoAccessory = 'leather_cuff';
    } else if (/(tuxedo|gala|opera|jazz|aristocrat|royal|monaco|cabaret|gentleman|prince)/i.test(txt)) {
      autoOutfitId = ['male_tuxedo', 'male_ivory_gentleman', 'male_royal_prince'][h % 3];
      autoAccessory = 'classic_tie_bar';
    } else if (/(ceo|boss|showrunner|director|executive|business|lawyer|banker|freder|julian|damien|viktor)/i.test(txt)) {
      autoOutfitId = h % 2 === 0 ? 'male_bespoke_navy' : 'male_charcoal_ceo';
      autoAccessory = 'gentleman_watch';
    } else if (/(beach|island|summer|surf|tropical|mediterranean)/i.test(txt)) {
      autoOutfitId = 'male_beach_linen';
      autoAccessory = 'exec_shades';
    } else if (/(athlete|fighter|boxer|wrestl|warrior|gym|sport|hero|titan|orc)/i.test(txt)) {
      autoOutfitId = h % 2 === 0 ? 'male_gym_athletic' : 'male_casual_denim';
      autoAccessory = 'leather_cuff';
    } else if (/(nerd|professor|coder|scientist|architect|doctor|writer)/i.test(txt)) {
      autoOutfitId = h % 2 === 0 ? 'male_turtleneck_exec' : 'male_smart_business';
      autoAccessory = 'round_glasses';
    } else {
      const mDefaults = ['male_bespoke_navy', 'male_smart_business', 'male_charcoal_ceo', 'male_henley_chinos', 'male_casual_denim', 'male_turtleneck_exec', 'male_beach_linen', 'male_royal_prince'];
      autoOutfitId = mDefaults[h % mDefaults.length];
      autoAccessory = ['gentleman_watch', 'classic_tie_bar', 'exec_shades', 'auto'][h % 4];
    }
    autoMakeup = (/(beard|viking|rugged|warrior|biker|titan|older|mature)/i.test(txt) || heritageId === 'gulf_arab' || (MENA_HERITAGES.has(heritageId) && h % 2 === 0))
      ? 'trimmed_beard'
      : (/(ceo|clean|boyband|idol|prince|young)/i.test(txt) || EAST_ASIAN_HERITAGES.has(heritageId))
        ? 'clean_shave'
        : ['designer_stubble', 'clean_shave', 'trimmed_beard'][h % 3];
  } else if (charDef?.id === 'hale') {
    autoOutfitId = 'portrait_signature';
    autoAccessory = 'round_glasses';
    autoMakeup = 'full_glam';
  } else if (charDef?.id === 'graxdre') {
    autoOutfitId = 'portrait_signature';
    autoAccessory = 'gold_goddess';
    autoMakeup = 'full_glam';
    hairstyle = 'long_wavy';
  } else if (/(cyber|hacker|netrunner|sci-fi|neon|futur)/i.test(txt)) {
    autoOutfitId = 'cosplay_cyberpunk';
    autoAccessory = 'cyber_visor';
    autoMakeup = 'editorial';
  } else if (/(ninja|kunoichi|samurai|shinobi|katana|shrine)/i.test(txt)) {
    autoOutfitId = 'cosplay_kunoichi';
    autoAccessory = 'heritage_crown';
    autoMakeup = 'editorial';
  } else if (/(elf|mage|wizard|druid|fantasy|sorcer|fae|magic|wow|warcraft)/i.test(txt)) {
    autoOutfitId = 'cosplay_elf_mage';
    autoAccessory = 'elf_circlet';
    autoMakeup = 'editorial';
  } else if (/(maid|akihabara|cafe|waitress|butler)/i.test(txt)) {
    autoOutfitId = 'cosplay_maid_cafe';
    autoAccessory = 'maid_frill';
    autoMakeup = 'full_glam';
  } else if (/(bunny|casino|vegas|vip|croupier)/i.test(txt)) {
    autoOutfitId = 'cosplay_bunny_vip';
    autoAccessory = 'bunny_ears';
    autoMakeup = 'full_glam';
  } else if (/(valkyrie|viking|shieldmaiden|paladin|knight|armor)/i.test(txt)) {
    autoOutfitId = 'cosplay_valkyrie';
    autoAccessory = 'heritage_crown';
    autoMakeup = 'editorial';
  } else if (/(steampunk|clockwork|aviator|inventor|victorian)/i.test(txt)) {
    autoOutfitId = 'cosplay_steampunk';
    autoAccessory = 'steampunk_goggles';
    autoMakeup = 'editorial';
  } else if (/(idol|seifuku|school|akiba|kpop|jpop|cheer)/i.test(txt)) {
    autoOutfitId = h % 2 === 0 ? 'cosplay_school_idol' : 'cosplay_magical';
    autoAccessory = h % 2 === 0 ? 'cosplay_neko' : 'y2k_bunny';
    autoMakeup = 'full_glam';
  } else if (/(tennis|athlete|sport|fitness|runner|gym)/i.test(txt)) {
    autoOutfitId = 'athleisure_tennis';
    autoAccessory = 'minimal';
    autoMakeup = 'natural_model';
  } else if (/(street|hiphop|rap|dj|urban|seoul|skate)/i.test(txt)) {
    autoOutfitId = 'streetwear_y2k';
    autoAccessory = 'gold_goddess';
    autoMakeup = 'editorial';
  } else if (/(boho|festival|desert|hippie|indie|acoustic)/i.test(txt)) {
    autoOutfitId = 'boho_festival';
    autoAccessory = 'gold_goddess';
    autoMakeup = 'natural_model';
  } else if (/(punk|metal|goth|vampire|witch|emo|demon)/i.test(txt)) {
    autoOutfitId = ['fishnet_studs', 'goth_velvet_harness', 'emo_punk_plaid', 'leather_corset'][h % 4];
    autoAccessory = ['devil_horns', 'studded_choker', 'goth_emo_pack', 'lace_choker'][h % 4];
    autoMakeup = 'editorial';
  } else if (/(jazz|cabaret|diva|broadway|opera|gala|royal|queen)/i.test(txt)) {
    autoOutfitId = ['ballroom_velvet', 'gala', 'sequin_mini', 'portrait_signature'][h % 4];
    autoAccessory = ['gold_goddess', 'diamond_collar', 'angel_halo'][h % 3];
    autoMakeup = 'full_glam';
  } else if (/(y2k|bimbo|barbie|kawaii|pop)/i.test(txt)) {
    autoOutfitId = ['pink_velvet', 'sundress', 'cosplay_magical'][h % 3];
    autoAccessory = h % 2 === 0 ? 'y2k_bunny' : 'bunny_ears';
    autoMakeup = 'full_glam';
  } else if (/(warrior|assassin|widow|hero|agent|tactical)/i.test(txt)) {
    autoOutfitId = h % 2 === 0 ? 'vinyl_glam' : 'casting_black';
    autoAccessory = 'heart_choker';
    autoMakeup = 'editorial';
  } else if (/(nerd|gamer|scientist|coder|barbara|oracle|librarian|office|ceo)/i.test(txt)) {
    autoOutfitId = ['leather_corset', 'satin_blazer', 'cosplay_steampunk'][h % 3];
    autoAccessory = h % 2 === 0 ? 'round_glasses' : 'lace_choker';
    autoMakeup = 'natural_model';
  } else if (/(country|denim|ranch|summer|beach|brazil|latina)/i.test(txt)) {
    autoOutfitId = ['corset_denim', 'boho_festival', 'country_glam', 'portrait_signature'][h % 4];
    autoAccessory = 'gold_goddess';
    autoMakeup = 'editorial';
  } else {
    // Rich high-fashion + global cultural + cosplay variance across the global roster!
    const generalOutfits = [
      'portrait_signature', 'ankara_royal_gown', 'silk_qipao_cheongsam', 'kimono_furisode',
      'sari_lehenga_glam', 'bavarian_dirndl', 'flamenco_ruffle', 'mermaid_shimmer_gown',
      'trench_noir_chic', 'biker_moto_glam', 'ballet_tutu_couture', 'disco_70s_jumpsuit',
      'parisian_tweed_set', 'neon_rave_festival', 'greek_goddess_drape',
      'cultural_silk', 'ballroom_velvet', 'streetwear_y2k', 'boho_festival',
      'athleisure_tennis', 'satin_blazer', 'sequin_mini', 'white_glam', 'gala'
    ];
    if (AFRICAN_HERITAGES.has(heritageId) && h % 2 === 0) {
      autoOutfitId = 'ankara_royal_gown';
    } else if (SOUTH_ASIAN_HERITAGES.has(heritageId) && h % 2 === 0) {
      autoOutfitId = 'sari_lehenga_glam';
    } else if (heritageId === 'japanese' && h % 2 === 0) {
      autoOutfitId = 'kimono_furisode';
    } else if ((heritageId === 'han_north' || heritageId === 'han_south') && h % 2 === 0) {
      autoOutfitId = 'silk_qipao_cheongsam';
    } else if (/(germany|austria|bavaria|munich|swiss|alpine)/i.test(txt) && h % 3 === 0) {
      autoOutfitId = 'bavarian_dirndl';
    } else if (/(spain|madrid|seville|flamenco|latina|mexico|colombia|argentina)/i.test(txt) && h % 3 === 0) {
      autoOutfitId = 'flamenco_ruffle';
    } else {
      autoOutfitId = generalOutfits[h % generalOutfits.length];
    }
    autoAccessory = AFRICAN_HERITAGES.has(heritageId)
      ? ['gold_goddess', 'auto', 'minimal'][h % 3]
      : (SOUTH_ASIAN_HERITAGES.has(heritageId) || MENA_HERITAGES.has(heritageId))
        ? ['gold_goddess', 'heritage_crown', 'auto'][h % 3]
        : ['auto', 'gold_goddess', 'lace_choker', 'heart_choker', 'minimal'][h % 5];
    autoMakeup = ['full_glam', 'editorial', 'natural_model'][h % 3];
  }

  // Portrait Signature cut derived from character archetype (bodycon / flared / gown / trousers + plunge / corset / scoop!)
  const portraitCut = {
    skirt: !isFemale ? null : /(warrior|agent|athlete|scientist|ceo|coder|tactical)/i.test(txt) ? null : /(gala|opera|royal|princess|queen)/i.test(txt) ? 'gown' : /(kawaii|idol|cute|sweet|nurse|cheer|school)/i.test(txt) ? 'flared' : /(office|noir|jazz|boss|librarian)/i.test(txt) ? 'pencil' : 'bodycon',
    neckline: /(kawaii|sweet|nurse|athlete|scientist)/i.test(txt) ? 'scoop' : /(goth|cabaret|corset|rock|burlesque|diva)/i.test(txt) ? 'corset' : 'plunge',
    longSleeves: !isFemale || /(cozy|winter|paris|royal|scientist|witch|goth)/i.test(txt)
  };

  const nailShades = isAltDark
    ? [[0.06, 0.05, 0.08], [0.46, 0.05, 0.14], [0.24, 0.08, 0.36]]
    : [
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

  const hasFreckles = /(redhead|ginger|freckl|ireland|scottish|country|summer|barbara|batgirl)/i.test(txt) || (heritageId === 'celtic' && h % 2 === 0) || (heritageId === 'nordic' && h % 3 === 0);

  return {
    isFemale,
    heritageId,
    heritageLabel: heritage.label,
    eyeStyle: heritage.eyeStyle || 'standard',
    browStyle: heritage.browStyle || 'standard',
    browScaleY: heritage.browScaleY || 0.90,
    mouthWidth: heritage.mouthWidth || 1.0,
    lipEvert: heritage.lipEvert ?? 0.20,
    skinRough: heritage.skinRough ?? 0.48,
    hairVol: heritage.hairVol ?? 1.0,
    eyeScale: heritage.eyeScale || 1.0,
    eyeSpacing: heritage.eyeSpacing || 0.0,
    eyeDepth: heritage.eyeDepth || 0.0,
    buildId,
    buildLabel: buildPreset.label,
    bodyMorph: buildPreset,
    heightCm,
    heightScale,
    morph,
    curveScale: Math.max(heritage.curveScale || 1.0, isFemale ? 1.02 : 1.0),
    eyeTiltRad: heritage.eyeTiltRad + jitter(28, 0.025),
    personalityId,
    personality,
    skin,
    hair,
    hairHighlight,
    twoToneHair,
    eyes,
    lip,
    hairstyle,
    makeupStyle: autoMakeup,
    autoMakeup,
    autoOutfitId,
    autoAccessory,
    portraitCut,
    hasFreckles,
    smokyEyes: isAltDark,
    outfitPrimary: acc,
    outfitSecondary: darkBase,
    outfitTrim: [0.98, 0.88, 0.56],
    nailCol,
    usesSkirt: Boolean(portraitCut.skirt),
    bigRoundGlasses: charDef?.id === 'hale',
    roundGlasses: charDef?.id === 'hale' || /\b(round\s*glasses|gold[- ]rimmed\s*glasses|wire[- ]rimmed\s*glasses|circle\s*glasses)\b/i.test(txt),
    glasses: charDef?.id === 'hale' || /(nerd|glasses|scientist|professor|coder|librarian|oracle|barbara)/i.test(txt)
  };
}

// =========================================================================
// 6-ZONE 2D PORTRAIT ANALYZER (QUANTILE/MEDIAN SAMPLER — IMMUNE TO STAGE SPOTLIGHTS
// & SPECULAR GLARE! READS TRUE DARK/BLONDE/RED/COLORED HAIR, MELANIN-ACCURATE SKIN,
// INFERRED HAIR LENGTH, LIP TONE & REAL OUTFIT PALETTE FROM EVERY 2D PORTRAIT!)
// =========================================================================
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

    const lumaOf = (p) => p[0] * 0.299 + p[1] * 0.587 + p[2] * 0.114;
    const satOf = (p) => Math.max(p[0], p[1], p[2]) - Math.min(p[0], p[1], p[2]);

    const collectBox = (x0, y0, x1, y1, filterFn = null) => {
      const pts = [];
      for (let y = Math.floor(y0 * sh); y < Math.floor(y1 * sh); y++) {
        for (let x = Math.floor(x0 * sw); x < Math.floor(x1 * sw); x++) {
          const i = (y * sw + x) * 4;
          const pr = data[i] / 255, pg = data[i + 1] / 255, pb = data[i + 2] / 255;
          if (filterFn && !filterFn(pr, pg, pb)) continue;
          pts.push([pr, pg, pb]);
        }
      }
      return pts;
    };

    // Percentile-band average by luminance: eliminates specular glare & stray stage bokeh lights!
    const quantileAvg = (pts, qLo = 0.20, qHi = 0.60, minCount = 10) => {
      if (pts.length < minCount) return null;
      pts.sort((a, b) => lumaOf(a) - lumaOf(b));
      const lo = Math.floor(pts.length * qLo);
      const hi = Math.max(lo + 1, Math.floor(pts.length * qHi));
      let r = 0, gr = 0, b = 0;
      const n = hi - lo;
      for (let k = lo; k < hi; k++) {
        r += pts[k][0]; gr += pts[k][1]; b += pts[k][2];
      }
      return [r / n, gr / n, b / n];
    };

    // Melanin-inclusive skin classifier (down to luma 0.08 so rich African skin tones are captured faithfully!)
    const isSkinPx = (r, gr, b) => {
      const l = r * 0.299 + gr * 0.587 + b * 0.114;
      return l > 0.08 && l < 0.90 && r >= gr * 0.93 && r >= b * 1.04 && (r - b) < 0.48;
    };

    // 1. Skin tone from mid-face / cheeks using 20%-58% luminance band (ignores specular beauty-dish hot spots!)
    const skinPts = collectBox(0.37, 0.28, 0.63, 0.50, isSkinPx);
    const sampledSkin = quantileAvg(skinPts, 0.20, 0.58, 12);

    // 2. Hair color from tight upper crown (y=0.07..0.19 — ABOVE forehead hairline! NEVER filter with !isSkinPx because warm chestnut/brunette/auburn/golden hair shares the R>G>B hue wedge with skin!)
    const crownPts = collectBox(0.38, 0.07, 0.62, 0.19, (r, gr, b) => {
      const l = r * 0.299 + gr * 0.587 + b * 0.114;
      return l > 0.03 && l < 0.96;
    });
    const notFaceSkin = (r, gr, b) => !sampledSkin || Math.hypot(r - sampledSkin[0], gr - sampledSkin[1], b - sampledSkin[2]) > 0.13;
    const sidePts = collectBox(0.22, 0.22, 0.34, 0.44, (r, gr, b) => notFaceSkin(r, gr, b) && (r + gr + b) > 0.08);
    const hairPts = crownPts.length >= 20 ? crownPts : crownPts.concat(sidePts);
    const sampledHair = quantileAvg(hairPts, 0.14, 0.52, 10);

    // 3. Infer hair length (check if pixels matching sampledHair cascade down along shoulders y=0.42..0.72!)
    let portraitLongHair = null;
    if (sampledHair) {
      const hairMatch = (r, gr, b) => notFaceSkin(r, gr, b) && Math.hypot(r - sampledHair[0], gr - sampledHair[1], b - sampledHair[2]) < 0.19;
      const shL = collectBox(0.16, 0.42, 0.34, 0.72, hairMatch);
      const shR = collectBox(0.66, 0.42, 0.84, 0.72, hairMatch);
      portraitLongHair = (shL.length + shR.length) >= 48;
    }

    // 4. Lip color from mouth zone
    const lipPts = collectBox(0.42, 0.48, 0.58, 0.58, (r, gr, b) => r > gr * 1.12 && r > b * 1.05 && r > 0.16 && r < 0.90);
    const sampledLip = quantileAvg(lipPts, 0.25, 0.65, 8);

    // 5. Real Outfit primary & secondary colors from lower-center bodice (0.28..0.72, y=0.76..0.96)
    const outfitPts = collectBox(0.28, 0.76, 0.72, 0.96, (r, gr, b) => !isSkinPx(r, gr, b) && (r + gr + b) > 0.06);
    const satOutfitPts = outfitPts.filter((p) => satOf(p) > 0.16);
    const sampledOutfitMain = quantileAvg(satOutfitPts.length >= 24 ? satOutfitPts : outfitPts, 0.25, 0.68, 12);
    const sampledOutfitAcc = quantileAvg(satOutfitPts, 0.62, 0.92, 10);

    const mix = (a, b, t) => [a[0] * (1 - t) + b[0] * t, a[1] * (1 - t) + b[1] * t, a[2] * (1 - t) + b[2] * t];
    // Preserve authentic sub-regional heritage melanin & undertone anchor so stage lights NEVER homogenize global skin tones!
    const hId = fallback.heritageId || 'western';
    const isDeepAfrican = hId === 'west_african' || hId === 'central_african' || hId === 'aboriginal_australian';
    const isSouthernAfricanH = hId === 'southern_african';
    const isEastAfricanH = hId === 'east_african';
    const isDeepSouthAsian = hId === 'south_indian';
    const isMediumBrown = hId === 'bengali' || hId === 'north_indian' || hId === 'polynesian' || hId === 'indigenous_american';
    const isMorenaHeritage = SE_ASIAN_HERITAGES.has(hId);
    const skinWeight = (isDeepAfrican || isSouthernAfricanH) ? 0.16 : isEastAfricanH ? 0.22 : (isDeepSouthAsian || isMorenaHeritage) ? 0.24 : isMediumBrown ? 0.28 : 0.34;
    let finalSkin = sampledSkin ? mix(fallback.skin, sampledSkin, skinWeight) : fallback.skin;
    // Prevent bright theatre spotlights from bleaching sub-regional melanin tones pale!
    const l = lumaOf(finalSkin);
    if (isDeepAfrican && l > 0.21) {
      const sc = 0.19 / Math.max(0.01, l);
      finalSkin = [finalSkin[0] * sc, finalSkin[1] * sc, finalSkin[2] * sc];
    } else if (isSouthernAfricanH && l > 0.27) {
      const sc = 0.25 / Math.max(0.01, l);
      finalSkin = [finalSkin[0] * sc, finalSkin[1] * sc, finalSkin[2] * sc];
    } else if (isEastAfricanH && l > 0.36) {
      const sc = 0.34 / Math.max(0.01, l);
      finalSkin = [finalSkin[0] * sc, finalSkin[1] * sc, finalSkin[2] * sc];
    } else if (isDeepSouthAsian && l > 0.44) {
      const sc = 0.42 / Math.max(0.01, l);
      finalSkin = [finalSkin[0] * sc, finalSkin[1] * sc, finalSkin[2] * sc];
    } else if (hId === 'filipino_malay' && l > 0.56) {
      const sc = 0.54 / Math.max(0.01, l);
      finalSkin = [finalSkin[0] * sc, finalSkin[1] * sc * 0.96, finalSkin[2] * sc * 0.90];
    } else if (isMediumBrown && l > 0.58) {
      const sc = 0.56 / Math.max(0.01, l);
      finalSkin = [finalSkin[0] * sc, finalSkin[1] * sc, finalSkin[2] * sc];
    }

    // Prevent warm golden theatre lamps on portrait crowns from turning natural jet-black hair light brown!
    const isNaturalDarkHairHeritage = DARK_HAIR_HERITAGES.has(hId) && !fallback.twoToneHair && lumaOf(fallback.hair) < 0.16;
    const hairWeight = isNaturalDarkHairHeritage ? 0.18 : 0.62;
    let finalHair = sampledHair ? mix(fallback.hair, sampledHair, hairWeight) : fallback.hair;
    if (isNaturalDarkHairHeritage && lumaOf(finalHair) > 0.11) {
      const sc = 0.085 / Math.max(0.01, lumaOf(finalHair));
      finalHair = [finalHair[0] * sc, finalHair[1] * sc, finalHair[2] * sc];
    }
    const finalHighlight = fallback.twoToneHair || [
      Math.min(1, finalHair[0] * 1.22 + 0.03),
      Math.min(1, finalHair[1] * 1.18 + 0.025),
      Math.min(1, finalHair[2] * 1.14 + 0.025)
    ];

    return {
      skin: finalSkin,
      hair: finalHair,
      hairHighlight: finalHighlight,
      lip: (fallback.isFemale && sampledLip) ? mix(fallback.lip, sampledLip, 0.52) : fallback.lip,
      outfitPrimary: sampledOutfitMain ? mix(fallback.outfitPrimary, sampledOutfitMain, 0.84) : fallback.outfitPrimary,
      outfitSecondary: sampledOutfitAcc || (sampledOutfitMain ? [sampledOutfitMain[0] * 0.62, sampledOutfitMain[1] * 0.62, sampledOutfitMain[2] * 0.66] : fallback.outfitSecondary),
      portraitLongHair
    };
  } catch {
    return null;
  }
}

// =========================================================================
// PHOTOREALISTIC 512×512 3D EYEBALL IRIS TEXTURE (LARGE SOULFUL IRIS, WARM SCLERA & RING-LIGHT CATCHLIGHT!)
// =========================================================================
function buildEyeballUvCanvas(eyeRgb) {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const g = c.getContext('2d');
  // Warm lifelike ivory-rose sclera (never harsh chalk white!)
  const scG = g.createRadialGradient(256, 256, 48, 256, 256, 256);
  scG.addColorStop(0.0, '#fbf8f7');
  scG.addColorStop(0.55, '#f2e8e8');
  scG.addColorStop(0.84, '#dfc4c9');
  scG.addColorStop(1.0, '#c49ca5');
  g.fillStyle = scG;
  g.fillRect(0, 0, S, S);

  g.save();
  g.translate(256, 256);
  g.scale(0.5, 1.0);
  // Larger soulful supermodel iris proportion (limbal r=94px ±33°, iris r=86px ±30°, pupil r=40px ±14°)!
  // Crisp white sclera frames left & right corners while rich saturated iris + dark limbal ring stays deep & lifelike!
  const richIris = [
    Math.min(0.88, eyeRgb[0] * 1.06 + 0.02),
    Math.min(0.84, eyeRgb[1] * 1.04 + 0.01),
    Math.min(0.88, eyeRgb[2] * 1.06 + 0.01)
  ];
  // Deep espresso-charcoal limbal ring for instant photoreal depth
  g.fillStyle = rgbArrToCss([richIris[0] * 0.14, richIris[1] * 0.14, richIris[2] * 0.18]);
  g.beginPath(); g.arc(0, 0, 94, 0, Math.PI * 2); g.fill();
  const ig = g.createRadialGradient(0, 15, 15, 0, 0, 86);
  ig.addColorStop(0.0, rgbArrToCss([Math.min(0.95, richIris[0] * 1.32), Math.min(0.90, richIris[1] * 1.24), Math.min(0.92, richIris[2] * 1.22)]));
  ig.addColorStop(0.52, rgbArrToCss(richIris));
  ig.addColorStop(0.84, rgbArrToCss([richIris[0] * 0.56, richIris[1] * 0.52, richIris[2] * 0.58]));
  ig.addColorStop(1.0, rgbArrToCss([richIris[0] * 0.18, richIris[1] * 0.16, richIris[2] * 0.22]));
  g.fillStyle = ig;
  g.beginPath(); g.arc(0, 0, 86, 0, Math.PI * 2); g.fill();

  // 96 ultra-fine radial iris stroma fibers & delicate inner golden collarette
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    const jitter = ((i * 37) % 8) * 1.1;
    g.strokeStyle = i % 3 === 0 ? 'rgba(255,236,204,0.22)' : i % 2 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(6,4,10,0.34)';
    g.lineWidth = i % 3 === 0 ? 1.8 : 1.1;
    g.beginPath();
    g.moveTo(Math.cos(a) * (38 + jitter * 0.4), Math.sin(a) * (38 + jitter * 0.4));
    g.lineTo(Math.cos(a) * (82 - jitter * 0.3), Math.sin(a) * (82 - jitter * 0.3));
    g.stroke();
  }
  const colG = g.createRadialGradient(0, 0, 35, 0, 0, 56);
  colG.addColorStop(0.0, 'rgba(248,196,104,0.28)');
  colG.addColorStop(1.0, 'rgba(248,196,104,0.0)');
  g.fillStyle = colG;
  g.beginPath(); g.arc(0, 0, 56, 0, Math.PI * 2); g.fill();

  // Deep glossy jet-black human pupil (46% of iris width — natural magnetic gaze!)
  g.fillStyle = '#030407';
  g.beginPath(); g.arc(0, 0, 40, 0, Math.PI * 2); g.fill();

  // Realistic soft upper-eyelid cast shadow across top 35% of eyeball & iris (creates MetaHuman depth!)
  const lidSh = g.createLinearGradient(0, -118, 0, 4);
  lidSh.addColorStop(0.0, 'rgba(10,6,14,0.52)');
  lidSh.addColorStop(0.55, 'rgba(10,6,14,0.18)');
  lidSh.addColorStop(1.0, 'rgba(10,6,14,0.0)');
  g.fillStyle = lidSh;
  g.beginPath(); g.arc(0, 0, 126, 0, Math.PI * 2); g.fill();

  // Crisp Studio Beauty-Dish Catchlights (top-left primary reflection + tiny lower-right rim reflection!)
  g.fillStyle = '#ffffff';
  g.beginPath(); g.ellipse(-22, -22, 16, 12, -0.35, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(255,252,248,0.88)';
  g.beginPath(); g.arc(23, 20, 7.0, 0, Math.PI * 2); g.fill();
  g.restore();
  return c;
}

// =========================================================================
// 1024×1024 METAHUMAN SKIN PORES, COLLARBONES & SCULPTED DÉCOLLETÉ BODY TEXTURE
// =========================================================================
function buildBodySkinUvCanvas(profile) {
  const S = 1024;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const g = c.getContext('2d');
  const sk = profile.skin;
  const skWarm = profile.isFemale
    ? [Math.min(1, sk[0] * 1.025), Math.min(1, sk[1] * 0.98), Math.min(1, sk[2] * 0.935)]
    : sk;
  const skShade = [skWarm[0] * 0.72, skWarm[1] * 0.62, skWarm[2] * 0.56];

  const baseG = g.createLinearGradient(0, 0, 0, S);
  baseG.addColorStop(0.0, rgbArrToCss(skWarm));
  baseG.addColorStop(0.55, rgbArrToCss(skWarm));
  baseG.addColorStop(1.0, rgbArrToCss([skWarm[0] * 0.93, skWarm[1] * 0.90, skWarm[2] * 0.88]));
  g.fillStyle = baseG;
  g.fillRect(0, 0, S, S);

  // Subtle realistic skin pores & micro-imperfections (eliminates flat plastic CGI skin!)
  for (let i = 0; i < 6500; i++) {
    const px = (i * 197 + ((i >> 6) * 53)) % S;
    const py = (i * 359 + ((i >> 5) * 41)) % S;
    g.fillStyle = i % 3 === 0 ? 'rgba(255,246,238,0.022)' : 'rgba(72,34,24,0.020)';
    g.fillRect(px, py, 2, 2);
  }

  const softRad = (cx, cy, r, col) => {
    const rg = g.createRadialGradient(cx, cy, 4, cx, cy, r);
    rg.addColorStop(0, col);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  };

  if (!profile.isFemale) {
    // Sculpted Masculine Pectoral Shelf, Sternum Line, Clavicle & 6-Pack Athletic Skin Shading (pure matte natural skin!)
    softRad(512, 118, 48, rgbArrToCss(skShade, 0.26));
    g.save();
    g.strokeStyle = rgbArrToCss(skShade, 0.22);
    g.lineWidth = 14;
    g.lineCap = 'round';
    // Lower square pectoral line & sternum center valley
    g.beginPath();
    g.moveTo(356, 365); g.quadraticCurveTo(432, 384, 502, 362);
    g.moveTo(668, 365); g.quadraticCurveTo(592, 384, 522, 362);
    g.moveTo(512, 232); g.lineTo(512, 655);
    g.stroke();
    // Subtle athletic 6-pack & oblique contour shadows
    [445, 525, 602].forEach((ay) => {
      softRad(452, ay, 42, rgbArrToCss(skShade, 0.14));
      softRad(572, ay, 42, rgbArrToCss(skShade, 0.14));
    });
    softRad(350, 560, 74, rgbArrToCss(skShade, 0.18));
    softRad(674, 560, 74, rgbArrToCss(skShade, 0.18));
    softRad(512, 680, 14, rgbArrToCss(skShade, 0.28));
    g.restore();
    return c;
  }

  // Ultra-subtle natural suprasternal hollow & organic clavicle shadow (ZERO bright painted white tape bars!)
  softRad(512, 112, 50, rgbArrToCss(skShade, 0.24));
  g.save();
  g.strokeStyle = 'rgba(255,244,232,0.045)';
  g.lineWidth = 18;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(468, 124); g.quadraticCurveTo(400, 116, 336, 134);
  g.moveTo(556, 124); g.quadraticCurveTo(624, 116, 688, 134);
  g.stroke();
  g.strokeStyle = rgbArrToCss(skShade, 0.10);
  g.lineWidth = 14;
  g.beginPath();
  g.moveTo(468, 140); g.quadraticCurveTo(400, 134, 340, 150);
  g.moveTo(556, 140); g.quadraticCurveTo(624, 134, 684, 150);
  g.stroke();

  // Photoreal soft sculpted décolleté & cleavage valley depth + gentle beauty-dish upper-bust glow!
  const cleavG = g.createLinearGradient(512, 240, 512, 438);
  cleavG.addColorStop(0.0, 'rgba(0,0,0,0)');
  cleavG.addColorStop(0.42, rgbArrToCss(skShade, 0.48));
  cleavG.addColorStop(0.80, rgbArrToCss(skShade, 0.42));
  cleavG.addColorStop(1.0, 'rgba(0,0,0,0)');
  g.fillStyle = cleavG;
  g.beginPath();
  g.ellipse(512, 352, 26, 92, 0, 0, Math.PI * 2);
  g.fill();

  // Warm soft inner-bust curved depth shading defining the fuller rounded décolleté mounds naturally!
  g.strokeStyle = rgbArrToCss(skShade, 0.26);
  g.lineWidth = 18;
  g.beginPath();
  g.arc(432, 352, 72, -0.58, 0.92);
  g.stroke();
  g.beginPath();
  g.arc(592, 352, 72, Math.PI - 0.92, Math.PI + 0.58);
  g.stroke();

  // Soft inframammary under-bust contour shadow + anatomical curved costal rib-arch & subtle lateral rib shading!
  softRad(436, 444, 62, rgbArrToCss(skShade, 0.24));
  softRad(588, 444, 62, rgbArrToCss(skShade, 0.24));
  // Subtle sunlit costal arch highlight + soft epigastric hollow directly beneath the sternum!
  softRad(512, 520, 44, rgbArrToCss(skShade, 0.18));
  g.strokeStyle = 'rgba(255,244,230,0.12)';
  g.lineWidth = 14;
  g.beginPath();
  g.moveTo(492, 476); g.quadraticCurveTo(432, 492, 376, 542);
  g.moveTo(532, 476); g.quadraticCurveTo(592, 492, 648, 542);
  g.stroke();
  g.strokeStyle = rgbArrToCss(skShade, 0.14);
  g.lineWidth = 10;
  g.beginPath();
  g.moveTo(486, 494); g.quadraticCurveTo(430, 512, 380, 560);
  g.moveTo(538, 494); g.quadraticCurveTo(594, 512, 644, 560);
  g.stroke();
  // Subtle lateral lower rib contour grooves along sides of ribcage
  [478, 508, 538].forEach((ry) => {
    softRad(368, ry, 28, rgbArrToCss(skShade, 0.11));
    softRad(656, ry, 28, rgbArrToCss(skShade, 0.11));
  });

  // Soft golden beauty-dish highlight across upper bust curves (no bright shoulder spots that clash with arm skin!)
  softRad(428, 290, 74, 'rgba(255,244,230,0.20)');
  softRad(596, 290, 74, 'rgba(255,244,230,0.20)');
  // Slender hourglass waist-side contour & subtle navel indentation
  softRad(344, 608, 76, rgbArrToCss(skShade, 0.18));
  softRad(680, 608, 76, rgbArrToCss(skShade, 0.18));
  softRad(512, 686, 14, rgbArrToCss(skShade, 0.30));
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
  const isSmokey = profile.isFemale && makeupStyle === 'smokey_noir';
  const isGothVamp = profile.isFemale && makeupStyle === 'goth_vamp';
  const isCyberNeon = profile.isFemale && makeupStyle === 'cyber_neon';
  const isEGirl = profile.isFemale && makeupStyle === 'e_girl_blush';
  const isCutCrease = profile.isFemale && makeupStyle === 'drag_cut_crease';
  const isEuphoria = profile.isFemale && makeupStyle === 'glitter_euphoria';
  const isKabuki = profile.isFemale && makeupStyle === 'geisha_kabuki';
  const isRockSmudge = profile.isFemale && makeupStyle === 'rockstar_smudge';
  const isSunsetPrism = profile.isFemale && makeupStyle === 'sunset_prism';
  const isExtremeMakeup = isSmokey || isGothVamp || isCyberNeon || isEGirl || isCutCrease || isEuphoria || isKabuki || isRockSmudge || isSunsetPrism;

  // Radiant bronzed model complexion (or cool gothic porcelain glow / bright baked editorial contour for extreme makeup!)
  const skRaw = profile.skin;
  const sk = isGothVamp
    ? [Math.min(1, skRaw[0] * 0.94 + 0.04), Math.min(1, skRaw[1] * 0.94 + 0.04), Math.min(1, skRaw[2] * 0.98 + 0.06)]
    : isKabuki
      ? [Math.min(1, skRaw[0] * 0.62 + 0.36), Math.min(1, skRaw[1] * 0.62 + 0.35), Math.min(1, skRaw[2] * 0.62 + 0.35)]
      : (isGlam || isCutCrease)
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

  // REAL HUMAN SKIN TEXTURE: Visible Multi-Scale Pores, T-Zone Grain & Subtle Natural Imperfections (kills airbrushed AI-doll skin!)
  const pSeed = hashStr(`${profile.charId || 'face'}_pores`);
  // Subtle organic skin mottling (natural capillary & melanin micro-patches across cheeks, forehead & chin!)
  for (let mi = 0; mi < 38; mi++) {
    const mx = 220 + ((pSeed * 19 + mi * 173) % 584);
    const my = 260 + ((pSeed * 23 + mi * 149) % 520);
    const mr = 22 + (mi % 5) * 14;
    const warmShift = mi % 2 === 0;
    const mCol = warmShift
      ? `rgba(${Math.round(sk[0] * 185)},${Math.round(sk[1] * 125)},${Math.round(sk[2] * 100)},0.048)`
      : `rgba(${Math.round(sk[0] * 245 + 10)},${Math.round(sk[1] * 235 + 8)},${Math.round(sk[2] * 225 + 6)},0.036)`;
    const rg = g.createRadialGradient(mx, my, 2, mx, my, mr);
    rg.addColorStop(0, mCol);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg;
    g.beginPath(); g.arc(mx, my, mr, 0, Math.PI * 2); g.fill();
  }
  // 14,500 fine visible dermal pores concentrated realistically on nose, cheeks, forehead & chin!
  for (let i = 0; i < 14500; i++) {
    const px = ((pSeed + i * 137 + ((i >> 6) * 31)) % W);
    const py = ((pSeed + i * 293 + ((i >> 5) * 47)) % H);
    const inTZone = Math.abs(px - 512) < 165 && py > 340 && py < 740;
    const pAlpha = inTZone ? (i % 3 === 0 ? 0.068 : 0.056) : (i % 3 === 0 ? 0.036 : 0.030);
    g.fillStyle = i % 4 === 0
      ? `rgba(${Math.round(Math.min(255, sk[0] * 290 + 18))},${Math.round(Math.min(255, sk[1] * 282 + 14))},${Math.round(Math.min(255, sk[2] * 274 + 10))},${pAlpha * 0.72})`
      : `rgba(${Math.round(sk[0] * 84)},${Math.round(sk[1] * 54)},${Math.round(sk[2] * 42)},${pAlpha})`;
    g.fillRect(px, py, inTZone && i % 5 === 0 ? 2.4 : 1.8, inTZone && i % 5 === 0 ? 2.4 : 1.8);
  }
  // Subtle authentic micro-imperfections (tiny organic skin flecks / asymmetric faint beauty dots!)
  for (let fi = 0; fi < 36; fi++) {
    const fx = 340 + ((pSeed * 11 + fi * 71) % 344);
    const fy = 430 + ((pSeed * 7 + fi * 53) % 240);
    g.fillStyle = `rgba(${Math.round(sk[0] * 102)}, ${Math.round(sk[1] * 62)}, ${Math.round(sk[2] * 46)}, ${0.09 + (fi % 3) * 0.04})`;
    g.beginPath(); g.arc(fx, fy, 1.4 + (fi % 2) * 0.8, 0, Math.PI * 2); g.fill();
  }
  // Subtle real human nasolabial fold shading (breaks flat airbrushed porcelain doll mask!)
  g.save();
  g.strokeStyle = `rgba(${Math.round(sk[0] * 92)},${Math.round(sk[1] * 60)},${Math.round(sk[2] * 48)},0.16)`;
  g.lineWidth = 4.5;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(466, 594); g.quadraticCurveTo(444, 636, 448, 676);
  g.moveTo(558, 594); g.quadraticCurveTo(580, 636, 576, 676);
  g.stroke();
  g.restore();

  const drawSoftRadial = (cx, cy, r, col) => {
    const rg = g.createRadialGradient(cx, cy, 4, cx, cy, r);
    rg.addColorStop(0, col);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  };

  if (profile.isFemale) {
    const skinLuma = sk[0] * 0.299 + sk[1] * 0.587 + sk[2] * 0.114;
    const isRichMelanin = skinLuma < 0.44;
    const isWarmMorena = skinLuma >= 0.44 && skinLuma < 0.66;
    const hId = profile.heritageId || 'western';
    const isEpiFace = EAST_ASIAN_HERITAGES.has(hId);
    const isDeepSocketFace = profile.eyeStyle === 'deep_almond' || MENA_HERITAGES.has(hId) || SOUTH_ASIAN_HERITAGES.has(hId) || hId === 'southern_european';
    const nwM = profile.morph?.noseWidth || 1.0;
    const nbM = profile.morph?.noseBridge || 1.0;

    // Melanin-derived Contour & Subtle Skin-Toned Radiance (ZERO chalky pale blotches on dark/morena skin!)
    const contourAlpha = isGlam ? 0.30 : isEdit ? 0.24 : 0.14;
    const contRgb = `${Math.round(sk[0] * 115)},${Math.round(sk[1] * 88)},${Math.round(sk[2] * 72)}`;
    const cheekBoostUV = profile.morph?.cheekBoost || 1.0;
    const cheekContA = Math.min(0.42, contourAlpha * (0.75 + cheekBoostUV * 0.28));
    drawSoftRadial(366, 598, 76, `rgba(${contRgb},${cheekContA})`);
    drawSoftRadial(658, 598, 76, `rgba(${contRgb},${cheekContA})`);
    drawSoftRadial(352, 420, 64, `rgba(${contRgb},${contourAlpha * 0.65})`);
    drawSoftRadial(672, 420, 64, `rgba(${contRgb},${contourAlpha * 0.65})`);
    // Strong heritage-synced nose-bridge side contour (sleek narrow high-bridged vs wide flat low-bridged!)
    const nOff = Math.round(14 + Math.max(0, nwM - 0.72) * 20);
    const bridgeShadeA = contourAlpha * (0.45 + Math.max(0, nbM - 0.5) * 0.55);
    drawSoftRadial(512 - nOff, 540, Math.max(12, Math.round(20 - nbM * 4)), `rgba(${contRgb},${bridgeShadeA})`);
    drawSoftRadial(512 + nOff, 540, Math.max(12, Math.round(20 - nbM * 4)), `rgba(${contRgb},${bridgeShadeA})`);

    // Melanin-Respectful Subtle Blush (natural human skin — NOT heavy airbrushed doll blush!)
    const blushCol = isRichMelanin
      ? (isGlam ? 'rgba(128,32,48,0.20)' : 'rgba(112,34,42,0.14)')
      : isWarmMorena
        ? (isGlam ? 'rgba(196,72,78,0.18)' : 'rgba(178,74,72,0.12)')
        : isGlam
          ? 'rgba(224,84,120,0.18)'
          : isEdit
            ? 'rgba(208,94,90,0.15)'
            : 'rgba(216,108,118,0.10)';
    drawSoftRadial(404, 554, 70, blushCol);
    drawSoftRadial(620, 554, 70, blushCol);

    // Subtle Skin-Matched Luminance Sheen (warmer natural glow on dewy melanin skin, matte on fair/olive — ZERO beauty-filter shine!)
    const hiA = isRichMelanin ? (isGlam ? 0.11 : 0.07) : isWarmMorena ? (isGlam ? 0.10 : 0.06) : (isGlam ? 0.10 : 0.06);
    const hiRgb = `${Math.round(Math.min(255, sk[0] * 310 + 18))},${Math.round(Math.min(255, sk[1] * 305 + 14))},${Math.round(Math.min(255, sk[2] * 298 + 10))}`;
    drawSoftRadial(404, 526, 46, `rgba(${hiRgb},${hiA})`);
    drawSoftRadial(620, 526, 46, `rgba(${hiRgb},${hiA})`);
    drawSoftRadial(512, 468, 44, `rgba(${hiRgb},${hiA * 0.55})`);
    // Slender bright highlight strip for narrow high-bridged noses vs soft broad glow for low-bridged rounded noses!
    const bridgeHiR = Math.round(8 + Math.max(0, nwM - 0.85) * 14);
    drawSoftRadial(512, 542, bridgeHiR, `rgba(${hiRgb},${hiA * (0.55 + nbM * 0.45)})`);
    drawSoftRadial(512, 578, Math.round(14 * Math.max(0.75, profile.morph?.noseTipRound || 1.0)), `rgba(${hiRgb},${hiA * 0.90})`);
    drawSoftRadial(512, 746, 28, `rgba(${hiRgb},${hiA * 0.48})`);

    // Glam, Smokey Eyes & Extreme High-Fashion Editorial Eyeshadow / Graphic Liner / Rhinestones!
    if (isSmokey || isGothVamp || isRockSmudge) {
      // HEAVY SMOKEY EYES / EXTREME GOTH VAMP / PUNK SMUDGED KOHL (deep blown-out carbon-black & plum halo around BOTH upper & lower eyes!)
      const coreCol = isGothVamp ? 'rgba(18, 4, 24, 0.90)' : isRockSmudge ? 'rgba(10, 8, 12, 0.92)' : 'rgba(12, 10, 16, 0.86)';
      const outerSmoke = isGothVamp ? 'rgba(84, 14, 72, 0.68)' : isRockSmudge ? 'rgba(42, 24, 38, 0.68)' : 'rgba(38, 30, 44, 0.68)';
      const underSmoke = isGothVamp ? 'rgba(44, 8, 46, 0.68)' : 'rgba(18, 14, 22, 0.66)';
      [444, 580].forEach((ex, idx) => {
        const dir = idx === 0 ? -1 : 1;
        // Dramatic blown-out smokey outer wing cloud
        drawSoftRadial(ex + dir * 28, 482, 72, outerSmoke);
        drawSoftRadial(ex + dir * 10, 488, 56, coreCol);
        // Intense smudged under-eye smokey kohl band!
        drawSoftRadial(ex + dir * 8, 530, 44, underSmoke);
        drawSoftRadial(ex + dir * 24, 520, 34, outerSmoke);
        // Razor-sharp smoked siren cat-eye wing extending cleanly toward temples!
        g.save();
        g.strokeStyle = 'rgba(6, 4, 10, 0.94)';
        g.lineWidth = isGothVamp ? 8.5 : 7.0;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(ex - dir * 32, 508);
        g.quadraticCurveTo(ex + dir * 14, 484, ex + dir * 64, 468);
        g.stroke();
        // Sharp inner fox-eye corner kohl flick!
        g.lineWidth = 4.2;
        g.beginPath();
        g.moveTo(ex - dir * 24, 506);
        g.lineTo(ex - dir * 42, 514);
        g.stroke();
        // Metallic pewter/violet shimmer center lid pop (smokey halo depth!)
        drawSoftRadial(ex, 488, 22, isGothVamp ? 'rgba(168, 42, 148, 0.42)' : 'rgba(168, 162, 184, 0.36)');
        if (isRockSmudge) {
          // Subtle punk smudged mascara teardrop streak!
          g.strokeStyle = 'rgba(14, 10, 18, 0.46)';
          g.lineWidth = 5.5;
          g.beginPath();
          g.moveTo(ex + dir * 12, 534);
          g.quadraticCurveTo(ex + dir * 16, 562, ex + dir * 10, 582);
          g.stroke();
        }
        g.restore();
      });
      if (isGothVamp) {
        // Intense sculpted gothic cheek hollow contour!
        drawSoftRadial(358, 594, 84, 'rgba(32, 14, 36, 0.44)');
        drawSoftRadial(666, 594, 84, 'rgba(32, 14, 36, 0.44)');
      }
    } else if (isCyberNeon) {
      // CYBER NEON GRAPHIC LINER: Electric cyan & hot-magenta floating crease + luminous cyber cheek lines!
      [444, 580].forEach((ex, idx) => {
        const dir = idx === 0 ? -1 : 1;
        drawSoftRadial(ex + dir * 20, 486, 62, 'rgba(22, 12, 58, 0.72)');
        drawSoftRadial(ex, 488, 40, 'rgba(236, 36, 178, 0.52)');
        drawSoftRadial(ex + dir * 26, 476, 34, 'rgba(14, 228, 255, 0.48)');
        g.save();
        // Glowing neon-cyan floating graphic crease wing!
        g.strokeStyle = 'rgba(20, 245, 255, 0.96)';
        g.lineWidth = 6.2;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(ex - dir * 32, 496);
        g.quadraticCurveTo(ex + dir * 8, 456, ex + dir * 68, 458);
        g.stroke();
        // Hot-magenta lower graphic cyber liner!
        g.strokeStyle = 'rgba(255, 42, 196, 0.92)';
        g.lineWidth = 4.6;
        g.beginPath();
        g.moveTo(ex - dir * 18, 526);
        g.quadraticCurveTo(ex + dir * 18, 530, ex + dir * 60, 492);
        g.stroke();
        // Geometric glowing cyber cheek micro-stripes!
        g.strokeStyle = 'rgba(24, 240, 255, 0.78)';
        g.lineWidth = 3.2;
        g.beginPath();
        g.moveTo(ex + dir * 28, 560); g.lineTo(ex + dir * 62, 548);
        g.moveTo(ex + dir * 34, 572); g.lineTo(ex + dir * 58, 564);
        g.stroke();
        g.restore();
      });
    } else if (isEGirl) {
      // HEAVY E-GIRL BLUSH & HEARTS: Intense sunburnt rose blush across cheeks & nose bridge + double graphic wings + cute cheek hearts!
      drawSoftRadial(396, 558, 86, 'rgba(246, 66, 118, 0.56)');
      drawSoftRadial(628, 558, 86, 'rgba(246, 66, 118, 0.56)');
      drawSoftRadial(512, 562, 62, 'rgba(246, 72, 122, 0.48)');
      drawSoftRadial(512, 578, 26, 'rgba(255, 224, 236, 0.55)');
      [444, 580].forEach((ex, idx) => {
        const dir = idx === 0 ? -1 : 1;
        drawSoftRadial(ex + dir * 16, 488, 54, 'rgba(226, 66, 138, 0.50)');
        g.save();
        // Bold dramatic double-wing e-girl black liner!
        g.strokeStyle = 'rgba(10, 6, 14, 0.96)';
        g.lineWidth = 7.2;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(ex - dir * 30, 504);
        g.quadraticCurveTo(ex + dir * 14, 482, ex + dir * 66, 464);
        g.stroke();
        g.lineWidth = 3.8;
        g.beginPath();
        g.moveTo(ex + dir * 16, 520);
        g.lineTo(ex + dir * 58, 496);
        g.stroke();
        // Cute painted mini black heart stamp on each cheek!
        const hx = ex + dir * 22;
        const hy = 562;
        g.fillStyle = 'rgba(14, 8, 18, 0.92)';
        g.beginPath();
        g.arc(hx - 4.5, hy, 4.8, 0, Math.PI * 2);
        g.arc(hx + 4.5, hy, 4.8, 0, Math.PI * 2);
        g.moveTo(hx - 9.2, hy + 1.5);
        g.lineTo(hx, hy + 12.5);
        g.lineTo(hx + 9.2, hy + 1.5);
        g.fill();
        g.restore();
      });
    } else if (isCutCrease) {
      // EXTREME DRAG / RUNWAY CUT-CREASE: Razor-sharp royal violet & liquid-gold sculpted cut-crease + bright baked under-eye!
      [444, 580].forEach((ex, idx) => {
        const dir = idx === 0 ? -1 : 1;
        drawSoftRadial(ex + dir * 24, 478, 70, 'rgba(82, 16, 128, 0.80)');
        drawSoftRadial(ex - dir * 4, 492, 42, 'rgba(255, 208, 72, 0.78)');
        drawSoftRadial(ex - dir * 8, 548, 44, `rgba(${hiRgb}, 0.34)`);
        g.save();
        // Crisp razor cut-crease arc + liquid gold glitter line!
        g.strokeStyle = 'rgba(255, 224, 96, 0.96)';
        g.lineWidth = 5.2;
        g.beginPath();
        g.arc(ex, 504, 42, Math.PI * 1.12, Math.PI * 1.88);
        g.stroke();
        g.strokeStyle = 'rgba(10, 6, 16, 0.95)';
        g.lineWidth = 8.0;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(ex - dir * 32, 506);
        g.quadraticCurveTo(ex + dir * 16, 480, ex + dir * 70, 460);
        g.stroke();
        g.restore();
      });
      drawSoftRadial(360, 600, 86, `rgba(${contRgb}, 0.48)`);
      drawSoftRadial(664, 600, 86, `rgba(${contRgb}, 0.48)`);
    } else if (isEuphoria) {
      // EUPHORIA RHINESTONE & HOLOGRAPHIC GLITTER: Iridescent pastel-violet shimmer + crystalline painted diamond rhinestones!
      [444, 580].forEach((ex, idx) => {
        const dir = idx === 0 ? -1 : 1;
        drawSoftRadial(ex + dir * 18, 484, 62, 'rgba(148, 82, 246, 0.56)');
        drawSoftRadial(ex, 490, 40, 'rgba(232, 162, 255, 0.58)');
        drawSoftRadial(ex + dir * 10, 526, 36, 'rgba(120, 212, 255, 0.42)');
        // Sparkling crystal rhinestones arcing cleanly above lid & along outer cheekbone!
        const gems = [
          [ex - dir * 28, 506, 4.4],
          [ex - dir * 14, 474, 4.0],
          [ex + dir * 6, 466, 4.6],
          [ex + dir * 26, 468, 4.2],
          [ex + dir * 46, 478, 5.0],
          [ex + dir * 56, 498, 4.4],
          [ex + dir * 48, 528, 4.0],
          [ex + dir * 32, 542, 3.6]
        ];
        g.save();
        gems.forEach(([gx, gy, gr]) => {
          drawSoftRadial(gx, gy, gr * 2.6, 'rgba(216, 236, 255, 0.52)');
          g.fillStyle = 'rgba(255, 255, 255, 0.98)';
          g.beginPath(); g.arc(gx, gy, gr, 0, Math.PI * 2); g.fill();
          g.strokeStyle = 'rgba(148, 198, 255, 0.90)';
          g.lineWidth = 1.4;
          g.stroke();
        });
        g.restore();
      });
    } else if (isKabuki) {
      // PORCELAIN CRIMSON EDITORIAL (KABUKI / GEISHA HIGH-FASHION): Dramatic winged crimson corners + sharp black ink liner!
      [444, 580].forEach((ex, idx) => {
        const dir = idx === 0 ? -1 : 1;
        drawSoftRadial(ex + dir * 30, 488, 56, 'rgba(212, 18, 38, 0.76)');
        drawSoftRadial(ex - dir * 22, 502, 26, 'rgba(220, 24, 44, 0.54)');
        g.save();
        g.strokeStyle = 'rgba(8, 6, 10, 0.96)';
        g.lineWidth = 6.5;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(ex - dir * 30, 504);
        g.quadraticCurveTo(ex + dir * 14, 486, ex + dir * 64, 468);
        g.stroke();
        g.restore();
      });
    } else if (isSunsetPrism) {
      // NEON SUNSET PRISM: Fiery hot-magenta -> tangerine -> solar-gold lid + electric teal under-lash pop!
      [444, 580].forEach((ex, idx) => {
        const dir = idx === 0 ? -1 : 1;
        drawSoftRadial(ex + dir * 26, 482, 64, 'rgba(232, 24, 136, 0.72)');
        drawSoftRadial(ex, 486, 46, 'rgba(255, 118, 24, 0.70)');
        drawSoftRadial(ex - dir * 22, 496, 30, 'rgba(255, 224, 56, 0.72)');
        drawSoftRadial(ex + dir * 6, 528, 36, 'rgba(16, 214, 218, 0.64)');
        g.save();
        g.strokeStyle = 'rgba(14, 8, 22, 0.92)';
        g.lineWidth = 6.2;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(ex - dir * 30, 504);
        g.quadraticCurveTo(ex + dir * 14, 484, ex + dir * 62, 466);
        g.stroke();
        g.restore();
      });
    } else if (isGlam || isEdit) {
      const shOuter = isRichMelanin
        ? 'rgba(42,14,12,0.56)'
        : isDeepSocketFace
          ? 'rgba(56,24,20,0.62)'
          : isEpiFace
            ? 'rgba(116,74,64,0.28)'
            : isGlam ? 'rgba(128,42,84,0.46)' : 'rgba(112,58,38,0.42)';
      const shMid = isRichMelanin
        ? 'rgba(168,96,42,0.34)'
        : isDeepSocketFace
          ? 'rgba(148,74,48,0.42)'
          : isWarmMorena
            ? 'rgba(196,108,76,0.32)'
            : isEpiFace
              ? 'rgba(218,146,128,0.26)'
              : isGlam ? 'rgba(220,116,156,0.34)' : 'rgba(190,126,86,0.32)';
      const shInner = `rgba(${hiRgb},0.28)`;
      [444, 580].forEach((ex, idx) => {
        const dir = idx === 0 ? -1 : 1;
        drawSoftRadial(ex + dir * 24, 488, isDeepSocketFace ? 60 : 50, shOuter);
        drawSoftRadial(ex, 482, 40, shMid);
        drawSoftRadial(ex - dir * 28, 502, 16, shInner);
        // Sculpted upper-lid crease line for deep-set MENA/South Asian/Euro vs smooth epicanthic inner fold line for East Asian!
        if (isDeepSocketFace) {
          g.save();
          g.strokeStyle = 'rgba(38,16,14,0.38)';
          g.lineWidth = 4.5;
          g.beginPath();
          g.arc(ex, 508, 36, Math.PI * 1.12, Math.PI * 1.88);
          g.stroke();
          g.restore();
        } else if (isEpiFace) {
          g.save();
          g.strokeStyle = `rgba(${contRgb},0.34)`;
          g.lineWidth = 3.2;
          g.beginPath();
          g.moveTo(ex - dir * 32, 512);
          g.quadraticCurveTo(ex - dir * 10, 496, ex + dir * 34, 488);
          g.stroke();
          g.restore();
        }
      });
    } else {
      drawSoftRadial(444, 498, 42, `rgba(${contRgb},${isDeepSocketFace ? 0.38 : 0.22})`);
      drawSoftRadial(580, 498, 42, `rgba(${contRgb},${isDeepSocketFace ? 0.38 : 0.22})`);
    }
  } else {
    // Masculine Chiseled Face Shading (zero blush, zero eyeshadow, zero glam highlighter!)
    // Strong orbital brow shadow, chiseled square jawline contour & nose bridge structure
    drawSoftRadial(360, 610, 78, 'rgba(68,42,32,0.22)');
    drawSoftRadial(664, 610, 78, 'rgba(68,42,32,0.22)');
    drawSoftRadial(444, 496, 52, 'rgba(54,34,26,0.34)');
    drawSoftRadial(580, 496, 52, 'rgba(54,34,26,0.34)');
    drawSoftRadial(512, 456, 56, 'rgba(255,246,238,0.10)');

    // Masculine Facial Grooming: Designer Stubble OR Executive Trimmed Beard!
    const groom = makeupStyle === 'trimmed_beard' || makeupStyle === 'designer_stubble' || makeupStyle === 'clean_shave'
      ? makeupStyle
      : (profile.autoMakeup || 'designer_stubble');
    if (groom === 'designer_stubble' || groom === 'trimmed_beard') {
      const isBeard = groom === 'trimmed_beard';
      const bh = profile.hair || [0.14, 0.10, 0.08];
      const bRgb = [bh[0] * 0.58, bh[1] * 0.56, bh[2] * 0.56];
      g.save();
      // Soft beard base wash along jaw, chin, mustache & sideburns
      const jawAlpha = isBeard ? 0.52 : 0.20;
      drawSoftRadial(512, 742, 118, rgbArrToCss(bRgb, jawAlpha));
      drawSoftRadial(418, 698, 92, rgbArrToCss(bRgb, jawAlpha * 0.90));
      drawSoftRadial(606, 698, 92, rgbArrToCss(bRgb, jawAlpha * 0.90));
      drawSoftRadial(352, 622, 62, rgbArrToCss(bRgb, jawAlpha * 0.72));
      drawSoftRadial(672, 622, 62, rgbArrToCss(bRgb, jawAlpha * 0.72));
      // Neatly lined gentleman mustache above upper lip
      g.fillStyle = rgbArrToCss(bRgb, isBeard ? 0.58 : 0.24);
      g.beginPath();
      g.ellipse(512, 640, 62, isBeard ? 15 : 11, 0, 0, Math.PI * 2);
      g.fill();
      // Fine realistic facial-hair stubble follicle grain across lower face!
      const count = isBeard ? 3400 : 1850;
      const seed = hashStr(profile.charId || 'gent');
      for (let bi = 0; bi < count; bi++) {
        const bx = 330 + ((seed * 17 + bi * 131) % 364);
        const by = 602 + ((seed * 11 + bi * 89) % 210);
        const dxC = (bx - 512) / 178;
        const dyC = (by - 708) / 108;
        if (dxC * dxC + dyC * dyC > 1.0) continue;
        // Keep clean mouth aperture opening
        if (Math.abs(bx - 512) < 54 && by > 654 && by < 694) continue;
        g.fillStyle = rgbArrToCss(bRgb, isBeard ? (0.38 + (bi % 3) * 0.16) : (0.16 + (bi % 3) * 0.08));
        g.fillRect(bx, by, isBeard ? 2.6 : 1.8, isBeard ? 3.2 : 2.0);
      }
      g.restore();
    }
  }
  drawSoftRadial(512, 602, 20, 'rgba(65,30,24,0.20)');

  // NOTE: Portrait colors are sampled via samplePortraitColors() for authentic skin/hair/outfit tone,
  // while keeping the 1024px face UV 100% pure airbrushed editorial anatomy (ZERO 2D portrait seam or forehead/nose triangles!)

  g.save();
  // PURE SOFT VELVETY ORBITAL SHADING & FEATHERED BROWS ONLY — ZERO PAINTED EYE OUTLINES OR COMPETING BLACK LINES!
  // (Our unified single-frame 3D almond eyelids & lashline ribbon handle 100% of eye contour cleanly with zero double-eye stacking!)
  const uvHiRgb = `${Math.round(Math.min(255, sk[0] * 300 + 16))},${Math.round(Math.min(255, sk[1] * 296 + 12))},${Math.round(Math.min(255, sk[2] * 290 + 10))}`;
  const uvContRgb = `${Math.round(sk[0] * 92)},${Math.round(sk[1] * 64)},${Math.round(sk[2] * 50)}`;
  [444, 580].forEach((ex, idx) => {
    const dir = idx === 0 ? -1 : 1;
    // Soft melanin-matched under-eye radiance (ZERO white chalk rings on dark/morena skin!)
    if (profile.isFemale) {
      drawSoftRadial(ex - dir * 6, 540, 36, `rgba(${uvHiRgb},${isGlam ? 0.13 : 0.08})`);
    }
    // Ultra-soft seamless orbital recess shading right behind the 3D almond eye
    drawSoftRadial(ex, 504, profile.smokyEyes ? 54 : 44, profile.smokyEyes ? 'rgba(22, 10, 28, 0.56)' : isGlam ? 'rgba(52, 20, 30, 0.28)' : 'rgba(54, 28, 28, 0.20)');
    // Subtle inner tear-duct highlight
    drawSoftRadial(ex - dir * 28, 506, 8, `rgba(${uvHiRgb},${isGlam ? 0.24 : 0.14})`);

    // Soft feathered brow bed aligned directly beneath 3D brow arch (scales density with heritage browScaleY!)
    const bBedA = Math.min(0.32, 0.14 * (profile.browScaleY || 1.0));
    drawSoftRadial(ex, 456, 28, rgbArrToCss([profile.hair[0] * 0.40, profile.hair[1] * 0.40, profile.hair[2] * 0.40], bBedA));
  });

  // Unmistakable heritage-accurate nose bridge, alar wing arcs & natural sculpted nostrils (scaled by noseScale so dainty noses stay cute & clean!)
  const nScUv = Math.max(0.72, Math.min(1.18, profile.morph?.noseScale || 1.0));
  const nw = Math.max(0.65, (profile.morph?.noseWidth || 1.0) * (0.55 + 0.45 * nScUv));
  const nb = profile.morph?.noseBridge || 1.0;
  const ntr = profile.morph?.noseTipRound || 1.0;
  drawSoftRadial(512, 548, Math.max(9, Math.round((12 + (1.2 - nb) * 6) * nScUv)), `rgba(${uvHiRgb},${0.10 + nb * 0.08})`);
  drawSoftRadial(512, 578, Math.round(13 * ntr * nScUv), `rgba(${uvHiRgb},0.16)`);
  g.strokeStyle = `rgba(${uvContRgb},${0.26 + Math.max(0, nw - 1.0) * 0.12})`;
  g.lineWidth = (2.2 + Math.max(0, nw - 1.0) * 1.4) * nScUv;
  g.beginPath();
  g.arc(512 - 19 * nw, 588, 9 * Math.max(0.82, ntr * 0.85) * nScUv, Math.PI * 0.60, Math.PI * 1.35);
  g.stroke();
  g.beginPath();
  g.arc(512 + 19 * nw, 588, 9 * Math.max(0.82, ntr * 0.85) * nScUv, -Math.PI * 0.35, Math.PI * 0.40);
  g.stroke();
  // Distinct shadowed nostrils scaled cleanly to heritage alar width & nose size!
  drawSoftRadial(512 - 12.2 * nw, 594, 7.2 * Math.pow(nw, 0.82) * nScUv, `rgba(26, 10, 8, ${0.42 + Math.max(0, nw - 1.0) * 0.18})`);
  drawSoftRadial(512 + 12.2 * nw, 594, 7.2 * Math.pow(nw, 0.82) * nScUv, `rgba(26, 10, 8, ${0.42 + Math.max(0, nw - 1.0) * 0.18})`);

  // Ultra-subtle natural philtrum shading
  g.strokeStyle = `rgba(${uvContRgb},0.12)`;
  g.lineWidth = 3;
  g.beginPath(); g.moveTo(512, 610); g.lineTo(512, 636); g.stroke();
  if (profile.isFemale && (hashStr(profile.charId || '') % 3 === 0)) {
    g.fillStyle = 'rgba(42, 22, 18, 0.62)';
    g.beginPath(); g.arc(574, 622, 3.2, 0, Math.PI * 2); g.fill();
  }
  // Natural sun-kissed nose & cheek freckles for Celtic/Irish/Scottish, redheads, Nordic & country characters!
  if (profile.hasFreckles) {
    const fSeed = hashStr(profile.charId || 'freck');
    const freckCount = profile.heritageId === 'celtic' ? 76 : 46;
    for (let fi = 0; fi < freckCount; fi++) {
      const fx = 382 + ((fSeed * 13 + fi * 47) % 260);
      const fy = 540 + ((fSeed * 7 + fi * 29) % 68);
      const fr = 1.8 + (fi % 3) * 0.85;
      g.fillStyle = `rgba(118, 58, 32, ${0.24 + (fi % 4) * 0.08})`;
      g.beginPath(); g.arc(fx, fy, fr, 0, Math.PI * 2); g.fill();
    }
  }

  // Soft natural lip-border fade (feminine glam blush vs subtle natural matte male lip edge!)
  if (profile.isFemale) {
    drawSoftRadial(512, 676, 62, rgbArrToCss(profile.lip || [0.74, 0.34, 0.40], isGlam ? 0.25 : 0.16));
    drawSoftRadial(512, 676, 33, 'rgba(54, 16, 24, 0.34)');
  } else {
    drawSoftRadial(512, 674, 42, rgbArrToCss(profile.lip || [sk[0] * 0.84, sk[1] * 0.72, sk[2] * 0.68], 0.12));
    drawSoftRadial(512, 674, 24, 'rgba(42, 22, 20, 0.20)');
  }
  g.restore();

  // Seamless hairline crown blend (stays gracefully above brows!)
  const hairTop = g.createLinearGradient(0, 0, 0, 224);
  hairTop.addColorStop(0.0, rgbArrToCss(profile.hair));
  hairTop.addColorStop(0.50, rgbArrToCss(profile.hair));
  hairTop.addColorStop(1.0, 'rgba(0,0,0,0)');
  g.fillStyle = hairTop;
  g.fillRect(0, 0, W, 224);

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
export function updateCharacterHairColorTexture(engine, profile, colorId = 'auto') {
  if (!engine || engine._disposed || !profile) return;
  if (!profile._baseHair) profile._baseHair = [...(profile.hair || [0.18, 0.12, 0.09])];
  if (!profile._baseHairHighlight) profile._baseHairHighlight = [...(profile.hairHighlight || profile._baseHair)];
  profile.hairColorId = colorId || 'auto';
  const def = STUDIO_HAIR_COLORS.find((c) => c.id === profile.hairColorId);
  if (!def || !def.rgb) {
    profile.hair = [...profile._baseHair];
    profile.hairHighlight = [...profile._baseHairHighlight];
    profile._hairColorOpts = null;
  } else {
    profile.hair = [...def.rgb];
    profile.hairHighlight = [...(def.hi || def.rgb)];
    profile._hairColorOpts = { ombre: Boolean(def.ombre), split: Boolean(def.split) };
  }
  try {
    const opts = profile._hairColorOpts || {};
    engine.uploadCanvasTexture(profile.hairTexKey, buildHairStrandTextureCanvas(profile.hair, profile.hairHighlight, opts), { repeat: true });
    engine.uploadCanvasTexture(profile.hairHiTexKey, buildHairStrandTextureCanvas(profile.hairHighlight, profile.hair, opts), { repeat: true });
    engine.uploadCanvasTexture(profile.hair4CTexKey, build4CHairTextureCanvas(profile.hair, profile.hairHighlight), { repeat: true });
    engine.uploadCanvasTexture(
      profile.faceTexKey,
      buildHeadFaceUvCanvas(profile, profile._portraitImg || null, profile.makeupStyle || 'full_glam'),
      { repeat: false }
    );
  } catch {}
}

export function buildHairStrandTextureCanvas(hairRgb, hiRgb = null, opts = {}) {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const g = c.getContext('2d');
  const tipRgb = hiRgb || [Math.min(1, hairRgb[0] * 1.14), Math.min(1, hairRgb[1] * 1.10), Math.min(1, hairRgb[2] * 1.08)];
  // Natural root-to-tip dimensional color depth (supports rich balayage / sunset ombré & split-dye streaks!)
  if (opts?.split && hiRgb) {
    const gL = g.createLinearGradient(0, 0, 0, S);
    gL.addColorStop(0.0, rgbArrToCss([hairRgb[0] * 0.72, hairRgb[1] * 0.72, hairRgb[2] * 0.72]));
    gL.addColorStop(0.6, rgbArrToCss(hairRgb));
    gL.addColorStop(1.0, rgbArrToCss([hairRgb[0] * 0.85, hairRgb[1] * 0.85, hairRgb[2] * 0.85]));
    g.fillStyle = gL;
    g.fillRect(0, 0, S * 0.5, S);
    const gR = g.createLinearGradient(0, 0, 0, S);
    gR.addColorStop(0.0, rgbArrToCss([hiRgb[0] * 0.76, hiRgb[1] * 0.76, hiRgb[2] * 0.76]));
    gR.addColorStop(0.6, rgbArrToCss(hiRgb));
    gR.addColorStop(1.0, rgbArrToCss([Math.min(1, hiRgb[0] * 1.12), Math.min(1, hiRgb[1] * 1.10), Math.min(1, hiRgb[2] * 1.08)]));
    g.fillStyle = gR;
    g.fillRect(S * 0.5, 0, S * 0.5, S);
  } else {
    const grad = g.createLinearGradient(0, 0, 0, S);
    grad.addColorStop(0.0, rgbArrToCss([hairRgb[0] * 0.65, hairRgb[1] * 0.65, hairRgb[2] * 0.65]));
    grad.addColorStop(opts?.ombre ? 0.34 : 0.40, rgbArrToCss(hairRgb));
    grad.addColorStop(opts?.ombre ? 0.74 : 0.78, rgbArrToCss(tipRgb));
    grad.addColorStop(1.0, rgbArrToCss(opts?.ombre ? [Math.min(1, tipRgb[0] * 1.12), Math.min(1, tipRgb[1] * 1.08), Math.min(1, tipRgb[2] * 1.06)] : [hairRgb[0] * 0.88, hairRgb[1] * 0.86, hairRgb[2] * 0.84]));
    g.fillStyle = grad;
    g.fillRect(0, 0, S, S);
  }

  // Ultra-fine silky natural hair fibers (soft micro-strands — eliminates harsh zebra stripes!)
  for (let x = 0; x < S; x += 1) {
    const f1 = Math.sin(x * 0.31) * 0.5 + 0.5;
    const f2 = Math.cos(x * 0.89 + 0.9) * 0.5 + 0.5;
    const f3 = Math.sin(x * 2.13) * 0.5 + 0.5;
    if (f1 * f2 > 0.40) {
      g.fillStyle = `rgba(255,248,238,${0.03 + f3 * 0.08})`;
    } else {
      g.fillStyle = `rgba(12,8,10,${0.04 + (1 - f1) * 0.10})`;
    }
    g.fillRect(x, 0, 1.1, S);
  }
  // Dual glossy salon blowout Kajiya-Kay specular sheen ribbons!
  [115, 278].forEach((hy, i) => {
    const sh = g.createLinearGradient(0, hy - 44, 0, hy + 44);
    sh.addColorStop(0.0, 'rgba(255,252,248,0)');
    sh.addColorStop(0.5, i === 0 ? 'rgba(255,250,242,0.22)' : 'rgba(255,246,236,0.12)');
    sh.addColorStop(1.0, 'rgba(255,252,248,0)');
    g.fillStyle = sh;
    g.fillRect(0, hy - 44, S, 88);
  });
  return c;
}

// 512×512 TRUE DENSE 4C COILY / KINKY NATURAL HAIR TEXTURE (PACKED MICRO-COIL SPIRALS — SUPPORTS VIBRANT & NATURAL HAIR COLORS!)
function build4CHairTextureCanvas(hairRgb, hiRgb = null) {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const g = c.getContext('2d');
  const darkBase = [hairRgb[0] * 0.56, hairRgb[1] * 0.56, hairRgb[2] * 0.56];
  g.fillStyle = rgbArrToCss(darkBase);
  g.fillRect(0, 0, S, S);

  // Thousands of tight intersecting 4C micro-coils & kinky loops with deep dark shadowed roots!
  for (let i = 0; i < 4800; i++) {
    const cx = (i * 157 + ((i >> 5) * 43)) % S;
    const cy = (i * 271 + ((i >> 4) * 67)) % S;
    const r = 3.2 + (i % 5) * 1.45;
    const isHi = i % 4 === 0;
    const col = isHi
      ? (hiRgb
        ? [Math.min(1, hiRgb[0] * 1.08 + 0.04), Math.min(1, hiRgb[1] * 1.06 + 0.03), Math.min(1, hiRgb[2] * 1.06 + 0.03)]
        : [Math.min(1, hairRgb[0] * 1.55 + 0.05), Math.min(1, hairRgb[1] * 1.48 + 0.045), Math.min(1, hairRgb[2] * 1.42 + 0.04)])
      : i % 2 === 0
        ? [hairRgb[0] * 0.28, hairRgb[1] * 0.28, hairRgb[2] * 0.30]
        : [hairRgb[0] * 0.96, hairRgb[1] * 0.92, hairRgb[2] * 0.90];
    g.strokeStyle = rgbArrToCss(col, isHi ? 0.62 : 0.78);
    g.lineWidth = isHi ? 1.5 : 2.1;
    g.beginPath();
    const startA = (i * 0.73) % (Math.PI * 2);
    g.arc(cx, cy, r, startA, startA + Math.PI * 1.55);
    g.stroke();
  }
  return c;
}

function buildFishnetTextureCanvas(skinRgb) {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const g = c.getContext('2d');
  // Warm skin tone underneath delicate black diamond fishnet mesh!
  g.fillStyle = rgbArrToCss([skinRgb[0] * 0.94, skinRgb[1] * 0.90, skinRgb[2] * 0.88]);
  g.fillRect(0, 0, S, S);
  g.strokeStyle = 'rgba(10, 8, 14, 0.88)';
  g.lineWidth = 2.4;
  const step = 16;
  for (let i = -S; i < S * 2; i += step) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i + S, S); g.stroke();
    g.beginPath(); g.moveTo(i, S); g.lineTo(i + S, 0); g.stroke();
  }
  return c;
}

// 1024×1024 HIGH-FASHION FRENCH CHANTILLY EYELASH LACE & SILK SATIN COUTURE LINGERIE TEXTURE!
function buildLaceLingerieCanvas(skinRgb, style = 'black', accentRgb = [0.76, 0.14, 0.32]) {
  const S = 1024;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const g = c.getContext('2d');
  const isBlk = style === 'black';
  const isIvory = style === 'ivory';
  const isRose = style === 'rose';

  // Silky couture satin foundation base with warm sheer skin undertone along lace borders!
  const satinDark = isBlk
    ? [0.06, 0.05, 0.09]
    : isIvory
      ? [0.92, 0.88, 0.85]
      : isRose
        ? [0.84, 0.34, 0.56]
        : [accentRgb[0] * 0.65, accentRgb[1] * 0.55, accentRgb[2] * 0.62];
  const satinHi = isBlk
    ? [0.18, 0.15, 0.23]
    : isIvory
      ? [1.0, 0.99, 0.97]
      : isRose
        ? [0.99, 0.72, 0.84]
        : [Math.min(1, accentRgb[0] * 1.12), Math.min(1, accentRgb[1] * 1.04), Math.min(1, accentRgb[2] * 1.08)];

  // Luminous diagonal silk-satin weave sheen gradient
  const grad = g.createLinearGradient(0, 0, S, S * 0.7);
  grad.addColorStop(0.0, rgbArrToCss(satinDark));
  grad.addColorStop(0.30, rgbArrToCss(satinHi));
  grad.addColorStop(0.55, rgbArrToCss(satinDark));
  grad.addColorStop(0.82, rgbArrToCss(satinHi));
  grad.addColorStop(1.0, rgbArrToCss(satinDark));
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);

  // Semi-sheer skin-toned French tulle upper & lower lace trim bands!
  const sheerCol = isBlk
    ? [skinRgb[0] * 0.42, skinRgb[1] * 0.34, skinRgb[2] * 0.34]
    : isIvory
      ? [skinRgb[0] * 0.40 + 0.58, skinRgb[1] * 0.40 + 0.56, skinRgb[2] * 0.40 + 0.55]
      : [skinRgb[0] * 0.45 + 0.52, skinRgb[1] * 0.45 + 0.28, skinRgb[2] * 0.45 + 0.38];
  g.fillStyle = rgbArrToCss(sheerCol);
  g.fillRect(0, 0, S, 180);
  g.fillRect(0, S - 150, S, 150);

  // Ultra-fine hexagonal Chantilly micro-tulle netting across sheer panels & cups!
  g.strokeStyle = isBlk ? 'rgba(8,6,14,0.52)' : isIvory ? 'rgba(255,255,255,0.55)' : 'rgba(255,230,242,0.52)';
  g.lineWidth = 1.2;
  for (let i = -S; i < S * 2; i += 14) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i + S, S); g.stroke();
    g.beginPath(); g.moveTo(i, S); g.lineTo(i + S, 0); g.stroke();
  }

  // Intricate French botanical floral Chantilly lace embroidery medallions!
  const laceMain = isBlk ? 'rgba(10, 8, 16, 0.94)' : isIvory ? 'rgba(255, 254, 250, 0.96)' : 'rgba(255, 238, 246, 0.92)';
  const laceGlow = isBlk ? 'rgba(180, 170, 210, 0.22)' : 'rgba(255, 255, 255, 0.60)';
  for (let row = 0; row < 12; row++) {
    const cy = 62 + row * 84;
    const xOff = (row % 2) * 44;
    for (let cx = xOff; cx <= S + 44; cx += 88) {
      g.strokeStyle = laceMain;
      g.lineWidth = 2.6;
      g.beginPath(); g.arc(cx, cy, 18, 0, Math.PI * 2); g.stroke();
      for (let p = 0; p < 6; p++) {
        const a = (p / 6) * Math.PI * 2;
        const px = cx + Math.cos(a) * 20;
        const py = cy + Math.sin(a) * 20;
        g.beginPath(); g.ellipse(px, py, 10, 5.5, a, 0, Math.PI * 2); g.stroke();
      }
      g.fillStyle = laceGlow;
      g.beginPath(); g.arc(cx, cy, 5, 0, Math.PI * 2); g.fill();
    }
  }

  // True Scalloped Eyelash Lace Top & Bottom Borders + Silky Satin Elastic Piping!
  g.fillStyle = isBlk ? '#09080e' : isIvory ? '#ffffff' : isRose ? '#f472b6' : rgbArrToCss(satinDark);
  g.fillRect(0, 24, S, 18);
  g.fillRect(0, S - 42, S, 18);
  g.strokeStyle = laceMain;
  g.lineWidth = 3.2;
  for (let x = 0; x < S; x += 36) {
    g.beginPath(); g.arc(x + 18, 24, 18, Math.PI, 0); g.stroke();
    g.beginPath(); g.arc(x + 18, S - 24, 18, 0, Math.PI); g.stroke();
    // Fine eyelash fringe wisps on every scallop!
    g.lineWidth = 1.4;
    for (let f = 0; f < 5; f++) {
      const fa = Math.PI + ((f + 0.5) / 5) * Math.PI;
      g.beginPath();
      g.moveTo(x + 18 + Math.cos(fa) * 18, 24 + Math.sin(fa) * 18);
      g.lineTo(x + 18 + Math.cos(fa) * 25, 24 + Math.sin(fa) * 25);
      g.stroke();
    }
    g.lineWidth = 3.2;
  }

  // Delicate double-stitched satin piping seams & tiny rose-gold/pearl couture bow right at front center (x=512)!
  g.strokeStyle = isBlk ? 'rgba(248, 212, 132, 0.45)' : 'rgba(218, 175, 92, 0.52)';
  g.lineWidth = 2.4;
  g.setLineDash([7, 5]);
  g.beginPath(); g.moveTo(0, 48); g.lineTo(S, 48); g.moveTo(0, S - 48); g.lineTo(S, S - 48); g.stroke();
  g.setLineDash([]);

  // Dainty center front satin bow + tiny gleaming pearl/gold jewel charm!
  const bowCol = isBlk ? '#e11d48' : isIvory ? '#f5d0fe' : '#ffffff';
  g.fillStyle = bowCol;
  g.beginPath();
  g.ellipse(492, 58, 18, 10, -0.28, 0, Math.PI * 2);
  g.ellipse(532, 58, 18, 10, 0.28, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = bowCol;
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(508, 62); g.lineTo(494, 92);
  g.moveTo(516, 62); g.lineTo(530, 92);
  g.stroke();
  g.fillStyle = '#fde68a';
  g.beginPath(); g.arc(512, 58, 7, 0, Math.PI * 2); g.fill();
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
    // Photo 1: Lush Y2K hot-pink crushed velvet with soft silky sheen & subtle micro-pile weave (ZERO painted mid-bust white dots!)
    const vGrad = g.createLinearGradient(0, 0, S, S);
    vGrad.addColorStop(0.0, 'rgba(255,160,212,0.30)');
    vGrad.addColorStop(0.32, 'rgba(226,48,128,0.16)');
    vGrad.addColorStop(0.58, 'rgba(255,182,224,0.32)');
    vGrad.addColorStop(0.82, 'rgba(176,22,92,0.22)');
    vGrad.addColorStop(1.0, 'rgba(255,156,212,0.26)');
    g.fillStyle = vGrad;
    g.fillRect(0, 0, S, S);
    // Subtle plush crushed-velvet diagonal shimmer
    for (let y = 0; y < S; y += 22) {
      g.strokeStyle = y % 44 === 0 ? 'rgba(255,220,240,0.10)' : 'rgba(130,12,68,0.09)';
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(170, y + 10, 340, y - 8, S, y + 3);
      g.stroke();
    }
    for (let x = 0; x < S; x += 6) {
      g.fillStyle = x % 12 === 0 ? 'rgba(255,240,248,0.03)' : 'rgba(90,10,45,0.03)';
      g.fillRect(x, 0, 2, S);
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
  } else if (style === 'fishnet_studs') {
    // Alt-Goth / Punk Couture: Jet-black studded bustier corset with shimmering chrome & gold pyramid studs!
    const fg = g.createLinearGradient(0, 0, S, 0);
    fg.addColorStop(0.0, '#0a0a0f');
    fg.addColorStop(0.30, '#1c1c26');
    fg.addColorStop(0.50, '#0e0e15');
    fg.addColorStop(0.75, '#1e1e28');
    fg.addColorStop(1.0, '#09090e');
    g.fillStyle = fg;
    g.fillRect(0, 0, S, S);
    // Shimmering metallic pyramid studs arrayed cleanly across both sculpted bust cups!
    [200, 312].forEach((cx) => {
      for (let row = 0; row < 5; row++) {
        const rRad = 18 + row * 12;
        const cnt = Math.max(4, Math.round(rRad * 0.34));
        for (let k = 0; k < cnt; k++) {
          const a = (k / cnt) * Math.PI * 2;
          const sx = cx + Math.cos(a) * rRad * 0.92;
          const sy = 152 + Math.sin(a) * rRad * 0.84;
          if (sy < 90 || sy > 224) continue;
          g.fillStyle = (k + row) % 2 === 0 ? '#f8fafc' : '#fde68a';
          g.beginPath();
          g.moveTo(sx, sy - 4.4);
          g.lineTo(sx + 4.4, sy);
          g.lineTo(sx, sy + 4.4);
          g.lineTo(sx - 4.4, sy);
          g.closePath();
          g.fill();
        }
      }
    });
    // Vertical silver stud trim along structured corset boning
    [146, 256, 366].forEach((bx) => {
      for (let by = 92; by < S - 20; by += 18) {
        g.fillStyle = '#e2e8f0';
        g.beginPath(); g.arc(bx, by, 3.2, 0, Math.PI * 2); g.fill();
      }
    });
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
  } else if (style === 'emo_punk_plaid') {
    // Dark Emo / Punk Crimson-Black Tartan Plaid Weave!
    g.fillStyle = '#180910';
    g.fillRect(0, 0, S, S);
    for (let i = 0; i < S; i += 48) {
      g.fillStyle = 'rgba(175, 16, 44, 0.56)';
      g.fillRect(i, 0, 18, S);
      g.fillRect(0, i, S, 18);
      g.fillStyle = 'rgba(240, 240, 248, 0.28)';
      g.fillRect(i + 24, 0, 3, S);
      g.fillRect(0, i + 24, S, 3);
    }
  } else if (style === 'goth_velvet_harness') {
    // Rich Victorian Crimson-Black Crushed Gothic Velvet with Lace Corset Filigree!
    const gv = g.createLinearGradient(0, 0, S, S);
    gv.addColorStop(0.0, '#10060c');
    gv.addColorStop(0.35, '#2b0918');
    gv.addColorStop(0.70, '#160710');
    gv.addColorStop(1.0, '#0a0408');
    g.fillStyle = gv;
    g.fillRect(0, 0, S, S);
    g.strokeStyle = 'rgba(220, 48, 88, 0.24)';
    g.lineWidth = 2.4;
    for (let y = 24; y < S; y += 44) {
      for (let x = 24; x < S; x += 44) {
        g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x + 14, y); g.lineTo(x, y + 14); g.lineTo(x - 14, y); g.closePath(); g.stroke();
      }
    }
  } else if (style === 'cosplay_cyberpunk' || style === 'male_cyber_trench') {
    // Obsidian Carbon-Weave Techwear with Glowing Neon Cyan & Magenta Circuit Traces!
    g.fillStyle = '#090b12';
    g.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y += 12) {
      for (let x = 0; x < S; x += 12) {
        g.fillStyle = ((x + y) % 24 === 0) ? 'rgba(30,45,66,0.28)' : 'rgba(5,8,14,0.35)';
        g.fillRect(x, y, 6, 6);
      }
    }
    g.strokeStyle = '#22f3ff';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(128, 0); g.lineTo(188, 160); g.lineTo(188, 360); g.lineTo(136, S);
    g.moveTo(384, 0); g.lineTo(324, 160); g.lineTo(324, 360); g.lineTo(376, S);
    g.moveTo(188, 220); g.lineTo(324, 220);
    g.stroke();
    g.strokeStyle = 'rgba(244,63,210,0.72)';
    g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(256, 80); g.lineTo(256, S); g.stroke();
  } else if (style === 'cosplay_kunoichi' || style === 'male_samurai_haori') {
    // Crimson & Midnight Japanese Silk Brocade with Gold Blossom & Obi Diagonal Sash!
    const kg = g.createLinearGradient(0, 0, S, S);
    kg.addColorStop(0.0, '#120810');
    kg.addColorStop(0.42, '#7c0c20');
    kg.addColorStop(0.70, '#a6142e');
    kg.addColorStop(1.0, '#140812');
    g.fillStyle = kg;
    g.fillRect(0, 0, S, S);
    // Crisp white-and-gold crossover kimono collar + wide gold obi sash
    g.strokeStyle = '#f8d878';
    g.lineWidth = 10;
    g.beginPath(); g.moveTo(140, 0); g.lineTo(310, 290); g.moveTo(372, 0); g.lineTo(202, 290); g.stroke();
    g.fillStyle = '#d4a238';
    g.fillRect(0, 310, S, 76);
    g.strokeStyle = '#fff2c2';
    g.lineWidth = 3;
    g.strokeRect(0, 316, S, 64);
  } else if (style === 'cosplay_elf_mage') {
    // Deep Enchanted Emerald Velvet with 18K Gold Elven Leaf Filigree!
    const eg = g.createLinearGradient(0, 0, S, S);
    eg.addColorStop(0.0, '#072a1c');
    eg.addColorStop(0.45, '#0f5e3e');
    eg.addColorStop(0.80, '#0a442c');
    eg.addColorStop(1.0, '#051f14');
    g.fillStyle = eg;
    g.fillRect(0, 0, S, S);
    g.strokeStyle = 'rgba(248, 212, 108, 0.78)';
    g.lineWidth = 3.2;
    for (let y = 40; y < S; y += 64) {
      g.beginPath(); g.moveTo(140, y); g.quadraticCurveTo(256, y + 32, 372, y); g.stroke();
    }
    g.fillStyle = '#34d399';
    g.beginPath(); g.arc(256, 178, 15, 0, Math.PI * 2); g.fill();
  } else if (style === 'cosplay_maid_cafe') {
    // Classic Akihabara Black Satin with Crisp Ruffled White Lace Apron Bib & Trim!
    g.fillStyle = '#111118';
    g.fillRect(0, 0, S, S);
    g.fillStyle = '#fcfcff';
    g.fillRect(156, 86, 200, 326);
    g.fillRect(0, 444, S, 68);
    g.strokeStyle = '#e2e6f4';
    g.lineWidth = 4;
    for (let y = 92; y < 410; y += 22) {
      g.beginPath(); g.arc(154, y, 10, Math.PI * 0.5, Math.PI * 1.5); g.stroke();
      g.beginPath(); g.arc(358, y, 10, -Math.PI * 0.5, Math.PI * 0.5); g.stroke();
    }
  } else if (style === 'cosplay_bunny_vip') {
    // Glossy Midnight Patent Tuxedo Corset with Crisp White V-Collar & Satin Bow!
    const bg = g.createLinearGradient(0, 0, S, 0);
    bg.addColorStop(0.0, '#0b0b12');
    bg.addColorStop(0.4, '#242434');
    bg.addColorStop(0.6, '#14141e');
    bg.addColorStop(1.0, '#08080e');
    g.fillStyle = bg;
    g.fillRect(0, 0, S, S);
    g.fillStyle = '#ffffff';
    g.beginPath(); g.moveTo(175, 0); g.lineTo(256, 170); g.lineTo(337, 0); g.closePath(); g.fill();
    g.fillStyle = '#e11d48';
    g.beginPath(); g.moveTo(222, 118); g.lineTo(290, 146); g.lineTo(290, 118); g.lineTo(222, 146); g.closePath(); g.fill();
  } else if (style === 'cosplay_school_idol') {
    // Crisp Tokyo Pop-Idol Navy & Ivory Sailor Seifuku with Scarlet Ribbon & Double Hem Stripes!
    g.fillStyle = '#fcfdff';
    g.fillRect(0, 0, S, S);
    g.fillStyle = '#15254d';
    g.fillRect(0, 0, S, 130);
    g.fillRect(0, 355, S, 157);
    g.fillStyle = '#ffffff';
    g.fillRect(0, 102, S, 8);
    g.fillRect(0, 466, S, 10);
    g.fillRect(0, 484, S, 6);
    g.fillStyle = '#e11d48';
    g.beginPath(); g.moveTo(226, 116); g.lineTo(286, 116); g.lineTo(268, 224); g.lineTo(244, 224); g.closePath(); g.fill();
  } else if (style === 'cosplay_valkyrie') {
    // Burnished Nordic Silver Armor Plates & Royal Sapphire Under-Tunic with Gold Runes!
    const vg = g.createLinearGradient(0, 0, S, S);
    vg.addColorStop(0.0, '#a6b4cc');
    vg.addColorStop(0.35, '#eef4ff');
    vg.addColorStop(0.65, '#687898');
    vg.addColorStop(1.0, '#18346e');
    g.fillStyle = vg;
    g.fillRect(0, 0, S, S);
    g.strokeStyle = '#f8d568';
    g.lineWidth = 5;
    g.beginPath(); g.moveTo(120, 180); g.lineTo(256, 260); g.lineTo(392, 180); g.moveTo(256, 80); g.lineTo(256, 440); g.stroke();
  } else if (style === 'cosplay_steampunk') {
    // Victorian Mahogany Leather & Brass-Buckled Corset with Striped Burlesque Paneling!
    g.fillStyle = '#4c2614';
    g.fillRect(0, 0, S, S);
    for (let x = 0; x < S; x += 36) {
      g.fillStyle = x % 72 === 0 ? 'rgba(28, 14, 8, 0.42)' : 'rgba(130, 74, 38, 0.25)';
      g.fillRect(x, 0, 18, S);
    }
    g.fillStyle = '#d4a038';
    [150, 260, 360].forEach((by) => {
      g.fillRect(140, by, 232, 14);
      g.fillStyle = '#fce594';
      g.fillRect(244, by - 4, 24, 22);
      g.fillStyle = '#d4a038';
    });
  } else if (style === 'streetwear_y2k') {
    // Sleek Seoul Tech-Metallic Silver & Charcoal Streetwear Color-Block!
    g.fillStyle = '#181a24';
    g.fillRect(0, 0, S, S);
    g.fillStyle = '#d6dce8';
    g.fillRect(0, 40, S, 180);
    g.fillStyle = '#f43f5e';
    g.fillRect(0, 220, S, 18);
  } else if (style === 'athleisure_tennis') {
    // Crisp Country-Club White Tennis Piqué with Emerald & Navy Court Piping!
    g.fillStyle = '#fcfdff';
    g.fillRect(0, 0, S, S);
    g.fillStyle = '#104e32';
    g.fillRect(0, 458, S, 12);
    g.fillStyle = '#14244a';
    g.fillRect(0, 476, S, 8);
  } else if (style === 'boho_festival') {
    // Warm Sunset Terracotta Crochet Diamond Pattern with Gold Medallion Trim!
    g.fillStyle = '#c45432';
    g.fillRect(0, 0, S, S);
    g.strokeStyle = 'rgba(255, 224, 168, 0.62)';
    g.lineWidth = 3;
    for (let y = 16; y < S; y += 36) {
      for (let x = 16; x < S; x += 36) {
        g.beginPath(); g.arc(x, y, 12, 0, Math.PI * 2); g.stroke();
      }
    }
    g.fillStyle = '#f6c858';
    g.fillRect(0, 466, S, 16);
  } else if (style === 'ballroom_velvet' || style === 'male_royal_prince') {
    // Deep Royal Sapphire Midnight Velvet with Shimmering Gold & Starlight Accent!
    const rv = g.createLinearGradient(0, 0, S, S);
    rv.addColorStop(0.0, '#091436');
    rv.addColorStop(0.45, '#19357e');
    rv.addColorStop(0.75, '#0e2258');
    rv.addColorStop(1.0, '#070e26');
    g.fillStyle = rv;
    g.fillRect(0, 0, S, S);
    g.strokeStyle = 'rgba(248, 214, 114, 0.56)';
    g.lineWidth = 4;
    g.strokeRect(18, 18, S - 36, S - 36);
  } else if (style === 'cosplay_magical') {
    // Crisp Anime / Cosplay Star Ribbon Stripes & Starlight Satin!
    const cg = g.createLinearGradient(0, 0, 0, S);
    cg.addColorStop(0.0, rgbArrToCss(baseRgb));
    cg.addColorStop(1.0, rgbArrToCss([baseRgb[0] * 0.72, baseRgb[1] * 0.72, baseRgb[2] * 0.85]));
    g.fillStyle = cg;
    g.fillRect(0, 0, S, S);
    g.fillStyle = 'rgba(255, 255, 255, 0.90)';
    g.fillRect(0, 450, S, 10);
    g.fillRect(0, 474, S, 6);
    g.fillStyle = 'rgba(254, 240, 138, 0.78)';
    for (let sx = 24; sx < S; sx += 48) {
      g.beginPath(); g.arc(sx, 420, 4.5, 0, Math.PI * 2); g.fill();
    }
  } else if (style === 'male_charcoal_ceo') {
    // Sharp Wall-Street / Savile Row Charcoal Pinstripe Worsted Wool!
    const pg = g.createLinearGradient(0, 0, S, 0);
    pg.addColorStop(0.0, '#181a20');
    pg.addColorStop(0.5, '#242730');
    pg.addColorStop(1.0, '#16181e');
    g.fillStyle = pg;
    g.fillRect(0, 0, S, S);
    for (let x = 8; x < S; x += 22) {
      g.fillStyle = 'rgba(206, 214, 228, 0.22)';
      g.fillRect(x, 0, 1.8, S);
    }
    for (let y = 0; y < S; y += 4) {
      g.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.03)';
      g.fillRect(0, y, S, 1.5);
    }
  } else if (style === 'male_bespoke_navy' || style === 'male_tuxedo' || style === 'male_ivory_gentleman' || style === 'male_smart_business' || style === 'male_turtleneck_exec' || style === 'male_portrait') {
    // Luxury Savile Row Herringbone / Worsted Tailoring Wool Weave!
    g.fillStyle = rgbArrToCss(baseRgb);
    g.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y += 6) {
      for (let x = 0; x < S; x += 12) {
        g.fillStyle = ((x + y) % 24 === 0) ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)';
        g.fillRect(x, y, 6, 3);
      }
    }
  } else if (style === 'male_leather_biker') {
    // Matte-Sheen Pebbled Full-Grain Moto Leather!
    const lg = g.createLinearGradient(0, 0, S, S);
    lg.addColorStop(0.0, '#0d0d11');
    lg.addColorStop(0.45, '#1c1d24');
    lg.addColorStop(1.0, '#09090d');
    g.fillStyle = lg;
    g.fillRect(0, 0, S, S);
    for (let i = 0; i < 1800; i++) {
      g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.08)';
      g.fillRect((i * 83) % S, (i * 157) % S, 3, 3);
    }
  } else if (style === 'male_casual_denim' || style === 'male_henley_chinos' || style === 'male_street_hoodie' || style === 'male_gym_athletic') {
    // Fine Heathered Cotton Jersey / Athletic Mesh Knit!
    g.fillStyle = rgbArrToCss(baseRgb);
    g.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y += 4) {
      g.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)';
      g.fillRect(0, y, S, 1.5);
    }
  } else if (style === 'ankara_royal_gown' || style === 'male_ankara_agbada') {
    // Vibrant West African Ankara Wax-Print Geometric Couture Pattern!
    g.fillStyle = '#0e1d44';
    g.fillRect(0, 0, S, S);
    const colors = ['#facc15', '#ea580c', '#10b981', '#dc2626', '#fef08a'];
    for (let y = 0; y < S; y += 64) {
      for (let x = 0; x < S; x += 64) {
        g.strokeStyle = colors[((x + y) / 64) % colors.length];
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(x + 32, y + 6); g.lineTo(x + 58, y + 32); g.lineTo(x + 32, y + 58); g.lineTo(x + 6, y + 32); g.closePath();
        g.stroke();
        g.fillStyle = colors[((x / 64) + 2) % colors.length];
        g.beginPath(); g.arc(x + 32, y + 32, 10, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#0e1d44';
        g.beginPath(); g.arc(x + 32, y + 32, 4, 0, Math.PI * 2); g.fill();
      }
    }
    g.fillStyle = '#facc15';
    g.fillRect(0, 466, S, 16);
  } else if (style === 'silk_qipao_cheongsam') {
    // Imperial Scarlet Silk Brocade with Golden Cloud & Floral Medallions!
    const qg = g.createLinearGradient(0, 0, S, S);
    qg.addColorStop(0.0, '#8f0a1d'); qg.addColorStop(0.5, '#c4122e'); qg.addColorStop(1.0, '#6e0614');
    g.fillStyle = qg; g.fillRect(0, 0, S, S);
    g.strokeStyle = 'rgba(252, 211, 77, 0.72)'; g.lineWidth = 2.6;
    for (let y = 36; y < S; y += 72) {
      for (let x = 36; x < S; x += 72) {
        g.beginPath(); g.arc(x, y, 20, 0, Math.PI * 2); g.stroke();
        g.beginPath(); g.arc(x - 10, y - 6, 8, 0, Math.PI * 2); g.stroke();
        g.beginPath(); g.arc(x + 10, y + 6, 8, 0, Math.PI * 2); g.stroke();
      }
    }
    g.fillStyle = '#fcd34d'; g.fillRect(0, 472, S, 10);
  } else if (style === 'kimono_furisode') {
    // Delicate Blush Sakura Blossom Silk Kimono Print!
    const kg = g.createLinearGradient(0, 0, 0, S);
    kg.addColorStop(0.0, '#fbcfe8'); kg.addColorStop(0.5, '#f472b6'); kg.addColorStop(1.0, '#be185d');
    g.fillStyle = kg; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 42; i++) {
      const bx = (i * 119 + 30) % S; const by = (i * 89 + 20) % S;
      g.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.88)' : 'rgba(253,224,71,0.58)';
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        g.beginPath(); g.arc(bx + Math.cos(a) * 9, by + Math.sin(a) * 9, 5.5, 0, Math.PI * 2); g.fill();
      }
    }
    g.fillStyle = '#facc15'; g.fillRect(0, 466, S, 18);
  } else if (style === 'sari_lehenga_glam') {
    // Royal Magenta & Gold Zari Mirror-Work Lehenga Brocade!
    const lg = g.createLinearGradient(0, 0, S, S);
    lg.addColorStop(0.0, '#9d174d'); lg.addColorStop(0.5, '#db2777'); lg.addColorStop(1.0, '#701a75');
    g.fillStyle = lg; g.fillRect(0, 0, S, S);
    g.strokeStyle = 'rgba(253, 224, 71, 0.78)'; g.lineWidth = 2.4;
    for (let y = 24; y < S; y += 48) {
      for (let x = 24; x < S; x += 48) {
        g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x + 14, y); g.lineTo(x, y + 14); g.lineTo(x - 14, y); g.closePath(); g.stroke();
        g.fillStyle = 'rgba(255, 250, 220, 0.85)'; g.beginPath(); g.arc(x, y, 3.5, 0, Math.PI * 2); g.fill();
      }
    }
    g.fillStyle = '#facc15'; g.fillRect(0, 456, S, 24);
  } else if (style === 'bavarian_dirndl') {
    // Alpine Forest-Emerald Velvet & Crisp Ivory Lace Dirndl Pattern!
    g.fillStyle = '#0f5132'; g.fillRect(0, 0, S, S);
    g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 2;
    for (let y = 0; y < S; y += 32) {
      for (let x = 0; x < S; x += 32) {
        g.beginPath(); g.arc(x + 16, y + 16, 8, 0, Math.PI * 2); g.stroke();
      }
    }
    g.fillStyle = '#f8fafc'; g.fillRect(0, 458, S, 22);
    g.fillStyle = '#ec4899'; g.fillRect(0, 446, S, 12);
  } else if (style === 'flamenco_ruffle') {
    // Spanish Scarlet & Onyx Flamenco Polka-Dot Ruffle Fabric!
    g.fillStyle = '#b91c1c'; g.fillRect(0, 0, S, S);
    g.fillStyle = 'rgba(12, 8, 12, 0.88)';
    for (let y = 20; y < S; y += 44) {
      for (let x = ((y / 44) % 2) * 22 + 12; x < S; x += 44) {
        g.beginPath(); g.arc(x, y, 11, 0, Math.PI * 2); g.fill();
      }
    }
    g.fillStyle = '#0b090e'; g.fillRect(0, 466, S, 18);
  } else if (style === 'mermaid_shimmer_gown') {
    // Iridescent Teal-to-Violet Pearl Mermaid Scales!
    const mg = g.createLinearGradient(0, 0, S, S);
    mg.addColorStop(0.0, '#0d9488'); mg.addColorStop(0.5, '#06b6d4'); mg.addColorStop(1.0, '#7c3aed');
    g.fillStyle = mg; g.fillRect(0, 0, S, S);
    g.strokeStyle = 'rgba(224, 252, 255, 0.52)'; g.lineWidth = 2.4;
    for (let y = 0; y < S + 32; y += 26) {
      const off = ((y / 26) % 2) * 18;
      for (let x = -18; x < S + 36; x += 36) {
        g.beginPath(); g.arc(x + off, y, 18, 0, Math.PI); g.stroke();
      }
    }
  } else if (style === 'biker_moto_glam') {
    // High-Contrast Cherry Red, White & Onyx Racing Moto Stripes!
    g.fillStyle = '#111116'; g.fillRect(0, 0, S, S);
    g.fillStyle = '#dc2626'; g.fillRect(0, 0, S, 150); g.fillRect(0, 340, S, 110);
    g.fillStyle = '#f8fafc'; g.fillRect(0, 150, S, 24); g.fillRect(0, 316, S, 24);
    g.fillRect(S * 0.46, 0, S * 0.08, S);
  } else if (style === 'disco_70s_jumpsuit') {
    // Liquid Gold 70s Studio 54 Shimmer Sequins!
    const dg = g.createLinearGradient(0, 0, S, S);
    dg.addColorStop(0.0, '#a16207'); dg.addColorStop(0.5, '#facc15'); dg.addColorStop(1.0, '#ca8a04');
    g.fillStyle = dg; g.fillRect(0, 0, S, S);
    for (let y = 6; y < S; y += 12) {
      for (let x = 6; x < S; x += 12) {
        g.fillStyle = ((x + y) % 24 === 0) ? 'rgba(255,254,230,0.92)' : 'rgba(161,98,7,0.55)';
        g.beginPath(); g.arc(x, y, 4.5, 0, Math.PI * 2); g.fill();
      }
    }
  } else if (style === 'parisian_tweed_set') {
    // Classic Parisian Pastel Lilac & Ivory Bouclé Tweed Weave!
    g.fillStyle = '#e9d5ff'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < S; i += 12) {
      g.fillStyle = i % 24 === 0 ? 'rgba(255,255,255,0.55)' : 'rgba(147,51,234,0.24)';
      g.fillRect(0, i, S, 4); g.fillRect(i, 0, 4, S);
    }
    g.fillStyle = '#ffffff'; g.fillRect(0, 470, S, 14);
  } else if (style === 'neon_rave_festival') {
    // Holographic Neon Prism Rave Gradient!
    const rg = g.createLinearGradient(0, 0, S, S);
    rg.addColorStop(0.0, '#ec4899'); rg.addColorStop(0.35, '#a855f7'); rg.addColorStop(0.7, '#06b6d4'); rg.addColorStop(1.0, '#22c55e');
    g.fillStyle = rg; g.fillRect(0, 0, S, S);
    g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 3;
    for (let i = -S; i < S * 2; i += 36) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i + S * 0.5, S); g.stroke();
    }
  } else if (style === 'greek_goddess_drape') {
    // Grecian Ivory Pleated Silk + 18K Gold Meander Key Border!
    g.fillStyle = '#faf8f2'; g.fillRect(0, 0, S, S);
    for (let x = 0; x < S; x += 18) {
      g.fillStyle = x % 36 === 0 ? 'rgba(214,204,186,0.34)' : 'rgba(255,255,255,0.42)';
      g.fillRect(x, 0, 9, S);
    }
    g.fillStyle = '#eab308'; g.fillRect(0, 456, S, 24);
  } else if (style === 'trench_noir_chic' || style === 'male_trench_detective') {
    // Tailored Caramel Gabardine Trench Weave + Double-Breasted Buttons!
    g.fillStyle = '#b48352'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < S; i += 8) {
      g.fillStyle = i % 16 === 0 ? 'rgba(255,244,228,0.08)' : 'rgba(60,36,16,0.08)';
      g.fillRect(0, i, S, 3);
    }
    g.fillStyle = '#3b2412'; g.fillRect(0, 466, S, 16);
  } else if (style === 'ballet_tutu_couture') {
    // Blush Satin & Delicate Translucent Tulle Sheen!
    const bg = g.createLinearGradient(0, 0, 0, S);
    bg.addColorStop(0.0, '#fdf2f8'); bg.addColorStop(0.5, '#fbcfe8'); bg.addColorStop(1.0, '#f9a8d4');
    g.fillStyle = bg; g.fillRect(0, 0, S, S);
    g.fillStyle = 'rgba(255,255,255,0.45)';
    for (let x = 0; x < S; x += 24) g.fillRect(x, 0, 4, S);
  } else if (style === 'male_athletic_tracksuit') {
    // Luxury Emerald & Gold Racing Stripe Tracksuit!
    g.fillStyle = '#064e3b'; g.fillRect(0, 0, S, S);
    g.fillStyle = '#facc15'; g.fillRect(0, 210, S, 16); g.fillRect(0, 240, S, 16);
    g.fillStyle = '#f8fafc'; g.fillRect(0, 226, S, 14);
  } else if (style === 'cultural_silk') {
    // Rich Regional Gold-Embroidered Heritage Silk Brocade!
    const sg = g.createLinearGradient(0, 0, S, S);
    sg.addColorStop(0.0, rgbArrToCss(baseRgb));
    sg.addColorStop(0.5, rgbArrToCss([Math.min(1, baseRgb[0] * 1.15), Math.min(1, baseRgb[1] * 1.10), Math.min(1, baseRgb[2] * 1.05)]));
    sg.addColorStop(1.0, rgbArrToCss([baseRgb[0] * 0.75, baseRgb[1] * 0.72, baseRgb[2] * 0.72]));
    g.fillStyle = sg;
    g.fillRect(0, 0, S, S);
    g.strokeStyle = 'rgba(250, 212, 108, 0.45)';
    g.lineWidth = 2.6;
    for (let y = 32; y < S; y += 64) {
      for (let x = 32; x < S; x += 64) {
        g.beginPath(); g.arc(x, y, 18, 0, Math.PI * 2); g.stroke();
        g.beginPath(); g.arc(x, y, 8, 0, Math.PI * 2); g.stroke();
      }
    }
    g.fillStyle = 'rgba(250, 212, 108, 0.85)';
    g.fillRect(0, 468, S, 14);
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
    // High-Fashion Luxury Matte-Silk Couture Weave (clean smooth fabric — ZERO painted white dots across bust!)
    const drape = g.createLinearGradient(0, 0, S, S * 0.4);
    drape.addColorStop(0.0, 'rgba(255,255,255,0.07)');
    drape.addColorStop(0.35, 'rgba(0,0,0,0.04)');
    drape.addColorStop(0.70, 'rgba(255,255,255,0.06)');
    drape.addColorStop(1.0, 'rgba(0,0,0,0.06)');
    g.fillStyle = drape;
    g.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y += 4) {
      g.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.025)';
      g.fillRect(0, y, S, 1.5);
    }
    for (let x = 0; x < S; x += 6) {
      g.fillStyle = x % 12 === 0 ? 'rgba(255,255,255,0.020)' : 'rgba(0,0,0,0.020)';
      g.fillRect(x, 0, 1.5, S);
    }
    g.fillStyle = rgbArrToCss(trimRgb);
    g.fillRect(0, 486, S, 6);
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
    bodySkinTexKey: `${keyBase}_bodyskin`,
    eyeTexKey: `${keyBase}_eye`,
    hairTexKey: `${keyBase}_hair`,
    hairHiTexKey: `${keyBase}_hairhi`,
    hair4CTexKey: `${keyBase}_hair4c`,
    denimTexKey: `${keyBase}_denim`,
    fishnetTexKey: `${keyBase}_fishnet`,
    laceBlackTexKey: `${keyBase}_lace_blk`,
    laceIvoryTexKey: `${keyBase}_lace_iv`,
    laceRoseTexKey: `${keyBase}_lace_rose`,
    lacePortraitTexKey: `${keyBase}_lace_port`,
    _keyBase: keyBase,
    fabricTexKeys: {},
    portraitLoaded: false
  };

  const uploadTextures = (imgEl = null) => {
    if (engine._disposed) return;
    profile._portraitImg = imgEl || profile._portraitImg || null;
    try {
      const hOpts = profile._hairColorOpts || {};
      engine.uploadCanvasTexture(profile.faceTexKey, buildHeadFaceUvCanvas(profile, profile._portraitImg, profile.makeupStyle || 'full_glam'), { repeat: false });
      engine.uploadCanvasTexture(profile.bodySkinTexKey, buildBodySkinUvCanvas(profile), { repeat: false });
      engine.uploadCanvasTexture(profile.eyeTexKey, buildEyeballUvCanvas(profile.eyes), { repeat: false });
      engine.uploadCanvasTexture(profile.hairTexKey, buildHairStrandTextureCanvas(profile.hair, profile.hairHighlight, hOpts), { repeat: true });
      engine.uploadCanvasTexture(profile.hairHiTexKey, buildHairStrandTextureCanvas(profile.hairHighlight || profile.hair, profile.hair, hOpts), { repeat: true });
      engine.uploadCanvasTexture(profile.hair4CTexKey, build4CHairTextureCanvas(profile.hair, profile.hairHighlight), { repeat: true });
      engine.uploadCanvasTexture(profile.denimTexKey, buildDenimPantsCanvas([0.19, 0.34, 0.56]), { repeat: true });
      engine.uploadCanvasTexture(profile.fishnetTexKey, buildFishnetTextureCanvas(profile.skin), { repeat: true });
      engine.uploadCanvasTexture(profile.laceBlackTexKey, buildLaceLingerieCanvas(profile.skin, 'black'), { repeat: true });
      engine.uploadCanvasTexture(profile.laceIvoryTexKey, buildLaceLingerieCanvas(profile.skin, 'ivory'), { repeat: true });
      engine.uploadCanvasTexture(profile.laceRoseTexKey, buildLaceLingerieCanvas(profile.skin, 'rose'), { repeat: true });
      engine.uploadCanvasTexture(profile.lacePortraitTexKey, buildLaceLingerieCanvas(profile.skin, 'portrait', profile.outfitPrimary), { repeat: true });
      // Clear lazy fabric texture cache when portrait colors refresh so portrait_signature / cultural_silk re-bake instantly!
      profile.fabricTexKeys = {};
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
        profile._baseHair = [...sampled.hair];
        profile._baseHairHighlight = [...(sampled.hairHighlight || sampled.hair)];
        if (!profile.hairColorId || profile.hairColorId === 'auto') {
          profile.hair = sampled.hair;
          profile.hairHighlight = sampled.hairHighlight || profile.hairHighlight;
        }
        profile.lip = sampled.lip || profile.lip;
        profile.outfitPrimary = sampled.outfitPrimary;
        profile.outfitSecondary = sampled.outfitSecondary || profile.outfitSecondary;
        // Refine auto hairstyle length when portrait clearly shows long cascading hair vs short/updo!
        if (profile.isFemale && sampled.portraitLongHair === true && (profile.hairstyle === 'sleek_bob' || profile.hairstyle === 'short_styled' || profile.hairstyle === 'french_twist')) {
          profile.hairstyle = 'long_wavy';
        }
      }
      profile.portraitLoaded = true;
      uploadTextures(img);
    };
    img.src = profile.portrait;
  }

  return profile;
}

function getOutfitPalette(profile, outfitId = 'portrait_signature') {
  const p = profile.outfitPrimary;
  const sec = profile.outfitSecondary || [0.16, 0.14, 0.22];
  const trim = profile.outfitTrim;
  const oid = outfitId === 'signature' ? 'portrait_signature' : outfitId;

  // =========================================================================
  // DEDICATED MASCULINE GENTLEMAN / EXECUTIVE BUSINESS & CASUAL MENSWEAR!
  // Completely separate from female couture — broad Savile Row suits, ties,
  // bow ties, sport coats, turtlenecks, leather jackets, tees & athletic wear!
  // =========================================================================
  if (!profile.isFemale) {
    // Map any female/legacy outfit ID cleanly to an appropriate masculine look!
    const mOid = oid.startsWith('male_')
      ? oid
      : (oid === 'gala' ? 'male_tuxedo'
        : oid === 'white_glam' || oid === 'satin_blazer' ? 'male_ivory_gentleman'
        : oid === 'leather_corset' || oid === 'vinyl_glam' || oid === 'fishnet_studs' || oid === 'goth_velvet_harness' ? 'male_leather_biker'
        : oid === 'corset_denim' || oid === 'country_glam' ? 'male_casual_denim'
        : oid === 'lounge' ? 'male_turtleneck_exec'
        : oid === 'casting_black' ? 'male_charcoal_ceo'
        : oid === 'portrait_signature' ? 'male_portrait'
        : 'male_bespoke_navy');

    if (mOid === 'male_bespoke_navy') {
      return {
        top: [0.97, 0.98, 1.0],          // crisp white tailored dress shirt
        bottom: [0.09, 0.13, 0.24],      // Savile Row midnight-navy wool trousers
        jacket: [0.09, 0.13, 0.24],      // tailored navy V-front blazer
        tieCol: [0.68, 0.08, 0.14],      // crimson silk necktie
        pocketSq: [0.97, 0.98, 1.0],
        shoes: [0.18, 0.10, 0.06],       // burnished cognac Oxford leather dress shoes
        trim: [0.92, 0.80, 0.42],
        shirtCollar: true,
        maleSuit: true,
        necktie: true,
        skirt: null,
        boots: 'shoe',
        longSleeves: true,
        roughness: 0.42,
        metalness: 0.06
      };
    }
    if (mOid === 'male_charcoal_ceo') {
      return {
        top: [0.85, 0.92, 0.99],         // crisp ice-blue executive shirt
        bottom: [0.14, 0.15, 0.18],      // charcoal pinstripe dress trousers
        jacket: [0.15, 0.16, 0.20],      // charcoal pinstripe double-lapel jacket
        tieCol: [0.10, 0.16, 0.34],      // navy silk power tie
        pocketSq: [0.92, 0.95, 0.99],
        shoes: [0.06, 0.06, 0.08],       // glossy black Oxford dress shoes
        trim: [0.88, 0.91, 0.96],
        shirtCollar: true,
        maleSuit: true,
        necktie: true,
        skirt: null,
        boots: 'shoe',
        longSleeves: true,
        roughness: 0.40,
        metalness: 0.08
      };
    }
    if (mOid === 'male_tuxedo') {
      return {
        top: [0.98, 0.98, 0.99],         // crisp pleated tuxedo dress shirt
        bottom: [0.05, 0.05, 0.07],      // obsidian tuxedo trousers
        jacket: [0.05, 0.05, 0.08],      // midnight black peak-lapel tuxedo
        tieCol: [0.06, 0.06, 0.09],      // sculpted black silk bow tie
        pocketSq: [0.98, 0.98, 1.0],
        shoes: [0.04, 0.04, 0.06],       // mirror-shine patent black Oxfords
        trim: [0.94, 0.95, 0.98],
        shirtCollar: true,
        maleSuit: true,
        bowtie: true,
        skirt: null,
        boots: 'shoe',
        longSleeves: true,
        roughness: 0.28,
        metalness: 0.14
      };
    }
    if (mOid === 'male_ivory_gentleman') {
      return {
        top: [0.98, 0.98, 0.99],
        bottom: [0.07, 0.07, 0.10],
        jacket: [0.95, 0.92, 0.86],      // Monaco cream-ivory bespoke dinner jacket
        tieCol: [0.07, 0.07, 0.10],
        pocketSq: [0.92, 0.78, 0.38],
        shoes: [0.05, 0.05, 0.07],
        trim: [0.94, 0.80, 0.40],
        shirtCollar: true,
        maleSuit: true,
        bowtie: true,
        skirt: null,
        boots: 'shoe',
        longSleeves: true,
        roughness: 0.34,
        metalness: 0.08
      };
    }
    if (mOid === 'male_smart_business') {
      return {
        top: [0.97, 0.97, 0.98],         // crisp open-collar white Oxford shirt
        bottom: [0.12, 0.16, 0.26],      // tailored navy chinos
        jacket: [0.54, 0.38, 0.24],      // camel/espresso tailored wool sport coat
        pocketSq: [0.14, 0.22, 0.42],
        shoes: [0.34, 0.19, 0.10],       // Italian walnut leather loafers
        trim: [0.88, 0.74, 0.40],
        shirtCollar: true,
        maleSuit: true,
        openCollar: true,
        skirt: null,
        boots: 'shoe',
        longSleeves: true,
        roughness: 0.48,
        metalness: 0.04
      };
    }
    if (mOid === 'male_turtleneck_exec') {
      return {
        top: [0.07, 0.07, 0.09],         // fitted jet-black cashmere turtleneck
        bottom: [0.09, 0.09, 0.12],
        jacket: [0.22, 0.23, 0.27],      // architectural charcoal wool overcoat/blazer
        shoes: [0.07, 0.07, 0.09],       // sleek black leather Chelsea boots
        trim: [0.84, 0.87, 0.92],
        maleSuit: true,
        turtleneck: true,
        skirt: null,
        boots: 'ankle',
        longSleeves: true,
        roughness: 0.46,
        metalness: 0.06
      };
    }
    if (mOid === 'male_leather_biker') {
      return {
        top: [0.94, 0.94, 0.96],         // fitted white crewneck tee underneath
        bottom: [0.14, 0.20, 0.32],      // rugged dark indigo denim jeans
        jacket: [0.08, 0.08, 0.10],      // full-grain black moto leather jacket
        shoes: [0.07, 0.06, 0.08],       // rugged leather combat boots
        trim: [0.86, 0.90, 0.95],
        maleSuit: true,
        bikerJacket: true,
        denim: true,
        skirt: null,
        boots: 'ankle',
        longSleeves: true,
        roughness: 0.22,
        metalness: 0.24
      };
    }
    if (mOid === 'male_casual_denim') {
      return {
        top: [0.18, 0.21, 0.26],         // muscle-fit charcoal crewneck tee
        bottom: [0.18, 0.32, 0.54],      // classic washed indigo denim jeans
        jacket: null,
        shoes: [0.92, 0.92, 0.94],       // crisp clean casual sneakers
        trim: [0.58, 0.38, 0.20],
        denim: true,
        shortSleeves: true,
        skirt: null,
        boots: 'shoe',
        longSleeves: false,
        roughness: 0.58,
        metalness: 0.02
      };
    }
    if (mOid === 'male_henley_chinos') {
      return {
        top: [0.24, 0.30, 0.22],         // fitted athletic olive Henley
        bottom: [0.66, 0.58, 0.45],      // tailored sand/khaki chinos
        jacket: null,
        shoes: [0.38, 0.24, 0.14],       // brown suede desert boots
        trim: [0.52, 0.36, 0.20],
        henleyPlacket: true,
        skirt: null,
        boots: 'ankle',
        longSleeves: true,
        roughness: 0.56,
        metalness: 0.02
      };
    }
    if (mOid === 'male_street_hoodie') {
      return {
        top: [0.94, 0.95, 0.97],         // crisp white tee under bomber
        bottom: [0.11, 0.12, 0.16],      // dark tapered denim/cargo pants
        jacket: [0.16, 0.24, 0.20],      // structured dark olive bomber jacket
        shoes: [0.94, 0.94, 0.96],       // clean white urban high-tops
        trim: [0.84, 0.86, 0.90],
        maleSuit: true,
        bikerJacket: true,
        skirt: null,
        boots: 'shoe',
        longSleeves: true,
        roughness: 0.44,
        metalness: 0.08
      };
    }
    if (mOid === 'male_gym_athletic') {
      return {
        top: [0.12, 0.14, 0.19],         // fitted athletic charcoal compression tank
        bottom: [0.10, 0.11, 0.15],      // tapered athletic joggers
        jacket: null,
        shoes: [0.88, 0.90, 0.94],       // sleek athletic trainers
        trim: [0.90, 0.92, 0.96],
        maleTank: true,
        sleeveless: true,
        skirt: null,
        boots: 'shoe',
        longSleeves: false,
        roughness: 0.48,
        metalness: 0.06
      };
    }
    if (mOid === 'male_cyber_trench') {
      return {
        top: [0.06, 0.08, 0.12],
        bottom: [0.07, 0.08, 0.12],
        jacket: [0.08, 0.10, 0.16],
        shoes: [0.05, 0.06, 0.09],
        trim: [0.14, 0.94, 1.0],
        maleSuit: true,
        bikerJacket: true,
        cyberVisorDefault: true,
        skirt: null,
        boots: 'ankle',
        longSleeves: true,
        roughness: 0.22,
        metalness: 0.34
      };
    }
    if (mOid === 'male_samurai_haori') {
      return {
        top: [0.10, 0.08, 0.12],
        bottom: [0.08, 0.07, 0.10],
        jacket: [0.68, 0.08, 0.16],
        shoes: [0.08, 0.07, 0.09],
        trim: [0.96, 0.80, 0.36],
        maleSuit: true,
        skirt: null,
        boots: 'ankle',
        longSleeves: true,
        roughness: 0.32,
        metalness: 0.16
      };
    }
    if (mOid === 'male_royal_prince') {
      return {
        top: [0.98, 0.98, 1.0],
        bottom: [0.95, 0.95, 0.98],
        jacket: [0.10, 0.22, 0.56],
        tieCol: [0.94, 0.78, 0.32],
        pocketSq: [0.96, 0.82, 0.36],
        shoes: [0.08, 0.08, 0.12],
        trim: [0.96, 0.82, 0.36],
        shirtCollar: true,
        maleSuit: true,
        necktie: true,
        skirt: null,
        boots: 'ankle',
        longSleeves: true,
        roughness: 0.30,
        metalness: 0.18
      };
    }
    if (mOid === 'male_beach_linen') {
      return {
        top: [0.95, 0.96, 0.98],
        bottom: [0.76, 0.68, 0.54],
        jacket: null,
        shoes: [0.46, 0.28, 0.16],
        trim: [0.88, 0.76, 0.48],
        henleyPlacket: true,
        skirt: null,
        boots: 'shoe',
        longSleeves: true,
        roughness: 0.62,
        metalness: 0.02
      };
    }
    if (mOid === 'male_ankara_agbada') {
      return {
        top: [0.08, 0.14, 0.32],
        bottom: [0.08, 0.12, 0.24],
        jacket: [0.10, 0.18, 0.42],
        shoes: [0.16, 0.10, 0.06],
        trim: [0.98, 0.80, 0.24],
        maleSuit: true,
        skirt: null,
        boots: 'shoe',
        longSleeves: true,
        roughness: 0.36,
        metalness: 0.14
      };
    }
    if (mOid === 'male_double_breasted_tux') {
      return {
        top: [0.98, 0.98, 1.0],
        bottom: [0.06, 0.05, 0.08],
        jacket: [0.44, 0.06, 0.16],
        tieCol: [0.05, 0.05, 0.07],
        pocketSq: [0.98, 0.96, 0.98],
        shoes: [0.05, 0.05, 0.07],
        trim: [0.95, 0.80, 0.40],
        shirtCollar: true,
        maleSuit: true,
        bowtie: true,
        skirt: null,
        boots: 'shoe',
        longSleeves: true,
        roughness: 0.32,
        metalness: 0.14
      };
    }
    if (mOid === 'male_rockstar_leather') {
      return {
        top: [0.68, 0.08, 0.16],
        bottom: [0.08, 0.08, 0.11],
        jacket: [0.07, 0.07, 0.09],
        shoes: [0.06, 0.06, 0.08],
        trim: [0.90, 0.92, 0.96],
        maleSuit: true,
        bikerJacket: true,
        skirt: null,
        boots: 'ankle',
        longSleeves: true,
        roughness: 0.20,
        metalness: 0.30
      };
    }
    if (mOid === 'male_athletic_tracksuit') {
      return {
        top: [0.06, 0.34, 0.24],
        bottom: [0.05, 0.28, 0.20],
        jacket: [0.06, 0.34, 0.24],
        shoes: [0.96, 0.97, 0.99],
        trim: [0.98, 0.82, 0.24],
        maleSuit: true,
        bikerJacket: true,
        skirt: null,
        boots: 'shoe',
        longSleeves: true,
        roughness: 0.40,
        metalness: 0.08
      };
    }
    if (mOid === 'male_trench_detective') {
      return {
        top: [0.16, 0.18, 0.22],
        bottom: [0.14, 0.15, 0.19],
        jacket: [0.70, 0.51, 0.32],
        shoes: [0.22, 0.13, 0.08],
        trim: [0.32, 0.20, 0.10],
        maleSuit: true,
        turtleneck: true,
        skirt: null,
        boots: 'ankle',
        longSleeves: true,
        roughness: 0.50,
        metalness: 0.04
      };
    }
    // male_portrait: Gentleman tailored blazer color-matched to his 2D portrait!
    return {
      top: [0.96, 0.97, 0.99],
      bottom: [sec[0] * 0.65, sec[1] * 0.65, sec[2] * 0.72],
      jacket: [p[0] * 0.62 + 0.06, p[1] * 0.62 + 0.06, p[2] * 0.66 + 0.08],
      tieCol: [p[0] * 0.85, p[1] * 0.28, p[2] * 0.34],
      pocketSq: [0.96, 0.97, 0.99],
      shoes: [0.08, 0.08, 0.10],
      trim,
      shirtCollar: true,
      maleSuit: true,
      necktie: true,
      skirt: null,
      boots: 'shoe',
      longSleeves: true,
      roughness: 0.40,
      metalness: 0.06
    };
  }

  // 0A. Portrait Signature Couture — mirrors each character's REAL 2D portrait colors & trait-matched cut!
  if (oid === 'portrait_signature') {
    const pc = profile.portraitCut || { skirt: 'bodycon', neckline: 'plunge', longSleeves: false };
    return profile.isFemale
      ? {
          top: [p[0], p[1], p[2]],
          bottom: [sec[0], sec[1], sec[2]],
          jacket: null,
          shoes: [Math.min(1, p[0] * 0.72 + 0.08), Math.min(1, p[1] * 0.72 + 0.06), Math.min(1, p[2] * 0.72 + 0.08)],
          trim,
          neckline: pc.neckline || 'plunge',
          skirt: pc.skirt,
          sameSkirtTex: pc.skirt === 'bodycon' || pc.skirt === 'gown',
          boots: 'stiletto',
          longSleeves: Boolean(pc.longSleeves),
          sleeveless: !pc.longSleeves,
          hoops: true,
          procTex: 6.0,
          roughness: 0.42,
          metalness: 0.06
        }
      : {
          top: [p[0], p[1], p[2]],
          bottom: [sec[0] * 0.75, sec[1] * 0.75, sec[2] * 0.80],
          jacket: [p[0] * 0.86, p[1] * 0.86, p[2] * 0.90],
          shoes: [0.09, 0.09, 0.11],
          trim,
          skirt: null,
          boots: 'shoe',
          longSleeves: true,
          roughness: 0.36
        };
  }

  // 0B. Runway Editorial Couture Lingerie (SFW Sculpted 3D French Chantilly Lace Balconette Bra & High-Cut Briefs!)
  if (oid === 'couture_lingerie') {
    return profile.isFemale
      ? {
          top: [p[0], p[1], p[2]],
          bottom: [p[0], p[1], p[2]],
          jacket: null,
          shoes: [0.08, 0.07, 0.10],
          trim: [0.98, 0.86, 0.50],
          neckline: 'lingerie_showcase',
          lingerieShowcase: true,
          skirt: null,
          boots: 'stiletto',
          sleeveless: true,
          hoops: true,
          procTex: 6.0,
          roughness: 0.34,
          metalness: 0.12
        }
      : { top: [0.96, 0.96, 0.98], bottom: [0.12, 0.12, 0.16], jacket: null, shoes: [0.08, 0.08, 0.10], trim, skirt: null, boots: 'shoe', sleeveless: true, roughness: 0.44 };
  }

  // 1. Photo 1: Y2K Hot-Pink Crushed Velvet Bodycon Mini + Plunging Décolleté + Long Sleeves + Rhinestone Choker + Crystal Tiara + Stilettos!
  if (oid === 'pink_velvet') {
    return profile.isFemale
      ? {
          top: [0.97, 0.34, 0.64],
          bottom: [0.97, 0.34, 0.64],
          jacket: null,
          shoes: [0.96, 0.28, 0.58],
          trim: [0.96, 0.98, 1.0],
          neckline: 'plunge',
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

  // 1B. Alt-Goth Studded Corset + Black Fishnet Sleeves & Tights + Opera Leather Gloves + Leather Mini + Stilettos!
  if (oid === 'fishnet_studs') {
    return profile.isFemale
      ? {
          top: [0.07, 0.07, 0.10],
          bottom: [0.08, 0.08, 0.11],
          jacket: null,
          shoes: [0.06, 0.06, 0.09],
          trim: [0.92, 0.95, 1.0],
          neckline: 'corset',
          skirt: 'bodycon',
          boots: 'stiletto',
          fishnetSleeves: true,
          fishnetLegs: true,
          operaGloves: true,
          hoops: true,
          procTex: 6.0,
          roughness: 0.14,
          metalness: 0.28
        }
      : { top: [0.09, 0.09, 0.12], bottom: [0.08, 0.08, 0.11], jacket: [0.08, 0.08, 0.12], shoes: [0.07, 0.07, 0.09], trim: [0.90, 0.92, 0.96], skirt: null, boots: 'ankle', longSleeves: true, roughness: 0.22 };
  }

  // 2. Photo 6: Glossy Black Faux-Leather Sweetheart Corset Bustier + Fitted Black Pencil Skirt + Chic Designer Glasses + Stilettos!
  if (oid === 'leather_corset') {
    return profile.isFemale
      ? {
          top: [0.09, 0.09, 0.12],
          bottom: [0.08, 0.08, 0.11],
          jacket: null,
          shoes: [0.07, 0.07, 0.09],
          trim: [0.92, 0.94, 0.98],
          neckline: 'corset',
          straps: true,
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

  // 3. Photo 5: Sparkling Crimson-Ruby Micro-Sequin Sweetheart Bodycon Mini + Silver Crystal Straps + Hoops + Strappy Stilettos!
  if (oid === 'sequin_mini') {
    return profile.isFemale
      ? {
          top: [0.84, 0.08, 0.22],
          bottom: [0.84, 0.08, 0.22],
          jacket: null,
          shoes: [0.88, 0.10, 0.24],
          trim: [0.96, 0.98, 1.0],
          neckline: 'corset',
          straps: true,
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

  // 4. Form-Fitting White Deep-Plunging Couture Dress + Pearl Headband & 18K Gold Choker + White Stilettos!
  if (oid === 'white_glam') {
    return profile.isFemale
      ? {
          top: [0.98, 0.97, 0.96],
          bottom: [0.98, 0.97, 0.96],
          jacket: null,
          shoes: [0.98, 0.97, 0.96],
          trim: [0.96, 0.82, 0.42],
          neckline: 'plunge',
          skirt: 'bodycon',
          sameSkirtTex: true,
          boots: 'stiletto',
          sleeveless: true,
          pearlGoldDefault: true,
          hoops: true,
          procTex: 6.0,
          roughness: 0.24,
          metalness: 0.10
        }
      : { top: [0.96, 0.96, 0.98], bottom: [0.92, 0.93, 0.96], jacket: [0.96, 0.96, 0.98], shoes: [0.94, 0.94, 0.96], trim: [0.88, 0.90, 0.96], skirt: null, boots: 'shoe', longSleeves: true, roughness: 0.38 };
  }

  // 5. Photo 4: Mirror-Shine Liquid Black Patent Vinyl Plunging Asymmetric Couture Mini + Stilettos!
  if (oid === 'vinyl_glam') {
    return profile.isFemale
      ? {
          top: [0.06, 0.06, 0.09],
          bottom: [0.06, 0.06, 0.09],
          jacket: null,
          shoes: [0.06, 0.06, 0.09],
          trim: [0.94, 0.96, 1.0],
          neckline: 'plunge',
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
      neckline: 'scoop',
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
          neckline: 'corset',
          straps: true,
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

  // 8. Photo 8: Ivory Silk-Satin Deep-V Plunge Runway Model Blazer + Fitted Ivory Trousers + Gold Statement Earrings & Stilettos!
  if (oid === 'satin_blazer') {
    return {
      top: [0.98, 0.96, 0.92],
      bottom: [0.96, 0.94, 0.90],
      jacket: [0.98, 0.96, 0.92],
      shoes: [0.94, 0.80, 0.46],
      trim: [0.96, 0.82, 0.42],
      neckline: 'plunge',
      skirt: null,
      boots: profile.isFemale ? 'stiletto' : 'shoe',
      longSleeves: true,
      hoops: profile.isFemale,
      procTex: 6.0,
      roughness: 0.22,
      metalness: 0.14
    };
  }

  // 9. Photo 2: Bright Pastel-Pink Sweetheart Ruffled Casting Mini + Pink Stiletto Pumps!
  if (oid === 'sundress') {
    return profile.isFemale
      ? { top: [0.98, 0.46, 0.72], bottom: [0.98, 0.46, 0.72], jacket: null, shoes: [0.98, 0.32, 0.62], trim: [1.0, 0.96, 0.98], neckline: 'corset', straps: true, skirt: 'mini', sameSkirtTex: true, boots: 'stiletto', ribbonBow: true, sleeveless: true, hoops: true, procTex: 6.0, roughness: 0.36 }
      : { top: [0.92, 0.90, 0.84], bottom: [0.24, 0.30, 0.38], jacket: null, shoes: [0.54, 0.36, 0.22], trim: [0.88, 0.76, 0.50], skirt: null, boots: 'shoe', roughness: 0.60 };
  }

  // 10. Red Carpet Gala Sweetheart Evening Gown + Opera Satin Gloves + Stilettos!
  if (oid === 'gala') {
    return profile.isFemale
      ? { top: [p[0] * 0.88 + 0.10, p[1] * 0.32, p[2] * 0.48 + 0.10], bottom: [p[0] * 0.85 + 0.08, p[1] * 0.30, p[2] * 0.44 + 0.08], jacket: null, shoes: [0.96, 0.82, 0.42], trim: [0.98, 0.88, 0.52], neckline: 'corset', skirt: 'gown', sameSkirtTex: true, boots: 'stiletto', satinGloves: true, sleeveless: true, ribbonBow: true, rhinestoneChoker: true, hoops: true, procTex: 7.0, roughness: 0.22, metalness: 0.22 }
      : { top: [0.95, 0.96, 0.98], bottom: [0.09, 0.10, 0.14], jacket: [0.10, 0.11, 0.16], shoes: [0.08, 0.08, 0.10], trim: [0.95, 0.82, 0.42], skirt: null, boots: 'shoe', longSleeves: true, roughness: 0.36 };
  }

  // 10B. Gothic Velvet Harness & Corset (Dark Victorian Glam + Silver Buckled Harness + Flowing Goth Mini + Tall Stiletto Boots!)
  if (oid === 'goth_velvet_harness') {
    return profile.isFemale
      ? {
          top: [0.16, 0.04, 0.09],
          bottom: [0.08, 0.04, 0.08],
          jacket: null,
          shoes: [0.05, 0.04, 0.07],
          trim: [0.88, 0.90, 0.96],
          neckline: 'corset',
          skirt: 'flared',
          sameSkirtTex: true,
          boots: 'tall',
          fishnetSleeves: true,
          fishnetLegs: true,
          gothHarness: true,
          hoops: true,
          procTex: 7.0,
          roughness: 0.34,
          metalness: 0.14
        }
      : { top: [0.10, 0.05, 0.08], bottom: [0.06, 0.06, 0.08], jacket: [0.07, 0.05, 0.08], shoes: [0.05, 0.05, 0.07], trim: [0.86, 0.88, 0.94], skirt: null, boots: 'ankle', longSleeves: true, roughness: 0.30 };
  }

  // 10C. Classy Silk Rope Couture (Artistic High-Fashion Crimson Decorative Shibari Harness over Sleek Black Couture Dress!)
  if (oid === 'shibari_couture') {
    return profile.isFemale
      ? {
          top: [0.06, 0.06, 0.08],
          bottom: [0.06, 0.06, 0.08],
          jacket: null,
          shoes: [0.58, 0.04, 0.12],
          trim: [0.82, 0.08, 0.18],
          neckline: 'plunge',
          skirt: 'bodycon',
          sameSkirtTex: false,
          boots: 'stiletto',
          sleeveless: true,
          shibariSilk: true,
          hoops: true,
          procTex: 6.0,
          roughness: 0.28,
          metalness: 0.12
        }
      : { top: [0.08, 0.08, 0.10], bottom: [0.06, 0.06, 0.08], jacket: null, shoes: [0.06, 0.06, 0.08], trim: [0.78, 0.10, 0.18], skirt: null, boots: 'ankle', longSleeves: true, roughness: 0.30 };
  }

  // 10D. Emo / Alt Plaid Flowing Mini + Fishnet Sleeves & Tights + Silver Chains + Tall Boots!
  if (oid === 'emo_punk_plaid') {
    return profile.isFemale
      ? {
          top: [0.08, 0.07, 0.10],
          bottom: [0.56, 0.08, 0.18],
          jacket: null,
          shoes: [0.06, 0.06, 0.08],
          trim: [0.90, 0.92, 0.98],
          neckline: 'scoop',
          skirt: 'mini',
          sameSkirtTex: true,
          boots: 'tall',
          fishnetSleeves: true,
          fishnetLegs: true,
          hoops: true,
          procTex: 6.0,
          roughness: 0.42,
          metalness: 0.08
        }
      : { top: [0.08, 0.08, 0.10], bottom: [0.14, 0.06, 0.10], jacket: null, shoes: [0.06, 0.06, 0.08], trim: [0.88, 0.90, 0.96], skirt: null, boots: 'ankle', longSleeves: true, roughness: 0.40 };
  }

  // 10E. Cosplay Star Uniform (Vibrant Pleated Flowy Skirt + Ribbon Bow + Sparkling Star Accents!)
  if (oid === 'cosplay_magical') {
    const cTop = [Math.min(1, p[0] * 0.85 + 0.15), Math.min(1, p[1] * 0.75 + 0.20), Math.min(1, p[2] * 0.95 + 0.18)];
    return profile.isFemale
      ? {
          top: cTop,
          bottom: cTop,
          jacket: null,
          shoes: [Math.min(1, cTop[0] * 0.9), Math.min(1, cTop[1] * 0.6), Math.min(1, cTop[2] * 0.9)],
          trim: [0.99, 0.92, 0.56],
          neckline: 'scoop',
          skirt: 'flared',
          sameSkirtTex: true,
          boots: 'stiletto',
          ribbonBow: true,
          sleeveless: true,
          hoops: true,
          procTex: 6.0,
          roughness: 0.34,
          metalness: 0.12
        }
      : { top: cTop, bottom: [0.12, 0.14, 0.24], jacket: null, shoes: [0.10, 0.10, 0.14], trim: [0.99, 0.92, 0.56], skirt: null, boots: 'shoe', longSleeves: true, roughness: 0.40 };
  }

  // 10E-2. Cyberpunk Netrunner Techsuit (Obsidian & Neon Cyan Bodysuit + Glowing Holo-Visor + Futuristic Boots!)
  if (oid === 'cosplay_cyberpunk') {
    return {
      top: [0.06, 0.08, 0.14],
      bottom: [0.06, 0.08, 0.14],
      jacket: null,
      shoes: [0.08, 0.88, 0.96],
      trim: [0.14, 0.95, 1.0],
      neckline: 'plunge',
      skirt: null,
      boots: 'tall',
      asymmetricSleeve: true,
      cyberVisorDefault: true,
      hoops: false,
      procTex: 6.0,
      roughness: 0.16,
      metalness: 0.38
    };
  }

  // 10E-3. Kunoichi Ninja / Samurai Silk Couture (Crimson & Obsidian Kimono Wrap + Gold Obi + Thigh Boots!)
  if (oid === 'cosplay_kunoichi') {
    return {
      top: [0.76, 0.08, 0.18],
      bottom: [0.10, 0.07, 0.12],
      jacket: null,
      shoes: [0.08, 0.07, 0.10],
      trim: [0.98, 0.82, 0.36],
      neckline: 'plunge',
      skirt: 'mini',
      sameSkirtTex: true,
      boots: 'tall',
      fishnetLegs: true,
      sleeveless: true,
      hoops: true,
      procTex: 6.0,
      roughness: 0.26,
      metalness: 0.18
    };
  }

  // 10E-4. High-Fantasy Elven Archmage Couture (Emerald Velvet & 18K Gold Filigree Gown + Pointed Elf Ears & Circlet!)
  if (oid === 'cosplay_elf_mage') {
    return {
      top: [0.07, 0.40, 0.26],
      bottom: [0.06, 0.34, 0.22],
      jacket: null,
      shoes: [0.92, 0.78, 0.36],
      trim: [0.98, 0.84, 0.42],
      neckline: 'corset',
      skirt: 'gown',
      sameSkirtTex: true,
      boots: 'stiletto',
      operaGloves: true,
      elfCircletDefault: true,
      hoops: false,
      procTex: 7.0,
      roughness: 0.32,
      metalness: 0.18
    };
  }

  // 10E-5. Akihabara Frilly Maid Couture (Black Satin & Ruffled White Apron + Lace Tights + Frilly Maid Headband!)
  if (oid === 'cosplay_maid_cafe') {
    return {
      top: [0.08, 0.08, 0.12],
      bottom: [0.08, 0.08, 0.12],
      jacket: null,
      shoes: [0.08, 0.08, 0.11],
      trim: [0.99, 0.99, 1.0],
      neckline: 'scoop',
      skirt: 'flared',
      sameSkirtTex: true,
      boots: 'stiletto',
      ribbonBow: true,
      fishnetLegs: true,
      maidFrillDefault: true,
      hoops: false,
      procTex: 6.0,
      roughness: 0.34,
      metalness: 0.06
    };
  }

  // 10E-6. VIP Casino Bunny Glam (Glossy Midnight Tuxedo Corset + Sculpted Satin Bunny Ears + Patent Stilettos!)
  if (oid === 'cosplay_bunny_vip') {
    return {
      top: [0.06, 0.06, 0.10],
      bottom: [0.06, 0.06, 0.10],
      jacket: null,
      shoes: [0.06, 0.06, 0.09],
      trim: [0.98, 0.98, 1.0],
      neckline: 'corset',
      skirt: 'bodycon',
      sameSkirtTex: true,
      boots: 'stiletto',
      sleeveless: true,
      fishnetLegs: true,
      bunnyEarsDefault: true,
      hoops: true,
      procTex: 6.0,
      roughness: 0.12,
      metalness: 0.28
    };
  }

  // 10E-7. Tokyo Pop Idol Seifuku (Navy & Ivory Sailor Uniform + Scarlet Ribbon Bow + Flared Stage Mini!)
  if (oid === 'cosplay_school_idol') {
    return {
      top: [0.97, 0.98, 1.0],
      bottom: [0.10, 0.16, 0.36],
      jacket: null,
      shoes: [0.10, 0.10, 0.14],
      trim: [0.88, 0.14, 0.28],
      neckline: 'scoop',
      skirt: 'flared',
      sameSkirtTex: false,
      boots: 'stiletto',
      ribbonBow: true,
      longSleeves: true,
      hoops: false,
      procTex: 6.0,
      roughness: 0.40,
      metalness: 0.04
    };
  }

  // 10E-8. Nordic Valkyrie Battle Glam (Burnished Silver & Sapphire Armored Corset + Winged Crown + Metallic Boots!)
  if (oid === 'cosplay_valkyrie') {
    return {
      top: [0.80, 0.86, 0.96],
      bottom: [0.12, 0.24, 0.56],
      jacket: null,
      shoes: [0.76, 0.82, 0.92],
      trim: [0.98, 0.84, 0.42],
      neckline: 'corset',
      skirt: 'mini',
      sameSkirtTex: true,
      boots: 'tall',
      sleeveless: true,
      valkyrieCrownDefault: true,
      hoops: false,
      procTex: 6.0,
      roughness: 0.18,
      metalness: 0.62
    };
  }

  // 10E-9. Victorian Steampunk Aviator (Mahogany Leather & Brass-Buckled Corset + Striped Flared Mini + Brass Goggles!)
  if (oid === 'cosplay_steampunk') {
    return {
      top: [0.34, 0.16, 0.09],
      bottom: [0.28, 0.13, 0.08],
      jacket: null,
      shoes: [0.28, 0.14, 0.08],
      trim: [0.86, 0.66, 0.24],
      neckline: 'corset',
      skirt: 'flared',
      sameSkirtTex: true,
      boots: 'tall',
      sleeveless: true,
      steampunkGogglesDefault: true,
      hoops: true,
      procTex: 6.0,
      roughness: 0.34,
      metalness: 0.24
    };
  }

  // 10E-10. Seoul Streetwear Cargo & Metallic Bomber (Sleek Tech-Casual Urban Fit!)
  if (oid === 'streetwear_y2k') {
    return {
      top: [0.84, 0.87, 0.93],
      bottom: [0.14, 0.15, 0.20],
      jacket: [0.78, 0.82, 0.90],
      shoes: [0.96, 0.96, 0.98],
      trim: [0.96, 0.24, 0.44],
      neckline: 'scoop',
      skirt: null,
      boots: 'ankle',
      longSleeves: true,
      hoops: true,
      procTex: 6.0,
      roughness: 0.28,
      metalness: 0.32
    };
  }

  // 10E-11. Country Club Tennis Glam (Crisp White Halter Crop + Pleated Tennis Mini + Clean Court Shoes!)
  if (oid === 'athleisure_tennis') {
    return {
      top: [0.98, 0.99, 1.0],
      bottom: [0.98, 0.99, 1.0],
      jacket: null,
      shoes: [0.98, 0.99, 1.0],
      trim: [0.08, 0.36, 0.22],
      neckline: 'scoop',
      skirt: 'mini',
      sameSkirtTex: true,
      boots: 'shoe',
      sleeveless: true,
      hoops: false,
      procTex: 6.0,
      roughness: 0.48,
      metalness: 0.02
    };
  }

  // 10E-12. Boho Desert Festival Couture (Sunset Terracotta Crochet Crop + Flowy Maxi + Suede Boots!)
  if (oid === 'boho_festival') {
    return {
      top: [0.78, 0.33, 0.20],
      bottom: [0.74, 0.30, 0.18],
      jacket: null,
      shoes: [0.54, 0.32, 0.18],
      trim: [0.96, 0.80, 0.36],
      neckline: 'plunge',
      skirt: 'gown',
      sameSkirtTex: true,
      boots: 'ankle',
      sleeveless: true,
      hoops: true,
      procTex: 6.0,
      roughness: 0.58,
      metalness: 0.06
    };
  }

  // 10E-13. Midnight Opera Royal Sapphire Velvet Mermaid Gown (Crushed Sapphire Velvet + Opera Gloves + Diamonds!)
  if (oid === 'ballroom_velvet') {
    return {
      top: [0.08, 0.18, 0.48],
      bottom: [0.07, 0.15, 0.44],
      jacket: null,
      shoes: [0.92, 0.95, 1.0],
      trim: [0.96, 0.98, 1.0],
      neckline: 'corset',
      skirt: 'gown',
      sameSkirtTex: true,
      boots: 'stiletto',
      operaGloves: true,
      rhinestoneChoker: true,
      hoops: true,
      procTex: 7.0,
      roughness: 0.30,
      metalness: 0.16
    };
  }

  // 10E-14. West African Royal Ankara Wax-Print Gown (Vibrant Geometric Gold/Indigo/Coral Couture!)
  if (oid === 'ankara_royal_gown') {
    return {
      top: [0.08, 0.14, 0.32],
      bottom: [0.08, 0.14, 0.32],
      jacket: null,
      shoes: [0.92, 0.74, 0.24],
      trim: [0.98, 0.80, 0.26],
      neckline: 'corset',
      skirt: 'gown',
      sameSkirtTex: true,
      boots: 'stiletto',
      sleeveless: true,
      hoops: true,
      procTex: 6.0,
      roughness: 0.36,
      metalness: 0.14
    };
  }
  // 10E-15. Imperial Crimson Silk Qipao / Cheongsam
  if (oid === 'silk_qipao_cheongsam') {
    return {
      top: [0.76, 0.07, 0.18],
      bottom: [0.72, 0.06, 0.16],
      jacket: null,
      shoes: [0.74, 0.08, 0.18],
      trim: [0.98, 0.82, 0.32],
      neckline: 'scoop',
      skirt: 'bodycon',
      sameSkirtTex: true,
      boots: 'stiletto',
      sleeveless: true,
      hoops: true,
      procTex: 6.0,
      roughness: 0.26,
      metalness: 0.18
    };
  }
  // 10E-16. Sakura Silk Kimono Wrap Dress
  if (oid === 'kimono_furisode') {
    return {
      top: [0.96, 0.66, 0.80],
      bottom: [0.92, 0.56, 0.74],
      jacket: null,
      shoes: [0.88, 0.24, 0.50],
      trim: [0.98, 0.82, 0.30],
      neckline: 'plunge',
      skirt: 'gown',
      sameSkirtTex: true,
      boots: 'stiletto',
      longSleeves: true,
      hoops: false,
      procTex: 6.0,
      roughness: 0.30,
      metalness: 0.14
    };
  }
  // 10E-17. Royal Zari Mirror-Work Lehenga
  if (oid === 'sari_lehenga_glam') {
    return {
      top: [0.84, 0.12, 0.44],
      bottom: [0.80, 0.10, 0.42],
      jacket: null,
      shoes: [0.96, 0.80, 0.32],
      trim: [0.98, 0.84, 0.34],
      neckline: 'corset',
      skirt: 'gown',
      sameSkirtTex: true,
      boots: 'stiletto',
      sleeveless: true,
      hoops: true,
      procTex: 6.0,
      roughness: 0.26,
      metalness: 0.22
    };
  }
  // 10E-18. Alpine Emerald Velvet Dirndl
  if (oid === 'bavarian_dirndl') {
    return {
      top: [0.08, 0.38, 0.24],
      bottom: [0.08, 0.38, 0.24],
      jacket: null,
      shoes: [0.16, 0.10, 0.08],
      trim: [0.98, 0.98, 1.0],
      neckline: 'corset',
      skirt: 'flared',
      sameSkirtTex: true,
      boots: 'stiletto',
      sleeveless: true,
      hoops: false,
      procTex: 7.0,
      roughness: 0.42,
      metalness: 0.06
    };
  }
  // 10E-19. Spanish Flamenco Polka-Dot Ruffle Gown
  if (oid === 'flamenco_ruffle') {
    return {
      top: [0.76, 0.08, 0.12],
      bottom: [0.74, 0.07, 0.11],
      jacket: null,
      shoes: [0.78, 0.08, 0.12],
      trim: [0.08, 0.06, 0.09],
      neckline: 'plunge',
      skirt: 'gown',
      sameSkirtTex: true,
      boots: 'stiletto',
      sleeveless: true,
      hoops: true,
      procTex: 6.0,
      roughness: 0.32,
      metalness: 0.10
    };
  }
  // 10E-20. Iridescent Mermaid Scale Evening Gown
  if (oid === 'mermaid_shimmer_gown') {
    return {
      top: [0.08, 0.66, 0.72],
      bottom: [0.22, 0.36, 0.78],
      jacket: null,
      shoes: [0.82, 0.96, 1.0],
      trim: [0.88, 0.98, 1.0],
      neckline: 'corset',
      skirt: 'gown',
      sameSkirtTex: true,
      boots: 'stiletto',
      sleeveless: true,
      rhinestoneChoker: true,
      hoops: true,
      procTex: 6.0,
      roughness: 0.16,
      metalness: 0.42
    };
  }
  // 10E-21. Parisian Belted Couture Trench Dress
  if (oid === 'trench_noir_chic') {
    return {
      top: [0.72, 0.52, 0.32],
      bottom: [0.68, 0.48, 0.29],
      jacket: [0.72, 0.52, 0.32],
      shoes: [0.16, 0.10, 0.07],
      trim: [0.24, 0.14, 0.08],
      neckline: 'plunge',
      skirt: 'pencil',
      sameSkirtTex: true,
      boots: 'tall',
      longSleeves: true,
      hoops: true,
      procTex: 6.0,
      roughness: 0.48,
      metalness: 0.04
    };
  }
  // 10E-22. Racing Moto Leather Jumpsuit
  if (oid === 'biker_moto_glam') {
    return {
      top: [0.82, 0.10, 0.14],
      bottom: [0.09, 0.09, 0.12],
      jacket: null,
      shoes: [0.82, 0.10, 0.14],
      trim: [0.98, 0.98, 1.0],
      neckline: 'plunge',
      skirt: null,
      boots: 'tall',
      longSleeves: true,
      hoops: false,
      procTex: 6.0,
      roughness: 0.20,
      metalness: 0.26
    };
  }
  // 10E-23. Prima Ballerina Tutu Couture
  if (oid === 'ballet_tutu_couture') {
    return {
      top: [0.98, 0.84, 0.90],
      bottom: [0.98, 0.84, 0.90],
      jacket: null,
      shoes: [0.98, 0.78, 0.86],
      trim: [1.0, 0.96, 0.98],
      neckline: 'corset',
      skirt: 'flared',
      sameSkirtTex: true,
      boots: 'stiletto',
      sleeveless: true,
      hoops: false,
      procTex: 6.0,
      roughness: 0.34,
      metalness: 0.08
    };
  }
  // 10E-24. 70s Studio 54 Gold Disco Jumpsuit
  if (oid === 'disco_70s_jumpsuit') {
    return {
      top: [0.96, 0.78, 0.18],
      bottom: [0.92, 0.72, 0.16],
      jacket: null,
      shoes: [0.98, 0.82, 0.24],
      trim: [1.0, 0.94, 0.62],
      neckline: 'plunge',
      skirt: null,
      boots: 'stiletto',
      sleeveless: true,
      hoops: true,
      procTex: 6.0,
      roughness: 0.14,
      metalness: 0.56
    };
  }
  // 10E-25. Parisian Pastel Bouclé Tweed Set
  if (oid === 'parisian_tweed_set') {
    return {
      top: [0.90, 0.82, 0.98],
      bottom: [0.88, 0.80, 0.96],
      jacket: [0.90, 0.82, 0.98],
      shoes: [0.98, 0.97, 0.99],
      trim: [0.99, 0.98, 0.96],
      neckline: 'scoop',
      skirt: 'mini',
      sameSkirtTex: true,
      boots: 'stiletto',
      longSleeves: true,
      hoops: false,
      procTex: 6.0,
      roughness: 0.56,
      metalness: 0.04
    };
  }
  // 10E-26. Holographic Neon Rave Festival Set
  if (oid === 'neon_rave_festival') {
    return {
      top: [0.94, 0.24, 0.68],
      bottom: [0.16, 0.76, 0.92],
      jacket: null,
      shoes: [0.96, 0.26, 0.72],
      trim: [0.14, 0.96, 1.0],
      neckline: 'corset',
      skirt: 'flared',
      sameSkirtTex: true,
      boots: 'tall',
      sleeveless: true,
      hoops: true,
      procTex: 6.0,
      roughness: 0.16,
      metalness: 0.48
    };
  }
  // 10E-27. Grecian Ivory & Gold Goddess Chiton
  if (oid === 'greek_goddess_drape') {
    return {
      top: [0.98, 0.97, 0.94],
      bottom: [0.97, 0.95, 0.91],
      jacket: null,
      shoes: [0.96, 0.80, 0.30],
      trim: [0.98, 0.82, 0.30],
      neckline: 'plunge',
      skirt: 'gown',
      sameSkirtTex: true,
      boots: 'stiletto',
      sleeveless: true,
      hoops: true,
      procTex: 6.0,
      roughness: 0.38,
      metalness: 0.10
    };
  }

  // 10F. Country Western Glam (Denim & Lace Corset + Flowing Flared Mini + Suede Stiletto Boots + Cowboy Hat!)
  if (oid === 'country_glam') {
    return profile.isFemale
      ? {
          top: [0.22, 0.38, 0.64],
          bottom: [0.56, 0.34, 0.18],
          jacket: null,
          shoes: [0.52, 0.30, 0.16],
          trim: [0.94, 0.78, 0.36],
          neckline: 'corset',
          skirt: 'mini',
          denim: true,
          boots: 'tall',
          sleeveless: true,
          countryHatDefault: true,
          hoops: true,
          procTex: 6.0,
          roughness: 0.54,
          metalness: 0.06
        }
      : { top: [0.58, 0.24, 0.16], bottom: [0.18, 0.32, 0.56], jacket: null, shoes: [0.46, 0.26, 0.14], trim: [0.94, 0.78, 0.36], skirt: null, denim: true, boots: 'ankle', countryHatDefault: true, longSleeves: true, roughness: 0.56 };
  }

  // 10G. Cultural Heritage Silk Couture (Tuned to all 27 authentic regional heritages!)
  if (oid === 'cultural_silk') {
    const hid = profile.heritageId || 'western';
    const hPal = EAST_ASIAN_HERITAGES.has(hid)
      ? [0.84, 0.12, 0.22]
      : SE_ASIAN_HERITAGES.has(hid)
        ? [0.92, 0.56, 0.16]
        : SOUTH_ASIAN_HERITAGES.has(hid)
          ? [0.86, 0.10, 0.38]
          : AFRICAN_HERITAGES.has(hid)
            ? [0.88, 0.62, 0.10]
            : MENA_HERITAGES.has(hid)
              ? [0.08, 0.52, 0.44]
              : OCEANIC_INDIG_HERITAGES.has(hid)
                ? [0.12, 0.56, 0.52]
                : ({
                    latina: [0.92, 0.16, 0.24],
                    slavic: [0.64, 0.10, 0.24],
                    nordic: [0.18, 0.38, 0.66],
                    celtic: [0.10, 0.46, 0.26],
                    southern_european: [0.14, 0.34, 0.68]
                  }[hid] || [0.76, 0.14, 0.34]);
    return profile.isFemale
      ? {
          top: hPal,
          bottom: hPal,
          jacket: null,
          shoes: [0.96, 0.80, 0.36],
          trim: [0.98, 0.84, 0.40],
          neckline: 'plunge',
          skirt: 'flared',
          sameSkirtTex: true,
          boots: 'stiletto',
          sleeveless: true,
          heritageCrownDefault: true,
          hoops: true,
          procTex: 7.0,
          roughness: 0.30,
          metalness: 0.18
        }
      : { top: hPal, bottom: [0.12, 0.10, 0.14], jacket: null, shoes: [0.12, 0.10, 0.10], trim: [0.98, 0.84, 0.40], skirt: null, boots: 'shoe', longSleeves: true, roughness: 0.34 };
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
const _mNeck = mat4.create();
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
  const hs = fem ? 0.94 : 1.14;
  mulTRS(_mHand, parentForearmMat, 0, fem ? -0.252 : -0.272, 0.004, 0.06, side * 0.18, 0, hs, hs, hs);
  engine.drawMesh(M.palm, _mHand, gloveMat || skinMat);

  const nailMat = {
    color: nailCol,
    roughness: fem ? 0.06 : 0.56,
    metalness: fem ? 0.24 : 0.02,
    procTex: fem ? 6.0 : 5.0
  };

  // Sculpted 2-Segment Thumb + Glossy Salon Stiletto Thumbnail (female) OR Trimmed Natural Nail (male)!
  const thumbSide = -side;
  mulTRS(_mFing, _mHand, thumbSide * 0.032, -0.022, 0.012, -0.22 + curl * 0.35, 0, thumbSide * (0.56 - curl * 0.18), 0.056, 0.036, 0.056);
  engine.drawMesh(M.finger, _mFing, gloveMat || skinMat);
  mulTRS(_mTmp, _mFing, 0, -0.90, 0, curl * 0.42, 0, -thumbSide * 0.12, 0.88, 0.78, 0.88);
  engine.drawMesh(M.finger, _mTmp, skinMat);
  mulTRS(_mFing, _mTmp, 0, -0.78, -0.108, 0.05, 0, 0, 1.08, fem ? 1.32 : 0.50, 1.0);
  engine.drawMesh(M.nail, _mFing, nailMat);

  // 4 Articulated Fingers (Index, Middle, Ring, Pinky) + Salon Stiletto Nails (female) OR Clean Trimmed Nails (male)!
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
    mulTRS(_mFing, _mTmp, 0, -0.76, -0.108, 0.06, 0, 0, 1.10, fem ? 1.38 : 0.48, 1.0);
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
  accessoryOverride = 'auto',
  speaking = false,
  selected = false,
  dragPose = null,
  rag = null,
  landSquish = 0,
  effortLevel = 0.65,
  scale = 1.0,
  wind = null,
  studioSurf = null,
  mouthControl = null
} = {}) {
  const M = ensureCharacter3dMeshes(engine);
  const fem = Boolean(profile.isFemale);
  const buildPreset = profile.bodyMorph || BODY_BUILD_PRESETS[profile.buildId] || (fem ? BODY_BUILD_PRESETS.hourglass_glam : BODY_BUILD_PRESETS.male_athletic);
  const B = getBuildBodyMeshes(engine, M, fem, profile.buildId || buildPreset.id);
  const limbW = buildPreset.limbScale || 1.0;
  const s = scale * (profile.heightScale || (fem ? 0.97 : 1.04));
  const effOutfitId = outfitId === 'signature' ? (profile.autoOutfitId || 'portrait_signature') : outfitId;
  const pal = getOutfitPalette(profile, effOutfitId);
  const hairStyle = hairOverride && hairOverride !== 'auto' ? hairOverride : profile.hairstyle;
  const accId = accessoryOverride || 'auto';
  const dp = dragPose || {};
  const rg = rag || {};
  const effortBoost = 0.8 + Math.max(0, Math.min(1, effortLevel)) * 0.45;
  const persSway = (profile.personality?.idleSway || 1.0) * effortBoost;
  const makeupMode = profile.makeupStyle || 'full_glam';

  // Exact tone-matched radiant model skin across torso, deltoid shoulders, arms, neck & arched feet (ZERO dark shoulder patches!)
  const skinCol = fem
    ? [Math.min(1, profile.skin[0] * 1.025), Math.min(1, profile.skin[1] * 0.98), Math.min(1, profile.skin[2] * 0.935), 1]
    : [profile.skin[0], profile.skin[1], profile.skin[2], 1];
  const botCol = [pal.bottom[0], pal.bottom[1], pal.bottom[2], 1];
  const shoeCol = [pal.shoes[0], pal.shoes[1], pal.shoes[2], 1];
  const trimCol = [pal.trim[0], pal.trim[1], pal.trim[2], 1];
  const nailCol = [profile.nailCol[0], profile.nailCol[1], profile.nailCol[2], 1];
  let fabTex = profile.fabricTexKeys?.[effOutfitId] || null;
  if (!fabTex && profile._keyBase) {
    try {
      const fKey = `${profile._keyBase}_fab_${effOutfitId}`;
      const baseTexCol = (!profile.isFemale && pal.jacket) ? pal.jacket : pal.top;
      engine.uploadCanvasTexture(fKey, buildFabricTextureCanvas(baseTexCol, effOutfitId, pal.trim), { repeat: true });
      if (!profile.fabricTexKeys) profile.fabricTexKeys = {};
      profile.fabricTexKeys[effOutfitId] = fKey;
      fabTex = fKey;
    } catch {}
  }
  const clothProcTex = pal.procTex || 6.0;

  // Per-heritage skin finish: naturally warmer subtle luminous sheen on rich melanin / tropical skins vs cooler matte velvety finish on Levantine/Euro/East Asian!
  const hProfSkin = HERITAGE_PROFILES[profile.heritageId || 'western'] || HERITAGE_PROFILES.western;
  const effSkinRough = fem ? (profile.skinRough ?? hProfSkin.skinRough ?? 0.46) : Math.min(0.68, (profile.skinRough ?? 0.52) + 0.10);
  const skinMat = { color: skinCol, roughness: effSkinRough, metalness: 0.0, procTex: 5.0 };
  const torsoSkinMat = profile.bodySkinTexKey
    ? { color: [1, 1, 1, 1], texKey: profile.bodySkinTexKey, uvScale: [1, 1], roughness: effSkinRough, metalness: 0.0, procTex: 5.0 }
    : skinMat;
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
  const shoeMat = { color: shoeCol, roughness: 0.12, metalness: 0.30, procTex: 6.0 };
  const redSoleMat = { color: [0.80, 0.03, 0.09, 1], roughness: 0.08, metalness: 0.24, procTex: 6.0 };
  const trimMat = { color: trimCol, roughness: 0.14, metalness: 0.88, emissive: 0.10, procTex: 6.0 };
  const silverMat = { color: [0.92, 0.95, 0.99, 1], roughness: 0.10, metalness: 0.95, emissive: 0.12, procTex: 6.0 };
  const goldMat = { color: [0.98, 0.82, 0.36, 1], roughness: 0.12, metalness: 0.94, emissive: 0.10, procTex: 6.0 };
  const leatherBlkMat = { color: [0.06, 0.06, 0.08, 1], roughness: 0.14, metalness: 0.28, procTex: 6.0 };
  const pinkGlamMat = { color: [0.98, 0.30, 0.64, 1], roughness: 0.20, metalness: 0.18, procTex: 6.0 };
  const diamondMat = { color: [0.97, 0.99, 1.0, 1], roughness: 0.06, metalness: 0.94, emissive: 0.36, procTex: 7.0 };
  const furMat = { color: [0.99, 0.99, 1.0, 1], roughness: 0.88, metalness: 0.0, procTex: 6.0 };
  const fishnetMat = profile.fishnetTexKey
    ? { color: [1, 1, 1, 1], texKey: profile.fishnetTexKey, uvScale: [3, 5], roughness: 0.42, metalness: 0.06, procTex: 6.0 }
    : skinMat;
  const gloveMat = pal.operaGloves
    ? { color: [0.05, 0.05, 0.08, 1], roughness: 0.10, metalness: 0.34, procTex: 6.0 }
    : pal.gloves
      ? { color: [0.12, 0.11, 0.14, 1], roughness: 0.42, metalness: 0.12, procTex: 6.0 }
      : pal.satinGloves
        ? { color: [pal.top[0] * 0.92, pal.top[1] * 0.85, pal.top[2] * 0.92, 1], roughness: 0.22, metalness: 0.18, procTex: 6.0 }
        : null;

  const isSeated = (pose === 'seated' || pose === 'couch_lounge' || pose === 'couch_recline' || pose === 'diva_lounge' || pose === 'stool_pose') && speedRatio < 0.08;
  const isCrawling = pose === 'crawl' && !isSeated;
  const isKneeling = (pose === 'kneel' || pose === 'kneel_hands_head' || pose === 'throne_kneel') && speedRatio < 0.08;
  const isBendOver = pose === 'bend_over' && speedRatio < 0.08;
  const isTableLean = pose === 'table_lean' && speedRatio < 0.08;
  const isTableBack = pose === 'table_back' && speedRatio < 0.08;
  const isTableFront = pose === 'table_front' && speedRatio < 0.08;
  const isTableSide = pose === 'table_side' && speedRatio < 0.08;
  const isOnTable = isTableBack || isTableFront || isTableSide;
  const breath = Math.sin(time * 2.1 + (profile.charId.length || 1)) * 0.008;
  const stride = Math.sin(walkPhase) * Math.min(1, speedRatio);
  const crawlStep = isCrawling ? Math.sin(walkPhase * 0.92) * Math.min(1, speedRatio) : 0;
  const walkBob = Math.abs(Math.cos(walkPhase)) * Math.min(1, speedRatio) * (isCrawling ? 0.014 : 0.042);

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
  // Auto-ground pelvis across Standing, Seated, Kneeling, Crawl, Bend Over & ALL 4 Studio Table Poses!
  const bothKneesBent = (!isSeated && !isKneeling && !isCrawling && !isOnTable && !isBendOver && !isTableLean) ? Math.min(Math.max(0, dp.kneeL || 0), Math.max(0, dp.kneeR || 0)) : 0;
  const manualKneelDrop = bothKneesBent > 0.22 ? Math.min(0.47 * s, (bothKneesBent - 0.22) * 0.34 * s) : 0;
  // Exact millimeter-accurate floor grounding across ALL height builds:
  // hip(+0.05) - knee(0.415) - ankle(0.378) - stilettoFloor(0.118) = -0.861 => pelvisY = 0.022 + 0.861 * s!
  const standPelvisY = 0.022 + 0.861 * s;
  let pelvisY = (isTableBack
    ? 0.620
    : isTableFront
      ? 0.628
      : isTableSide
        ? 0.642
        : pose === 'couch_recline'
          ? 0.618
          : pose === 'stool_pose'
            ? 0.678
            : isSeated
              ? 0.572
              : isCrawling
                ? (0.036 + 0.402 * s + walkBob * 0.6)
                : isKneeling
                  ? (0.015 + 0.412 * s)
                  : isTableLean
                    ? standPelvisY * 0.88
                    : isBendOver
                      ? standPelvisY * 0.91
                      : (pose === 'glamour_arch' || pose === 'runway_arch')
                        ? standPelvisY * 0.98
                        : standPelvisY + walkBob - manualKneelDrop) - squishDrop;
  let rootPitch = (isTableBack
    ? -Math.PI * 0.5
    : isTableFront
      ? Math.PI * 0.5
      : isTableSide
        ? 0.0
        : isTableLean
          ? 1.18
          : isBendOver
            ? 1.08
            : isSeated
              ? (pose === 'couch_lounge' || pose === 'diva_lounge' ? -0.20 : pose === 'couch_recline' ? 0.04 : pose === 'stool_pose' ? -0.05 : -0.07)
              : isCrawling
                ? 1.32
                : isKneeling
                  ? (pose === 'kneel_hands_head' ? -0.05 : 0.05)
                  : (pose === 'glamour_arch' || pose === 'runway_arch')
                    ? -0.09
                    : Math.min(1, speedRatio) * 0.06) + (dp.hipPitch || 0) + (rg.rootPitch || 0) + squishDrop * 0.8;
  let hipSway = (isTableSide
    ? 1.46
    : pose === 'couch_recline'
      ? 1.24
      : isTableBack || isTableFront
        ? 0.0
        : isSeated
          ? (pose === 'diva_lounge' ? 0.22 : pose === 'couch_lounge' ? 0.12 : pose === 'stool_pose' ? -0.08 : 0)
          : isCrawling
            ? crawlStep * 0.065 + Math.sin(time * 1.4) * 0.012
            : isKneeling || isBendOver || isTableLean
              ? Math.sin(time * 1.2) * 0.014 * persSway
              : Math.sin(walkPhase) * Math.min(1, speedRatio) * 0.045 +
                (pose === 'spotlight' ? 0.095 : pose === 'over_shoulder' ? 0.12 : pose === 'runway_arch' ? 0.15 : pose === 'glamour_arch' ? -0.11 : pose === 'ballet' ? -0.07 : pose === 'shy_pose' ? 0.05 : 0) +
                Math.sin(time * 1.4) * 0.016 * persSway) + (dp.hipRoll || 0) + (rg.rootRoll || 0);
  if (pose === 'bow') {
    pelvisY = 0.82 - squishDrop;
    rootPitch = 0.34 + (dp.hipPitch || 0) + (rg.rootPitch || 0);
  } else if (pose === 'hero') {
    pelvisY = 0.85 - squishDrop;
  }

  mat4.fromTRS(_mRoot, x, y + pelvisY, z, rootPitch, yaw, hipSway, s, s, s);

  const baseTorsoPitch =
    (pose === 'rehearse' ? Math.sin(time * 3.1) * 0.04 : 0) +
    (pose === 'bow' ? 0.24 : 0) +
    (isBendOver ? -0.18 : 0) +
    (isTableLean ? 0.06 : 0) +
    (isTableFront ? -0.44 : 0) +
    (isTableBack ? 0.08 : 0) +
    (pose === 'glamour_arch' || pose === 'runway_arch' ? -0.14 : 0) +
    (pose === 'kneel_hands_head' ? -0.12 : 0) +
    (pose === 'couch_lounge' || pose === 'diva_lounge' ? -0.14 : 0) +
    (isCrawling ? 0.06 : pose === 'kneel' ? -0.06 : 0) +
    (emotion === 'submissive' ? 0.07 : emotion === 'sad' ? 0.08 : emotion === 'confident' || emotion === 'alluring' ? -0.05 : 0);
  const baseTorsoYaw =
    (pose === 'spotlight' ? 0.18 : pose === 'runway_arch' ? 0.24 : pose === 'diva_lounge' ? -0.22 : pose === 'stool_pose' ? 0.14 : pose === 'over_shoulder' ? -0.56 : pose === 'hero' ? -0.22 : pose === 'ballet' ? 0.14 : 0) +
    (isCrawling ? -crawlStep * 0.09 : 0) +
    Math.sin(time * 0.9) * 0.035 * persSway;
  const baseTorsoRoll = isTableSide
    ? -0.36
    : pose === 'couch_recline'
      ? -0.32
      : pose === 'diva_lounge'
        ? -0.24
        : pose === 'couch_lounge'
          ? -0.14
          : pose === 'shy_pose'
            ? 0.06
            : 0;

  mulTRS(
    _mTorso,
    _mRoot,
    0,
    0.0,
    0,
    baseTorsoPitch + (dp.torsoPitch || 0) + (dp.chestPitch || 0) + (rg.torsoPitch || 0),
    baseTorsoYaw + (dp.torsoYaw || 0) + (dp.chestYaw || 0) + (rg.torsoYaw || 0),
    baseTorsoRoll + (dp.torsoRoll || 0) + (rg.torsoRoll || 0),
    1,
    1 + breath,
    1
  );

  // 18 Interactive 3D Touch, Ragdoll & Collar Leash Handle Positions (live world XYZ!)
  const handles = {
    waist: matPos(_mTorso),
    chest: [x, y + pelvisY + 0.44 * s, z],
    collar: [x, y + pelvisY + 0.64 * s, z],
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
  mulTRS(_mJoint, _mTorso, 0, 0.642, 0.064, 0, 0, 0, 1, 1, 1);
  handles.collar = matPos(_mJoint);
  mulTRS(_mJoint, _mTorso, -0.155, 0.10, 0.02, 0, 0, 0, 1, 1, 1);
  handles.hipL = matPos(_mJoint);
  mulTRS(_mJoint, _mTorso, 0.155, 0.10, 0.02, 0, 0, 0, 1, 1, 1);
  handles.hipR = matPos(_mJoint);

  // Precompute articulated Neck matrix seated cleanly behind the sculpted jawline (zero double-chin bulge, zero gap!)
  mulTRS(_mNeck, _mTorso, 0, 0.706, -0.008, (dp.neckPitch || 0) + (rg.headPitch || 0) * 0.35, 0, (dp.neckRoll || 0) + (rg.headRoll || 0) * 0.35, 1, 1, 1);
  handles.neck = matPos(_mNeck);
  mulTRS(_mJoint, _mNeck, 0, -0.064, 0.060, 0, 0, 0, 1, 1, 1);
  handles.collar = matPos(_mJoint);

  // 1. COMPLEX SCULPTED BUILD-SPECIFIC TORSO + TAILORED MALE TROUSERS PELVIS / FEMALE LINGERIE + GARMENT!
  engine.drawMesh(B.torso, _mTorso, torsoSkinMat);
  if (!fem && B.malePantsPelvis) {
    // Seamless tailored male trouser pelvis covering hips & lower torso (ZERO bare-skin crotch gap on suits, jeans or chinos!)
    engine.drawMesh(B.malePantsPelvis, _mTorso, botMat);
  }
  if (fem) {
    // High-Fashion Sculpted 3D French Chantilly Lace Underwear (High-Cut V-Waist Briefs + Contoured Underwire Balconette Bra!)
    const laceTex = pal.lingerieShowcase
      ? (profile.smokyEyes ? profile.laceBlackTexKey : (effOutfitId === 'couture_lingerie' && profile.lacePortraitTexKey) ? profile.lacePortraitTexKey : profile.laceRoseTexKey)
      : (effOutfitId === 'white_glam' || effOutfitId === 'satin_blazer')
        ? profile.laceIvoryTexKey
        : (effOutfitId === 'pink_velvet' || effOutfitId === 'sundress')
          ? profile.laceRoseTexKey
          : profile.laceBlackTexKey;
    const laceMat = { color: [1, 1, 1, 1], texKey: laceTex, uvScale: [1, 1], roughness: 0.34, metalness: 0.08, procTex: 6.0 };
    const strapMat = (laceTex === profile.laceIvoryTexKey)
      ? { color: [0.98, 0.96, 0.94, 1], roughness: 0.24, metalness: 0.14, procTex: 6.0 }
      : (laceTex === profile.laceRoseTexKey)
        ? { color: [0.96, 0.52, 0.72, 1], roughness: 0.24, metalness: 0.14, procTex: 6.0 }
        : { color: [0.09, 0.08, 0.12, 1], roughness: 0.22, metalness: 0.18, procTex: 6.0 };
    engine.drawMesh(B.briefs, _mTorso, laceMat);
    // Draw bra only in lingerie showcase or under scoop/sweater tops (zero bra-edge clipping through strapless corsets or plunging V-necks!)
    if (pal.lingerieShowcase || (pal.neckline !== 'plunge' && pal.neckline !== 'corset')) {
      engine.drawMesh(B.bra, _mTorso, laceMat);
    }
    if (pal.lingerieShowcase) {
      // Build-aware 3D satin bra straps & center bows computed directly off evalTorsoSurfacePt (ZERO floating or sinking on any build!)
      const bSh = buildPreset.shoulderScale || 1.0;
      const gorePt = evalTorsoSurfacePt(0, 0.606, { feminine: true, inflate: 0.011, bodyMorph: buildPreset, height: 0.65 });
      const vFrontPt = evalTorsoSurfacePt(0, 0.182, { feminine: true, inflate: 0.010, bodyMorph: buildPreset, height: 0.65 });
      [-1, 1].forEach((sd) => {
        const fStrPt = evalTorsoSurfacePt(sd * 0.70, 0.805, { feminine: true, inflate: 0.010, bodyMorph: buildPreset, height: 0.65 });
        const bStrPt = evalTorsoSurfacePt(Math.PI - sd * 0.68, 0.770, { feminine: true, inflate: 0.010, bodyMorph: buildPreset, height: 0.65 });
        engine.drawChild('cyl', _mTorso, fStrPt.x, 0.522, fStrPt.z + 0.008, -0.54, 0, -sd * 0.09, 0.0085, 0.138, 0.0055, strapMat);
        engine.drawChild('cyl', _mTorso, sd * 0.096 * bSh, 0.580, -0.006, 0.08, 0, -sd * 0.05, 0.0085, 0.092, 0.0055, strapMat);
        engine.drawChild('cyl', _mTorso, bStrPt.x, 0.502, bStrPt.z - 0.008, 0.34, 0, sd * 0.08, 0.0085, 0.168, 0.0055, strapMat);
      });
      // Dainty 3D satin center bow on balconette gore & front V of high-cut briefs!
      engine.drawChild('sphere', _mTorso, -0.009, gorePt.y, gorePt.z, 0, 0, 0.35, 0.015, 0.009, 0.008, strapMat);
      engine.drawChild('sphere', _mTorso, 0.009, gorePt.y, gorePt.z, 0, 0, -0.35, 0.015, 0.009, 0.008, strapMat);
      engine.drawChild('sphere', _mTorso, 0, gorePt.y, gorePt.z + 0.003, 0, 0, 0, 0.008, 0.008, 0.008, goldMat);
      engine.drawChild('sphere', _mTorso, -0.010, vFrontPt.y, vFrontPt.z, 0, 0, 0.32, 0.016, 0.009, 0.008, strapMat);
      engine.drawChild('sphere', _mTorso, 0.010, vFrontPt.y, vFrontPt.z, 0, 0, -0.32, 0.016, 0.009, 0.008, strapMat);
      engine.drawChild('sphere', _mTorso, 0, vFrontPt.y, vFrontPt.z + 0.003, 0, 0, 0, 0.008, 0.008, 0.008, goldMat);
    }
  }
  if (!pal.lingerieShowcase) {
    const garmentTorsoMesh = pal.sweater
      ? B.sweater
      : !fem
        ? (pal.maleTank && B.tankTop ? B.tankTop : B.top)
        : pal.neckline === 'corset'
          ? B.topCorset
          : pal.neckline === 'plunge'
            ? B.topPlunge
            : B.top;
    // For male suits, the shirt underneath (B.top) is crisp solid cotton while the suit jacket carries the Savile Row pinstripe/herringbone fabric!
    const underShirtMat = (!fem && pal.jacket)
      ? { color: [pal.top[0], pal.top[1], pal.top[2], 1], roughness: 0.56, metalness: 0.02, procTex: 6.0 }
      : topMat;
    engine.drawMesh(garmentTorsoMesh, _mTorso, underShirtMat);
    // Crisp 3D Sculpted Contrast Neckline Piping Ribbon (razor-sharp fabric-vs-skin boundary at décolleté!)
    if (fem && !pal.sweater) {
      const pipingMesh = pal.neckline === 'corset'
        ? B.topCorsetTrim
        : pal.neckline === 'plunge'
          ? B.topPlungeTrim
          : B.topScoopTrim;
      if (pipingMesh) {
        const isLightFab = (pal.top[0] + pal.top[1] + pal.top[2]) > 2.25;
        const pipeCol = isLightFab
          ? [pal.trim[0] * 0.92, pal.trim[1] * 0.88, pal.trim[2] * 0.84, 1]
          : [Math.max(0.05, pal.top[0] * 0.56), Math.max(0.04, pal.top[1] * 0.50), Math.max(0.06, pal.top[2] * 0.58), 1];
        engine.drawMesh(pipingMesh, _mTorso, {
          color: pipeCol,
          roughness: 0.24,
          metalness: isLightFab ? 0.42 : 0.18,
          procTex: 6.0
        });
      }
    }
  }

  // NECK CHOKERS (PARENTED TO _mNeck SO THEY NEVER CLIP ON BEND/CRAWL/RAGDOLL!) + BUILD-FITTED DÉCOLLETÉ CHAINS + CLASSY HARNESSES!
  const effectiveAcc = accId === 'auto'
    ? (pal.shibariSilk
      ? 'classy_bondage'
      : pal.gothHarness
        ? 'goth_emo_pack'
        : pal.countryHatDefault
          ? 'country_hat'
          : pal.heritageCrownDefault
            ? 'heritage_crown'
            : pal.pearlGoldDefault
              ? 'pearl_gold_glam'
              : pal.rhinestoneChoker
                ? 'diamond_collar'
                : pal.glassesStyle === 'aviator'
                  ? 'gold_goddess'
                  : (profile.autoAccessory && profile.autoAccessory !== 'auto' ? profile.autoAccessory : 'auto'))
    : accId;
  const showWaistChain = fem && !pal.lingerieShowcase && (effectiveAcc === 'diamond_collar' || effectiveAcc === 'gold_goddess' || effectiveAcc === 'lace_choker' || effectiveAcc === 'heart_choker' || effectiveAcc === 'goth_emo_pack' || pal.furCuffs);
  const showGarter = fem && (pal.lingerieShowcase || (Boolean(pal.skirt) && !pal.denimOverJeans && (effectiveAcc === 'heart_choker' || effectiveAcc === 'studded_choker' || effectiveAcc === 'lace_choker' || effectiveAcc === 'goth_emo_pack' || effectiveAcc === 'classy_bondage')));
  const chainClear = pal.lingerieShowcase ? 0.010 : 0.022;
  const drawDecolleteBead = (t, vCenter, vCurve, rBead, mat) => {
    const vB = vCenter + t * t * vCurve;
    const pt = evalTorsoSurfacePt(t * 0.56, vB, { feminine: true, inflate: chainClear, bodyMorph: buildPreset, height: 0.65 });
    engine.drawChild('sphere', _mTorso, pt.x, pt.y, pt.z, 0, 0, 0, rBead, rBead, rBead, mat);
  };
  const silkRopeMat = { color: [0.76, 0.05, 0.14, 1], roughness: 0.36, metalness: 0.10, procTex: 6.0 };
  const turquoiseMat = { color: [0.16, 0.78, 0.76, 1], roughness: 0.14, metalness: 0.25, emissive: 0.08, procTex: 6.0 };

  // CLASSY HIGH-FASHION SILK ROPE HARNESS (SHIBARI COUTURE) OR GOTHIC LEATHER HARNESS STRAPS OVER CLOTHING!
  if (fem && (pal.shibariSilk || effectiveAcc === 'classy_bondage')) {
    const ropeInf = pal.lingerieShowcase ? 0.012 : 0.024;
    // Double geometric satin-silk chest-framing diamond rope harness wrapped smoothly over torso & waist!
    [0.80, 0.51, 0.40].forEach((vRing) => {
      for (let ri = 0; ri < 26; ri++) {
        const th = (ri / 26) * Math.PI * 2;
        const rp = evalTorsoSurfacePt(th, vRing, { feminine: true, inflate: ropeInf, bodyMorph: buildPreset, height: 0.65 });
        engine.drawChild('sphere', _mTorso, rp.x, rp.y, rp.z, 0, 0, 0, 0.011, 0.011, 0.011, silkRopeMat);
      }
    });
    // Vertical silk center-cleavage & twin back-to-shoulder harness ropes + ornate decorative knots!
    for (let vi = 0; vi <= 10; vi++) {
      const vt = 0.40 + (vi / 10) * 0.42;
      const pc = evalTorsoSurfacePt(0, vt, { feminine: true, inflate: ropeInf + 0.002, bodyMorph: buildPreset, height: 0.65 });
      engine.drawChild('sphere', _mTorso, pc.x, pc.y, pc.z, 0, 0, 0, 0.011, 0.011, 0.011, silkRopeMat);
      const pb = evalTorsoSurfacePt(Math.PI, vt, { feminine: true, inflate: ropeInf + 0.002, bodyMorph: buildPreset, height: 0.65 });
      engine.drawChild('sphere', _mTorso, pb.x, pb.y, pb.z, 0, 0, 0, 0.011, 0.011, 0.011, silkRopeMat);
    }
    const knotC = evalTorsoSurfacePt(0, 0.51, { feminine: true, inflate: ropeInf + 0.004, bodyMorph: buildPreset, height: 0.65 });
    engine.drawChild('sphere', _mTorso, knotC.x, knotC.y, knotC.z, 0, 0, 0, 0.019, 0.019, 0.016, silkRopeMat);
    const knotTop = evalTorsoSurfacePt(0, 0.80, { feminine: true, inflate: ropeInf + 0.004, bodyMorph: buildPreset, height: 0.65 });
    engine.drawChild('sphere', _mTorso, knotTop.x, knotTop.y, knotTop.z, 0, 0, 0, 0.018, 0.018, 0.015, silkRopeMat);
  } else if (fem && pal.gothHarness) {
    // Glossy Black Leather & Chrome O-Ring Gothic Couture Chest Harness Straps over Corset!
    const hInf = 0.023;
    const oRingPt = evalTorsoSurfacePt(0, 0.77, { feminine: true, inflate: hInf + 0.004, bodyMorph: buildPreset, height: 0.65 });
    mulTRS(_mJoint, _mTorso, oRingPt.x, oRingPt.y, oRingPt.z, 0, Math.PI * 0.5, 0, 0.85, 0.85, 0.85);
    engine.drawMesh(M.hoop, _mJoint, silverMat);
    [-1, 1].forEach((sd) => {
      for (let hi = 0; hi <= 6; hi++) {
        const t = hi / 6;
        const pS = evalTorsoSurfacePt(sd * (0.06 + t * 0.68), 0.77 + t * 0.08, { feminine: true, inflate: hInf, bodyMorph: buildPreset, height: 0.65 });
        engine.drawChild('box', _mTorso, pS.x, pS.y, pS.z, 0, sd * t * 0.5, -sd * 0.18, 0.016, 0.011, 0.008, leatherBlkMat);
      }
    });
  }

  if (pal.sweater) {
    engine.drawChild('cyl', _mNeck, 0, -0.052, 0.002, 0, 0, 0, 0.128, 0.105, 0.128, topMat);
  } else if (fem && effectiveAcc !== 'minimal') {
    if (effectiveAcc === 'goth_emo_pack') {
      // Gothic Velvet Collar + Ornate Silver Cross Pendant + Spikes!
      engine.drawChild('cyl', _mNeck, 0, -0.062, 0.003, 0, 0, 0, 0.105, 0.030, 0.105, leatherBlkMat);
      engine.drawChild('box', _mNeck, 0, -0.096, 0.060, 0, 0, 0, 0.007, 0.044, 0.005, silverMat);
      engine.drawChild('box', _mNeck, 0, -0.088, 0.060, 0, 0, 0, 0.028, 0.007, 0.005, silverMat);
      for (let ci = -4; ci <= 4; ci++) drawDecolleteBead(ci / 4, 0.850, 0.110, 0.008, silverMat);
    } else if (effectiveAcc === 'classy_bondage') {
      // Plush Black Leather & Crimson Silk O-Ring Collar!
      engine.drawChild('cyl', _mNeck, 0, -0.062, 0.003, 0, 0, 0, 0.106, 0.034, 0.106, leatherBlkMat);
      engine.drawChild('cyl', _mNeck, 0, -0.062, 0.003, 0, 0, 0, 0.108, 0.010, 0.108, silkRopeMat);
      mulTRS(_mJoint, _mNeck, 0, -0.066, 0.058, 0, Math.PI * 0.5, 0, 0.78, 0.78, 0.78);
      engine.drawMesh(M.hoop, _mJoint, goldMat);
    } else if (effectiveAcc === 'cosplay_neko') {
      // Cute Plush Collar + Gleaming Golden Neko Jingle Bell!
      engine.drawChild('cyl', _mNeck, 0, -0.063, 0.003, 0, 0, 0, 0.103, 0.026, 0.103, pinkGlamMat);
      engine.drawChild('sphere', _mNeck, 0, -0.082, 0.060, 0, 0, 0, 0.022, 0.022, 0.022, goldMat);
    } else if (effectiveAcc === 'country_hat') {
      // Western Leather Cord Necklace + Turquoise Silver Medallion!
      engine.drawChild('cyl', _mNeck, 0, -0.068, 0.003, 0, 0, 0, 0.100, 0.010, 0.100, leatherBlkMat);
      engine.drawChild('sphere', _mNeck, 0, -0.094, 0.058, 0, 0, 0, 0.022, 0.026, 0.010, silverMat);
      engine.drawChild('sphere', _mNeck, 0, -0.094, 0.062, 0, 0, 0, 0.015, 0.018, 0.010, turquoiseMat);
    } else if (effectiveAcc === 'round_glasses') {
      // Chic Dainty Gold Chain & Teardrop Pendant!
      engine.drawChild('cyl', _mNeck, 0, -0.068, 0.003, 0, 0, 0, 0.098, 0.008, 0.098, goldMat);
      engine.drawChild('sphere', _mNeck, 0, -0.092, 0.058, 0, 0, 0, 0.013, 0.017, 0.010, goldMat);
    } else if (effectiveAcc === 'heritage_crown') {
      // Ornate Royal Cultural Collar Necklace (Gold & Ruby/Emerald Gemstones)!
      engine.drawChild('cyl', _mNeck, 0, -0.066, 0.003, 0, 0, 0, 0.104, 0.024, 0.104, goldMat);
      for (let hi = -4; hi <= 4; hi++) drawDecolleteBead(hi / 4, 0.842, 0.118, 0.011, hi % 2 === 0 ? goldMat : silkRopeMat);
    } else if (effectiveAcc === 'pearl_gold_glam') {
      // Iconic Luxury 18K Sculpted Gold Collar Choker + Delicate Pearl Drop (parented to _mNeck — zero clipping!)
      engine.drawChild('cyl', _mNeck, 0, -0.064, 0.003, 0, 0, 0, 0.102, 0.022, 0.102, goldMat);
      engine.drawChild('sphere', _mNeck, 0, -0.078, 0.056, 0, 0, 0, 0.015, 0.018, 0.012, goldMat);
      engine.drawChild('sphere', _mNeck, 0, -0.100, 0.060, 0, 0, 0, 0.012, 0.014, 0.012, { color: [0.99, 0.98, 0.95, 1], roughness: 0.08, metalness: 0.22, procTex: 6.0 });
    } else if (effectiveAcc === 'heart_choker') {
      const colBand = effOutfitId === 'pink_velvet' || effOutfitId === 'sundress' ? pinkGlamMat : leatherBlkMat;
      engine.drawChild('cyl', _mNeck, 0, -0.062, 0.003, 0, 0, 0, 0.104, 0.032, 0.104, colBand);
      mulTRS(_mJoint, _mNeck, 0, -0.066, 0.056, 0, Math.PI * 0.5, 0, 0.68, 0.68, 0.68);
      engine.drawMesh(M.hoop, _mJoint, silverMat);
      engine.drawChild('sphere', _mNeck, -0.007, -0.096, 0.060, 0, 0, 0.35, 0.016, 0.018, 0.010, pinkGlamMat);
      engine.drawChild('sphere', _mNeck, 0.007, -0.096, 0.060, 0, 0, -0.35, 0.016, 0.018, 0.010, pinkGlamMat);
      for (let ci = -4; ci <= 4; ci++) drawDecolleteBead(ci / 4, 0.855, 0.105, 0.008, silverMat);
    } else if (effectiveAcc === 'studded_choker' || effectiveAcc === 'chain_collar') {
      engine.drawChild('cyl', _mNeck, 0, -0.062, 0.003, 0, 0, 0, 0.106, 0.036, 0.106, leatherBlkMat);
      mulTRS(_mJoint, _mNeck, 0, -0.066, 0.058, 0, Math.PI * 0.5, 0, 0.72, 0.72, 0.72);
      engine.drawMesh(M.hoop, _mJoint, silverMat);
      for (let si = 1; si <= 9; si++) {
        if (si === 5) continue;
        const sa = ((si - 5) / 5) * Math.PI;
        const sx = Math.sin(sa) * 0.050;
        const sz = 0.003 + Math.cos(sa) * 0.050;
        mulTRS(_mJoint, _mNeck, sx, -0.062, sz, Math.PI * 0.5, sa, 0, 1, 1, 1);
        engine.drawMesh(M.spike, _mJoint, silverMat);
      }
      for (let ci = -5; ci <= 5; ci++) drawDecolleteBead(ci / 5, 0.835, 0.130, 0.010, silverMat);
      if (effectiveAcc === 'chain_collar') {
        for (let ci = -6; ci <= 6; ci++) drawDecolleteBead(ci / 6, 0.785, 0.175, 0.009, silverMat);
      }
    } else if (effectiveAcc === 'lace_choker') {
      engine.drawChild('cyl', _mNeck, 0, -0.063, 0.003, 0, 0, 0, 0.102, 0.026, 0.102, leatherBlkMat);
      engine.drawChild('sphere', _mNeck, 0, -0.064, 0.056, 0, 0, 0, 0.022, 0.028, 0.012, silverMat);
      engine.drawChild('sphere', _mNeck, 0, -0.064, 0.060, 0, 0, 0, 0.015, 0.020, 0.010, { color: [0.85, 0.06, 0.22, 1], roughness: 0.08, metalness: 0.3, emissive: 0.15, procTex: 6.0 });
      engine.drawChild('sphere', _mNeck, 0, -0.094, 0.060, 0, 0, 0, 0.012, 0.014, 0.012, diamondMat);
    } else if (effectiveAcc === 'gold_goddess') {
      engine.drawChild('cyl', _mNeck, 0, -0.066, 0.003, 0, 0, 0, 0.100, 0.014, 0.100, goldMat);
      for (let ci = -5; ci <= 5; ci++) drawDecolleteBead(ci / 5, 0.848, 0.115, 0.009, goldMat);
      for (let yi = 0; yi < 4; yi++) {
        const yPt = evalTorsoSurfacePt(0, 0.842 - yi * 0.026, { feminine: true, inflate: chainClear, bodyMorph: buildPreset, height: 0.65 });
        engine.drawChild('sphere', _mTorso, 0, yPt.y, yPt.z, 0, 0, 0, 0.008, 0.009, 0.008, goldMat);
      }
    } else if (effectiveAcc === 'y2k_bunny') {
      engine.drawChild('cyl', _mNeck, 0, -0.062, 0.003, 0, 0, 0, 0.104, 0.032, 0.104, pinkGlamMat);
      engine.drawChild('sphere', _mNeck, -0.008, -0.064, 0.056, 0, 0, 0.35, 0.016, 0.018, 0.010, diamondMat);
      engine.drawChild('sphere', _mNeck, 0.008, -0.064, 0.056, 0, 0, -0.35, 0.016, 0.018, 0.010, diamondMat);
    } else if (effectiveAcc === 'diamond_collar') {
      const chBase = effOutfitId === 'pink_velvet' ? { color: [0.96, 0.36, 0.66, 1], roughness: 0.30, procTex: 6.0 } : { color: [0.16, 0.14, 0.20, 1], roughness: 0.22, procTex: 6.0 };
      engine.drawChild('cyl', _mNeck, 0, -0.062, 0.002, 0, 0, 0, 0.102, 0.034, 0.102, chBase);
      for (let gi = 0; gi < 14; gi++) {
        const ga = (gi / 14) * Math.PI * 2;
        engine.drawChild('sphere', _mNeck, Math.sin(ga) * 0.054, -0.052, 0.002 + Math.cos(ga) * 0.054, 0, 0, 0, 0.010, 0.010, 0.010, diamondMat);
        engine.drawChild('sphere', _mNeck, Math.sin(ga + 0.22) * 0.054, -0.062, 0.002 + Math.cos(ga + 0.22) * 0.054, 0, 0, 0, 0.010, 0.010, 0.010, diamondMat);
        engine.drawChild('sphere', _mNeck, Math.sin(ga) * 0.054, -0.073, 0.002 + Math.cos(ga) * 0.054, 0, 0, 0, 0.010, 0.010, 0.010, diamondMat);
      }
    } else {
      engine.drawChild('cyl', _mNeck, 0, -0.068, 0.002, 0, 0, 0, 0.098, 0.010, 0.098, trimMat);
      engine.drawChild('sphere', _mNeck, 0, -0.090, 0.058, 0, 0, 0, 0.017, 0.021, 0.014, diamondMat);
    }
  }

  if (pal.jacket) {
    const jMat = (!fem && fabTex)
      ? { color: [1, 1, 1, 1], texKey: fabTex, uvScale: [2, 2], roughness: pal.roughness ?? 0.40, metalness: pal.metalness ?? 0.08, procTex: 6.0 }
      : { color: [pal.jacket[0], pal.jacket[1], pal.jacket[2], 1], roughness: pal.roughness ?? 0.28, metalness: pal.metalness ?? 0.10, procTex: 6.0 };
    engine.drawMesh(B.jacket, _mTorso, jMat);

    // BESPOKE GENTLEMAN 3D SUIT TAILORING: Shirt Collar, Sculpted Silk Necktie / Bow Tie, Notched Lapels, Pocket Square & Blazer Buttons!
    if (!fem && pal.maleSuit) {
      const collarMat = { color: [pal.top[0], pal.top[1], pal.top[2], 1], roughness: 0.48, metalness: 0.02, procTex: 6.0 };
      const lapelCol = pal.bowtie
        ? [pal.jacket[0] * 0.65, pal.jacket[1] * 0.65, pal.jacket[2] * 0.72, 1]
        : [Math.min(1, pal.jacket[0] * 1.12), Math.min(1, pal.jacket[1] * 1.12), Math.min(1, pal.jacket[2] * 1.14), 1];
      const lapelMat = { color: lapelCol, roughness: pal.bowtie ? 0.14 : (pal.roughness ?? 0.36), metalness: pal.bowtie ? 0.24 : 0.08, procTex: 6.0 };
      const suitFrontTop = evalTorsoSurfacePt(0, 0.88, { feminine: false, inflate: 0.020, bodyMorph: buildPreset, height: 0.65 });
      const suitFrontMid = evalTorsoSurfacePt(0, 0.56, { feminine: false, inflate: 0.030, bodyMorph: buildPreset, height: 0.65 });

      if (pal.turtleneck) {
        engine.drawChild('cyl', _mNeck, 0, -0.048, 0.002, 0, 0, 0, 0.146, 0.102, 0.148, collarMat);
      } else if (pal.shirtCollar) {
        // Crisp 3D tailored Oxford dress shirt collar encircling muscular neck!
        engine.drawChild('cyl', _mNeck, 0, -0.066, 0.002, 0, 0, 0, 0.142, 0.044, 0.146, collarMat);
        [-1, 1].forEach((sd) => {
          engine.drawChild('box', _mNeck, sd * 0.034, -0.072, 0.068, 0.18, sd * 0.38, -sd * 0.42, 0.044, 0.030, 0.009, collarMat);
        });
      }

      // Sculpted 3D Savile Row Suit Lapels framing the open V-chest cleanly!
      [-1, 1].forEach((sd) => {
        const lapTop = evalTorsoSurfacePt(sd * 0.44, 0.85, { feminine: false, inflate: 0.036, bodyMorph: buildPreset, height: 0.65 });
        const lapBot = evalTorsoSurfacePt(sd * 0.10, 0.50, { feminine: false, inflate: 0.036, bodyMorph: buildPreset, height: 0.65 });
        const lx = (lapTop.x + lapBot.x) * 0.5;
        const ly = (lapTop.y + lapBot.y) * 0.5;
        const lz = (lapTop.z + lapBot.z) * 0.5 + 0.015;
        engine.drawChild('box', _mTorso, lx, ly, lz, 0.06, -sd * 0.24, -sd * 0.34, pal.bikerJacket ? 0.048 : 0.044, 0.255, 0.014, lapelMat);
        if (pal.bikerJacket) {
          // Brushed chrome biker collar snap studs!
          engine.drawChild('sphere', _mTorso, lapTop.x * 0.88, lapTop.y - 0.018, lapTop.z + 0.016, 0, 0, 0, 0.011, 0.011, 0.008, silverMat);
        }
      });

      // Sculpted 3D Silk Necktie + Optional Gold/Silver Tie Bar OR Sculpted Tuxedo Bow Tie!
      const tieColor = pal.tieCol || [0.68, 0.08, 0.14];
      const tieMat = { color: [tieColor[0], tieColor[1], tieColor[2], 1], roughness: 0.20, metalness: 0.16, procTex: 6.0 };
      if (pal.necktie) {
        mulTRS(_mJoint, _mTorso, 0, suitFrontTop.y - 0.002, suitFrontTop.z + 0.018, 0, 0, 0, 1.0, 1.0, 1.0);
        engine.drawMesh(M.maleTie, _mJoint, tieMat);
        if (effectiveAcc === 'classic_tie_bar' || effectiveAcc === 'gentleman_watch' || effectiveAcc === 'auto') {
          const clipMat = effectiveAcc === 'classic_tie_bar' ? goldMat : silverMat;
          engine.drawChild('box', _mTorso, 0.004, 0.435, suitFrontMid.z + 0.022, 0, 0, 0, 0.048, 0.007, 0.008, clipMat);
        }
      } else if (pal.bowtie) {
        // Crisp 3D Sculpted Silk Tuxedo Bow Tie right at collar center!
        const btY = suitFrontTop.y - 0.002;
        const btZ = suitFrontTop.z + 0.024;
        engine.drawChild('box', _mTorso, -0.028, btY, btZ, 0, 0.16, 0.16, 0.044, 0.028, 0.014, tieMat);
        engine.drawChild('box', _mTorso, 0.028, btY, btZ, 0, -0.16, -0.16, 0.044, 0.028, 0.014, tieMat);
        engine.drawChild('sphere', _mTorso, 0, btY, btZ + 0.004, 0, 0, 0, 0.020, 0.022, 0.018, tieMat);
      } else if (pal.bikerJacket) {
        // Gleaming metallic moto zipper line!
        engine.drawChild('box', _mTorso, 0.028, 0.36, suitFrontMid.z + 0.010, 0, 0, 0, 0.010, 0.34, 0.008, silverMat);
      }

      // Crisp Folded Silk Breast Pocket Square (Left Chest) + Twin Tailored Suit Buttons!
      if (pal.pocketSq || effectiveAcc === 'classic_tie_bar') {
        const psPt = evalTorsoSurfacePt(-0.56, 0.72, { feminine: false, inflate: 0.034, bodyMorph: buildPreset, height: 0.65 });
        const psCol = pal.pocketSq || [0.97, 0.98, 1.0];
        engine.drawChild('box', _mTorso, psPt.x, psPt.y, psPt.z + 0.004, 0, 0.42, 0.16, 0.046, 0.020, 0.008, { color: [psCol[0], psCol[1], psCol[2], 1], roughness: 0.32, procTex: 6.0 });
      }
      if (!pal.bikerJacket) {
        const b1 = evalTorsoSurfacePt(0, 0.45, { feminine: false, inflate: 0.032, bodyMorph: buildPreset, height: 0.65 });
        const b2 = evalTorsoSurfacePt(0, 0.33, { feminine: false, inflate: 0.032, bodyMorph: buildPreset, height: 0.65 });
        const btnMat = pal.bowtie ? { color: [0.06, 0.06, 0.08, 1], roughness: 0.12, metalness: 0.30, procTex: 6.0 } : goldMat;
        engine.drawChild('sphere', _mTorso, 0, b1.y, b1.z + 0.004, 0, 0, 0, 0.015, 0.015, 0.008, btnMat);
        engine.drawChild('sphere', _mTorso, 0, b2.y, b2.z + 0.004, 0, 0, 0, 0.015, 0.015, 0.008, btnMat);
      }
    }
  } else if (!fem && pal.henleyPlacket) {
    // 3-Button Masculine Henley Placket down upper chest!
    [0.82, 0.76, 0.70].forEach((vh) => {
      const hp = evalTorsoSurfacePt(0, vh, { feminine: false, inflate: 0.018, bodyMorph: buildPreset, height: 0.65 });
      engine.drawChild('sphere', _mTorso, 0, hp.y, hp.z + 0.003, 0, 0, 0, 0.010, 0.010, 0.006, { color: [0.88, 0.84, 0.76, 1], roughness: 0.30, procTex: 6.0 });
    });
  } else if (!fem && effectiveAcc === 'leather_cuff') {
    // Brushed Steel Masculine Dog-Tag Chain resting over chest!
    const dtPt = evalTorsoSurfacePt(0, 0.74, { feminine: false, inflate: 0.020, bodyMorph: buildPreset, height: 0.65 });
    engine.drawChild('cyl', _mNeck, 0, -0.072, 0.004, 0, 0, 0, 0.132, 0.007, 0.134, silverMat);
    engine.drawChild('box', _mTorso, 0, dtPt.y, dtPt.z + 0.005, 0, 0, 0, 0.024, 0.038, 0.005, silverMat);
  }

  // Build-Fitted Sleek Hourglass Waist Belt / Waist Chain / Satin Bow (refined couture proportions — never bulky!)
  const waistY = 0.268;
  const wSidePt = evalTorsoSurfacePt(Math.PI * 0.5, 0.412, { feminine: fem, inflate: 0.020, bodyMorph: buildPreset, height: 0.65 });
  const wFrontPt = evalTorsoSurfacePt(0, 0.412, { feminine: fem, inflate: 0.020, bodyMorph: buildPreset, height: 0.65 });
  const wBackPt = evalTorsoSurfacePt(Math.PI, 0.412, { feminine: fem, inflate: 0.020, bodyMorph: buildPreset, height: 0.65 });
  const beltW = wSidePt.x * 2.02;
  const beltD = Math.abs(wFrontPt.z - wBackPt.z) * 1.03;
  const beltCenterZ = (wFrontPt.z + wBackPt.z) * 0.5;
  const beltFrontZ = wFrontPt.z + 0.005;
  const beltMat = pal.ribbonBow
    ? { color: [pal.trim[0], pal.trim[1], pal.trim[2], 1], roughness: 0.26, metalness: 0.22, procTex: 6.0 }
    : showWaistChain
      ? (effectiveAcc === 'gold_goddess' ? goldMat : diamondMat)
      : { color: [0.10, 0.09, 0.12, 1], roughness: 0.16, metalness: 0.36, procTex: 6.0 };
  if (!pal.lingerieShowcase && (showWaistChain || (effOutfitId !== 'pink_velvet' && effOutfitId !== 'sequin_mini' && effOutfitId !== 'casting_black'))) {
    engine.drawChild('cyl', _mTorso, 0, waistY, beltCenterZ, 0, 0, 0, beltW, showWaistChain ? 0.012 : 0.022, beltD, beltMat);
    if (pal.ribbonBow) {
      engine.drawChild('sphere', _mTorso, -0.020, waistY, beltFrontZ, 0, 0.2, 0.25, 0.036, 0.022, 0.018, beltMat);
      engine.drawChild('sphere', _mTorso, 0.020, waistY, beltFrontZ, 0, -0.2, -0.25, 0.036, 0.022, 0.018, beltMat);
      engine.drawChild('sphere', _mTorso, 0, waistY, beltFrontZ + 0.004, 0, 0, 0, 0.016, 0.016, 0.016, trimMat);
    } else if (!showWaistChain) {
      engine.drawChild('box', _mTorso, 0, waistY, beltFrontZ, 0, 0, 0, 0.036, 0.026, 0.014, goldMat);
    } else {
      engine.drawChild('sphere', _mTorso, 0, waistY - 0.012, beltFrontZ, 0, 0, 0, 0.014, 0.016, 0.010, beltMat);
    }
  }

  // World-space Studio Wind, Dual C2-Smooth Torso + Clothed-Bust Colliders & Ragdoll Cloth/Hair Physics Parameters!
  const wX = wind?.x || 0;
  const wY = wind?.y || 0;
  const wZ = wind?.z || 0;
  const wStr = wind?.strength ?? 0.35;
  const effStudioSurf = studioSurf || [0.025, 0.505, 0.568, 1.0];
  mulTRS(_mJoint, _mTorso, 0, 0.46, 0.01, 0, 0, 0, 1, 1, 1);
  const bodyCenter = matPos(_mJoint);
  const bodyCol = [bodyCenter[0], bodyCenter[1], bodyCenter[2], (fem ? 0.168 + 0.015 * (buildPreset.shoulderScale || 1.0) : 0.195) * s];
  mulTRS(_mJoint, _mTorso, 0, 0.425, 0.070, 0, 0, 0, 1, 1, 1);
  const bustCenter = matPos(_mJoint);
  const bustCol = [bustCenter[0], bustCenter[1], bustCenter[2], (fem ? 0.155 + 0.032 * (buildPreset.bustScale || 1.0) : 0.165) * s];
  const torsoWorldPitch = rootPitch + baseTorsoPitch + (dp.torsoPitch || 0) + (dp.chestPitch || 0) + (rg.torsoPitch || 0);
  const torsoWorldRoll = hipSway + baseTorsoRoll + (dp.torsoRoll || 0) + (rg.torsoRoll || 0);

  // Curve-Hugging Bodycon Mini / Pencil Skirt / Flared Mini / Mermaid Gown with Live Ragdoll Cloth, Gravity Drape, Wind & Surface Collision!
  if (pal.skirt && !pal.lingerieShowcase) {
    const skMesh = pal.skirt === 'gown'
      ? (B.skirtGown || M.skirtGown)
      : pal.skirt === 'bodycon'
        ? (B.skirtBodycon || M.skirtBodycon)
        : pal.skirt === 'pencil'
          ? (B.skirtPencil || M.skirtPencil)
          : pal.skirt === 'flared'
            ? (B.skirtFlared || M.skirtFlared)
            : (B.skirtMini || M.skirtMini);
    const isTight = pal.skirt === 'bodycon' || pal.skirt === 'pencil';
    const isUprightSeat = isSeated && pose !== 'couch_recline' && pose !== 'stool_pose';
    // Keep upper skirt smoothly seated over hips/glutes while free lower hem floats, stretches & billows dramatically with wind & ragdoll!
    const gravCompPitch = isTight ? 0 : (isBendOver || isTableLean ? 0.16 : isCrawling ? 0.14 : (isTableFront ? -0.20 : isTableBack ? 0.24 : 0));
    const skRagPitch = (rg.skirtPitch || 0) * (isTight ? 0.28 : 0.78);
    const skRagRoll = (rg.skirtRoll || 0) * (isTight ? 0.26 : 0.78);
    const skPitch = (pose === 'stool_pose'
      ? -0.82
      : isUprightSeat
        ? (isTight ? -1.36 : -1.16)
        : (isBendOver || isTableLean)
          ? -0.04
          : isCrawling
            ? -0.06
            : isKneeling
              ? 0.05
              : 0) + gravCompPitch + skRagPitch;
    const skY = pose === 'stool_pose' ? 0.21 : isUprightSeat ? (isTight ? 0.14 : 0.18) : 0.258;
    const skZ = pose === 'stool_pose' ? 0.05 : isUprightSeat ? (isTight ? 0.12 : 0.06) : 0.005;
    // Elastic fabric stretch dynamically widens/lengthens slightly with walking stride, wind & bending!
    const strideStretch = Math.abs(stride) * (isTight ? 0.14 : 0.08);
    const bendStretch = (isBendOver || isTableLean || isCrawling) ? 0.08 : 0.0;
    const skSx = 1.0 + strideStretch * 0.45 + bendStretch;
    const skSy = (pose === 'stool_pose' ? 0.80 : isUprightSeat && isTight ? 0.66 : ((isKneeling || isCrawling) && pal.skirt === 'gown' ? 0.56 : 1.0)) * (1.0 - strideStretch * 0.18);
    const skSz = (pose === 'stool_pose' ? 0.92 : isUprightSeat && isTight ? 0.82 : 1.0) * (1.0 + strideStretch * 0.95 + bendStretch * 0.8);
    const skParent = (isTight && !isSeated && !isBendOver && !isTableLean && !isCrawling) ? _mTorso : _mRoot;
    const skZFinal = (isTight && !isSeated && !isBendOver && !isTableLean && !isCrawling) ? 0.002 : skZ;
    mulTRS(_mJoint, skParent, 0, skY, skZFinal, skPitch, 0, skRagRoll, skSx, skSy, skSz);
    const skBaseMat = pal.sameSkirtTex ? topMat : botMat;
    const skInertX = -(rg.vx || 0) * 0.16 + Math.sin(yaw) * (rg.skirtPitch || 0) * 0.26;
    const skInertZ = -(rg.vz || 0) * 0.16 + Math.cos(yaw) * (rg.skirtPitch || 0) * 0.26;
    const skFlexAmp = isTight ? 0.34 : pal.skirt === 'gown' ? 1.05 : 0.86;
    const skGravSag = isTight ? 0.015 : (isBendOver || isTableLean || isCrawling || isTableSide || isTableFront || isTableBack ? 0.16 : 0.05);
    const skMat = {
      ...skBaseMat,
      softWind: [wX * (isTight ? 0.55 : 1.25) + skInertX, wY * 0.55, wZ * (isTight ? 0.55 : 1.25) + skInertZ, (profile.charId.length || 1) * 0.7],
      softFlex: [skFlexAmp, skGravSag, 2.0, 0.0],
      bodyCol,
      studioSurf: effStudioSurf
    };
    engine.drawMesh(skMesh, _mJoint, skMat);
  }

  // 2. ARTICULATED LEGS WITH BUILD-ALIGNED HIP SOCKETS, SEAMLESS KNEE CAPS, FLUSH GARTER & STILETTOS!
  const hipX = (fem ? 0.094 : 0.106) * (0.50 + 0.50 * (buildPreset.hipScale || 1.0));
  const thighMesh = fem ? M.thighF : M.thighM;
  const calfMesh = fem ? M.calfF : M.calfM;
  const legsClothed = !pal.lingerieShowcase && (!pal.skirt || Boolean(pal.denimOverJeans));
  const legMat = legsClothed ? botMat : pal.fishnetLegs ? fishnetMat : skinMat;

  [-1, 1].forEach((side) => {
    let thighPitch = side < 0 ? stride * 0.56 : -stride * 0.56;
    let kneePitch = side < 0 ? Math.max(0, -stride * 0.52) : Math.max(0, stride * 0.52);
    let hipRoll = 0;

    if (isTableBack) {
      // Lying on her back across the marble table: one leg sleekly extended, other knee alluringly bent upward!
      thighPitch = side > 0 ? -0.82 : -0.06;
      kneePitch = side > 0 ? 1.52 : 0.12;
      hipRoll = side * 0.05;
    } else if (isTableFront) {
      // Lying on her stomach/front lengthwise on the table: playful raised calves & crossed ankles behind her!
      thighPitch = side > 0 ? -0.08 : -0.04;
      kneePitch = side > 0 ? 1.24 : 0.86;
      hipRoll = side * 0.04;
    } else if (isTableSide || pose === 'couch_recline') {
      // Reclining sideways propped on elbow: lower leg extended, upper knee bent alluringly forward!
      thighPitch = side > 0 ? -0.66 : -0.08;
      kneePitch = side > 0 ? 0.96 : 0.22;
      hipRoll = side > 0 ? 0.14 : 0.04;
    } else if (isTableLean || isBendOver) {
      // Forward hip-hinge bend over / leaning over table: heels grounded flat on floor with sleek knee micro-bend!
      thighPitch = isTableLean ? -1.16 : -1.04;
      kneePitch = 0.22;
      hipRoll = side * 0.06;
    } else if (isSeated) {
      if (pose === 'stool_pose') {
        // Editorial casting stool perch: one stiletto planted down, other leg gracefully crossed/angled!
        thighPitch = side > 0 ? -1.16 : -0.94;
        kneePitch = side > 0 ? 1.38 : 1.02;
        hipRoll = side > 0 ? -0.09 : 0.03;
      } else if (pose === 'diva_lounge') {
        thighPitch = side > 0 ? -1.18 : -1.42;
        kneePitch = side > 0 ? 0.96 : 1.36;
        hipRoll = side > 0 ? -0.10 : 0.08;
      } else {
        thighPitch = pose === 'couch_lounge' ? (side > 0 ? -1.28 : -1.52) : -1.48;
        kneePitch = pose === 'couch_lounge' ? (side > 0 ? 1.12 : 1.48) : 1.44;
        hipRoll = side * (pose === 'couch_lounge' ? 0.02 : fem ? 0.025 : 0.085);
      }
    } else if (isCrawling) {
      // TRUE GROUNDED ALL-FOURS CRAWL: thighs angle straight down to knees on rug, shins rest back flat, diagonal crawl gait!
      thighPitch = -1.30 - side * crawlStep * 0.24;
      kneePitch = 1.48 + Math.max(0, side * crawlStep) * 0.18;
      hipRoll = side * 0.035;
    } else if (isKneeling) {
      // TRUE GROUNDED KNEELING: upright thighs resting cleanly on both knees, shins lying flat backward along the floor!
      thighPitch = pose === 'kneel_hands_head' ? 0.10 : 0.08;
      kneePitch = 1.48;
      hipRoll = side * (pose === 'kneel_hands_head' ? 0.095 : fem ? 0.025 : 0.055);
    } else if ((pose === 'spotlight' || pose === 'glamour_arch' || pose === 'runway_arch' || pose === 'over_shoulder') && side > 0) {
      thighPitch = (pose === 'glamour_arch' || pose === 'runway_arch') ? -0.26 : -0.16;
      kneePitch = (pose === 'glamour_arch' || pose === 'runway_arch') ? 0.36 : 0.22;
      hipRoll = pose === 'runway_arch' ? 0.11 : 0.085;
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

    // Apply direct 3D drag offsets + live spring-damper ragdoll offsets for left/right leg!
    if (side < 0) {
      thighPitch += (dp.legLPitch || 0) + (rg.legLPitch || 0);
      hipRoll += dp.legLRoll || 0;
      kneePitch = Math.max(0, kneePitch + (dp.kneeL || 0) + (rg.kneeL || 0));
    } else {
      thighPitch += (dp.legRPitch || 0) + (rg.legRPitch || 0);
      hipRoll += dp.legRRoll || 0;
      kneePitch = Math.max(0, kneePitch + (dp.kneeR || 0) + (rg.kneeR || 0));
    }

    // Pure rigid hip/knee joint hierarchy (scale 1,1,1 so 90° seated knee bends NEVER shear calves or create knee rings!)
    mulTRS(_mJoint, _mRoot, side * hipX, 0.05, 0, thighPitch, 0, hipRoll, 1, 1, 1);
    mulTRS(_mTmp, _mJoint, 0, 0, 0, 0, 0, 0, limbW, 1, limbW);
    engine.drawMesh(thighMesh, _mTmp, legMat);
    // Stylish alt-model / lingerie lace thigh-high cuff & garter charm (centered on quad forward curve — ZERO grazing!)
    if (showGarter && (pal.lingerieShowcase || side < 0)) {
      engine.drawChild('cyl', _mTmp, 0, -0.20, 0.016, 0, 0, 0, 0.212, 0.026, 0.228, leatherBlkMat);
      engine.drawChild('sphere', _mTmp, 0, -0.20, 0.128, 0, 0, 0, 0.018, 0.018, 0.012, effectiveAcc === 'heart_choker' ? pinkGlamMat : pal.lingerieShowcase ? goldMat : silverMat);
    }
    // Seamless concentric ball-socket knee: thigh bottom hemisphere (r=0.055/0.057) smoothly cups calf top hemisphere (r=0.053/0.055)
    // with ZERO redundant overlapping sphereHi -> 100% uniform skin tone & ZERO Z-fighting speckles at every bend angle!

    mulTRS(_mJoint2, _mJoint, 0, -0.415, 0, kneePitch + squishDrop * 2.2, 0, 0, 1, 1, 1);
    if (side < 0) handles.kneeL = matPos(_mJoint2);
    else handles.kneeR = matPos(_mJoint2);
    mulTRS(_mTmp, _mJoint2, 0, 0, 0, 0, 0, 0, limbW, 1, limbW);
    engine.drawMesh(calfMesh, _mTmp, legMat);

    const footPitch = isSeated ? 0.10 : (isKneeling || isCrawling) ? 0.32 : 0;
    const footSkinMat = pal.fishnetLegs ? fishnetMat : skinMat;
    if (fem && (pal.boots === 'tall' || pal.boots === 'ankle')) {
      // Sexy High-Heel Stiletto Boot (seated seamlessly on ankle, pointed vamp + glossy crimson sole + tall stiletto heel!)
      mulTRS(_mJoint, _mJoint2, 0, -0.378, 0, footPitch, 0, 0, 1, 1, 1);
      engine.drawMesh(pal.boots === 'tall' ? M.bootTall : M.bootAnkle, _mJoint, shoeMat);
      engine.drawMesh(M.stiletto, _mJoint, shoeMat);
      engine.drawMesh(M.stilettoCounter, _mJoint, shoeMat);
      engine.drawMesh(M.stilettoSole, _mJoint, redSoleMat);
      engine.drawMesh(M.stilettoSpike, _mJoint, shoeMat);
      engine.drawChild('cyl', _mJoint, 0, -0.115, -0.035, 0, 0, 0, 0.010, 0.006, 0.010, trimMat);
      engine.drawChild('cyl', _mJoint, 0, pal.boots === 'tall' ? 0.325 : 0.108, 0, 0, 0, 0, 0.098, 0.014, 0.104, trimMat);
      if (side < 0) handles.footL = matPos(_mJoint);
      else handles.footR = matPos(_mJoint);
    } else if (fem || pal.boots === 'stiletto') {
      // SEXY LOUBOUTIN-STYLE HIGH-HEEL STILETTO PUMP + REAL SCULPTED 3D ARCHED HUMAN FOOT INSIDE!
      mulTRS(_mJoint, _mJoint2, 0, -0.378, 0, footPitch, 0, 0, 1, 1, 1);
      // Seamless ankle joint & bare arched human foot descending gracefully along ~42° high-heel instep into toebox!
      engine.drawChild('sphere', _mJoint, 0, 0.008, -0.002, 0, 0, 0, 0.056, 0.058, 0.058, footSkinMat);
      engine.drawMesh(M.archedFootF, _mJoint, footSkinMat);
      // Glossy sculpted d'Orsay heel counter + seductive low-cut pointed toe vamp + iconic red underside sole + 10cm stiletto spike!
      engine.drawMesh(M.stilettoCounter, _mJoint, shoeMat);
      engine.drawMesh(M.stiletto, _mJoint, shoeMat);
      engine.drawMesh(M.stilettoSole, _mJoint, redSoleMat);
      engine.drawMesh(M.stilettoSpike, _mJoint, shoeMat);
      // Gleaming metallic stiletto heel-tip ferrule resting flush on floor (-0.118)!
      engine.drawChild('cyl', _mJoint, 0, -0.115, -0.035, 0, 0, 0, 0.010, 0.006, 0.010, goldMat);
      // Delicate slim ankle strap + tiny gleaming metallic side buckle!
      const strapColMat = (effOutfitId === 'sequin_mini' || effOutfitId === 'white_glam' || effOutfitId === 'gala') ? trimMat : shoeMat;
      engine.drawChild('cyl', _mJoint, 0, 0.016, -0.003, 0.06, 0, 0, 0.062, 0.009, 0.064, strapColMat);
      engine.drawChild('box', _mJoint, side * 0.032, 0.016, -0.003, 0, 0, 0, 0.006, 0.012, 0.012, goldMat);
      if (side < 0) handles.footL = matPos(_mJoint);
      else handles.footR = matPos(_mJoint);
    } else {
      // MASCULINE FOOTWEAR: Tailored Savile Row Oxford Dress Shoes, Rugged Chelsea/Combat Boots OR Clean Athletic Sneakers (ZERO high heels!)
      mulTRS(_mJoint, _mJoint2, 0, -0.378, 0, footPitch, 0, 0, 1.06, 1.0, 1.06);
      if (pal.boots === 'ankle') {
        engine.drawMesh(M.bootAnkle, _mJoint, shoeMat);
      }
      engine.drawMesh(M.shoe, _mJoint, shoeMat);
      const isDressOrBoot = Boolean(pal.maleSuit || pal.boots === 'ankle');
      const soleMat = isDressOrBoot
        ? { color: [0.06, 0.05, 0.05, 1], roughness: 0.42, metalness: 0.08, procTex: 6.0 }
        : { color: [0.95, 0.96, 0.98, 1], roughness: 0.45, procTex: 6.0 };
      engine.drawChild('box', _mJoint, 0, -0.110, 0.056, 0, 0, 0, 0.088, isDressOrBoot ? 0.014 : 0.018, 0.226, soleMat);
      if (isDressOrBoot) {
        // Low sturdy stacked gentleman dress-shoe heel block!
        engine.drawChild('box', _mJoint, 0, -0.112, -0.022, 0, 0, 0, 0.082, 0.022, 0.070, soleMat);
      }
      if (side < 0) handles.footL = matPos(_mJoint);
      else handles.footR = matPos(_mJoint);
    }
    // Grounded Contact AO Shadow directly underneath each heel/boot OR under knees & shins when kneeling/crawling!
    if (!isSeated && alt < 0.85) {
      if (isKneeling || isCrawling) {
        const kPos = side < 0 ? handles.kneeL : handles.kneeR;
        const fPos = side < 0 ? handles.footL : handles.footR;
        engine.drawPart('plane', (kPos[0] + fPos[0]) * 0.5, 0.023, (kPos[2] + fPos[2]) * 0.5, 0, yaw, 0, 0.24 * s, 1, 0.62 * s, {
          color: [0.01, 0.008, 0.02, 0.52 * shadowFade],
          roughness: 1.0,
          alphaMask: 1.0
        });
      } else {
        const fPos = side < 0 ? handles.footL : handles.footR;
        engine.drawPart('plane', fPos[0], 0.023, fPos[2], 0, yaw, 0, 0.26 * s, 1, 0.34 * s, {
          color: [0.01, 0.008, 0.02, 0.48 * shadowFade],
          roughness: 1.0,
          alphaMask: 1.0
        });
      }
    }
  });

  // 3. ARTICULATED ARMS WITH BUILD-ALIGNED SHOULDERS, DELTOID CAPS, SLEEVES, 5-FINGERED HANDS!
  const bothLongSleeves = Boolean(pal.longSleeves || pal.jacket || pal.sweater);
  const shX = (fem ? 0.148 : 0.194) * (0.45 + 0.55 * (buildPreset.shoulderScale || 1.0)) + (bothLongSleeves ? 0.007 : 0);
  const shY = fem ? 0.546 : 0.554;
  const uArmMesh = fem ? M.upperArmF : M.upperArmM;
  const fArmMesh = fem ? M.forearmF : M.forearmM;
  const shortSleeves = Boolean(!fem && pal.shortSleeves);
  const sleeveMat = pal.jacket
    ? ((!fem && fabTex)
      ? { color: [1, 1, 1, 1], texKey: fabTex, uvScale: [2, 2], roughness: pal.roughness ?? 0.40, metalness: pal.metalness ?? 0.08, procTex: 6.0 }
      : { color: [pal.jacket[0], pal.jacket[1], pal.jacket[2], 1], roughness: pal.roughness ?? 0.28, metalness: pal.metalness ?? 0.12, procTex: clothProcTex })
    : topMat;

  [-1, 1].forEach((side) => {
    const longSleeves = bothLongSleeves || (pal.asymmetricSleeve && side > 0);
    const uArmMat = longSleeves ? sleeveMat : pal.fishnetSleeves ? fishnetMat : skinMat;
    const fArmMat = longSleeves ? sleeveMat : (pal.operaGloves || pal.satinGloves) ? gloveMat : pal.fishnetSleeves ? fishnetMat : skinMat;
    let shPitch = side < 0 ? -stride * 0.48 : stride * 0.48;
    let shRoll = side * 0.12;
    let elPitch = -0.18 - Math.abs(stride) * 0.22;
    let handCurl = 0.30;
    let handSplay = 0.08;
    let peaceSign = false;

    if (isTableBack) {
      // Lying on back on table: left arm draped seductively above/behind head, right hand resting near curved waist!
      shPitch = side < 0 ? -2.42 : 0.12;
      shRoll = side < 0 ? -0.36 : 0.30;
      elPitch = side < 0 ? -0.92 : -0.45;
      handCurl = 0.14;
    } else if (isTableFront) {
      // Lying on stomach/front on table: propped gracefully on both elbows/forearms cleanly outside ribs!
      shPitch = -0.96;
      shRoll = side * 0.28;
      elPitch = -1.20;
      handCurl = 0.16;
    } else if (isTableSide || pose === 'couch_recline') {
      // Sideways recline: lower arm propped smoothly on elbow, upper hand resting alluringly along hip!
      shPitch = side < 0 ? -0.24 : -0.14;
      shRoll = side < 0 ? -0.86 : 0.32;
      elPitch = side < 0 ? -1.32 : -0.72;
      handCurl = 0.16;
    } else if (isTableLean) {
      // Leaning forward over marble studio table: both elbows/forearms planted comfortably across tabletop!
      shPitch = -1.26;
      shRoll = side * 0.20;
      elPitch = -0.72;
      handCurl = 0.12;
    } else if (isBendOver) {
      // Classic bend-over glamour pose: hands resting softly along knees/thighs!
      shPitch = -0.98;
      shRoll = side * 0.10;
      elPitch = -0.24;
      handCurl = 0.14;
    } else if (pose === 'glamour_arch' || pose === 'runway_arch') {
      // Magazine cover S-curve: right hand poised softly behind hair/crown, left hand on slender waist!
      shPitch = side > 0 ? -2.22 : -0.24;
      shRoll = side > 0 ? 0.78 : -0.58;
      elPitch = side > 0 ? -1.68 : -1.20;
      handCurl = 0.15;
    } else if (pose === 'over_shoulder') {
      // Iconic editorial over-the-shoulder glance: left hand on hip, right arm gracefully trailing!
      shPitch = side < 0 ? -0.22 : 0.12;
      shRoll = side < 0 ? -0.56 : 0.22;
      elPitch = side < 0 ? -1.18 : -0.28;
      handCurl = 0.18;
    } else if (isSeated) {
      if (pose === 'diva_lounge') {
        // Hollywood starlet sofa lounge: left arm draped along backrest, right hand resting gracefully at hip/lap!
        shPitch = side < 0 ? -0.68 : -0.32;
        shRoll = side < 0 ? -1.04 : 0.32;
        elPitch = side < 0 ? -0.64 : -0.88;
        handCurl = 0.16;
      } else if (pose === 'stool_pose') {
        // Editorial casting stool: left hand on cinched waist, right hand resting smoothly on crossed knee!
        shPitch = side < 0 ? -0.24 : -0.46;
        shRoll = side < 0 ? -0.54 : 0.16;
        elPitch = side < 0 ? -1.14 : -0.58;
        handCurl = 0.16;
      } else if (pose === 'couch_lounge') {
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
    } else if (isCrawling) {
      // Grounded all-fours arms reaching straight down to palms on rug, animated with alternating crawl gait!
      shPitch = -1.36 + side * crawlStep * 0.28;
      shRoll = side * 0.06;
      elPitch = -0.06 - Math.max(0, side * crawlStep) * 0.24;
      handCurl = 0.04;
      handSplay = 0.10;
    } else if (isKneeling) {
      if (pose === 'kneel_hands_head') {
        // High-fashion Vogue glamour kneeling poise: both elbows gracefully flared, hands poised lightly behind hair!
        shPitch = -2.26;
        shRoll = side * 0.86;
        elPitch = -1.78;
        handCurl = 0.12;
      } else if (pose === 'throne_kneel') {
        // Classy Royal Kneel Presentation: arms gracefully clasped behind small of back, chest arched forward!
        shPitch = 0.44;
        shRoll = side * 0.20;
        elPitch = -0.96;
        handCurl = 0.24;
      } else {
        // Poised graceful kneeling hands resting softly along thighs / slender waist!
        shPitch = -0.22;
        shRoll = side * (emotion === 'submissive' ? 0.08 : 0.18);
        elPitch = emotion === 'submissive' ? -0.62 : -0.42;
        handCurl = 0.18;
      }
    } else if (pose === 'silken_poise') {
      // Classy Silk-Ribbon Hands-Behind-Back Runway Arch!
      shPitch = 0.42;
      shRoll = side * 0.18;
      elPitch = -0.98;
      handCurl = 0.26;
    } else if (pose === 'goth_dramatic') {
      // Dramatic Gothic Runway Pose: one arm sweeping dramatically high, other hand resting on hip!
      shPitch = side > 0 ? -2.05 : -0.18;
      shRoll = side > 0 ? 0.62 : -0.56;
      elPitch = side > 0 ? -0.92 : -1.14;
      handCurl = 0.12;
      handSplay = 0.16;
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
      // Hands clasped gracefully in front of chest (positive outward shoulder roll prevents arm-through-bust clipping!)
      shPitch = -0.68;
      shRoll = side * 0.08;
      elPitch = -1.06;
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

    // Apply direct 3D grab-and-drag + live spring-damper ragdoll offsets!
    if (side < 0) {
      shPitch += (dp.armLPitch || 0) + (rg.armLPitch || 0);
      shRoll += (dp.armLRoll || 0) + (rg.armLRoll || 0);
      elPitch += (dp.elbowL || 0) + (rg.elbowL || 0);
    } else {
      shPitch += (dp.armRPitch || 0) + (rg.armRPitch || 0);
      shRoll += (dp.armRRoll || 0) + (rg.armRRoll || 0);
      elPitch += (dp.elbowR || 0) + (rg.elbowR || 0);
    }

    // Smooth clavicle-to-deltoid inner bridge tucked subtly inside torso socket (smaller than outer upperArm hemisphere so ZERO sawtooth Z-fighting!)
    const shCapOffX = shX - (fem ? 0.014 : 0.018);
    const shCapOffY = shY - 0.002;
    mulTRS(_mJoint, _mTorso, side * shX, shY, 0, 0, 0, 0, 1, 1, 1);
    if (side < 0) handles.shoulderL = matPos(_mJoint);
    else handles.shoulderR = matPos(_mJoint);
    const shMat = shortSleeves ? topMat : uArmMat;
    engine.drawChild('sphereHi', _mTorso, side * shCapOffX, shCapOffY, 0, 0, 0, 0, fem ? (longSleeves ? 0.086 : 0.082) : (longSleeves ? 0.112 : 0.108), fem ? (longSleeves ? 0.082 : 0.078) : (longSleeves ? 0.108 : 0.104), fem ? (longSleeves ? 0.086 : 0.082) : (longSleeves ? 0.110 : 0.106), shMat);

    mulTRS(_mJoint, _mTorso, side * shX, shY, 0, shPitch, 0, shRoll, 1, 1, 1);
    engine.drawMesh(uArmMesh, _mJoint, uArmMat);
    if (shortSleeves && !longSleeves) {
      // Crisp masculine short-sleeve athletic muscle-fit tee upper sleeve wrapping upper biceps!
      engine.drawChild('cyl', _mJoint, 0, -0.068, 0, 0, 0, 0, 0.126, 0.136, 0.128, topMat);
    }
    const elbowLen = fem ? -0.268 : -0.296;
    // Seamless concentric ball-socket elbow: upperArm bottom hemisphere (r=0.036/0.045) smoothly cups forearm top hemisphere (r=0.0345/0.0435)
    // with ZERO Z-fighting speckles! Only render cuff cap when forearm wears a different material (e.g. opera gloves)!
    if (uArmMat !== fArmMat) {
      const cuffDia = fem ? 0.074 : 0.092;
      engine.drawChild('sphereHi', _mJoint, 0, elbowLen, 0, 0, 0, 0, cuffDia, cuffDia, cuffDia, fArmMat);
    }

    mulTRS(_mJoint2, _mJoint, 0, elbowLen, 0, elPitch, 0, 0, 1, 1, 1);
    if (side < 0) handles.elbowL = matPos(_mJoint2);
    else handles.elbowR = matPos(_mJoint2);
    engine.drawMesh(fArmMesh, _mJoint2, fArmMat);

    // Crisp White Dress Shirt Cuffs + Luxury Steel/Gold Chronograph Wristwatch OR Leather Wrist Cuff for Men!
    if (!fem) {
      if (pal.maleSuit && pal.shirtCollar) {
        const cuffCol = { color: [pal.top[0], pal.top[1], pal.top[2], 1], roughness: 0.45, procTex: 6.0 };
        engine.drawChild('cyl', _mJoint2, 0, -0.246, 0, 0, 0, 0, 0.078, 0.026, 0.078, cuffCol);
        engine.drawChild('sphere', _mJoint2, side * 0.041, -0.246, 0, 0, 0, 0, 0.008, 0.008, 0.008, effectiveAcc === 'classic_tie_bar' ? goldMat : silverMat);
      }
      if (side < 0 && effectiveAcc !== 'minimal') {
        if (effectiveAcc === 'leather_cuff') {
          engine.drawChild('cyl', _mJoint2, 0, -0.228, 0, 0, 0, 0, 0.076, 0.036, 0.076, leatherBlkMat);
          engine.drawChild('box', _mJoint2, 0, -0.228, 0.040, 0, 0, 0, 0.018, 0.018, 0.008, silverMat);
        } else {
          // Polished Luxury Gentleman Chronograph Watch (Steel/Gold Band + Deep Midnight Dial!)
          const wBandMat = effectiveAcc === 'classic_tie_bar' ? goldMat : silverMat;
          engine.drawChild('cyl', _mJoint2, 0, -0.236, 0, 0, 0, 0, 0.074, 0.020, 0.074, wBandMat);
          engine.drawChild('cyl', _mJoint2, 0, -0.236, 0.036, Math.PI * 0.5, 0, 0, 0.034, 0.010, 0.034, wBandMat);
          engine.drawChild('cyl', _mJoint2, 0, -0.236, 0.040, Math.PI * 0.5, 0, 0, 0.027, 0.004, 0.027, { color: [0.06, 0.09, 0.18, 1], roughness: 0.08, metalness: 0.45, procTex: 6.0 });
        }
      }
    } else if (pal.furCuffs) {
      for (let fi = 0; fi < 6; fi++) {
        const fa = (fi / 6) * Math.PI * 2;
        engine.drawChild('sphereHi', _mJoint2, Math.cos(fa) * 0.038, -0.055 - (fi % 2) * 0.025, Math.sin(fa) * 0.038, 0, 0, 0, 0.095, 0.115, 0.095, furMat);
      }
      engine.drawChild('cyl', _mJoint2, 0, -0.228, 0, 0, 0, 0, 0.056, 0.022, 0.056, diamondMat);
    } else if (fem && (effectiveAcc === 'studded_choker' || effectiveAcc === 'heart_choker' || effectiveAcc === 'y2k_bunny' || effectiveAcc === 'classy_bondage' || effectiveAcc === 'goth_emo_pack' || effectiveAcc === 'cosplay_neko' || pal.shibariSilk)) {
      const cuffMat = effectiveAcc === 'y2k_bunny' || effectiveAcc === 'cosplay_neko' ? pinkGlamMat : (effectiveAcc === 'classy_bondage' || pal.shibariSilk) ? silkRopeMat : leatherBlkMat;
      engine.drawChild('cyl', _mJoint2, 0, -0.224, 0, 0, 0, 0, 0.058, 0.034, 0.056, cuffMat);
      engine.drawChild('cyl', _mJoint2, 0, -0.224, 0, 0, 0, 0, 0.060, 0.008, 0.058, (effectiveAcc === 'classy_bondage' || pal.shibariSilk) ? goldMat : silverMat);
    } else if (side < 0 && effectiveAcc !== 'minimal') {
      // Sparkling diamond tennis bracelet / luxury gold watch on left wrist!
      engine.drawChild('cyl', _mJoint2, 0, -0.232, 0, 0, 0, 0, fem ? 0.054 : 0.068, 0.018, fem ? 0.052 : 0.066, effectiveAcc === 'diamond_collar' ? diamondMat : effectiveAcc === 'gold_goddess' ? goldMat : trimMat);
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
    if (isCrawling && alt < 0.45) {
      engine.drawPart('plane', handWorld[0], 0.023, handWorld[2], 0, yaw, 0, 0.22 * s, 1, 0.24 * s, {
        color: [0.01, 0.008, 0.02, 0.44 * shadowFade],
        roughness: 1.0,
        alphaMask: 1.0
      });
    }
  });

  // 4. NECK + PHOTOREALISTIC 52×60 HEAD + FLESH EYELIDS + 9 EMOTIONS + PROPORTIONAL LIPS & LIP-SYNC!
  engine.drawMesh(fem ? M.neck : M.neckM, _mNeck, skinMat);

  const emoHeadTilt = (isTableSide ? -0.92 : pose === 'couch_recline' ? -0.78 : emotion === 'submissive' ? 0.16 : emotion === 'pleading' ? 0.08 : emotion === 'bliss_closed' ? 0.12 : emotion === 'playful_tongue' ? -0.14 : emotion === 'alluring' ? -0.11 : emotion === 'shy' ? 0.14 : emotion === 'flirty' ? -0.10 : emotion === 'sad' ? 0.06 : 0) + (dp.neckRoll || 0) + (rg.headRoll || 0);
  const emoHeadPitch = isCrawling
    ? -1.42
    : isTableLean
      ? -1.18
      : isBendOver
        ? -0.96
        : isTableFront
          ? -0.98
          : isTableBack
            ? 0.20
            : (emotion === 'upward_awe' ? -0.26 : emotion === 'bliss_closed' ? 0.22 : emotion === 'pleading' ? 0.06 : emotion === 'submissive' ? 0.14 : emotion === 'alluring' ? 0.08 : emotion === 'sad' ? 0.12 : emotion === 'shy' ? 0.08 : emotion === 'confident' ? -0.06 : (isKneeling ? -0.14 : 0));
  const headNod = (speaking ? Math.sin(time * 9.0) * 0.044 : Math.sin(time * 1.3) * 0.018) + emoHeadPitch + (dp.headPitch || 0) + (dp.chinPitch || 0) + (dp.neckPitch || 0) + (rg.headPitch || 0);
  const headTurn = (pose === 'over_shoulder' ? 0.64 : isTableBack ? -0.46 : isTableFront ? -0.42 : pose === 'spotlight' ? -0.10 : Math.sin(time * 0.8 + (profile.charId.length || 0)) * 0.060 * persSway) + (dp.headYaw || 0) + (dp.chinYaw || 0) + (rg.headYaw || 0);
  mulTRS(_mHead, _mTorso, 0, 0.780, 0.008, headNod, headTurn, emoHeadTilt, 1, 1, 1);
  handles.head = matPos(_mHead);
  mulTRS(_mJoint, _mHead, 0, -0.090, 0.084, 0, 0, 0, 1, 1, 1);
  handles.chin = matPos(_mJoint);

  const headMesh = getHeritageHeadMesh(engine, M, fem, profile.heritageId, profile.morph, profile.charId);
  const headRough = !fem
    ? Math.min(0.70, effSkinRough + 0.08)
    : Math.max(0.28, Math.min(0.68, effSkinRough + (makeupMode === 'full_glam' ? -0.02 : makeupMode === 'natural_model' ? 0.06 : 0.02)));
  engine.drawMesh(headMesh, _mHead, {
    color: [1, 1, 1, 1],
    texKey: profile.faceTexKey,
    uvScale: [1, 1],
    roughness: headRough,
    metalness: 0.0,
    procTex: 5.0
  });

  // 4A. MATHEMATICALLY UNIFIED SINGLE-FRAME METAHUMAN ALMOND EYES (BIGGER EXPRESSIVE MODEL EYES — ZERO STACKED EYES!)
  // Eyeball (R=0.0159), Flesh Upper Lid (R=0.01665), Unified Lashline Ribbon (R=0.01715) & Flesh Lower Lid (R=0.01655)
  // share the EXACT SAME center pivot & corner vertices, seated naturally inside sculpted orbital sockets!
  const eyeX = fem ? 0.0352 : 0.0370;
  const eyeY = 0.004;
  const eyeZ = fem ? 0.0764 : 0.0808;
  const blinkPhase = (time + (profile.charId.length || 1) * 0.7) % 4.6;
  const isBlinking = blinkPhase > 4.48;
  const isWinking = emotion === 'flirty' && ((time + (profile.charId.length || 0)) % 6.2 > 5.75);
  const eyeMat = { color: [1, 1, 1, 1], texKey: profile.eyeTexKey, uvScale: [1, 1], roughness: 0.03, metalness: 0.06, emissive: 0.01, procTex: 6.0 };
  // Ultra-rich velvety carbon-black mascara (procTex 9.0 disables sky Fresnel & glare so ALL 27 lashes read crisp JET BLACK!)
  const lashMat = { color: [0.006, 0.005, 0.010, 1], roughness: 0.96, metalness: 0.0, procTex: 9.0 };
  // Velvety eyeshadow-blended 3D upper & lower eyelids synced LIVE to ALL 12 makeup styles (smokey noir, goth vamp, cyber neon, cut-crease, sunset prism, etc.!)
  const lidTint = !fem
    ? [profile.skin[0] * 0.90, profile.skin[1] * 0.85, profile.skin[2] * 0.82, 1]
    : makeupMode === 'smokey_noir'
      ? [0.10, 0.08, 0.12, 1]
      : makeupMode === 'goth_vamp'
        ? [0.16, 0.04, 0.18, 1]
        : makeupMode === 'rockstar_smudge'
          ? [0.08, 0.07, 0.10, 1]
          : makeupMode === 'cyber_neon'
            ? [0.12, 0.78, 0.92, 1]
            : makeupMode === 'drag_cut_crease'
              ? [0.88, 0.68, 0.24, 1]
              : makeupMode === 'glitter_euphoria'
                ? [0.68, 0.44, 0.86, 1]
                : makeupMode === 'geisha_kabuki'
                  ? [0.78, 0.14, 0.22, 1]
                  : makeupMode === 'sunset_prism'
                    ? [0.92, 0.36, 0.26, 1]
                    : makeupMode === 'e_girl_blush'
                      ? [0.82, 0.36, 0.56, 1]
                      : makeupMode === 'full_glam'
                        ? [profile.skin[0] * 0.84, profile.skin[1] * 0.68, profile.skin[2] * 0.69, 1]
                        : makeupMode === 'editorial'
                          ? [profile.skin[0] * 0.88, profile.skin[1] * 0.76, profile.skin[2] * 0.70, 1]
                          : [profile.skin[0] * 0.93, profile.skin[1] * 0.87, profile.skin[2] * 0.84, 1];
  const lowerLidTint = !fem
    ? [profile.skin[0] * 0.92, profile.skin[1] * 0.84, profile.skin[2] * 0.80, 1]
    : (makeupMode === 'smokey_noir' || makeupMode === 'rockstar_smudge')
      ? [profile.skin[0] * 0.38, profile.skin[1] * 0.34, profile.skin[2] * 0.38, 1]
      : makeupMode === 'goth_vamp'
        ? [profile.skin[0] * 0.42, profile.skin[1] * 0.24, profile.skin[2] * 0.44, 1]
        : makeupMode === 'sunset_prism'
          ? [0.16, 0.72, 0.76, 1]
          : makeupMode === 'cyber_neon'
            ? [0.86, 0.22, 0.72, 1]
            : [profile.skin[0] * 0.92, profile.skin[1] * 0.84, profile.skin[2] * 0.80, 1];
  const lidShimmer = (makeupMode === 'drag_cut_crease' || makeupMode === 'glitter_euphoria' || makeupMode === 'cyber_neon' || makeupMode === 'sunset_prism');
  const upperLidFleshMat = { color: lidTint, roughness: lidShimmer ? 0.22 : 0.46, metalness: lidShimmer ? 0.32 : 0.04, emissive: makeupMode === 'cyber_neon' ? 0.18 : 0.0, procTex: lidShimmer ? 6.0 : 5.0 };
  const lowerLidMat = { color: lowerLidTint, roughness: 0.46, procTex: 5.0 };
  const browMat = { color: [profile.hair[0] * 0.54, profile.hair[1] * 0.54, profile.hair[2] * 0.54, 1], roughness: 0.52, procTex: 8.0 };

  // Live facial expression overrides from Face & Mouth dock (gazeY, gazeX, eyeClose, browFurrow, blush)!
  const mc = mouthControl || {};
  const manualGazeY = Math.max(-1.0, Math.min(1.0, mc.gazeY || 0));
  const manualGazeX = Math.max(-1.0, Math.min(1.0, mc.gazeX || 0));
  const manualEyeClose = Math.max(0.0, Math.min(1.0, mc.eyeClose || 0));
  const manualBrowFurrow = Math.max(-1.0, Math.min(1.0, mc.browFurrow || 0));
  const manualBlush = Math.max(0.0, Math.min(1.0, mc.blush || 0));

  const lidPitchBase =
    emotion === 'surprised' ? -0.14 :
    emotion === 'upward_awe' ? -0.10 :
    emotion === 'bliss_closed' ? 0.58 :
    emotion === 'pleading' ? 0.04 :
    emotion === 'playful_tongue' ? 0.08 :
    emotion === 'alluring' ? 0.11 :
    emotion === 'flirty' ? 0.12 :
    emotion === 'submissive' ? 0.03 :
    emotion === 'happy' ? -0.01 :
    emotion === 'sad' ? 0.08 :
    emotion === 'angry' ? 0.13 : 0.03;
  const effLidPitch = manualEyeClose > 0.02
    ? (lidPitchBase + (0.58 - lidPitchBase) * manualEyeClose)
    : lidPitchBase;
  const forceEyesShut = emotion === 'bliss_closed' || manualEyeClose >= 0.88;
  const gazeYaw = Math.sin(time * 0.7) * 0.035 + manualGazeX * 0.34;
  const emoGazeUp =
    emotion === 'upward_awe' ? 0.48 :
    emotion === 'playful_tongue' ? 0.26 :
    (emotion === 'submissive' || emotion === 'alluring' || isCrawling || isTableLean) ? 0.10 :
    (isKneeling ? 0.08 : 0.0);
  const gazeUpRad = Math.max(-0.36, Math.min(0.56, emoGazeUp + manualGazeY * 0.48));

  const hIdEye = profile.heritageId || 'western';
  const hProf = HERITAGE_PROFILES[hIdEye] || HERITAGE_PROFILES.western;
  const hEyeStyle = profile.eyeStyle || hProf.eyeStyle || 'standard';
  const isEpiEye = hEyeStyle === 'epicanthic';
  const isLushEye = hEyeStyle === 'almond_lush';
  const isDeepEye = hEyeStyle === 'deep_almond';
  const hEyeSpacing = profile.eyeSpacing ?? hProf.eyeSpacing ?? 0.0;
  const hEyeDepth = profile.eyeDepth ?? hProf.eyeDepth ?? 0.0;
  const hEyeScale = profile.eyeScale ?? hProf.eyeScale ?? 1.0;
  const hBrowScaleY = profile.browScaleY || hProf.browScaleY || 0.90;
  const hBrowStyle = profile.browStyle || hProf.browStyle || 'standard';
  const hBrowMesh = !fem ? M.browMale : (hBrowStyle === 'arched' ? M.browArched : hBrowStyle === 'straight' ? M.browStraight : M.brow);

  [-1, 1].forEach((sd) => {
    const shut = forceEyesShut || isBlinking || (isWinking && sd > 0) || (emotion === 'playful_tongue' && sd > 0 && manualEyeClose < 0.05 && Math.abs(manualGazeY) < 0.1);
    const tiltZ = sd * (profile.eyeTiltRad || 0.025);
    const eyeYaw = sd * 0.12;
    const lidPitch = shut ? 0.58 : effLidPitch;
    // Right-hand Z roll: -sd raises inner corner / softens outer corner (pleading/vulnerable), +sd lifts outer corner (fierce/angry)!
    const lidRoll = -sd * 0.02 + tiltZ + (emotion === 'angry' ? sd * 0.09 : (emotion === 'sad' || emotion === 'submissive' || emotion === 'pleading' || emotion === 'upward_awe' || emotion === 'bliss_closed') ? -sd * 0.08 : 0);

    // 1. Realistic human-proportioned 3D eyeball (26.2mm base instead of oversized 31.8mm anime doll saucers! Clearly spaced & scaled per heritage!)
    const eyeDia = (fem ? 0.0262 : 0.0252) * hEyeScale;
    const eyeScl = (fem ? 0.83 : 0.80) * hEyeScale;
    const eyeSclX = eyeScl * (isEpiEye ? 1.09 : isDeepEye ? 1.07 : 1.0);
    const eyeSclY = eyeScl * (isEpiEye ? 0.84 : 1.0);
    const exPos = sd * (eyeX + hEyeSpacing);
    const ezPos = eyeZ + hEyeDepth;
    engine.drawChild('sphereHi', _mHead, exPos, eyeY, ezPos, 0, Math.PI * 0.5 + gazeYaw, gazeUpRad, eyeDia, shut ? 0.004 : eyeDia, eyeDia, eyeMat);

    // 2. Heritage-Authentic 3D Flesh Upper Eyelid (Epicanthic / Lush Almond / Deep-Set Almond / Standard) + Matched Lashline!
    const upFleshMesh = isEpiEye
      ? (sd < 0 ? M.upperLidFleshEpiL : M.upperLidFleshEpiR)
      : isLushEye
        ? (sd < 0 ? M.upperLidFleshLushL : M.upperLidFleshLushR)
        : isDeepEye
          ? (sd < 0 ? M.upperLidFleshDeepL : M.upperLidFleshDeepR)
          : M.upperLidFlesh;
    const upRimMesh = fem
      ? (isEpiEye ? (sd < 0 ? M.eyelidEpiL : M.eyelidEpiR) : isLushEye ? (sd < 0 ? M.eyelidLushL : M.eyelidLushR) : isDeepEye ? (sd < 0 ? M.eyelidDeepL : M.eyelidDeepR) : M.eyelid)
      : (isEpiEye ? (sd < 0 ? M.eyelidMaleEpiL : M.eyelidMaleEpiR) : M.eyelidMale);
    const upLashMesh = isEpiEye
      ? (sd < 0 ? M.lashFanEpiL : M.lashFanEpiR)
      : isLushEye
        ? (sd < 0 ? M.lashFanLushL : M.lashFanLushR)
        : isDeepEye
          ? (sd < 0 ? M.lashFanDeepL : M.lashFanDeepR)
          : (sd < 0 ? M.lashFanL : M.lashFanR);
    const loFleshMesh = isEpiEye
      ? (sd < 0 ? M.eyelidLowerEpiL : M.eyelidLowerEpiR)
      : isLushEye
        ? (sd < 0 ? M.eyelidLowerLushL : M.eyelidLowerLushR)
        : isDeepEye
          ? (sd < 0 ? M.eyelidLowerDeepL : M.eyelidLowerDeepR)
          : M.eyelidLower;
    const loLashMesh = isEpiEye
      ? (sd < 0 ? M.lowerLashEpiL : M.lowerLashEpiR)
      : (sd < 0 ? M.lowerLashL : M.lowerLashR);

    mulTRS(_mJoint, _mHead, exPos, eyeY, ezPos, lidPitch + (fem ? 0 : 0.04), eyeYaw, lidRoll, eyeSclX, eyeSclY, eyeScl);
    engine.drawMesh(upFleshMesh, _mJoint, upperLidFleshMat);
    engine.drawMesh(upRimMesh, _mJoint, fem ? lashMat : { color: [0.09, 0.07, 0.06, 1], roughness: 0.92, metalness: 0.0, procTex: 9.0 });
    if (fem) {
      engine.drawMesh(upLashMesh, _mJoint, lashMat);
    }

    // 3. Heritage-Authentic 3D Flesh Lower Eyelid Cushion + Matched Lower Lashes (female only!)
    mulTRS(_mJoint, _mHead, exPos, eyeY, ezPos, 0.0, eyeYaw, tiltZ * 0.85, eyeSclX, eyeSclY, eyeScl);
    engine.drawMesh(loFleshMesh, _mJoint, lowerLidMat);
    if (fem) {
      engine.drawMesh(loLashMesh, _mJoint, lashMat);
    }

    // 4. Sculpted Animated Eyebrow (high-arched MENA/South Asian vs straight East Asian vs bold African vs delicate Nordic!)
    let browY = fem ? (0.0230 + (hBrowStyle === 'arched' ? 0.0022 : 0)) : 0.0195;
    let browRoll = tiltZ * 0.45;
    let browPinchX = 0;
    if (emotion === 'surprised') browY += 0.0055;
    else if (emotion === 'upward_awe') { browY += 0.0044; browRoll = -sd * 0.26; browPinchX = -0.0024; }
    else if (emotion === 'pleading') { browY += 0.0028; browRoll = -sd * 0.28; browPinchX = -0.0030; }
    else if (emotion === 'bliss_closed') { browY += 0.0016; browRoll = -sd * 0.16; browPinchX = -0.0018; }
    else if (emotion === 'playful_tongue') { browY += 0.0032; browRoll = -sd * 0.10; }
    else if (emotion === 'alluring') { browY += 0.0012; browRoll = -sd * 0.03; }
    else if (emotion === 'submissive') { browY += 0.0032; browRoll = -sd * 0.20; }
    else if (emotion === 'happy') browY += 0.0020;
    else if (emotion === 'angry') { browY -= 0.0034; browRoll = sd * 0.24; browPinchX = -0.0020; }
    else if (emotion === 'sad' || emotion === 'shy') { browY += 0.0016; browRoll = -sd * 0.18; }
    else if (emotion === 'flirty' || emotion === 'confident') { browY += sd > 0 ? 0.0038 : -0.0004; browRoll = sd > 0 ? 0.09 : -0.05; }
    browRoll += -sd * manualBrowFurrow * 0.24;
    browY += manualBrowFurrow * 0.0026;
    browPinchX -= Math.abs(manualBrowFurrow) * 0.0022;

    const browScaleX = hBrowStyle === 'arched' ? 1.08 : (hBrowScaleY > 1.30 ? 1.05 : 1.0);
    mulTRS(_mJoint, _mHead, sd * (eyeX + hEyeSpacing + 0.001 + browPinchX), browY, ezPos + (fem ? 0.0155 : 0.0185), 0, sd * 0.24, browRoll, browScaleX, fem ? hBrowScaleY : Math.max(1.18, hBrowScaleY), 1.0);
    engine.drawMesh(hBrowMesh, _mJoint, browMat);
  });

  // Editorial Alt-Fashion Cheek & Chin Chains when 'chain_collar' accessory is active (inspired by Photo 8!)
  if (fem && effectiveAcc === 'chain_collar') {
    for (let fi = -6; fi <= 6; fi++) {
      const t = fi / 6;
      const fx = t * 0.072;
      const fy = -0.026 + t * t * 0.022;
      const fz = 0.095 - t * t * 0.048;
      engine.drawChild('sphere', _mHead, fx, fy, fz, 0, 0, 0, 0.0038, 0.0038, 0.0038, silverMat);
      engine.drawChild('sphere', _mHead, fx * 0.94, fy - 0.016, fz - 0.002, 0, 0, 0, 0.0034, 0.0034, 0.0034, silverMat);
    }
  }

  // Soft Luminous Rosy Cheek Blush Glow (ONLY on intense blush expressions / manual slider — seated cleanly low on cheek apple so it NEVER peeks under lower eyelids!)
  const emoBlush =
    emotion === 'bliss_closed' ? 0.82 :
    emotion === 'upward_awe' ? 0.76 :
    emotion === 'playful_tongue' ? 0.60 :
    emotion === 'submissive' ? 0.44 :
    emotion === 'shy' ? 0.40 : 0.0;
  const effBlush = Math.max(emoBlush, manualBlush);
  if (fem && effBlush > 0.36) {
    [-1, 1].forEach((sd) => {
      engine.drawChild('sphere', _mHead, sd * 0.049, -0.026, 0.068, 0, sd * 0.38, -sd * 0.12, 0.032, 0.017, 0.007, {
        color: [0.95, 0.34, 0.48, Math.min(0.46, (effBlush - 0.28) * 0.54)],
        roughness: 0.78,
        procTex: 5.0
      });
    });
  }

  // 4B. REAL CONTINUOUS CLOSED-CORNER 3D HUMAN MOUTH (MULTI-ZONE OPENING: CENTER, LEFT, RIGHT, POUT & EXTENDED TONGUE!)
  const emoMouthOpen =
    emotion === 'upward_awe' ? 0.88 :
    emotion === 'playful_tongue' ? 0.76 :
    emotion === 'bliss_closed' ? 0.62 :
    emotion === 'surprised' ? 0.54 :
    emotion === 'angry' ? 0.24 :
    emotion === 'alluring' ? 0.10 :
    emotion === 'happy' ? 0.08 :
    emotion === 'submissive' ? 0.08 :
    emotion === 'flirty' ? 0.06 :
    emotion === 'pleading' ? 0.04 : 0.02;
  const emoTongue =
    emotion === 'playful_tongue' ? 0.96 :
    emotion === 'bliss_closed' ? 0.94 :
    emotion === 'upward_awe' ? 0.78 : 0.0;
  const emoWidth =
    emotion === 'upward_awe' ? -0.34 :
    emotion === 'pleading' ? -0.22 :
    emotion === 'bliss_closed' ? -0.18 : 0.0;

  const liveLip = Math.max(0, Math.min(1, lipSync || (speaking ? (0.35 + 0.35 * Math.sin(time * 16.5) + 0.2 * Math.sin(time * 25.0)) : 0)));
  const manualCenter = Math.max(0, Math.min(1, mc.center || 0));
  const manualLeft = Math.max(-0.6, Math.min(1.0, mc.left || 0));
  const manualRight = Math.max(-0.6, Math.min(1.0, mc.right || 0));
  const manualWidth = Math.max(-0.9, Math.min(1.0, (mc.width || 0) + emoWidth));
  const manualTongue = Math.max(emoTongue, Math.max(0, Math.min(1.0, mc.tongue || 0)));

  const mouthOpen = Math.min(1.0, Math.max(emoMouthOpen, liveLip * 0.92, manualCenter, manualTongue * 0.68));
  const mouthSmile =
    (emotion === 'happy' ? 0.24 :
    emotion === 'flirty' ? 0.18 :
    emotion === 'playful_tongue' ? 0.16 :
    emotion === 'alluring' ? 0.14 :
    emotion === 'confident' ? 0.12 :
    emotion === 'submissive' ? 0.10 :
    emotion === 'shy' ? 0.08 :
    emotion === 'bliss_closed' ? -0.02 :
    emotion === 'upward_awe' ? -0.06 :
    emotion === 'angry' ? -0.14 :
    emotion === 'sad' ? -0.18 :
    emotion === 'pleading' ? -0.22 : 0.04);
  const effectiveOpenAny = Math.max(mouthOpen, Math.max(0, manualLeft) * 0.85, Math.max(0, manualRight) * 0.85, manualTongue * 0.72);
  const glamPlump = !fem ? 0.88 : makeupMode === 'full_glam' ? 1.04 : makeupMode === 'editorial' ? 1.00 : 0.96;
  const lipFull = (profile.morph?.lipFull || 1.0) * glamPlump;
  const lipEvert = fem ? (profile.lipEvert ?? hProf.lipEvert ?? 0.20) : Math.max(0, (profile.lipEvert ?? hProf.lipEvert ?? 0.15) * 0.65);
  const mouthWidth = profile.mouthWidth || hProf.mouthWidth || 1.0;
  const mouthY = -0.055 - ((profile.morph?.faceLen || 1.0) - 1.0) * 0.024;
  const mouthZ = (fem ? 0.0762 : 0.0812) + ((profile.morph?.midfaceProj || 1.0) - 1.0) * 0.028;

  // Dedicated smooth photoreal satin-gloss / latex / metallic lip shader synced to ALL 12 makeup styles!
  const lipColorEff = !fem
    ? [profile.lip[0], profile.lip[1], profile.lip[2], 1]
    : makeupMode === 'goth_vamp'
      ? [0.07, 0.02, 0.06, 1]
      : makeupMode === 'rockstar_smudge'
        ? [0.24, 0.07, 0.12, 1]
        : makeupMode === 'smokey_noir'
          ? [0.64, 0.34, 0.38, 1]
          : makeupMode === 'cyber_neon'
            ? [0.84, 0.16, 0.78, 1]
            : makeupMode === 'e_girl_blush'
              ? [0.96, 0.28, 0.52, 1]
              : makeupMode === 'drag_cut_crease'
                ? [0.72, 0.08, 0.24, 1]
                : makeupMode === 'glitter_euphoria'
                  ? [0.86, 0.38, 0.66, 1]
                  : makeupMode === 'geisha_kabuki'
                    ? [0.82, 0.06, 0.14, 1]
                    : makeupMode === 'sunset_prism'
                      ? [0.92, 0.24, 0.36, 1]
                      : [profile.lip[0], profile.lip[1], profile.lip[2], 1];
  const lipGlossRough = !fem
    ? 0.68
    : (makeupMode === 'goth_vamp' || makeupMode === 'drag_cut_crease' || makeupMode === 'glitter_euphoria' || makeupMode === 'e_girl_blush' || makeupMode === 'cyber_neon')
      ? 0.18
      : makeupMode === 'rockstar_smudge'
        ? 0.44
        : makeupMode === 'full_glam'
          ? 0.26
          : 0.34;
  const lipMat = {
    color: lipColorEff,
    roughness: lipGlossRough,
    metalness: !fem ? 0.0 : (makeupMode === 'cyber_neon' || makeupMode === 'glitter_euphoria') ? 0.14 : 0.02,
    emissive: makeupMode === 'cyber_neon' ? 0.10 : 0.0,
    procTex: 5.0
  };
  const teethMat = {
    color: [0.96, 0.94, 0.90, 1],
    texKey: 'c3d_teeth_tex',
    roughness: 0.16,
    metalness: 0.04,
    emissive: 0.04,
    procTex: 10.0
  };
  const tongueMat = {
    color: [0.92, 0.44, 0.54, 1],
    roughness: 0.14,
    metalness: 0.04,
    emissive: 0.03,
    procTex: 10.0
  };
  const cavityMat = {
    color: [0.06, 0.01, 0.02, 1],
    roughness: 0.95,
    procTex: 9.0
  };

  // Update the unified closed-corner 3D mouth mesh dynamically (heritage-scaled fullness, eversion & width!)
  const mouthGeom = buildUnifiedMouthGeom({
    openCenter: mouthOpen,
    openLeft: manualLeft,
    openRight: manualRight,
    widthPout: manualWidth,
    lipFull,
    lipEvert,
    mouthWidth,
    smile: mouthSmile,
    feminine: fem
  });
  if (engine.updateMeshPosNorm && M.mouthRing) {
    engine.updateMeshPosNorm(M.mouthRing, mouthGeom.pos, mouthGeom.norm);
  }

  const effWidthScale = (0.94 + Math.max(-0.3, Math.min(0.4, (manualWidth + mouthSmile * 0.5) * 0.22))) * Math.max(0.84, Math.min(1.22, mouthWidth));
  // Tightly conformed dark oral cavity, arched teeth & 3D tongue ONLY when mouth actually opens (tucked strictly INSIDE lip corners — ZERO black blob peeking out in side profile!)
  if (effectiveOpenAny > 0.055) {
    const effOpenVis = (effectiveOpenAny - 0.045) / 0.955;
    const openDrop = effOpenVis * 0.0215;
    const sideBiasX = (Math.max(0, manualRight) - Math.max(0, manualLeft)) * 0.0045;
    const cavH = Math.min(0.026, 0.0035 + openDrop * 0.92);
    engine.drawChild('sphere', _mHead, sideBiasX, mouthY - openDrop * 0.38, mouthZ + 0.0004, 0, 0, 0, 0.031 * effWidthScale, cavH, 0.009, cavityMat);
    mulTRS(_mJoint, _mHead, 0, mouthY + 0.0024, mouthZ - 0.0012, 0, 0, 0, 0.88 * effWidthScale, 0.84, 0.88);
    engine.drawMesh(M.teeth, _mJoint, teethMat);
    if (effectiveOpenAny > 0.22) {
      mulTRS(_mJoint, _mHead, 0, mouthY - openDrop * 0.80, mouthZ - 0.0020, 0.08, 0, 0, 0.82 * effWidthScale, 0.78, 0.84);
      engine.drawMesh(M.teeth, _mJoint, teethMat);
    }
    const tongueLift = Math.sin(time * 14.0) * 0.0018 * (speaking ? 1 : 0.2);
    if (manualTongue > 0.35 && M.tongueLong) {
      const extT = Math.min(1.0, (manualTongue - 0.35) / 0.65);
      const tScaleZ = 0.66 + extT * 0.44;
      const tScaleX = (0.98 + extT * 0.14) * Math.max(0.84, effWidthScale);
      const tPitch = 0.16 + extT * 0.20;
      const tFwd = 0.001 + extT * 0.006;
      mulTRS(_mJoint, _mHead, sideBiasX * 0.65, mouthY - openDrop * 0.46 + tongueLift, mouthZ + tFwd, tPitch, 0, 0, tScaleX, 0.96, tScaleZ);
      engine.drawMesh(M.tongueLong, _mJoint, tongueMat);
    } else {
      const tongueFwd = manualTongue * 0.0145;
      const tongueDip = manualTongue * 0.0038;
      mulTRS(_mJoint, _mHead, sideBiasX * 0.7, mouthY - openDrop * 0.50 + tongueLift - tongueDip, mouthZ + 0.0006 + tongueFwd, 0.14 + manualTongue * 0.28, 0, 0, 0.88 * effWidthScale, 0.92, 0.96 + manualTongue * 0.35);
      engine.drawMesh(M.tongue, _mJoint, tongueMat);
    }
  }

  // Draw the single continuous closed-corner anatomical 3D mouth seated flush into the facial contours!
  mulTRS(_mJoint, _mHead, 0, mouthY, mouthZ, 0, 0, 0, 1.0, 1.0, 1.0);
  engine.drawMesh(M.mouthRing, _mJoint, lipMat);

  // Sculpted 3D Ears + Statement Glam Hoop Earrings / Double Silver Hoops / Sculpted Gold Drops!
  [-1, 1].forEach((sd) => {
    engine.drawChild('sphere', _mHead, sd * 0.089, -0.004, -0.006, 0, 0, -sd * 0.14, 0.023, 0.052, 0.032, skinMat);
    if (fem && effectiveAcc !== 'minimal') {
      const hoopMat = effectiveAcc === 'gold_goddess'
        ? goldMat
        : (effectiveAcc === 'studded_choker' || effectiveAcc === 'heart_choker')
          ? silverMat
          : effectiveAcc === 'diamond_collar'
            ? diamondMat
            : trimMat;
      if (pal.hoops !== false || effectiveAcc !== 'auto') {
        mulTRS(_mJoint, _mHead, sd * 0.095, -0.044, -0.002, 0, sd * 0.25, -sd * 0.08, 1.06, 1.12, 1.06);
        engine.drawMesh(M.hoop, _mJoint, hoopMat);
        if (effectiveAcc === 'studded_choker' || effectiveAcc === 'heart_choker') {
          // Chic double alt-model silver hoop!
          mulTRS(_mJoint, _mHead, sd * 0.095, -0.034, -0.012, 0, sd * 0.28, -sd * 0.08, 0.62, 0.62, 0.62);
          engine.drawMesh(M.hoop, _mJoint, silverMat);
        }
      } else {
        engine.drawChild('sphere', _mHead, sd * 0.092, -0.034, -0.002, 0, 0, 0, 0.013, 0.018, 0.013, diamondMat);
      }
    }
  });

  // REALISTIC EAR-SEATED 3D GLASSES (ROUND CIRCLE FRAMES, GOTH ROUND SHADES, CAT-EYE DESIGNER, AVIATORS & Y2K SHADES!)
  // Every pair features proper curved temple arms sweeping back to x=±0.088, y=+0.017, z=-0.008 and hooking over BOTH 3D ears!
  const glMode = effectiveAcc === 'minimal'
    ? null
    : effectiveAcc === 'round_glasses'
      ? 'wire_round'
      : effectiveAcc === 'goth_emo_pack'
        ? 'goth_round'
        : (effectiveAcc === 'gold_goddess' || effectiveAcc === 'exec_shades' || (!fem && effectiveAcc === 'leather_cuff'))
          ? 'aviator'
          : effectiveAcc === 'y2k_bunny'
            ? 'y2k_pink'
            : effectiveAcc === 'lace_choker'
              ? 'designer'
              : (pal.glassesStyle || (profile.roundGlasses ? 'wire_round' : profile.glasses ? ((hashStr(profile.charId || '') % 2 === 0) ? 'wire_round' : 'designer') : null));

  const drawEarSeatedTempleArms = (frameMat, hingeX = 0.058, hingeY = 0.012, hingeZ = 0.102) => {
    [-1, 1].forEach((sd) => {
      // Sweeping temple arm from outer lens hinge -> top of sculpted 3D ear (x=±0.088, y=+0.017, z=-0.006)!
      const earX = 0.088;
      const earY = 0.017;
      const earZ = -0.006;
      const midX = (hingeX + earX) * 0.5;
      const midY = (hingeY + earY) * 0.5;
      const midZ = (hingeZ + earZ) * 0.5;
      const dX = earX - hingeX;
      const dY = earY - hingeY;
      const dZ = hingeZ - earZ;
      const len = Math.hypot(dX, dY, dZ);
      const yawArm = -sd * Math.atan2(dX, dZ);
      const pitchArm = Math.atan2(dY, dZ);
      engine.drawChild('box', _mHead, sd * midX, midY, midZ, pitchArm, yawArm, 0, 0.0038, 0.0042, len, frameMat);
      // Curved ear-hook tip tucking securely behind top/back of the ear!
      engine.drawChild('box', _mHead, sd * (earX + 0.002), earY - 0.014, earZ - 0.012, 0.85, 0, 0, 0.0038, 0.0042, 0.030, frameMat);
    });
  };

  if (glMode === 'wire_round' || glMode === 'goth_round') {
    const isGothShade = glMode === 'goth_round';
    const useBigRound = Boolean(profile.bigRoundGlasses) && !isGothShade;
    const rimMat = isGothShade ? silverMat : goldMat;
    const lensMat = isGothShade
      ? { color: [0.05, 0.03, 0.08, 0.88], roughness: 0.04, metalness: 0.65, procTex: 6.0 }
      : { color: [0.88, 0.96, 1.0, 0.20], roughness: 0.04, metalness: 0.20, procTex: 6.0 };
    const rCenterX = useBigRound ? 0.039 : 0.036;
    const rCenterY = useBigRound ? 0.002 : 0.005;
    const rCenterZ = useBigRound ? 0.1085 : 0.106;
    const lensDia = useBigRound ? 0.055 : 0.041;
    const rimMesh = (useBigRound && M.glassRimBig) ? M.glassRimBig : M.glassRim;
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * rCenterX, rCenterY, rCenterZ, 0, -sd * 0.10, 0, 1.0, 1.0, 1.0);
      engine.drawMesh(rimMesh, _mJoint, rimMat);
      engine.drawChild('sphere', _mHead, sd * rCenterX, rCenterY, rCenterZ, 0, -sd * 0.10, 0, lensDia, lensDia, 0.004, lensMat);
      engine.drawChild('sphere', _mHead, sd * 0.013, 0.006, 0.104, 0, 0, 0, 0.005, 0.007, 0.004, rimMat);
    });
    engine.drawChild('box', _mHead, 0, useBigRound ? 0.011 : 0.010, useBigRound ? 0.111 : 0.109, 0, 0, 0, useBigRound ? 0.024 : 0.028, 0.0034, 0.0036, rimMat);
    drawEarSeatedTempleArms(rimMat, useBigRound ? 0.066 : 0.058, useBigRound ? 0.007 : 0.008, useBigRound ? 0.104 : 0.103);
  } else if (glMode === 'aviator' || glMode === 'y2k_pink') {
    const isPink = glMode === 'y2k_pink';
    const lensMat = isPink
      ? { color: [0.98, 0.24, 0.62, 0.72], roughness: 0.04, metalness: 0.42, emissive: 0.14, procTex: 6.0 }
      : { color: [0.16, 0.10, 0.06, 0.86], roughness: 0.05, metalness: 0.72, procTex: 6.0 };
    const rimMat = isPink ? pinkGlamMat : goldMat;
    [-1, 1].forEach((sd) => {
      engine.drawChild('sphere', _mHead, sd * 0.038, 0.004, 0.106, 0, -sd * 0.12, -sd * 0.08, 0.050, 0.038, 0.007, lensMat);
      engine.drawChild('box', _mHead, sd * 0.038, 0.023, 0.108, 0, -sd * 0.12, isPink ? sd * 0.14 : 0, 0.048, 0.0045, 0.0045, rimMat);
    });
    engine.drawChild('box', _mHead, 0, 0.021, 0.110, 0, 0, 0, 0.032, 0.004, 0.0045, rimMat);
    drawEarSeatedTempleArms(rimMat, 0.061, 0.016, 0.102);
  } else if (glMode === 'designer') {
    const glFrame = { color: [0.06, 0.06, 0.09, 1], roughness: 0.10, metalness: 0.42, procTex: 6.0 };
    [-1, 1].forEach((sd) => {
      engine.drawChild('box', _mHead, sd * 0.037, 0.021, 0.107, 0, -sd * 0.12, sd * 0.14, 0.048, 0.005, 0.0055, glFrame);
      engine.drawChild('box', _mHead, sd * 0.036, -0.012, 0.106, 0, -sd * 0.12, -sd * 0.06, 0.044, 0.004, 0.005, glFrame);
      engine.drawChild('box', _mHead, sd * 0.059, 0.005, 0.102, 0, -sd * 0.12, sd * 0.08, 0.005, 0.034, 0.0055, glFrame);
      engine.drawChild('box', _mHead, sd * 0.014, 0.005, 0.109, 0, 0, 0, 0.004, 0.030, 0.005, glFrame);
    });
    engine.drawChild('box', _mHead, 0, 0.012, 0.110, 0, 0, 0, 0.028, 0.005, 0.005, glFrame);
    drawEarSeatedTempleArms(glFrame, 0.060, 0.014, 0.102);
  }

  // COSPLAY EARS, CYBER VISOR, ELVEN CIRCLET, HORNS, HALO, STEAMPUNK GOGGLES, HATS & HERITAGE HEADPIECES!
  const allowCosplayProp = effectiveAcc !== 'minimal';
  if (effectiveAcc === 'cosplay_neko') {
    const earOuterMat = { color: [profile.hair[0] * 0.65, profile.hair[1] * 0.65, profile.hair[2] * 0.70, 1], roughness: 0.48, procTex: 6.0 };
    const earInnerMat = { color: [0.98, 0.56, 0.74, 1], roughness: 0.42, procTex: 6.0 };
    engine.drawChild('cyl', _mHead, 0, 0.086, 0.012, 0.25, 0, 0, 0.194, 0.012, 0.194, leatherBlkMat);
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.068, 0.104, 0.012, 0.08, sd * 0.18, -sd * 0.34, 1.05, 1.08, 1.05);
      engine.drawMesh(M.catEar, _mJoint, earOuterMat);
      mulTRS(_mJoint, _mHead, sd * 0.068, 0.106, 0.019, 0.08, sd * 0.18, -sd * 0.34, 0.64, 0.74, 0.58);
      engine.drawMesh(M.catEar, _mJoint, earInnerMat);
    });
  } else if (effectiveAcc === 'bunny_ears' || (allowCosplayProp && pal.bunnyEarsDefault && effectiveAcc === 'auto')) {
    // Tall Sculpted VIP Satin Bunny Ears Headband!
    const bunOut = { color: [0.07, 0.07, 0.11, 1], roughness: 0.16, metalness: 0.24, procTex: 6.0 };
    const bunIn = { color: [0.98, 0.68, 0.80, 1], roughness: 0.34, procTex: 6.0 };
    engine.drawChild('cyl', _mHead, 0, 0.088, 0.012, 0.26, 0, 0, 0.196, 0.013, 0.196, bunOut);
    [-1, 1].forEach((sd) => {
      const earTilt = sd > 0 ? -0.22 : 0.18;
      const earBend = sd > 0 ? 0.14 : -0.05;
      engine.drawChild('sphereHi', _mHead, sd * 0.046, 0.206, 0.010, earBend, 0, earTilt, 0.044, 0.196, 0.018, bunOut);
      engine.drawChild('sphereHi', _mHead, sd * 0.046, 0.204, 0.017, earBend, 0, earTilt, 0.024, 0.142, 0.008, bunIn);
    });
  } else if (effectiveAcc === 'maid_frill' || (allowCosplayProp && pal.maidFrillDefault && effectiveAcc === 'auto')) {
    // Classic Akihabara Scalloped White Lace Maid Headband + Twin Satin Ribbons!
    const frillMat = { color: [0.99, 0.99, 1.0, 1], roughness: 0.44, procTex: 6.0 };
    engine.drawChild('cyl', _mHead, 0, 0.092, 0.018, 0.28, 0, 0, 0.198, 0.016, 0.198, leatherBlkMat);
    for (let mi = -6; mi <= 6; mi++) {
      const a = mi * 0.21;
      const rSc = 0.022 + Math.cos(a * 1.4) * 0.012;
      engine.drawChild('sphereHi', _mHead, Math.sin(a) * 0.104, 0.104 + Math.cos(a) * 0.032, 0.024 + Math.cos(a) * 0.044, 0, 0, 0, rSc, rSc * 1.25, 0.014, frillMat);
    }
    [-1, 1].forEach((sd) => {
      engine.drawChild('box', _mHead, sd * 0.098, 0.064, 0.010, 0.12, 0, -sd * 0.25, 0.024, 0.058, 0.008, leatherBlkMat);
    });
  } else if (effectiveAcc === 'cyber_visor' || (allowCosplayProp && pal.cyberVisorDefault && effectiveAcc === 'auto')) {
    // Glowing Neon Cyan Cyberpunk Wrap-Around Holographic Visor!
    const visorMat = { color: [0.10, 0.94, 1.0, 0.68], roughness: 0.05, metalness: 0.45, emissive: 0.55, procTex: 6.0 };
    const vFrame = { color: [0.08, 0.10, 0.16, 1], roughness: 0.16, metalness: 0.80, procTex: 6.0 };
    engine.drawChild('cyl', _mHead, 0, 0.006, 0.056, 0, 0, 0, 0.172, 0.034, 0.132, visorMat);
    engine.drawChild('box', _mHead, 0, 0.024, 0.114, 0, 0, 0, 0.128, 0.006, 0.008, vFrame);
    drawEarSeatedTempleArms(vFrame, 0.068, 0.014, 0.096);
  } else if (effectiveAcc === 'elf_circlet' || (allowCosplayProp && pal.elfCircletDefault && effectiveAcc === 'auto')) {
    // High-Fantasy Pointed Elven Ears + 18K Gold & Emerald Forehead Circlet!
    const emeraldMat = { color: [0.06, 0.82, 0.44, 1], roughness: 0.08, metalness: 0.25, emissive: 0.26, procTex: 6.0 };
    [-1, 1].forEach((sd) => {
      // Sculpted delicate pointed elf ear sweeping back & upward!
      engine.drawChild('box', _mHead, sd * 0.116, 0.012, -0.018, -0.18, sd * 0.35, -sd * 0.56, 0.058, 0.016, 0.012, skinMat);
      engine.drawChild('sphere', _mHead, sd * 0.144, 0.024, -0.028, 0, 0, -sd * 0.56, 0.016, 0.010, 0.008, skinMat);
    });
    engine.drawChild('sphere', _mHead, 0, 0.062, 0.098, 0, 0, 0, 0.014, 0.020, 0.009, emeraldMat);
    for (let ei = -5; ei <= 5; ei++) {
      const a = ei * 0.25;
      engine.drawChild('sphere', _mHead, Math.sin(a) * 0.098, 0.086 + Math.cos(a) * 0.018, 0.038 + Math.cos(a) * 0.052, 0, 0, 0, 0.010, 0.012, 0.009, goldMat);
    }
  } else if (effectiveAcc === 'devil_horns') {
    // Sleek Curved Crimson-Obsidian Alt/Goth Demon Horns!
    const hornMat = { color: [0.48, 0.04, 0.12, 1], roughness: 0.12, metalness: 0.28, procTex: 6.0 };
    [-1, 1].forEach((sd) => {
      engine.drawChild('cyl', _mHead, sd * 0.056, 0.116, 0.032, -0.28, 0, -sd * 0.44, 0.024, 0.068, 0.024, hornMat);
      engine.drawChild('cyl', _mHead, sd * 0.076, 0.156, 0.014, -0.58, 0, -sd * 0.22, 0.014, 0.058, 0.014, hornMat);
      engine.drawChild('sphere', _mHead, sd * 0.082, 0.184, -0.004, 0, 0, 0, 0.010, 0.010, 0.010, hornMat);
    });
  } else if (effectiveAcc === 'angel_halo') {
    // Luminous Floating 18K Golden Angel Halo Hovering Above Crown!
    const haloMat = { color: [1.0, 0.90, 0.44, 1], roughness: 0.08, metalness: 0.72, emissive: 0.65, procTex: 6.0 };
    const haloBob = Math.sin(time * 2.6) * 0.008;
    for (let hi = 0; hi < 18; hi++) {
      const a = (hi / 18) * Math.PI * 2;
      engine.drawChild('sphere', _mHead, Math.sin(a) * 0.092, 0.205 + haloBob, Math.cos(a) * 0.092 - 0.012, 0, 0, 0, 0.014, 0.010, 0.014, haloMat);
    }
  } else if (effectiveAcc === 'steampunk_goggles' || (allowCosplayProp && pal.steampunkGogglesDefault && effectiveAcc === 'auto')) {
    // Victorian Brass & Amber Steampunk Aviator Goggles Perched on Forehead!
    const brassMat = { color: [0.84, 0.62, 0.22, 1], roughness: 0.22, metalness: 0.86, procTex: 6.0 };
    const amberLens = { color: [0.95, 0.56, 0.12, 0.82], roughness: 0.06, metalness: 0.40, emissive: 0.18, procTex: 6.0 };
    engine.drawChild('cyl', _mHead, 0, 0.078, 0.008, 0.12, 0, 0, 0.194, 0.020, 0.206, { color: [0.30, 0.14, 0.07, 1], roughness: 0.58, procTex: 6.0 });
    [-1, 1].forEach((sd) => {
      engine.drawChild('cyl', _mHead, sd * 0.038, 0.078, 0.096, Math.PI * 0.5, 0, 0, 0.048, 0.022, 0.048, brassMat);
      engine.drawChild('sphere', _mHead, sd * 0.038, 0.078, 0.106, 0, 0, 0, 0.038, 0.038, 0.008, amberLens);
    });
  } else if (allowCosplayProp && pal.valkyrieCrownDefault && effectiveAcc === 'auto') {
    // Burnished Silver Winged Valkyrie Circlet!
    for (let vi = -5; vi <= 5; vi++) {
      const a = vi * 0.24;
      const hPeak = vi === 0 ? 0.038 : Math.abs(vi) % 2 === 0 ? 0.024 : 0.014;
      engine.drawChild('box', _mHead, Math.sin(a) * 0.098, 0.096 + hPeak * 0.5, 0.036 + Math.cos(a) * 0.048, 0, a, 0, 0.011, hPeak, 0.008, silverMat);
    }
    [-1, 1].forEach((sd) => {
      engine.drawChild('box', _mHead, sd * 0.116, 0.132, 0.002, -0.20, sd * 0.32, -sd * 0.45, 0.024, 0.088, 0.008, silverMat);
    });
  } else if (effectiveAcc === 'fedora_gent') {
    const fedCol = pal.jacket ? [Math.max(0.06, pal.jacket[0] * 0.72), Math.max(0.06, pal.jacket[1] * 0.72), Math.max(0.08, pal.jacket[2] * 0.76), 1] : [0.12, 0.12, 0.16, 1];
    const fedMat = { color: fedCol, roughness: 0.62, metalness: 0.04, procTex: 6.0 };
    mulTRS(_mJoint, _mHead, 0, 0.090, -0.004, -0.06, 0, 0, 1.08, 1.05, 1.08);
    engine.drawMesh(M.maleFedora, _mJoint, fedMat);
    engine.drawChild('cyl', _mHead, 0, 0.098, -0.004, -0.06, 0, 0, 0.222, 0.022, 0.244, leatherBlkMat);
  } else if (effectiveAcc === 'country_hat' || pal.countryHatDefault) {
    const hatMat = { color: [0.46, 0.27, 0.16, 1], roughness: 0.64, metalness: 0.04, procTex: 6.0 };
    mulTRS(_mJoint, _mHead, 0, 0.086, -0.008, -0.10, 0, 0, 1.08, 1.06, 1.08);
    engine.drawMesh(M.cowboyHat, _mJoint, hatMat);
    engine.drawChild('cyl', _mHead, 0, 0.095, -0.008, -0.10, 0, 0, 0.222, 0.016, 0.244, leatherBlkMat);
    engine.drawChild('sphere', _mHead, 0, 0.098, 0.112, 0, 0, 0, 0.018, 0.018, 0.012, turquoiseMat);
  } else if (fem && effectiveAcc === 'heritage_crown') {
    const hId = profile.heritageId || 'western';
    if (SOUTH_ASIAN_HERITAGES.has(hId) || MENA_HERITAGES.has(hId)) {
      // Gold Maang Tikka forehead drop jewel + jeweled gold chain along crown!
      engine.drawChild('sphere', _mHead, 0, 0.062, 0.094, 0, 0, 0, 0.014, 0.018, 0.008, goldMat);
      engine.drawChild('sphere', _mHead, 0, 0.062, 0.098, 0, 0, 0, 0.008, 0.010, 0.006, silkRopeMat);
      for (let ti = -5; ti <= 5; ti++) {
        const a = ti * 0.24;
        engine.drawChild('sphere', _mHead, Math.sin(a) * 0.096, 0.094 + Math.cos(a) * 0.022, 0.036 + Math.cos(a) * 0.048, 0, 0, 0, 0.011, 0.011, 0.011, goldMat);
      }
    } else if (hId === 'latina' || SE_ASIAN_HERITAGES.has(hId) || hId === 'polynesian') {
      // Vibrant Tropical Floral Crown (Crimson Roses & Golden Orchids!)
      const flCols = [silkRopeMat, pinkGlamMat, goldMat];
      for (let fi = -4; fi <= 4; fi++) {
        const a = fi * 0.28;
        engine.drawChild('sphereHi', _mHead, Math.sin(a) * 0.102, 0.096 + Math.cos(a) * 0.022, 0.038 + Math.cos(a) * 0.048, 0, 0, 0, 0.024, 0.022, 0.020, flCols[Math.abs(fi) % 3]);
      }
    } else if (EAST_ASIAN_HERITAGES.has(hId)) {
      // Traditional Ornate Gold & Jade Hairpin Kanzashi with Floral Blossoms!
      engine.drawChild('cyl', _mHead, 0.056, 0.112, -0.024, 0, 0, 0.62, 0.008, 0.195, 0.008, goldMat);
      engine.drawChild('sphereHi', _mHead, 0.094, 0.132, -0.016, 0, 0, 0, 0.024, 0.024, 0.020, silkRopeMat);
      engine.drawChild('sphereHi', _mHead, 0.080, 0.118, -0.010, 0, 0, 0, 0.018, 0.018, 0.016, turquoiseMat);
    } else {
      // Regal Gold Sovereign Crown / Valkyrie Circlet!
      for (let ci = -5; ci <= 5; ci++) {
        const a = ci * 0.24;
        const hPeak = ci === 0 ? 0.034 : Math.abs(ci) % 2 === 0 ? 0.024 : 0.014;
        engine.drawChild('box', _mHead, Math.sin(a) * 0.098, 0.098 + hPeak * 0.5, 0.036 + Math.cos(a) * 0.048, 0, a, 0, 0.010, hPeak, 0.008, goldMat);
      }
    }
  }

  // 5. COMPLEX MULTI-LAYERED ANISOTROPIC 3D HAIR WITH LIVE RAGDOLL PHYSICS, STUDIO WIND & SURFACE-COLLISION BENDING!
  const headWorldPitch = torsoWorldPitch + headNod;
  const headWorldRoll = torsoWorldRoll + emoHeadTilt;
  // Convert studio wind into head-local pitch/roll swing + GPU per-vertex wind float & surface collision bending!
  const sinY = Math.sin(yaw + headTurn), cosY = Math.cos(yaw + headTurn);
  const windLocalFwd = wX * sinY + wZ * cosY;
  const windLocalRight = wX * cosY - wZ * sinY;
  const hairInertX = -(rg.vx || 0) * 0.11 + Math.cos(yaw) * (rg.hairBackRoll || 0) * 0.16;
  const hairInertZ = -(rg.vz || 0) * 0.11 - Math.sin(yaw) * (rg.hairBackRoll || 0) * 0.16;
  const hairWindVec = [wX * 1.15 + hairInertX, wY * 0.55 + Math.abs(wStr) * 0.06, wZ * 1.15 + hairInertZ, (profile.charId.length || 1) * 1.1];
  const hairGravSag = 0.055 + Math.min(0.16, Math.abs(headWorldPitch) * 0.10 + Math.abs(headWorldRoll) * 0.08);
  const hairSoftProps = {
    softWind: hairWindVec,
    softFlex: [0.54, hairGravSag, 1.0, 0.0],
    bodyCol,
    bustCol,
    studioSurf: effStudioSurf
  };
  const hairSoftBangProps = {
    softWind: hairWindVec,
    softFlex: [0.24, 0.015, 1.0, 0.0],
    bodyCol: [0, 0, 0, 0],
    bustCol: [0, 0, 0, 0],
    studioSurf: effStudioSurf
  };

  const isCoilyStyle = hairStyle === 'guinean_crown_plait' || hairStyle === 'guinean_sculpted_horns' || hairStyle === 'african_threading_spires' || hairStyle === 'high_afro_puff_tower' || hairStyle === 'bantu_knots_crown' || hairStyle === 'cornrow_updo_fountain' || hairStyle === 'fulani_beaded_braids' || hairStyle === 'vertical_mohawk_coils' || hairStyle === 'braided_crown' || hairStyle === 'curly_voluminous' || hairStyle === 'afro_puffs' || hairStyle === 'twin_braids' || hairStyle === 'box_braids_long' || hairStyle === 'dreadlocks_long' || hairStyle === 'male_afro_fade' || hairStyle === 'male_high_top_fade' || hairStyle === 'male_cornrows' || hairStyle === 'male_locs_updo' || hairStyle === 'male_dreads';
  const use4CTex = isCoilyStyle || AFRICAN_HERITAGES.has(profile.heritageId || '') || profile.heritageId === 'aboriginal_australian';
  const hairVol = profile.hairVol ?? hProf.hairVol ?? 1.0;
  const fineVol = Math.min(1.06, Math.max(0.74, hairVol));
  const hairCapMat = {
    color: [1, 1, 1, 1],
    texKey: (use4CTex && profile.hair4CTexKey) ? profile.hair4CTexKey : profile.hairTexKey,
    uvScale: use4CTex ? [4, 4] : [2, 2],
    roughness: use4CTex ? 0.90 : 0.34,
    metalness: use4CTex ? 0.0 : 0.05,
    procTex: use4CTex ? 6.0 : 8.0 // Dense matte 4C coiled texture for African/coily hair vs silky Kajiya-Kay strands for straight/wavy!
  };
  const hairMat = { ...hairCapMat, ...hairSoftProps };
  const hairHiMat = {
    color: [1, 1, 1, 1],
    texKey: (use4CTex && profile.hair4CTexKey) ? profile.hair4CTexKey : (profile.hairHiTexKey || profile.hairTexKey),
    uvScale: use4CTex ? [3, 3] : [2, 2],
    roughness: use4CTex ? 0.74 : 0.28,
    metalness: use4CTex ? 0.01 : 0.07,
    procTex: use4CTex ? 6.0 : 8.0,
    ...hairSoftProps
  };
  const hairBangMat = { ...hairCapMat, ...hairSoftBangProps };
  const hairBangHiMat = { ...hairHiMat, ...hairSoftBangProps };
  const pearlMat = { color: [0.99, 0.97, 0.94, 1], roughness: 0.10, metalness: 0.22, emissive: 0.08, procTex: 6.0 };

  // Articulated macro ragdoll + gravity + wind angles for cascading locks (while GPU shader bends colliding tips smoothly!)
  const hairSway = Math.sin(time * 2.4 + walkPhase) * (0.04 + speedRatio * 0.12) + windLocalRight * 0.28 + (rg.hairBackRoll || 0);
  const hGravPitch = Math.max(-0.95, Math.min(0.85, -headWorldPitch * 0.58 + (rg.hairBackPitch || 0) - windLocalFwd * 0.24));
  const hGravRoll = Math.max(-0.75, Math.min(0.75, -headWorldRoll * 0.56 + hairSway));
  const hSidePitch = Math.max(-0.85, Math.min(0.85, -headWorldPitch * 0.52 + (rg.hairBackPitch || 0) * 0.72 - windLocalFwd * 0.20));
  const hSideRoll = (sd) => Math.max(-0.75, Math.min(0.75, -headWorldRoll * 0.52 + windLocalRight * 0.26 + (sd < 0 ? (rg.hairSideL || 0) : (rg.hairSideR || 0))));

  // Scale hair cap dynamically to match EVERY heritage's exact skull width, length & forehead height (ZERO jagged forehead skin poking through hair!)
  const hcSx = Math.max(1.01, (profile.morph?.faceWidth || 1.0) * 1.025);
  const hcSy = Math.max(1.01, (profile.morph?.faceLen || 1.0) * (0.97 + 0.055 * (profile.morph?.foreheadH || 1.0)));
  const hcSz = 1.032;
  mulTRS(_mJoint, _mHead, 0, 0.003, 0.003, 0, 0, 0, hcSx, hcSy, hcSz);
  engine.drawMesh(M.hairCap, _mJoint, hairCapMat);

  // Delicate realistic baby-hair & dimensional highlight flyaway strands (skip straight wisps on 4C African coily/braided hair!)
  if (fem && !isCoilyStyle) {
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.082, 0.062, 0.046, -0.06 + hSidePitch * 0.35, sd * 0.44, -sd * 0.14 + hSideRoll(sd) * 0.65, 0.85, 0.92, 0.85);
      engine.drawMesh(M.hairFlyaway, _mJoint, hairHiMat);
      mulTRS(_mJoint, _mHead, sd * 0.092, 0.036, 0.018, 0.05 + hSidePitch * 0.45, sd * 0.32, sd * 0.18 + hSideRoll(sd) * 0.75, 0.72, 0.82, 0.72);
      engine.drawMesh(M.hairFlyaway, _mJoint, hairMat);
    });
  }

  // Luminous Pearl Headband ONLY when explicitly selected via 'pearl_gold_glam' (stops stamping identical headbands on every star!)
  if (fem && effectiveAcc === 'pearl_gold_glam') {
    for (let pi = -6; pi <= 6; pi++) {
      const pa = pi * 0.21;
      const px = Math.sin(pa) * 0.098;
      const py = 0.094 + Math.cos(pa) * 0.024;
      const pz = 0.036 + Math.cos(pa) * 0.048;
      const pSize = pi === 0 ? 0.016 : Math.abs(pi) <= 2 ? 0.014 : 0.011;
      engine.drawChild('sphereHi', _mHead, px, py, pz, 0, 0, 0, pSize, pSize, pSize, pearlMat);
    }
  } else if (fem && effectiveAcc === 'y2k_bunny') {
    engine.drawChild('cyl', _mHead, 0, 0.088, 0.025, 0.35, 0, 0, 0.195, 0.016, 0.195, pinkGlamMat);
    // Cute oversized glossy pink satin Y2K hair bow perched on crown!
    engine.drawChild('sphere', _mHead, -0.042, 0.122, 0.056, 0, 0.25, 0.35, 0.068, 0.042, 0.026, pinkGlamMat);
    engine.drawChild('sphere', _mHead, 0.042, 0.122, 0.056, 0, -0.25, -0.35, 0.068, 0.042, 0.026, pinkGlamMat);
    engine.drawChild('sphere', _mHead, 0, 0.118, 0.064, 0, 0, 0, 0.024, 0.024, 0.022, diamondMat);
  } else if (fem && effectiveAcc !== 'minimal' && (hairStyle === 'y2k_tiara_pony' || pal.tiara)) {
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

  if (hairStyle === 'guinean_crown_plait') {
    // 🇬🇳 AUTHENTIC GUINEAN FULANI / DJUBA UPWARD SCULPTED CREST (soaring high vertical braided crescent + gold/cowrie beads + upward side arches!)
    const coilMat = { ...hairCapMat, roughness: 0.84, metalness: 0.01, procTex: 6.0 };
    const coilHiMat = { ...hairHiMat, softFlex: null, roughness: 0.78, metalness: 0.01, procTex: 6.0 };
    // Sweeping front-to-back tall vertical crescent crest arching UPWARD above crown!
    const crestPts = [
      [0, 0.146, 0.056, 0.78], [0, 0.194, 0.044, 0.92], [0, 0.242, 0.016, 1.04],
      [0, 0.268, -0.022, 1.08], [0, 0.250, -0.064, 1.00], [0, 0.208, -0.096, 0.90],
      [0, 0.156, -0.106, 0.82]
    ];
    crestPts.forEach(([cx, cy, cz, sc], idx) => {
      mulTRS(_mJoint, _mHead, cx, cy, cz, idx * 0.45, idx * 0.7, 0, sc * 0.68, sc * 0.96, sc * 0.92);
      engine.drawMesh(M.hair4CCluster, _mJoint, idx % 2 === 0 ? coilMat : coilHiMat);
      if (idx >= 1 && idx <= 5) {
        // Gleaming traditional Guinean gold & ivory bead rings crowning the crest ridge!
        engine.drawChild('sphereHi', _mHead, 0, cy + 0.044 * sc, cz + 0.010, 0, 0, 0, 0.018, 0.018, 0.018, idx % 2 === 0 ? goldMat : pearlMat);
      }
    });
    // Sculpted flanking upward side-braid crescents soaring symmetrically upward from above each temple!
    [-1, 1].forEach((sd) => {
      for (let ti = 0; ti < 4; ti++) {
        const frac = ti / 3;
        const sx = sd * (0.088 + Math.sin(frac * Math.PI) * 0.044 - frac * 0.032);
        const sy = 0.120 + frac * 0.118;
        const sz = 0.018 - frac * 0.042;
        const sSc = 0.68 - frac * 0.14;
        mulTRS(_mJoint, _mHead, sx, sy, sz, frac * 0.5, sd * 0.6, -sd * (0.45 - frac * 0.35), sSc, sSc * 1.15, sSc);
        engine.drawMesh(M.hair4CCluster, _mJoint, ti % 2 === 0 ? coilMat : coilHiMat);
        if (ti === 1 || ti === 3) {
          engine.drawChild('cyl', _mHead, sx, sy, sz, 0.2, 0, -sd * 0.4, 0.036, 0.016, 0.036, goldMat);
        }
      }
      // Neat sleek cornrow base tracks sweeping upward along temples!
      for (let ci = 0; ci < 3; ci++) {
        engine.drawChild('cyl', _mHead, sd * (0.082 - ci * 0.016), 0.092 + ci * 0.012, 0.024 - ci * 0.028, 0.4, 0, -sd * 0.52, 0.016, 0.095, 0.016, coilMat);
      }
    });
  } else if (hairStyle === 'guinean_sculpted_horns') {
    // 🇬🇳 GUINEAN UPWARD BRAIDED HORNS / ROYAL TWIN SKYWARD ARCS (curving boldly UPWARD & outward like traditional West African braided crowns!)
    const coilMat = { ...hairCapMat, roughness: 0.84, metalness: 0.01, procTex: 6.0 };
    const coilHiMat = { ...hairHiMat, softFlex: null, roughness: 0.78, metalness: 0.01, procTex: 6.0 };
    // Central braided ridge anchoring crown
    for (let ci = -1; ci <= 2; ci++) {
      mulTRS(_mJoint, _mHead, 0, 0.142 + (1 - Math.abs(ci - 0.5)) * 0.016, 0.025 - ci * 0.038, 0.3 * ci, 0, 0, 0.72, 0.76, 0.80);
      engine.drawMesh(M.hair4CCluster, _mJoint, coilMat);
    }
    [-1, 1].forEach((sd) => {
      // Sculpted twin skyward-curving braided horn spires rising gracefully UPWARD from y=0.12 to y=0.295m!
      for (let k = 0; k <= 6; k++) {
        const t = k / 6;
        const hx = sd * (0.072 + Math.sin(t * Math.PI * 0.88) * 0.078);
        const hy = 0.122 + Math.pow(t, 0.86) * 0.175;
        const hz = -0.008 - t * 0.026 + Math.sin(t * Math.PI) * 0.024;
        const rad = (0.76 - t * 0.42);
        mulTRS(_mJoint, _mHead, hx, hy, hz, t * 0.4, sd * t * 0.8, -sd * (0.55 - t * 0.95), rad, rad * 1.18, rad);
        engine.drawMesh(M.hair4CCluster, _mJoint, k % 2 === 0 ? coilMat : coilHiMat);
        if (k === 1 || k === 3 || k === 5) {
          engine.drawChild('cyl', _mHead, hx, hy, hz, 0, 0, -sd * (0.45 - t * 0.75), 0.044 * rad + 0.012, 0.015, 0.044 * rad + 0.012, goldMat);
        }
      }
      // Subtle pearl bead accent crowning the tip of each upward horn!
      engine.drawChild('sphereHi', _mHead, sd * 0.102, 0.304, -0.034, 0, 0, 0, 0.016, 0.016, 0.016, goldMat);
    });
  } else if (hairStyle === 'african_threading_spires') {
    // 👑 WEST AFRICAN VERTICAL THREADING SPIRES (AMABARA / SUNGBO — 7 skyward-standing sculpted wrapped hair towers going straight UP!)
    const coilMat = { ...hairCapMat, roughness: 0.82, metalness: 0.02, procTex: 6.0 };
    const coilHiMat = { ...hairHiMat, softFlex: null, roughness: 0.76, metalness: 0.02, procTex: 6.0 };
    const spires = [
      [0.0, 0.118, 0.018, 0.04, 0.0, 0.195],
      [-0.056, 0.112, 0.026, -0.06, 0.28, 0.172],
      [0.056, 0.112, 0.026, -0.06, -0.28, 0.172],
      [-0.088, 0.094, -0.018, 0.10, 0.56, 0.158],
      [0.088, 0.094, -0.018, 0.10, -0.56, 0.158],
      [-0.046, 0.106, -0.064, 0.34, 0.26, 0.168],
      [0.046, 0.106, -0.064, 0.34, -0.26, 0.168]
    ];
    spires.forEach(([sx, sy, sz, rx, rz, len], si) => {
      mulTRS(_mJoint, _mHead, sx, sy, sz, rx, 0, rz, 1, 1, 1);
      // Base coil rosette + tall tapering threaded spire rising vertically UP!
      engine.drawChild('sphereHi', _mJoint, 0, 0.012, 0, 0, 0, 0, 0.048, 0.036, 0.048, coilMat);
      engine.drawChild('cyl', _mJoint, 0, len * 0.48, 0, 0, 0, 0, 0.028, len, 0.028, si % 2 === 0 ? coilMat : coilHiMat);
      engine.drawChild('sphereHi', _mJoint, 0, len * 0.98, 0, 0, 0, 0, 0.024, 0.026, 0.024, coilHiMat);
      // Gleaming gold thread wrap bands spiraling up each skyward spire!
      [0.24, 0.52, 0.80].forEach((bf, bi) => {
        engine.drawChild('cyl', _mJoint, 0, len * bf, 0, 0, 0, 0, 0.033 - bf * 0.006, 0.012, 0.033 - bf * 0.006, bi === 1 ? pearlMat : goldMat);
      });
    });
  } else if (hairStyle === 'high_afro_puff_tower') {
    // ☁️ HIGH SCULPTED NEFERTITI AFRO CROWN TOWER (majestic tall upward-rising 4C natural hair tower!)
    const coilMat = { ...hairCapMat, roughness: 0.86, metalness: 0.01, procTex: 6.0 };
    const coilHiMat = { ...hairHiMat, softFlex: null, roughness: 0.80, metalness: 0.01, procTex: 6.0 };
    // Gold satin headwrap/crown ring cinching the base cleanly upward!
    engine.drawChild('cyl', _mHead, 0, 0.128, -0.016, 0.14, 0, 0, 0.148, 0.026, 0.148, goldMat);
    const towerPuffs = [
      [0.0, 0.168, -0.012, 1.38], [0.0, 0.228, -0.018, 1.48], [0.0, 0.278, -0.022, 1.24],
      [-0.068, 0.186, 0.012, 1.12], [0.068, 0.186, 0.012, 1.12],
      [-0.074, 0.238, -0.010, 1.16], [0.074, 0.238, -0.010, 1.16],
      [-0.056, 0.274, -0.036, 1.02], [0.056, 0.274, -0.036, 1.02],
      [0.0, 0.204, 0.044, 1.08], [0.0, 0.252, 0.032, 1.04],
      [0.0, 0.198, -0.078, 1.18], [0.0, 0.246, -0.074, 1.10]
    ];
    towerPuffs.forEach(([cx, cy, cz, sc], idx) => {
      mulTRS(_mJoint, _mHead, cx, cy, cz, idx * 0.72, idx * 1.15, idx * 0.51, sc * 0.96, sc * 1.06, sc * 0.96);
      engine.drawMesh(M.hair4CCluster, _mJoint, idx % 3 === 0 ? coilHiMat : coilMat);
    });
  } else if (hairStyle === 'bantu_knots_crown') {
    // 🌀 SCULPTED 4C BANTU KNOTS (13 bold upward-spiraling knotted towers across the scalp with gold base cuffs!)
    const coilMat = { ...hairCapMat, roughness: 0.84, metalness: 0.01, procTex: 6.0 };
    const coilHiMat = { ...hairHiMat, softFlex: null, roughness: 0.78, metalness: 0.01, procTex: 6.0 };
    const knots = [
      [0.0, 0.140, 0.046, -0.35, 0],
      [-0.056, 0.132, 0.040, -0.30, 0.38], [0.056, 0.132, 0.040, -0.30, -0.38],
      [0.0, 0.154, -0.008, 0.0, 0],
      [-0.074, 0.136, -0.006, 0.0, 0.58], [0.074, 0.136, -0.006, 0.0, -0.58],
      [-0.104, 0.094, 0.008, 0.05, 1.02], [0.104, 0.094, 0.008, 0.05, -1.02],
      [0.0, 0.134, -0.068, 0.48, 0],
      [-0.066, 0.118, -0.066, 0.42, 0.52], [0.066, 0.118, -0.066, 0.42, -0.52],
      [-0.088, 0.068, -0.068, 0.52, 0.88], [0.088, 0.068, -0.068, 0.52, -0.88]
    ];
    knots.forEach(([kx, ky, kz, rx, rz], ki) => {
      mulTRS(_mJoint, _mHead, kx, ky, kz, rx, ki * 0.9, rz, 1, 1, 1);
      engine.drawChild('cyl', _mJoint, 0, 0.006, 0, 0, 0, 0, 0.036, 0.012, 0.036, goldMat);
      mulTRS(_mTmp, _mJoint, 0, 0.024, 0, 0, 0, 0, 0.58, 0.68, 0.58);
      engine.drawMesh(M.hair4CCluster, _mTmp, ki % 2 === 0 ? coilMat : coilHiMat);
      mulTRS(_mTmp, _mJoint, 0, 0.048, 0, 0, 1.2, 0, 0.40, 0.52, 0.40);
      engine.drawMesh(M.hair4CCluster, _mTmp, ki % 2 === 1 ? coilMat : coilHiMat);
    });
  } else if (hairStyle === 'cornrow_updo_fountain') {
    // ✨ BRAIDED UPDO FOUNTAIN (cornrows sweeping upward to a high gold-cuffed skyward fountain burst!)
    const coilMat = { ...hairCapMat, roughness: 0.82, metalness: 0.01, procTex: 6.0 };
    const coilHiMat = { ...hairHiMat, softFlex: null, roughness: 0.78, metalness: 0.01, procTex: 6.0 };
    for (let ci = -3; ci <= 3; ci++) {
      engine.drawChild('cyl', _mHead, ci * 0.024, 0.104 - Math.abs(ci) * 0.005, 0.036 - Math.abs(ci) * 0.008, 0.88, ci * 0.16, 0, 0.015, 0.100, 0.015, coilMat);
    }
    // Tall gleaming gold ponytail cuff perched right on crown!
    engine.drawChild('cyl', _mHead, 0, 0.156, -0.020, 0.08, 0, 0, 0.072, 0.034, 0.072, goldMat);
    // Braids springing UPWARD first then fanning gracefully outward like a royal fountain!
    for (let fi = 0; fi < 10; fi++) {
      const fa = (fi / 10) * Math.PI * 2;
      mulTRS(_mJoint, _mHead, Math.sin(fa) * 0.030, 0.186, -0.020 + Math.cos(fa) * 0.030, -0.45 * Math.cos(fa), fa, 0.45 * Math.sin(fa), 0.72, 0.82, 0.72);
      engine.drawMesh(M.hair4CCluster, _mJoint, fi % 2 === 0 ? coilMat : coilHiMat);
      mulTRS(_mJoint, _mHead, Math.sin(fa) * 0.078, 0.214, -0.020 + Math.cos(fa) * 0.078, 0.65 * Math.cos(fa) + hGravPitch * 0.55, fa, -0.65 * Math.sin(fa) + hGravRoll * 0.55, 0.68, 0.76, 0.68);
      engine.drawMesh(M.hairBraid, _mJoint, fi % 2 === 0 ? hairMat : hairHiMat);
    }
  } else if (hairStyle === 'fulani_beaded_braids') {
    // 💎 FULANI BEADED CROWN BRAIDS (elevated central braided crest rising upward + cascading beaded braids!)
    const braidMat = { ...hairMat, roughness: 0.78, metalness: 0.01, procTex: 6.0 };
    const braidHiMat = { ...hairHiMat, roughness: 0.74, metalness: 0.01, procTex: 6.0 };
    for (let ci = 0; ci < 5; ci++) {
      mulTRS(_mJoint, _mHead, 0, 0.134 + Math.sin((ci / 4) * Math.PI) * 0.044, 0.056 - ci * 0.034, 0.25 * ci, 0, 0, 0.60, 0.66, 0.66);
      engine.drawMesh(M.hair4CCluster, _mJoint, ci % 2 === 0 ? braidMat : braidHiMat);
      engine.drawChild('sphereHi', _mHead, 0, 0.162 + Math.sin((ci / 4) * Math.PI) * 0.040, 0.058 - ci * 0.034, 0, 0, 0, 0.015, 0.015, 0.015, ci % 2 === 0 ? goldMat : pearlMat);
    }
    for (let i = -4; i <= 4; i++) {
      const ang = i * 0.30;
      mulTRS(_mJoint, _mHead, Math.sin(ang) * 0.098, 0.050, -Math.cos(ang) * 0.088 - 0.004, 0.08 + hGravPitch * 0.76, ang * 0.85, hGravRoll * 0.74 + Math.sign(i) * 0.08, 0.78, 1.14, 0.78);
      engine.drawMesh(M.hairBraid, _mJoint, i % 2 === 0 ? braidMat : braidHiMat);
      engine.drawChild('sphereHi', _mJoint, 0, -0.34, 0, 0, 0, 0, 0.024, 0.024, 0.024, i % 2 === 0 ? pearlMat : goldMat);
    }
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.092, 0.052, 0.036, -0.04 + hSidePitch * 0.74, sd * 0.25, sd * 0.12 + hSideRoll(sd) * 0.82, 0.74, 1.06, 0.74);
      engine.drawMesh(M.hairBraid, _mJoint, braidMat);
      engine.drawChild('cyl', _mJoint, 0, -0.18, 0, 0, 0, 0, 0.032, 0.022, 0.032, goldMat);
      engine.drawChild('sphereHi', _mJoint, 0, -0.34, 0, 0, 0, 0, 0.025, 0.025, 0.025, pearlMat);
    });
  } else if (hairStyle === 'vertical_mohawk_coils') {
    // 🔥 COILY AFRO-HAWK UPDO (dramatic soaring front-to-back vertical 4C mohawk crest!)
    const coilMat = { ...hairCapMat, roughness: 0.84, metalness: 0.01, procTex: 6.0 };
    const coilHiMat = { ...hairHiMat, softFlex: null, roughness: 0.78, metalness: 0.01, procTex: 6.0 };
    [
      [0, 0.152, 0.068, 0.96], [0, 0.204, 0.048, 1.12], [0, 0.236, 0.002, 1.18],
      [0, 0.228, -0.048, 1.14], [0, 0.188, -0.092, 1.06], [0, 0.128, -0.114, 0.96],
      [0, 0.066, -0.112, 0.88]
    ].forEach(([cx, cy, cz, sc], idx) => {
      mulTRS(_mJoint, _mHead, cx, cy, cz, idx * 0.6, idx * 1.1, 0, sc * 0.76, sc * 1.06, sc * 0.96);
      engine.drawMesh(M.hair4CCluster, _mJoint, idx % 2 === 0 ? coilMat : coilHiMat);
    });
  } else if (hairStyle === 'french_braid_halo') {
    // 🌾 DUTCH HALO CROWN BRAID (woven sculptural braid ring encircling the crown + soft wispy tendrils!)
    for (let bi = 0; bi < 14; bi++) {
      const a = (bi / 14) * Math.PI * 2;
      mulTRS(_mJoint, _mHead, Math.sin(a) * 0.098, 0.106 + Math.cos(a) * 0.012, Math.cos(a) * 0.096 - 0.012, 0.3, a, 0.6, 0.56, 0.56, 0.56);
      engine.drawMesh(M.hairTwistedBun, _mJoint, bi % 2 === 0 ? hairCapMat : { ...hairHiMat, softFlex: null });
    }
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.086, 0.052, 0.042, -0.02 + hSidePitch * 0.70, sd * 0.40, -sd * 0.08 + hSideRoll(sd), 0.78, 0.94, 0.78);
      engine.drawMesh(M.hairSpiralShort, _mJoint, hairHiMat);
    });
  } else if (hairStyle === 'mermaid_crimped') {
    // 🧜‍♀️ EXTRA-LONG MERMAID WAVES (luxurious waist-length rippling beach-glam waves!)
    for (let i = -5; i <= 5; i++) {
      const ang = i * 0.22;
      mulTRS(_mJoint, _mHead, Math.sin(ang) * 0.104, 0.046, -Math.cos(ang) * 0.096 - 0.012, 0.10 + hGravPitch * 0.80, ang * 0.85, hGravRoll * 0.76, 1.02 * fineVol, 1.38, 0.96 * fineVol);
      engine.drawMesh(i % 2 === 0 ? M.hairSpiralLong : M.hairBlowout, _mJoint, i % 2 === 0 ? hairMat : hairHiMat);
    }
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.098, 0.056, 0.026, 0.02 + hSidePitch * 0.76, sd * 0.36, -sd * 0.06 + hSideRoll(sd), 0.94 * fineVol, 1.32, 0.90 * fineVol);
      engine.drawMesh(M.hairSpiralLong, _mJoint, hairHiMat);
    });
  } else if (hairStyle === 'double_french_braids') {
    // ⚡ BOXER DOUBLE DUTCH BRAIDS (twin raised scalp crown braids flowing into long sporty braids!)
    [-1, 1].forEach((sd) => {
      for (let ci = 0; ci < 4; ci++) {
        mulTRS(_mJoint, _mHead, sd * (0.042 + ci * 0.014), 0.126 - ci * 0.014, 0.048 - ci * 0.042, 0.4, sd * 0.3, 0, 0.48, 0.48, 0.56);
        engine.drawMesh(M.hairTwistedBun, _mJoint, ci % 2 === 0 ? hairCapMat : { ...hairHiMat, softFlex: null });
      }
      mulTRS(_mJoint, _mHead, sd * 0.088, 0.024, -0.056, 0.14 + hGravPitch * 0.78, sd * 0.16, sd * 0.12 + hSideRoll(sd) * 0.82, 1.02, 1.18, 1.02);
      engine.drawMesh(M.hairBraid, _mJoint, hairMat);
      engine.drawChild('cyl', _mJoint, 0, -0.34, 0, 0, 0, 0, 0.032, 0.020, 0.032, trimMat);
    });
  } else if (hairStyle === 'victorian_updo_curls') {
    // 🎀 ROYAL RINGLETS UPDO (high piled aristocratic curls + cascading spiral shoulder ringlets!)
    mulTRS(_mJoint, _mHead, 0, 0.164, -0.024, 0.08, 0, 0, 1.16, 1.12, 1.14);
    engine.drawMesh(M.hairTwistedBun, _mJoint, hairCapMat);
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.068, 0.146, -0.030, 0.12, sd * 0.6, -sd * 0.25, 0.78, 0.82, 0.78);
      engine.drawMesh(M.hairTwistedBun, _mJoint, { ...hairHiMat, softFlex: null });
      mulTRS(_mJoint, _mHead, sd * 0.094, 0.066, 0.022, 0.02 + hSidePitch * 0.72, sd * 0.38, sd * 0.08 + hSideRoll(sd), 1.06, 1.06, 1.06);
      engine.drawMesh(M.hairSpiralLong, _mJoint, hairHiMat);
      mulTRS(_mJoint, _mHead, sd * 0.072, 0.074, -0.068, 0.18 + hGravPitch * 0.75, sd * 0.28, sd * 0.14 + hGravRoll * 0.7, 0.96, 0.98, 0.96);
      engine.drawMesh(M.hairSpiralLong, _mJoint, hairMat);
    });
  } else if (hairStyle === 'male_high_top_fade') {
    // 💈 90s TALL FLAT-TOP / HIGH-TOP FADE (iconic sculpted tall upright 4C flat-top tower!)
    const coilMat = { ...hairCapMat, roughness: 0.88, metalness: 0.01, procTex: 6.0 };
    const coilHiMat = { ...hairHiMat, softFlex: null, roughness: 0.84, metalness: 0.01, procTex: 6.0 };
    engine.drawChild('cyl', _mHead, 0, 0.148, -0.008, 0.04, 0, 0, 0.168, 0.118, 0.178, coilMat);
    [[-0.048, 0.186, 0.032], [0.048, 0.186, 0.032], [0, 0.194, -0.016], [-0.048, 0.186, -0.048], [0.048, 0.186, -0.048]].forEach(([cx, cy, cz], idx) => {
      mulTRS(_mJoint, _mHead, cx, cy, cz, idx * 0.5, idx * 0.8, 0, 0.78, 0.52, 0.78);
      engine.drawMesh(M.hair4CCluster, _mJoint, idx % 2 === 0 ? coilMat : coilHiMat);
    });
  } else if (hairStyle === 'male_cornrows') {
    // ⚡ SLEEK SCULPTED MALE CORNROWS (crisp parallel front-to-back braided ridges hugging the skull!)
    const coilMat = { ...hairCapMat, roughness: 0.82, metalness: 0.01, procTex: 6.0 };
    for (let ci = -3; ci <= 3; ci++) {
      const cx = ci * 0.025;
      engine.drawChild('cyl', _mHead, cx, 0.106 - Math.abs(ci) * 0.008, 0.004, 1.48, ci * 0.08, 0, 0.017, 0.195, 0.017, coilMat);
      engine.drawChild('cyl', _mHead, cx * 0.94, 0.048 - Math.abs(ci) * 0.005, -0.096, 0.25, ci * 0.06, 0, 0.016, 0.095, 0.016, coilMat);
    }
  } else if (hairStyle === 'male_locs_updo') {
    // 👑 MALE PINEAPPLE LOCS UPDO (tall upward-gathered locs bursting skyward from crown!)
    const locMat = { ...hairCapMat, roughness: 0.84, metalness: 0.01, procTex: 6.0 };
    const locHiMat = { ...hairHiMat, softFlex: null, roughness: 0.80, metalness: 0.01, procTex: 6.0 };
    engine.drawChild('cyl', _mHead, 0, 0.146, -0.014, 0.08, 0, 0, 0.082, 0.028, 0.082, trimMat);
    for (let li = 0; li < 9; li++) {
      const a = (li / 9) * Math.PI * 2;
      mulTRS(_mJoint, _mHead, Math.sin(a) * 0.038, 0.184 + (li % 2) * 0.022, -0.014 + Math.cos(a) * 0.038, -0.58 * Math.cos(a), a, 0.58 * Math.sin(a), 0.72, 0.86, 0.72);
      engine.drawMesh(M.hair4CCluster, _mJoint, li % 2 === 0 ? locMat : locHiMat);
    }
  } else if (hairStyle === 'male_curtains_90s') {
    // 💫 90s CENTER-PART CURTAIN WAVES (stylish center-parted boyband / model medium curtain fringe!)
    engine.drawChild('sphereHi', _mHead, 0, 0.096, 0.004, -0.06, 0, 0, 0.194, 0.098, 0.212, hairCapMat);
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.056, 0.106, 0.072, -0.22, sd * 0.34, sd * 0.28, 0.96, 0.84, 0.86);
      engine.drawMesh(M.hairBang, _mJoint, sd > 0 ? hairBangMat : hairBangHiMat);
      mulTRS(_mJoint, _mHead, sd * 0.094, 0.056, 0.016, 0.04, sd * 0.34, -sd * 0.06, 0.80, 0.62, 0.80);
      engine.drawMesh(M.hairMed, _mJoint, hairMat);
    });
  } else if (hairStyle === 'y2k_tiara_pony') {
    // Sculpted Helical Ponytail Crown + Multi-Layer Blowout & 3D Corkscrew Spiral Curls (with live ragdoll/wind/collision!)
    mulTRS(_mJoint, _mHead, 0, 0.168, -0.026, -0.18, 0, 0, 0.92, 0.92, 0.92);
    engine.drawMesh(M.hairTwistedBun, _mJoint, hairCapMat);
    engine.drawChild('cyl', _mHead, 0, 0.140, -0.040, -0.45, 0, 0, 0.076, 0.024, 0.076, diamondMat);
    for (let pi = -2; pi <= 2; pi++) {
      mulTRS(_mJoint, _mHead, pi * 0.036, 0.188, -0.068 - Math.abs(pi) * 0.008, 0.34 + hGravPitch * 0.75 + Math.abs(hairSway) * 0.25, pi * 0.28, hGravRoll + pi * 0.18, 1.08, 1.22, 1.06);
      engine.drawMesh(pi % 2 === 0 ? M.hairBlowout : M.hairSpiralLong, _mJoint, pi % 2 === 0 ? hairMat : hairHiMat);
    }
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.118, 0.074, -0.016, 0.08 + hSidePitch * 0.7, sd * 0.30, sd * 0.14 + hSideRoll(sd), 1.02, 1.18, 1.00);
      engine.drawMesh(M.hairBlowout, _mJoint, hairMat);
      mulTRS(_mJoint, _mHead, sd * 0.104, 0.062, 0.014, 0.04 + hSidePitch * 0.7, sd * 0.40, sd * 0.12 + hSideRoll(sd), 0.95, 1.06, 0.95);
      engine.drawMesh(M.hairSpiralLong, _mJoint, hairHiMat);
      mulTRS(_mJoint, _mHead, sd * 0.064, 0.098, 0.056, -0.10, sd * 0.42, sd * 0.34, 0.78, 0.70, 0.72);
      engine.drawMesh(M.hairBang, _mJoint, hairBangMat);
    });
  } else if (hairStyle === 'french_twist') {
    // Elegant Parisian Vertical Twisted Chignon Roll + Pearl Hair Comb + Romantic Spiral Cheek Tendrils!
    mulTRS(_mJoint, _mHead, 0, 0.058, -0.108, 0.14, 0, 0, 1.12, 1.08, 1.08);
    engine.drawMesh(M.hairFrenchTwist, _mJoint, hairCapMat);
    mulTRS(_mJoint, _mHead, 0.006, 0.070, -0.114, 0.14, 0.25, 0.10, 0.92, 0.96, 0.92);
    engine.drawMesh(M.hairFrenchTwist, _mJoint, { ...hairHiMat, softFlex: null });
    for (let ci = -2; ci <= 2; ci++) {
      engine.drawChild('sphereHi', _mHead, 0.032 + ci * 0.008, 0.086 + ci * 0.014, -0.102, 0, 0, 0, 0.012, 0.012, 0.012, pearlMat);
    }
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.086, 0.050, 0.040, -0.02 + hSidePitch * 0.65, sd * 0.40, -sd * 0.08 + hSideRoll(sd), 0.82, 0.96, 0.82);
      engine.drawMesh(M.hairSpiralShort, _mJoint, hairHiMat);
      mulTRS(_mJoint, _mHead, sd * 0.050, 0.094, 0.062, -0.14, sd * 0.32, sd * 0.26, 0.76, 0.68, 0.72);
      engine.drawMesh(M.hairBang, _mJoint, hairBangMat);
    });
  } else if (hairStyle === 'hime_cut') {
    // Classic Japanese / Anime Hime Cut: Sleek Cheek-Length Side Locks + Long Straight Silky Back + Feathered Bangs!
    for (let i = -4; i <= 4; i++) {
      const ang = i * 0.24;
      mulTRS(_mJoint, _mHead, Math.sin(ang) * 0.098, 0.044, -Math.cos(ang) * 0.094 - 0.010, 0.06 + hGravPitch * 0.78, ang * 0.85, hGravRoll * 0.65, 1.04, 1.18, 0.88);
      engine.drawMesh(M.hairLong, _mJoint, i % 2 === 0 ? hairMat : hairHiMat);
    }
    [-1, 1].forEach((sd) => {
      // Signature sharp cheek-length straight Hime side locks framing jawline!
      mulTRS(_mJoint, _mHead, sd * 0.088, 0.052, 0.038, hSidePitch * 0.55, sd * 0.46, -sd * 0.04 + hSideRoll(sd) * 0.65, 0.88, 0.76, 0.78);
      engine.drawMesh(M.hairMed, _mJoint, hairMat);
      mulTRS(_mJoint, _mHead, sd * 0.096, 0.046, 0.008, 0.04 + hSidePitch * 0.75, sd * 0.34, hSideRoll(sd) * 0.80, 0.92, 1.10, 0.86);
      engine.drawMesh(M.hairFront, _mJoint, hairHiMat);
    });
    // Crisp layered hime forehead fringe sitting cleanly above brows!
    [-0.048, -0.024, 0.0, 0.024, 0.048].forEach((bx, bi) => {
      mulTRS(_mJoint, _mHead, bx, 0.104, 0.076 - Math.abs(bx) * 0.32, -0.30, bx * 3.8, 0, 0.66, 0.66, 0.66);
      engine.drawMesh(M.hairBang, _mJoint, bi % 2 === 0 ? hairBangMat : hairBangHiMat);
    });
  } else if (hairStyle === 'wolf_shag') {
    // Edgy Alt / Metal / Cosplay Layered Wolf Cut: Tousled Crown Layers + Feathered Cheek Wisps + Choppy Mullet Ends!
    for (let i = -5; i <= 5; i++) {
      const ang = i * 0.22;
      const lenScale = Math.abs(i) <= 2 ? 1.06 : 0.82;
      mulTRS(_mJoint, _mHead, Math.sin(ang) * 0.104, 0.054 + (i % 2) * 0.014, -Math.cos(ang) * 0.092 - 0.012, 0.18 + hGravPitch * 0.72, ang * 0.88, hGravRoll * 0.70 + Math.sign(i) * 0.14, 0.88, lenScale, 0.88);
      engine.drawMesh(i % 2 === 0 ? M.hairFront : M.hairWisp, _mJoint, i % 3 === 0 ? hairHiMat : hairMat);
    }
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.092, 0.060, 0.036, -0.04 + hSidePitch * 0.65, sd * 0.42, -sd * 0.14 + hSideRoll(sd) * 0.80, 0.88, 0.84, 0.82);
      engine.drawMesh(M.hairWisp, _mJoint, hairHiMat);
      mulTRS(_mJoint, _mHead, sd * 0.096, 0.032, 0.024, 0.06 + hSidePitch * 0.68, sd * 0.38, sd * 0.16 + hSideRoll(sd) * 0.82, 0.80, 0.88, 0.80);
      engine.drawMesh(M.hairSpiralShort, _mJoint, hairMat);
      mulTRS(_mJoint, _mHead, sd * 0.046, 0.104, 0.072, -0.24, sd * 0.36, sd * 0.42, 0.88, 0.78, 0.82);
      engine.drawMesh(M.hairBang, _mJoint, hairBangMat);
    });
  } else if (hairStyle === 'punk_spikes') {
    // Alt-Rock Dramatic Spiked Punk Crown + Layered Razor Side Strands (inspired by Photo 4!)
    const punkDarkMat = { color: [profile.hair[0] * 0.45, profile.hair[1] * 0.45, profile.hair[2] * 0.50, 1], texKey: profile.hairTexKey, uvScale: [2, 2], roughness: 0.30, metalness: 0.10, procTex: 6.0 };
    const punkFlowMat = { ...punkDarkMat, ...hairSoftProps };
    const spikeDirs = [
      [0.0, 0.125, 0.020, -0.25, 0.0, 0.0, 1.25],
      [-0.048, 0.118, 0.012, -0.18, 0.0, 0.45, 1.18],
      [0.048, 0.118, 0.012, -0.18, 0.0, -0.45, 1.18],
      [-0.086, 0.098, -0.012, 0.06, 0.0, 0.85, 1.12],
      [0.086, 0.098, -0.012, 0.06, 0.0, -0.85, 1.12],
      [0.0, 0.128, -0.036, 0.38, 0.0, 0.0, 1.32],
      [-0.058, 0.114, -0.052, 0.46, 0.0, 0.48, 1.22],
      [0.058, 0.114, -0.052, 0.46, 0.0, -0.48, 1.22],
      [0.0, 0.094, -0.092, 0.88, 0.0, 0.0, 1.24],
      [-0.072, 0.078, -0.082, 0.72, 0.0, 0.65, 1.15],
      [0.072, 0.078, -0.082, 0.72, 0.0, -0.65, 1.15]
    ];
    spikeDirs.forEach(([px, py, pz, rx, ry, rz, sc]) => {
      mulTRS(_mJoint, _mHead, px, py, pz, rx, ry, rz, 3.6 * sc, 5.2 * sc, 3.6 * sc);
      engine.drawMesh(M.spike, _mJoint, punkDarkMat);
    });
    for (let i = -3; i <= 3; i++) {
      const ang = i * 0.28;
      mulTRS(_mJoint, _mHead, Math.sin(ang) * 0.102, 0.048, -Math.cos(ang) * 0.092 - 0.010, 0.18 + hGravPitch * 0.75, ang * 0.85, hGravRoll * 0.75, 0.88, 1.05, 0.88);
      engine.drawMesh(M.hairLong, _mJoint, punkFlowMat);
    }
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.096, 0.056, 0.018, 0.02 + hSidePitch * 0.65, sd * 0.38, sd * 0.08 + hSideRoll(sd), 0.80, 0.96, 0.80);
      engine.drawMesh(M.hairWisp, _mJoint, punkFlowMat);
    });
  } else if (hairStyle === 'glam_blowout') {
    // Voluminous Hollywood Salon Blowout: Multi-Depth Blowout Waves + 3D Corkscrew Spiral Curls + Live Ragdoll/Wind/Collision!
    for (let i = -5; i <= 5; i++) {
      const ang = i * 0.23;
      const hx = Math.sin(ang) * 0.112;
      const hz = -Math.cos(ang) * 0.100 - 0.014;
      mulTRS(_mJoint, _mHead, hx, 0.062 - Math.abs(i) * 0.003, hz, 0.14 + hGravPitch * 0.78 + Math.abs(hairSway) * 0.22, ang * 0.85, hGravRoll * 0.72 + Math.sign(i) * 0.10, 1.06, 1.14, 1.04);
      engine.drawMesh(M.hairBlowout, _mJoint, hairMat);
      if (i % 2 === 0) {
        mulTRS(_mJoint, _mHead, hx * 1.06, 0.056, hz - 0.010, 0.18 + hGravPitch * 0.82 + Math.abs(hairSway) * 0.24, ang * 0.90, hGravRoll * 0.78, 1.05, 1.12, 1.05);
        engine.drawMesh(M.hairSpiralLong, _mJoint, hairHiMat);
      }
    }
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.122, 0.068, -0.012, 0.06 + hSidePitch * 0.76, sd * 0.30, sd * 0.16 + hSideRoll(sd), 1.06, 1.12, 1.04);
      engine.drawMesh(M.hairBlowout, _mJoint, hairMat);
      mulTRS(_mJoint, _mHead, sd * 0.102, 0.068, 0.022, 0.02 + hSidePitch * 0.78, sd * 0.44, sd * 0.10 + hSideRoll(sd), 0.96, 1.05, 0.96);
      engine.drawMesh(M.hairSpiralLong, _mJoint, hairHiMat);
      mulTRS(_mJoint, _mHead, sd * 0.064, 0.098, 0.056, -0.10, sd * 0.42, sd * 0.32, 0.80, 0.72, 0.74);
      engine.drawMesh(M.hairBang, _mJoint, hairBangMat);
    });
  } else if (hairStyle === 'long_wavy' || hairStyle === 'goth_bangs') {
    for (let i = -4; i <= 4; i++) {
      const ang = i * 0.24;
      const hx = Math.sin(ang) * (0.094 + 0.006 * fineVol);
      const hz = -Math.cos(ang) * (0.090 + 0.006 * fineVol) - 0.012;
      mulTRS(_mJoint, _mHead, hx, 0.038 - Math.abs(i) * 0.003, hz, 0.12 + hGravPitch * 0.80 + Math.abs(hairSway) * 0.22, ang * 0.85, hGravRoll * 0.75, 0.94 * fineVol, 1.08, 0.90 * fineVol);
      engine.drawMesh(M.hairLong, _mJoint, hairMat);
      if (Math.abs(i) % 2 === 1 && fineVol > 0.84) {
        mulTRS(_mJoint, _mHead, hx * 1.04, 0.036, hz - 0.008, 0.16 + hGravPitch * 0.82, ang * 0.88, hGravRoll * 0.80, 0.92 * fineVol, 1.04, 0.90 * fineVol);
        engine.drawMesh(M.hairSpiralLong, _mJoint, hairHiMat);
      }
    }
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * (0.088 + 0.005 * fineVol), 0.048, 0.022, 0.02 + hSidePitch * 0.75, sd * 0.34, -sd * 0.08 + hSideRoll(sd), 0.90 * fineVol, 1.04, 0.86 * fineVol);
      engine.drawMesh(M.hairFront, _mJoint, hairMat);
      mulTRS(_mJoint, _mHead, sd * (0.082 + 0.004 * fineVol), 0.052, 0.044, -0.02 + hSidePitch * 0.72, sd * 0.42, -sd * 0.10 + hSideRoll(sd), 0.78 * fineVol, 0.92, 0.78 * fineVol);
      engine.drawMesh(M.hairSpiralShort, _mJoint, hairHiMat);
      if (hairStyle === 'goth_bangs') {
        mulTRS(_mJoint, _mHead, sd * 0.046, 0.098, 0.070, -0.14, sd * 0.34, sd * 0.32, 0.88, 0.94, 0.84);
        engine.drawMesh(M.hairBang, _mJoint, hairBangMat);
      } else {
        // Silky side-parted curtain sweep framing temples smoothly (ZERO protruding forehead cone horns!)
        mulTRS(_mJoint, _mHead, sd * 0.060, 0.084, 0.064, -0.04, sd * 0.44, sd * 0.18, 0.82, 0.78, 0.74);
        engine.drawMesh(M.hairBang, _mJoint, hairBangMat);
      }
    });
    // Signature dainty pearl side hairclip for Hale & GraxDRE matching their 2D portraits!
    if (profile.charId === 'hale' || profile.charId === 'graxdre') {
      [0, 1, 2].forEach((pi) => {
        engine.drawChild('sphereHi', _mHead, 0.086 - pi * 0.004, 0.058 + pi * 0.011, 0.036 - pi * 0.008, 0, 0, 0, 0.011 - pi * 0.001, 0.011 - pi * 0.001, 0.010, pearlMat);
      });
    }
  } else if (hairStyle === 'high_bun') {
    // True Helical Spiral-Twisted Chignon Bun (ZERO plain spheres!) + Gold Hairpin + Flowing Ragdoll Tendrils & Flyaways!
    mulTRS(_mJoint, _mHead, 0, 0.156, -0.038, 0.12, 0, 0, 1.06, 1.02, 1.06);
    engine.drawMesh(M.hairTwistedBun, _mJoint, hairCapMat);
    mulTRS(_mJoint, _mHead, 0, 0.178, -0.040, 0.12, 0.8, 0, 0.72, 0.72, 0.72);
    engine.drawMesh(M.hairTwistedBun, _mJoint, { ...hairHiMat, softFlex: null });
    engine.drawChild('cyl', _mHead, 0, 0.118, -0.036, 0.24, 0, 0, 0.114, 0.018, 0.114, goldMat);
    engine.drawChild('cyl', _mHead, 0.042, 0.160, -0.038, 0, 0, 0.65, 0.009, 0.180, 0.009, goldMat);
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.084, 0.052, 0.042, -0.02 + hSidePitch * 0.70, sd * 0.38, -sd * 0.06 + hSideRoll(sd), 0.78, 0.92, 0.78);
      engine.drawMesh(M.hairSpiralShort, _mJoint, hairHiMat);
      mulTRS(_mJoint, _mHead, sd * 0.052, 0.094, 0.060, -0.14, sd * 0.34, sd * 0.28, 0.74, 0.66, 0.70);
      engine.drawMesh(M.hairBang, _mJoint, hairBangMat);
      mulTRS(_mJoint, _mHead, sd * 0.044, 0.015, -0.094, 0.12 + hGravPitch * 0.65, sd * 0.35, sd * 0.14 + hGravRoll * 0.7, 0.80, 0.85, 0.80);
      engine.drawMesh(M.hairFlyaway, _mJoint, hairMat);
    });
  } else if (hairStyle === 'twin_braids') {
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.088, -0.008, 0.026, -0.08 + hSidePitch * 0.78, 0, sd * 0.14 + hSideRoll(sd) * 0.85, 1.08, 1.08, 1.08);
      engine.drawMesh(M.hairBraid, _mJoint, hairMat);
      engine.drawChild('sphere', _mJoint, 0, -0.38, 0, 0, 0, 0, 0.036, 0.026, 0.036, trimMat);
      mulTRS(_mJoint, _mHead, sd * 0.052, 0.104, 0.072, -0.22, sd * 0.32, sd * 0.40, 0.80, 0.80, 0.78);
      engine.drawMesh(M.hairBang, _mJoint, hairBangMat);
    });
  } else if (hairStyle === 'ponytail') {
    engine.drawChild('cyl', _mHead, 0, 0.086, -0.104, -0.65, 0, 0, 0.064, 0.026, 0.064, trimMat);
    [-0.026, 0.0, 0.026].forEach((px, pi) => {
      mulTRS(_mJoint, _mHead, px, 0.082, -0.122, 0.42 + hGravPitch * 0.82 + Math.abs(hairSway) * 0.25, (pi - 1) * 0.22, hGravRoll + (pi - 1) * 0.08, 1.06, 1.14, 1.06);
      engine.drawMesh(M.hairLong, _mJoint, hairMat);
    });
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.084, 0.064, 0.044, -0.04 + hSidePitch * 0.70, sd * 0.40, -sd * 0.10 + hSideRoll(sd), 0.76, 0.96, 0.76);
      engine.drawMesh(M.hairWisp, _mJoint, hairMat);
      mulTRS(_mJoint, _mHead, sd * 0.046, 0.104, 0.072, -0.24, sd * 0.32, sd * 0.44, 0.80, 0.78, 0.80);
      engine.drawMesh(M.hairBang, _mJoint, hairBangMat);
    });
  } else if (hairStyle === 'twintails') {
    [-1, 1].forEach((sd) => {
      engine.drawChild('sphere', _mHead, sd * 0.108, 0.084, -0.024, 0, 0, 0, 0.046, 0.046, 0.046, trimMat);
      mulTRS(_mJoint, _mHead, sd * 0.114, 0.076, -0.028, 0.12 + hGravPitch * 0.78, sd * 0.2, sd * 0.34 + hSideRoll(sd), 1.06, 1.04, 1.06);
      engine.drawMesh(M.hairLong, _mJoint, hairMat);
      mulTRS(_mJoint, _mHead, sd * 0.116, 0.068, -0.040, 0.20 + hGravPitch * 0.82, sd * 0.32, sd * 0.44 + hSideRoll(sd), 0.84, 0.92, 0.84);
      engine.drawMesh(M.hairWisp, _mJoint, hairHiMat);
      mulTRS(_mJoint, _mHead, sd * 0.048, 0.104, 0.072, -0.24, sd * 0.30, sd * 0.42, 0.84, 0.80, 0.82);
      engine.drawMesh(M.hairBang, _mJoint, hairBangMat);
    });
  } else if (hairStyle === 'sleek_bob') {
    for (let i = -3; i <= 3; i++) {
      const ang = i * 0.32;
      mulTRS(_mJoint, _mHead, Math.sin(ang) * 0.095, 0.048, -Math.cos(ang) * 0.078 - 0.008, 0.04 + hGravPitch * 0.48, ang, hGravRoll * 0.45, 1.02, 0.98, 1.0);
      engine.drawMesh(M.hairMed, _mJoint, hairMat);
    }
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.086, 0.056, 0.032, 0.02 + hSidePitch * 0.45, sd * 0.42, -sd * 0.08 + hSideRoll(sd) * 0.55, 0.78, 0.84, 0.78);
      engine.drawMesh(M.hairMed, _mJoint, hairMat);
      mulTRS(_mJoint, _mHead, sd * 0.048, 0.106, 0.072, -0.26, sd * 0.36, sd * 0.46, 0.86, 0.76, 0.82);
      engine.drawMesh(M.hairBang, _mJoint, hairBangMat);
    });
  } else if (hairStyle === 'braided_crown') {
    // Authentic Tight 4C Coily Crown Updo + Sculpted Micro-Coil Perimeter + 18K Gold Hair Cuffs (ZERO smooth silk pastry rings!)
    const coilMat = { ...hairCapMat, roughness: 0.82, metalness: 0.01, procTex: 6.0 };
    const coilHiMat = { ...hairHiMat, softFlex: null, roughness: 0.78, metalness: 0.01, procTex: 6.0 };
    // Dense tactile 4C coily puff crown clusters perched royally on top of head!
    mulTRS(_mJoint, _mHead, 0, 0.156, -0.024, 0.10, 0, 0, 1.48, 1.24, 1.46);
    engine.drawMesh(M.hair4CCluster, _mJoint, coilMat);
    mulTRS(_mJoint, _mHead, 0, 0.186, -0.028, 0.08, 1.15, 0.3, 1.16, 1.04, 1.16);
    engine.drawMesh(M.hair4CCluster, _mJoint, coilHiMat);
    for (let bi = 0; bi < 10; bi++) {
      const a = (bi / 10) * Math.PI * 2;
      const bx = Math.sin(a) * 0.074;
      const bz = Math.cos(a) * 0.070 - 0.022;
      mulTRS(_mJoint, _mHead, bx, 0.146 + (bi % 2) * 0.018, bz, bi * 0.6, a, bi * 0.4, 0.64, 0.64, 0.64);
      engine.drawMesh(M.hair4CCluster, _mJoint, bi % 2 === 0 ? coilMat : coilHiMat);
      if (bi % 3 === 0) {
        engine.drawChild('cyl', _mHead, bx * 1.12, 0.140 + (bi % 2 === 0 ? 0.022 : 0.004), bz * 1.08 + 0.008, 0.4, a, 0.5, 0.015, 0.014, 0.015, goldMat);
      }
    }
    // Tight sculpted 4C cornrow crown tracks sweeping cleanly back from hairline!
    for (let ci = -3; ci <= 3; ci++) {
      const cx = ci * 0.022;
      engine.drawChild('cyl', _mHead, cx, 0.098 - Math.abs(ci) * 0.004, 0.044 - Math.abs(ci) * 0.006, 0.96, ci * 0.14, 0, 0.014, 0.092, 0.014, coilMat);
    }
  } else if (hairStyle === 'afro_puffs') {
    // Lush Dense Tight 4C Twin Coily Afro Puffs!
    const coilMat = { ...hairCapMat, roughness: 0.84, metalness: 0.01, procTex: 6.0 };
    const coilHiMat = { ...hairHiMat, softFlex: null, roughness: 0.80, metalness: 0.01, procTex: 6.0 };
    [-1, 1].forEach((sd) => {
      engine.drawChild('cyl', _mHead, sd * 0.096, 0.118, -0.020, 0, 0, -sd * 0.65, 0.060, 0.020, 0.060, goldMat);
      mulTRS(_mJoint, _mHead, sd * 0.142, 0.156, -0.024, 0.2, sd * 0.6, 0.3, 1.48, 1.48, 1.48);
      engine.drawMesh(M.hair4CCluster, _mJoint, coilMat);
      mulTRS(_mJoint, _mHead, sd * 0.172, 0.176, -0.010, 0.8, sd * 1.2, 0.7, 0.98, 1.02, 0.98);
      engine.drawMesh(M.hair4CCluster, _mJoint, coilHiMat);
      mulTRS(_mJoint, _mHead, sd * 0.122, 0.192, -0.048, -0.5, 0.4, -0.6, 0.94, 0.96, 0.94);
      engine.drawMesh(M.hair4CCluster, _mJoint, coilMat);
      mulTRS(_mJoint, _mHead, sd * 0.158, 0.130, -0.048, 0.6, -0.7, 0.5, 0.92, 0.92, 0.92);
      engine.drawMesh(M.hair4CCluster, _mJoint, coilHiMat);
    });
  } else if (hairStyle === 'curly_voluminous') {
    // True Dense Tight 4C Natural Coily Afro Halo (22 packed organic kinky-coily 4C clusters — unmistakably coily & voluminous!)
    const coilMat = { ...hairCapMat, roughness: 0.84, metalness: 0.01, procTex: 6.0 };
    const coilHiMat = { ...hairHiMat, softFlex: null, roughness: 0.78, metalness: 0.01, procTex: 6.0 };
    const afroClusters = [
      // Full seamless frontal hairline & high crown 4C coils (covers forehead dome cleanly!)
      [0.0, 0.136, 0.048, 0.96],
      [-0.056, 0.128, 0.044, 0.92], [0.056, 0.128, 0.044, 0.92],
      [0.0, 0.168, -0.014, 1.38],
      [-0.078, 0.156, 0.008, 1.26], [0.078, 0.156, 0.008, 1.26],
      [-0.128, 0.118, 0.018, 1.22], [0.128, 0.118, 0.018, 1.22],
      [-0.144, 0.068, 0.008, 1.18], [0.144, 0.068, 0.008, 1.18],
      [-0.136, 0.018, -0.012, 1.10], [0.136, 0.018, -0.012, 1.10],
      [-0.116, -0.022, -0.028, 0.98], [0.116, -0.022, -0.028, 0.98],
      // Outer textured 4C silhouette puffs
      [-0.048, 0.178, 0.032, 1.06], [0.048, 0.178, 0.032, 1.06],
      [-0.106, 0.146, -0.056, 1.16], [0.106, 0.146, -0.056, 1.16],
      [-0.126, 0.086, -0.068, 1.14], [0.126, 0.086, -0.068, 1.14],
      [-0.098, 0.026, -0.088, 1.08], [0.098, 0.026, -0.088, 1.08],
      // Dense back crown & nape coils
      [0.0, 0.138, -0.098, 1.28],
      [0.0, 0.074, -0.122, 1.24],
      [0.0, 0.012, -0.114, 1.10]
    ];
    afroClusters.forEach(([cx, cy, cz, sc], idx) => {
      mulTRS(_mJoint, _mHead, cx, cy, cz, idx * 0.71, idx * 1.13, idx * 0.43, sc, sc * 0.96, sc);
      engine.drawMesh(M.hair4CCluster, _mJoint, idx % 3 === 0 ? coilHiMat : coilMat);
    });
  } else if (hairStyle === 'long_straight_silky') {
    // Ultra-Sleek Pin-Straight Glossy Curtain Hair (center part, silky straight sheets — ideal for East Asian, Filipina, Indian & sleek runway looks!)
    for (let i = -4; i <= 4; i++) {
      const ang = i * 0.24;
      const hx = Math.sin(ang) * (0.092 + 0.004 * fineVol);
      const hz = -Math.cos(ang) * (0.088 + 0.004 * fineVol) - 0.010;
      mulTRS(_mJoint, _mHead, hx, 0.044, hz, 0.04 + hGravPitch * 0.78, ang * 0.85, hGravRoll * 0.65, 0.96 * fineVol, 1.24, 0.72 * fineVol);
      engine.drawMesh(M.hairLong, _mJoint, i % 2 === 0 ? hairMat : hairHiMat);
    }
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.088, 0.052, 0.022, 0.01 + hSidePitch * 0.70, sd * 0.36, -sd * 0.04 + hSideRoll(sd) * 0.75, 0.84 * fineVol, 1.18, 0.68 * fineVol);
      engine.drawMesh(M.hairFront, _mJoint, hairMat);
      mulTRS(_mJoint, _mHead, sd * 0.054, 0.088, 0.062, -0.06, sd * 0.42, sd * 0.16, 0.78, 0.74, 0.68);
      engine.drawMesh(M.hairBang, _mJoint, hairBangMat);
    });
  } else if (hairStyle === 'side_swept_hollywood') {
    // Old-Hollywood Deep Side-Part Veronica Lake Glamour Waves Cascading Dramatically Over One Shoulder!
    for (let i = -3; i <= 4; i++) {
      const ang = i * 0.26;
      const hx = Math.sin(ang) * 0.100 + 0.022;
      const hz = -Math.cos(ang) * 0.094 - 0.010;
      mulTRS(_mJoint, _mHead, hx, 0.044, hz, 0.10 + hGravPitch * 0.78, ang * 0.85 + 0.18, hGravRoll * 0.75 + 0.14, 1.02 * fineVol, 1.14, 0.98 * fineVol);
      engine.drawMesh(i % 2 === 0 ? M.hairBlowout : M.hairSpiralLong, _mJoint, i % 2 === 0 ? hairMat : hairHiMat);
    }
    // Lush dramatic cascade swept forward over her left (+X) collarbone!
    [0, 1, 2].forEach((wi) => {
      mulTRS(_mJoint, _mHead, 0.096 + wi * 0.014, 0.058 - wi * 0.012, 0.030 + wi * 0.008, 0.02 + hSidePitch * 0.75, 0.44, 0.12 + hSideRoll(1), 0.96, 1.12 - wi * 0.08, 0.94);
      engine.drawMesh(wi === 1 ? M.hairSpiralLong : M.hairBlowout, _mJoint, wi === 1 ? hairHiMat : hairMat);
    });
    // Sweeping forehead wave tucking neatly behind opposite ear!
    mulTRS(_mJoint, _mHead, 0.046, 0.098, 0.066, -0.10, 0.36, 0.42, 0.98, 0.82, 0.82);
    engine.drawMesh(M.hairBang, _mJoint, hairBangHiMat);
  } else if (hairStyle === 'half_up_half_down') {
    // Half-Up Sculpted Crown Ponytail with Satin Ribbon Bow + Flowing Layered Waves!
    mulTRS(_mJoint, _mHead, 0, 0.146, -0.042, -0.15, 0, 0, 0.86, 0.84, 0.86);
    engine.drawMesh(M.hairTwistedBun, _mJoint, hairCapMat);
    engine.drawChild('sphere', _mHead, -0.028, 0.132, -0.056, 0, 0.2, 0.3, 0.042, 0.026, 0.018, trimMat);
    engine.drawChild('sphere', _mHead, 0.028, 0.132, -0.056, 0, -0.2, -0.3, 0.042, 0.026, 0.018, trimMat);
    for (let i = -4; i <= 4; i++) {
      const ang = i * 0.24;
      mulTRS(_mJoint, _mHead, Math.sin(ang) * 0.098, 0.036, -Math.cos(ang) * 0.092 - 0.012, 0.12 + hGravPitch * 0.80, ang * 0.85, hGravRoll * 0.74, 0.96 * fineVol, 1.12, 0.92 * fineVol);
      engine.drawMesh(i % 2 === 0 ? M.hairLong : M.hairSpiralLong, _mJoint, i % 2 === 0 ? hairMat : hairHiMat);
    }
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.088, 0.050, 0.032, -0.02 + hSidePitch * 0.72, sd * 0.38, -sd * 0.08 + hSideRoll(sd), 0.84, 0.96, 0.84);
      engine.drawMesh(M.hairSpiralShort, _mJoint, hairHiMat);
    });
  } else if (hairStyle === 'space_buns') {
    // Playful Twin High Space Buns + Cascading Lower Waves (Y2K / Cyberpunk / Rave / Idol!)
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.092, 0.152, -0.018, 0.08, sd * 0.4, -sd * 0.25, 0.96, 0.96, 0.96);
      engine.drawMesh(M.hairTwistedBun, _mJoint, hairCapMat);
      engine.drawChild('cyl', _mHead, sd * 0.082, 0.120, -0.016, 0, 0, -sd * 0.55, 0.068, 0.016, 0.068, trimMat);
      mulTRS(_mJoint, _mHead, sd * 0.086, 0.052, 0.036, -0.02 + hSidePitch * 0.72, sd * 0.42, -sd * 0.08 + hSideRoll(sd), 0.82, 0.94, 0.82);
      engine.drawMesh(M.hairSpiralShort, _mJoint, hairHiMat);
      mulTRS(_mJoint, _mHead, sd * 0.048, 0.100, 0.068, -0.22, sd * 0.34, sd * 0.36, 0.78, 0.72, 0.74);
      engine.drawMesh(M.hairBang, _mJoint, hairBangMat);
    });
    for (let i = -3; i <= 3; i++) {
      const ang = i * 0.28;
      mulTRS(_mJoint, _mHead, Math.sin(ang) * 0.096, 0.030, -Math.cos(ang) * 0.090 - 0.012, 0.14 + hGravPitch * 0.78, ang * 0.85, hGravRoll * 0.74, 0.92, 1.06, 0.90);
      engine.drawMesh(M.hairLong, _mJoint, i % 2 === 0 ? hairMat : hairHiMat);
    }
  } else if (hairStyle === 'drill_twintails') {
    // Iconic Anime Ojou-Sama Giant Twin Corkscrew Drill Ringlets!
    [-1, 1].forEach((sd) => {
      engine.drawChild('sphere', _mHead, sd * 0.106, 0.086, -0.018, 0, 0, 0, 0.046, 0.046, 0.046, trimMat);
      mulTRS(_mJoint, _mHead, sd * 0.126, 0.078, -0.016, 0.08 + hGravPitch * 0.72, sd * 0.25, sd * 0.22 + hSideRoll(sd), 1.62, 1.18, 1.62);
      engine.drawMesh(M.hairSpiralLong, _mJoint, hairMat);
      mulTRS(_mJoint, _mHead, sd * 0.130, 0.074, -0.022, 0.12 + hGravPitch * 0.74, sd * 0.65, sd * 0.26 + hSideRoll(sd), 1.24, 1.12, 1.24);
      engine.drawMesh(M.hairSpiralLong, _mJoint, hairHiMat);
      mulTRS(_mJoint, _mHead, sd * 0.048, 0.104, 0.072, -0.24, sd * 0.30, sd * 0.40, 0.82, 0.78, 0.80);
      engine.drawMesh(M.hairBang, _mJoint, hairBangMat);
    });
  } else if (hairStyle === 'pixie_chic') {
    // Chic High-Fashion Editorial Pixie Crop (feathered crown volume + sleek swept side fringe!)
    engine.drawChild('sphereHi', _mHead, 0.008, 0.094, -0.004, -0.08, 0.12, -0.06, 0.194, 0.098, 0.208, hairCapMat);
    [-0.042, -0.012, 0.020, 0.048].forEach((bx, bi) => {
      mulTRS(_mJoint, _mHead, bx, 0.106, 0.072 - Math.abs(bx) * 0.28, -0.28, bx * 3.2, -0.34, 0.84, 0.72, 0.78);
      engine.drawMesh(M.hairBang, _mJoint, bi % 2 === 0 ? hairBangMat : hairBangHiMat);
    });
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.088, 0.056, 0.024, 0.04, sd * 0.38, -sd * 0.06, 0.66, 0.44, 0.66);
      engine.drawMesh(M.hairWisp, _mJoint, hairMat);
    });
  } else if (hairStyle === 'box_braids_long') {
    // Authentic Flowing African Long Box Braids (12 Sculpted 3D Braids + Cornrow Parting + Gleaming 18K Gold Cuffs!)
    const braidMat = { ...hairMat, roughness: 0.78, metalness: 0.01, procTex: 6.0 };
    const braidHiMat = { ...hairHiMat, roughness: 0.74, metalness: 0.01, procTex: 6.0 };
    for (let i = -5; i <= 5; i++) {
      const ang = i * 0.28;
      const bx = Math.sin(ang) * 0.098;
      const bz = -Math.cos(ang) * 0.088 - 0.004;
      mulTRS(_mJoint, _mHead, bx, 0.048 - Math.abs(i) * 0.003, bz, 0.08 + hGravPitch * 0.78, ang * 0.85, hGravRoll * 0.76 + Math.sign(i) * 0.08, 0.82, 1.18, 0.82);
      engine.drawMesh(M.hairBraid, _mJoint, i % 2 === 0 ? braidMat : braidHiMat);
      if (Math.abs(i) % 2 === 0) {
        engine.drawChild('cyl', _mJoint, 0, -0.22 - (Math.abs(i) % 3) * 0.05, 0, 0, 0, 0, 0.032, 0.022, 0.032, goldMat);
      }
    }
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.092, 0.048, 0.034, -0.04 + hSidePitch * 0.74, sd * 0.25, sd * 0.12 + hSideRoll(sd) * 0.82, 0.76, 1.08, 0.76);
      engine.drawMesh(M.hairBraid, _mJoint, braidMat);
      engine.drawChild('cyl', _mJoint, 0, -0.18, 0, 0, 0, 0, 0.032, 0.024, 0.032, goldMat);
      engine.drawChild('cyl', _mJoint, 0, -0.32, 0, 0, 0, 0, 0.030, 0.024, 0.030, goldMat);
    });
  } else if (hairStyle === 'dreadlocks_long' || hairStyle === 'male_dreads') {
    // Rich Matte Sculpted Locs Cascading Naturally Around Shoulders with Gold Loc Rings!
    const isMaleL = hairStyle === 'male_dreads';
    const locMat = { ...hairMat, roughness: 0.84, metalness: 0.01, procTex: 6.0 };
    const locHiMat = { ...hairHiMat, roughness: 0.80, metalness: 0.01, procTex: 6.0 };
    const countL = isMaleL ? 4 : 5;
    for (let i = -countL; i <= countL; i++) {
      const ang = i * (isMaleL ? 0.34 : 0.29);
      const bx = Math.sin(ang) * 0.102;
      const bz = -Math.cos(ang) * 0.090 - 0.006;
      mulTRS(_mJoint, _mHead, bx, 0.068 - Math.abs(i) * 0.004, bz, 0.14 + hGravPitch * 0.72, ang * 0.85, hGravRoll * 0.70 + Math.sign(i) * 0.14, 1.04, isMaleL ? 0.82 : 1.12, 1.04);
      engine.drawMesh(M.hairBraid, _mJoint, i % 2 === 0 ? locMat : locHiMat);
      if (i % 3 === 0) {
        engine.drawChild('cyl', _mJoint, 0, -0.16, 0, 0, 0, 0, 0.036, 0.018, 0.036, goldMat);
      }
    }
    [-1, 1].forEach((sd) => {
      mulTRS(_mJoint, _mHead, sd * 0.092, 0.064, 0.036, -0.02 + hSidePitch * 0.68, sd * 0.32, sd * 0.16 + hSideRoll(sd) * 0.78, 0.94, isMaleL ? 0.72 : 1.02, 0.94);
      engine.drawMesh(M.hairBraid, _mJoint, locMat);
      engine.drawChild('cyl', _mJoint, 0, -0.15, 0, 0, 0, 0, 0.035, 0.018, 0.035, goldMat);
    });
  } else if (hairStyle === 'male_afro_fade') {
    // Crisp 4C High-Top Natural Afro Fade (tactile tight 4C crown clusters + clean faded temples!)
    const coilMat = { ...hairCapMat, roughness: 0.86, metalness: 0.01, procTex: 6.0 };
    const coilHiMat = { ...hairHiMat, softFlex: null, roughness: 0.82, metalness: 0.01, procTex: 6.0 };
    [
      [0.0, 0.132, 0.018, 1.05], [-0.056, 0.128, 0.016, 0.92], [0.056, 0.128, 0.016, 0.92],
      [0.0, 0.138, -0.038, 1.08], [-0.058, 0.124, -0.044, 0.94], [0.058, 0.124, -0.044, 0.94],
      [0.0, 0.116, 0.054, 0.82]
    ].forEach(([cx, cy, cz, sc], idx) => {
      mulTRS(_mJoint, _mHead, cx, cy, cz, idx * 0.6, idx * 0.9, idx * 0.4, sc, sc * 0.82, sc);
      engine.drawMesh(M.hair4CCluster, _mJoint, idx % 2 === 0 ? coilMat : coilHiMat);
    });
  } else if (hairStyle === 'male_anime_spiky') {
    // Stylish Cosplay / Anime Layered Spiky Men's Hair!
    engine.drawChild('sphereHi', _mHead, 0.0, 0.096, -0.004, -0.06, 0, 0, 0.194, 0.102, 0.214, hairCapMat);
    [
      [0.0, 0.132, 0.022, -0.35, 0, 0, 1.15],
      [-0.052, 0.120, 0.018, -0.25, 0, 0.52, 1.08], [0.052, 0.120, 0.018, -0.25, 0, -0.52, 1.08],
      [-0.088, 0.088, -0.008, 0.08, 0, 0.85, 1.04], [0.088, 0.088, -0.008, 0.08, 0, -0.85, 1.04],
      [0.0, 0.126, -0.048, 0.48, 0, 0, 1.18]
    ].forEach(([px, py, pz, rx, ry, rz, sc]) => {
      mulTRS(_mJoint, _mHead, px, py, pz, rx, ry, rz, 3.2 * sc, 4.4 * sc, 3.2 * sc);
      engine.drawMesh(M.spike, _mJoint, hairCapMat);
    });
    [-0.048, -0.016, 0.016, 0.048].forEach((bx, bi) => {
      mulTRS(_mJoint, _mHead, bx, 0.108, 0.076, -0.34, bx * 3.0, -0.18 + bi * 0.12, 0.84, 0.74, 0.82);
      engine.drawMesh(M.hairBang, _mJoint, bi % 2 === 0 ? hairBangMat : hairBangHiMat);
    });
  } else if (hairStyle === 'exec_slick') {
    // Sleek Executive Gentleman Slick-Back: swept-back contoured crown volume + crisp tapered temples!
    engine.drawChild('sphereHi', _mHead, 0.0, 0.092, -0.006, 0.18, 0, 0, 0.188, 0.098, 0.218, hairCapMat);
    [-0.036, 0.0, 0.036].forEach((bx) => {
      engine.drawChild('sphereHi', _mHead, bx, 0.112, 0.022, 0.22, 0, 0, 0.066, 0.044, 0.145, hairHiMat);
    });
  } else if (hairStyle === 'gentleman_part') {
    // Classic Savile Row Side-Parted Gentleman Hair: sculpted diagonal pompadour sweep + neat tapered sides!
    engine.drawChild('sphereHi', _mHead, 0.018, 0.098, 0.014, -0.14, 0.22, -0.16, 0.186, 0.096, 0.204, hairCapMat);
    engine.drawChild('sphereHi', _mHead, 0.034, 0.114, 0.038, -0.22, 0.26, -0.24, 0.118, 0.056, 0.132, hairHiMat);
    mulTRS(_mJoint, _mHead, 0.036, 0.112, 0.072, -0.44, 0.28, -0.42, 0.92, 0.56, 0.88);
    engine.drawMesh(M.hairBang, _mJoint, hairBangMat);
  } else if (hairStyle === 'buzz_fade') {
    // Crisp Athletic Taper Fade / Buzz Cut: tight cropped crown texture with clean faded temples!
    engine.drawChild('sphereHi', _mHead, 0.0, 0.080, -0.002, 0, 0, 0, 0.186, 0.082, 0.202, hairCapMat);
  } else if (hairStyle === 'rugged_wavy') {
    // Handsome Tousled Medium Masculine Waves: layered crown volume + windswept forehead locks + nape waves!
    engine.drawChild('sphereHi', _mHead, 0.006, 0.096, 0.010, -0.08, 0.10, -0.06, 0.194, 0.100, 0.214, hairCapMat);
    for (let i = -3; i <= 3; i++) {
      const ang = i * 0.30;
      mulTRS(_mJoint, _mHead, Math.sin(ang) * 0.098, 0.046, -Math.cos(ang) * 0.088 - 0.008, 0.12 + hGravPitch * 0.42, ang, hGravRoll * 0.42, 0.88, 0.62, 0.86);
      engine.drawMesh(M.hairMed, _mJoint, i % 2 === 0 ? hairMat : hairHiMat);
    }
    [-0.046, -0.012, 0.022, 0.052].forEach((bx, bi) => {
      mulTRS(_mJoint, _mHead, bx, 0.112, 0.074, -0.34, (bi - 1.5) * 0.24, -0.28 + (bi % 2) * 0.16, 0.88, 0.64, 0.86);
      engine.drawMesh(M.hairBang, _mJoint, bi % 2 === 0 ? hairBangMat : hairBangHiMat);
    });
  } else {
    engine.drawChild('sphereHi', _mHead, 0.010, 0.094, 0.022, -0.12, 0.18, -0.08, 0.186, 0.090, 0.200, hairCapMat);
    [-0.038, 0.0, 0.040].forEach((bx, bi) => {
      mulTRS(_mJoint, _mHead, bx, 0.106, 0.072, -0.45, (bi - 1) * 0.25, -0.25, 0.88, 0.52, 0.88);
      engine.drawMesh(M.hairBang, _mJoint, hairBangMat);
    });
  }

  return {
    headWorldY: y + pelvisY + 0.86 * s,
    waistWorldY: y + pelvisY + 0.18 * s,
    handles
  };
}
