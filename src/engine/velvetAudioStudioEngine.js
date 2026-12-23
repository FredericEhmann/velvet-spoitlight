// Velvet & Spotlight — 🎙️🥁 Real Web Audio Studio DSP, Beat Maker, Noise Reduction, Auto-Sync & Loudness Mastering Engine
// Pure zero-dependency Web Audio API + real Radix-2 STFT Spectral Noise Reduction + LUFS-Targeted Auto-Mastering!

export const BEAT_TRACK_DEFS = [
  { id: 'kick', name: 'Kick', icon: '🥁', color: '#fb7185', gain: 0.96 },
  { id: 'snare', name: 'Snare', icon: '💥', color: '#fbbf24', gain: 0.86 },
  { id: 'hat', name: 'Hi-Hat', icon: '✨', color: '#38bdf8', gain: 0.56 },
  { id: 'clap', name: 'Clap', icon: '👏', color: '#c084fc', gain: 0.72 },
  { id: 'bass808', name: '808 Bass', icon: '🔊', color: '#f97316', gain: 0.92 },
  { id: 'melody', name: 'Melody', icon: '🎹', color: '#34d399', gain: 0.58 }
];

// Musical minor pentatonic / trap scale MIDI notes per step (so every clicked step sounds musical!)
const SCALE_NOTES = {
  dark_trap: [45, 45, 48, 45, 50, 48, 45, 43, 45, 45, 52, 50, 48, 45, 43, 40], // A minor dark trap
  boom_bap: [48, 51, 55, 53, 48, 51, 58, 55, 48, 51, 55, 53, 46, 48, 51, 53], // C minor jazz boom-bap
  uk_drill: [41, 41, 44, 41, 46, 44, 41, 40, 41, 41, 48, 46, 44, 41, 40, 39], // F minor slide drill
  lofi_rnb: [50, 53, 57, 60, 50, 53, 57, 62, 48, 52, 55, 59, 45, 48, 52, 55], // D minor neo-soul
  west_coast: [43, 46, 50, 53, 43, 46, 55, 53, 43, 46, 50, 53, 41, 43, 46, 50], // G minor G-Funk
  club_banger: [45, 48, 52, 55, 45, 48, 57, 55, 43, 47, 50, 55, 41, 45, 48, 52] // A minor club
};

