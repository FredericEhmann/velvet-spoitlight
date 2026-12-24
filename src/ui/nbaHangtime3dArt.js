// Velvet & Spotlight — 🏀🔥 NBA HANGTIME 3D LEGENDS · WEBGL 3D GRAPHICS & AUDIO ENGINE
// Procedural 2048×1024 glossy maple hardwood parquet, pebbled 3D basketball, floodlit NBA arena,
// animated cheering 3D crowd bowl, hanging 4-sided Jumbotron, flexing breakaway rims, animated mesh nets,
// shattering tempered-glass backboards, custom sculpted 3D NBA Legends, and WebAudio arena SFX!

import { hexToRgb, mat4 } from '../engine/velvetWebGl3d.js';

export const COURT_HL = 21.5;   // X in [-21.5, +21.5] (43m full court!)
export const COURT_HW = 12.2;   // Z in [-12.2, +12.2] (24.4m wide!)
export const HOOP_X = 18.0;     // Left rim at -18.0, Right rim at +18.0
export const RIM_Y = 4.65;      // High-flying arcade rim height
export const RIM_R = 0.62;      // Rim ring radius
export const THREE_PT_R = 8.45; // Authentic arcade 3-point arc distance from rim

// =========================================================================
// 1. PROCEDURAL 2048×1024 GLOSSY MAPLE HARDWOOD PARQUET TEXTURE!
// =========================================================================
export function createHardwoodCourtCanvasTexture() {
  const W = 2048;
  const H = 1024;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');

  // Rich Championship Obsidian-Royal Outer Court Apron with subtle diagonal sheen
  const apronGrad = g.createLinearGradient(0, 0, W, H);
  apronGrad.addColorStop(0, '#0a1430');
  apronGrad.addColorStop(0.5, '#130b26');
  apronGrad.addColorStop(1, '#2a0918');
  g.fillStyle = apronGrad;
  g.fillRect(0, 0, W, H);

  // Subtle metallic gold border trim around outer apron
  const padX = 140;
  const padY = 92;
  const cw = W - padX * 2;
  const ch = H - padY * 2;
  g.strokeStyle = 'rgba(250, 204, 21, 0.55)';
  g.lineWidth = 6;
  g.strokeRect(padX - 18, padY - 18, cw + 36, ch + 36);

  // Rich Glossy Honey-Amber Championship Maple Hardwood Parquet!
  g.save();
  g.beginPath();
  g.rect(padX, padY, cw, ch);
  g.clip();

  const rows = 38;
  const rowH = ch / rows;
  for (let r = 0; r < rows; r++) {
    const laneTint = (r % 2 === 0 ? 1 : -1) * 5;
    let x = padX - ((r * 83) % 140);
    while (x < padX + cw) {
      const plankW = 105 + ((r * 37 + Math.floor(x) * 19) % 105);
      const tone = ((r * 17 + Math.floor(x / 52) * 13) % 9) - 4;
      const rr = Math.min(238, Math.max(152, 202 + tone * 7 + laneTint));
      const gg = Math.min(188, Math.max(102, 144 + tone * 6 + laneTint * 0.8));
      const bb = Math.min(118, Math.max(46, 74 + tone * 4));
      g.fillStyle = `rgb(${Math.round(rr)},${Math.round(gg)},${Math.round(bb)})`;
      g.fillRect(x, padY + r * rowH, plankW + 1, rowH + 0.8);

      // Rich wood-grain streaks + beveled plank seam
      g.fillStyle = 'rgba(110, 56, 14, 0.14)';
      g.fillRect(x + 4, padY + r * rowH + rowH * 0.28, plankW - 8, 2.5);
      g.fillStyle = 'rgba(255, 224, 168, 0.10)';
      g.fillRect(x + 6, padY + r * rowH + rowH * 0.68, plankW - 12, 1.8);
      g.strokeStyle = 'rgba(78, 38, 10, 0.34)';
      g.lineWidth = 1.2;
      g.strokeRect(x, padY + r * rowH, plankW, rowH);
      x += plankW;
    }
  }

  // Dramatic Overhead Arena Floodlight Pools & Specular Floor Gloss Reflections!
  const spotCoords = [
    [W * 0.5, H * 0.5, cw * 0.36, 'rgba(255, 244, 212, 0.24)'],
    [W * 0.24, H * 0.5, cw * 0.22, 'rgba(147, 197, 253, 0.14)'],
    [W * 0.76, H * 0.5, cw * 0.22, 'rgba(253, 164, 175, 0.14)']
  ];
  spotCoords.forEach(([sx0, sy0, rad, col]) => {
    const sg = g.createRadialGradient(sx0, sy0, 12, sx0, sy0, rad);
    sg.addColorStop(0, col);
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = sg;
    g.fillRect(padX, padY, cw, ch);
  });

  // Diagonal Polished Clearcoat Sheen across Hardwood
  const sheen = g.createLinearGradient(padX, padY, padX + cw, padY + ch);
  sheen.addColorStop(0, 'rgba(10, 6, 20, 0.20)');
  sheen.addColorStop(0.32, 'rgba(255, 245, 220, 0.08)');
  sheen.addColorStop(0.5, 'rgba(255, 252, 238, 0.16)');
  sheen.addColorStop(0.72, 'rgba(255, 242, 210, 0.06)');
  sheen.addColorStop(1, 'rgba(10, 6, 20, 0.24)');
  g.fillStyle = sheen;
  g.fillRect(padX, padY, cw, ch);

  // World-to-Canvas coordinate mapping helpers
  const wx = (x) => padX + ((x + COURT_HL) / (COURT_HL * 2)) * cw;
  const wz = (z) => padY + ((z + COURT_HW) / (COURT_HW * 2)) * ch;
  const sx = cw / (COURT_HL * 2);
  const sz = ch / (COURT_HW * 2);

  // Left Painted Key (Deep Royal Blue) & Right Painted Key (Deep Championship Crimson)
  const keyLen = 7.4;
  const keyHW = 3.25;
  const leftKeyGrad = g.createLinearGradient(wx(-COURT_HL), 0, wx(-COURT_HL + keyLen), 0);
  leftKeyGrad.addColorStop(0, '#0f286e');
  leftKeyGrad.addColorStop(1, '#1d4ed8');
  g.fillStyle = leftKeyGrad;
  g.fillRect(wx(-COURT_HL), wz(-keyHW), keyLen * sx, keyHW * 2 * sz);

  const rightKeyGrad = g.createLinearGradient(wx(COURT_HL - keyLen), 0, wx(COURT_HL), 0);
  rightKeyGrad.addColorStop(0, '#be123c');
  rightKeyGrad.addColorStop(1, '#7f1d1d');
  g.fillStyle = rightKeyGrad;
  g.fillRect(wx(COURT_HL - keyLen), wz(-keyHW), keyLen * sx, keyHW * 2 * sz);

  // Subtle wood planks showing through painted key varnish + crisp gold inner border
  g.fillStyle = 'rgba(255,255,255,0.06)';
  for (let i = 0; i < 6; i++) {
    g.fillRect(wx(-COURT_HL), wz(-keyHW) + i * 28, keyLen * sx, 10);
    g.fillRect(wx(COURT_HL - keyLen), wz(-keyHW) + i * 28, keyLen * sx, 10);
  }
  g.strokeStyle = 'rgba(250, 204, 21, 0.88)';
  g.lineWidth = 5;
  g.strokeRect(wx(-COURT_HL) + 2, wz(-keyHW) + 2, keyLen * sx - 4, keyHW * 2 * sz - 4);
  g.strokeRect(wx(COURT_HL - keyLen) + 2, wz(-keyHW) + 2, keyLen * sx - 4, keyHW * 2 * sz - 4);

  // Crisp Bright Championship Court Lines!
  g.strokeStyle = '#ffffff';
  g.lineWidth = 8;
  g.strokeRect(padX, padY, cw, ch);

  // Half-court line
  g.beginPath();
  g.moveTo(W * 0.5, padY);
  g.lineTo(W * 0.5, padY + ch);
  g.stroke();

  // Center-Court Championship Medallion ("HANGTIME LEGENDS")!
  g.save();
  const cRad = 3.55 * sx;
  const medGrad = g.createRadialGradient(W * 0.5, H * 0.5, 10, W * 0.5, H * 0.5, cRad);
  medGrad.addColorStop(0, '#311259');
  medGrad.addColorStop(0.68, '#1b0a34');
  medGrad.addColorStop(1, '#ce1141');
  g.fillStyle = medGrad;
  g.beginPath();
  g.ellipse(W * 0.5, H * 0.5, cRad, 3.55 * sz, 0, 0, Math.PI * 2);
  g.fill();
  g.lineWidth = 8;
  g.strokeStyle = '#facc15';
  g.stroke();

  // Stylized Golden Basketball + Crown Emblem at Center Court
  g.strokeStyle = 'rgba(250, 204, 21, 0.42)';
  g.lineWidth = 4;
  g.beginPath();
  g.ellipse(W * 0.5, H * 0.5, cRad * 0.72, 3.55 * sz * 0.72, 0, 0, Math.PI * 2);
  g.stroke();

  g.fillStyle = '#fef08a';
  g.font = '900 44px "Plus Jakarta Sans", system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('HANGTIME', W * 0.5, H * 0.5 - 18);
  g.fillStyle = '#ffffff';
  g.font = '900 26px "Plus Jakarta Sans", system-ui, sans-serif';
  g.fillText('★ LEGENDS 2v2 ★', W * 0.5, H * 0.5 + 24);
  g.restore();

  // Free-Throw Circles & Restricted-Area Arcs
  g.strokeStyle = '#ffffff';
  g.lineWidth = 6;
  [-1, 1].forEach((side) => {
    const ftX = wx(side * (COURT_HL - keyLen));
    g.beginPath();
    g.ellipse(ftX, H * 0.5, 2.4 * sx, 2.4 * sz, 0, 0, Math.PI * 2);
    g.stroke();

    // Authentic 3-Point Arc (around HOOP_X!)
    const rimCx = wx(side * HOOP_X);
    g.strokeStyle = '#fef08a';
    g.lineWidth = 7;
    g.beginPath();
    if (side < 0) {
      g.ellipse(rimCx, H * 0.5, THREE_PT_R * sx, THREE_PT_R * sz, 0, -Math.PI * 0.44, Math.PI * 0.44);
    } else {
      g.ellipse(rimCx, H * 0.5, THREE_PT_R * sx, THREE_PT_R * sz, 0, Math.PI * 0.56, Math.PI * 1.44);
    }
    g.stroke();

    // Corner 3 straight extensions to baseline
    const cornerZ = Math.sin(Math.PI * 0.44) * THREE_PT_R;
    const arcMeetX = side * (HOOP_X - Math.cos(Math.PI * 0.44) * THREE_PT_R);
    [-1, 1].forEach((zs) => {
      g.beginPath();
      g.moveTo(wx(side * COURT_HL), wz(zs * cornerZ));
      g.lineTo(wx(arcMeetX), wz(zs * cornerZ));
      g.stroke();
    });

    // Restricted charge semicircle under rim
    g.strokeStyle = 'rgba(255,255,255,0.85)';
    g.lineWidth = 5;
    g.beginPath();
    if (side < 0) g.ellipse(rimCx, H * 0.5, 1.8 * sx, 1.8 * sz, 0, -Math.PI * 0.5, Math.PI * 0.5);
    else g.ellipse(rimCx, H * 0.5, 1.8 * sx, 1.8 * sz, 0, Math.PI * 0.5, Math.PI * 1.5);
    g.stroke();
  });

  g.restore();

  // Baseline Championship Wordmarks on Apron
  g.fillStyle = 'rgba(250, 204, 21, 0.85)';
  g.font = '900 32px "Plus Jakarta Sans", system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('VELVET & SPOTLIGHT · NBA HANGTIME LEGENDS ARENA', W * 0.5, padY * 0.52);
  g.fillText('HE\'S ON FIRE!!  ★  2v2 ALL-TIME GREATS  ★  BOOMSHAKALAKA!!', W * 0.5, H - padY * 0.48);

  return c;
}

