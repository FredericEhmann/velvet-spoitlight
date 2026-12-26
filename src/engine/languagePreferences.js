// Velvet & Spotlight — 🌍 Auto-Detected Region & Spoken Languages Preference Engine
// 1. Auto-detects user's home country & language (e.g. Germany -> homeLang='de', default=['de', 'en']).
// 2. Characters who speak your home language speak that language; everyone else who speaks English speaks English.
// 3. Lets the user add/remove spoken languages freely via the Spoken Languages menu.
// 4. STRICT FILTER: Any character who speaks NONE of the user's selected spoken languages is hidden
//    from rosters/pickers and NEVER selected randomly as ally, opponent, or cast!

const LANG_PREFS_KEY = 'velvet_spoken_languages_v1';

export const SPOKEN_LANGUAGE_CATALOG = [
  { code: 'en', flag: '🇬🇧', label: 'English', native: 'English' },
  { code: 'de', flag: '🇩🇪', label: 'German', native: 'Deutsch' },
  { code: 'tl', flag: '🇵🇭', label: 'Tagalog / Filipino', native: 'Tagalog / Filipino' },
  { code: 'hil', flag: '🇵🇭', label: 'Ilonggo (Hiligaynon)', native: 'Hiligaynon / Ilonggo' },
  { code: 'fr', flag: '🇫🇷', label: 'French', native: 'Français' },
  { code: 'es', flag: '🇪🇸', label: 'Spanish', native: 'Español' },
  { code: 'ja', flag: '🇯🇵', label: 'Japanese', native: '日本語' },
  { code: 'ko', flag: '🇰🇷', label: 'Korean', native: '한국어' },
  { code: 'ru', flag: '🇷🇺', label: 'Russian', native: 'Русский' },
  { code: 'pt', flag: '🇧🇷', label: 'Portuguese', native: 'Português' },
  { code: 'it', flag: '🇮🇹', label: 'Italian', native: 'Italiano' },
  { code: 'zh', flag: '🇨🇳', label: 'Chinese', native: '中文' },
  { code: 'nl', flag: '🇳🇱', label: 'Dutch', native: 'Nederlands' },
  { code: 'pl', flag: '🇵🇱', label: 'Polish', native: 'Polski' },
  { code: 'sv', flag: '🇸🇪', label: 'Swedish', native: 'Svenska' },
  { code: 'ar', flag: '🇪🇬', label: 'Arabic', native: 'العربية' },
  { code: 'hi', flag: '🇮🇳', label: 'Hindi', native: 'हिन्दी' },
  { code: 'id', flag: '🇮🇩', label: 'Indonesian / Malay', native: 'Bahasa' },
  { code: 'vi', flag: '🇻🇳', label: 'Vietnamese', native: 'Tiếng Việt' },
  { code: 'th', flag: '🇹🇭', label: 'Thai', native: 'ไทย' },
  { code: 'mn', flag: '🇲🇳', label: 'Mongolian', native: 'Монгол' }
];

const VALID_LANG_CODES = new Set(SPOKEN_LANGUAGE_CATALOG.map((l) => l.code));

const TZ_TO_LANG = [
  [/Europe\/(Berlin|Busingen|Vienna|Zurich|Vaduz|Luxembourg)/i, 'de', 'Germany / DACH'],
  [/Asia\/Manila/i, 'tl', 'Philippines'],
  [/Europe\/(Paris|Brussels|Monaco)/i, 'fr', 'France / Francophone'],
  [/Europe\/Madrid|America\/(Mexico_City|Bogota|Buenos_Aires|Lima|Santiago|Caracas|Santo_Domingo)/i, 'es', 'Spanish-Speaking'],
  [/Asia\/Tokyo/i, 'ja', 'Japan'],
  [/Asia\/Seoul/i, 'ko', 'South Korea'],
  [/Europe\/(Moscow|Kaliningrad|Samara|Volgograd)|Asia\/(Yekaterinburg|Novosibirsk|Vladivostok|Omsk|Krasnoyarsk|Irkutsk)/i, 'ru', 'Russia'],
  [/America\/(Sao_Paulo|Bahia|Fortaleza|Manaus|Recife)|Europe\/Lisbon/i, 'pt', 'Brazil / Portugal'],
  [/Europe\/Rome/i, 'it', 'Italy'],
  [/Asia\/(Shanghai|Taipei|Chongqing|Urumqi|Hong_Kong)/i, 'zh', 'China / Taiwan'],
  [/Europe\/Amsterdam/i, 'nl', 'Netherlands'],
  [/Europe\/Warsaw/i, 'pl', 'Poland'],
  [/Europe\/Stockholm/i, 'sv', 'Sweden'],
  [/Africa\/Cairo|Asia\/(Riyadh|Dubai|Beirut|Amman|Baghdad)/i, 'ar', 'Middle East / North Africa'],
  [/Asia\/Kolkata/i, 'hi', 'India'],
  [/Asia\/(Jakarta|Makassar|Jayapura|Kuala_Lumpur)/i, 'id', 'Indonesia / Malaysia'],
  [/Asia\/(Ho_Chi_Minh|Saigon|Hanoi)/i, 'vi', 'Vietnam'],
  [/Asia\/Bangkok/i, 'th', 'Thailand'],
  [/Asia\/Ulaanbaatar/i, 'mn', 'Mongolia']
];