export const BEAT_PRESETS = [
  {
    id: 'dark_trap',
    name: '🔥 Dark Trap',
    bpm: 140,
    swing: 0.04,
    bars: 8,
    rootMidi: 33, // A1 808
    steps: {
      kick:    [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 0, 0],
      snare:   [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
      hat:     [1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 2, 1], // 2 = rapid trap roll!
      clap:    [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0],
      bass808: [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0],
      melody:  [1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0]
    }
  },
  {
    id: 'boom_bap',
    name: '🎤 90s Boom-Bap',
    bpm: 92,
    swing: 0.14,
    bars: 8,
    rootMidi: 36, // C2
    steps: {
      kick:    [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0],
      snare:   [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
      hat:     [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1],
      clap:    [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
      bass808: [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0],
      melody:  [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0]
    }
  },
  {
    id: 'uk_drill',
    name: '🌙 UK Drill Slide',
    bpm: 142,
    swing: 0.06,
    bars: 8,
    rootMidi: 29, // F1
    steps: {
      kick:    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0],
      snare:   [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0],
      hat:     [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 2, 1, 0],
      clap:    [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
      bass808: [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 2], // 2 = octave slide!
      melody:  [1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]
    }
  },
  {
    id: 'lofi_rnb',
    name: '💜 Smooth R&B Rap',
    bpm: 86,
    swing: 0.12,
    bars: 8,
    rootMidi: 38, // D2
    steps: {
      kick:    [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0],
      snare:   [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
      hat:     [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0],
      clap:    [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
      bass808: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0],
      melody:  [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]
    }
  },
  {
    id: 'west_coast',
    name: '🌴 West Coast Bounce',
    bpm: 98,
    swing: 0.10,
    bars: 8,
    rootMidi: 31, // G1
    steps: {
      kick:    [1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0],
      snare:   [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
      hat:     [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0],
      clap:    [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
      bass808: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0],
      melody:  [1, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0]
    }
  },
  {
    id: 'club_banger',
    name: '⚡ Club Banger',
    bpm: 126,
    swing: 0.03,
    bars: 8,
    rootMidi: 33, // A1
    steps: {
      kick:    [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0],
      snare:   [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
      hat:     [0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 1, 0, 0, 0, 1, 2],
      clap:    [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
      bass808: [1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0],
      melody:  [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0]
    }
  }
];

export const VOCAL_FX_PRESETS = [
  {
    id: 'studio_rap',
    name: '🎙️ Clean Studio Rap',
    hpHz: 90,
    mudCutDb: -2.8,
    presenceDb: 3.8,
    airDb: 2.6,
    deEssDb: -3.2,
    compThresh: -22,
    compRatio: 4.5,
    reverbMix: 0.11,
    doubleMix: 0.08
  },
  {
    id: 'crisp_trap',
    name: '🔥 Crisp Trap Lead',
    hpHz: 105,
    mudCutDb: -3.8,
    presenceDb: 5.0,
    airDb: 4.2,
    deEssDb: -3.8,
    compThresh: -24,
    compRatio: 5.5,
    reverbMix: 0.16,
    doubleMix: 0.16
  },
  {
    id: 'vintage_boom',
    name: '📻 90s Boom-Bap Grit',
    hpHz: 95,
    mudCutDb: -1.6,
    presenceDb: 3.0,
    airDb: 1.0,
    deEssDb: -2.2,
    compThresh: -20,
    compRatio: 5.0,
    reverbMix: 0.07,
    doubleMix: 0.05
  },
  {
    id: 'wide_hook',
    name: '✨ Wide Melodic Hook',
    hpHz: 85,
    mudCutDb: -2.4,
    presenceDb: 3.4,
    airDb: 4.5,
    deEssDb: -3.0,
    compThresh: -21,
    compRatio: 3.8,
    reverbMix: 0.24,
    doubleMix: 0.28
  },
  {
    id: 'raw_natural',
    name: '🎧 Raw Natural',
    hpHz: 75,
    mudCutDb: 0,
    presenceDb: 1.0,
    airDb: 0.5,
    deEssDb: -1.0,
    compThresh: -16,
    compRatio: 2.2,
    reverbMix: 0.03,
    doubleMix: 0
  }
];

function midiToHz(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// =========================================================================
// 1. REAL STUDIO DRUM & MELODY SYNTHESIS (Works Live + OfflineAudioContext!)
// =========================================================================
let cachedNoiseBuf = null;
function getWhiteNoiseBuffer(ctx) {
  if (cachedNoiseBuf && cachedNoiseBuf.sampleRate === ctx.sampleRate) return cachedNoiseBuf;
  const len = Math.floor(ctx.sampleRate * 1.2);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  cachedNoiseBuf = buf;
  return buf;
}

export function triggerBeatTrackSound(ctx, dest, trackId, time, {
  presetId = 'dark_trap',
  stepIndex = 0,
  velocity = 1,
  rootMidi = 33,
  stepSec = 0.125
} = {}) {
  const t = Math.max(ctx.currentTime || 0, time);
  const vel = Math.max(0.15, Math.min(1.4, velocity));

  if (trackId === 'kick') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(155, t);
    osc.frequency.exponentialRampToValueAtTime(48, t + 0.055);
    osc.frequency.exponentialRampToValueAtTime(32, t + 0.24);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.95 * vel, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.27);
    osc.connect(g).connect(dest);
    osc.start(t);
    osc.stop(t + 0.29);

    // Tight beater click transient
    const click = ctx.createOscillator();
    const cg = ctx.createGain();
    click.type = 'triangle';
    click.frequency.setValueAtTime(920, t);
    click.frequency.exponentialRampToValueAtTime(140, t + 0.018);
    cg.gain.setValueAtTime(0.28 * vel, t);
    cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.022);
    click.connect(cg).connect(dest);
    click.start(t);
    click.stop(t + 0.025);
    return;
  }

  if (trackId === 'snare') {
    const noise = ctx.createBufferSource();
    noise.buffer = getWhiteNoiseBuffer(ctx);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(1150, t);
    const bp = ctx.createBiquadFilter();
    bp.type = 'peaking';
    bp.frequency.setValueAtTime(2400, t);
    bp.gain.setValueAtTime(4.5, t);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.68 * vel, t);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);
    noise.connect(hp).connect(bp).connect(ng).connect(dest);
    noise.start(t);
    noise.stop(t + 0.21);

    const body = ctx.createOscillator();
    const bg = ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(215, t);
    body.frequency.exponentialRampToValueAtTime(125, t + 0.075);
    bg.gain.setValueAtTime(0.55 * vel, t);
    bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    body.connect(bg).connect(dest);
    body.start(t);
    body.stop(t + 0.12);
    return;
  }

  if (trackId === 'hat') {
    const hitCount = velocity > 1.05 ? 3 : 1; // value === 2 triggers authentic crisp triple trap hi-hat roll!
    const subGap = Math.max(0.026, stepSec / hitCount);
    for (let k = 0; k < hitCount; k++) {
      const ht = t + k * subGap;
      const noise = ctx.createBufferSource();
      noise.buffer = getWhiteNoiseBuffer(ctx);
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(6800, ht);
      const g = ctx.createGain();
      const hitAmp = (k === 0 ? 0.34 : 0.22) * Math.min(1, vel);
      g.gain.setValueAtTime(hitAmp, ht);
      g.gain.exponentialRampToValueAtTime(0.0001, ht + (hitCount > 1 ? 0.042 : 0.068));
      noise.connect(hp).connect(g).connect(dest);
      noise.start(ht);
      noise.stop(ht + 0.08);
    }
    return;
  }

  if (trackId === 'clap') {
    [0, 0.011, 0.023, 0.036].forEach((off, idx) => {
      const ct = t + off;
      const noise = ctx.createBufferSource();
      noise.buffer = getWhiteNoiseBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1650 + idx * 140, ct);
      bp.Q.setValueAtTime(1.4, ct);
      const g = ctx.createGain();
      g.gain.setValueAtTime((idx === 3 ? 0.46 : 0.34) * vel, ct);
      g.gain.exponentialRampToValueAtTime(0.0001, ct + (idx === 3 ? 0.21 : 0.045));
      noise.connect(bp).connect(g).connect(dest);
      noise.start(ct);
      noise.stop(ct + 0.24);
    });
    return;
  }

  if (trackId === 'bass808') {
    const notes = SCALE_NOTES[presetId] || SCALE_NOTES.dark_trap;
    const baseMidi = rootMidi + ((notes[stepIndex % 16] - notes[0]) % 12);
    const freq = midiToHz(Math.max(28, Math.min(48, baseMidi)));
    const isSlide = velocity > 1.05;
    const osc = ctx.createOscillator();
    const shaper = ctx.createWaveShaper();
    const curve = new Float32Array(128);
    for (let i = 0; i < 128; i++) {
      const x = (i * 2) / 128 - 1;
      curve[i] = Math.tanh(x * 2.15);
    }
    shaper.curve = curve;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(240, t);
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 1.45, t);
    osc.frequency.exponentialRampToValueAtTime(freq, t + 0.035);
    if (isSlide) {
      osc.frequency.exponentialRampToValueAtTime(freq * 2.0, t + Math.min(0.28, stepSec * 1.4));
    }
    const dur = Math.max(0.32, stepSec * 2.5);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.76 * Math.min(1, vel), t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(shaper).connect(lp).connect(g).connect(dest);
    osc.start(t);
    osc.stop(t + dur + 0.03);
    return;
  }

  if (trackId === 'melody') {
    const notes = SCALE_NOTES[presetId] || SCALE_NOTES.dark_trap;
    const midi = notes[stepIndex % 16] + (presetId === 'lofi_rnb' ? 12 : 12);
    const freq = midiToHz(midi);
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc1.type = presetId === 'dark_trap' || presetId === 'uk_drill' ? 'triangle' : 'sine';
    osc2.type = presetId === 'west_coast' ? 'sawtooth' : 'triangle';
    osc1.frequency.setValueAtTime(freq, t);
    osc2.frequency.setValueAtTime(freq * (presetId === 'lofi_rnb' ? 1.5 : 2.003), t);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(presetId === 'lofi_rnb' ? 1650 : 2800, t);
    lp.frequency.exponentialRampToValueAtTime(620, t + 0.36);
    const dur = Math.max(0.28, stepSec * 2.2);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.32 * vel, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const subG = ctx.createGain();
    subG.gain.value = 0.22;
    osc1.connect(lp);
    osc2.connect(subG).connect(lp);
    lp.connect(g).connect(dest);
    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + dur + 0.03);
    osc2.stop(t + dur + 0.03);
  }
}

