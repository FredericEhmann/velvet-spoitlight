// Velvet & Spotlight — Dual-Voice Cinematic Engine:
// Intense Deep American Narrator (for scene narration) + Authentic Country Dialect Neural Voices (for character dialogue!)
// Pre-fetches alternating segments in parallel for seamless audio-drama transitions.

import { audio } from './audio.js';
import { offlineSync } from './offlineSync.js';
import { freshenOverplayedSpeech } from './dynamicVoiceGenerator.js';
import { isFlirtAllowedForCharacter } from './partyManager.js';
import { getSpokenLanguagePrefs } from './languagePreferences.js';

// =========================================================================
// 🎭 12-EMOTION BILINGUAL PROSODY, LANGUAGE-MATCHED VOICE GUARD & EXPRESSIVE ENGINE
// 1. Verifies the actual spoken language of every line BEFORE choosing the neural voice
//    so English text NEVER goes to a monolingual German voice and German text NEVER goes
//    to a monolingual English/non-German voice!
// 2. Gives every emotion genuine, vivid pitch + pace + volume + EQ color while keeping
//    each character's core vocal identity consistent!
// =========================================================================
const EMOTION_PROSODY = {
  whisper_passionate: { id: 'whisper_passionate', rateDelta: -11, pitchDelta: -3, volDelta: -6,  pbRate: 1.12, bass: 3.4, air: 4.8, lp: 8400, audioEmo: 'passion' },
  pleading_vulnerable:{ id: 'pleading_vulnerable',rateDelta: -8,  pitchDelta: +6, volDelta: -4,  pbRate: 1.15, bass: 1.5, air: 4.5, lp: 8600, audioEmo: 'vulnerable' },
  dominant_command:   { id: 'dominant_command',   rateDelta: -9,  pitchDelta: -7, volDelta: +10, pbRate: 1.12, bass: 5.4, air: 2.2, lp: 6200, audioEmo: 'dominant' },
  playful_tease:      { id: 'playful_tease',      rateDelta: +6,  pitchDelta: +5, volDelta: +5,  pbRate: 1.24, bass: 1.1, air: 4.4, lp: 10800,audioEmo: 'tease' },
  joyful_excited:     { id: 'joyful_excited',     rateDelta: +11, pitchDelta: +8, volDelta: +12, pbRate: 1.30, bass: 1.3, air: 5.0, lp: 11800,audioEmo: 'joy' },
  tender_love:        { id: 'tender_love',        rateDelta: -7,  pitchDelta: +2, volDelta: -2,  pbRate: 1.15, bass: 2.8, air: 3.4, lp: 7400, audioEmo: 'love' },
  sad_melancholic:    { id: 'sad_melancholic',    rateDelta: -15, pitchDelta: -6, volDelta: -8,  pbRate: 1.08, bass: 2.6, air: -1.4,lp: 4600, audioEmo: 'sad' },
  angry_fierce:       { id: 'angry_fierce',       rateDelta: +8,  pitchDelta: -5, volDelta: +14, pbRate: 1.28, bass: 4.2, air: 4.2, lp: 9400, audioEmo: 'angry' },
  surprised_gasp:     { id: 'surprised_gasp',     rateDelta: +10, pitchDelta: +9, volDelta: +10, pbRate: 1.29, bass: 1.0, air: 4.6, lp: 10800,audioEmo: 'surprise' },
  mysterious_sultry:  { id: 'mysterious_sultry',  rateDelta: -10, pitchDelta: -5, volDelta: -2,  pbRate: 1.13, bass: 3.8, air: 2.8, lp: 6000, audioEmo: 'tension' },
  friendly_buddy:     { id: 'friendly_buddy',     rateDelta: +5,  pitchDelta: +3, volDelta: +6,  pbRate: 1.24, bass: 1.6, air: 3.8, lp: 10200,audioEmo: 'joy' },
  harley_manic:       { id: 'harley_manic',       rateDelta: +13, pitchDelta: +11,volDelta: +12, pbRate: 1.32, bass: 1.0, air: 5.2, lp: 12200,audioEmo: 'tease' }
};

