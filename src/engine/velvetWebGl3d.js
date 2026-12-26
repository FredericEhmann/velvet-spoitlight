// Velvet & Spotlight — 🎬🌐 HARDWARE-ACCELERATED WEBGL 3D REALISTIC AAA GRAPHICS ENGINE
// Zero external dependencies (100% offline-first PWA compatible, 60 FPS GPU-accelerated!).
// Full 11-Feature AAA GPU Shader & Multi-Pass Post-Processing Pipeline (WebGL2 + WebGL1):
//   1. Displacement Mapping (Vertex fBM/wave displacement + fragment fractal relief normal perturbation)
//   2. Fractal (4-octave GPU fBM & ridged fractal noise for organic terrain, clouds, energy & micro-detail)
//   3. Alpha Masking (GLSL discard cutouts + feathered soft-shadow, foliage, hex-grid & portal masks)
//   4. Procedural Textures (GPU world-space brushed metal, carbon weave, turf, tarmac, stone + canvas generators)
//   5. Soft Shadows (Automatic 12-caster directional PCF penumbra soft shadows onto floors/tracks/pitches)
//   6. Ambient Occlusion (Ground-contact AO + sphere-caster proximity AO + fractal cavity AO + post-pass SSAO)
//   7. Planar Reflection (Fresnel mirror-plane floor reflections of sky, lights & 10 tracked scene reflectors)
//   8. Flow Map (Dual-phase seamless curl-noise UV distortion for water, energy, ripples & mist)
//   9. Particle System (GPU 3D depth-tested additive particle engine with flow-advected motes, sparks & bursts)
//  10. Volumetric Lighting (Fullscreen crepuscular sun/floodlight god-rays with animated fractal shafts)
//  11. Emissive + Bloom (Offscreen HDR FBO emissive extraction + half-res separable Gaussian blur + ACES!)

import { applySeasonToWebGlEnv, getActiveSeasonTheme } from './seasonThemes.js';

// =========================================================================
// 1. FAST 3D MATRIX MATH (Column-Major Float32Array for WebGL)
// =========================================================================
export const mat4 = {
  create() {
    const m = new Float32Array(16);
    m[0] = m[5] = m[10] = m[15] = 1;
    return m;
  },
  identity(out) {
    out.fill(0);
    out[0] = out[5] = out[10] = out[15] = 1;
    return out;
  },
  copy(out, a) {
    out.set(a);
    return out;
  },
  perspective(out, fovyRad, aspect, near, far) {
    const f = 1.0 / Math.tan(fovyRad * 0.5);
    const nf = 1 / (near - far);
    out.fill(0);
    out[0] = f / Math.max(0.1, aspect);
    out[5] = f;
    out[10] = (far + near) * nf;
    out[11] = -1;
    out[14] = 2 * far * near * nf;
    return out;
  },
  lookAt(out, eye, center, up) {
    let zx = eye[0] - center[0];
    let zy = eye[1] - center[1];
    let zz = eye[2] - center[2];
    let len = Math.hypot(zx, zy, zz) || 1;
    zx /= len; zy /= len; zz /= len;

    let xx = up[1] * zz - up[2] * zy;
    let xy = up[2] * zx - up[0] * zz;
    let xz = up[0] * zy - up[1] * zx;
    len = Math.hypot(xx, xy, xz);
    if (len < 1e-5) { xx = 1; xy = 0; xz = 0; }
    else { xx /= len; xy /= len; xz /= len; }

    const yx = zy * xz - zz * xy;
    const yy = zz * xx - zx * xz;
    const yz = zx * xy - zy * xx;

    out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
    out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
    out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
    out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
    out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
    out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
    out[15] = 1;
    return out;
  },
  multiply(out, a, b) {
    const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
    const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
    const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
    const a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];

    for (let i = 0; i < 4; i++) {
      const b0 = b[i * 4], b1 = b[i * 4 + 1], b2 = b[i * 4 + 2], b3 = b[i * 4 + 3];
      out[i * 4]     = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
      out[i * 4 + 1] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
      out[i * 4 + 2] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
      out[i * 4 + 3] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
    }
    return out;
  },
  fromTRS(out, tx, ty, tz, rx, ry, rz, sx, sy, sz) {
    const cx = Math.cos(rx), sinx = Math.sin(rx);
    const cy = Math.cos(ry), siny = Math.sin(ry);
    const cz = Math.cos(rz), sinz = Math.sin(rz);
    // Rotation order: Y * X * Z (natural yaw -> pitch -> roll for vehicles & characters!)
    const m00 = (cy * cz + siny * sinx * sinz) * sx;
    const m01 = (cx * sinz) * sx;
    const m02 = (-siny * cz + cy * sinx * sinz) * sx;

    const m10 = (-cy * sinz + siny * sinx * cz) * sy;
    const m11 = (cx * cz) * sy;
    const m12 = (siny * sinz + cy * sinx * cz) * sy;

    const m20 = (siny * cx) * sz;
    const m21 = (-sinx) * sz;
    const m22 = (cy * cx) * sz;

    out[0] = m00; out[1] = m01; out[2] = m02; out[3] = 0;
    out[4] = m10; out[5] = m11; out[6] = m12; out[7] = 0;
    out[8] = m20; out[9] = m21; out[10] = m22; out[11] = 0;
    out[12] = tx; out[13] = ty; out[14] = tz; out[15] = 1;
    return out;
  },
  projectPoint(vpMat, x, y, z, width, height) {
    const cx = vpMat[0] * x + vpMat[4] * y + vpMat[8] * z + vpMat[12];
    const cy = vpMat[1] * x + vpMat[5] * y + vpMat[9] * z + vpMat[13];
    const cz = vpMat[2] * x + vpMat[6] * y + vpMat[10] * z + vpMat[14];
    const cw = vpMat[3] * x + vpMat[7] * y + vpMat[11] * z + vpMat[15];
    if (cw <= 0.05) return null;
    const ndcX = cx / cw;
    const ndcY = cy / cw;
    const ndcZ = cz / cw;
    if (ndcZ < -1.0 || ndcZ > 1.05) return null;
    return {
      x: (ndcX * 0.5 + 0.5) * width,
      y: (0.5 - ndcY * 0.5) * height,
      depth: cw
    };
  }
};

export function hexToRgb(hex, alpha = 1) {
  const s = String(hex || '#ffffff').replace('#', '');
  const full = s.length === 3 ? s.split('').map((c) => c + c).join('') : s.padEnd(6, '0');
  const num = parseInt(full.slice(0, 6), 16) || 0xffffff;
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255, alpha];
}

// =========================================================================
// 2. AAA 11-FEATURE PBR GLSL SHADERS + GPU PARTICLES + FBO BLOOM/VOLUMETRIC
// =========================================================================
const VERT_SRC = `
  precision highp float;
  attribute vec3 aPos;
  attribute vec3 aNorm;
  attribute vec2 aUv;

  uniform mat4 uModel;
  uniform mat4 uVP;
  uniform float uTime;
  uniform float uDisplacement;
  uniform float uFlowStrength;
  uniform vec4 uSoftWind;    // xyz = world wind + inertia vector, w = gust freq/phase
  uniform vec4 uSoftFlex;    // x = flexAmp, y = gravitySag, z = mode (0=off, 1=hair, 2=skirt/cloth), w = uvFlip
  uniform vec4 uBodyCol;     // xyz = character torso/shoulder capsule center, w = radius
  uniform vec4 uBustCol;     // xyz = character clothed bust front shield center, w = radius
  uniform vec4 uStudioSurf;  // x = floorY, y = tableTopY, z = couchTopY, w = activeFlag

  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying vec2 vUv;
  varying float vDispH;

  float vHash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float vNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(vHash(i + vec2(0.0, 0.0)), vHash(i + vec2(1.0, 0.0)), u.x),
      mix(vHash(i + vec2(0.0, 1.0)), vHash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }
  float vFbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * vNoise(p);
      p = p * 2.03 + vec2(17.1, 31.7);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec4 wp = uModel * vec4(aPos, 1.0);
    // Fast orthogonal-safe normal transform (handles non-uniform scale nicely for boxes/cylinders)
    vec3 sx = vec3(uModel[0][0], uModel[0][1], uModel[0][2]);
    vec3 sy = vec3(uModel[1][0], uModel[1][1], uModel[1][2]);
    vec3 sz = vec3(uModel[2][0], uModel[2][1], uModel[2][2]);
    float lx = max(0.0001, dot(sx, sx));
    float ly = max(0.0001, dot(sy, sy));
    float lz = max(0.0001, dot(sz, sz));
    vec3 wNorm = normalize((sx / lx) * aNorm.x + (sy / ly) * aNorm.y + (sz / lz) * aNorm.z);

    // 1. VERTEX DISPLACEMENT MAPPING (fBM fractal relief + flow-wave animation!)
    float dh = 0.0;
    if (uDisplacement > 0.001) {
      vec2 flowShift = vec2(uTime * 0.42, uTime * 0.27) * max(0.15, uFlowStrength);
      float f = vFbm(wp.xz * 0.32 + flowShift);
      float wave = sin(wp.x * 0.9 + uTime * 2.4) * cos(wp.z * 0.85 - uTime * 1.9) * 0.35 * uFlowStrength;
      dh = (f - 0.5 + wave) * uDisplacement;
      wp.xyz += wNorm * dh;
    }

    // 1B. REAL-TIME GPU HAIR & CLOTH RAGDOLL, STUDIO WIND FLUTTER & SURFACE-COLLISION BENDING!
    if (uSoftFlex.z > 0.5) {
      float flexT = clamp(uSoftFlex.w > 0.5 ? aUv.y : (1.0 - aUv.y), 0.0, 1.0);
      float bendW = flexT * flexT;
      float mode = uSoftFlex.z; // 1.0 = hair strand, 2.0 = flowing skirt/dress cloth
      float gust = sin(uTime * 4.4 + wp.x * 5.2 + wp.z * 4.6 + flexT * 6.2 + uSoftWind.w) * 0.58
                 + cos(uTime * 7.2 - wp.y * 5.4 + flexT * 8.6) * 0.42;
      vec3 windVec = uSoftWind.xyz;
      float wMag = length(windVec);
      // Float, stretch & billow dramatically in studio wind + ragdoll inertia!
      float isSkirt = step(1.5, mode);
      vec3 flutterDir = vec3(
        windVec.x * 0.45 + 0.022 + isSkirt * sin(aUv.x * 18.84 + uTime * 5.2) * 0.024,
        0.024 + wMag * mix(0.08, 0.22, isSkirt),
        windVec.z * 0.48 + 0.022 + isSkirt * cos(aUv.x * 18.84 - uTime * 4.6) * 0.024
      );
      if (isSkirt > 0.5) {
        // Directional skirt wind physics: leeward (back) & sides float, stretch & billow dramatically toward back of room,
        // while windward (front) skirt glides smoothly around the front thighs (NEVER clipping backward through front legs!)
        vec2 radOut = wp.xz - uBodyCol.xz;
        float radLen = length(radOut);
        vec2 radDir = radLen > 0.005 ? (radOut / radLen) : vec2(0.0, 1.0);
        vec2 windXZ = windVec.xz;
        float wXZ = length(windXZ);
        vec2 windDir = wXZ > 0.005 ? (windXZ / wXZ) : vec2(0.0, -1.0);
        float leeward = dot(radDir, windDir);
        float windPush = mix(0.05, 0.84, smoothstep(-0.65, 0.72, leeward));
        float frontPress = clamp(-leeward, 0.0, 1.0);
        vec2 perpW = vec2(-windDir.y, windDir.x);
        float sideSign = dot(radDir, perpW) >= 0.0 ? 1.0 : -1.0;
        wp.xz += windXZ * (bendW * uSoftFlex.x * windPush);
        wp.xz += (radDir * 0.042 + perpW * sideSign * 0.046) * (wXZ * frontPress * bendW * uSoftFlex.x);
        wp.y += windVec.y * (bendW * uSoftFlex.x * 0.88);
        wp.xyz += flutterDir * (gust * bendW * uSoftFlex.x * mix(0.28, 0.76, smoothstep(-0.5, 0.7, leeward)));
        float windLift = wMag * bendW * uSoftFlex.x * mix(0.05, 0.17, smoothstep(-0.5, 0.7, leeward)) * (0.62 + 0.38 * gust);
        wp.y += windLift;
        float stretchBillow = (wMag * (0.062 + 0.082 * max(0.0, leeward)) + abs(gust) * 0.038) * bendW * uSoftFlex.x;
        wp.xz += radDir * stretchBillow;
        // Soft radial thigh-shield floor so wind/flutter NEVER pushes front skirt hem inside the thighs!
        float minSkirtR = max(0.118, uBodyCol.w * 0.74);
        vec2 afterRad = wp.xz - uBodyCol.xz;
        float afterLen = length(afterRad);
        if (afterLen < minSkirtR && afterLen > 0.001) {
          wp.xz = uBodyCol.xz + (afterRad / afterLen) * minSkirtR;
        }
      } else {
        wp.xyz += windVec * (bendW * uSoftFlex.x);
        wp.xyz += flutterDir * (gust * bendW * uSoftFlex.x * 0.54);
        float windLift = wMag * bendW * uSoftFlex.x * 0.048 * (0.62 + 0.38 * gust);
        wp.y += windLift;
      }
      // Real downward gravity droop (pulls hair/skirts naturally toward world floor when bending/reclining/ragdolling!)
      wp.y -= uSoftFlex.y * bendW;

      // REALISTIC C2-SMOOTH MONOTONIC SURFACE-COLLISION BENDING (Hair & Cloth glide smoothly OVER Clothes, Bust, Shoulders, Table, Couch & Floor — ZERO V-kinks, ZERO waist flare!)
      if (uStudioSurf.w > 0.5) {
        float colMask = smoothstep(0.03, 0.22, flexT);
        // A1. Full vertical Torso / Shoulder / Waist capsule shield (pure radial C2 glide — keeps back hair behind spine & side hair neatly beside shoulders!)
        if (mode < 1.5 && uBodyCol.w > 0.01 && colMask > 0.001) {
          float capY = clamp(wp.y, uBodyCol.y - 0.34, uBodyCol.y + 0.12);
          vec3 fromCap = wp.xyz - vec3(uBodyCol.x, capY, uBodyCol.z);
          vec3 ellip = vec3(fromCap.x * 0.80, fromCap.y * 0.96, fromCap.z * 0.96);
          float dBody = length(ellip);
          float rIn = uBodyCol.w;
          float rOut = rIn * 1.16;
          if (dBody < rOut && dBody > 0.001) {
            float tB = clamp((rOut - dBody) / max(0.001, rOut - rIn), 0.0, 1.0);
            float smB = tB * tB * (3.0 - 2.0 * tB);
            float targetD = mix(dBody, rIn + (rOut - rIn) * 0.06, smB);
            float pushOut = max(0.0, targetD - dBody) * colMask;
            vec3 pushDir = normalize(vec3(ellip.x, ellip.y * 0.12, ellip.z));
            wp.xyz += pushDir * pushOut;
            wNorm = normalize(mix(wNorm, pushDir, 0.30 * smB * colMask));
          }
        }
        // A2. Dedicated Front Clothed Bust Shield (yaw-invariant chestFwd gate so back/waist hair NEVER flares forward at ANY facing angle!)
        if (mode < 1.5 && uBustCol.w > 0.01 && colMask > 0.001) {
          vec3 fromBust = wp.xyz - uBustCol.xyz;
          vec3 rawFwd = vec3(uBustCol.x - uBodyCol.x, 0.0, uBustCol.z - uBodyCol.z);
          float rawFwdLen = length(rawFwd);
          vec3 chestFwd = rawFwdLen > 0.001 ? (rawFwd / rawFwdLen) : vec3(0.0, 0.0, 1.0);
          float fwdDist = dot(fromBust, chestFwd);
          float frontGate = smoothstep(0.0, 0.065, fwdDist) * smoothstep(-0.14, 0.02, fromBust.y);
          if (frontGate > 0.001) {
            vec3 bEllip = vec3(fromBust.x * 0.88, fromBust.y * 0.98, fromBust.z * 0.88);
            float dBust = length(bEllip);
            float bIn = uBustCol.w;
            float bOut = bIn * 1.18;
            if (dBust < bOut && dBust > 0.001) {
              float tU = clamp((bOut - dBust) / max(0.001, bOut - bIn), 0.0, 1.0);
              float smU = tU * tU * (3.0 - 2.0 * tU);
              float targetB = mix(dBust, bIn + (bOut - bIn) * 0.05, smU);
              float bPush = max(0.0, targetB - dBust) * colMask * frontGate;
              vec3 bDir = normalize(bEllip + chestFwd * 0.05);
              wp.xyz += bDir * bPush;
              wNorm = normalize(mix(wNorm, bDir, 0.30 * smU * colMask * frontGate));
            }
          }
        }
        // B. Luxury Marble Studio Table (|x| < 1.12, z in [-1.32, -0.32], topY = uStudioSurf.y)
        if (colMask > 0.001 && abs(wp.x) < 1.12 && wp.z > -1.32 && wp.z < -0.32 && wp.y > 0.16 && wp.y < uStudioSurf.y + 0.022) {
          float penT = (uStudioSurf.y + 0.020) - wp.y;
          vec2 spreadT = normalize(vec2(windVec.x + (wp.x - uBodyCol.x) * 1.4 + 0.02, windVec.z + (wp.z - uBodyCol.z) * 1.4 + 0.05));
          wp.xz += spreadT * (penT * 0.90);
          wp.y = uStudioSurf.y + 0.020 + 0.004 * sin(wp.x * 16.0 + wp.z * 16.0);
          wNorm = normalize(mix(wNorm, vec3(0.0, 1.0, 0.0), clamp(penT * 5.0, 0.0, 0.65)));
        }
        // C. Plush Velvet Casting Couch Seat & Backrest (|x| < 1.86, z in [-2.78, -1.66])
        if (colMask > 0.001 && abs(wp.x) < 1.86 && wp.z > -2.78 && wp.z < -1.66) {
          if (wp.y > 0.22 && wp.y < uStudioSurf.z + 0.022) {
            float penC = (uStudioSurf.z + 0.020) - wp.y;
            vec2 spreadC = normalize(vec2(windVec.x + (wp.x - uBodyCol.x) * 1.3 + 0.02, windVec.z + 0.35));
            wp.xz += spreadC * (penC * 0.85);
            wp.y = uStudioSurf.z + 0.020 + 0.004 * cos(wp.x * 14.0);
            wNorm = normalize(mix(wNorm, vec3(0.0, 1.0, 0.0), clamp(penC * 5.0, 0.0, 0.60)));
          }
          if (wp.z < -2.32 && wp.y > 0.46 && wp.y < 1.42) {
            float penB = -2.32 - wp.z;
            wp.z = -2.305;
            wp.y -= penB * 0.42;
            wp.x += (wp.x >= uBodyCol.x ? 1.0 : -1.0) * penB * 0.38;
            wNorm = normalize(mix(wNorm, vec3(0.0, 0.2, 0.98), clamp(penB * 4.0, 0.0, 0.55)));
          }
        }
        // D. Studio Hardwood Floor & Carpet Rug (y = uStudioSurf.x)
        if (colMask > 0.001 && wp.y < uStudioSurf.x + 0.018) {
          float penF = (uStudioSurf.x + 0.018) - wp.y;
          vec2 spreadF = normalize(vec2(windVec.x + (wp.x - uBodyCol.x) * 1.25 + 0.03, windVec.z + (wp.z - uBodyCol.z) * 1.25 + 0.03));
          wp.xz += spreadF * (penF * 0.94);
          wp.y = uStudioSurf.x + 0.018 + 0.003 * sin(wp.x * 18.0 + wp.z * 18.0);
          wNorm = normalize(mix(wNorm, vec3(0.0, 1.0, 0.0), clamp(penF * 5.5, 0.0, 0.65)));
        }
      }
    }

    vWorldPos = wp.xyz;
    vNormal = wNorm;
    vUv = aUv;
    vDispH = dh;
    gl_Position = uVP * wp;
  }
`;