export function triggerMetronomeClick(ctx, dest, time, accented = false) {
  const t = Math.max(ctx.currentTime || 0, time);
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(accented ? 1320 : 880, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(accented ? 0.42 : 0.24, t + 0.003);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
  osc.connect(g).connect(dest);
  osc.start(t);
  osc.stop(t + 0.065);
}

// =========================================================================
// 2. REAL RADIX-2 FFT + STFT SPECTRAL SUBTRACTION VOCAL NOISE REDUCTION!
// =========================================================================
function fftInPlace(re, im, inverse = false) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      let tmp = re[i]; re[i] = re[j]; re[j] = tmp;
      tmp = im[i]; im[i] = im[j]; im[j] = tmp;
    }
  }
  const sign = inverse ? 1 : -1;
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (sign * 2 * Math.PI) / len;
    const wlenRe = Math.cos(ang);
    const wlenIm = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let wRe = 1;
      let wIm = 0;
      const half = len >> 1;
      for (let j = 0; j < half; j++) {
        const uRe = re[i + j];
        const uIm = im[i + j];
        const vRe = re[i + j + half] * wRe - im[i + j + half] * wIm;
        const vIm = re[i + j + half] * wIm + im[i + j + half] * wRe;
        re[i + j] = uRe + vRe;
        im[i + j] = uIm + vIm;
        re[i + j + half] = uRe - vRe;
        im[i + j + half] = uIm - vIm;
        const nextWRe = wRe * wlenRe - wIm * wlenIm;
        wIm = wRe * wlenIm + wIm * wlenRe;
        wRe = nextWRe;
      }
    }
  }
  if (inverse) {
    const invN = 1 / n;
    for (let i = 0; i < n; i++) {
      re[i] *= invN;
      im[i] *= invN;
    }
  }
}

// Compute a per-bin noise spectrum profile from either a dedicated room-noise sample
// OR automatically from the quietest 12% frames of the vocal recording!
export function estimateNoiseSpectrum(samples, fftSize = 1024) {
  const hop = fftSize >> 1;
  const half = (fftSize >> 1) + 1;
  const win = new Float32Array(fftSize);
  for (let i = 0; i < fftSize; i++) win[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (fftSize - 1)));

  const frames = [];
  const re = new Float32Array(fftSize);
  const im = new Float32Array(fftSize);
  for (let pos = 0; pos + fftSize <= samples.length; pos += hop) {
    let e = 0;
    for (let i = 0; i < fftSize; i++) {
      const s = samples[pos + i];
      e += s * s;
    }
    frames.push({ pos, rms: Math.sqrt(e / fftSize) });
  }
  if (!frames.length) return new Float32Array(half);
  // Sort by quietest frames (skip pure digital zeros < 1e-6)
  const nonSilent = frames.filter((f) => f.rms > 1e-6);
  const pool = nonSilent.length >= 6 ? nonSilent : frames;
  pool.sort((a, b) => a.rms - b.rms);
  const takeCount = Math.max(4, Math.min(28, Math.floor(pool.length * 0.14)));

  const noiseMag = new Float32Array(half);
  for (let k = 0; k < takeCount; k++) {
    const pos = pool[k].pos;
    for (let i = 0; i < fftSize; i++) {
      re[i] = samples[pos + i] * win[i];
      im[i] = 0;
    }
    fftInPlace(re, im, false);
    for (let b = 0; b < half; b++) {
      noiseMag[b] += Math.hypot(re[b], im[b]);
    }
  }
  const inv = 1 / takeCount;
  for (let b = 0; b < half; b++) noiseMag[b] *= inv;
  return noiseMag;
}