// =========================================================================
// 2. PROCEDURAL 512×256 PEBBLED LEATHER 3D BASKETBALL TEXTURE!
// =========================================================================
export function createBasketballCanvasTexture() {
  const W = 512;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');

  // Rich Spalding Orange-Amber Leather Base
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#f97316');
  grad.addColorStop(0.5, '#ea580c');
  grad.addColorStop(1, '#c2410c');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);

  // Subtle leather pebble grain
  for (let i = 0; i < 900; i++) {
    const px = (i * 73) % W;
    const py = (i * 41) % H;
    g.fillStyle = i % 2 === 0 ? 'rgba(255,210,160,0.14)' : 'rgba(70,22,4,0.14)';
    g.fillRect(px, py, 2.5, 2.5);
  }

  // Crisp Black Rubber Basketball Seams (Equator + Meridians + S-curves)
  g.strokeStyle = '#140c08';
  g.lineWidth = 7;
  g.beginPath();
  g.moveTo(0, H * 0.5);
  g.lineTo(W, H * 0.5);
  g.moveTo(W * 0.25, 0);
  g.lineTo(W * 0.25, H);
  g.moveTo(W * 0.75, 0);
  g.lineTo(W * 0.75, H);
  g.stroke();

  g.lineWidth = 6;
  g.beginPath();
  for (let x = 0; x <= W; x += 4) {
    const y = H * 0.5 + Math.sin((x / W) * Math.PI * 2) * (H * 0.34);
    if (x === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.stroke();

  return c;
}

// =========================================================================
// 3. WEBAUDIO ARCADE BASKETBALL SOUND SYNTHESIZER!
// =========================================================================
export function createHangtimeAudioSynth() {
  const ctx = () => {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!window.__velvetHangtimeAc) window.__velvetHangtimeAc = new AC();
      if (window.__velvetHangtimeAc.state === 'suspended') window.__velvetHangtimeAc.resume().catch(() => {});
      return window.__velvetHangtimeAc;
    } catch {
      return null;
    }
  };

  const playDribble = (vol = 0.14) => {
    const ac = ctx();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.085);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
    osc.connect(gain).connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.10);
  };

  const playSqueak = (vol = 0.05) => {
    const ac = ctx();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'triangle';
    const base = 2400 + Math.random() * 550;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.32, now + 0.04);
    osc.frequency.exponentialRampToValueAtTime(base * 0.88, now + 0.085);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain).connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.095);
  };

  const playSwish = (isThree = false) => {
    const ac = ctx();
    if (!ac) return;
    const now = ac.currentTime;
    // Silky filtered white-noise net swish + celebratory bell chime!
    const len = Math.floor(ac.sampleRate * 0.24);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(3400, now);
    bp.frequency.exponentialRampToValueAtTime(1500, now + 0.22);
    bp.Q.value = 1.6;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.28, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    src.connect(bp).connect(g).connect(ac.destination);
    src.start(now);

    if (isThree) {
      [660, 880, 1320].forEach((freq, idx) => {
        const o = ac.createOscillator();
        const og = ac.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(freq, now + idx * 0.045);
        og.gain.setValueAtTime(0.11, now + idx * 0.045);
        og.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.045 + 0.22);
        o.connect(og).connect(ac.destination);
        o.start(now + idx * 0.045);
        o.stop(now + idx * 0.045 + 0.24);
      });
    }
  };

  const playSlamDunk = (shatter = false) => {
    const ac = ctx();
    if (!ac) return;
    const now = ac.currentTime;
    // Sub-bass arena slam boom!
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(135, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.34);
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 260;
    g.gain.setValueAtTime(0.42, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(lp).connect(g).connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.40);

    // Metallic rim rattle!
    const rim = ac.createOscillator();
    const rg = ac.createGain();
    rim.type = 'square';
    rim.frequency.setValueAtTime(420, now);
    rim.frequency.exponentialRampToValueAtTime(190, now + 0.22);
    rg.gain.setValueAtTime(0.14, now);
    rg.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    rim.connect(rg).connect(ac.destination);
    rim.start(now);
    rim.stop(now + 0.25);

    // Shattering tempered glass crash for Shaq / On-Fire Turbo Slams!!
    if (shatter) {
      const len = Math.floor(ac.sampleRate * 0.65);
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.4);
      }
      const src = ac.createBufferSource();
      src.buffer = buf;
      const hp = ac.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 2200;
      const sg = ac.createGain();
      sg.gain.setValueAtTime(0.38, now);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
      src.connect(hp).connect(sg).connect(ac.destination);
      src.start(now);
    }
  };

  const playRimClank = () => {
    const ac = ctx();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(145, now + 0.14);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g).connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  };

  const playBlockSwat = () => {
    const ac = ctx();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.18);
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.20);
    osc.connect(g).connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.21);
  };

  const playBuzzer = () => {
    const ac = ctx();
    if (!ac) return;
    const now = ac.currentTime;
    [138, 207].forEach((f) => {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(0.18, now);
      g.gain.setValueAtTime(0.18, now + 0.55);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
      o.connect(g).connect(ac.destination);
      o.start(now);
      o.stop(now + 0.75);
    });
  };

  const playCrowdCheer = () => {
    const ac = ctx();
    if (!ac) return;
    const now = ac.currentTime;
    const len = Math.floor(ac.sampleRate * 0.85);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ac.createBufferSource();
    src.buffer = buf;
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 920;
    bp.Q.value = 0.8;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.16, now);
    src.connect(bp).connect(g).connect(ac.destination);
    src.start(now);
  };

  return { playDribble, playSqueak, playSwish, playSlamDunk, playRimClank, playBlockSwat, playBuzzer, playCrowdCheer };
}