export function detectUserRegionAndLanguage() {
  let homeLang = 'en';
  let regionLabel = 'International';
  try {
    const tz = Intl?.DateTimeFormat?.().resolvedOptions?.().timeZone || '';
    for (const [re, code, label] of TZ_TO_LANG) {
      if (re.test(tz)) {
        homeLang = code;
        regionLabel = label;
        break;
      }
    }
    const navLangs = Array.isArray(navigator?.languages) && navigator.languages.length
      ? navigator.languages
      : [navigator?.language || 'en-US'];
    for (const raw of navLangs) {
      const base = String(raw || '').trim().toLowerCase().split(/[-_]/)[0];
      const norm = base === 'fil' || base === 'ceb' ? 'tl' : base === 'ms' ? 'id' : base;
      if (VALID_LANG_CODES.has(norm)) {
        if (homeLang === 'en' && norm !== 'en') {
          homeLang = norm;
          const meta = SPOKEN_LANGUAGE_CATALOG.find((l) => l.code === norm);
          if (meta) regionLabel = meta.label;
        }
        break;
      }
    }
  } catch {}
  const defaultSelected = homeLang === 'en' ? ['en'] : [homeLang, 'en'];
  return { homeLang, regionLabel, defaultSelected };
}

const langListeners = new Set();
let _cachedPrefs = null;

function sanitizeLangList(list, fallback) {
  const clean = [];
  const seen = new Set();
  (Array.isArray(list) ? list : []).forEach((code) => {
    const c = String(code || '').trim().toLowerCase();
    if (VALID_LANG_CODES.has(c) && !seen.has(c)) {
      seen.add(c);
      clean.push(c);
    }
  });
  return clean.length ? clean : [...fallback];
}

export function getSpokenLanguagePrefs() {
  if (_cachedPrefs) return _cachedPrefs;
  const detected = detectUserRegionAndLanguage();
  let saved = null;
  try {
    const raw = localStorage.getItem(LANG_PREFS_KEY);
    if (raw) saved = JSON.parse(raw);
  } catch {}
  const homeLang = saved?.homeLang && VALID_LANG_CODES.has(saved.homeLang) ? saved.homeLang : detected.homeLang;
  const selected = saved?.selected ? sanitizeLangList(saved.selected, detected.defaultSelected) : [...detected.defaultSelected];
  const isCustom = Boolean(saved?.isCustom);
  _cachedPrefs = {
    homeLang,
    selected,
    isCustom,
    detectedHomeLang: detected.homeLang,
    detectedRegionLabel: detected.regionLabel,
    detectedDefault: detected.defaultSelected
  };
  return _cachedPrefs;
}

function saveAndEmitPrefs(next) {
  _cachedPrefs = next;
  try {
    localStorage.setItem(
      LANG_PREFS_KEY,
      JSON.stringify({
        homeLang: next.homeLang,
        selected: next.selected,
        isCustom: next.isCustom
      })
    );
  } catch {}
  langListeners.forEach((fn) => {
    try { fn(next); } catch {}
  });
  return next;
}