const FRAG_SRC = `
  precision highp float;
  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying vec2 vUv;
  varying float vDispH;

  uniform vec4 uColor;
  uniform vec3 uCamPos;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uSkyColor;
  uniform vec3 uGroundColor;
  uniform vec3 uFogColor;
  uniform float uFogStart;
  uniform float uFogEnd;
  uniform float uRoughness;
  uniform float uMetalness;
  uniform float uEmissive;
  uniform float uUseTex;
  uniform vec2 uUvScale;
  uniform sampler2D uTex;
  uniform float uSeasonSnow;

  // AAA 11-Feature Uniforms
  uniform float uTime;
  uniform float uPostActive;
  uniform float uDisplacement;
  uniform float uFlowStrength;
  uniform float uAlphaMask;     // 0=none, 1=soft radial shadow/disc, 2=hex energy net/grate, 3=fractal foliage/portal cutout
  uniform float uAlphaCutout;   // >0 discards fragments below threshold
  uniform float uProcTex;       // 0=auto, 1=turf/organic, 2=brushed metal/carbon, 3=marble/stone, 4=water/energy, 5=human skin SSS, 6=clean fabric/hair
  uniform float uPlanarRefl;    // >0 floor planar mirror reflection strength
  uniform float uFxLevel;       // 0=off, 0.5=lite, 0.85=high, 1.0=ultra

  uniform int uCasterCount;
  uniform vec4 uCasters[12];    // xyz = world center, w = radius
  uniform int uReflCount;
  uniform vec4 uReflPos[10];    // xyz = world center, w = radius
  uniform vec4 uReflCol[10];    // rgb = color, a = intensity

  // 2. FRACTAL NOISE SUITE (Value noise, 4-octave fBM, Ridged fractal)
  float fHash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float fNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(fHash(i), fHash(i + vec2(1.0, 0.0)), u.x),
      mix(fHash(i + vec2(0.0, 1.0)), fHash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += a * fNoise(p);
      p = rot * p * 2.04 + vec2(13.7, 29.3);
      a *= 0.5;
    }
    return v;
  }
  float ridgedFbm(vec2 p) {
    float v = 0.0;
    float a = 0.55;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 3; i++) {
      float n = 1.0 - abs(fNoise(p) * 2.0 - 1.0);
      v += n * n * a;
      p = rot * p * 2.1 + vec2(9.2, 17.4);
      a *= 0.5;
    }
    return v;
  }

  // 8. FLOW MAP (Dual-phase seamless UV vector distortion)
  vec2 flowVector(vec2 p, float t) {
    float a = fNoise(p * 0.22 + vec2(t * 0.08, -t * 0.06)) * 6.28318;
    return vec2(cos(a), sin(a));
  }
  float flowFbm(vec2 p, float t, float strength) {
    vec2 dir = flowVector(p, t) * strength;
    float p0 = fract(t * 0.22);
    float p1 = fract(t * 0.22 + 0.5);
    float w = abs(2.0 * p0 - 1.0);
    float s0 = fbm(p - dir * p0);
    float s1 = fbm(p - dir * p1);
    return mix(s0, s1, w);
  }

  void main() {
    vec3 N = normalize(vNormal);
    if (!gl_FrontFacing) N = -N;
    vec3 V = normalize(uCamPos - vWorldPos);
    vec3 L = normalize(uSunDir);
    vec2 wpUV = vWorldPos.xz * 0.45 + vWorldPos.xy * 0.22;

    // 3. ALPHA MASKING (Soft radial cutouts, hex grates/nets, fractal foliage/portals!)
    vec4 base = uColor;
    if (uAlphaMask > 0.5) {
      if (uAlphaMask < 1.5) {
        // Soft radial alpha-masked contact disc / penumbra shadow
        float r = length(vUv - vec2(0.5)) * 2.0;
        float feather = smoothstep(1.0, 0.16, r);
        base.a *= feather * feather;
        if (base.a < 0.015) discard;
      } else if (uAlphaMask < 2.5) {
        // Hex / stadium net / energy grate alpha cutout
        vec2 g = fract(vUv * 10.0) - 0.5;
        float d = max(abs(g.x) * 0.866 + abs(g.y) * 0.5, abs(g.y));
        float wire = smoothstep(0.36, 0.44, d);
        if (wire < max(0.15, uAlphaCutout)) discard;
        base.a *= wire;
      } else {
        // Fractal organic cutout (foliage, magic runes, portal veil)
        float fMask = fbm(vUv * 7.5 + vec2(uTime * 0.25, -uTime * 0.18));
        float radial = 1.0 - length(vUv - vec2(0.5)) * 1.65;
        float cut = fMask * 0.65 + radial * 0.55;
        if (cut < max(0.22, uAlphaCutout)) discard;
        base.a *= smoothstep(max(0.22, uAlphaCutout), 0.72, cut);
      }
    }

    // Texture sampling with optional animated Flow Map UV warp
    vec2 sampleUv = vUv * uUvScale;
    if (uFlowStrength > 0.05 && uFxLevel > 0.2) {
      vec2 fv = flowVector(sampleUv * 3.0, uTime);
      sampleUv += fv * (0.012 * uFlowStrength);
    }
    if (uUseTex > 0.5) {
      vec4 texCol = texture2D(uTex, sampleUv);
      base.rgb *= texCol.rgb;
      base.a *= texCol.a;
      if (uAlphaCutout > 0.01 && base.a < uAlphaCutout) discard;
    }

    // 2 + 4. PROCEDURAL TEXTURES & FRACTAL MICRO-RELIEF DISPLACEMENT NORMAL PERTURBATION
    // Modes: 5=MetaHuman UE5 SSS skin, 6=tailored fabric, 7=crushed velvet/sequin, 8=anisotropic hair, 9=matte carbon-black mascara lashes, 10=smooth satin-gloss human lips!
    float fracVal = 0.5;
    float cavityAO = 1.0;
    float poreDetail = 0.5;
    bool isCharSkin = (uProcTex > 4.5 && uProcTex < 5.5);
    bool isCharMatteBlack = (uProcTex > 8.5 && uProcTex < 9.5);
    bool isCharLipGloss = (uProcTex > 9.5);
    bool isCharHair = (uProcTex > 7.5 && uProcTex <= 8.5);
    bool isCharGlam = (uProcTex > 6.5 && uProcTex <= 7.5);
    bool isCharCloth = (uProcTex >= 5.5 && uProcTex <= 7.5);
    if (isCharSkin && uAlphaMask < 0.5) {
      // Photoreal Visible Human Skin Pores, Micro-Grain & Natural Organic Tone Imperfections (ZERO airbrushed AI-doll plastic!)
      vec2 poreUv = vUv * 290.0 + vWorldPos.xy * 110.0;
      float p0 = fNoise(poreUv);
      float px = fNoise(poreUv + vec2(0.75, 0.0));
      float py = fNoise(poreUv + vec2(0.0, 0.75));
      float microGrain = fNoise(vUv * 620.0 + vWorldPos.zy * 165.0);
      float porePit = smoothstep(0.62, 0.86, p0);
      poreDetail = p0 * 0.58 + microGrain * 0.42;
      // Distinct dermal pore normal relief breaks up smooth CGI specular into authentic textured human skin!
      vec3 poreN = vec3((p0 - px) * 0.145, (p0 - py) * 0.145, 0.0);
      N = normalize(N + poreN);
      // Organic skin vitality (real melanin & capillary micro-variation across cheeks, nose & forehead!)
      float toneVar = fNoise(vUv * 24.0 + vec2(2.3, 7.1)) - 0.5;
      float fineVar = fNoise(vUv * 72.0 + vec2(5.7, 1.9)) - 0.5;
      base.rgb *= vec3(1.0 + toneVar * 0.056 + fineVar * 0.024, 1.0 + toneVar * 0.032 + fineVar * 0.014, 1.0 - toneVar * 0.024);
      base.rgb *= mix(0.945, 1.030, poreDetail) * (1.0 - porePit * 0.042);
      cavityAO = mix(0.92, 1.02, poreDetail);
    } else if (isCharLipGloss && uAlphaMask < 0.5) {
      // Smooth photoreal satin-gloss human lips (ultra-fine vertical lip micro-lines — ZERO fabric checkerboard grid!)
      float lipLine = fNoise(vec2(vUv.x * 130.0, vUv.y * 14.0));
      poreDetail = lipLine;
      base.rgb *= mix(0.94, 1.04, lipLine);
      N = normalize(N + vec3((lipLine - 0.5) * 0.045, 0.0, 0.0));
    } else if (isCharMatteBlack && uAlphaMask < 0.5) {
      // Deep velvet carbon-black mascara / liner (zero sky glare, zero weave!)
      cavityAO = 0.85;
    } else if (isCharHair && uAlphaMask < 0.5) {
      // Anisotropic multi-strand hair micro-fiber variation (breaks solid mass into fine silky strands!)
      float strandA = fNoise(vec2(vUv.x * 160.0, vUv.y * 14.0));
      float strandB = fNoise(vec2(vUv.x * 340.0 + 7.2, vUv.y * 24.0));
      poreDetail = strandA * 0.62 + strandB * 0.38;
      base.rgb *= mix(0.84, 1.14, poreDetail);
      N = normalize(N + vec3((strandA - 0.5) * 0.14, 0.0, (strandB - 0.5) * 0.10));
    } else if (isCharCloth && uAlphaMask < 0.5) {
      // Distinct woven couture textile micro-grain & silk/velvet drape depth (clearly separates fabric from human skin!)
      float weaveX = sin(vUv.x * 260.0 + vWorldPos.x * 45.0) * 0.5 + 0.5;
      float weaveY = sin(vUv.y * 260.0 + vWorldPos.y * 45.0) * 0.5 + 0.5;
      float clothGrain = mix(weaveX * weaveY, fNoise(vUv * 120.0), 0.45);
      base.rgb *= mix(0.92, 1.06, clothGrain);
      N = normalize(N + vec3((weaveX - 0.5) * 0.09, (weaveY - 0.5) * 0.07, 0.0));
      // Shaded darker tailored inner lining whenever viewing inside necklines or under flared skirts!
      if (!gl_FrontFacing) {
        base.rgb *= 0.56;
      }
      cavityAO = gl_FrontFacing ? mix(0.90, 1.02, clothGrain) : 0.72;
    }
    if (uFxLevel > 0.2 && uAlphaMask < 0.5 && !isCharSkin && !isCharCloth && !isCharHair && !isCharMatteBlack && !isCharLipGloss) {
      float detailScale = N.y > 0.75 ? 0.55 : 1.15;
      vec2 pCoord = vWorldPos.xz * detailScale + vec2(vWorldPos.y * 0.65);
      float f0 = uFlowStrength > 0.05
        ? flowFbm(pCoord * 1.4, uTime, 0.85 * uFlowStrength)
        : fbm(pCoord * 1.6);
      float ridge = ridgedFbm(pCoord * 2.4 + vec2(3.1, 7.7));
      fracVal = f0;

      // Procedural material micro-pattern (subtle & tasteful, never noisy!)
      float procMode = uProcTex;
      if (procMode < 0.5) {
        if (uMetalness > 0.45) procMode = 2.0;
        else if (N.y > 0.85) procMode = 1.0;
        else procMode = 3.0;
      }
      if (procMode > 1.5 && procMode < 2.5) {
        // Brushed metal / carbon weave micro-texture
        float brush = sin(vWorldPos.x * 38.0 + f0 * 4.0) * 0.5 + 0.5;
        float weave = sin(vWorldPos.x * 26.0) * sin(vWorldPos.z * 26.0) * 0.5 + 0.5;
        base.rgb *= mix(0.95, 1.05, mix(brush, weave, uRoughness));
      } else if (procMode < 1.5) {
        // Organic turf / asphalt / stone fractal variation
        base.rgb *= mix(0.92, 1.08, f0 * 0.7 + ridge * 0.3);
      } else if (procMode > 3.5) {
        // Liquid / plasma flow caustics!
        float caust = pow(clamp(ridge, 0.0, 1.0), 2.2);
        base.rgb += uSunColor * caust * 0.22 * (0.4 + 0.6 * uFlowStrength);
      } else {
        // Architectural marble / carved stone veins
        float vein = smoothstep(0.68, 0.94, ridge);
        base.rgb = mix(base.rgb * 0.94, base.rgb * 1.08, vein * 0.5 + f0 * 0.5);
      }

      // 1. FRAGMENT DISPLACEMENT RELIEF BUMP (analytical gradient from fractal height!)
      float bumpStrength = clamp(0.11 + uDisplacement * 0.45 + uFlowStrength * 0.14, 0.0, 0.42) * (1.0 - clamp(uEmissive, 0.0, 1.0));
      if (bumpStrength > 0.02) {
        float eps = 0.08;
        float fx = fNoise((pCoord + vec2(eps, 0.0)) * 3.2);
        float fz = fNoise((pCoord + vec2(0.0, eps)) * 3.2);
        float fc = fNoise(pCoord * 3.2);
        vec3 dN = vec3((fc - fx) * bumpStrength * 2.1, 0.0, (fc - fz) * bumpStrength * 2.1);
        N = normalize(N + dN);
      }

      // Micro-crevice fractal cavity Ambient Occlusion
      cavityAO = mix(0.84, 1.03, clamp(f0 * 0.65 + ridge * 0.35, 0.0, 1.0));
    }

    // Automatic Winter / Christmas sparkling fractal snow dusting on upward-facing 3D environment surfaces (NEVER on character skin/hair/clothes/lips/lashes!)
    bool isCharSurface = (isCharSkin || isCharHair || isCharCloth || isCharLipGloss || isCharMatteBlack);
    float snowFactor = 0.0;
    if (uSeasonSnow > 0.01 && uAlphaMask < 0.5 && !isCharSurface) {
      float sparkle = pow(fHash(floor(vWorldPos.xz * 7.0 + vWorldPos.y * 4.0)), 14.0);
      float snowMask = uSeasonSnow * smoothstep(0.56, 0.90, N.y) * (1.0 - clamp(uEmissive * 2.0, 0.0, 1.0));
      snowMask *= (0.76 + 0.42 * fracVal);
      snowFactor = clamp(snowMask, 0.0, 0.64);
      base.rgb = mix(base.rgb, vec3(0.93, 0.97, 1.0) + vec3(0.35) * sparkle, snowFactor);
    }

    // 5 + 6. AUTOMATIC MULTI-CASTER DIRECTIONAL SOFT SHADOWS (PCF PENUMBRA) & PROXIMITY AO!
    // NEVER classify curved upward-facing character chests/shoulders/knees as a reflective studio floor!
    float softShadow = 1.0;
    float casterAO = 1.0;
    bool isFloor = (!isCharSurface && N.y > 0.68 && vWorldPos.y < 1.85 && uAlphaMask < 0.5 && uEmissive < 0.35);
    if (isFloor && uFxLevel > 0.35 && uCasterCount > 0) {
      vec3 sunInv = L / max(0.35, L.y);
      for (int i = 0; i < 12; i++) {
        if (i >= uCasterCount) break;
        vec4 c = uCasters[i];
        float dy = c.y - vWorldPos.y;
        if (dy > 0.05 && dy < 16.0) {
          // Soft contact Ambient Occlusion directly underneath entity
          vec2 toEntity = vWorldPos.xz - c.xz;
          float d2 = dot(toEntity, toEntity);
          float aoRad = c.w * 1.45;
          if (d2 < aoRad * aoRad * 2.2) {
            float d = sqrt(d2);
            float heightFade = clamp(1.0 - dy / (c.w * 3.4 + 1.2), 0.0, 1.0);
            float occ = smoothstep(aoRad * 1.35, c.w * 0.2, d) * heightFade * 0.44;
            casterAO *= (1.0 - occ);
          }
          // Directional PCF-style Soft Shadow projected along sunlight vector!
          vec2 projCenter = c.xz - sunInv.xz * dy;
          vec2 sd = vWorldPos.xz - projCenter;
          float penumbra = 0.42 + dy * 0.18;
          float rInner = max(0.12, c.w * 0.65);
          float rOuter = c.w * 1.08 + penumbra;
          float distS = length(sd);
          if (distS < rOuter) {
            float sh = smoothstep(rOuter, rInner, distS);
            float hAtten = clamp(1.0 - dy * 0.045, 0.25, 1.0);
            softShadow = min(softShadow, 1.0 - sh * 0.46 * hAtten);
          }
        }
      }
    }

    // 6. FULL AMBIENT OCCLUSION (Ground Contact + Caster Proximity + Fractal Cavity)
    float hemi = N.y * 0.5 + 0.5;
    float contactAO = mix(0.74, 1.0, smoothstep(-0.08, 1.55, vWorldPos.y));
    contactAO = mix(contactAO, 1.0, max(0.0, N.y) * 0.42);
    float totalAO = contactAO * cavityAO * casterAO;
    float ambScale = isCharSkin ? 0.42 : (0.48 + 0.16 * (1.0 - uMetalness));
    vec3 ambient = mix(uGroundColor, uSkyColor, hemi) * ambScale * totalAO;

    // Direct primary key light (modulated by Soft Shadow!) + studio beauty fill + Chromatic UE5 Skin SSS!
    float rawNdl = dot(N, L);
    float ndl = max(rawNdl, 0.0);
    vec3 Lfill = normalize(vec3(-L.x * 0.85, 0.48, max(0.45, L.z * 0.72)));
    float ndFill = max(dot(N, Lfill), 0.0);
    vec3 diffuse;
    if (isCharMatteBlack) {
      // Deep velvet mascara / matte black (zero sky washout!)
      diffuse = vec3(0.08);
    } else if (isCharLipGloss) {
      // Smooth warm organic lip shading with soft subsurface wrap (zero fabric grid!)
      float lipWrap = clamp((rawNdl + 0.44) / 1.44, 0.0, 1.0);
      diffuse = uSunColor * mix(ndl, lipWrap, 0.56) * 0.82 * softShadow + uSkyColor * ndFill * 0.22 * totalAO;
    } else if (isCharSkin) {
      // Pre-Integrated Chromatic Subsurface Scattering (melanin-faithful energy-conserving UE5 skin shading!)
      float wrapR = clamp((rawNdl + 0.54) / 1.54, 0.0, 1.0);
      float wrapG = clamp((rawNdl + 0.34) / 1.34, 0.0, 1.0);
      float wrapB = clamp((rawNdl + 0.20) / 1.20, 0.0, 1.0);
      vec3 skinWrap = vec3(wrapR, wrapG, wrapB);
      // Scale dermal scatter directly by melanin luminance so deep West/Central/Southern African skin stays rich & velvety!
      float skinLuma = dot(base.rgb, vec3(0.299, 0.587, 0.114));
      float termPeak = exp(-pow((rawNdl + 0.10) * 2.5, 2.0));
      vec3 sssTint = mix(base.rgb * vec3(1.15, 0.62, 0.42), vec3(0.94, 0.28, 0.18), clamp(skinLuma * 1.45, 0.0, 1.0));
      vec3 sssGlow = sssTint * termPeak * mix(0.09, 0.18, clamp(skinLuma * 1.6, 0.0, 1.0)) * (0.45 + 0.55 * totalAO);
      float beautyFill = max(dot(N, normalize(vec3(0.0, 0.22, 0.97))), 0.0);
      diffuse = uSunColor * mix(vec3(ndl), skinWrap, 0.64) * 0.78 * softShadow
        + uSkyColor * (ndFill * 0.16 + beautyFill * 0.09) * totalAO
        + sssGlow;
    } else if (isCharHair) {
      float wrapDiff = max((rawNdl + 0.22) / 1.22, 0.0);
      diffuse = (uSunColor * mix(ndl, wrapDiff, 0.20) * 0.80 * softShadow
        + uSkyColor * ndFill * 0.18 * totalAO);
    } else {
      float wrapDiff = max((rawNdl + 0.25) / 1.25, 0.0);
      diffuse = (uSunColor * mix(ndl, wrapDiff, 0.24) * softShadow
        + uSkyColor * ndFill * 0.24 * totalAO) * (1.0 - 0.55 * uMetalness);
    }

    // Dual-lobe PBR specular: velvety pore-modulated skin sheen (zero plastic or white-wash on deep melanin!), Kajiya-Kay hair sheen, or couture vinyl/velvet!
    vec3 H = normalize(L + V);
    float ndh = max(dot(N, H), 0.0);
    float effRough = clamp(uRoughness - snowFactor * 0.12, 0.04, 1.0);
    vec3 spec;
    if (isCharMatteBlack) {
      // Zero sky reflection / zero specular washout on mascara lashes -> stays crisp jet black!
      spec = vec3(0.0);
    } else if (isCharLipGloss) {
      // Silky moist lip-gloss clearcoat highlight (zero plastic!)
      float glossBroad = pow(ndh, 24.0) * 0.24 * (1.0 - effRough * 0.55);
      float glossWet = pow(ndh, 110.0) * 0.62 * (1.0 - effRough * 0.72);
      spec = (mix(base.rgb * 1.25, vec3(1.0, 0.96, 0.96), 0.72) * glossBroad + vec3(1.0, 0.98, 0.98) * glossWet) * softShadow;
    } else if (isCharSkin) {
      // Melanin-proportional UE5 skin specular (warm bronze lipid sheen on deep skin, soft pearl sheen on fair skin — ZERO white washout!)
      float skinL = dot(base.rgb, vec3(0.299, 0.587, 0.114));
      float broadSkin = pow(ndh, mix(30.0, 14.0, effRough)) * (0.11 * (1.0 - effRough * 0.45));
      float poreMicro = pow(ndh, 74.0) * (0.11 * (1.0 - effRough * 0.55)) * (0.55 + 0.45 * poreDetail);
      vec3 beautyTint = mix(base.rgb * 1.45 + vec3(0.03), vec3(1.0, 0.95, 0.90), 0.26 + 0.22 * clamp(skinL * 1.4, 0.0, 1.0));
      spec = beautyTint * (broadSkin + poreMicro) * softShadow;
    } else if (isCharHair) {
      // Dual-band Kajiya-Kay Anisotropic Hair Sheen (preserves deep silky jet-black/espresso & vibrant blonde/red/pastel!)
      vec3 Hshift1 = normalize(L + V + vec3(0.0, 0.24, 0.0));
      vec3 Hshift2 = normalize(L + V + vec3(0.0, -0.20, 0.0));
      float k1 = pow(clamp(1.0 - abs(dot(N, Hshift1) - 0.58), 0.0, 1.0), 20.0);
      float k2 = pow(clamp(1.0 - abs(dot(N, Hshift2) - 0.48), 0.0, 1.0), 11.0);
      float strandMask = 0.52 + 0.48 * poreDetail;
      float hairLuma = dot(base.rgb, vec3(0.299, 0.587, 0.114));
      vec3 primarySheen = mix(vec3(0.45, 0.42, 0.48), vec3(1.0, 0.97, 0.94), clamp(hairLuma * 2.0, 0.0, 1.0));
      vec3 secondarySheen = mix(base.rgb * 1.45, vec3(1.0, 0.90, 0.80), 0.14);
      spec = (primarySheen * k1 * 0.15 + secondarySheen * k2 * 0.18) * strandMask * (0.30 + 0.70 * ndl) * softShadow;
    } else {
      float shininess = mix(135.0, 10.0, effRough);
      float specPow = pow(ndh, shininess);
      float coatPow = pow(ndh, 185.0) * (1.0 - effRough * 0.72) * 1.08;
      vec3 specTint = mix(vec3(1.0), base.rgb, uMetalness);
      spec = (uSunColor * specTint * specPow * mix(0.28, 1.68, 1.0 - effRough)
                + uSunColor * vec3(1.0, 0.99, 0.96) * coatPow * 0.78) * softShadow;
    }
    if (isCharGlam) {
      // Crushed velvet grazing sheen (low metalness) OR ultra-fine pinpoint micro-sequin sparkle (metalness > 0.25)!
      if (uMetalness > 0.25) {
        float glint = pow(fHash(floor(vWorldPos.xy * 280.0 + vec2(vWorldPos.z * 280.0) + floor(V.xy * 5.0))), 26.0);
        spec += mix(vec3(1.0, 0.88, 0.96), vec3(1.0, 0.96, 0.84), uMetalness) * glint * 1.15 * (0.35 + 0.65 * ndl);
      } else {
        float sheenFold = 0.55 + 0.45 * sin(vWorldPos.y * 32.0 + vWorldPos.x * 18.0 + vWorldPos.z * 14.0);
        spec += mix(base.rgb * 1.35, vec3(1.0, 0.86, 0.95), 0.42) * pow(1.0 - max(dot(N, V), 0.0), 2.1) * sheenFold * 0.42;
      }
    }

    // 7. PLANAR REFLECTION + FRESNEL SKY/FLOODLIGHT MIRROR REFLECTION!
    float ndv = max(dot(N, V), 0.0);
    float fresnel = pow(1.0 - ndv, 3.1);
    vec3 R = reflect(-V, N);
    float reflElev = clamp(R.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 envRefl = mix(uGroundColor * 1.15, uSkyColor * 1.26, reflElev);
    float horizonBand = exp(-abs(R.y) * 6.0) * 0.25;
    envRefl += uSunColor * horizonBand;

    vec3 planarContrib = vec3(0.0);
    float floorReflAmt = uPlanarRefl;
    if (isFloor && floorReflAmt < 0.001) {
      // Automatic subtle glossy planar floor reflection (stronger on smooth/icy/wet courts & tarmac!)
      floorReflAmt = clamp((1.0 - effRough) * 0.42 + uSeasonSnow * 0.22 + 0.14, 0.0, 0.56);
    }
    if (isFloor && uFxLevel > 0.35 && floorReflAmt > 0.02) {
      // Flow-rippled reflection vector for mirrored objects & stadium lights!
      vec2 ripple = flowVector(vWorldPos.xz * 0.5, uTime) * (0.04 + 0.05 * uFlowStrength);
      vec3 reflDir = normalize(vec3(R.x + ripple.x, max(0.04, R.y), R.z + ripple.y));
      // Reflect stadium/sky overhead light strips
      float floodBands = pow(max(0.0, sin(vWorldPos.x * 0.28 + reflDir.x * 4.5) * cos(vWorldPos.z * 0.22 + reflDir.z * 4.5)), 6.0);
      planarContrib += (uSkyColor * 0.45 + uSunColor * 0.55) * floodBands * 0.26;

      // Reflect tracked live glowing/colored 3D scene objects onto the mirror plane!
      for (int i = 0; i < 10; i++) {
        if (i >= uReflCount) break;
        vec4 rp = uReflPos[i];
        vec4 rc = uReflCol[i];
        vec3 toRefl = rp.xyz - vWorldPos;
        float distR = length(toRefl);
        if (distR > 0.2 && distR < 55.0) {
          vec3 dirToObj = toRefl / distR;
          float align = max(0.0, dot(reflDir, dirToObj));
          float lobe = pow(align, mix(6.0, 26.0, 1.0 - effRough));
          float prox = 1.0 / (1.0 + distR * distR * 0.032);
          float glowBlob = lobe * prox * rc.a * (0.55 + rp.w * 0.35);
          planarContrib += rc.rgb * glowBlob * 0.95;
        }
      }
      planarContrib *= floorReflAmt * (0.28 + 0.72 * fresnel) * softShadow;
    }

    float skinRimL = dot(base.rgb, vec3(0.299, 0.587, 0.114));
    vec3 rimCol = isCharMatteBlack
      ? vec3(0.0)
      : isCharLipGloss
        ? mix(base.rgb * 1.35, vec3(1.0, 0.88, 0.92), 0.35)
        : isCharSkin
          ? mix(base.rgb * 1.48, vec3(1.0, 0.90, 0.82), 0.10 + 0.14 * clamp(skinRimL * 1.5, 0.0, 1.0))
          : isCharHair
            ? mix(base.rgb * 1.55, vec3(1.0, 0.94, 0.88), 0.18)
            : isCharGlam
              ? mix(base.rgb * 1.45, vec3(1.0, 0.84, 0.96), 0.45)
              : envRefl;
    vec3 rim = rimCol * pow(1.0 - ndv, isCharSkin ? 3.1 : 3.2) * (isCharMatteBlack ? 0.0 : isCharLipGloss ? 0.24 : isCharSkin ? 0.16 * (0.45 + 0.55 * hemi) : isCharHair ? 0.16 : isCharGlam ? 0.54 : isCharCloth ? 0.30 : mix(0.16, 0.88, clamp(uMetalness + (1.0 - effRough) * 0.48, 0.0, 1.0)));

    // 11. EMISSIVE BOOST (preserved in HDR for Bloom extraction!)
    vec3 emissiveTerm = base.rgb * uEmissive * 1.38;
    vec3 lit = base.rgb * (ambient + diffuse) + spec + rim + planarContrib + emissiveTerm;

    // Smooth atmospheric perspective horizon fog
    float dist = length(uCamPos - vWorldPos);
    float fogFactor = clamp((dist - uFogStart) / max(1.0, uFogEnd - uFogStart), 0.0, 1.0);
    vec3 finalRgb = mix(lit, uFogColor, fogFactor * fogFactor * 0.84);

    if (uPostActive < 0.5) {
      // Inline ACES Filmic Tone Mapping when rendering directly without FBO post-pass
      vec3 x = max(vec3(0.0), finalRgb * 1.08);
      finalRgb = clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
      float luma = dot(finalRgb, vec3(0.299, 0.587, 0.114));
      finalRgb = clamp(mix(vec3(luma), finalRgb, 1.11), 0.0, 1.0);
      finalRgb = pow(finalRgb, vec3(0.94));
    } else {
      // Soft HDR pre-encode so Emissive > 0.72 stands out crisply for Bloom pass without hard clipping!
      finalRgb = finalRgb / (vec3(1.0) + finalRgb * 0.24);
    }

    gl_FragColor = vec4(finalRgb, base.a);
  }
`;