export function createLedRibbonCanvasTexture() {
  const W = 2048;
  const H = 128;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  // Flip Y so WebGL box front-face UVs render crisp & right-side-up!
  g.translate(0, H);
  g.scale(1, -1);
  const bg = g.createLinearGradient(0, 0, W, 0);
  bg.addColorStop(0, '#0f172a');
  bg.addColorStop(0.25, '#3b0764');
  bg.addColorStop(0.5, '#7f1d1d');
  bg.addColorStop(0.75, '#1e3a8a');
  bg.addColorStop(1, '#0f172a');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  // Subtle LED pixel scanlines
  g.fillStyle = 'rgba(255,255,255,0.06)';
  for (let y = 0; y < H; y += 8) g.fillRect(0, y, W, 2);
  g.fillStyle = '#facc15';
  g.fillRect(0, 0, W, 8);
  g.fillRect(0, H - 8, W, 8);
  g.font = '900 54px "Plus Jakarta Sans", Arial, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const slogans = ['★ NBA HANGTIME LEGENDS 2v2 ★', '🔥 BOOMSHAKALAKA!! 🔥', '🏀 VELVET CHAMPIONSHIP ARENA 🏀'];
  slogans.forEach((txt, i) => {
    const cx = (W / 3) * (i + 0.5);
    g.fillStyle = '#090612';
    g.fillText(txt, cx + 3, H * 0.54);
    g.fillStyle = i === 1 ? '#fde047' : '#ffffff';
    g.fillText(txt, cx, H * 0.52);
  });
  return c;
}

export function createJumbotronCanvasTexture() {
  const W = 512;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  // Flip Y so WebGL box front-face UVs render crisp & right-side-up!
  g.translate(0, H);
  g.scale(1, -1);
  const bg = g.createRadialGradient(W * 0.5, H * 0.5, 20, W * 0.5, H * 0.5, W * 0.65);
  bg.addColorStop(0, '#3b0764');
  bg.addColorStop(0.6, '#170a2e');
  bg.addColorStop(1, '#080514');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  g.strokeStyle = '#facc15';
  g.lineWidth = 10;
  g.strokeRect(8, 8, W - 16, H - 16);
  g.fillStyle = '#fef08a';
  g.font = '900 50px "Plus Jakarta Sans", Arial, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('NBA HANGTIME', W * 0.5, H * 0.36);
  g.fillStyle = '#38bdf8';
  g.font = '900 32px "Plus Jakarta Sans", Arial, sans-serif';
  g.fillText('★ LIVE 2v2 LEGENDS ★', W * 0.5, H * 0.68);
  return c;
}