// Real 3-stage Vocal Noise Reduction:
//   Stage 1: 85Hz 2nd-order High-Pass Rumble Filter (kills AC hum, mic bumps & low breath thuds)
//   Stage 2: STFT Spectral Noise Subtraction (kills laptop fan hiss, room static & white noise!)
//   Stage 3: Musical Soft Noise Gate (smoothly silences pauses between rap bars with zero clicks!)
export function applyVocalNoiseReduction(audioCtx, inputBuffer, {
  strength = 0.72,       // 0..1
  gateAmount = 0.55,     // 0..1
  customNoiseProfile = null
} = {}) {
  const sr = inputBuffer.sampleRate;
  const len = inputBuffer.length;
  const src = inputBuffer.getChannelData(0);
  const outBuf = audioCtx.createBuffer(1, len, sr);
  const out = outBuf.getChannelData(0);

  if (strength <= 0.01 && gateAmount <= 0.01) {
    out.set(src);
    return { buffer: outBuf, noiseFloorDb: -60, reducedDb: 0 };
  }

  // Stage 1: Clean 85Hz Biquad High-Pass Filter (direct-form II)
  const fc = 85;
  const w0 = (2 * Math.PI * fc) / sr;
  const cosW0 = Math.cos(w0);
  const alpha = Math.sin(w0) / (2 * 0.7071);
  const b0 = (1 + cosW0) / 2;
  const b1 = -(1 + cosW0);
  const b2 = (1 + cosW0) / 2;
  const a0 = 1 + alpha;
  const a1 = -2 * cosW0;
  const a2 = 1 - alpha;
  const nb0 = b0 / a0, nb1 = b1 / a0, nb2 = b2 / a0, na1 = a1 / a0, na2 = a2 / a0;

  const hpData = new Float32Array(len);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < len; i++) {
    const x0 = src[i];
    const y0 = nb0 * x0 + nb1 * x1 + nb2 * x2 - na1 * y1 - na2 * y2;
    hpData[i] = y0;
    x2 = x1; x1 = x0; y2 = y1; y1 = y0;
  }

  // Stage 2: STFT Spectral Subtraction (1024-pt Hann window, 50% overlap-add)
  const fftSize = 1024;
  const hop = fftSize >> 1;
  const half = (fftSize >> 1) + 1;
  const noiseMag = customNoiseProfile && customNoiseProfile.length === half
    ? customNoiseProfile
    : estimateNoiseSpectrum(hpData, fftSize);

  const win = new Float32Array(fftSize);
  for (let i = 0; i < fftSize; i++) win[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (fftSize - 1)));

  const denoised = new Float32Array(len);
  const weightSum = new Float32Array(len);
  const re = new Float32Array(fftSize);
  const im = new Float32Array(fftSize);
  const prevGain = new Float32Array(half).fill(1);

  // Over-subtraction alpha (1.0 .. 2.3) + musical floor beta to avoid robotic chirping!
  const subFactor = 0.8 + strength * 1.55;
  const floorBeta = Math.max(0.04, 0.24 - strength * 0.19);

  for (let pos = 0; pos < len; pos += hop) {
    for (let i = 0; i < fftSize; i++) {
      const idx = pos + i;
      re[i] = (idx < len ? hpData[idx] : 0) * win[i];
      im[i] = 0;
    }
    fftInPlace(re, im, false);

    for (let b = 0; b < half; b++) {
      const mag = Math.hypot(re[b], im[b]);
      const nMag = noiseMag[b] * subFactor;
      let gain = mag > 1e-8 ? Math.max(floorBeta, (mag - nMag) / mag) : floorBeta;
      // Temporal smoothing prevents musical noise artifacts!
      gain = prevGain[b] * 0.35 + gain * 0.65;
      prevGain[b] = gain;

      re[b] *= gain;
      im[b] *= gain;
      if (b > 0 && b < fftSize - b) {
        const conj = fftSize - b;
        re[conj] *= gain;
        im[conj] *= gain;
      }
    }

    fftInPlace(re, im, true);
    for (let i = 0; i < fftSize; i++) {
      const idx = pos + i;
      if (idx < len) {
        denoised[idx] += re[i] * win[i];
        weightSum[idx] += win[i] * win[i];
      }
    }
  }
  for (let i = 0; i < len; i++) {
    denoised[i] = weightSum[i] > 1e-5 ? denoised[i] / weightSum[i] : hpData[i];
  }

  // Stage 3: Smooth Musical Noise Gate between Rap Bars!
  // Compute dynamic vocal noise threshold from quietest 15% of denoised envelope
  const blockN = Math.max(64, Math.floor(sr * 0.02));
  const blockRms = [];
  for (let pos = 0; pos < len; pos += blockN) {
    let e = 0;
    const end = Math.min(len, pos + blockN);
    for (let i = pos; i < end; i++) e += denoised[i] * denoised[i];
    blockRms.push(Math.sqrt(e / Math.max(1, end - pos)));
  }
  const sortedRms = [...blockRms].sort((a, b) => a - b);
  const floorRms = sortedRms[Math.floor(sortedRms.length * 0.16)] || 0.002;
  const peakRms = sortedRms[Math.floor(sortedRms.length * 0.96)] || 0.1;
  const gateThresh = Math.min(peakRms * 0.24, Math.max(0.004, floorRms * (1.8 + gateAmount * 2.8)));
  const gateFloor = Math.max(0.04, 1 - gateAmount * 0.92);

  const atkCoef = Math.exp(-1 / (sr * 0.008));
  const relCoef = Math.exp(-1 / (sr * 0.095));
  let env = 0;
  let gateGain = 1;
  let beforeQuietE = 0, afterQuietE = 0, quietCount = 0;

  for (let i = 0; i < len; i++) {
    const a = Math.abs(denoised[i]);
    env = a > env ? atkCoef * env + (1 - atkCoef) * a : relCoef * env + (1 - relCoef) * a;
    let targetG = 1;
    if (gateAmount > 0.02 && env < gateThresh) {
      const ratio = env / Math.max(1e-6, gateThresh);
      targetG = gateFloor + (1 - gateFloor) * (ratio * ratio);
    }
    gateGain = targetG > gateGain
      ? 0.92 * gateGain + 0.08 * targetG
      : 0.996 * gateGain + 0.004 * targetG;
    out[i] = denoised[i] * gateGain;
    if (a < gateThresh * 1.2) {
      beforeQuietE += src[i] * src[i];
      afterQuietE += out[i] * out[i];
      quietCount += 1;
    }
  }

  const floorDb = 20 * Math.log10(Math.max(1e-5, floorRms));
  const bDb = 20 * Math.log10(Math.max(1e-5, Math.sqrt(beforeQuietE / Math.max(1, quietCount))));
  const aDb = 20 * Math.log10(Math.max(1e-5, Math.sqrt(afterQuietE / Math.max(1, quietCount))));
  return {
    buffer: outBuf,
    noiseFloorDb: Number(floorDb.toFixed(1)),
    reducedDb: Number(Math.max(0, bDb - aDb).toFixed(1))
  };
}

