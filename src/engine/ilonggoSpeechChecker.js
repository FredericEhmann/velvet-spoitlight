// Velvet & Spotlight — 🎙️ Live Ilonggo Microphone Pronunciation Checker
// Dual-Engine Architecture (Works across Chrome, Edge, Safari, Android AND Opera / Firefox!):
//   1. Live Web Speech API (fil-PH / en-PH) with real-time interim captions + Ilonggo Phonetic Word-by-Word Grader.
//   2. Seamless Real-Mic WebAudio PCM + Native-Reference Formant-DTW & Syllable-Rhythm Acoustic Matcher
//      whenever SpeechRecognition is unavailable or blocked (e.g. Opera 'network' / 'service-not-allowed')!

let _sessionPreferAcoustic = false;

export function isAcousticMicPreferred() {
  return _sessionPreferAcoustic;
}

export function hasAnyMicCapability() {
  if (typeof window === 'undefined') return false;
  const hasSR = Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  const hasGum = Boolean(navigator?.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function');
  return hasSR || hasGum;
}

// =========================================================================
// 1. ILONGGO / HILIGAYNON PHONETIC NORMALIZER & WORD-BY-WORD GRADER
// Handles real Filipino/German/English ASR spellings of Ilonggo phrases:
//   "Maayong aga" <-> "Mayong aga" / "Ma-ayung aga" / "Mah-ah-yong ah-gah"
//   "Salamat gid" <-> "Salamat kid" / "Salamat good"
//   "Palangga ta gid ka" <-> "Palanga ta kid ka"
// =========================================================================
export function cleanSpeechTokens(str = '') {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’`\-–—.,!?;:()/"“”]/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeIlonggoPhonetic(word = '') {
  let s = cleanSpeechTokens(word).replace(/\s+/g, '');
  if (!s) return '';
  // Common Hiligaynon / Filipino / English ASR phonetic equivalences
  s = s
    .replace(/ph/g, 'p')
    .replace(/f/g, 'p')
    .replace(/v/g, 'b')
    .replace(/qu/g, 'k')
    .replace(/ck/g, 'k')
    .replace(/c(?=[aouklr]|$)/g, 'k')
    .replace(/c(?=[ei])/g, 's')
    .replace(/z/g, 's')
    .replace(/sh/g, 's')
    .replace(/ch/g, 't')
    .replace(/dy|j/g, 'd')
    .replace(/ng/g, 'n')
    .replace(/o/g, 'u')
    .replace(/e/g, 'i')
    .replace(/w/g, 'u')
    .replace(/y/g, 'i')
    // Soft final/initial g<->k and d<->t ("gid" heard as "kid"/"kit"/"good")
    .replace(/^k/, 'g')
    .replace(/k$/, 'g')
    .replace(/t$/, 'd')
    // Collapse silent/breathy h between vowels ("mah-ah-yong" -> "maayong")
    .replace(/([aeiou])h([aeiou])/g, '$1$2')
    .replace(/h$/g, '')
    // Collapse repeated characters ("palangga" -> "palanga", "maayong" -> "mayung")
    .replace(/(.)\1+/g, '$1');
  return s;
}

export function levenshteinDist(a = '', b = '') {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  let prev = new Array(n + 1);
  let cur = new Array(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    cur[0] = i;
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= n; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
    }
    const tmp = prev;
    prev = cur;
    cur = tmp;
  }
  return prev[n];
}

function phoneticWordSimilarity(a, b) {
  const pa = normalizeIlonggoPhonetic(a);
  const pb = normalizeIlonggoPhonetic(b);
  if (!pa || !pb) return 0;
  if (pa === pb) return 1;
  const maxLen = Math.max(pa.length, pb.length);
  const d = levenshteinDist(pa, pb);
  const editSim = Math.max(0, 1 - d / maxLen);
  // Bonus if one contains the other closely (e.g. short clitic or ASR suffix)
  let prefixBoost = 0;
  if (pa.length >= 3 && pb.length >= 3 && (pa.startsWith(pb.slice(0, 3)) || pb.startsWith(pa.slice(0, 3)))) {
    prefixBoost = 0.08;
  }
  return Math.min(1, editSim + prefixBoost);
}

/**
 * Evaluates one or more speech recognition transcripts against an Ilonggo target word object.
 * Returns { score (0..100), passed, heard, wordResults, mode: 'transcript' }.
 */
export function evaluateIlonggoTranscript(heardOrList, targetWord) {
  const candidates = (Array.isArray(heardOrList) ? heardOrList : [heardOrList])
    .map((s) => String(s || '').trim())
    .filter(Boolean);
  const rawTarget = String(targetWord?.hil || targetWord || '').trim();
  const targetTokens = cleanSpeechTokens(rawTarget).split(' ').filter(Boolean);
  const phoneticGuideTokens = cleanSpeechTokens(targetWord?.phonetic || '').split(' ').filter(Boolean);
  const fullTargetPhon = normalizeIlonggoPhonetic(rawTarget);
  const fullGuidePhon = normalizeIlonggoPhonetic(targetWord?.phonetic || '');

  if (!candidates.length || !targetTokens.length) {
    return {
      score: 0,
      passed: false,
      heard: candidates[0] || '',
      wordResults: targetTokens.map((tok) => ({ target: tok, matched: '', ok: false, sim: 0 })),
      mode: 'transcript'
    };
  }

  let bestEval = null;

  for (const cand of candidates) {
    const heardTokens = cleanSpeechTokens(cand).split(' ').filter(Boolean);
    if (!heardTokens.length) continue;

    // Build candidate spans: single spoken words + adjacent 2-word merges (handles "ma ayong" -> "maayong")
    const heardSpans = [...heardTokens];
    for (let i = 0; i < heardTokens.length - 1; i++) {
      heardSpans.push(`${heardTokens[i]}${heardTokens[i + 1]}`);
    }

    const wordResults = targetTokens.map((tTok, idx) => {
      const guideTok = phoneticGuideTokens[idx] || '';
      let bestSim = 0;
      let bestMatch = '';
      for (const hSpan of heardSpans) {
        const s1 = phoneticWordSimilarity(hSpan, tTok);
        const s2 = guideTok ? phoneticWordSimilarity(hSpan, guideTok) * 0.96 : 0;
        const sim = Math.max(s1, s2);
        if (sim > bestSim) {
          bestSim = sim;
          bestMatch = hSpan;
        }
      }
      return {
        target: tTok,
        matched: bestMatch,
        sim: Number(bestSim.toFixed(3)),
        ok: bestSim >= 0.62
      };
    });

    const avgWordSim = wordResults.reduce((sum, w) => sum + w.sim, 0) / Math.max(1, wordResults.length);

    // Whole-phrase phonetic edit similarity (catches merged/split ASR spacing smoothly)
    const heardFullPhon = normalizeIlonggoPhonetic(cand);
    const wholeSim1 = fullTargetPhon
      ? Math.max(0, 1 - levenshteinDist(heardFullPhon, fullTargetPhon) / Math.max(heardFullPhon.length, fullTargetPhon.length))
      : 0;
    const wholeSim2 = fullGuidePhon
      ? Math.max(0, 1 - levenshteinDist(heardFullPhon, fullGuidePhon) / Math.max(heardFullPhon.length, fullGuidePhon.length)) * 0.96
      : 0;
    const wholeSim = Math.max(wholeSim1, wholeSim2);

    // Guard against huge unrelated extra rambling
    const lenRatio = heardTokens.length / Math.max(1, targetTokens.length);
    const extraPenalty = lenRatio > 2.4 ? Math.min(0.25, (lenRatio - 2.4) * 0.08) : 0;

    const combined = Math.max(0, Math.min(1, avgWordSim * 0.62 + wholeSim * 0.38 - extraPenalty));
    const score = Math.round(combined * 100);
    const passThreshold = targetTokens.length >= 3 ? 52 : 58;
    const okWords = wordResults.filter((w) => w.ok).length;
    const passed = score >= passThreshold || (okWords === targetTokens.length && score >= 48);

    if (!bestEval || score > bestEval.score) {
      bestEval = {
        score,
        passed,
        heard: cand,
        wordResults,
        mode: 'transcript'
      };
    }
  }

  return (
    bestEval || {
      score: 0,
      passed: false,
      heard: candidates[0] || '',
      wordResults: targetTokens.map((tok) => ({ target: tok, matched: '', ok: false, sim: 0 })),
      mode: 'transcript'
    }
  );
}

// =========================================================================
// 2. REAL WEBAUDIO PCM ACOUSTIC PRONUNCIATION MATCHER (OPERA / UNIVERSAL!)
// Extracts 10-band vocal formant log-spectral trajectories + syllable nuclei
// and runs Dynamic Time Warping (DTW) against the Native Filipina TTS audio!
// =========================================================================
const FORMANT_BANDS_HZ = [180, 300, 460, 680, 980, 1380, 1900, 2600, 3500, 4800];

function downsampleMono(samples, srcRate, targetRate = 16000) {
  if (!samples || !samples.length) return new Float32Array(0);
  if (Math.abs(srcRate - targetRate) < 100) return samples;
  const ratio = srcRate / targetRate;
  const outLen = Math.max(1, Math.floor(samples.length / ratio));
  const out = new Float32Array(outLen);
  for (let i = 0; i < outLen; i++) {
    const pos = i * ratio;
    const idx = Math.floor(pos);
    const frac = pos - idx;
    const s0 = samples[idx] || 0;
    const s1 = samples[Math.min(samples.length - 1, idx + 1)] || s0;
    out[i] = s0 + (s1 - s0) * frac;
  }
  return out;
}

function trimVoicedSegment(samples, sr = 16000) {
  const hop = Math.max(1, Math.round(sr * 0.02)); // 20ms
  const nFrames = Math.floor(samples.length / hop);
  if (nFrames <= 0) return { trimmed: new Float32Array(0), voicedSec: 0, peakAmp: 0, frameRms: [] };

  const rmsList = new Float32Array(nFrames);
  let peakAmp = 0;
  for (let f = 0; f < nFrames; f++) {
    let sumSq = 0;
    const base = f * hop;
    for (let k = 0; k < hop; k++) {
      const v = samples[base + k];
      const av = v < 0 ? -v : v;
      if (av > peakAmp) peakAmp = av;
      sumSq += v * v;
    }
    rmsList[f] = Math.sqrt(sumSq / hop);
  }

  // Estimate noise floor from quietest 25% of frames
  const sorted = Array.from(rmsList).sort((a, b) => a - b);
  const noiseFloor = sorted[Math.floor(sorted.length * 0.22)] || 0;
  const maxRms = sorted[sorted.length - 1] || 0;
  const thresh = Math.max(0.014, noiseFloor * 2.6, maxRms * 0.14);

  let first = -1;
  let last = -1;
  let activeFrames = 0;
  for (let f = 0; f < nFrames; f++) {
    if (rmsList[f] >= thresh) {
      if (first < 0) first = f;
      last = f;
      activeFrames += 1;
    }
  }
  if (first < 0 || last < first) {
    return { trimmed: new Float32Array(0), voicedSec: 0, peakAmp, frameRms: [] };
  }
  const padStart = Math.max(0, first - 1) * hop;
  const padEnd = Math.min(samples.length, (last + 2) * hop);
  const trimmed = samples.subarray(padStart, padEnd);
  return {
    trimmed,
    voicedSec: Number((activeFrames * 0.02).toFixed(2)),
    spanSec: Number(((padEnd - padStart) / sr).toFixed(2)),
    peakAmp,
    frameRms: Array.from(rmsList.subarray(Math.max(0, first - 1), Math.min(nFrames, last + 2)))
  };
}

function countSyllablePeaks(frameRms = []) {
  if (frameRms.length < 3) return frameRms.length > 0 ? 1 : 0;
  // 3-tap smoothing
  const sm = frameRms.map((_, i) => {
    const a = frameRms[Math.max(0, i - 1)];
    const b = frameRms[i];
    const c = frameRms[Math.min(frameRms.length - 1, i + 1)];
    return (a + b * 2 + c) * 0.25;
  });
  const peakMax = Math.max(...sm, 0.001);
  const minPeak = peakMax * 0.26;
  let peaks = 0;
  let lastPeakIdx = -6;
  for (let i = 1; i < sm.length - 1; i++) {
    if (sm[i] >= minPeak && sm[i] >= sm[i - 1] && sm[i] > sm[i + 1] && i - lastPeakIdx >= 4) {
      peaks += 1;
      lastPeakIdx = i;
    }
  }
  return Math.max(1, peaks);
}

function extractFormantTrajectory(samples, sr = 16000, maxFrames = 64) {
  if (!samples || samples.length < 160) return [];
  const winLen = Math.round(sr * 0.025); // 25ms
  const rawFrames = Math.max(1, Math.floor((samples.length - winLen) / Math.round(sr * 0.02)) + 1);
  const hop = rawFrames > maxFrames ? Math.max(1, Math.floor((samples.length - winLen) / (maxFrames - 1))) : Math.round(sr * 0.02);
  const nFrames = Math.min(maxFrames, Math.max(1, Math.floor((samples.length - winLen) / hop) + 1));

  // Precompute Hann window & Goertzel coefficients for 10 formant bands
  const hann = new Float32Array(winLen);
  for (let n = 0; n < winLen; n++) {
    hann[n] = 0.5 * (1 - Math.cos((2 * Math.PI * n) / Math.max(1, winLen - 1)));
  }
  const coeffs = FORMANT_BANDS_HZ.map((hz) => 2 * Math.cos((2 * Math.PI * hz) / sr));
  const feats = [];

  for (let f = 0; f < nFrames; f++) {
    const start = f * hop;
    const vec = new Float32Array(FORMANT_BANDS_HZ.length);
    let mean = 0;
    for (let b = 0; b < coeffs.length; b++) {
      const coeff = coeffs[b];
      let s0 = 0;
      let s1 = 0;
      let s2 = 0;
      for (let n = 0; n < winLen; n++) {
        s0 = (samples[start + n] || 0) * hann[n] + coeff * s1 - s2;
        s2 = s1;
        s1 = s0;
      }
      const pwr = Math.max(1e-9, s1 * s1 + s2 * s2 - coeff * s1 * s2);
      const logP = Math.log(pwr);
      vec[b] = logP;
      mean += logP;
    }
    mean /= vec.length;
    let normSq = 0;
    for (let b = 0; b < vec.length; b++) {
      vec[b] -= mean;
      normSq += vec[b] * vec[b];
    }
    const invNorm = normSq > 1e-9 ? 1 / Math.sqrt(normSq) : 0;
    for (let b = 0; b < vec.length; b++) vec[b] *= invNorm;
    feats.push(vec);
  }
  return feats;
}

function dtwCosineSimilarity(seqA, seqB) {
  const n = seqA.length;
  const m = seqB.length;
  if (!n || !m) return 0;
  const INF = 1e9;
  const band = Math.max(6, Math.ceil(Math.max(n, m) * 0.35));
  const dp = Array.from({ length: n + 1 }, () => new Float32Array(m + 1).fill(INF));
  dp[0][0] = 0;

  for (let i = 1; i <= n; i++) {
    const va = seqA[i - 1];
    const center = Math.round((i * m) / n);
    const jLo = Math.max(1, center - band);
    const jHi = Math.min(m, center + band);
    for (let j = jLo; j <= jHi; j++) {
      const vb = seqB[j - 1];
      let dot = 0;
      for (let k = 0; k < va.length; k++) dot += va[k] * vb[k];
      // Cosine distance in [0, 2]
      const dist = 1 - Math.max(-1, Math.min(1, dot));
      dp[i][j] = dist + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  const avgDist = dp[n][m] / Math.max(1, Math.max(n, m));
  // avgDist ~0.0 -> perfect 1.0, avgDist ~0.55 -> ~0.68, avgDist ~1.0+ -> low
  return Math.max(0, Math.min(1, 1 - avgDist * 0.72));
}

export function analyzeAcousticPronunciation(
  userRawSamples,
  userSampleRate = 16000,
  refRawSamples = null,
  refSampleRate = 16000,
  { expectedSyllables = 3, targetWord = null } = {}
) {
  const uMono = downsampleMono(userRawSamples, userSampleRate, 16000);
  const uTrim = trimVoicedSegment(uMono, 16000);
  const rawTarget = String(targetWord?.hil || targetWord || '').trim();
  const targetTokens = cleanSpeechTokens(rawTarget).split(' ').filter(Boolean);

  if (uTrim.voicedSec < 0.16 || uTrim.peakAmp < 0.018 || uTrim.trimmed.length < 1600) {
    return {
      score: 0,
      passed: false,
      mode: 'acoustic',
      reason: 'silent',
      voicedSec: uTrim.voicedSec,
      userSyllables: 0,
      expectedSyllables,
      wordResults: targetTokens.map((t) => ({ target: t, matched: '', ok: false, sim: 0 }))
    };
  }

  const userSyl = countSyllablePeaks(uTrim.frameRms);
  const targetSyl = Math.max(1, Number(expectedSyllables) || targetTokens.length || 2);

  let spectralSim = 0.65;
  let durSim = 0.75;
  let refSyl = targetSyl;
  let hasRef = false;

  if (refRawSamples && refRawSamples.length > 800) {
    const rMono = downsampleMono(refRawSamples, refSampleRate, 16000);
    const rTrim = trimVoicedSegment(rMono, 16000);
    if (rTrim.trimmed.length >= 1600) {
      hasRef = true;
      refSyl = countSyllablePeaks(rTrim.frameRms);
      const uFeats = extractFormantTrajectory(uTrim.trimmed, 16000, 58);
      const rFeats = extractFormantTrajectory(rTrim.trimmed, 16000, 58);
      spectralSim = dtwCosineSimilarity(uFeats, rFeats);
      const durRatio = (uTrim.spanSec || uTrim.voicedSec) / Math.max(0.25, rTrim.spanSec || rTrim.voicedSec);
      // Generous human speed range (0.55x .. 1.9x native speed), penalizes clearly too-short utterances!
      if (durRatio >= 0.6 && durRatio <= 1.75) {
        durSim = 1;
      } else if (durRatio < 0.6) {
        durSim = Math.max(0.15, durRatio / 0.6);
      } else {
        durSim = Math.max(0.25, 1.75 / durRatio);
      }
    }
  } else {
    // Offline duration check vs expected syllables (~0.18s..0.42s per syllable)
    const expSec = Math.max(0.4, targetSyl * 0.24);
    const ratio = (uTrim.spanSec || uTrim.voicedSec) / expSec;
    durSim = ratio >= 0.45 && ratio <= 2.2 ? 0.92 : Math.max(0.25, Math.min(ratio / 0.45, 2.2 / ratio));
  }

  const bestRefSyl = hasRef ? Math.round((targetSyl + refSyl) * 0.5) : targetSyl;
  const sylDiff = Math.abs(userSyl - bestRefSyl);
  const sylSim = Math.max(0.2, 1 - sylDiff / Math.max(2.5, bestRefSyl + 1));

  // If user clearly spoke way too briefly for a multi-syllable phrase (e.g. said "hi" for "Maayong adlaw!"), cap score!
  const isTooShort = targetSyl >= 4 && uTrim.voicedSec < Math.min(0.55, targetSyl * 0.085);
  let rawScore = hasRef
    ? spectralSim * 0.58 + sylSim * 0.24 + durSim * 0.18
    : sylSim * 0.52 + durSim * 0.48;
  if (isTooShort) rawScore = Math.min(rawScore, 0.44);

  const score = Math.max(0, Math.min(100, Math.round(rawScore * 100)));
  const passed = !isTooShort && score >= 58;
  const reason = isTooShort ? 'too_short' : passed ? 'good' : 'mismatch';

  // Estimate per-word highlight evenly across the spoken phrase
  const wordResults = targetTokens.map((t, idx) => {
    const covered = idx / Math.max(1, targetTokens.length) < Math.min(1, durSim + 0.18);
    return {
      target: t,
      matched: '',
      ok: passed || (covered && score >= 52),
      sim: Number((passed ? rawScore : rawScore * 0.85).toFixed(2))
    };
  });

  return {
    score,
    passed,
    mode: 'acoustic',
    reason,
    voicedSec: uTrim.voicedSec,
    userSyllables: userSyl,
    expectedSyllables: targetSyl,
    spectralPct: Math.round(spectralSim * 100),
    wordResults
  };
}

function encodeMonoWavBlob(samples, sampleRate = 16000) {
  const numSamples = samples.length;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);
  const writeStr = (off, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, numSamples * 2, true);
  let off = 44;
  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(off, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
    off += 2;
  }
  return new Blob([buffer], { type: 'audio/wav' });
}

// =========================================================================
// 3. UNIFIED LIVE MICROPHONE CONTROLLER (Web Speech + Seamless Acoustic Fallback!)
// =========================================================================
export function startIlonggoMicCheck({
  targetWord,
  expectedSyllables = 3,
  getReferenceAudioUrl = null,
  forceAcoustic = false,
  onLevel = null,
  onInterim = null,
  onResult = null,
  onError = null,
  onEngine = null
} = {}) {
  let stopped = false;
  let activeRec = null;
  let mediaStream = null;
  let audioCtx = null;
  let scriptNode = null;
  let sourceNode = null;
  let analyserNode = null;
  let levelRaf = null;
  let maxStopTimer = null;
  let silenceTimer = null;
  const recordedChunks = [];
  let recordedRate = 16000;
  let heardVoiceInAcoustic = false;
  let finishAcousticFn = null;

  const cleanupAudioHardware = () => {
    if (levelRaf) { cancelAnimationFrame(levelRaf); levelRaf = null; }
    if (maxStopTimer) { clearTimeout(maxStopTimer); maxStopTimer = null; }
    if (silenceTimer) { clearTimeout(silenceTimer); silenceTimer = null; }
    try { scriptNode?.disconnect?.(); } catch {}
    try { sourceNode?.disconnect?.(); } catch {}
    try { analyserNode?.disconnect?.(); } catch {}
    scriptNode = null;
    sourceNode = null;
    analyserNode = null;
    if (mediaStream) {
      try { mediaStream.getTracks().forEach((tr) => tr.stop()); } catch {}
      mediaStream = null;
    }
    if (audioCtx) {
      try { audioCtx.close(); } catch {}
      audioCtx = null;
    }
    onLevel?.(0);
  };

  const abort = () => {
    stopped = true;
    if (activeRec) {
      try { activeRec.onresult = null; activeRec.onerror = null; activeRec.onend = null; activeRec.abort(); } catch {}
      activeRec = null;
    }
    cleanupAudioHardware();
  };

  const stopNow = () => {
    if (stopped) return;
    if (typeof finishAcousticFn === 'function') {
      finishAcousticFn();
      return;
    }
    if (activeRec) {
      try { activeRec.stop(); } catch {}
    }
  };

  const runAcousticFallback = async () => {
    if (stopped) return;
    if (!navigator?.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
      onError?.('no_mic', 'Microphone access is not available in this browser.');
      return;
    }
    onEngine?.('acoustic');
    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
      });
      if (stopped) { cleanupAudioHardware(); return; }
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') await audioCtx.resume();
      recordedRate = audioCtx.sampleRate || 44100;
      sourceNode = audioCtx.createMediaStreamSource(mediaStream);
      analyserNode = audioCtx.createAnalyser();
      analyserNode.fftSize = 512;
      scriptNode = audioCtx.createScriptProcessor(2048, 1, 1);

      const silentGain = audioCtx.createGain();
      silentGain.gain.value = 0;

      sourceNode.connect(analyserNode);
      analyserNode.connect(scriptNode);
      scriptNode.connect(silentGain);
      silentGain.connect(audioCtx.destination);

      let acousticDone = false;
      const finishAcoustic = async () => {
        if (acousticDone || stopped) return;
        acousticDone = true;
        finishAcousticFn = null;
        const sr = recordedRate;
        const totalLen = recordedChunks.reduce((s, c) => s + c.length, 0);
        const merged = new Float32Array(totalLen);
        let offset = 0;
        for (const ch of recordedChunks) {
          merged.set(ch, offset);
          offset += ch.length;
        }
        cleanupAudioHardware();

        // Decode native reference Ilonggo audio for real Formant-DTW comparison!
        let refSamples = null;
        let refRate = 16000;
        try {
          const refUrl = typeof getReferenceAudioUrl === 'function' ? await getReferenceAudioUrl() : null;
          if (refUrl && !stopped) {
            const resp = await fetch(refUrl);
            const arrBuf = await resp.arrayBuffer();
            const DecCtx = window.AudioContext || window.webkitAudioContext;
            const decCtx = new DecCtx();
            try {
              const decoded = await decCtx.decodeAudioData(arrBuf.slice(0));
              refSamples = decoded.getChannelData(0).slice(0);
              refRate = decoded.sampleRate || 24000;
            } finally {
              try { decCtx.close(); } catch {}
            }
          }
        } catch {}
        if (stopped) return;

        const res = analyzeAcousticPronunciation(merged, sr, refSamples, refRate, {
          expectedSyllables,
          targetWord
        });
        let selfAudioUrl = '';
        if (merged.length > 800 && res.reason !== 'silent') {
          try {
            const down = downsampleMono(merged, sr, 16000);
            selfAudioUrl = URL.createObjectURL(encodeMonoWavBlob(down, 16000));
          } catch {}
        }
        onResult?.({ ...res, selfAudioUrl });
      };
      finishAcousticFn = finishAcoustic;

      let speechStartMs = 0;
      let lastVoicedMs = 0;
      scriptNode.onaudioprocess = (ev) => {
        if (stopped || acousticDone) return;
        const input = ev.inputBuffer.getChannelData(0);
        recordedChunks.push(new Float32Array(input));
        let sumSq = 0;
        for (let i = 0; i < input.length; i++) sumSq += input[i] * input[i];
        const rms = Math.sqrt(sumSq / input.length);
        const lvl = Math.min(1, rms * 6.5);
        onLevel?.(lvl);

        const now = performance.now();
        if (rms > 0.022) {
          if (!heardVoiceInAcoustic) {
            heardVoiceInAcoustic = true;
            speechStartMs = now;
          }
          lastVoicedMs = now;
        } else if (heardVoiceInAcoustic && now - speechStartMs > 420 && now - lastVoicedMs > 820) {
          // Auto-stop smoothly right after user finishes speaking the phrase!
          finishAcoustic();
        }
      };

      // Hard cap recording window at 5.2 seconds
      maxStopTimer = setTimeout(() => finishAcoustic(), 5200);
    } catch (err) {
      cleanupAudioHardware();
      const name = String(err?.name || '');
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        onError?.('permission', 'Microphone permission denied — please allow mic access in your browser bar.');
      } else {
        onError?.('no_mic', 'Could not open your microphone. Check your mic connection and try again.');
      }
    }
  };

  const SR = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
  if (!SR || forceAcoustic || _sessionPreferAcoustic) {
    runAcousticFallback();
    return { stop: stopNow, abort };
  }

  // Start Web Speech API (fil-PH -> en-PH fallback) with seamless automatic fallback to Acoustic Matcher on Opera/network block!
  const runWebSpeech = (langCode = 'fil-PH', isRetryLang = false) => {
    if (stopped) return;
    onEngine?.('webspeech');
    try {
      const rec = new SR();
      activeRec = rec;
      rec.lang = langCode;
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 5;

      let gotFinal = false;
      let lastInterimText = '';

      // Start lightweight pulse level meter while Web Speech listens
      let pulseT = 0;
      const tickPulse = () => {
        if (stopped || !activeRec) return;
        pulseT += 0.18;
        onLevel?.(0.28 + Math.abs(Math.sin(pulseT)) * 0.48);
        levelRaf = requestAnimationFrame(tickPulse);
      };
      levelRaf = requestAnimationFrame(tickPulse);

      rec.onresult = (ev) => {
        if (stopped) return;
        const res = ev.results?.[ev.results.length - 1];
        if (!res) return;
        const alts = [];
        for (let i = 0; i < res.length; i++) {
          const tx = String(res[i]?.transcript || '').trim();
          if (tx) alts.push(tx);
        }
        if (!res.isFinal) {
          lastInterimText = alts[0] || '';
          onInterim?.(lastInterimText);
          return;
        }
        gotFinal = true;
        activeRec = null;
        if (levelRaf) { cancelAnimationFrame(levelRaf); levelRaf = null; }
        onLevel?.(0);
        const graded = evaluateIlonggoTranscript(alts, targetWord);
        onResult?.(graded);
      };

      rec.onerror = (ev) => {
        if (stopped || gotFinal) return;
        const code = String(ev?.error || '');
        activeRec = null;
        if (levelRaf) { cancelAnimationFrame(levelRaf); levelRaf = null; }
        onLevel?.(0);

        if (code === 'language-not-supported' && !isRetryLang) {
          runWebSpeech('en-PH', true);
          return;
        }
        // Opera / Brave / local HTTP browsers throw 'network' or 'service-not-allowed' for Web Speech API ->
        // Seamlessly switch to our Real Mic WebAudio Formant-DTW Acoustic Matcher!
        if (code === 'network' || code === 'service-not-allowed' || code === 'aborted' || code === 'language-not-supported') {
          _sessionPreferAcoustic = true;
          runAcousticFallback();
          return;
        }
        if (code === 'not-allowed') {
          onError?.('permission', 'Microphone permission denied — please allow mic access in your browser bar.');
          return;
        }
        if (code === 'no-speech') {
          onResult?.({
            score: 0,
            passed: false,
            heard: '',
            reason: 'silent',
            wordResults: [],
            mode: 'transcript'
          });
          return;
        }
        // Any other unexpected WebSpeech error -> fall back cleanly to real mic acoustic check!
        _sessionPreferAcoustic = true;
        runAcousticFallback();
      };

      rec.onend = () => {
        if (stopped || gotFinal) return;
        activeRec = null;
        if (levelRaf) { cancelAnimationFrame(levelRaf); levelRaf = null; }
        onLevel?.(0);
        if (lastInterimText) {
          onResult?.(evaluateIlonggoTranscript([lastInterimText], targetWord));
        } else {
          onResult?.({
            score: 0,
            passed: false,
            heard: '',
            reason: 'silent',
            wordResults: [],
            mode: 'transcript'
          });
        }
      };

      rec.start();
    } catch {
      _sessionPreferAcoustic = true;
      runAcousticFallback();
    }
  };

  runWebSpeech('fil-PH', false);
  return { stop: stopNow, abort };
}
