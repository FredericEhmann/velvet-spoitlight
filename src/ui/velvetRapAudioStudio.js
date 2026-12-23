// Velvet & Spotlight — 🎙️🥁 VELVET BEAT & RAP VOCAL AUDIO STUDIO
// Ultra-easy Beat Maker + Custom Beat Upload (Auto-BPM) + Rap Mic Booth + Automatic Latency & Beat Sync +
// Real STFT Spectral Vocal Noise Reduction + Auto-Loudness (-14 LUFS) Mastering + 1-Click WAV & Music Video Export!

import {
  BEAT_PRESETS,
  BEAT_TRACK_DEFS,
  VOCAL_FX_PRESETS,
  analyzeBufferLoudness,
  applyVocalNoiseReduction,
  audioBufferToWavBlob,
  buildVocalChainNodes,
  computeAutoSyncOffsetSec,
  detectBpmFromAudioBuffer,
  drawAudioWaveform,
  estimateNoiseSpectrum,
  renderFullStudioMixdown,
  triggerBeatTrackSound,
  triggerMetronomeClick
} from '../engine/velvetAudioStudioEngine.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function cloneSteps(stepsObj) {
  const out = {};
  for (const tr of BEAT_TRACK_DEFS) {
    out[tr.id] = [...(stepsObj[tr.id] || new Array(16).fill(0))];
  }
  return out;
}

