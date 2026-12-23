// Velvet & Spotlight — 🌍📊 RESEARCH-BACKED REGIONAL MATCHMAKING ENGINE
// Uses real-world player-base country demographics per game (CS2, SC2/WC3, Mobile Legends,
// Hearthstone, Magic: The Gathering, Slay the Spire, PvZ, Nintendo/Bomberman/Capcom, Wordle, etc.)
// to weight BOTH opponent matchmaking AND Random AI Ally rolls authentically!
//
// Two-Stage Country-First Sampling:
//   1. Resolves every character's canonical ISO-2 country code (RU, KR, PH, ID, MY, VN, TH, MM, SG, KH, ...).
//   2. Selects a target country using the game's researched regional share (with a small global wildcard share),
//      then picks a character from that country — so regional density matches real-world lobbies!

export const COUNTRY_META = {
  RU: { code: 'RU', name: 'Russia', flag: '🇷🇺', region: 'CIS / Eastern Europe' },
  KR: { code: 'KR', name: 'South Korea', flag: '🇰🇷', region: 'East Asia' },
  PH: { code: 'PH', name: 'Philippines', flag: '🇵🇭', region: 'Southeast Asia' },
  ID: { code: 'ID', name: 'Indonesia', flag: '🇮🇩', region: 'Southeast Asia' },
  MY: { code: 'MY', name: 'Malaysia', flag: '🇲🇾', region: 'Southeast Asia' },
  VN: { code: 'VN', name: 'Vietnam', flag: '🇻🇳', region: 'Southeast Asia' },
  TH: { code: 'TH', name: 'Thailand', flag: '🇹🇭', region: 'Southeast Asia' },
  MM: { code: 'MM', name: 'Myanmar', flag: '🇲🇲', region: 'Southeast Asia' },
  SG: { code: 'SG', name: 'Singapore', flag: '🇸🇬', region: 'Southeast Asia' },
  KH: { code: 'KH', name: 'Cambodia', flag: '🇰🇭', region: 'Southeast Asia' },
  LA: { code: 'LA', name: 'Laos', flag: '🇱🇦', region: 'Southeast Asia' },
  CN: { code: 'CN', name: 'China', flag: '🇨🇳', region: 'East Asia' },
  TW: { code: 'TW', name: 'Taiwan', flag: '🇹🇼', region: 'East Asia' },
  JP: { code: 'JP', name: 'Japan', flag: '🇯🇵', region: 'East Asia' },
  MN: { code: 'MN', name: 'Mongolia', flag: '🇲🇳', region: 'East Asia' },
  KZ: { code: 'KZ', name: 'Kazakhstan', flag: '🇰🇿', region: 'Central Asia / CIS' },
  IN: { code: 'IN', name: 'India', flag: '🇮🇳', region: 'South Asia' },
  LK: { code: 'LK', name: 'Sri Lanka', flag: '🇱🇰', region: 'South Asia' },
  NP: { code: 'NP', name: 'Nepal', flag: '🇳🇵', region: 'South Asia' },
  PL: { code: 'PL', name: 'Poland', flag: '🇵🇱', region: 'Europe' },
  DE: { code: 'DE', name: 'Germany', flag: '🇩🇪', region: 'Europe' },
  AT: { code: 'AT', name: 'Austria', flag: '🇦🇹', region: 'Europe' },
  CH: { code: 'CH', name: 'Switzerland', flag: '🇨🇭', region: 'Europe' },
  FR: { code: 'FR', name: 'France', flag: '🇫🇷', region: 'Europe' },
  SE: { code: 'SE', name: 'Sweden', flag: '🇸🇪', region: 'Europe' },
  GB: { code: 'GB', name: 'United Kingdom', flag: '🇬🇧', region: 'Europe' },
  ES: { code: 'ES', name: 'Spain', flag: '🇪🇸', region: 'Europe' },
  IT: { code: 'IT', name: 'Italy', flag: '🇮🇹', region: 'Europe' },
  NL: { code: 'NL', name: 'Netherlands', flag: '🇳🇱', region: 'Europe' },
  PT: { code: 'PT', name: 'Portugal', flag: '🇵🇹', region: 'Europe' },
  CA: { code: 'CA', name: 'Canada', flag: '🇨🇦', region: 'North America' },
  AU: { code: 'AU', name: 'Australia', flag: '🇦🇺', region: 'Oceania' },
  US: { code: 'US', name: 'United States', flag: '🇺🇸', region: 'North America' },
  MX: { code: 'MX', name: 'Mexico', flag: '🇲🇽', region: 'Latin America' },
  BR: { code: 'BR', name: 'Brazil', flag: '🇧🇷', region: 'South America' },
  AR: { code: 'AR', name: 'Argentina', flag: '🇦🇷', region: 'South America' },
  CO: { code: 'CO', name: 'Colombia', flag: '🇨🇴', region: 'South America' },
  NZ: { code: 'NZ', name: 'New Zealand', flag: '🇳🇿', region: 'Oceania' },
  LB: { code: 'LB', name: 'Lebanon', flag: '🇱🇧', region: 'Middle East' },
  EG: { code: 'EG', name: 'Egypt', flag: '🇪🇬', region: 'MENA' },
  MA: { code: 'MA', name: 'Morocco', flag: '🇲🇦', region: 'Africa' },
  NG: { code: 'NG', name: 'Nigeria', flag: '🇳🇬', region: 'Africa' },
  GH: { code: 'GH', name: 'Ghana', flag: '🇬🇭', region: 'Africa' },
  KE: { code: 'KE', name: 'Kenya', flag: '🇰🇪', region: 'Africa' },
  ET: { code: 'ET', name: 'Ethiopia', flag: '🇪🇹', region: 'Africa' },
  ZA: { code: 'ZA', name: 'South Africa', flag: '🇿🇦', region: 'Africa' },
  SN: { code: 'SN', name: 'Senegal', flag: '🇸🇳', region: 'Africa' },
  CI: { code: 'CI', name: "Côte d'Ivoire", flag: '🇨🇮', region: 'Africa' },
  BW: { code: 'BW', name: 'Botswana', flag: '🇧🇼', region: 'Africa' },
  TZ: { code: 'TZ', name: 'Tanzania', flag: '🇹🇿', region: 'Africa' },
  RW: { code: 'RW', name: 'Rwanda', flag: '🇷🇼', region: 'Africa' },
  AO: { code: 'AO', name: 'Angola', flag: '🇦🇴', region: 'Africa' },
  UG: { code: 'UG', name: 'Uganda', flag: '🇺🇬', region: 'Africa' },
  CM: { code: 'CM', name: 'Cameroon', flag: '🇨🇲', region: 'Africa' },
  NA: { code: 'NA', name: 'Namibia', flag: '🇳🇦', region: 'Africa' }
};