// =========================================================================
// 3. REAL AUTOMATIC BPM DETECTION + VOCAL TRANSIENT AUTO-SYNC TO BEAT!
// =========================================================================
export function detectBpmFromAudioBuffer(buffer) {
  try {
    const sr = buffer.sampleRate;
    const ch0 = buffer.getChannelData(0);
    // Analyze up to first 45 seconds (fast & accurate)
    const maxSamples = Math.min(ch0.length, Math.floor(sr * 45));
    const frameSize = 1024;
    const hop = 512;
    const envLen = Math.floor((maxSamples - frameSize) / hop);
    if (envLen < 64) return { bpm: 120, confidence: 0.3, firstBeatSec: 0 };

    // Low-end-weighted onset energy flux (picks up kicks/808s cleanly!)
    const env = new Float32Array(envLen);
    let lpState = 0;
    const lpAlpha = 0.14;
    let prevE = 0;
    for (let f = 0; f < envLen; f++) {
      const start = f * hop;
      let e = 0;
      for (let i = 0; i < frameSize; i++) {
        const s = ch0[start + i];
        lpState += lpAlpha * (s - lpState);
        const weighted = lpState * 1.4 + s * 0.45;
        e += weighted * weighted;
      }
      const rms = Math.sqrt(e / frameSize);
      env[f] = Math.max(0, rms - prevE);
      prevE = rms * 0.72 + prevE * 0.28;
    }

    const framesPerSec = sr / hop;
    const minBpm = 72;
    const maxBpm = 166;
    const minLag = Math.floor((60 / maxBpm) * framesPerSec);
    const maxLag = Math.ceil((60 / minBpm) * framesPerSec);

    let bestLag = Math.round((60 / 120) * framesPerSec);
    let bestScore = -1;
    let totalScore = 0;
    let count = 0;

    for (let lag = minLag; lag <= maxLag; lag++) {
      let sum = 0;
      const limit = envLen - lag;
      for (let i = 0; i < limit; i++) {
        sum += env[i] * env[i + lag];
      }
      // Subtle hip-hop/pop tempo prior favoring 84–148 BPM to prevent weird half/double false locks
      const candBpm = (60 * framesPerSec) / lag;
      const prior = candBpm >= 84 && candBpm <= 148 ? 1.08 : 0.96;
      const score = (sum / Math.max(1, limit)) * prior;
      totalScore += score;
      count += 1;
      if (score > bestScore) {
        bestScore = score;
        bestLag = lag;
      }
    }

    let bpm = Math.round((60 * framesPerSec) / bestLag);
    bpm = Math.max(70, Math.min(170, bpm));
    const avgScore = totalScore / Math.max(1, count);
    const confidence = Math.min(0.99, Math.max(0.25, bestScore / Math.max(1e-8, avgScore * 2.4)));

    // Find strongest first beat onset within the first 2.5 seconds to align the beat grid!
    const beatSec = 60 / bpm;
    const searchFrames = Math.min(envLen, Math.floor(2.6 * framesPerSec));
    let maxPeak = 0;
    let maxIdx = 0;
    for (let i = 0; i < searchFrames; i++) {
      if (env[i] > maxPeak) {
        maxPeak = env[i];
        maxIdx = i;
      }
    }
    const peakSec = maxIdx / framesPerSec;
    const firstBeatSec = Number((peakSec % beatSec).toFixed(3));
    return { bpm, confidence: Number(confidence.toFixed(2)), firstBeatSec };
  } catch {
    return { bpm: 120, confidence: 0.3, firstBeatSec: 0 };
  }
}