// =========================================================================
// 2B. GPU 3D PARTICLE SYSTEM SHADERS (ALPHA-MASKED ADDITIVE MOTES & SPARKS)
// =========================================================================
const PARTICLE_VERT_SRC = `
  precision highp float;
  attribute vec3 aPos;
  attribute vec4 aColor;
  attribute float aSize;

  uniform mat4 uVP;
  uniform float uPixelScale;

  varying vec4 vColor;

  void main() {
    vec4 clip = uVP * vec4(aPos, 1.0);
    gl_Position = clip;
    float depth = max(1.0, clip.w);
    gl_PointSize = clamp((aSize * uPixelScale) / depth, 2.0, 38.0);
    vColor = aColor;
  }
`;

const PARTICLE_FRAG_SRC = `
  precision highp float;
  varying vec4 vColor;

  void main() {
    vec2 p = gl_PointCoord - vec2(0.5);
    float r = length(p) * 2.0;
    if (r > 1.0) discard; // Alpha-masked soft circular particle sprite
    float core = exp(-r * r * 4.2);
    float halo = smoothstep(1.0, 0.15, r) * 0.55;
    float a = (core + halo) * vColor.a;
    gl_FragColor = vec4(vColor.rgb * (1.0 + core * 0.7), a);
  }
`;

// =========================================================================
// 2C. FULLSCREEN POST-PROCESSING SHADERS:
//     • EMISSIVE + BLOOM (Threshold Extract + Separable 9-Tap Gaussian Blur)
//     • VOLUMETRIC LIGHTING (Crepuscular God-Rays + Fractal Dust Scattering)
//     • SCREEN-SPACE AMBIENT OCCLUSION (SSAO Micro-Cavity) + ACES FILMIC
// =========================================================================
const POST_VERT_SRC = `
  precision highp float;
  attribute vec2 aQuad;
  varying vec2 vUv;
  void main() {
    vUv = aQuad * 0.5 + 0.5;
    gl_Position = vec4(aQuad, 0.0, 1.0);
  }
`;

const BLOOM_EXTRACT_FRAG_SRC = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uScene;
  uniform float uThreshold;

  void main() {
    vec3 c = texture2D(uScene, vUv).rgb;
    float br = max(max(c.r, c.g), c.b);
    float knee = 0.22;
    float soft = clamp((br - uThreshold + knee) / (2.0 * knee), 0.0, 1.0);
    float contrib = max(br - uThreshold, soft * soft * knee) / max(0.0001, br);
    gl_FragColor = vec4(c * clamp(contrib, 0.0, 1.6), 1.0);
  }
`;

const BLOOM_BLUR_FRAG_SRC = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTex;
  uniform vec2 uDir;

  void main() {
    vec3 sum = texture2D(uTex, vUv).rgb * 0.227027;
    sum += texture2D(uTex, vUv + uDir * 1.384615).rgb * 0.316216;
    sum += texture2D(uTex, vUv - uDir * 1.384615).rgb * 0.316216;
    sum += texture2D(uTex, vUv + uDir * 3.230769).rgb * 0.070270;
    sum += texture2D(uTex, vUv - uDir * 3.230769).rgb * 0.070270;
    gl_FragColor = vec4(sum, 1.0);
  }
`;

