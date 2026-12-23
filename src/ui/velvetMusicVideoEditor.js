// Velvet & Spotlight — 🎬🎵 VELVET BPM MUSIC VIDEO EDITOR
// Ultra-easy Beat-Synced Music Video Editor:
//   • Upload any song (Auto-BPM Detection + Tap Tempo + Downbeat Offset) OR receive your Mastered Rap Track in 1 click!
//   • Upload Video Clips & Photos + 6 Built-In Beat-Reactive Studio Scenes!
//   • One-Click "⚡ Auto-Cut to BPM" (1, 2, 4, or 8 Beats per cut) + Transitions (Flash, Zoom Whip, Glitch, Crossfade, Hard Cut)
//   • Real Beat Pump Zoom, Bass Flash, Color Grades, Audio Visualizer & Bar-Locked Kinetic Rap Captions!
//   • Real Direct Video Export (.WebM with synchronized Canvas video + Web Audio soundtrack!)

import {
  BEAT_PRESETS,
  detectBpmFromAudioBuffer,
  drawAudioWaveform,
  renderFullStudioMixdown
} from '../engine/velvetAudioStudioEngine.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const ASPECT_RATIOS = {
  '16:9': { label: '📺 16:9 YouTube', w: 960, h: 540 },
  '9:16': { label: '📱 9:16 TikTok / Reels', w: 432, h: 768 },
  '1:1':  { label: '⬜ 1:1 Square', w: 600, h: 600 }
};

const COLOR_GRADES = [
  { id: 'cinema', name: '🎬 Clean Cinema', filter: 'contrast(1.08) saturate(1.12)' },
  { id: 'trap_neon', name: '💜 Dark Trap Neon', filter: 'contrast(1.22) saturate(1.42) hue-rotate(-10deg)' },
  { id: 'gold_lux', name: '👑 Golden Luxury', filter: 'contrast(1.14) saturate(1.2) sepia(0.24)' },
  { id: 'vhs_90s', name: '📼 90s VHS Tape', filter: 'contrast(1.16) saturate(1.28) sepia(0.16) brightness(0.96)' },
  { id: 'bw_drill', name: '🖤 Gritty B&W Drill', filter: 'grayscale(1) contrast(1.42) brightness(1.04)' },
  { id: 'kawaii_pink', name: '🌸 Dreamy Pink Glow', filter: 'contrast(1.05) saturate(1.38) hue-rotate(14deg) brightness(1.06)' }
];

const TRANSITIONS = [
  { id: 'flash', name: '⚡ Beat Flash' },
  { id: 'zoom', name: '🎥 Zoom Whip' },
  { id: 'glitch', name: '📟 Glitch Slice' },
  { id: 'fade', name: '🌫️ Smooth Fade' },
  { id: 'cut', name: '✂️ Hard Cut' }
];

const STUDIO_VISUAL_CLIPS = [
  { id: 'scene_tunnel', kind: 'scene', sceneType: 'tunnel', name: '🌃 Neon Trap Tunnel', color: '#a855f7' },
  { id: 'scene_spotlight', kind: 'scene', sceneType: 'spotlight', name: '💎 Gold Spotlight', color: '#f59e0b' },
  { id: 'scene_lasers', kind: 'scene', sceneType: 'lasers', name: '🔥 Crimson Lasers', color: '#fb7185' },
  { id: 'scene_vhs', kind: 'scene', sceneType: 'vhs', name: '📼 90s VHS Palms', color: '#ec4899' },
  { id: 'scene_vinyl', kind: 'scene', sceneType: 'vinyl', name: '💿 Chrome Vinyl', color: '#38bdf8' },
  { id: 'scene_kawaii', kind: 'scene', sceneType: 'kawaii', name: '💖 Starlight Club', color: '#34d399' }
];