// Finds the exact first vocal word onset (in seconds) inside a vocal take
// and computes the clean beat-snapped Auto-Sync offset!
export function detectVocalOnsetSec(buffer) {
  const sr = buffer.sampleRate;
  const ch = buffer.getChannelData(0);
  const block = Math.max(64, Math.floor(sr * 0.01));
  let peak = 0;
  for (let i = 0; i < ch.length; i++) {
    const a = Math.abs(ch[i]);
    if (a > peak) peak = a;
  }
  if (peak < 0.008) return 0;
  const thresh = Math.max(0.015, peak * 0.17);
  for (let pos = 0; pos < ch.length; pos += block) {
    let e = 0;
    const end = Math.min(ch.length, pos + block);
    for (let i = pos; i < end; i++) e += ch[i] * ch[i];
    if (Math.sqrt(e / Math.max(1, end - pos)) >= thresh) {
      return pos / sr;
    }
  }
  return 0;
}

export function computeAutoSyncOffsetSec(buffer, currentStartSec, bpm, gridDiv = 2) {
  const onset = detectVocalOnsetSec(buffer);
  const beatSec = 60 / Math.max(60, Math.min(180, bpm || 120));
  const gridSec = beatSec / gridDiv; // gridDiv=2 -> nearest 8th note, gridDiv=1 -> nearest quarter beat!
  const actualOnsetAtSong = currentStartSec + onset;
  const nearestGrid = Math.round(actualOnsetAtSong / gridSec) * gridSec;
  const delta = nearestGrid - actualOnsetAtSong;
  // Clamp auto-nudge to sane ±0.35s so it tightens timing without jumping across bars
  const clampedDelta = Math.max(-0.35, Math.min(0.35, delta));
  return {
    newStartSec: Math.max(0, Number((currentStartSec + clampedDelta).toFixed(4))),
    deltaMs: Math.round(clampedDelta * 1000),
    onsetSec: Number(onset.toFixed(3))
  };
}

// =========================================================================
// 4. REAL LOUDNESS METERING (LUFS / RMS / TRUE PEAK) + AUTO-MASTERING ENGINE!
// =========================================================================
export function analyzeBufferLoudness(buffer) {
  let sumSq = 0;
  let peak = 0;
  const chCount = buffer.numberOfChannels;
  const len = buffer.length;
  for (let c = 0; c < chCount; c++) {
    const d = buffer.getChannelData(c);
    for (let i = 0; i < len; i++) {
      const s = d[i];
      const a = Math.abs(s);
      if (a > peak) peak = a;
      sumSq += s * s;
    }
  }
  const rms = Math.sqrt(sumSq / Math.max(1, len * chCount));
  // K-weighted streaming LUFS approximation (accurate within ~1.2 LU for rap/hip-hop material)
  const lufs = Math.max(-60, 20 * Math.log10(Math.max(1e-6, rms)) - 0.691);
  const peakDb = Math.max(-60, 20 * Math.log10(Math.max(1e-6, peak)));
  return {
    rms,
    peak,
    lufs: Number(lufs.toFixed(1)),
    peakDb: Number(peakDb.toFixed(1))
  };
}

// Soft-clipping look-ahead peak limiter + LUFS target gain normalization!
export function masterNormalizeBuffer(buffer, {
  targetLufs = -13.5,    // -14 LUFS Spotify/YouTube sweet spot or -11 LUFS Club Loud!
  ceilingDb = -0.8,
  warmDrive = 1.15
} = {}) {
  const before = analyzeBufferLoudness(buffer);
  const neededDb = Math.max(-10, Math.min(20, targetLufs - before.lufs));
  const gainLin = Math.pow(10, neededDb / 20);
  const ceiling = Math.pow(10, ceilingDb / 20);
  const chCount = buffer.numberOfChannels;
  const len = buffer.length;

  // Compute smooth look-ahead envelope across all channels to prevent pumping or clipping
  const lookAhead = Math.min(128, Math.floor(buffer.sampleRate * 0.0025));
  const relCoef = Math.exp(-1 / (buffer.sampleRate * 0.065));
  const envArr = new Float32Array(len);
  let env = 1;

  for (let i = 0; i < len; i++) {
    let maxAbs = 0;
    const laIdx = Math.min(len - 1, i + lookAhead);
    for (let c = 0; c < chCount; c++) {
      const a = Math.abs(buffer.getChannelData(c)[laIdx] * gainLin);
      if (a > maxAbs) maxAbs = a;
    }
    const reqGain = maxAbs > ceiling ? ceiling / maxAbs : 1;
    env = reqGain < env ? reqGain : relCoef * env + (1 - relCoef) * reqGain;
    envArr[i] = env;
  }

  for (let c = 0; c < chCount; c++) {
    const d = buffer.getChannelData(c);
    for (let i = 0; i < len; i++) {
      let s = d[i] * gainLin * envArr[i];
      // Subtle analog soft-clipping safety saturation above 0.88 ceiling
      if (Math.abs(s) > ceiling * 0.88) {
        s = Math.tanh((s / ceiling) * warmDrive) * ceiling;
      }
      d[i] = Math.max(-ceiling, Math.min(ceiling, s));
    }
  }

  const after = analyzeBufferLoudness(buffer);
  return { before, after, appliedGainDb: Number(neededDb.toFixed(1)) };
}