const POST_COMPOSITE_FRAG_SRC = `
  precision highp float;
  varying vec2 vUv;

  uniform sampler2D uScene;
  uniform sampler2D uBloom;
  uniform vec2 uTexel;
  uniform vec2 uSunUv;
  uniform vec3 uSunColor;
  uniform float uSunVis;
  uniform float uBloomStrength;
  uniform float uVolStrength;
  uniform float uAoStrength;
  uniform float uTime;

  float pHash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  float pNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(pHash(i), pHash(i + vec2(1.0, 0.0)), u.x),
      mix(pHash(i + vec2(0.0, 1.0)), pHash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    vec3 scene = texture2D(uScene, vUv).rgb;
    vec3 bloom = texture2D(uBloom, vUv).rgb;

    // 6B. SCREEN-SPACE AMBIENT OCCLUSION (4-tap micro-cavity contrast + subtle lens vignette AO)
    float ssao = 1.0;
    if (uAoStrength > 0.01) {
      vec3 cL = texture2D(uScene, vUv + vec2(-uTexel.x * 2.2, 0.0)).rgb;
      vec3 cR = texture2D(uScene, vUv + vec2( uTexel.x * 2.2, 0.0)).rgb;
      vec3 cU = texture2D(uScene, vUv + vec2(0.0,  uTexel.y * 2.2)).rgb;
      vec3 cD = texture2D(uScene, vUv + vec2(0.0, -uTexel.y * 2.2)).rgb;
      float lC = dot(scene, vec3(0.299, 0.587, 0.114));
      float lAvg = dot((cL + cR + cU + cD) * 0.25, vec3(0.299, 0.587, 0.114));
      float cavity = clamp((lAvg - lC) * 2.4, 0.0, 0.34);
      vec2 vc = vUv - 0.5;
      float edgeAo = smoothstep(0.46, 0.92, length(vc));
      ssao = 1.0 - (cavity * 0.52 + edgeAo * 0.14) * uAoStrength;
    }

    // 10. VOLUMETRIC LIGHTING (10-tap crepuscular god-rays + animated fractal dust shafts!)
    vec3 volRays = vec3(0.0);
    if (uVolStrength > 0.01) {
      vec2 sunPos = clamp(uSunUv, vec2(-0.25), vec2(1.25));
      vec2 delta = (vUv - sunPos) * (0.48 / 10.0);
      vec2 uvS = vUv;
      float illum = 1.0;
      float accum = 0.0;
      for (int i = 0; i < 10; i++) {
        uvS -= delta;
        vec2 cl = clamp(uvS, vec2(0.002), vec2(0.998));
        vec3 sCol = texture2D(uBloom, cl).rgb;
        float bLuma = dot(sCol, vec3(0.3, 0.55, 0.15));
        accum += bLuma * illum;
        illum *= 0.86;
      }
      // Subtle animated fractal atmospheric light beam from upper stadium/sky corner
      vec2 rayDir = vUv - sunPos;
      float ang = atan(rayDir.y, rayDir.x);
      float rayDist = length(rayDir);
      float shaft = pNoise(vec2(ang * 5.5 + uTime * 0.12, rayDist * 2.2 - uTime * 0.18));
      float shaftMask = smoothstep(1.35, 0.04, rayDist) * (0.35 + 0.65 * shaft) * smoothstep(0.0, 0.82, vUv.y);
      volRays = uSunColor * (accum * 0.085 + shaftMask * 0.095 * uSunVis) * uVolStrength;
    }

    // Combine linear scene + SSAO + Additive Bloom + Volumetric God-Rays
    vec3 col = scene * ssao + bloom * uBloomStrength + volRays;

    // ACES Filmic Tone Mapping + Cinematic Vibrance
    vec3 x = max(vec3(0.0), col * 1.18);
    col = clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
    float luma = dot(col, vec3(0.299, 0.587, 0.114));
    col = clamp(mix(vec3(luma), col, 1.12), 0.0, 1.0);
    col = pow(col, vec3(0.94));

    gl_FragColor = vec4(col, 1.0);
  }
`;

// =========================================================================
// 3. PROCEDURAL 3D GEOMETRY BUILDERS
// =========================================================================
function buildBoxGeom() {
  const faces = [
    // +Z
    { n: [0, 0, 1], v: [[-0.5,-0.5,0.5],[0.5,-0.5,0.5],[0.5,0.5,0.5],[-0.5,0.5,0.5]] },
    // -Z
    { n: [0, 0, -1], v: [[0.5,-0.5,-0.5],[-0.5,-0.5,-0.5],[-0.5,0.5,-0.5],[0.5,0.5,-0.5]] },
    // +Y
    { n: [0, 1, 0], v: [[-0.5,0.5,0.5],[0.5,0.5,0.5],[0.5,0.5,-0.5],[-0.5,0.5,-0.5]] },
    // -Y
    { n: [0, -1, 0], v: [[-0.5,-0.5,-0.5],[0.5,-0.5,-0.5],[0.5,-0.5,0.5],[-0.5,-0.5,0.5]] },
    // +X
    { n: [1, 0, 0], v: [[0.5,-0.5,0.5],[0.5,-0.5,-0.5],[0.5,0.5,-0.5],[0.5,0.5,0.5]] },
    // -X
    { n: [-1, 0, 0], v: [[-0.5,-0.5,-0.5],[-0.5,-0.5,0.5],[-0.5,0.5,0.5],[-0.5,0.5,-0.5]] }
  ];
  const pos = [], norm = [], uv = [], idx = [];
  let base = 0;
  faces.forEach((f) => {
    const uvs = [[0,0],[1,0],[1,1],[0,1]];
    f.v.forEach((p, i) => {
      pos.push(p[0], p[1], p[2]);
      norm.push(f.n[0], f.n[1], f.n[2]);
      uv.push(uvs[i][0], uvs[i][1]);
    });
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    base += 4;
  });
  return { pos, norm, uv, idx };
}

function buildPlaneGeom(segs = 1) {
  if (segs <= 1) {
    return {
      pos: [-0.5, 0, 0.5, 0.5, 0, 0.5, 0.5, 0, -0.5, -0.5, 0, -0.5],
      norm: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0],
      uv: [0, 1, 1, 1, 1, 0, 0, 0],
      idx: [0, 1, 2, 0, 2, 3]
    };
  }
  const pos = [], norm = [], uv = [], idx = [];
  for (let z = 0; z <= segs; z++) {
    const vz = z / segs;
    for (let x = 0; x <= segs; x++) {
      const vx = x / segs;
      pos.push(vx - 0.5, 0, vz - 0.5);
      norm.push(0, 1, 0);
      uv.push(vx, vz);
    }
  }
  const row = segs + 1;
  for (let z = 0; z < segs; z++) {
    for (let x = 0; x < segs; x++) {
      const a = z * row + x;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }
  return { pos, norm, uv, idx };
}

function buildSphereGeom(latBands = 10, lonBands = 14) {
  const pos = [], norm = [], uv = [], idx = [];
  for (let lat = 0; lat <= latBands; lat++) {
    const th = (lat * Math.PI) / latBands;
    const sinT = Math.sin(th), cosT = Math.cos(th);
    for (let lon = 0; lon <= lonBands; lon++) {
      const ph = (lon * 2 * Math.PI) / lonBands;
      const x = Math.cos(ph) * sinT;
      const y = cosT;
      const z = Math.sin(ph) * sinT;
      pos.push(x * 0.5, y * 0.5, z * 0.5);
      norm.push(x, y, z);
      uv.push(lon / lonBands, lat / latBands);
    }
  }
  for (let lat = 0; lat < latBands; lat++) {
    for (let lon = 0; lon < lonBands; lon++) {
      const first = lat * (lonBands + 1) + lon;
      const second = first + lonBands + 1;
      // True outward CCW winding so gl_FrontFacing is TRUE on outer sphere surface (fixes inverted lighting on joints, eyes & props!)
      idx.push(first, first + 1, second, second, first + 1, second + 1);
    }
  }
  return { pos, norm, uv, idx };
}

function buildCylinderGeom(segs = 14, topR = 0.5, botR = 0.5) {
  const pos = [], norm = [], uv = [], idx = [];
  // Side ring
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    pos.push(ca * topR, 0.5, sa * topR, ca * botR, -0.5, sa * botR);
    norm.push(ca, 0, sa, ca, 0, sa);
    uv.push(i / segs, 0, i / segs, 1);
  }
  for (let i = 0; i < segs; i++) {
    const k = i * 2;
    // True outward CCW winding on cylinder wall so gl_FrontFacing is TRUE (matches top/bottom caps & lofted meshes!)
    idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
  }
  // Top cap
  const topCenter = pos.length / 3;
  pos.push(0, 0.5, 0); norm.push(0, 1, 0); uv.push(0.5, 0.5);
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    pos.push(Math.cos(a) * topR, 0.5, Math.sin(a) * topR);
    norm.push(0, 1, 0);
    uv.push(0.5 + Math.cos(a) * 0.5, 0.5 + Math.sin(a) * 0.5);
  }
  for (let i = 0; i < segs; i++) idx.push(topCenter, topCenter + 1 + i + 1, topCenter + 1 + i);
  // Bottom cap
  const botCenter = pos.length / 3;
  pos.push(0, -0.5, 0); norm.push(0, -1, 0); uv.push(0.5, 0.5);
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    pos.push(Math.cos(a) * botR, -0.5, Math.sin(a) * botR);
    norm.push(0, -1, 0);
    uv.push(0.5 + Math.cos(a) * 0.5, 0.5 + Math.sin(a) * 0.5);
  }
  for (let i = 0; i < segs; i++) idx.push(botCenter, botCenter + 1 + i, botCenter + 1 + i + 1);
  return { pos, norm, uv, idx };
}

// =========================================================================
// 4. PROCEDURAL HIGH-RES TEXTURE GENERATORS (GRASS, ASPHALT, SOCCER BALL)
// =========================================================================
export function createFifaPitchCanvasTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const g = c.getContext('2d');

  // Rich alternating Champions League mowed turf stripes
  const stripes = 18;
  for (let i = 0; i < stripes; i++) {
    g.fillStyle = i % 2 === 0 ? '#1f7a38' : '#248940';
    g.fillRect((i / stripes) * 1024, 0, 1024 / stripes + 1, 1024);
  }
  // Subtle organic turf grain
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    g.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.045)';
    g.fillRect(x, y, 2, 2);
  }

  // Crisp official FIFA pitch markings (105m x 68m mapped onto UV [0..1])
  const padX = 34;
  const padY = 44;
  const pw = 1024 - padX * 2;
  const ph = 1024 - padY * 2;
  g.strokeStyle = 'rgba(255,255,255,0.94)';
  g.lineWidth = 6;
  g.strokeRect(padX, padY, pw, ph);

  // Halfway line & center circle
  g.beginPath();
  g.moveTo(512, padY);
  g.lineTo(512, padY + ph);
  g.stroke();
  g.beginPath();
  g.arc(512, 512, 86, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.arc(512, 512, 7, 0, Math.PI * 2);
  g.fill();

  // Left & Right Penalty Boxes + 6-Yard Boxes + Penalty Spots & Arcs
  const boxW = pw * 0.157;
  const boxH = ph * 0.59;
  const smallW = pw * 0.052;
  const smallH = ph * 0.27;
  // Left
  g.strokeRect(padX, 512 - boxH * 0.5, boxW, boxH);
  g.strokeRect(padX, 512 - smallH * 0.5, smallW, smallH);
  g.beginPath(); g.arc(padX + pw * 0.105, 512, 6, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(padX + pw * 0.105, 512, 76, -0.68, 0.68); g.stroke();
  // Right
  g.strokeRect(padX + pw - boxW, 512 - boxH * 0.5, boxW, boxH);
  g.strokeRect(padX + pw - smallW, 512 - smallH * 0.5, smallW, smallH);
  g.beginPath(); g.arc(padX + pw - pw * 0.105, 512, 6, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(padX + pw - pw * 0.105, 512, 76, Math.PI - 0.68, Math.PI + 0.68); g.stroke();

  // Corner arcs
  const cr = 18;
  [[padX, padY, 0, Math.PI * 0.5], [padX + pw, padY, Math.PI * 0.5, Math.PI], [padX + pw, padY + ph, Math.PI, Math.PI * 1.5], [padX, padY + ph, Math.PI * 1.5, Math.PI * 2]].forEach(([cx, cy, a0, a1]) => {
    g.beginPath(); g.arc(cx, cy, cr, a0, a1); g.stroke();
  });

  return c;
}

export function createTrackAsphaltCanvasTexture({ kerbA = '#dc2626', kerbB = '#f8fafc', laneCol = 'rgba(255,255,255,0.22)' } = {}) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d');

  // Deep realistic FIA Grade-1 dark tarmac
  g.fillStyle = '#252932';
  g.fillRect(0, 0, 512, 512);

  // Rubbered-in racing groove in the middle
  const groove = g.createLinearGradient(0, 0, 512, 0);
  groove.addColorStop(0, 'rgba(15,18,24,0.0)');
  groove.addColorStop(0.28, 'rgba(12,14,18,0.42)');
  groove.addColorStop(0.5, 'rgba(10,12,16,0.52)');
  groove.addColorStop(0.72, 'rgba(12,14,18,0.42)');
  groove.addColorStop(1, 'rgba(15,18,24,0.0)');
  g.fillStyle = groove;
  g.fillRect(0, 0, 512, 512);

  // Asphalt aggregate speckle grain
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    g.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.12)';
    g.fillRect(x, y, 2, 2);
  }

  // Crisp FIA Track Limit White Lines
  g.fillStyle = 'rgba(255,255,255,0.92)';
  g.fillRect(36, 0, 10, 512);
  g.fillRect(512 - 46, 0, 10, 512);

  // Subtle dashed center racing reference
  g.fillStyle = laneCol;
  for (let y = 0; y < 512; y += 64) {
    g.fillRect(253, y, 6, 30);
  }

  // Painted Red/White (or Monza/Monaco) FIA Apex Kerbs on edges
  for (let y = 0; y < 512; y += 64) {
    const col = ((y / 64) | 0) % 2 === 0 ? kerbA : kerbB;
    g.fillStyle = col;
    g.fillRect(0, y, 34, 64);
    g.fillRect(512 - 34, y, 34, 64);
  }
  return c;
}

export function createRocketBallCanvasTexture() {
  const W = 1024;
  const H = 512;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');

  // Brushed metallic titanium-silver chassis gradient (zero harsh polka dots!)
  const baseGrad = g.createLinearGradient(0, 0, 0, H);
  baseGrad.addColorStop(0.0, '#334155');
  baseGrad.addColorStop(0.16, '#cbd5e1');
  baseGrad.addColorStop(0.35, '#f1f5f9');
  baseGrad.addColorStop(0.50, '#ffffff');
  baseGrad.addColorStop(0.65, '#f1f5f9');
  baseGrad.addColorStop(0.84, '#cbd5e1');
  baseGrad.addColorStop(1.0, '#334155');
  g.fillStyle = baseGrad;
  g.fillRect(0, 0, W, H);

  // Mid-sphere armored geometric tech panels (3 clean latitude bands x 8 seamlessly tiling columns)
  const bands = [
    { y0: 84, y1: 198, cols: 8, offset: 0, accent: '#38bdf8' },
    { y0: 198, y1: 314, cols: 8, offset: 0.5, accent: '#facc15' },
    { y0: 314, y1: 428, cols: 8, offset: 0, accent: '#38bdf8' }
  ];
  bands.forEach((b) => {
    const colW = W / b.cols;
    const bh = b.y1 - b.y0;
    for (let col = -1; col <= b.cols; col++) {
      const px = (col + b.offset) * colW;
      // Subtle alternating metallic plate shading
      g.fillStyle = col % 2 === 0 ? 'rgba(226, 232, 240, 0.55)' : 'rgba(248, 250, 252, 0.72)';
      g.fillRect(px + 5, b.y0 + 5, colW - 10, bh - 10);

      // Chamfered inner carbon-titanium octagon/hex armor medallion
      const cx = px + colW * 0.5;
      const cy = b.y0 + bh * 0.5;
      const rx = colW * 0.30;
      const ry = bh * 0.31;
      g.fillStyle = '#1e293b';
      g.strokeStyle = '#64748b';
      g.lineWidth = 3;
      g.beginPath();
      for (let k = 0; k < 6; k++) {
        const ang = (Math.PI / 3) * k;
        const vx = cx + Math.cos(ang) * rx;
        const vy = cy + Math.sin(ang) * ry;
        if (k === 0) g.moveTo(vx, vy);
        else g.lineTo(vx, vy);
      }
      g.closePath();
      g.fill();
      g.stroke();

      // Inner brushed metallic hex inlay
      g.fillStyle = '#334155';
      g.beginPath();
      for (let k = 0; k < 6; k++) {
        const ang = (Math.PI / 3) * k;
        const vx = cx + Math.cos(ang) * (rx * 0.66);
        const vy = cy + Math.sin(ang) * (ry * 0.66);
        if (k === 0) g.moveTo(vx, vy);
        else g.lineTo(vx, vy);
      }
      g.closePath();
      g.fill();

      // Glowing Rocket League LED core node inside each armor panel!
      g.fillStyle = b.accent;
      g.beginPath();
      g.arc(cx, cy, 7.5, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(cx, cy, 3.2, 0, Math.PI * 2);
      g.fill();

      // Dark recessed vertical seam lines between armor plates
      g.strokeStyle = '#0f172a';
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(px, b.y0);
      g.lineTo(px, b.y1);
      g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.65)';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(px + 4, b.y0 + 3);
      g.lineTo(px + 4, b.y1 - 3);
      g.stroke();
    }
  });

  // Crisp latitude seam channels & glowing cyan equatorial speed belt
  [84, 198, 314, 428].forEach((y, idx) => {
    g.fillStyle = '#0f172a';
    g.fillRect(0, y - 4, W, 8);
    g.fillStyle = idx === 1 || idx === 2 ? '#38bdf8' : '#94a3b8';
    g.fillRect(0, y - 1.5, W, 3);
  });

  // Solid armored carbon-steel polar hub caps (eliminates ALL equirectangular pole pinching!)
  g.fillStyle = '#1e293b';
  g.fillRect(0, 0, W, 80);
  g.fillRect(0, H - 80, W, 80);
  g.fillStyle = '#0f172a';
  g.fillRect(0, 0, W, 42);
  g.fillRect(0, H - 42, W, 42);
  g.fillStyle = '#38bdf8';
  g.fillRect(0, 42, W, 5);
  g.fillRect(0, H - 47, W, 5);

  return c;
}

export function createSoccerBallCanvasTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#f8fafc';
  g.fillRect(0, 0, 256, 128);
  g.fillStyle = '#111827';
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 8; col++) {
      if ((row + col) % 2 === 0) {
        g.beginPath();
        g.arc(col * 32 + 16, row * 32 + 16, 10, 0, Math.PI * 2);
        g.fill();
      }
    }
  }
  return c;
}