export function mountVelvetMusicVideoEditor(hostEl, { onStatusToast = null } = {}) {
  let audioCtx = null;
  let audioSource = null;
  let analyser = null;
  let gainNode = null;
  let exportDest = null;

  let isPlaying = false;
  let isExporting = false;
  let playStartCtxTime = 0;
  let playOffsetSec = 0;
  let currentSec = 0;
  let rafId = null;
  let exportRecorder = null;
  let exportChunks = [];
  let tapTimes = [];
  let destroyed = false;
  const objectUrls = [];

  const freqBins = new Uint8Array(128);

  const state = {
    trackTitle: 'No Song Loaded Yet (Click Load Demo or Upload!)',
    audioBuffer: null,
    bpm: 140,
    firstBeatSec: 0,
    bpmConfidence: 0,
    aspectKey: '16:9',
    cutEveryBeats: 4, // 1, 2, 4, or 8 beats per auto-cut!
    defaultTransition: 'flash',
    colorGrade: 'trap_neon',
    visualizerMode: 'bars', // 'bars' | 'ring' | 'wave' | 'off'
    beatZoomAmount: 0.72,
    bassFlashAmount: 0.58,
    statusMsg: 'Upload your song (or send your rap track from Audio Studio!), add videos/photos, and hit ⚡ Auto-Cut to BPM!',

    // Media Bin (Uploaded videos/photos + Built-in Studio Scenes)
    mediaPool: STUDIO_VISUAL_CLIPS.map((c) => ({ ...c })),
    // Beat-locked Timeline Sequence: [{ uid, mediaId, beats, transition }]
    timeline: [
      { uid: 'tl_1', mediaId: 'scene_tunnel', beats: 4, transition: 'flash' },
      { uid: 'tl_2', mediaId: 'scene_spotlight', beats: 4, transition: 'zoom' },
      { uid: 'tl_3', mediaId: 'scene_lasers', beats: 4, transition: 'glitch' },
      { uid: 'tl_4', mediaId: 'scene_vhs', beats: 4, transition: 'flash' },
      { uid: 'tl_5', mediaId: 'scene_vinyl', beats: 4, transition: 'zoom' },
      { uid: 'tl_6', mediaId: 'scene_kawaii', beats: 4, transition: 'fade' }
    ],
    selectedTlUid: null,

    // Bar-Locked Kinetic Rap Captions: [{ id, bar, durationBars, text }]
    captions: [
      { id: 'cap_1', bar: 1, durationBars: 2, text: 'VELVET STUDIO' },
      { id: 'cap_2', bar: 3, durationBars: 2, text: 'LOCKED TO THE BPM 🔥' }
    ]
  };

  function notify(msg) {
    state.statusMsg = msg;
    const el = hostEl.querySelector('#mv-status-bar');
    if (el) el.textContent = msg;
    if (typeof onStatusToast === 'function') onStatusToast(msg);
  }

  function ensureAudioCtx() {
    if (!audioCtx || audioCtx.state === 'closed') {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
      gainNode = audioCtx.createGain();
      gainNode.gain.value = 0.96;
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.74;
      exportDest = audioCtx.createMediaStreamDestination();
      gainNode.connect(analyser);
      analyser.connect(audioCtx.destination);
      analyser.connect(exportDest);
    }
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function getBeatSec() {
    return 60 / Math.max(60, Math.min(185, state.bpm || 120));
  }

  function getSongDurationSec() {
    if (state.audioBuffer) return Math.max(4, state.audioBuffer.duration);
    const totalBeats = state.timeline.reduce((acc, item) => acc + (item.beats || 4), 0);
    return Math.max(8, totalBeats * getBeatSec());
  }

  function getClipSchedule() {
    const beatSec = getBeatSec();
    let t = Math.max(0, state.firstBeatSec || 0);
    const schedule = [];
    for (const item of state.timeline) {
      const dur = Math.max(0.2, (item.beats || 4) * beatSec);
      const media = state.mediaPool.find((m) => m.id === item.mediaId) || state.mediaPool[0];
      schedule.push({
        ...item,
        media,
        startSec: t,
        endSec: t + dur,
        durSec: dur
      });
      t += dur;
    }
    return schedule;
  }

  function autoCutTimelineToBpm({ preferUserMedia = true } = {}) {
    const beatSec = getBeatSec();
    const songDur = getSongDurationSec();
    const cutBeats = Math.max(1, Number(state.cutEveryBeats) || 4);
    const totalNeededBeats = Math.max(cutBeats * 2, Math.ceil((songDur - (state.firstBeatSec || 0)) / beatSec));
    const userClips = state.mediaPool.filter((m) => m.kind === 'video' || m.kind === 'image');
    const sourcePool = preferUserMedia && userClips.length > 0 ? userClips : state.mediaPool;
    if (!sourcePool.length) return;

    const transCycle = state.defaultTransition === 'auto'
      ? ['flash', 'zoom', 'glitch', 'cut', 'fade']
      : [state.defaultTransition];

    const next = [];
    let beatsFilled = 0;
    let idx = 0;
    while (beatsFilled < totalNeededBeats && idx < 160) {
      const clip = sourcePool[idx % sourcePool.length];
      const rem = totalNeededBeats - beatsFilled;
      const b = Math.min(cutBeats, Math.max(1, rem));
      next.push({
        uid: `tl_${Date.now()}_${idx}`,
        mediaId: clip.id,
        beats: b,
        transition: transCycle[idx % transCycle.length]
      });
      beatsFilled += b;
      idx += 1;
    }
    state.timeline = next;
    state.selectedTlUid = next[0]?.uid || null;
    renderTimelineStrip();
    notify(`⚡ Auto-Cut ${next.length} clips locked every ${cutBeats} beat(s) at ${state.bpm} BPM!`);
  }

  function stopPlayback() {
    if (audioSource) {
      try { audioSource.stop(); } catch {}
      try { audioSource.disconnect(); } catch {}
      audioSource = null;
    }
    state.mediaPool.forEach((m) => {
      if (m.kind === 'video' && m.videoEl) {
        try { m.videoEl.pause(); } catch {}
      }
    });
    isPlaying = false;
    updateTransportUI();
  }

  function startPlayback(fromSec = currentSec) {
    const ctx = ensureAudioCtx();
    stopPlayback();
    const dur = getSongDurationSec();
    playOffsetSec = fromSec >= dur - 0.15 ? 0 : Math.max(0, fromSec);
    currentSec = playOffsetSec;
    playStartCtxTime = ctx.currentTime;
    isPlaying = true;

    if (state.audioBuffer) {
      audioSource = ctx.createBufferSource();
      audioSource.buffer = state.audioBuffer;
      audioSource.connect(gainNode);
      audioSource.start(ctx.currentTime, playOffsetSec);
      audioSource.onended = () => {
        if (isExporting) {
          finishVideoExport();
        } else if (isPlaying && !destroyed) {
          stopPlayback();
          currentSec = 0;
        }
      };
    }
    updateTransportUI();
  }

  function updateTransportUI() {
    const pBtn = hostEl.querySelector('#mv-play-btn');
    if (pBtn) {
      pBtn.textContent = isPlaying ? '⏸ Pause' : '▶ Play Preview';
      pBtn.className = `btn ${isPlaying ? 'btn-gold' : 'btn-primary'} btn-sm`;
    }
    const expBtn = hostEl.querySelector('#mv-export-btn');
    if (expBtn) {
      expBtn.disabled = isExporting;
      expBtn.textContent = isExporting ? '🎬 Recording Export...' : '💾 Export Video (.WebM)';
    }
  }

  async function loadSongFile(file) {
    if (!file) return;
    try {
      const ctx = ensureAudioCtx();
      notify(`🎵 Decoding "${file.name}" & auto-detecting BPM...`);
      const ab = await file.arrayBuffer();
      const decoded = await ctx.decodeAudioData(ab.slice(0));
      const bpmRes = detectBpmFromAudioBuffer(decoded);
      loadAudioBufferTrack({
        title: file.name.replace(/\.[^.]+$/, ''),
        bpm: bpmRes.bpm,
        firstBeatSec: bpmRes.firstBeatSec,
        confidence: bpmRes.confidence,
        audioBuffer: decoded
      });
    } catch (err) {
      notify(`Could not decode song: ${err.message}`);
    }
  }

  function loadAudioBufferTrack({ title, bpm, firstBeatSec = 0, confidence = 1, audioBuffer }) {
    stopPlayback();
    state.trackTitle = title || 'Velvet Studio Track';
    state.audioBuffer = audioBuffer;
    state.bpm = Math.max(65, Math.min(185, Math.round(bpm || 120)));
    state.firstBeatSec = firstBeatSec || 0;
    state.bpmConfidence = confidence;
    currentSec = 0;

    const bpmInp = hostEl.querySelector('#mv-bpm-input');
    if (bpmInp) bpmInp.value = String(state.bpm);
    const offInp = hostEl.querySelector('#mv-offset-input');
    if (offInp) offInp.value = String(Math.round(state.firstBeatSec * 1000));
    const titleEl = hostEl.querySelector('#mv-track-title');
    if (titleEl) titleEl.textContent = `🎵 ${state.trackTitle} (${audioBuffer.duration.toFixed(1)}s)`;

    autoCutTimelineToBpm({ preferUserMedia: true });
    drawTimelineWaveform();
    notify(`✅ Loaded "${state.trackTitle}" · ${state.bpm} BPM locked & timeline auto-cut!`);
  }

  async function loadInstantDemoTrack() {
    try {
      notify('🔥 Generating instant 140 BPM Dark Trap demo beat...');
      const p = BEAT_PRESETS[0];
      const res = await renderFullStudioMixdown({
        bpm: p.bpm,
        bars: 8,
        swing: p.swing,
        presetId: p.id,
        rootMidi: p.rootMidi,
        steps: p.steps,
        autoMaster: true,
        targetLufs: -13.0
      });
      loadAudioBufferTrack({
        title: 'Velvet Demo Trap Beat',
        bpm: p.bpm,
        firstBeatSec: 0,
        confidence: 1,
        audioBuffer: res.buffer
      });
    } catch (err) {
      notify(`Demo beat failed: ${err.message}`);
    }
  }

  async function handleMediaUpload(fileList) {
    if (!fileList || !fileList.length) return;
    let added = 0;
    for (const file of Array.from(fileList)) {
      const url = URL.createObjectURL(file);
      objectUrls.push(url);
      if (file.type.startsWith('video/')) {
        const videoEl = document.createElement('video');
        videoEl.src = url;
        videoEl.muted = true;
        videoEl.loop = true;
        videoEl.playsInline = true;
        videoEl.preload = 'auto';
        videoEl.load();
        state.mediaPool.unshift({
          id: `vid_${Date.now()}_${added}`,
          kind: 'video',
          name: `🎥 ${file.name.replace(/\.[^.]+$/, '').slice(0, 18)}`,
          url,
          videoEl,
          color: '#fb7185'
        });
        added += 1;
      } else if (file.type.startsWith('image/')) {
        const imgEl = new Image();
        imgEl.src = url;
        state.mediaPool.unshift({
          id: `img_${Date.now()}_${added}`,
          kind: 'image',
          name: `🖼️ ${file.name.replace(/\.[^.]+$/, '').slice(0, 18)}`,
          url,
          imgEl,
          color: '#38bdf8'
        });
        added += 1;
      }
    }
    if (added > 0) {
      renderMediaBin();
      autoCutTimelineToBpm({ preferUserMedia: true });
      notify(`✅ Added ${added} clip(s) & auto-synced them to ${state.bpm} BPM!`);
    }
  }

  // =========================================================================
  // BEAT-REACTIVE BUILT-IN STUDIO VISUAL SCENES & CANVAS COMPOSITOR!
  // =========================================================================
  function drawBuiltInScene(ctx, sceneType, W, H, t, beatPhase, bassEnergy) {
    const pulse = Math.pow(1 - beatPhase, 2.2);
    const kick = Math.min(1, pulse * 0.65 + bassEnergy * 0.65);

    if (sceneType === 'tunnel') {
      const bg = ctx.createRadialGradient(W * 0.5, H * 0.5, 20, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
      bg.addColorStop(0, `rgba(168, 85, 247, ${(0.38 + kick * 0.35).toFixed(2)})`);
      bg.addColorStop(0.5, '#130826');
      bg.addColorStop(1, '#04020a');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.translate(W * 0.5, H * 0.5);
      for (let i = 0; i < 12; i++) {
        const z = ((i / 12 + t * 0.65) % 1);
        const s = 0.08 + Math.pow(z, 2.2) * 1.45;
        ctx.strokeStyle = i % 2 === 0 ? `rgba(244, 63, 94, ${(z * 0.9).toFixed(2)})` : `rgba(56, 189, 248, ${(z * 0.85).toFixed(2)})`;
        ctx.lineWidth = 2 + z * (4 + kick * 5);
        const rw = W * s;
        const rh = H * s;
        ctx.save();
        ctx.rotate(Math.sin(t * 0.9 + i * 0.25) * 0.22);
        ctx.strokeRect(-rw * 0.5, -rh * 0.5, rw, rh);
        ctx.restore();
      }
      ctx.restore();
      return;
    }

    if (sceneType === 'spotlight') {
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#1e1028');
      bg.addColorStop(1, '#07040d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      // Sweeping golden luxury club beams
      for (let i = 0; i < 4; i++) {
        const sx = W * (0.15 + i * 0.23);
        const ang = Math.sin(t * 1.6 + i * 1.4) * 0.42;
        ctx.save();
        ctx.translate(sx, -20);
        ctx.rotate(ang);
        const beam = ctx.createLinearGradient(0, 0, 0, H * 1.15);
        beam.addColorStop(0, `rgba(253, 224, 71, ${(0.34 + kick * 0.3).toFixed(2)})`);
        beam.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(-18, 0); ctx.lineTo(18, 0);
        ctx.lineTo(135 + kick * 35, H * 1.2); ctx.lineTo(-135 - kick * 35, H * 1.2);
        ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      // Floating luxury diamond bokeh
      for (let i = 0; i < 34; i++) {
        const px = ((i * 197 + t * 48) % (W + 40)) - 20;
        const py = H - ((i * 131 + t * (55 + (i % 4) * 20)) % (H + 40));
        const r = 3 + (i % 5) * 2.2 + kick * 4;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(254, 240, 138, 0.72)' : 'rgba(251, 113, 133, 0.55)';
        ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
      }
      return;
    }

    if (sceneType === 'lasers') {
      ctx.fillStyle = '#09020e';
      ctx.fillRect(0, 0, W, H);
      const cx = W * 0.5;
      const cy = H * 0.52;
      for (let i = 0; i < 18; i++) {
        const ang = (i / 18) * Math.PI * 2 + t * 0.7;
        ctx.strokeStyle = i % 2 === 0 ? `rgba(255, 46, 99, ${(0.5 + kick * 0.45).toFixed(2)})` : `rgba(253, 224, 71, ${(0.35 + kick * 0.45).toFixed(2)})`;
        ctx.lineWidth = 2 + kick * 5;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * W, cy + Math.sin(ang) * W);
        ctx.stroke();
      }
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4 + kick * 8;
      ctx.beginPath();
      ctx.arc(cx, cy, 45 + pulse * Math.min(W, H) * 0.34, 0, Math.PI * 2);
      ctx.stroke();
      return;
    }

    if (sceneType === 'vhs') {
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#1b0b38');
      sky.addColorStop(0.52, '#be185d');
      sky.addColorStop(0.55, '#090314');
      sky.addColorStop(1, '#1e0b3a');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);
      // Retro synthwave sun pulsing to bass!
      const sunR = Math.min(W, H) * (0.21 + kick * 0.045);
      const sunG = ctx.createLinearGradient(0, H * 0.52 - sunR, 0, H * 0.52 + sunR * 0.4);
      sunG.addColorStop(0, '#fef08a');
      sunG.addColorStop(0.55, '#fb7185');
      sunG.addColorStop(1, '#a21caf');
      ctx.fillStyle = sunG;
      ctx.beginPath(); ctx.arc(W * 0.5, H * 0.48, sunR, 0, Math.PI * 2); ctx.fill();
      // Perspective neon horizon grid
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
      ctx.lineWidth = 1.8;
      const hy = H * 0.55;
      for (let i = -8; i <= 8; i++) {
        ctx.beginPath(); ctx.moveTo(W * 0.5 + i * 24, hy); ctx.lineTo(W * 0.5 + i * 165, H); ctx.stroke();
      }
      for (let j = 0; j < 10; j++) {
        const z = ((j / 10 + t * 0.9) % 1);
        const y = hy + Math.pow(z, 2) * (H - hy);
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }
      return;
    }

    if (sceneType === 'vinyl') {
      const bg = ctx.createRadialGradient(W * 0.5, H * 0.5, 30, W * 0.5, H * 0.5, W * 0.7);
      bg.addColorStop(0, '#1e293b');
      bg.addColorStop(1, '#020617');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.translate(W * 0.5, H * 0.5);
      ctx.rotate(t * 2.4);
      const R = Math.min(W, H) * (0.34 + kick * 0.04);
      ctx.fillStyle = '#09090b';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      for (let g = 0.35; g < 0.94; g += 0.09) {
        ctx.strokeStyle = 'rgba(255,255,255,0.14)';
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(0, 0, R * g, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = '#fb7185';
      ctx.beginPath(); ctx.arc(0, 0, R * 0.28, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-R * 0.14, -4, R * 0.28, 8);
      ctx.fillStyle = '#020617';
      ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      return;
    }

    // Kawaii Starlight Club
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#3b0764');
    bg.addColorStop(0.5, '#be185d');
    bg.addColorStop(1, '#0f172a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 + t * 0.55;
      const dist = Math.min(W, H) * (0.24 + (i % 3) * 0.11 + kick * 0.08);
      const px = W * 0.5 + Math.cos(ang) * dist;
      const py = H * 0.5 + Math.sin(ang) * dist;
      ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#f9a8d4';
      ctx.beginPath(); ctx.arc(px, py, 8 + kick * 10, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawMediaCover(ctx, media, W, H, clipLocalSec, beatPhase, bassEnergy) {
    if (!media || media.kind === 'scene') {
      drawBuiltInScene(ctx, media?.sceneType || 'tunnel', W, H, currentSec, beatPhase, bassEnergy);
      return;
    }
    const el = media.kind === 'video' ? media.videoEl : media.imgEl;
    const sw = media.kind === 'video' ? (el?.videoWidth || 0) : (el?.naturalWidth || 0);
    const sh = media.kind === 'video' ? (el?.videoHeight || 0) : (el?.naturalHeight || 0);
    if (!el || sw < 2 || sh < 2) {
      drawBuiltInScene(ctx, 'spotlight', W, H, currentSec, beatPhase, bassEnergy);
      return;
    }
    if (media.kind === 'video' && isPlaying) {
      if (el.paused) el.play().catch(() => {});
    }
    // Smooth Ken Burns zoom on photos + cover fit on both photos & videos!
    const kenBurns = media.kind === 'image' ? 1.0 + Math.min(0.14, clipLocalSec * 0.032) : 1.0;
    const scale = Math.max(W / sw, H / sh) * kenBurns;
    const dw = sw * scale;
    const dh = sh * scale;
    ctx.drawImage(el, (W - dw) * 0.5, (H - dh) * 0.5, dw, dh);
  }

  function renderPreviewFrame() {
    if (destroyed) return;
    rafId = requestAnimationFrame(renderPreviewFrame);

    const canvas = hostEl.querySelector('#mv-preview-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const aspect = ASPECT_RATIOS[state.aspectKey] || ASPECT_RATIOS['16:9'];
    if (canvas.width !== aspect.w || canvas.height !== aspect.h) {
      canvas.width = aspect.w;
      canvas.height = aspect.h;
    }
    const W = canvas.width;
    const H = canvas.height;
    const songDur = getSongDurationSec();

    if (isPlaying && audioCtx) {
      currentSec = playOffsetSec + (audioCtx.currentTime - playStartCtxTime);
      if (currentSec >= songDur) {
        if (isExporting) {
          finishVideoExport();
        } else {
          stopPlayback();
          currentSec = 0;
        }
      }
    }

    // Live bass energy from Web Audio FFT Analyser!
    let bassEnergy = 0;
    if (analyser && isPlaying) {
      analyser.getByteFrequencyData(freqBins);
      let sum = 0;
      for (let i = 0; i < 12; i++) sum += freqBins[i];
      bassEnergy = Math.min(1, sum / (12 * 215));
    } else {
      freqBins.fill(0);
    }

    const beatSec = getBeatSec();
    const relTime = Math.max(0, currentSec - (state.firstBeatSec || 0));
    const beatFloat = relTime / beatSec;
    const beatPhase = beatFloat - Math.floor(beatFloat);
    const barNum = Math.floor(beatFloat / 4) + 1;
    const beatInBar = (Math.floor(beatFloat) % 4) + 1;
    const beatPulse = Math.pow(1 - beatPhase, 3.0);

    // Resolve active beat-locked clip & transition window!
    const sched = getClipSchedule();
    let activeClip = sched[0] || null;
    let prevClip = null;
    for (let i = 0; i < sched.length; i++) {
      if (currentSec >= sched[i].startSec && currentSec < sched[i].endSec) {
        activeClip = sched[i];
        prevClip = i > 0 ? sched[i - 1] : null;
        break;
      }
      if (currentSec >= sched[i].endSec) activeClip = sched[i];
    }

    const clipLocal = activeClip ? Math.max(0, currentSec - activeClip.startSec) : 0;
    const transDur = Math.min(0.24, beatSec * 0.45);
    const transT = Math.min(1, clipLocal / Math.max(0.05, transDur));
    const transType = activeClip?.transition || 'cut';

    ctx.save();
    ctx.fillStyle = '#05030b';
    ctx.fillRect(0, 0, W, H);

    // Apply Color Grade + Beat Pump Zoom + Transition Motion!
    const gradeDef = COLOR_GRADES.find((g) => g.id === state.colorGrade) || COLOR_GRADES[0];
    ctx.filter = gradeDef.filter;

    const beatZoom = 1 + (beatPulse * 0.048 + bassEnergy * 0.032) * state.beatZoomAmount;
    const whipZoom = transType === 'zoom' && transT < 1 ? 1 + (1 - transT) * (1 - transT) * 0.34 : 1;
    const totalScale = beatZoom * whipZoom;

    ctx.save();
    ctx.translate(W * 0.5, H * 0.5);
    ctx.scale(totalScale, totalScale);
    ctx.translate(-W * 0.5, -H * 0.5);

    if (transType === 'fade' && prevClip && transT < 1) {
      drawMediaCover(ctx, prevClip.media, W, H, prevClip.durSec, beatPhase, bassEnergy);
      ctx.globalAlpha = transT;
      drawMediaCover(ctx, activeClip?.media, W, H, clipLocal, beatPhase, bassEnergy);
      ctx.globalAlpha = 1;
    } else if (transType === 'glitch' && transT < 1) {
      drawMediaCover(ctx, activeClip?.media, W, H, clipLocal, beatPhase, bassEnergy);
      const jitter = (1 - transT) * 28;
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(255, 46, 99, ${(0.24 * (1 - transT)).toFixed(2)})`;
      ctx.fillRect(0, H * 0.25 + (Math.random() - 0.5) * jitter, W, H * 0.14);
      ctx.fillStyle = `rgba(56, 189, 248, ${(0.24 * (1 - transT)).toFixed(2)})`;
      ctx.fillRect(0, H * 0.62 + (Math.random() - 0.5) * jitter, W, H * 0.12);
      ctx.globalCompositeOperation = 'source-over';
    } else {
      drawMediaCover(ctx, activeClip?.media, W, H, clipLocal, beatPhase, bassEnergy);
    }
    ctx.restore();
    ctx.filter = 'none';

    // 90s VHS Scanline Overlay when VHS grade selected
    if (state.colorGrade === 'vhs_90s') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
      for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 1.5);
    }

    // Beat Flash Transition & Live Bass Rim Glow!
    if (transType === 'flash' && transT < 1 && currentSec > 0.05) {
      ctx.fillStyle = `rgba(255, 255, 255, ${((1 - transT) * 0.62).toFixed(2)})`;
      ctx.fillRect(0, 0, W, H);
    }
    if (state.bassFlashAmount > 0.02) {
      const glowAlpha = (beatPulse * 0.22 + bassEnergy * 0.24) * state.bassFlashAmount;
      const vig = ctx.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.28, W * 0.5, H * 0.5, Math.max(W, H) * 0.68);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, `rgba(244, 63, 94, ${glowAlpha.toFixed(3)})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);
    }

    // Live Audio Visualizer Overlay (Bars / Halo Ring / Neon Wave)
    if (state.visualizerMode === 'bars') {
      const bars = 36;
      const bw = (W * 0.84) / bars;
      const startX = W * 0.08;
      for (let i = 0; i < bars; i++) {
        const v = isPlaying
          ? freqBins[Math.min(90, i * 2)] / 255
          : 0.12 + Math.abs(Math.sin(i * 0.45 + performance.now() * 0.002)) * 0.25;
        const bh = Math.max(6, v * H * 0.22 + beatPulse * 14);
        const g = ctx.createLinearGradient(0, H - 18 - bh, 0, H - 18);
        g.addColorStop(0, '#fde047');
        g.addColorStop(0.5, '#fb7185');
        g.addColorStop(1, '#a855f7');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.roundRect(startX + i * bw + 2, H - 18 - bh, Math.max(3, bw - 4), bh, 3);
        ctx.fill();
      }
    } else if (state.visualizerMode === 'ring') {
      const cx = W * 0.5;
      const cy = H * 0.5;
      const baseR = Math.min(W, H) * 0.22;
      ctx.save();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      const pts = 48;
      for (let i = 0; i <= pts; i++) {
        const ang = (i / pts) * Math.PI * 2;
        const v = isPlaying ? freqBins[(i * 2) % 80] / 255 : 0.18;
        const r = baseR + v * 52 + beatPulse * 14;
        const px = cx + Math.cos(ang) * r;
        const py = cy + Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    } else if (state.visualizerMode === 'wave') {
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      for (let i = 0; i < 64; i++) {
        const x = (i / 63) * W;
        const v = isPlaying ? (freqBins[i] / 255 - 0.3) * 110 : Math.sin(i * 0.35 + performance.now() * 0.003) * 22;
        const y = H * 0.82 - v;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Beat-Synced Kinetic Rap Captions!
    const activeCap = state.captions.find((c) => barNum >= c.bar && barNum < c.bar + (c.durationBars || 2));
    if (activeCap && activeCap.text) {
      const pop = 1 + beatPulse * 0.11;
      ctx.save();
      ctx.translate(W * 0.5, H * 0.72);
      ctx.scale(pop, pop);
      ctx.font = `900 ${Math.round(Math.min(W, H) * 0.082)}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 8;
      ctx.strokeStyle = 'rgba(6, 4, 16, 0.92)';
      ctx.strokeText(activeCap.text.toUpperCase(), 0, 0);
      const tg = ctx.createLinearGradient(0, -24, 0, 24);
      tg.addColorStop(0, '#ffffff');
      tg.addColorStop(0.6, '#fef08a');
      tg.addColorStop(1, '#fb7185');
      ctx.fillStyle = tg;
      ctx.fillText(activeCap.text.toUpperCase(), 0, 0);
      ctx.restore();
    }

    ctx.restore();

    // Update live HUD Bar/Beat clock & Scrubber Playhead!
    const clockEl = hostEl.querySelector('#mv-clock-readout');
    if (clockEl) {
      clockEl.textContent = `Bar ${barNum}.${beatInBar} · ${currentSec.toFixed(1)}s / ${songDur.toFixed(1)}s`;
    }
    const playhead = hostEl.querySelector('#mv-playhead-line');
    if (playhead) {
      playhead.style.left = `${Math.min(100, (currentSec / Math.max(0.1, songDur)) * 100).toFixed(2)}%`;
    }
    if (isExporting) {
      const prog = hostEl.querySelector('#mv-export-progress');
      if (prog) prog.textContent = `🎬 Exporting Synced Video: ${Math.min(99, Math.round((currentSec / Math.max(0.1, songDur)) * 100))}%`;
    }
  }

  // =========================================================================
  // REAL SYNCHRONIZED CANVAS + WEB AUDIO .WEBM VIDEO EXPORT!
  // =========================================================================
  function startVideoExport() {
    if (isExporting) return;
    if (!state.audioBuffer) {
      notify('Load a song (or click 🔥 Demo Beat, or Send from Audio Studio) before exporting video!');
      return;
    }
    const canvas = hostEl.querySelector('#mv-preview-canvas');
    if (!canvas || !canvas.captureStream || !window.MediaRecorder) {
      notify('Your browser does not support direct canvas video recording.');
      return;
    }
    const ctx = ensureAudioCtx();
    stopPlayback();

    const vidStream = canvas.captureStream(30);
    const mixedStream = new MediaStream([
      ...vidStream.getVideoTracks(),
      ...exportDest.stream.getAudioTracks()
    ]);

    const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
      ? 'video/webm;codecs=vp9,opus'
      : MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus')
        ? 'video/webm;codecs=vp8,opus'
        : 'video/webm';

    exportChunks = [];
    exportRecorder = new MediaRecorder(mixedStream, { mimeType: mime, videoBitsPerSecond: 4500000 });
    exportRecorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) exportChunks.push(ev.data);
    };
    exportRecorder.onstop = () => {
      const blob = new Blob(exportChunks, { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `velvet_music_video_${state.bpm}bpm.webm`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 15000);
      const prog = hostEl.querySelector('#mv-export-progress');
      if (prog) prog.textContent = '';
      notify(`💾 Music Video Exported! (${(blob.size / (1024 * 1024)).toFixed(2)} MB · ${state.bpm} BPM Synced)`);
    };

    isExporting = true;
    exportRecorder.start(250);
    startPlayback(0);
    notify('🎬 Rendering real-time synced Music Video — please keep tab visible until 100%!');
  }

  function finishVideoExport() {
    if (!isExporting) return;
    isExporting = false;
    stopPlayback();
    try {
      if (exportRecorder && exportRecorder.state !== 'inactive') exportRecorder.stop();
    } catch {}
    updateTransportUI();
  }

  function drawTimelineWaveform() {
    const wf = hostEl.querySelector('#mv-wave-canvas');
    if (!wf) return;
    const wctx = wf.getContext('2d');
    wctx.clearRect(0, 0, wf.width, wf.height);
    if (state.audioBuffer) {
      drawAudioWaveform(wctx, state.audioBuffer, 0, 0, wf.width, wf.height, {
        color: '#38bdf8',
        bgColor: 'rgba(9, 11, 24, 0.92)'
      });
    } else {
      wctx.fillStyle = 'rgba(9, 11, 24, 0.92)';
      wctx.fillRect(0, 0, wf.width, wf.height);
    }
    // Draw crisp BPM Beat & Bar grid markers directly on the timeline!
    const dur = getSongDurationSec();
    const beatSec = getBeatSec();
    let b = 0;
    for (let t = state.firstBeatSec || 0; t < dur; t += beatSec) {
      const x = (t / dur) * wf.width;
      const isBar = b % 4 === 0;
      wctx.strokeStyle = isBar ? 'rgba(253, 224, 71, 0.65)' : 'rgba(255, 255, 255, 0.16)';
      wctx.lineWidth = isBar ? 1.5 : 1;
      wctx.beginPath(); wctx.moveTo(x, 0); wctx.lineTo(x, wf.height); wctx.stroke();
      if (isBar && b < 120) {
        wctx.fillStyle = '#fef08a';
        wctx.font = '700 9px "Plus Jakarta Sans", sans-serif';
        wctx.fillText(`B${Math.floor(b / 4) + 1}`, x + 3, 10);
      }
      b += 1;
    }
  }

  function renderMediaBin() {
    const bin = hostEl.querySelector('#mv-media-bin');
    if (!bin) return;
    bin.innerHTML = state.mediaPool.map((m) => `
      <button type="button" class="mv-media-chip" data-add-media="${esc(m.id)}" style="--chip-col:${m.color || '#fb7185'};" title="Click to add ${esc(m.name)} onto the BPM timeline!">
        <span>${esc(m.name)}</span>
        <span class="mv-chip-plus">+</span>
      </button>
    `).join('');

    bin.querySelectorAll('[data-add-media]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mId = btn.getAttribute('data-add-media');
        const uid = `tl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        state.timeline.push({
          uid,
          mediaId: mId,
          beats: Number(state.cutEveryBeats) || 4,
          transition: state.defaultTransition === 'auto' ? 'flash' : state.defaultTransition
        });
        state.selectedTlUid = uid;
        renderTimelineStrip();
        drawTimelineWaveform();
      });
    });
  }

  function renderTimelineStrip() {
    const strip = hostEl.querySelector('#mv-timeline-clips');
    if (!strip) return;
    const sched = getClipSchedule();
    strip.innerHTML = sched.map((c, idx) => `
      <div class="mv-tl-block ${c.uid === state.selectedTlUid ? 'is-selected' : ''}" data-select-tl="${esc(c.uid)}" style="flex:${c.beats};--blk-col:${c.media?.color || '#fb7185'};">
        <div class="mv-tl-block-top">
          <span class="mv-tl-name">${idx + 1}. ${esc(c.media?.name || 'Clip')}</span>
          <span class="mv-tl-beats">${c.beats}b</span>
        </div>
        <div class="mv-tl-sub">${esc(TRANSITIONS.find((t) => t.id === c.transition)?.name || c.transition)}</div>
      </div>
    `).join('');

    strip.querySelectorAll('[data-select-tl]').forEach((el) => {
      el.addEventListener('click', () => {
        state.selectedTlUid = el.getAttribute('data-select-tl');
        const item = sched.find((x) => x.uid === state.selectedTlUid);
        if (item && !isPlaying) currentSec = item.startSec;
        renderTimelineStrip();
        renderSelectedClipInspector();
      });
    });
    renderSelectedClipInspector();
  }

  function renderSelectedClipInspector() {
    const box = hostEl.querySelector('#mv-clip-inspector');
    if (!box) return;
    const idx = state.timeline.findIndex((x) => x.uid === state.selectedTlUid);
    const item = idx >= 0 ? state.timeline[idx] : null;
    if (!item) {
      box.innerHTML = `<span class="muted" style="font-size:0.78rem;">Click any clip block on the BPM timeline above to edit its beats, transition, or order.</span>`;
      return;
    }
    const media = state.mediaPool.find((m) => m.id === item.mediaId);
    box.innerHTML = `
      <div class="row between" style="gap:8px;flex-wrap:wrap;align-items:center;">
        <span style="font-size:0.8rem;"><strong>Clip #${idx + 1}:</strong> ${esc(media?.name || 'Clip')}</span>
        <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
          <label class="vst-inline-ctrl" style="font-size:0.74rem;">Length
            <select id="mv-insp-beats" class="vst-mini-select">
              ${[1, 2, 4, 8, 16].map((b) => `<option value="${b}" ${item.beats === b ? 'selected' : ''}>${b} Beat${b > 1 ? 's' : ''}</option>`).join('')}
            </select>
          </label>
          <label class="vst-inline-ctrl" style="font-size:0.74rem;">Cut FX
            <select id="mv-insp-trans" class="vst-mini-select">
              ${TRANSITIONS.map((t) => `<option value="${t.id}" ${item.transition === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}
            </select>
          </label>
          <button type="button" class="btn btn-ghost btn-xs" id="mv-insp-left" ${idx <= 0 ? 'disabled' : ''}>◀</button>
          <button type="button" class="btn btn-ghost btn-xs" id="mv-insp-right" ${idx >= state.timeline.length - 1 ? 'disabled' : ''}>▶</button>
          <button type="button" class="btn btn-ghost btn-xs" id="mv-insp-del">🗑️</button>
        </div>
      </div>
    `;
    box.querySelector('#mv-insp-beats')?.addEventListener('change', (e) => {
      item.beats = Number(e.target.value) || 4;
      renderTimelineStrip();
      drawTimelineWaveform();
    });
    box.querySelector('#mv-insp-trans')?.addEventListener('change', (e) => {
      item.transition = e.target.value;
      renderTimelineStrip();
    });
    box.querySelector('#mv-insp-left')?.addEventListener('click', () => {
      if (idx <= 0) return;
      const tmp = state.timeline[idx - 1];
      state.timeline[idx - 1] = item;
      state.timeline[idx] = tmp;
      renderTimelineStrip();
    });
    box.querySelector('#mv-insp-right')?.addEventListener('click', () => {
      if (idx >= state.timeline.length - 1) return;
      const tmp = state.timeline[idx + 1];
      state.timeline[idx + 1] = item;
      state.timeline[idx] = tmp;
      renderTimelineStrip();
    });
    box.querySelector('#mv-insp-del')?.addEventListener('click', () => {
      if (state.timeline.length <= 1) return;
      state.timeline.splice(idx, 1);
      state.selectedTlUid = state.timeline[Math.max(0, idx - 1)]?.uid || null;
      renderTimelineStrip();
      drawTimelineWaveform();
    });
  }

  function renderCaptionsList() {
    const el = hostEl.querySelector('#mv-captions-list');
    if (!el) return;
    el.innerHTML = state.captions.map((c) => `
      <div class="mv-cap-pill">
        <span><strong>Bar ${c.bar}</strong> (${c.durationBars}b): "${esc(c.text)}"</span>
        <button type="button" class="mv-cap-x" data-del-cap="${esc(c.id)}">✕</button>
      </div>
    `).join('') || `<span class="muted" style="font-size:0.74rem;">No lyric captions yet — add one synced to any bar!</span>`;

    el.querySelectorAll('[data-del-cap]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-del-cap');
        state.captions = state.captions.filter((x) => x.id !== id);
        renderCaptionsList();
      });
    });
  }

  function handleTapBpm() {
    const now = performance.now();
    tapTimes = tapTimes.filter((t) => now - t < 2400);
    tapTimes.push(now);
    if (tapTimes.length >= 2) {
      let sum = 0;
      for (let i = 1; i < tapTimes.length; i++) sum += tapTimes[i] - tapTimes[i - 1];
      const bpm = Math.max(65, Math.min(185, Math.round(60000 / (sum / (tapTimes.length - 1)))));
      state.bpm = bpm;
      const inp = hostEl.querySelector('#mv-bpm-input');
      if (inp) inp.value = String(bpm);
      drawTimelineWaveform();
      notify(`👆 Tap BPM set: ${bpm} BPM`);
    }
  }

  // Mount Clean, Easy BPM Music Video Editor UI
  hostEl.innerHTML = `
    <div class="vst-shell">
      <!-- Top Controls: Load Song, BPM, Auto-Cut & Export -->
      <div class="vst-transport-bar">
        <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center;">
          <button type="button" id="mv-play-btn" class="btn btn-primary btn-sm">▶ Play Preview</button>
          <label class="btn btn-ghost btn-sm" style="cursor:pointer;">
            🎵 Upload Song
            <input type="file" id="mv-song-input" accept="audio/*" style="display:none;" />
          </label>
          <button type="button" id="mv-demo-song-btn" class="btn btn-ghost btn-sm">🔥 Demo Trap Beat</button>
          <div class="vst-bpm-pill">
            <span>BPM</span>
            <input type="number" id="mv-bpm-input" min="65" max="185" value="${state.bpm}" />
            <button type="button" class="btn btn-ghost btn-xs" id="mv-tap-bpm">👆 Tap</button>
          </div>
          <label class="vst-inline-ctrl" style="font-size:0.74rem;" title="Shift beat grid start in milliseconds">
            Grid Offset
            <input type="number" id="mv-offset-input" min="0" max="3000" step="10" value="0" style="width:58px;" class="vst-mini-select" />ms
          </label>
        </div>

        <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center;">
          <select id="mv-aspect-sel" class="vst-mini-select">
            ${Object.entries(ASPECT_RATIOS).map(([k, v]) => `<option value="${k}" ${k === state.aspectKey ? 'selected' : ''}>${esc(v.label)}</option>`).join('')}
          </select>
          <button type="button" id="mv-export-btn" class="btn btn-gold btn-sm">💾 Export Video (.WebM)</button>
        </div>
      </div>

      <div class="row between" style="gap:8px;flex-wrap:wrap;">
        <div id="mv-status-bar" class="vst-status-bar" style="flex:1;">${esc(state.statusMsg)}</div>
        <span id="mv-export-progress" style="color:#fde047;font-weight:700;font-size:0.8rem;"></span>
      </div>

      <!-- Main Stage: Live Preview Monitor + Easy BPM FX Sidebar -->
      <div class="mv-stage-grid">
        <div class="mv-monitor-col">
          <div class="mv-monitor-frame">
            <canvas id="mv-preview-canvas" width="960" height="540" class="mv-preview-canvas"></canvas>
            <div class="mv-monitor-hud">
              <span id="mv-track-title">🎵 ${esc(state.trackTitle)}</span>
              <span id="mv-clock-readout" class="pill" style="background:rgba(10,12,24,0.82);color:#fef08a;">Bar 1.1 · 0.0s</span>
            </div>
          </div>
        </div>

        <div class="mv-fx-col">
          <div class="vst-panel" style="margin:0;">
            <strong style="font-size:0.86rem;">⚡ Easy BPM Auto-Cut &amp; FX</strong>
            <div class="mv-fx-stack">
              <label class="vst-ctrl-card">
                <span>✂️ Auto-Cut Every:</span>
                <select id="mv-cut-beats-sel" class="vst-mini-select">
                  <option value="1">1 Beat (Ultra Hype Drop)</option>
                  <option value="2">2 Beats (Fast Trap)</option>
                  <option value="4" selected>4 Beats / 1 Bar (Classic Rap)</option>
                  <option value="8">8 Beats / 2 Bars (Smooth Story)</option>
                </select>
              </label>
              <label class="vst-ctrl-card">
                <span>⚡ Transition Style:</span>
                <select id="mv-def-trans-sel" class="vst-mini-select">
                  <option value="auto">🎲 Auto Mix All FX</option>
                  ${TRANSITIONS.map((t) => `<option value="${t.id}" ${t.id === state.defaultTransition ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}
                </select>
              </label>
              <button type="button" id="mv-autocut-btn" class="btn btn-gold btn-sm" style="width:100%;">⚡ Auto-Cut Clips to BPM!</button>
              <label class="vst-ctrl-card">
                <span>🎨 Color Grade:</span>
                <select id="mv-grade-sel" class="vst-mini-select">
                  ${COLOR_GRADES.map((g) => `<option value="${g.id}" ${g.id === state.colorGrade ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}
                </select>
              </label>
              <label class="vst-ctrl-card">
                <span>📊 Audio Visualizer:</span>
                <select id="mv-vis-sel" class="vst-mini-select">
                  <option value="bars" selected>Bottom Bass Bars</option>
                  <option value="ring">Center Pulse Ring</option>
                  <option value="wave">Neon Audio Wave</option>
                  <option value="off">Off (Clean Video)</option>
                </select>
              </label>
              <label class="vst-ctrl-card">
                <span>🎥 Beat Pump Zoom</span>
                <input type="range" id="mv-zoom-slider" min="0" max="100" value="${Math.round(state.beatZoomAmount * 100)}" />
              </label>
              <label class="vst-ctrl-card">
                <span>💥 Bass Rim Glow</span>
                <input type="range" id="mv-flash-slider" min="0" max="100" value="${Math.round(state.bassFlashAmount * 100)}" />
              </label>
            </div>
          </div>
        </div>
      </div>

      <!-- Beat-Locked Waveform + Clip Timeline -->
      <section class="vst-panel">
        <div class="row between" style="gap:8px;flex-wrap:wrap;margin-bottom:6px;">
          <strong>🎬 BPM Beat-Locked Timeline (Click waveform to jump!)</strong>
          <label class="btn btn-gold btn-xs" style="cursor:pointer;">
            ⬆️ Add Videos &amp; Photos
            <input type="file" id="mv-media-input" accept="video/*,image/*" multiple style="display:none;" />
          </label>
        </div>

        <div id="mv-wave-scrubber" class="mv-wave-scrubber">
          <canvas id="mv-wave-canvas" width="900" height="58" class="vst-wave-canvas"></canvas>
          <div id="mv-playhead-line" class="mv-playhead-line"></div>
        </div>

        <div id="mv-timeline-clips" class="mv-timeline-clips"></div>
        <div id="mv-clip-inspector" class="mv-clip-inspector"></div>

        <div style="margin-top:10px;">
          <div class="muted" style="font-size:0.74rem;margin-bottom:4px;">🎞️ Media Bin &amp; Built-In Studio Visuals (Click any clip to append to timeline):</div>
          <div id="mv-media-bin" class="mv-media-bin"></div>
        </div>
      </section>

      <!-- Beat-Synced Rap Lyric Captions -->
      <section class="vst-panel">
        <div class="row between" style="gap:8px;flex-wrap:wrap;margin-bottom:6px;">
          <strong>🎤 Beat-Synced Lyric / Title Captions</strong>
          <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
            <input type="number" id="mv-cap-bar" min="1" max="128" value="5" style="width:62px;" class="vst-mini-select" title="Start Bar #" />
            <input type="text" id="mv-cap-text" placeholder="Type rap lyric or title..." class="vst-take-name-inp" style="min-width:190px;" />
            <button type="button" id="mv-add-cap-btn" class="btn btn-gold btn-xs">+ Add on Bar</button>
          </div>
        </div>
        <div id="mv-captions-list" class="mv-captions-list"></div>
      </section>
    </div>
  `;

  // Wire Controls
  hostEl.querySelector('#mv-play-btn')?.addEventListener('click', () => {
    if (isPlaying) stopPlayback();
    else startPlayback(currentSec);
  });
  hostEl.querySelector('#mv-song-input')?.addEventListener('change', (ev) => {
    const f = ev.target.files?.[0];
    if (f) loadSongFile(f);
  });
  hostEl.querySelector('#mv-demo-song-btn')?.addEventListener('click', loadInstantDemoTrack);
  hostEl.querySelector('#mv-bpm-input')?.addEventListener('change', (e) => {
    state.bpm = Math.max(65, Math.min(185, Number(e.target.value) || 120));
    e.target.value = String(state.bpm);
    drawTimelineWaveform();
  });
  hostEl.querySelector('#mv-tap-bpm')?.addEventListener('click', handleTapBpm);
  hostEl.querySelector('#mv-offset-input')?.addEventListener('change', (e) => {
    state.firstBeatSec = Math.max(0, Number(e.target.value) || 0) / 1000;
    drawTimelineWaveform();
  });
  hostEl.querySelector('#mv-aspect-sel')?.addEventListener('change', (e) => {
    state.aspectKey = e.target.value;
  });
  hostEl.querySelector('#mv-cut-beats-sel')?.addEventListener('change', (e) => {
    state.cutEveryBeats = Number(e.target.value) || 4;
  });
  hostEl.querySelector('#mv-def-trans-sel')?.addEventListener('change', (e) => {
    state.defaultTransition = e.target.value;
  });
  hostEl.querySelector('#mv-autocut-btn')?.addEventListener('click', () => autoCutTimelineToBpm({ preferUserMedia: true }));
  hostEl.querySelector('#mv-grade-sel')?.addEventListener('change', (e) => { state.colorGrade = e.target.value; });
  hostEl.querySelector('#mv-vis-sel')?.addEventListener('change', (e) => { state.visualizerMode = e.target.value; });
  hostEl.querySelector('#mv-zoom-slider')?.addEventListener('input', (e) => { state.beatZoomAmount = Number(e.target.value) / 100; });
  hostEl.querySelector('#mv-flash-slider')?.addEventListener('input', (e) => { state.bassFlashAmount = Number(e.target.value) / 100; });
  hostEl.querySelector('#mv-media-input')?.addEventListener('change', (ev) => handleMediaUpload(ev.target.files));
  hostEl.querySelector('#mv-export-btn')?.addEventListener('click', startVideoExport);

  hostEl.querySelector('#mv-wave-scrubber')?.addEventListener('click', (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
    const targetSec = pct * getSongDurationSec();
    currentSec = targetSec;
    if (isPlaying) startPlayback(targetSec);
  });

  hostEl.querySelector('#mv-add-cap-btn')?.addEventListener('click', () => {
    const barInp = hostEl.querySelector('#mv-cap-bar');
    const txtInp = hostEl.querySelector('#mv-cap-text');
    const txt = (txtInp?.value || '').trim();
    if (!txt) return;
    const bar = Math.max(1, Number(barInp?.value) || 1);
    state.captions.push({ id: `cap_${Date.now()}`, bar, durationBars: 2, text: txt });
    state.captions.sort((a, b) => a.bar - b.bar);
    if (txtInp) txtInp.value = '';
    if (barInp) barInp.value = String(bar + 2);
    renderCaptionsList();
    notify(`🎤 Added caption on Bar ${bar}: "${txt}"`);
  });

  renderMediaBin();
  renderTimelineStrip();
  renderCaptionsList();
  drawTimelineWaveform();
  rafId = requestAnimationFrame(renderPreviewFrame);

  return {
    loadMasteredTrack(trackPayload) {
      if (trackPayload?.audioBuffer) {
        loadAudioBufferTrack(trackPayload);
      }
    },
    stopAll() {
      stopPlayback();
      if (isExporting) finishVideoExport();
    },
    destroy() {
      destroyed = true;
      stopPlayback();
      if (isExporting) finishVideoExport();
      if (rafId) cancelAnimationFrame(rafId);
      objectUrls.forEach((u) => { try { URL.revokeObjectURL(u); } catch {} });
      if (audioCtx && audioCtx.state !== 'closed') {
        try { audioCtx.close(); } catch {}
      }
      audioCtx = null;
    }
  };
}