// =========================================================================
// 4. FULL 3D FLOODLIT NBA HANGTIME STADIUM, HOOPS, CROWD & JUMBOTRON!
// =========================================================================
const CROWD_SEATS = (() => {
  const arr = [];
  // Realistic arena broadcast crowd palette (moody jerseys & arena tees so bright hardwood POPS!)
  const palette = [
    [0.62, 0.14, 0.22, 1], [0.14, 0.34, 0.68, 1], [0.68, 0.50, 0.12, 1],
    [0.36, 0.16, 0.54, 1], [0.22, 0.24, 0.32, 1], [0.16, 0.44, 0.38, 1],
    [0.72, 0.28, 0.10, 1], [0.46, 0.48, 0.56, 1]
  ];
  const skins = [
    [0.68, 0.48, 0.36, 1], [0.46, 0.28, 0.18, 1], [0.78, 0.60, 0.46, 1], [0.34, 0.20, 0.12, 1]
  ];
  // Back grandstand (Z < -COURT_HW) — 5 densely packed rising arena tiers!
  for (let tier = 0; tier < 5; tier++) {
    const z = -15.4 - tier * 1.95;
    const y = 1.25 + tier * 1.22;
    for (let x = -27; x <= 27; x += 1.38) {
      const seed = Math.abs(Math.sin(x * 12.9 + tier * 78.2));
      if (seed < 0.08) continue; // subtle organic seat spacing
      arr.push({
        x: x + (seed - 0.5) * 0.32,
        y,
        z,
        shirt: palette[Math.floor(seed * 97) % palette.length],
        skin: skins[Math.floor(seed * 31) % skins.length],
        phase: seed * Math.PI * 2
      });
    }
  }
  // Baseline Endzone stands (X = ±24.8..31) — densely packed!
  [-1, 1].forEach((side) => {
    for (let tier = 0; tier < 4; tier++) {
      const x = side * (24.8 + tier * 1.85);
      const y = 1.2 + tier * 1.15;
      for (let z = -12.5; z <= 12.5; z += 1.55) {
        const seed = Math.abs(Math.cos(z * 17.3 + tier * 41.1 + side));
        arr.push({
          x,
          y,
          z: z + (seed - 0.5) * 0.28,
          shirt: palette[Math.floor(seed * 89) % palette.length],
          skin: skins[Math.floor(seed * 29) % skins.length],
          phase: seed * Math.PI * 2
        });
      }
    }
  });
  return arr;
})();