// Detect the actual language of the spoken utterance BEFORE selecting which neural voice speaks it!
export function detectSpokenTextLanguage(text = '', hintLang = '') {
  const clean = String(text || '').trim();
  const hLow = String(hintLang || '').toLowerCase();
  if (!clean) return hLow === 'de' ? 'de' : hLow === 'hil' ? 'hil' : hLow === 'tl' ? 'tl' : 'en';
  const low = clean.toLowerCase();

  let deScore = 0;
  let enScore = 0;
  let tlScore = 0;
  let hilScore = 0;

  // Umlauts & Eszett are strong German signals
  if (/[äöüß]/i.test(clean)) deScore += 4;
  if (/(ä|ö|ü|ß).*(ä|ö|ü|ß)/i.test(clean)) deScore += 3;

  const deWords = low.match(/\b(ich|du|wir|ihr|bist|bin|sind|nicht|kein|keine|und|oder|aber|mein|meine|meinen|dein|deine|deinen|dich|mich|dir|mir|euch|uns|jetzt|heute|nacht|bitte|danke|schatz|liebling|herr|könig|meister|knie|kniet|brav|gehorche|hammer|krass|wahnsinn|jawohl|oida|leiwand|servus|grüezi|huere|mega|sehr|gut|super|stark|los|komm|weiter|macht|hab|habe|hast|haben|wird|kann|will|muss|das|die|der|den|dem|ein|eine|einen|für|über|unter|gegen|noch|schon|hier|dort|alles|immer|ganz|genau|richtig|verdammt|unglaublich|spiel|karte|zug|turm|sieg|gewonnen|verloren|kumpel|lächle|lächeln|regisseur)\b/g);
  const enWords = low.match(/\b(i|you|your|you're|we|we're|they|are|is|am|not|don't|can't|won't|and|or|but|my|mine|me|us|now|tonight|please|thanks|darling|babe|baby|master|king|kneel|obey|good|great|awesome|amazing|nice|let's|come|go|play|card|turn|mana|attack|block|turret|damage|victory|win|won|lost|team|squad|buddy|bro|boss|ready|watch|that|this|with|from|for|have|has|will|just|right|here|there|all|always|never|so|very|really|move|strike|smash|crush|headshot|bomb|planted|defuse|supply|overlord)\b/g);
  const hilWords = low.match(/\b(palangga|langga|namit|gid|maayong|adlaw|gab-i|gab-e|kamusta|ari|akon|imo|naton|kag|nga|ini|ina|dira|diri|hambala|panamion|masunod|kuha|yuhom|palihog|kasadya|tahum|katahum|manami|tani|bala|subong|huo|indi|salamat gid|guwapo|gwapo|batchoy|iloilo|ilonggo|hiligaynon)\b/g);
  const tlWords = low.match(/\b(kumusta|salamat|mahal|direk|ako|ikaw|tayo|natin|dito|doon|ngayon|sige|opo|po|naman|talaga|grabe|ganda|maganda|saya|masaya|ngiti|mata|puso|eksena|kamera|susunod|handa|lahat|para|sa'yo|akin|iyong|mo|ko|ka|ang|mga|hindi|oo|naku|hala|uy|luhod|lumuhod|pakiusap|pasensya|tagalog)\b/g);

  if (deWords) deScore += deWords.length * 2;
  if (enWords) enScore += enWords.length * 2;
  if (hilWords) hilScore += hilWords.length * 3;
  if (tlWords) tlScore += tlWords.length * 2;

  const maxScore = Math.max(deScore, enScore, tlScore, hilScore);
  if (maxScore >= 2) {
    if (hilScore === maxScore && hilScore >= 3) return 'hil';
    if (tlScore === maxScore && tlScore >= 3 && tlScore > enScore) return 'tl';
    if (deScore === maxScore && deScore > enScore) return 'de';
    if (enScore === maxScore) return 'en';
  }
  if (deScore > enScore && deScore > 0) return 'de';
  if (hilScore > 0) return 'hil';
  if (tlScore > 0) return 'tl';
  if (enScore > 0) return 'en';
  return hLow.startsWith('de') ? 'de' : hLow === 'hil' ? 'hil' : hLow === 'tl' ? 'tl' : 'en';
}

function extractNeuralVoiceLangCode(nv = '') {
  const pref = String(nv || '').split('-')[0].toLowerCase();
  if (pref === 'fil') return 'tl';
  if (pref === 'ms') return 'id';
  return pref || 'en';
}

// Sweet Filipina-Asian Phonetic Bridge for German: lets real native Filipina neural voice (`fil-PH-BlessicaNeural`)
// pronounce German sentences clearly with an adorable, warm, authentic Filipina-Asian accent while UI shows real German!
function phoneticizeGermanForFilipinaVoice(text = '') {
  let s = String(text || '');
  if (!s.trim()) return s;
  const wordMap = [
    [/\bgraxdre\b/gi, 'Graks-Dri'],
    [/\bregisseur\b/gi, 'Reh-gi-syor'],
    [/\bstudio\b/gi, 'Shtudyo'],
    [/\bszene\b/gi, 'Stsene'],
    [/\bszenen\b/gi, 'Stsenen'],
    [/\bzentimeter\b/gi, 'Tsentimeter'],
    [/\bhigh\s+heels\b/gi, 'Hay Hils'],
    [/\bclose[- ]?up\b/gi, 'Klos-Ap'],
    [/\bspotlight\b/gi, 'Spotlayt'],
    [/\btake\b/gi, 'Teyk'],
    [/\bglamourös\w*/gi, 'glamuroes'],
    [/\bich\b/gi, 'ish'],
    [/\bdich\b/gi, 'dish'],
    [/\bmich\b/gi, 'mish'],
    [/\bsich\b/gi, 'sish'],
    [/\bnicht\b/gi, 'nisht'],
    [/\beuch\b/gi, 'oysh'],
    [/\bauch\b/gi, 'awkh'],
    [/\bnoch\b/gi, 'nokh'],
    [/\bdoch\b/gi, 'dokh'],
    [/\bnach\b/gi, 'nakh'],
    [/\bfür\b/gi, 'fyur'],
    [/\büber\b/gi, 'yuber'],
    [/\bsüß\b/gi, 'syus'],
    [/\bsüße\b/gi, 'syuse'],
    [/\bsüßer\b/gi, 'syuser'],
    [/\bsüßes\b/gi, 'syuses'],
    [/\bschön\b/gi, 'shoen'],
    [/\bschöne\b/gi, 'shoene'],
    [/\bwunderschön\b/gi, 'vundershoen'],
    [/\bmöchte\b/gi, 'moeshte'],
    [/\bmöchtest\b/gi, 'moeshtest'],
    [/\bglücklich\b/gi, 'glyuklish'],
    [/\bwirklich\b/gi, 'virklish'],
    [/\bnatürlich\b/gi, 'natyurlish'],
    [/\blächeln\b/gi, 'lesheln'],
    [/\blächle\b/gi, 'leshle'],
    [/\bnächste\b/gi, 'nekshte'],
    [/\bnächsten\b/gi, 'nekshten'],
    [/\bhübsch\b/gi, 'hyubsh'],
    [/\bgefühlvolle\b/gi, 'gefyulfole'],
    [/\bgefühl\b/gi, 'gefyul'],
    [/\bvon\b/gi, 'fon'],
    [/\bvor\b/gi, 'for'],
    [/\bviel\b/gi, 'fil'],
    [/\bviele\b/gi, 'file'],
    [/\bvielen\b/gi, 'filen'],
    [/\bvielleicht\b/gi, 'filaysht'],
    [/\bvoll\b/gi, 'fol'],
    [/\bvolle\b/gi, 'fole'],
    [/\bvoller\b/gi, 'foler'],
    [/\bvorsichtig\b/gi, 'forsishtish']
  ];
  wordMap.forEach(([re, rep]) => {
    s = s.replace(re, rep);
  });
  // General German orthography -> crisp Tagalog/Filipino vowel & consonant phonetics
  s = s
    .replace(/\bver([a-zäöüß]+)/gi, 'fer$1')
    .replace(/tsch/gi, 'ch')
    .replace(/sch/gi, 'sh')
    .replace(/tz/gi, 'ts')
    .replace(/ck/gi, 'k')
    .replace(/ß/g, 's')
    .replace(/äu|eu/gi, 'oy')
    .replace(/ei|ai/gi, 'ay')
    .replace(/ie/gi, 'i')
    .replace(/au/gi, 'aw')
    .replace(/\bsp/gi, 'shp')
    .replace(/\bst/gi, 'sht')
    .replace(/([aou])ch/gi, '$1kh')
    .replace(/ch/gi, 'sh')
    .replace(/ä/gi, 'e')
    .replace(/ö/gi, 'oe')
    .replace(/ü/gi, 'yu')
    .replace(/qu/gi, 'kv')
    .replace(/ph/gi, 'f')
    .replace(/w/gi, 'v')
    .replace(/j/gi, 'y')
    .replace(/z/gi, 'ts')
    // Drop German silent lengthening 'h' after vowels (sehr->ser, mehr->mer, ihr->ir, nah->na, strahl->stral)
    .replace(/([aeiou])h(?=[lmnr.,!?—-]|\b)/gi, '$1')
    .replace(/([aeiou])h(?=[bcdfgkpstv])/gi, '$1');
  return s;
}

// Verify that the chosen neuralVoice will sound authentic for the ACTUAL spoken text language
// AND strictly respects the user's selected Spoken Languages!
// - NEVER sends English text to ANY monolingual non-English voice (ja-JP-NanamiNeural, ko-KR, zh-CN, ru-RU, de-DE, fr-FR, es-MX, etc.)!
// - NEVER uses a voice from an unselected language (e.g. Japanese when only English, German & Tagalog are selected)!
// - NEVER sends German text to a monolingual English/non-German voice!
export function ensureVoiceMatchesTextLanguage(profile, text = '', charIdOrObj = null, hintLang = '') {
  if (!profile || !profile.neuralVoice) return profile;
  const textLang = detectSpokenTextLanguage(text, hintLang);
  const nv = String(profile.neuralVoice || '');
  const isMultilingual = /MultilingualNeural$/i.test(nv);
  const isEnglishVoice = /^en-/i.test(nv);
  const isGermanVoice = /^de-(DE|AT|CH)-/i.test(nv);
  const voiceLang = extractNeuralVoiceLangCode(nv);
  const isMale = profile.gender === 'male';
  const isHarley = Boolean(profile.isHarley);
  let selectedLangs = ['en'];
  try {
    const prefs = getSpokenLanguagePrefs();
    if (Array.isArray(prefs?.selected) && prefs.selected.length > 0) {
      selectedLangs = prefs.selected;
    }
  } catch {}
  const rawId = String(
    (typeof charIdOrObj === 'object' && charIdOrObj ? charIdOrObj.voiceCharId || charIdOrObj.baseId || charIdOrObj.id : charIdOrObj) || 'elena'
  ).replace(/^evil_/, '').toLowerCase();
  let h = 0;
  for (let i = 0; i < rawId.length; i++) h = (h * 31 + rawId.charCodeAt(i)) >>> 0;

  // CASE 1: Text is GERMAN -> MUST use a German (de-DE / de-AT / de-CH) or English/German Multilingual voice!
  if (textLang === 'de') {
    // Bespoke Hale Batbayar German Voice: silky, breathy, softly exotic Asian-accented multilingual whisper!
    if (rawId === 'hale') {
      return {
        ...profile,
        neuralVoice: profile.deNeuralVoice || 'en-US-AvaMultilingualNeural',
        isSultryWhisper: true,
        sultryPbRate: profile.sultryPbRate || 0.93,
        neuralRate: profile.deNeuralRate || '-15%',
        neuralPitch: profile.deNeuralPitch || '+2Hz',
        neuralVolume: profile.deNeuralVolume || '-4%',
        sapiVoice: 'Hedda',
        _detectedLang: 'de'
      };
    }
    // Bespoke GraxDRE Sweet Filipina-Asian German Voice: REAL native Filipina voice (`fil-PH-BlessicaNeural`)
    // with German->Filipina phonetic bridge, bright sweet pitch (+7Hz), gentle melodic pace & silky warm EQ!
    if (rawId === 'graxdre' || profile.isSweetFilipinaDe) {
      return {
        ...profile,
        neuralVoice: profile.deNeuralVoice || 'fil-PH-BlessicaNeural',
        isSweetFilipinaDe: true,
        phoneticFilipinaDe: true,
        sweetPbRate: profile.sweetPbRate || 1.04,
        neuralRate: profile.deNeuralRate || '-3%',
        neuralPitch: profile.deNeuralPitch || '+7Hz',
        neuralVolume: profile.deNeuralVolume || '+2%',
        sapiVoice: 'Hedda',
        _detectedLang: 'de'
      };
    }
    // Bespoke Multilingual German Voice (other multilingual cast)
    if (profile.deNeuralVoice) {
      return {
        ...profile,
        neuralVoice: profile.deNeuralVoice,
        neuralRate: profile.deNeuralRate || '-4%',
        neuralPitch: profile.deNeuralPitch || '+2Hz',
        neuralVolume: profile.deNeuralVolume || '+0%',
        sapiVoice: isMale ? 'Stefan' : 'Hedda',
        _detectedLang: 'de'
      };
    }
    if (isGermanVoice || (isMultilingual && (isEnglishVoice || isGermanVoice))) {
      return { ...profile, _detectedLang: 'de' };
    }
    const cc = String(typeof charIdOrObj === 'object' && charIdOrObj ? charIdOrObj.countryCode || '' : '').toUpperCase();
    const orig = String(typeof charIdOrObj === 'object' && charIdOrObj ? `${charIdOrObj.city || ''} ${charIdOrObj.origin || ''}` : '').toLowerCase();
    let chosen;
    if (cc === 'AT' || rawId.startsWith('at_') || /\b(austria|österreich|wien|vienna|salzburg|graz|innsbruck)\b/.test(orig)) {
      chosen = isMale ? 'de-AT-JonasNeural' : 'de-AT-IngridNeural';
    } else if (cc === 'CH' || rawId.startsWith('ch_') || /\b(switzerland|schweiz|zürich|zurich|bern|basel|luzern)\b/.test(orig)) {
      chosen = isMale ? 'de-CH-JanNeural' : 'de-CH-LeniNeural';
    } else if (cc === 'DE' || rawId.startsWith('de_') || rawId === 'freder' || /\b(germany|deutschland|berlin|münchen|munich|hamburg|köln)\b/.test(orig)) {
      chosen = isMale ? 'de-DE-ChristophNeural' : 'de-DE-TanjaNeural';
    } else {
      const dePool = isMale
        ? ['en-US-AndrewMultilingualNeural', 'en-US-BrianMultilingualNeural', 'de-DE-ChristophNeural']
        : ['en-US-AvaMultilingualNeural', 'en-US-EmmaMultilingualNeural', 'de-DE-TanjaNeural'];
      chosen = dePool[h % dePool.length];
    }
    return {
      ...profile,
      neuralVoice: chosen,
      sapiVoice: isMale ? 'Stefan' : 'Hedda',
      _detectedLang: 'de'
    };
  }

  // CASE 1B: Text is TAGALOG or ILONGGO (HILIGAYNON) -> MUST use authentic Filipino Neural Voice (`fil-PH-BlessicaNeural` / `fil-PH-AngeloNeural`)!
  if (textLang === 'tl' || textLang === 'hil') {
    return {
      ...profile,
      neuralVoice: profile.tlNeuralVoice || (isMale ? 'fil-PH-AngeloNeural' : 'fil-PH-BlessicaNeural'),
      neuralRate: profile.tlNeuralRate || profile.neuralRate || '+0%',
      neuralPitch: profile.tlNeuralPitch || profile.neuralPitch || '+2Hz',
      sapiVoice: isMale ? 'David' : 'Zira',
      _detectedLang: textLang
    };
  }

  // CASE 2: Text is ENGLISH -> MUST use a real English (en-*) neural voice!
  // Never send English text to ja-JP-NanamiNeural, ko-KR-*, zh-*, ru-RU-*, de-*, fr-*, es-*, fil-PH-*, etc.!
  const nonEnVoiceBlocked = !isEnglishVoice && (!isMultilingual || !selectedLangs.includes(voiceLang));
  if (textLang === 'en' && nonEnVoiceBlocked) {
    let chosen;
    if (voiceLang === 'tl') {
      // Authentic Filipino English instead of monolingual Tagalog TTS when reading English!
      chosen = isMale ? 'en-PH-JamesNeural' : 'en-PH-RosaNeural';
    } else if (isHarley && !isMale) {
      // Manic Harley / Yandere chaos queens (e.g. Kira "Giggles" Kurokawa) stay high-energy & bright in pure English!
      const harleyEnPool = ['en-US-JennyNeural', 'en-US-EmmaMultilingualNeural', 'en-US-MichelleNeural', 'en-GB-HollieNeural'];
      chosen = harleyEnPool[h % harleyEnPool.length];
    } else if (isMale) {
      const maleEnPool = [
        'en-US-AndrewMultilingualNeural',
        'en-US-BrianMultilingualNeural',
        'en-US-GuyNeural',
        'en-GB-OliverNeural',
        'en-GB-RyanNeural',
        'en-AU-WilliamMultilingualNeural',
        'en-IE-ConnorNeural',
        'en-CA-LiamNeural'
      ];
      chosen = maleEnPool[h % maleEnPool.length];
    } else {
      const femaleEnPool = [
        'en-US-AvaMultilingualNeural',
        'en-US-EmmaMultilingualNeural',
        'en-US-JennyNeural',
        'en-US-AriaNeural',
        'en-US-MichelleNeural',
        'en-GB-SoniaNeural',
        'en-GB-HollieNeural',
        'en-AU-NatashaNeural',
        'en-IE-EmilyNeural',
        'en-CA-ClaraNeural',
        'en-SG-LunaNeural'
      ];
      chosen = femaleEnPool[h % femaleEnPool.length];
    }
    return {
      ...profile,
      neuralVoice: chosen,
      sapiVoice: isMale ? 'David' : 'Zira',
      _detectedLang: 'en'
    };
  }

  return { ...profile, _detectedLang: textLang };
}

function clampEmotionForFriendMode(emo, charId = '') {
  if (!emo) return emo;
  const cleanId = String(charId || '').replace(/^evil_/, '').toLowerCase();
  if (!cleanId || cleanId === 'narrator') return emo;
  try {
    if (isFlirtAllowedForCharacter({ id: cleanId })) return emo;
  } catch {
    return emo;
  }
  // In Friend Mode, never use breathy romantic / submissive pleading / dominant command prosody!
  if (
    emo.id === 'whisper_passionate' ||
    emo.id === 'pleading_vulnerable' ||
    emo.id === 'dominant_command' ||
    emo.id === 'tender_love' ||
    emo.id === 'mysterious_sultry'
  ) {
    return EMOTION_PROSODY.friendly_buddy;
  }
  return emo;
}

function detectSpeechEmotion(text = '', { contextText = '', heat = '', role = 'character' } = {}) {
  const s = `${contextText || ''} ${text || ''}`.toLowerCase();
  if (role === 'narrator') {
    if (/(traurig|wein|sad|cry|tears|lost|verlor)/.test(s)) return EMOTION_PROSODY.sad_melancholic;
    if (/(wütend|zorn|fierce|rage|fury|battle|clash)/.test(s)) return EMOTION_PROSODY.angry_fierce;
    if (/(flüster|atemlos|küss|knie|seide|whisper|breathless|silk|velvet|lips|candle)/.test(s)) return EMOTION_PROSODY.mysterious_sultry;
    if (/(lacht|strahlt|jubel|laugh|smile|sparkle|joy|cheer)/.test(s)) return EMOTION_PROSODY.joyful_excited;
    return EMOTION_PROSODY.mysterious_sultry;
  }
  if (/(\?!|oh gott|oh my god|was\?|what\?|unglaublich|whoa|unbelievable|wait what)/.test(s)) return EMOTION_PROSODY.surprised_gasp;
  if (/(puddin|mistah|ooh-la-la|bonk!|whack-a-mole|kaboom-baby|ya ain't|bozos|hiiiya|hehehehe)/.test(s)) return EMOTION_PROSODY.harley_manic;
  if (/(traurig|wein|tränen|vermiss|tut mir leid|schmerz|sad|cry|tears|miss you|sorry|heartbreak)/.test(s)) return EMOTION_PROSODY.sad_melancholic;
  if (/(wütend|hör auf|wag es|eifersüchtig|verdammt|angry|furious|how dare|jealous|stop it|don't you dare)/.test(s)) return EMOTION_PROSODY.angry_fierce;
  if (/(fleh|bettel|erröt|zitter|brav|bitte|meister|mein herr|goshujin|beg|plead|blush|trembl|obedient|good girl|yes master|kneeling|knie mich|ich knie|ich gehorche)/.test(s)) return EMOTION_PROSODY.pleading_vulnerable;
  if (/(befiehl|streng|gehorch|kontrolle|kommando|kniet|herrin|mistress|sovereign|good pet|eyes on me|kneel before|obey my|command|strict|control|silence|you belong to me|earn my)/.test(s) || heat === 'domsub') {
    if (/(ich knie|ich gehorche|fleh|beg|good girl|brav|yes master|please master)/.test(s)) return EMOTION_PROSODY.pleading_vulnerable;
    return EMOTION_PROSODY.dominant_command;
  }
  if (/(flüster|atemlos|stöhn|brenn|verlangen|lippen|haut|küss|whisper|breathless|moan|ache|crave|lips|skin|kiss|mmm)/.test(s)) return EMOTION_PROSODY.whisper_passionate;
  if (/(haha|hehe|zwinker|schmunzel|schelmisch|witz|spiel|tease|wink|smirk|giggle|naughty|challenge|bet)/.test(s)) return EMOTION_PROSODY.playful_tease;
  if (/(liebe|herz|palangga|mahal|zärtlich|geborgen|love|heart|tender|forever|darling|soulmate)/.test(s)) return EMOTION_PROSODY.tender_love;
  if (/(jubel|gewonnen|fantastisch|wunderbar|yay|woohoo|victory|amazing|awesome|!)/.test(s)) return EMOTION_PROSODY.joyful_excited;
  if (/(geheimnis|mitternacht|verboten|dunkel|secret|midnight|forbidden|shadow)/.test(s)) return EMOTION_PROSODY.mysterious_sultry;
  return heat === 'flirty' ? EMOTION_PROSODY.playful_tease : EMOTION_PROSODY.whisper_passionate;
}

function applyEmotionToProfile(profile, emo, { fast = false } = {}) {
  if (!profile) return profile;
  const parseNum = (str) => {
    const m = String(str || '0').match(/[-+]?\d+/);
    return m ? parseInt(m[0], 10) : 0;
  };
  // Apply REAL expressive emotional pace, pitch inflection & volume dynamics while keeping
  // each character's base voice identity recognizable and within Edge-TTS-safe limits!
  const baseRate = parseNum(profile.neuralRate);
  const basePitch = parseNum(profile.neuralPitch);
  const emoRate = Number(emo?.rateDelta || 0);
  const emoPitch = Number(emo?.pitchDelta || 0);
  const emoVol = Number(emo?.volDelta || 0);
  const isHarley = Boolean(profile.isHarley);
  const isZombie = Boolean(profile.isZombieVoice);
  if (isZombie) {
    // Authentic deep guttural pitched-down monster zombie voice — never speed-lifted or clamped high!
    const zRate = Math.max(-32, Math.min(-6, baseRate + Math.round(emoRate * 0.35)));
    const zPitch = Math.max(-40, Math.min(-18, basePitch + Math.round(emoPitch * 0.35)));
    return {
      ...profile,
      neuralRate: `${zRate >= 0 ? '+' : ''}${zRate}%`,
      neuralPitch: `${zPitch >= 0 ? '+' : ''}${zPitch}Hz`,
      neuralVolume: '+18%',
      sapiRate: -4,
      bassBoost: Math.max(7.5, Number(profile.bassBoost) || 8.0)
    };
  }
  const isSweetFilipinaDe = Boolean(profile.isSweetFilipinaDe);
  if (isSweetFilipinaDe) {
    // Sweet, melodic, adorable Filipina-Asian German cadence (clear & expressive — NEVER rushed!)
    const fRate = Math.max(-10, Math.min(4, baseRate + Math.round(emoRate * 0.38)));
    const fPitch = Math.max(3, Math.min(13, basePitch + Math.round(emoPitch * 0.42)));
    const fVol = Math.max(-4, Math.min(10, Math.round(emoVol * 0.45) + 2));
    return {
      ...profile,
      neuralRate: `${fRate >= 0 ? '+' : ''}${fRate}%`,
      neuralPitch: `${fPitch >= 0 ? '+' : ''}${fPitch}Hz`,
      neuralVolume: `${fVol >= 0 ? '+' : ''}${fVol}%`,
      sapiRate: 0,
      bassBoost: 1.8
    };
  }
  const isSultryWhisper = Boolean(profile.isSultryWhisper);
  if (isSultryWhisper) {
    // Mysteriously Asian, softly submissive & sultry velvet whisper delivery (NO +16% fast baseLift!)
    const sRate = Math.max(-22, Math.min(-4, baseRate + Math.round(emoRate * 0.42)));
    const sPitch = Math.max(-4, Math.min(8, basePitch + Math.round(emoPitch * 0.40)));
    const sVol = Math.max(-10, Math.min(4, Math.round(emoVol * 0.45) - 3));
    return {
      ...profile,
      neuralRate: `${sRate >= 0 ? '+' : ''}${sRate}%`,
      neuralPitch: `${sPitch >= 0 ? '+' : ''}${sPitch}Hz`,
      neuralVolume: `${sVol >= 0 ? '+' : ''}${sVol}%`,
      sapiRate: -2,
      bassBoost: Math.max(2.6, (profile.bassBoost || 2.8))
    };
  }
  const baseLift = fast ? 22 : 16;
  const cleanRate = Math.max(-12, Math.min(isHarley ? 38 : 36, baseRate + baseLift + emoRate));
  const exprPitch = Math.max(-15, Math.min(isHarley ? 18 : 16, basePitch + emoPitch));
  const cleanVol = Math.max(-15, Math.min(20, emoVol));
  return {
    ...profile,
    neuralRate: `${cleanRate >= 0 ? '+' : ''}${cleanRate}%`,
    neuralPitch: `${exprPitch >= 0 ? '+' : ''}${exprPitch}Hz`,
    neuralVolume: `${cleanVol >= 0 ? '+' : ''}${cleanVol}%`,
    sapiRate: Math.min(6, Math.max(1, (Number(profile.sapiRate) || 0) + (fast ? 3 : 2) + Math.round(emoRate / 6))),
    bassBoost: Math.max(0.6, (profile.bassBoost || 1.6) * 0.40 + (emo?.bass || 1.8) * 0.72)
  };
}

const NARRATOR_PROFILE = {
  dialectLabel: 'US Dramatic Narrator',
  neuralVoice: 'en-US-ChristopherNeural', // Deep, commanding, movie-trailer/noir American narrator
  neuralRate: '+24%',
  neuralPitch: '-8Hz',
  bassBoost: 3.8,
  sapiVoice: 'David',
  sapiRate: 4,
  gender: 'male'
};

const VOICE_PROFILES = {
  // Featured Co-Founders (Freder Seric & GraxDRE!)
  freder: {
    dialectLabel: 'German Charismatic',
    neuralVoice: 'nl-NL-MaartenNeural', // Crisp continental European/Germanic English (native de-DE-ChristophNeural in German Velvet Dream!)
    neuralRate: '-1%',
    neuralPitch: '-2Hz',
    sapiVoice: 'David',
    sapiRate: 0,
    gender: 'male'
  },
  graxdre: {
    dialectLabel: 'Iloilo Filipina (Sweet DE / TL / Ilonggo / EN)',
    neuralVoice: 'en-PH-RosaNeural',
    deNeuralVoice: 'fil-PH-BlessicaNeural', // Authentic sweet Filipina neural voice speaking phoneticized German!
    isSweetFilipinaDe: true,
    sweetPbRate: 1.04,
    deNeuralRate: '-3%',
    deNeuralPitch: '+7Hz',
    deNeuralVolume: '+2%',
    tlNeuralVoice: 'fil-PH-BlessicaNeural', // Native Tagalog & Iloilo Ilonggo/Hiligaynon pronunciation!
    tlNeuralRate: '-2%',
    tlNeuralPitch: '+4Hz',
    neuralRate: '+0%',
    neuralPitch: '+3Hz',
    sapiVoice: 'Zira',
    sapiRate: 0,
    gender: 'female'
  },

  // Original 8 Cast
  elena: {
    dialectLabel: 'New York Velvet',
    neuralVoice: 'en-US-AvaMultilingualNeural',
    neuralRate: '-3%',
    neuralPitch: '-2Hz',
    sapiVoice: 'Zira',
    sapiRate: -1,
    gender: 'female'
  },
  julian: {
    dialectLabel: 'London British',
    neuralVoice: 'en-GB-OliverNeural',
    neuralRate: '-6%',
    neuralPitch: '-5Hz',
    sapiVoice: 'David',
    sapiRate: -1,
    gender: 'male'
  },
  sora: {
    dialectLabel: 'Tokyo Japanese',
    neuralVoice: 'ja-JP-NanamiNeural', // Authentic Tokyo Japanese indie-rock energy
    neuralRate: '+3%',
    neuralPitch: '-1Hz',
    sapiVoice: 'Zira',
    sapiRate: 1,
    gender: 'female'
  },
  damien: {
    dialectLabel: 'Parisian French',
    neuralVoice: 'fr-FR-YvesNeural', // Authentic French male acrobatic tenor
    neuralRate: '-3%',
    neuralPitch: '+1Hz',
    sapiVoice: 'David',
    sapiRate: 0,
    gender: 'male'
  },
  nadia: {
    dialectLabel: 'Levantine / Beirut',
    neuralVoice: 'he-IL-HilaNeural', // Crisp, commanding Levantine / Middle Eastern dramatic mezzo
    neuralRate: '-4%',
    neuralPitch: '-3Hz',
    sapiVoice: 'Zira',
    sapiRate: 0,
    gender: 'female'
  },
  leo: {
    dialectLabel: 'Mexico City',
    neuralVoice: 'es-MX-JorgeNeural', // Authentic warm Mexican acoustic tenor
    neuralRate: '-2%',
    neuralPitch: '+2Hz',
    sapiVoice: 'David',
    sapiRate: 0,
    gender: 'male'
  },
  camille: {
    dialectLabel: 'Parisian French',
    neuralVoice: 'fr-FR-YvetteNeural', // Authentic Parisian French noir contralto
    neuralRate: '-6%',
    neuralPitch: '-3Hz',
    sapiVoice: 'Zira',
    sapiRate: -2,
    gender: 'female'
  },
  marcus: {
    dialectLabel: 'Chicago Soul',
    neuralVoice: 'en-US-AndrewMultilingualNeural',
    neuralRate: '-5%',
    neuralPitch: '-5Hz',
    sapiVoice: 'David',
    sapiRate: -1,
    gender: 'male'
  },

  // International Cast Wave 1 & African Muses
  amara: {
    dialectLabel: 'Lagos Nigerian',
    neuralVoice: 'en-NG-EzinneNeural', // Commanding Lagos Nigerian Afro-Soul Empress
    neuralRate: '-3%',
    neuralPitch: '-4Hz',
    sapiVoice: 'Zira',
    sapiRate: -1,
    gender: 'female'
  },
  imani: {
    dialectLabel: 'Nairobi Kenyan',
    neuralVoice: 'en-KE-AsiliaNeural', // Warm Nairobi Kenyan English
    neuralRate: '-4%',
    neuralPitch: '+1Hz',
    sapiVoice: 'Zira',
    sapiRate: 0,
    gender: 'female'
  },
  adaeze: {
    dialectLabel: 'Abuja Nigerian',
    neuralVoice: 'en-NG-EzinneNeural', // Soft, velvety, yielding Abuja Nigerian submissive muse
    neuralRate: '-4%',
    neuralPitch: '+1Hz',
    sapiVoice: 'Zira',
    sapiRate: 0,
    gender: 'female'
  },
  esinam: {
    dialectLabel: 'Accra Ghanaian',
    neuralVoice: 'en-NG-EzinneNeural', // Bright, bubbly West African cadence for Accra sweetheart
    neuralRate: '+1%',
    neuralPitch: '+4Hz',
    sapiVoice: 'Zira',
    sapiRate: 0,
    gender: 'female'
  },
  selam: { dialectLabel: 'Addis Ethiopian', neuralVoice: 'en-KE-AsiliaNeural', neuralRate: '-5%', neuralPitch: '+2Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  aya: { dialectLabel: 'Abidjan Ivorian-French', neuralVoice: 'fr-BE-CharlineNeural', neuralRate: '-2%', neuralPitch: '+3Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  naledi: { dialectLabel: 'Gaborone Botswana', neuralVoice: 'en-ZA-LeahNeural', neuralRate: '-5%', neuralPitch: '+0Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  neema: { dialectLabel: 'Zanzibar Tanzanian', neuralVoice: 'en-TZ-ImaniNeural', neuralRate: '-2%', neuralPitch: '+3Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  kenza: { dialectLabel: 'Marrakech Moroccan', neuralVoice: 'fr-CH-ArianeNeural', neuralRate: '-4%', neuralPitch: '+0Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  ineza: { dialectLabel: 'Kigali Rwandan', neuralVoice: 'en-TZ-ImaniNeural', neuralRate: '-3%', neuralPitch: '+1Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  soraya: { dialectLabel: 'Luanda Angolan', neuralVoice: 'pt-BR-FranciscaNeural', neuralRate: '-3%', neuralPitch: '+2Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  namono: { dialectLabel: 'Kampala Ugandan', neuralVoice: 'en-KE-AsiliaNeural', neuralRate: '+1%', neuralPitch: '+4Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  mireille: { dialectLabel: 'Douala Cameroonian', neuralVoice: 'fr-FR-YvetteNeural', neuralRate: '-5%', neuralPitch: '-1Hz', sapiVoice: 'Zira', sapiRate: -1, gender: 'female' },
  tangi: { dialectLabel: 'Windhoek Namibian', neuralVoice: 'en-ZA-LeahNeural', neuralRate: '-4%', neuralPitch: '+3Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },

  // Global Expansion 4 — Asian Submissive Muses & Hale (Genuine Country Voices Verified Clean in English!)
  linh: { dialectLabel: 'Saigon Vietnamese', neuralVoice: 'zh-CN-XiaoyiNeural', neuralRate: '-2%', neuralPitch: '+3Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  sari: { dialectLabel: 'Bali Indonesian', neuralVoice: 'fil-PH-BlessicaNeural', neuralRate: '-4%', neuralPitch: '+2Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  aisyah: { dialectLabel: 'KL Malaysian', neuralVoice: 'en-SG-LunaNeural', neuralRate: '-3%', neuralPitch: '+0Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  yiting: { dialectLabel: 'Taipei Taiwanese', neuralVoice: 'zh-TW-HsiaoChenNeural', neuralRate: '+1%', neuralPitch: '+3Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  sophea: { dialectLabel: 'Phnom Penh Cambodian', neuralVoice: 'km-KH-SreymomNeural', neuralRate: '-4%', neuralPitch: '+2Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  kavindi: { dialectLabel: 'Colombo Sri Lankan', neuralVoice: 'si-LK-ThiliniNeural', neuralRate: '-3%', neuralPitch: '+0Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  shreya: { dialectLabel: 'Kathmandu Nepalese', neuralVoice: 'ne-NP-HemkalaNeural', neuralRate: '-1%', neuralPitch: '+3Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  clarissa: { dialectLabel: 'Singaporean', neuralVoice: 'en-SG-LunaNeural', neuralRate: '-4%', neuralPitch: '-1Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  champa: { dialectLabel: 'Luang Prabang Lao', neuralVoice: 'km-KH-SreymomNeural', neuralRate: '-5%', neuralPitch: '+4Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  aigerim: { dialectLabel: 'Almaty Kazakh', neuralVoice: 'kk-KZ-AigulNeural', neuralRate: '-3%', neuralPitch: '+0Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  hale: {
    dialectLabel: 'Ulaanbaatar Velvet Asian-Deutsch',
    neuralVoice: 'mn-MN-YesuiNeural',
    deNeuralVoice: 'en-US-AvaMultilingualNeural', // Soft, breathy, silky exotic Asian-tinged German delivery (never harsh announcer German!)
    deNeuralRate: '-15%',
    deNeuralPitch: '+2Hz',
    deNeuralVolume: '-4%',
    isSultryWhisper: true,
    sultryPbRate: 0.93,
    neuralRate: '-12%',
    neuralPitch: '+2Hz',
    sapiVoice: 'Hedda',
    sapiRate: -2,
    gender: 'female'
  },

  // Global Expansion 5 — Submissive Cosplayers & Harley-Style Chaos Queens
  mika: { dialectLabel: 'Akihabara Tokyo Cosplayer', neuralVoice: 'ja-JP-NanamiNeural', neuralRate: '+2%', neuralPitch: '+6Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  chloe_cos: { dialectLabel: 'Los Angeles Cosplayer', neuralVoice: 'en-US-EmmaMultilingualNeural', neuralRate: '+2%', neuralPitch: '+4Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  yuna_cos: { dialectLabel: 'Hongdae Seoul Cosplayer', neuralVoice: 'zh-TW-HsiaoYuNeural', neuralRate: '-2%', neuralPitch: '+3Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  sienna_cos: { dialectLabel: 'Lyon French Cosplayer', neuralVoice: 'fr-CA-SylvieNeural', neuralRate: '-2%', neuralPitch: '+3Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  roxy_quinn: { dialectLabel: 'Brooklyn Harlequin', neuralVoice: 'en-US-EmmaMultilingualNeural', neuralRate: '+8%', neuralPitch: '+12Hz', isHarley: true, sapiVoice: 'Zira', sapiRate: 2, gender: 'female' },
  vex_psycho: { dialectLabel: 'Camden London Harlequin Punk', neuralVoice: 'en-GB-HollieNeural', neuralRate: '+7%', neuralPitch: '+10Hz', isHarley: true, sapiVoice: 'Zira', sapiRate: 2, gender: 'female' },
  kira_yandere: { dialectLabel: 'Kabukicho Manic Yandere', neuralVoice: 'ja-JP-NanamiNeural', neuralRate: '+5%', neuralPitch: '+11Hz', isHarley: true, sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  lola_kaboom: { dialectLabel: 'Mexico City Chaos Queen', neuralVoice: 'es-MX-DaliaNeural', neuralRate: '+7%', neuralPitch: '+10Hz', isHarley: true, sapiVoice: 'Zira', sapiRate: 2, gender: 'female' },

  // Global Expansion 6 — All 29 Hero Class Dating Heroines (Archetype-Tuned Distinct Voices!)
  cls_knight: { dialectLabel: 'Dawn Citadel Knightess', neuralVoice: 'en-GB-HollieNeural', neuralRate: '-3%', neuralPitch: '+1Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  cls_ninja: { dialectLabel: 'Shadow Vale Kunoichi', neuralVoice: 'ja-JP-NanamiNeural', neuralRate: '-2%', neuralPitch: '+1Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  cls_defect: { dialectLabel: 'Spire Cyber-Automaton', neuralVoice: 'en-US-MichelleNeural', neuralRate: '+2%', neuralPitch: '+4Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  cls_druid: { dialectLabel: 'Worldtree Grove Druidess', neuralVoice: 'en-IE-EmilyNeural', neuralRate: '-4%', neuralPitch: '+2Hz', sapiVoice: 'Zira', sapiRate: -1, gender: 'female' },
  cls_dark_druid: { dialectLabel: 'Golgari Twilight Dark Druid', neuralVoice: 'en-IE-EmilyNeural', neuralRate: '-6%', neuralPitch: '-5Hz', sapiVoice: 'Zira', sapiRate: -2, gender: 'female' },
  cls_priest: { dialectLabel: 'Sunbeam Halo Priestess', neuralVoice: 'en-US-AvaNeural', neuralRate: '-4%', neuralPitch: '+4Hz', sapiVoice: 'Zira', sapiRate: -1, gender: 'female' },
  cls_shadow_priest: { dialectLabel: 'Eclipse Void Siren', neuralVoice: 'fr-FR-YvetteNeural', neuralRate: '-6%', neuralPitch: '-4Hz', sapiVoice: 'Zira', sapiRate: -2, gender: 'female' },
  cls_paladin: { dialectLabel: 'Aurelia Golden Paladin', neuralVoice: 'en-AU-NatashaNeural', neuralRate: '-3%', neuralPitch: '-1Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  cls_dark_knight: { dialectLabel: 'Abyssal Runeblade Empress', neuralVoice: 'en-US-AriaNeural', neuralRate: '-5%', neuralPitch: '-5Hz', sapiVoice: 'Zira', sapiRate: -2, gender: 'female' },
  cls_elemental_mage: { dialectLabel: 'Astral Spire Archmage', neuralVoice: 'en-US-EmmaNeural', neuralRate: '+2%', neuralPitch: '+3Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  cls_necromancer: { dialectLabel: 'Emerald Crypt Necromancer', neuralVoice: 'nl-NL-FennaNeural', neuralRate: '-5%', neuralPitch: '+1Hz', sapiVoice: 'Zira', sapiRate: -1, gender: 'female' },
  cls_beastmaster: { dialectLabel: 'Highlands Wolf Huntress', neuralVoice: 'en-NZ-MollyNeural', neuralRate: '+2%', neuralPitch: '+3Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  cls_gordian: { dialectLabel: 'Neon Skyway Mage', neuralVoice: 'en-US-AriaNeural', neuralRate: '+3%', neuralPitch: '+2Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  cls_jeny_bat: { dialectLabel: 'Bloodmoon Velvet Bat', neuralVoice: 'en-US-MichelleNeural', neuralRate: '+1%', neuralPitch: '-2Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  cls_tigreon: { dialectLabel: 'Moniyan Royal Shieldmaiden', neuralVoice: 'en-CA-ClaraNeural', neuralRate: '-3%', neuralPitch: '+0Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  cls_esmeral: { dialectLabel: 'Celestial Starmoon Dancer', neuralVoice: 'es-US-PalomaNeural', neuralRate: '-4%', neuralPitch: '-2Hz', sapiVoice: 'Zira', sapiRate: -1, gender: 'female' },
  cls_redpool: { dialectLabel: 'Fourth-Wall Chaos Merc', neuralVoice: 'en-US-JennyNeural', neuralRate: '+6%', neuralPitch: '+5Hz', sapiVoice: 'Zira', sapiRate: 2, gender: 'female' },
  cls_clawverine: { dialectLabel: 'Northern Wildcat Berserker', neuralVoice: 'en-CA-ClaraNeural', neuralRate: '-2%', neuralPitch: '-5Hz', sapiVoice: 'Zira', sapiRate: -1, gender: 'female' },
  cls_titanos: { dialectLabel: 'Astral Cosmic Empress', neuralVoice: 'en-US-AvaMultilingualNeural', neuralRate: '-6%', neuralPitch: '-6Hz', sapiVoice: 'Zira', sapiRate: -2, gender: 'female' },
  cls_von_doom: { dialectLabel: 'Latverian Arcane Sovereign', neuralVoice: 'nl-NL-FennaNeural', neuralRate: '-6%', neuralPitch: '-5Hz', sapiVoice: 'Zira', sapiRate: -2, gender: 'female' },
  cls_summoner: { dialectLabel: 'Starlight Eidolon Caller', neuralVoice: 'en-US-EmmaMultilingualNeural', neuralRate: '-3%', neuralPitch: '+4Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  cls_timemaster: { dialectLabel: 'Clocktower Chrono-Sorceress', neuralVoice: 'en-GB-HollieNeural', neuralRate: '+1%', neuralPitch: '+2Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  cls_demonhunter: { dialectLabel: 'Fel-Moon Avenger', neuralVoice: 'he-IL-HilaNeural', neuralRate: '-3%', neuralPitch: '-5Hz', sapiVoice: 'Zira', sapiRate: -1, gender: 'female' },
  cls_dragonwhisperer: { dialectLabel: 'Crimson Wyrm Tamer', neuralVoice: 'en-AU-NatashaNeural', neuralRate: '-1%', neuralPitch: '-2Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  cls_thornir: { dialectLabel: 'Valhalla Thunder Valkyrie', neuralVoice: 'da-DK-ChristelNeural', neuralRate: '+0%', neuralPitch: '-2Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  cls_dreadlord: { dialectLabel: 'Bloodmoon Vampire Countess', neuralVoice: 'it-IT-IsabellaNeural', neuralRate: '-6%', neuralPitch: '-5Hz', sapiVoice: 'Zira', sapiRate: -2, gender: 'female' },
  cls_orc_axewarrior: { dialectLabel: 'Crimson Clan War-Maiden', neuralVoice: 'en-ZA-LeahNeural', neuralRate: '+0%', neuralPitch: '-6Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  cls_coder: { dialectLabel: '3AM Neon Cat-Ear Hacker', neuralVoice: 'en-US-EmmaNeural', neuralRate: '+3%', neuralPitch: '+5Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  cls_dictator: { dialectLabel: 'Palacio Grand Marshall', neuralVoice: 'es-MX-DaliaNeural', neuralRate: '+2%', neuralPitch: '-1Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },

  // Classic MOBA Heroes (Bespoke Archetype-Matched Voices!)
  moba_balmond: { dialectLabel: 'Crimson Berserker', neuralVoice: 'en-US-RogerNeural', neuralRate: '-1%', neuralPitch: '-7Hz', sapiVoice: 'David', sapiRate: -1, gender: 'male' },
  moba_estes: { dialectLabel: 'Moonlight Priestess', neuralVoice: 'en-IE-EmilyNeural', neuralRate: '-4%', neuralPitch: '+3Hz', sapiVoice: 'Zira', sapiRate: -1, gender: 'female' },
  moba_odette: { dialectLabel: 'Swan Princess', neuralVoice: 'en-GB-HollieNeural', neuralRate: '-4%', neuralPitch: '+3Hz', sapiVoice: 'Zira', sapiRate: -1, gender: 'female' },
  moba_pharsa: { dialectLabel: 'Wings of Vengeance', neuralVoice: 'it-IT-IsabellaNeural', neuralRate: '-5%', neuralPitch: '-4Hz', sapiVoice: 'Zira', sapiRate: -1, gender: 'female' },
  moba_rafaela: { dialectLabel: 'Angelic Support', neuralVoice: 'en-US-AvaNeural', neuralRate: '-3%', neuralPitch: '+5Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  moba_vale: { dialectLabel: 'Tempest Windtalker', neuralVoice: 'en-IE-ConnorNeural', neuralRate: '+0%', neuralPitch: '+0Hz', sapiVoice: 'David', sapiRate: 0, gender: 'male' },
  moba_zhask: { dialectLabel: 'King of Swarms', neuralVoice: 'en-AU-WilliamMultilingualNeural', neuralRate: '-5%', neuralPitch: '-7Hz', sapiVoice: 'David', sapiRate: -2, gender: 'male' },

  // Global Expansion 8 — Mobile Legends Heroes (10 Female + 4 Male)
  mlbb_balmog_f: { dialectLabel: 'MOBA Crimson Berserker', neuralVoice: 'en-ZA-LeahNeural', neuralRate: '+1%', neuralPitch: '-4Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  mlbb_estelle_f: { dialectLabel: 'MOBA Moon Elf Healer', neuralVoice: 'en-IE-EmilyNeural', neuralRate: '-4%', neuralPitch: '+3Hz', sapiVoice: 'Zira', sapiRate: -1, gender: 'female' },
  mlbb_raphaela_f: { dialectLabel: 'MOBA Seraphim Angel', neuralVoice: 'en-US-AvaNeural', neuralRate: '-3%', neuralPitch: '+5Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  mlbb_odetta_f: { dialectLabel: 'MOBA Swan Princess', neuralVoice: 'en-GB-HollieNeural', neuralRate: '-4%', neuralPitch: '+3Hz', sapiVoice: 'Zira', sapiRate: -1, gender: 'female' },
  mlbb_zhaskor_f: { dialectLabel: 'MOBA Void Swarm Queen', neuralVoice: 'fr-FR-YvetteNeural', neuralRate: '-5%', neuralPitch: '-5Hz', sapiVoice: 'Zira', sapiRate: -1, gender: 'female' },
  mlbb_pharsia_f: { dialectLabel: 'MOBA Crow Artillery', neuralVoice: 'it-IT-IsabellaNeural', neuralRate: '-5%', neuralPitch: '-4Hz', sapiVoice: 'Zira', sapiRate: -1, gender: 'female' },
  mlbb_valen_f: { dialectLabel: 'MOBA Dune Windtalker', neuralVoice: 'es-US-PalomaNeural', neuralRate: '+0%', neuralPitch: '+2Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  mlbb_fanny_f: { dialectLabel: 'MOBA Sky-Cable Assassin', neuralVoice: 'en-US-EmmaNeural', neuralRate: '+4%', neuralPitch: '+3Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  mlbb_layla_f: { dialectLabel: 'MOBA Eruditio Marksman', neuralVoice: 'en-US-JennyNeural', neuralRate: '+4%', neuralPitch: '+6Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  mlbb_kagura_f: { dialectLabel: 'MOBA Onmyoji Umbrella', neuralVoice: 'ja-JP-NanamiNeural', neuralRate: '-2%', neuralPitch: '+4Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  mlbb_balmog_m: { dialectLabel: 'MOBA Male Berserker', neuralVoice: 'en-US-RogerNeural', neuralRate: '-1%', neuralPitch: '-7Hz', sapiVoice: 'David', sapiRate: -1, gender: 'male' },
  mlbb_tigreon_m: { dialectLabel: 'MOBA Dawn Paladin', neuralVoice: 'en-GB-OliverNeural', neuralRate: '-2%', neuralPitch: '-3Hz', sapiVoice: 'David', sapiRate: 0, gender: 'male' },
  mlbb_valen_m: { dialectLabel: 'MOBA Male Windtalker', neuralVoice: 'en-IE-ConnorNeural', neuralRate: '+0%', neuralPitch: '+0Hz', sapiVoice: 'David', sapiRate: 0, gender: 'male' },
  mlbb_zhaskor_m: { dialectLabel: 'MOBA Void King', neuralVoice: 'en-AU-WilliamMultilingualNeural', neuralRate: '-5%', neuralPitch: '-7Hz', sapiVoice: 'David', sapiRate: -2, gender: 'male' },

  // Global Expansion 8 — StarCraft 2 & Warcraft 3 Races (ALL 7 Races Female + 4 Male)
  rts_zerg_f: { dialectLabel: 'SC2 Zerg Broodqueen', neuralVoice: 'en-US-AriaNeural', neuralRate: '-3%', neuralPitch: '-5Hz', sapiVoice: 'Zira', sapiRate: -1, gender: 'female' },
  rts_terran_f: { dialectLabel: 'SC2 Terran Ghost', neuralVoice: 'en-US-MichelleNeural', neuralRate: '+1%', neuralPitch: '+1Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  rts_protoss_f: { dialectLabel: 'SC2 Protoss Khalai', neuralVoice: 'en-AU-NatashaNeural', neuralRate: '-4%', neuralPitch: '-2Hz', sapiVoice: 'Zira', sapiRate: -1, gender: 'female' },
  rts_human_f: { dialectLabel: 'WC3 Human Archmage', neuralVoice: 'en-CA-ClaraNeural', neuralRate: '-2%', neuralPitch: '+2Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  rts_orc_f: { dialectLabel: 'WC3 Orc Blademistress', neuralVoice: 'en-ZA-LeahNeural', neuralRate: '+0%', neuralPitch: '-5Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  rts_nightelf_f: { dialectLabel: 'WC3 Night Elf Priestess', neuralVoice: 'en-IE-EmilyNeural', neuralRate: '-4%', neuralPitch: '+1Hz', sapiVoice: 'Zira', sapiRate: -1, gender: 'female' },
  rts_undead_f: { dialectLabel: 'WC3 Undead Banshee Queen', neuralVoice: 'nl-NL-FennaNeural', neuralRate: '-5%', neuralPitch: '-5Hz', sapiVoice: 'Zira', sapiRate: -2, gender: 'female' },
  rts_terran_m: { dialectLabel: 'SC2 Terran Marshal', neuralVoice: 'en-US-GuyNeural', neuralRate: '-2%', neuralPitch: '-4Hz', sapiVoice: 'David', sapiRate: 0, gender: 'male' },
  rts_protoss_m: { dialectLabel: 'SC2 Protoss Hierarch', neuralVoice: 'en-GB-OliverNeural', neuralRate: '-4%', neuralPitch: '-5Hz', sapiVoice: 'David', sapiRate: -1, gender: 'male' },
  rts_orc_m: { dialectLabel: 'WC3 Orc Warchief', neuralVoice: 'en-US-RogerNeural', neuralRate: '-3%', neuralPitch: '-8Hz', sapiVoice: 'David', sapiRate: -2, gender: 'male' },
  rts_undead_m: { dialectLabel: 'WC3 Death Knight Prince', neuralVoice: 'en-AU-WilliamMultilingualNeural', neuralRate: '-4%', neuralPitch: '-6Hz', sapiVoice: 'David', sapiRate: -1, gender: 'male' },

  // Global Expansion 8 — Magic: The Gathering Decktypes (ALL 15 Female + 3 Male)
  mtg_green_ramp_f: { dialectLabel: 'MTG Mono-Green Ramp', neuralVoice: 'en-IE-EmilyNeural', neuralRate: '-2%', neuralPitch: '+3Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  mtg_golgari_f: { dialectLabel: 'MTG Golgari Blight Ramp', neuralVoice: 'en-US-AriaNeural', neuralRate: '-4%', neuralPitch: '-4Hz', sapiVoice: 'Zira', sapiRate: -1, gender: 'female' },
  mtg_selesnya_f: { dialectLabel: 'MTG Selesnya Harmony', neuralVoice: 'en-US-AvaNeural', neuralRate: '-3%', neuralPitch: '+4Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  mtg_gruul_f: { dialectLabel: 'MTG Gruul Stompy', neuralVoice: 'en-NZ-MollyNeural', neuralRate: '+3%', neuralPitch: '+2Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  mtg_simic_f: { dialectLabel: 'MTG Simic Growth', neuralVoice: 'en-US-EmmaMultilingualNeural', neuralRate: '+1%', neuralPitch: '+2Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  mtg_white_f: { dialectLabel: 'MTG Mono-White Angels', neuralVoice: 'en-GB-HollieNeural', neuralRate: '-3%', neuralPitch: '+2Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  mtg_blue_f: { dialectLabel: 'MTG Mono-Blue Control', neuralVoice: 'en-US-AriaNeural', neuralRate: '-3%', neuralPitch: '+2Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  mtg_black_f: { dialectLabel: 'MTG Mono-Black Dread', neuralVoice: 'fr-FR-YvetteNeural', neuralRate: '-6%', neuralPitch: '-5Hz', sapiVoice: 'Zira', sapiRate: -2, gender: 'female' },
  mtg_red_f: { dialectLabel: 'MTG Mono-Red Burn', neuralVoice: 'en-US-JennyNeural', neuralRate: '+5%', neuralPitch: '+4Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  mtg_izzet_f: { dialectLabel: 'MTG Izzet Spellslinger', neuralVoice: 'en-IN-NeerjaExpressiveNeural', neuralRate: '+2%', neuralPitch: '+3Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  mtg_dimir_f: { dialectLabel: 'MTG Dimir Spymaster', neuralVoice: 'fr-CH-ArianeNeural', neuralRate: '-4%', neuralPitch: '-2Hz', sapiVoice: 'Zira', sapiRate: -1, gender: 'female' },
  mtg_boros_f: { dialectLabel: 'MTG Boros Warleader', neuralVoice: 'en-AU-NatashaNeural', neuralRate: '+0%', neuralPitch: '-2Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  mtg_rakdos_f: { dialectLabel: 'MTG Rakdos Cabaret', neuralVoice: 'it-IT-IsabellaNeural', neuralRate: '+2%', neuralPitch: '+0Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  mtg_azorius_f: { dialectLabel: 'MTG Azorius Arbiter', neuralVoice: 'en-GB-HollieNeural', neuralRate: '-2%', neuralPitch: '+0Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  mtg_orzhov_f: { dialectLabel: 'MTG Orzhov Aristocrat', neuralVoice: 'en-US-AvaMultilingualNeural', neuralRate: '-4%', neuralPitch: '-4Hz', sapiVoice: 'Zira', sapiRate: -1, gender: 'female' },
  mtg_blue_m: { dialectLabel: 'MTG Blue Mind Sculptor', neuralVoice: 'en-US-AndrewMultilingualNeural', neuralRate: '-1%', neuralPitch: '-1Hz', sapiVoice: 'David', sapiRate: 0, gender: 'male' },
  mtg_black_m: { dialectLabel: 'MTG Black Vampire Lord', neuralVoice: 'en-GB-OliverNeural', neuralRate: '-5%', neuralPitch: '-6Hz', sapiVoice: 'David', sapiRate: -1, gender: 'male' },
  mtg_gruul_m: { dialectLabel: 'MTG Green Titan Hunter', neuralVoice: 'en-US-RogerNeural', neuralRate: '-2%', neuralPitch: '-7Hz', sapiVoice: 'David', sapiRate: -1, gender: 'male' },

  // Global Expansion 8 — Hearthstone Decktypes (ALL 11 Female + 4 Male)
  hs_ramp_druid_f: { dialectLabel: 'HS Big Ramp Druid', neuralVoice: 'en-IE-EmilyNeural', neuralRate: '+1%', neuralPitch: '+4Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  hs_control_warrior_f: { dialectLabel: 'HS Control Warrior', neuralVoice: 'da-DK-ChristelNeural', neuralRate: '-1%', neuralPitch: '-3Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  hs_tempo_mage_f: { dialectLabel: 'HS Freeze/Tempo Mage', neuralVoice: 'en-US-EmmaNeural', neuralRate: '+3%', neuralPitch: '+4Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  hs_miracle_rogue_f: { dialectLabel: 'HS Miracle Rogue', neuralVoice: 'en-US-MichelleNeural', neuralRate: '+2%', neuralPitch: '-1Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  hs_handlock_warlock_f: { dialectLabel: 'HS Handlock Warlock', neuralVoice: 'en-US-JennyNeural', neuralRate: '+4%', neuralPitch: '+7Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  hs_beast_hunter_f: { dialectLabel: 'HS Beast Hunter', neuralVoice: 'en-NZ-MollyNeural', neuralRate: '+0%', neuralPitch: '+2Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  hs_overload_shaman_f: { dialectLabel: 'HS Overload Shaman', neuralVoice: 'en-ZA-LeahNeural', neuralRate: '+1%', neuralPitch: '+0Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  hs_divine_paladin_f: { dialectLabel: 'HS Divine Paladin', neuralVoice: 'en-CA-ClaraNeural', neuralRate: '-3%', neuralPitch: '+0Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  hs_control_priest_f: { dialectLabel: 'HS Control Priest', neuralVoice: 'en-GB-HollieNeural', neuralRate: '-2%', neuralPitch: '+1Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  hs_plague_dk_f: { dialectLabel: 'HS Frost Death Knight', neuralVoice: 'nl-NL-FennaNeural', neuralRate: '-4%', neuralPitch: '-2Hz', sapiVoice: 'Zira', sapiRate: -1, gender: 'female' },
  hs_outcast_dh_f: { dialectLabel: 'HS Outcast Demon Hunter', neuralVoice: 'he-IL-HilaNeural', neuralRate: '+2%', neuralPitch: '-2Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  hs_control_warrior_m: { dialectLabel: 'HS Male Control Warrior', neuralVoice: 'en-US-RogerNeural', neuralRate: '-2%', neuralPitch: '-8Hz', sapiVoice: 'David', sapiRate: -1, gender: 'male' },
  hs_handlock_warlock_m: { dialectLabel: 'HS Male Handlock', neuralVoice: 'en-AU-WilliamMultilingualNeural', neuralRate: '-5%', neuralPitch: '-7Hz', sapiVoice: 'David', sapiRate: -2, gender: 'male' },
  hs_ramp_druid_m: { dialectLabel: 'HS Male Archdruid', neuralVoice: 'en-GB-OliverNeural', neuralRate: '-4%', neuralPitch: '-4Hz', sapiVoice: 'David', sapiRate: -1, gender: 'male' },
  hs_outcast_dh_m: { dialectLabel: 'HS Male Demon Hunter', neuralVoice: 'en-US-GuyNeural', neuralRate: '-3%', neuralPitch: '-6Hz', sapiVoice: 'David', sapiRate: -1, gender: 'male' },

  rafael: {
    dialectLabel: 'Rio Brazilian',
    neuralVoice: 'pt-BR-AntonioNeural', // Authentic Brazilian bossa crooner
    neuralRate: '-3%',
    neuralPitch: '-1Hz',
    sapiVoice: 'David',
    sapiRate: 1,
    gender: 'male'
  },
  priya: {
    dialectLabel: 'Mumbai Indian',
    neuralVoice: 'en-IN-NeerjaExpressiveNeural', // Authentic Expressive Mumbai Indian English
    neuralRate: '-2%',
    neuralPitch: '+1Hz',
    sapiVoice: 'Zira',
    sapiRate: 0,
    gender: 'female'
  },
  minjae: {
    dialectLabel: 'Seoul Korean',
    neuralVoice: 'ko-KR-HyunsuMultilingualNeural', // Authentic Seoul Korean K-Pop tenor
    neuralRate: '+0%',
    neuralPitch: '+2Hz',
    sapiVoice: 'David',
    sapiRate: 0,
    gender: 'male'
  },
  talia: {
    dialectLabel: 'Auckland Kiwi',
    neuralVoice: 'en-NZ-MollyNeural', // Bold Auckland Kiwi rock-opera contralto
    neuralRate: '-2%',
    neuralPitch: '-5Hz',
    sapiVoice: 'Zira',
    sapiRate: 0,
    gender: 'female'
  },
  viktor: {
    dialectLabel: 'Warsaw Polish',
    neuralVoice: 'pl-PL-MarekNeural', // Brooding Warsaw Polish noir baritone
    neuralRate: '-6%',
    neuralPitch: '-5Hz',
    sapiVoice: 'David',
    sapiRate: -2,
    gender: 'male'
  },

  // International Cast Wave 2
  valentina: {
    dialectLabel: 'Buenos Aires Argentine',
    neuralVoice: 'es-AR-ElenaNeural', // Authentic Buenos Aires Rioplatense tango fire
    neuralRate: '-2%',
    neuralPitch: '-2Hz',
    sapiVoice: 'Zira',
    sapiRate: 0,
    gender: 'female'
  },
  freya: {
    dialectLabel: 'Stockholm Swedish',
    neuralVoice: 'sv-SE-SofieNeural', // Authentic Stockholm Swedish Velvet Ice Queen!
    neuralRate: '-5%',
    neuralPitch: '-2Hz',
    sapiVoice: 'Zira',
    sapiRate: -1,
    gender: 'female'
  },
  mateo: {
    dialectLabel: 'Madrid Spanish',
    neuralVoice: 'es-ES-AlvaroNeural', // Authentic Madrid Spanish flamenco tenor
    neuralRate: '-3%',
    neuralPitch: '-1Hz',
    sapiVoice: 'David',
    sapiRate: 0,
    gender: 'male'
  },
  zayn: {
    dialectLabel: 'Cairo Egyptian',
    neuralVoice: 'he-IL-AvriNeural', // Crisp, velvet-smooth Middle Eastern / Cairo baritone
    neuralRate: '-4%',
    neuralPitch: '-4Hz',
    sapiVoice: 'David',
    sapiRate: -1,
    gender: 'male'
  },

  // International Cast Wave 3
  camila: {
    dialectLabel: 'Medellín Colombian',
    neuralVoice: 'es-CO-SalomeNeural', // Bright Medellín Colombian firecracker
    neuralRate: '+2%',
    neuralPitch: '+2Hz',
    sapiVoice: 'Zira',
    sapiRate: 1,
    gender: 'female'
  },
  isabela: {
    dialectLabel: 'Bahia Brazilian',
    neuralVoice: 'pt-BR-FranciscaNeural', // Lush unhurried Bahia Brazilian samba-jazz
    neuralRate: '-5%',
    neuralPitch: '+0Hz',
    sapiVoice: 'Zira',
    sapiRate: -1,
    gender: 'female'
  },
  zuri: {
    dialectLabel: 'Cape Town South African',
    neuralVoice: 'en-ZA-LeahNeural', // Cool hypnotic Cape Town dominant velvet
    neuralRate: '-5%',
    neuralPitch: '-4Hz',
    sapiVoice: 'Zira',
    sapiRate: -1,
    gender: 'female'
  },
  amina: {
    dialectLabel: 'Dakar Senegalese-French',
    neuralVoice: 'fr-CA-SylvieNeural', // Crisp Francophone Dakar cadence matching French expressions
    neuralRate: '-2%',
    neuralPitch: '-1Hz',
    sapiVoice: 'Zira',
    sapiRate: 0,
    gender: 'female'
  },
  meiling: {
    dialectLabel: 'Shanghai Mandarin',
    neuralVoice: 'zh-CN-XiaoxiaoNeural', // Commanding Shanghai silk-and-steel soprano
    neuralRate: '-5%',
    neuralPitch: '-3Hz',
    sapiVoice: 'Zira',
    sapiRate: -1,
    gender: 'female'
  },
  kanya: {
    dialectLabel: 'Bangkok Thai-English',
    neuralVoice: 'en-SG-LunaNeural', // Sparkling Southeast Asian electro-pop energy
    neuralRate: '+2%',
    neuralPitch: '+3Hz',
    sapiVoice: 'Zira',
    sapiRate: 1,
    gender: 'female'
  },
  marisol: {
    dialectLabel: 'Manila Filipina',
    neuralVoice: 'fil-PH-BlessicaNeural', // Authentic Manila Filipina powerhouse distinct from Iloilo GraxDRE!
    neuralRate: '-1%',
    neuralPitch: '+1Hz',
    sapiVoice: 'Zira',
    sapiRate: 0,
    gender: 'female'
  },
  altani: {
    dialectLabel: 'Ulaanbaatar Mongolian',
    neuralVoice: 'mn-MN-YesuiNeural', // Regal Ulaanbaatar Mongolian Steppe Sovereign
    neuralRate: '-6%',
    neuralPitch: '-5Hz',
    sapiVoice: 'Zira',
    sapiRate: -2,
    gender: 'female'
  },
  jiyeon: {
    dialectLabel: 'Seoul Korean-English',
    neuralVoice: 'en-HK-YanNeural', // Sleek, poised East Asian R&B siren English
    neuralRate: '-2%',
    neuralPitch: '-1Hz',
    sapiVoice: 'Zira',
    sapiRate: 0,
    gender: 'female'
  },

  // Global Expansion 7 — Russian, South Korean, Filipino & Southeast Asian Regional Stars!
  katya_ru: { dialectLabel: 'Moscow Russian', neuralVoice: 'ru-RU-SvetlanaNeural', neuralRate: '-3%', neuralPitch: '+2Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  alina_ru: { dialectLabel: 'St. Petersburg Russian', neuralVoice: 'ru-RU-SvetlanaNeural', neuralRate: '-5%', neuralPitch: '-5Hz', sapiVoice: 'Zira', sapiRate: -1, gender: 'female' },
  masha_ru: { dialectLabel: 'Novosibirsk Siberian Russian', neuralVoice: 'ru-RU-SvetlanaNeural', neuralRate: '+5%', neuralPitch: '+6Hz', sapiVoice: 'Zira', sapiRate: 2, gender: 'female' },
  daria_ru: { dialectLabel: 'Sochi Russian', neuralVoice: 'uk-UA-PolinaNeural', neuralRate: '-4%', neuralPitch: '+0Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  polina_ru: { dialectLabel: 'Kazan Russian', neuralVoice: 'ru-RU-SvetlanaNeural', neuralRate: '-1%', neuralPitch: '+4Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  svetlana_ru: { dialectLabel: 'Yekaterinburg Russian', neuralVoice: 'pl-PL-ZofiaNeural', neuralRate: '-2%', neuralPitch: '-2Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  nastya_ru: { dialectLabel: 'Vladivostok Russian', neuralVoice: 'uk-UA-PolinaNeural', neuralRate: '-3%', neuralPitch: '+4Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  dmitry_ru: { dialectLabel: 'Moscow Russian Baritone', neuralVoice: 'ru-RU-DmitryNeural', neuralRate: '-4%', neuralPitch: '-5Hz', sapiVoice: 'David', sapiRate: -1, gender: 'male' },

  soojin_kr: { dialectLabel: 'Gangnam Seoul Korean', neuralVoice: 'ko-KR-SunHiNeural', neuralRate: '+1%', neuralPitch: '+4Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  haeun_kr: { dialectLabel: 'Busan Korean', neuralVoice: 'ko-KR-SunHiNeural', neuralRate: '-2%', neuralPitch: '+2Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  seoyeon_kr: { dialectLabel: 'Hongdae Seoul Korean', neuralVoice: 'en-HK-YanNeural', neuralRate: '-4%', neuralPitch: '-4Hz', sapiVoice: 'Zira', sapiRate: -1, gender: 'female' },
  minji_kr: { dialectLabel: 'Incheon Korean', neuralVoice: 'ko-KR-SunHiNeural', neuralRate: '-4%', neuralPitch: '+1Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  chaewon_kr: { dialectLabel: 'Jeju Korean', neuralVoice: 'zh-TW-HsiaoYuNeural', neuralRate: '+2%', neuralPitch: '+3Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  eunbi_kr: { dialectLabel: 'Daegu Korean Idol', neuralVoice: 'ko-KR-SunHiNeural', neuralRate: '+3%', neuralPitch: '+6Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  jisu_kr: { dialectLabel: 'Suwon Korean R&B', neuralVoice: 'en-HK-YanNeural', neuralRate: '-5%', neuralPitch: '-2Hz', sapiVoice: 'Zira', sapiRate: -1, gender: 'female' },
  taehyun_kr: { dialectLabel: 'Seoul Korean Pro', neuralVoice: 'ko-KR-HyunsuMultilingualNeural', neuralRate: '+2%', neuralPitch: '-2Hz', sapiVoice: 'David', sapiRate: 1, gender: 'male' },

  bea_ph: { dialectLabel: 'Cebu Filipina', neuralVoice: 'en-PH-RosaNeural', neuralRate: '+1%', neuralPitch: '+4Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  tala_ph: { dialectLabel: 'Davao Filipina', neuralVoice: 'fil-PH-BlessicaNeural', neuralRate: '+2%', neuralPitch: '-1Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  claire_ph: { dialectLabel: 'Bacolod Ilongga', neuralVoice: 'en-PH-RosaNeural', neuralRate: '-3%', neuralPitch: '+3Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  kaye_ph: { dialectLabel: 'Manila Filipina', neuralVoice: 'fil-PH-BlessicaNeural', neuralRate: '+3%', neuralPitch: '+5Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  bianca_ph: { dialectLabel: 'Makati Filipina', neuralVoice: 'en-PH-RosaNeural', neuralRate: '-4%', neuralPitch: '-4Hz', sapiVoice: 'Zira', sapiRate: -1, gender: 'female' },
  joy_ph: { dialectLabel: 'Baguio Filipina', neuralVoice: 'en-PH-RosaNeural', neuralRate: '-4%', neuralPitch: '+2Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  danica_ph: { dialectLabel: 'Palawan Filipina', neuralVoice: 'fil-PH-BlessicaNeural', neuralRate: '+1%', neuralPitch: '+2Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  marco_ph: { dialectLabel: 'Manila Filipino', neuralVoice: 'en-PH-JamesNeural', neuralRate: '+1%', neuralPitch: '-1Hz', sapiVoice: 'David', sapiRate: 1, gender: 'male' },

  nadya_id: { dialectLabel: 'Jakarta Indonesian', neuralVoice: 'id-ID-GadisNeural', neuralRate: '+1%', neuralPitch: '+3Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  citra_id: { dialectLabel: 'Bandung Indonesian', neuralVoice: 'id-ID-GadisNeural', neuralRate: '-3%', neuralPitch: '-2Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  farah_my: { dialectLabel: 'Penang Malaysian', neuralVoice: 'ms-MY-YasminNeural', neuralRate: '-2%', neuralPitch: '+2Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  mai_vn: { dialectLabel: 'Hanoi Vietnamese', neuralVoice: 'vi-VN-HoaiMyNeural', neuralRate: '-3%', neuralPitch: '+3Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  ploy_th: { dialectLabel: 'Chiang Mai Thai', neuralVoice: 'th-TH-PremwadeeNeural', neuralRate: '-2%', neuralPitch: '+3Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  hsu_mm: { dialectLabel: 'Yangon Burmese', neuralVoice: 'my-MM-NilarNeural', neuralRate: '-3%', neuralPitch: '+2Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  chloe_sg: { dialectLabel: 'Singaporean', neuralVoice: 'en-SG-LunaNeural', neuralRate: '+1%', neuralPitch: '+1Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  dara_kh: { dialectLabel: 'Siem Reap Cambodian', neuralVoice: 'km-KH-SreymomNeural', neuralRate: '-3%', neuralPitch: '+3Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },

  // Plants vs. Zombies Vasebreaker Bosses, Exploding Jack-in-the-Box & Shamblers
  // (TRUE deeply pitched-down monstrous undead zombie voices with preservesPitch = false!)
  pvz_garg_boss: {
    dialectLabel: 'Gargantuar Boss Crushzilla',
    neuralVoice: 'en-US-RogerNeural',
    neuralRate: '-22%',
    neuralPitch: '-36Hz',
    bassBoost: 9.2,
    isZombieVoice: true,
    zombiePitchRate: 0.56,
    sapiVoice: 'David',
    sapiRate: -4,
    gender: 'male'
  },
  pvz_garg_crusher: {
    dialectLabel: 'Mega-Gargantuar Vase-Crusher',
    neuralVoice: 'en-AU-WilliamMultilingualNeural',
    neuralRate: '-20%',
    neuralPitch: '-34Hz',
    bassBoost: 9.0,
    isZombieVoice: true,
    zombiePitchRate: 0.58,
    sapiVoice: 'David',
    sapiRate: -4,
    gender: 'male'
  },
  pvz_garg_overlord: {
    dialectLabel: 'Dread Gargantuar Lord Stomp',
    neuralVoice: 'en-US-ChristopherNeural',
    neuralRate: '-22%',
    neuralPitch: '-38Hz',
    bassBoost: 9.5,
    isZombieVoice: true,
    zombiePitchRate: 0.55,
    sapiVoice: 'David',
    sapiRate: -4,
    gender: 'male'
  },
  pvz_zombie_shambler: {
    dialectLabel: 'Undead Lawn Zombie',
    neuralVoice: 'en-US-RogerNeural',
    neuralRate: '-24%',
    neuralPitch: '-32Hz',
    bassBoost: 8.4,
    isZombieVoice: true,
    zombiePitchRate: 0.62,
    sapiVoice: 'David',
    sapiRate: -4,
    gender: 'male'
  },
  pvz_jackbox_zombie: {
    dialectLabel: 'Jack-in-the-Box Exploding Zombie',
    neuralVoice: 'en-GB-RyanNeural',
    neuralRate: '-14%',
    neuralPitch: '-26Hz',
    bassBoost: 7.8,
    isZombieVoice: true,
    zombiePitchRate: 0.68,
    sapiVoice: 'David',
    sapiRate: -3,
    gender: 'male'
  },
  pvz_goblin_imp: {
    dialectLabel: 'Goblin Imp Gremlin',
    neuralVoice: 'en-GB-OliverNeural',
    neuralRate: '-10%',
    neuralPitch: '-20Hz',
    bassBoost: 6.2,
    isZombieVoice: true,
    zombiePitchRate: 0.72,
    sapiVoice: 'David',
    sapiRate: -2,
    gender: 'male'
  },

  // Global Expansion 9 — 20 Native Germany (DE) Characters — STRICTLY de-DE-* Voices ONLY (NEVER Swiss/Austrian!)
  de_lena: { dialectLabel: 'Berlin Deutsch', neuralVoice: 'de-DE-TanjaNeural', neuralRate: '-1%', neuralPitch: '+3Hz', sapiVoice: 'Hedda', sapiRate: 0, gender: 'female' },
  de_hannah: { dialectLabel: 'München Deutsch', neuralVoice: 'de-DE-TanjaNeural', neuralRate: '-2%', neuralPitch: '+2Hz', sapiVoice: 'Hedda', sapiRate: 0, gender: 'female' },
  de_leonie: { dialectLabel: 'Hamburg Deutsch', neuralVoice: 'de-DE-TanjaNeural', neuralRate: '-2%', neuralPitch: '-2Hz', sapiVoice: 'Hedda', sapiRate: 0, gender: 'female' },
  de_klara: { dialectLabel: 'Köln Deutsch', neuralVoice: 'de-DE-TanjaNeural', neuralRate: '+2%', neuralPitch: '+5Hz', sapiVoice: 'Hedda', sapiRate: 1, gender: 'female' },
  de_marlene: { dialectLabel: 'Frankfurt Deutsch', neuralVoice: 'de-DE-TanjaNeural', neuralRate: '-4%', neuralPitch: '-6Hz', sapiVoice: 'Hedda', sapiRate: -1, gender: 'female' },
  de_sofie: { dialectLabel: 'Dresden Deutsch', neuralVoice: 'de-DE-TanjaNeural', neuralRate: '-3%', neuralPitch: '+1Hz', sapiVoice: 'Hedda', sapiRate: 0, gender: 'female' },
  de_nina: { dialectLabel: 'Leipzig Chaos-Punk Deutsch', neuralVoice: 'de-DE-TanjaNeural', neuralRate: '+7%', neuralPitch: '+11Hz', isHarley: true, sapiVoice: 'Hedda', sapiRate: 2, gender: 'female' },
  de_emilia: { dialectLabel: 'Stuttgart Deutsch', neuralVoice: 'de-DE-TanjaNeural', neuralRate: '+2%', neuralPitch: '+1Hz', sapiVoice: 'Hedda', sapiRate: 0, gender: 'female' },
  de_annika: { dialectLabel: 'Düsseldorf Deutsch', neuralVoice: 'de-DE-TanjaNeural', neuralRate: '-4%', neuralPitch: '-5Hz', sapiVoice: 'Hedda', sapiRate: -1, gender: 'female' },
  de_mia: { dialectLabel: 'Freiburg Deutsch', neuralVoice: 'de-DE-TanjaNeural', neuralRate: '-1%', neuralPitch: '+4Hz', sapiVoice: 'Hedda', sapiRate: 0, gender: 'female' },
  de_jule: { dialectLabel: 'Bremen Deutsch', neuralVoice: 'de-DE-TanjaNeural', neuralRate: '+1%', neuralPitch: '+0Hz', sapiVoice: 'Hedda', sapiRate: 0, gender: 'female' },
  de_viktoria: { dialectLabel: 'Nürnberg Deutsch', neuralVoice: 'de-DE-TanjaNeural', neuralRate: '-5%', neuralPitch: '-6Hz', sapiVoice: 'Hedda', sapiRate: -1, gender: 'female' },
  de_paula: { dialectLabel: 'Heidelberg Deutsch', neuralVoice: 'de-DE-TanjaNeural', neuralRate: '-2%', neuralPitch: '+5Hz', sapiVoice: 'Hedda', sapiRate: 0, gender: 'female' },
  de_lara: { dialectLabel: 'Sylt Deutsch', neuralVoice: 'de-DE-TanjaNeural', neuralRate: '-2%', neuralPitch: '-3Hz', sapiVoice: 'Hedda', sapiRate: 0, gender: 'female' },
  de_jana: { dialectLabel: 'Hannover Deutsch', neuralVoice: 'de-DE-TanjaNeural', neuralRate: '+3%', neuralPitch: '+4Hz', sapiVoice: 'Hedda', sapiRate: 1, gender: 'female' },
  de_katrin: { dialectLabel: 'Bonn Deutsch', neuralVoice: 'de-DE-TanjaNeural', neuralRate: '-2%', neuralPitch: '-1Hz', sapiVoice: 'Hedda', sapiRate: 0, gender: 'female' },
  de_lukas_m: { dialectLabel: 'Berlin Deutsch ♂', neuralVoice: 'de-DE-ChristophNeural', neuralRate: '+0%', neuralPitch: '-1Hz', sapiVoice: 'Stefan', sapiRate: 0, gender: 'male' },
  de_maximilian_m: { dialectLabel: 'München Deutsch ♂', neuralVoice: 'de-DE-ChristophNeural', neuralRate: '-3%', neuralPitch: '-5Hz', sapiVoice: 'Stefan', sapiRate: -1, gender: 'male' },
  de_jonas_m: { dialectLabel: 'Hamburg Deutsch ♂', neuralVoice: 'de-DE-ChristophNeural', neuralRate: '+2%', neuralPitch: '+4Hz', sapiVoice: 'Stefan', sapiRate: 0, gender: 'male' },
  de_felix_m: { dialectLabel: 'Köln Deutsch ♂', neuralVoice: 'de-DE-ChristophNeural', neuralRate: '+2%', neuralPitch: '+1Hz', sapiVoice: 'Stefan', sapiRate: 1, gender: 'male' },

  // Freder Seric Class Voice
  cls_freder_seric: { dialectLabel: 'German Ramp Sovereign ♂', neuralVoice: 'de-DE-ChristophNeural', neuralRate: '+0%', neuralPitch: '-2Hz', sapiVoice: 'Stefan', sapiRate: 0, gender: 'male' },

  // Global Expansion 10 — 22 Iconic DC & Marvel–Inspired Characters (19 Female + 3 Male!)
  dc_black_widow: { dialectLabel: 'Red Room Russian-English', neuralVoice: 'ru-RU-SvetlanaNeural', neuralRate: '-3%', neuralPitch: '-3Hz', sapiVoice: 'Zira', sapiRate: -1, gender: 'female' },
  dc_scarlet_witch: { dialectLabel: 'Sokovian Chaos Hex', neuralVoice: 'en-GB-HollieNeural', neuralRate: '-4%', neuralPitch: '-3Hz', sapiVoice: 'Zira', sapiRate: -1, gender: 'female' },
  dc_jean_phoenix: { dialectLabel: 'Cosmic Telepath', neuralVoice: 'en-US-AvaNeural', neuralRate: '-2%', neuralPitch: '-1Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  dc_storm: { dialectLabel: 'Kenya Weather Goddess', neuralVoice: 'en-KE-AsiliaNeural', neuralRate: '-4%', neuralPitch: '-4Hz', sapiVoice: 'Zira', sapiRate: -1, gender: 'female' },
  dc_captain_marvel: { dialectLabel: 'USAF Cosmic Ace', neuralVoice: 'en-US-AriaNeural', neuralRate: '+1%', neuralPitch: '-1Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  dc_spider_gwen: { dialectLabel: 'NYC Punk Web-Slinger', neuralVoice: 'en-US-EmmaMultilingualNeural', neuralRate: '+3%', neuralPitch: '+4Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  dc_rogue: { dialectLabel: 'Mississippi Southern Belle', neuralVoice: 'en-US-JennyNeural', neuralRate: '-1%', neuralPitch: '-1Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  dc_she_hulk: { dialectLabel: 'LA Gamma Amazon', neuralVoice: 'en-US-MichelleNeural', neuralRate: '+1%', neuralPitch: '-2Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  dc_black_cat: { dialectLabel: 'Manhattan Velvet Thief', neuralVoice: 'en-US-AvaMultilingualNeural', neuralRate: '+0%', neuralPitch: '+1Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  dc_psylocke: { dialectLabel: 'British Psionic Kunoichi', neuralVoice: 'en-GB-HollieNeural', neuralRate: '+0%', neuralPitch: '+2Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  dc_supergirl: { dialectLabel: 'Kryptonian Sunburst', neuralVoice: 'en-US-EmmaMultilingualNeural', neuralRate: '+2%', neuralPitch: '+5Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  dc_wonder_woman: { dialectLabel: 'Themyscira Amazon', neuralVoice: 'en-AU-NatashaNeural', neuralRate: '-3%', neuralPitch: '-3Hz', sapiVoice: 'Zira', sapiRate: -1, gender: 'female' },
  dc_catwoman: { dialectLabel: 'Gotham Rooftop Siren', neuralVoice: 'en-US-AvaMultilingualNeural', neuralRate: '-4%', neuralPitch: '-4Hz', sapiVoice: 'Zira', sapiRate: -1, gender: 'female' },
  dc_poison_ivy: { dialectLabel: 'Gotham Botanical Siren', neuralVoice: 'en-US-AriaNeural', neuralRate: '-5%', neuralPitch: '-4Hz', sapiVoice: 'Zira', sapiRate: -1, gender: 'female' },
  dc_harley_quinn: { dialectLabel: 'Gotham Brooklyn Harlequin', neuralVoice: 'en-US-JennyNeural', neuralRate: '+8%', neuralPitch: '+12Hz', isHarley: true, sapiVoice: 'Zira', sapiRate: 2, gender: 'female' },
  dc_batgirl: { dialectLabel: 'Gotham Oracle Vigilante', neuralVoice: 'en-US-MichelleNeural', neuralRate: '+2%', neuralPitch: '+4Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  dc_starfire: { dialectLabel: 'Tamaran Solar Princess', neuralVoice: 'en-US-EmmaMultilingualNeural', neuralRate: '+3%', neuralPitch: '+6Hz', sapiVoice: 'Zira', sapiRate: 1, gender: 'female' },
  dc_raven: { dialectLabel: 'Azarath Shadow Empath', neuralVoice: 'en-GB-HollieNeural', neuralRate: '-4%', neuralPitch: '-4Hz', sapiVoice: 'Zira', sapiRate: -1, gender: 'female' },
  dc_zatanna: { dialectLabel: 'Stage Illusionist Sorceress', neuralVoice: 'en-US-MichelleNeural', neuralRate: '+1%', neuralPitch: '+2Hz', sapiVoice: 'Zira', sapiRate: 0, gender: 'female' },
  dc_batman_m: { dialectLabel: 'Gotham Dark Knight ♂', neuralVoice: 'en-US-ChristopherNeural', neuralRate: '-4%', neuralPitch: '-7Hz', sapiVoice: 'David', sapiRate: -1, gender: 'male' },
  dc_spiderman_m: { dialectLabel: 'Queens Web-Slinger ♂', neuralVoice: 'en-US-GuyNeural', neuralRate: '+3%', neuralPitch: '+3Hz', sapiVoice: 'David', sapiRate: 1, gender: 'male' },
  dc_superman_m: { dialectLabel: 'Metropolis Guardian ♂', neuralVoice: 'en-US-AndrewMultilingualNeural', neuralRate: '-2%', neuralPitch: '-3Hz', sapiVoice: 'David', sapiRate: 0, gender: 'male' }
};

export const MAX_QUEUED_VOICES = 3;
export const MIN_QUEUED_PER_SPEAKER = 1; // Every speaking character keeps at least 1 protected preloaded message in the queue additionally!
export const MAX_SIMULTANEOUS_VOICES = 3;
export const VOICE_OVERLAP_LEAD_SEC = 0.30; // Preload next voice immediately & start playing 0.3s before current sound finishes!

// Spatial stereo pan defaults (-1.0 = full left, 0 = center, +1.0 = full right)
export const VOICE_PAN = {
  ALLY: -0.85,
  CENTER: 0,
  ENEMY: 0.85
};

// Strong random per-message stereo pan ranges so every message lands vividly in the stereo field
// (Allies strongly across LEFT [-1.0..-0.62], Enemies strongly across RIGHT [+0.62..+1.0], Center wide [-0.95..+0.95]!)
export const VOICE_PAN_RANGE = {
  ALLY: [-1.0, -0.62],
  CENTER: [-0.95, 0.95],
  ENEMY: [0.62, 1.0]
};

function clampPan(val = 0) {
  const n = Number(val);
  if (!Number.isFinite(n)) return 0;
  return Math.max(-1.0, Math.min(1.0, n));
}

export function rollVoicePan(panOrRange = VOICE_PAN_RANGE.CENTER, activeChannels = null) {
  let lo = VOICE_PAN_RANGE.CENTER[0];
  let hi = VOICE_PAN_RANGE.CENTER[1];
  if (Array.isArray(panOrRange) && panOrRange.length >= 2) {
    lo = clampPan(Math.min(Number(panOrRange[0]), Number(panOrRange[1])));
    hi = clampPan(Math.max(Number(panOrRange[0]), Number(panOrRange[1])));
  } else if (typeof panOrRange === 'string') {
    const key = panOrRange.trim().toUpperCase();
    const range = VOICE_PAN_RANGE[key] || VOICE_PAN_RANGE.CENTER;
    lo = range[0];
    hi = range[1];
  } else if (typeof panOrRange === 'number' && Number.isFinite(panOrRange)) {
    // Even if a scalar pan anchor is passed, give it a strong random band on that side!
    if (panOrRange < -0.05) {
      [lo, hi] = VOICE_PAN_RANGE.ALLY;
    } else if (panOrRange > 0.05) {
      [lo, hi] = VOICE_PAN_RANGE.ENEMY;
    } else {
      [lo, hi] = VOICE_PAN_RANGE.CENTER;
    }
  }

  const activePans = [];
  if (activeChannels && typeof activeChannels.forEach === 'function') {
    activeChannels.forEach((ch) => {
      if (ch && Number.isFinite(ch.pan)) activePans.push(ch.pan);
    });
  }

  const sampleInBand = () => {
    let v = lo + Math.random() * (hi - lo);
    // For wide cross-center bands, push away from dead center so panning is unmistakably strong!
    if (lo < -0.4 && hi > 0.4 && Math.abs(v) < 0.34) {
      const sign = v === 0 ? (Math.random() < 0.5 ? -1 : 1) : Math.sign(v);
      v = sign * (0.38 + Math.random() * 0.57);
    }
    return clampPan(v);
  };

  // Sample 6 random points in [lo, hi] and pick the one best separated from currently playing voices!
  let best = sampleInBand();
  if (activePans.length > 0 && hi > lo) {
    let bestMinDist = -1;
    for (let i = 0; i < 6; i++) {
      const cand = sampleInBand();
      let minDist = Infinity;
      for (const ap of activePans) {
        const d = Math.abs(cand - ap);
        if (d < minDist) minDist = d;
      }
      if (minDist > bestMinDist) {
        bestMinDist = minDist;
        best = cand;
      }
    }
  }
  return Number(clampPan(best).toFixed(3));
}

// Priority tiers for the non-interrupting top-3 smart voice queue (higher = more important!)
export const VOICE_PRIORITY = {
  AMBIENT: 18,        // Periodic background banter pulses
  LOW: 30,            // Routine good moves, single kills, minor rival chatter
  MEDIUM: 55,         // Big damage, hero picks, taking damage, blocks, ramp, rival big hits
  HIGH: 74,           // Multi-kills, comebacks, standard tactical callouts, match start & lobby
  COACH: 78,          // Real-time AI mistake coaching tips
  URGENT: 88,         // Emergencies: base attack, supply blocked, lethal, bomb, low HP, final lap
  COMMAND_REPLY: 92,  // Direct reply when player advises AI Ally (card / Hero Power suggestion)
  OUTCOME: 96,        // Match Victory / Defeat celebration & rival defeat demand
  USER_DIRECT: 100    // Explicit user clicks: Velvet Dream chat, story, harem, language lesson, replay
};

function resolveVoicePriority(priority, fallback = VOICE_PRIORITY.MEDIUM) {
  if (typeof priority === 'number' && Number.isFinite(priority)) {
    return Math.max(0, Math.min(100, priority));
  }
  if (typeof priority === 'string') {
    const key = priority.trim().toUpperCase();
    if (key && VOICE_PRIORITY[key] !== undefined) return VOICE_PRIORITY[key];
  }
  return fallback;
}

function buildVoiceEqNodes(ctx, sfxCue = '', seg = null) {
  const isZombie = Boolean(seg?.profile?.isZombieVoice);
  const isSultryWhisper = Boolean(seg?.profile?.isSultryWhisper);
  const isSweetFilipinaDe = Boolean(seg?.profile?.isSweetFilipinaDe);
  if (!ctx || typeof ctx.createBiquadFilter !== 'function' || (!sfxCue && !isZombie && !isSultryWhisper && !isSweetFilipinaDe)) return [];
  const nodes = [];
  try {
    if (isSweetFilipinaDe) {
      // Sweet Bright Filipina Silk EQ: warm affectionate body, smooth feminine sparkle & crystal clarity!
      const warm = ctx.createBiquadFilter();
      warm.type = 'lowshelf';
      warm.frequency.value = 280;
      warm.gain.value = 1.8;
      const sweetSparkle = ctx.createBiquadFilter();
      sweetSparkle.type = 'highshelf';
      sweetSparkle.frequency.value = 4600;
      sweetSparkle.gain.value = 3.2;
      const cleanLp = ctx.createBiquadFilter();
      cleanLp.type = 'lowpass';
      cleanLp.frequency.value = 10800;
      nodes.push(warm, sweetSparkle, cleanLp);
      return nodes;
    }
    if (isSultryWhisper) {
      // Intimate Velvet Asian Whisper EQ: warm low-mid closeness, softened harsh mids, silky breathy air shimmer!
      const warm = ctx.createBiquadFilter();
      warm.type = 'lowshelf';
      warm.frequency.value = 240;
      warm.gain.value = 3.0;
      const silkDip = ctx.createBiquadFilter();
      silkDip.type = 'peaking';
      silkDip.frequency.value = 2500;
      silkDip.Q.value = 1.1;
      silkDip.gain.value = -2.2;
      const breathAir = ctx.createBiquadFilter();
      breathAir.type = 'highshelf';
      breathAir.frequency.value = 5800;
      breathAir.gain.value = 4.6;
      const softLp = ctx.createBiquadFilter();
      softLp.type = 'lowpass';
      softLp.frequency.value = 8200;
      nodes.push(warm, silkDip, breathAir, softLp);
      return nodes;
    }
    if (isZombie) {
      // Deep Monstrous Undead Zombie Acoustic Filter (massive chest sub-bass, hollow undead throat & raspy growl!)
      const sub = ctx.createBiquadFilter();
      sub.type = 'lowshelf';
      sub.frequency.value = 190;
      sub.gain.value = 10.5;
      const throat = ctx.createBiquadFilter();
      throat.type = 'peaking';
      throat.frequency.value = 340;
      throat.Q.value = 1.6;
      throat.gain.value = 6.2;
      const darkLp = ctx.createBiquadFilter();
      darkLp.type = 'lowpass';
      darkLp.frequency.value = 1650;
      nodes.push(sub, throat, darkLp);
      if (typeof ctx.createWaveShaper === 'function') {
        const shaper = ctx.createWaveShaper();
        const curve = new Float32Array(256);
        for (let i = 0; i < 256; i++) {
          const x = (i * 2) / 256 - 1;
          curve[i] = Math.tanh(x * 2.1);
        }
        shaper.curve = curve;
        nodes.push(shaper);
      }
      return nodes;
    }
    if (sfxCue.startsWith('enemy')) {
      // Distinct rival stage-intercom acoustic edge (tighter highs + presence bite!)
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 230;
      const mid = ctx.createBiquadFilter();
      mid.type = 'peaking';
      mid.frequency.value = 2100;
      mid.Q.value = 1.25;
      mid.gain.value = 4.2;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 5400;
      nodes.push(hp, mid, lp);
    } else if (sfxCue === 'ally_urgent') {
      // Crisp tactical headset presence boost so emergency callouts cut right through action!
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 190;
      const pres = ctx.createBiquadFilter();
      pres.type = 'peaking';
      pres.frequency.value = 3100;
      pres.Q.value = 1.1;
      pres.gain.value = 3.6;
      nodes.push(hp, pres);
    } else if (sfxCue.startsWith('ally_')) {
      // Warm close-mic velvet intimacy (full warmth + silky air)
      const warm = ctx.createBiquadFilter();
      warm.type = 'peaking';
      warm.frequency.value = 270;
      warm.Q.value = 0.85;
      warm.gain.value = 2.4;
      const air = ctx.createBiquadFilter();
      air.type = 'highshelf';
      air.frequency.value = 4800;
      air.gain.value = 3.0;
      nodes.push(warm, air);
    } else {
      const air = ctx.createBiquadFilter();
      air.type = 'highshelf';
      air.frequency.value = 4600;
      air.gain.value = 2.0;
      nodes.push(air);
    }
  } catch {
    nodes.forEach((n) => { try { n.disconnect(); } catch {} });
    return [];
  }
  return nodes;
}

class CharacterVoiceEngine {
  constructor() {
    this.supported = true;
    this.enabled = true;
    this.mode = 'full'; // 'full' (Intense US Narrator + Character Dialect!) | 'quotes' (Character Dialect Only)
    this.speakingCharId = null;
    this.activeSpeakerRole = null; // 'narrator' | 'character' | null
    this.listeners = new Set();
    this.audioCtx = null;
    this.currentSource = null;
    this.currentAudioEl = null;
    this.currentSeg = null;
    this.abortCtrls = [];
    this.speakToken = 0;
    this.bufferCache = new Map();
    this.bufferCacheBytes = 0;
    this.speechQueue = [];
    this.maxQueuedVoices = MAX_QUEUED_VOICES;
    this.minQueuedPerSpeaker = MIN_QUEUED_PER_SPEAKER;
    this.simultaneousMode = false; // Default: preload immediately & dovetail-overlap 0.3s before lead sound finishes!
    this.overlapLeadSec = VOICE_OVERLAP_LEAD_SEC;
    this.maxSimultaneousVoices = MAX_SIMULTANEOUS_VOICES;
    this.activeChannels = new Set();
    this.leadChannel = null;
    this.channelSeq = 0;
    this.queueSeq = 0;
    this.currentDedupKey = '';
    this.currentTextKey = '';
    this.currentQueueTag = '';
    this.currentPriority = 0;
  }

  setSimultaneousMode(enabled = true) {
    this.simultaneousMode = Boolean(enabled);
    return this.simultaneousMode;
  }

  _clearChannelDovetailTimer(ch) {
    if (!ch || !ch.dovetailTimer) return;
    clearTimeout(ch.dovetailTimer);
    ch.dovetailTimer = null;
  }

  _getChannelRemainingWallSec(ch) {
    if (!ch) return 0;
    if (ch.audioEl) {
      const dur = ch.audioEl.duration;
      if (Number.isFinite(dur) && dur > 0) {
        const rate = ch.audioEl.playbackRate || 1;
        return Math.max(0, (dur - (ch.audioEl.currentTime || 0)) / rate);
      }
    }
    if (ch._bufEndWallMs) {
      return Math.max(0, (ch._bufEndWallMs - performance.now()) / 1000);
    }
    return Infinity;
  }

  _triggerDovetailFrom(ch) {
    if (!ch || ch._dovetailFired) return false;
    ch._dovetailFired = true;
    ch._inDovetailWindow = true;
    this._clearChannelDovetailTimer(ch);
    this.pruneQueueDuplicates();
    this._sortAndTrimQueue();
    const nextJob = this.speechQueue.shift() || null;
    if (nextJob) {
      this._playSegmentsEntry(nextJob).catch(() => {});
      return true;
    }
    return false;
  }

  _checkChannelDovetailNow(ch) {
    if (!ch || ch._dovetailFired || !ch._isLastSegment || this.leadChannel !== ch) return;
    const remSec = this._getChannelRemainingWallSec(ch);
    if (!Number.isFinite(remSec)) return;
    if (remSec <= this.overlapLeadSec + 0.025) {
      ch._inDovetailWindow = true;
      if (this.speechQueue.length > 0) {
        this._triggerDovetailFrom(ch);
      }
      return;
    }
    this._scheduleChannelDovetail(ch);
  }

  _scheduleChannelDovetail(ch) {
    if (!ch || ch._dovetailFired || !ch._isLastSegment || this.leadChannel !== ch) return;
    this._clearChannelDovetailTimer(ch);
    const remSec = this._getChannelRemainingWallSec(ch);
    if (!Number.isFinite(remSec)) return;
    const elapsedWall = ch.audioEl ? (ch.audioEl.currentTime || 0) / (ch.audioEl.playbackRate || 1) : 0.15;
    const minStartGuard = Math.max(0, 0.10 - elapsedWall);
    const waitSec = Math.max(minStartGuard, remSec - this.overlapLeadSec);
    if (waitSec <= 0.015) {
      ch._inDovetailWindow = true;
      if (this.speechQueue.length > 0) {
        this._triggerDovetailFrom(ch);
      }
      return;
    }
    ch.dovetailTimer = setTimeout(() => {
      ch.dovetailTimer = null;
      this._checkChannelDovetailNow(ch);
    }, Math.max(15, Math.round(waitSec * 1000)));
  }

  _syncChannelVolumes() {
    const n = this.activeChannels.size;
    const baseVol = n <= 1 ? 0.98 : n === 2 ? 0.86 : 0.76;
    this.activeChannels.forEach((ch) => {
      if (!ch) return;
      try {
        const roleBoost = ch.seg?.role === 'narrator' ? 1.02 : 1.0;
        const prioBoost =
          ch.priority >= VOICE_PRIORITY.OUTCOME ? 1.06 : ch.priority >= VOICE_PRIORITY.URGENT ? 1.02 : 0.96;
        const targetVol = Math.max(0.45, Math.min(1.0, baseVol * roleBoost * prioBoost));
        if (ch.gainNode) {
          ch.gainNode.gain.value = targetVol;
        } else if (ch.audioEl) {
          ch.audioEl.volume = targetVol;
        }
      } catch {}
    });
  }

  _syncActiveSpeakerSnapshot() {
    let best = null;
    this.activeChannels.forEach((ch) => {
      if (!best || ch.priority > best.priority || (ch.priority === best.priority && ch.id > best.id)) {
        best = ch;
      }
    });
    if (best) {
      this.speakingCharId = best.charId;
      this.activeSpeakerRole = best.role;
      this.currentSeg = best.seg;
      this.currentDedupKey = best.dedupKey;
      this.currentTextKey = best.textKey;
      this.currentQueueTag = best.queueTag;
      this.currentPriority = best.priority;
    } else {
      this.speakingCharId = null;
      this.activeSpeakerRole = null;
      this.currentSeg = null;
      this.currentDedupKey = '';
      this.currentTextKey = '';
      this.currentQueueTag = '';
      this.currentPriority = 0;
    }
  }

  _abortJobFetches(job) {
    if (!job || !Array.isArray(job._abortCtrls)) return;
    job._abortCtrls.forEach((c) => {
      try { c.abort(); } catch {}
    });
    job._abortCtrls.length = 0;
  }

  _resolveSpeakerKey(charId, segments = null) {
    const raw =
      (typeof charId === 'object' && charId !== null ? charId.voiceCharId || charId.baseId || charId.id : charId) ||
      (Array.isArray(segments) && segments[0]?.charId) ||
      'default';
    return String(raw).trim().toLowerCase() || 'default';
  }

  _getProtectedQueueIndices() {
    const bestBySpeaker = new Map();
    for (let i = 0; i < this.speechQueue.length; i++) {
      const item = this.speechQueue[i];
      if (!item) continue;
      const sk = item._speakerKey || this._resolveSpeakerKey(item.charId, item.segments);
      item._speakerKey = sk;
      const prevIdx = bestBySpeaker.get(sk);
      if (prevIdx === undefined) {
        bestBySpeaker.set(sk, i);
      } else {
        const prev = this.speechQueue[prevIdx];
        if (item._priority > prev._priority || (item._priority === prev._priority && item._seq > prev._seq)) {
          bestBySpeaker.set(sk, i);
        }
      }
    }
    return new Set(bestBySpeaker.values());
  }

  _sortAndTrimQueue() {
    if (this.speechQueue.length <= 1) return;
    // 1. Guarantee at least 1 saved-up message in the queue for EVERY distinct speaking character!
    const protectedIdx = this._getProtectedQueueIndices();
    const kept = [];
    const extras = [];
    const perSpeakerCount = new Map();
    for (let i = 0; i < this.speechQueue.length; i++) {
      const item = this.speechQueue[i];
      if (!item) continue;
      const sk = item._speakerKey || this._resolveSpeakerKey(item.charId, item.segments);
      item._speakerKey = sk;
      if (protectedIdx.has(i)) {
        kept.push(item);
        perSpeakerCount.set(sk, (perSpeakerCount.get(sk) || 0) + 1);
      } else {
        extras.push(item);
      }
    }
    // 2. Keep top shared extra messages (maxQueuedVoices - 1 shared extras -> 3 total for 1 speaker,
    //    4 for 2 speakers, 5 for 3 speakers, 6 for 4 speakers, while capping any single speaker at maxQueuedVoices!)
    extras.sort((a, b) => (b._priority - a._priority) || (b._seq - a._seq));
    const sharedExtraCap = Math.max(0, this.maxQueuedVoices - this.minQueuedPerSpeaker);
    let keptExtras = 0;
    for (const item of extras) {
      const sk = item._speakerKey;
      const sc = perSpeakerCount.get(sk) || 0;
      if (keptExtras < sharedExtraCap && sc < this.maxQueuedVoices) {
        kept.push(item);
        perSpeakerCount.set(sk, sc + 1);
        keptExtras += 1;
      } else {
        this._abortJobFetches(item);
      }
    }
    // 3. Playback order: highest priority first, chronological FIFO on ties!
    kept.sort((a, b) => (b._priority - a._priority) || (a._seq - b._seq));
    this.speechQueue = kept;
  }

  _findLowestPriorityQueueIndex({ speakerKey = null, evictableOnly = false } = {}) {
    if (!this.speechQueue.length) return -1;
    const protectedIdx = evictableOnly ? this._getProtectedQueueIndices() : null;
    let worstIdx = -1;
    for (let i = 0; i < this.speechQueue.length; i++) {
      const cur = this.speechQueue[i];
      if (!cur) continue;
      if (protectedIdx && protectedIdx.has(i)) continue;
      if (speakerKey) {
        const sk = cur._speakerKey || this._resolveSpeakerKey(cur.charId, cur.segments);
        if (sk !== speakerKey) continue;
      }
      if (worstIdx < 0) {
        worstIdx = i;
        continue;
      }
      const worst = this.speechQueue[worstIdx];
      // Lower priority loses first; on equal priority, the oldest queued line is evicted so the freshest moment wins!
      if (cur._priority < worst._priority || (cur._priority === worst._priority && cur._seq < worst._seq)) {
        worstIdx = i;
      }
    }
    return worstIdx;
  }

  getQueueSummary() {
    const speakerSet = new Set(
      this.speechQueue.map((item) => item?._speakerKey || this._resolveSpeakerKey(item?.charId, item?.segments))
    );
    return {
      simultaneousMode: this.simultaneousMode,
      overlapLeadSec: this.overlapLeadSec,
      activeChannels: this.activeChannels.size,
      maxSimultaneous: this.maxSimultaneousVoices,
      maxQueued: this.maxQueuedVoices,
      minPerSpeaker: this.minQueuedPerSpeaker,
      queued: this.speechQueue.length,
      speakersQueued: speakerSet.size,
      speakerKeys: Array.from(speakerSet),
      currentPriority: this.currentPriority,
      priorities: this.simultaneousMode
        ? Array.from(this.activeChannels).map((ch) => ch.priority)
        : this.speechQueue.map((item) => item._priority),
      pans: Array.from(this.activeChannels).map((ch) => ch.pan || 0)
    };
  }

  _normalizeSpeechText(raw = '') {
    return String(raw || '')
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}]/gu, '')
      .replace(/[^a-z0-9äöüß]+/gi, ' ')
      .trim()
      .toLowerCase();
  }

  pruneQueueDuplicates() {
    if (!this.speechQueue.length) return 0;
    const seenFull = new Set();
    const seenText = new Set();
    const seenTags = new Set();
    if (this.currentDedupKey) seenFull.add(this.currentDedupKey);
    if (this.currentTextKey) seenText.add(this.currentTextKey);
    if (this.currentQueueTag) seenTags.add(this.currentQueueTag);

    const before = this.speechQueue.length;
    const cleaned = [];
    for (let i = 0; i < this.speechQueue.length; i++) {
      const item = this.speechQueue[i];
      if (!item) continue;
      const isDupFull = item._dedupKey && seenFull.has(item._dedupKey);
      const isDupText = item._textKey && seenText.has(item._textKey);
      const isDupTag = item._queueTag && seenTags.has(item._queueTag);
      if (isDupFull || isDupText || isDupTag) {
        this._abortJobFetches(item);
        continue;
      }
      if (item._dedupKey) seenFull.add(item._dedupKey);
      if (item._textKey) seenText.add(item._textKey);
      if (item._queueTag) seenTags.add(item._queueTag);
      cleaned.push(item);
    }
    this.speechQueue = cleaned;
    return before - cleaned.length;
  }

  registerCharacterVoiceProfiles(charList = []) {
    if (!Array.isArray(charList)) return 0;
    let added = 0;
    charList.forEach((c) => {
      if (!c?.id || !c?.voiceProfile?.neuralVoice) return;
      const key = String(c.id).trim().toLowerCase();
      if (!VOICE_PROFILES[key]) {
        VOICE_PROFILES[key] = { ...c.voiceProfile };
        added += 1;
      }
    });
    return added;
  }

  resolveProfile(charId) {
    if (typeof charId === 'object' && charId !== null && charId.voiceProfile?.neuralVoice) {
      return charId.voiceProfile;
    }
    const raw = typeof charId === 'object' && charId !== null ? charId.voiceCharId || charId.baseId || charId.id : charId;
    const sid = String(raw || '').trim().toLowerCase();
    if (sid && VOICE_PROFILES[sid]) return VOICE_PROFILES[sid];
    if (sid.startsWith('evil_')) {
      const baseKey = sid.slice(5);
      // Keep the EXACT same character voice & pitch so the character is 100% consistent!
      if (VOICE_PROFILES[baseKey]) return VOICE_PROFILES[baseKey];
    }
    // Strict DACH country-prefix safety net (DE -> de-DE ONLY, AT -> de-AT ONLY, CH -> de-CH ONLY!)
    const baseClean = sid.replace(/^evil_/, '');
    const hintGender = (typeof charId === 'object' && charId !== null ? charId.gender : null) || (/_m$/.test(baseClean) ? 'male' : 'female');
    if (baseClean.startsWith('at_')) {
      return {
        dialectLabel: hintGender === 'male' ? 'Österreichisch ♂' : 'Österreichisch',
        neuralVoice: hintGender === 'male' ? 'de-AT-JonasNeural' : 'de-AT-IngridNeural',
        neuralRate: '+0%',
        neuralPitch: hintGender === 'male' ? '-2Hz' : '+2Hz',
        sapiVoice: hintGender === 'male' ? 'Stefan' : 'Hedda',
        sapiRate: 0,
        gender: hintGender
      };
    }
    if (baseClean.startsWith('ch_')) {
      return {
        dialectLabel: hintGender === 'male' ? 'Schweizerdeutsch ♂' : 'Schweizerdeutsch',
        neuralVoice: hintGender === 'male' ? 'de-CH-JanNeural' : 'de-CH-LeniNeural',
        neuralRate: '+0%',
        neuralPitch: hintGender === 'male' ? '-1Hz' : '+2Hz',
        sapiVoice: hintGender === 'male' ? 'Stefan' : 'Hedda',
        sapiRate: 0,
        gender: hintGender
      };
    }
    if (baseClean.startsWith('de_')) {
      return {
        dialectLabel: hintGender === 'male' ? 'Deutsch ♂' : 'Deutsch',
        neuralVoice: hintGender === 'male' ? 'de-DE-ChristophNeural' : 'de-DE-TanjaNeural',
        neuralRate: '+0%',
        neuralPitch: hintGender === 'male' ? '-2Hz' : '+2Hz',
        sapiVoice: hintGender === 'male' ? 'Stefan' : 'Hedda',
        sapiRate: 0,
        gender: hintGender
      };
    }
    if (sid.startsWith('hero_')) {
      const clsMatch = VOICE_PROFILES[`cls_${sid.slice(5)}`];
      if (clsMatch) return clsMatch;
    }
    if (VOICE_PROFILES[`cls_${sid}`]) return VOICE_PROFILES[`cls_${sid}`];
    // Deterministic gender-safe fallback by character ID hash (so any custom character ALWAYS gets the exact same gender-matched voice!)
    if (sid) {
      const allKeys = Object.keys(VOICE_PROFILES);
      const pool = hintGender === 'male'
        ? allKeys.filter((k) => VOICE_PROFILES[k]?.gender === 'male')
        : allKeys.filter((k) => VOICE_PROFILES[k]?.gender === 'female');
      const useKeys = pool.length ? pool : allKeys;
      let h = 0;
      for (let i = 0; i < sid.length; i++) h = (h * 31 + sid.charCodeAt(i)) >>> 0;
      return VOICE_PROFILES[useKeys[h % useKeys.length]] || VOICE_PROFILES.elena;
    }
    return VOICE_PROFILES.elena;
  }

  computeLivePlaybackRate(seg = this.currentSeg) {
    if (seg?.profile?.isZombieVoice) {
      // Deeply pitched-down zombie rate (played with preservesPitch = false so voice drops a full octave!)
      const zBase = Number(seg.profile.zombiePitchRate) || 0.62;
      const qBump = this.speechQueue.length >= 2 ? 0.06 : 0;
      return Math.max(0.52, Math.min(0.76, zBase + qBump));
    }
    if (seg?.profile?.isSweetFilipinaDe) {
      // Sweet melodic Filipina-Asian German cadence (1.04x — warm, clear, cute!)
      const fBase = Number(seg.profile.sweetPbRate) || 1.04;
      const qBump = this.speechQueue.length >= 2 ? 0.07 : 0;
      return Math.max(0.98, Math.min(1.14, fBase + qBump));
    }
    if (seg?.profile?.isSultryWhisper) {
      // Slow, lingering, breathy mysterious whisper pace (0.93x base — never rushed!)
      const sBase = Number(seg.profile.sultryPbRate) || 0.93;
      const qBump = this.speechQueue.length >= 2 ? 0.08 : 0;
      return Math.max(0.88, Math.min(1.06, sBase + qBump));
    }
    const emo = seg?.emotion || EMOTION_PROSODY.tender_love;
    const base = (emo.pbRate || 1.24) * (seg?.fast ? 1.06 : 1.02);
    const qLen = this.speechQueue.length;
    // Brisk, Natural Pitch-Preserved Playback (preservesPitch = true!):
    // Gentle catch-up across the 3-slot 0.3s-dovetail preloaded queue so normal back-to-back lines stay natural!
    let catchupMult = 1.0;
    if (qLen === 1) catchupMult = 1.06;
    else if (qLen === 2) catchupMult = 1.16;
    else if (qLen === 3) catchupMult = 1.28;
    else if (qLen === 4) catchupMult = 1.44;
    else if (qLen === 5) catchupMult = 1.66;
    else if (qLen >= 6) catchupMult = Math.min(2.45, 1.85 + (qLen - 6) * 0.18);
    // If a Match Outcome (Victory / Defeat) or explicit user speech is waiting behind a lower-priority
    // mid-game combat voice, swiftly finish the active line (pitch-preserved, never cut off!) so Victory starts immediately!
    const hasUrgentOutcomeWaiting =
      this.currentPriority < VOICE_PRIORITY.OUTCOME &&
      this.speechQueue.some((item) => item && item._priority >= VOICE_PRIORITY.OUTCOME);
    if (hasUrgentOutcomeWaiting) {
      catchupMult = Math.max(catchupMult, 2.35);
    }
    return Math.max(1.20, Math.min(3.65, base * catchupMult));
  }

  _applyPlaybackRateSafe(audioEl, rate, seg = null) {
    if (!audioEl) return;
    const preserve = !Boolean(seg?.profile?.isZombieVoice);
    audioEl.preservesPitch = preserve;
    audioEl.mozPreservesPitch = preserve;
    audioEl.webkitPreservesPitch = preserve;
    try {
      audioEl.playbackRate = rate;
    } catch {
      try {
        audioEl.playbackRate = Math.min(2.5, rate);
      } catch {}
    }
  }

  syncLivePlaybackRate() {
    const lead = this.leadChannel;
    const targetEl = lead?.audioEl || this.currentAudioEl;
    const targetSeg = lead?.seg || this.currentSeg;
    if (targetEl && targetSeg) {
      try {
        const targetRate = this.computeLivePlaybackRate(targetSeg);
        this._applyPlaybackRateSafe(targetEl, targetRate, targetSeg);
      } catch {}
    }
    if (lead && lead._isLastSegment && !lead._dovetailFired) {
      this._scheduleChannelDovetail(lead);
    }
  }

  getQueueLength() {
    return this.speechQueue.length;
  }

  getDialectLabel(charId) {
    return this.resolveProfile(charId)?.dialectLabel || 'International';
  }

  ensureAudioCtx() {
    if (!this.audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.audioCtx = new AudioCtx();
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  onStateChange(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emitState() {
    this.listeners.forEach((fn) =>
      fn({
        speakingCharId: this.speakingCharId,
        activeSpeakerRole: this.activeSpeakerRole,
        enabled: this.enabled,
        mode: this.mode
      })
    );
  }

  toggleEnabled() {
    this.enabled = !this.enabled;
    if (!this.enabled) this.stop({ clearQueue: true, explicitUserStop: true });
    this.emitState();
    return this.enabled;
  }

  toggleMode() {
    this.mode = this.mode === 'full' ? 'quotes' : 'full';
    this.emitState();
    return this.mode;
  }

  stop({ clearQueue = true, explicitUserStop = false } = {}) {
    // NEVER interrupt the currently playing voice or clear queued voices on screen changes,
    // modal closes, or game wins! Only stop when the user explicitly mutes/stops or closes the page.
    if (!explicitUserStop) return;
    this.speakToken += 1;
    if (clearQueue) {
      this.speechQueue.forEach((item) => this._abortJobFetches(item));
      this.speechQueue = [];
    }
    this.activeChannels.forEach((ch) => {
      this._clearChannelDovetailTimer(ch);
      if (Array.isArray(ch.abortCtrls)) {
        ch.abortCtrls.forEach((c) => {
          try { c.abort(); } catch {}
        });
        ch.abortCtrls.length = 0;
      }
      if (ch.source) {
        try {
          ch.source.onended = null;
          ch.source.stop();
          ch.source.disconnect();
        } catch {}
        ch.source = null;
      }
      if (ch.audioEl) {
        try {
          ch.audioEl.onended = null;
          ch.audioEl.onerror = null;
          ch.audioEl.pause();
          ch.audioEl.src = '';
        } catch {}
        ch.audioEl = null;
      }
      try { ch.mediaSource?.disconnect?.(); } catch {}
      if (Array.isArray(ch.eqNodes)) {
        ch.eqNodes.forEach((n) => { try { n.disconnect(); } catch {} });
        ch.eqNodes = [];
      }
      try { ch.panner?.disconnect?.(); } catch {}
      try { ch.gainNode?.disconnect?.(); } catch {}
      ch.mediaSource = null;
      ch.panner = null;
      ch.gainNode = null;
    });
    this.activeChannels.clear();
    this.leadChannel = null;
    this.abortCtrls.forEach((c) => {
      try { c.abort(); } catch {}
    });
    this.abortCtrls = [];
    if (this.currentSource) {
      try {
        this.currentSource.onended = null;
        this.currentSource.stop();
        this.currentSource.disconnect();
      } catch {}
      this.currentSource = null;
    }
    if (this.currentAudioEl) {
      try {
        this.currentAudioEl.onended = null;
        this.currentAudioEl.onerror = null;
        this.currentAudioEl.pause();
        this.currentAudioEl.src = '';
      } catch {}
      this.currentAudioEl = null;
    }
    this.currentSeg = null;
    this.currentDedupKey = '';
    this.currentTextKey = '';
    this.currentQueueTag = '';
    this.currentPriority = 0;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch {}
    }
    this.speakingCharId = null;
    this.activeSpeakerRole = null;
    audio.setDucked(false);
    this.emitState();
  }

  // Splits scene prose into alternating Intense American Narrator + Dialect Character Dialogue segments
  // and tags EVERY segment with its detected (or explicitly requested) emotional prosody!
  buildSegments(charId, rawText, { quotesOnly = false, emotionOverride = null, fast = false, charDef = null } = {}) {
    if (!rawText) return [];
    const cleaned = String(rawText)
      .replace(/\*/g, '')
      .replace(/[—–…]/g, ', ')
      .replace(/\.{2,}/g, ', ');

    const charObj = charDef || (typeof charId === 'object' && charId !== null ? charId : null);
    const charIdStr = typeof charId === 'object' && charId !== null
      ? String(charId.voiceCharId || charId.id || 'elena')
      : String(charId || '');
    const isExplicitNarrator = !charIdStr || charIdStr.toLowerCase() === 'narrator';

    const overrideEmo = emotionOverride && EMOTION_PROSODY[emotionOverride] ? EMOTION_PROSODY[emotionOverride] : null;
    const baseCharProfile = this.resolveProfile(charObj || charIdStr);
    const segments = [];
    const regex = /["“]([^"”]+)["”]/g;
    let lastIdx = 0;
    let match;

    while ((match = regex.exec(cleaned)) !== null) {
      const narration = cleaned.slice(lastIdx, match.index).trim();
      const quote = (match[1] || '').trim();
      if (!quotesOnly && this.mode === 'full' && narration) {
        const nEmo = detectSpeechEmotion(narration, { contextText: rawText, role: 'narrator' });
        const nLangProf = ensureVoiceMatchesTextLanguage(NARRATOR_PROFILE, narration, 'narrator');
        segments.push({ role: 'narrator', charId: charIdStr, text: narration, emotion: nEmo, profile: applyEmotionToProfile(nLangProf, nEmo, { fast }), lang: nLangProf._detectedLang === 'de' ? 'de-DE' : 'en-US', fast });
      }
      if (quote) {
        const rawCEmo = overrideEmo || detectSpeechEmotion(quote, { contextText: narration || rawText, role: 'character' });
        const cEmo = clampEmotionForFriendMode(baseCharProfile?.isHarley ? EMOTION_PROSODY.harley_manic : rawCEmo, charObj || charIdStr);
        const cLangProf = ensureVoiceMatchesTextLanguage(baseCharProfile, quote, charObj || charIdStr);
        segments.push({
          role: 'character',
          charId: charIdStr,
          text: quote,
          emotion: cEmo,
          profile: applyEmotionToProfile(cLangProf, cEmo, { fast }),
          lang: cLangProf._detectedLang === 'de' ? 'de-DE' : 'en-US',
          fast
        });
      }
      lastIdx = regex.lastIndex;
    }

    const tail = cleaned.slice(lastIdx).trim();
    // Only treat unquoted trailing prose as Narrator if the text actually mixed quotes + narration OR caller explicitly asked for narrator!
    if (!quotesOnly && this.mode === 'full' && tail && (lastIdx > 0 || isExplicitNarrator)) {
      const tEmo = detectSpeechEmotion(tail, { contextText: rawText, role: 'narrator' });
      const tLangProf = ensureVoiceMatchesTextLanguage(NARRATOR_PROFILE, tail, 'narrator');
      segments.push({ role: 'narrator', charId: charIdStr, text: tail, emotion: tEmo, profile: applyEmotionToProfile(tLangProf, tEmo, { fast }), lang: tLangProf._detectedLang === 'de' ? 'de-DE' : 'en-US', fast });
    }

    // Plain character dialogue (no quotation marks): ALWAYS speak in THAT CHARACTER'S OWN VOICE (never the deep male narrator)!
    if (segments.length === 0 && cleaned.trim()) {
      const useChar = !isExplicitNarrator || quotesOnly || this.mode === 'quotes';
      const role = useChar ? 'character' : 'narrator';
      const rawFEmo = (useChar && overrideEmo) || detectSpeechEmotion(cleaned.trim(), { role });
      const fEmo = useChar
        ? clampEmotionForFriendMode(baseCharProfile?.isHarley ? EMOTION_PROSODY.harley_manic : rawFEmo, charObj || charIdStr)
        : rawFEmo;
      const baseP = ensureVoiceMatchesTextLanguage(useChar ? baseCharProfile : NARRATOR_PROFILE, cleaned.trim(), useChar ? (charObj || charIdStr) : 'narrator');
      segments.push({
        role,
        charId: charIdStr,
        text: cleaned.trim(),
        emotion: fEmo,
        profile: applyEmotionToProfile(baseP, fEmo, { fast }),
        lang: baseP._detectedLang === 'de' ? 'de-DE' : 'en-US',
        fast
      });
    }

    return segments;
  }

  async fetchSegmentAudio(seg, { trackAbort = true, externalAbortList = null } = {}) {
    const p = ensureVoiceMatchesTextLanguage(seg.profile, seg.text, seg.charId, seg.lang || '');
    const vol = p.neuralVolume || '+0%';
    const cacheKey = `${p.neuralVoice}|${p.neuralRate}|${p.neuralPitch}|${vol}|${seg.text}`;
    if (this.bufferCache.has(cacheKey)) {
      return this.bufferCache.get(cacheKey);
    }

    const ctrl = new AbortController();
    if (trackAbort) this.abortCtrls.push(ctrl);
    if (Array.isArray(externalAbortList)) externalAbortList.push(ctrl);
    // Give Edge-TTS plenty of time (9.5s) so it NEVER aborts mid-synthesis and flips to a different OS voice!
    const timeoutMs = 9500;
    const timerId = setTimeout(() => {
      try { ctrl.abort(); } catch {}
    }, timeoutMs);

    try {
      const resp = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: p.phoneticFilipinaDe ? phoneticizeGermanForFilipinaVoice(seg.text) : seg.text,
          neuralVoice: p.neuralVoice,
          neuralRate: p.neuralRate,
          neuralPitch: p.neuralPitch,
          neuralVolume: vol,
          emotion: seg.emotion?.id || '',
          gender: p.gender || 'female',
          voice: p.sapiVoice,
          rate: p.sapiRate
        }),
        signal: ctrl.signal
      });
      if (!resp.ok) throw new Error(`TTS HTTP ${resp.status}`);
      const mime = resp.headers.get('Content-Type') || 'audio/mpeg';
      const bytes = await resp.arrayBuffer();
      const entry = { bytes, mime };
      // Tight Xbox-friendly RAM cap: max 48 cached voice clips or 10 MB total (supports per-speaker preloaded slots!)
      const MAX_ENTRIES = 48;
      const MAX_BYTES = 10 * 1024 * 1024;
      while (this.bufferCache.size >= MAX_ENTRIES || (this.bufferCacheBytes + bytes.byteLength > MAX_BYTES && this.bufferCache.size > 0)) {
        const oldestKey = this.bufferCache.keys().next().value;
        const old = this.bufferCache.get(oldestKey);
        this.bufferCacheBytes = Math.max(0, this.bufferCacheBytes - (old?.bytes?.byteLength || 0));
        this.bufferCache.delete(oldestKey);
      }
      this.bufferCache.set(cacheKey, entry);
      this.bufferCacheBytes += bytes.byteLength;
      return entry;
    } finally {
      clearTimeout(timerId);
      if (trackAbort) {
        const idx = this.abortCtrls.indexOf(ctrl);
        if (idx >= 0) this.abortCtrls.splice(idx, 1);
      }
      if (Array.isArray(externalAbortList)) {
        const eIdx = externalAbortList.indexOf(ctrl);
        if (eIdx >= 0) externalAbortList.splice(eIdx, 1);
      }
    }
  }

  playBufferOnce(ctx, entry, seg, myToken, channel = null, isLastSegment = true) {
    return new Promise(async (resolve) => {
      if (myToken !== this.speakToken) return resolve(false);

      if (channel) {
        channel.charId = seg.charId || channel.charId;
        channel.role = seg.role || channel.role;
        channel.seg = seg;
        channel._isLastSegment = Boolean(isLastSegment);
      }
      this.speakingCharId = seg.charId;
      this.activeSpeakerRole = seg.role;
      this.currentSeg = seg;
      this.emitState();

      const emo = seg.emotion || EMOTION_PROSODY.tender_love;
      const targetRate = this.computeLivePlaybackRate(seg);
      const targetPan = clampPan(channel?.pan ?? seg.pan ?? 0);
      const cueType = channel?.sfxCue || '';

      // Fire the spatialized micro-SFX cue at the EXACT same stereo pan as this voice right when playback starts!
      if (channel && cueType && !channel._cuePlayed) {
        channel._cuePlayed = true;
        try { audio.playVoiceCue?.(cueType, { pan: targetPan }); } catch {}
      }

      // Ensure AudioContext is awake so WebAudio StereoPannerNode + Acoustic EQ route cleanly without muting!
      if (ctx && (targetPan !== 0 || cueType) && ctx.state === 'suspended') {
        try { await ctx.resume(); } catch {}
      }

      // PRIMARY PATH: HTML5 <audio> with preservesPitch = true + Acoustic EQ + WebAudio StereoPannerNode!
      // Keeps pitch-preserved speed, gives Allies/Enemies distinct acoustic textures, AND pans them cleanly!
      const playHtmlAudio = () =>
        new Promise((resAudio) => {
          const blobUrl = URL.createObjectURL(new Blob([entry.bytes], { type: entry.mime || 'audio/mpeg' }));
          const audioEl = new Audio(blobUrl);
          this._applyPlaybackRateSafe(audioEl, targetRate, seg);
          audioEl.volume = seg.role === 'narrator' ? 1.0 : 0.98;
          this.currentAudioEl = audioEl;
          if (channel) channel.audioEl = audioEl;

          let mediaSource = null;
          let eqNodes = [];
          let panner = null;
          let gainNode = null;
          if (ctx && (targetPan !== 0 || cueType || seg?.profile?.isZombieVoice || seg?.profile?.isSultryWhisper || seg?.profile?.isSweetFilipinaDe) && ctx.state === 'running' && typeof ctx.createStereoPanner === 'function') {
            try {
              mediaSource = ctx.createMediaElementSource(audioEl);
              eqNodes = buildVoiceEqNodes(ctx, cueType, seg);
              panner = ctx.createStereoPanner();
              panner.pan.value = targetPan;
              try { panner.pan.setValueAtTime(targetPan, ctx.currentTime); } catch {}
              gainNode = ctx.createGain();
              gainNode.gain.value = audioEl.volume;
              audioEl.volume = 1.0;

              let chainTail = mediaSource;
              for (const eq of eqNodes) {
                chainTail.connect(eq);
                chainTail = eq;
              }
              chainTail.connect(panner);
              panner.connect(gainNode);
              gainNode.connect(ctx.destination);
              // Tap live HTML5 audio stream into shared AnalyserNode for real-time 3D lip-sync!
              try {
                if (!this.lipAnalyser || this.lipAnalyser.context !== ctx) {
                  this.lipAnalyser = ctx.createAnalyser();
                  this.lipAnalyser.fftSize = 256;
                  this.lipAnalyser.smoothingTimeConstant = 0.48;
                  this._lipData = new Uint8Array(this.lipAnalyser.fftSize);
                }
                gainNode.connect(this.lipAnalyser);
              } catch {}
              if (channel) {
                channel.mediaSource = mediaSource;
                channel.eqNodes = eqNodes;
                channel.panner = panner;
                channel.gainNode = gainNode;
              }
            } catch {
              try { mediaSource?.disconnect?.(); } catch {}
              eqNodes.forEach((n) => { try { n.disconnect(); } catch {} });
              try { panner?.disconnect?.(); } catch {}
              try { gainNode?.disconnect?.(); } catch {}
              mediaSource = null;
              eqNodes = [];
              panner = null;
              gainNode = null;
            }
          }

          this._syncChannelVolumes();
          audio.setDucked(true);
          if (seg.role === 'character' && emo.audioEmo && seg._cueMusic) {
            audio.playEmotion(emo.audioEmo, 0.3);
          }

          let done = false;
          const finish = (ok) => {
            if (done) return;
            done = true;
            audioEl.onended = null;
            audioEl.onerror = null;
            audioEl.onloadedmetadata = null;
            audioEl.onplaying = null;
            audioEl.ontimeupdate = null;
            this._clearChannelDovetailTimer(channel);
            URL.revokeObjectURL(blobUrl);
            try { mediaSource?.disconnect?.(); } catch {}
            eqNodes.forEach((n) => { try { n.disconnect(); } catch {} });
            try { panner?.disconnect?.(); } catch {}
            try { gainNode?.disconnect?.(); } catch {}
            if (this.currentAudioEl === audioEl) this.currentAudioEl = null;
            if (this.currentSeg === seg) this.currentSeg = null;
            if (channel) {
              if (channel.audioEl === audioEl) channel.audioEl = null;
              if (channel.mediaSource === mediaSource) channel.mediaSource = null;
              if (channel.eqNodes === eqNodes) channel.eqNodes = [];
              if (channel.panner === panner) channel.panner = null;
              if (channel.gainNode === gainNode) channel.gainNode = null;
            }
            resAudio(ok);
          };
          audioEl.onloadedmetadata = () => this._scheduleChannelDovetail(channel);
          audioEl.onplaying = () => this._scheduleChannelDovetail(channel);
          audioEl.ontimeupdate = () => {
            if (channel && channel._isLastSegment && !channel._dovetailFired && this.leadChannel === channel) {
              this._checkChannelDovetailNow(channel);
            }
          };
          audioEl.onended = () => finish(true);
          audioEl.onerror = () => finish(false);
          const playPromise = audioEl.play();
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(() => finish(false));
          }
        });

      try {
        const htmlOk = await playHtmlAudio();
        if (htmlOk || myToken !== this.speakToken) {
          resolve(htmlOk);
          return;
        }

        // Secondary fallback: WebAudio BufferSource + Acoustic EQ + StereoPannerNode
        if (ctx) {
          if (ctx.state === 'suspended') await ctx.resume();
          const decoded = await ctx.decodeAudioData(entry.bytes.slice(0));
          if (myToken !== this.speakToken) return resolve(false);

          const source = ctx.createBufferSource();
          source.buffer = decoded;
          source.playbackRate.value = (seg?.profile?.isZombieVoice || seg?.profile?.isSultryWhisper || seg?.profile?.isSweetFilipinaDe)
            ? Math.max(0.55, Math.min(1.16, targetRate))
            : Math.max(1.12, Math.min(1.32, targetRate));
          const eqNodes = buildVoiceEqNodes(ctx, cueType, seg);
          const gain = ctx.createGain();
          gain.gain.value = this.activeChannels.size >= 2 ? 0.84 : 1.02;
          let panner = null;
          let tail = source;
          for (const eq of eqNodes) {
            tail.connect(eq);
            tail = eq;
          }
          if (targetPan !== 0 && typeof ctx.createStereoPanner === 'function') {
            panner = ctx.createStereoPanner();
            panner.pan.value = targetPan;
            try { panner.pan.setValueAtTime(targetPan, ctx.currentTime); } catch {}
            tail.connect(panner);
            panner.connect(gain);
          } else {
            tail.connect(gain);
          }
          gain.connect(ctx.destination);
          // Tap lightweight real-time AnalyserNode for 3D character mouth/jaw/teeth/tongue lip-sync!
          try {
            if (!this.lipAnalyser || this.lipAnalyser.context !== ctx) {
              this.lipAnalyser = ctx.createAnalyser();
              this.lipAnalyser.fftSize = 256;
              this.lipAnalyser.smoothingTimeConstant = 0.48;
              this._lipData = new Uint8Array(this.lipAnalyser.fftSize);
            }
            gain.connect(this.lipAnalyser);
          } catch {}
          audio.setDucked(true);
          this.currentSource = source;
          if (channel) {
            channel.source = source;
            channel.eqNodes = eqNodes;
            channel.panner = panner;
            channel.gainNode = gain;
            channel._bufEndWallMs = performance.now() + (decoded.duration / source.playbackRate.value) * 1000;
            this._scheduleChannelDovetail(channel);
          }
          source.onended = () => {
            this._clearChannelDovetailTimer(channel);
            if (this.currentSource === source) this.currentSource = null;
            if (this.currentSeg === seg) this.currentSeg = null;
            if (channel) {
              channel._bufEndWallMs = 0;
              if (channel.source === source) channel.source = null;
              if (channel.eqNodes === eqNodes) channel.eqNodes = [];
              if (channel.panner === panner) channel.panner = null;
              if (channel.gainNode === gain) channel.gainNode = null;
            }
            try {
              source.disconnect();
              eqNodes.forEach((n) => n.disconnect());
              panner?.disconnect?.();
              gain.disconnect();
            } catch {}
            resolve(true);
          };
          source.start(0);
          return;
        }
        resolve(false);
      } catch {
        resolve(false);
      }
    });
  }

  // Returns real-time 0..1 vocal lip-sync energy for a speaking character (true WebAudio RMS waveform + syllable fallback!)
  getLipSyncLevel(charId = null) {
    const norm = (v) => String(v || '').replace(/^evil_/, '').toLowerCase();
    const want = charId ? norm(charId) : '';
    let isSpeaking = false;
    if (want) {
      if (this.speakingCharId && norm(this.speakingCharId) === want) isSpeaking = true;
      if (!isSpeaking && this.activeChannels) {
        for (const ch of this.activeChannels) {
          if (norm(ch?.charId) === want) {
            isSpeaking = true;
            break;
          }
        }
      }
    } else {
      isSpeaking = Boolean(this.currentSource || (this.activeChannels && this.activeChannels.size > 0));
    }
    if (!isSpeaking) return 0;

    // Sample live WebAudio voice waveform amplitude when neural TTS is playing (HTML5 or WebAudio buffer!)
    if (this.lipAnalyser && this._lipData && (this.currentSource || this.currentAudioEl)) {
      try {
        this.lipAnalyser.getByteTimeDomainData(this._lipData);
        let sumSq = 0;
        const n = this._lipData.length;
        for (let i = 0; i < n; i++) {
          const v = (this._lipData[i] - 128) / 128;
          sumSq += v * v;
        }
        const rms = Math.sqrt(sumSq / n);
        // Speech RMS typically sits around 0.03..0.28 -> boost cleanly to 0..1 jaw openness!
        const lvl = Math.min(1, Math.max(0, (rms - 0.014) * 5.2));
        if (lvl > 0.02) return lvl;
      } catch {}
    }

    // Rhythmic multi-harmonic syllable fallback (for browser speechSynthesis or initial audio ramp)
    const now = performance.now() * 0.001;
    const syll =
      0.42 +
      0.34 * Math.sin(now * 16.5) +
      0.18 * Math.sin(now * 27.3 + 1.1) +
      0.12 * Math.cos(now * 9.4);
    return Math.min(1, Math.max(0.06, syll));
  }

  registerCustomProfile(charId, templateId = 'elena', customLabel = '') {
    const base = VOICE_PROFILES[templateId] || VOICE_PROFILES.elena;
    VOICE_PROFILES[charId] = {
      ...base,
      dialectLabel: customLabel || base.dialectLabel
    };
  }

  speakBrowserFallback(seg, myToken) {
    return new Promise((resolve) => {
      if (myToken !== this.speakToken || typeof window === 'undefined' || !window.speechSynthesis) {
        return resolve(false);
      }
      try {
        this.speakingCharId = seg.charId;
        this.activeSpeakerRole = seg.role;
        this.currentSeg = seg;
        this.emitState();
        const u = new SpeechSynthesisUtterance(seg.text);
        if (seg.lang) u.lang = seg.lang;
        // Deterministically pick a consistent browser voice + fixed pitch per character ID (never random!)
        const cid = String(seg.charId || 'elena').toLowerCase();
        let h = 0;
        for (let i = 0; i < cid.length; i++) h = (h * 31 + cid.charCodeAt(i)) >>> 0;
        const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
        if (voices.length) {
          const wantLang = (seg.lang || 'en').slice(0, 2).toLowerCase();
          const wantGender = seg.profile?.gender || 'female';
          const isMaleVoiceName = (name = '') =>
            /\b(david|mark|george|daniel|guy|james|richard|christopher|andrew|brian|oliver|stefan|conrad|florian|jonas|christoph|paul|alex|male)\b/i.test(name);
          const isFemaleVoiceName = (name = '') =>
            /\b(zira|hazel|susan|jenny|aria|ava|emma|michelle|hollie|hedda|katja|tanja|ingrid|leni|samantha|victoria|karen|moira|tessa|serena|catherine|linda|female)\b/i.test(name);
          const langPool = voices.filter((v) => String(v.lang || '').toLowerCase().startsWith(wantLang));
          const basePool = langPool.length ? langPool : voices;
          const genderPool = basePool.filter((v) =>
            wantGender === 'male' ? isMaleVoiceName(v.name) : isFemaleVoiceName(v.name) || !isMaleVoiceName(v.name)
          );
          const chosenPool = genderPool.length ? genderPool : basePool;
          u.voice = chosenPool[h % chosenPool.length];
        }
        const liveRate = this.computeLivePlaybackRate(seg);
        if (seg.profile?.isZombieVoice) {
          u.rate = 0.72;
          u.pitch = 0.24;
        } else {
          u.rate = Math.max(1.42, Math.min(3.0, liveRate * 1.08));
          const basePitch = seg.profile?.gender === 'male' ? 0.88 : 1.04;
          const charPitchOffset = ((h % 7) - 3) * 0.025; // fixed per character!
          u.pitch = Math.max(0.8, Math.min(1.22, basePitch + charPitchOffset));
        }
        audio.setDucked(true);
        u.onend = () => {
          if (this.currentSeg === seg) this.currentSeg = null;
          resolve(true);
        };
        u.onerror = () => {
          if (this.currentSeg === seg) this.currentSeg = null;
          resolve(false);
        };
        window.speechSynthesis.speak(u);
      } catch {
        resolve(false);
      }
    });
  }

  async _playSegmentsEntry(entry) {
    const {
      charId,
      segments,
      audioPromises: prePromises,
      onStatus,
      onItemStart,
      onDone,
      _dedupKey = '',
      _textKey = '',
      _queueTag = '',
      _priority = VOICE_PRIORITY.MEDIUM,
      _pan = 0,
      _sfxCue = ''
    } = entry;
    if (!segments || segments.length === 0) {
      onDone?.();
      return false;
    }

    const myToken = this.speakToken;
    const ctx = this.ensureAudioCtx();
    const channel = {
      id: ++this.channelSeq,
      token: myToken,
      charId: segments[0].charId || charId,
      role: segments[0].role,
      audioEl: null,
      source: null,
      mediaSource: null,
      eqNodes: [],
      panner: null,
      gainNode: null,
      seg: segments[0],
      dedupKey: _dedupKey,
      textKey: _textKey,
      queueTag: _queueTag,
      priority: _priority,
      pan: clampPan(_pan),
      sfxCue: _sfxCue || '',
      _cuePlayed: false,
      _isLastSegment: segments.length === 1,
      _dovetailFired: false,
      _inDovetailWindow: false,
      _bufEndWallMs: 0,
      dovetailTimer: null,
      abortCtrls: entry._abortCtrls || []
    };
    this.activeChannels.add(channel);
    this.leadChannel = channel;
    this._syncActiveSpeakerSnapshot();
    this._syncChannelVolumes();
    this.pruneQueueDuplicates();
    this.emitState();
    onStatus?.(true);

    try {
      if (!offlineSync.canReachServer()) {
        for (let i = 0; i < segments.length; i++) {
          if (myToken !== this.speakToken) return false;
          if (segments[i].msgId) onItemStart?.(segments[i].msgId, segments[i].charId);
          await this.speakBrowserFallback(segments[i], myToken);
        }
      } else {
        if (segments[0] && segments[0]._cueMusic === undefined) segments[0]._cueMusic = true;
        const audioPromises =
          prePromises || segments.map((seg) => this.fetchSegmentAudio(seg, { trackAbort: false }).catch(() => null));
        for (let i = 0; i < segments.length; i++) {
          if (myToken !== this.speakToken) return false;
          if (segments[i].msgId) onItemStart?.(segments[i].msgId, segments[i].charId);
          const audioEntry = await audioPromises[i];
          if (myToken !== this.speakToken) return false;
          if (!audioEntry || !audioEntry.bytes || audioEntry.bytes.byteLength === 0) {
            await this.speakBrowserFallback(segments[i], myToken);
            continue;
          }
          await this.playBufferOnce(ctx, audioEntry, segments[i], myToken, channel, i === segments.length - 1);
          if (myToken !== this.speakToken) return false;
        }
      }
    } finally {
      this._clearChannelDovetailTimer(channel);
      const wasLead = this.leadChannel === channel;
      this.activeChannels.delete(channel);
      if (wasLead) this.leadChannel = null;
      this._syncChannelVolumes();
      if (myToken === this.speakToken) {
        this._syncActiveSpeakerSnapshot();
        if (this.activeChannels.size === 0) {
          audio.setDucked(false);
        }
        this.emitState();
        onStatus?.(false);
        onDone?.();
        // Safety net: if this lead channel ended before its 0.3s dovetail fired (e.g., short/failed/offline clip),
        // launch the next preloaded queued voice right away so the queue never stalls!
        if (wasLead && !channel._dovetailFired) {
          this._triggerDovetailFrom(channel);
        }
      }
    }

    return true;
  }

  _enqueueOrPlay({
    dedupKey = '',
    queueTag = '',
    priority = VOICE_PRIORITY.USER_DIRECT,
    pan = VOICE_PAN_RANGE.CENTER,
    sfxCue = '',
    charId,
    segments,
    onStatus = null,
    onItemStart = null,
    onDone = null
  }) {
    if (!segments || segments.length === 0) return false;

    const effPriority = resolveVoicePriority(priority, VOICE_PRIORITY.MEDIUM);
    const effPan = rollVoicePan(pan, this.activeChannels);
    const speakerKey = this._resolveSpeakerKey(charId, segments);
    const normText = this._normalizeSpeechText(segments.map((s) => s.text).join(' '));
    const normFull = dedupKey
      ? `${String(charId || '').toLowerCase()}|${this._normalizeSpeechText(dedupKey)}`
      : normText
      ? `${String(charId || '').toLowerCase()}|${normText}`
      : '';
    const normTag = queueTag ? String(queueTag).trim().toLowerCase() : '';

    // SIMULTANEOUS PARALLEL MODE: play every voice IMMEDIATELY in parallel instead of queuing!
    // Still suppresses exact duplicates, never cuts off active voices, auto-balances channel volume,
    // and enforces a clean max-3 (+1 urgent/outcome overflow) simultaneous priority cap so fast play stays crisp!
    if (this.simultaneousMode) {
      for (const ch of this.activeChannels) {
        if (
          (normFull && ch.dedupKey === normFull) ||
          (normText && ch.textKey === normText) ||
          (normTag && ch.queueTag === normTag)
        ) {
          return true;
        }
      }
      const allowedSimultaneous =
        effPriority >= VOICE_PRIORITY.URGENT ? this.maxSimultaneousVoices + 1 : this.maxSimultaneousVoices;
      if (this.activeChannels.size >= allowedSimultaneous) {
        return false;
      }
      const jobAbortCtrls = [];
      const audioPromises = offlineSync.canReachServer()
        ? segments.map((seg) =>
            this.fetchSegmentAudio(seg, { trackAbort: false, externalAbortList: jobAbortCtrls }).catch(() => null)
          )
        : null;
      const job = {
        _dedupKey: normFull,
        _textKey: normText,
        _queueTag: normTag,
        _speakerKey: speakerKey,
        _priority: effPriority,
        _pan: effPan,
        _sfxCue: sfxCue || '',
        _seq: ++this.queueSeq,
        _abortCtrls: jobAbortCtrls,
        charId,
        segments,
        audioPromises,
        onStatus,
        onItemStart,
        onDone
      };
      this._playSegmentsEntry(job).catch(() => {});
      return true;
    }

    // 0.3s DOVETAIL OVERLAP PRELOAD MODE (default when simultaneousMode === false):
    // When another sound is currently leading:
    //   1. Check duplicates across ALL active channels & waiting queue.
    //   2. If the leading sound is ALREADY <= 0.30s from finishing (and queue is empty), launch immediately into its tail!
    //   3. Otherwise, PRELOAD TTS immediately in parallel & wait in the top-3 priority queue until the leading sound
    //      reaches 0.30s remaining, then launch seamlessly with zero pause!
    const lead = this.leadChannel;
    const leadActive = Boolean(lead && this.activeChannels.has(lead) && !lead._dovetailFired);
    const isCurrentlyPlaying = Boolean(leadActive || this.activeChannels.size > 0);
    if (isCurrentlyPlaying) {
      this.pruneQueueDuplicates();
      for (const ch of this.activeChannels) {
        if (
          (normFull && ch.dedupKey === normFull) ||
          (normText && ch.textKey === normText) ||
          (normTag && ch.queueTag === normTag)
        ) {
          return true;
        }
      }
      const existing = this.speechQueue.find(
        (item) =>
          (normFull && item._dedupKey === normFull) ||
          (normText && item._textKey === normText) ||
          (normTag && item._queueTag === normTag)
      );
      if (existing) {
        if (effPriority > existing._priority) {
          existing._priority = effPriority;
          this._sortAndTrimQueue();
        }
        return true;
      }

      // If the leading sound is ALREADY within its final 0.30s tail and nobody else is waiting,
      // launch immediately so it dovetails seamlessly into the last 0.3s!
      const leadReadyForDovetail =
        !leadActive ||
        (this.speechQueue.length === 0 &&
          (lead._inDovetailWindow || this._getChannelRemainingWallSec(lead) <= this.overlapLeadSec));
      if (leadReadyForDovetail) {
        if (lead && !lead._dovetailFired) {
          lead._dovetailFired = true;
          this._clearChannelDovetailTimer(lead);
        }
        const jobAbortCtrls = [];
        const audioPromises = offlineSync.canReachServer()
          ? segments.map((seg) =>
              this.fetchSegmentAudio(seg, { trackAbort: false, externalAbortList: jobAbortCtrls }).catch(() => null)
            )
          : null;
        const job = {
          _dedupKey: normFull,
          _textKey: normText,
          _queueTag: normTag,
          _speakerKey: speakerKey,
          _priority: effPriority,
          _pan: effPan,
          _sfxCue: sfxCue || '',
          _seq: ++this.queueSeq,
          _abortCtrls: jobAbortCtrls,
          charId,
          segments,
          audioPromises,
          onStatus,
          onItemStart,
          onDone
        };
        this._playSegmentsEntry(job).catch(() => {});
        return true;
      }

      // When Match Victory / Defeat arrives, immediately drop stale mid-game queued combat chatter
      // so the Victory Screen voice starts with zero backlog and zero server TTS contention!
      if (effPriority >= VOICE_PRIORITY.OUTCOME && this.speechQueue.length > 0) {
        const kept = [];
        for (let i = 0; i < this.speechQueue.length; i++) {
          const qItem = this.speechQueue[i];
          if (qItem && qItem._priority >= VOICE_PRIORITY.OUTCOME - 4) {
            kept.push(qItem);
          } else {
            this._abortJobFetches(qItem);
          }
        }
        this.speechQueue = kept;
      }

      // Per-Character Protected Queue + Top-3 Priority Admission Check BEFORE fetching TTS audio:
      // 1. Every speaking character with 0 queued messages is ALWAYS admitted (1 guaranteed saved slot per character additionally!).
      // 2. If this speaker already has messages queued, keep each speaker <= maxQueuedVoices and shared extras <= maxQueuedVoices - 1,
      //    never evicting another character's sole protected message!
      let sameSpeakerCount = 0;
      const distinctSpeakers = new Set();
      for (let i = 0; i < this.speechQueue.length; i++) {
        const qItem = this.speechQueue[i];
        if (!qItem) continue;
        const sk = qItem._speakerKey || this._resolveSpeakerKey(qItem.charId, qItem.segments);
        qItem._speakerKey = sk;
        distinctSpeakers.add(sk);
        if (sk === speakerKey) sameSpeakerCount += 1;
      }
      const sharedExtraCap = Math.max(0, this.maxQueuedVoices - this.minQueuedPerSpeaker);
      const currentExtras = Math.max(0, this.speechQueue.length - distinctSpeakers.size);

      if (sameSpeakerCount >= this.maxQueuedVoices) {
        const worstIdx = this._findLowestPriorityQueueIndex({ speakerKey });
        const worstItem = worstIdx >= 0 ? this.speechQueue[worstIdx] : null;
        if (worstItem && effPriority < worstItem._priority) {
          // This character already holds 3 strictly more important voices — drop low-priority chatter immediately!
          return false;
        }
        if (worstIdx >= 0) {
          const [evicted] = this.speechQueue.splice(worstIdx, 1);
          this._abortJobFetches(evicted);
        }
      } else if (sameSpeakerCount >= this.minQueuedPerSpeaker && currentExtras >= sharedExtraCap) {
        const evictIdx = this._findLowestPriorityQueueIndex({ evictableOnly: true });
        const evictItem = evictIdx >= 0 ? this.speechQueue[evictIdx] : null;
        const ownIdx = this._findLowestPriorityQueueIndex({ speakerKey });
        const ownItem = ownIdx >= 0 ? this.speechQueue[ownIdx] : null;

        if (evictItem && effPriority >= evictItem._priority) {
          const [evicted] = this.speechQueue.splice(evictIdx, 1);
          this._abortJobFetches(evicted);
        } else if (ownItem && effPriority >= ownItem._priority) {
          // Upgrade this character's own queued message without disturbing higher-priority slots of other characters!
          const [evicted] = this.speechQueue.splice(ownIdx, 1);
          this._abortJobFetches(evicted);
        } else {
          // Shared extra queue and this speaker's own saved slot both hold strictly higher-priority voices!
          return false;
        }
      }
    }

    // PRELOAD audio IMMEDIATELY in parallel so when the leading sound reaches 0.30s remaining there is ZERO pause!
    const jobAbortCtrls = [];
    const audioPromises = offlineSync.canReachServer()
      ? segments.map((seg) =>
          this.fetchSegmentAudio(seg, { trackAbort: false, externalAbortList: jobAbortCtrls }).catch(() => null)
        )
      : null;

    const job = {
      _dedupKey: normFull,
      _textKey: normText,
      _queueTag: normTag,
      _speakerKey: speakerKey,
      _priority: effPriority,
      _pan: effPan,
      _sfxCue: sfxCue || '',
      _seq: ++this.queueSeq,
      _abortCtrls: jobAbortCtrls,
      charId,
      segments,
      audioPromises,
      onStatus,
      onItemStart,
      onDone
    };

    // NEVER cut off the currently playing voice! Keep only the 3 most important preloaded waiting voices,
    // and launch the highest-priority one 0.30s before the lead sound finishes!
    if (leadActive) {
      this.speechQueue.push(job);
      this.pruneQueueDuplicates();
      this._sortAndTrimQueue();
      // Update lead playback rate & re-sync its 0.30s dovetail timer immediately!
      this.syncLivePlaybackRate();
      return true;
    }

    this._playSegmentsEntry(job).catch(() => {});
    return true;
  }

  // Silently warm a line's neural audio in RAM (bufferCache) so Victory/Outcome speech plays at 0ms latency!
  prefetch(charId, rawText, { quotesOnly = true, emotionOverride = null, fast = true } = {}) {
    if (!this.enabled || !rawText || !offlineSync.canReachServer()) return false;
    try {
      const segments = this.buildSegments(charId, rawText, { quotesOnly, emotionOverride, fast });
      if (!segments.length) return false;
      segments.forEach((seg) => {
        this.fetchSegmentAudio(seg, { trackAbort: false }).catch(() => null);
      });
      return true;
    } catch {
      return false;
    }
  }

  async speak(
    charId,
    rawText,
    {
      force = false,
      quotesOnly = false,
      emotionOverride = null,
      fast = false,
      queueTag = '',
      priority = VOICE_PRIORITY.USER_DIRECT,
      pan = VOICE_PAN_RANGE.CENTER,
      sfxCue = 'center_story',
      allowAutoVary = false,
      charDef = null,
      onStatus = null,
      onDone = null,
      _prefetched = null
    } = {}
  ) {
    if (!this.enabled && !force) return false;
    const resolvedId = typeof charId === 'object' && charId !== null ? (charId.voiceCharId || charId.id || 'elena') : charId;
    const finalRawText = allowAutoVary ? freshenOverplayedSpeech(rawText, { charId: resolvedId, allowAutoVary: true }) : rawText;
    const segments = _prefetched?.segments || this.buildSegments(charDef || charId, finalRawText, { quotesOnly, emotionOverride, fast, charDef });
    if (segments.length === 0) return false;
    return this._enqueueOrPlay({ dedupKey: String(finalRawText || '').trim(), queueTag, priority, pan, sfxCue, charId: resolvedId, segments, onStatus, onDone });
  }

  // Consistent Multilingual Neural Voice Resolver for Velvet Dream Companion Chat (DE & EN!)
  // Always uses the SAME locked LIVE Edge-TTS voice & pitch for the same character across every mode & heat!
  resolveDreamVoiceProfile(charDef, lang = 'de', heat = 'sexy') {
    const id = String(charDef?.voiceCharId || charDef?.baseId || charDef?.id || 'elena').replace(/^evil_/, '');
    const base = this.resolveProfile(charDef || id);
    const isMale = (charDef?.gender || base?.gender || 'female') === 'male';
    const lockedPitch = base?.neuralPitch || (isMale ? '-3Hz' : '+0Hz');
    const rate = '+24%';

    if (lang === 'de') {
      // STRICT country-accurate German accents: DE -> de-DE ONLY, AT -> de-AT ONLY, CH -> de-CH ONLY!
      const cc = String(charDef?.countryCode || '').toUpperCase();
      const origTxt = `${charDef?.city || ''} ${charDef?.origin || ''}`.toLowerCase();
      const isAustria = cc === 'AT' || id.startsWith('at_') || /\b(austria|österreich|wien|vienna|salzburg|graz|innsbruck|linz|klagenfurt)\b/.test(origTxt);
      const isSwiss = cc === 'CH' || id.startsWith('ch_') || /\b(switzerland|schweiz|zürich|zurich|bern|basel|luzern|lucerne|st\.?\s*gallen|zug|liechtenstein)\b/.test(origTxt);
      const isGermany = cc === 'DE' || id.startsWith('de_') || id === 'freder' || /\b(germany|deutschland|berlin|münchen|munich|hamburg|köln|cologne|frankfurt|dresden|leipzig|stuttgart|düsseldorf|freiburg|bremen|nürnberg|heidelberg|sylt|hannover|bonn)\b/.test(origTxt);
      const pitchMatch = String(lockedPitch || '0').match(/[-+]?\d+/);
      const pitchNum = pitchMatch ? parseInt(pitchMatch[0], 10) : 0;
      // Non-DACH international characters speaking German use clean Standard German / Multilingual (NEVER random Swiss/Austrian!)
      const DE_FEMALE_DEEP = ['de-DE-TanjaNeural', 'en-US-AvaMultilingualNeural'];
      const DE_FEMALE_MID = ['de-DE-TanjaNeural', 'en-US-AvaMultilingualNeural'];
      const DE_FEMALE_BRIGHT = ['en-US-EmmaMultilingualNeural', 'de-DE-TanjaNeural'];
      const DE_MALE_DEEP = ['de-DE-ChristophNeural', 'en-US-AndrewMultilingualNeural'];
      const DE_MALE_BRIGHT = ['de-DE-ChristophNeural', 'en-US-BrianMultilingualNeural'];
      let chosen;
      if (isAustria) {
        chosen = isMale ? 'de-AT-JonasNeural' : 'de-AT-IngridNeural';
      } else if (isSwiss) {
        chosen = isMale ? 'de-CH-JanNeural' : 'de-CH-LeniNeural';
      } else if (isGermany) {
        chosen = isMale ? 'de-DE-ChristophNeural' : 'de-DE-TanjaNeural';
      } else if (id === 'cls_von_doom' || id === 'mv_doom_f') {
        chosen = 'de-DE-TanjaNeural';
      } else if (base?.neuralVoice && /MultilingualNeural|^de-DE-/i.test(base.neuralVoice)) {
        chosen = base.neuralVoice;
      } else {
        let hash = 0;
        for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
        const pool = isMale
          ? pitchNum <= -2
            ? DE_MALE_DEEP
            : DE_MALE_BRIGHT
          : pitchNum <= -3
          ? DE_FEMALE_DEEP
          : pitchNum >= 2
          ? DE_FEMALE_BRIGHT
          : DE_FEMALE_MID;
        chosen = pool[hash % pool.length];
      }
      return {
        dialectLabel: base ? `${base.dialectLabel} (DE)` : 'Velvet Deutsch',
        neuralVoice: chosen,
        neuralRate: rate,
        neuralPitch: lockedPitch,
        bassBoost: isMale ? 3.0 : 2.2,
        sapiVoice: isMale ? 'David' : 'Zira',
        sapiRate: 2,
        gender: isMale ? 'male' : 'female'
      };
    }

    return {
      ...base,
      neuralRate: rate,
      neuralPitch: lockedPitch,
      bassBoost: isMale ? 2.8 : 2.0
    };
  }

  // Speak a Velvet Dream message aloud (NEVER cuts off currently playing voice — queues seamlessly!)
  async speakDream(charDef, rawText, { lang = 'de', voiceMode = 'character', heat = 'sexy', force = true, onStatus = null } = {}) {
    if (!rawText) return false;
    if (!this.enabled && !force) return false;

    const effectiveLang = detectSpokenTextLanguage(rawText, lang);
    const charId = charDef?.id || 'elena';
    const charProfile = ensureVoiceMatchesTextLanguage(this.resolveDreamVoiceProfile(charDef, effectiveLang, heat), rawText, charDef, effectiveLang);
    const narratorProfile = effectiveLang === 'de'
      ? {
          dialectLabel: 'Velvet Erzähler',
          neuralVoice: 'de-DE-ChristophNeural',
          neuralRate: '+24%',
          neuralPitch: '-6Hz',
          bassBoost: 3.4,
          sapiVoice: 'David',
          sapiRate: 4,
          gender: 'male'
        }
      : NARRATOR_PROFILE;

    const cleanRaw = String(rawText)
      .replace(/[„”«»]/g, '"')
      .replace(/[—–…]/g, ', ')
      .replace(/\.{2,}/g, ', ');

    const segments = [];
    const speechLang = effectiveLang === 'de' ? 'de-DE' : 'en-US';

    const dreamCharEmo = detectSpeechEmotion(cleanRaw, { heat, role: 'character' });
    const dreamNarrEmo = detectSpeechEmotion(cleanRaw, { heat, role: 'narrator' });
    const exprCharProfile = applyEmotionToProfile(charProfile, dreamCharEmo);
    const exprNarrProfile = applyEmotionToProfile(narratorProfile, dreamNarrEmo);

    if (voiceMode === 'character') {
      const quotes = [];
      const qRe = /"([^"]+)"/g;
      let qm;
      while ((qm = qRe.exec(cleanRaw)) !== null) {
        const q = (qm[1] || '').trim();
        if (q) quotes.push(q);
      }
      const spoken = quotes.length > 0
        ? quotes.join(', ')
        : cleanRaw.replace(/\*[^*]+\*/g, '').replace(/\s+/g, ' ').trim();
      if (spoken) {
        segments.push({ role: 'character', charId, text: spoken, emotion: dreamCharEmo, profile: exprCharProfile, lang: speechLang, _cueMusic: true });
      }
    } else {
      const tokenRe = /\*([^*]+)\*|"([^"]+)"/g;
      let last = 0;
      let tm;
      while ((tm = tokenRe.exec(cleanRaw)) !== null) {
        const plain = cleanRaw.slice(last, tm.index).trim();
        if (plain) segments.push({ role: 'character', charId, text: plain, emotion: dreamCharEmo, profile: exprCharProfile, lang: speechLang });
        if (tm[1] && tm[1].trim()) {
          segments.push({ role: 'narrator', charId, text: tm[1].trim(), emotion: dreamNarrEmo, profile: exprNarrProfile, lang: speechLang });
        } else if (tm[2] && tm[2].trim()) {
          const lineEmo = detectSpeechEmotion(tm[2], { contextText: cleanRaw, heat, role: 'character' });
          segments.push({ role: 'character', charId, text: tm[2].trim(), emotion: lineEmo, profile: applyEmotionToProfile(charProfile, lineEmo), lang: speechLang, _cueMusic: true });
        }
        last = tokenRe.lastIndex;
      }
      const tail = cleanRaw.slice(last).trim();
      if (tail) segments.push({ role: 'character', charId, text: tail, emotion: dreamCharEmo, profile: exprCharProfile, lang: speechLang });
    }

    if (segments.length === 0) {
      const stripped = cleanRaw.replace(/[*"]/g, '').trim();
      if (!stripped) return false;
      segments.push({ role: 'character', charId, text: stripped, emotion: dreamCharEmo, profile: exprCharProfile, lang: speechLang, _cueMusic: true });
    }

    return this._enqueueOrPlay({
      dedupKey: `dream|${charId}|${cleanRaw.trim()}`,
      priority: VOICE_PRIORITY.USER_DIRECT,
      sfxCue: 'dream_velvet',
      charId,
      segments,
      onStatus
    });
  }

  // Play multiple characters' Dream Chat replies back-to-back in their OWN distinct Neural Voices (non-interrupting!)
  async speakDreamSequence(items = [], { voiceMode = 'character', heat = 'sexy', force = true, onItemStart = null, onDone = null } = {}) {
    if (!Array.isArray(items) || items.length === 0) return false;
    if (!this.enabled && !force) return false;

    const allSegs = [];
    for (const item of items) {
      const charDef = item?.charDef;
      const rawText = item?.text;
      if (!charDef || !rawText) continue;
      const lang = detectSpokenTextLanguage(rawText, item.lang || 'de');
      const charId = charDef.id || 'elena';
      const charProfile = ensureVoiceMatchesTextLanguage(this.resolveDreamVoiceProfile(charDef, lang, heat), rawText, charDef, lang);
      const narratorProfile = lang === 'de'
        ? {
            dialectLabel: 'Velvet Erzähler',
            neuralVoice: 'de-DE-ChristophNeural',
            neuralRate: '+24%',
            neuralPitch: '-6Hz',
            bassBoost: 3.4,
            sapiVoice: 'David',
            sapiRate: 4,
            gender: 'male'
          }
        : NARRATOR_PROFILE;

      const cleanRaw = String(rawText)
        .replace(/[„”«»]/g, '"')
        .replace(/[—–…]/g, ', ')
        .replace(/\.{2,}/g, ', ');
      const speechLang = lang === 'de' ? 'de-DE' : 'en-US';
      const itemSegs = [];
      const itemCharEmo = detectSpeechEmotion(cleanRaw, { heat, role: 'character' });
      const itemNarrEmo = detectSpeechEmotion(cleanRaw, { heat, role: 'narrator' });
      const exprCharP = applyEmotionToProfile(charProfile, itemCharEmo);
      const exprNarrP = applyEmotionToProfile(narratorProfile, itemNarrEmo);

      if (voiceMode === 'character') {
        const quotes = [];
        const qRe = /"([^"]+)"/g;
        let qm;
        while ((qm = qRe.exec(cleanRaw)) !== null) {
          const q = (qm[1] || '').trim();
          if (q) quotes.push(q);
        }
        const spoken = quotes.length > 0
          ? quotes.join(', ')
          : cleanRaw.replace(/\*[^*]+\*/g, '').replace(/\s+/g, ' ').trim();
        if (spoken) {
          itemSegs.push({ role: 'character', charId, msgId: item.msgId, text: spoken, emotion: itemCharEmo, profile: exprCharP, lang: speechLang, _cueMusic: allSegs.length === 0 });
        }
      } else {
        const tokenRe = /\*([^*]+)\*|"([^"]+)"/g;
        let last = 0;
        let tm;
        while ((tm = tokenRe.exec(cleanRaw)) !== null) {
          const plain = cleanRaw.slice(last, tm.index).trim();
          if (plain) itemSegs.push({ role: 'character', charId, msgId: item.msgId, text: plain, emotion: itemCharEmo, profile: exprCharP, lang: speechLang });
          if (tm[1] && tm[1].trim()) {
            itemSegs.push({ role: 'narrator', charId, msgId: item.msgId, text: tm[1].trim(), emotion: itemNarrEmo, profile: exprNarrP, lang: speechLang });
          } else if (tm[2] && tm[2].trim()) {
            const lineEmo = detectSpeechEmotion(tm[2], { contextText: cleanRaw, heat, role: 'character' });
            itemSegs.push({ role: 'character', charId, msgId: item.msgId, text: tm[2].trim(), emotion: lineEmo, profile: applyEmotionToProfile(charProfile, lineEmo), lang: speechLang, _cueMusic: allSegs.length === 0 });
          }
          last = tokenRe.lastIndex;
        }
        const tail = cleanRaw.slice(last).trim();
        if (tail) itemSegs.push({ role: 'character', charId, msgId: item.msgId, text: tail, emotion: itemCharEmo, profile: exprCharP, lang: speechLang });
      }
      if (itemSegs.length === 0) {
        const stripped = cleanRaw.replace(/[*"]/g, '').trim();
        if (stripped) itemSegs.push({ role: 'character', charId, msgId: item.msgId, text: stripped, emotion: itemCharEmo, profile: exprCharP, lang: speechLang });
      }
      allSegs.push(...itemSegs);
    }

    if (allSegs.length === 0) return false;
    return this._enqueueOrPlay({
      dedupKey: `dreamseq|${allSegs.map((s) => `${s.charId}:${s.text.slice(0, 24)}`).join('|')}`,
      priority: VOICE_PRIORITY.USER_DIRECT,
      sfxCue: 'dream_velvet',
      charId: allSegs[0].charId,
      segments: allSegs,
      onItemStart,
      onDone
    });
  }
}

export const voice = new CharacterVoiceEngine();
if (typeof window !== 'undefined') {
  // Proactively unlock WebAudio on first user gesture so AI Ally neural voice ALWAYS autoplays!
  const unlockVoiceAudio = () => {
    try { voice.ensureAudioCtx(); } catch {}
  };
  window.addEventListener('pointerdown', unlockVoiceAudio, { passive: true, capture: true });
  window.addEventListener('keydown', unlockVoiceAudio, { passive: true, capture: true });
  window.addEventListener('touchstart', unlockVoiceAudio, { passive: true, capture: true });
  window.addEventListener('pagehide', () => {
    voice.stop({ clearQueue: true, explicitUserStop: true });
    voice.bufferCache.clear();
    voice.bufferCacheBytes = 0;
    try { voice.audioCtx?.close?.(); } catch {}
    voice.audioCtx = null;
  });
}