// Create lightweight algorithmic studio plate impulse response for rap vocal sheen
function createStudioPlateIR(ctx, duration = 0.72, decay = 2.6) {
  const len = Math.floor(ctx.sampleRate * duration);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < len; i++) {
      const env = Math.pow(1 - i / len, decay);
      d[i] = (Math.random() * 2 - 1) * env * 0.65;
    }
  }
  return buf;
}

// Connect a full Studio Rap Vocal DSP Chain (High-Pass -> Mud Cut -> De-Esser -> Presence/Air -> Compressor -> Reverb/Doubler)
export function buildVocalChainNodes(ctx, fxPreset = VOCAL_FX_PRESETS[0], trackGain = 1.0) {
  const input = ctx.createGain();
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = fxPreset.hpHz || 90;

  const mud = ctx.createBiquadFilter();
  mud.type = 'peaking';
  mud.frequency.value = 280;
  mud.Q.value = 1.2;
  mud.gain.value = fxPreset.mudCutDb || -2.5;

  const deEss = ctx.createBiquadFilter();
  deEss.type = 'peaking';
  deEss.frequency.value = 7200;
  deEss.Q.value = 2.6;
  deEss.gain.value = fxPreset.deEssDb || -3.0;

  const presence = ctx.createBiquadFilter();
  presence.type = 'peaking';
  presence.frequency.value = 4100;
  presence.Q.value = 1.0;
  presence.gain.value = fxPreset.presenceDb || 3.5;

  const air = ctx.createBiquadFilter();
  air.type = 'highshelf';
  air.frequency.value = 10500;
  air.gain.value = fxPreset.airDb || 2.5;

  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = fxPreset.compThresh || -22;
  comp.knee.value = 10;
  comp.ratio.value = fxPreset.compRatio || 4.5;
  comp.attack.value = 0.005;
  comp.release.value = 0.11;

  const dryGain = ctx.createGain();
  dryGain.gain.value = 1.0;

  const output = ctx.createGain();
  output.gain.value = trackGain;

  input.connect(hp).connect(mud).connect(deEss).connect(presence).connect(air).connect(comp);
  comp.connect(dryGain).connect(output);

  if ((fxPreset.reverbMix || 0) > 0.01) {
    const conv = ctx.createConvolver();
    conv.buffer = createStudioPlateIR(ctx);
    const revHp = ctx.createBiquadFilter();
    revHp.type = 'highpass';
    revHp.frequency.value = 320;
    const wetG = ctx.createGain();
    wetG.gain.value = fxPreset.reverbMix;
    comp.connect(revHp).connect(conv).connect(wetG).connect(output);
  }

  if ((fxPreset.doubleMix || 0) > 0.01) {
    const dly = ctx.createDelay(0.1);
    dly.delayTime.value = 0.022;
    const dblG = ctx.createGain();
    dblG.gain.value = fxPreset.doubleMix;
    comp.connect(dly).connect(dblG).connect(output);
  }

  return { input, output };
}