export function mountVelvetRapAudioStudio(hostEl, { onSendToVideoEditor = null, onStatusToast = null } = {}) {
  let audioCtx = null;
  let masterAnalyser = null;
  let masterGainNode = null;
  let masterCompNode = null;

  let isPlaying = false;
  let isRecording = false;
  let isCountingIn = false;
  let isCapturingNoise = false;
  let isExporting = false;
  let playStartCtxTime = 0;
  let playStartSongSec = 0;
  let schedTimer = null;
  let nextStepIdx = 0;
  let nextStepCtxTime = 0;
  let currentVisualStep = -1;
  let activePlaybackNodes = [];
  let micStream = null;
  let mediaRecorder = null;
  let recChunks = [];
  let recStartSongSec = 0;
  let recStartCtxTime = 0;
  let liveMicAnalyser = null;
  let liveMicSource = null;
  let vuRaf = null;
  let countInTimer = null;
  let tapTimes = [];
  let destroyed = false;

  const initPreset = BEAT_PRESETS[0];
  const state = {
    beatSource: 'sequencer', // 'sequencer' | 'upload'
    presetId: initPreset.id,
    bpm: initPreset.bpm,
    bars: initPreset.bars,
    swing: initPreset.swing,
    rootMidi: initPreset.rootMidi,
    steps: cloneSteps(initPreset.steps),
    beatGain: 0.85,
    beatMuted: false,
    metronomeOn: false,
    customBeatBuffer: null,
    customBeatName: '',
    customBeatFirstBeat: 0,
    customBeatConfidence: 0,

    // Rap Vocal Booth & Auto-Sync Settings
    vocalFxPresetId: VOCAL_FX_PRESETS[0].id,
    nrStrength: 0.74,
    gateAmount: 0.56,
    autoSyncOnRecord: true,
    latencyOffsetMs: 0, // Auto-calibrated on AudioContext init!
    autoDuckBeat: true,
    autoMaster: true,
    targetLufs: -13.5, // -13.5 LUFS Spotify/YT sweet spot (or -11.0 Club Loud)
    customNoiseProfile: null,
    customNoiseLabel: 'Auto Room Detection',
    countInBeats: 4,
    countInText: '',
    statusMsg: 'Pick a beat preset or make your own, put on headphones, and hit ● REC RAP!',

    // Multi-take rap vocal lanes
    takes: [], // { id, name, rawBuffer, cleanBuffer, startSec, gain, muted, solo, fxPresetId, nrReducedDb, lufs, syncNote }
    lastMasterReport: null
  };

  function notify(msg) {
    state.statusMsg = msg;
    const statusEl = hostEl.querySelector('#vst-status-bar');
    if (statusEl) statusEl.textContent = msg;
    if (typeof onStatusToast === 'function') onStatusToast(msg);
  }

  function ensureAudioCtx() {
    if (!audioCtx || audioCtx.state === 'closed') {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
      masterCompNode = audioCtx.createDynamicsCompressor();
      masterCompNode.threshold.value = -8;
      masterCompNode.knee.value = 6;
      masterCompNode.ratio.value = 4;
      masterCompNode.attack.value = 0.004;
      masterCompNode.release.value = 0.09;

      masterGainNode = audioCtx.createGain();
      masterGainNode.gain.value = 0.94;

      masterAnalyser = audioCtx.createAnalyser();
      masterAnalyser.fftSize = 512;
      masterAnalyser.smoothingTimeConstant = 0.78;

      masterGainNode.connect(masterCompNode).connect(masterAnalyser).connect(audioCtx.destination);
      // Calibrate automatic latency compensation from Web Audio hardware latencies
      const hwLatencyMs = Math.round(((audioCtx.baseLatency || 0.015) + (audioCtx.outputLatency || 0.035)) * 1000);
      if (state.latencyOffsetMs === 0) {
        state.latencyOffsetMs = Math.max(25, Math.min(180, hwLatencyMs + 35));
      }
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function getBeatSec() {
    return 60 / Math.max(60, Math.min(185, state.bpm || 120));
  }

  function getLoopDurationSec() {
    if (state.beatSource === 'upload' && state.customBeatBuffer) {
      return Math.max(4, state.customBeatBuffer.duration);
    }
    return getBeatSec() * 4 * Math.max(2, state.bars);
  }

  function stopPlaybackNodes() {
    if (schedTimer) {
      clearInterval(schedTimer);
      schedTimer = null;
    }
    if (countInTimer) {
      clearInterval(countInTimer);
      countInTimer = null;
    }
    activePlaybackNodes.forEach((n) => {
      try { n.stop(); } catch {}
      try { n.disconnect(); } catch {}
    });
    activePlaybackNodes = [];
    isPlaying = false;
    isCountingIn = false;
    currentVisualStep = -1;
    state.countInText = '';
    updatePlayButtonsUI();
    highlightSequencerStep(-1);
  }

  function scheduleVocalTakesForRun(ctx, startCtxTime, offsetSongSec = 0) {
    const anySolo = state.takes.some((t) => t.solo);
    state.takes.forEach((tk) => {
      const active = anySolo ? tk.solo : !tk.muted;
      if (!active || !tk.cleanBuffer) return;
      const takeStart = Math.max(0, tk.startSec || 0);
      const takeEnd = takeStart + tk.cleanBuffer.duration;
      if (takeEnd <= offsetSongSec) return;

      const vStats = analyzeBufferLoudness(tk.cleanBuffer);
      const autoGainDb = state.autoMaster ? Math.max(-8, Math.min(16, -14.5 - vStats.lufs)) : 0;
      const autoLin = Math.pow(10, autoGainDb / 20);
      const fxPreset = VOCAL_FX_PRESETS.find((p) => p.id === (tk.fxPresetId || state.vocalFxPresetId)) || VOCAL_FX_PRESETS[0];

      const src = ctx.createBufferSource();
      src.buffer = tk.cleanBuffer;
      const chain = buildVocalChainNodes(ctx, fxPreset, (tk.gain ?? 1) * autoLin);
      src.connect(chain.input);
      chain.output.connect(masterGainNode);

      if (takeStart >= offsetSongSec) {
        src.start(startCtxTime + (takeStart - offsetSongSec));
      } else {
        src.start(startCtxTime, offsetSongSec - takeStart);
      }
      activePlaybackNodes.push(src);
    });
  }

  function startPlayback({ forRecording = false } = {}) {
    const ctx = ensureAudioCtx();
    stopPlaybackNodes();
    isPlaying = true;
    playStartCtxTime = ctx.currentTime + 0.04;
    playStartSongSec = 0;

    const beatBus = ctx.createGain();
    const hasVocals = state.takes.some((t) => !t.muted && t.cleanBuffer) || forRecording;
    beatBus.gain.value = state.beatMuted ? 0 : state.beatGain * (hasVocals && state.autoDuckBeat ? 0.85 : 1.0);
    beatBus.connect(masterGainNode);
    activePlaybackNodes.push(beatBus);

    if (state.beatSource === 'upload' && state.customBeatBuffer) {
      const bSrc = ctx.createBufferSource();
      bSrc.buffer = state.customBeatBuffer;
      bSrc.loop = !forRecording;
      bSrc.connect(beatBus);
      bSrc.start(playStartCtxTime, 0);
      activePlaybackNodes.push(bSrc);
    }

    // Schedule existing vocal takes right on top of the beat!
    scheduleVocalTakesForRun(ctx, playStartCtxTime, 0);

    // Real look-ahead Web Audio step sequencer + metronome scheduler (tight ±1ms timing!)
    nextStepIdx = 0;
    nextStepCtxTime = playStartCtxTime;
    const totalPatternSteps = state.bars * 16;

    schedTimer = setInterval(() => {
      if (!isPlaying || !audioCtx) return;
      const stepSec = getBeatSec() / 4;
      const lookAhead = 0.14;
      while (nextStepCtxTime < audioCtx.currentTime + lookAhead) {
        const sInBar = nextStepIdx % 16;
        const swingOff = sInBar % 2 === 1 ? stepSec * state.swing : 0;
        const hitTime = nextStepCtxTime + swingOff;

        if (state.beatSource === 'sequencer' && !state.beatMuted) {
          for (const tr of BEAT_TRACK_DEFS) {
            const val = state.steps[tr.id]?.[sInBar] || 0;
            if (val > 0) {
              triggerBeatTrackSound(audioCtx, beatBus, tr.id, hitTime, {
                presetId: state.presetId,
                stepIndex: sInBar,
                velocity: (val === 2 ? 1.18 : 1.0) * tr.gain,
                rootMidi: state.rootMidi,
                stepSec
              });
            }
          }
        }
        if ((state.metronomeOn || forRecording) && sInBar % 4 === 0) {
          triggerMetronomeClick(audioCtx, masterGainNode, hitTime, sInBar === 0);
        }

        const stepToShow = sInBar;
        const delayMs = Math.max(0, (hitTime - audioCtx.currentTime) * 1000);
        setTimeout(() => {
          if (isPlaying && !destroyed) highlightSequencerStep(stepToShow);
        }, delayMs);

        nextStepCtxTime += stepSec;
        nextStepIdx += 1;

        // Loop back cleanly at end of bars when playing (not when recording long takes)
        if (!forRecording && state.beatSource === 'sequencer' && nextStepIdx >= totalPatternSteps) {
          nextStepIdx = 0;
          scheduleVocalTakesForRun(audioCtx, nextStepCtxTime, 0);
        }
      }
    }, 28);

    updatePlayButtonsUI();
  }

  function highlightSequencerStep(stepIdx) {
    if (stepIdx === currentVisualStep) return;
    currentVisualStep = stepIdx;
    hostEl.querySelectorAll('.vst-step-btn.is-now').forEach((b) => b.classList.remove('is-now'));
    if (stepIdx >= 0) {
      hostEl.querySelectorAll(`.vst-step-btn[data-step="${stepIdx}"]`).forEach((b) => b.classList.add('is-now'));
    }
  }

  async function ensureMicrophoneAccess() {
    if (micStream && micStream.active) return micStream;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('Microphone requires localhost or HTTPS in your browser.');
    }
    // Disable browser aggressive auto-gain pumping so our Studio DSP + Spectral NR shines cleanly!
    micStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: false, // We apply our own musical Studio Spectral NR!
        autoGainControl: false,
        channelCount: 1
      }
    });
    const ctx = ensureAudioCtx();
    liveMicSource = ctx.createMediaStreamSource(micStream);
    liveMicAnalyser = ctx.createAnalyser();
    liveMicAnalyser.fftSize = 256;
    liveMicSource.connect(liveMicAnalyser);
    return micStream;
  }

  async function captureRoomNoiseProfile() {
    if (isCapturingNoise || isRecording) return;
    try {
      const stream = await ensureMicrophoneAccess();
      const ctx = ensureAudioCtx();
      isCapturingNoise = true;
      notify('🤫 Stay quiet for 1.5 seconds — capturing exact room noise profile...');
      updatePlayButtonsUI();

      const chunks = [];
      const mr = new MediaRecorder(stream);
      mr.ondataavailable = (ev) => { if (ev.data.size > 0) chunks.push(ev.data); };
      mr.onstop = async () => {
        isCapturingNoise = false;
        try {
          const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' });
          const ab = await blob.arrayBuffer();
          const decoded = await ctx.decodeAudioData(ab.slice(0));
          state.customNoiseProfile = estimateNoiseSpectrum(decoded.getChannelData(0), 1024);
          state.customNoiseLabel = '✅ Custom Room Profile Active';
          notify('✅ Room noise profile captured! All recordings & Re-Denoise will strip this exact background noise.');
          // Re-denoise existing takes with the new custom room profile!
          reprocessAllTakesNoiseReduction();
        } catch (err) {
          notify(`Noise capture failed: ${err.message}`);
        }
        renderDynamicPanels();
      };
      mr.start();
      setTimeout(() => { try { mr.stop(); } catch {} }, 1500);
    } catch (err) {
      isCapturingNoise = false;
      notify(`🎙️ Mic unavailable: ${err.message}`);
      updatePlayButtonsUI();
    }
  }

  async function toggleRapRecording() {
    if (isRecording) {
      stopRapRecording();
      return;
    }
    if (isCountingIn) {
      stopPlaybackNodes();
      notify('Count-in cancelled.');
      return;
    }
    try {
      const stream = await ensureMicrophoneAccess();
      const ctx = ensureAudioCtx();
      stopPlaybackNodes();

      // 4-Beat Count-In right at your exact BPM so you ALWAYS land clean on Bar 1!
      isCountingIn = true;
      const beatSec = getBeatSec();
      const beats = state.countInBeats;
      let bIdx = 0;
      const countEl = hostEl.querySelector('#vst-countin-banner');

      const tickCount = () => {
        if (!isCountingIn || destroyed) return;
        if (bIdx < beats) {
          const num = beats - bIdx;
          state.countInText = `🎙️ GET READY... ${num}`;
          if (countEl) {
            countEl.textContent = state.countInText;
            countEl.classList.remove('hidden');
          }
          triggerMetronomeClick(ctx, masterGainNode, ctx.currentTime + 0.01, bIdx === 0);
          bIdx += 1;
        } else {
          clearInterval(countInTimer);
          countInTimer = null;
          isCountingIn = false;
          if (countEl) {
            countEl.textContent = '🔴 RECORDING RAP VOCALS — DROP YOUR BARS!';
            countEl.classList.remove('hidden');
          }
          beginActualMicCapture(stream);
        }
      };

      tickCount();
      countInTimer = setInterval(tickCount, Math.round(beatSec * 1000));
      updatePlayButtonsUI();
    } catch (err) {
      notify(`🎙️ Could not access microphone: ${err.message}`);
    }
  }

  function beginActualMicCapture(stream) {
    const ctx = ensureAudioCtx();
    recChunks = [];
    const mime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
      ? 'audio/webm;codecs=opus'
      : MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : '';
    mediaRecorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
    mediaRecorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) recChunks.push(ev.data);
    };
    mediaRecorder.onstop = async () => {
      const blob = new Blob(recChunks, { type: mediaRecorder?.mimeType || 'audio/webm' });
      const countEl = hostEl.querySelector('#vst-countin-banner');
      if (countEl) countEl.classList.add('hidden');
      await finalizeRecordedTake(blob);
    };

    isRecording = true;
    startPlayback({ forRecording: true });
    recStartCtxTime = ctx.currentTime;
    recStartSongSec = 0;
    mediaRecorder.start(100);
    notify('🔴 Recording rap vocals on the beat! Hit ⏹ Stop Recording when done.');
    updatePlayButtonsUI();
  }

  function stopRapRecording() {
    if (!isRecording) return;
    isRecording = false;
    stopPlaybackNodes();
    try {
      if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
      }
    } catch {}
    notify('⚡ Processing Studio Noise Reduction + Auto-Sync + Loudness...');
    updatePlayButtonsUI();
  }

  async function finalizeRecordedTake(blob) {
    try {
      const ctx = ensureAudioCtx();
      const ab = await blob.arrayBuffer();
      const decoded = await ctx.decodeAudioData(ab.slice(0));

      // Trim hardware mic/browser round-trip latency automatically so vocals sit DEAD ON THE BEAT!
      const compSec = Math.max(0, state.latencyOffsetMs / 1000);
      const trimSamples = Math.min(Math.floor(decoded.length * 0.25), Math.floor(compSec * decoded.sampleRate));
      const trimmedLen = Math.max(1024, decoded.length - trimSamples);
      const rawMono = ctx.createBuffer(1, trimmedLen, decoded.sampleRate);
      const srcCh = decoded.getChannelData(0);
      rawMono.getChannelData(0).set(srcCh.subarray(trimSamples, trimSamples + trimmedLen));

      // Apply Real 3-Stage Spectral Noise Reduction + High-Pass + Smooth Musical Gate!
      const nrRes = applyVocalNoiseReduction(ctx, rawMono, {
        strength: state.nrStrength,
        gateAmount: state.gateAmount,
        customNoiseProfile: state.customNoiseProfile
      });

      let startSec = recStartSongSec;
      let syncNote = `Latency -${state.latencyOffsetMs}ms`;
      if (state.autoSyncOnRecord) {
        const synced = computeAutoSyncOffsetSec(nrRes.buffer, startSec, state.bpm, 2);
        startSec = synced.newStartSec;
        syncNote = `⚡ Auto-Synced (${synced.deltaMs >= 0 ? '+' : ''}${synced.deltaMs}ms to ${state.bpm} BPM)`;
      }

      const loud = analyzeBufferLoudness(nrRes.buffer);
      const idx = state.takes.length + 1;
      const roleLabels = ['Main Verse', 'Hook / Chorus', 'Double Layer', 'Ad-Libs', 'Verse 2', 'Outro'];
      state.takes.push({
        id: `take_${Date.now()}_${idx}`,
        name: `Take ${idx} · ${roleLabels[(idx - 1) % roleLabels.length]}`,
        rawBuffer: rawMono,
        cleanBuffer: nrRes.buffer,
        startSec,
        gain: 1.0,
        muted: false,
        solo: false,
        fxPresetId: state.vocalFxPresetId,
        nrReducedDb: nrRes.reducedDb,
        lufs: loud.lufs,
        syncNote
      });

      notify(`✅ Recorded Take ${idx}! Noise cut: -${nrRes.reducedDb} dB · ${syncNote}. Hit ▶ Play to hear it!`);
      renderDynamicPanels();
    } catch (err) {
      notify(`Could not decode vocal recording: ${err.message}`);
    }
  }

  function reprocessAllTakesNoiseReduction() {
    if (!state.takes.length) return;
    const ctx = ensureAudioCtx();
    state.takes.forEach((tk) => {
      if (!tk.rawBuffer) return;
      const nrRes = applyVocalNoiseReduction(ctx, tk.rawBuffer, {
        strength: state.nrStrength,
        gateAmount: state.gateAmount,
        customNoiseProfile: state.customNoiseProfile
      });
      tk.cleanBuffer = nrRes.buffer;
      tk.nrReducedDb = nrRes.reducedDb;
      tk.lufs = analyzeBufferLoudness(nrRes.buffer).lufs;
    });
  }

  async function handleCustomBeatUpload(file) {
    if (!file) return;
    try {
      const ctx = ensureAudioCtx();
      notify(`📂 Loading "${file.name}" & running automatic BPM detection...`);
      const ab = await file.arrayBuffer();
      const decoded = await ctx.decodeAudioData(ab.slice(0));
      const bpmInfo = detectBpmFromAudioBuffer(decoded);
      state.customBeatBuffer = decoded;
      state.customBeatName = file.name;
      state.customBeatFirstBeat = bpmInfo.firstBeatSec;
      state.customBeatConfidence = bpmInfo.confidence;
      state.bpm = bpmInfo.bpm;
      state.beatSource = 'upload';
      notify(`✅ Beat loaded! Auto-detected ${bpmInfo.bpm} BPM (${Math.round(bpmInfo.confidence * 100)}% lock) · ${decoded.duration.toFixed(1)}s`);
      renderDynamicPanels();
    } catch (err) {
      notify(`Could not load audio file: ${err.message}`);
    }
  }

  async function handleVocalFileUpload(file) {
    if (!file) return;
    try {
      const ctx = ensureAudioCtx();
      notify(`📂 Importing vocal "${file.name}" with Noise Reduction & Auto-Sync...`);
      const ab = await file.arrayBuffer();
      const decoded = await ctx.decodeAudioData(ab.slice(0));
      const mono = ctx.createBuffer(1, decoded.length, decoded.sampleRate);
      mono.getChannelData(0).set(decoded.getChannelData(0));
      const nrRes = applyVocalNoiseReduction(ctx, mono, {
        strength: state.nrStrength,
        gateAmount: state.gateAmount,
        customNoiseProfile: state.customNoiseProfile
      });
      const synced = computeAutoSyncOffsetSec(nrRes.buffer, 0, state.bpm, 2);
      const loud = analyzeBufferLoudness(nrRes.buffer);
      state.takes.push({
        id: `upload_${Date.now()}`,
        name: file.name.replace(/\.[^.]+$/, '').slice(0, 26),
        rawBuffer: mono,
        cleanBuffer: nrRes.buffer,
        startSec: synced.newStartSec,
        gain: 1.0,
        muted: false,
        solo: false,
        fxPresetId: state.vocalFxPresetId,
        nrReducedDb: nrRes.reducedDb,
        lufs: loud.lufs,
        syncNote: `⚡ Auto-Synced (${synced.deltaMs >= 0 ? '+' : ''}${synced.deltaMs}ms)`
      });
      notify(`✅ Vocal imported & cleaned (-${nrRes.reducedDb} dB noise removed)!`);
      renderDynamicPanels();
    } catch (err) {
      notify(`Could not import vocal: ${err.message}`);
    }
  }

  async function renderAndExportMaster({ sendToVideo = false } = {}) {
    if (isExporting) return;
    isExporting = true;
    updatePlayButtonsUI();
    notify(sendToVideo
      ? '⚡ Auto-Mastering track & sending synced BPM + Audio straight to Music Video Editor...'
      : '⚡ Rendering Mastered Stereo WAV (-14 LUFS Loudness + Clean Rap Vocals)...');
    try {
      const result = await renderFullStudioMixdown({
        bpm: state.bpm,
        bars: state.bars,
        swing: state.swing,
        presetId: state.presetId,
        rootMidi: state.rootMidi,
        steps: state.steps,
        customBeatBuffer: state.beatSource === 'upload' ? state.customBeatBuffer : null,
        beatGain: state.beatGain,
        beatMuted: state.beatMuted,
        vocalTakes: state.takes.map((t) => ({
          buffer: t.rawBuffer,
          cleanBuffer: t.cleanBuffer,
          startSec: t.startSec,
          gain: t.gain,
          muted: t.muted,
          fxPresetId: t.fxPresetId || state.vocalFxPresetId
        })),
        autoMaster: state.autoMaster,
        targetLufs: state.targetLufs,
        vocalPocketDucking: state.autoDuckBeat
      });

      state.lastMasterReport = result.masterReport;
      const wavBlob = audioBufferToWavBlob(result.buffer);

      if (sendToVideo && typeof onSendToVideoEditor === 'function') {
        const title = state.beatSource === 'upload' && state.customBeatName
          ? state.customBeatName.replace(/\.[^.]+$/, '')
          : `${(BEAT_PRESETS.find((p) => p.id === state.presetId)?.name || 'Velvet Rap Track').replace(/^[^\w]+/, '')} (${state.bpm} BPM)`;
        onSendToVideoEditor({
          title,
          bpm: state.bpm,
          firstBeatSec: state.beatSource === 'upload' ? state.customBeatFirstBeat : 0,
          audioBuffer: result.buffer,
          wavBlob,
          lufs: result.masterReport.after.lufs
        });
        notify(`🎬 Sent mastered track (${result.masterReport.after.lufs} LUFS · ${state.bpm} BPM) to Music Video Editor!`);
      } else {
        const url = URL.createObjectURL(wavBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `velvet_studio_${state.bpm}bpm_master.wav`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 12000);
        notify(`💾 Exported Master WAV! Final Loudness: ${result.masterReport.after.lufs} LUFS · Peak: ${result.masterReport.after.peakDb} dBTP`);
      }
    } catch (err) {
      notify(`Export error: ${err.message}`);
    } finally {
      isExporting = false;
      renderDynamicPanels();
    }
  }

  function handleTapTempo() {
    const now = performance.now();
    tapTimes = tapTimes.filter((t) => now - t < 2400);
    tapTimes.push(now);
    if (tapTimes.length >= 2) {
      let sum = 0;
      for (let i = 1; i < tapTimes.length; i++) sum += tapTimes[i] - tapTimes[i - 1];
      const avgMs = sum / (tapTimes.length - 1);
      const bpm = Math.max(65, Math.min(180, Math.round(60000 / avgMs)));
      state.bpm = bpm;
      const inp = hostEl.querySelector('#vst-bpm-input');
      if (inp) inp.value = String(bpm);
      notify(`👆 Tap Tempo locked: ${bpm} BPM`);
    }
  }

  function randomizeGroove() {
    const r = (p) => (Math.random() < p ? 1 : 0);
    state.steps = {
      kick:    [1, 0, r(0.2), r(0.35), 0, 0, r(0.65), r(0.25), r(0.5), 0, r(0.6), r(0.45), 0, 0, r(0.3), 0],
      snare:   [0, 0, 0, 0, state.bpm < 115 ? 1 : 0, 0, 0, 0, state.bpm >= 115 ? 1 : 0, 0, 0, 0, state.bpm < 115 ? 1 : 0, 0, r(0.25), r(0.3)],
      hat:     Array.from({ length: 16 }, (_, i) => (i % 2 === 0 ? 1 : Math.random() < 0.2 ? 2 : r(0.45))),
      clap:    [0, 0, 0, 0, state.bpm < 115 ? 1 : 0, 0, 0, 0, state.bpm >= 115 ? 1 : 0, 0, 0, 0, state.bpm < 115 ? 1 : 0, 0, r(0.3), 0],
      bass808: [1, 0, 0, r(0.3), 0, 0, r(0.6), 0, 0, 0, r(0.65), 0, 0, r(0.35), r(0.55), r(0.2) ? 2 : 0],
      melody:  [1, 0, r(0.3), r(0.5), 0, 0, r(0.55), 0, r(0.5), 0, r(0.4), r(0.3), r(0.5), 0, r(0.45), 0]
    };
    renderBeatSection();
    notify('🎲 Generated fresh groove! Click any glowing pad to customize.');
  }

  function updatePlayButtonsUI() {
    const playBtn = hostEl.querySelector('#vst-play-btn');
    if (playBtn) {
      playBtn.textContent = isPlaying ? '⏹ Stop' : '▶ Play Mix';
      playBtn.className = `btn ${isPlaying ? 'btn-gold' : 'btn-primary'} btn-sm`;
    }
    const recBtn = hostEl.querySelector('#vst-rec-btn');
    if (recBtn) {
      recBtn.textContent = isRecording ? '⏹ Stop Recording' : isCountingIn ? '✕ Cancel Count-In' : '● REC RAP VOCALS';
      recBtn.classList.toggle('is-recording', isRecording || isCountingIn);
    }
    const nrCapBtn = hostEl.querySelector('#vst-capture-noise-btn');
    if (nrCapBtn) {
      nrCapBtn.disabled = isCapturingNoise || isRecording;
      nrCapBtn.textContent = isCapturingNoise ? '🤫 Listening (1.5s)...' : '🎙️ Capture Room Noise';
    }
    const expBtn = hostEl.querySelector('#vst-export-wav-btn');
    if (expBtn) expBtn.disabled = isExporting;
    const sendBtn = hostEl.querySelector('#vst-send-mv-btn');
    if (sendBtn) sendBtn.disabled = isExporting;
  }

  function renderBeatSection() {
    const panel = hostEl.querySelector('#vst-beat-panel');
    if (!panel) return;

    if (state.beatSource === 'upload') {
      panel.innerHTML = `
        <div class="vst-upload-beat-box">
          <div class="row between" style="gap:10px;flex-wrap:wrap;margin-bottom:8px;">
            <div>
              <strong>📂 Custom Instrumental Beat</strong>
              <div class="muted" style="font-size:0.78rem;">Upload any MP3, WAV, M4A or OGG beat — BPM & Beat Grid detect automatically!</div>
            </div>
            <label class="btn btn-gold btn-sm" style="cursor:pointer;">
              ⬆️ Choose Beat File
              <input type="file" id="vst-beat-file-input" accept="audio/*" style="display:none;" />
            </label>
          </div>
          ${state.customBeatBuffer ? `
            <div class="vst-beat-wave-wrap">
              <div class="row between" style="font-size:0.78rem;margin-bottom:4px;">
                <span>🎵 <strong>${esc(state.customBeatName)}</strong> (${state.customBeatBuffer.duration.toFixed(1)}s)</span>
                <span class="pill" style="background:rgba(52,211,153,0.22);color:#6ee7b7;">⚡ Auto-BPM: ${state.bpm} (${Math.round(state.customBeatConfidence * 100)}%)</span>
              </div>
              <canvas id="vst-custom-beat-wave" width="760" height="72" class="vst-wave-canvas"></canvas>
            </div>
          ` : `
            <div class="vst-drop-placeholder">Drop or upload your instrumental beat here — or switch to <strong>🥁 Beat Maker</strong> to build one right now!</div>
          `}
        </div>
      `;
      const waveCanvas = panel.querySelector('#vst-custom-beat-wave');
      if (waveCanvas && state.customBeatBuffer) {
        const wctx = waveCanvas.getContext('2d');
        drawAudioWaveform(wctx, state.customBeatBuffer, 0, 0, waveCanvas.width, waveCanvas.height, {
          color: '#38bdf8',
          bgColor: 'rgba(10, 12, 26, 0.85)'
        });
        // Draw crisp BPM bar lines right on the waveform!
        const barSec = getBeatSec() * 4;
        const dur = state.customBeatBuffer.duration;
        wctx.strokeStyle = 'rgba(253, 224, 71, 0.35)';
        wctx.lineWidth = 1;
        for (let t = state.customBeatFirstBeat; t < dur; t += barSec) {
          const x = (t / dur) * waveCanvas.width;
          wctx.beginPath(); wctx.moveTo(x, 0); wctx.lineTo(x, waveCanvas.height); wctx.stroke();
        }
      }
      panel.querySelector('#vst-beat-file-input')?.addEventListener('change', (ev) => {
        const f = ev.target.files?.[0];
        if (f) handleCustomBeatUpload(f);
      });
      return;
    }

    panel.innerHTML = `
      <div class="vst-preset-row">
        ${BEAT_PRESETS.map((p) => `
          <button type="button" class="btn ${p.id === state.presetId ? 'btn-gold' : 'btn-ghost'} btn-xs" data-vst-preset="${p.id}">
            ${esc(p.name)} <span class="muted">${p.bpm}</span>
          </button>
        `).join('')}
        <button type="button" class="btn btn-ghost btn-xs" id="vst-rand-beat">🎲 Random Groove</button>
        <button type="button" class="btn btn-ghost btn-xs" id="vst-clear-beat">🧹 Clear</button>
      </div>
      <div class="vst-seq-grid">
        <div class="vst-seq-header">
          <span class="vst-seq-label-col">Track</span>
          ${Array.from({ length: 16 }, (_, i) => `
            <span class="vst-step-num ${i % 4 === 0 ? 'is-downbeat' : ''}">${i % 4 === 0 ? `B${Math.floor(i / 4) + 1}` : '·'}</span>
          `).join('')}
        </div>
        ${BEAT_TRACK_DEFS.map((tr) => `
          <div class="vst-seq-row">
            <button type="button" class="vst-track-audition" data-audition-track="${tr.id}" title="Click to preview ${esc(tr.name)}">
              <span>${tr.icon}</span> <span>${esc(tr.name)}</span>
            </button>
            ${Array.from({ length: 16 }, (_, sIdx) => {
              const val = state.steps[tr.id]?.[sIdx] || 0;
              return `<button type="button" class="vst-step-btn ${val === 1 ? 'is-on' : val === 2 ? 'is-accent' : ''} ${sIdx % 4 === 0 ? 'is-beat-start' : ''} ${sIdx === currentVisualStep ? 'is-now' : ''}" data-track="${tr.id}" data-step="${sIdx}" style="--step-col:${tr.color};" title="${esc(tr.name)} Step ${sIdx + 1} (click to toggle${tr.id === 'hat' || tr.id === 'bass808' ? ' · 2nd click = Roll/Slide!' : ''})">${val === 2 ? '⚡' : ''}</button>`;
            }).join('')}
          </div>
        `).join('')}
      </div>
      <div class="row between" style="gap:10px;flex-wrap:wrap;margin-top:8px;font-size:0.76rem;">
        <div class="row" style="gap:12px;flex-wrap:wrap;">
          <label class="vst-inline-ctrl">Beat Vol <input type="range" id="vst-beat-vol" min="0" max="120" value="${Math.round(state.beatGain * 100)}" /></label>
          <label class="vst-inline-ctrl">Groove Swing <input type="range" id="vst-swing" min="0" max="26" value="${Math.round(state.swing * 100)}" /></label>
          <label class="vst-inline-ctrl"><input type="checkbox" id="vst-beat-mute" ${state.beatMuted ? 'checked' : ''} /> Mute Beat</label>
          <label class="vst-inline-ctrl"><input type="checkbox" id="vst-metro-on" ${state.metronomeOn ? 'checked' : ''} /> Metronome</label>
        </div>
        <span class="muted">Tip: Click Hi-Hat or 808 twice for ⚡ Trap Rolls &amp; Octave Slides!</span>
      </div>
    `;

    panel.querySelectorAll('[data-vst-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = BEAT_PRESETS.find((x) => x.id === btn.getAttribute('data-vst-preset'));
        if (!p) return;
        state.presetId = p.id;
        state.bpm = p.bpm;
        state.swing = p.swing;
        state.rootMidi = p.rootMidi;
        state.steps = cloneSteps(p.steps);
        const bpmInp = hostEl.querySelector('#vst-bpm-input');
        if (bpmInp) bpmInp.value = String(p.bpm);
        renderBeatSection();
        notify(`🥁 Loaded ${p.name} (${p.bpm} BPM)`);
      });
    });
    panel.querySelector('#vst-rand-beat')?.addEventListener('click', randomizeGroove);
    panel.querySelector('#vst-clear-beat')?.addEventListener('click', () => {
      for (const tr of BEAT_TRACK_DEFS) state.steps[tr.id] = new Array(16).fill(0);
      renderBeatSection();
      notify('🧹 Cleared beat grid.');
    });
    panel.querySelectorAll('[data-audition-track]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const trId = btn.getAttribute('data-audition-track');
        const tr = BEAT_TRACK_DEFS.find((x) => x.id === trId);
        const ctx = ensureAudioCtx();
        triggerBeatTrackSound(ctx, masterGainNode, trId, ctx.currentTime + 0.01, {
          presetId: state.presetId,
          stepIndex: 0,
          velocity: tr?.gain || 0.9,
          rootMidi: state.rootMidi,
          stepSec: getBeatSec() / 4
        });
      });
    });
    panel.querySelectorAll('.vst-step-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const trId = btn.getAttribute('data-track');
        const sIdx = Number(btn.getAttribute('data-step'));
        const cur = state.steps[trId][sIdx] || 0;
        const canAccent = trId === 'hat' || trId === 'bass808';
        const next = canAccent ? (cur + 1) % 3 : (cur ? 0 : 1);
        state.steps[trId][sIdx] = next;
        btn.classList.toggle('is-on', next === 1);
        btn.classList.toggle('is-accent', next === 2);
        btn.textContent = next === 2 ? '⚡' : '';
        if (next > 0 && !isPlaying) {
          const tr = BEAT_TRACK_DEFS.find((x) => x.id === trId);
          const ctx = ensureAudioCtx();
          triggerBeatTrackSound(ctx, masterGainNode, trId, ctx.currentTime + 0.01, {
            presetId: state.presetId,
            stepIndex: sIdx,
            velocity: (next === 2 ? 1.18 : 1.0) * (tr?.gain || 0.9),
            rootMidi: state.rootMidi,
            stepSec: getBeatSec() / 4
          });
        }
      });
    });
    panel.querySelector('#vst-beat-vol')?.addEventListener('input', (e) => {
      state.beatGain = Number(e.target.value) / 100;
    });
    panel.querySelector('#vst-swing')?.addEventListener('input', (e) => {
      state.swing = Number(e.target.value) / 100;
    });
    panel.querySelector('#vst-beat-mute')?.addEventListener('change', (e) => {
      state.beatMuted = e.target.checked;
    });
    panel.querySelector('#vst-metro-on')?.addEventListener('change', (e) => {
      state.metronomeOn = e.target.checked;
    });
  }

  function renderVocalTakesSection() {
    const listEl = hostEl.querySelector('#vst-takes-list');
    if (!listEl) return;

    const nrProfileTag = hostEl.querySelector('#vst-nr-profile-tag');
    if (nrProfileTag) nrProfileTag.textContent = state.customNoiseLabel;

    if (!state.takes.length) {
      listEl.innerHTML = `
        <div class="vst-empty-takes">
          <div style="font-size:1.5rem;margin-bottom:4px;">🎙️✨</div>
          <strong>No rap vocal takes yet!</strong>
          <p class="muted" style="margin:4px 0 0;font-size:0.8rem;">
            Put on headphones, click <strong style="color:#fb7185;">● REC RAP VOCALS</strong> above (4-beat count-in starts automatically!), and spit your bars — we’ll auto-sync timing, clean room noise, and balance your loudness automatically!
          </p>
        </div>
      `;
      return;
    }

    listEl.innerHTML = state.takes.map((tk) => `
      <div class="vst-take-card ${tk.muted ? 'is-muted' : ''}" data-take-id="${esc(tk.id)}">
        <div class="vst-take-top">
          <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center;">
            <input type="text" class="vst-take-name-inp" data-take-rename="${esc(tk.id)}" value="${esc(tk.name)}" />
            <span class="pill" style="background:rgba(52,211,153,0.18);color:#6ee7b7;font-size:0.7rem;">🔇 -${tk.nrReducedDb} dB NR</span>
            <span class="pill" style="background:rgba(56,189,248,0.18);color:#bae6fd;font-size:0.7rem;">🔊 ${tk.lufs} LUFS</span>
            <span class="muted" style="font-size:0.72rem;">${esc(tk.syncNote)} · Start ${tk.startSec.toFixed(2)}s</span>
          </div>
          <div class="row" style="gap:4px;flex-wrap:wrap;">
            <button type="button" class="btn btn-gold btn-xs" data-take-autosync="${esc(tk.id)}" title="Detect first rap transient and snap tightly to the beat grid!">⚡ Auto-Sync</button>
            <button type="button" class="btn btn-ghost btn-xs" data-take-nudge="${esc(tk.id)}:-0.015" title="Nudge vocal 15ms earlier">◀ -15ms</button>
            <button type="button" class="btn btn-ghost btn-xs" data-take-nudge="${esc(tk.id)}:0.015" title="Nudge vocal 15ms later">+15ms ▶</button>
            <button type="button" class="btn ${tk.muted ? 'btn-primary' : 'btn-ghost'} btn-xs" data-take-mute="${esc(tk.id)}">${tk.muted ? '🔇 Muted' : 'M'}</button>
            <button type="button" class="btn ${tk.solo ? 'btn-gold' : 'btn-ghost'} btn-xs" data-take-solo="${esc(tk.id)}">S</button>
            <button type="button" class="btn btn-ghost btn-xs" data-take-del="${esc(tk.id)}" title="Delete take">🗑️</button>
          </div>
        </div>
        <div class="vst-take-mid">
          <canvas class="vst-take-wave" data-take-wave="${esc(tk.id)}" width="620" height="52"></canvas>
          <div class="vst-take-side-ctrls">
            <label class="vst-inline-ctrl" style="font-size:0.72rem;">Vol
              <input type="range" min="0" max="160" value="${Math.round((tk.gain ?? 1) * 100)}" data-take-vol="${esc(tk.id)}" />
            </label>
            <select class="vst-mini-select" data-take-fx="${esc(tk.id)}">
              ${VOCAL_FX_PRESETS.map((p) => `<option value="${p.id}" ${p.id === tk.fxPresetId ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}
            </select>
          </div>
        </div>
      </div>
    `).join('');

    // Draw real cleaned vocal waveforms!
    state.takes.forEach((tk) => {
      const c = listEl.querySelector(`[data-take-wave="${tk.id}"]`);
      if (c && tk.cleanBuffer) {
        drawAudioWaveform(c.getContext('2d'), tk.cleanBuffer, 0, 0, c.width, c.height, {
          color: tk.muted ? '#64748b' : '#fb7185',
          bgColor: 'rgba(10, 8, 22, 0.84)'
        });
      }
    });

    listEl.querySelectorAll('[data-take-rename]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const tk = state.takes.find((x) => x.id === inp.getAttribute('data-take-rename'));
        if (tk) tk.name = inp.value.trim() || tk.name;
      });
    });
    listEl.querySelectorAll('[data-take-autosync]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tk = state.takes.find((x) => x.id === btn.getAttribute('data-take-autosync'));
        if (!tk || !tk.cleanBuffer) return;
        const res = computeAutoSyncOffsetSec(tk.cleanBuffer, tk.startSec, state.bpm, 2);
        tk.startSec = res.newStartSec;
        tk.syncNote = `⚡ Snapped ${res.deltaMs >= 0 ? '+' : ''}${res.deltaMs}ms to ${state.bpm} BPM`;
        renderVocalTakesSection();
        notify(`⚡ Auto-Synced "${tk.name}" (${res.deltaMs >= 0 ? '+' : ''}${res.deltaMs}ms to beat)!`);
      });
    });
    listEl.querySelectorAll('[data-take-nudge]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [id, dStr] = btn.getAttribute('data-take-nudge').split(':');
        const tk = state.takes.find((x) => x.id === id);
        if (!tk) return;
        tk.startSec = Math.max(0, Number((tk.startSec + Number(dStr)).toFixed(4)));
        tk.syncNote = `Nudged → ${tk.startSec.toFixed(3)}s`;
        renderVocalTakesSection();
      });
    });
    listEl.querySelectorAll('[data-take-mute]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tk = state.takes.find((x) => x.id === btn.getAttribute('data-take-mute'));
        if (tk) { tk.muted = !tk.muted; renderVocalTakesSection(); }
      });
    });
    listEl.querySelectorAll('[data-take-solo]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tk = state.takes.find((x) => x.id === btn.getAttribute('data-take-solo'));
        if (tk) { tk.solo = !tk.solo; renderVocalTakesSection(); }
      });
    });
    listEl.querySelectorAll('[data-take-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-take-del');
        state.takes = state.takes.filter((x) => x.id !== id);
        renderVocalTakesSection();
        notify('🗑️ Deleted vocal take.');
      });
    });
    listEl.querySelectorAll('[data-take-vol]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const tk = state.takes.find((x) => x.id === inp.getAttribute('data-take-vol'));
        if (tk) tk.gain = Number(inp.value) / 100;
      });
    });
    listEl.querySelectorAll('[data-take-fx]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const tk = state.takes.find((x) => x.id === sel.getAttribute('data-take-fx'));
        if (tk) tk.fxPresetId = sel.value;
      });
    });
  }

  function renderDynamicPanels() {
    renderBeatSection();
    renderVocalTakesSection();
    updatePlayButtonsUI();
    const repEl = hostEl.querySelector('#vst-master-badge');
    if (repEl && state.lastMasterReport) {
      repEl.textContent = `Master: ${state.lastMasterReport.after.lufs} LUFS · Peak ${state.lastMasterReport.after.peakDb} dB`;
    }
  }

  // Real-time 60fps Stereo Master & Mic Level VU Meter!
  function startVuMeterLoop() {
    const dataArr = new Uint8Array(256);
    const micArr = new Uint8Array(128);
    const drawVu = () => {
      if (destroyed) return;
      vuRaf = requestAnimationFrame(drawVu);
      const vuFill = hostEl.querySelector('#vst-vu-fill');
      const vuDb = hostEl.querySelector('#vst-vu-db');
      const micFill = hostEl.querySelector('#vst-mic-vu-fill');

      if (masterAnalyser && (isPlaying || isRecording) && vuFill) {
        masterAnalyser.getByteTimeDomainData(dataArr);
        let sumSq = 0;
        let peak = 0;
        for (let i = 0; i < dataArr.length; i++) {
          const v = (dataArr[i] - 128) / 128;
          sumSq += v * v;
          if (Math.abs(v) > peak) peak = Math.abs(v);
        }
        const rms = Math.sqrt(sumSq / dataArr.length);
        const pct = Math.min(100, Math.round(Math.pow(rms * 2.8, 0.72) * 100));
        vuFill.style.width = `${pct}%`;
        vuFill.classList.toggle('is-hot', peak > 0.92);
        const lufsEst = Math.max(-48, 20 * Math.log10(Math.max(1e-4, rms)) - 0.7);
        if (vuDb) vuDb.textContent = `${lufsEst.toFixed(1)} LUFS`;
      } else if (vuFill) {
        vuFill.style.width = '4%';
        if (vuDb) vuDb.textContent = `${state.targetLufs} LUFS Target`;
      }

      if (liveMicAnalyser && micFill) {
        liveMicAnalyser.getByteTimeDomainData(micArr);
        let maxV = 0;
        for (let i = 0; i < micArr.length; i++) {
          const a = Math.abs((micArr[i] - 128) / 128);
          if (a > maxV) maxV = a;
        }
        micFill.style.width = `${Math.min(100, Math.round(maxV * 140))}%`;
      }
    };
    vuRaf = requestAnimationFrame(drawVu);
  }

  // Mount Complete Easy-to-Use Rap & Beat Studio Layout
  hostEl.innerHTML = `
    <div class="vst-shell">
      <!-- Top Transport & Auto-Loudness Console -->
      <div class="vst-transport-bar">
        <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center;">
          <button type="button" id="vst-play-btn" class="btn btn-primary btn-sm">▶ Play Mix</button>
          <button type="button" id="vst-rec-btn" class="btn vst-rec-btn btn-sm">● REC RAP VOCALS</button>
          <div class="vst-bpm-pill">
            <span>BPM</span>
            <button type="button" class="vst-bpm-step" id="vst-bpm-dn">−</button>
            <input type="number" id="vst-bpm-input" min="65" max="185" value="${state.bpm}" />
            <button type="button" class="vst-bpm-step" id="vst-bpm-up">+</button>
            <button type="button" class="btn btn-ghost btn-xs" id="vst-tap-bpm" title="Tap rhythmically to set BPM!">👆 Tap</button>
          </div>
          <select id="vst-bars-sel" class="vst-mini-select" title="Beat Loop Length">
            <option value="4" ${state.bars === 4 ? 'selected' : ''}>4 Bars</option>
            <option value="8" ${state.bars === 8 ? 'selected' : ''}>8 Bars</option>
            <option value="16" ${state.bars === 16 ? 'selected' : ''}>16 Bars</option>
          </select>
        </div>

        <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center;">
          <div class="vst-vu-box" title="Live Loudness & Auto-Master Ceiling Meter">
            <div class="vst-vu-track"><div id="vst-vu-fill" class="vst-vu-fill"></div></div>
            <span id="vst-vu-db" class="vst-vu-text">${state.targetLufs} LUFS Target</span>
          </div>
          <button type="button" id="vst-export-wav-btn" class="btn btn-ghost btn-sm">💾 Export .WAV</button>
          <button type="button" id="vst-send-mv-btn" class="btn btn-gold btn-sm">🎬 Send to Music Video →</button>
        </div>
      </div>

      <div id="vst-countin-banner" class="vst-countin-banner hidden"></div>
      <div id="vst-status-bar" class="vst-status-bar">${esc(state.statusMsg)}</div>

      <!-- Section 1: Beat Source (Easy Beat Maker OR Upload Your Beat) -->
      <section class="vst-panel">
        <div class="row between" style="gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn btn-gold btn-xs" id="vst-tab-seq">🥁 Make Your Own Beat</button>
            <button type="button" class="btn btn-ghost btn-xs" id="vst-tab-upload">📂 Upload Beat (Auto-BPM)</button>
          </div>
          <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center;font-size:0.76rem;">
            <label class="vst-inline-ctrl"><input type="checkbox" id="vst-auto-master" checked /> ⚡ Auto-Master Loudness</label>
            <select id="vst-lufs-mode" class="vst-mini-select">
              <option value="-13.5" selected>Streaming (-14 LUFS)</option>
              <option value="-11.0">Club Banger (-11 LUFS)</option>
              <option value="-16.0">Warm Dynamic (-16 LUFS)</option>
            </select>
            <span id="vst-master-badge" class="muted">True-Peak Limiter ON</span>
          </div>
        </div>
        <div id="vst-beat-panel"></div>
      </section>

      <!-- Section 2: Rap Vocal Booth + Real Noise Reduction + Auto-Sync -->
      <section class="vst-panel">
        <div class="row between" style="gap:8px;flex-wrap:wrap;margin-bottom:10px;">
          <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap;">
            <strong>🎙️ Rap Vocal Booth &amp; Auto-Cleaner</strong>
            <span id="vst-nr-profile-tag" class="pill" style="font-size:0.7rem;background:rgba(192,132,252,0.18);color:#e9d5ff;">${esc(state.customNoiseLabel)}</span>
            <div class="vst-mic-meter" title="Live Microphone Input Level"><span>MIC</span><div class="vst-mic-track"><div id="vst-mic-vu-fill" class="vst-mic-fill"></div></div></div>
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <button type="button" id="vst-capture-noise-btn" class="btn btn-ghost btn-xs" title="Record 1.5s of quiet room hiss for surgical spectral subtraction">🎙️ Capture Room Noise</button>
            <button type="button" id="vst-redenoise-all-btn" class="btn btn-ghost btn-xs">🔇 Re-Clean All Takes</button>
            <label class="btn btn-ghost btn-xs" style="cursor:pointer;">
              ⬆️ Import Vocal
              <input type="file" id="vst-vocal-file-input" accept="audio/*" style="display:none;" />
            </label>
          </div>
        </div>

        <div class="vst-vocal-controls-grid">
          <label class="vst-ctrl-card">
            <span>🎙️ Rap Vocal Tone</span>
            <select id="vst-vocal-fx-sel" class="vst-mini-select">
              ${VOCAL_FX_PRESETS.map((p) => `<option value="${p.id}" ${p.id === state.vocalFxPresetId ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}
            </select>
          </label>
          <label class="vst-ctrl-card">
            <span>🔇 Spectral Noise Reduction: <strong id="vst-nr-val">${Math.round(state.nrStrength * 100)}%</strong></span>
            <input type="range" id="vst-nr-slider" min="0" max="100" value="${Math.round(state.nrStrength * 100)}" />
          </label>
          <label class="vst-ctrl-card">
            <span>🚪 Breath / Room Gate: <strong id="vst-gate-val">${Math.round(state.gateAmount * 100)}%</strong></span>
            <input type="range" id="vst-gate-slider" min="0" max="100" value="${Math.round(state.gateAmount * 100)}" />
          </label>
          <label class="vst-ctrl-card">
            <span>⚡ Auto-Sync &amp; Mic Latency (<strong id="vst-lat-val">${state.latencyOffsetMs}ms</strong>)</span>
            <div class="row" style="gap:6px;align-items:center;">
              <input type="checkbox" id="vst-autosync-chk" ${state.autoSyncOnRecord ? 'checked' : ''} title="Snap vocal onset to beat automatically!" />
              <input type="range" id="vst-lat-slider" min="0" max="220" value="${state.latencyOffsetMs}" style="flex:1;" />
            </div>
          </label>
          <label class="vst-ctrl-card">
            <span>🔊 Vocal Pocket &amp; Loudness</span>
            <div class="row" style="gap:8px;font-size:0.74rem;align-items:center;">
              <input type="checkbox" id="vst-duck-chk" ${state.autoDuckBeat ? 'checked' : ''} />
              <span>Carve Beat Space for Rap</span>
            </div>
          </label>
        </div>

        <div id="vst-takes-list" class="vst-takes-list"></div>
      </section>
    </div>
  `;

  // Wire Top Controls
  hostEl.querySelector('#vst-play-btn')?.addEventListener('click', () => {
    if (isPlaying) stopPlaybackNodes();
    else startPlayback({ forRecording: false });
  });
  hostEl.querySelector('#vst-rec-btn')?.addEventListener('click', toggleRapRecording);
  hostEl.querySelector('#vst-bpm-dn')?.addEventListener('click', () => {
    state.bpm = Math.max(65, state.bpm - 1);
    hostEl.querySelector('#vst-bpm-input').value = String(state.bpm);
  });
  hostEl.querySelector('#vst-bpm-up')?.addEventListener('click', () => {
    state.bpm = Math.min(185, state.bpm + 1);
    hostEl.querySelector('#vst-bpm-input').value = String(state.bpm);
  });
  hostEl.querySelector('#vst-bpm-input')?.addEventListener('change', (e) => {
    state.bpm = Math.max(65, Math.min(185, Number(e.target.value) || 120));
    e.target.value = String(state.bpm);
  });
  hostEl.querySelector('#vst-tap-bpm')?.addEventListener('click', handleTapTempo);
  hostEl.querySelector('#vst-bars-sel')?.addEventListener('change', (e) => {
    state.bars = Number(e.target.value) || 8;
  });

  hostEl.querySelector('#vst-tab-seq')?.addEventListener('click', () => {
    state.beatSource = 'sequencer';
    hostEl.querySelector('#vst-tab-seq').className = 'btn btn-gold btn-xs';
    hostEl.querySelector('#vst-tab-upload').className = 'btn btn-ghost btn-xs';
    renderBeatSection();
  });
  hostEl.querySelector('#vst-tab-upload')?.addEventListener('click', () => {
    state.beatSource = 'upload';
    hostEl.querySelector('#vst-tab-upload').className = 'btn btn-gold btn-xs';
    hostEl.querySelector('#vst-tab-seq').className = 'btn btn-ghost btn-xs';
    renderBeatSection();
  });

  hostEl.querySelector('#vst-auto-master')?.addEventListener('change', (e) => {
    state.autoMaster = e.target.checked;
  });
  hostEl.querySelector('#vst-lufs-mode')?.addEventListener('change', (e) => {
    state.targetLufs = Number(e.target.value) || -13.5;
  });
  hostEl.querySelector('#vst-vocal-fx-sel')?.addEventListener('change', (e) => {
    state.vocalFxPresetId = e.target.value;
    state.takes.forEach((tk) => { tk.fxPresetId = state.vocalFxPresetId; });
    renderVocalTakesSection();
  });
  hostEl.querySelector('#vst-nr-slider')?.addEventListener('input', (e) => {
    state.nrStrength = Number(e.target.value) / 100;
    const lbl = hostEl.querySelector('#vst-nr-val');
    if (lbl) lbl.textContent = `${e.target.value}%`;
  });
  hostEl.querySelector('#vst-gate-slider')?.addEventListener('input', (e) => {
    state.gateAmount = Number(e.target.value) / 100;
    const lbl = hostEl.querySelector('#vst-gate-val');
    if (lbl) lbl.textContent = `${e.target.value}%`;
  });
  hostEl.querySelector('#vst-lat-slider')?.addEventListener('input', (e) => {
    state.latencyOffsetMs = Number(e.target.value);
    const lbl = hostEl.querySelector('#vst-lat-val');
    if (lbl) lbl.textContent = `${e.target.value}ms`;
  });
  hostEl.querySelector('#vst-autosync-chk')?.addEventListener('change', (e) => {
    state.autoSyncOnRecord = e.target.checked;
  });
  hostEl.querySelector('#vst-duck-chk')?.addEventListener('change', (e) => {
    state.autoDuckBeat = e.target.checked;
  });
  hostEl.querySelector('#vst-capture-noise-btn')?.addEventListener('click', captureRoomNoiseProfile);
  hostEl.querySelector('#vst-redenoise-all-btn')?.addEventListener('click', () => {
    if (!state.takes.length) { notify('Record or import a vocal take first!'); return; }
    reprocessAllTakesNoiseReduction();
    renderVocalTakesSection();
    notify(`🔇 Re-cleaned all ${state.takes.length} take(s) at ${Math.round(state.nrStrength * 100)}% Noise Reduction!`);
  });
  hostEl.querySelector('#vst-vocal-file-input')?.addEventListener('change', (ev) => {
    const f = ev.target.files?.[0];
    if (f) handleVocalFileUpload(f);
  });
  hostEl.querySelector('#vst-export-wav-btn')?.addEventListener('click', () => renderAndExportMaster({ sendToVideo: false }));
  hostEl.querySelector('#vst-send-mv-btn')?.addEventListener('click', () => renderAndExportMaster({ sendToVideo: true }));

  renderDynamicPanels();
  startVuMeterLoop();

  return {
    stopAll() {
      stopPlaybackNodes();
      if (isRecording) stopRapRecording();
    },
    destroy() {
      destroyed = true;
      stopPlaybackNodes();
      if (vuRaf) cancelAnimationFrame(vuRaf);
      if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        try { mediaRecorder.stop(); } catch {}
      }
      if (micStream) {
        micStream.getTracks().forEach((tr) => tr.stop());
        micStream = null;
      }
      if (audioCtx && audioCtx.state !== 'closed') {
        try { audioCtx.close(); } catch {}
      }
      audioCtx = null;
    }
  };
}
