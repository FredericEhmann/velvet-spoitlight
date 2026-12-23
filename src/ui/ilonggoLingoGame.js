// Velvet & Spotlight — 🦉🌺 VELVET LINGO PRO: AUDIO-VISUAL ILONGGO / HILIGAYNON LEARNING STUDIO!
// Science-backed Duolingo-grade language acquisition for beginners:
//   • 🔊 Dual Filipina/Filipino Neural Voices (Blessica 👩 / Angelo 👨 / Alternate 🎲) via /api/tts
//     with Background Pre-Fetching (0ms tap lag!), Normal & 🐢 Turtle Slow modes, Live 7-Bar Waveform,
//     Syllable-Sync Rhythm Highlighting, Word-Tile Audio & Musical Marimba/Bell Chimes!
//   • 🎙️ Optional Live Microphone Pronunciation Practice (Web Speech API fil-PH) + Cozy Wife-Bonus!
//   • 🎨 Bespoke Animated SVG Visual Scene Illustrations for every word, Color-Coded Grammar Lego Chips
//     (Core 🟡 · Pronoun 🔵 · Magic Particle 💖 · Connector 🟢), & Living Blinking/Bouncing Iloilo Owl ("Linga")!
//   • ✨ Tactile 3D Pressable Buttons, Card Slide Transitions, Floating +XP Sparks, Gentle Wrong Shake,
//     Slide-Up Feedback Drawer & Animated Victory XP Roll-Up!
//   • 🧠 True SM-2 Spaced Repetition (5 Mastery Stages, Due-Review Queue, Daily XP Goal Ring,
//     7 Scaffolded Exercise Types + Interleaved Review + Automatic Mistake Mastery Loop + Sounds & Secrets Guide!).

import {
  ILONGGO_GRAMMAR_KEYS,
  ILONGGO_UNITS,
  ILONGGO_WORDS,
  getAllIlonggoLessons,
  getIlonggoLessonById,
  getWordLearningMeta
} from '../data/ilonggoCurriculum.js';
import { audio } from '../engine/audio.js';
import { getUniversalMmrDifficulty } from '../engine/teamArenaMmr.js';
import { showAllyFlirtToast } from '../engine/allyHypeAnnouncer.js';
import { gamepad } from '../engine/gamepad.js';
import { hasAnyMicCapability, startIlonggoMicCheck } from '../engine/ilonggoSpeechChecker.js';
import { offlineSync } from '../engine/offlineSync.js';
import { VOICE_PRIORITY, voice } from '../engine/voice.js';
import { applyGameOrientation, releaseGameOrientation } from '../engine/screenOrientation.js';
import { bindMgQolToolbar, getMinigameAssists } from '../engine/minigameAssists.js';
import { burstGoldConfetti, screenAuraFlash, screenPunch } from './juice.js';
import { gradeFromScore } from './minigames.js';

const PROFILE_KEY = 'velvet_ilonggo_lingo_v1';
const DAILY_GOAL_XP = 60;
const audioBlobCache = new Map();
const audioInflight = new Map();
let activeAudioEl = null;
let activeSylTimers = [];
let activeMicSession = null;
let activeSelfPlaybackEl = null;
let activeLingoCleanup = null;
let lingoAudioCtx = null;

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function shuffleArr(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function defaultProfile() {
  return {
    xp: 0,
    dailyXp: 0,
    dailyDate: '',
    gems: 50,
    streakDays: 0,
    lastPlayDate: '',
    lang: 'de', // 'de' | 'en' | 'both'
    speakerMode: 'blessica', // 'blessica' | 'angelo' | 'alternate'
    graxCoach: true, // 💖 Live voiced GraxDRE encouragement & praise!
    autoMic: false, // 🎙️ Automatically listen right after Ilonggo audio on speaking exercises!
    completedLessons: {}, // { lessonId: { crowns: 1..3, bestAcc: 0..100 } }
    wordStats: {} // { wordId: { seen, right, wrong, stage: 0..5, ease, intervalDays, dueAt } }
  };
}

function loadProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return defaultProfile();
    const parsed = JSON.parse(raw);
    const prof = {
      ...defaultProfile(),
      ...parsed,
      completedLessons: { ...(parsed?.completedLessons || {}) },
      wordStats: { ...(parsed?.wordStats || {}) }
    };
    if (prof.dailyDate !== todayIso()) {
      prof.dailyXp = 0;
      prof.dailyDate = todayIso();
    }
    return prof;
  } catch {
    return defaultProfile();
  }
}

function saveProfile(prof) {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(prof));
  } catch {}
}

function touchStreakAndDaily(prof, addedXp = 0) {
  const today = todayIso();
  if (prof.dailyDate !== today) {
    prof.dailyXp = 0;
    prof.dailyDate = today;
  }
  prof.dailyXp += addedXp;
  if (prof.lastPlayDate !== today && addedXp > 0) {
    if (!prof.lastPlayDate) {
      prof.streakDays = 1;
    } else {
      const prev = new Date(`${prof.lastPlayDate}T00:00:00`);
      const cur = new Date(`${today}T00:00:00`);
      const diffDays = Math.round((cur - prev) / 86400000);
      prof.streakDays = diffDays === 1 ? prof.streakDays + 1 : 1;
    }
    prof.lastPlayDate = today;
  }
}

// =========================================================================
// 🎵 CUSTOM MUSICAL DUOLINGO-STYLE MARIMBA & BELL SOUND DESIGNER (0ms LAG!)
// =========================================================================
function ensureLingoAudioCtx() {
  if (typeof window === 'undefined') return null;
  if (!lingoAudioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) lingoAudioCtx = new Ctx();
  }
  if (lingoAudioCtx && lingoAudioCtx.state === 'suspended') {
    try { lingoAudioCtx.resume(); } catch {}
  }
  return lingoAudioCtx;
}

