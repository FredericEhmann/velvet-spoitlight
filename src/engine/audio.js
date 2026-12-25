// Velvet & Spotlight — Boss-Tier Polyphonic Web Audio Synth, Cinema Hall Reverb, Foley & Hans Zimmer Orchestra Sync

import { zimmerOrchestra } from './zimmerOrchestra.js';

class VelvetAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.ambienceOn = false;
    this.ducked = false;
    this.currentMood = 'velvet_lounge'; // 'velvet_lounge' | 'romantic_glow' | 'midnight_noir' | 'playful_kawaii' | 'epic_tension' | 'serene_aftercare'
    this.masterGain = null;
    this.ambienceGain = null;
    this.ambienceTimer = null;
    this.ambienceStep = 0;
    this.timers = [];
    this.activeVoices = 0;
    this.maxVoices = 32;
    this._noiseBuffer = null;
    this.compressor = null;
    this.fxSend = null;
    this._csSubBus = null;
    this._lastVar = new Map();
    this._emotionCooldown = 0;
    this.soundListeners = new Set();
  }

  onGameSound(fn) {
    if (typeof fn !== 'function') return () => {};
    this.soundListeners.add(fn);
    return () => this.soundListeners.delete(fn);
  }

  _emitSound(kind, meta = {}) {
    if (!this.soundListeners.size) return;
    this.soundListeners.forEach((fn) => {
      try {
        fn({ kind, ...meta });
      } catch {}
    });
  }

  // Pick a random variant index that NEVER repeats the immediately previous variant!
  _pickVar(key, count) {
    if (count <= 1) return 0;
    const prev = this._lastVar.get(key);
    let idx = Math.floor(Math.random() * count);
    if (idx === prev) idx = (idx + 1 + Math.floor(Math.random() * (count - 1))) % count;
    this._lastVar.set(key, idx);
    return idx;
  }

  // Organic micro-variation multiplier (e.g. spread=0.05 -> 0.95..1.05) so SFX never sound robotic!
  _vary(val, spread = 0.045) {
    return val * (1 + (Math.random() * 2 - 1) * spread);
  }

  // Pick a rich musical transposition factor across tasteful keys (-2 to +3 semitones)
  _pickTrans(key = 'global', semis = [-2, 0, 2, 3, 5]) {
    const semi = semis[this._pickVar(`tr_${key}`, semis.length)];
    return Math.pow(2, semi / 12);
  }

  setMood(mood = 'velvet_lounge') {
    this.currentMood = mood || 'velvet_lounge';
  }

  _getNoiseBuffer() {
    if (!this.ctx) return null;
    if (this._noiseBuffer && this._noiseBuffer.sampleRate === this.ctx.sampleRate) {
      return this._noiseBuffer;
    }
    const len = Math.max(1024, Math.floor(this.ctx.sampleRate * 1.8));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this._noiseBuffer = buf;
    return buf;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.34;

      // AAA Studio Mastering Bus: Heavy Sub-Bass Low-Shelf + Silky High-Shelf Air Exciter + Broadcast Compressor!
      const lowShelf = this.ctx.createBiquadFilter();
      lowShelf.type = 'lowshelf';
      lowShelf.frequency.value = 128;
      lowShelf.gain.value = 4.8;

      const airShelf = this.ctx.createBiquadFilter();
      airShelf.type = 'highshelf';
      airShelf.frequency.value = 4600;
      airShelf.gain.value = 3.2;

      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 12;
      comp.ratio.value = 4.2;
      comp.attack.value = 0.004;
      comp.release.value = 0.16;
      this.compressor = comp;

      // Lush Velvet Shimmer Slapback Bus (+ IMAX Stereo Convolution Cinema Hall Bus on Desktop/Xbox;
      // on mobile phones bypass continuous 1.85s stereo FFT convolution so audio DSP stays ice-cool!)
      const isMobilePhone =
        typeof document !== 'undefined' &&
        (document.body?.classList?.contains('device-phone') ||
          /iphone|android.*mobile|windows phone/i.test(navigator?.userAgent || '') ||
          (Math.min(window.innerWidth || 1280, window.innerHeight || 720) <= 600 &&
            ('ontouchstart' in window || (navigator?.maxTouchPoints || 0) > 0)));

      const delay = this.ctx.createDelay(0.4);
      delay.delayTime.value = 0.135;
      const damp = this.ctx.createBiquadFilter();
      damp.type = 'lowpass';
      damp.frequency.value = 3100;
      const fb = this.ctx.createGain();
      fb.gain.value = isMobilePhone ? 0.28 : 0.22;
      const wet = this.ctx.createGain();
      wet.gain.value = isMobilePhone ? 0.24 : 0.16;

      this.masterGain.connect(lowShelf);
      lowShelf.connect(airShelf);
      airShelf.connect(comp);
      comp.connect(this.ctx.destination);

      // Shimmer send branch (ultra-low CPU on every device!)
      this.masterGain.connect(delay);
      delay.connect(damp);
      damp.connect(fb);
      fb.connect(delay);
      damp.connect(wet);
      wet.connect(comp);
      this.fxSend = delay;

      if (!isMobilePhone) {
        // Hollywood Scoring-Stage Stereo Convolution Hall Reverb (1.85s smooth tail on PC/Xbox!)
        const hallConv = this.ctx.createConvolver();
        const hallLen = Math.max(1024, Math.floor(this.ctx.sampleRate * 1.85));
        const hallBuf = this.ctx.createBuffer(2, hallLen, this.ctx.sampleRate);
        for (let ch = 0; ch < 2; ch++) {
          const hd = hallBuf.getChannelData(ch);
          let lp = 0;
          for (let i = 0; i < hallLen; i++) {
            const t = i / hallLen;
            const w = (Math.random() * 2 - 1) * Math.pow(1 - t, 2.9);
            lp = lp * 0.62 + w * 0.38;
            hd[i] = lp * 0.52;
          }
        }
        hallConv.buffer = hallBuf;
        const hallWet = this.ctx.createGain();
        hallWet.gain.value = 0.21;
        const hallFilter = this.ctx.createBiquadFilter();
        hallFilter.type = 'lowpass';
        hallFilter.frequency.value = 3600;
        this.cinemaReverb = hallConv;

        this.masterGain.connect(hallConv);
        hallConv.connect(hallFilter);
        hallFilter.connect(hallWet);
        hallWet.connect(comp);
      } else {
        this.cinemaReverb = null;
      }

      // Suspend audio DSP when tab is hidden/locked so phone never burns battery in pocket!
      if (!this._visBound && typeof document !== 'undefined') {
        this._visBound = true;
        document.addEventListener('visibilitychange', () => {
          if (!this.ctx) return;
          if (document.hidden) {
            if (this.ctx.state === 'running') this.ctx.suspend().catch(() => {});
          } else if (!this.muted && (this.ambienceOn || zimmerOrchestra.playing)) {
            if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
          }
        });
      }

      this.ambienceGain = this.ctx.createGain();
      this.ambienceGain.gain.value = 0.0;
      this.ambienceGain.connect(this.masterGain);

      // Share AudioContext with the Hans Zimmer Symphonic Orchestra so everything is phase-locked!
      zimmerOrchestra.attachAudioContext(this.ctx);
      zimmerOrchestra.setMuted(this.muted);
      zimmerOrchestra.setDucked(this.ducked);
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.34, this.ctx.currentTime, 0.05);
    }
    zimmerOrchestra.setMuted(this.muted);
    return this.muted;
  }

  setDucked(isDucked) {
    this.ducked = Boolean(isDucked);
    if (this.ambienceGain && this.ctx && this.ambienceOn) {
      this.ambienceGain.gain.setTargetAtTime(this.ducked ? 0.04 : 0.19, this.ctx.currentTime, 0.25);
    }
    zimmerOrchestra.setDucked(this.ducked);
  }

  toggleAmbience() {
    this.init();
    this.ambienceOn = !this.ambienceOn;
    if (this.ambienceOn) {
      if (this.ambienceGain && this.ctx) {
        this.ambienceGain.gain.setTargetAtTime(this.ducked ? 0.04 : 0.19, this.ctx.currentTime, 0.4);
      }
      this.startAmbienceLoop();
    } else {
      if (this.ambienceGain && this.ctx) {
        this.ambienceGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.25);
      }
      if (this.ambienceTimer) {
        clearInterval(this.ambienceTimer);
        this.ambienceTimer = null;
      }
    }
    return this.ambienceOn;
  }

  startAmbienceLoop() {
    if (this.ambienceTimer) clearInterval(this.ambienceTimer);
    // 6 Emotional Musical Mood Palettes that gently evolve & breathe with melodic droplets!
    const MOOD_BANKS = {
      velvet_lounge: {
        chords: [
          [146.83, 220.0, 261.63, 329.63], // Dm9
          [196.0, 246.94, 329.63, 349.23], // G13
          [130.81, 196.0, 246.94, 293.66], // Cmaj9
          [110.0, 174.61, 220.0, 277.18]   // A7alt
        ],
        sparkle: [523.25, 587.33, 659.25, 783.99, 880.0],
        cutoff: 820
      },
      romantic_glow: {
        chords: [
          [174.61, 220.0, 261.63, 329.63], // Fmaj7
          [130.81, 196.0, 246.94, 329.63], // Cmaj7
          [146.83, 220.0, 261.63, 349.23], // Dm7
          [196.0, 246.94, 293.66, 392.0]   // G6
        ],
        sparkle: [523.25, 659.25, 783.99, 987.77, 1046.5],
        cutoff: 960
      },
      midnight_noir: {
        chords: [
          [110.0, 164.81, 196.0, 246.94],  // Am9
          [138.59, 174.61, 207.65, 261.63],// C#dim/Fm6 tension
          [146.83, 174.61, 220.0, 261.63], // Dm7
          [123.47, 164.81, 196.0, 233.08]  // E7b9 dark velvet
        ],
        sparkle: [440.0, 493.88, 523.25, 659.25, 739.99],
        cutoff: 640
      },
      playful_kawaii: {
        chords: [
          [196.0, 246.94, 293.66, 369.99], // Gmaj7
          [164.81, 196.0, 246.94, 329.63], // Em7
          [130.81, 196.0, 246.94, 293.66], // Cmaj9
          [146.83, 220.0, 293.66, 369.99]  // Dmaj7
        ],
        sparkle: [587.33, 739.99, 880.0, 1174.66, 1318.5],
        cutoff: 1180
      },
      epic_tension: {
        chords: [
          [110.0, 164.81, 220.0, 261.63],  // Am
          [116.54, 174.61, 233.08, 293.66],// Bbmaj7 epic
          [130.81, 196.0, 261.63, 311.13], // Cm
          [123.47, 185.0, 246.94, 329.63]  // Bsus
        ],
        sparkle: [440.0, 523.25, 587.33, 659.25, 880.0],
        cutoff: 760
      },
      serene_aftercare: {
        chords: [
          [174.61, 261.63, 329.63, 392.0], // Fmaj9
          [146.83, 220.0, 261.63, 329.63], // Dm9
          [130.81, 196.0, 246.94, 329.63], // Cmaj7
          [196.0, 261.63, 293.66, 349.23]  // G9sus4
        ],
        sparkle: [523.25, 587.33, 659.25, 783.99, 1046.5],
        cutoff: 720
      }
    };
    const MOOD_CYCLE = ['velvet_lounge', 'romantic_glow', 'playful_kawaii', 'midnight_noir', 'serene_aftercare'];

    const playPad = () => {
      if (!this.ambienceOn || this.muted || !this.ctx || !this.ambienceGain) return;
      if (typeof document !== 'undefined' && document.hidden) return;
      if (this.activeVoices >= this.maxVoices - 5) return;

      // Gently drift between moods every 8 chords so lounge ambience stays emotionally fresh!
      const autoMood = MOOD_CYCLE[Math.floor(this.ambienceStep / 8) % MOOD_CYCLE.length];
      const bank = MOOD_BANKS[this.currentMood] || MOOD_BANKS[autoMood] || MOOD_BANKS.velvet_lounge;
      const chord = bank.chords[this.ambienceStep % bank.chords.length];
      const stepNow = this.ambienceStep;
      this.ambienceStep += 1;
      const now = this.ctx.currentTime;

      chord.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();
        osc.type = i === 0 ? 'sine' : (stepNow % 2 === 0 ? 'triangle' : 'sine');
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime((i - 1.5) * 5 + (Math.random() * 4 - 2), now);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(bank.cutoff * (0.9 + Math.random() * 0.25), now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(i === 0 ? 0.26 : 0.13, now + 0.95);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.9);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ambienceGain);
        this.activeVoices += 1;
        osc.onended = () => {
          this.activeVoices = Math.max(0, this.activeVoices - 1);
          try { osc.disconnect(); filter.disconnect(); gain.disconnect(); } catch {}
        };
        osc.start(now);
        osc.stop(now + 4.0);
      });

      // Delicate emotional Rhodes/celesta melodic droplet on alternating chords!
      if (stepNow % 2 === 1 && bank.sparkle && this.activeVoices < this.maxVoices - 3) {
        const n1 = bank.sparkle[this._pickVar('amb_sp1', bank.sparkle.length)];
        const n2 = bank.sparkle[this._pickVar('amb_sp2', bank.sparkle.length)];
        const playDrop = (f, dly) => {
          const o = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(f, now + dly);
          g.gain.setValueAtTime(0.0001, now + dly);
          g.gain.linearRampToValueAtTime(0.065, now + dly + 0.08);
          g.gain.exponentialRampToValueAtTime(0.0001, now + dly + 1.5);
          o.connect(g);
          g.connect(this.ambienceGain);
          this.activeVoices += 1;
          o.onended = () => {
            this.activeVoices = Math.max(0, this.activeVoices - 1);
            try { o.disconnect(); g.disconnect(); } catch {}
          };
          o.start(now + dly);
          o.stop(now + dly + 1.6);
        };
        playDrop(n1, 0.75);
        if (Math.random() < 0.75) playDrop(n2, 1.85);
      }
    };
    playPad();
    this.ambienceTimer = setInterval(playPad, 3700);
  }

  stopSequence() {
    this.timers.forEach((t) => clearTimeout(t));
    this.timers = [];
  }

  playTone(freq, duration = 0.35, type = 'triangle', volume = 0.25, delay = 0, cutoff = 2200) {
    if (this.muted) return;
    this.init();
    if (!this.ctx || this.activeVoices >= this.maxVoices) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, now);

    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    this.activeVoices += 1;
    osc.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
      try { osc.disconnect(); filter.disconnect(); gain.disconnect(); } catch {}
    };
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  // Smooth exponential pitch-sweep synth (for arcade kicks, lasers, boings, swooshes & bomb booms!)
  playSweep({ f0 = 440, f1 = 120, duration = 0.16, type = 'triangle', volume = 0.22, delay = 0, cutoff = 3600 } = {}) {
    if (this.muted) return;
    this.init();
    if (!this.ctx || this.activeVoices >= this.maxVoices) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(24, f0), now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(24, f1), now + Math.max(0.02, duration));
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, now);
    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.002, volume), now + Math.min(0.015, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    this.activeVoices += 1;
    osc.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
      try { osc.disconnect(); filter.disconnect(); gain.disconnect(); } catch {}
    };
    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  playChordShimmer(freqs = [523.25, 659.25, 783.99], { duration = 0.36, volume = 0.14, stagger = 0.04, type = 'triangle' } = {}) {
    freqs.forEach((f, i) => {
      this.playTone(f, duration, type, volume, i * stagger, 4800);
      this.playTone(f * 2, duration * 0.65, 'sine', volume * 0.42, i * stagger + 0.012, 6200);
    });
  }

  // =========================================================================
  // 🎭 12-EMOTION MUSICAL EXPRESSION ENGINE (Deep Emotional Audio Variety!)
  // =========================================================================
  playEmotion(emotion = 'joy', intensity = 1.0) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    const nowMs = Date.now();
    if (intensity < 0.5 && nowMs - this._emotionCooldown < 550) return;
    this._emotionCooldown = nowMs;

    const vol = Math.max(0.25, Math.min(1.25, Number(intensity) || 1.0));
    const tr = this._pickTrans(`emo_${emotion}`, [-2, 0, 2, 3]);
    const v = this._pickVar(`emov_${emotion}`, 3);

    if (emotion === 'joy' || emotion === 'excited') {
      const motifs = [
        [523.25, 659.25, 783.99, 1046.5],
        [440.0, 554.37, 659.25, 880.0, 1108.73],
        [392.0, 493.88, 587.33, 783.99, 987.77]
      ];
      motifs[v].forEach((f, i) => {
        this.playTone(f * tr, 0.34, i % 2 === 0 ? 'triangle' : 'sine', 0.14 * vol, i * 0.048, 5200);
      });
      return;
    }

    if (emotion === 'love' || emotion === 'tenderness') {
      this.playTone(98 * tr, 0.24, 'sine', 0.2 * vol, 0, 260);
      this.playTone(82.4 * tr, 0.28, 'sine', 0.16 * vol, 0.18, 240);
      const chords = [
        [261.63, 329.63, 392.0, 493.88, 659.25],
        [293.66, 369.99, 440.0, 554.37, 739.99],
        [349.23, 440.0, 523.25, 659.25, 783.99]
      ];
      chords[v].forEach((f, i) => this.playTone(f, 0.72, 'sine', 0.11 * vol, 0.05 + i * 0.075, 2800));
      return;
    }

    if (emotion === 'passion' || emotion === 'desire') {
      // Sultry minor-9th dark-velvet bloom + warm breathy air + deep heartbeat
      this.playSweep({ f0: 84, f1: 52, duration: 0.32, type: 'sine', volume: 0.24 * vol, cutoff: 260 });
      this.playFilteredNoise({ duration: 0.28, freq: 2600, q: 2.2, volume: 0.07 * vol, delay: 0.04 });
      const sets = [
        [220.0, 261.63, 329.63, 392.0, 493.88],
        [196.0, 233.08, 293.66, 349.23, 440.0],
        [246.94, 293.66, 369.99, 440.0, 554.37]
      ];
      sets[v].forEach((f, i) => this.playTone(f, 0.68, i === 0 ? 'triangle' : 'sine', 0.1 * vol, 0.06 + i * 0.08, 2100));
      return;
    }

    if (emotion === 'tease' || emotion === 'playful') {
      // Cheeky staccato bounce + flirty slide up!
      const base = [440, 493.88, 523.25][v];
      this.playTone(base, 0.1, 'triangle', 0.15 * vol, 0, 4200);
      this.playTone(base * 1.25, 0.11, 'sine', 0.14 * vol, 0.075, 4800);
      this.playSweep({ f0: base * 1.12, f1: base * 1.5, duration: 0.16, type: 'triangle', volume: 0.14 * vol, delay: 0.15, cutoff: 4600 });
      return;
    }

    if (emotion === 'dominant' || emotion === 'intense') {
      this.playSweep({ f0: 118, f1: 42, duration: 0.36, type: 'sine', volume: 0.28 * vol, cutoff: 340 });
      this.playFilteredNoise({ duration: 0.05, freq: 2100, q: 1.5, volume: 0.14 * vol, delay: 0.02 });
      const chords = [
        [146.83, 174.61, 220.0, 329.63],
        [130.81, 155.56, 196.0, 293.66],
        [164.81, 196.0, 246.94, 369.99]
      ];
      chords[v].forEach((f, i) => this.playTone(f, 0.56, i < 2 ? 'sawtooth' : 'triangle', 0.075 * vol, 0.03 + i * 0.04, 1500));
      return;
    }

    if (emotion === 'vulnerable' || emotion === 'shy') {
      // Soft blushing celesta notes rising tenderly
      const seqs = [
        [523.25, 587.33, 659.25, 880.0],
        [440.0, 493.88, 554.37, 739.99],
        [392.0, 440.0, 493.88, 659.25]
      ];
      seqs[v].forEach((f, i) => this.playTone(f, 0.45, 'sine', 0.1 * vol, i * 0.09, 3600));
      return;
    }

    if (emotion === 'sad' || emotion === 'melancholy') {
      // Tender weeping minor-9th descending sigh
      const seqs = [
        [493.88, 440.0, 392.0, 329.63],
        [440.0, 392.0, 349.23, 293.66],
        [523.25, 466.16, 392.0, 349.23]
      ];
      seqs[v].forEach((f, i) => {
        this.playTone(f, 0.65, 'sine', 0.12 * vol, i * 0.16, 1300);
        if (i === 0 || i === 3) this.playTone(f * 0.5, 0.78, 'triangle', 0.09 * vol, i * 0.16, 620);
      });
      return;
    }

    if (emotion === 'angry' || emotion === 'fierce') {
      this.playSweep({ f0: 150, f1: 58, duration: 0.24, type: 'sawtooth', volume: 0.22 * vol, cutoff: 820 });
      this.playFilteredNoise({ duration: 0.1, freq: 1100, q: 1.0, volume: 0.2 * vol, filterType: 'lowpass' });
      const stings = [
        [233.08, 220.0],
        [207.65, 196.0],
        [261.63, 246.94]
      ];
      stings[v].forEach((f, i) => this.playTone(f, 0.26, 'sawtooth', 0.12 * vol, i * 0.09, 1150));
      return;
    }

    if (emotion === 'tension' || emotion === 'suspense') {
      this.playTone(68, 0.22, 'sine', 0.24 * vol, 0, 220);
      this.playTone(62, 0.26, 'sine', 0.2 * vol, 0.22, 220);
      [277.18, 329.63, 392.0, 466.16].forEach((f, i) => this.playTone(f * tr, 0.6, 'sine', 0.065 * vol, i * 0.05, 1600));
      return;
    }

    if (emotion === 'surprise' || emotion === 'shock') {
      this.playSweep({ f0: 320, f1: 1120, duration: 0.14, type: 'triangle', volume: 0.18 * vol, cutoff: 5200 });
      this.playChordShimmer([659.25 * tr, 987.77 * tr, 1318.5 * tr], { duration: 0.34, volume: 0.12 * vol, stagger: 0.025 });
      return;
    }

    if (emotion === 'triumph' || emotion === 'pride') {
      this.playFanfare();
      return;
    }

    // comfort / aftercare serene lullaby
    [174.61, 220.0, 261.63, 329.63, 392.0].forEach((f, i) => this.playTone(f, 0.9, 'sine', 0.1 * vol, i * 0.085, 1500));
  }

  // Multi-Variant Tactile Luxury Click (5 organic variations so UI NEVER sounds repetitive!)
  playClick() {
    const v = this._pickVar('click', 5);
    const p = this._vary(1.0, 0.05);
    if (v === 0) {
      this.playSweep({ f0: 215 * p, f1: 118 * p, duration: 0.05, type: 'sine', volume: 0.16, cutoff: 780 });
      this.playTone(860 * p, 0.042, 'triangle', 0.085, 0, 3400);
    } else if (v === 1) {
      // Crystal champagne tick
      this.playSweep({ f0: 245 * p, f1: 132 * p, duration: 0.046, type: 'sine', volume: 0.14, cutoff: 920 });
      this.playTone(1180 * p, 0.05, 'sine', 0.065, 0.005, 5200);
    } else if (v === 2) {
      // Warm velvet woodblock pluck
      this.playTone(540 * p, 0.048, 'triangle', 0.12, 0, 2200);
      this.playTone(1080 * p, 0.032, 'sine', 0.05, 0.006, 4200);
    } else if (v === 3) {
      // Silk soft pop
      this.playSweep({ f0: 190 * p, f1: 102 * p, duration: 0.055, type: 'sine', volume: 0.17, cutoff: 680 });
      this.playFilteredNoise({ duration: 0.028, freq: 3400 * p, q: 2.4, volume: 0.06 });
    } else {
      // Rose-gold bell tap
      this.playTone(740 * p, 0.055, 'sine', 0.1, 0, 3800);
      this.playTone(1480 * p, 0.04, 'triangle', 0.045, 0.006, 5600);
    }
  }

  // =========================================================================
  // 🎬 HOLLYWOOD CINEMA BLOCKBUSTER SFX (ZIMMER BRAAAM, IMAX IMPACT, RISER!)
  // =========================================================================
  playZimmerBraaam(intensity = 1.0) {
    if (this.muted) return;
    this.init();
    this._emitSound('braaam', { intensity });
    zimmerOrchestra.triggerStinger('braaam');
    this.playSweep({ f0: 82, f1: 31, duration: 0.72, type: 'sine', volume: 0.36 * Math.min(1.25, intensity), cutoff: 260 });
  }

  playHollywoodImpact(power = 1.0) {
    if (this.muted) return;
    this.init();
    this._emitSound('impact', { power });
    const p = Math.max(0.6, Math.min(1.5, Number(power) || 1.0));
    this.playSweep({ f0: 96, f1: 26, duration: 0.34, type: 'sine', volume: 0.42 * p, cutoff: 320 });
    this.playFilteredNoise({ duration: 0.11, freq: 1850, q: 1.0, volume: 0.26 * p });
    this.playTone(940, 0.14, 'triangle', 0.09 * p, 0.008, 4400);
    if (p >= 1.15) zimmerOrchestra.triggerStinger('impact');
  }

  playCinematicRiser(dur = 0.85) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    this._emitSound('riser', { dur });
    this.playSweep({ f0: 110, f1: 587.33, duration: dur, type: 'sawtooth', volume: 0.11, cutoff: 1900 });
    this.playFilteredNoise({ duration: dur, freq: 3400, q: 2.2, volume: 0.13, filterType: 'bandpass' });
  }

  playMagicShimmer() {
    if (this.muted) return;
    this.init();
    this._emitSound('shimmer');
    [659.25, 783.99, 987.77, 1174.66, 1567.98, 1975.53].forEach((f, i) => {
      this.playTone(f, 0.52, i % 2 === 0 ? 'sine' : 'triangle', 0.11, i * 0.036, 6800);
    });
  }

  // Multi-Variant Meaty Combat Hit / Impact (IMAX Sub-Chest Thump + Crisp Transient + Orchestra Sync!)
  playHit(power = 1) {
    this._emitSound('hit', { power });
    const v = this._pickVar('hit', 5);
    const p = this._vary(1.0, 0.07);
    const boost = Math.min(1.4, 0.85 + power * 0.2);
    // Deep IMAX cinema sub-punch layer on every combat hit
    this.playSweep({ f0: 76 * p, f1: 28, duration: 0.22, type: 'sine', volume: 0.26 * boost, cutoff: 260 });
    if (power >= 1.25) zimmerOrchestra.triggerStinger('impact');
    if (v === 0) {
      this.playSweep({ f0: 185 * p, f1: 42, duration: 0.15, type: 'sine', volume: 0.32 * boost, cutoff: 620 });
      this.playFilteredNoise({ duration: 0.065, freq: 1650 * p, q: 1.1, volume: 0.24 * boost });
    } else if (v === 1) {
      // Crisp slash impact
      this.playSweep({ f0: 260 * p, f1: 58, duration: 0.13, type: 'triangle', volume: 0.28 * boost, cutoff: 1200 });
      this.playFilteredNoise({ duration: 0.055, freq: 2450 * p, q: 1.4, volume: 0.22 * boost });
    } else if (v === 2) {
      // Deep colossal stomp thud
      this.playSweep({ f0: 135 * p, f1: 30, duration: 0.22, type: 'sine', volume: 0.36 * boost, cutoff: 420 });
      this.playFilteredNoise({ duration: 0.1, freq: 720 * p, q: 0.9, volume: 0.26 * boost, filterType: 'lowpass' });
    } else if (v === 3) {
      // Metallic kinetic clash
      this.playSweep({ f0: 210 * p, f1: 48, duration: 0.14, type: 'sawtooth', volume: 0.18 * boost, cutoff: 1100 });
      this.playTone(1120 * p, 0.09, 'triangle', 0.12 * boost, 0.008, 4800);
    } else {
      // Arcane elemental punch
      this.playSweep({ f0: 310 * p, f1: 54, duration: 0.16, type: 'sine', volume: 0.3 * boost, cutoff: 1400 });
      this.playTone(620 * p, 0.09, 'sine', 0.11 * boost, 0.01, 3600);
    }
  }

  // Rotating Celebratory Fanfare (4 fresh triumphant musical motifs + Full Zimmer Victory Finale!)
  playFanfare() {
    this._emitSound('victory');
    zimmerOrchestra.triggerStinger('victory');
    const v = this._pickVar('fanfare', 4);
    if (v === 0) return this.playBossFanfare();
    if (v === 1) return this.playTrophyFanfare();
    if (v === 2) return this.playArcadeFoley('victory_fanfare');
    // Radiant Majestic Lydian Fanfare!
    this.playSweep({ f0: 130.81, f1: 65.4, duration: 0.65, type: 'sine', volume: 0.32, cutoff: 480 });
    [392.0, 493.88, 587.33, 739.99, 880.0, 1174.66].forEach((f, i) => {
      this.playTone(f, 0.58, i % 2 === 0 ? 'triangle' : 'sine', 0.17, i * 0.06, 4800);
      this.playTone(f * 0.5, 0.55, 'sawtooth', 0.055, i * 0.06, 1700);
    });
  }

  // Bold Hollywood Showtime Launch Stinger (Zimmer Brass BRAAAM + Cinematic Swell + Shimmer!)
  playAaaStageIntro() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    this._emitSound('stage_intro');
    zimmerOrchestra.triggerStinger('braaam');
    const v = this._pickVar('stage_intro', 3);
    const tr = this._pickTrans('stage_tr', [-2, 0, 2]);
    this.playSweep({ f0: 118 * tr, f1: 42, duration: 0.55, type: 'sine', volume: 0.34, cutoff: 420 });
    this.playFilteredNoise({ duration: 0.34, freq: 2400, q: 1.1, volume: 0.12, delay: 0.02 });
    const arps = [
      [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98],
      [440.0, 554.37, 659.25, 830.61, 987.77, 1318.5],
      [392.0, 493.88, 587.33, 739.99, 987.77, 1174.66]
    ];
    arps[v].forEach((f, i) => {
      this.playTone(f * tr, 0.48, i % 2 === 0 ? 'triangle' : 'sine', 0.125, 0.04 + i * 0.046, 5600);
    });
    this.playTone(261.63 * tr, 0.62, 'sawtooth', 0.055, 0.14, 1500);
    this.playTone(329.63 * tr, 0.62, 'sawtooth', 0.05, 0.16, 1650);
  }

  // Escalating Kawaii-Velvet Combo Chime (with Orchestral Horn Swell at Combo 3+!)
  playVelvetCombo(combo = 1) {
    this._emitSound('combo', { combo });
    const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5, 1567.98];
    const idx = Math.max(0, Math.min(notes.length - 1, Number(combo) - 1));
    const f = this._vary(notes[idx], 0.015);
    this.playTone(f, 0.28, 'triangle', 0.18, 0, 5200);
    this.playTone(f * 1.5, 0.26, 'sine', 0.11, 0.035, 6400);
    if (combo >= 3) {
      this.playSweep({ f0: f * 0.5, f1: f, duration: 0.16, type: 'sine', volume: 0.16, cutoff: 2600 });
      zimmerOrchestra.triggerStinger('combo');
    }
  }

  // Subtle executive hover tick (4 feather-soft harmonic tones!)
  playHover() {
    const freqs = [560, 620, 680, 520];
    this.playTone(this._vary(freqs[this._pickVar('hover', 4)], 0.03), 0.032, 'sine', 0.034, 0, 1900);
  }

  // Shimmering Gold Cash / Payout sound (3 rotating key sparkles!)
  playCash() {
    const tr = this._pickTrans('cash', [0, 2, 5]);
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      this.playTone(f * tr, 0.36, 'triangle', 0.17, i * 0.052, 4200);
    });
    this.playTone(130.81 * tr, 0.45, 'sine', 0.21, 0, 500);
  }

  // Multi-Variant Warm Velvet Chord Success (5 Emotional Uplifts!)
  playSuccess() {
    this._emitSound('success');
    const v = this._pickVar('success', 5);
    const sets = [
      { bass: 146.83, notes: [440, 554.37, 659.25, 880], type: 'triangle' },
      { bass: 130.81, notes: [392, 493.88, 659.25, 783.99], type: 'sine' },
      { bass: 174.61, notes: [440, 523.25, 659.25, 880], type: 'triangle' },
      { bass: 196.0,  notes: [493.88, 587.33, 739.99, 987.77], type: 'sine' },
      { bass: 164.81, notes: [493.88, 622.25, 739.99, 987.77], type: 'triangle' }
    ];
    const s = sets[v];
    this.playTone(s.bass, 0.55, 'sine', 0.21, 0, 620);
    s.notes.forEach((f, i) => {
      this.playTone(f, 0.44, s.type, 0.15, i * 0.055, 3600);
    });
  }

  // Rising Momentum Streak Chime (climbs pitch as your weekly streak grows!)
  playStreakChime(streak = 1) {
    this._emitSound('streak', { streak });
    const scale = [392, 440, 493.88, 587.33, 659.25, 783.99, 880, 1046.5];
    const base = scale[Math.min(scale.length - 2, Math.max(0, streak - 1))];
    this.playTone(base, 0.34, 'triangle', 0.2, 0, 3600);
    this.playTone(base * 1.25, 0.42, 'sine', 0.18, 0.07, 4000);
    this.playTone(base * 1.5, 0.5, 'triangle', 0.16, 0.14, 4400);
  }

  // Multi-Variant Silky Sensual Harp / Rhodes Swell for Dates, Stories & Triads (4 Lush Keys!)
  playRomanceChime() {
    this._emitSound('romance');
    const v = this._pickVar('romance', 4);
    const chords = [
      { bass: 196.0,  notes: [392, 493.88, 587.33, 739.99, 987.77] },
      { bass: 174.61, notes: [349.23, 440.0, 523.25, 659.25, 880.0] },
      { bass: 146.83, notes: [293.66, 369.99, 440.0, 554.37, 739.99] },
      { bass: 164.81, notes: [329.63, 415.30, 493.88, 622.25, 830.61] }
    ];
    const c = chords[v];
    this.playTone(c.bass, 0.85, 'sine', 0.22, 0, 750);
    c.notes.forEach((f, i) => {
      this.playTone(f, 0.58, i % 2 === 0 ? 'sine' : 'triangle', 0.125, i * 0.072, 2900);
    });
  }

  // Crystalline Sparkle for Creator Studio Builds & Custom Content
  playCreationSparkle() {
    const tr = this._pickTrans('sparkle', [0, 2, 4, 5]);
    [523.25, 659.25, 783.99, 987.77, 1318.5, 1567.98].forEach((f, i) => {
      this.playTone(f * tr, 0.44, 'triangle', 0.14, i * 0.052, 5200);
    });
  }

  // Golden Trophy / Weekly Goal Unlock Fanfare!
  playTrophyFanfare() {
    this._emitSound('victory');
    const tr = this._pickTrans('trophy', [0, 2]);
    this.playTone(130.81 * tr, 0.9, 'sine', 0.26, 0, 520);
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      this.playTone(f * tr, 0.55, 'sawtooth', 0.11, i * 0.07, 2600);
      this.playTone(f * 2 * tr, 0.45, 'triangle', 0.09, i * 0.07 + 0.03, 4800);
    });
  }

  // Boss Empire Fanfare (Upgrades, Standing Ovations, S-Rank, Velvet Court!)
  playBossFanfare() {
    this._emitSound('victory');
    const tr = this._pickTrans('boss', [-2, 0, 2]);
    this.playTone(98.0 * tr, 0.95, 'sine', 0.34, 0, 380);
    this.playTone(196.0 * tr, 0.85, 'triangle', 0.22, 0.02, 1200);
    [293.66, 369.99, 440.0, 554.37, 659.25, 880.0].forEach((f, i) => {
      this.playTone(f * tr, 0.72, 'triangle', 0.2, i * 0.065, 3600);
      this.playTone(f * 1.003 * tr, 0.65, 'sawtooth', 0.05, i * 0.065, 1900);
    });
  }

  // Multi-Variant Sensual Heartbeat + Emotional Spark Chime (4 Variations!)
  playSpark() {
    const v = this._pickVar('spark', 4);
    const p = this._vary(1.0, 0.03);
    this.playTone(72 * p, 0.18, 'sine', 0.26, 0, 240);
    this.playTone(64 * p, 0.22, 'sine', 0.21, 0.16, 240);
    const sets = [
      [392, 493.88, 587.33, 739.99, 987.77],
      [440, 554.37, 659.25, 830.61, 1108.73],
      [349.23, 440, 523.25, 659.25, 880],
      [329.63, 415.3, 493.88, 659.25, 830.61]
    ];
    sets[v].forEach((f, i) => {
      this.playTone(f, 0.56, i % 2 === 0 ? 'sine' : 'triangle', 0.14, 0.06 + i * 0.08, 3500);
    });
  }

  // Multi-Variant Expressive Warning / Caution Sting (4 Variations!)
  playWarning() {
    this._emitSound('warning');
    const v = this._pickVar('warn', 4);
    if (v === 0) {
      this.playTone(196, 0.2, 'sawtooth', 0.11, 0, 900);
      this.playTone(164.8, 0.3, 'sawtooth', 0.11, 0.13, 800);
    } else if (v === 1) {
      // Muted Noir Minor-2nd tension drop
      this.playTone(233.08, 0.18, 'triangle', 0.15, 0, 1100);
      this.playTone(220.0, 0.28, 'sawtooth', 0.1, 0.12, 760);
    } else if (v === 2) {
      // Soft disappointed downward sigh
      this.playSweep({ f0: 260, f1: 155, duration: 0.26, type: 'triangle', volume: 0.16, cutoff: 1200 });
    } else {
      // Sharp urgent double-pulse
      this.playTone(220, 0.11, 'sawtooth', 0.12, 0, 1050);
      this.playTone(185, 0.18, 'sawtooth', 0.12, 0.11, 880);
    }
  }

  playApplause() {
    if (this.muted) return;
    this.init();
    if (!this.ctx || this.activeVoices >= this.maxVoices) return;
    const buf = this._getNoiseBuffer();
    if (!buf) return;
    const now = this.ctx.currentTime;
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;

    const bandpass = this.ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 1150;
    bandpass.Q.value = 0.65;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.75);

    noise.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(this.masterGain);
    this.activeVoices += 1;
    noise.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
      try { noise.disconnect(); bandpass.disconnect(); gain.disconnect(); } catch {}
    };
    noise.start(now, 0, 1.8);
  }

  playKaraokePhrase(notes = [261.6, 329.6, 392, 523.3]) {
    this.stopSequence();
    notes.forEach((n, idx) => {
      this.playTone(n, 0.45, 'triangle', 0.21, idx * 0.2, 2600);
      this.playTone(n * 0.5, 0.5, 'sine', 0.15, idx * 0.2, 800);
    });
  }

  // Filtered noise burst for tactile luxury foley (reuses ONE shared noise buffer -> zero PCM GC churn!)
  playFilteredNoise({ duration = 0.14, freq = 1400, q = 1.6, volume = 0.16, delay = 0, filterType = 'bandpass' } = {}) {
    if (this.muted) return;
    this.init();
    if (!this.ctx || this.activeVoices >= this.maxVoices) return;
    const buf = this._getNoiseBuffer();
    if (!buf) return;
    const startAt = this.ctx.currentTime + delay;
    const dur = Math.max(0.025, Math.min(1.6, duration));
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = filterType;
    flt.frequency.setValueAtTime(freq, startAt);
    flt.Q.setValueAtTime(q, startAt);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, startAt);
    g.gain.exponentialRampToValueAtTime(Math.max(0.002, volume), startAt + Math.min(0.02, dur * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0008, startAt + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(this.masterGain);
    this.activeVoices += 1;
    src.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
      try { src.disconnect(); flt.disconnect(); g.disconnect(); } catch {}
    };
    const offset = Math.random() * Math.max(0, buf.duration - dur);
    src.start(startAt, offset, dur + 0.02);
  }

  // Bespoke Web Audio Soundscapes & Tactile Foley for ALL 12 Velvet Kink Experiences!
  playKinkFoley(kinkId = 'shibari', phase = 'hit') {
    this._emitSound('kink', { kinkId, phase });
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    if (phase === 'aftercare' || kinkId === 'aftercare_sanctuary') {
      // Cozy Rhodes velvet lullaby + gentle heartbeat
      this.playTone(98, 0.45, 'sine', 0.16, 0, 260);
      this.playTone(82.4, 0.35, 'sine', 0.12, 0.22, 240);
      [261.63, 329.63, 392.0, 493.88].forEach((f, i) => {
        this.playTone(f, 0.85, 'sine', 0.11, i * 0.08, 1600);
      });
      return;
    }

    if (kinkId === 'shibari') {
      this.playFilteredNoise({ duration: 0.24, freq: 2400, q: 3.0, volume: 0.12 }); // Satin ribbon slide
      this.playTone(220, 0.42, 'sine', 0.15, 0.04, 1100);
      if (phase === 'perfect' || phase === 'climax') {
        [329.63, 440, 554.37, 659.25].forEach((f, i) => this.playTone(f, 0.55, 'triangle', 0.12, i * 0.05, 3200));
      }
      return;
    }

    if (kinkId === 'sensory') {
      this.playFilteredNoise({ duration: 0.12, freq: 3800, q: 2.2, volume: 0.08 }); // Candle shimmer
      this.playTone(phase === 'perfect' ? 392 : 293.66, 0.5, 'sine', 0.15, 0, 1800);
      this.playTone(587.33, 0.38, 'triangle', 0.1, 0.06, 3600);
      return;
    }

    if (kinkId === 'impact') {
      // Crisp stylized leather-velvet snap + warm sub-bass thump + endorphin shimmer on perfect!
      this.playFilteredNoise({ duration: 0.055, freq: 1850, q: 1.1, volume: 0.28, filterType: 'bandpass' });
      this.playTone(92, 0.22, 'sine', 0.26, 0, 320);
      if (phase === 'perfect' || phase === 'climax') {
        [293.66, 369.99, 440, 587.33].forEach((f, i) => this.playTone(f, 0.5, 'triangle', 0.12, 0.05 + i * 0.05, 3000));
      }
      return;
    }

    if (kinkId === 'brat_taming') {
      // Cheeky staccato pluck + electric sparkle
      this.playTone(523.25, 0.12, 'triangle', 0.18, 0, 3400);
      this.playTone(659.25, 0.14, 'triangle', 0.16, 0.06, 3800);
      if (phase === 'perfect' || phase === 'climax') {
        this.playTone(130.81, 0.4, 'sine', 0.22, 0.1, 500);
        this.playTone(783.99, 0.36, 'sine', 0.15, 0.12, 4200);
      }
      return;
    }

    if (kinkId === 'praise_worship') {
      // Cascading champagne harp bloom
      [261.63, 329.63, 392.0, 493.88, 587.33, 783.99].forEach((f, i) => {
        this.playTone(f, 0.62, 'triangle', 0.12, i * 0.055, 3800);
      });
      return;
    }

    if (kinkId === 'primal') {
      // Deep taiko/heartbeat double-drum + warm cello sweep
      this.playTone(76, 0.24, 'sine', 0.28, 0, 240);
      this.playTone(64, 0.32, 'sine', 0.24, 0.16, 220);
      this.playTone(146.83, 0.55, 'sawtooth', 0.09, 0.06, 680);
      if (phase === 'perfect' || phase === 'climax') {
        this.playTone(220, 0.5, 'triangle', 0.16, 0.12, 1600);
      }
      return;
    }

    if (kinkId === 'exhibition_voyeur') {
      // Glossy shutter glint + smoky midnight vibraphone 9th
      this.playFilteredNoise({ duration: 0.04, freq: 4200, q: 2.5, volume: 0.14 });
      [293.66, 349.23, 440, 523.25, 659.25].forEach((f, i) => {
        this.playTone(f, 0.55, 'sine', 0.1, 0.04 + i * 0.04, 2800);
      });
      return;
    }

    if (kinkId === 'edging_tease') {
      // Slow rising tension swell resolving into lush euphoria
      const freqs = phase === 'climax' || phase === 'perfect' ? [261.63, 329.63, 392.0, 523.25] : [220, 293.66, 329.63];
      freqs.forEach((f, i) => this.playTone(f, 0.65, 'sine', 0.13, i * 0.07, 1900));
      return;
    }

    if (kinkId === 'blindfold_trust') {
      // Intimate acoustic sonar ping + soothing binaural hum
      this.playTone(880, 0.32, 'sine', 0.11, 0, 2600);
      this.playTone(440, 0.52, 'sine', 0.12, 0.14, 1800);
      this.playTone(180, 0.65, 'sine', 0.1, 0, 420);
      this.playTone(184, 0.65, 'sine', 0.08, 0, 420);
      return;
    }

    if (kinkId === 'roleplay_ritual') {
      // Sweeping velvet curtain + theater noir strings + champagne clink
      this.playFilteredNoise({ duration: 0.28, freq: 900, q: 1.2, volume: 0.15 });
      [196, 246.94, 293.66, 392].forEach((f, i) => this.playTone(f, 0.55, 'triangle', 0.12, 0.05 + i * 0.05, 2200));
      if (phase === 'perfect' || phase === 'climax') {
        this.playTone(1567.98, 0.35, 'sine', 0.1, 0.16, 5200);
      }
      return;
    }

    // Default / Dominance & Submission royal chord
    this.playTone(146.83, 0.45, 'sine', 0.2, 0, 620);
    [293.66, 369.99, 440].forEach((f, i) => this.playTone(f, 0.48, 'triangle', 0.14, i * 0.05, 2400));
  }

  // Bespoke Cozy Daily-Life Soundscapes for All 8 Harmless Everyday Micro-Dynamics!
  playEverydayFoley(sceneId = 'morning_coffee', phase = 'hit') {
    this._emitSound('everyday', { sceneId, phase });
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    if (sceneId === 'morning_coffee') {
      // Porcelain cup clink + warm steam shimmer + sunlit major chord
      this.playTone(1760, 0.14, 'sine', 0.11, 0, 5200);
      this.playFilteredNoise({ duration: 0.18, freq: 3200, q: 2.2, volume: 0.08, delay: 0.04 });
      [261.63, 329.63, 392.0, 523.25].forEach((f, i) => this.playTone(f, 0.55, 'triangle', 0.11, 0.06 + i * 0.045, 2800));
      return;
    }
    if (sceneId === 'restaurant_lead') {
      // Crystal wine-glass chime + velvety bistro piano 7th
      this.playTone(1975.5, 0.34, 'sine', 0.1, 0, 6000);
      [293.66, 369.99, 440.0, 554.37].forEach((f, i) => this.playTone(f, 0.6, 'sine', 0.12, 0.05 + i * 0.05, 2600));
      return;
    }
    if (sceneId === 'city_stroll') {
      // Soft twilight breeze + glowing urban major 9th
      this.playFilteredNoise({ duration: 0.24, freq: 1100, q: 1.5, volume: 0.09 });
      [220.0, 277.18, 329.63, 493.88].forEach((f, i) => this.playTone(f, 0.62, 'sine', 0.12, i * 0.06, 2200));
      return;
    }
    if (sceneId === 'wardrobe_ritual') {
      // Delicate jewelry clasp click + satin shimmer + warm harp note
      this.playTone(2349.3, 0.08, 'triangle', 0.12, 0, 6400);
      this.playFilteredNoise({ duration: 0.16, freq: 2600, q: 2.8, volume: 0.09, delay: 0.03 });
      [329.63, 415.3, 493.88, 659.25].forEach((f, i) => this.playTone(f, 0.5, 'triangle', 0.11, 0.05 + i * 0.045, 3400));
      return;
    }
    if (sceneId === 'cheeky_text') {
      // Cute velvet messenger double-chime + playful sparkle
      this.playTone(587.33, 0.12, 'sine', 0.16, 0, 3800);
      this.playTone(880.0, 0.22, 'sine', 0.16, 0.09, 4400);
      if (phase === 'perfect') {
        this.playTone(1174.66, 0.28, 'triangle', 0.11, 0.16, 4800);
      }
      return;
    }
    if (sceneId === 'offduty_couch') {
      // Cozy hearth crackle + warm lullaby pad
      this.playFilteredNoise({ duration: 0.16, freq: 1600, q: 1.4, volume: 0.09 });
      [196.0, 246.94, 293.66, 392.0].forEach((f, i) => this.playTone(f, 0.78, 'sine', 0.12, i * 0.07, 1500));
      return;
    }
    if (sceneId === 'backstage_grounding') {
      // Steady grounding bell + warm triumphant brass-velvet swell
      this.playTone(440.0, 0.4, 'sine', 0.15, 0, 2400);
      [220.0, 277.18, 329.63, 440.0].forEach((f, i) => this.playTone(f, 0.65, 'triangle', 0.13, 0.06 + i * 0.05, 2200));
      return;
    }
    if (sceneId === 'friday_night_bet') {
      // Playful lucky sparkle + upbeat jazz strum
      [392.0, 493.88, 587.33, 739.99, 783.99].forEach((f, i) => this.playTone(f, 0.34, 'triangle', 0.13, i * 0.045, 4000));
      return;
    }
    // quiet_praise_walk: sunlit guitar arpeggio
    [261.63, 329.63, 392.0, 493.88, 659.25].forEach((f, i) => this.playTone(f, 0.56, 'triangle', 0.11, i * 0.055, 3400));
  }

  // Bespoke Slay-the-Spire-2-style Deckbuilder & Conscience Sound Effects
  playSpireFoley(kind = 'card') {
    this._emitSound('spire', { foley: kind });
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    if (kind === 'attack') {
      this.playSweep({ f0: 78, f1: 28, duration: 0.2, type: 'sine', volume: 0.24, cutoff: 260 });
      this.playFilteredNoise({ duration: 0.07, freq: 1650, q: 1.2, volume: 0.22 });
      this.playTone(130.81, 0.22, 'sawtooth', 0.16, 0, 720);
      this.playTone(261.63, 0.16, 'triangle', 0.12, 0.04, 2400);
      return;
    }
    if (kind === 'defense') {
      this.playTone(392.0, 0.26, 'sine', 0.16, 0, 2600);
      this.playTone(523.25, 0.32, 'triangle', 0.14, 0.05, 3200);
      return;
    }
    if (kind === 'virtue') {
      [329.63, 440.0, 523.25, 659.25].forEach((f, i) => this.playTone(f, 0.55, 'triangle', 0.12, i * 0.05, 3800));
      return;
    }
    if (kind === 'shadow') {
      this.playTone(98.0, 0.42, 'sawtooth', 0.18, 0, 480);
      this.playTone(116.54, 0.36, 'triangle', 0.14, 0.08, 640);
      return;
    }
    if (kind === 'defeat') {
      zimmerOrchestra.triggerStinger('defeat');
      [220.0, 196.0, 164.81, 130.81].forEach((f, i) => this.playTone(f, 0.65, 'sawtooth', 0.14, i * 0.14, 720));
      return;
    }
    if (kind === 'victory') {
      zimmerOrchestra.triggerStinger('victory');
      [261.63, 329.63, 392.0, 523.25, 659.25].forEach((f, i) => this.playTone(f, 0.62, 'triangle', 0.16, i * 0.07, 3600));
      return;
    }
    // Crisp card draw / play snap
    this.playFilteredNoise({ duration: 0.045, freq: 2900, q: 2.0, volume: 0.13 });
    this.playTone(440.0, 0.12, 'triangle', 0.12, 0.01, 3000);
  }

  // Console-Grade Layered Arcade Foley & Fanfares for ALL 2v2 & Story Minigames!
  playArcadeFoley(kind = 'move', combo = 1) {
    this._emitSound('arcade', { foley: kind, combo });
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    if (kind === 'tetris_rotate') {
      this.playSweep({ f0: 460, f1: 880, duration: 0.075, type: 'triangle', volume: 0.14, cutoff: 4200 });
      this.playTone(980, 0.045, 'sine', 0.07, 0.02, 5200);
      return;
    }
    if (kind === 'tetris_hold') {
      this.playSweep({ f0: 340, f1: 720, duration: 0.11, type: 'sine', volume: 0.15, cutoff: 3800 });
      this.playTone(880, 0.09, 'triangle', 0.1, 0.04, 4600);
      return;
    }
    if (kind === 'tetris_drop') {
      this.playSweep({ f0: 195, f1: 46, duration: 0.13, type: 'sine', volume: 0.28, cutoff: 650 });
      this.playFilteredNoise({ duration: 0.055, freq: 1100, q: 1.1, volume: 0.18 });
      this.playTone(320, 0.05, 'triangle', 0.1, 0, 2200);
      return;
    }
    if (kind === 'tetris_clear') {
      const c = Math.max(1, Math.min(5, combo));
      const notes = [392.0, 493.88, 587.33, 783.99, 987.77, 1174.66];
      this.playChordShimmer(notes.slice(0, Math.min(notes.length, 2 + c)), { duration: 0.36 + c * 0.05, volume: 0.16, stagger: 0.038 });
      if (c >= 4) {
        // 👑 4-LINE TETRIS FANFARE BOOM!
        this.playSweep({ f0: 140, f1: 52, duration: 0.34, type: 'sine', volume: 0.32, cutoff: 520 });
        this.playFilteredNoise({ duration: 0.16, freq: 3400, q: 1.4, volume: 0.14, delay: 0.05 });
        this.playChordShimmer([523.25, 659.25, 783.99, 1046.5, 1318.5], { duration: 0.55, volume: 0.15, stagger: 0.045 });
      }
      return;
    }
    if (kind === 'garbage_send') {
      this.playSweep({ f0: 260, f1: 1280, duration: 0.22, type: 'sawtooth', volume: 0.12, cutoff: 3400 });
      this.playSweep({ f0: 520, f1: 1560, duration: 0.18, type: 'triangle', volume: 0.14, delay: 0.04, cutoff: 4800 });
      return;
    }
    if (kind === 'garbage_hit') {
      this.playSweep({ f0: 135, f1: 38, duration: 0.22, type: 'sine', volume: 0.3, cutoff: 480 });
      this.playFilteredNoise({ duration: 0.12, freq: 620, q: 1.0, volume: 0.24, filterType: 'lowpass' });
      this.playTone(164.8, 0.14, 'sawtooth', 0.1, 0.02, 780);
      return;
    }
    if (kind === 'ko_boom') {
      zimmerOrchestra.triggerStinger('impact');
      this.playSweep({ f0: 155, f1: 28, duration: 0.54, type: 'sine', volume: 0.48, cutoff: 420 });
      this.playSweep({ f0: 95, f1: 30, duration: 0.42, type: 'triangle', volume: 0.3, cutoff: 340 });
      this.playFilteredNoise({ duration: 0.28, freq: 720, q: 0.8, volume: 0.32, filterType: 'lowpass' });
      this.playChordShimmer([293.66, 369.99, 440.0, 587.33, 880.0], { duration: 0.62, volume: 0.16, stagger: 0.05 });
      return;
    }
    if (kind === 'jewel_swap') {
      this.playSweep({ f0: 520, f1: 860, duration: 0.085, type: 'sine', volume: 0.13, cutoff: 4600 });
      this.playFilteredNoise({ duration: 0.045, freq: 3800, q: 2.4, volume: 0.07 });
      return;
    }
    if (kind === 'jewel_match') {
      // Lush Bejeweled 3 escalating crystal chime!
      const step = Math.min(11, Math.max(0, combo - 1));
      const base = 440.0 * Math.pow(1.059463, step);
      this.playChordShimmer([base, base * 1.25, base * 1.5], { duration: 0.32, volume: 0.14, stagger: 0.036, type: 'sine' });
      if (combo >= 2) {
        this.playTone(base * 2, 0.36, 'triangle', 0.11, 0.09, 6000);
        this.playFilteredNoise({ duration: 0.07, freq: 4800, q: 2.2, volume: 0.08, delay: 0.03 });
      }
      return;
    }
    if (kind === 'jewel_bomb') {
      this.playSweep({ f0: 175, f1: 44, duration: 0.28, type: 'sine', volume: 0.3, cutoff: 640 });
      this.playFilteredNoise({ duration: 0.18, freq: 2900, q: 1.3, volume: 0.24 });
      this.playChordShimmer([523.25, 659.25, 783.99, 1046.5, 1318.5], { duration: 0.48, volume: 0.15, stagger: 0.035 });
      return;
    }
    if (kind === 'lead_change') {
      this.playChordShimmer([587.33, 739.99, 880.0, 1174.66], { duration: 0.38, volume: 0.15, stagger: 0.045 });
      return;
    }
    if (kind === 'tennis_hit') {
      this.playFilteredNoise({ duration: 0.048, freq: 1650, q: 1.4, volume: 0.26 });
      this.playSweep({ f0: 290 + Math.min(180, combo * 24), f1: 145, duration: 0.09, type: 'sine', volume: 0.24, cutoff: 1600 });
      return;
    }
    if (kind === 'tennis_smash') {
      this.playSweep({ f0: 165, f1: 36, duration: 0.26, type: 'sine', volume: 0.44, cutoff: 460 });
      this.playFilteredNoise({ duration: 0.095, freq: 1450, q: 0.95, volume: 0.32, filterType: 'lowpass' });
      this.playSweep({ f0: 190, f1: 48, duration: 0.22, type: 'sawtooth', volume: 0.22, cutoff: 980 });
      this.playChordShimmer([523.25, 783.99, 1046.5], { duration: 0.26, volume: 0.14, stagger: 0.025 });
      return;
    }
    if (kind === 'tennis_point') {
      this.playChordShimmer([329.63, 440.0, 523.25, 659.25], { duration: 0.42, volume: 0.15, stagger: 0.05 });
      return;
    }
    if (kind === 'bomb_plant') {
      this.playSweep({ f0: 270, f1: 135, duration: 0.095, type: 'sine', volume: 0.2, cutoff: 1200 });
      this.playTone(460, 0.05, 'triangle', 0.09, 0.02, 2600);
      return;
    }
    if (kind === 'bomb_boom') {
      this.playSweep({ f0: 162, f1: 26, duration: 0.44, type: 'sine', volume: 0.48, cutoff: 420 });
      this.playSweep({ f0: 96, f1: 28, duration: 0.34, type: 'triangle', volume: 0.3, cutoff: 320 });
      this.playFilteredNoise({ duration: 0.26, freq: 680, q: 0.8, volume: 0.32, filterType: 'lowpass' });
      this.playSweep({ f0: 640, f1: 110, duration: 0.16, type: 'sawtooth', volume: 0.12, delay: 0.02, cutoff: 1600 });
      return;
    }
    if (kind === 'egg_hatch') {
      this.playSweep({ f0: 420, f1: 880, duration: 0.1, type: 'triangle', volume: 0.16, cutoff: 4200 });
      this.playSweep({ f0: 760, f1: 1420, duration: 0.12, type: 'sine', volume: 0.14, delay: 0.07, cutoff: 5200 });
      return;
    }
    if (kind === 'dash_whoosh') {
      this.playFilteredNoise({ duration: 0.12, freq: 2200, q: 1.5, volume: 0.18 });
      this.playSweep({ f0: 780, f1: 240, duration: 0.12, type: 'sine', volume: 0.14, cutoff: 3200 });
      return;
    }
    if (kind === 'melee_hit') {
      const p = this._vary(1.0, 0.08);
      const pitch = (210 + Math.min(220, combo * 26)) * p;
      this.playSweep({ f0: pitch, f1: 48 * p, duration: 0.125, type: 'sine', volume: 0.31, cutoff: 1150 });
      this.playFilteredNoise({ duration: 0.06, freq: 1950 * p, q: 1.1, volume: 0.28 });
      if (combo >= 3) this.playTone((523.25 + combo * 45) * p, 0.14, 'triangle', 0.12, 0.02, 4600);
      return;
    }
    if (kind === 'laser_fire') {
      // Heavy chest-thumping sub-bass cannon kick + organic pitch/timbre variation per shot!
      const p = this._vary(1.0, 0.075);
      const v = this._pickVar('gun_shot', 3);
      this.playSweep({ f0: (168 + v * 12) * p, f1: 36, duration: 0.155, type: 'sine', volume: 0.44, cutoff: 480 });
      this.playSweep({ f0: (112 + v * 8) * p, f1: 40, duration: 0.125, type: 'triangle', volume: 0.25, cutoff: 440 });
      this.playFilteredNoise({ duration: 0.078, freq: (660 + v * 110) * p, q: 0.9, volume: 0.25, filterType: 'lowpass' });
      this.playSweep({ f0: (1120 + v * 140) * p, f1: 210 * p, duration: 0.095, type: v === 1 ? 'triangle' : 'sawtooth', volume: 0.13, cutoff: 3200 });
      return;
    }
    if (kind === 'hyper_beam') {
      this.playSweep({ f0: 190, f1: 42, duration: 0.22, type: 'sine', volume: 0.44, cutoff: 520 });
      this.playSweep({ f0: 220, f1: 1320, duration: 0.24, type: 'sawtooth', volume: 0.18, cutoff: 4200 });
      this.playSweep({ f0: 145, f1: 32, duration: 0.62, type: 'sine', volume: 0.48, delay: 0.1, cutoff: 500 });
      this.playFilteredNoise({ duration: 0.44, freq: 1350, q: 0.95, volume: 0.28, delay: 0.08, filterType: 'lowpass' });
      this.playChordShimmer([440, 554.37, 659.25, 880, 1108.73], { duration: 0.65, volume: 0.16, stagger: 0.04 });
      return;
    }
    if (kind === 'jump_boing') {
      this.playSweep({ f0: 250, f1: 640, duration: 0.13, type: 'sine', volume: 0.16, cutoff: 3000 });
      return;
    }
    if (kind === 'vase_smash') {
      this.playFilteredNoise({ duration: 0.09, freq: 2450, q: 1.3, volume: 0.26 });
      this.playSweep({ f0: 540, f1: 180, duration: 0.11, type: 'triangle', volume: 0.18, cutoff: 2600 });
      this.playTone(1320, 0.08, 'sine', 0.09, 0.02, 5400);
      return;
    }
    // 🌸 Kawaii Vase Breaker Expressive Foley & Loud Gargantuar Boss Audio!
    if (kind === 'squash_angry') {
      // Iconic comical angry Squash "HMMM?! GRRR-HMPH!!" wind-up before leaping!
      this.playSweep({ f0: 170, f1: 310, duration: 0.14, type: 'sawtooth', volume: 0.26, cutoff: 1050 });
      this.playSweep({ f0: 340, f1: 580, duration: 0.13, type: 'triangle', volume: 0.16, cutoff: 1900 });
      this.playSweep({ f0: 255, f1: 112, duration: 0.2, type: 'sawtooth', volume: 0.28, delay: 0.13, cutoff: 820 });
      this.playSweep({ f0: 128, f1: 72, duration: 0.2, type: 'square', volume: 0.14, delay: 0.13, cutoff: 480 });
      this.playFilteredNoise({ duration: 0.11, freq: 3100, q: 1.8, volume: 0.15, delay: 0.12 });
      return;
    }
    if (kind === 'squash_hop') {
      this.playSweep({ f0: 210, f1: 740, duration: 0.16, type: 'sine', volume: 0.22, cutoff: 3400 });
      this.playSweep({ f0: 320, f1: 880, duration: 0.12, type: 'triangle', volume: 0.14, delay: 0.02, cutoff: 3800 });
      return;
    }
    if (kind === 'squash_slam') {
      // Giant cartoon THWOMP-SQUISH pancake smash!
      this.playSweep({ f0: 185, f1: 32, duration: 0.34, type: 'sine', volume: 0.42, cutoff: 520 });
      this.playFilteredNoise({ duration: 0.18, freq: 980, q: 0.9, volume: 0.32, filterType: 'lowpass' });
      this.playSweep({ f0: 520, f1: 110, duration: 0.14, type: 'triangle', volume: 0.22, cutoff: 2100 });
      this.playChordShimmer([587.33, 880, 1174.66], { duration: 0.26, volume: 0.12, stagger: 0.025 });
      return;
    }
    if (kind === 'cherry_boom') {
      this.playSweep({ f0: 175, f1: 28, duration: 0.42, type: 'sine', volume: 0.42, cutoff: 480 });
      this.playFilteredNoise({ duration: 0.28, freq: 900, q: 0.8, volume: 0.34, filterType: 'lowpass' });
      this.playSweep({ f0: 760, f1: 140, duration: 0.2, type: 'sawtooth', volume: 0.14, delay: 0.02, cutoff: 2200 });
      this.playChordShimmer([523.25, 659.25, 783.99, 1046.5, 1318.5], { duration: 0.48, volume: 0.15, stagger: 0.03 });
      return;
    }
    if (kind === 'pea_pop') {
      this.playSweep({ f0: 155, f1: 44, duration: 0.11, type: 'sine', volume: 0.32, cutoff: 480 });
      this.playSweep({ f0: 390, f1: 660, duration: 0.055, type: 'sine', volume: 0.13, cutoff: 3200 });
      this.playFilteredNoise({ duration: 0.045, freq: 1200, q: 1.2, volume: 0.14, filterType: 'lowpass' });
      return;
    }
    if (kind === 'frost_pop') {
      this.playSweep({ f0: 148, f1: 46, duration: 0.12, type: 'sine', volume: 0.3, cutoff: 480 });
      this.playSweep({ f0: 720, f1: 1260, duration: 0.068, type: 'sine', volume: 0.13, cutoff: 5400 });
      this.playTone(1760, 0.08, 'triangle', 0.08, 0.015, 6400);
      this.playFilteredNoise({ duration: 0.045, freq: 2400, q: 1.6, volume: 0.1 });
      return;
    }
    if (kind === 'pea_splat') {
      this.playSweep({ f0: 320, f1: 135, duration: 0.058, type: 'sine', volume: 0.14, cutoff: 1700 });
      this.playFilteredNoise({ duration: 0.036, freq: 1550, q: 1.4, volume: 0.11 });
      return;
    }
    if (kind === 'frost_splat') {
      this.playSweep({ f0: 1180, f1: 780, duration: 0.085, type: 'triangle', volume: 0.14, cutoff: 5600 });
      this.playTone(2093, 0.09, 'sine', 0.09, 0.01, 6800);
      this.playFilteredNoise({ duration: 0.05, freq: 5200, q: 2.5, volume: 0.09 });
      return;
    }
    if (kind === 'vase_plant_reveal') {
      this.playChordShimmer([587.33, 739.99, 880, 1174.66], { duration: 0.34, volume: 0.14, stagger: 0.035, type: 'sine' });
      return;
    }
    if (kind === 'vase_zombie_pop') {
      // Silly comical zombie "urrrgh-braaainz?" groan!
      this.playSweep({ f0: 195, f1: 122, duration: 0.24, type: 'sawtooth', volume: 0.18, cutoff: 760 });
      this.playSweep({ f0: 315, f1: 215, duration: 0.22, type: 'triangle', volume: 0.12, delay: 0.03, cutoff: 1100 });
      return;
    }
    if (kind === 'plant_place') {
      this.playSweep({ f0: 210, f1: 98, duration: 0.085, type: 'sine', volume: 0.2, cutoff: 1100 });
      this.playSweep({ f0: 480, f1: 880, duration: 0.11, type: 'triangle', volume: 0.13, delay: 0.03, cutoff: 4200 });
      this.playTone(1046.5, 0.14, 'sine', 0.1, 0.06, 5200);
      return;
    }
    if (kind === 'plant_dig') {
      this.playFilteredNoise({ duration: 0.08, freq: 1400, q: 1.2, volume: 0.18 });
      this.playSweep({ f0: 440, f1: 780, duration: 0.1, type: 'triangle', volume: 0.14, delay: 0.03, cutoff: 3600 });
      return;
    }
    if (kind === 'zombie_chomp') {
      this.playFilteredNoise({ duration: 0.07, freq: 1350, q: 1.3, volume: 0.16 });
      this.playSweep({ f0: 220, f1: 118, duration: 0.075, type: 'sawtooth', volume: 0.12, cutoff: 880 });
      return;
    }
    if (kind === 'cone_pop') {
      this.playSweep({ f0: 380, f1: 720, duration: 0.11, type: 'triangle', volume: 0.2, cutoff: 3400 });
      this.playTone(260, 0.09, 'sine', 0.14, 0.01, 1400);
      return;
    }
    if (kind === 'bucket_clank') {
      this.playTone(980, 0.18, 'triangle', 0.2, 0, 5600);
      this.playTone(1435, 0.15, 'sine', 0.15, 0.008, 6400);
      this.playTone(2180, 0.12, 'sine', 0.1, 0.015, 7200);
      this.playFilteredNoise({ duration: 0.055, freq: 3400, q: 2.2, volume: 0.2 });
      return;
    }
    if (kind === 'sun_collect') {
      const pent = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
      const base = pent[Math.max(0, Math.min(pent.length - 1, (combo - 1) % pent.length))];
      this.playTone(base, 0.24, 'sine', 0.16, 0, 5800);
      this.playTone(base * 1.5, 0.2, 'triangle', 0.11, 0.04, 6400);
      return;
    }
    if (kind === 'lantern_reveal') {
      this.playChordShimmer([523.25, 659.25, 783.99, 1046.5, 1567.98], { duration: 0.52, volume: 0.14, stagger: 0.045, type: 'sine' });
      return;
    }
    if (kind === 'boss_gargantuar_roar') {
      // 👹 COMICALLY LOUD MONSTER GARGANTUAR BOSS BELLOW!!
      this.playSweep({ f0: 82, f1: 30, duration: 0.82, type: 'sine', volume: 0.46, cutoff: 380 });
      this.playSweep({ f0: 132, f1: 56, duration: 0.72, type: 'sawtooth', volume: 0.34, cutoff: 760 });
      this.playSweep({ f0: 198, f1: 82, duration: 0.65, type: 'sawtooth', volume: 0.24, delay: 0.04, cutoff: 1120 });
      this.playSweep({ f0: 102, f1: 48, duration: 0.68, type: 'square', volume: 0.18, delay: 0.06, cutoff: 520 });
      this.playFilteredNoise({ duration: 0.58, freq: 760, q: 1.1, volume: 0.32, delay: 0.02 });
      // Ugly comical snort-growl tail!
      this.playSweep({ f0: 96, f1: 162, duration: 0.14, type: 'sawtooth', volume: 0.22, delay: 0.48, cutoff: 900 });
      this.playSweep({ f0: 158, f1: 58, duration: 0.22, type: 'sawtooth', volume: 0.24, delay: 0.6, cutoff: 680 });
      return;
    }
    if (kind === 'boss_stomp') {
      // Heavy seismic boss footstep THUD!
      this.playSweep({ f0: 98, f1: 28, duration: 0.24, type: 'sine', volume: 0.4, cutoff: 360 });
      this.playFilteredNoise({ duration: 0.14, freq: 340, q: 0.9, volume: 0.26, filterType: 'lowpass' });
      return;
    }
    if (kind === 'boss_smash') {
      // Massive telephone-pole plant-flattening KA-CRUNCH!
      this.playSweep({ f0: 160, f1: 28, duration: 0.36, type: 'sine', volume: 0.45, cutoff: 440 });
      this.playSweep({ f0: 148, f1: 52, duration: 0.24, type: 'sawtooth', volume: 0.28, cutoff: 920 });
      this.playFilteredNoise({ duration: 0.22, freq: 1150, q: 0.85, volume: 0.35, filterType: 'lowpass' });
      this.playSweep({ f0: 260, f1: 75, duration: 0.18, type: 'triangle', volume: 0.18, delay: 0.05, cutoff: 1400 });
      return;
    }
    if (kind === 'boss_imp_yeet') {
      // Hilarious squeaking mini-Imp thrown through the air ("WHEEEE-HEEE!")
      this.playSweep({ f0: 680, f1: 1680, duration: 0.16, type: 'triangle', volume: 0.24, cutoff: 5200 });
      this.playSweep({ f0: 1620, f1: 920, duration: 0.18, type: 'sine', volume: 0.22, delay: 0.14, cutoff: 4800 });
      this.playFilteredNoise({ duration: 0.16, freq: 2400, q: 1.4, volume: 0.16 });
      return;
    }
    if (kind === 'boss_defeat') {
      // Comical giant timber-fall slide -> earthquake belly-flop -> golden fanfare!
      this.playSweep({ f0: 520, f1: 72, duration: 0.42, type: 'sawtooth', volume: 0.22, cutoff: 1400 });
      this.playSweep({ f0: 125, f1: 24, duration: 0.44, type: 'sine', volume: 0.45, delay: 0.36, cutoff: 420 });
      this.playFilteredNoise({ duration: 0.28, freq: 620, q: 0.8, volume: 0.34, delay: 0.36, filterType: 'lowpass' });
      this.playChordShimmer([523.25, 659.25, 783.99, 1046.5, 1318.5], { duration: 0.65, volume: 0.17, stagger: 0.045 });
      return;
    }
    if (kind === 'hadouken') {
      this.playSweep({ f0: 165, f1: 40, duration: 0.25, type: 'sine', volume: 0.42, cutoff: 480 });
      this.playSweep({ f0: 260, f1: 1120, duration: 0.19, type: 'sawtooth', volume: 0.17, cutoff: 3600 });
      this.playFilteredNoise({ duration: 0.18, freq: 1450, q: 1.2, volume: 0.24, delay: 0.02 });
      this.playTone(587.33, 0.24, 'triangle', 0.15, 0.06, 4400);
      return;
    }
    if (kind === 'shoryuken') {
      this.playSweep({ f0: 180, f1: 1480, duration: 0.26, type: 'sawtooth', volume: 0.2, cutoff: 4200 });
      this.playSweep({ f0: 220, f1: 70, duration: 0.2, type: 'sine', volume: 0.3, cutoff: 700 });
      this.playFilteredNoise({ duration: 0.2, freq: 2800, q: 1.1, volume: 0.24, delay: 0.02 });
      this.playChordShimmer([523.25, 659.25, 1046.5], { duration: 0.34, volume: 0.14, stagger: 0.03 });
      return;
    }
    if (kind === 'tatsumaki') {
      for (let i = 0; i < 4; i++) {
        this.playFilteredNoise({ duration: 0.075, freq: 1700 + i * 240, q: 1.5, volume: 0.18, delay: i * 0.075 });
        this.playSweep({ f0: 360 + i * 40, f1: 680 + i * 50, duration: 0.07, type: 'triangle', volume: 0.12, delay: i * 0.075, cutoff: 3400 });
      }
      return;
    }
    if (kind === 'parry_clang') {
      this.playTone(1396.9, 0.22, 'triangle', 0.2, 0, 6200);
      this.playTone(2093.0, 0.18, 'sine', 0.16, 0.02, 7200);
      this.playFilteredNoise({ duration: 0.05, freq: 4400, q: 3.0, volume: 0.22 });
      return;
    }
    if (kind === 'wall_bounce') {
      this.playSweep({ f0: 280, f1: 960, duration: 0.14, type: 'triangle', volume: 0.22, cutoff: 4400 });
      this.playTone(1320, 0.1, 'sine', 0.12, 0.03, 5800);
      return;
    }
    if (kind === 'speedball_goal') {
      this.playSweep({ f0: 145, f1: 42, duration: 0.42, type: 'sine', volume: 0.34, cutoff: 520 });
      this.playFilteredNoise({ duration: 0.25, freq: 2100, q: 1.2, volume: 0.22, delay: 0.04 });
      this.playChordShimmer([440, 554.37, 659.25, 880, 1108.73], { duration: 0.56, volume: 0.18, stagger: 0.045 });
      return;
    }
    if (kind === 'skate_special') {
      // Classic THPS3 Special Trick chime!
      this.playChordShimmer([659.25, 880, 1046.5, 1318.5, 1760], { duration: 0.46, volume: 0.18, stagger: 0.032, type: 'triangle' });
      this.playSweep({ f0: 320, f1: 1240, duration: 0.22, type: 'sine', volume: 0.16, cutoff: 5200 });
      return;
    }
    if (kind === 'skate_grind') {
      this.playFilteredNoise({ duration: 0.11, freq: 3200, q: 2.4, volume: 0.16 });
      this.playTone(880, 0.08, 'sawtooth', 0.06, 0, 2600);
      return;
    }
    if (kind === 'kart_boost') {
      this.playSweep({ f0: 210, f1: 980, duration: 0.26, type: 'sawtooth', volume: 0.16, cutoff: 3400 });
      this.playChordShimmer([523.25, 659.25, 783.99], { duration: 0.28, volume: 0.13, stagger: 0.03 });
      return;
    }
    if (kind === 'victory_fanfare') {
      // 4 Distinct Joyful & Triumphant Victory Fanfares (Heroic Brass / Kawaii Star-Chime / Groove Triumph / Royal Climax)!
      const v = this._pickVar('victory_fanfare', 4);
      const tr = this._pickTrans('vic_tr', [-2, 0, 2]);
      this.playSweep({ f0: 130.81 * tr, f1: 65.4 * tr, duration: 0.55, type: 'sine', volume: 0.3, cutoff: 560 });
      const melodies = [
        [
          [523.25, 0.0, 0.16], [523.25, 0.14, 0.14], [659.25, 0.26, 0.18], [783.99, 0.42, 0.22], [1046.5, 0.62, 0.72]
        ],
        [
          // Sparkling Kawaii Star-Chime Climb
          [587.33, 0.0, 0.12], [659.25, 0.11, 0.12], [783.99, 0.22, 0.14], [987.77, 0.35, 0.18], [1174.66, 0.52, 0.74]
        ],
        [
          // Syncopated Velvet Groove Triumph
          [440.0, 0.0, 0.14], [554.37, 0.13, 0.12], [659.25, 0.24, 0.22], [587.33, 0.44, 0.12], [880.0, 0.56, 0.76]
        ],
        [
          // Royal Orchestral Fifth Soar
          [392.0, 0.0, 0.18], [587.33, 0.16, 0.18], [739.99, 0.32, 0.16], [783.99, 0.48, 0.78]
        ]
      ];
      melodies[v].forEach(([f, d, dur]) => {
        const freq = f * tr;
        this.playTone(freq, dur, 'triangle', 0.22, d, 4600);
        this.playTone(freq * 0.5, dur, 'sawtooth', 0.075, d, 1800);
        this.playTone(freq * 1.5, dur * 0.75, 'sine', 0.09, d + 0.02, 5600);
      });
      this.playChordShimmer([523.25 * tr, 659.25 * tr, 783.99 * tr, 1046.5 * tr, 1318.5 * tr], { duration: 0.68, volume: 0.14, stagger: 0.045 });
      return;
    }
    if (kind === 'defeat_sting') {
      // 4 Distinct Emotional Defeat Stings (Classic Sad Trombone / Melancholic Piano / Noir Descent / Comical Boing)!
      const v = this._pickVar('defeat_sting', 4);
      if (v === 0) {
        const sadNotes = [[392.0, 0.0, 0.24], [369.99, 0.24, 0.24], [349.23, 0.48, 0.26], [329.63, 0.74, 0.62]];
        sadNotes.forEach(([f, d, dur], idx) => {
          this.playTone(f, dur, 'sawtooth', 0.14, d, 920);
          this.playTone(f * 0.5, dur + 0.08, 'triangle', 0.18, d, 520);
          if (idx === 3) this.playSweep({ f0: f, f1: f * 0.86, duration: 0.62, type: 'sawtooth', volume: 0.13, delay: d, cutoff: 800 });
        });
      } else if (v === 1) {
        // Tender Melancholic Minor Piano Sigh
        [[440.0, 0.0], [392.0, 0.24], [349.23, 0.5], [261.63, 0.78]].forEach(([f, d]) => {
          this.playTone(f, 0.62, 'sine', 0.16, d, 1500);
          this.playTone(f * 0.5, 0.75, 'triangle', 0.12, d, 600);
        });
      } else if (v === 2) {
        // Dramatic Noir Minor Drop
        [[329.63, 0.0], [293.66, 0.2], [246.94, 0.42], [220.0, 0.66]].forEach(([f, d]) => {
          this.playTone(f, 0.55, 'triangle', 0.16, d, 1100);
          this.playTone(f * 0.5, 0.65, 'sawtooth', 0.08, d, 540);
        });
      } else {
        // Playful Wobbly Arcade Wah-Wah
        this.playSweep({ f0: 460, f1: 310, duration: 0.22, type: 'triangle', volume: 0.18, delay: 0, cutoff: 1800 });
        this.playSweep({ f0: 360, f1: 165, duration: 0.48, type: 'sawtooth', volume: 0.14, delay: 0.22, cutoff: 1100 });
      }
      return;
    }
    // Crisp tactile cursor / move tick with gentle micro-pitch drift
    const mp = this._vary(1.0, 0.055);
    this.playSweep({ f0: 620 * mp, f1: 480 * mp, duration: 0.048, type: 'triangle', volume: 0.1, cutoff: 3400 });
  }

  playMusicalMotif(genre, actIndex = 0) {
    this.stopSequence();
    const scale = genre?.scale || [220, 261.6, 329.6, 392, 440];
    const tempoMs = Math.max(175, Math.round(60000 / ((genre?.baseTempo || 105) * 2)));
    const pattern =
      actIndex === 0
        ? [0, 2, 4, 3, 2, 4, 5, 4]
        : actIndex === 1
        ? [2, 4, 5, 6, 4, 3, 2, 5]
        : [0, 4, 5, 6, 5, 4, 6, 6];

    pattern.forEach((step, idx) => {
      const freq = scale[step % scale.length];
      const t = setTimeout(() => {
        this.playTone(freq, 0.5, genre?.id === 'rock-opera' ? 'sawtooth' : 'triangle', 0.2, 0, 2600);
        if (idx % 2 === 0) {
          this.playTone(freq * 0.5, 0.68, 'sine', 0.18, 0, 750);
        }
      }, idx * tempoMs);
      this.timers.push(t);
    });
  }
  // =========================================================================
  // 🎧 SPATIALIZED VOICE DIFFERENTIATION MICRO-SFX CUES
  // Plays a short, crisp, pan-locked stinger right as a voice channel starts so
  // Allies (Left), Enemies (Right), Commands, Coaching, Urgent Alerts & Victory
  // are unmistakably distinguishable even during fast simultaneous speech!
  // Never emits onGameSound so universal hype loops are never re-triggered.
  // =========================================================================
  playVoiceCue(cueType = 'ally_flirt', { pan = 0 } = {}) {
    if (this.muted || !cueType) return;
    this.init();
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    if (this.activeVoices >= this.maxVoices - 2) return;

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const clampedPan = Math.max(-1, Math.min(1, Number(pan) || 0));

    let busOut = this.masterGain;
    let panner = null;
    if (typeof ctx.createStereoPanner === 'function') {
      try {
        panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime(clampedPan, now);
        panner.connect(this.masterGain);
        busOut = panner;
      } catch {
        panner = null;
        busOut = this.masterGain;
      }
    }

    const cleanupMs = cueType === 'ally_victory' ? 520 : 320;
    if (panner) {
      setTimeout(() => {
        try { panner.disconnect(); } catch {}
      }, cleanupMs);
    }

    const playPip = ({ f0, f1 = null, dur = 0.09, delay = 0, type = 'sine', vol = 0.14, lp = 5600, hp = 0 }) => {
      if (this.activeVoices >= this.maxVoices) return;
      this.activeVoices += 1;
      const t0 = now + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(40, f0), t0);
      if (f1 !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t0 + Math.max(0.02, dur));
      }
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.012, dur * 0.25));
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      let tail = osc;
      const filters = [];
      if (hp > 0) {
        const hf = ctx.createBiquadFilter();
        hf.type = 'highpass';
        hf.frequency.value = hp;
        tail.connect(hf);
        tail = hf;
        filters.push(hf);
      }
      if (lp > 0) {
        const lf = ctx.createBiquadFilter();
        lf.type = 'lowpass';
        lf.frequency.value = lp;
        tail.connect(lf);
        tail = lf;
        filters.push(lf);
      }
      tail.connect(gain);
      gain.connect(busOut);
      osc.onended = () => {
        this.activeVoices = Math.max(0, this.activeVoices - 1);
        try {
          osc.disconnect();
          filters.forEach((f) => f.disconnect());
          gain.disconnect();
        } catch {}
      };
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    };

    const playNoiseBurst = ({ dur = 0.065, delay = 0, vol = 0.12, bp = 2100, q = 2.2 }) => {
      const nb = this._getNoiseBuffer();
      if (!nb || this.activeVoices >= this.maxVoices) return;
      this.activeVoices += 1;
      const t0 = now + delay;
      const src = ctx.createBufferSource();
      src.buffer = nb;
      const filt = ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.value = bp;
      filt.Q.value = q;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(vol, t0 + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(filt);
      filt.connect(gain);
      gain.connect(busOut);
      src.onended = () => {
        this.activeVoices = Math.max(0, this.activeVoices - 1);
        try { src.disconnect(); filt.disconnect(); gain.disconnect(); } catch {}
      };
      src.start(t0, Math.random() * 0.4, dur + 0.015);
    };

    const tr = this._vary(1.0, 0.04);

    if (cueType === 'enemy_taunt') {
      // Dark metallic rival intercom buzz + aggressive minor-second drop (RIGHT!)
      const v = this._pickVar('vc_enemy_t', 3);
      const baseF = [196, 207.65, 185][v] * tr;
      playNoiseBurst({ dur: 0.075, delay: 0, vol: 0.15, bp: 2050 * tr, q: 2.8 });
      playPip({ f0: baseF * 1.12, f1: baseF, dur: 0.11, delay: 0.01, type: 'sawtooth', vol: 0.13, lp: 1550, hp: 110 });
      playPip({ f0: baseF * 2.0, f1: baseF * 1.78, dur: 0.08, delay: 0.02, type: 'square', vol: 0.06, lp: 2200, hp: 280 });
      return;
    }

    if (cueType === 'enemy_panic') {
      // Rattled downward glitch-drop + metallic comm crackle (RIGHT!)
      const v = this._pickVar('vc_enemy_p', 3);
      const topF = [622, 587, 659][v] * tr;
      playNoiseBurst({ dur: 0.06, delay: 0, vol: 0.14, bp: 2550 * tr, q: 3.1 });
      playPip({ f0: topF, f1: topF * 0.64, dur: 0.12, delay: 0.005, type: 'sawtooth', vol: 0.12, lp: 2400, hp: 220 });
      playPip({ f0: topF * 0.5, f1: topF * 0.38, dur: 0.11, delay: 0.035, type: 'triangle', vol: 0.10, lp: 1400 });
      return;
    }

    if (cueType === 'ally_urgent') {
      // Crisp tactical radar double-ping + comms click (LEFT!)
      const f = 920 * tr;
      playNoiseBurst({ dur: 0.025, delay: 0, vol: 0.09, bp: 3400, q: 3.5 });
      playPip({ f0: f, f1: f * 1.04, dur: 0.055, delay: 0.0, type: 'triangle', vol: 0.15, lp: 4600, hp: 400 });
      playPip({ f0: f * 1.33, f1: f * 1.38, dur: 0.085, delay: 0.062, type: 'sine', vol: 0.16, lp: 5800 });
      return;
    }

    if (cueType === 'ally_command') {
      // Affirmative tactical comm-lock double-chirp (Card / Hero Power accepted — LEFT!)
      const base = 784 * tr;
      playNoiseBurst({ dur: 0.022, delay: 0, vol: 0.07, bp: 3800, q: 3.0 });
      playPip({ f0: base, f1: base * 1.12, dur: 0.048, delay: 0, type: 'sine', vol: 0.13, lp: 5600 });
      playPip({ f0: base * 1.5, f1: base * 1.52, dur: 0.095, delay: 0.045, type: 'triangle', vol: 0.14, lp: 6400 });
      return;
    }

    if (cueType === 'ally_coach') {
      // Bright woody marimba/bell lightbulb triad (Coaching Tip — LEFT!)
      const root = 523.25 * tr;
      playPip({ f0: root, dur: 0.07, delay: 0, type: 'triangle', vol: 0.13, lp: 3400 });
      playPip({ f0: root * 1.5, dur: 0.075, delay: 0.048, type: 'sine', vol: 0.13, lp: 4400 });
      playPip({ f0: root * 2.0, dur: 0.11, delay: 0.096, type: 'sine', vol: 0.12, lp: 5800 });
      return;
    }

    if (cueType === 'ally_victory') {
      // Golden champagne harp sparkle arpeggio (LEFT!)
      const notes = [523.25, 659.25, 783.99, 987.77, 1318.51];
      notes.forEach((f, i) => {
        playPip({ f0: f * tr, dur: 0.16, delay: i * 0.036, type: i % 2 === 0 ? 'sine' : 'triangle', vol: 0.11, lp: 7600 });
      });
      return;
    }

    if (cueType === 'ally_defeat') {
      // Soft velvet descending minor bell (LEFT!)
      playPip({ f0: 440 * tr, dur: 0.13, delay: 0, type: 'sine', vol: 0.11, lp: 2600 });
      playPip({ f0: 329.63 * tr, dur: 0.17, delay: 0.075, type: 'triangle', vol: 0.10, lp: 2100 });
      return;
    }

    if (cueType === 'dream_velvet' || cueType === 'center_story') {
      // Airy intimate velvet harp pluck
      const root = [587.33, 659.25, 783.99][this._pickVar('vc_dream', 3)] * tr;
      playPip({ f0: root, dur: 0.13, delay: 0, type: 'sine', vol: 0.085, lp: 4800 });
      playPip({ f0: root * 1.5, dur: 0.11, delay: 0.032, type: 'triangle', vol: 0.055, lp: 6200 });
      return;
    }

    // Default 'ally_flirt': warm crystalline rising two-note velvet shimmer (LEFT!)
    const pairs = [
      [659.25, 987.77],
      [739.99, 1108.73],
      [783.99, 1174.66]
    ];
    const [fA, fB] = pairs[this._pickVar('vc_ally', pairs.length)];
    playPip({ f0: fA * tr, dur: 0.085, delay: 0, type: 'sine', vol: 0.11, lp: 5800 });
    playPip({ f0: fB * tr, dur: 0.125, delay: 0.042, type: 'triangle', vol: 0.095, lp: 7200 });
  }

  // =========================================================================
  // 💥 DEDICATED COUNTER-STRIKE SUBWOOFER GUNSHOT BASS ENGINE!
  // Bypasses soft lounge master gain -> routes through a dedicated +12dB Sub-Bass
  // Shelf + 56Hz Chest-Punch EQ + Warm Analog Soft-Clipper -> Master Limiter!
  // =========================================================================
  _getCsSubBus() {
    this.init();
    if (!this.ctx || !this.compressor) return null;
    if (this._csSubBus) return this._csSubBus;
    const input = this.ctx.createGain();
    input.gain.value = 0.88;

    const subShelf = this.ctx.createBiquadFilter();
    subShelf.type = 'lowshelf';
    subShelf.frequency.value = 115;
    subShelf.gain.value = 11.5;

    const chestPeak = this.ctx.createBiquadFilter();
    chestPeak.type = 'peaking';
    chestPeak.frequency.value = 56;
    chestPeak.Q.value = 1.15;
    chestPeak.gain.value = 7.5;

    const shaper = this.ctx.createWaveShaper();
    const curve = new Float32Array(256);
    for (let i = 0; i < 256; i++) {
      const x = (i * 2) / 255 - 1;
      curve[i] = Math.tanh(x * 2.25) / Math.tanh(2.25);
    }
    shaper.curve = curve;
    shaper.oversample = '2x';

    const outGain = this.ctx.createGain();
    outGain.gain.value = 0.82;

    input.connect(subShelf);
    subShelf.connect(chestPeak);
    chestPeak.connect(shaper);
    shaper.connect(outGain);
    outGain.connect(this.compressor);
    this._csSubBus = input;
    return this._csSubBus;
  }

  playHeavyCsGunshot(weaponId = 'ak47', { isLocal = true } = {}) {
    if (this.muted) return;
    const bus = this._getCsSubBus();
    if (!bus || !this.ctx || this.activeVoices >= this.maxVoices - 2) return;
    const now = this.ctx.currentTime;
    const vScale = isLocal ? 1.0 : 0.62;
    const jitter = 0.96 + Math.random() * 0.08;

    // Weapon-specific deep sub-bass acoustic profiles
    const PROFILES = {
      m4a1: {
        subF0: 132, subF1: 34, subDur: 0.21, subVol: 0.92,
        kickF0: 245, kickF1: 52, kickDur: 0.11, kickVol: 0.72,
        growlF0: 112, growlF1: 38, growlDur: 0.16, growlVol: 0.42, growlLp: 360,
        noiseDur: 0.105, noiseLp: 540, noiseVol: 0.56,
        crackFreq: 1380, crackDur: 0.036, crackVol: 0.18
      },
      ak47: {
        subF0: 146, subF1: 28, subDur: 0.28, subVol: 1.05,
        kickF0: 275, kickF1: 46, kickDur: 0.145, kickVol: 0.86,
        growlF0: 122, growlF1: 32, growlDur: 0.22, growlVol: 0.56, growlLp: 420,
        noiseDur: 0.155, noiseLp: 480, noiseVol: 0.72,
        crackFreq: 1120, crackDur: 0.048, crackVol: 0.24
      },
      awp: {
        subF0: 135, subF1: 20, subDur: 0.68, subVol: 1.18,
        kickF0: 240, kickF1: 34, kickDur: 0.24, kickVol: 0.96,
        growlF0: 98, growlF1: 22, growlDur: 0.54, growlVol: 0.66, growlLp: 340,
        noiseDur: 0.44, noiseLp: 410, noiseVol: 0.85,
        crackFreq: 960, crackDur: 0.08, crackVol: 0.30
      },
      deagle: {
        subF0: 162, subF1: 30, subDur: 0.34, subVol: 1.08,
        kickF0: 295, kickF1: 48, kickDur: 0.16, kickVol: 0.88,
        growlF0: 132, growlF1: 36, growlDur: 0.25, growlVol: 0.54, growlLp: 460,
        noiseDur: 0.18, noiseLp: 520, noiseVol: 0.74,
        crackFreq: 1260, crackDur: 0.055, crackVol: 0.26
      }
    };
    const p = PROFILES[weaponId] || PROFILES.deagle;

    // 1. EARTHQUAKE SUB-OCTAVE SINE DROP (pure deep subwoofer pressure!)
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(p.subF0 * jitter, now);
    subOsc.frequency.exponentialRampToValueAtTime(Math.max(18, p.subF1 * jitter), now + p.subDur);
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(p.subVol * vScale, now + 0.003);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + p.subDur);
    subOsc.connect(subGain);
    subGain.connect(bus);
    this.activeVoices += 1;
    subOsc.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
      try { subOsc.disconnect(); subGain.disconnect(); } catch {}
    };
    subOsc.start(now);
    subOsc.stop(now + p.subDur + 0.02);

    // 2. CHEST-THUMP KICK TRANSIENT (instant low-end punch!)
    const kickOsc = this.ctx.createOscillator();
    const kickGain = this.ctx.createGain();
    kickOsc.type = 'triangle';
    kickOsc.frequency.setValueAtTime(p.kickF0 * jitter, now);
    kickOsc.frequency.exponentialRampToValueAtTime(Math.max(26, p.kickF1), now + p.kickDur);
    kickGain.gain.setValueAtTime(0.001, now);
    kickGain.gain.linearRampToValueAtTime(p.kickVol * vScale, now + 0.002);
    kickGain.gain.exponentialRampToValueAtTime(0.001, now + p.kickDur);
    kickOsc.connect(kickGain);
    kickGain.connect(bus);
    this.activeVoices += 1;
    kickOsc.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
      try { kickOsc.disconnect(); kickGain.disconnect(); } catch {}
    };
    kickOsc.start(now);
    kickOsc.stop(now + p.kickDur + 0.02);

    // 3. THICK LOW-MID BARREL GROWL (saturated bass harmonic body!)
    const gOsc = this.ctx.createOscillator();
    const gLp = this.ctx.createBiquadFilter();
    const gGain = this.ctx.createGain();
    gOsc.type = 'sawtooth';
    gOsc.frequency.setValueAtTime(p.growlF0 * jitter, now);
    gOsc.frequency.exponentialRampToValueAtTime(Math.max(20, p.growlF1), now + p.growlDur);
    gLp.type = 'lowpass';
    gLp.frequency.setValueAtTime(p.growlLp, now);
    gLp.Q.value = 1.6;
    gGain.gain.setValueAtTime(0.001, now);
    gGain.gain.linearRampToValueAtTime(p.growlVol * vScale, now + 0.004);
    gGain.gain.exponentialRampToValueAtTime(0.001, now + p.growlDur);
    gOsc.connect(gLp);
    gLp.connect(gGain);
    gGain.connect(bus);
    this.activeVoices += 1;
    gOsc.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
      try { gOsc.disconnect(); gLp.disconnect(); gGain.disconnect(); } catch {}
    };
    gOsc.start(now);
    gOsc.stop(now + p.growlDur + 0.02);

    // 4. DEEP LOW-PASSED GUNPOWDER SHOCKWAVE + TIGHT BOLT CRACK
    const nBuf = this._getNoiseBuffer();
    if (nBuf) {
      const nSrc = this.ctx.createBufferSource();
      nSrc.buffer = nBuf;
      const nLp = this.ctx.createBiquadFilter();
      nLp.type = 'lowpass';
      nLp.frequency.setValueAtTime(p.noiseLp * jitter, now);
      nLp.frequency.exponentialRampToValueAtTime(140, now + p.noiseDur);
      nLp.Q.value = 1.1;
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.001, now);
      nGain.gain.linearRampToValueAtTime(p.noiseVol * vScale, now + 0.002);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + p.noiseDur);
      nSrc.connect(nLp);
      nLp.connect(nGain);
      nGain.connect(bus);
      this.activeVoices += 1;
      nSrc.onended = () => {
        this.activeVoices = Math.max(0, this.activeVoices - 1);
        try { nSrc.disconnect(); nLp.disconnect(); nGain.disconnect(); } catch {}
      };
      nSrc.start(now, Math.random() * 0.5, p.noiseDur + 0.03);

      // Subtle crisp rifle bolt snap (routed gently to masterGain so bass stays dominant!)
      if (isLocal) {
        const cSrc = this.ctx.createBufferSource();
        cSrc.buffer = nBuf;
        const cBp = this.ctx.createBiquadFilter();
        cBp.type = 'bandpass';
        cBp.frequency.setValueAtTime(p.crackFreq * jitter, now);
        cBp.Q.value = 1.6;
        const cGain = this.ctx.createGain();
        cGain.gain.setValueAtTime(0.001, now);
        cGain.gain.linearRampToValueAtTime(p.crackVol, now + 0.002);
        cGain.gain.exponentialRampToValueAtTime(0.001, now + p.crackDur);
        cSrc.connect(cBp);
        cBp.connect(cGain);
        cGain.connect(this.masterGain);
        cSrc.start(now, Math.random() * 0.4, p.crackDur + 0.02);
      }
    }
  }

  // Deep bassy realistic stiletto high-heel walking click-clack (rich wooden floor bass thump + crisp stiletto clack!)
  playHeelClick({ hardwood = true, pitch = 1.0, volume = 0.28 } = {}) {
    if (this.muted) return;
    this.init();
    if (!this.ctx || this.activeVoices >= this.maxVoices) return;
    const now = this.ctx.currentTime;
    const jit = Math.max(0.6, Math.min(1.5, pitch)) * (0.95 + Math.random() * 0.10);
    const vol = Math.max(0.06, Math.min(0.48, volume));

    // 0. RICH WOODEN STUDIO FLOOR BASS THUMP (gives high heels unmistakable grounded weight & cinematic authority!)
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime((hardwood ? 132 : 96) * jit, now);
    subOsc.frequency.exponentialRampToValueAtTime((hardwood ? 46 : 38) * jit, now + 0.068);
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(vol * (hardwood ? 1.35 : 0.95), now + 0.003);
    subGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.075);
    subOsc.connect(subGain);
    subGain.connect(this.masterGain);
    this.activeVoices += 1;
    subOsc.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
      try { subOsc.disconnect(); subGain.disconnect(); } catch {}
    };
    subOsc.start(now);
    subOsc.stop(now + 0.082);

    // 0B. HOLLOW HARDWOOD STAGE-BOARD BODY KNOCK (warm 260->115Hz chest resonance!)
    const bodyOsc = this.ctx.createOscillator();
    const bodyGain = this.ctx.createGain();
    bodyOsc.type = 'triangle';
    bodyOsc.frequency.setValueAtTime((hardwood ? 285 : 190) * jit, now);
    bodyOsc.frequency.exponentialRampToValueAtTime((hardwood ? 112 : 84) * jit, now + 0.042);
    bodyGain.gain.setValueAtTime(0.001, now);
    bodyGain.gain.linearRampToValueAtTime(vol * (hardwood ? 0.95 : 0.62), now + 0.0025);
    bodyGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.048);
    bodyOsc.connect(bodyGain);
    bodyGain.connect(this.masterGain);
    this.activeVoices += 1;
    bodyOsc.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
      try { bodyOsc.disconnect(); bodyGain.disconnect(); } catch {}
    };
    bodyOsc.start(now);
    bodyOsc.stop(now + 0.056);

    // 1. Primary sharp stiletto heel-tip strike (crisp high-heel acrylic/steel tap)
    const tapOsc = this.ctx.createOscillator();
    const tapGain = this.ctx.createGain();
    tapOsc.type = 'triangle';
    tapOsc.frequency.setValueAtTime((hardwood ? 2350 : 1220) * jit, now);
    tapOsc.frequency.exponentialRampToValueAtTime((hardwood ? 780 : 440) * jit, now + 0.026);
    tapGain.gain.setValueAtTime(0.0008, now);
    tapGain.gain.linearRampToValueAtTime(vol * (hardwood ? 0.72 : 0.45), now + 0.002);
    tapGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.030);
    tapOsc.connect(tapGain);
    tapGain.connect(this.masterGain);
    this.activeVoices += 1;
    tapOsc.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
      try { tapOsc.disconnect(); tapGain.disconnect(); } catch {}
    };
    tapOsc.start(now);
    tapOsc.stop(now + 0.038);

    const nBuf = this._getNoiseBuffer();
    if (nBuf) {
      // Crisp high-frequency stiletto heel-tip clack transient
      const hSrc = this.ctx.createBufferSource();
      hSrc.buffer = nBuf;
      const hBp = this.ctx.createBiquadFilter();
      hBp.type = 'bandpass';
      hBp.frequency.setValueAtTime((hardwood ? 3750 : 1850) * jit, now);
      hBp.Q.value = hardwood ? 3.2 : 2.1;
      const hGain = this.ctx.createGain();
      hGain.gain.setValueAtTime(0.0008, now);
      hGain.gain.linearRampToValueAtTime(vol * (hardwood ? 1.25 : 0.74), now + 0.0018);
      hGain.gain.exponentialRampToValueAtTime(0.0008, now + (hardwood ? 0.038 : 0.046));
      hSrc.connect(hBp);
      hBp.connect(hGain);
      hGain.connect(this.masterGain);
      this.activeVoices += 1;
      hSrc.onended = () => {
        this.activeVoices = Math.max(0, this.activeVoices - 1);
        try { hSrc.disconnect(); hBp.disconnect(); hGain.disconnect(); } catch {}
      };
      hSrc.start(now, Math.random() * 0.4, 0.058);

      // 2. Secondary forefoot sole roll ("THUMP-CLACK... tap") 54ms after heel strike!
      const t2 = now + 0.054;
      const sSrc = this.ctx.createBufferSource();
      sSrc.buffer = nBuf;
      const sBp = this.ctx.createBiquadFilter();
      sBp.type = 'bandpass';
      sBp.frequency.setValueAtTime((hardwood ? 1480 : 820) * jit, t2);
      sBp.Q.value = 1.8;
      const sGain = this.ctx.createGain();
      sGain.gain.setValueAtTime(0.0008, t2);
      sGain.gain.linearRampToValueAtTime(vol * (hardwood ? 0.52 : 0.36), t2 + 0.003);
      sGain.gain.exponentialRampToValueAtTime(0.0008, t2 + 0.046);
      sSrc.connect(sBp);
      sBp.connect(sGain);
      sGain.connect(this.masterGain);
      this.activeVoices += 1;
      sSrc.onended = () => {
        this.activeVoices = Math.max(0, this.activeVoices - 1);
        try { sSrc.disconnect(); sBp.disconnect(); sGain.disconnect(); } catch {}
      };
      sSrc.start(t2, Math.random() * 0.4, 0.064);
    }
  }

  shutdown() {
    this.ambienceOn = false;
    this.stopSequence();
    zimmerOrchestra.stopScore();
    this._csSubBus = null;
    if (this.ambienceTimer) {
      clearInterval(this.ambienceTimer);
      this.ambienceTimer = null;
    }
    if (this.ctx) {
      try { this.ctx.close().catch(() => {}); } catch {}
      this.ctx = null;
    }
  }
}

export const audio = new VelvetAudio();
if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => audio.shutdown());
  window.addEventListener('beforeunload', () => audio.shutdown());
}