const FLAG_TO_CODE = Object.fromEntries(Object.values(COUNTRY_META).map((c) => [c.flag, c.code]));

const ORIGIN_COUNTRY_MATCHERS = [
  [/\b(russia|moscow|petersburg|novosibirsk|sochi|kazan|yekaterinburg|vladivostok|siberia)\b/i, 'RU'],
  [/\b(south korea|korea|seoul|gangnam|hongdae|busan|incheon|daegu|jeju|suwon)\b/i, 'KR'],
  [/\b(philippines|manila|iloilo|cebu|davao|bacolod|makati|baguio|palawan)\b/i, 'PH'],
  [/\b(indonesia|jakarta|bandung|bali|ubud)\b/i, 'ID'],
  [/\b(malaysia|kuala lumpur|penang)\b/i, 'MY'],
  [/\b(vietnam|saigon|ho chi minh|hanoi)\b/i, 'VN'],
  [/\b(thailand|bangkok|chiang mai)\b/i, 'TH'],
  [/\b(myanmar|yangon|burma)\b/i, 'MM'],
  [/\b(singapore|marina bay)\b/i, 'SG'],
  [/\b(cambodia|phnom penh|siem reap)\b/i, 'KH'],
  [/\b(laos|luang prabang)\b/i, 'LA'],
  [/\b(china|shanghai|beijing)\b/i, 'CN'],
  [/\b(taiwan|taipei)\b/i, 'TW'],
  [/\b(japan|tokyo|akihabara|kabukicho|kyoto|osaka)\b/i, 'JP'],
  [/\b(mongolia|ulaanbaatar)\b/i, 'MN'],
  [/\b(kazakhstan|almaty)\b/i, 'KZ'],
  [/\b(india|mumbai)\b/i, 'IN'],
  [/\b(sri lanka|colombo)\b/i, 'LK'],
  [/\b(nepal|kathmandu)\b/i, 'NP'],
  [/\b(poland|warsaw)\b/i, 'PL'],
  [/\b(austria|österreich|wien|vienna|salzburg|graz|innsbruck|linz|klagenfurt)\b/i, 'AT'],
  [/\b(switzerland|schweiz|zürich|zurich|bern|basel|luzern|lucerne|st\.?\s*gallen|zug)\b/i, 'CH'],
  [/\b(germany|berlin|munich|münchen|hamburg|cologne|köln|frankfurt|dresden|leipzig|stuttgart|düsseldorf|freiburg|bremen|nuremberg|nürnberg|heidelberg|sylt|hannover|bonn)\b/i, 'DE'],
  [/\b(france|paris|lyon)\b/i, 'FR'],
  [/\b(sweden|stockholm)\b/i, 'SE'],
  [/\b(united kingdom|uk|london|camden|england|british)\b/i, 'GB'],
  [/\b(spain|madrid)\b/i, 'ES'],
  [/\b(united states|usa|new york|brooklyn|chicago|los angeles|american)\b/i, 'US'],
  [/\b(mexico|mexico city)\b/i, 'MX'],
  [/\b(brazil|rio|bahia|sao paulo)\b/i, 'BR'],
  [/\b(argentina|buenos aires)\b/i, 'AR'],
  [/\b(colombia|medell[ií]n)\b/i, 'CO'],
  [/\b(new zealand|auckland)\b/i, 'NZ'],
  [/\b(lebanon|beirut)\b/i, 'LB'],
  [/\b(egypt|cairo)\b/i, 'EG'],
  [/\b(morocco|marrakech)\b/i, 'MA'],
  [/\b(nigeria|lagos|abuja)\b/i, 'NG'],
  [/\b(ghana|accra)\b/i, 'GH'],
  [/\b(kenya|nairobi)\b/i, 'KE'],
  [/\b(ethiopia|addis)\b/i, 'ET'],
  [/\b(south africa|cape town)\b/i, 'ZA'],
  [/\b(senegal|dakar)\b/i, 'SN'],
  [/\b(c[oô]te d'ivoire|ivory coast|abidjan)\b/i, 'CI'],
  [/\b(botswana|gaborone)\b/i, 'BW'],
  [/\b(tanzania|zanzibar)\b/i, 'TZ'],
  [/\b(rwanda|kigali)\b/i, 'RW'],
  [/\b(angola|luanda)\b/i, 'AO'],
  [/\b(uganda|kampala)\b/i, 'UG'],
  [/\b(cameroon|douala)\b/i, 'CM'],
  [/\b(namibia|windhoek)\b/i, 'NA']
];

export function resolveCharacterCountryCode(charObj) {
  if (!charObj) return 'GLOBAL';
  if (charObj.countryCode && /^[A-Z]{2}$/.test(String(charObj.countryCode).toUpperCase())) {
    return String(charObj.countryCode).toUpperCase();
  }
  if (charObj.flag && FLAG_TO_CODE[charObj.flag]) return FLAG_TO_CODE[charObj.flag];
  const orig = `${charObj.origin || ''} ${charObj.country || ''}`;
  for (const [rx, code] of ORIGIN_COUNTRY_MATCHERS) {
    if (rx.test(orig)) return code;
  }
  return 'GLOBAL';
}

// =========================================================================
// RESEARCH-BACKED PER-GAME COUNTRY WEIGHT TABLES
// Weights represent relative target probability across countries in that game's real-world
// competitive & casual player base (with '_WILD' ensuring occasional global variety!).
// =========================================================================
const GAME_REGIONAL_PROFILES = {
  // Counter-Strike (CS2 / CS 1.6): Russia #1 globally (~9-16% global, huge EU/CIS lobby share),
  // followed by Poland, Brazil, Kazakhstan/CIS, Sweden, Germany, France, USA, UK.
  cs: {
    label: '🇷🇺 Russia · 🇵🇱 Poland · 🇧🇷 Brazil · 🇩🇪 Germany EU CS2 Pool',
    weights: { RU: 40, PL: 10, BR: 10, DE: 10, SE: 7, KZ: 6, FR: 5, US: 5, GB: 3, _WILD: 4 }
  },
  // StarCraft 2 & Warcraft 3: South Korea is the #1 RTS spiritual home & highest pro density;
  // China is #1 active WC3 volume; Europe (Germany, France, Poland, Sweden, Russia) & USA follow!
  rts: {
    label: '🇰🇷 South Korea · 🇨🇳 China · 🇪🇺 Europe · 🇷🇺 RTS Pool',
    weights: { KR: 46, CN: 13, RU: 8, FR: 6, PL: 6, DE: 5, SE: 5, US: 5, TW: 3, _WILD: 3 }
  },
  // Mobile Legends: Bang Bang (MLBB): Southeast Asia is the absolute global epicenter (~85%+):
  // Philippines (M-Series Champions) & Indonesia (largest MAU) lead, followed by Malaysia, Myanmar,
  // Singapore, Cambodia, Thailand, Vietnam, Laos, plus Brazil!
  moba: {
    label: '🇵🇭 Philippines · 🇮🇩 Indonesia · 🇲🇾🇲🇲🇸🇬 Southeast Asia MLBB Pool',
    weights: { PH: 34, ID: 26, MY: 9, MM: 7, SG: 6, KH: 5, TH: 4, VN: 4, LA: 2, BR: 2, _WILD: 1 }
  },
  // Hearthstone: China (#1 massive ladder), USA, South Korea, Europe (Germany, France, Poland, RU, UK), Taiwan!
  hearthstone: {
    label: '🇨🇳 China · 🇺🇸 USA · 🇰🇷 Korea · 🇪🇺 Hearthstone Pool',
    weights: { CN: 24, US: 20, KR: 15, RU: 9, FR: 7, PL: 6, GB: 5, DE: 4, TW: 4, BR: 3, _WILD: 3 }
  },
  // Magic: The Gathering Arena: USA (#1 tabletop/digital), Japan (#2 huge TCG culture),
  // Europe (Germany, UK, France, Spain), Brazil, South Korea!
  magic: {
    label: '🇺🇸 USA · 🇯🇵 Japan · 🇪🇺 Europe · 🇧🇷 MTG Pool',
    weights: { US: 30, JP: 20, FR: 9, GB: 9, DE: 7, ES: 6, BR: 7, KR: 5, TW: 3, _WILD: 4 }
  },
  // Slay the Spire: China (~35-40% Steam share), USA (~22%), Europe (UK, DE, FR, SE), Japan & Korea!
  spire: {
    label: '🇨🇳 China · 🇺🇸 USA · 🇯🇵🇰🇷 East Asia · 🇪🇺 Spire Pool',
    weights: { CN: 26, US: 24, JP: 12, KR: 10, GB: 7, FR: 6, DE: 5, SE: 4, _WILD: 6 }
  },
  // Plants vs. Zombies: China (~28%), USA (~21%), Latin America (Brazil, Mexico, Argentina, Colombia), SEA!
  pvz: {
    label: '🇨🇳 China · 🇺🇸 USA · 🇧🇷🇲🇽 LatAm · 🇵🇭 PvZ Pool',
    weights: { CN: 22, US: 20, BR: 14, MX: 10, AR: 7, CO: 6, PH: 8, ID: 6, _WILD: 7 }
  },
  // Nintendo / Arcade / Fighting / Bomberman / Mario Kart / Mario Maker / MvC2 / Tetris:
  // Japan (#1 cultural epicenter), USA, France, UK, Brazil, Mexico, South Korea!
  arcade_jp_west: {
    label: '🇯🇵 Japan · 🇺🇸 USA · 🇫🇷🇬🇧 Europe · 🇰🇷 Arcade Pool',
    weights: { JP: 30, US: 24, FR: 10, GB: 8, KR: 8, BR: 7, MX: 6, _WILD: 7 }
  },
  // Wordle / English Word & Quiz games: USA, UK, Philippines, Singapore, NZ, India, Nigeria!
  wordle: {
    label: '🇺🇸🇬🇧🇵🇭🇸🇬🇳🇿 Global English Wordle Pool',
    weights: { US: 26, GB: 18, PH: 16, SG: 10, NZ: 8, IN: 8, NG: 6, ZA: 4, _WILD: 4 }
  },
  // Filipino / Ilonggo Culture & Merienda games
  filipino: {
    label: '🇵🇭 Philippines & 🌏 Southeast Asia Pool',
    weights: { PH: 56, ID: 12, MY: 8, SG: 8, TH: 6, VN: 5, _WILD: 5 }
  },
  // FIFA / Football: Brazil, Germany, France, Spain, England, Argentina, Japan, South Korea, Nigeria, Senegal, Morocco!
  fifa_football: {
    label: '🇧🇷🇩🇪🇫🇷🇪🇸🇬🇧🇦🇷 Global Football Champions Pool',
    weights: { BR: 16, DE: 15, FR: 13, ES: 12, GB: 12, AR: 10, JP: 6, KR: 5, NG: 4, MA: 4, _WILD: 3 }
  },
  // Gran Turismo: Japan, Germany, UK, France, USA, Spain, Brazil!
  gran_turismo: {
    label: '🇯🇵🇩🇪🇬🇧🇫🇷🇺🇸 Gran Turismo Motorsport Pool',
    weights: { JP: 28, DE: 22, GB: 14, FR: 11, US: 10, ES: 7, BR: 5, _WILD: 3 }
  },
  // Formula 1: UK, Germany, France, Spain, Japan, Brazil, Mexico, Australia/NZ!
  formula_one: {
    label: '🇬🇧🇩🇪🇫🇷🇪🇸🇯🇵🇧🇷 Formula 1 World GP Pool',
    weights: { GB: 22, DE: 18, FR: 14, ES: 12, JP: 10, BR: 9, MX: 7, NZ: 4, _WILD: 4 }
  },
  // Rocket League: France, USA, UK, Germany, Brazil, Saudi/MENA, Spain, Japan!
  rocket_league: {
    label: '🇫🇷🇺🇸🇬🇧🇩🇪🇧🇷🇸🇦 Rocket League RLCS Global Pool',
    weights: { FR: 22, US: 20, GB: 14, DE: 12, BR: 10, SA: 8, ES: 6, JP: 4, _WILD: 4 }
  },
  // Trackmania: France (Nadeo home!), Germany, UK, Sweden, Poland, Netherlands, USA!
  trackmania: {
    label: '🇫🇷🇩🇪🇬🇧🇸🇪🇵🇱🇳🇱 Trackmania Nations Cup Pool',
    weights: { FR: 28, DE: 22, GB: 12, SE: 10, PL: 9, NL: 8, US: 7, _WILD: 4 }
  },
  // NBA Hangtime / Basketball: USA (#1 NBA epicenter!), Philippines (#1 passionate NBA fan nation!), Canada, France, Germany, Spain, Australia, Japan, China!
  basketball_nba: {
    label: '🇺🇸 USA · 🇵🇭 Philippines · 🇨🇦🇫🇷🇩🇪🇪🇸 Global NBA Legends Pool',
    weights: { US: 34, PH: 18, CA: 10, FR: 8, DE: 8, ES: 6, AU: 5, JP: 4, CN: 4, _WILD: 3 }
  },
  // Global Music / Stage / Default balanced worldwide mix
  global_stage: {
    label: '🌍 Global Velvet All-Stars Pool',
    weights: { US: 10, KR: 10, PH: 10, RU: 10, JP: 9, FR: 8, BR: 7, ID: 6, NG: 6, GB: 6, _WILD: 18 }
  }
};

export function getRegionalProfileForGame(gameId = '') {
  const g = String(gameId || '').toLowerCase();
  if (/dust2|counter|cs2|cs16|fps|ambush/.test(g)) return GAME_REGIONAL_PROFILES.cs;
  if (/zerg|starcraft|sc2|wc3|warcraft|rts/.test(g)) return GAME_REGIONAL_PROFILES.rts;
  if (/moba|legends|mlbb/.test(g)) return GAME_REGIONAL_PROFILES.moba;
  if (/hearthstone|hs2v2/.test(g)) return GAME_REGIONAL_PROFILES.hearthstone;
  if (/magic|mtg/.test(g)) return GAME_REGIONAL_PROFILES.magic;
  if (/spire/.test(g)) return GAME_REGIONAL_PROFILES.spire;
  if (/vase|pvz|zombie/.test(g)) return GAME_REGIONAL_PROFILES.pvz;
  if (/wordle|boggle|rhyme|hashtag/.test(g)) return GAME_REGIONAL_PROFILES.wordle;
  if (/fifa|soccer|football/.test(g)) return GAME_REGIONAL_PROFILES.fifa_football;
  if (/arcade_gt_3d|gran_turismo/.test(g)) return GAME_REGIONAL_PROFILES.gran_turismo;
  if (/arcade_f1_3d|formula/.test(g)) return GAME_REGIONAL_PROFILES.formula_one;
  if (/rocket_league|rocketleague/.test(g)) return GAME_REGIONAL_PROFILES.rocket_league;
  if (/nba_hangtime|basketball/.test(g)) return GAME_REGIONAL_PROFILES.basketball_nba;
  if (/trackmania/.test(g)) return GAME_REGIONAL_PROFILES.trackmania;
  if (/ilonggo|merienda/.test(g)) return GAME_REGIONAL_PROFILES.filipino;
  if (/bomber|mario|kart|skate|mvc2|contra|tetris|puzzle|pacman|tennis|paperio|vampire|hangtime|jewel|jumprun/.test(g)) {
    return GAME_REGIONAL_PROFILES.arcade_jp_west;
  }
  return GAME_REGIONAL_PROFILES.global_stage;
}

/**
 * Pick `count` distinct characters from `candidates` using Two-Stage Country-First Sampling
 * weighted by the real-world country player base of `gameId`.
 */
export function pickRegionWeightedCharacters(candidates = [], gameId = '', {
  count = 1,
  excludeIds = [],
  preferRealCountryCast = true,
  rng = Math.random
} = {}) {
  const excluded = new Set((excludeIds || []).filter(Boolean));
  const eligible = (candidates || []).filter((c) => {
    if (!c || !c.id || excluded.has(c.id)) return false;
    if (c.id === 'freder') return false;
    if (
      preferRealCountryCast &&
      (c.isEvilTwin ||
        c.isClassHero ||
        c.isGameArchetype ||
        /^(cls_|hero_|moba_|mlbb_|rts_|mtg_|hs_)/.test(String(c.id)))
    ) {
      return false;
    }
    return true;
  });
  const basePool = eligible.length >= count ? eligible : (candidates || []).filter((c) => c && c.id && !excluded.has(c.id));
  if (!basePool.length) return [];

  const profile = getRegionalProfileForGame(gameId);
  const weights = profile?.weights || GAME_REGIONAL_PROFILES.global_stage.weights;

  const picked = [];
  const usedIds = new Set(excluded);

  for (let n = 0; n < count; n++) {
    const remaining = basePool.filter((c) => !usedIds.has(c.id));
    if (!remaining.length) break;

    // Group remaining characters by ISO-2 country code
    const byCountry = new Map();
    const wildPool = [];
    for (const c of remaining) {
      const code = resolveCharacterCountryCode(c);
      if (weights[code] > 0) {
        if (!byCountry.has(code)) byCountry.set(code, []);
        byCountry.get(code).push(c);
      } else {
        wildPool.push(c);
      }
    }

    // Build weighted buckets (only countries that actually have remaining characters!)
    const buckets = [];
    let totalW = 0;
    for (const [code, list] of byCountry.entries()) {
      const w = Number(weights[code]) || 0;
      if (w > 0 && list.length > 0) {
        buckets.push({ code, weight: w, list });
        totalW += w;
      }
    }
    const wildW = Number(weights._WILD) || 0;
    if (wildW > 0 && wildPool.length > 0) {
      buckets.push({ code: '_WILD', weight: wildW, list: wildPool });
      totalW += wildW;
    }

    let chosen = null;
    if (buckets.length > 0 && totalW > 0) {
      let roll = rng() * totalW;
      let hitBucket = buckets[buckets.length - 1];
      for (const b of buckets) {
        roll -= b.weight;
        if (roll <= 0) {
          hitBucket = b;
          break;
        }
      }
      chosen = hitBucket.list[Math.floor(rng() * hitBucket.list.length)] || hitBucket.list[0];
    } else {
      chosen = remaining[Math.floor(rng() * remaining.length)] || remaining[0];
    }

    if (chosen) {
      picked.push(chosen);
      usedIds.add(chosen.id);
    }
  }

  return picked;
}