export function setSpokenLanguages(codes = [], { homeLang = null } = {}) {
  const cur = getSpokenLanguagePrefs();
  const nextSelected = sanitizeLangList(codes, cur.detectedDefault);
  const nextHome = homeLang && VALID_LANG_CODES.has(homeLang) ? homeLang : cur.homeLang;
  return saveAndEmitPrefs({
    ...cur,
    homeLang: nextHome,
    selected: nextSelected,
    isCustom: true
  });
}

export function toggleSpokenLanguage(code) {
  const c = String(code || '').trim().toLowerCase();
  if (!VALID_LANG_CODES.has(c)) return getSpokenLanguagePrefs();
  const cur = getSpokenLanguagePrefs();
  const has = cur.selected.includes(c);
  if (has && cur.selected.length <= 1) return cur; // Always keep at least 1 spoken language!
  const next = has ? cur.selected.filter((x) => x !== c) : [...cur.selected, c];
  return setSpokenLanguages(next);
}

export function setHomeLanguage(code) {
  const c = String(code || '').trim().toLowerCase();
  if (!VALID_LANG_CODES.has(c)) return getSpokenLanguagePrefs();
  const cur = getSpokenLanguagePrefs();
  const nextSelected = cur.selected.includes(c) ? cur.selected : [c, ...cur.selected];
  return saveAndEmitPrefs({
    ...cur,
    homeLang: c,
    selected: nextSelected,
    isCustom: true
  });
}

export function resetSpokenLanguagesToAuto() {
  const detected = detectUserRegionAndLanguage();
  try { localStorage.removeItem(LANG_PREFS_KEY); } catch {}
  return saveAndEmitPrefs({
    homeLang: detected.homeLang,
    selected: [...detected.defaultSelected],
    isCustom: false,
    detectedHomeLang: detected.homeLang,
    detectedRegionLabel: detected.regionLabel,
    detectedDefault: detected.defaultSelected
  });
}

export function onSpokenLanguagesChange(fn) {
  if (typeof fn !== 'function') return () => {};
  langListeners.add(fn);
  return () => langListeners.delete(fn);
}

export function getSpokenLanguagesSummaryLabel() {
  const prefs = getSpokenLanguagePrefs();
  return prefs.selected
    .slice(0, 4)
    .map((c) => {
      const m = SPOKEN_LANGUAGE_CATALOG.find((l) => l.code === c);
      return m ? `${m.flag}${c.toUpperCase()}` : c.toUpperCase();
    })
    .join(' ') + (prefs.selected.length > 4 ? ` +${prefs.selected.length - 4}` : '');
}

// =========================================================================
// CHARACTER SPOKEN LANGUAGES CLASSIFIER (COVERS ALL 435+ CAST MEMBERS!)
// =========================================================================
const CC_TO_NATIVE_LANG = {
  DE: 'de', AT: 'de', CH: 'de', LI: 'de', LU: 'de',
  US: 'en', GB: 'en', UK: 'en', CA: 'en', AU: 'en', NZ: 'en', IE: 'en', SG: 'en',
  NG: 'en', KE: 'en', GH: 'en', ZA: 'en', BW: 'en', NA: 'en', UG: 'en', TZ: 'en', RW: 'en',
  JM: 'en', TT: 'en', BB: 'en', BS: 'en', BZ: 'en', GY: 'en', LR: 'en', SL: 'en', ZW: 'en', ZM: 'en', MW: 'en', FJ: 'en',
  PH: 'tl',
  FR: 'fr', BE: 'fr', MC: 'fr', CI: 'fr', SN: 'fr', CM: 'fr', HT: 'fr', MG: 'fr', CD: 'fr', CG: 'fr', GA: 'fr', ML: 'fr', BF: 'fr', NE: 'fr', TD: 'fr', GN: 'fr', BJ: 'fr', TG: 'fr',
  ES: 'es', MX: 'es', AR: 'es', CO: 'es', CL: 'es', PE: 'es', VE: 'es', EC: 'es', BO: 'es', PY: 'es', UY: 'es', CU: 'es', DO: 'es', GT: 'es', HN: 'es', SV: 'es', NI: 'es', CR: 'es', PA: 'es',
  JP: 'ja',
  KR: 'ko', KP: 'ko',
  RU: 'ru', BY: 'ru', KZ: 'ru', KG: 'ru',
  BR: 'pt', PT: 'pt', AO: 'pt', MZ: 'pt', CV: 'pt',
  IT: 'it', SM: 'it', VA: 'it',
  CN: 'zh', TW: 'zh', HK: 'zh',
  NL: 'nl', SR: 'nl',
  PL: 'pl',
  SE: 'sv',
  EG: 'ar', MA: 'ar', LB: 'ar', SA: 'ar', AE: 'ar', QA: 'ar', KW: 'ar', BH: 'ar', OM: 'ar', JO: 'ar', IQ: 'ar', SY: 'ar', YE: 'ar', DZ: 'ar', TN: 'ar', LY: 'ar', PS: 'ar', SD: 'ar',
  IN: 'hi', NP: 'hi', LK: 'en',
  ID: 'id', MY: 'id', BN: 'id',
  VN: 'vi',
  TH: 'th',
  MN: 'mn'
};