export function drawNbaArena3D(engine, {
  tSec = 0,
  crowdHype = 0,
  shotClock = 24,
  leftHoop = { rimFlex: 0, netSwish: 0, onFire: false, shattered: 0 },
  rightHoop = { rimFlex: 0, netSwish: 0, onFire: false, shattered: 0 },
  glassShards = [],
  flashBulbs = []
} = {}) {
  // 1. Mirror-Gloss Varnished Maple Hardwood Floor Plane (Planar Reflection + Procedural Wood Grain!)
  engine.drawPart('plane', 0, 0, 0, 0, 0, 0, COURT_HL * 2 + 6.4, 1, COURT_HW * 2 + 4.4, {
    color: [1, 1, 1, 1],
    roughness: 0.14,
    metalness: 0.20,
    texKey: 'hardwood',
    procTex: 1.0,
    planarRefl: 0.78
  });

  // Outer dark polished arena floor surround
  engine.drawPart('box', 0, -0.22, 0, 0, 0, 0, 78, 0.36, 56, {
    color: [0.035, 0.04, 0.08, 1],
    roughness: 0.42,
    metalness: 0.28,
    procTex: 3.0,
    planarRefl: 0.38
  });

  // 2. Courtside Animated HD LED Ribbon Board & Scorer's Table!
  const hypeBoost = Math.min(1.4, crowdHype * 1.1);
  engine.drawPart('box', 0, 0.60, -14.15, 0, 0, 0, 46, 1.24, 0.72, {
    color: [0.06, 0.05, 0.12, 1],
    roughness: 0.35,
    metalness: 0.55
  });
  engine.drawPart('box', 0, 0.68, -13.75, 0, 0, 0, 44.5, 0.94, 0.08, {
    color: [1, 1, 1, 1],
    emissive: 0.62 + hypeBoost * 0.45,
    roughness: 0.15,
    texKey: 'ledRibbon'
  });
  // Gold metallic rail on top of scorer's table
  engine.drawPart('box', 0, 1.20, -13.75, 0, 0, 0, 45.2, 0.10, 0.14, {
    color: [1.0, 0.84, 0.24, 1],
    emissive: 0.95 + hypeBoost * 0.4
  });

  // 3. Dim Moody NBA Stadium Concrete Risers, Upper-Deck Neon Ribbon & Packed 3D Crowd!
  for (let tier = 0; tier < 5; tier++) {
    engine.drawPart('box', 0, 0.58 + tier * 1.22, -15.55 - tier * 1.95, 0, 0, 0, 62, 1.22, 1.92, {
      color: [0.045 + tier * 0.008, 0.042 + tier * 0.008, 0.088 + tier * 0.012, 1],
      roughness: 0.88
    });
  }
  // Dramatic Upper-Deck Glowing Arena Ring Fascia + Back Stadium Wall (Eliminates empty black void!)
  engine.drawPart('box', 0, 10.4, -25.4, 0, 0, 0, 74, 8.8, 0.8, {
    color: [0.03, 0.025, 0.065, 1],
    roughness: 0.92
  });
  engine.drawPart('box', 0, 7.65, -24.85, 0, 0, 0, 68, 0.92, 0.22, {
    color: [1, 1, 1, 1],
    emissive: 0.55 + hypeBoost * 0.4,
    texKey: 'ledRibbon'
  });
  // Luxury VIP Skybox glowing windows along upper arena bowl!
  for (let bx = -26; bx <= 26; bx += 6.5) {
    engine.drawPart('box', bx, 9.6, -24.9, 0, 0, 0, 4.6, 1.45, 0.12, {
      color: [0.98, 0.78, 0.42, 0.45],
      emissive: 0.65,
      roughness: 0.2
    });
  }

  [-1, 1].forEach((side) => {
    for (let tier = 0; tier < 4; tier++) {
      engine.drawPart('box', side * (25.0 + tier * 1.85), 0.55 + tier * 1.15, 0, 0, 0, 0, 1.82, 1.15, 30, {
        color: [0.045 + tier * 0.008, 0.042 + tier * 0.008, 0.09 + tier * 0.012, 1],
        roughness: 0.88
      });
    }
    // Endzone LED Ribbon Wall
    engine.drawPart('box', side * 32.0, 5.4, 0, 0, 0, 0, 0.3, 0.85, 32, {
      color: side < 0 ? [0.22, 0.58, 1.0, 1] : [1.0, 0.24, 0.36, 1],
      emissive: 0.85 + hypeBoost * 0.5
    });
  });

  // Animated 3D Spectators (jump excitedly on dunks & buckets!)
  const crowdAmp = 0.05 + crowdHype * 0.45;
  const crowdFreq = 2.6 + crowdHype * 8.5;
  for (let i = 0; i < CROWD_SEATS.length; i++) {
    const s = CROWD_SEATS[i];
    const hop = Math.abs(Math.sin(tSec * crowdFreq + s.phase)) * crowdAmp;
    engine.drawPart('box', s.x, s.y + 0.38 + hop, s.z, 0, 0, 0, 0.62, 0.68, 0.42, {
      color: s.shirt,
      roughness: 0.86
    });
    engine.drawPart('sphere', s.x, s.y + 0.88 + hop, s.z, 0, 0, 0, 0.31, 0.33, 0.31, {
      color: s.skin,
      roughness: 0.78
    });
  }

  // Camera Flashbulbs popping in the stadium stands!
  flashBulbs.forEach((fb) => {
    const a = Math.max(0, Math.min(1, fb.life / fb.maxLife));
    engine.drawPart('sphere', fb.x, fb.y, fb.z, 0, 0, 0, 0.65 * a, 0.65 * a, 0.65 * a, {
      color: [1, 0.98, 0.92, a],
      emissive: 3.0
    });
  });

  // 4. Overhead Hanging 4-Sided HD Jumbotron, Roof Trusses, Spotlights & Dynasty Banners!
  const jbY = 12.2;
  engine.drawPart('box', 0, jbY, -4.5, 0, 0, 0, 7.8, 2.9, 4.2, {
    color: [0.06, 0.07, 0.12, 1],
    roughness: 0.26,
    metalness: 0.76
  });
  engine.drawPart('box', 0, jbY, -2.35, 0, 0, 0, 7.2, 2.35, 0.12, {
    color: [1, 1, 1, 1],
    emissive: 0.95 + hypeBoost * 0.4,
    texKey: 'jumbotron'
  });
  engine.drawPart('box', 0, jbY + 1.52, -4.5, 0, 0, 0, 8.2, 0.22, 4.6, {
    color: [1.0, 0.82, 0.22, 1],
    emissive: 1.05
  });
  // Overhead Arena Spotlight Light-Bars, Roof Steel Trusses & Hanging Championship Rafter Banners!
  engine.drawPart('box', 0, 14.5, -16.5, 0, 0, 0, 68, 0.35, 0.45, {
    color: [0.14, 0.16, 0.24, 1],
    metalness: 0.8,
    roughness: 0.35
  });
  [-16, -5.5, 5.5, 16].forEach((lx, idx) => {
    engine.drawPart('box', lx, 14.2, -9.0, 0, 0, 0, 3.4, 0.26, 0.95, {
      color: [1.0, 0.97, 0.88, 1],
      emissive: 2.5
    });
    // Subtle Volumetric Arena Light Beam cone shining down toward the court!
    engine.drawPart('cone', lx, 8.0, -5.5, 0.25, 0, 0, 6.2, 12.5, 6.2, {
      color: idx === 1 || idx === 2 ? [1.0, 0.96, 0.86, 0.045] : [0.68, 0.84, 1.0, 0.04],
      emissive: 0.9
    });
    // Hanging Championship Dynasty Banners in the rafters!
    const banCols = [
      [0.86, 0.10, 0.18, 1],
      [0.42, 0.14, 0.68, 1],
      [0.10, 0.42, 0.86, 1],
      [0.95, 0.75, 0.14, 1]
    ];
    engine.drawPart('box', lx * 1.24, 11.4, -24.4, 0, 0, 0, 2.35, 3.6, 0.14, {
      color: banCols[idx % banCols.length],
      roughness: 0.42,
      emissive: 0.28
    });
    engine.drawPart('box', lx * 1.24, 11.4, -24.3, 0, 0, 0, 1.85, 0.48, 0.05, {
      color: [1.0, 0.86, 0.28, 1],
      emissive: 0.75
    });
  });

  // 5. Two Pro Hydraulic 3D Basketball Hoops (Left -X = Blue Defense, Right +X = Red Defense!)
  [
    [-1, leftHoop, [0.16, 0.45, 0.96, 1]],
    [1, rightHoop, [0.88, 0.14, 0.26, 1]]
  ].forEach(([side, hp, padCol]) => {
    const rimX = side * HOOP_X;
    const boardX = side * (HOOP_X + 0.82);
    const mastX = side * (HOOP_X + 3.45);
    const flex = hp?.rimFlex || 0;
    const swish = hp?.netSwish || 0;
    const onFire = Boolean(hp?.onFire);
    const isShattered = (hp?.shattered || 0) > 0;
    const ledRed = shotClock <= 3.5;

    // Padded Stanchion Base + Hydraulic Steel Boom
    engine.drawPart('box', mastX, 1.45, 0, 0, 0, 0, 1.55, 2.9, 1.65, { color: padCol, roughness: 0.45, metalness: 0.12 });
    engine.drawPart('box', mastX, 3.8, 0, 0, 0, 0, 0.48, 3.2, 0.48, { color: [0.18, 0.20, 0.25, 1], roughness: 0.25, metalness: 0.82 });
    engine.drawPart('box', side * (HOOP_X + 2.15), RIM_Y + 0.45, 0, 0, 0, side * 0.18, 2.75, 0.34, 0.36, {
      color: [0.22, 0.24, 0.30, 1],
      roughness: 0.26,
      metalness: 0.85
    });

    // Shot Clock Box mounted above Backboard!
    engine.drawPart('box', boardX, RIM_Y + 2.55, 0, 0, 0, 0, 0.55, 0.82, 1.15, {
      color: [0.06, 0.06, 0.09, 1],
      roughness: 0.3,
      metalness: 0.6
    });
    engine.drawPart('box', boardX - side * 0.29, RIM_Y + 2.55, 0, 0, 0, 0, 0.06, 0.52, 0.86, {
      color: ledRed ? [1.0, 0.12, 0.12, 1] : [1.0, 0.56, 0.10, 1],
      emissive: ledRed ? 2.2 : 1.15
    });

    // Backboard Metal Outer Frame + Glowing LED Perimeter Strip
    const frameCol = ledRed
      ? [1.0, 0.12, 0.12, 1]
      : onFire
      ? [1.0, 0.58, 0.08, 1]
      : [0.88, 0.92, 0.98, 1];
    const frameEm = ledRed ? 1.8 : onFire ? 1.4 : 0.25;
    // Top, Bottom, Left, Right frame bars
    engine.drawPart('box', boardX, RIM_Y + 1.82, 0, 0, 0, 0, 0.12, 0.12, 3.15, { color: frameCol, emissive: frameEm, metalness: 0.7 });
    engine.drawPart('box', boardX, RIM_Y - 0.36, 0, 0, 0, 0, 0.12, 0.14, 3.15, { color: padCol, roughness: 0.4 });
    engine.drawPart('box', boardX, RIM_Y + 0.73, -1.55, 0, 0, 0, 0.12, 2.26, 0.12, { color: frameCol, emissive: frameEm, metalness: 0.7 });
    engine.drawPart('box', boardX, RIM_Y + 0.73, 1.55, 0, 0, 0, 0.12, 2.26, 0.12, { color: frameCol, emissive: frameEm, metalness: 0.7 });

    // Tempered Glass Pane + White Shooter's Square (disappears dramatically when SHATTERED!)
    if (!isShattered) {
      engine.drawPart('box', boardX, RIM_Y + 0.73, 0, 0, 0, 0, 0.05, 2.08, 2.98, {
        color: [0.76, 0.90, 1.0, 0.28],
        roughness: 0.06,
        metalness: 0.85,
        emissive: 0.12
      });
      // Shooter's Square outline
      const sqX = boardX - side * 0.04;
      engine.drawPart('box', sqX, RIM_Y + 0.92, 0, 0, 0, 0, 0.03, 0.07, 1.02, { color: [1, 1, 1, 0.95], emissive: 0.45 });
      engine.drawPart('box', sqX, RIM_Y + 0.12, 0, 0, 0, 0, 0.03, 0.07, 1.02, { color: [1, 1, 1, 0.95], emissive: 0.45 });
      engine.drawPart('box', sqX, RIM_Y + 0.52, -0.49, 0, 0, 0, 0.03, 0.86, 0.07, { color: [1, 1, 1, 0.95], emissive: 0.45 });
      engine.drawPart('box', sqX, RIM_Y + 0.52, 0.49, 0, 0, 0, 0.03, 0.86, 0.07, { color: [1, 1, 1, 0.95], emissive: 0.45 });
    }

    // Breakaway Orange Metallic Rim Ring (flexes downward on monster slams!)
    const rimYCur = RIM_Y - flex * 0.34;
    const rimCol = onFire ? [1.0, 0.55, 0.05, 1] : [0.98, 0.34, 0.06, 1];
    const rimEm = onFire ? 1.85 : 0.35;
    const segs = 12;
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const am = (a0 + a1) * 0.5;
      const rx = rimX + Math.cos(am) * RIM_R;
      const rz = Math.sin(am) * RIM_R;
      const segLen = 2 * RIM_R * Math.sin(Math.PI / segs) * 1.12;
      engine.drawPart('box', rx, rimYCur, rz, 0, -am, 0, 0.085, 0.085, segLen, {
        color: rimCol,
        emissive: rimEm,
        roughness: 0.22,
        metalness: 0.78
      });
    }
    // Rim bracket to backboard
    engine.drawPart('box', side * (HOOP_X + 0.68), rimYCur, 0, 0, 0, 0, 0.32, 0.14, 0.28, {
      color: rimCol,
      roughness: 0.28,
      metalness: 0.78
    });

    // Animated Multi-Strand White Mesh Net (swishes outward when ball drops through!)
    const strands = 10;
    const netH = 0.88;
    const flare = 1.0 + Math.sin(swish * Math.PI) * 0.42;
    for (let i = 0; i < strands; i++) {
      const ang = (i / strands) * Math.PI * 2 + Math.sin(tSec * 2 + i) * 0.04;
      const topR = RIM_R * 0.94;
      const botR = RIM_R * 0.56 * flare;
      const mx = rimX + Math.cos(ang) * ((topR + botR) * 0.5);
      const mz = Math.sin(ang) * ((topR + botR) * 0.5);
      const tilt = Math.atan2(topR - botR, netH);
      engine.drawPart(
        'box',
        mx,
        rimYCur - netH * 0.5,
        mz,
        Math.sin(ang) * tilt,
        0,
        -Math.cos(ang) * tilt,
        0.036,
        netH,
        0.036,
        {
          color: onFire ? [1.0, 0.86, 0.42, 0.95] : [0.96, 0.97, 1.0, 0.92],
          emissive: onFire ? 1.15 : 0.22,
          roughness: 0.6
        }
      );
    }

    // Blazing Fire Crown around Rim when ON FIRE!!
    if (onFire) {
      for (let f = 0; f < 6; f++) {
        const fa = (f / 6) * Math.PI * 2 + tSec * 5.2;
        const fh = 0.55 + 0.32 * Math.sin(tSec * 14 + f * 1.7);
        engine.drawPart(
          'cone',
          rimX + Math.cos(fa) * (RIM_R * 0.88),
          rimYCur + fh * 0.42,
          Math.sin(fa) * (RIM_R * 0.88),
          0,
          0,
          0,
          0.26,
          fh,
          0.26,
          { color: f % 2 === 0 ? [1.0, 0.62, 0.08, 0.95] : [1.0, 0.92, 0.28, 0.95], emissive: 2.2 }
        );
      }
    }
  });

  // 6. Tumbling 3D Sparkling Tempered Glass Shards (Shaq / Monster Slam!)
  glassShards.forEach((sh) => {
    const a = Math.max(0, Math.min(1, sh.life / sh.maxLife));
    engine.drawPart('box', sh.x, sh.y, sh.z, sh.rx, sh.ry, sh.rz, sh.sz, sh.sz * 0.18, sh.sz * 0.85, {
      color: [0.84, 0.96, 1.0, a * 0.92],
      roughness: 0.05,
      metalness: 0.92,
      emissive: 0.65
    });
  });
}