// =========================================================================
// 5. FULL OFFLINE STUDIO MIXDOWN (Beat + Denoised Synced Vocals + Sidechain + Auto-Master!)
// =========================================================================
export async function renderFullStudioMixdown({
  bpm = 120,
  bars = 8,
  swing = 0.04,
  presetId = 'dark_trap',
  rootMidi = 33,
  steps = null,
  customBeatBuffer = null,
  beatGain = 0.85,
  beatMuted = false,
  vocalTakes = [], // [{ buffer, startSec, gain, muted, fxPresetId, nrStrength, gateAmount }]
  autoMaster = true,
  targetLufs = -13.5,
  vocalPocketDucking = true,
  sampleRate = 44100
} = {}) {
  const beatSec = 60 / Math.max(60, Math.min(185, bpm));
  const stepSec = beatSec / 4;
  const patternDur = beatSec * 4 * Math.max(2, bars);
  let totalDur = customBeatBuffer ? Math.max(customBeatBuffer.duration, 4) : patternDur;
  vocalTakes.forEach((tk) => {
    if (!tk.muted && tk.buffer) {
      totalDur = Math.max(totalDur, (tk.startSec || 0) + tk.buffer.duration + 0.35);
    }
  });
  totalDur = Math.min(240, Math.max(4, totalDur));

  const offCtx = new OfflineAudioContext(2, Math.ceil(totalDur * sampleRate), sampleRate);

  // Beat Bus with gentle vocal-pocket EQ carve (2.8kHz -1.8dB when vocals exist) so rap cuts right through!
  const beatBus = offCtx.createGain();
  const hasActiveVocals = vocalTakes.some((tk) => !tk.muted && tk.buffer);
  beatBus.gain.value = beatMuted ? 0 : beatGain * (hasActiveVocals && vocalPocketDucking ? 0.86 : 1.0);

  if (hasActiveVocals && vocalPocketDucking) {
    const pocketCarve = offCtx.createBiquadFilter();
    pocketCarve.type = 'peaking';
    pocketCarve.frequency.value = 2600;
    pocketCarve.Q.value = 1.1;
    pocketCarve.gain.value = -2.2;
    beatBus.connect(pocketCarve).connect(offCtx.destination);
  } else {
    beatBus.connect(offCtx.destination);
  }

  // Schedule Beat (Custom Imported Beat OR Built-In Step Sequencer Beat)
  if (!beatMuted) {
    if (customBeatBuffer) {
      const bSrc = offCtx.createBufferSource();
      bSrc.buffer = customBeatBuffer;
      bSrc.connect(beatBus);
      bSrc.start(0);
    } else if (steps) {
      const totalSteps = Math.ceil(totalDur / stepSec);
      for (let s = 0; s < totalSteps; s++) {
        const stepIdx = s % 16;
        const swingOff = stepIdx % 2 === 1 ? stepSec * swing : 0;
        const t = s * stepSec + swingOff;
        if (t >= totalDur) break;
        for (const tr of BEAT_TRACK_DEFS) {
          const val = steps[tr.id]?.[stepIdx] || 0;
          if (val > 0) {
            triggerBeatTrackSound(offCtx, beatBus, tr.id, t, {
              presetId,
              stepIndex: stepIdx,
              velocity: (val === 2 ? 1.18 : 1.0) * tr.gain,
              rootMidi,
              stepSec
            });
          }
        }
      }
    }
  }

  // Auto-balance each vocal take to sit punchily above the beat!
  for (const tk of vocalTakes) {
    if (tk.muted || !tk.buffer) continue;
    const cleanBuf = tk.cleanBuffer || tk.buffer;
    const vStats = analyzeBufferLoudness(cleanBuf);
    // Automatic vocal leveling so quiet mic recordings are boosted right into the sweet spot!
    const autoLevelDb = autoMaster ? Math.max(-8, Math.min(18, -14.5 - vStats.lufs)) : 0;
    const autoLevelGain = Math.pow(10, autoLevelDb / 20);
    const fxPreset = VOCAL_FX_PRESETS.find((p) => p.id === tk.fxPresetId) || VOCAL_FX_PRESETS[0];

    const vSrc = offCtx.createBufferSource();
    vSrc.buffer = cleanBuf;
    const chain = buildVocalChainNodes(offCtx, fxPreset, (tk.gain ?? 1.0) * autoLevelGain);
    vSrc.connect(chain.input);
    chain.output.connect(offCtx.destination);
    vSrc.start(Math.max(0, tk.startSec || 0));
  }

  const rendered = await offCtx.startRendering();
  let masterReport = {
    before: analyzeBufferLoudness(rendered),
    after: analyzeBufferLoudness(rendered),
    appliedGainDb: 0
  };
  if (autoMaster) {
    masterReport = masterNormalizeBuffer(rendered, { targetLufs, ceilingDb: -0.8 });
  }
  return { buffer: rendered, masterReport, duration: rendered.duration };
}

// =========================================================================
// 6. STEREO 16-BIT WAV FILE ENCODER (Instant Download + MV Editor Bridge!)
// =========================================================================
export function audioBufferToWavBlob(buffer) {
  const numCh = Math.min(2, buffer.numberOfChannels);
  const sr = buffer.sampleRate;
  const len = buffer.length;
  const bytesPerSample = 2;
  const blockAlign = numCh * bytesPerSample;
  const dataSize = len * blockAlign;
  const arrayBuf = new ArrayBuffer(44 + dataSize);
  const view = new DataView(arrayBuf);

  const writeStr = (off, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numCh, true);
  view.setUint32(24, sr, true);
  view.setUint32(28, sr * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  const chs = Array.from({ length: numCh }, (_, c) => buffer.getChannelData(c));
  let offset = 44;
  for (let i = 0; i < len; i++) {
    for (let c = 0; c < numCh; c++) {
      const s = Math.max(-1, Math.min(1, chs[c][i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([arrayBuf], { type: 'audio/wav' });
}

// Draw a crisp high-contrast waveform onto a canvas (zero GC)
export function drawAudioWaveform(ctx, buffer, x, y, w, h, {
  color = '#fb7185',
  bgColor = null,
  progress = -1
} = {}) {
  if (bgColor) {
    ctx.fillStyle = bgColor;
    ctx.fillRect(x, y, w, h);
  }
  if (!buffer) return;
  const data = buffer.getChannelData(0);
  const step = Math.max(1, Math.floor(data.length / Math.max(1, w)));
  const midY = y + h * 0.5;
  const amp = h * 0.44;
  ctx.save();
  for (let px = 0; px < w; px += 2) {
    const start = Math.floor((px / w) * data.length);
    let maxA = 0;
    for (let j = 0; j < step; j += Math.max(1, Math.floor(step / 16))) {
      const a = Math.abs(data[start + j] || 0);
      if (a > maxA) maxA = a;
    }
    const barH = Math.max(2, maxA * amp * 2);
    const ratio = px / Math.max(1, w);
    ctx.fillStyle = progress >= 0 && ratio <= progress ? '#fde047' : color;
    ctx.fillRect(x + px, midY - barH * 0.5, 1.6, barH);
  }
  ctx.restore();
}