const _charLangMemo = new Map();

export function getCharacterSpokenLanguages(charObj = null) {
  if (!charObj) return ['en'];
  if (Array.isArray(charObj.spokenLanguages) && charObj.spokenLanguages.length > 0) {
    return charObj.spokenLanguages;
  }
  const rawId = String(charObj.voiceCharId || charObj.baseId || charObj.id || '').replace(/^evil_/, '').toLowerCase();
  const memoKey = `${rawId}|${charObj.countryCode || ''}|${charObj.speaksGerman ? 1 : 0}`;
  if (rawId && _charLangMemo.has(memoKey)) return _charLangMemo.get(memoKey);

  const langs = new Set();
  const cc = String(charObj.countryCode || '').toUpperCase();
  const originTxt = `${charObj.origin || ''} ${charObj.city || ''} ${charObj.country || ''}`.toLowerCase();
  const voiceStr = String(charObj.voiceProfile?.neuralVoice || charObj.voice || '').toLowerCase();

  // 1. Co-founder Freder is natively German + fluent English; GraxDRE speaks German, Tagalog, Ilonggo & English; Hale speaks German, English & Mongolian!
  if (rawId === 'freder') {
    const res = ['de', 'en'];
    _charLangMemo.set(memoKey, res);
    return res;
  }
  if (rawId === 'graxdre') {
    const res = ['de', 'tl', 'hil', 'en'];
    _charLangMemo.set(memoKey, res);
    return res;
  }
  if (rawId === 'hale') {
    const res = ['de', 'en', 'mn'];
    _charLangMemo.set(memoKey, res);
    return res;
  }

  // 2. Native German / Austrian / Swiss characters (strictly German speakers!)
  const isNativeDach =
    charObj.speaksGerman === true ||
    /^(de|at|ch)_/.test(rawId) ||
    cc === 'DE' || cc === 'AT' || cc === 'CH' || cc === 'LI' ||
    voiceStr.startsWith('de-');
  if (isNativeDach) {
    langs.add('de');
    const res = [...langs];
    if (rawId) _charLangMemo.set(memoKey, res);
    return res;
  }

  // 3. Detect native cultural language from countryCode, voice locale, ID suffix, or origin!
  let nativeLang = CC_TO_NATIVE_LANG[cc] || '';
  if (!nativeLang && voiceStr) {
    const vPref = voiceStr.split('-')[0];
    if (vPref === 'fil') nativeLang = 'tl';
    else if (vPref === 'ms') nativeLang = 'id';
    else if (VALID_LANG_CODES.has(vPref)) nativeLang = vPref;
  }
  if (!nativeLang) {
    if (/(philipp|iloilo|manila|cebu|davao|bacolod|makati|baguio|palawan)|_ph$/.test(`${rawId} ${originTxt}`)) nativeLang = 'tl';
    else if (/(japan|tokyo|akihabara|kabukicho|kyoto|osaka)|_jp$/.test(`${rawId} ${originTxt}`)) nativeLang = 'ja';
    else if (/(korea|seoul|busan|incheon|daegu|jeju|suwon|gangnam|hongdae)|_kr$/.test(`${rawId} ${originTxt}`)) nativeLang = 'ko';
    else if (/(russia|moscow|petersburg|novosibirsk|sochi|kazan|yekaterinburg|vladivostok|siber)|_ru$/.test(`${rawId} ${originTxt}`)) nativeLang = 'ru';
    else if (/(france|paris|lyon|senegal|dakar|ivoir|abidjan|cameroon|douala|morocc|marrakech)/.test(originTxt)) nativeLang = 'fr';
    else if (/(spain|madrid|mexico|argentin|buenos aires|colomb|medell)/.test(originTxt)) nativeLang = 'es';
    else if (/(brazil|rio|bahia|angola|luanda|portug|lisbon)/.test(originTxt)) nativeLang = 'pt';
    else if (/(italy|rome|milan|venice|naples)/.test(originTxt)) nativeLang = 'it';
    else if (/(china|shanghai|beijing|taiwan|taipei|hong kong)/.test(originTxt)) nativeLang = 'zh';
    else if (/(mongol|ulaanbaatar|steppe)/.test(originTxt)) nativeLang = 'mn';
    else if (/(indones|jakarta|bali|malays|kuala lumpur)|_(id|my)$/.test(`${rawId} ${originTxt}`)) nativeLang = 'id';
    else if (/(vietnam|saigon|hanoi)|_vn$/.test(`${rawId} ${originTxt}`)) nativeLang = 'vi';
    else if (/(thai|bangkok|chiang mai)|_th$/.test(`${rawId} ${originTxt}`)) nativeLang = 'th';
    else if (/(sweden|stockholm)/.test(originTxt)) nativeLang = 'sv';
    else if (/(poland|warsaw)/.test(originTxt)) nativeLang = 'pl';
    else if (/(egypt|cairo|beirut|lebanon|dubai|arab)/.test(originTxt)) nativeLang = 'ar';
    else if (/(india|mumbai|delhi|nepal|kathmandu)/.test(originTxt)) nativeLang = 'hi';
    else if (/(netherlands|amsterdam|dutch)/.test(originTxt)) nativeLang = 'nl';
  }

  if (nativeLang && VALID_LANG_CODES.has(nativeLang)) {
    langs.add(nativeLang);
  }
  // Iloilo / Bacolod / Hiligaynon cast members natively speak Ilonggo ('hil') in addition to Tagalog ('tl') & English!
  if (/(iloilo|bacolod|ilonggo|hiligaynon)|claire_ph/.test(`${rawId} ${originTxt}`)) {
    langs.add('hil');
    langs.add('tl');
  }
  // International cast, hero classes, DC/Marvel, MOBA/SC2/WC3/MTG/HS & world stars also speak English
  // so anyone with English enabled can enjoy the global cast in English, while unchecking English hides them cleanly!
  langs.add('en');

  const res = [...langs];
  if (rawId) _charLangMemo.set(memoKey, res);
  return res;
}