export function createProceduralMaterialCanvas(kind = 'marble', size = 256) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  const img = g.createImageData(size, size);
  const data = img.data;
  const hash = (x, y) => {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };
  const vnoise = (x, y) => {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = hash(ix, iy), b = hash(ix + 1, iy);
    const cc = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
    return a + (b - a) * ux + (cc - a) * uy + (a - b - cc + d) * ux * uy;
  };
  const fbm2 = (x, y) => {
    let v = 0, a = 0.5, f = 1;
    for (let o = 0; o < 4; o++) {
      v += a * vnoise(x * f, y * f);
      f *= 2.02;
      a *= 0.5;
    }
    return v;
  };
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size, v = y / size;
      const n = fbm2(u * 8, v * 8);
      let r = 200, gr = 200, b = 210, a = 255;
      if (kind === 'marble') {
        const vein = Math.pow(Math.abs(Math.sin((u * 5 + v * 2 + n * 2.8) * Math.PI)), 0.35);
        r = 185 + vein * 60; gr = 190 + vein * 58; b = 205 + vein * 48;
      } else if (kind === 'water' || kind === 'energy') {
        const ridge = 1 - Math.abs(fbm2(u * 10 + n, v * 10 - n) * 2 - 1);
        const caust = Math.pow(ridge, 3);
        r = kind === 'energy' ? 85 + caust * 170 : 35 + caust * 165;
        gr = kind === 'energy' ? 140 + caust * 115 : 135 + caust * 120;
        b = 215 + caust * 40;
      } else if (kind === 'wood') {
        const ring = Math.sin((v * 18 + n * 3.6) * Math.PI) * 0.5 + 0.5;
        r = 148 + ring * 58; gr = 96 + ring * 44; b = 52 + ring * 26;
      } else if (kind === 'carbon') {
        const wv = ((x >> 2) + (y >> 2)) & 1;
        const base = wv ? 44 : 26;
        r = base + n * 18; gr = base + 3 + n * 18; b = base + 8 + n * 20;
      } else if (kind === 'foliage') {
        const d = Math.hypot(u - 0.5, v - 0.5) * 2;
        const mask = (1 - d) * 0.65 + n * 0.55;
        r = 44 + n * 55; gr = 128 + n * 78; b = 52 + n * 38;
        a = mask > 0.38 ? 255 : 0;
      }
      const idx = (y * size + x) * 4;
      data[idx] = Math.min(255, Math.max(0, r));
      data[idx + 1] = Math.min(255, Math.max(0, gr));
      data[idx + 2] = Math.min(255, Math.max(0, b));
      data[idx + 3] = a;
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}

// =========================================================================
// 5. MAIN WEBGL 3D ENGINE CLASS (11-FEATURE AAA PIPELINE!)
// =========================================================================
const MAX_GPU_PARTICLES = 160;
const MAX_CASTERS = 12;
const MAX_REFLECTORS = 10;

export class VelvetWebGL3D {
  constructor(canvas) {
    this.canvas = canvas;
    if (canvas && canvas.dataset) {
      canvas.dataset.velvetWebgl = '1';
    }
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' })
      || canvas.getContext('webgl', { antialias: true, alpha: false });
    if (!gl) throw new Error('WebGL unavailable');
    this.gl = gl;

    this.program = this._compileProgram(VERT_SRC, FRAG_SRC);
    gl.useProgram(this.program);

    this.loc = {
      aPos: gl.getAttribLocation(this.program, 'aPos'),
      aNorm: gl.getAttribLocation(this.program, 'aNorm'),
      aUv: gl.getAttribLocation(this.program, 'aUv'),
      uModel: gl.getUniformLocation(this.program, 'uModel'),
      uVP: gl.getUniformLocation(this.program, 'uVP'),
      uTime: gl.getUniformLocation(this.program, 'uTime'),
      uDisplacement: gl.getUniformLocation(this.program, 'uDisplacement'),
      uFlowStrength: gl.getUniformLocation(this.program, 'uFlowStrength'),
      uSoftWind: gl.getUniformLocation(this.program, 'uSoftWind'),
      uSoftFlex: gl.getUniformLocation(this.program, 'uSoftFlex'),
      uBodyCol: gl.getUniformLocation(this.program, 'uBodyCol'),
      uBustCol: gl.getUniformLocation(this.program, 'uBustCol'),
      uStudioSurf: gl.getUniformLocation(this.program, 'uStudioSurf'),
      uColor: gl.getUniformLocation(this.program, 'uColor'),
      uCamPos: gl.getUniformLocation(this.program, 'uCamPos'),
      uSunDir: gl.getUniformLocation(this.program, 'uSunDir'),
      uSunColor: gl.getUniformLocation(this.program, 'uSunColor'),
      uSkyColor: gl.getUniformLocation(this.program, 'uSkyColor'),
      uGroundColor: gl.getUniformLocation(this.program, 'uGroundColor'),
      uFogColor: gl.getUniformLocation(this.program, 'uFogColor'),
      uFogStart: gl.getUniformLocation(this.program, 'uFogStart'),
      uFogEnd: gl.getUniformLocation(this.program, 'uFogEnd'),
      uRoughness: gl.getUniformLocation(this.program, 'uRoughness'),
      uMetalness: gl.getUniformLocation(this.program, 'uMetalness'),
      uEmissive: gl.getUniformLocation(this.program, 'uEmissive'),
      uUseTex: gl.getUniformLocation(this.program, 'uUseTex'),
      uUvScale: gl.getUniformLocation(this.program, 'uUvScale'),
      uTex: gl.getUniformLocation(this.program, 'uTex'),
      uSeasonSnow: gl.getUniformLocation(this.program, 'uSeasonSnow'),
      uPostActive: gl.getUniformLocation(this.program, 'uPostActive'),
      uAlphaMask: gl.getUniformLocation(this.program, 'uAlphaMask'),
      uAlphaCutout: gl.getUniformLocation(this.program, 'uAlphaCutout'),
      uProcTex: gl.getUniformLocation(this.program, 'uProcTex'),
      uPlanarRefl: gl.getUniformLocation(this.program, 'uPlanarRefl'),
      uFxLevel: gl.getUniformLocation(this.program, 'uFxLevel'),
      uCasterCount: gl.getUniformLocation(this.program, 'uCasterCount'),
      uCasters: gl.getUniformLocation(this.program, 'uCasters'),
      uReflCount: gl.getUniformLocation(this.program, 'uReflCount'),
      uReflPos: gl.getUniformLocation(this.program, 'uReflPos'),
      uReflCol: gl.getUniformLocation(this.program, 'uReflCol')
    };

    // GPU 3D Particle System program & dynamic buffers
    this._initParticles();

    // Offscreen FBO HDR Bloom + Volumetric God-Rays + SSAO pipeline
    this._initPostPipeline();

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    this.projMat = mat4.create();
    this.viewMat = mat4.create();
    this.vpMat = mat4.create();
    this.tmpMat = mat4.create();
    this.tmpMat2 = mat4.create();
    this.camPos = [0, 10, 20];
    this.camTarget = [0, 0, 0];

    this.meshes = {
      box: this.uploadMesh(buildBoxGeom()),
      plane: this.uploadMesh(buildPlaneGeom(1)),
      planeHi: this.uploadMesh(buildPlaneGeom(18)),
      sphere: this.uploadMesh(buildSphereGeom(10, 14)),
      sphereHi: this.uploadMesh(buildSphereGeom(24, 36)),
      cyl: this.uploadMesh(buildCylinderGeom(14, 0.5, 0.5)),
      cone: this.uploadMesh(buildCylinderGeom(12, 0.04, 0.5)),
      wheel: this.uploadMesh(buildCylinderGeom(16, 0.5, 0.5))
    };

    this.textures = {};
    this._activeMesh = null;
    this._activeTex = null;

    // Automatic Soft Shadow Casters & Planar Reflectors (zero-overhead frame-coherent capture!)
    this._nextCasters = [];
    this._casterBuf = new Float32Array(MAX_CASTERS * 4);
    this._casterCount = 0;
    this._nextReflectors = [];
    this._reflPosBuf = new Float32Array(MAX_REFLECTORS * 4);
    this._reflColBuf = new Float32Array(MAX_REFLECTORS * 4);
    this._reflCount = 0;

    this._startMs = performance.now();
    this._lastFrameMs = this._startMs;
    this._timeSec = 0;
    this._frameOpen = false;
    this._microtaskScheduled = false;
    this._usingPostThisFrame = false;
    this._disposed = false;

    this.setEnvironment({});
    if (typeof window !== 'undefined') {
      window.__velvetWebGL3dActive = {
        features: [
          'Displacement Mapping', 'Fractal (fBM & Ridged)', 'Alpha Masking', 'Procedural Textures',
          'Soft Shadows (Multi-Caster PCF)', 'Ambient Occlusion (Contact + Caster + Cavity + SSAO)',
          'Planar Reflection (Fresnel Mirror)', 'Flow Map (Dual-Phase Curl)', 'GPU 3D Particle System',
          'Volumetric Lighting (God-Rays)', 'Emissive + Bloom (FBO Separable Gaussian)'
        ],
        postPipeline: Boolean(this._postReady)
      };
    }
  }

  _getFxLevel() {
    const mode = (typeof window !== 'undefined' && window.__velvetFxQuality) || 'ultra';
    if (mode === 'off') return 0.0;
    if (mode === 'lite') return 0.5;
    if (mode === 'high') return 0.85;
    return 1.0;
  }

  _initParticles() {
    const gl = this.gl;
    try {
      this._partProg = this._compileProgram(PARTICLE_VERT_SRC, PARTICLE_FRAG_SRC);
      this._partLoc = {
        aPos: gl.getAttribLocation(this._partProg, 'aPos'),
        aColor: gl.getAttribLocation(this._partProg, 'aColor'),
        aSize: gl.getAttribLocation(this._partProg, 'aSize'),
        uVP: gl.getUniformLocation(this._partProg, 'uVP'),
        uPixelScale: gl.getUniformLocation(this._partProg, 'uPixelScale')
      };
      this._partPosData = new Float32Array(MAX_GPU_PARTICLES * 3);
      this._partColData = new Float32Array(MAX_GPU_PARTICLES * 4);
      this._partSizeData = new Float32Array(MAX_GPU_PARTICLES);
      this._partPosBuf = gl.createBuffer();
      this._partColBuf = gl.createBuffer();
      this._partSizeBuf = gl.createBuffer();
      this._particles = [];
      this._ambientSeedsInit = false;
    } catch {
      this._partProg = null;
      this._particles = [];
    }
  }