function playLingoTone(freq, startOffset, dur, { type = 'triangle', gain = 0.14, slideTo = null } = {}) {
  const ctx = ensureLingoAudioCtx();
  if (!ctx) return;
  try {
    const t0 = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch {}
}

function playLingoChime(kind, step = 0) {
  if (kind === 'tile') {
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    const f = scale[step % scale.length];
    playLingoTone(f, 0, 0.12, { type: 'sine', gain: 0.13 });
    playLingoTone(f * 2, 0, 0.06, { type: 'triangle', gain: 0.04 });
  } else if (kind === 'pair') {
    const roots = [523.25, 659.25, 783.99, 1046.5];
    const f = roots[Math.min(3, step)];
    playLingoTone(f, 0, 0.16, { type: 'triangle', gain: 0.14 });
    playLingoTone(f * 1.25, 0.06, 0.2, { type: 'sine', gain: 0.12 });
  } else if (kind === 'correct') {
    // Classic joyous ascending Duolingo chime!
    playLingoTone(783.99, 0, 0.16, { type: 'triangle', gain: 0.16 });
    playLingoTone(1046.5, 0.09, 0.26, { type: 'sine', gain: 0.18 });
    if (step >= 3) {
      playLingoTone(1318.5, 0.17, 0.28, { type: 'sine', gain: 0.13 });
    }
  } else if (kind === 'wrong') {
    // Warm gentle wooden two-note descend (never harsh!)
    playLingoTone(329.63, 0, 0.16, { type: 'triangle', gain: 0.13 });
    playLingoTone(261.63, 0.1, 0.24, { type: 'triangle', gain: 0.12 });
  } else if (kind === 'complete') {
    const arp = [523.25, 659.25, 783.99, 987.77, 1046.5];
    arp.forEach((f, idx) => {
      playLingoTone(f, idx * 0.08, 0.34, { type: 'triangle', gain: 0.15 });
      playLingoTone(f * 2, idx * 0.08 + 0.02, 0.22, { type: 'sine', gain: 0.05 });
    });
  } else if (kind === 'mic_start') {
    playLingoTone(587.33, 0, 0.12, { type: 'sine', gain: 0.12, slideTo: 880 });
  }
}

// =========================================================================
// 🔊 DUAL-VOICE FILIPINO NEURAL TTS + BACKGROUND PRE-FETCH + SYLLABLE SYNC!
// =========================================================================
let altVoiceToggle = 0;

function pickNeuralVoice(speakerMode = 'blessica') {
  if (speakerMode === 'angelo') return { voice: 'fil-PH-AngeloNeural', pitch: '+0Hz', label: 'Angelo' };
  if (speakerMode === 'alternate') {
    altVoiceToggle = (altVoiceToggle + 1) % 2;
    return altVoiceToggle === 0
      ? { voice: 'fil-PH-BlessicaNeural', pitch: '+2Hz', label: 'Blessica' }
      : { voice: 'fil-PH-AngeloNeural', pitch: '+0Hz', label: 'Angelo' };
  }
  return { voice: 'fil-PH-BlessicaNeural', pitch: '+2Hz', label: 'Blessica' };
}

function clearSyllableTimers() {
  activeSylTimers.forEach((id) => clearTimeout(id));
  activeSylTimers = [];
}

function stopIlonggoAudio() {
  clearSyllableTimers();
  if (activeAudioEl) {
    try { activeAudioEl.pause(); activeAudioEl.currentTime = 0; } catch {}
    activeAudioEl = null;
  }
}

function stopSpeechRecognition() {
  if (activeMicSession) {
    try { activeMicSession.abort(); } catch {}
    activeMicSession = null;
  }
  if (activeSelfPlaybackEl) {
    try { activeSelfPlaybackEl.pause(); activeSelfPlaybackEl.currentTime = 0; } catch {}
    activeSelfPlaybackEl = null;
  }
}

function normalizeIlonggoTtsText(text) {
  const s = String(text || '').trim();
  if (!s) return '';
  return s
    .replace(/(^|[^a-zA-Z\u00C0-\u024F])ind[iîí]'?(?=$|[^a-zA-Z\u00C0-\u024F])/gi, '$1In-dee!')
    .replace(/\bhuo\b/gi, 'Hu-oo');
}

async function fetchIlonggoAudioUrl(text, { slow = false, speakerMode = 'blessica' } = {}) {
  const clean = normalizeIlonggoTtsText(text);
  if (!clean || !offlineSync.canReachServer()) return null;
  const vSpec = pickNeuralVoice(speakerMode === 'alternate' ? 'blessica' : speakerMode);
  const cacheKey = `${vSpec.voice}::${slow ? 'slow' : 'norm'}::${clean}`;
  if (audioBlobCache.has(cacheKey)) return audioBlobCache.get(cacheKey);
  if (audioInflight.has(cacheKey)) return audioInflight.get(cacheKey);

  const p = (async () => {
    try {
      const resp = await fetch(`${offlineSync.getServerBase()}/api/tts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: clean,
          neuralVoice: vSpec.voice,
          neuralRate: slow ? '-32%' : '-6%',
          neuralPitch: vSpec.pitch,
          voice: 'Zira',
          rate: slow ? -4 : -1
        })
      });
      if (!resp.ok) return null;
      const blob = await resp.blob();
      if (blob.size <= 120) return null;
      const url = URL.createObjectURL(blob);
      audioBlobCache.set(cacheKey, url);
      return url;
    } catch {
      return null;
    } finally {
      audioInflight.delete(cacheKey);
    }
  })();
  audioInflight.set(cacheKey, p);
  return p;
}

function wordTtsText(w) {
  if (!w) return '';
  return w.ttsText || w.hil || '';
}

function prefetchLessonAudio(words, speakerMode = 'blessica') {
  if (!offlineSync.canReachServer()) return;
  const mode = speakerMode === 'alternate' ? 'blessica' : speakerMode;
  words.slice(0, 6).forEach((w, idx) => {
    const txt = wordTtsText(w);
    if (!txt) return;
    setTimeout(() => {
      fetchIlonggoAudioUrl(txt, { slow: false, speakerMode: mode });
      if (idx < 3) fetchIlonggoAudioUrl(txt, { slow: true, speakerMode: mode });
    }, idx * 180);
  });
}

// =========================================================================
// 🎨 LIVING ANIMATED ILOILO OWL ("LINGA") & BESPOKE WORD SCENE SVG ARTWORK!
// =========================================================================
function renderIloiloOwlSvg(mood = 'happy', size = 76) {
  const eyeLeft =
    mood === 'excited' || mood === 'cheer'
      ? '<path d="M26 42 Q33 34 40 42" fill="none" stroke="#1e293b" stroke-width="3.6" stroke-linecap="round"/>'
      : '<g class="vl-owl-eye"><circle cx="33" cy="42" r="5.5" fill="#1e293b"/><circle cx="35" cy="40" r="2" fill="#ffffff"/></g>';
  const eyeRight =
    mood === 'excited' || mood === 'cheer'
      ? '<path d="M56 42 Q63 34 70 42" fill="none" stroke="#1e293b" stroke-width="3.6" stroke-linecap="round"/>'
      : '<g class="vl-owl-eye"><circle cx="63" cy="42" r="5.5" fill="#1e293b"/><circle cx="65" cy="40" r="2" fill="#ffffff"/></g>';
  const wings =
    mood === 'cheer' || mood === 'excited'
      ? '<ellipse class="vl-owl-wing-l" cx="14" cy="50" rx="10" ry="18" transform="rotate(-38 14 50)" fill="#16a34a" stroke="#bbf7d0" stroke-width="2"/><ellipse class="vl-owl-wing-r" cx="82" cy="50" rx="10" ry="18" transform="rotate(38 82 50)" fill="#16a34a" stroke="#bbf7d0" stroke-width="2"/>'
      : '<ellipse cx="16" cy="60" rx="9" ry="17" transform="rotate(14 16 60)" fill="#16a34a" stroke="#bbf7d0" stroke-width="2"/><ellipse cx="80" cy="60" rx="9" ry="17" transform="rotate(-14 80 60)" fill="#16a34a" stroke="#bbf7d0" stroke-width="2"/>';
  const sparkles =
    mood === 'cheer' || mood === 'excited'
      ? '<text x="2" y="24" font-size="14" class="vl-float-spark">✨</text><text x="78" y="24" font-size="14" class="vl-float-spark">💖</text>'
      : '';
  const animCls =
    mood === 'cheer' || mood === 'excited' ? 'is-cheer' : mood === 'thinking' ? 'is-think' : 'is-idle';

  return `
    <svg class="vl-owl-svg ${animCls}" width="${size}" height="${size}" viewBox="0 0 96 96" aria-hidden="true" style="flex-shrink:0;overflow:visible;">
      ${sparkles}
      ${wings}
      <ellipse cx="48" cy="56" rx="31" ry="32" fill="#22c55e" stroke="#dcfce7" stroke-width="2.5"/>
      <ellipse cx="48" cy="66" rx="19" ry="17" fill="#fef9c3"/>
      <path d="M39 62 Q43 66 47 62 M49 62 Q53 66 57 62 M43 70 Q48 74 53 70" fill="none" stroke="#86efac" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M22 33 L18 18 L34 26 Z" fill="#16a34a" stroke="#bbf7d0" stroke-width="1.8"/>
      <path d="M74 33 L78 18 L62 26 Z" fill="#16a34a" stroke="#bbf7d0" stroke-width="1.8"/>
      <circle cx="33" cy="42" r="12" fill="#ffffff" stroke="#86efac" stroke-width="2"/>
      <circle cx="63" cy="42" r="12" fill="#ffffff" stroke="#86efac" stroke-width="2"/>
      ${eyeLeft}
      ${eyeRight}
      <ellipse cx="22" cy="50" rx="4.5" ry="2.6" fill="#f472b6" opacity="0.65"/>
      <ellipse cx="74" cy="50" rx="4.5" ry="2.6" fill="#f472b6" opacity="0.65"/>
      <path d="M43 47 L53 47 L48 56 Z" fill="#facc15" stroke="#ca8a04" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M33 24 L37 11 L59 11 L63 24 Z" fill="#ffffff" stroke="#fde047" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M48 21 C45 18 42 15 44 13.5 C46 12.2 48 14.4 48 14.4 C48 14.4 50 12.2 52 13.5 C54 15 51 18 48 21 Z" fill="#ec4899"/>
      <g transform="translate(72,27)">
        <circle cx="0" cy="-4" r="3.4" fill="#fffbeb"/><circle cx="4" cy="0" r="3.4" fill="#fffbeb"/>
        <circle cx="0" cy="4" r="3.4" fill="#fffbeb"/><circle cx="-4" cy="0" r="3.4" fill="#fffbeb"/>
        <circle cx="0" cy="0" r="2.6" fill="#facc15"/>
      </g>
      <ellipse cx="38" cy="87" rx="7" ry="4" fill="#f59e0b"/>
      <ellipse cx="58" cy="87" rx="7" ry="4" fill="#f59e0b"/>
    </svg>
  `;
}

// Bespoke Dual-Coding Animated Mini-Illustration SVG for EVERY word!
function renderWordSceneSvg(word, size = 86) {
  const { scene } = getWordLearningMeta(word);
  const k = scene.kind;
  const gId = `vlg_${word?.id || 'x'}_${size}`;
  let inner = '';

  if (k === 'sunrise' || k === 'afternoon' || k === 'sun_high') {
    inner = `
      <circle cx="48" cy="${k === 'sun_high' ? 36 : 52}" r="20" fill="#fef08a" opacity="0.32"/>
      <circle cx="48" cy="${k === 'sun_high' ? 36 : 52}" r="14" fill="#fde047"/>
      <path d="M6 68 Q28 56 48 64 T90 66 L90 90 L6 90 Z" fill="#15803d" opacity="0.72"/>
      <path d="M16 68 Q24 44 36 46" fill="none" stroke="#064e3b" stroke-width="3" stroke-linecap="round"/>
      <text x="48" y="42" text-anchor="middle" font-size="24">${scene.emoji}</text>
    `;
  } else if (k === 'moon') {
    inner = `
      <circle cx="24" cy="24" r="2.2" fill="#fef08a"/><circle cx="74" cy="20" r="2.6" fill="#fbcfe8"/><circle cx="68" cy="36" r="1.8" fill="#fef08a"/>
      <circle cx="48" cy="48" r="24" fill="rgba(254,240,138,0.16)"/>
      <text x="48" y="57" text-anchor="middle" font-size="36" class="vl-scene-float">${scene.emoji}</text>
    `;
  } else if (k === 'love' || k === 'couple') {
    inner = `
      <circle cx="48" cy="48" r="28" fill="rgba(244,114,182,0.22)" class="vl-scene-pulse"/>
      <circle cx="22" cy="24" r="3" fill="#fef08a"/><circle cx="76" cy="26" r="3" fill="#fbcfe8"/>
      <text x="48" y="58" text-anchor="middle" font-size="36" class="vl-scene-pulse">${scene.emoji}</text>
    `;
  } else if (k === 'food' || k === 'coffee') {
    inner = `
      <path d="M34 24 Q30 16 36 12 M48 22 Q44 14 50 10 M62 24 Q58 16 64 12" fill="none" stroke="#fef9c3" stroke-width="2.4" stroke-linecap="round" opacity="0.78" class="vl-scene-float"/>
      <ellipse cx="48" cy="70" rx="28" ry="8" fill="rgba(0,0,0,0.28)"/>
      <text x="48" y="61" text-anchor="middle" font-size="36">${scene.emoji}</text>
    `;
  } else if (k === 'hospital' || k === 'care') {
    inner = `
      <rect x="20" y="20" width="56" height="56" rx="16" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.38)" stroke-width="2"/>
      <text x="48" y="58" text-anchor="middle" font-size="34" class="vl-scene-float">${scene.emoji}</text>
    `;
  } else {
    inner = `
      <circle cx="48" cy="48" r="26" fill="rgba(255,255,255,0.16)"/>
      <circle cx="20" cy="24" r="2.5" fill="#fef08a"/><circle cx="76" cy="72" r="2.5" fill="#bae6fd"/>
      <text x="48" y="59" text-anchor="middle" font-size="36" class="vl-scene-float">${scene.emoji}</text>
    `;
  }

  return `
    <svg width="${size}" height="${size}" viewBox="0 0 96 96" class="vl-scene-svg" aria-hidden="true">
      <defs>
        <linearGradient id="${gId}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${scene.colA}" stop-opacity="0.52"/>
          <stop offset="100%" stop-color="${scene.colB}" stop-opacity="0.32"/>
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="90" height="90" rx="22" fill="url(#${gId})" stroke="rgba(255,255,255,0.34)" stroke-width="2.2"/>
      ${inner}
    </svg>
  `;
}

// =========================================================================
// 🧠 SM-2 SPACED REPETITION ENGINE (OPTIMAL LONG-TERM MEMORY RETENTION!)
// =========================================================================
const MASTERY_STAGES = [
  { stage: 0, icon: '⚪', de: 'Neu', en: 'New', col: '#94a3b8' },
  { stage: 1, icon: '🌱', de: 'Gesehen', en: 'Seen', col: '#86efac' },
  { stage: 2, icon: '🌿', de: 'Üben', en: 'Learning', col: '#4ade80' },
  { stage: 3, icon: '🌸', de: 'Vertraut', en: 'Familiar', col: '#f472b6' },
  { stage: 4, icon: '⭐', de: 'Stark', en: 'Strong', col: '#facc15' },
  { stage: 5, icon: '👑', de: 'Gemeistert', en: 'Mastered', col: '#fde047' }
];

function getWordStageInfo(stat) {
  const st = Math.max(0, Math.min(5, Number(stat?.stage || (stat?.right >= 4 ? 5 : stat?.right || 0))));
  return MASTERY_STAGES[st];
}

function updateWordSm2(profile, wordId, ok) {
  if (!wordId) return;
  const now = Date.now();
  const prev = profile.wordStats[wordId] || {
    seen: 0,
    right: 0,
    wrong: 0,
    stage: 0,
    ease: 2.5,
    intervalDays: 0,
    dueAt: 0
  };
  prev.seen += 1;
  if (ok) {
    prev.right += 1;
    prev.stage = Math.min(5, (prev.stage || 0) + 1);
    prev.ease = Math.min(2.9, (prev.ease || 2.5) + 0.08);
    // SM-2 spacing intervals: 10 min -> 1 day -> 3 days -> 7 days -> 16 days!
    const minsMap = [0, 10, 1440, 4320, 10080, 23040];
    const mins = minsMap[prev.stage] || 1440;
    prev.intervalDays = Number((mins / 1440).toFixed(2));
    prev.dueAt = now + mins * 60 * 1000;
  } else {
    prev.wrong += 1;
    prev.stage = Math.max(1, (prev.stage || 1) - 1);
    prev.ease = Math.max(1.6, (prev.ease || 2.5) - 0.2);
    prev.intervalDays = 0.01;
    prev.dueAt = now + 5 * 60 * 1000; // Re-prompt in 5 minutes!
  }
  profile.wordStats[wordId] = prev;
  saveProfile(profile);
}

function fuzzyMatchIlonggo(heard, target) {
  const clean = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const h = clean(heard);
  const tg = clean(target);
  if (!h || !tg) return 0;
  if (h.includes(tg) || tg.includes(h)) return 1;
  const hWords = new Set(h.split(' '));
  const tWords = tg.split(' ');
  let hits = 0;
  for (const tw of tWords) {
    if (hWords.has(tw)) {
      hits += 1;
    } else {
      // Partial phonetic overlap for Filipino accents / SpeechRecognition approximations
      for (const hw of hWords) {
        if (hw.length >= 3 && tw.length >= 3 && (hw.startsWith(tw.slice(0, 3)) || tw.startsWith(hw.slice(0, 3)))) {
          hits += 0.72;
          break;
        }
      }
    }
  }
  return Math.min(1, hits / Math.max(1, tWords.length));
}

export function cleanupIlonggoLingo() {
  stopIlonggoAudio();
  stopSpeechRecognition();
  gamepad.setMinigameHandler(null);
  if (typeof activeLingoCleanup === 'function') {
    try { activeLingoCleanup(); } catch {}
    activeLingoCleanup = null;
  }
}

export function mountIlonggoLingo(container, opts = {}) {
  const { charDef, p1Name = 'Freder', p2Name = 'GraxDRE', skillCalibration = null, onComplete } = opts;
  cleanupIlonggoLingo();
  applyGameOrientation('portrait');

  const lingoMmrDiff = getUniversalMmrDifficulty(skillCalibration?.mmr || 1000);
  const mcDistractorCount = lingoMmrDiff.puzzleLevel <= 0 ? 2 : lingoMmrDiff.puzzleLevel >= 3 ? 4 : 3;
  const wbExtraDistractors = lingoMmrDiff.puzzleLevel <= 0 ? 1 : lingoMmrDiff.puzzleLevel >= 2 ? 3 : 2;

  const profile = loadProfile();
  const allLessons = getAllIlonggoLessons();
  const allWordsArr = Object.values(ILONGGO_WORDS);
  const wifeName = p2Name && p2Name !== p1Name ? p2Name : (charDef?.name || 'GraxDRE').split(' ')[0];

  let view = 'path'; // 'path' | 'guide' | 'lesson' | 'complete'
  let guideTab = 'phrases'; // 'phrases' | 'sounds'
  let guideUnitId = 'all';
  let activeLesson = null;
  let sessionTotalXp = 0;
  let sessionBestAcc = 85;
  let sessionLessonsDone = 0;
  let gpFocusIdx = 0;
  let bodyEl = null;
  let isSpeakingNow = false;
  let lastAnimatedStepKey = '';
  let micState = {
    listening: false,
    wordId: '',
    engine: '',
    interim: '',
    transcript: '',
    score: null,
    passed: false,
    reason: '',
    wordResults: [],
    selfAudioUrl: '',
    errorMsg: '',
    supported: hasAnyMicCapability()
  };
  let lastGraxQuote = '';
  let speakPhraseSeq = 0;
  const graxLastPicked = new Map();
  const graxTimers = new Set();

  function scheduleGraxTimer(fn, ms) {
    const tid = setTimeout(() => {
      graxTimers.delete(tid);
      fn();
    }, ms);
    graxTimers.add(tid);
    return tid;
  }

  function clearGraxTimers() {
    graxTimers.forEach((tid) => clearTimeout(tid));
    graxTimers.clear();
  }

  function pickFreshGraxLine(key, pool) {
    if (!Array.isArray(pool) || pool.length === 0) return '';
    if (pool.length === 1) return pool[0];
    const prev = graxLastPicked.get(key);
    const filtered = pool.filter((l) => l !== prev);
    const chosen = filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
    graxLastPicked.set(key, chosen);
    return chosen;
  }

  function speakGraxLingoCoach(event, { word = null, combo = 0, acc = 100, dailyGoalHit = false } = {}) {
    if (profile.graxCoach === false) return '';
    const hil = word?.hil ? `"${word.hil}"` : 'that one';
    const table = {
      welcome: {
        badge: '🇵🇭 GRAXDRE · COACH',
        emotion: 'tender_love',
        priority: VOICE_PRIORITY.HIGH,
        lines: [
          `Maayong adlaw, Palangga! Ready to practice Ilonggo with me? Hearing you learn my language is so cute!`,
          `Yay, Ilonggo study date, mahal! Pick a lesson and I'll cheer for every right answer!`,
          `Hi Langga! Let's learn some sweet Ilonggo phrases together today — I'm right here beside you!`
        ]
      },
      correct: {
        badge: '💖 GOOD JOB!',
        emotion: 'joyful_excited',
        priority: VOICE_PRIORITY.MEDIUM,
        lines: [
          `Good job, Palangga! You nailed ${hil}!`,
          `Namit gid, mahal! You're picking up Ilonggo so fast!`,
          `Yes!! Spot on, Langga — I'm smiling so big right now!`,
          `Kanami! That was so cute how cleanly you got ${hil}!`,
          `Awesome job, baby! Another Ilonggo phrase locked straight into your memory!`,
          `Bravo, Palangga! My Iloilo family is going to be so impressed with you!`,
          `Perfect answer, mahal! You make learning Ilonggo look effortless!`,
          `Salamat gid for learning this for me — nailed it, Langga!`,
          `Yesss! Clean, sharp, and totally right, sweetheart!`,
          `Look at you go, Palangga! Good job — keep that rhythm rolling!`
        ]
      },
      streak_3: {
        badge: '🔥 3x STREAK!!',
        emotion: 'joyful_excited',
        priority: VOICE_PRIORITY.HIGH,
        lines: [
          `Three in a row, Palangga!! Good job — you're on fire!`,
          `Ooh, three straight right answers, mahal!! That is so cute — keep going!`,
          `Namit gid!! Three-in-a-row streak, Langga — I'm cheering so loud for you!`
        ]
      },
      streak_5: {
        badge: '🔥 5x ILOILO PRO!!',
        emotion: 'joyful_excited',
        priority: VOICE_PRIORITY.HIGH,
        lines: [
          `Five in a row?! Grabe, Palangga — you're practically an Iloilo local already!`,
          `Five straight perfect answers, mahal!! Good job, baby — I am SO proud of you!`,
          `Unbelievable, Langga — five in a row! Definitely treating you to hot La Paz Batchoy after this!`
        ]
      },
      streak_7: {
        badge: '👑 UNSTOPPABLE!!',
        emotion: 'whisper_passionate',
        priority: VOICE_PRIORITY.HIGH,
        lines: [
          `${combo} in a row, Palangga?! Oh my heart — you definitely earned a big kiss after this lesson!`,
          `Grabe, ${combo} straight right answers, mahal!! Nobody learns Ilonggo with more charm than you!`
        ]
      },
      retry_redeemed: {
        badge: '🌟 COMEBACK!',
        emotion: 'joyful_excited',
        priority: VOICE_PRIORITY.HIGH,
        lines: [
          `YESSS!! You came back and nailed the retry on ${hil}, Palangga! I knew you'd get it!`,
          `Look at that comeback, mahal!! That tricky word is totally yours now — good job!`,
          `Boom! Remembered ${hil} on the retry — that's real mastery, Langga!`
        ]
      },
      wrong: {
        badge: '💗 YOU GOT THIS!',
        emotion: 'tender_love',
        priority: VOICE_PRIORITY.MEDIUM,
        lines: [
          `Aww, almost got it, Palangga! Don't worry — we'll practice ${hil} again together!`,
          `So close, mahal! Shake it off — Ilonggo takes a little rhythm, and you're doing great!`,
          `No stress at all, Langga! Keep ${hil} in mind — I know you'll smash it on the retry!`,
          `It's okay, sweetheart — every tiny slip helps it stick even stronger in your memory!`,
          `Almost there, baby! Listen once more with me and you've totally got it!`
        ]
      },
      pairs_done: {
        badge: '✨ ALL MATCHED!',
        emotion: 'joyful_excited',
        priority: VOICE_PRIORITY.HIGH,
        lines: [
          `Namit gid!! Good job matching every single pair cleanly, Palangga!`,
          `All four pairs locked in — your memory is razor sharp today, mahal!`,
          `Ooh, flawless pair board, Langga! You're getting faster every round!`
        ]
      },
      mic_good: {
        badge: '🎙️ SO CUTE!!',
        emotion: 'whisper_passionate',
        priority: VOICE_PRIORITY.HIGH,
        lines: [
          `OHHH my heart!! Hearing you actually say ${hil} out loud is so cute, Palangga! Amazing pronunciation!`,
          `Kasadya gid!! You sounded SO sweet saying ${hil}, mahal — good job!`,
          `My whole face is smiling, Langga — you pronounced ${hil} beautifully!`
        ]
      },
      mic_retry: {
        badge: '🎤 TRY AGAIN!',
        emotion: 'tender_love',
        priority: VOICE_PRIORITY.MEDIUM,
        lines: [
          `Aww, adorable try, Palangga! Tap the slow turtle button, listen once more, and say it right back to me!`,
          `So close, mahal! Take it nice and slow with the turtle voice and try one more time — you've got this!`
        ]
      },
      couple_speak: {
        badge: '💖 PALANGGA!',
        emotion: 'whisper_passionate',
        priority: VOICE_PRIORITY.HIGH,
        lines: [
          `Aww, hearing you say ${hil} out loud for me makes me so happy, Palangga! Palangga ta gid ka!`,
          `That is so cute, mahal!! Saying Ilonggo out loud for me melts my whole heart every single time!`,
          `Good job saying it out loud, Langga! Come here for a bonus smile and a hug!`
        ]
      },
      hearts_refill: {
        badge: '🩺 NURSE GRAXDRE!',
        emotion: 'tender_love',
        priority: VOICE_PRIORITY.MEDIUM,
        lines: [
          `Full hearts restored, Palangga! Nurse GraxDRE patched you right up — let's finish strong!`,
          `All five hearts back, mahal! I'm right beside you — take your time and crush the rest!`
        ]
      },
      lesson_complete: {
        badge: acc >= 90 ? '👑 PERFECT LESSON!' : '🏆 LESSON DONE!',
        emotion: 'joyful_excited',
        priority: VOICE_PRIORITY.OUTCOME,
        lines: dailyGoalHit
          ? [
              `Kasadya gid!! Good job mastering the lesson with ${acc}% accuracy AND hitting your Daily Ilonggo Goal, Palangga!! I am SO proud of you!`,
              `WOOHOO!! ${acc}% accuracy and Daily Goal crushed, mahal!! Best language partner in the world — come claim your kiss!`
            ]
          : acc >= 90
          ? [
              `Kasadya gid!! Good job mastering the whole lesson with ${acc}% accuracy, Palangga!! You're amazing — come collect your kiss and your crown!`,
              `Grabe, ${acc}% accuracy, mahal!! Good job — my heart is bursting with pride right now! Palangga ta gid ka!`,
              `Namit gid!! ${acc}% accuracy and another crown earned, Langga — you are officially my Ilonggo superstar!`
            ]
          : [
              `Good job finishing the whole lesson, Palangga! Every single Ilonggo word you learn brings us even closer — ready for the next one?`,
              `Yay, lesson complete with ${acc}% accuracy, mahal!! Good job sticking with it — I'm so proud of you!`,
              `Awesome work, Langga! All those new Ilonggo words are saved in your memory plan — let's keep climbing!`
            ]
      }
    };
    const cfg = table[event];
    if (!cfg) return '';
    const line = pickFreshGraxLine(event, cfg.lines);
    if (!line) return '';
    lastGraxQuote = line;
    showAllyFlirtToast({
      allyName: 'GraxDRE',
      allyIcon: '🇵🇭',
      allyCharId: 'graxdre',
      text: line,
      badge: cfg.badge,
      emotion: cfg.emotion,
      speak: true,
      priority: cfg.priority,
      queueTag: event === 'correct' || event === 'wrong' ? `lingo:${event}` : '',
      durationMs: event === 'lesson_complete' ? 5200 : 3800
    });
    return line;
  }

  const t = (de, en) => (profile.lang === 'en' ? en : de);
  const wordMeaning = (w) => {
    if (!w) return '';
    if (profile.lang === 'en') return w.en;
    if (profile.lang === 'both') return `${w.de} · ${w.en}`;
    return w.de;
  };
  const wordTip = (w) => (profile.lang === 'en' ? w.tipEn : w.tipDe);

  function getDueReviewWordIds() {
    const now = Date.now();
    return allWordsArr
      .filter((w) => {
        const st = profile.wordStats[w.id];
        if (!st || st.seen <= 0) return false;
        return st.wrong > st.right || (st.dueAt && st.dueAt <= now) || (st.stage || 0) <= 2;
      })
      .sort((a, b) => {
        const sa = profile.wordStats[a.id];
        const sb = profile.wordStats[b.id];
        const urgA = (sa.wrong * 4) - (sa.stage || 0) * 2 + (sa.dueAt && sa.dueAt <= now ? 3 : 0);
        const urgB = (sb.wrong * 4) - (sb.stage || 0) * 2 + (sb.dueAt && sb.dueAt <= now ? 3 : 0);
        return urgB - urgA;
      })
      .slice(0, 6)
      .map((w) => w.id);
  }

  function getNextRecommendedLessonId() {
    for (const l of allLessons) {
      if (!profile.completedLessons[l.id]) return l.id;
    }
    return allLessons[0].id;
  }

  function getTotalCrowns() {
    return Object.values(profile.completedLessons).reduce((acc, c) => acc + (c?.crowns || 0), 0);
  }

  // Trigger live speaking waveform + synchronized syllable highlighting across DOM!
  function setSpeakingVisuals(isOn, textForSyl = '', slow = false) {
    isSpeakingNow = Boolean(isOn);
    if (!bodyEl) return;
    bodyEl.querySelectorAll('.vl-waveform').forEach((el) => el.classList.toggle('is-speaking', isSpeakingNow));
    clearSyllableTimers();
    const sylEls = [...bodyEl.querySelectorAll('.vl-syl-pill')];
    sylEls.forEach((el) => el.classList.remove('is-lit'));
    if (!isOn || !sylEls.length) return;

    const stepMs = slow ? 340 : 210;
    sylEls.forEach((el, idx) => {
      const tid = setTimeout(() => {
        sylEls.forEach((s) => s.classList.remove('is-lit'));
        el.classList.add('is-lit');
      }, idx * stepMs + 40);
      activeSylTimers.push(tid);
    });
    const endTid = setTimeout(() => {
      sylEls.forEach((s) => s.classList.remove('is-lit'));
    }, sylEls.length * stepMs + 280);
    activeSylTimers.push(endTid);
  }

  async function speakPhrase(text, { slow = false, onFinished = null } = {}) {
    const clean = normalizeIlonggoTtsText(text);
    if (!clean) {
      onFinished?.();
      return;
    }
    const mySeq = ++speakPhraseSeq;
    let doneCalled = false;
    const finishDone = () => {
      if (doneCalled) return;
      doneCalled = true;
      setSpeakingVisuals(false);
      if (mySeq === speakPhraseSeq && typeof onFinished === 'function') {
        onFinished();
      }
    };
    stopIlonggoAudio();
    setSpeakingVisuals(true, clean, slow);

    const vSpec = pickNeuralVoice(profile.speakerMode);
    const cacheKey = `${vSpec.voice}::${slow ? 'slow' : 'norm'}::${clean}`;
    let url = audioBlobCache.get(cacheKey) || null;
    if (!url && offlineSync.canReachServer()) {
      try {
        const resp = await fetch(`${offlineSync.getServerBase()}/api/tts`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: clean,
            neuralVoice: vSpec.voice,
            neuralRate: slow ? '-32%' : '-6%',
            neuralPitch: vSpec.pitch,
            voice: 'Zira',
            rate: slow ? -4 : -1
          })
        });
        if (resp.ok) {
          const blob = await resp.blob();
          if (blob.size > 120) {
            url = URL.createObjectURL(blob);
            audioBlobCache.set(cacheKey, url);
          }
        }
      } catch {}
    }
    if (mySeq !== speakPhraseSeq) return;

    if (url) {
      try {
        const el = new Audio(url);
        activeAudioEl = el;
        el.onended = () => finishDone();
        el.onerror = () => finishDone();
        await el.play();
        return;
      } catch {}
    }

    // Offline / fallback browser speech
    try {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        const u = new SpeechSynthesisUtterance(clean);
        u.lang = 'fil-PH';
        u.rate = slow ? 0.64 : 0.9;
        u.pitch = 1.06;
        u.onend = () => finishDone();
        u.onerror = () => finishDone();
        window.speechSynthesis.speak(u);
        return;
      }
    } catch {}
    finishDone();
    try { voice.speak('graxdre', clean, { force: true, quotesOnly: true }); } catch {}
  }

  function spawnFloatingXpPop(text, col = '#fef08a') {
    if (!bodyEl) return;
    const pop = document.createElement('div');
    pop.className = 'vl-float-xp';
    pop.style.color = col;
    pop.textContent = text;
    bodyEl.appendChild(pop);
    setTimeout(() => pop.remove(), 1100);
  }

  function pickDistractorWords(correctWord, count = 3) {
    const sameUnit = allWordsArr.filter((w) => w.id !== correctWord.id && w.unitId === correctWord.unitId);
    const otherUnits = allWordsArr.filter((w) => w.id !== correctWord.id && w.unitId !== correctWord.unitId);
    const pool = [...shuffleArr(sameUnit), ...shuffleArr(otherUnits)];
    const picked = [];
    for (const w of pool) {
      if (picked.length >= count) break;
      if (w.de !== correctWord.de && w.hil !== correctWord.hil) picked.push(w);
    }
    return picked;
  }

  // Scientifically scaffolded 7-stage Duolingo lesson queue (Intro -> Visual -> Recognition -> Listening -> Fill-Blank -> Word-Bank -> Match Pairs -> Interleaved -> Speak!)
  function buildLessonQueue(wordIds, { isWeakReview = false } = {}) {
    const words = wordIds.map((id) => ILONGGO_WORDS[id]).filter(Boolean);
    const queue = [];

    // 1. Visual + Audio Spotlight for up to 2 brand-new words
    if (!isWeakReview) {
      const unseen = words.filter((w) => !(profile.wordStats[w.id]?.seen > 0)).slice(0, 2);
      unseen.forEach((w) => queue.push({ kind: 'intro', word: w }));
    }

    // 2. Dual-Coding Visual Picture Match (Scene Art + Audio -> Pick Ilonggo!)
    if (words[0]) {
      queue.push({
        kind: 'picture_pick',
        word: words[0],
        options: shuffleArr([words[0], ...pickDistractorWords(words[0], 3)])
      });
    }

    // 3. Comprehension Multiple Choice (Ilonggo -> DE/EN)
    words.slice(1, 3).forEach((w) => {
      queue.push({
        kind: 'mc_hil_to_tr',
        word: w,
        options: shuffleArr([w, ...pickDistractorWords(w, 3)])
      });
    });

    // 4. Pure Listening Ear Training (Filipina Neural Voice + Waveform + Turtle Slow!)
    const listenW = words[Math.min(2, words.length - 1)] || words[0];
    if (listenW) {
      queue.push({
        kind: 'listen_pick',
        word: listenW,
        options: shuffleArr([listenW, ...pickDistractorWords(listenW, 3)])
      });
    }

    // 4b. Dedicated Microphone Repeat-After-Me Pronunciation Check!
    const repeatW = words[Math.min(1, words.length - 1)] || words[0];
    if (repeatW) {
      queue.push({ kind: 'speak_repeat', word: repeatW });
    }

    // 5. Active Grammar Fill-in-the-Missing-Word (locks in pronouns & magic particles!)
    const fbCandidates = words
      .map((w) => ({ w, meta: getWordLearningMeta(w) }))
      .filter((x) => x.meta.fillBlank);
    if (fbCandidates.length > 0) {
      const pick = fbCandidates[0];
      queue.push({
        kind: 'fill_blank',
        word: pick.w,
        fillBlank: {
          ...pick.meta.fillBlank,
          shuffledChoices: shuffleArr(pick.meta.fillBlank.choices)
        }
      });
    } else if (words[3]) {
      queue.push({
        kind: 'mc_tr_to_hil',
        word: words[3],
        options: shuffleArr([words[3], ...pickDistractorWords(words[3], mcDistractorCount)])
      });
    }

    // 6. Classic Duolingo Word-Bank Sentence Builder (each chip speaks on tap!)
    const wbWords = words.filter((w) => w.tokens && w.tokens.length >= 2);
    wbWords.slice(0, 2).forEach((w) => {
      const extra = shuffleArr(w.distractors || ['gid', 'ka', 'man', 'tubig']).slice(0, Math.min(wbExtraDistractors + 1, Math.max(wbExtraDistractors, 6 - w.tokens.length)));
      const tiles = shuffleArr([...w.tokens, ...extra]).map((txt, idx) => ({ id: `t_${idx}_${txt}`, text: txt }));
      queue.push({ kind: 'word_bank', word: w, initialBank: tiles });
    });

    // 7. Audio-Backed 4×4 Match-the-Pairs Board!
    const pairWords = words.length >= 4
      ? words.slice(0, 4)
      : [...words, ...pickDistractorWords(words[0], 4 - words.length)];
    queue.push({
      kind: 'match_pairs',
      word: pairWords[0],
      pairs: pairWords,
      leftOrder: shuffleArr(pairWords.map((w) => w.id)),
      rightOrder: shuffleArr(pairWords.map((w) => w.id))
    });

    // 8. Interleaved Spaced-Repetition Flashback (1 older learned word from another lesson!)
    const olderIds = Object.keys(profile.wordStats).filter(
      (id) => !wordIds.includes(id) && ILONGGO_WORDS[id] && profile.wordStats[id].seen > 0
    );
    if (olderIds.length > 0 && !isWeakReview) {
      const oldW = ILONGGO_WORDS[olderIds[Math.floor(Math.random() * olderIds.length)]];
      queue.push({
        kind: 'mc_tr_to_hil',
        word: oldW,
        isInterleaved: true,
        options: shuffleArr([oldW, ...pickDistractorWords(oldW, 3)])
      });
    }

    // 9. Spoken Output + Live Mic / Couple Practice Bonus!
    const speakW = words.find((w) => w.speakWithWife) || words[words.length - 1];
    if (speakW) {
      queue.push({ kind: 'couple_speak', word: speakW });
    }

    // Background-prefetch ALL audio clips so tapping feels 0ms instant!
    prefetchLessonAudio(words, profile.speakerMode);

    return queue;
  }

  function resetMicState() {
    if (micState.selfAudioUrl) {
      try { URL.revokeObjectURL(micState.selfAudioUrl); } catch {}
    }
    micState = {
      listening: false,
      wordId: '',
      engine: '',
      interim: '',
      transcript: '',
      score: null,
      passed: false,
      reason: '',
      wordResults: [],
      selfAudioUrl: '',
      errorMsg: '',
      supported: hasAnyMicCapability()
    };
  }

  function initLessonState(meta, queue) {
    clearGraxTimers();
    lastGraxQuote = '';
    activeLesson = {
      ...meta,
      queue,
      idx: 0,
      hearts: 5,
      combo: 0,
      bestCombo: 0,
      correctCount: 0,
      wrongCount: 0,
      xpEarned: 0,
      checked: false,
      isCorrect: false,
      selectedOptId: null,
      selectedBlankTok: null,
      builtTiles: [],
      pairSelLeft: null,
      pairSelRight: null,
      pairMatched: new Set(),
      pairWrongFlash: null,
      showListenPeek: false,
      introMicBonused: false
    };
    resetMicState();
    view = 'lesson';
    gpFocusIdx = 0;
    audio.playClick();
    render();
    autoSpeakCurrentStep();
  }

  function startLessonById(lessonId) {
    const lessonDef = getIlonggoLessonById(lessonId);
    const queue = buildLessonQueue(lessonDef.wordIds, { isWeakReview: false });
    initLessonState(
      {
        id: lessonDef.id,
        titleDe: lessonDef.titleDe,
        titleEn: lessonDef.titleEn,
        icon: lessonDef.icon,
        unit: lessonDef.unit,
        isWeakReview: false
      },
      queue
    );
  }

  function startDueReviewSession() {
    const dueIds = getDueReviewWordIds();
    const chosen = dueIds.length >= 3
      ? dueIds.slice(0, 4)
      : shuffleArr(allWordsArr).slice(0, 4).map((w) => w.id);
    const queue = buildLessonQueue(chosen, { isWeakReview: true });
    initLessonState(
      {
        id: 'due_review',
        titleDe: '🧠 Spaced-Repetition Training',
        titleEn: '🧠 Smart Spaced-Repetition Review',
        icon: '🧠',
        unit: ILONGGO_UNITS[0],
        isWeakReview: true
      },
      queue
    );
  }

  function currentStep() {
    return activeLesson?.queue?.[activeLesson.idx] || null;
  }

  function autoSpeakCurrentStep() {
    const step = currentStep();
    if (!step || !step.word) return;
    if (['intro', 'picture_pick', 'mc_hil_to_tr', 'listen_pick', 'speak_repeat', 'couple_speak'].includes(step.kind)) {
      scheduleGraxTimer(() => {
        if (view === 'lesson' && currentStep() === step) {
          const shouldAutoListen =
            profile.autoMic === true &&
            (step.kind === 'speak_repeat' || step.kind === 'couple_speak') &&
            !activeLesson?.checked &&
            micState.supported;
          speakPhrase(wordTtsText(step.word), {
            slow: false,
            onFinished: shouldAutoListen
              ? () => {
                  if (view === 'lesson' && currentStep() === step && !activeLesson?.checked && !micState.listening) {
                    startMicCheck(step.word);
                  }
                }
              : null
          });
        }
      }, 180);
    }
  }

  function markStepOutcome(ok, { wordId = null, xpBonus = 12, skipMistakeRequeue = false } = {}) {
    const L = activeLesson;
    const step = currentStep();
    if (!L || !step) return;
    L.checked = true;
    L.isCorrect = ok;

    if (ok) {
      L.correctCount += 1;
      L.combo += 1;
      L.bestCombo = Math.max(L.bestCombo, L.combo);
      const streakBonus = L.combo >= 3 ? 5 : 0;
      const gain = xpBonus + streakBonus;
      L.xpEarned += gain;
      if (wordId) updateWordSm2(profile, wordId, true);
      playLingoChime('correct', L.combo);
      if (L.combo >= 3) screenAuraFlash('gold');

      const praiseEvent =
        step.kind === 'speak_repeat' || step.kind === 'couple_speak'
          ? 'mic_good'
          : step.kind === 'match_pairs'
          ? 'pairs_done'
          : step.isRetry
          ? 'retry_redeemed'
          : L.combo >= 7 && (L.combo === 7 || L.combo % 3 === 0)
          ? 'streak_7'
          : L.combo === 5
          ? 'streak_5'
          : L.combo === 3
          ? 'streak_3'
          : 'correct';
      const needsPostWordAudio = Boolean(step.word && ['mc_tr_to_hil', 'fill_blank', 'word_bank'].includes(step.kind));
      if (!needsPostWordAudio) {
        // Already heard the Ilonggo phrase when the step opened -> GraxDRE praises immediately with 0ms lag!
        speakGraxLingoCoach(praiseEvent, { word: step.word, combo: L.combo });
      }
      render();
      spawnFloatingXpPop(L.combo >= 3 ? `+${gain} XP · 🔥 ${L.combo}x!` : `+${gain} XP ✨`, '#fef08a');
      if (needsPostWordAudio) {
        // Play the target Ilonggo phrase cleanly first, then GraxDRE cheers right after it ends!
        scheduleGraxTimer(() => {
          if (view === 'lesson' && currentStep() === step) {
            speakPhrase(wordTtsText(step.word), {
              slow: false,
              onFinished: () => {
                if (view === 'lesson' && currentStep() === step) {
                  speakGraxLingoCoach(praiseEvent, { word: step.word, combo: L.combo });
                  const qEl = bodyEl?.querySelector('#vl-grax-feedback-quote');
                  if (qEl && lastGraxQuote) qEl.textContent = `🇵🇭 GraxDRE: “${lastGraxQuote}”`;
                }
              }
            });
          }
        }, 200);
      }
    } else {
      L.wrongCount += 1;
      L.combo = 0;
      L.hearts = Math.max(0, L.hearts - 1);
      if (wordId) updateWordSm2(profile, wordId, false);
      playLingoChime('wrong');
      screenPunch();
      if (
        !skipMistakeRequeue &&
        !step.isRetry &&
        ['picture_pick', 'mc_hil_to_tr', 'mc_tr_to_hil', 'listen_pick', 'fill_blank', 'word_bank'].includes(step.kind)
      ) {
        L.queue.push({ ...step, isRetry: true });
      }
      speakGraxLingoCoach('wrong', { word: step.word });
      render();
    }
  }

  function checkActiveStep() {
    const L = activeLesson;
    const step = currentStep();
    if (!L || !step || L.checked) return;

    if (step.kind === 'intro') {
      updateWordSm2(profile, step.word.id, true);
      L.xpEarned += 8;
      playLingoChime('tile', 3);
      advanceStep();
      return;
    }

    if (['picture_pick', 'mc_hil_to_tr', 'mc_tr_to_hil', 'listen_pick'].includes(step.kind)) {
      if (!L.selectedOptId) return;
      markStepOutcome(L.selectedOptId === step.word.id, { wordId: step.word.id, xpBonus: 12 });
      return;
    }

    if (step.kind === 'fill_blank') {
      if (!L.selectedBlankTok) return;
      const ok = L.selectedBlankTok.toLowerCase() === step.fillBlank.answer.toLowerCase();
      markStepOutcome(ok, { wordId: step.word.id, xpBonus: 14 });
      return;
    }

    if (step.kind === 'word_bank') {
      if (L.builtTiles.length === 0) return;
      const userStr = L.builtTiles.map((x) => x.text).join(' ').trim().toLowerCase();
      const targetStr = step.word.tokens.join(' ').trim().toLowerCase();
      markStepOutcome(userStr === targetStr, { wordId: step.word.id, xpBonus: 16 });
    }
  }

  function advanceStep() {
    const L = activeLesson;
    if (!L) return;
    speakPhraseSeq += 1;
    clearGraxTimers();
    lastGraxQuote = '';
    stopIlonggoAudio();
    stopSpeechRecognition();
    resetMicState();
    L.idx += 1;
    L.checked = false;
    L.isCorrect = false;
    L.selectedOptId = null;
    L.selectedBlankTok = null;
    L.builtTiles = [];
    L.pairSelLeft = null;
    L.pairSelRight = null;
    L.pairMatched = new Set();
    L.pairWrongFlash = null;
    L.showListenPeek = false;
    L.introMicBonused = false;
    gpFocusIdx = 0;

    if (L.idx >= L.queue.length) {
      completeLesson();
      return;
    }
    render();
    autoSpeakCurrentStep();
  }

  function completeLesson() {
    const L = activeLesson;
    if (!L) return;
    const totalAttempted = Math.max(1, L.correctCount + L.wrongCount);
    const acc = Math.round((L.correctCount / totalAttempted) * 100);
    const bonusXp = acc >= 90 ? 22 : acc >= 75 ? 14 : 8;
    L.xpEarned += bonusXp;

    const prevDailyXp = profile.dailyXp;
    touchStreakAndDaily(profile, L.xpEarned);
    const hitDailyGoalNow = prevDailyXp < DAILY_GOAL_XP && profile.dailyXp >= DAILY_GOAL_XP;
    profile.xp += L.xpEarned;
    profile.gems += acc >= 90 ? 18 : 10;

    if (!L.isWeakReview) {
      const prev = profile.completedLessons[L.id] || { crowns: 0, bestAcc: 0 };
      profile.completedLessons[L.id] = {
        crowns: Math.min(3, prev.crowns + 1),
        bestAcc: Math.max(prev.bestAcc, acc)
      };
    }
    saveProfile(profile);

    sessionTotalXp += L.xpEarned;
    sessionBestAcc = Math.max(sessionBestAcc, acc);
    sessionLessonsDone += 1;

    view = 'complete';
    gpFocusIdx = 0;
    playLingoChime('complete');
    screenAuraFlash('gold');
    burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 38);
    speakGraxLingoCoach('lesson_complete', { acc, dailyGoalHit: hitDailyGoalNow });
    render();
    animateCompleteXpCounter(L.xpEarned);
  }

  function animateCompleteXpCounter(targetXp) {
    const el = bodyEl?.querySelector('#vl-xp-rollup');
    if (!el) return;
    const startTs = performance.now();
    const dur = 750;
    const tick = (ts) => {
      const p = Math.min(1, (ts - startTs) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = `+${Math.round(targetXp * eased)}`;
      if (p < 1 && view === 'complete') requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  function startMicCheck(targetWord) {
    if (!targetWord) return;
    // Clicking the Mic button while already listening stops & immediately checks what was spoken!
    if (micState.listening && activeMicSession) {
      activeMicSession.stop();
      return;
    }
    if (!hasAnyMicCapability()) {
      micState = {
        ...micState,
        listening: false,
        wordId: targetWord.id || '',
        errorMsg: t('Kein Mikrofon in diesem Browser verfügbar.', 'No microphone API available in this browser.')
      };
      render();
      return;
    }
    stopIlonggoAudio();
    stopSpeechRecognition();
    if (micState.selfAudioUrl) {
      try { URL.revokeObjectURL(micState.selfAudioUrl); } catch {}
    }
    playLingoChime('mic_start');
    const meta = getWordLearningMeta(targetWord);
    const expSyl = Math.max(1, (meta.syllables || []).filter((s) => !s.gap).length);

    micState = {
      ...micState,
      listening: true,
      wordId: targetWord.id || '',
      engine: '',
      interim: '',
      transcript: '',
      score: null,
      passed: false,
      reason: '',
      wordResults: [],
      selfAudioUrl: '',
      errorMsg: ''
    };
    render();

    activeMicSession = startIlonggoMicCheck({
      targetWord,
      expectedSyllables: expSyl,
      getReferenceAudioUrl: () => fetchIlonggoAudioUrl(wordTtsText(targetWord), { slow: false, speakerMode: profile.speakerMode }),
      onEngine: (eng) => {
        micState.engine = eng;
        const badge = bodyEl?.querySelector('#vl-mic-engine-tag');
        if (badge) {
          badge.textContent = eng === 'acoustic'
            ? t('🎙️ Akustik-Vergleich aktiv (Opera/Universal)', '🎙️ Voice Acoustic Match Active')
            : t('🎙️ Live-Spracherkennung (fil-PH)', '🎙️ Live Speech Recognition (fil-PH)');
        }
      },
      onLevel: (lvl) => {
        const fill = bodyEl?.querySelector('#vl-mic-meter-fill');
        if (fill) {
          fill.style.width = `${Math.max(4, Math.min(100, Math.round(lvl * 100)))}%`;
        }
      },
      onInterim: (txt) => {
        micState.interim = txt;
        const el = bodyEl?.querySelector('#vl-mic-interim');
        if (el) el.textContent = txt ? `🗣️ „${txt}“…` : '';
      },
      onError: (code, msg) => {
        activeMicSession = null;
        micState = {
          ...micState,
          listening: false,
          errorMsg:
            code === 'permission'
              ? t('Mikrofon-Zugriff blockiert — bitte oben in der Browserleiste erlauben!', 'Microphone permission blocked — please allow mic access in your browser bar!')
              : t(msg || 'Mikrofon konnte nicht geöffnet werden — bitte erneut versuchen!', msg || 'Could not open microphone — please try again!')
        };
        render();
      },
      onResult: (res) => {
        activeMicSession = null;
        const passed = Boolean(res?.passed);
        const score = Number.isFinite(Number(res?.score)) ? Math.round(Number(res.score)) : 0;
        const reason = res?.reason || (passed ? 'good' : 'mismatch');
        micState = {
          ...micState,
          listening: false,
          wordId: targetWord.id || '',
          engine: res?.mode || micState.engine || 'transcript',
          interim: '',
          transcript: res?.heard || '',
          score,
          passed,
          reason,
          wordResults: Array.isArray(res?.wordResults) ? res.wordResults : [],
          selfAudioUrl: res?.selfAudioUrl || '',
          errorMsg: ''
        };

        const step = view === 'lesson' ? currentStep() : null;
        if (passed) {
          if (view === 'lesson' && step && (step.kind === 'speak_repeat' || step.kind === 'couple_speak') && !activeLesson?.checked) {
            // Auto-pass the speaking exercise, award XP & trigger GraxDRE celebration!
            burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.38, 22);
            markStepOutcome(true, {
              wordId: targetWord.id,
              xpBonus: step.kind === 'couple_speak' ? 20 : 18,
              skipMistakeRequeue: true
            });
            return;
          }
          playLingoChime('correct', 3);
          burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.4, 18);
          if (view === 'lesson' && step?.kind === 'intro' && activeLesson && !activeLesson.introMicBonused) {
            activeLesson.introMicBonused = true;
            activeLesson.xpEarned += 5;
            updateWordSm2(profile, targetWord.id, true);
          }
          speakGraxLingoCoach('mic_good', { word: targetWord });
          render();
          if (view === 'lesson' && step?.kind === 'intro') {
            spawnFloatingXpPop('+5 XP 🎙️', '#4ade80');
          }
        } else {
          playLingoChime('wrong');
          speakGraxLingoCoach('mic_retry', { word: targetWord });
          render();
        }
      }
    });
  }

  function playSelfMicRecording() {
    if (!micState.selfAudioUrl) return;
    stopIlonggoAudio();
    if (activeSelfPlaybackEl) {
      try { activeSelfPlaybackEl.pause(); } catch {}
    }
    try {
      const el = new Audio(micState.selfAudioUrl);
      activeSelfPlaybackEl = el;
      el.play().catch(() => {});
    } catch {}
  }

  function renderMicFeedbackHtml(targetWord, { compact = false } = {}) {
    if (!targetWord || micState.wordId !== (targetWord.id || '')) return '';
    if (micState.listening) {
      return `
        <div class="vl-mic-live-box">
          <div class="between" style="gap:6px;font-size:0.72rem;color:#fde68a;">
            <strong id="vl-mic-engine-tag">${micState.engine === 'acoustic' ? t('🎙️ Akustik-Vergleich aktiv… Sprich jetzt!', '🎙️ Acoustic Match active… Speak now!') : t('🎙️ Ich höre zu… Sprich jetzt klar ins Mikro!', '🎙️ Listening… Repeat the phrase clearly now!')}</strong>
            <span class="dim">${t('Stoppt automatisch', 'Auto-stops')}</span>
          </div>
          <div class="vl-mic-meter"><div id="vl-mic-meter-fill" class="vl-mic-meter-fill" style="width:18%;"></div></div>
          <div id="vl-mic-interim" style="font-size:0.8rem;color:#e0f2fe;min-height:16px;font-weight:700;">${micState.interim ? `🗣️ „${esc(micState.interim)}“…` : ''}</div>
        </div>
      `;
    }
    if (micState.errorMsg) {
      return `<div class="vl-mic-feedback is-warn">⚠️ ${esc(micState.errorMsg)}</div>`;
    }
    if (micState.score === null) return '';

    const chipsHtml = (micState.wordResults || []).length
      ? `<div class="vl-mic-word-chips">${micState.wordResults
          .map(
            (wr) =>
              `<span class="vl-mic-wchip ${wr.ok ? 'is-ok' : 'is-miss'}">${esc(wr.target)} ${wr.ok ? '✓' : '↻'}</span>`
          )
          .join('')}</div>`
      : '';

    const detailTxt =
      micState.reason === 'silent'
        ? t('Ich konnte dich noch nicht klar hören — sprich etwas lauter ins Mikro & probier es nochmal!', "I didn't hear you clearly yet — speak a bit closer to your mic and try again!")
        : micState.reason === 'too_short'
        ? t('Das war etwas zu kurz für den ganzen Ausdruck — sprich alle Silben komplett aus!', 'That sounded a bit too short for the whole phrase — pronounce every syllable!')
        : micState.transcript
        ? t(`Gehört: „${micState.transcript}“ (${micState.score}% Treffer)`, `Heard: "${micState.transcript}" (${micState.score}% match)`)
        : t(`Stimm- & Silben-Match: ${micState.score}%`, `Voice & Syllable Match: ${micState.score}%`);

    return `
      <div class="vl-mic-feedback ${micState.passed ? 'is-good' : 'is-warn'}" style="${compact ? 'margin-top:6px;padding:6px 9px;' : ''}">
        <div class="between" style="gap:8px;align-items:center;flex-wrap:wrap;">
          <strong>${micState.passed ? `🌟 ${t('Super ausgesprochen!', 'Great pronunciation!')} (${micState.score}%)` : `🔄 ${t('Fast! Probier es nochmal', 'Almost! Try once more')} (${micState.score}%)`}</strong>
          <div class="row" style="gap:5px;align-items:center;">
            ${micState.selfAudioUrl ? `<button type="button" class="btn btn-ghost btn-xs" data-vl-play-self title="${t('Eigene Aufnahme anhören', 'Hear your own recording')}">▶ ${t('Ich', 'Me')}</button>` : ''}
            <span class="tag ${micState.passed ? 'tag-emerald' : 'tag-gold'}" style="font-size:0.6rem;">${micState.engine === 'acoustic' ? '🎙️ Acoustic' : '🎙️ Live STT'}</span>
          </div>
        </div>
        <div style="font-size:0.74rem;margin-top:3px;opacity:0.95;">${esc(detailTxt)}</div>
        ${chipsHtml}
      </div>
    `;
  }

  function finishAndCollectRewards() {
    cleanupIlonggoLingo();
    const pct = Math.min(100, Math.max(60, sessionLessonsDone > 0 ? sessionBestAcc : 74));
    onComplete?.({
      pct,
      grade: gradeFromScore(pct),
      won: true,
      outcomeSummary:
        sessionLessonsDone > 0
          ? `🦉 Velvet Lingo Ilonggo: +${sessionTotalXp} XP (${sessionLessonsDone} lesson${sessionLessonsDone > 1 ? 's' : ''}, 🔥 ${profile.streakDays}-day streak, 👑 ${getTotalCrowns()} crowns)!`
          : `🦉 Practiced Velvet Lingo Ilonggo (🔥 ${profile.streakDays}-day streak, ⚡ ${profile.xp} XP)!`,
      streak: Math.max(1, profile.streakDays),
      coopBonus: true,
      practiceMode: getMinigameAssists().practiceMode
    });
  }

  function renderWaveformHtml() {
    return `
      <span class="vl-waveform ${isSpeakingNow ? 'is-speaking' : ''}" aria-hidden="true">
        <i></i><i></i><i></i><i></i><i></i><i></i><i></i>
      </span>
    `;
  }

  function renderSyllableBarHtml(word) {
    const { syllables, vowelSplits } = getWordLearningMeta(word);
    if (!syllables.length) return '';
    const splitBadge = vowelSplits && vowelSplits.length
      ? `<div class="vl-vsplit-badge" title="${t('Zwei Vokale nebeneinander werden im Ilonggo IMMER komplett getrennt gesprochen!', 'Two vowels side-by-side are ALWAYS pronounced completely separately in Ilonggo!')}">
           <span>✂️ ${t('Vokale trennen:', 'Separate vowels:')}</span>
           ${vowelSplits.map((sp) => `<span class="vl-vsplit-pair"><strong>${esc(sp.before)}</strong><span class="vl-vsplit-bar">|</span><strong>${esc(sp.after)}</strong></span>`).join(' ')}
         </div>`
      : '';
    return `
      <div class="vl-syl-row" title="${t('Betonte Silben leuchten beim Sprechen golden auf!', 'Stressed syllables glow gold in rhythm with audio!')}">
        ${syllables
          .map((s, idx) => {
            if (s.gap) return '<span class="vl-syl-gap"></span>';
            const prev = syllables[idx - 1];
            const dot = prev && !prev.gap ? '<span class="vl-syl-dot">·</span>' : '';
            return `${dot}<span class="vl-syl-pill ${s.stress ? 'is-stress' : ''}">${esc(s.text)}</span>`;
          })
          .join('')}
      </div>
      ${splitBadge}
    `;
  }

  function renderGrammarLegoHtml(word) {
    const { grammarChips } = getWordLearningMeta(word);
    if (!grammarChips.length) return '';
    return `
      <div class="vl-lego-row">
        ${grammarChips
          .map((ch) => {
            const gl = profile.lang === 'en' ? ch.glossEn : ch.glossDe;
            return `
              <button type="button" class="vl-lego-chip is-${ch.role}" data-vl-speak="${esc(ch.text)}" title="Tap to hear word">
                <span class="vl-lego-word">${esc(ch.text)}</span>
                ${gl ? `<span class="vl-lego-gloss">${ch.badge} ${esc(gl)}</span>` : ''}
              </button>
            `;
          })
          .join('')}
      </div>
    `;
  }

  function renderDailyGoalRingHtml() {
    const pct = Math.min(100, Math.round((profile.dailyXp / DAILY_GOAL_XP) * 100));
    const r = 19;
    const circ = 2 * Math.PI * r;
    const offset = circ * (1 - pct / 100);
    return `
      <div class="vl-goal-ring" title="${t(`Tagesziel: ${profile.dailyXp}/${DAILY_GOAL_XP} XP`, `Daily Goal: ${profile.dailyXp}/${DAILY_GOAL_XP} XP`)}">
        <svg width="46" height="46" viewBox="0 0 46 46">
          <circle cx="23" cy="23" r="${r}" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="4.5"/>
          <circle cx="23" cy="23" r="${r}" fill="none" stroke="${pct >= 100 ? '#fde047' : '#22c55e'}" stroke-width="4.5" stroke-linecap="round"
            stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" transform="rotate(-90 23 23)"/>
          <text x="23" y="26" text-anchor="middle" fill="#fef08a" font-size="10" font-weight="900">${pct >= 100 ? '🏆' : `${pct}%`}</text>
        </svg>
        <div style="line-height:1.15;">
          <div style="font-size:0.62rem;color:#94a3b8;font-weight:800;">${t('TAGESZIEL', 'DAILY GOAL')}</div>
          <div style="font-size:0.76rem;color:#fef08a;font-weight:900;">${profile.dailyXp}/${DAILY_GOAL_XP} XP</div>
        </div>
      </div>
    `;
  }

  function renderTopStatsHtml() {
    const dueCnt = getDueReviewWordIds().length;
    const spkIcon = profile.speakerMode === 'angelo' ? '👨 Angelo' : profile.speakerMode === 'alternate' ? '🎲 Mix' : '👩 Blessica';
    return `
      <div class="vl-header">
        <div class="row" style="gap:6px;align-items:center;flex-wrap:wrap;">
          <span class="tag tag-emerald" style="font-size:0.72rem;">🦉🌺 VELVET LINGO · ILONGGO</span>
          <span class="vl-stat-pill" title="Daily Streak">🔥 <strong>${profile.streakDays}</strong></span>
          <span class="vl-stat-pill" title="Total XP">⚡ <strong>${profile.xp}</strong></span>
          <span class="vl-stat-pill" title="Mastery Crowns">👑 <strong>${getTotalCrowns()}</strong></span>
          <button type="button" class="btn btn-ghost btn-xs" data-vl-cycle-voice title="${t('Filipinische Stimme wechseln (Blessica / Angelo / Mix)', 'Switch Filipino Neural Voice (Blessica / Angelo / Mix)')}">🔊 ${spkIcon}</button>
          <button type="button" class="btn ${profile.graxCoach !== false ? 'btn-gold' : 'btn-ghost'} btn-xs" data-vl-toggle-grax title="${t('GraxDRE Sprach-Lob & Coaching an/aus', 'Toggle GraxDRE Live Voice Praise & Coaching')}">💖 GraxDRE: ${profile.graxCoach !== false ? 'ON' : 'OFF'}</button>
          ${micState.supported ? `<button type="button" class="btn ${profile.autoMic ? 'btn-emerald' : 'btn-ghost'} btn-xs" data-vl-toggle-automic title="${t('Mikrofon auf Sprech-Übungen automatisch nach dem Vorsprechen starten', 'Auto-start microphone right after native audio on speaking exercises')}">🎙️ Auto-Mic: ${profile.autoMic ? 'ON' : 'OFF'}</button>` : ''}
        </div>
        <div class="row" style="gap:4px;align-items:center;flex-wrap:wrap;">
          <div class="vl-lang-toggle" role="group">
            <button type="button" class="btn btn-xs ${profile.lang === 'de' ? 'btn-gold' : 'btn-ghost'}" data-vl-lang="de">🇩🇪</button>
            <button type="button" class="btn btn-xs ${profile.lang === 'en' ? 'btn-gold' : 'btn-ghost'}" data-vl-lang="en">🇬🇧</button>
            <button type="button" class="btn btn-xs ${profile.lang === 'both' ? 'btn-gold' : 'btn-ghost'}" data-vl-lang="both">🌍</button>
          </div>
          ${view !== 'path' ? `<button type="button" class="btn btn-ghost btn-xs" data-vl-nav="path">🗺️ ${t('Pfad', 'Path')}</button>` : ''}
          ${view !== 'guide' ? `<button type="button" class="btn btn-ghost btn-xs" data-vl-open-guide="all:phrases">📖 ${t('Wörterbuch', 'Guide')}</button>` : ''}
          ${view === 'path' ? `<button type="button" class="btn btn-primary btn-xs" data-vl-due>🧠 ${t('Review', 'Review')}${dueCnt > 0 ? ` (${dueCnt})` : ''}</button>` : ''}
          <button type="button" class="btn btn-ghost btn-xs" data-vl-collect>✓ ${t('Fertig', 'Done')}</button>
          <button type="button" class="btn btn-ghost btn-xs" data-close-modal title="Close">✕</button>
        </div>
      </div>
    `;
  }

  function renderPathHtml() {
    const recId = getNextRecommendedLessonId();
    const dueIds = getDueReviewWordIds();
    const learnedWordsCount = Object.values(profile.wordStats).filter((s) => (s.stage || 0) >= 1).length;
    const masteredWordsCount = Object.values(profile.wordStats).filter((s) => (s.stage || 0) >= 4).length;

    return `
      <div class="vl-welcome-banner">
        ${renderIloiloOwlSvg(profile.dailyXp >= DAILY_GOAL_XP ? 'cheer' : 'happy', 82)}
        <div style="flex:1;min-width:190px;">
          <div style="font-weight:900;font-size:1.06rem;color:#fef08a;">
            ${t(`Maayong adlaw, ${esc(p1Name)}! Bereit für Ilonggo?`, `Maayong adlaw, ${esc(p1Name)}! Ready for Ilonggo?`)}
          </div>
          <p style="margin:3px 0 8px;font-size:0.78rem;color:#e2e8f0;line-height:1.35;">
            ${t(
              `Mit <strong>Silben-Rhythmus</strong>, <strong>Farb-Grammatik</strong>, echter filipinischer Stimme 🔊 &amp; <strong>Spaced Repetition</strong> für <strong>${esc(wifeName)}</strong>! (${learnedWordsCount}/${allWordsArr.length} gelernt · ${masteredWordsCount} ⭐ stark)`,
              `With <strong>syllable rhythm</strong>, <strong>color-coded grammar</strong>, real Filipino voice 🔊 &amp; <strong>SM-2 Spaced Repetition</strong> for <strong>${esc(wifeName)}</strong>! (${learnedWordsCount}/${allWordsArr.length} learned · ${masteredWordsCount} ⭐ strong)`
            )}
          </p>
          <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
            <button type="button" class="btn btn-gold btn-sm vl-tactile vl-focusable" data-vl-start-lesson="${recId}">
              ▶ ${t('Nächste Lektion starten!', 'Start Next Lesson!')}
            </button>
            ${dueIds.length > 0 ? `<button type="button" class="btn btn-primary btn-xs vl-tactile vl-focusable" data-vl-due>🧠 ${t(`${dueIds.length} fällige Wörter üben`, `Review ${dueIds.length} Due Words`)}</button>` : ''}
            <button type="button" class="btn btn-ghost btn-xs vl-focusable" data-vl-open-guide="all:sounds">
              🔤 ${t('Laute & Geheimnisse', 'Sounds & Secrets')}
            </button>
          </div>
        </div>
        ${renderDailyGoalRingHtml()}
      </div>

      <div class="vl-path-units">
        ${ILONGGO_UNITS.map((u) => {
          const unitDone = u.lessons.filter((l) => profile.completedLessons[l.id]).length;
          return `
            <div class="vl-unit-block">
              <div class="vl-unit-banner" style="background:${u.themeBg};border-color:${u.themeCol};">
                <div style="min-width:0;flex:1;">
                  <div style="font-weight:900;font-size:0.96rem;color:#ffffff;">${u.icon} ${esc(t(u.titleDe, u.titleEn))}</div>
                  <div style="font-size:0.74rem;color:#f1f5f9;opacity:0.92;margin-top:2px;">${esc(t(u.subtitleDe, u.subtitleEn))}</div>
                </div>
                <div class="row" style="gap:6px;flex-shrink:0;">
                  <span class="tag tag-gold" style="font-size:0.68rem;">${unitDone}/${u.lessons.length} ✓</span>
                  <button type="button" class="btn btn-ghost btn-xs vl-focusable" data-vl-open-guide="${u.id}:phrases">📖 ${t('Leitfaden', 'Guide')}</button>
                </div>
              </div>

              <div class="vl-nodes-snake">
                ${u.lessons.map((l, idx) => {
                  const prog = profile.completedLessons[l.id];
                  const crowns = prog?.crowns || 0;
                  const isNext = l.id === recId;
                  const offsetClass = idx === 1 ? 'is-shift-right' : idx === 2 ? 'is-shift-left' : '';
                  const starsStr = crowns > 0 ? '👑'.repeat(Math.min(3, crowns)) : '☆ ☆ ☆';
                  return `
                    <div class="vl-node-wrap ${offsetClass}">
                      ${isNext ? `<div class="vl-start-bubble">${t('START!', 'START!')}</div>` : ''}
                      <button
                        type="button"
                        class="vl-lesson-node vl-focusable ${crowns > 0 ? 'is-done' : ''} ${isNext ? 'is-next' : ''}"
                        style="--u-col:${u.themeCol};"
                        data-vl-start-lesson="${l.id}"
                      >
                        <span class="vl-node-ico">${l.icon}</span>
                      </button>
                      <div class="vl-node-lbl">${esc(t(l.titleDe, l.titleEn))}</div>
                      <div class="vl-node-stars">${starsStr}</div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderGuideHtml() {
    const unitsToShow = guideUnitId === 'all' ? ILONGGO_UNITS : ILONGGO_UNITS.filter((u) => u.id === guideUnitId);
    return `
      <div class="between" style="gap:8px;flex-wrap:wrap;padding:2px 0;">
        <div class="row" style="gap:5px;flex-wrap:wrap;">
          <button type="button" class="btn btn-sm vl-focusable ${guideTab === 'phrases' ? 'btn-gold' : 'btn-ghost'}" data-vl-guide-tab="phrases">📖 ${t('Phrasenbuch (74)', 'Phrasebook (74)')}</button>
          <button type="button" class="btn btn-sm vl-focusable ${guideTab === 'sounds' ? 'btn-gold' : 'btn-ghost'}" data-vl-guide-tab="sounds">🔤 ${t('Laute & Grammatik-Tricks', 'Sounds & Grammar Keys')}</button>
        </div>
        ${guideTab === 'phrases' ? `
          <div class="row" style="gap:4px;flex-wrap:wrap;">
            <button type="button" class="btn btn-xs vl-focusable ${guideUnitId === 'all' ? 'btn-primary' : 'btn-ghost'}" data-vl-open-guide="all:phrases">🌟</button>
            ${ILONGGO_UNITS.map((u) => `<button type="button" class="btn btn-xs vl-focusable ${guideUnitId === u.id ? 'btn-primary' : 'btn-ghost'}" data-vl-open-guide="${u.id}:phrases">${u.icon}</button>`).join('')}
          </div>
        ` : ''}
      </div>

      ${guideTab === 'sounds' ? `
        <div class="vl-guide-list">
          ${ILONGGO_GRAMMAR_KEYS.map((gk) => `
            <div class="vl-guide-section" style="border-color:${gk.color};">
              <div style="font-weight:900;font-size:0.98rem;color:${gk.color};">${gk.icon} ${esc(t(gk.titleDe, gk.titleEn))}</div>
              <p style="margin:4px 0 10px;font-size:0.8rem;color:#e2e8f0;line-height:1.4;">${esc(t(gk.descDe, gk.descEn))}</p>
              <div class="vl-phrase-grid">
                ${gk.examples.map((ex) => `
                  <button type="button" class="vl-phrase-card vl-sound-card vl-focusable" data-vl-speak="${esc(ex.tts || ex.hil)}">
                    <div class="between" style="gap:6px;align-items:center;">
                      <strong style="color:#ffffff;font-size:0.96rem;">${esc(ex.hil)}</strong>
                      <span class="tag tag-emerald" style="font-size:0.65rem;">🔊</span>
                    </div>
                    <div style="font-size:0.75rem;color:#fef08a;margin-top:4px;text-align:left;">${esc(t(ex.noteDe, ex.noteEn))}</div>
                  </button>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      ` : `
        <div class="vl-guide-list">
          ${unitsToShow.map((u) => {
            const unitWords = allWordsArr.filter((w) => w.unitId === u.id);
            return `
              <div class="vl-guide-section">
                <div class="between" style="gap:8px;margin-bottom:8px;flex-wrap:wrap;">
                  <strong style="color:#fef08a;font-size:0.95rem;">${u.icon} ${esc(t(u.titleDe, u.titleEn))}</strong>
                  <button type="button" class="btn btn-gold btn-xs vl-focusable" data-vl-start-lesson="${u.lessons[0].id}">▶ ${t('Einheit starten', 'Start Unit')}</button>
                </div>
                <div class="vl-phrase-grid">
                  ${unitWords.map((w) => {
                    const st = profile.wordStats[w.id];
                    const stageInfo = getWordStageInfo(st);
                    const { scene, vowelSplits } = getWordLearningMeta(w);
                    return `
                      <div class="vl-phrase-card">
                        <div class="between" style="gap:6px;align-items:flex-start;">
                          <div class="row" style="gap:7px;align-items:center;">
                            <span style="font-size:1.35rem;">${scene.emoji}</span>
                            <div>
                              <div style="font-weight:900;font-size:0.98rem;color:#ffffff;">${esc(w.hil)}</div>
                              <div style="font-size:0.7rem;color:#7dd3fc;font-weight:700;">/${esc(w.phonetic)}/${vowelSplits.length ? ` · <span style="color:#f9a8d4;">✂️ ${vowelSplits.map((sp) => `${esc(sp.before)}|${esc(sp.after)}`).join(' ')}</span>` : ''}</div>
                            </div>
                          </div>
                          <div class="row" style="gap:4px;flex-shrink:0;">
                            <button type="button" class="btn btn-primary btn-xs vl-focusable" data-vl-speak="${esc(wordTtsText(w))}" title="Normal">🔊</button>
                            <button type="button" class="btn btn-ghost btn-xs vl-focusable" data-vl-speak-slow="${esc(wordTtsText(w))}" title="Slow">🐢</button>
                            ${micState.supported ? `<button type="button" class="btn ${micState.listening && micState.wordId === w.id ? 'btn-crimson vl-mic-pulse' : 'btn-gold'} btn-xs vl-focusable" data-vl-guide-mic="${esc(w.id)}" title="${t('Ins Mikro nachsprechen & prüfen', 'Repeat into mic & check')}">🎙️</button>` : ''}
                          </div>
                        </div>
                        <div class="between" style="margin-top:6px;gap:6px;align-items:center;">
                          <span style="font-weight:800;font-size:0.84rem;color:#fef08a;">${esc(wordMeaning(w))}</span>
                          <span style="font-size:0.64rem;font-weight:800;color:${stageInfo.col};">${stageInfo.icon} ${esc(t(stageInfo.de, stageInfo.en))}</span>
                        </div>
                        <div style="font-size:0.7rem;color:#bbf7d0;margin-top:4px;line-height:1.3;">💡 ${esc(wordTip(w))}</div>
                        ${renderMicFeedbackHtml(w, { compact: true })}
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    `;
  }

  function renderLessonHtml() {
    const L = activeLesson;
    const step = currentStep();
    if (!L || !step) return '';
    const stepKey = `${L.id}_${L.idx}`;
    const enterCls = stepKey !== lastAnimatedStepKey ? 'vl-anim-enter' : '';
    lastAnimatedStepKey = stepKey;
    const progressPct = Math.min(100, Math.round((L.idx / Math.max(1, L.queue.length)) * 100));
    const heartsIcons = '❤️'.repeat(L.hearts) + '🖤'.repeat(Math.max(0, 5 - L.hearts));
    const owlMood = L.checked ? (L.isCorrect ? 'cheer' : 'thinking') : L.combo >= 3 ? 'excited' : 'happy';

    const zeroHeartsBar =
      L.hearts <= 0
        ? `<div class="vl-refill-banner">
             <span>💖 ${t('Keine Herzen mehr — kein Stress, lern einfach weiter!', 'Out of hearts — keep learning stress-free!')}</span>
             <button type="button" class="btn btn-gold btn-xs vl-tactile vl-focusable" data-vl-refill-hearts>💖 ${t('Herzen auffüllen', 'Refill Free')}</button>
           </div>`
        : '';

    const badgeTag = step.isRetry
      ? `<span class="tag tag-gold" style="align-self:flex-start;">💪 ${t('Wiederholung — diesmal sitzt es!', 'Mistake Mastery — you’ve got this!')}</span>`
      : step.isInterleaved
      ? `<span class="tag tag-violet" style="align-self:flex-start;">🧠 ${t('Langzeit-Check aus früherer Lektion!', 'Memory Boost from earlier lesson!')}</span>`
      : '';

    let bodyHtml = '';

    if (step.kind === 'intro') {
      const w = step.word;
      bodyHtml = `
        <div class="vl-card-center ${enterCls}">
          <span class="tag tag-violet">✨ ${t('NEUES ILONGGO-WORT · SCHAU, HÖR & VERSTEH', 'NEW ILONGGO WORD · SEE, HEAR & UNDERSTAND')}</span>
          <div style="margin-top:10px;">${renderWordSceneSvg(w, 92)}</div>
          <div class="vl-big-phrase">${esc(w.hil)}</div>
          ${renderSyllableBarHtml(w)}
          <div class="row" style="gap:8px;justify-content:center;margin:10px 0;align-items:center;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm vl-tactile" data-vl-speak="${esc(wordTtsText(w))}">🔊 ${t('Anhören', 'Listen')} [X] ${renderWaveformHtml()}</button>
            <button type="button" class="btn btn-ghost btn-sm vl-tactile" data-vl-speak-slow="${esc(wordTtsText(w))}">🐢 ${t('Langsam', 'Slow')} [LB]</button>
            ${micState.supported ? `
              <button type="button" class="btn ${micState.listening ? 'btn-crimson vl-mic-pulse' : 'btn-gold'} btn-sm vl-tactile" data-vl-mic-speak>
                ${micState.listening ? `⏹️ ${t('Stoppen & Prüfen', 'Stop & Check')} [M]` : `🎙️ ${t('Nachsprechen & Prüfen', 'Repeat & Check')} [M]`}
              </button>
            ` : ''}
          </div>
          ${renderMicFeedbackHtml(w)}
          <div class="vl-meaning-box">
            <div style="font-size:1.14rem;font-weight:900;color:#fef08a;">${esc(wordMeaning(w))}</div>
            ${renderGrammarLegoHtml(w)}
            <div style="font-size:0.74rem;color:#cbd5e1;margin-top:5px;">🧩 ${esc(w.literal)}</div>
          </div>
          <div class="vl-tip-box">
            ${renderIloiloOwlSvg('happy', 56)}
            <div style="font-size:0.8rem;color:#dcfce7;line-height:1.38;text-align:left;">
              <strong>🦉 Linga-Tipp:</strong> ${esc(wordTip(w))}
            </div>
          </div>
        </div>
      `;
    } else if (step.kind === 'picture_pick') {
      const w = step.word;
      bodyHtml = `
        <div class="vl-card-center ${enterCls}" style="padding:12px;">
          <div class="vl-q-kicker">🖼️ ${t('WELCHER ILONGGO-AUSDRUCK PASST ZU DIESEM BILD?', 'WHICH ILONGGO PHRASE MATCHES THIS SCENE?')}</div>
          <div class="row" style="gap:14px;justify-content:center;align-items:center;margin:10px 0;flex-wrap:wrap;">
            ${renderWordSceneSvg(w, 96)}
            <div style="text-align:left;max-width:340px;">
              <div style="font-size:1.25rem;font-weight:900;color:#fef08a;">${esc(wordMeaning(w))}</div>
              <div class="row" style="gap:6px;margin-top:8px;align-items:center;">
                <button type="button" class="btn btn-primary btn-xs vl-tactile" data-vl-speak="${esc(wordTtsText(w))}">🔊 ${t('Klang-Tipp', 'Audio Hint')} [X] ${renderWaveformHtml()}</button>
                <button type="button" class="btn btn-ghost btn-xs" data-vl-speak-slow="${esc(wordTtsText(w))}">🐢 [LB]</button>
              </div>
            </div>
          </div>
        </div>
        <div class="vl-options-grid ${enterCls}">
          ${step.options.map((opt, oi) => {
            const picked = L.selectedOptId === opt.id;
            let stateCls = picked ? 'is-selected' : '';
            if (L.checked) {
              if (opt.id === w.id) stateCls = 'is-correct';
              else if (picked) stateCls = 'is-wrong vl-shake';
            }
            return `
              <button type="button" class="vl-opt-btn vl-tactile vl-lesson-choice vl-focusable ${stateCls}" data-vl-pick-opt="${opt.id}" ${L.checked ? 'disabled' : ''}>
                <span class="vl-opt-key">${oi + 1}</span>
                <div style="text-align:left;min-width:0;flex:1;">
                  <div style="font-weight:900;font-size:0.98rem;">${esc(opt.hil)}</div>
                  <div style="font-size:0.68rem;color:#7dd3fc;">/${esc(opt.phonetic)}/</div>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      `;
    } else if (step.kind === 'mc_hil_to_tr' || step.kind === 'mc_tr_to_hil') {
      const isHilPrompt = step.kind === 'mc_hil_to_tr';
      const w = step.word;
      bodyHtml = `
        <div class="vl-prompt-row ${enterCls}">
          ${renderIloiloOwlSvg(owlMood, 68)}
          <div class="vl-speech-bubble">
            <div class="vl-q-kicker">${isHilPrompt ? t('Was bedeutet das auf Ilonggo?', 'What does this mean in Ilonggo?') : t('Wie sagt man das auf Ilonggo?', 'How do you say this in Ilonggo?')}</div>
            <div class="vl-q-text">${esc(isHilPrompt ? w.hil : wordMeaning(w))}</div>
            ${isHilPrompt ? `
              ${renderSyllableBarHtml(w)}
              <div class="row" style="gap:6px;margin-top:6px;align-items:center;flex-wrap:wrap;">
                <button type="button" class="btn btn-primary btn-xs vl-tactile" data-vl-speak="${esc(wordTtsText(w))}">🔊 ${t('Hören', 'Speak')} [X] ${renderWaveformHtml()}</button>
                <button type="button" class="btn btn-ghost btn-xs" data-vl-speak-slow="${esc(wordTtsText(w))}">🐢 [LB]</button>
              </div>
            ` : ''}
          </div>
        </div>
        <div class="vl-options-grid ${enterCls}">
          ${step.options.map((opt, oi) => {
            const picked = L.selectedOptId === opt.id;
            let stateCls = picked ? 'is-selected' : '';
            if (L.checked) {
              if (opt.id === w.id) stateCls = 'is-correct';
              else if (picked) stateCls = 'is-wrong vl-shake';
            }
            const sc = getWordLearningMeta(opt).scene;
            return `
              <button type="button" class="vl-opt-btn vl-tactile vl-lesson-choice vl-focusable ${stateCls}" data-vl-pick-opt="${opt.id}" ${L.checked ? 'disabled' : ''}>
                <span class="vl-opt-key">${oi + 1}</span>
                <span style="font-size:1.2rem;">${sc.emoji}</span>
                <div style="text-align:left;min-width:0;flex:1;">
                  <div style="font-weight:800;font-size:0.94rem;">${esc(isHilPrompt ? wordMeaning(opt) : opt.hil)}</div>
                  ${!isHilPrompt ? `<div style="font-size:0.68rem;color:#7dd3fc;">/${esc(opt.phonetic)}/</div>` : ''}
                </div>
              </button>
            `;
          }).join('')}
        </div>
      `;
    } else if (step.kind === 'listen_pick') {
      const w = step.word;
      bodyHtml = `
        <div class="vl-card-center ${enterCls}" style="margin-bottom:4px;">
          <div class="vl-q-kicker">🎧 ${t('HÖRTRAINING · HÖR GENAU ZU & WÄHLE DIE BEDEUTUNG!', 'EAR TRAINING · LISTEN & PICK THE MEANING!')}</div>
          <div class="row" style="gap:10px;justify-content:center;margin:12px 0;flex-wrap:wrap;">
            <button type="button" class="btn btn-gold vl-listen-big vl-tactile" data-vl-speak="${esc(wordTtsText(w))}">🔊 ${t('Abspielen', 'Play Audio')} [X] ${renderWaveformHtml()}</button>
            <button type="button" class="btn btn-primary vl-listen-slow vl-tactile" data-vl-speak-slow="${esc(wordTtsText(w))}">🐢 ${t('Langsam', 'Slow')} [LB]</button>
          </div>
          ${L.showListenPeek || L.checked
            ? `<div style="margin-top:4px;"><div style="font-size:1rem;color:#fef08a;font-weight:900;">„${esc(w.hil)}“</div>${renderSyllableBarHtml(w)}</div>`
            : `<button type="button" class="btn btn-ghost btn-xs" data-vl-peek>👁️ ${t('Anfänger-Hilfe: Silben & Text zeigen', 'Beginner Hint: Show Syllables')} [RB]</button>`}
        </div>
        <div class="vl-options-grid ${enterCls}">
          ${step.options.map((opt, oi) => {
            const picked = L.selectedOptId === opt.id;
            let stateCls = picked ? 'is-selected' : '';
            if (L.checked) {
              if (opt.id === w.id) stateCls = 'is-correct';
              else if (picked) stateCls = 'is-wrong vl-shake';
            }
            const sc = getWordLearningMeta(opt).scene;
            return `
              <button type="button" class="vl-opt-btn vl-tactile vl-lesson-choice vl-focusable ${stateCls}" data-vl-pick-opt="${opt.id}" ${L.checked ? 'disabled' : ''}>
                <span class="vl-opt-key">${oi + 1}</span>
                <span style="font-size:1.2rem;">${sc.emoji}</span>
                <div style="text-align:left;min-width:0;flex:1;">
                  <div style="font-weight:800;font-size:0.94rem;">${esc(wordMeaning(opt))}</div>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      `;
    } else if (step.kind === 'fill_blank') {
      const w = step.word;
      const fb = step.fillBlank;
      const slotTxt = L.selectedBlankTok || '____';
      bodyHtml = `
        <div class="vl-prompt-row ${enterCls}">
          ${renderIloiloOwlSvg(owlMood, 66)}
          <div class="vl-speech-bubble">
            <div class="vl-q-kicker">✏️ ${t('ERGÄNZE DAS FEHLENDE ILONGGO-WORT!', 'COMPLETE THE MISSING ILONGGO WORD!')}</div>
            <div style="font-size:0.86rem;color:#fef08a;font-weight:800;margin-top:3px;">${esc(wordMeaning(w))}</div>
            <div class="vl-blank-sentence">
              ${fb.before ? `<span>${esc(fb.before)}</span>` : ''}
              <span class="vl-blank-slot ${L.selectedBlankTok ? 'is-filled' : ''} ${L.checked ? (L.isCorrect ? 'is-correct' : 'is-wrong') : ''}">${esc(slotTxt)}</span>
              ${fb.after ? `<span>${esc(fb.after)}</span>` : ''}
            </div>
            <div style="font-size:0.7rem;color:#cbd5e1;margin-top:4px;">🧩 ${esc(w.literal)}</div>
          </div>
        </div>
        <div class="vl-options-grid ${enterCls}">
          ${fb.shuffledChoices.map((tok, oi) => {
            const picked = L.selectedBlankTok === tok;
            let stateCls = picked ? 'is-selected' : '';
            if (L.checked) {
              if (tok.toLowerCase() === fb.answer.toLowerCase()) stateCls = 'is-correct';
              else if (picked) stateCls = 'is-wrong vl-shake';
            }
            return `
              <button type="button" class="vl-opt-btn vl-tactile vl-lesson-choice vl-focusable ${stateCls}" data-vl-pick-blank="${esc(tok)}" ${L.checked ? 'disabled' : ''}>
                <span class="vl-opt-key">${oi + 1}</span>
                <div style="font-weight:900;font-size:1rem;">${esc(tok)}</div>
              </button>
            `;
          }).join('')}
        </div>
      `;
    } else if (step.kind === 'word_bank') {
      const w = step.word;
      const usedIds = new Set(L.builtTiles.map((x) => x.id));
      bodyHtml = `
        <div class="vl-prompt-row ${enterCls}">
          ${renderWordSceneSvg(w, 72)}
          <div class="vl-speech-bubble">
            <div class="vl-q-kicker">🧩 ${t('BAUE DIESEN SATZ AUF ILONGGO!', 'BUILD THIS SENTENCE IN ILONGGO!')}</div>
            <div class="vl-q-text">${esc(wordMeaning(w))}</div>
            <div style="font-size:0.72rem;color:#cbd5e1;margin-top:3px;">💡 ${esc(w.literal)}</div>
          </div>
        </div>

        <div class="vl-answer-tray ${L.checked ? (L.isCorrect ? 'is-correct' : 'is-wrong vl-shake') : ''}">
          ${L.builtTiles.length === 0
            ? `<span class="dim" style="font-size:0.8rem;">${t('Tippe auf die Wortbausteine unten (jedes Wort spricht beim Tippen!)…', 'Tap word tiles below (each tile speaks its Ilonggo sound!)…')}</span>`
            : L.builtTiles.map((tile, ti) => `
                <button type="button" class="vl-word-chip is-placed vl-chip-pop vl-focusable" data-vl-remove-tile="${ti}" ${L.checked ? 'disabled' : ''}>${esc(tile.text)}</button>
              `).join('')}
        </div>

        <div class="vl-word-bank">
          ${step.initialBank.map((tile) => {
            const used = usedIds.has(tile.id);
            return `
              <button
                type="button"
                class="vl-word-chip vl-tactile vl-lesson-choice vl-focusable ${used ? 'is-used' : ''}"
                data-vl-add-tile="${esc(tile.id)}"
                ${used || L.checked ? 'disabled' : ''}
              >${esc(tile.text)}</button>
            `;
          }).join('')}
        </div>
      `;
    } else if (step.kind === 'match_pairs') {
      bodyHtml = `
        <div class="between ${enterCls}" style="margin-bottom:4px;gap:8px;align-items:center;">
          <div class="vl-q-kicker" style="margin:0;">🔗 ${t('VERBINDE ALLE 4 PAARE (TIPPEN SPIELT DEN KLANG AB!)', 'MATCH ALL 4 PAIRS (TAP ILONGGO TO HEAR IT!)')}</div>
          <span class="tag tag-emerald">${L.pairMatched.size}/4 ✓</span>
        </div>
        <div class="vl-pairs-grid ${enterCls}">
          <div class="vl-pairs-col">
            ${step.leftOrder.map((wid) => {
              const w = ILONGGO_WORDS[wid];
              const done = L.pairMatched.has(wid);
              const sel = L.pairSelLeft === wid;
              const wrong = L.pairWrongFlash && L.pairWrongFlash.l === wid;
              return `
                <button type="button" class="vl-pair-btn vl-tactile vl-lesson-choice vl-focusable ${done ? 'is-done' : ''} ${sel ? 'is-selected' : ''} ${wrong ? 'is-wrong vl-shake' : ''}" data-vl-pair-left="${wid}" ${done ? 'disabled' : ''}>
                  <strong>🔊 ${esc(w.hil)}</strong>
                  <small>/${esc(w.phonetic)}/</small>
                </button>
              `;
            }).join('')}
          </div>
          <div class="vl-pairs-col">
            ${step.rightOrder.map((wid) => {
              const w = ILONGGO_WORDS[wid];
              const done = L.pairMatched.has(wid);
              const sel = L.pairSelRight === wid;
              const wrong = L.pairWrongFlash && L.pairWrongFlash.r === wid;
              const sc = getWordLearningMeta(w).scene;
              return `
                <button type="button" class="vl-pair-btn vl-tactile vl-lesson-choice vl-focusable ${done ? 'is-done' : ''} ${sel ? 'is-selected' : ''} ${wrong ? 'is-wrong vl-shake' : ''}" data-vl-pair-right="${wid}" ${done ? 'disabled' : ''}>
                  <strong>${sc.emoji} ${esc(wordMeaning(w))}</strong>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;
    } else if (step.kind === 'speak_repeat') {
      const w = step.word;
      bodyHtml = `
        <div class="vl-card-center ${enterCls}">
          <span class="tag tag-gold">🎙️ ${t('MIKROFON-CHECK · HÖR ZU & SPRICH NACH!', 'MICROPHONE CHECK · LISTEN & REPEAT OUT LOUD!')}</span>
          <div style="margin-top:8px;">${renderWordSceneSvg(w, 84)}</div>
          <div class="vl-big-phrase" style="color:#fef08a;">„${esc(w.hil)}“</div>
          ${renderSyllableBarHtml(w)}
          <div style="font-size:0.94rem;font-weight:800;color:#ffffff;margin:6px 0;">= ${esc(wordMeaning(w))}</div>
          <div class="row" style="gap:8px;justify-content:center;margin:8px 0;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm vl-tactile" data-vl-speak="${esc(wordTtsText(w))}">🔊 ${t('Vorsprechen', 'Hear Model')} [X] ${renderWaveformHtml()}</button>
            <button type="button" class="btn btn-ghost btn-sm vl-tactile" data-vl-speak-slow="${esc(wordTtsText(w))}">🐢 ${t('Langsam', 'Slow')} [LB]</button>
          </div>
          ${!L.checked ? `
            <button type="button" class="btn ${micState.listening ? 'btn-crimson vl-mic-pulse' : 'btn-gold'} vl-listen-big vl-tactile vl-lesson-choice vl-focusable" style="margin-top:4px;" data-vl-mic-speak>
              ${micState.listening ? `⏹️ ${t('Hört zu… Stoppen & Prüfen [M]', 'Listening… Stop & Check [M]')}` : `🎙️ ${t('Ins Mikro nachsprechen [M / A]', 'Repeat Into Microphone [M / A]')}`}
            </button>
          ` : ''}
          ${renderMicFeedbackHtml(w)}
          ${!L.checked ? `
            <div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px;">
              <button type="button" class="btn btn-ghost btn-xs vl-focusable" data-vl-speak-skip>🔇 ${t('Gerade kein Mikro (Überspringen)', "Can't speak right now (Skip)")}</button>
            </div>
          ` : ''}
        </div>
      `;
    } else if (step.kind === 'couple_speak') {
      const w = step.word;
      bodyHtml = `
        <div class="vl-card-center ${enterCls}">
          <span class="tag tag-crimson">💞 ${t(`SPRECH-TRAINING & BONUS MIT ${esc(wifeName.toUpperCase())}!`, `SPEAKING PRACTICE & BONUS WITH ${esc(wifeName.toUpperCase())}!`)}</span>
          <div style="margin-top:8px;">${renderWordSceneSvg(w, 82)}</div>
          <div class="vl-big-phrase" style="color:#fef08a;">„${esc(w.hil)}“</div>
          ${renderSyllableBarHtml(w)}
          <div style="font-size:0.95rem;font-weight:800;color:#ffffff;margin:6px 0;">= ${esc(wordMeaning(w))}</div>
          <div class="row" style="gap:8px;justify-content:center;margin:8px 0;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm vl-tactile" data-vl-speak="${esc(wordTtsText(w))}">🔊 ${t('Vorsprechen', 'Hear Model')} [X] ${renderWaveformHtml()}</button>
            <button type="button" class="btn btn-ghost btn-sm vl-tactile" data-vl-speak-slow="${esc(wordTtsText(w))}">🐢 ${t('Langsam', 'Slow')} [LB]</button>
            ${micState.supported && !L.checked ? `
              <button type="button" class="btn ${micState.listening ? 'btn-crimson vl-mic-pulse' : 'btn-gold'} btn-sm vl-tactile vl-lesson-choice vl-focusable" data-vl-mic-speak>
                ${micState.listening ? `⏹️ ${t('Stoppen & Prüfen [M]', 'Stop & Check [M]')}` : `🎙️ ${t('Ins Mikro prüfen [M]', 'Check With Mic [M]')}`}
              </button>
            ` : ''}
          </div>
          ${renderMicFeedbackHtml(w)}
          ${!L.checked ? `
            <div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px;">
              <button type="button" class="btn btn-gold vl-tactile vl-lesson-choice vl-focusable" data-vl-couple-done="1">💖 ${t(`Laut gesagt / ${esc(wifeName)} hat gelächelt! (+20 XP)`, `Said Out Loud / Made ${esc(wifeName)} Smile! (+20 XP)`)}</button>
              <button type="button" class="btn btn-ghost btn-xs vl-lesson-choice vl-focusable" data-vl-couple-done="0">${t('Weiter', 'Skip')}</button>
            </div>
          ` : ''}
        </div>
      `;
    }

    let footerHtml = '';
    if (step.kind === 'intro') {
      footerHtml = `
        <div class="vl-lesson-footer">
          <span class="dim" style="font-size:0.74rem;">🎮 [A] ${t('Weiter', 'Continue')} · [X] 🔊 · [LB] 🐢 · [M] 🎙️</span>
          <button type="button" class="btn btn-gold vl-primary-cta vl-tactile vl-lesson-choice vl-focusable" data-vl-check>${t('Verstanden · Weiter!', 'Got It · Continue!')} [A] →</button>
        </div>
      `;
    } else if (step.kind === 'match_pairs' || step.kind === 'speak_repeat' || step.kind === 'couple_speak') {
      footerHtml = L.checked
        ? `
          <div class="vl-feedback-bar is-correct vl-drawer-up">
            <div class="row" style="gap:9px;align-items:center;min-width:0;flex:1;">
              <img src="assets/images/graxdre.jpg" alt="GraxDRE" style="width:40px;height:40px;border-radius:50%;object-fit:cover;object-position:top;border:2px solid #f472b6;flex-shrink:0;" onerror="this.style.display='none'" />
              <div style="min-width:0;flex:1;">
                <strong>✨ ${step.kind === 'match_pairs' ? t('Namit gid! Alle Paare perfekt verbunden!', 'Namit gid! All pairs matched!') : t(`Perfekt nachgesprochen! (${micState.score ?? 100}% Match!)`, `Great pronunciation! (${micState.score ?? 100}% match!)`)}</strong>
                <div style="font-size:0.74rem;opacity:0.95;color:#fce7f3;" id="vl-grax-feedback-quote">${lastGraxQuote ? `🇵🇭 GraxDRE: “${esc(lastGraxQuote)}”` : `+18 XP · ${t('Deine Aussprache sitzt!', 'Great rhythm!')}`}</div>
              </div>
            </div>
            <button type="button" class="btn btn-gold vl-primary-cta vl-tactile vl-focusable" data-vl-next>${t('WEITER', 'CONTINUE')} [A] →</button>
          </div>
        `
        : '';
    } else if (!L.checked) {
      if (step.kind === 'word_bank') {
        const canCheck = L.builtTiles.length > 0;
        footerHtml = `
          <div class="vl-lesson-footer">
            <span class="dim" style="font-size:0.74rem;">🎮 [A] ${t('Wort hinzufügen', 'Add Tile')} · [B] ${t('Rückgängig', 'Undo')} · [Y/RT] ${t('Prüfen', 'Check')}</span>
            <button type="button" class="btn ${canCheck ? 'btn-gold vl-tactile' : 'btn-ghost'} vl-primary-cta vl-focusable" data-vl-check ${canCheck ? '' : 'disabled'}>
              ${t('PRÜFEN', 'CHECK')} [Y / Enter]
            </button>
          </div>
        `;
      } else {
        // 1-of-4 Choice & Fill-in-the-Blank submit INSTANTLY on pick — zero extra button click needed!
        footerHtml = `
          <div class="vl-lesson-footer" style="padding:8px 14px;">
            <span class="dim" style="font-size:0.74rem;">⚡ ${t('1-Klick-Auswahl: Einfach Antwort antippen oder [A] / [1–4] drücken!', '1-Tap Answer: Just press [A] / [1–4] or tap an option to answer instantly!')}</span>
            <span class="dim" style="font-size:0.72rem;">[X] 🔊 · [LB] 🐢${step.kind === 'listen_pick' ? ' · [RB] 👁️' : ''}</span>
          </div>
        `;
      }
    } else {
      const w = step.word;
      footerHtml = `
        <div class="vl-feedback-bar ${L.isCorrect ? 'is-correct' : 'is-wrong'} vl-drawer-up">
          <div class="row" style="gap:9px;align-items:center;min-width:0;flex:1;">
            <img src="assets/images/graxdre.jpg" alt="GraxDRE" style="width:42px;height:42px;border-radius:50%;object-fit:cover;object-position:top;border:2px solid ${L.isCorrect ? '#f472b6' : '#fda4af'};flex-shrink:0;" onerror="this.style.display='none'" />
            <div style="min-width:0;flex:1;">
              <div style="font-weight:900;font-size:0.94rem;">
                ${L.isCorrect
                  ? `✨ ${L.combo >= 3 ? t(`Namit gid! ${L.combo}er Serie! 🔥`, `Namit gid! ${L.combo} in a row! 🔥`) : t('Namit gid! Richtig!', 'Namit gid! Correct!')}`
                  : `💡 ${t('Fast! Richtige Antwort:', 'Almost! Correct answer:')} <span style="color:#fef08a;">${esc(w.hil)}</span>`}
              </div>
              <div style="font-size:0.74rem;color:#f8fafc;margin-top:2px;">
                <strong>${esc(w.hil)}</strong> (/${esc(w.phonetic)}/) = <strong>${esc(wordMeaning(w))}</strong> · ${esc(w.literal)}
              </div>
              ${profile.graxCoach !== false ? `<div id="vl-grax-feedback-quote" style="font-size:0.73rem;color:#fce7f3;margin-top:3px;font-weight:700;">${lastGraxQuote ? `🇵🇭 GraxDRE: “${esc(lastGraxQuote)}”` : '🇵🇭 GraxDRE is cheering for you…'}</div>` : ''}
            </div>
          </div>
          <div class="row" style="gap:6px;flex-shrink:0;">
            <button type="button" class="btn btn-ghost btn-xs" data-vl-speak="${esc(wordTtsText(w))}" title="Replay [X]">🔊 [X]</button>
            <button type="button" class="btn btn-gold vl-primary-cta vl-tactile vl-focusable" data-vl-next>${t('WEITER', 'CONTINUE')} [A] →</button>
          </div>
        </div>
      `;
    }

    return `
      <div class="vl-lesson-top">
        <button type="button" class="btn btn-ghost btn-xs vl-focusable" data-vl-nav="path">← ${t('Pfad', 'Path')}</button>
        <div class="vl-progress-track">
          <div class="vl-progress-fill" style="width:${Math.max(6, progressPct)}%;">
            <span class="vl-progress-spark"></span>
          </div>
        </div>
        <span class="vl-hearts-pill">${heartsIcons}</span>
        ${L.combo >= 2 ? `<span class="tag tag-gold vl-combo-pop">🔥 ${L.combo}x</span>` : ''}
      </div>
      ${zeroHeartsBar}
      <div class="vl-lesson-body">
        ${badgeTag}
        ${bodyHtml}
      </div>
      ${footerHtml}
    `;
  }

  function renderCompleteHtml() {
    const L = activeLesson;
    const totalAttempted = Math.max(1, L.correctCount + L.wrongCount);
    const acc = Math.round((L.correctCount / totalAttempted) * 100);
    const nextIdx = allLessons.findIndex((x) => x.id === L.id) + 1;
    const nextLesson = nextIdx > 0 && nextIdx < allLessons.length ? allLessons[nextIdx] : allLessons[0];

    return `
      <div class="vl-complete-card vl-anim-enter">
        <div class="vl-crown-burst">👑</div>
        ${renderIloiloOwlSvg('cheer', 116)}
        <span class="tag tag-gold" style="font-size:0.82rem;margin-top:4px;">🏆 ${t('LEKTION GEMEISTERT!', 'LESSON MASTERED!')}</span>
        <h2 style="margin:5px 0 3px;color:#fef08a;">Kasadya gid! ${esc(t(L.titleDe, L.titleEn))}</h2>
        <p class="dim" style="margin:0 0 10px;font-size:0.82rem;">
          ${t(`Stark, ${esc(p1Name)}! Dein SM-2 Gedächtnis-Plan speichert jedes Wort automatisch für ${esc(wifeName)} 💖`, `Awesome, ${esc(p1Name)}! Your SM-2 memory schedule saved every word to impress ${esc(wifeName)} 💖`)}
        </p>
        ${lastGraxQuote ? `
          <div class="mini-card row" style="gap:10px;align-items:center;padding:9px 13px;margin-bottom:12px;max-width:520px;border-color:#f472b6;background:rgba(131,24,67,0.34);text-align:left;">
            <img src="assets/images/graxdre.jpg" alt="GraxDRE" style="width:46px;height:46px;border-radius:50%;object-fit:cover;object-position:top;border:2px solid #f472b6;flex-shrink:0;" onerror="this.style.display='none'" />
            <div style="font-size:0.8rem;color:#fce7f3;line-height:1.35;">
              <strong style="color:#fde047;">🇵🇭 GraxDRE:</strong> “${esc(lastGraxQuote)}”
            </div>
          </div>
        ` : ''}

        <div class="vl-complete-stats">
          <div class="vl-cstat"><span>⚡ XP</span><strong id="vl-xp-rollup">+${L.xpEarned}</strong></div>
          <div class="vl-cstat"><span>🎯 ${t('Genauigkeit', 'Accuracy')}</span><strong>${acc}%</strong></div>
          <div class="vl-cstat"><span>🔥 ${t('Beste Serie', 'Best Streak')}</span><strong>${L.bestCombo}x</strong></div>
        </div>

        <div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;margin-top:14px;">
          <button type="button" class="btn btn-gold vl-tactile vl-focusable" data-vl-start-lesson="${nextLesson.id}">
            ▶ ${t('Nächste Lektion:', 'Next Lesson:')} ${esc(t(nextLesson.titleDe, nextLesson.titleEn))}
          </button>
          <button type="button" class="btn btn-primary btn-sm vl-tactile vl-focusable" data-vl-nav="path">🗺️ ${t('Zurück zum Pfad', 'Back to Path')}</button>
          <button type="button" class="btn btn-ghost btn-sm vl-focusable" data-vl-collect>✓ ${t('Studio-Belohnung holen', 'Collect Studio Rewards')}</button>
        </div>
      </div>
    `;
  }

  function getFocusCandidates() {
    if (view === 'lesson') {
      const lessonChoices = [...container.querySelectorAll('.vl-lesson-choice:not([disabled])')];
      if (lessonChoices.length) return lessonChoices;
    }
    return [...container.querySelectorAll('.vl-focusable:not([disabled])')];
  }

  function applyGpFocus() {
    container.querySelectorAll('.gp-focus').forEach((el) => el.classList.remove('gp-focus'));
    const items = getFocusCandidates();
    if (!items.length) return;
    gpFocusIdx = ((gpFocusIdx % items.length) + items.length) % items.length;
    const cur = items[gpFocusIdx];
    cur.classList.add('gp-focus');
    try { cur.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch {}
  }

  function render() {
    if (!bodyEl) return;
    bodyEl.innerHTML = `
      ${renderTopStatsHtml()}
      ${view === 'path' ? renderPathHtml() : view === 'guide' ? renderGuideHtml() : view === 'lesson' ? renderLessonHtml() : renderCompleteHtml()}
    `;
    bindEvents();
    // Keep glowing Xbox focus immediately parked on Option #1 whenever a gamepad is connected!
    if (gamepad.getCount && gamepad.getCount() > 0) applyGpFocus();
  }

  function mountShell() {
    container.innerHTML = `
      <style>
        .vl-stage {
          position: relative;
          width: 100%;
          max-width: 940px;
          max-height: 94dvh;
          display: flex;
          flex-direction: column;
          gap: 10px;
          overflow-y: auto;
          background: linear-gradient(160deg, rgba(13, 27, 34, 0.99), rgba(20, 11, 34, 0.99));
          border: 2px solid rgba(52, 211, 153, 0.72);
          box-sizing: border-box;
        }
        .vl-body {
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 10px;
          flex: 1;
          min-height: 0;
        }
        .vl-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          flex-wrap: wrap;
          padding-bottom: 8px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.12);
        }
        .vl-stat-pill {
          padding: 3px 9px;
          border-radius: 99px;
          background: rgba(15, 23, 42, 0.88);
          border: 1px solid rgba(254, 240, 138, 0.36);
          font-size: 0.74rem;
          color: #fef08a;
          white-space: nowrap;
        }
        .vl-lang-toggle { display: inline-flex; gap: 3px; }
        .vl-goal-ring {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 5px 10px;
          border-radius: 14px;
          background: rgba(15, 23, 42, 0.8);
          border: 1.4px solid rgba(74, 222, 128, 0.42);
        }
        .vl-welcome-banner {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          padding: 12px 14px;
          border-radius: 16px;
          background: linear-gradient(135deg, rgba(22, 163, 74, 0.24), rgba(236, 72, 153, 0.16));
          border: 1.6px solid rgba(74, 222, 128, 0.45);
        }
        .vl-path-units { display: flex; flex-direction: column; gap: 16px; padding-bottom: 12px; }
        .vl-unit-block { display: flex; flex-direction: column; gap: 12px; }
        .vl-unit-banner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
          padding: 11px 14px;
          border-radius: 15px;
          border: 2px solid #22c55e;
        }
        .vl-nodes-snake { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 4px 0; }
        .vl-node-wrap { position: relative; display: flex; flex-direction: column; align-items: center; gap: 4px; }
        .vl-node-wrap.is-shift-right { transform: translateX(42px); }
        .vl-node-wrap.is-shift-left { transform: translateX(-42px); }
        .vl-start-bubble {
          padding: 2px 11px;
          border-radius: 99px;
          background: #fef08a;
          color: #14221a;
          font-size: 0.68rem;
          font-weight: 900;
          letter-spacing: 0.05em;
          margin-bottom: 2px;
          animation: vlBounce 1.15s infinite ease-in-out;
        }
        .vl-lesson-node {
          width: 72px;
          height: 72px;
          border-radius: 50%;
          border: 4px solid #ffffff;
          background: radial-gradient(circle at 35% 30%, var(--u-col, #22c55e), #0f172a 135%);
          box-shadow: 0 6px 0 rgba(0, 0, 0, 0.52);
          cursor: pointer;
          display: grid;
          place-items: center;
          transition: transform 0.1s ease, box-shadow 0.1s ease;
        }
        .vl-lesson-node:hover,
        .vl-lesson-node.gp-focus { transform: scale(1.08); border-color: #fef08a; }
        .vl-lesson-node:active { transform: translateY(4px); box-shadow: 0 2px 0 rgba(0, 0, 0, 0.52); }
        .vl-lesson-node.is-next {
          border-color: #fef08a;
          box-shadow: 0 6px 0 rgba(0, 0, 0, 0.52), 0 0 22px rgba(254, 240, 138, 0.62);
        }
        .vl-lesson-node.is-done { border-color: #fde047; }
        .vl-node-ico { font-size: 1.85rem; line-height: 1; }
        .vl-node-lbl { font-weight: 800; font-size: 0.78rem; color: #f8fafc; text-align: center; }
        .vl-node-stars { font-size: 0.72rem; color: #fde047; }

        /* Living Owl & Scene Artwork Animations */
        @keyframes vlBounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
        @keyframes vlOwlBreath { 0%, 100% { transform: scale(1) translateY(0); } 50% { transform: scale(1.03) translateY(-2px); } }
        @keyframes vlOwlCheer { 0%, 100% { transform: translateY(0) rotate(0deg); } 35% { transform: translateY(-8px) rotate(-4deg); } 70% { transform: translateY(-6px) rotate(4deg); } }
        @keyframes vlOwlBlink { 0%, 92%, 100% { transform: scaleY(1); } 96% { transform: scaleY(0.1); } }
        @keyframes vlSceneFloat { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
        @keyframes vlScenePulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.07); } }
        @keyframes vlCardEnter { from { opacity: 0; transform: translateY(10px) scale(0.985); } to { opacity: 1; transform: translateY(0) scale(1); } }
        @keyframes vlDrawerUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes vlChipPop { 0% { transform: scale(0.72); opacity: 0; } 70% { transform: scale(1.08); } 100% { transform: scale(1); opacity: 1; } }
        @keyframes vlShake { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-7px); } 45% { transform: translateX(7px); } 70% { transform: translateX(-4px); } 90% { transform: translateX(4px); } }
        @keyframes vlFloatXp { 0% { opacity: 0; transform: translate(-50%, 10px) scale(0.8); } 22% { opacity: 1; transform: translate(-50%, -12px) scale(1.12); } 100% { opacity: 0; transform: translate(-50%, -56px) scale(1); } }
        @keyframes vlWaveBar { 0%, 100% { transform: scaleY(0.28); } 50% { transform: scaleY(1); } }
        @keyframes vlMicPulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(244,63,94,0.75); } 50% { box-shadow: 0 0 0 10px rgba(244,63,94,0); } }

        .vl-owl-svg.is-idle { animation: vlOwlBreath 2.8s infinite ease-in-out; }
        .vl-owl-svg.is-cheer { animation: vlOwlCheer 0.75s infinite ease-in-out; }
        .vl-owl-svg.is-think { transform: rotate(-6deg); transition: transform 0.25s ease; }
        .vl-owl-eye { transform-box: fill-box; transform-origin: center; animation: vlOwlBlink 3.8s infinite; }
        .vl-scene-float { transform-box: fill-box; transform-origin: center; animation: vlSceneFloat 2.6s infinite ease-in-out; }
        .vl-scene-pulse { transform-box: fill-box; transform-origin: center; animation: vlScenePulse 1.8s infinite ease-in-out; }
        .vl-anim-enter { animation: vlCardEnter 0.24s ease-out both; }
        .vl-drawer-up { animation: vlDrawerUp 0.22s ease-out both; }
        .vl-chip-pop { animation: vlChipPop 0.18s ease-out both; }
        .vl-shake { animation: vlShake 0.36s ease-in-out; }
        .vl-mic-pulse { animation: vlMicPulse 1.1s infinite ease-in-out; }
        .vl-combo-pop { animation: vlChipPop 0.24s ease-out both; }
        .vl-crown-burst { font-size: 2.2rem; animation: vlBounce 1.1s infinite ease-in-out; margin-bottom: -6px; }

        .vl-float-xp {
          position: absolute;
          left: 50%;
          top: 46%;
          pointer-events: none;
          font-size: 1.25rem;
          font-weight: 900;
          text-shadow: 0 2px 8px rgba(0,0,0,0.9);
          z-index: 30;
          animation: vlFloatXp 1.05s ease-out forwards;
        }

        /* Tactile 3D Duolingo Pressable Feel */
        .vl-tactile { box-shadow: 0 4px 0 rgba(0, 0, 0, 0.48) !important; transition: transform 0.08s ease, box-shadow 0.08s ease; }
        .vl-tactile:active:not([disabled]) { transform: translateY(3px) !important; box-shadow: 0 1px 0 rgba(0, 0, 0, 0.48) !important; }

        /* Live 7-Bar Audio Waveform Visualizer */
        .vl-waveform {
          display: inline-flex;
          align-items: center;
          gap: 2px;
          height: 14px;
          margin-left: 5px;
          vertical-align: middle;
        }
        .vl-waveform i {
          display: block;
          width: 2.6px;
          height: 100%;
          border-radius: 99px;
          background: #fef08a;
          transform: scaleY(0.3);
          transition: transform 0.15s ease;
        }
        .vl-waveform.is-speaking i { animation: vlWaveBar 0.48s infinite ease-in-out; }
        .vl-waveform.is-speaking i:nth-child(2) { animation-delay: 0.07s; }
        .vl-waveform.is-speaking i:nth-child(3) { animation-delay: 0.14s; }
        .vl-waveform.is-speaking i:nth-child(4) { animation-delay: 0.21s; }
        .vl-waveform.is-speaking i:nth-child(5) { animation-delay: 0.14s; }
        .vl-waveform.is-speaking i:nth-child(6) { animation-delay: 0.07s; }
        .vl-waveform.is-speaking i:nth-child(7) { animation-delay: 0.02s; }

        /* Stressed Syllable Rhythm Pills */
        .vl-syl-row {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 4px;
          margin-top: 6px;
        }
        .vl-syl-gap { width: 10px; }
        .vl-syl-dot { color: rgba(254, 240, 138, 0.72); font-weight: 900; font-size: 0.9rem; margin: 0 1px; }
        .vl-vsplit-badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 6px;
          padding: 3px 10px;
          border-radius: 99px;
          background: rgba(236, 72, 153, 0.18);
          border: 1.2px solid rgba(244, 114, 182, 0.65);
          color: #fbcfe8;
          font-size: 0.72rem;
          font-weight: 700;
        }
        .vl-vsplit-pair {
          display: inline-flex;
          align-items: center;
          gap: 2px;
          padding: 1px 6px;
          border-radius: 7px;
          background: rgba(15, 23, 42, 0.78);
          color: #ffffff;
          font-size: 0.78rem;
        }
        .vl-vsplit-bar {
          color: #fde047;
          font-weight: 900;
          padding: 0 2px;
        }
        .vl-syl-pill {
          padding: 2px 8px;
          border-radius: 8px;
          background: rgba(56, 189, 248, 0.15);
          border: 1.2px solid rgba(125, 211, 252, 0.35);
          color: #bae6fd;
          font-size: 0.78rem;
          font-weight: 700;
          transition: transform 0.14s ease, background 0.14s ease, border-color 0.14s ease;
        }
        .vl-syl-pill.is-stress {
          background: rgba(250, 204, 21, 0.22);
          border-color: rgba(253, 224, 71, 0.75);
          color: #fef08a;
          font-weight: 900;
        }
        .vl-syl-pill.is-lit {
          transform: scale(1.18) translateY(-2px);
          background: #fde047 !important;
          color: #14221a !important;
          border-color: #ffffff !important;
        }

        /* Color-Coded Grammar Lego Chips */
        .vl-lego-row {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          justify-content: center;
          margin-top: 8px;
        }
        .vl-lego-chip {
          display: inline-flex;
          flex-direction: column;
          align-items: center;
          padding: 4px 10px;
          border-radius: 10px;
          border: 1.5px solid rgba(255,255,255,0.22);
          background: rgba(15,23,42,0.75);
          color: #ffffff;
          cursor: pointer;
          transition: transform 0.08s ease;
        }
        .vl-lego-chip:hover { transform: scale(1.06); }
        .vl-lego-chip.is-core { border-color: #facc15; background: rgba(250,204,21,0.16); }
        .vl-lego-chip.is-pronoun { border-color: #38bdf8; background: rgba(56,189,248,0.18); }
        .vl-lego-chip.is-particle { border-color: #f472b6; background: rgba(244,114,182,0.2); }
        .vl-lego-chip.is-connector { border-color: #34d399; background: rgba(52,211,153,0.18); }
        .vl-lego-word { font-weight: 900; font-size: 0.84rem; }
        .vl-lego-gloss { font-size: 0.62rem; color: #e2e8f0; }

        /* Fill-in-the-Blank Sentence */
        .vl-blank-sentence {
          margin-top: 8px;
          font-size: clamp(1.12rem, 3.4vw, 1.5rem);
          font-weight: 900;
          color: #ffffff;
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 7px;
        }
        .vl-blank-slot {
          display: inline-block;
          min-width: 68px;
          text-align: center;
          padding: 3px 12px;
          border-radius: 10px;
          border: 2px dashed #fde047;
          background: rgba(250, 204, 21, 0.14);
          color: #fef08a;
        }
        .vl-blank-slot.is-filled { border-style: solid; border-color: #38bdf8; background: rgba(56, 189, 248, 0.24); color: #ffffff; }
        .vl-blank-slot.is-correct { border-color: #4ade80 !important; background: rgba(34, 197, 94, 0.32) !important; }
        .vl-blank-slot.is-wrong { border-color: #fb7185 !important; background: rgba(244, 63, 94, 0.3) !important; }

        .vl-mic-live-box {
          margin-top: 8px;
          width: 100%;
          max-width: 460px;
          padding: 9px 12px;
          border-radius: 12px;
          background: rgba(15, 23, 42, 0.92);
          border: 1.6px solid rgba(250, 204, 21, 0.72);
          box-sizing: border-box;
        }
        .vl-mic-meter {
          width: 100%;
          height: 9px;
          margin: 7px 0 5px;
          border-radius: 99px;
          background: rgba(255, 255, 255, 0.12);
          overflow: hidden;
        }
        .vl-mic-meter-fill {
          height: 100%;
          border-radius: 99px;
          background: linear-gradient(90deg, #4ade80, #fde047, #f472b6);
          transition: width 0.06s linear;
        }
        .vl-mic-feedback {
          margin-top: 8px;
          width: 100%;
          max-width: 500px;
          padding: 8px 12px;
          border-radius: 11px;
          background: rgba(15, 23, 42, 0.88);
          border: 1.5px solid rgba(56, 189, 248, 0.48);
          font-size: 0.78rem;
          color: #bae6fd;
          text-align: left;
          box-sizing: border-box;
        }
        .vl-mic-feedback.is-good { border-color: #4ade80; background: rgba(20, 83, 45, 0.78); color: #dcfce7; }
        .vl-mic-feedback.is-warn { border-color: #fb7185; background: rgba(127, 29, 29, 0.56); color: #ffe4e6; }
        .vl-mic-word-chips { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 6px; }
        .vl-mic-wchip {
          padding: 2px 8px;
          border-radius: 99px;
          font-size: 0.72rem;
          font-weight: 800;
        }
        .vl-mic-wchip.is-ok { background: rgba(34, 197, 94, 0.28); border: 1px solid #4ade80; color: #dcfce7; }
        .vl-mic-wchip.is-miss { background: rgba(251, 113, 133, 0.25); border: 1px solid #fb7185; color: #ffe4e6; }

        .vl-guide-list { display: flex; flex-direction: column; gap: 14px; }
        .vl-guide-section { padding: 12px; border-radius: 14px; background: rgba(15, 23, 42, 0.74); border: 1.5px solid rgba(255, 255, 255, 0.12); }
        .vl-phrase-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(245px, 1fr)); gap: 9px; }
        .vl-phrase-card { padding: 10px 11px; border-radius: 12px; background: rgba(24, 34, 52, 0.9); border: 1px solid rgba(74, 222, 128, 0.28); }
        .vl-sound-card { cursor: pointer; text-align: left; width: 100%; transition: border-color 0.12s ease, transform 0.08s ease; }
        .vl-sound-card:hover { border-color: #fde047; transform: translateY(-1px); }

        .vl-lesson-top { display: flex; align-items: center; gap: 10px; }
        .vl-progress-track { flex: 1; height: 15px; border-radius: 99px; background: rgba(255, 255, 255, 0.12); overflow: hidden; border: 1px solid rgba(255, 255, 255, 0.18); }
        .vl-progress-fill { position: relative; height: 100%; border-radius: 99px; background: linear-gradient(90deg, #22c55e, #4ade80, #fde047); transition: width 0.34s cubic-bezier(0.22, 1, 0.36, 1); }
        .vl-progress-spark { position: absolute; right: 3px; top: 3px; width: 7px; height: 7px; border-radius: 50%; background: #ffffff; }
        .vl-hearts-pill { font-size: 0.86rem; white-space: nowrap; }
        .vl-refill-banner { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; padding: 8px 12px; border-radius: 12px; background: rgba(236, 72, 153, 0.22); border: 1.5px solid #f472b6; font-size: 0.78rem; color: #fbcfe8; }
        .vl-lesson-body { display: flex; flex-direction: column; gap: 12px; padding: 4px 2px; }
        .vl-card-center { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 14px 12px; border-radius: 16px; background: rgba(15, 23, 42, 0.78); border: 1.5px solid rgba(56, 189, 248, 0.34); }
        .vl-big-phrase { font-size: clamp(1.48rem, 4.4vw, 2.15rem); font-weight: 900; color: #ffffff; margin-top: 6px; }
        .vl-meaning-box { margin-top: 8px; padding: 10px 14px; border-radius: 12px; background: rgba(34, 197, 94, 0.14); border: 1px solid rgba(74, 222, 128, 0.42); width: 100%; max-width: 560px; box-sizing: border-box; }
        .vl-tip-box { margin-top: 10px; display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 12px; background: rgba(22, 163, 74, 0.18); border: 1px solid rgba(134, 239, 172, 0.32); width: 100%; max-width: 560px; box-sizing: border-box; }
        .vl-prompt-row { display: flex; align-items: center; gap: 12px; }
        .vl-speech-bubble { flex: 1; padding: 12px 14px; border-radius: 16px; background: rgba(24, 34, 56, 0.92); border: 1.6px solid rgba(254, 240, 138, 0.38); }
        .vl-q-kicker { font-size: 0.72rem; font-weight: 800; color: #86efac; text-transform: uppercase; letter-spacing: 0.04em; }
        .vl-q-text { font-size: clamp(1.1rem, 3.2vw, 1.48rem); font-weight: 900; color: #ffffff; margin-top: 3px; }
        .vl-options-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; }
        .vl-opt-btn { display: flex; align-items: center; gap: 10px; padding: 12px 13px; border-radius: 14px; border: 2px solid rgba(255, 255, 255, 0.18); background: rgba(20, 28, 48, 0.92); color: #ffffff; cursor: pointer; }
        .vl-opt-btn:hover:not([disabled]), .vl-opt-btn.gp-focus { border-color: #fde047; }
        .vl-opt-btn.is-selected { border-color: #38bdf8; background: rgba(56, 189, 248, 0.24); }
        .vl-opt-btn.is-correct { border-color: #4ade80 !important; background: rgba(34, 197, 94, 0.3) !important; }
        .vl-opt-btn.is-wrong { border-color: #fb7185 !important; background: rgba(244, 63, 94, 0.28) !important; }
        .vl-opt-key { width: 24px; height: 24px; border-radius: 7px; background: rgba(255, 255, 255, 0.12); display: grid; place-items: center; font-size: 0.72rem; font-weight: 900; color: #fef08a; flex-shrink: 0; }
        .vl-listen-big { padding: 12px 22px !important; font-size: 1.02rem !important; font-weight: 900 !important; border-radius: 14px !important; }
        .vl-listen-slow { padding: 12px 16px !important; font-size: 0.95rem !important; border-radius: 14px !important; }
        .vl-answer-tray { min-height: 60px; padding: 10px 12px; border-radius: 14px; border: 2px dashed rgba(254, 240, 138, 0.45); background: rgba(10, 16, 30, 0.85); display: flex; align-items: center; flex-wrap: wrap; gap: 7px; }
        .vl-answer-tray.is-correct { border-style: solid; border-color: #4ade80; }
        .vl-answer-tray.is-wrong { border-style: solid; border-color: #fb7185; }
        .vl-word-bank { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; padding: 6px 2px; }
        .vl-word-chip { padding: 9px 14px; border-radius: 12px; border: 2px solid rgba(255, 255, 255, 0.24); background: rgba(30, 41, 68, 0.95); color: #ffffff; font-weight: 800; font-size: 0.92rem; cursor: pointer; }
        .vl-word-chip.is-placed { border-color: #38bdf8; background: rgba(56, 189, 248, 0.28); }
        .vl-word-chip.is-used { opacity: 0.22; cursor: default; box-shadow: none !important; }
        .vl-pairs-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
        .vl-pairs-col { display: flex; flex-direction: column; gap: 8px; }
        .vl-pair-btn { padding: 11px 10px; border-radius: 13px; border: 2px solid rgba(255, 255, 255, 0.2); background: rgba(20, 28, 48, 0.94); color: #ffffff; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 2px; text-align: center; font-size: 0.88rem; }
        .vl-pair-btn small { font-size: 0.66rem; color: #7dd3fc; }
        .vl-pair-btn.is-selected { border-color: #fde047; background: rgba(250, 204, 21, 0.2); }
        .vl-pair-btn.is-done { border-color: #4ade80; background: rgba(34, 197, 94, 0.22); opacity: 0.5; cursor: default; box-shadow: none !important; }
        .vl-pair-btn.is-wrong { border-color: #fb7185; background: rgba(244, 63, 94, 0.28); }
        .vl-lesson-footer, .vl-feedback-bar { margin-top: auto; display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; padding: 11px 14px; border-radius: 14px; background: rgba(15, 23, 42, 0.92); border: 1.6px solid rgba(255, 255, 255, 0.14); }
        .vl-feedback-bar.is-correct { background: rgba(20, 83, 45, 0.94); border-color: #4ade80; color: #dcfce7; }
        .vl-feedback-bar.is-wrong { background: rgba(136, 19, 55, 0.94); border-color: #fb7185; color: #ffe4e6; }
        .vl-primary-cta { padding: 9px 20px !important; font-weight: 900 !important; }
        .vl-complete-card { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 16px 14px; }
        .vl-complete-stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; width: 100%; max-width: 460px; }
        .vl-cstat { padding: 10px 8px; border-radius: 13px; background: rgba(24, 34, 56, 0.9); border: 1.5px solid rgba(254, 240, 138, 0.42); }
        .vl-cstat span { display: block; font-size: 0.72rem; color: #cbd5e1; }
        .vl-cstat strong { display: block; font-size: 1.28rem; color: #fef08a; margin-top: 2px; }

        @media (max-width: 600px) {
          .vl-stage { max-height: 100dvh !important; height: 100dvh !important; border-radius: 0 !important; padding: 10px !important; }
          .vl-options-grid { grid-template-columns: 1fr; }
          .vl-node-wrap.is-shift-right { transform: translateX(26px); }
          .vl-node-wrap.is-shift-left { transform: translateX(-26px); }
        }
      </style>
      <div class="modal-card mg-card vl-stage">
        <div id="vl-body" class="vl-body"></div>
      </div>
    `;
    bodyEl = container.querySelector('#vl-body');
  }

  function tryMatchPair() {
    const L = activeLesson;
    const step = currentStep();
    if (!L || !step || step.kind !== 'match_pairs') return;
    if (!L.pairSelLeft || !L.pairSelRight) return;

    if (L.pairSelLeft === L.pairSelRight) {
      const wid = L.pairSelLeft;
      L.pairMatched.add(wid);
      L.pairSelLeft = null;
      L.pairSelRight = null;
      L.pairWrongFlash = null;
      updateWordSm2(profile, wid, true);
      playLingoChime('pair', L.pairMatched.size - 1);
      if (L.pairMatched.size >= step.pairs.length) {
        markStepOutcome(true, { xpBonus: 18, skipMistakeRequeue: true });
      } else {
        render();
        spawnFloatingXpPop('✨ Match!', '#4ade80');
      }
    } else {
      L.pairWrongFlash = { l: L.pairSelLeft, r: L.pairSelRight };
      L.hearts = Math.max(0, L.hearts - 1);
      L.wrongCount += 1;
      L.combo = 0;
      playLingoChime('wrong');
      render();
      setTimeout(() => {
        if (activeLesson === L) {
          L.pairSelLeft = null;
          L.pairSelRight = null;
          L.pairWrongFlash = null;
          render();
        }
      }, 420);
    }
  }

  function bindEvents() {
    if (!bodyEl) return;

    bodyEl.querySelectorAll('[data-vl-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        profile.lang = btn.getAttribute('data-vl-lang') || 'de';
        saveProfile(profile);
        playLingoChime('tile', 1);
        render();
      });
    });

    bodyEl.querySelector('[data-vl-cycle-voice]')?.addEventListener('click', () => {
      const order = ['blessica', 'angelo', 'alternate'];
      profile.speakerMode = order[(order.indexOf(profile.speakerMode) + 1) % order.length];
      saveProfile(profile);
      playLingoChime('tile', 2);
      render();
      speakPhrase('Maayong adlaw!', { slow: false });
    });

    bodyEl.querySelector('[data-vl-toggle-grax]')?.addEventListener('click', () => {
      profile.graxCoach = profile.graxCoach === false;
      saveProfile(profile);
      playLingoChime('tile', 3);
      render();
      if (profile.graxCoach) {
        speakGraxLingoCoach('welcome');
      }
    });

    bodyEl.querySelector('[data-vl-toggle-automic]')?.addEventListener('click', () => {
      profile.autoMic = !profile.autoMic;
      saveProfile(profile);
      playLingoChime('tile', 2);
      render();
    });

    bodyEl.querySelectorAll('[data-vl-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopIlonggoAudio();
        stopSpeechRecognition();
        view = btn.getAttribute('data-vl-nav') || 'path';
        gpFocusIdx = 0;
        audio.playClick();
        render();
      });
    });

    bodyEl.querySelectorAll('[data-vl-open-guide]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopIlonggoAudio();
        const raw = btn.getAttribute('data-vl-open-guide') || 'all:phrases';
        const [uid, tab] = raw.split(':');
        guideUnitId = uid || 'all';
        if (tab) guideTab = tab;
        view = 'guide';
        gpFocusIdx = 0;
        audio.playClick();
        render();
      });
    });

    bodyEl.querySelectorAll('[data-vl-guide-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        guideTab = btn.getAttribute('data-vl-guide-tab') || 'phrases';
        audio.playClick();
        render();
      });
    });

    bodyEl.querySelectorAll('[data-vl-start-lesson]').forEach((btn) => {
      btn.addEventListener('click', () => startLessonById(btn.getAttribute('data-vl-start-lesson')));
    });

    bodyEl.querySelectorAll('[data-vl-due]').forEach((btn) => btn.addEventListener('click', startDueReviewSession));
    bodyEl.querySelectorAll('[data-vl-collect]').forEach((btn) => btn.addEventListener('click', finishAndCollectRewards));

    bodyEl.querySelectorAll('[data-vl-speak]').forEach((btn) => {
      btn.addEventListener('click', () => speakPhrase(btn.getAttribute('data-vl-speak'), { slow: false }));
    });
    bodyEl.querySelectorAll('[data-vl-speak-slow]').forEach((btn) => {
      btn.addEventListener('click', () => speakPhrase(btn.getAttribute('data-vl-speak-slow'), { slow: true }));
    });

    bodyEl.querySelector('[data-vl-peek]')?.addEventListener('click', () => {
      if (!activeLesson) return;
      activeLesson.showListenPeek = true;
      playLingoChime('tile', 0);
      render();
    });

    bodyEl.querySelector('[data-vl-refill-hearts]')?.addEventListener('click', () => {
      if (!activeLesson) return;
      activeLesson.hearts = 5;
      playLingoChime('correct', 2);
      speakGraxLingoCoach('hearts_refill');
      render();
    });

    bodyEl.querySelectorAll('[data-vl-pick-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!activeLesson || activeLesson.checked) return;
        const oid = btn.getAttribute('data-vl-pick-opt');
        activeLesson.selectedOptId = oid;
        // 1-Click Instant Submit on 1-of-4 choices — zero redundant "Check" click needed!
        checkActiveStep();
      });
    });

    bodyEl.querySelectorAll('[data-vl-pick-blank]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!activeLesson || activeLesson.checked) return;
        const tok = btn.getAttribute('data-vl-pick-blank');
        activeLesson.selectedBlankTok = tok;
        // 1-Click Instant Submit on Fill-in-the-Blank!
        checkActiveStep();
      });
    });

    bodyEl.querySelectorAll('[data-vl-add-tile]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!activeLesson || activeLesson.checked) return;
        const step = currentStep();
        if (!step || step.kind !== 'word_bank') return;
        const tid = btn.getAttribute('data-vl-add-tile');
        const tile = step.initialBank.find((x) => x.id === tid);
        if (!tile) return;
        activeLesson.builtTiles.push(tile);
        playLingoChime('tile', activeLesson.builtTiles.length - 1);
        render();
        speakPhrase(tile.text, { slow: false });
      });
    });

    bodyEl.querySelectorAll('[data-vl-remove-tile]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!activeLesson || activeLesson.checked) return;
        const idx = Number(btn.getAttribute('data-vl-remove-tile'));
        if (Number.isInteger(idx) && idx >= 0 && idx < activeLesson.builtTiles.length) {
          activeLesson.builtTiles.splice(idx, 1);
          playLingoChime('tile', 0);
          render();
        }
      });
    });

    bodyEl.querySelectorAll('[data-vl-pair-left]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!activeLesson || activeLesson.checked) return;
        const wid = btn.getAttribute('data-vl-pair-left');
        activeLesson.pairSelLeft = wid;
        if (activeLesson.pairSelRight) {
          tryMatchPair();
        } else {
          render();
          if (ILONGGO_WORDS[wid]) speakPhrase(wordTtsText(ILONGGO_WORDS[wid]), { slow: false });
        }
      });
    });

    bodyEl.querySelectorAll('[data-vl-pair-right]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!activeLesson || activeLesson.checked) return;
        activeLesson.pairSelRight = btn.getAttribute('data-vl-pair-right');
        playLingoChime('tile', 1);
        if (activeLesson.pairSelLeft) tryMatchPair();
        else render();
      });
    });

    bodyEl.querySelector('[data-vl-mic-speak]')?.addEventListener('click', () => {
      const step = currentStep();
      if (step?.word) startMicCheck(step.word);
    });

    bodyEl.querySelector('[data-vl-play-self]')?.addEventListener('click', playSelfMicRecording);

    bodyEl.querySelector('[data-vl-speak-skip]')?.addEventListener('click', () => {
      advanceStep();
    });

    bodyEl.querySelectorAll('[data-vl-guide-mic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const wid = btn.getAttribute('data-vl-guide-mic');
        const w = wid ? ILONGGO_WORDS[wid] : null;
        if (w) startMicCheck(w);
      });
    });

    bodyEl.querySelectorAll('[data-vl-couple-done]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const said = btn.getAttribute('data-vl-couple-done') === '1';
        const step = currentStep();
        if (said && activeLesson) {
          activeLesson.xpEarned += 20;
          activeLesson.correctCount += 1;
          activeLesson.combo += 1;
          activeLesson.bestCombo = Math.max(activeLesson.bestCombo, activeLesson.combo);
          playLingoChime('correct', 3);
          burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.4, 22);
          speakGraxLingoCoach('couple_speak', { word: step?.word });
        }
        advanceStep();
      });
    });

    bodyEl.querySelector('[data-vl-check]')?.addEventListener('click', checkActiveStep);
    bodyEl.querySelector('[data-vl-next]')?.addEventListener('click', advanceStep);
  }

  mountShell();

  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'arcade_ilonggo_lingo',
    gameTitle: 'Velvet Lingo · Ilonggo',
    charId: charDef?.id || '',
    onPauseToggle: () => false,
    onRestart: () => {
      if (view === 'lesson' && activeLesson && !activeLesson.isWeakReview) startLessonById(activeLesson.id);
      else { view = 'path'; render(); }
      return false;
    }
  });

  const onKeyDown = (e) => {
    if (view !== 'lesson' || !activeLesson) return;
    const step = currentStep();
    if (!step) return;

    if (e.code === 'Space') {
      e.preventDefault();
      if (step.word) speakPhrase(wordTtsText(step.word), { slow: false });
      return;
    }
    if (e.key.toLowerCase() === 'm' && step.word && ['intro', 'speak_repeat', 'couple_speak'].includes(step.kind) && !activeLesson.checked) {
      e.preventDefault();
      startMicCheck(step.word);
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (activeLesson.checked) advanceStep();
      else checkActiveStep();
      return;
    }
    if (e.key === 'Backspace' && step.kind === 'word_bank' && !activeLesson.checked && activeLesson.builtTiles.length > 0) {
      e.preventDefault();
      activeLesson.builtTiles.pop();
      playLingoChime('tile', 0);
      render();
      return;
    }
    if (!activeLesson.checked) {
      const idx = Number(e.key) - 1;
      if (['picture_pick', 'mc_hil_to_tr', 'mc_tr_to_hil', 'listen_pick'].includes(step.kind) && idx >= 0 && idx < step.options.length) {
        activeLesson.selectedOptId = step.options[idx].id;
        checkActiveStep();
      } else if (step.kind === 'fill_blank' && idx >= 0 && idx < step.fillBlank.shuffledChoices.length) {
        activeLesson.selectedBlankTok = step.fillBlank.shuffledChoices[idx];
        checkActiveStep();
      }
    }
  };
  window.addEventListener('keydown', onKeyDown);

  gamepad.setMinigameHandler(
    (slot, btn) => {
      const step = view === 'lesson' ? currentStep() : null;
      const is2ColGrid =
        view === 'lesson' &&
        step &&
        !activeLesson?.checked &&
        ['picture_pick', 'mc_hil_to_tr', 'mc_tr_to_hil', 'listen_pick', 'fill_blank'].includes(step.kind);

      const isPairBoard = view === 'lesson' && step?.kind === 'match_pairs' && !activeLesson?.checked;

      if (btn === 'RIGHT') {
        if (isPairBoard) {
          const leftCnt = container.querySelectorAll('[data-vl-pair-left]:not([disabled])').length;
          gpFocusIdx = gpFocusIdx < leftCnt ? leftCnt + Math.min(gpFocusIdx, Math.max(0, getFocusCandidates().length - leftCnt - 1)) : gpFocusIdx + 1;
        } else {
          gpFocusIdx += 1;
        }
        audio.playArcadeFoley('move');
        applyGpFocus();
      } else if (btn === 'LEFT') {
        if (isPairBoard) {
          const leftCnt = container.querySelectorAll('[data-vl-pair-left]:not([disabled])').length;
          gpFocusIdx = gpFocusIdx >= leftCnt ? Math.min(gpFocusIdx - leftCnt, Math.max(0, leftCnt - 1)) : gpFocusIdx - 1;
        } else {
          gpFocusIdx -= 1;
        }
        audio.playArcadeFoley('move');
        applyGpFocus();
      } else if (btn === 'DOWN') {
        gpFocusIdx += is2ColGrid ? 2 : 1;
        audio.playArcadeFoley('move');
        applyGpFocus();
      } else if (btn === 'UP') {
        gpFocusIdx -= is2ColGrid ? 2 : 1;
        audio.playArcadeFoley('move');
        applyGpFocus();
      } else if (btn === 'A') {
        // Effortless 1-Press Xbox Flow!
        // 1) After an answer is checked -> [A] immediately advances to the Next Question!
        if (view === 'lesson' && activeLesson?.checked) {
          advanceStep();
          return;
        }
        // 2) On New Word Spotlight -> [A] immediately continues!
        if (view === 'lesson' && step?.kind === 'intro') {
          checkActiveStep();
          return;
        }
        // 3) On 1-of-4 options, word tiles, pairs, path, or complete -> [A] clicks focused choice immediately!
        const items = getFocusCandidates();
        (items[gpFocusIdx] || items[0])?.click();
      } else if (btn === 'X') {
        if (view === 'lesson' && step?.word) speakPhrase(wordTtsText(step.word), { slow: false });
      } else if (btn === 'LB') {
        if (view === 'lesson' && step?.word) speakPhrase(wordTtsText(step.word), { slow: true });
      } else if (btn === 'RB') {
        if (view === 'lesson' && activeLesson && step?.kind === 'listen_pick' && !activeLesson.showListenPeek) {
          activeLesson.showListenPeek = true;
          playLingoChime('tile', 0);
          render();
        }
      } else if (btn === 'Y' || btn === 'RT') {
        if (view === 'lesson' && activeLesson) {
          if (activeLesson.checked) advanceStep();
          else checkActiveStep();
        }
      } else if (btn === 'B') {
        if (view === 'lesson' && activeLesson && step?.kind === 'word_bank' && !activeLesson.checked && activeLesson.builtTiles.length > 0) {
          activeLesson.builtTiles.pop();
          playLingoChime('tile', 0);
          render();
        } else if (view !== 'path') {
          stopIlonggoAudio();
          stopSpeechRecognition();
          view = 'path';
          gpFocusIdx = 0;
          render();
        }
      }
    },
    { dasMs: 200, arrMs: 105 }
  );

  render();
  // Warm GraxDRE welcome greeting when opening Velvet Lingo!
  scheduleGraxTimer(() => {
    if (view === 'path') {
      speakGraxLingoCoach('welcome');
    }
  }, 360);

  activeLingoCleanup = () => {
    speakPhraseSeq += 1;
    clearGraxTimers();
    stopIlonggoAudio();
    stopSpeechRecognition();
    resetMicState();
    window.removeEventListener('keydown', onKeyDown);
    unbindQol();
    releaseGameOrientation();
  };
}