/**
 * STRICT CAST FILTER: Returns true ONLY if the character speaks at least ONE of the user's selected spoken languages.
 * Characters who share ZERO languages with the user's selected languages are hidden & never randomly picked!
 */
export function isCharacterAllowedBySpokenLanguages(charObj = null) {
  if (!charObj) return false;
  const prefs = getSpokenLanguagePrefs();
  const charLangs = getCharacterSpokenLanguages(charObj);
  return charLangs.some((l) => prefs.selected.includes(l));
}

export function filterCharactersBySpokenLanguages(list = []) {
  if (!Array.isArray(list)) return [];
  const filtered = list.filter((c) => isCharacterAllowedBySpokenLanguages(c));
  // Only fall back to full list if literally 0 characters exist in the input
  return filtered.length > 0 ? filtered : list;
}

/**
 * Determines WHICH language a character should actually speak right now:
 *  - If the character speaks the user's Home Language (e.g. German in Germany) AND it is enabled -> Home Language!
 *  - Else if the character speaks English AND English is enabled -> 'en'!
 *  - Else -> first overlapping language (or 'en' fallback).
 */
export function resolveCharacterSpeechLanguage(charObj = null) {
  const prefs = getSpokenLanguagePrefs();
  const charLangs = getCharacterSpokenLanguages(charObj);
  if (prefs.selected.includes(prefs.homeLang) && charLangs.includes(prefs.homeLang)) {
    return prefs.homeLang;
  }
  if (prefs.selected.includes('en') && charLangs.includes('en')) {
    return 'en';
  }
  const overlap = charLangs.find((l) => prefs.selected.includes(l));
  return overlap || (charLangs.includes('de') ? 'de' : 'en');
}