  _createRenderTarget(w, h, withDepth = false) {
    const gl = this.gl;
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    let rbo = null;
    if (withDepth) {
      rbo = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, rbo);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rbo);
    }
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (!ok) {
      try { gl.deleteTexture(tex); } catch {}
      if (rbo) try { gl.deleteRenderbuffer(rbo); } catch {}
      try { gl.deleteFramebuffer(fbo); } catch {}
      return null;
    }
    return { fbo, tex, rbo, w, h };
  }

  _deleteRenderTarget(rt) {
    if (!rt) return;
    const gl = this.gl;
    try { gl.deleteTexture(rt.tex); } catch {}
    if (rt.rbo) try { gl.deleteRenderbuffer(rt.rbo); } catch {}
    try { gl.deleteFramebuffer(rt.fbo); } catch {}
  }

  _initPostPipeline() {
    const gl = this.gl;
    try {
      this._bloomExtractProg = this._compileProgram(POST_VERT_SRC, BLOOM_EXTRACT_FRAG_SRC);
      this._bloomBlurProg = this._compileProgram(POST_VERT_SRC, BLOOM_BLUR_FRAG_SRC);
      this._postCompProg = this._compileProgram(POST_VERT_SRC, POST_COMPOSITE_FRAG_SRC);
      this._quadBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this._quadBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      this._postLoc = {
        exQuad: gl.getAttribLocation(this._bloomExtractProg, 'aQuad'),
        exScene: gl.getUniformLocation(this._bloomExtractProg, 'uScene'),
        exThresh: gl.getUniformLocation(this._bloomExtractProg, 'uThreshold'),
        blQuad: gl.getAttribLocation(this._bloomBlurProg, 'aQuad'),
        blTex: gl.getUniformLocation(this._bloomBlurProg, 'uTex'),
        blDir: gl.getUniformLocation(this._bloomBlurProg, 'uDir'),
        cpQuad: gl.getAttribLocation(this._postCompProg, 'aQuad'),
        cpScene: gl.getUniformLocation(this._postCompProg, 'uScene'),
        cpBloom: gl.getUniformLocation(this._postCompProg, 'uBloom'),
        cpTexel: gl.getUniformLocation(this._postCompProg, 'uTexel'),
        cpSunUv: gl.getUniformLocation(this._postCompProg, 'uSunUv'),
        cpSunCol: gl.getUniformLocation(this._postCompProg, 'uSunColor'),
        cpSunVis: gl.getUniformLocation(this._postCompProg, 'uSunVis'),
        cpBloomStr: gl.getUniformLocation(this._postCompProg, 'uBloomStrength'),
        cpVolStr: gl.getUniformLocation(this._postCompProg, 'uVolStrength'),
        cpAoStr: gl.getUniformLocation(this._postCompProg, 'uAoStrength'),
        cpTime: gl.getUniformLocation(this._postCompProg, 'uTime')
      };
      this._sceneRT = null;
      this._bloomRTA = null;
      this._bloomRTB = null;
      this._postReady = true;
    } catch {
      this._postReady = false;
    }
  }

  _ensurePostBuffers() {
    if (!this._postReady) return false;
    const w = Math.max(2, this.canvas.width | 0);
    const h = Math.max(2, this.canvas.height | 0);
    if (this._sceneRT && this._sceneRT.w === w && this._sceneRT.h === h) return true;
    this._deleteRenderTarget(this._sceneRT);
    this._deleteRenderTarget(this._bloomRTA);
    this._deleteRenderTarget(this._bloomRTB);
    const isLite = (typeof window !== 'undefined' && window.__velvetFxQuality === 'lite');
    const bloomScale = isLite ? 0.25 : 0.5;
    const bw = Math.max(2, (w * bloomScale) | 0);
    const bh = Math.max(2, (h * bloomScale) | 0);
    this._sceneRT = this._createRenderTarget(w, h, true);
    this._bloomRTA = this._createRenderTarget(bw, bh, false);
    this._bloomRTB = this._createRenderTarget(bw, bh, false);
    if (!this._sceneRT || !this._bloomRTA || !this._bloomRTB) {
      this._postReady = false;
      return false;
    }
    return true;
  }

  emitParticle({
    x = 0, y = 1, z = 0,
    vx = 0, vy = 1.2, vz = 0,
    color = [1.0, 0.92, 0.72, 0.85],
    size = 1.8,
    life = 1.4,
    ambient = false
  } = {}) {
    if (!this._particles) return;
    if (this._particles.length >= MAX_GPU_PARTICLES) {
      // Recycle oldest non-ambient or oldest particle
      const idx = this._particles.findIndex((p) => !p.ambient);
      if (idx >= 0) this._particles.splice(idx, 1);
      else this._particles.shift();
    }
    this._particles.push({
      x, y, z, vx, vy, vz,
      r: color[0], g: color[1], b: color[2], a: color[3] ?? 0.85,
      size, life, maxLife: Math.max(0.1, life), ambient
    });
  }

  _updateAndDrawParticles(dt) {
    if (!this._partProg || this._getFxLevel() <= 0.05) return;
    const gl = this.gl;
    const cx = this.camTarget[0] || this.camPos[0];
    const cy = Math.max(1.5, this.camTarget[1] || 2.5);
    const cz = this.camTarget[2] || this.camPos[2];
    const season = getActiveSeasonTheme();
    const isWinter = season.id === 'winter';
    const isSpring = season.id === 'spring';
    const isAutumn = season.id === 'autumn';
    const ambientCap = this._getFxLevel() >= 0.9 ? 46 : 24;

    // Maintain lush 3D flow-advected atmospheric motes / snowflakes / embers around the action!
    let ambCount = 0;
    for (let i = 0; i < this._particles.length; i++) if (this._particles[i].ambient) ambCount++;
    while (ambCount < ambientCap) {
      const ang = Math.random() * Math.PI * 2;
      const rad = 4 + Math.random() * 38;
      const px = cx + Math.cos(ang) * rad;
      const pz = cz + Math.sin(ang) * rad;
      const py = 0.8 + Math.random() * 14;
      const col = isWinter
        ? (Math.random() < 0.18 ? [1.0, 0.88, 0.55, 0.55] : [0.90, 0.96, 1.0, 0.52])
        : isSpring
          ? [1.0, 0.78, 0.90, 0.52]
          : isAutumn
            ? [1.0, 0.68, 0.34, 0.52]
            : [1.0, 0.94, 0.74, 0.44];
      this.emitParticle({
        x: px, y: py, z: pz,
        vx: (Math.random() - 0.5) * 0.9,
        vy: isWinter ? -(0.6 + Math.random() * 0.9) : (Math.random() - 0.35) * 0.65,
        vz: (Math.random() - 0.5) * 0.9,
        color: col,
        size: isWinter ? (1.9 + Math.random() * 1.9) : (1.5 + Math.random() * 1.7),
        life: 3.5 + Math.random() * 4.0,
        ambient: true
      });
      ambCount++;
    }

    const t = this._timeSec;
    let writeCount = 0;
    for (let i = this._particles.length - 1; i >= 0; i--) {
      const p = this._particles[i];
      p.life -= dt;
      if (p.life <= 0 || p.y < -0.5) {
        this._particles.splice(i, 1);
        continue;
      }
      // 3D Curl-Noise Flow Map Advection!
      const fx = Math.sin(p.z * 0.14 + t * 0.9) * 0.65;
      const fz = Math.cos(p.x * 0.14 - t * 0.8) * 0.65;
      p.x += (p.vx + fx) * dt;
      p.y += p.vy * dt;
      p.z += (p.vz + fz) * dt;
      if (!p.ambient) {
        p.vy -= 2.4 * dt;
      } else {
        // Keep ambient particles gracefully near camera action
        const dx = p.x - cx;
        const dz = p.z - cz;
        if (dx * dx + dz * dz > 58 * 58) {
          p.x = cx + (Math.random() - 0.5) * 44;
          p.z = cz + (Math.random() - 0.5) * 44;
          p.y = 2 + Math.random() * 12;
        }
      }
      const lifeRatio = Math.max(0, Math.min(1, p.life / p.maxLife));
      const fade = Math.sin(lifeRatio * Math.PI);
      const o3 = writeCount * 3;
      const o4 = writeCount * 4;
      this._partPosData[o3] = p.x;
      this._partPosData[o3 + 1] = p.y;
      this._partPosData[o3 + 2] = p.z;
      this._partColData[o4] = p.r;
      this._partColData[o4 + 1] = p.g;
      this._partColData[o4 + 2] = p.b;
      this._partColData[o4 + 3] = p.a * fade;
      this._partSizeData[writeCount] = p.size * (0.75 + 0.35 * fade);
      writeCount++;
      if (writeCount >= MAX_GPU_PARTICLES) break;
    }

    if (writeCount <= 0) return;

    gl.useProgram(this._partProg);
    gl.uniformMatrix4fv(this._partLoc.uVP, false, this.vpMat);
    gl.uniform1f(this._partLoc.uPixelScale, Math.max(120, this.canvas.height * 0.55));

    gl.bindBuffer(gl.ARRAY_BUFFER, this._partPosBuf);
    gl.bufferData(gl.ARRAY_BUFFER, this._partPosData.subarray(0, writeCount * 3), gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(this._partLoc.aPos);
    gl.vertexAttribPointer(this._partLoc.aPos, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, this._partColBuf);
    gl.bufferData(gl.ARRAY_BUFFER, this._partColData.subarray(0, writeCount * 4), gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(this._partLoc.aColor);
    gl.vertexAttribPointer(this._partLoc.aColor, 4, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, this._partSizeBuf);
    gl.bufferData(gl.ARRAY_BUFFER, this._partSizeData.subarray(0, writeCount), gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(this._partLoc.aSize);
    gl.vertexAttribPointer(this._partLoc.aSize, 1, gl.FLOAT, false, 0, 0);

    gl.depthMask(false);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    gl.drawArrays(gl.POINTS, 0, writeCount);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(true);

    // Disable particle attributes so fullscreen post-quad never reads out-of-range particle buffers!
    if (this._partLoc.aPos >= 0) gl.disableVertexAttribArray(this._partLoc.aPos);
    if (this._partLoc.aColor >= 0) gl.disableVertexAttribArray(this._partLoc.aColor);
    if (this._partLoc.aSize >= 0) gl.disableVertexAttribArray(this._partLoc.aSize);

    // Restore main mesh shader & force mesh rebind
    gl.useProgram(this.program);
    this._activeMesh = null;
  }

  _uploadTrackedCastersAndReflectors() {
    const gl = this.gl;
    // Commit last frame's auto-tracked Shadow Casters (sorted closest to camera/target)
    const cx = this.camTarget[0] || this.camPos[0];
    const cz = this.camTarget[2] || this.camPos[2];
    if (this._nextCasters.length > 1) {
      this._nextCasters.sort((a, b) => {
        const da = (a[0] - cx) * (a[0] - cx) + (a[2] - cz) * (a[2] - cz);
        const db = (b[0] - cx) * (b[0] - cx) + (b[2] - cz) * (b[2] - cz);
        return da - db;
      });
    }
    this._casterCount = Math.min(MAX_CASTERS, this._nextCasters.length);
    for (let i = 0; i < this._casterCount; i++) {
      const c = this._nextCasters[i];
      this._casterBuf[i * 4] = c[0];
      this._casterBuf[i * 4 + 1] = c[1];
      this._casterBuf[i * 4 + 2] = c[2];
      this._casterBuf[i * 4 + 3] = c[3];
    }
    this._nextCasters.length = 0;

    if (this._nextReflectors.length > 1) {
      this._nextReflectors.sort((a, b) => b[7] - a[7]);
    }
    this._reflCount = Math.min(MAX_REFLECTORS, this._nextReflectors.length);
    for (let i = 0; i < this._reflCount; i++) {
      const r = this._nextReflectors[i];
      this._reflPosBuf[i * 4] = r[0];
      this._reflPosBuf[i * 4 + 1] = r[1];
      this._reflPosBuf[i * 4 + 2] = r[2];
      this._reflPosBuf[i * 4 + 3] = r[3];
      this._reflColBuf[i * 4] = r[4];
      this._reflColBuf[i * 4 + 1] = r[5];
      this._reflColBuf[i * 4 + 2] = r[6];
      this._reflColBuf[i * 4 + 3] = r[7];
    }
    this._nextReflectors.length = 0;

    if (this.loc.uCasterCount) gl.uniform1i(this.loc.uCasterCount, this._casterCount);
    if (this.loc.uCasters && this._casterCount > 0) gl.uniform4fv(this.loc.uCasters, this._casterBuf);
    if (this.loc.uReflCount) gl.uniform1i(this.loc.uReflCount, this._reflCount);
    if (this.loc.uReflPos && this._reflCount > 0) gl.uniform4fv(this.loc.uReflPos, this._reflPosBuf);
    if (this.loc.uReflCol && this._reflCount > 0) gl.uniform4fv(this.loc.uReflCol, this._reflColBuf);
  }

  _trackMeshForShadowsAndReflections(modelMat, color, emissive) {
    const tx = modelMat[12];
    const ty = modelMat[13];
    const tz = modelMat[14];
    const sx = Math.hypot(modelMat[0], modelMat[1], modelMat[2]);
    const sy = Math.hypot(modelMat[4], modelMat[5], modelMat[6]);
    const sz = Math.hypot(modelMat[8], modelMat[9], modelMat[10]);
    const maxS = Math.max(sx, sy, sz);
    const rad = Math.max(0.35, Math.min(3.4, (sx + sz) * 0.34));

    // Capture elevated dynamic entities as automatic Soft Shadow Casters (clustered to avoid duplicate parts of same car/player!)
    if (ty > 0.24 && ty < 15.0 && maxS > 0.28 && maxS < 12.0 && (color[3] ?? 1) > 0.65 && emissive < 1.1) {
      let merged = false;
      for (let i = 0; i < this._nextCasters.length; i++) {
        const c = this._nextCasters[i];
        const dx = c[0] - tx, dz = c[2] - tz;
        if (dx * dx + dz * dz < 2.25) {
          c[1] = Math.max(c[1], ty);
          c[3] = Math.min(3.4, Math.max(c[3], rad));
          merged = true;
          break;
        }
      }
      if (!merged && this._nextCasters.length < 28) {
        this._nextCasters.push([tx, ty, tz, rad]);
      }
    }

    // Capture emissive or vivid objects as Planar Floor Reflectors + occasional live spark particles!
    const luma = color[0] * 0.3 + color[1] * 0.55 + color[2] * 0.15;
    const sat = Math.max(color[0], color[1], color[2]) - Math.min(color[0], color[1], color[2]);
    if (ty > 0.15 && ty < 22.0 && maxS < 18.0 && (emissive > 0.28 || (sat > 0.34 && luma > 0.25 && maxS > 0.55))) {
      const intensity = Math.min(2.2, emissive * 1.15 + sat * 0.55);
      let merged = false;
      for (let i = 0; i < this._nextReflectors.length; i++) {
        const r = this._nextReflectors[i];
        const dx = r[0] - tx, dz = r[2] - tz;
        if (dx * dx + dz * dz < 4.0) {
          if (intensity > r[7]) {
            r[0] = tx; r[1] = ty; r[2] = tz; r[3] = rad;
            r[4] = color[0]; r[5] = color[1]; r[6] = color[2]; r[7] = intensity;
          }
          merged = true;
          break;
        }
      }
      if (!merged && this._nextReflectors.length < 20) {
        this._nextReflectors.push([tx, ty, tz, rad, color[0], color[1], color[2], intensity]);
      }
      // Automatically emit lively 3D emissive glow sparks from super-bright thrusters/flames/spells!
      if (emissive >= 1.35 && Math.random() < 0.09) {
        this.emitParticle({
          x: tx + (Math.random() - 0.5) * 0.4,
          y: ty + (Math.random() - 0.5) * 0.3,
          z: tz + (Math.random() - 0.5) * 0.4,
          vx: (Math.random() - 0.5) * 2.2,
          vy: 0.8 + Math.random() * 1.8,
          vz: (Math.random() - 0.5) * 2.2,
          color: [Math.min(1, color[0] * 1.2), Math.min(1, color[1] * 1.2), Math.min(1, color[2] * 1.2), 0.72],
          size: 1.8 + Math.random() * 1.2,
          life: 0.45 + Math.random() * 0.35,
          ambient: false
        });
      }
    }
  }

  _compileShader(type, src) {
    const gl = this.gl;
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const err = gl.getShaderInfoLog(sh);
      gl.deleteShader(sh);
      throw new Error(`Shader error: ${err}`);
    }
    return sh;
  }

  _compileProgram(vs, fs) {
    const gl = this.gl;
    const p = gl.createProgram();
    const v = this._compileShader(gl.VERTEX_SHADER, vs);
    const f = this._compileShader(gl.FRAGMENT_SHADER, fs);
    gl.attachShader(p, v);
    gl.attachShader(p, f);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      throw new Error(`Program link error: ${gl.getProgramInfoLog(p)}`);
    }
    return p;
  }

  uploadMesh({ pos, norm, uv, idx }) {
    const gl = this.gl;
    const posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pos), gl.STATIC_DRAW);

    const normBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(norm), gl.STATIC_DRAW);

    const uvBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uv), gl.STATIC_DRAW);

    const useUint32 = idx.length > 65000 && (gl instanceof WebGL2RenderingContext || gl.getExtension('OES_element_index_uint'));
    const idxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, useUint32 ? new Uint32Array(idx) : new Uint16Array(idx), gl.STATIC_DRAW);

    return {
      posBuf,
      normBuf,
      uvBuf,
      idxBuf,
      count: idx.length,
      idxType: useUint32 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT
    };
  }

  updateMeshPosNorm(mesh, pos, norm) {
    if (!mesh || this._disposed) return;
    const gl = this.gl;
    if (!mesh._posF32 || mesh._posF32.length !== pos.length) {
      mesh._posF32 = new Float32Array(pos.length);
      mesh._normF32 = new Float32Array(norm.length);
    }
    mesh._posF32.set(pos);
    mesh._normF32.set(norm);
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, mesh._posF32, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.normBuf);
    gl.bufferData(gl.ARRAY_BUFFER, mesh._normF32, gl.DYNAMIC_DRAW);
  }

  uploadCanvasTexture(key, canvasEl, { repeat = true } = {}) {
    const gl = this.gl;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvasEl);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    this.textures[key] = tex;
    return tex;
  }

  setEnvironment({
    sunDir = [0.45, 0.85, 0.35],
    sunColor = [1.05, 0.98, 0.90],
    skyColor = [0.52, 0.72, 0.98],
    groundColor = [0.22, 0.28, 0.22],
    fogColor = [0.16, 0.22, 0.34],
    fogStart = 95,
    fogEnd = 360,
    noSeasonSnow = false
  } = {}) {
    this._rawEnv = { sunDir, sunColor, skyColor, groundColor, fogColor, fogStart, fogEnd, noSeasonSnow };
    this._applySeasonEnvUniforms();
  }

  _applySeasonEnvUniforms() {
    const gl = this.gl;
    gl.useProgram(this.program);
    const sEnv = this._rawEnv?.noSeasonSnow
      ? { ...this._rawEnv, seasonSnow: 0.0 }
      : applySeasonToWebGlEnv(this._rawEnv || {});
    this.env = sEnv;
    gl.uniform3fv(this.loc.uSunDir, sEnv.sunDir);
    gl.uniform3fv(this.loc.uSunColor, sEnv.sunColor);
    gl.uniform3fv(this.loc.uSkyColor, sEnv.skyColor);
    gl.uniform3fv(this.loc.uGroundColor, sEnv.groundColor);
    gl.uniform3fv(this.loc.uFogColor, sEnv.fogColor);
    gl.uniform1f(this.loc.uFogStart, sEnv.fogStart);
    gl.uniform1f(this.loc.uFogEnd, sEnv.fogEnd);
    if (this.loc.uSeasonSnow) gl.uniform1f(this.loc.uSeasonSnow, sEnv.seasonSnow || 0.0);
  }

  beginFrame(eye, target, { fovDeg = 52, near = 0.4, far = 720, up = [0, 1, 0], clearRgb = null, splitViewport = null } = {}) {
    if (this._disposed) return;
    const gl = this.gl;
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - this._lastFrameMs) * 0.001));
    this._lastFrameMs = now;
    this._timeSec = (now - this._startMs) * 0.001;
    this._frameDt = dt;

    const fxLevel = this._getFxLevel();
    const wantPost = fxLevel > 0.25 && this._ensurePostBuffers();

    // First beginFrame of an animation tick: commit tracked casters/reflectors and bind offscreen HDR FBO!
    if (!this._frameOpen) {
      this._usingPostThisFrame = wantPost;
      this._hadSplitViewport = Boolean(splitViewport);
      this._frameOpen = true;
      if (wantPost) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, this._sceneRT.fbo);
      } else {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
      // Guarantee endFrame() runs right after the game's render callback completes (before browser paint!)
      if (!this._microtaskScheduled) {
        this._microtaskScheduled = true;
        Promise.resolve().then(() => {
          this._microtaskScheduled = false;
          if (this._frameOpen && !this._disposed) {
            this.endFrame();
          }
        });
      }
    } else if (this._usingPostThisFrame && this._sceneRT) {
      // Second viewport of splitscreen: stay bound to sceneRT!
      gl.bindFramebuffer(gl.FRAMEBUFFER, this._sceneRT.fbo);
    }

    const w = splitViewport ? splitViewport.w : this.canvas.width;
    const h = splitViewport ? splitViewport.h : this.canvas.height;
    if (!splitViewport) {
      gl.disable(gl.SCISSOR_TEST);
      gl.viewport(0, 0, w, h);
    }
    if (this._rawEnv) this._applySeasonEnvUniforms();
    const bg = clearRgb || this.env.fogColor;
    gl.clearColor(bg[0], bg[1], bg[2], 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.program);

    this.camPos = eye;
    this.camTarget = target;
    const aspect = splitViewport?.aspect || (w / Math.max(1, h));
    mat4.perspective(this.projMat, (fovDeg * Math.PI) / 180, aspect, near, far);
    mat4.lookAt(this.viewMat, eye, target, up);
    mat4.multiply(this.vpMat, this.projMat, this.viewMat);

    gl.uniformMatrix4fv(this.loc.uVP, false, this.vpMat);
    gl.uniform3fv(this.loc.uCamPos, eye);
    if (this.loc.uTime) gl.uniform1f(this.loc.uTime, this._timeSec);
    if (this.loc.uPostActive) gl.uniform1f(this.loc.uPostActive, this._usingPostThisFrame ? 1.0 : 0.0);
    if (this.loc.uFxLevel) gl.uniform1f(this.loc.uFxLevel, fxLevel);

    if (!splitViewport || this._casterCount === 0) {
      this._uploadTrackedCastersAndReflectors();
    }

    this._activeMesh = null;
    this._activeTex = null;
  }

  endFrame() {
    if (!this._frameOpen || this._disposed) return;
    this._frameOpen = false;
    const gl = this.gl;
    const fxLevel = this._getFxLevel();

    // 9. Render depth-tested 3D GPU Particle System into current render target!
    if (!this._hadSplitViewport) {
      this._updateAndDrawParticles(this._frameDt || 0.016);
    }

    if (!this._usingPostThisFrame || !this._sceneRT || !this._bloomRTA || !this._bloomRTB) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return;
    }

    const W = this._sceneRT.w;
    const H = this._sceneRT.h;
    const BW = this._bloomRTA.w;
    const BH = this._bloomRTA.h;

    // Disable all 3D mesh attributes cleanly before binding the fullscreen post-FX quad
    if (this.loc.aPos >= 0) gl.disableVertexAttribArray(this.loc.aPos);
    if (this.loc.aNorm >= 0) gl.disableVertexAttribArray(this.loc.aNorm);
    if (this.loc.aUv >= 0) gl.disableVertexAttribArray(this.loc.aUv);

    gl.disable(gl.SCISSOR_TEST);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);

    let lastQuadAttr = -1;
    const bindQuad = (attrLoc) => {
      if (lastQuadAttr >= 0 && lastQuadAttr !== attrLoc) {
        gl.disableVertexAttribArray(lastQuadAttr);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, this._quadBuf);
      gl.enableVertexAttribArray(attrLoc);
      gl.vertexAttribPointer(attrLoc, 2, gl.FLOAT, false, 0, 0);
      lastQuadAttr = attrLoc;
    };

    // 11A. EMISSIVE + BRIGHT BLOOM EXTRACTION -> bloomRTA
    gl.bindFramebuffer(gl.FRAMEBUFFER, this._bloomRTA.fbo);
    gl.viewport(0, 0, BW, BH);
    gl.useProgram(this._bloomExtractProg);
    bindQuad(this._postLoc.exQuad);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this._sceneRT.tex);
    gl.uniform1i(this._postLoc.exScene, 0);
    gl.uniform1f(this._postLoc.exThresh, 0.72);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    // 11B. HORIZONTAL 9-TAP GAUSSIAN BLUR -> bloomRTB
    gl.bindFramebuffer(gl.FRAMEBUFFER, this._bloomRTB.fbo);
    gl.useProgram(this._bloomBlurProg);
    bindQuad(this._postLoc.blQuad);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this._bloomRTA.tex);
    gl.uniform1i(this._postLoc.blTex, 0);
    gl.uniform2f(this._postLoc.blDir, 1.45 / BW, 0.0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    // 11C. VERTICAL 9-TAP GAUSSIAN BLUR -> bloomRTA
    gl.bindFramebuffer(gl.FRAMEBUFFER, this._bloomRTA.fbo);
    gl.bindTexture(gl.TEXTURE_2D, this._bloomRTB.tex);
    gl.uniform2f(this._postLoc.blDir, 0.0, 1.45 / BH);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    // 10 + 11D. FINAL COMPOSITE (Scene + Additive Bloom + Volumetric God-Rays + SSAO + ACES) -> Screen!
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    gl.useProgram(this._postCompProg);
    bindQuad(this._postLoc.cpQuad);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this._sceneRT.tex);
    gl.uniform1i(this._postLoc.cpScene, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this._bloomRTA.tex);
    gl.uniform1i(this._postLoc.cpBloom, 1);

    // Project 3D Sun / Stadium Floodlight into screen UV for authentic crepuscular Volumetric God-Rays!
    const sd = this.env?.sunDir || [0.45, 0.85, 0.35];
    const sunWorldX = this.camPos[0] + sd[0] * 260;
    const sunWorldY = this.camPos[1] + Math.max(0.32, sd[1]) * 260;
    const sunWorldZ = this.camPos[2] + sd[2] * 260;
    const projSun = mat4.projectPoint(this.vpMat, sunWorldX, sunWorldY, sunWorldZ, 1, 1);
    let sunU = 0.74;
    let sunV = 0.88;
    let sunVis = 0.52;
    if (projSun) {
      sunU = Math.max(-0.15, Math.min(1.15, projSun.x));
      sunV = Math.max(0.15, Math.min(1.15, 1.0 - projSun.y));
      sunVis = 1.0;
    }

    gl.uniform2f(this._postLoc.cpTexel, 1.0 / W, 1.0 / H);
    gl.uniform2f(this._postLoc.cpSunUv, sunU, sunV);
    gl.uniform3fv(this._postLoc.cpSunCol, this.env?.sunColor || [1.0, 0.96, 0.88]);
    gl.uniform1f(this._postLoc.cpSunVis, sunVis);
    gl.uniform1f(this._postLoc.cpBloomStr, 0.42 * fxLevel);
    gl.uniform1f(this._postLoc.cpVolStr, 0.56 * fxLevel);
    gl.uniform1f(this._postLoc.cpAoStr, 0.62 * fxLevel);
    gl.uniform1f(this._postLoc.cpTime, this._timeSec);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    // Restore 3D render state cleanly
    if (lastQuadAttr >= 0) gl.disableVertexAttribArray(lastQuadAttr);
    gl.activeTexture(gl.TEXTURE0);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(this.program);
    this._activeMesh = null;
    this._activeTex = null;
  }

  _bindMesh(mesh) {
    if (this._activeMesh === mesh) return;
    const gl = this.gl;
    this._activeMesh = mesh;
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.posBuf);
    gl.enableVertexAttribArray(this.loc.aPos);
    gl.vertexAttribPointer(this.loc.aPos, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.normBuf);
    gl.enableVertexAttribArray(this.loc.aNorm);
    gl.vertexAttribPointer(this.loc.aNorm, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.uvBuf);
    gl.enableVertexAttribArray(this.loc.aUv);
    gl.vertexAttribPointer(this.loc.aUv, 2, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.idxBuf);
  }

  drawMesh(mesh, modelMat, {
    color = [1, 1, 1, 1],
    roughness = 0.55,
    metalness = 0.05,
    emissive = 0.0,
    texKey = null,
    uvScale = [1, 1],
    displacement = 0.0,
    flow = 0.0,
    alphaMask = 0.0,
    alphaCutout = 0.0,
    procTex = 0.0,
    planarRefl = 0.0,
    softWind = null,
    softFlex = null,
    bodyCol = null,
    bustCol = null,
    studioSurf = null
  } = {}) {
    const gl = this.gl;
    this._bindMesh(mesh);
    gl.uniformMatrix4fv(this.loc.uModel, false, modelMat);
    gl.uniform4fv(this.loc.uColor, color);
    gl.uniform1f(this.loc.uRoughness, roughness);
    gl.uniform1f(this.loc.uMetalness, metalness);
    gl.uniform1f(this.loc.uEmissive, emissive);
    if (this.loc.uDisplacement) gl.uniform1f(this.loc.uDisplacement, displacement);
    if (this.loc.uFlowStrength) gl.uniform1f(this.loc.uFlowStrength, flow);
    if (this.loc.uSoftFlex) {
      if (softFlex) {
        gl.uniform4fv(this.loc.uSoftFlex, softFlex);
        if (this.loc.uSoftWind) gl.uniform4fv(this.loc.uSoftWind, softWind || [0, 0, 0, 0]);
        if (this.loc.uBodyCol) gl.uniform4fv(this.loc.uBodyCol, bodyCol || [0, 0, 0, 0]);
        if (this.loc.uBustCol) gl.uniform4fv(this.loc.uBustCol, bustCol || [0, 0, 0, 0]);
        if (this.loc.uStudioSurf) gl.uniform4fv(this.loc.uStudioSurf, studioSurf || [0.025, 0.505, 0.568, 0]);
      } else {
        gl.uniform4f(this.loc.uSoftFlex, 0, 0, 0, 0);
      }
    }
    if (this.loc.uAlphaMask) gl.uniform1f(this.loc.uAlphaMask, alphaMask);
    if (this.loc.uAlphaCutout) gl.uniform1f(this.loc.uAlphaCutout, alphaCutout);
    if (this.loc.uProcTex) gl.uniform1f(this.loc.uProcTex, procTex);
    if (this.loc.uPlanarRefl) gl.uniform1f(this.loc.uPlanarRefl, planarRefl);

    if (texKey && this.textures[texKey]) {
      gl.uniform1f(this.loc.uUseTex, 1.0);
      gl.uniform2fv(this.loc.uUvScale, uvScale);
      if (this._activeTex !== texKey) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.textures[texKey]);
        gl.uniform1i(this.loc.uTex, 0);
        this._activeTex = texKey;
      }
    } else {
      gl.uniform1f(this.loc.uUseTex, 0.0);
    }
    gl.drawElements(gl.TRIANGLES, mesh.count, mesh.idxType, 0);

    // Automatically track dynamic meshes for Soft Shadows & Planar Floor Reflections!
    if (alphaMask < 0.5) {
      this._trackMeshForShadowsAndReflections(modelMat, color, emissive);
    }
  }

  drawPart(meshKey, tx, ty, tz, rx, ry, rz, sx, sy, sz, matOpts) {
    mat4.fromTRS(this.tmpMat, tx, ty, tz, rx, ry, rz, sx, sy, sz);
    this.drawMesh(typeof meshKey === 'string' ? this.meshes[meshKey] : meshKey, this.tmpMat, matOpts);
  }

  // Hierarchical child transform helper (rootMat * localTRS)
  drawChild(meshKey, parentMat, tx, ty, tz, rx, ry, rz, sx, sy, sz, matOpts) {
    mat4.fromTRS(this.tmpMat, tx, ty, tz, rx, ry, rz, sx, sy, sz);
    mat4.multiply(this.tmpMat2, parentMat, this.tmpMat);
    this.drawMesh(typeof meshKey === 'string' ? this.meshes[meshKey] : meshKey, this.tmpMat2, matOpts);
  }

  project(x, y, z, splitViewport = null) {
    if (splitViewport) {
      const p = mat4.projectPoint(this.vpMat, x, y, z, splitViewport.w, splitViewport.h);
      if (p) {
        p.x += splitViewport.x;
        p.y += splitViewport.y;
      }
      return p;
    }
    return mat4.projectPoint(this.vpMat, x, y, z, this.canvas.width, this.canvas.height);
  }

  dispose() {
    this._disposed = true;
    this._frameOpen = false;
    const gl = this.gl;
    this._deleteRenderTarget(this._sceneRT);
    this._deleteRenderTarget(this._bloomRTA);
    this._deleteRenderTarget(this._bloomRTB);
    Object.values(this.textures).forEach((t) => { try { gl.deleteTexture(t); } catch {} });
    Object.values(this.meshes).forEach((m) => {
      try {
        gl.deleteBuffer(m.posBuf);
        gl.deleteBuffer(m.normBuf);
        gl.deleteBuffer(m.uvBuf);
        gl.deleteBuffer(m.idxBuf);
      } catch {}
    });
    [this._partPosBuf, this._partColBuf, this._partSizeBuf, this._quadBuf].forEach((b) => {
      if (b) try { gl.deleteBuffer(b); } catch {}
    });
    [this.program, this._partProg, this._bloomExtractProg, this._bloomBlurProg, this._postCompProg].forEach((p) => {
      if (p) try { gl.deleteProgram(p); } catch {}
    });
  }
}