// =========================================================================
// 5. CUSTOM SCULPTED 3D NBA LEGEND AVATAR RENDERER!
// =========================================================================
const _legendRoot = mat4.create();

export function drawNbaLegend3D(engine, pl, tSec = 0) {
  const leg = pl.legend;
  // Heroic NBA Hangtime arcade 3D proportions (bold, muscular, super legible on broadcast camera!)
  const hScale = (leg.heightScale || 1.05) * 1.46;
  const wScale = (leg.shoulderScale || 1.02) * 1.56;

  const jerseyRgb = hexToRgb(leg.jerseyHex, 1);
  const trimRgb = hexToRgb(leg.trimHex, 1);
  const shortsRgb = hexToRgb(leg.shortsHex, 1);
  const skinRgb = hexToRgb(leg.skinHex, 1);
  const hairRgb = hexToRgb(leg.hairHex, 1);
  const shoeRgb = hexToRgb(leg.shoeHex, 1);
  const shoeAccRgb = hexToRgb(leg.shoeAccentHex || leg.trimHex, 1);

  const spd = Math.hypot(pl.vx, pl.vz);
  const speedRatio = Math.min(1, spd / 12.5);
  const stride = pl.y > 0.25 ? 0.32 : Math.sin(pl.runPhase) * speedRatio * 0.78;
  const bounce = pl.y > 0.1 ? 0 : Math.abs(Math.cos(pl.runPhase)) * speedRatio * 0.08;
  const leanFwd = pl.dunking ? 0.34 : pl.shovedT > 0 ? -0.45 : speedRatio * 0.16;
  const spinBonus = pl.dunking && leg.dunkStyle === 'windmill360' ? pl.dunkProgress * Math.PI * 2 : 0;

  // Ground Contact Shadow (shrinks gently as player soars sky-high!)
  const shScale = Math.max(0.55, 1.35 - pl.y * 0.14) * (leg.shoulderScale || 1.02);
  engine.drawPart('cyl', pl.x, 0.03, pl.z, 0, 0, 0, shScale, 0.02, shScale, {
    color: [0.02, 0.02, 0.05, 0.56],
    roughness: 1.0
  });

  // Glowing Floor Control Ring (P1 Electric Cyan, P2 Emerald-Gold, Rivals Crimson Red!)
  const ringCol =
    pl.onFire
      ? [1.0, 0.56, 0.08, 0.98]
      : pl.team === 'blue'
      ? pl.slot === 0
        ? [0.14, 0.82, 1.0, 0.96]
        : [0.22, 0.96, 0.68, 0.96]
      : [1.0, 0.14, 0.22, 0.94];
  const ringR = 1.48 * (leg.shoulderScale || 1.02);
  engine.drawPart('cyl', pl.x, 0.045, pl.z, 0, 0, 0, ringR, 0.022, ringR, {
    color: ringCol,
    emissive: pl.onFire ? 1.95 : 1.05,
    roughness: 0.25
  });
  // Dark inner cutout disc so the floor ring reads like a sharp NBA 2K / Hangtime halo ring!
  engine.drawPart('cyl', pl.x, 0.052, pl.z, 0, 0, 0, ringR * 0.78, 0.014, ringR * 0.78, {
    color: [0.06, 0.04, 0.10, 0.42],
    roughness: 0.9
  });

  // Blazing 3D ON-FIRE Flame Ring under Sneakers!
  if (pl.onFire) {
    for (let f = 0; f < 5; f++) {
      const fa = tSec * 7.5 + (f / 5) * Math.PI * 2;
      const fh = 0.55 + Math.sin(tSec * 16 + f) * 0.22;
      engine.drawPart('cone', pl.x + Math.cos(fa) * 0.65, pl.y + 0.32, pl.z + Math.sin(fa) * 0.65, 0, 0, 0, 0.24, fh, 0.24, {
        color: f % 2 === 0 ? [1.0, 0.45, 0.04, 0.92] : [1.0, 0.92, 0.25, 0.92],
        emissive: 2.3
      });
    }
  }

  mat4.fromTRS(_legendRoot, pl.x, pl.y + bounce, pl.z, leanFwd, pl.yaw + spinBonus, 0, wScale, hScale, wScale);

  // Shorts
  engine.drawChild('box', _legendRoot, 0, 0.96, 0, 0, 0, 0, 0.54, 0.34, 0.32, { color: shortsRgb, roughness: 0.68 });
  engine.drawChild('box', _legendRoot, -0.275, 0.96, 0, 0, 0, 0, 0.03, 0.30, 0.16, { color: trimRgb, roughness: 0.5 });
  engine.drawChild('box', _legendRoot, 0.275, 0.96, 0, 0, 0, 0, 0.03, 0.30, 0.16, { color: trimRgb, roughness: 0.5 });

  // Legs (Athletic Thighs + Calves + Optional MJ Leg Sleeve + High-Top Signature Sneakers!)
  const legSpread = pl.dunking && leg.dunkStyle === 'airwalk' ? 0.52 : 0;
  const lLegX = pl.dunking ? -0.45 - legSpread : stride;
  const rLegX = pl.dunking ? 0.35 + legSpread : -stride;
  const calfLCol = leg.legSleeveHex ? hexToRgb(leg.legSleeveHex, 1) : skinRgb;
  const sockCol = [0.95, 0.96, 0.98, 1];

  // Left Leg
  engine.drawChild('box', _legendRoot, -0.15, 0.60, Math.sin(lLegX) * 0.18, lLegX, 0, 0, 0.17, 0.46, 0.17, { color: skinRgb, roughness: 0.66 });
  engine.drawChild('box', _legendRoot, -0.15, 0.26, Math.sin(lLegX) * 0.34, lLegX * 0.7, 0, 0, 0.145, 0.36, 0.145, { color: calfLCol, roughness: 0.66 });
  engine.drawChild('box', _legendRoot, -0.15, 0.15, Math.sin(lLegX) * 0.35, 0, 0, 0, 0.155, 0.12, 0.155, { color: sockCol, roughness: 0.8 });
  engine.drawChild('box', _legendRoot, -0.15, 0.07, Math.sin(lLegX) * 0.36 + 0.06, 0, 0, 0, 0.17, 0.13, 0.30, { color: shoeRgb, roughness: 0.36, metalness: 0.18 });
  engine.drawChild('box', _legendRoot, -0.15, 0.025, Math.sin(lLegX) * 0.36 + 0.06, 0, 0, 0, 0.18, 0.045, 0.31, { color: shoeAccRgb, roughness: 0.35 });

  // Right Leg
  engine.drawChild('box', _legendRoot, 0.15, 0.60, Math.sin(rLegX) * 0.18, rLegX, 0, 0, 0.17, 0.46, 0.17, { color: skinRgb, roughness: 0.66 });
  engine.drawChild('box', _legendRoot, 0.15, 0.26, Math.sin(rLegX) * 0.34, rLegX * 0.7, 0, 0, 0.145, 0.36, 0.145, { color: skinRgb, roughness: 0.66 });
  engine.drawChild('box', _legendRoot, 0.15, 0.15, Math.sin(rLegX) * 0.35, 0, 0, 0, 0.155, 0.12, 0.155, { color: sockCol, roughness: 0.8 });
  engine.drawChild('box', _legendRoot, 0.15, 0.07, Math.sin(rLegX) * 0.36 + 0.06, 0, 0, 0, 0.17, 0.13, 0.30, { color: shoeRgb, roughness: 0.36, metalness: 0.18 });
  engine.drawChild('box', _legendRoot, 0.15, 0.025, Math.sin(rLegX) * 0.36 + 0.06, 0, 0, 0, 0.18, 0.045, 0.31, { color: shoeAccRgb, roughness: 0.35 });

  // Sculpted Jersey Torso + Collar Trim + Front/Back Stripe!
  engine.drawChild('box', _legendRoot, 0, 1.38, 0, 0, 0, 0, 0.58, 0.62, 0.32, { color: jerseyRgb, roughness: 0.58 });
  engine.drawChild('box', _legendRoot, 0, 1.62, 0.165, 0, 0, 0, 0.34, 0.08, 0.03, { color: trimRgb, roughness: 0.45 });
  engine.drawChild('box', _legendRoot, 0, 1.36, 0.168, 0, 0, 0, 0.24, 0.26, 0.025, { color: trimRgb, roughness: 0.45, emissive: pl.onFire ? 0.55 : 0.05 });
  engine.drawChild('box', _legendRoot, 0, 1.36, -0.168, 0, 0, 0, 0.24, 0.26, 0.025, { color: trimRgb, roughness: 0.45 });

  // Expressive Basketball Arms (Dribbling, Jump Shot, Skyhook, Monster Slam, Block Swat!)
  let lArmX = -stride * 0.78;
  let rArmX = stride * 0.78;
  let lArmZ = 0.14;
  let rArmZ = -0.14;
  if (pl.dunking) {
    if (leg.dunkStyle === 'shatter') {
      lArmX = -2.65; rArmX = -2.65; lArmZ = 0.16; rArmZ = -0.16;
    } else if (leg.dunkStyle === 'skyhook') {
      rArmX = -2.85; rArmZ = -0.35; lArmX = -0.6;
    } else {
      rArmX = -2.75 + Math.sin(pl.dunkProgress * Math.PI) * 0.45;
      lArmX = -1.25;
      rArmZ = -0.22;
    }
  } else if (pl.shooting || pl.blocking) {
    lArmX = -2.45;
    rArmX = -2.65;
    lArmZ = 0.12;
    rArmZ = -0.12;
  } else if (pl.hasBall) {
    rArmX = -0.85 - Math.abs(Math.sin(tSec * 9.5)) * 0.42;
    lArmX = -0.55;
  }

  // Sculpted Athletic Shoulders (Rounded Deltoids) + Expressive Basketball Arms!
  engine.drawChild('sphere', _legendRoot, -0.35, 1.60, 0, 0, 0, 0, 0.21, 0.20, 0.21, { color: skinRgb, roughness: 0.58 });
  engine.drawChild('sphere', _legendRoot, 0.35, 1.60, 0, 0, 0, 0, 0.21, 0.20, 0.21, { color: skinRgb, roughness: 0.58 });
  const rArmCol = leg.sleeveHex ? hexToRgb(leg.sleeveHex, 1) : skinRgb;
  engine.drawChild('box', _legendRoot, -0.38, 1.36, Math.sin(lArmX) * 0.16, lArmX, 0, lArmZ, 0.155, 0.56, 0.155, { color: skinRgb, roughness: 0.62 });
  engine.drawChild('box', _legendRoot, 0.38, 1.36, Math.sin(rArmX) * 0.16, rArmX, 0, rArmZ, 0.155, 0.56, 0.155, { color: rArmCol, roughness: 0.58 });

  // Neck + Expressive Sculpted Head + Eyes/Brows + Signature Hair / Beard / Headband / Kareem Goggles!
  engine.drawChild('cyl', _legendRoot, 0, 1.72, 0, 0, 0, 0, 0.16, 0.14, 0.16, { color: skinRgb, roughness: 0.62 });
  engine.drawChild('sphereHi', _legendRoot, 0, 1.93, 0, 0, 0, 0, 0.37, 0.40, 0.37, {
    color: skinRgb,
    roughness: leg.hairStyle === 'bald' ? 0.34 : 0.58
  });
  // Expressive Eyes & Competitive Brows
  if (!leg.goggles) {
    engine.drawChild('box', _legendRoot, -0.07, 1.95, 0.175, 0, 0, 0, 0.055, 0.038, 0.03, { color: [0.06, 0.06, 0.08, 1], roughness: 0.2 });
    engine.drawChild('box', _legendRoot, 0.07, 1.95, 0.175, 0, 0, 0, 0.055, 0.038, 0.03, { color: [0.06, 0.06, 0.08, 1], roughness: 0.2 });
  }

  if (leg.hairStyle === 'flattop') {
    // Scottie Pippen iconic 90s Flat-Top!
    engine.drawChild('box', _legendRoot, 0, 2.13, -0.02, 0, 0, 0, 0.34, 0.17, 0.34, { color: hairRgb, roughness: 0.75 });
  } else if (leg.hairStyle === 'short_fade') {
    engine.drawChild('sphere', _legendRoot, 0, 2.02, -0.03, 0, 0, 0, 0.36, 0.22, 0.36, { color: hairRgb, roughness: 0.72 });
  }

  if (leg.facialHair === 'full_beard' || leg.facialHair === 'trimmed_beard') {
    engine.drawChild('box', _legendRoot, 0, 1.80, 0.14, 0, 0, 0, 0.24, 0.13, 0.12, { color: hairRgb, roughness: 0.8 });
  } else if (leg.facialHair === 'goatee') {
    engine.drawChild('box', _legendRoot, 0, 1.79, 0.16, 0, 0, 0, 0.11, 0.09, 0.08, { color: hairRgb, roughness: 0.8 });
  }

  if (leg.headbandHex) {
    // LeBron iconic Championship Headband!
    engine.drawChild('cyl', _legendRoot, 0, 2.01, 0, 0, 0, 0, 0.37, 0.075, 0.37, {
      color: hexToRgb(leg.headbandHex, 1),
      roughness: 0.45,
      emissive: 0.15
    });
  }

  if (leg.goggles) {
    // Kareem Abdul-Jabbar iconic translucent Rec-Spec Goggles!
    engine.drawChild('box', _legendRoot, -0.085, 1.94, 0.175, 0, 0, 0, 0.13, 0.085, 0.05, {
      color: [0.80, 0.95, 1.0, 0.88],
      roughness: 0.08,
      metalness: 0.75,
      emissive: 0.35
    });
    engine.drawChild('box', _legendRoot, 0.085, 1.94, 0.175, 0, 0, 0, 0.13, 0.085, 0.05, {
      color: [0.80, 0.95, 1.0, 0.88],
      roughness: 0.08,
      metalness: 0.75,
      emissive: 0.35
    });
    engine.drawChild('cyl', _legendRoot, 0, 1.94, 0, 0, 0, 0, 0.36, 0.04, 0.36, {
      color: [0.92, 0.94, 0.98, 1],
      roughness: 0.4
    });
  }
}

