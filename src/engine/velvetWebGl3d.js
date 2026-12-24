// Velvet & Spotlight — 🎬🌐 HARDWARE-ACCELERATED WEBGL 3D REALISTIC GRAPHICS ENGINE
// Zero external dependencies (100% offline-first PWA compatible, 60 FPS GPU-accelerated!).
// Supports WebGL2 with automatic WebGL1 fallback using high-craft PBR-inspired GLSL shaders:
//   • Directional sunlight + hemisphere sky/ground ambient bounce + Specular/Fresnel metallic clearcoat
//   • Distance atmospheric horizon fog + emissive brake lights / floodlights / DRS LEDs / sparks
//   • Procedural mipmapped 2D canvas textures (FIFA mowed striped pitch, F1/GT tarmac & kerbs)
//   • Articulated 3D Realistic Humanoid Rig (running gait, kick swing, diving GK, animated Trainer!)
//   • Detailed 3D GT3 Supercars & 3D Formula 1 Open-Wheel Cars (Halo, animated DRS flap, spinning wheels!)
//   • Closed 3D Catmull-Rom Spline Circuit Mesh Builder (elevation hills, banking, kerbs, walls, gantries!)

import { applySeasonToWebGlEnv } from './seasonThemes.js';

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
// 2. PBR-INSPIRED GLSL SHADERS (Metallic Clearcoat, Fresnel, Fog, Textures)
// =========================================================================
const VERT_SRC = `
  precision highp float;
  attribute vec3 aPos;
  attribute vec3 aNorm;
  attribute vec2 aUv;

  uniform mat4 uModel;
  uniform mat4 uVP;

  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying vec2 vUv;

  void main() {
    vec4 wp = uModel * vec4(aPos, 1.0);
    vWorldPos = wp.xyz;
    // Fast orthogonal-safe normal transform (handles non-uniform scale nicely for boxes/cylinders)
    vec3 sx = vec3(uModel[0][0], uModel[0][1], uModel[0][2]);
    vec3 sy = vec3(uModel[1][0], uModel[1][1], uModel[1][2]);
    vec3 sz = vec3(uModel[2][0], uModel[2][1], uModel[2][2]);
    float lx = max(0.0001, dot(sx, sx));
    float ly = max(0.0001, dot(sy, sy));
    float lz = max(0.0001, dot(sz, sz));
    vNormal = normalize((sx / lx) * aNorm.x + (sy / ly) * aNorm.y + (sz / lz) * aNorm.z);
    vUv = aUv;
    gl_Position = uVP * wp;
  }
`;