// =========================================================================
// 6. ARTICULATED 3D REALISTIC HUMANOID RIG (FIFA 11v11 PLAYERS & TRAINERS!)
// =========================================================================
const _humanRoot = mat4.create();

export function drawRealisticHumanoid3D(engine, {
  x = 0,
  y = 0,
  z = 0,
  yaw = 0,
  runPhase = 0,
  speedRatio = 0,
  kickT = 0,       // 0..1 kicking swing
  diveSide = 0,    // -1..1 GK dive
  celebrate = 0,   // 0..1 arms raised jump!
  gesture = 0,     // 0..1 Trainer shouting/pointing on touchline!
  jerseyRgb = [0.15, 0.45, 0.95, 1],
  shortsRgb = [0.95, 0.96, 1.0, 1],
  skinRgb = [0.85, 0.66, 0.54, 1],
  hairRgb = [0.14, 0.10, 0.08, 1],
  bootsRgb = [0.95, 0.82, 0.18, 1],
  isTrainer = false,
  scale = 1.0
} = {}) {
  const s = scale;
  const stride = Math.sin(runPhase) * Math.min(1, speedRatio) * 0.72;
  const bounce = Math.abs(Math.cos(runPhase)) * Math.min(1, speedRatio) * 0.09 + (celebrate > 0 ? Math.abs(Math.sin(celebrate * 10)) * 0.35 : 0);
  const leanFwd = Math.min(1, speedRatio) * 0.16;
  const diveRoll = diveSide * 1.25;

  // Alpha-masked feathered Soft Shadow + Contact AO disc underneath player
  engine.drawPart('plane', x, 0.035, z, 0, 0, 0, 1.35 * s, 1, 1.35 * s, {
    color: [0.02, 0.04, 0.03, 0.56],
    roughness: 1.0,
    alphaMask: 1.0
  });

  mat4.fromTRS(_humanRoot, x, y + bounce, z, leanFwd, yaw, diveRoll, s, s, s);

  // Legs (left & right stride + kick windup/follow-through!)
  const kickAngle = kickT > 0 ? Math.sin(kickT * Math.PI) * 1.25 : 0;
  const leftLegX = stride;
  const rightLegX = kickT > 0 ? -kickAngle : -stride;

  // Shorts / pelvis
  engine.drawChild('box', _humanRoot, 0, 0.88, 0, 0, 0, 0, 0.48, 0.28, 0.28, { color: shortsRgb, roughness: 0.75 });

  // Left Leg (thigh + sock + boot)
  engine.drawChild('box', _humanRoot, -0.14, 0.54, Math.sin(leftLegX) * 0.18, leftLegX, 0, 0, 0.16, 0.44, 0.16, { color: isTrainer ? shortsRgb : skinRgb, roughness: 0.72 });
  engine.drawChild('box', _humanRoot, -0.14, 0.24, Math.sin(leftLegX) * 0.32, leftLegX * 0.7, 0, 0, 0.14, 0.34, 0.14, { color: isTrainer ? shortsRgb : jerseyRgb, roughness: 0.78 });
  engine.drawChild('box', _humanRoot, -0.14, 0.07, Math.sin(leftLegX) * 0.36 + 0.05, 0, 0, 0, 0.15, 0.11, 0.25, { color: bootsRgb, roughness: 0.45 });

  // Right Leg
  engine.drawChild('box', _humanRoot, 0.14, 0.54, Math.sin(rightLegX) * 0.18, rightLegX, 0, 0, 0.16, 0.44, 0.16, { color: isTrainer ? shortsRgb : skinRgb, roughness: 0.72 });
  engine.drawChild('box', _humanRoot, 0.14, 0.24, Math.sin(rightLegX) * 0.32, rightLegX * 0.7, 0, 0, 0.14, 0.34, 0.14, { color: isTrainer ? shortsRgb : jerseyRgb, roughness: 0.78 });
  engine.drawChild('box', _humanRoot, 0.14, 0.07, Math.sin(rightLegX) * 0.36 + 0.05, 0, 0, 0, 0.15, 0.11, 0.25, { color: bootsRgb, roughness: 0.45 });

  // Torso (athletic tapered jersey or tailored Manager suit/tracksuit!)
  engine.drawChild('box', _humanRoot, 0, 1.24, 0, 0, 0, 0, 0.52, 0.54, 0.28, { color: jerseyRgb, roughness: isTrainer ? 0.58 : 0.68 });
  // Chest trim / collar or Trainer necktie
  engine.drawChild('box', _humanRoot, 0, 1.32, 0.145, 0, 0, 0, isTrainer ? 0.09 : 0.34, isTrainer ? 0.32 : 0.10, 0.03, { color: shortsRgb, roughness: 0.5 });

  // Arms (swing opposite to legs, raise high on celebration, gesture forward when Trainer calls plays!)
  const lArmX = celebrate > 0 ? -2.4 : gesture > 0 ? -1.45 + Math.sin(gesture * 14) * 0.35 : -stride * 0.85;
  const rArmX = celebrate > 0 ? -2.4 : gesture > 0 ? -1.7 + Math.cos(gesture * 14) * 0.4 : stride * 0.85;
  const armRoll = celebrate > 0 ? 0.42 : 0.10;
  engine.drawChild('box', _humanRoot, -0.34, 1.22, Math.sin(lArmX) * 0.14, lArmX, 0, armRoll, 0.14, 0.48, 0.14, { color: isTrainer ? jerseyRgb : skinRgb, roughness: 0.72 });
  engine.drawChild('box', _humanRoot, 0.34, 1.22, Math.sin(rArmX) * 0.14, rArmX, 0, -armRoll, 0.14, 0.48, 0.14, { color: isTrainer ? jerseyRgb : skinRgb, roughness: 0.72 });

  // Neck + Realistic Head + Hair!
  engine.drawChild('cyl', _humanRoot, 0, 1.54, 0, 0, 0, 0, 0.14, 0.12, 0.14, { color: skinRgb, roughness: 0.7 });
  engine.drawChild('sphere', _humanRoot, 0, 1.72, 0, 0, 0, 0, 0.34, 0.36, 0.34, { color: skinRgb, roughness: 0.65 });
  engine.drawChild('sphere', _humanRoot, 0, 1.80, -0.04, 0, 0, 0, 0.36, 0.24, 0.36, { color: hairRgb, roughness: 0.62 });
}

// =========================================================================
// 7. REALISTIC 3D GRAN TURISMO SUPERCAR & 3D FORMULA 1 CAR RENDERERS!
// =========================================================================
const _carRoot = mat4.create();

export function drawGtSupercar3D(engine, {
  x = 0,
  y = 0,
  z = 0,
  yaw = 0,
  pitch = 0,
  roll = 0,
  steer = 0,
  wheelSpin = 0,
  braking = false,
  boosting = false,
  bodyRgb = [0.85, 0.12, 0.18, 1],
  accentRgb = [0.98, 0.85, 0.25, 1]
} = {}) {
  // Alpha-masked feathered Soft Shadow & Ground-Effect Ambient Occlusion under GT3 Supercar
  engine.drawPart('plane', x, y + 0.045, z, 0, yaw, 0, 2.85, 1, 5.45, {
    color: [0.01, 0.015, 0.025, 0.66],
    roughness: 1.0,
    alphaMask: 1.0
  });

  mat4.fromTRS(_carRoot, x, y + 0.42, z, pitch, yaw, roll, 1, 1, 1);

  const paintMat = { color: bodyRgb, roughness: 0.16, metalness: 0.72 };
  const carbonMat = { color: [0.10, 0.11, 0.13, 1], roughness: 0.38, metalness: 0.45 };
  const glassMat = { color: [0.06, 0.11, 0.18, 0.92], roughness: 0.07, metalness: 0.88 };
  const accentMat = { color: accentRgb, roughness: 0.22, metalness: 0.55 };

  // Sculpted low-slung GT3 chassis + front splitter + rear diffuser
  engine.drawChild('box', _carRoot, 0, 0.16, 0.0, 0, 0, 0, 2.02, 0.46, 4.46, paintMat);
  engine.drawChild('box', _carRoot, 0, 0.01, 2.22, 0, 0, 0, 2.08, 0.10, 0.42, carbonMat); // front splitter
  engine.drawChild('box', _carRoot, 0, 0.03, -2.22, 0, 0, 0, 1.92, 0.16, 0.34, carbonMat); // rear diffuser
  engine.drawChild('box', _carRoot, 0, 0.41, 0.05, 0, 0, 0, 1.98, 0.05, 4.32, accentMat); // center racing stripe!

  // Angled hood + aerodynamic cabin greenhouse + fastback slope
  engine.drawChild('box', _carRoot, 0, 0.36, 1.25, 0.14, 0, 0, 1.82, 0.26, 1.55, paintMat);
  engine.drawChild('box', _carRoot, 0, 0.64, -0.15, 0, 0, 0, 1.46, 0.48, 1.82, glassMat);
  engine.drawChild('box', _carRoot, 0, 0.88, -0.22, 0, 0, 0, 1.38, 0.08, 1.38, paintMat); // roof
  engine.drawChild('box', _carRoot, 0, 0.54, -1.42, -0.22, 0, 0, 1.72, 0.34, 1.18, paintMat); // rear deck

  // Tall carbon GT3 Rear Wing + Endplates
  engine.drawChild('box', _carRoot, -0.62, 0.86, -1.96, 0, 0, 0, 0.07, 0.48, 0.24, carbonMat);
  engine.drawChild('box', _carRoot, 0.62, 0.86, -1.96, 0, 0, 0, 0.07, 0.48, 0.24, carbonMat);
  engine.drawChild('box', _carRoot, 0, 1.09, -2.02, -0.10, 0, 0, 2.12, 0.08, 0.40, carbonMat);
  engine.drawChild('box', _carRoot, -1.06, 1.08, -2.02, 0, 0, 0, 0.06, 0.30, 0.46, accentMat);
  engine.drawChild('box', _carRoot, 1.06, 1.08, -2.02, 0, 0, 0, 0.06, 0.30, 0.46, accentMat);

  // Crisp Xenon Headlights + Bright Red LED Taillights (glow intensely under braking!)
  const headMat = { color: [0.98, 0.99, 1.0, 1], emissive: 0.95, roughness: 0.1 };
  engine.drawChild('box', _carRoot, -0.70, 0.28, 2.24, 0, 0, 0, 0.42, 0.13, 0.06, headMat);
  engine.drawChild('box', _carRoot, 0.70, 0.28, 2.24, 0, 0, 0, 0.42, 0.13, 0.06, headMat);

  const tailMat = { color: [1.0, 0.08, 0.10, 1], emissive: braking ? 1.85 : 0.65, roughness: 0.15 };
  engine.drawChild('box', _carRoot, -0.66, 0.34, -2.24, 0, 0, 0, 0.54, 0.14, 0.06, tailMat);
  engine.drawChild('box', _carRoot, 0.66, 0.34, -2.24, 0, 0, 0, 0.54, 0.14, 0.06, tailMat);

  // Exhaust flames on slipstream/boost!
  if (boosting) {
    const fLen = 0.55 + Math.random() * 0.45;
    engine.drawChild('cone', _carRoot, -0.34, 0.10, -2.35 - fLen * 0.4, -Math.PI * 0.5, 0, 0, 0.22, fLen, 0.22, { color: [0.35, 0.78, 1.0, 0.9], emissive: 1.8 });
    engine.drawChild('cone', _carRoot, 0.34, 0.10, -2.35 - fLen * 0.4, -Math.PI * 0.5, 0, 0, 0.22, fLen, 0.22, { color: [0.35, 0.78, 1.0, 0.9], emissive: 1.8 });
  }

  // 4 Wide GT3 Slick Wheels with spinning metallic rims & glowing brakes!
  const wheelMat = { color: [0.11, 0.11, 0.13, 1], roughness: 0.85, metalness: 0.08 };
  const rimMat = { color: [0.85, 0.88, 0.92, 1], roughness: 0.22, metalness: 0.9 };
  const brakeMat = { color: [1.0, 0.36, 0.06, 1], emissive: 1.4 };
  [
    [-1.02, -0.05, 1.42, true],
    [1.02, -0.05, 1.42, true],
    [-1.04, -0.04, -1.36, false],
    [1.04, -0.04, -1.36, false]
  ].forEach(([wx, wy, wz, isFront]) => {
    const sy = isFront ? steer : 0;
    engine.drawChild('wheel', _carRoot, wx, wy, wz, wheelSpin, sy, Math.PI * 0.5, 0.72, 0.36, 0.72, wheelMat);
    engine.drawChild('wheel', _carRoot, wx + (wx > 0 ? 0.04 : -0.04), wy, wz, wheelSpin, sy, Math.PI * 0.5, 0.44, 0.34, 0.44, rimMat);
    if (braking) {
      engine.drawChild('wheel', _carRoot, wx, wy, wz, 0, sy, Math.PI * 0.5, 0.38, 0.37, 0.38, brakeMat);
    }
  });
}