// =========================================================================
// 6. SPINNING 3D BASKETBALL & MOLTEN FIREBALL RENDERER!
// =========================================================================
export function drawBasketball3D(engine, ball, tSec = 0) {
  // Ground shadow directly beneath ball (helps judge 3D depth on rebounds & alley-oops!)
  const sh = Math.max(0.28, 0.72 - ball.y * 0.045);
  engine.drawPart('cyl', ball.x, 0.035, ball.z, 0, 0, 0, sh, 0.018, sh, {
    color: [0.02, 0.02, 0.05, 0.55],
    roughness: 1.0
  });

  // 3D Pebbled Leather Basketball Sphere (High-Poly Smooth Sphere!)
  const r = 0.68;
  engine.drawPart('sphereHi', ball.x, ball.y, ball.z, ball.spinX, ball.spinY, 0, r, r, r, {
    color: ball.onFire ? [1.0, 0.72, 0.24, 1] : [1, 1, 1, 1],
    roughness: ball.onFire ? 0.18 : 0.38,
    metalness: 0.08,
    emissive: ball.onFire ? 1.55 : ball.isAlleyOop ? 0.78 : 0.12,
    texKey: 'basketball'
  });

  // Glowing Trailing Fire / Alley-Oop Spheres!
  if (ball.trail && ball.trail.length) {
    for (let i = 0; i < ball.trail.length; i++) {
      const tr = ball.trail[i];
      const frac = (i + 1) / (ball.trail.length + 1);
      const sz = r * (0.35 + frac * 0.55);
      const col = ball.onFire
        ? [1.0, 0.35 + frac * 0.55, 0.05, frac * 0.78]
        : ball.isAlleyOop
        ? [0.35, 0.92, 1.0, frac * 0.72]
        : [1.0, 0.84, 0.32, frac * 0.45];
      engine.drawPart('sphere', tr.x, tr.y, tr.z, 0, 0, 0, sz, sz, sz, {
        color: col,
        emissive: ball.onFire ? 2.1 : 1.35
      });
    }
  }
}