const FRAG_SRC = `
  precision highp float;
  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying vec2 vUv;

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

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(uCamPos - vWorldPos);
    vec3 L = normalize(uSunDir);
    vec3 H = normalize(L + V);

    vec4 base = uColor;
    if (uUseTex > 0.5) {
      vec4 texCol = texture2D(uTex, vUv * uUvScale);
      base.rgb *= texCol.rgb;
      base.a *= texCol.a;
    }

    // Automatic Winter / Christmas sparkling snow dusting on upward-facing 3D surfaces!
    if (uSeasonSnow > 0.01) {
      float snowNoise = fract(sin(dot(floor(vWorldPos.xz * 2.5), vec2(12.9898, 78.233))) * 43758.5453);
      float snowMask = uSeasonSnow * smoothstep(0.58, 0.92, N.y) * (1.0 - clamp(uEmissive * 2.0, 0.0, 1.0));
      snowMask *= (0.82 + 0.30 * snowNoise);
      base.rgb = mix(base.rgb, vec3(0.93, 0.97, 1.0), clamp(snowMask, 0.0, 0.65));
    }

    // Hemisphere ambient sky/ground bounce + subtle height-based contact ambient occlusion!
    float hemi = N.y * 0.5 + 0.5;
    float contactAO = mix(0.76, 1.0, smoothstep(-0.08, 1.55, vWorldPos.y));
    contactAO = mix(contactAO, 1.0, max(0.0, N.y) * 0.42);
    vec3 ambient = mix(uGroundColor, uSkyColor, hemi) * (0.48 + 0.16 * (1.0 - uMetalness)) * contactAO;

    // Direct primary sunlight + cool opposing stadium/sky rim fill for sculptural 3D depth!
    float ndl = max(dot(N, L), 0.0);
    float wrapDiff = max((dot(N, L) + 0.25) / 1.25, 0.0);
    vec3 Lfill = normalize(vec3(-L.x, 0.72, -L.z));
    float ndFill = max(dot(N, Lfill), 0.0);
    vec3 diffuse = (uSunColor * mix(ndl, wrapDiff, 0.24) + uSkyColor * ndFill * 0.24) * (1.0 - 0.55 * uMetalness);

    // Dual-lobe glossy specular + crisp automotive/stadium clearcoat gleam!
    float ndh = max(dot(N, H), 0.0);
    float shininess = mix(112.0, 10.0, clamp(uRoughness, 0.04, 1.0));
    float specPow = pow(ndh, shininess);
    float coatPow = pow(ndh, 170.0) * (1.0 - uRoughness * 0.78);
    vec3 specTint = mix(vec3(1.0), base.rgb, uMetalness);
    vec3 spec = uSunColor * specTint * specPow * mix(0.32, 1.48, 1.0 - uRoughness)
              + uSunColor * vec3(1.0, 0.99, 0.96) * coatPow * 0.62;

    // Fresnel sky/horizon environment reflection on glossy cars, courts, helmets & armor
    float ndv = max(dot(N, V), 0.0);
    float fresnel = pow(1.0 - ndv, 3.2);
    vec3 R = reflect(-V, N);
    float reflElev = clamp(R.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 envRefl = mix(uGroundColor * 1.15, uSkyColor * 1.22, reflElev);
    float horizonBand = exp(-abs(R.y) * 6.5) * 0.22;
    envRefl += uSunColor * horizonBand;
    vec3 rim = envRefl * fresnel * mix(0.16, 0.88, clamp(uMetalness + (1.0 - uRoughness) * 0.48, 0.0, 1.0));

    vec3 lit = base.rgb * (ambient + diffuse) + spec + rim + base.rgb * uEmissive * 1.12;

    // Smooth atmospheric perspective horizon fog
    float dist = length(uCamPos - vWorldPos);
    float fogFactor = clamp((dist - uFogStart) / max(1.0, uFogEnd - uFogStart), 0.0, 1.0);
    vec3 finalRgb = mix(lit, uFogColor, fogFactor * fogFactor * 0.86);

    // True ACES Filmic Tone Mapping + subtle cinematic vibrance boost for AAA punch!
    vec3 x = max(vec3(0.0), finalRgb * 1.08);
    finalRgb = clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
    float luma = dot(finalRgb, vec3(0.299, 0.587, 0.114));
    finalRgb = clamp(mix(vec3(luma), finalRgb, 1.11), 0.0, 1.0);
    finalRgb = pow(finalRgb, vec3(0.94));

    gl_FragColor = vec4(finalRgb, base.a);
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

function buildPlaneGeom() {
  return {
    pos: [-0.5, 0, 0.5, 0.5, 0, 0.5, 0.5, 0, -0.5, -0.5, 0, -0.5],
    norm: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0],
    uv: [0, 1, 1, 1, 1, 0, 0, 0],
    idx: [0, 1, 2, 0, 2, 3]
  };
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
      idx.push(first, second, first + 1, second, second + 1, first + 1);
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
    idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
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

// =========================================================================
// 5. MAIN WEBGL 3D ENGINE CLASS
// =========================================================================
export class VelvetWebGL3D {
  constructor(canvas) {
    this.canvas = canvas;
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
      uSeasonSnow: gl.getUniformLocation(this.program, 'uSeasonSnow')
    };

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

    this.meshes = {
      box: this.uploadMesh(buildBoxGeom()),
      plane: this.uploadMesh(buildPlaneGeom()),
      sphere: this.uploadMesh(buildSphereGeom(10, 14)),
      sphereHi: this.uploadMesh(buildSphereGeom(24, 36)),
      cyl: this.uploadMesh(buildCylinderGeom(14, 0.5, 0.5)),
      cone: this.uploadMesh(buildCylinderGeom(12, 0.04, 0.5)),
      wheel: this.uploadMesh(buildCylinderGeom(16, 0.5, 0.5))
    };

    this.textures = {};
    this._activeMesh = null;
    this._activeTex = null;
    this.setEnvironment({});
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
    fogEnd = 360
  } = {}) {
    this._rawEnv = { sunDir, sunColor, skyColor, groundColor, fogColor, fogStart, fogEnd };
    this._applySeasonEnvUniforms();
  }

  _applySeasonEnvUniforms() {
    const gl = this.gl;
    gl.useProgram(this.program);
    const sEnv = applySeasonToWebGlEnv(this._rawEnv || {});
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
    const gl = this.gl;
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
    const aspect = splitViewport?.aspect || (w / Math.max(1, h));
    mat4.perspective(this.projMat, (fovDeg * Math.PI) / 180, aspect, near, far);
    mat4.lookAt(this.viewMat, eye, target, up);
    mat4.multiply(this.vpMat, this.projMat, this.viewMat);

    gl.uniformMatrix4fv(this.loc.uVP, false, this.vpMat);
    gl.uniform3fv(this.loc.uCamPos, eye);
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
    uvScale = [1, 1]
  } = {}) {
    const gl = this.gl;
    this._bindMesh(mesh);
    gl.uniformMatrix4fv(this.loc.uModel, false, modelMat);
    gl.uniform4fv(this.loc.uColor, color);
    gl.uniform1f(this.loc.uRoughness, roughness);
    gl.uniform1f(this.loc.uMetalness, metalness);
    gl.uniform1f(this.loc.uEmissive, emissive);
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
    const gl = this.gl;
    Object.values(this.textures).forEach((t) => { try { gl.deleteTexture(t); } catch {} });
    Object.values(this.meshes).forEach((m) => {
      try {
        gl.deleteBuffer(m.posBuf);
        gl.deleteBuffer(m.normBuf);
        gl.deleteBuffer(m.uvBuf);
        gl.deleteBuffer(m.idxBuf);
      } catch {}
    });
    try { gl.deleteProgram(this.program); } catch {}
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

  // Ground contact shadow
  engine.drawPart('cyl', x, 0.03, z, 0, 0, 0, 0.95 * s, 0.02, 0.95 * s, {
    color: [0.02, 0.06, 0.03, 0.44],
    roughness: 1.0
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
  // Ground ambient-occlusion shadow
  engine.drawPart('box', x, y + 0.04, z, 0, yaw, 0, 2.25, 0.02, 4.75, {
    color: [0.02, 0.02, 0.03, 0.52],
    roughness: 1.0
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
  // Low razor-thin F1 ground-effect shadow
  engine.drawPart('box', x, y + 0.03, z, 0, yaw, 0, 2.35, 0.02, 5.4, {
    color: [0.02, 0.02, 0.03, 0.56],
    roughness: 1.0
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