export function drawFormula1Car3D(engine, {
  x = 0,
  y = 0,
  z = 0,
  yaw = 0,
  pitch = 0,
  roll = 0,
  steer = 0,
  wheelSpin = 0,
  braking = false,
  drsOpen = false,
  ersActive = false,
  tireColorRgb = [0.95, 0.16, 0.18, 1], // Red = Soft, Yellow = Med, White = Hard
  bodyRgb = [0.88, 0.07, 0.12, 1],
  accentRgb = [0.98, 0.86, 0.22, 1],
  helmetRgb = [0.96, 0.96, 0.98, 1]
} = {}) {
  // Alpha-masked feathered F1 Ground-Effect Soft Shadow & Ambient Occlusion
  engine.drawPart('plane', x, y + 0.035, z, 0, yaw, 0, 2.95, 1, 6.1, {
    color: [0.01, 0.015, 0.025, 0.70],
    roughness: 1.0,
    alphaMask: 1.0
  });

  mat4.fromTRS(_carRoot, x, y + 0.34, z, pitch, yaw, roll, 1, 1, 1);

  const paintMat = { color: bodyRgb, roughness: 0.15, metalness: 0.74 };
  const accentMat = { color: accentRgb, roughness: 0.22, metalness: 0.62 };
  const carbonMat = { color: [0.08, 0.09, 0.11, 1], roughness: 0.34, metalness: 0.5 };

  // Ground-effect Venturi Floor Plank
  engine.drawChild('box', _carRoot, 0, -0.04, -0.18, 0, 0, 0, 1.56, 0.06, 3.65, carbonMat);

  // Needle Nosecone & Sculpted Monocoque Tub
  engine.drawChild('box', _carRoot, 0, 0.16, 1.55, 0.09, 0, 0, 0.44, 0.22, 1.95, paintMat);
  engine.drawChild('box', _carRoot, 0, 0.24, -0.15, 0, 0, 0, 0.68, 0.36, 2.35, paintMat);
  // Sculpted Sidepods with aerodynamic undercuts + sponsor accent strip
  engine.drawChild('box', _carRoot, -0.58, 0.22, -0.35, 0, -0.06, 0, 0.52, 0.32, 1.85, paintMat);
  engine.drawChild('box', _carRoot, 0.58, 0.22, -0.35, 0, 0.06, 0, 0.52, 0.32, 1.85, paintMat);
  engine.drawChild('box', _carRoot, -0.84, 0.24, -0.35, 0, -0.06, 0, 0.04, 0.14, 1.65, accentMat);
  engine.drawChild('box', _carRoot, 0.84, 0.24, -0.35, 0, 0.06, 0, 0.04, 0.14, 1.65, accentMat);

  // Tall Airbox Roll Hoop + Shark Fin Engine Cover!
  engine.drawChild('box', _carRoot, 0, 0.56, -0.78, -0.10, 0, 0, 0.36, 0.42, 1.35, paintMat);
  engine.drawChild('box', _carRoot, 0, 0.68, -1.45, 0, 0, 0, 0.05, 0.36, 0.92, accentMat);
  // T-Cam overhead broadcast pod
  engine.drawChild('box', _carRoot, 0, 0.82, -0.35, 0, 0, 0, 0.44, 0.06, 0.12, accentMat);

  // Cockpit, Driver Helmet (turns into apex!) & Titanium Halo!
  engine.drawChild('sphere', _carRoot, 0, 0.52, 0.12, 0, steer * 0.9, 0, 0.30, 0.30, 0.32, { color: helmetRgb, roughness: 0.12, metalness: 0.6 });
  engine.drawChild('box', _carRoot, 0, 0.62, 0.48, 0.42, 0, 0, 0.06, 0.26, 0.06, carbonMat); // Halo center pillar
  engine.drawChild('box', _carRoot, -0.24, 0.64, 0.12, 0, 0.18, 0, 0.06, 0.06, 0.72, carbonMat); // Halo left arch
  engine.drawChild('box', _carRoot, 0.24, 0.64, 0.12, 0, -0.18, 0, 0.06, 0.06, 0.72, carbonMat); // Halo right arch

  // Multi-Element Wide Front Wing + Endplates
  engine.drawChild('box', _carRoot, 0, 0.02, 2.52, 0.08, 0, 0, 2.18, 0.06, 0.48, accentMat);
  engine.drawChild('box', _carRoot, 0, 0.09, 2.40, 0.16, 0, 0, 2.04, 0.05, 0.28, paintMat);
  engine.drawChild('box', _carRoot, -1.09, 0.14, 2.48, 0, 0, 0, 0.06, 0.28, 0.54, paintMat);
  engine.drawChild('box', _carRoot, 1.09, 0.14, 2.48, 0, 0, 0, 0.06, 0.28, 0.54, paintMat);

  // Rear Wing with LIVE ANIMATED DRS FLAP!
  engine.drawChild('box', _carRoot, -0.58, 0.58, -2.28, 0, 0, 0, 0.06, 0.62, 0.44, paintMat);
  engine.drawChild('box', _carRoot, 0.58, 0.58, -2.28, 0, 0, 0, 0.06, 0.62, 0.44, paintMat);
  engine.drawChild('box', _carRoot, 0, 0.66, -2.28, -0.10, 0, 0, 1.18, 0.06, 0.36, carbonMat);
  // Upper DRS flap pitches completely flat when DRS opens!
  const drsPitch = drsOpen ? 0.02 : -0.44;
  const drsY = drsOpen ? 0.84 : 0.78;
  engine.drawChild('box', _carRoot, 0, drsY, -2.32, drsPitch, 0, 0, 1.14, 0.05, 0.26, drsOpen ? { color: [0.2, 1.0, 0.55, 1], emissive: 0.65, roughness: 0.2 } : accentMat);

  // Flashing FIA Rear Rain/ERS Light
  const ersFlash = braking || ersActive;
  engine.drawChild('box', _carRoot, 0, 0.22, -2.35, 0, 0, 0, 0.10, 0.18, 0.08, {
    color: [1.0, 0.06, 0.08, 1],
    emissive: ersFlash ? 2.0 : 0.5
  });

  // Suspension Wishbones + 4 Wide Open-Wheel Pirelli Slicks (with colored compound sidewall rings!)
  engine.drawChild('box', _carRoot, 0, 0.14, 1.68, 0, 0, 0, 1.98, 0.04, 0.12, carbonMat);
  engine.drawChild('box', _carRoot, 0, 0.14, -1.62, 0, 0, 0, 2.04, 0.05, 0.14, carbonMat);

  const tireMat = { color: [0.09, 0.09, 0.11, 1], roughness: 0.86, metalness: 0.06 };
  const compoundRingMat = { color: tireColorRgb, roughness: 0.35, emissive: 0.18 };
  const wheelCoverMat = { color: [0.16, 0.18, 0.22, 1], roughness: 0.25, metalness: 0.85 };
  [
    [-1.06, -0.02, 1.68, true, 0.72, 0.42],
    [1.06, -0.02, 1.68, true, 0.72, 0.42],
    [-1.08, 0.0, -1.62, false, 0.78, 0.50],
    [1.08, 0.0, -1.62, false, 0.78, 0.50]
  ].forEach(([wx, wy, wz, isFront, diam, wid]) => {
    const sy = isFront ? steer : 0;
    engine.drawChild('wheel', _carRoot, wx, wy, wz, wheelSpin, sy, Math.PI * 0.5, diam, wid, diam, tireMat);
    engine.drawChild('wheel', _carRoot, wx + (wx > 0 ? 0.03 : -0.03), wy, wz, wheelSpin, sy, Math.PI * 0.5, diam * 0.76, wid * 0.96, diam * 0.76, compoundRingMat);
    engine.drawChild('wheel', _carRoot, wx + (wx > 0 ? 0.05 : -0.05), wy, wz, wheelSpin, sy, Math.PI * 0.5, diam * 0.58, wid * 0.94, diam * 0.58, wheelCoverMat);
  });

  // Titanium skid-block floor sparks at high speed / ERS!
  if (ersActive || drsOpen) {
    for (let si = 0; si < 3; si++) {
      const sx = (Math.random() - 0.5) * 0.55;
      const sz = -2.2 - Math.random() * 1.9;
      engine.drawChild('box', _carRoot, sx, -0.02 + Math.random() * 0.16, sz, 0, 0, 0, 0.06, 0.05, 0.42, {
        color: [1.0, 0.82, 0.35, 0.95],
        emissive: 2.0
      });
    }
  }
}

// =========================================================================
// 8. TRUE 3D CLOSED CATMULL-ROM SPLINE CIRCUIT BUILDER (F1 & GRAN TURISMO!)
// =========================================================================
export function buildSplineTrackData(controlPoints, samplesPerSeg = 18, roadHalfWidth = 9.5) {
  const pts = [];
  const n = controlPoints.length;
  const catmull = (p0, p1, p2, p3, t) => {
    const t2 = t * t, t3 = t2 * t;
    return 0.5 * (
      (2 * p1) +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3
    );
  };

  for (let i = 0; i < n; i++) {
    const p0 = controlPoints[(i - 1 + n) % n];
    const p1 = controlPoints[i];
    const p2 = controlPoints[(i + 1) % n];
    const p3 = controlPoints[(i + 2) % n];
    for (let s = 0; s < samplesPerSeg; s++) {
      const t = s / samplesPerSeg;
      pts.push({
        x: catmull(p0[0], p1[0], p2[0], p3[0], t),
        y: catmull(p0[1], p1[1], p2[1], p3[1], t),
        z: catmull(p0[2], p1[2], p2[2], p3[2], t),
        bank: catmull(p0[3] || 0, p1[3] || 0, p2[3] || 0, p3[3] || 0, t)
      });
    }
  }

  // Compute cumulative arc length, forward tangent, right normal, curvature & pitch!
  const totalSamples = pts.length;
  let totalLen = 0;
  for (let i = 0; i < totalSamples; i++) {
    const cur = pts[i];
    const nxt = pts[(i + 1) % totalSamples];
    const prv = pts[(i - 1 + totalSamples) % totalSamples];
    cur.s = totalLen;
    const dx = nxt.x - cur.x;
    const dy = nxt.y - cur.y;
    const dz = nxt.z - cur.z;
    const segLen = Math.hypot(dx, dy, dz) || 1;
    cur.segLen = segLen;
    totalLen += segLen;

    const tx = nxt.x - prv.x;
    const ty = nxt.y - prv.y;
    const tz = nxt.z - prv.z;
    const tLen = Math.hypot(tx, ty, tz) || 1;
    cur.fx = tx / tLen;
    cur.fy = ty / tLen;
    cur.fz = tz / tLen;

    // Right vector = cross(up=(0,1,0), forward) -> actually right = (fz, 0, -fx) normalized
    let rx = -cur.fz;
    let rz = cur.fx;
    const rLen = Math.hypot(rx, rz) || 1;
    cur.rx = rx / rLen;
    cur.rz = rz / rLen;
    cur.yaw = Math.atan2(cur.fx, cur.fz);
    cur.pitch = -Math.asin(Math.max(-0.5, Math.min(0.5, cur.fy)));
  }

  for (let i = 0; i < totalSamples; i++) {
    const cur = pts[i];
    const nxt = pts[(i + 2) % totalSamples];
    let dYaw = nxt.yaw - cur.yaw;
    while (dYaw > Math.PI) dYaw -= Math.PI * 2;
    while (dYaw < -Math.PI) dYaw += Math.PI * 2;
    cur.curvature = dYaw / Math.max(1, cur.segLen * 2);
  }

  // Build GPU Road Ribbon Mesh + Raised Barrier Walls Mesh!
  const roadPos = [], roadNorm = [], roadUv = [], roadIdx = [];
  const wallPos = [], wallNorm = [], wallUv = [], wallIdx = [];
  let vAccum = 0;

  for (let i = 0; i <= totalSamples; i++) {
    const p = pts[i % totalSamples];
    const hw = roadHalfWidth;
    const bankLift = Math.sin(p.bank || 0) * hw;

    // Left & right asphalt edge
    roadPos.push(
      p.x - p.rx * hw, p.y - bankLift, p.z - p.rz * hw,
      p.x + p.rx * hw, p.y + bankLift, p.z + p.rz * hw
    );
    roadNorm.push(0, 1, 0, 0, 1, 0);
    roadUv.push(0, vAccum * 0.08, 1, vAccum * 0.08);

    // Outer ARMCO / FIA barriers (left + right)
    const bw = hw + 2.8;
    const bh = 1.25;
    wallPos.push(
      p.x - p.rx * bw, p.y - bankLift, p.z - p.rz * bw,
      p.x - p.rx * bw, p.y - bankLift + bh, p.z - p.rz * bw,
      p.x + p.rx * bw, p.y + bankLift, p.z + p.rz * bw,
      p.x + p.rx * bw, p.y + bankLift + bh, p.z + p.rz * bw
    );
    wallNorm.push(
      p.rx, 0.25, p.rz, p.rx, 0.25, p.rz,
      -p.rx, 0.25, -p.rz, -p.rx, 0.25, -p.rz
    );
    wallUv.push(0, vAccum * 0.1, 1, vAccum * 0.1, 0, vAccum * 0.1, 1, vAccum * 0.1);

    if (i < totalSamples) {
      const k = i * 2;
      roadIdx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
      const w = i * 4;
      // Left wall inner face
      wallIdx.push(w, w + 1, w + 4, w + 1, w + 5, w + 4);
      // Right wall inner face
      wallIdx.push(w + 2, w + 6, w + 3, w + 3, w + 6, w + 7);
      vAccum += p.segLen;
    }
  }

  // Normalized 2D minimap coords
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  pts.forEach((p) => {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.z < minZ) minZ = p.z;
    if (p.z > maxZ) maxZ = p.z;
  });
  const span = Math.max(1, maxX - minX, maxZ - minZ);
  const minimap = pts.map((p) => ({
    nx: (p.x - minX) / span,
    nz: (p.z - minZ) / span
  }));

  function sampleAtS(rawS) {
    let s = rawS % totalLen;
    if (s < 0) s += totalLen;
    // Binary search by cumulative arc length `p.s`
    let lo = 0, hi = totalSamples - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (pts[mid].s <= s) lo = mid;
      else hi = mid - 1;
    }
    const a = pts[lo];
    const b = pts[(lo + 1) % totalSamples];
    const t = Math.max(0, Math.min(1, (s - a.s) / Math.max(0.001, a.segLen)));
    let dYaw = b.yaw - a.yaw;
    while (dYaw > Math.PI) dYaw -= Math.PI * 2;
    while (dYaw < -Math.PI) dYaw += Math.PI * 2;
    return {
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      z: a.z + (b.z - a.z) * t,
      fx: a.fx + (b.fx - a.fx) * t,
      fy: a.fy + (b.fy - a.fy) * t,
      fz: a.fz + (b.fz - a.fz) * t,
      rx: a.rx + (b.rx - a.rx) * t,
      rz: a.rz + (b.rz - a.rz) * t,
      yaw: a.yaw + dYaw * t,
      pitch: a.pitch + (b.pitch - a.pitch) * t,
      bank: (a.bank || 0) + ((b.bank || 0) - (a.bank || 0)) * t,
      curvature: a.curvature + (b.curvature - a.curvature) * t,
      s,
      idx: lo
    };
  }

  return {
    pts,
    totalLen,
    roadHalfWidth,
    roadGeom: { pos: roadPos, norm: roadNorm, uv: roadUv, idx: roadIdx },
    wallGeom: { pos: wallPos, norm: wallNorm, uv: wallUv, idx: wallIdx },
    minimap,
    sampleAtS
  };
}
