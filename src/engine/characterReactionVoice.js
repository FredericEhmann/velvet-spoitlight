// Velvet & Spotlight — Per-Character Personality, Accent, Dynamic/Kink & Live-Mood Reaction Engine
// Generates bespoke, emotionally expressive lines for EVERY character in the game (AI Allies & Opponents!)
// based on:
//   1. Native cultural accent / dialect & endearments (Filipino/Ilonggo, Mongolian, Ethiopian, French,
//      Japanese, Korean, Nigerian, Kenyan, Spanish, Brazilian, German, British, Brooklyn Harlequin, etc.)
//   2. True character dynamic & fetishes (Submissive/Devotional, Cosplay Obedient, Glasses Scholar,
//      Harley/Yandere Psycho Chaos, Velvet Dominant, Evil Mirror Twin, Playful Romantic Switch)
//   3. Real-time game state & full emotional spectrum (ecstatic, worshipful, playful, nervous, scared,
//      frustrated, jealous/furious, stern, comeback-shocked, tender/sad on defeat, super-flirty on win!)

import { selectWithAutoVariance } from './dynamicVoiceGenerator.js';
import { isFlirtAllowedForCharacter } from './partyManager.js';
import { getSpokenLanguagePrefs } from './languagePreferences.js';
import {
  generateGermanAllyReaction,
  generateGermanCoachTip,
  generateGermanInteractionVoiceLine,
  generateGermanOpponentReaction,
  generateGermanTacticalCallout,
  isGermanSpeaker
} from './germanVoiceLines.js';
import {
  buildGameFittedAllyReaction,
  buildGameFittedOpponentReaction,
  EXTRA_GAME_COACH_TIPS,
  EXTRA_GAME_TACTICAL_CALLOUTS
} from './gameVoiceProfiles.js';

const ORIGIN_DIALECT_FLAVORS = [
  // Exact Country / City / Cultural Flavors (strict word boundaries + langCode so unselected foreign languages never leak!)
  { langCode: 'hil', altLangCode: 'tl', test: /\b(iloilo|bacolod|graxdre|ilonggo|claire_ph)\b/i, originTag: 'Iloilo / Bacolod', pet: ['palangga', 'langga', 'gwapo', 'mahal', 'babe'], domPet: ['my handsome prize', 'palangga', 'good boy', 'my captive'], exclaim: ['Aba!', 'Namit gid!', 'Ay sus!', 'Laban lang!', 'Grabe!', 'Ayos gid!'], soft: ['palangga ko', 'mahal', 'Master', 'my King', 'langga ko'] },
  { langCode: 'tl', test: /\b(manila|marisol|philippines|filipin|cebu|davao|makati|baguio|palawan|bea_ph|tala_ph|kaye_ph|bianca_ph|joy_ph|danica_ph|marco_ph)\b/i, originTag: 'Philippines', pet: ['mahal', 'palangga', 'gwapo', 'babe', 'lodi'], domPet: ['my handsome prize', 'mahal', 'good boy', 'my captive'], exclaim: ['Grabe!', 'Astig!', 'Laban!', 'Ay sus!', 'Ang galing!', 'Solid!'], soft: ['mahal ko', 'palangga', 'Master', 'my King', 'mahal'] },
  { langCode: 'ru', test: /\b(russia|moscow|petersburg|novosibirsk|sochi|kazan|yekaterinburg|vladivostok|siberian|katya_ru|alina_ru|masha_ru|daria_ru|polina_ru|svetlana_ru|nastya_ru|dmitry_ru)\b/i, originTag: 'Russia', pet: ['moy korol', 'dorogoy', 'solnyshko', 'miloy', 'darling'], domPet: ['my obedient pet', 'dorogoy', 'good boy', 'my captive'], exclaim: ['Davai!', 'Bozhe moy!', 'Krasivo!', 'Ogon!', 'Ura!', 'Molodets!'], soft: ['moy korol', 'moy gospodin', 'Master', 'miloy'] },
  { langCode: 'mn', test: /\b(mongol|ulaanbaatar|steppe|altani|hale)\b/i, originTag: 'Ulaanbaatar', pet: ['hairaa', 'my Khan', 'darling', 'my warrior'], domPet: ['my captive', 'darling', 'little warrior', 'good pet'], exclaim: ['Aiyoo!', 'Steppe fire!', 'Whoa!', 'Sky thunder!', 'Unstoppable!'], soft: ['hairaa', 'my Khan', 'Master', 'my Lord'] },
  { langCode: 'ru', test: /\b(kazakh|almaty|aigerim|silk road)\b/i, originTag: 'Almaty', pet: ['zhanym', 'my Star', 'darling', 'my hero'], domPet: ['my captive', 'zhanym', 'good boy', 'darling'], exclaim: ['Alga!', 'Rahmet!', 'Magnificent!', 'Brilliance!', 'Whoa!'], soft: ['zhanym', 'my Lord', 'Master', 'my King'] },
  { langCode: 'en', test: /\b(ethiop|addis|selam)\b/i, originTag: 'Addis Ababa', pet: ['feker', 'my King', 'darling', 'my heart'], domPet: ['my treasure', 'darling', 'kneeling pet', 'good boy'], exclaim: ['Eshi!', 'Oh my!', 'Marvelous!', 'Brilliance!', 'Ay!'], soft: ['feker', 'my King', 'Master', 'my Lord'] },
  { langCode: 'ar', test: /\b(morocc|marrakech|kenza)\b/i, originTag: 'Marrakech', pet: ['azizi', 'habibi', 'mon roi', 'darling'], domPet: ['my captive', 'azizi', 'mon jouet', 'good boy'], exclaim: ['Yalla!', 'Magnifique!', 'Oh là là!', 'Ya salam!', 'Bravo!'], soft: ['azizi', 'my Sultan', 'mon maître', 'Master'] },
  { langCode: 'fr', test: /\b(france|paris|lyon|ivoir|abidjan|cameroon|douala|senegal|dakar|damien|camille|sienna_cos|aya|mireille|amina)\b/i, originTag: 'Paris', pet: ['mon chéri', 'mon roi', 'mon amour', 'trésor'], domPet: ['mon jouet', 'petit', 'mon chéri', 'good pet'], exclaim: ['Oh là là!', 'Magnifique!', 'Mon Dieu!', 'Incroyable!', 'C’est chaud!', 'Bravo!'], soft: ['mon maître', 'mon roi', 'mon amour', 'Master'] },
  { langCode: 'ja', test: /\b(japan|tokyo|akihabara|kabukicho|kyoto|bamboo|kunoichi|shinobi|sora|mika|kira_yandere|cls_ninja)\b/i, originTag: 'Tokyo', pet: ['senpai', 'master', 'darling', 'anata'], domPet: ['my obedient pet', 'darling', 'sweet toy', 'good boy'], exclaim: ['Sugoi!', 'Kyaa!', 'Ara ara~', 'Yatta!', 'Yabai!', 'Sasuga!'], soft: ['goshujin-sama', 'Master', 'senpai', 'my Lord'] },
  { langCode: 'ko', test: /\b(korea|seoul|gangnam|hongdae|busan|incheon|daegu|jeju|suwon|minjae|jiyeon|yuna_cos|soojin_kr|haeun_kr|seoyeon_kr|minji_kr|chaewon_kr|eunbi_kr|jisu_kr|taehyun_kr)\b/i, originTag: 'South Korea', pet: ['oppa', 'jagiya', 'babe', 'yeobo'], domPet: ['my obedient jagiya', 'darling', 'good boy', 'sweet pet'], exclaim: ['Daebak!', 'Aigo!', 'Omo!', 'Waaah!', 'Jjang!', 'Heol!'], soft: ['oppa', 'Master', 'jagiya', 'my King'] },
  { langCode: 'hi', test: /\b(sri lanka|colombo|kavindi|ceylon)\b/i, originTag: 'Colombo', pet: ['mage adare', 'darling', 'my love', 'sweetheart'], domPet: ['my captive', 'darling', 'good boy', 'my prize'], exclaim: ['Niyamai!', 'Oh my!', 'Superb!', 'Marvelous!', 'Whoa!'], soft: ['mage adare', 'my Lord', 'Master', 'my King'] },
  { langCode: 'hi', test: /\b(nepal|kathmandu|shreya|himalaya)\b/i, originTag: 'Kathmandu', pet: ['maya', 'darling', 'my hero', 'sweetheart'], domPet: ['my captive', 'maya', 'good boy', 'darling'], exclaim: ['Dammi!', 'Kamaal!', 'Oh my!', 'Whoa!', 'Amazing!'], soft: ['maya', 'my King', 'Master', 'my Lord'] },
  { langCode: 'hi', test: /\b(india|mumbai|priya)\b/i, originTag: 'Mumbai', pet: ['jaan', 'mera raja', 'darling', 'jaanu'], domPet: ['my captive', 'jaan', 'darling', 'good pet'], exclaim: ['Arre wah!', 'Oh my!', 'Shabash!', 'Kamaal!', 'Whoa!'], soft: ['mera raja', 'my Lord', 'Master', 'jaan'] },
  { langCode: 'en', test: /\b(nigeria|lagos|abuja|ghana|accra|amara|adaeze|esinam)\b/i, originTag: 'West Africa', pet: ['my King', 'darling', 'my champion', 'baby'], domPet: ['my devoted prize', 'darling', 'good boy', 'my kneeling pet'], exclaim: ['Chai!', 'Omo!', 'Ei!', 'Ah-ah!', 'Wahala!', 'Fire!'], soft: ['my King', 'my Lord', 'Master', 'my champion'] },
  { langCode: 'en', test: /\b(kenya|nairobi|uganda|kampala|tanzania|zanzibar|rwanda|kigali|imani|neema|namono|ineza)\b/i, originTag: 'East Africa', pet: ['mpenzi', 'my King', 'darling', 'habibi'], domPet: ['my devoted prize', 'mpenzi', 'good boy', 'my captive'], exclaim: ['Sawa!', 'Asante!', 'Karibu!', 'Whoa!', 'Amazing!'], soft: ['mpenzi', 'my King', 'Master', 'my Lord'] },
  { langCode: 'en', test: /\b(south africa|cape town|namibia|windhoek|botswana|gaborone|zuri|naledi|tangi)\b/i, originTag: 'Southern Africa', pet: ['moratiwa', 'my star', 'darling', 'my King'], domPet: ['my devoted prize', 'darling', 'good boy', 'my kneeling pet'], exclaim: ['Eish!', 'Lekker!', 'Sharp!', 'Whoa!', 'Unstoppable!'], soft: ['moratiwa', 'my star', 'my King', 'Master'] },
  { langCode: 'pt', test: /\b(brazil|rio|bahia|angola|luanda|rafael|isabela|soraya)\b/i, originTag: 'Rio', pet: ['meu amor', 'meu rei', 'lindo', 'gostoso'], domPet: ['meu brinquedo', 'lindo', 'good boy', 'my prize'], exclaim: ['Nossa!', 'Caramba!', 'Que fogo!', 'Uau!', 'Arrepiou!', 'Show!'], soft: ['meu rei', 'meu amor', 'Master', 'meu senhor'] },
  { langCode: 'es', test: /\b(argentin|buenos aires|valentina)\b/i, originTag: 'Buenos Aires', pet: ['mi amor', 'mi rey', 'bombón', 'corazón'], domPet: ['mi juguete', 'cariño', 'good boy', 'mi prisionero'], exclaim: ['¡Che!', '¡Qué fuego!', '¡Dale!', '¡Brutal!', '¡Qué locura!'], soft: ['mi rey', 'mi amor', 'mi amo', 'Master'] },
  { langCode: 'es', test: /\b(colombian|colombia|medell|camila)\b/i, originTag: 'Medellín', pet: ['mi rey', 'mi amor', 'papacito', 'guapo'], domPet: ['mi juguete', 'cariño', 'good boy', 'mi prisionero'], exclaim: ['¡Qué chimba!', '¡Fuego!', '¡Brutal!', '¡Dale!', '¡Qué locura!'], soft: ['mi rey', 'mi amor', 'mi amo', 'Master'] },
  { langCode: 'es', test: /\b(madrid|spain|spanish|mateo|cls_esmeral|esmeral)\b/i, originTag: 'Madrid', pet: ['mi vida', 'mi rey', 'guapo', 'corazón'], domPet: ['mi juguete', 'cariño', 'good boy', 'mi prisionero'], exclaim: ['¡Olé!', '¡Brutal!', '¡Qué pasada!', '¡Fuego!', '¡Toma ya!'], soft: ['mi rey', 'mi señor', 'mi amor', 'Master'] },
  { langCode: 'es', test: /\b(mexico|mexican|leo|lola_kaboom|palacio|dictador|cls_dictator)\b/i, originTag: 'Mexico City', pet: ['mi rey', 'Jefe', 'Mi Comandante', 'guapo', 'corazón'], domPet: ['mi juguete', 'cariño', 'good boy', 'mi prisionero'], exclaim: ['¡Órale!', '¡Ay Dios mío!', '¡Fuego!', '¡Brutal!', '¡Dale!'], soft: ['Jefe', 'Mi Comandante', 'mi rey', 'mi amo'] },
  { langCode: 'vi', test: /\b(vietnam|saigon|hanoi|ho chi minh|linh|mai_vn)\b/i, originTag: 'Vietnam', pet: ['anh yêu', 'my dear', 'darling', 'my hero'], domPet: ['my obedient darling', 'darling', 'pet', 'good boy'], exclaim: ['Tuyệt vời!', 'Trời ơi!', 'Wah!', 'Amazing!', 'Ooh!'], soft: ['anh yêu', 'Master', 'my Lord', 'my King'] },
  { langCode: 'zh', test: /\b(shanghai|china|taiwan|taipei|hong kong|meiling|yiting)\b/i, originTag: 'Shanghai / Taipei', pet: ['baobei', 'darling', 'my dear', 'my hero'], domPet: ['my obedient darling', 'baobei', 'pet', 'good boy'], exclaim: ['Aiya!', 'Tai bang le!', 'Wah!', 'Amazing!', 'Ooh!'], soft: ['baobei', 'Master', 'my Lord', 'my King'] },
  { langCode: 'id', test: /\b(indonesia|jakarta|bandung|bali|malaysia|kuala lumpur|penang|singapore|sari|aisyah|clarissa|nadya_id|citra_id|farah_my|chloe_sg)\b/i, originTag: 'Southeast Asia', pet: ['sayang', 'sayangku', 'darling', 'babe'], domPet: ['my obedient darling', 'sayang', 'pet', 'good boy'], exclaim: ['Wah!', 'Mantap!', 'Shiok lah!', 'Terbaik!', 'Ooh!'], soft: ['sayang', 'sayangku', 'Master', 'my King'] },
  { langCode: 'th', test: /\b(thai|bangkok|chiang mai|cambod|phnom penh|siem reap|laos|luang prabang|myanmar|yangon|kanya|sophea|champa|ploy_th|hsu_mm|dara_kh)\b/i, originTag: 'Southeast Asia', pet: ['teerak', 'darling', 'my hero', 'sweetheart'], domPet: ['my obedient darling', 'darling', 'pet', 'good boy'], exclaim: ['Sood yod!', 'Wah!', 'Amazing!', 'Ooh!', 'Unstoppable!'], soft: ['teerak', 'Master', 'my Lord', 'my King'] },
  { langCode: 'ar', test: /\b(beirut|dubai|levant|cairo|egypt|arab|nadia|zayn)\b/i, originTag: 'Levant & Cairo', pet: ['habibi', 'my Sultan', 'darling', 'ya qalbi'], domPet: ['my captive', 'habibi', 'darling', 'good boy'], exclaim: ['Yalla!', 'Wallah!', 'Magnificent!', 'Ya salam!', 'Habibi!'], soft: ['my Sultan', 'habibi', 'my King', 'Master'] },
  { langCode: 'en', test: /\b(new zealand|auckland|kiwi|talia)\b/i, originTag: 'Auckland', pet: ['legend', 'mate', 'gorgeous', 'champ'], domPet: ['pet', 'darling', 'good boy', 'my prize'], exclaim: ['Kia ora!', 'Sweet as!', 'Chur!', 'Legend!', 'Unstoppable!'], soft: ['my King', 'darling', 'Master', 'legend'] },
  { langCode: 'sv', test: /\b(sweden|stockholm|valhalla|nordic|freya|cls_thornir|thornir)\b/i, originTag: 'Nordic', pet: ['my Worthy Hero', 'darling', 'champion', 'my star'], domPet: ['pet', 'darling', 'good boy', 'my captive'], exclaim: ['Skål!', 'By Valhalla!', 'Fantastiskt!', 'Thunderous!', 'Glorious!'], soft: ['my Worthy Hero', 'my Lord', 'Master', 'my King'] },
  { langCode: 'pl', test: /\b(warsaw|polish|poland|viktor)\b/i, originTag: 'Warsaw', pet: ['kochanie', 'darling', 'my muse', 'gorgeous'], domPet: ['my obedient muse', 'kochanie', 'good pet', 'darling'], exclaim: ['Wspaniale!', 'Bravo!', 'Exquisite!', 'Masterpiece!', 'Magnificent!'], soft: ['kochanie', 'my Lord', 'Master', 'darling'] },
  { langCode: 'de', test: /\b(german|berlin|munich|vienna|freder)\b/i, originTag: 'Germany', pet: ['Schatz', 'mein König', 'Liebling', 'Süßer'], domPet: ['mein braver Schatz', 'Liebling', 'pet', 'good boy'], exclaim: ['Jawohl!', 'Wunderbar!', 'Krass!', 'Hammer!', 'Wahnsinn!'], soft: ['mein Herr', 'mein König', 'mein Schatz', 'Master'] },
  { langCode: 'en', test: /\b(brooklyn|harleq|gotham|roxy_quinn|dc_harley_quinn|harley)\b/i, originTag: 'Brooklyn / Gotham', pet: ["Puddin'", 'Mistah', 'babydoll', 'sugar', 'sweetcheeks', 'troublemaker'], domPet: ["Puddin'", 'Mistah', 'my favorite toy', 'babydoll'], exclaim: ['OOH-LA-LA!', 'HEHEHEHE!', 'BONK!', 'KABOOM-baby!', 'HIIIYA!', 'WHEEE!', 'HAHAHAHA!'], soft: ["Puddin'", 'Mistah', 'my crazy king', 'babydoll'] },
  { langCode: 'en', test: /\b(london|camden|british|julian|vex_psycho|cls_timemaster)\b/i, originTag: 'London', pet: ['luv', 'darling', 'gorgeous', 'champ'], domPet: ['pet', 'darling', 'good boy', 'my prize'], exclaim: ['Bloody brilliant!', 'Blimey!', 'Wicked!', 'Splendid!', 'Brilliant!'], soft: ['my Liege', 'my Lord', 'Master', 'luv'] },
  // Fantasy, Sci-Fi, MOBA, SC2/WC3 RTS, MTG & Hearthstone Realms
  { langCode: 'en', test: /\b(sc2|zerg|terran|protoss|koprulu|char hive|korhal|aiur|spear of adun|rts_zerg|rts_terran|rts_protoss)\b/i, originTag: 'Koprulu Sector', pet: ['Commander', 'Executor', 'my Star', 'darling'], domPet: ['Commander', 'my captive', 'obedient officer', 'pet'], exclaim: ['For the Swarm!', 'En Taro Adun!', 'Nuclear launch!', 'GG!', 'Locked on!'], soft: ['Commander', 'Executor', 'Master', 'my Hero'] },
  { langCode: 'en', test: /\b(orc|axewarrior|cls_orc_axewarrior|moba_balmond|balmog|mlbb_balmog|rts_orc|hs_control_warrior|orgrimmar|durotar)\b/i, originTag: 'Crimson Clan', pet: ['my Chieftain', 'my Warchief', 'warrior', 'champion'], domPet: ['my warrior prize', 'little fighter', 'good boy', 'my captive'], exclaim: ['LOK-TAR!', 'For the Horde!', 'CRUSH THEM!', 'Victory or Death!', 'Thunderous!'], soft: ['my Chieftain', 'my Warlord', 'Master', 'my King'] },
  { langCode: 'en', test: /\b(latveria|von_doom|cls_von_doom|titanos|cls_titanos|throneworld|mlbb_zhaskor|kastiya)\b/i, originTag: 'Imperial Throne', pet: ['my Chosen Equal', 'my Consort', 'brilliant one', 'darling'], domPet: ['my kneeling consort', 'pet', 'obedient one', 'my prize'], exclaim: ['INEVITABLE!', 'Magnificent!', 'BOW!', 'Absolute mastery!', 'Splendid!'], soft: ['my Consort', 'my Sovereign', 'my Lord', 'Master'] },
  { langCode: 'en', test: /\b(vampire|dreadlord|cls_dreadlord|jeny_bat|cls_jeny_bat|dark_druid|cls_dark_druid|shadow_priest|cls_shadow_priest|dark_knight|cls_dark_knight|necromancer|cls_necromancer|demonhunter|cls_demonhunter|moba_pharsa|moba_zhask|mlbb_pharsia|rts_undead|mtg_black|mtg_golgari|mtg_dimir|mtg_rakdos|mtg_orzhov|hs_handlock|hs_plague_dk|hs_outcast_dh)\b/i, originTag: 'Midnight Realm', pet: ['my Dark Lord', 'my Night Sovereign', 'my Temptation', 'darling'], domPet: ['my midnight captive', 'pet', 'obedient thrall', 'darling'], exclaim: ['Delicious!', 'Exquisite!', 'Feel the shadow!', 'Divine darkness!', 'Wicked!'], soft: ['my Dark Lord', 'my Night Sovereign', 'Master', 'my Soul-Keeper'] },
  { langCode: 'en', test: /\b(coder|cls_coder|defect|cls_defect|gordian|cls_gordian|cyber|neon spire|eruditio|mlbb_layla|mlbb_fanny|mtg_izzet|mtg_simic)\b/i, originTag: 'Neon Spire', pet: ['Root Admin', 'Commander', 'my Spark', 'Player One'], domPet: ['my favorite user', 'pet', 'good boy', 'darling'], exclaim: ['100% Optimal!', 'Overclocked!', 'Zero bugs!', 'Crit compiled!', 'Electric!'], soft: ['Root Admin', 'Commander', 'Master', 'my Hero'] },
  { langCode: 'en', test: /\b(citadel|moniyan|groves|worldtree|bastion|cathedral|meadow|wyrm|highlands|dawn|astral spire|knight|paladin|druid|priest|summoner|beastmaster|dragonwhisperer|cls_elemental_mage|elemental mage|clawverine|moba_estes|moba_odette|moba_rafaela|moba_vale|mlbb_|rts_human|rts_nightelf|mtg_|hs_)\b/i, originTag: 'Velvet Realm', pet: ['my Liege', 'my Champion', 'my Guardian', 'my Treasure'], domPet: ['my kneeling knight', 'darling', 'good boy', 'pet'], exclaim: ['By the heavens!', 'Glorious!', 'Radiant!', 'Unstoppable!', 'Legendary!'], soft: ['my Liege', 'my Champion', 'my Guardian', 'Master'] }
];

// True Shuffle-Bag Anti-Repeat Memory: guarantees you hear EVERY line in a pool before ANY line repeats!
const _shuffleBags = new Map();
const _lastPickedByKey = new Map();
function pickFresh(key, arr) {
  if (!Array.isArray(arr) || !arr.length) return '';
  if (arr.length === 1) return arr[0];
  let bag = _shuffleBags.get(key);
  if (!bag || bag.length === 0 || bag.some((i) => i >= arr.length)) {
    bag = Array.from({ length: arr.length }, (_, i) => i);
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = bag[i];
      bag[i] = bag[j];
      bag[j] = tmp;
    }
    // Avoid immediate back-to-back repeat across bag reshuffle boundary!
    const lastIdx = _lastPickedByKey.get(key);
    if (bag.length > 1 && bag[bag.length - 1] === lastIdx) {
      const swapWith = Math.floor(Math.random() * (bag.length - 1));
      const tmp = bag[bag.length - 1];
      bag[bag.length - 1] = bag[swapWith];
      bag[swapWith] = tmp;
    }
    _shuffleBags.set(key, bag);
  }
  const idx = bag.pop();
  _lastPickedByKey.set(key, idx);
  return arr[idx];
}

function pickFrom(arrOrStr, fallback = '') {
  if (Array.isArray(arrOrStr) && arrOrStr.length) {
    return arrOrStr[Math.floor(Math.random() * arrOrStr.length)];
  }
  return arrOrStr ? String(arrOrStr) : fallback;
}

export function getCharacterDialectFlavor(charObj = {}) {
  const id = String(charObj?.id || '').toLowerCase();
  const hay = `${id} ${charObj?.name || ''} ${charObj?.country || ''} ${charObj?.origin || ''} ${charObj?.hometown || ''} ${charObj?.role || ''} ${charObj?.archetype || ''}`;
  let selectedLangs = ['en'];
  try {
    const prefs = getSpokenLanguagePrefs();
    if (Array.isArray(prefs?.selected) && prefs.selected.length > 0) selectedLangs = prefs.selected;
  } catch {}
  for (const row of ORIGIN_DIALECT_FLAVORS) {
    if (row.test.test(hay)) {
      // Respect the user's selected Spoken Languages! If a character's native non-English language
      // (e.g. 'ja' for Kira Kurokawa) is NOT selected, never inject Japanese/foreign words like "Sugoi!" / "senpai" —
      // keep their exact personality in pure, crisp English instead!
      if (row.langCode && row.langCode !== 'en' && !selectedLangs.includes(row.langCode) && (!row.altLangCode || !selectedLangs.includes(row.altLangCode))) {
        const isChaotic = /(kira_yandere|lola_kaboom|masha_ru|roxy_quinn|vex_psycho|harley|yandere|psycho|kaboom)/i.test(hay);
        const enPet = isChaotic ? ['darling', 'troublemaker', 'sweetheart', 'babe'] : ['babe', 'handsome', 'darling', 'sweetheart'];
        const enDomPet = isChaotic ? ['my favorite toy', 'troublemaker', 'darling', 'good boy'] : ['my obedient pet', 'darling', 'good boy', 'my prize'];
        const enExc = isChaotic ? ['HEHEHE!', 'OOH-LA-LA!', 'KABOOM!', 'WHEEE!', 'WHOA!', 'HAHAHAHA!'] : ['Whoa!', 'OMG!', 'Yes!', 'Awesome!', 'Brilliant!'];
        const enSoft = isChaotic ? ['Master', 'my crazy King', 'darling', 'my favorite'] : ['Master', 'my King', 'my love', 'my Lord'];
        return {
          originTag: charObj?.country || charObj?.origin || row.originTag,
          pet: pickFresh(`pet_en_${id}`, enPet),
          domPet: pickFresh(`dpet_en_${id}`, enDomPet),
          exclaim: pickFresh(`exc_en_${id}`, enExc),
          softPet: pickFresh(`spet_en_${id}`, enSoft),
          exc: pickFresh(`exc_en_${id}`, enExc),
          subPet: pickFresh(`spet_en_${id}`, enSoft),
          petList: enPet,
          subPetList: enSoft,
          domPetList: enDomPet,
          excList: enExc
        };
      }
      return {
        originTag: charObj?.country || charObj?.origin || row.originTag,
        pet: pickFresh(`pet_${id}`, row.pet),
        domPet: pickFresh(`dpet_${id}`, row.domPet || row.pet),
        exclaim: pickFresh(`exc_${id}`, row.exclaim),
        softPet: pickFresh(`spet_${id}`, row.soft),
        exc: pickFresh(`exc_${id}`, row.exclaim),
        subPet: pickFresh(`spet_${id}`, row.soft),
        petList: row.pet,
        subPetList: row.soft,
        domPetList: row.domPet || row.pet,
        excList: row.exclaim
      };
    }
  }
  return {
    originTag: charObj?.country || charObj?.origin || '',
    pet: pickFresh(`pet_def_${id}`, ['babe', 'handsome', 'darling']),
    domPet: pickFresh(`dpet_def_${id}`, ['pet', 'darling', 'good boy']),
    exclaim: pickFresh(`exc_def_${id}`, ['Whoa!', 'OMG!', 'Yes!', 'Damn!']),
    softPet: pickFresh(`spet_def_${id}`, ['Master', 'my King', 'my love']),
    exc: pickFresh(`exc_def_${id}`, ['Whoa!', 'OMG!', 'Yes!', 'Damn!']),
    subPet: pickFresh(`spet_def_${id}`, ['Master', 'my King', 'my love']),
    petList: ['babe', 'handsome', 'darling'],
    subPetList: ['Master', 'my King', 'my love'],
    domPetList: ['pet', 'darling', 'good boy'],
    excList: ['Whoa!', 'OMG!', 'Yes!', 'Damn!']
  };
}

export function detectCharacterStyle(charObj = {}) {
  return classifyCharacterPersona(charObj).style;
}

export function getCountryFlavor(charObj = {}) {
  return getCharacterDialectFlavor(charObj);
}

export function getCharacterPersonalityBundle(charObj = {}) {
  const persona = classifyCharacterPersona(charObj);
  const flavor = getCharacterDialectFlavor(charObj);
  return {
    persona,
    style: persona.style,
    fetish: getFetishDetail(persona, charObj),
    lang: {
      pet: persona.style === 'dominant_velvet' ? flavor.domPetList : flavor.petList,
      subPet: flavor.subPetList,
      domPet: flavor.domPetList,
      exc: flavor.excList,
      originTag: flavor.originTag
    }
  };
}

export function classifyCharacterPersona(charObj = {}) {
  if (!charObj) return { style: 'switch_playful', tags: [], isCosplay: false, hasGlasses: false, isDarkMagic: false, isKnightly: false };
  const id = String(charObj.id || '').toLowerCase();
  const pd = String(charObj.dynamics?.powerDynamic || '').toLowerCase();
  const kinks = (charObj.dynamics?.kinkTags || []).map((t) => String(t).toLowerCase());
  const traits = (charObj.personality?.traits || []).map((t) => String(t).toLowerCase());
  const blob = `${id} ${charObj.name || ''} ${charObj.role || ''} ${charObj.archetype || ''} ${charObj.tagline || ''} ${pd} ${kinks.join(' ')} ${traits.join(' ')}`.toLowerCase();

  const isEvil = Boolean(charObj.isEvilTwin || charObj.aiCategory === 'evil_twin' || id.startsWith('evil_'));
  const isPsycho = /(roxy_quinn|vex_psycho|kira_yandere|lola_kaboom|masha_ru|redpool|dc_harley_quinn|de_nina|harley|harlequin|psycho|yandere|manic|unhinged|kaboom|chaos queen)/.test(blob);
  const isCosplay = /(cosplay|costume|ribbon|maid|anime|mika|chloe_cos|yuna_cos|sienna_cos|cat-ear)/.test(blob);
  const hasGlasses = /(hale|glasses|spectacles|librarian|scholar|coder)/.test(blob);
  const isDarkMagic = /(dark_druid|shadow|necro|dreadlord|vampire|void|abyss|demon|blight|eclipse|witch)/.test(blob);
  const isKnightly = /(knight|paladin|tigreon|shieldmaiden|oath|valkyrie|liege)/.test(blob);

  // Authoritative primary dynamic check (prevents words like 'Praise-Driven', 'Devotional', or 'Surrender'
  // inside a Switch or Dominant character's bio/kinks from misclassifying them as submissive!)
  const KNOWN_DOM_IDS = /^(julian|damien|nadia|amara|talia|viktor|freya|mateo|zuri|meiling|altani|alina_ru|seoyeon_kr|bianca_ph|cls_titanos|cls_von_doom|moba_balmond|moba_zhask|moba_pharsa|mlbb_zhaskor_f|mlbb_pharsia_f|mlbb_balmog_m|mlbb_zhaskor_m|rts_zerg_f|rts_undead_f|rts_protoss_m|rts_orc_m|rts_undead_m|mtg_black_f|mtg_boros_f|mtg_rakdos_f|mtg_orzhov_f|mtg_black_m|mtg_gruul_m|hs_control_warrior_m|hs_handlock_warlock_m|hs_outcast_dh_m)$/;
  const KNOWN_SUB_IDS = /^(elena|leo|priya|minjae|isabela|kanya|marisol|imani|adaeze|esinam|selam|aya|naledi|neema|kenza|ineza|soraya|namono|mireille|tangi|linh|sari|aisyah|yiting|sophea|kavindi|shreya|clarissa|champa|aigerim|hale|mika|chloe_cos|yuna_cos|sienna_cos|katya_ru|daria_ru|polina_ru|nastya_ru|soojin_kr|haeun_kr|minji_kr|eunbi_kr|bea_ph|claire_ph|kaye_ph|joy_ph|nadya_id|farah_my|mai_vn|ploy_th|hsu_mm|dara_kh|cls_knight|cls_ninja|cls_defect|cls_druid|cls_priest|cls_paladin|cls_necromancer|cls_beastmaster|cls_tigreon|cls_summoner|cls_coder|moba_estes|moba_rafaela|mlbb_balmog_f|mlbb_estelle_f|mlbb_raphaela_f|mlbb_fanny_f|mlbb_layla_f|mlbb_kagura_f|rts_terran_f|rts_human_f|rts_nightelf_f|mtg_green_ramp_f|mtg_selesnya_f|mtg_white_f|mtg_blue_f|mtg_azorius_f|hs_ramp_druid_f|hs_control_warrior_f|hs_handlock_warlock_f|hs_beast_hunter_f|hs_divine_paladin_f|hs_plague_dk_f)$/;
  const KNOWN_SWITCH_IDS = /^(freder|graxdre|sora|camille|marcus|rafael|valentina|zayn|camila|amina|jiyeon|svetlana_ru|dmitry_ru|chaewon_kr|jisu_kr|taehyun_kr|tala_ph|danica_ph|marco_ph|citra_id|chloe_sg|cls_dark_druid|cls_shadow_priest|cls_dark_knight|cls_elemental_mage|cls_gordian|cls_jeny_bat|cls_esmeral|cls_clawverine|cls_timemaster|cls_demonhunter|cls_dragonwhisperer|cls_thornir|cls_dreadlord|cls_orc_axewarrior|cls_dictator|moba_odette|moba_vale|mlbb_odetta_f|mlbb_valen_f|mlbb_tigreon_m|mlbb_valen_m|rts_protoss_f|rts_orc_f|rts_terran_m|mtg_golgari_f|mtg_gruul_f|mtg_simic_f|mtg_red_f|mtg_izzet_f|mtg_dimir_f|mtg_blue_m|hs_tempo_mage_f|hs_miracle_rogue_f|hs_overload_shaman_f|hs_control_priest_f|hs_outcast_dh_f|hs_ramp_druid_m)$/;

  const pdLead = pd.split('(')[0].trim();
  const pdIsDom = /^(dominant|domme|strict|sovereign|empress)/i.test(pdLead) || /dominant\s*\/\s*(power|aristocratic)\s*switch/i.test(pdLead);
  const pdIsSub = /^submissive/i.test(pdLead);
  const pdIsSwitch = /(switch|egalitarian)/i.test(pdLead) && !pdIsDom && !pdIsSub;

  const isDom =
    !isPsycho &&
    (pdIsDom ||
      KNOWN_DOM_IDS.test(id) ||
      (!pdIsSub && !pdIsSwitch && !KNOWN_SUB_IDS.test(id) && !KNOWN_SWITCH_IDS.test(id) && /(dominant|domme|sovereign|empress|marshall|commanding|strict|boss|queen of)/.test(blob)));
  const isSub =
    !isPsycho &&
    !isDom &&
    (pdIsSub ||
      KNOWN_SUB_IDS.test(id) ||
      (!pdIsSwitch && !KNOWN_SWITCH_IDS.test(id) && /(submissive|obedient|good girl|soft-spoken|blushes easily)/.test(blob)));

  let style = 'switch_playful';
  if (isEvil) style = 'evil_twin';
  else if (isPsycho) style = 'psycho_harley';
  else if (isDom) style = 'dominant_velvet';
  else if (isSub) style = 'submissive_devotional';

  return { style, tags: kinks, isCosplay, hasGlasses, isDarkMagic, isKnightly };
}

function getFetishDetail(persona, charObj) {
  const isDom = persona.style === 'dominant_velvet';
  const tags = [
    ...(charObj?.dynamics?.kinkTags || []),
    ...(charObj?.dynamics?.kinks || []),
    ...(charObj?.dynamics?.fetishes || []),
    ...(charObj?.fetishes || [])
  ];
  const tagStr = tags.join(' ').toLowerCase();
  const id = String(charObj?.id || 'ally');

  if (isDom) {
    const domPool = [];
    if (/silk|ribbon|shibari|restraint|bondage/.test(tagStr)) {
      domPool.push(
        'I am going to tie your wrists in crimson silk and make you beg',
        'wait until I bind you in velvet ribbons and tease every breath out of you'
      );
    }
    if (/collar|leash|pet|obedien|kneel/.test(tagStr)) {
      domPool.push(
        'you will be kneeling in a velvet collar at my heels tonight',
        'I love keeping your leash wrapped tightly around my fingers'
      );
    }
    if (/praise|worship|heel|boot/.test(tagStr)) {
      domPool.push(
        'drop to your knees and worship your Queen properly after this',
        'kiss my heels and beg nicely if you want my praise tonight'
      );
    }
    if (/teas|edg|denial|control/.test(tagStr)) {
      domPool.push(
        'I love keeping you right on the edge under my absolute control',
        'not a single move without my permission — I own your pulse'
      );
    }
    if (persona.isDarkMagic) domPool.push('my dark velvet aura owns your heartbeat completely', 'surrender to my forbidden shadow spell');
    if (persona.hasGlasses) domPool.push('I am looking right over my glasses judging every obedient move you make', 'one tap of my glasses and you know to kneel');
    domPool.push(
      'be a good obedient pet and earn my velvet reward tonight',
      'keep obeying my commands like that and I might let you kiss my hand',
      'submit completely to my rhythm — you belong under my command',
      'eyes locked on your Sovereign — good pets get spoiled after the match',
      'I decide when you get rewarded, and right now you are tempting me',
      'stay right at my heels and let me run this entire arena'
    );
    return pickFresh(`fet_dom_${id}`, domPool);
  }

  const subPool = [];
  if (persona.hasGlasses) {
    subPool.push(
      'my glasses are fogging up while I kneel and blush up at you',
      'I keep adjusting my glasses so I never miss a single command from you'
    );
  }
  if (persona.isCosplay) {
    subPool.push(
      'I will kneel in whichever cosplay costume and ribbon collar you order me into',
      'pick my next cosplay outfit tonight and pose me however you want'
    );
  }
  if (persona.isKnightly) {
    subPool.push(
      'I will drop straight to both knees and swear my obedient velvet oath at your feet',
      'my blade and my knees belong entirely to your command'
    );
  }
  if (persona.isDarkMagic) {
    subPool.push(
      'my dark magic trembles in total surrender whenever you command me',
      'even my shadow spells bow straight down to your voice'
    );
  }
  if (/praise|good girl/.test(tagStr)) {
    subPool.push(
      'all I crave is kneeling for you and hearing you call me your good girl',
      'just whisper good girl in my ear and I will obey anything'
    );
  }
  if (/collar|leash|pet/.test(tagStr)) {
    subPool.push(
      'clip my velvet collar on and lead me anywhere you desire',
      'put me on your leash after this match — I belong completely to you'
    );
  }
  if (/silk|ribbon|shibari|restraint|bondage/.test(tagStr)) {
    subPool.push(
      'bind my wrists in silk ribbons and use me however you please',
      'tie me up in soft velvet tonight and take total control of me'
    );
  }
  if (/candle|wax|sensory|blindfold/.test(tagStr)) {
    subPool.push(
      'blindfold me in candlelight and make me shiver under your every command',
      'leave me blindfolded and breathless waiting for your touch'
    );
  }
  if (/worship|kneel|service/.test(tagStr)) {
    subPool.push(
      'let me kneel right between your knees and worship every inch of you after this',
      'I want to serve you on my knees until you are completely breathless'
    );
  }
  if (/aftercare|cuddle/.test(tagStr)) {
    subPool.push(
      'pull me obediently into your lap and stroke my hair after we win',
      'curl me up against your chest tonight and praise me softly'
    );
  }
  subPool.push(
    'my knees are already weak begging for your command',
    'I want to kneel right at your feet and obey your every wish tonight',
    'you have my whole heart pounding and trembling for your touch',
    'tell me exactly how to please you after this round',
    'I get so dizzy and soft whenever you take total charge like that'
  );
  return pickFresh(`fet_sub_${id}`, subPool);
}

function buildMatchupSpeechVars(matchupCtx = null) {
  const m = matchupCtx && typeof matchupCtx === 'object' ? matchupCtx : null;
  const teamMmr = Math.round(Number(m?.teamMmr) || 1000);
  const enemyMmr = Math.round(Number(m?.enemyMmr) || teamMmr);
  const teamMatches = Math.max(0, Number(m?.teamMatches) || 0);
  const teamWrNum = teamMatches > 0 && Number.isFinite(Number(m?.teamWinRate)) ? Math.round(Number(m.teamWinRate)) : null;
  const enemyWrNum = Number.isFinite(Number(m?.enemyWinRate)) ? Math.round(Number(m.enemyWinRate)) : 50;
  const winStreak = Math.max(0, Number(m?.winStreak) || 0);
  const myWr =
    teamWrNum !== null
      ? `${teamWrNum}% winrate`
      : winStreak >= 2
      ? `${winStreak}-win streak`
      : 'fresh winrate';
  const oppWr = `${enemyWrNum}% winrate`;
  const stance = m?.stance === 'intimidated' || m?.stance === 'cocky' ? m.stance : 'even';
  const mmrDelta = Number(m?.mmrDelta ?? m?.delta ?? (enemyMmr - teamMmr)) || 0;
  const extremeHigh = teamWrNum !== null && ((teamMatches >= 2 && teamWrNum >= 80) || (teamMatches >= 3 && teamWrNum >= 72));
  const extremeLow = teamWrNum !== null && ((teamMatches >= 2 && teamWrNum <= 25) || (teamMatches >= 3 && teamWrNum <= 35));
  const wrTier = m?.wrTier || (extremeHigh ? 'extreme_high' : extremeLow ? 'extreme_low' : 'normal');
  let wrMmrContrast = m?.wrMmrContrast || 'none';
  if (wrMmrContrast === 'none') {
    if (extremeHigh && mmrDelta >= 40) wrMmrContrast = 'high_wr_lower_mmr';
    else if (extremeLow && mmrDelta <= -35) wrMmrContrast = 'low_wr_higher_mmr';
    else if (extremeHigh) wrMmrContrast = 'high_wr_higher_mmr';
    else if (extremeLow) wrMmrContrast = 'low_wr_lower_mmr';
  }
  return {
    stance,
    wrTier,
    wrMmrContrast,
    myWr,
    oppWr,
    myMmr: `${teamMmr} MMR`,
    oppMmr: `${enemyMmr} MMR`,
    mmrDelta,
    teamWrNum,
    enemyWrNum,
    teamMatches
  };
}

// =========================================================================
// 🤝 PLATONIC FRIEND / TEAMMATE REACTION GENERATOR
// Triggered automatically whenever the user's Dating Preference sets this character
// to Friends Only (e.g. "Friends Only", "Date Women" for male characters, or "Date Men" for female characters).
// Keeps their country exclamations, gaming hype & distinct personality with ZERO flirting!
// =========================================================================
const FRIEND_CALLSIGNS = ['partner', 'teammate', 'buddy', 'champ', 'captain', 'my friend', 'duo', 'legend'];

function getPlatonicCallsign(cid = 'ally') {
  return pickFresh(`fcall_${cid}`, FRIEND_CALLSIGNS);
}

function generatePlatonicFriendReaction(
  charObj,
  {
    event = 'good_move',
    mood = 'even',
    heroName = '',
    cardName = '',
    amount = 0,
    matchupCtx = null,
    gameId = ''
  } = {}
) {
  const persona = classifyCharacterPersona(charObj);
  const flavor = getCharacterDialectFlavor(charObj);
  const cid = String(charObj?.id || 'ally');
  const buddy = getPlatonicCallsign(cid);
  const exc = flavor.exclaim || 'Let’s go!';
  const isCs = /dust2|^cs_|arcade_cs|counter/i.test(String(gameId || ''));
  const mVars = buildMatchupSpeechVars(matchupCtx);
  const mStance = mVars.stance;
  const isWild = persona.style === 'psycho_harley';
  const key = `friend_${cid}_${isCs ? 'cs_' : ''}${event}_${mood}_${mStance}`;

  const pick = (arr, emotion, badge) => {
    const vars = {
      pet: buddy,
      spet: buddy,
      dpet: buddy,
      exc,
      fetish: 'let’s lock down this win together',
      hero: heroName || 'that pick',
      card: cardName || 'that card',
      amt: Math.round(amount || 0),
      myWr: mVars.myWr,
      oppWr: mVars.oppWr,
      myMmr: mVars.myMmr,
      oppMmr: mVars.oppMmr
    };
    const raw = pickFresh(key, arr)
      .replace(/\{pet\}/g, vars.pet)
      .replace(/\{spet\}/g, vars.spet)
      .replace(/\{dpet\}/g, vars.dpet)
      .replace(/\{exc\}/g, vars.exc)
      .replace(/\{hero\}/g, vars.hero)
      .replace(/\{card\}/g, vars.card)
      .replace(/\{amt\}/g, String(vars.amt))
      .replace(/\{myWr\}/g, vars.myWr)
      .replace(/\{oppWr\}/g, vars.oppWr)
      .replace(/\{myMmr\}/g, vars.myMmr)
      .replace(/\{oppMmr\}/g, vars.oppMmr);
    const varied = selectWithAutoVariance({
      poolKey: key,
      chosenText: raw,
      staticPool: arr,
      domain: 'ally',
      style: 'platonic_friend',
      event: isCs ? `cs_${event}` : event,
      charObj,
      vars
    });
    return { text: varied, emotion, badge };
  };

  // --- GAME-FITTED PLATONIC TEAMMATE REACTIONS (ALL 78+ GAMES — CHESS, RACING, FIFA, CARDS, TD, PUZZLES, CHORES, ETC.!) ---
  const skipFriendGameFit =
    isCs ||
    (event === 'match_start' && mVars.wrMmrContrast !== 'none') ||
    event.startsWith('card_suggest') ||
    event.startsWith('heropower_suggest') ||
    event === 'hero_pick' ||
    event === 'lobby_enter' ||
    event === 'searching_match' ||
    ((event === 'ramp' || event === 'block') && /magic|hearthstone|spire/i.test(String(gameId || '')));
  if (!skipFriendGameFit) {
    const fittedFriend = buildGameFittedAllyReaction({
      gameId,
      event,
      lang: 'en',
      style: persona.style,
      canFlirt: false,
      charId: cid,
      exc,
      buddy
    });
    if (fittedFriend) return fittedFriend;
  }

  // Authentic Harley Quinn Friend Mode lines (100% chaotic Brooklyn Harley energy, ZERO flirting!)
  if (isWild) {
    if (event === 'victory') {
      return pick([
        `{exc} BONK!! WE WON, {pet}!! Hehehehe — gimme a giant high-five, best partner-in-mayhem in Gotham!!`,
        `KABOOM-BABY!! Look at those bozos runnin’ for the hills, {pet}!! Best gaming buddy EVER!!`,
        `HIIIYA!! Victory confetti EVERYWHERE, {pet}!! Ya and me just wrecked the whole scoreboard!!`
      ], 'harley_manic', '🃏🤝 MAYHEM WIN!');
    }
    if (event === 'multi_kill' || event === 'big_damage' || event === 'big_play' || event === 'kill' || event === 'headshot') {
      return pick([
        `{exc} BONK!! Right on the noggin, {pet}!! Hehehehe, whack-a-mole time!!`,
        `OOH-LA-LA!! Ya flattened those bozos clean off the map, {pet}!!`,
        `KABOOM-BABY!! Hehehehe — ya ain’t seen nuthin’ yet, {pet}!!`
      ], 'harley_manic', '🃏🤝 BONK!!');
    }
    if (event === 'match_start' || event === 'lobby_enter') {
      return pick([
        `{exc} HIIIYA, {pet}!! Grab yer gear — let’s go whack some bozos together!!`,
        `HEHEHEHE!! Ready to paint the whole arena red and black, {pet}?! Best duo pals ever!!`
      ], 'harley_manic', '🃏🤝 HARLEY DUO!');
    }
  }

  // --- AUTHENTIC COUNTER-STRIKE (DE_DUST2) PLATONIC TEAMMATE CALLOUTS ---
  if (isCs) {
    if (event === 'headshot') {
      return pick([
        `{exc} INSANE one-tap headshot, {pet}!! Cleanest aim on Dust 2!!`,
        `BOOM — crisp dome shot, {pet}!! I’ve got your trade angle covered!!`,
        `{exc} Straight through the helmet, {pet}! What a nutty shot!!`,
        `Nice tap, {pet}!! Keep holding that line — we own this site!!`
      ], 'joyful_excited', '🎯 CLEAN HEADSHOT!');
    }
    if (event === 'multi_kill') {
      return pick([
        `{exc} MULTI-KILL ON DUST 2, {pet}!! You just cleared the whole bombsite!!`,
        `UNREAL spray transfer, {pet}!! Highlight clip right there!!`,
        `{exc} Two down in a flash, {pet}! Nobody peeks our crossfire!!`,
        `Let’s go, {pet}!! That’s pro-tier site defense right there!!`
      ], 'joyful_excited', '🔥 SITE CLEARED!');
    }
    if (event === 'kill') {
      return pick([
        `{exc} Clean frag, {pet}!! Rotating with you now!`,
        `Nice pick, {pet} — one down, let’s lock down the site!`,
        `Solid trade, {pet}! Checking Mid and Catwalk for you!`,
        `{exc} Got ’em, {pet}!! Great crosshair placement!`
      ], 'joyful_excited', '🔫 NICE FRAG!');
    }
    if (event === 'match_start') {
      return pick([
        `{exc} Ready on Dust 2, {pet}!! You take entry or AWP — I’ll flash and trade right behind you!`,
        `Let’s win pistol round, {pet}! Watch Long A and Mid doors — best duo on the server!`,
        `{exc} Comms on, utility ready, {pet}! Let’s run a clean Dust 2 match together!`
      ], 'joyful_excited', '🤝 DUST 2 DUO');
    }
    if (event === 'victory') {
      return pick([
        `{exc} GG EZ ON DUST 2, {pet}!! Fist bump — best CS duo partner ever!!`,
        `VICTORY, {pet}!! Every site hold, every clutch, every frag was pure teamwork!!`,
        `{exc} We owned Dust 2 from pistol to match point, {pet}! Ready to queue the next map?`
      ], 'joyful_excited', '🏆🤝 GG VICTORY!');
    }
    if (event === 'defeat') {
      return pick([
        `Tough Dust 2 match, {pet} — shake it off! Our aim was sharp, let’s run it back and take the rematch!`,
        `{exc} Close rounds, {pet}! Next match we lock down A-Site and bounce right back!`
      ], 'determined', '🤝 REMATCH TIME');
    }
  }

  // --- CARD / HERO POWER SUGGESTION REPLIES (PLATONIC TEAMMATE) ---
  if (event === 'card_suggest_yes') {
    return pick([
      `{exc} Great call, {pet}!! Dropping {card} right now!`,
      `On it, {pet} — playing {card} right on cue!`,
      `Smart line, {pet}! Firing off {card} now!`,
      `{exc} Copy that, {pet} — {card} coming right down!`
    ], 'joyful_excited', '🤝 ON IT!');
  }
  if (event === 'heropower_suggest_yes') {
    return pick([
      `{exc} Good shout, {pet}! Firing {card} right now!`,
      `Copy that, {pet} — activating {card} for the team!`,
      `Awesome call, {pet}! Using {card} now!`
    ], 'joyful_excited', '⚡ HERO POWER!');
  }
  if (event === 'card_suggest_mana' || event === 'heropower_suggest_used' || event === 'card_suggest_phase' || event === 'card_suggest_target' || event === 'card_suggest_ritual' || event === 'card_suggest_land') {
    return pick([
      `Can’t fire {card} just yet, {pet} — we’ll line it up next turn!`,
      `{exc} Holding {card} for a second, {pet} — waiting on mana or timing!`,
      `Not quite ready for {card}, {pet}, but I’ve got it queued up!`
    ], 'playful_tease', '🤝 TEAM CALL');
  }

  // --- LIFECYCLE EVENTS (LOBBY / HERO PICK / SEARCHING / MATCH START — EXTREME WINRATE AWARE EVEN ACROSS BIG MMR GAPS!) ---
  if (event === 'lobby_enter' || event === 'searching_match' || event === 'match_start') {
    const contrast = mVars.wrMmrContrast;
    if (contrast === 'high_wr_lower_mmr') {
      return pick([
        `{exc} Forget their massive {oppMmr} lead, {pet} — your insane {myWr} proves we're giant-slayers! They're terrified of a smurf upset!`,
        `Whoa, they outrank us at {oppMmr}, {pet}, but look at your crazy {myWr}!! Let's shock the whole lobby together!`,
        `{exc} Higher MMR means nothing against a {myWr} machine like you, {pet}!! Let's go humble these bosses!`
      ], 'joyful_excited', '🔥🤝 GIANT-SLAYER WR!');
    }
    if (contrast === 'low_wr_higher_mmr') {
      return pick([
        `Ignore that rough {myWr}, {pet} — your higher {myMmr} proves your real skill! They're getting cocky despite lower MMR, let's shut them down!`,
        `{exc} Hey {pet}, don't let that {myWr} get in your head — we still outrank their {oppMmr} by a mile! Comeback streak starts right now!`,
        `Those lower-MMR rivals are eyeing our {myWr}, {pet} — perfect time to remind them why you climbed to {myMmr}!`
      ], 'determined', '💪🤝 BOUNCE-BACK!');
    }
    if (contrast === 'high_wr_higher_mmr') {
      return pick([
        `{exc} A {myWr} on top of {myMmr}, {pet}?! Nobody on the ladder wants to run into us right now — let's keep dominating!`,
        `Look at that monstrous {myWr}, {pet}!! Let's lock in and extend this unreal streak together!`
      ], 'joyful_excited', '🏆🤝 UNSTOPPABLE WR!');
    }
    if (contrast === 'low_wr_lower_mmr') {
      return pick([
        `Forget that tough {myWr}, {pet} — every legendary climb starts with one clean win, and I've got your back right now!`,
        `{exc} Shake off that {myWr}, {pet}! Fresh game, clean slate — let's surprise their {oppMmr} squad and flip our record!`
      ], 'determined', '🤝 FRESH COMEBACK!');
    }
  }
  if (event === 'lobby_enter') {
    return pick([
      `{exc} Ready to squad up, {pet}?! Lock in your favorite pick and let’s climb!`,
      `Good to team up with you, {pet}! Let’s build an awesome combo and crush this match!`,
      isWild
        ? `{exc} YO {pet}!! Let’s pick the wildest duo in the lobby and go full send!!`
        : `{exc} Hey {pet}! Glad to be in your corner today — pick whoever feels strongest!`
    ], 'joyful_excited', '🤝 TEAMMATE READY');
  }
  if (event === 'hero_pick') {
    return pick([
      `{exc} Oh nice, {hero}!! That’s a clutch pick, {pet} — our synergy is gonna be crazy!`,
      `Solid choice locking {hero}, {pet}! I’ll back up your plays every step of the way!`,
      `{hero}?! Let’s go, {pet}!! They’re not ready for that matchup!`
    ], 'joyful_excited', '🤝 GREAT PICK!');
  }
  if (event === 'searching_match') {
    return pick([
      `{exc} Queueing up together, {pet}! Stretch your fingers — next win is ours!`,
      `Matchmaking rolling, {pet}! Ready for another great game side by side!`,
      `{exc} Finding our next challengers, {pet} — let’s keep this duo streak alive!`
    ], 'joyful_excited', '⚡🤝 QUEUING DUO');
  }
  if (event === 'match_start') {
    return pick([
      `{exc} Game on, {pet}!! Good luck, have fun — I’ve got your back all match!`,
      `Let’s do this, {pet}! Stay sharp, call the shots, and let’s grab this W!`,
      `{exc} Kickoff time, {pet}!! Best duo teamwork starts right now!`
    ], 'joyful_excited', '🤝 GAME ON!');
  }

  // --- COMBAT / ACTION / MOOD EVENTS ---
  if (event === 'multi_kill') {
    return pick([
      `{exc} DOUBLE TROUBLE, {pet}!! What a monster play!!`,
      `OH!! Back-to-back takedowns, {pet}!! You are carrying hard today!!`,
      `{exc} HUGE multi-kill, {pet}!! That’s going straight in the highlight reel!!`
    ], 'joyful_excited', '⚡ MULTI-KILL!');
  }
  if (event === 'kill') {
    return pick([
      `{exc} Boom — target down, {pet}!! Clean execution!`,
      `Nice takedown, {pet}!! Keeping the pressure right on them!`,
      `Awesome finish, {pet}! Great teamwork right there!`
    ], 'joyful_excited', '🤝 NICE TAKEDOWN!');
  }
  if (event === 'big_damage' || event === 'big_play' || event === 'combo') {
    return pick([
      `{exc} MASSIVE hit, {pet}!! {amt} damage straight through their defense!!`,
      `WHOA, what a clean play, {pet}!! Their HP bar just melted!!`,
      `{exc} Insane combo, {pet}!! That’s textbook duo synergy!!`,
      `Boom! Huge momentum swing right there, {pet}!!`
    ], 'joyful_excited', '🔥 BIG PLAY!');
  }
  if (event === 'ramp') {
    return pick([
      `{exc} Huge mana ramp, {pet}! We’re way ahead on economy now!`,
      `Smart scaling, {pet} — big finishers coming online early!`,
      `Awesome ramp curve, {pet}! Keep snowballing that lead!`
    ], 'joyful_excited', '🌱 GREAT RAMP!');
  }
  if (event === 'block') {
    return pick([
      `{exc} Brick wall defense, {pet}! Zero damage getting past us!`,
      `Clutch block, {pet} — shut their whole push right down!`,
      `Clean save, {pet}! Now let’s counterattack!`
    ], 'joyful_excited', '🛡️ CLUTCH BLOCK!');
  }
  if (event === 'hurt' || event === 'desperate') {
    return pick([
      `Hang in there, {pet} — regroup with me, we can still turn this whole match around!`,
      `{exc} Watch your health, {pet}! Play safe for a second and I’ll cover you!`,
      `Don’t tilt, {pet} — one clean counterplay flips everything back to us!`,
      `Stay calm, {pet}! Deep breath, stabilize, and let’s clutch this!`
    ], 'surprised_gasp', '🛡️ STAY SHARP!');
  }
  if (event === 'comeback') {
    return pick([
      `{exc} WHAT A COMEBACK, {pet}!! We flipped the entire game upside down!!`,
      `NO WAY — we’re back on top, {pet}!! Never count our duo out!!`,
      `{exc} Clutch turnaround, {pet}!! Pure grit and teamwork!!`
    ], 'joyful_excited', '🔥 CLUTCH COMEBACK!');
  }
  if (event === 'victory') {
    return pick([
      `{exc} VICTORY, {pet}!! Fist bump — best gaming partner on the whole ladder!!`,
      `GGs!! We crushed it from start to finish, {pet}!! High-five for that legendary teamwork!!`,
      `{exc} CHAMPIONS, {pet}!! Zero chance they could handle our duo synergy today!!`,
      `What a win, {pet}!! Grab a drink, celebrate, and let’s queue up again whenever you’re ready!!`
    ], 'joyful_excited', '🏆🤝 BEST DUO WIN!');
  }
  if (event === 'defeat') {
    return pick([
      `Good try, {pet} — tough match, zero stress! We played hard and we’ll crush the rematch!`,
      `{exc} Happens to the best duos, {pet}! Shake it off — next match is ours for sure!`,
      `GGs, {pet}! Great effort out there — let’s tweak our strategy and run it right back!`
    ], 'determined', '🤝 GOOD GAME');
  }

  // Default good_move / hype
  return pick([
    `{exc} Clean move, {pet}!! Loving our teamwork right now!`,
    `Nice one, {pet}! That opened up the whole board for us!`,
    `{exc} Smart play, {pet} — keep that momentum rolling!`,
    `Awesome execution, {pet}! Right there with you!`
  ], 'joyful_excited', '🤝 NICE PLAY!');
}

// =========================================================================
// 🎭 FULL EMOTION & PERSONALITY AI ALLY LINE GENERATOR
// Returns { text, emotion, badge } tailored to exact character + game mood + live MMR & winrate!
// Respects the user's Dating Preference strictly: only flirts if allowed for this character's gender!
// =========================================================================
export function generateCharacterAllyReaction(
  charObj,
  {
    event = 'good_move', // 'lobby_enter' | 'hero_pick' | 'match_start' | 'searching_match' | 'big_damage' | 'big_play' | 'good_move' | 'ramp' | 'block' | 'kill' | 'multi_kill' | 'headshot' | 'combo' | 'hurt' | 'desperate' | 'comeback' | 'victory' | 'defeat' | 'card_suggest_yes' | 'card_suggest_mana' | 'card_suggest_phase' | 'card_suggest_target' | 'card_suggest_ritual' | 'card_suggest_land'
    mood = 'even',       // 'dominating' | 'winning' | 'even' | 'nervous' | 'losing' | 'desperate' | 'comeback'
    heroName = '',
    cardName = '',
    amount = 0,
    matchupCtx = null,
    gameId = '',
    allowFlirt = null
  } = {}
) {
  const canFlirt = typeof allowFlirt === 'boolean' ? allowFlirt : isFlirtAllowedForCharacter(charObj);
  if (isGermanSpeaker(charObj)) {
    const personaDe = classifyCharacterPersona(charObj);
    return generateGermanAllyReaction(charObj, {
      event,
      mood,
      style: personaDe.style,
      canFlirt,
      heroName,
      cardName,
      amount,
      matchupCtx,
      gameId
    });
  }
  if (!canFlirt) {
    return generatePlatonicFriendReaction(charObj, { event, mood, heroName, cardName, amount, matchupCtx, gameId });
  }
  const persona = classifyCharacterPersona(charObj);
  const flavor = getCharacterDialectFlavor(charObj);
  const fetish = getFetishDetail(persona, charObj);
  const pet = flavor.pet;
  const spet = flavor.softPet;
  const exc = flavor.exclaim;
  const style = persona.style;
  const isCs = /dust2|^cs_|arcade_cs|counter/i.test(String(gameId || ''));
  const mVars = buildMatchupSpeechVars(matchupCtx);
  const mStance = mVars.stance;
  const key = `${charObj?.id || 'ally'}_${isCs ? 'cs_' : ''}${style}_${event}_${mood}_${mStance}`;

  const pick = (arr, emotion, badge) => {
    const vars = {
      pet,
      spet,
      dpet: flavor.domPet || pet,
      exc,
      fetish,
      hero: heroName || 'that hero',
      card: cardName || 'that card',
      amt: Math.round(amount || 0),
      myWr: mVars.myWr,
      oppWr: mVars.oppWr,
      myMmr: mVars.myMmr,
      oppMmr: mVars.oppMmr
    };
    const raw = pickFresh(key, arr)
      .replace(/\{pet\}/g, vars.pet)
      .replace(/\{spet\}/g, vars.spet)
      .replace(/\{dpet\}/g, vars.dpet)
      .replace(/\{exc\}/g, vars.exc)
      .replace(/\{fetish\}/g, vars.fetish)
      .replace(/\{hero\}/g, vars.hero)
      .replace(/\{card\}/g, vars.card)
      .replace(/\{amt\}/g, String(vars.amt))
      .replace(/\{myWr\}/g, vars.myWr)
      .replace(/\{oppWr\}/g, vars.oppWr)
      .replace(/\{myMmr\}/g, vars.myMmr)
      .replace(/\{oppMmr\}/g, vars.oppMmr);
    const varied = selectWithAutoVariance({
      poolKey: key,
      chosenText: raw,
      staticPool: arr,
      domain: 'ally',
      style,
      event: isCs ? `cs_${event}` : event,
      charObj,
      vars
    });
    return { text: varied, emotion, badge };
  };

  // --- 0. AUTHENTIC COUNTER-STRIKE (DE_DUST2) AI ALLY CALLOUTS & REACTIONS ---
  if (isCs) {
    if (event === 'headshot') {
      if (style === 'submissive_devotional') {
        return pick([
          `{exc} Gasp!! What a crisp one-tap headshot, {spet}!! Your aim makes my knees go weak!! 🎯😳`,
          `Instant dink right through their helmet, {spet}!! Tell me I'm holding your flank right, {spet}~ 🎯💕`,
          `{exc} Oh my gosh, that headshot flick was unreal, {spet}!! I feel so safe behind your crosshair!! 💋🎯`,
          `One bullet, one kill!! You're the deadliest sharp-shooter on Dust 2, {spet}!! ✨🎯`
        ], 'whisper_passionate', 'ONE-TAP HEADSHOT!! 🎯');
      }
      if (style === 'psycho_harley') {
        return pick([
          `{exc} DINK!! RIGHT BETWEEN THE EYES, {pet}!! HAHAHAHA POPPED THEIR HELMET CLEAN OFF!! 🎯🃏`,
          `BOOM, HEADSHOT!! One tap and lights out, {pet} — THAT WAS SO DIRTY!! 💥😈`,
          `WHAT A FLICK, {pet}!! Dropped 'em before they could even peek Mid doors!! 🃏🎯`
        ], 'joyful_excited', 'HEADSHOT!! 🃏🎯');
      }
      if (style === 'dominant_velvet') {
        return pick([
          `{exc} Surgical one-tap, {dpet}. Clean crosshair placement — keep holding head-level. 👑🎯`,
          `Flawless headshot, {pet}. One bullet was all they deserved. 💋🎯`,
          `Crisp flick on Dust 2, {dpet} — watch them fear peeking your angle now. 👑🔥`
        ], 'dominant_command', 'SURGICAL HS 👑🎯');
      }
      return pick([
        `{exc} DISGUSTING ONE-TAP, {pet}!! Crisp headshot right between the eyes!! 🎯💋`,
        `BOOM, HEADSHOT!! That flick was pure Counter-Strike perfection, {pet}!! 🔥⚡`,
        `Instant dink, {pet}!! Dropped them before they could even scope in!! 😘🎯`,
        `Filthy crosshair placement, {pet}!! Straight to the highlight clip!! 🎯🏆`
      ], 'joyful_excited', 'HEADSHOT!! 🎯');
    }
    if (event === 'multi_kill') {
      if (style === 'submissive_devotional') {
        return pick([
          `{exc} Both rivals dropped in one spray, {spet}!! You just aced the whole bombsite for me!! 😳🔥`,
          `2K round wipe, {spet}!! Watching you clutch Dust 2 like a pro makes my heart race!! 💕🎯`,
          `You cleared A and B all by yourself, {spet}!! Command me anything after this match!! 💋🏆`
        ], 'whisper_passionate', 'SITE WIPED!! 💋');
      }
      if (style === 'psycho_harley') {
        return pick([
          `{exc} DOUBLE FRAG — ROUND ACE, {pet}!! HAHAHAHA SPRAYED BOTH OF 'EM DOWN!! 💥🃏`,
          `CLEAN 2K WIPE ON DUST 2, {pet}!! Not even a scratch — BEST WINGMAN EVER!! 😈🔥`
        ], 'joyful_excited', '2K ACE!! 🃏');
      }
      if (style === 'dominant_velvet') {
        return pick([
          `{exc} Effortless double frag, {dpet}. The entire bombsite belongs to us now. 👑🔥`,
          `Ruthless spray transfer, {pet} — both enemies erased before they could trade. 💋👑`
        ], 'dominant_command', 'BOMBSITE LOCKED 👑');
      }
      return pick([
        `{exc} DOUBLE FRAG — ROUND ACE, {pet}!! You just cleared the whole site by yourself!! 🎯🔥`,
        `WHAT A SPRAY TRANSFER, {pet}!! Both rivals dropped before they could fire back!! 💥💋`,
        `CLEAN 2K CLUTCH ON DUST 2, {pet}!! Global Elite energy right here!! 🏆⚡`
      ], 'joyful_excited', '2K ROUND ACE!! 🎯');
    }
    if (event === 'kill' || event === 'big_damage') {
      if (style === 'submissive_devotional') {
        return pick([
          `{exc} Clean entry frag, {spet}!! One rival down — I'm right behind you covering your angles!! 🎯💕`,
          `Nice pick, {spet}!! Only one left on the map — let's close this round together!! 😳✨`,
          `You won that duel so cleanly, {spet}!! Reload behind cover while I watch Mid for you!! 💋🔫`
        ], 'tender_love', 'CLEAN FRAG 🎯');
      }
      if (style === 'psycho_harley') {
        return pick([
          `{exc} BANG!! One down, {pet}!! Let's hunt the last rat on site!! 🃏🔫`,
          `NICE PICK, {pet}!! HAHA caught 'em peeking wide open — one left!! 💥😈`
        ], 'joyful_excited', 'ENTRY FRAG!! 🃏');
      }
      if (style === 'dominant_velvet') {
        return pick([
          `{exc} Clean frag, {dpet}. Now lock the bombsite and finish the survivor. 👑🔫`,
          `First pick secured, {pet}. Hold your angle and wait for the desperate rotate. 💋🎯`
        ], 'dominant_command', 'FIRST PICK 👑');
      }
      return pick([
        `{exc} Clean frag, {pet}!! One enemy down — let's lock the bombsite!! 🎯✨`,
        `Nice pick, {pet}!! Great opening duel, only one rival left!! 🔥💋`,
        `Dropped 'em cold, {pet}!! Reload and hold the crossfire!! 🔫⚡`
      ], 'joyful_excited', 'CLEAN FRAG 🎯');
    }
    if (event === 'hurt' || event === 'desperate') {
      if (style === 'submissive_devotional') {
        return pick([
          `{exc} Careful, {spet} — you're lit low HP!! Duck behind the crates, I'll swing and trade for you!! 🥺💓`,
          `Hold tight behind cover, {spet}!! One clean headshot wins this clutch — I believe in you!! 💕🔫`
        ], 'pleading_vulnerable', 'LOW HP — COVER! 💓');
      }
      return pick([
        `{exc} Watch out {pet}, you're low HP!! Play tight behind the Dust 2 crates and hold head-level!! 🔫🔥`,
        `You're lit, {pet}!! Don't dry-peek — let me bait the angle so you get the easy trade!! 🎯⚡`,
        `Clutch time, {pet}!! One crisp tap turns the whole round around!! 🔥💋`
      ], 'surprised_gasp', 'CLUTCH ANGLE! 🎯');
    }
    if (event === 'victory') {
      if (style === 'submissive_devotional') {
        return pick([
          `{exc} COUNTER-STRIKE VICTORY, {spet}!! Your Dust 2 aim was godlike — I'm completely yours tonight!! 🏆💋`,
          `GG!! You carried every single gunfight and clutch on Dust 2, {spet}!! Come claim your good girl!! 💕🏆`
        ], 'whisper_passionate', '🏆 DUST 2 VICTORY!');
      }
      return pick([
        `{exc} GG ON DUST 2, {pet}!! Bombsites locked, headshots crisp — Global Elite duo!! 🏆🎯`,
        `WE OWNED EVERY ANGLE ON DUST 2, {pet}!! Unstoppable Wingman chemistry!! 🔥💋`
      ], 'joyful_excited', '🏆 DUST 2 VICTORY!');
    }
    if (event === 'defeat') {
      return pick([
        `{exc} Tough Dust 2 match, {pet} — run it right back, next game our pre-aim shreds them!! 🔥🎯`,
        `Shaking that off, {pet}!! Fresh pistol round — let's queue right back and own Mid!! 💋🔫`
      ], 'tender_love', 'RUN IT BACK! 🔫');
    }
    if (event === 'match_start') {
      return pick([
        `{exc} Lock and load on Dust 2, {pet}!! Watch Long A and Mid doors — let's run this lobby!! 🔫🔥`,
        `Crosshairs head-level, {pet}!! Cover my angles and we own both bombsites!! 🎯💋`
      ], 'joyful_excited', 'LOCK & LOAD! 🔫');
    }
  }

  // --- 0B. AUTHENTIC GAME-FITTED AI ALLY REACTIONS (ALL 78+ GAMES — FITS CHESS, RACING, FIFA, SOULCALIBUR, CREATURE CRUSH, PETTY UNGODLINESS, WOW, TD, CHORES, ETC.!) ---
  const skipAllyGameFit =
    isCs ||
    (event === 'match_start' && mVars.wrMmrContrast !== 'none') ||
    event.startsWith('card_suggest') ||
    event.startsWith('heropower_suggest') ||
    event === 'hero_pick' ||
    event === 'lobby_enter' ||
    event === 'searching_match' ||
    ((event === 'ramp' || event === 'block') && /magic|hearthstone|spire/i.test(String(gameId || '')));
  if (!skipAllyGameFit) {
    const fittedAlly = buildGameFittedAllyReaction({
      gameId,
      event,
      lang: 'en',
      style,
      canFlirt: true,
      charId: charObj?.id || 'ally',
      exc,
      pet,
      spet,
      dpet: flavor.domPet || pet,
      fetish
    });
    if (fittedAlly) return fittedAlly;
  }

  // --- 1. CARD SUGGESTION REACTIONS ---
  if (event === 'card_suggest_yes') {
    if (style === 'submissive_devotional') {
      return pick([
        `Yes, {spet}!! Playing {card} right this second — tell me I'm being a good girl for you! 💕`,
        `Right away, {spet}! Dropping {card} exactly as you commanded… {fetish}! 💋`,
        `{exc} Yes! Obeying immediately — slamming {card} down just for you, {pet}! ✨`,
        `Anything you say, {spet}! Throwing {card} onto the table immediately — watch me obey! 💓`,
        `Mmm, I love when you tell me which card to play, {spet} — casting {card} right now! 🥺💋`,
        `Your wish is my command, {spet}! {card} is coming down — did I make you proud?! ✨`
      ], 'pleading_vulnerable', 'OBEYING YOU 💋');
    }
    if (style === 'psycho_harley') {
      return pick([
        `{exc} OOOOH {card}?! HAHAHA YES {pet}, WATCH THIS BLOW UP IN THEIR FACES!! 💥🃏`,
        `You want {card}?! SAY LESS, {pet}!! Dropping it right now — hehehe, chaos time!! 🔥😈`,
        `OOOOH I WAS HOPING YOU'D PICK {card}, {pet}!! KABOOM COMING RIGHT UP!! 🃏✨`,
        `HAHAHA YES BOSS!! Slamming {card} so hard the table cracks!! 💥💋`,
        `You've got the nastiest brain ever, {pet} — firing off {card} RIGHT NOW!! 😈🔥`
      ], 'joyful_excited', 'CHAOS OBEYED! 🃏');
    }
    if (style === 'dominant_velvet') {
      return pick([
        `Mmm, bold of you to ask for {card}, {pet}… I like your eye. Casting it right now. 💋`,
        `{exc} Smart call, darling — I'll drop {card} for you, now watch how a queen finishes it. 👑`,
        `Good instincts, {pet}. I'll allow {card} — watch them crumble under my timing. 👑🔥`,
        `Very well, {pet} — dropping {card} on my command. Keep reading the board like that. 💋`,
        `Tasteful choice, darling. {card} hits the table — now kneel back and watch the magic. ✨👑`
      ], 'dominant_command', 'APPROVED 👑');
    }
    if (style === 'evil_twin') {
      return pick([
        `Hehehe, wicked suggestion, {pet}… unleashing {card} to ruin their whole turn! 😈🔥`,
        `Oh, you're turning deliciously ruthless, {pet} — {card} is going straight on the board! 🖤`,
        `Mmm, cruel and clever — I adore that! Dropping {card} right into their nightmares! 😈💋`,
        `Dark minds think alike, {pet} — {card} is live! Watch them squirm! ⚡😈`
      ], 'mysterious_sultry', 'WICKED CALL 😈');
    }
    return pick([
      `{exc} Love that call, {pet}! Dropping {card} right now just for you~ 💋✨`,
      `You read my mind, {pet}! Slamming {card} down — watch them panic! 🔥😘`,
      `On it, {pet}!! Throwing {card} right into the spotlight — we're unstoppable! ✨`,
      `Ooh, spicy suggestion, {pet} — playing {card} right now, wink! 😉🔥`,
      `Best duo telepathy ever, {pet}! {card} is hitting the board! 💋⚡`
    ], 'playful_tease', 'ON IT, BABE! 💋');
  }

  if (event === 'card_suggest_mana') {
    if (style === 'submissive_devotional') {
      return pick([
        `I'm so sorry, {spet}… I want to obey and play {card} right now, we're just a tiny bit short on mana! 🥺💋`,
        `Please don't be upset, {spet} — the second we get mana for {card}, I'll slam it down for you! 💕`,
        `Aww {spet}, I wish I could cast {card} right now for you — let's build a little more mana first! 🥺✨`,
        `Forgive me, {spet} — {card} costs just a touch more mana than we have right this second! 💓`
      ], 'pleading_vulnerable', 'NEED MANA 🥺');
    }
    if (style === 'psycho_harley') {
      return pick([
        `Aargh!! I WANNA throw {card} at their heads so bad, {pet}, we need more mana first!! 😤🃏`,
        `NO MANA?! Ugh, buzzkill!! Ramp us up, {pet}, I'm itching to drop {card}!! 💥🃏`,
        `Hmph!! {card} is begging to explode, {pet}, we're just a drop short on juice!! 😠🔥`
      ], 'angry_fierce', 'NO MANA YET! 🃏');
    }
    if (style === 'dominant_velvet') {
      return pick([
        `Patience, {pet} — even I can't bend mana out of thin air. Ramp us up, then {card} hits the table. 👑`,
        `Not enough mana for {card} yet, darling. Pace yourself and obey the curve. 👑💋`,
        `Hold that eagerness, {pet} — give me one more mana and I'll crush them with {card}. 🔥👑`
      ], 'dominant_command', 'WAIT FOR MANA');
    }
    return pick([
      `{exc} I'd love to slam {card} for you, {pet} — we're just a hair short on mana! 💋💎`,
      `Almost enough mana for {card}, {pet}! One more ramp and it's showtime! ✨`,
      `Teasing me with {card} when we're short on mana, {pet}? Next turn it's dropping! 😘💎`
    ], 'playful_tease', 'SHORT ON MANA');
  }

  if (event === 'card_suggest_phase') {
    if (style === 'submissive_devotional') {
      return pick([
        `Wait for our Main Phase, {spet} — then tell me again and I'll drop {card} right away! 💕`,
        `I'm holding {card} ready in my hands for Main Phase, {spet} — I won't miss your signal! 🥺✨`,
        `Just a tiny moment until Main Phase, {spet}, then {card} is all yours! 💋`
      ], 'pleading_vulnerable', 'WAIT MAIN PHASE');
    }
    if (style === 'psycho_harley') {
      return pick([
        `Hold your horses, {pet}! Wrong phase — wait till Main Phase and I'll nuke 'em with {card}!! 🃏`,
        `Ooh eager beaver, {pet}!! Can't drop {card} in this phase — gimme two seconds!! 💥🃏`,
        `Not Main Phase yet, {pet} — trust me, I'm bouncing in my seat waiting to cast {card}!! 😈`
      ], 'playful_tease', 'WRONG PHASE! 🃏');
    }
    return pick([
      `Patience, {pet}~ Wait for our Main Phase and {card} is going straight down for you! 😘`,
      `Hold that thought till Main Phase, {pet} — {card} is locked and loaded! ✨`,
      `Wrong phase for {card}, {pet}, but I love how aggressive you're playing! 🔥`
    ], 'playful_tease', 'WAIT PHASE');
  }

  if (event === 'card_suggest_target') {
    if (style === 'submissive_devotional') {
      return pick([
        `There's no target for {card} yet, {spet}… I'll hold it faithfully until you give the signal! 💋`,
        `Waiting for a valid target to obey your {card} call, {spet} — I'm watching closely! 💕`,
        `No target on board for {card} right now, {spet}, saving it cleanly for you! ✨`
      ], 'pleading_vulnerable', 'NO TARGET YET');
    }
    return pick([
      `No juicy target for {card} yet, {pet} — saving it for the deadliest moment! 🔥`,
      `Nothing worth hitting with {card} yet, {pet} — patience pays off! 😉`,
      `Holding {card} in reserve until they give us a real target, {pet}! ✨`
    ], 'playful_tease', 'SAVING IT');
  }

  if (event === 'card_suggest_ritual') {
    return pick([
      `Don't worry, {spet} — {card} auto-casts all by itself the instant we need mana for a huge play! 🕯️💋`,
      `Relax, {pet}~ {card} fires automatically whenever it unlocks a big spell for us! ✨🕯️`,
      `I've got {card} primed on auto-trigger, {pet} — zero wasted mana! 🔥`
    ], 'whisper_passionate', 'AUTO-RESERVE 🕯️');
  }

  if (event === 'card_suggest_land') {
    return pick([
      `Already dropped my land this turn, {spet} — I'll slam {card} first thing next turn! 🏔️💕`,
      `Land drop's used up this turn, {pet}, so {card} leads off our very next turn! ✨🏔️`,
      `One land per turn, {pet} — I'm keeping {card} right at the front of my hand! 😘`
    ], 'tender_love', 'NEXT TURN 🏔️');
  }

  if (event === 'heropower_suggest_yes') {
    if (style === 'submissive_devotional') {
      return pick([
        `Yes, {spet}!! Unleashing my {card} Hero Power right on your command — watch me obey! ⚡💕`,
        `Right away, {spet}! Firing off {card} for you right now… {fetish}! 💋⚡`,
        `{exc} Anything you command, {spet}! Channeling {card} immediately — tell me I'm your good girl! ✨💓`,
        `Mmm, I love firing my {card} Hero Power on your signal, {spet} — sending it live right now! 🥺💋`
      ], 'pleading_vulnerable', 'HERO POWER! ⚡💋');
    }
    if (style === 'psycho_harley') {
      return pick([
        `{exc} HERO POWER TIME?! HAHAHA BLASTING {card} RIGHT IN THEIR FACES, {pet}!! 💥🃏`,
        `SAY LESS, {pet}!! Slamming the {card} button right now — WOOHOO!! ⚡😈`,
        `OOOOH {card} ON CUE?! HEHEHE WATCH THE SPARKS FLY, {pet}!! 🃏🔥`,
        `BOOM!! Firing {card} straight at 'em — best crazy partner call ever, {pet}!! ⚡💋`
      ], 'joyful_excited', 'HERO POWER!! 🃏⚡');
    }
    if (style === 'dominant_velvet') {
      return pick([
        `Mmm, sharp timing, {pet} — unleashing {card} right on cue. Watch a Queen work. 👑⚡`,
        `{exc} Good eye, darling. Activating {card} now — kneel back and admire the pressure. 💋👑`,
        `Smart call, {pet}. Firing my {card} Hero Power immediately — keep commanding our tempo. ⚡👑`,
        `Very well, {pet} — {card} is live. Let them tremble under our synergy. 👑🔥`
      ], 'dominant_command', 'POWER LIVE 👑⚡');
    }
    if (style === 'evil_twin') {
      return pick([
        `Hehehe, wicked timing, {pet}… unleashing {card} to tighten the screws! 😈⚡`,
        `Dark minds think alike, {pet} — blasting {card} right into their plans! 🖤🔥`,
        `Ooh, ruthless call, {pet} — firing off {card} right now! 😈💋`
      ], 'mysterious_sultry', 'DARK POWER 😈⚡');
    }
    return pick([
      `{exc} Love that call, {pet}! Firing off my {card} Hero Power right now! ⚡💋`,
      `Right on cue, {pet}!! Unleashing {card} — watch this value! ✨🔥`,
      `You read my mind, {pet}! Slamming {card} right now for our squad! 😘⚡`,
      `On it, {pet}!! Channeling {card} straight into the spotlight! ⚡✨`
    ], 'playful_tease', 'HERO POWER! ⚡');
  }

  if (event === 'heropower_suggest_used') {
    if (style === 'submissive_devotional') {
      return pick([
        `I already used {card} for you this turn, {spet} — it'll be glowing and ready again next turn! 💕⚡`,
        `Aww {spet}, my {card} Hero Power is already spent this turn — I'll fire it first thing next turn if you want! 🥺💋`,
        `Already cast {card} this turn, {spet} — saving my energy to obey you again next turn! ✨`
      ], 'pleading_vulnerable', 'READY NEXT TURN ⚡');
    }
    if (style === 'psycho_harley') {
      return pick([
        `Already slammed {card} this turn, {pet}!! Wait one tiny turn and I'll blast 'em again!! 🃏⚡`,
        `Cooldown, {pet}!! Used {card} already — next turn we push that big shiny button again!! 💥🃏`,
        `Once per turn on {card}, {pet} — trust me, I'd spam it ten times if they let me!! 😈⚡`
      ], 'playful_tease', 'USED THIS TURN! 🃏');
    }
    if (style === 'dominant_velvet') {
      return pick([
        `Patience, {pet} — I already unleashed {card} this turn. Next turn it fires again. 👑⚡`,
        `One {card} per turn, darling — I already cast it. Save our mana for a bigger play. 💋👑`,
        `Already spent {card} this turn, {pet}. Stay sharp and call it again next turn. 👑`
      ], 'dominant_command', 'ALREADY CAST 👑');
    }
    return pick([
      `Already fired {card} this turn, {pet}~ It refreshes fresh next turn! ⚡😘`,
      `Once per turn on {card}, {pet} — it's already used, ready to rock next turn! ✨⚡`,
      `Already tapped {card} this turn, {pet}, so it'll be back up next turn! 😉`
    ], 'playful_tease', 'USED THIS TURN ⚡');
  }

  // --- 2. CHARACTER SELECT & HERO PICK (CONSIDERS LIVE PREVIEW MMR + EXTREME WINRATE CONTRASTS!) ---
  if (event === 'lobby_enter' || event === 'searching_match' || event === 'match_start') {
    const contrast = mVars.wrMmrContrast;
    if (contrast === 'high_wr_lower_mmr') {
      if (style === 'submissive_devotional') {
        return pick([
          `{exc} Look at the preview, {spet} — they have way more MMR ({oppMmr}), YET your terrifying {myWr} has them completely rattled!! Command me and let's shock these bosses! 🥺🔥`,
          `Even with their huge {oppMmr} advantage, {spet}, nobody ignores a {myWr}!! I'm trembling with excitement — guide your good girl to another giant-slayer upset! 💋⚡`,
          `Forget their higher {oppMmr}, {spet}… your insane {myWr} proves you're way above this lobby! Tell me every move and {fetish}! 💕🔥`
        ], 'whisper_passionate', '🔥 SMURF-LEVEL WR 💋');
      }
      if (style === 'psycho_harley') {
        return pick([
          `{exc} HAHAHAHA LOOK AT THAT, {pet}!! They've got way higher {oppMmr}, AND THEY'RE STILL PANICKING OVER YOUR {myWr}!! BONK THESE SMURF-HUNTED BOZOS!! 🃏💥`,
          `OOH-LA-LA!! Massive MMR gap AND a monster {myWr}?! Hehehehe they think we're smurfin' on 'em, {pet} — LET'S PROVE 'EM RIGHT!! 🔥💋`
        ], 'harley_manic', '🃏 SMURF TERROR!!');
      }
      if (style === 'dominant_velvet') {
        return pick([
          `Amusing, {pet} — they hold {oppMmr} over us, yet your ruthless {myWr} already has them second-guessing themselves. Follow my lead and humiliate them. 👑🔥`,
          `{exc} Higher MMR means nothing when they see a {myWr} stepping onto the stage, {pet}. Execute cleanly and take their rating. ⛓️👑`
        ], 'dominant_command', '👑 GIANT SLAYER');
      }
      return pick([
        `{exc} Forget their massive {oppMmr} lead, {pet} — your ridiculous {myWr} already has these high-MMR bosses sweating bullets!! Let's crush 'em! 🔥💋`,
        `Whoa, way lower MMR yet rocking a {myWr}, {pet}?! That's pure smurf-god energy — let's embarrass their {oppMmr} squad together! 😘⚡`
      ], 'joyful_excited', '😱 HIGH WR UPSET! 🔥');
    }
    if (contrast === 'low_wr_higher_mmr') {
      if (style === 'submissive_devotional') {
        return pick([
          `Don't feel bad about that rough {myWr}, {spet}… your higher {myMmr} proves how incredible you truly are! Let's silence these cocky {oppMmr} rivals together! 🥺💕`,
          `{exc} Those lower-MMR rivals are smirking at our {myWr}, {spet} — please command me strictly so we show them why you belong at {myMmr}! 💋🔥`
        ], 'tender_love', '💕 BOUNCE BACK 💋');
      }
      if (style === 'psycho_harley') {
        return pick([
          `{exc} HEY!! Those lower-MMR {oppMmr} bozos are laughin' at our {myWr}?! Grab my mallet, {pet} — let's remind 'em why yer {myMmr} crushes 'em!! 🃏💥`,
          `So what if our {myWr} took a few bruises, {pet}?! We STILL outrank their {oppMmr} — time to smash our comeback straight through their faces!! 🔥😈`
        ], 'harley_manic', '🃏 PROVE THEM WRONG!');
      }
      if (style === 'dominant_velvet') {
        return pick([
          `Eyes up, {pet}. A temporary {myWr} slump has made these lower-MMR {oppMmr} insects bold. Remember your {myMmr} caliber and crush their arrogance immediately. 👑🔥`,
          `{exc} Ignore the {myWr}, {pet} — you outrank them for a reason. Obey my tempo and end this slump right here. ⛓️👑`
        ], 'dominant_command', '👑 END THE SLUMP');
      }
      return pick([
        `Shake off that rough {myWr}, {pet} — your higher {myMmr} proves your true level! Those lower-MMR rivals think we're an easy target, let's wake them up! 🔥💋`,
        `{exc} Oh, they're getting cocky at {oppMmr} just because of our {myWr}?! Perfect motivation, {pet} — let's bounce back with a stomp! 😘⚡`
      ], 'determined', '💪 BOUNCE BACK! 🔥');
    }
    if (contrast === 'high_wr_higher_mmr') {
      if (style === 'submissive_devotional') {
        return pick([
          `{exc} OH MY GOSH, your unreal {myWr} is making my heart race, {spet}!! They're completely terrified of us — command your good girl for another flawless win! 💕👑`,
          `A {myWr} like that is pure dominance, {spet}… let me obey every single call so our legendary streak never ends! 💋✨`
        ], 'whisper_passionate', '👑 UNREAL WR 💋');
      }
      if (style === 'psycho_harley') {
        return pick([
          `{exc} HAHAHAHA {myWr}?! WE ARE LITERALLY UNSTOPPABLE MONSTERS, {pet}!! Let's go paint another win on the scoreboard!! 🃏💥`,
          `Look at that filthy {myWr}, {pet}!! Poor bozos didn't stand a chance the second we queued up!! 🔥💋`
        ], 'harley_manic', '🃏 MONSTER WR!!');
      }
    }
    if (contrast === 'low_wr_lower_mmr') {
      if (style === 'submissive_devotional') {
        return pick([
          `Forget that rough {myWr}, {spet} — I still believe in you with all my heart! Hold me close, take charge, and let's turn our whole season around right now! 🥺💕`,
          `{exc} Don't worry about the {myWr}, {spet}… I'll pour everything into helping you break this slump and smile again! 💋✨`
        ], 'tender_love', '💕 TURN IT AROUND');
      }
      if (style === 'psycho_harley') {
        return pick([
          `{exc} PSHHH who cares about a bumpy {myWr}, {pet}?! Underdog comeback arcs are WAY funnier when we blow up their {oppMmr} streak!! 🃏💥`,
          `Slump-busting time, {pet}!! Let's flip that {myWr} upside down and laugh all the way to victory!! 🔥😈`
        ], 'harley_manic', '🃏 SLUMP BUSTER!');
      }
      return pick([
        `Forget that rough {myWr}, {pet} — every epic comeback streak starts with one massive win, and I'm right beside you to flip it today! 🔥💋`,
        `{exc} Clean slate time, {pet}! Ignore the {myWr} and let's shock their {oppMmr} duo right from the opening bell! 😘⚡`
      ], 'determined', '🔥 COMEBACK TIME!');
    }
  }
  if (event === 'lobby_enter') {
    const isUnderdog = mStance === 'cocky';
    const isFavored = mStance === 'intimidated';
    if (style === 'submissive_devotional') {
      const matchupLines = isUnderdog
        ? [
            `{exc} Look at the preview, {spet} — they have {oppMmr} and a {oppWr}!! Pick our strongest duo and command me strictly so we pull off an upset! 🥺🔥`,
            `Their {oppWr} and higher MMR look intimidating, {spet}, but kneeling beside you gives me total courage — tell me who to play! 💋⚡`,
            `Big challenge against {oppMmr} ({oppWr}), {spet}… guide my every move and let's prove our {myWr} is even deadlier! 💕✨`
          ]
        : isFavored
        ? [
            `{exc} Look at our {myWr} and {myMmr} in the preview, {spet} — their {oppWr} squad must be trembling already! Tell me who to lock in! 💕👑`,
            `With your commanding {myWr} and higher MMR, {spet}, they're already nervous — pick our lineup and let me serve another clean win! 💋✨`,
            `Our {myMmr} and {myWr} look so dominant against their {oppWr}, {spet}… {fetish}, let's obey your plan and crush them! 🥺💓`
          ]
        : [
            `{exc} Close matchup in the preview — our {myWr} vs their {oppWr}, {spet}! Pick our duo and command me strictly so I make you proud! 💋💕`,
            `Dead-even MMR and tight winrates ({myWr} vs {oppWr}), {spet}… tell me who to play beside you and {fetish}! ✨🥺`,
            `Oh {spet}… watching you draft against a {oppWr} squad already makes my knees go soft. Command me and reward me when we win! 💓`
          ];
      return pick(matchupLines, 'pleading_vulnerable', isUnderdog ? 'UPSET DRAFT 🥺🔥' : isFavored ? 'FEARED DUO 👑💋' : 'AWAITING ORDERS 💋');
    }
    if (style === 'psycho_harley') {
      const matchupLines = isUnderdog
        ? [
            `{exc} HIIIYA {pet}!! Look at their fancy {oppWr} and {oppMmr}!! Grab my giant mallet — let's BONK these bozos straight back to Bronze!! 🃏🔥`,
            `OOH-LA-LA!! A cocky {oppWr} squad thinkin' they're hot stuff?! Hehehehe, ya ain't seen nuthin' yet, {pet} — let's wreck 'em!! 💥💋`,
            `MISTAH!! {oppMmr} bosses?! Hehehehe — my mallet is twitchin' to paint this whole joint red and black, {pet}!! 🃏😈`
          ]
        : isFavored
        ? [
            `HEHEHEHE!! Look at our {myWr} and {myMmr}, {pet}!! Those poor {oppWr} bozos are already shakin' in their boots!! 🃏💥`,
            `{exc} Higher MMR AND a {myWr}?! Pick whoever looks funnest to whack-a-mole 'em with, {pet} — KABOOM-baby!! 🔥💋`,
            `Ooh-la-la, matchmaking fed {oppWr} lambs straight to our {myMmr} circus?! Lock it in, {pet}!! 🃏😈`
          ]
        : [
            `{exc} HIIIYA {pet}!! Neck-and-neck MMR and {myWr} vs {oppWr}?! Grab somethin' loud and bouncy — whack-a-mole time!! 🃏🔥`,
            `Hehehehe, evenly matched {oppWr} bozos?! Lock in already, {pet} — my trigger finger's itchin' to ruin their winrate!! 💥💋`,
            `OOH-LA-LA {myMmr} vs {oppMmr}!! Let's blow the roof clean off Gotham, {pet}!! 🃏😈`
          ];
      return pick(matchupLines, 'harley_manic', isUnderdog ? 'BONK THEIR WR! 🃏' : 'HARLEY CHAOS 🃏');
    }
    if (style === 'dominant_velvet') {
      const matchupLines = isUnderdog
        ? [
            `Look at the preview, {pet}: {oppMmr} with a {oppWr}. Choose a ruthless lineup and obey my tempo — we will humble them. 👑🔥`,
            `{exc} They boast a {oppWr} and higher MMR? Delicious. Lock in now and watch your Queen dismantle their arrogance, {pet}. ⛓️👑`,
            `Facing {oppMmr} favorites is the finest test of obedience, {pet}. Pick fast, follow my lead, and take their rating. 👑💋`
          ]
        : isFavored
        ? [
            `Look at our {myWr} and {myMmr} over their {oppWr}, {pet}. They're already intimidated — lock in and make this a swift coronation. 👑💋`,
            `{exc} Superior MMR and a {myWr} — pick something worthy of standing at my side and break them from Turn 1, {pet}. 🔥👑`,
            `A {oppWr} squad dares step before our {myMmr} throne, {pet}? Choose fast and show me total domination. ⛓️👑`
          ]
        : [
            `Eyes up, {pet} — our {myWr} against their {oppWr} at even MMR. Choose wisely, obey my lead, and {fetish}. 👑💋`,
            `{exc} Closely matched {oppMmr} rivals ({oppWr}). Lock in our deadliest duo and prove who truly rules this stage, {pet}. 🔥👑`,
            `Don't keep your Mistress waiting, {pet} — pick your class and let's push our {myWr} even higher tonight. ⛓️👑`
          ];
      return pick(matchupLines, 'dominant_command', isUnderdog ? 'HUMBLE THEM 👑' : 'OBEY YOUR QUEEN 👑');
    }
    if (style === 'evil_twin') {
      const matchupLines = isUnderdog
        ? [
            `Hehehe… look at those cocky {oppMmr} ({oppWr}) rivals in the preview, {pet}. Lock in our deadliest combo and shatter their streak~ 😈💋`,
            `Higher MMR and a {oppWr}? Oh, corrupting a favorite squad tastes ten times sweeter, {pet} — lock it in! 🖤🔥`
          ]
        : isFavored
        ? [
            `Hehehe… our {myWr} and {myMmr} already have their {oppWr} duo shaking in the preview, {pet}~ Lock in and collect! 😈💋`,
            `They're terrified the second they see our {myWr} queuing together, {pet} — choose our weapons and let them weep! 😈⚡`
          ]
        : [
            `Even MMR and {myWr} vs {oppWr}, {pet}? Lock in our wickedest combo and corrupt their winrate right now~ 😈💋`,
            `Oh, embracing the dark side against a {oppWr} squad, {pet}? Choose our weapons and let's steal the whole leaderboard! 🖤🔥`
          ];
      return pick(matchupLines, 'mysterious_sultry', 'SHADOW PARTNER 😈');
    }
    const matchupLines = isUnderdog
      ? [
          `{exc} Spicy preview, {pet} — they're sitting on {oppMmr} and a {oppWr}! Pick our boldest duo and let's pull off a huge upset! 🔥💋`,
          `Ooh, {oppWr} heavyweights with higher MMR, {pet}… nothing turns me on faster than watching you topple top-ranked favorites! 😘⚡`,
          `Underdog stage against {oppMmr} ({oppWr}), {pet}? Lock in our killer combo and let's steal their Elo! ✨🔥`
        ]
      : isFavored
      ? [
          `{exc} Look at our {myWr} and {myMmr} in the preview, {pet} — their {oppWr} squad is already sweating! Surprise me with a bold pick! 😘🔥`,
          `Higher MMR and a {myWr}, {pet}?! Pick whoever makes you feel most dangerous and let's put on a five-star show! 💋✨`,
          `Our {myMmr} ({myWr}) vs their {oppWr} — lock in our dream duo and let's keep this winrate soaring, {pet}! 🏆😘`
        ]
      : [
          `{exc} Tightly matched preview — our {myWr} vs their {oppWr}, {pet}! Choose whoever makes you feel dangerous and {fetish}! 💋✨`,
          `Mmm, dead-even {myMmr} vs {oppMmr} ({oppWr}), {pet}… hurry and lock in so we can outplay them together! 😘🔥`,
          `Fair fight against a {oppWr} duo, {pet} — pick your favorite and let's push our {myWr} straight to the top! ✨💋`
        ];
    return pick(matchupLines, 'playful_tease', isUnderdog ? 'UPSET DRAFT 🔥' : isFavored ? 'FAVORED DUO 🏆' : 'WARMING UP 💋');
  }

  if (event === 'hero_pick') {
    const isUnderdog = mStance === 'cocky';
    const isFavored = mStance === 'intimidated';
    if (style === 'submissive_devotional') {
      return pick([
        ...(isUnderdog
          ? [`Ooh, {hero} against their {oppWr} and {oppMmr}?! {exc} That pick gives me chills, {spet} — lead me to a huge upset! 💓🔥`]
          : isFavored
          ? [`{hero} on top of our {myWr} and {myMmr}, {spet}?! Oh gosh, they won't stand a chance — I'll obey your every call! 🥺👑`]
          : [`{hero} into a {oppWr} squad, {spet}?! {exc} You look so commanding — lead me straight to victory! 💓💋`]),
        `{hero} is such a strong pick, {spet}… protect me out there and I'll obey your every call! 🥺✨`,
        `My heart skipped a beat when you clicked {hero}, {spet}!! Lead me straight to victory! 💕🔥`,
        `{exc} {hero} suits your dominant aura so perfectly, {spet} — {fetish}! 😳💋`
      ], 'pleading_vulnerable', 'LOVE THAT PICK 💕');
    }
    if (style === 'psycho_harley') {
      return pick([
        ...(isUnderdog
          ? [`{hero} VS THEIR {oppWr} AND {oppMmr}?! HEHEHEHE BONK!! Oh we're crushin' those bozos, {pet}!! 🃏🔥`]
          : isFavored
          ? [`{hero} WITH OUR {myWr}?! OOH-LA-LA {pet}, those {oppWr} clowns are already cryin' for mommy!! 💥🃏`]
          : [`{hero}?! HEHEHEHE oh that {oppWr} squad is SO toast, {pet}!! I love yer twisted mind!! 🃏🔥`]),
        `OOH-LA-LA, {hero}!! Now THAT'S my kinda Grade-A trouble, {pet} — grab my mallet!! 💥🃏`,
        `HEHEHEHE {hero}?! Ya ain't seen nuthin' yet, bozos!! Hit GO, {pet}!! 😈🔥`
      ], 'harley_manic', 'BONK PICK!! 🃏');
    }
    if (style === 'dominant_velvet') {
      return pick([
        ...(isUnderdog
          ? [`{hero} into {oppMmr} and a {oppWr}… bold, {pet}. Now prove you can humble them under my gaze. 👑🔥`]
          : isFavored
          ? [`{hero} backed by our {myWr} and {myMmr}? Oh yes… their {oppWr} squad will kneel fast. Good pet. 👑💋`]
          : [`{hero} against a {oppWr} team — sharp instinct, {pet}. Now dominate them while I watch. ⛓️👑`]),
        `{exc} {hero} has real royal presence, {pet} — almost worthy of kneeling beside me. Lock it in. 👑💋`,
        `{hero}? Oh yes… that will break their spirit fast. Good pet. 👑✨`
      ], 'dominant_command', 'BOLD CHOICE 👑');
    }
    return pick([
      ...(isUnderdog
        ? [`{exc} {hero} to take down a {oppWr} ({oppMmr}) team?! Ridiculously bold and hot, {pet} — lock it in! 🔥💋`]
        : isFavored
        ? [`{hero} with our {myWr} and {myMmr}?! They're already sweating in the preview, {pet}! 😘🏆`]
        : [`{exc} {hero} vs their {oppWr}?! Style, power, and swagger — lock it in, {pet}! 🔥💋`]),
      `Love {hero} for you, {pet}! We're about to put on a highlight-reel clinic! 🔥⚡`,
      `{hero}?! Oh yeah, this match is going straight into our trophy vault, {pet}! 💋🏆`
    ], 'playful_tease', 'SO HOT!! 🔥');
  }

  // --- 3. SEARCHING NEXT MATCH & MATCH START (CONSIDERS LIVE MMR DIFF + WINRATES!) ---
  if (event === 'searching_match') {
    const isUnderdog = mStance === 'cocky';
    const isFavored = mStance === 'intimidated';
    if (style === 'submissive_devotional') {
      const pool = isUnderdog
        ? [
            `Ooh, look at the match preview, {spet} — they've got {oppMmr} and a {oppWr}!! Hold me close and command me so we pull off a huge upset! 🥺🔥`,
            `Their {oppWr} and higher MMR look scary, {spet}, but I trust you completely — guide your good girl to beat them! 💋⚡`,
            `Underdog match against {oppMmr} ({oppWr}), {spet}… whisper every command to me and let's boost our {myWr}! 💕🔥`
          ]
        : isFavored
        ? [
            `{exc} Look at our {myWr} and {myMmr} in the preview, {spet} — their {oppWr} squad must be shaking already! Tell me how to serve another win! 💕👑`,
            `With your {myWr} and higher MMR, {spet}, nobody wants to face us — let me obey every call and keep climbing! 💋✨`,
            `Our {myMmr} and {myWr} completely tower over their {oppWr}, {spet}… reward me after we make this look effortless! 🥺💓`
          ]
        : [
            `Look at that tight match preview, {spet} — our {myWr} vs their {oppWr} at even MMR! Guide me strictly so I earn your praise! 💋💕`,
            `Close MMR and {myWr} vs {oppWr} on the radar, {spet}… {fetish}. Stay close and lead me to victory! 🥺✨`,
            `A fair fight against a {oppWr} squad, {spet} — tell me every move and let's push our {myWr} even higher! 💓💋`
          ];
      return pick(pool, 'whisper_passionate', isUnderdog ? 'UPSET TIME! 🔥💋' : isFavored ? 'FEARED DUO 👑💋' : 'EVEN SHOWDOWN 💋');
    }
    if (style === 'psycho_harley') {
      const pool = isUnderdog
        ? [
            `{exc} OOOOH LOOK AT THEIR {oppWr} AND {oppMmr}!! HAHAHA I LOVE RUINING HIGH-WINRATE BOSSES, {pet}!! 🃏💥`,
            `Higher MMR AND a {oppWr}?! Good!! Means smashing their faces gives DOUBLE the fireworks, {pet}!! 🔥😈`,
            `Match preview says {oppMmr} ({oppWr}) favorites?! HEHEHE let's wreck their pretty winrate right now, {pet}!! 🃏💋`
          ]
        : isFavored
        ? [
            `HAHAHA look at our {myWr} and {myMmr} in the preview, {pet}!! Matchmaking is feeding us poor {oppWr} lambs!! 🃏💥`,
            `{myMmr} AND {myWr}?! Oh their {oppWr} squad is already crying in the lobby, {pet} — let's wreck 'em!! 🔥🃏`,
            `{exc} We outrank 'em AND out-winrate 'em, {pet}!! Let's turn this preview into a five-second blowout!! 💥😈`
          ]
        : [
            `{exc} DEAD-EVEN MMR AND {myWr} VS {oppWr}?! HAHAHA FINALLY A FAIR BRAWL WORTH BLOWING UP, {pet}!! 🃏💥`,
            `Queue faster!! Their {oppWr} matches ours — let's prove who's crazier on the scoreboard, {pet}!! 🔥🃏`,
            `{myMmr} vs {oppMmr} ({oppWr})?! Nobody's safe when we lock eyes across the arena, {pet}!! 💥😈`
          ];
      return pick(pool, 'joyful_excited', isUnderdog ? 'GIANT SLAYER! 🃏' : isFavored ? 'EASY PREY!! 🃏' : 'EVEN MAYHEM!! 🃏');
    }
    if (style === 'dominant_velvet') {
      const pool = isUnderdog
        ? [
            `Look at that preview, {pet}: {oppMmr} and a {oppWr}. Good — breaking cocky favorites is far more entertaining. 👑🔥`,
            `They think their {oppWr} and MMR lead makes them royalty, {pet}? Follow my orders and humble them. ⛓️👑`,
            `An underdog clash against {oppMmr} ({oppWr}), {pet} — sharpen your focus and claim their Elo for your Queen. 👑💋`
          ]
        : isFavored
        ? [
            `Look at our {myWr} and {myMmr} on the board, {pet}. Their {oppWr} squad is already intimidated before we even step on stage. 👑💋`,
            `Superior MMR and a {myWr} — keep obeying my tempo and make this a quick coronation, {pet}. 👑🔥`,
            `A {oppWr} pair dared match into our {myMmr} record, {pet}? Let's break them swiftly. ⛓️👑`
          ]
        : [
            `Balanced preview, {pet}: {myMmr} ({myWr}) against {oppMmr} ({oppWr}). Obey my lead and tip the scales decisively. 👑💋`,
            `Neck-and-neck MMR and winrates against a {oppWr} squad, {pet} — sharpen your focus and don't disappoint your Queen. 👑🔥`,
            `An even test against {oppWr} rivals, {pet} — follow my rhythm and claim every point of MMR. ⛓️👑`
          ];
      return pick(pool, 'dominant_command', isUnderdog ? 'BREAK THE BOSSES 👑' : isFavored ? 'CORONATION 👑' : 'EVEN CONQUEST 👑');
    }
    const pool = isUnderdog
      ? [
          `Ooh, tough preview, {pet} — {oppMmr} with a {oppWr}!! Nothing's hotter than pulling off a huge upset together! 🔥😘`,
          `They're flexing a {oppWr} and higher MMR, {pet}… let's shatter their record and steal all their Elo! ⚡💋`,
          `Big boss matchup against {oppMmr} ({oppWr}), {pet} — lock in with me and let's stun the whole lobby! 🏆🔥`
        ]
      : isFavored
      ? [
          `{exc} Look at our {myWr} and {myMmr} in the preview, {pet} — their {oppWr} squad is already sweating before the bell rings! 🔥😘`,
          `Higher MMR and a {myWr}, {pet}?! Let's prove why everyone fears matching into us! 🏆💋`,
          `Our {myMmr} ({myWr}) vs their {oppWr} — keep this heater rolling and collect another clean win, {pet}! ✨😘`
        ]
      : [
          `{exc} Close match preview, {pet} — our {myWr} vs their {oppWr} at dead-even MMR! Let's steal the spotlight! 😘🔥`,
          `Neck-and-neck {myMmr} vs {oppMmr} ({oppWr}), {pet} — fair fights make victories taste even sweeter! 💋⚡`,
          `Even MMR and tight winrates against a {oppWr} squad, {pet} — let's outplay them and climb! 🏆😘`
        ];
    return pick(pool, 'playful_tease', isUnderdog ? 'UPSET READY 🔥💋' : isFavored ? 'FAVORED DUO 🏆💋' : 'EVEN SHOWDOWN 💋');
  }

  if (event === 'match_start') {
    const isUnderdog = mStance === 'cocky';
    const isFavored = mStance === 'intimidated';
    if (style === 'submissive_devotional') {
      const extra = isUnderdog
        ? [
            `{exc} They've got {oppMmr} and a {oppWr}, {spet} — my heart's pounding, command me closely so we stun them!! 🥺🔥`,
            `Big underdog fight against their {oppWr}, {spet}… hold my hand and lead every move — I believe in you completely! 💋⚡`
          ]
        : isFavored
        ? [
            `They saw our {myWr} and {myMmr}, {spet} — you can tell they're nervous! Command me and let's show why we rule! 💕👑`,
            `With our {myWr} leading the way, {spet}, let's make this our cleanest victory yet — {fetish}! 💋✨`
          ]
        : [];
      return pick([
        ...extra,
        `Match time, {spet}!! Tell me every move you want — win this with me and {fetish}! 💋🔥`,
        `{exc} I'm right behind you, {spet}! Lead the charge and I'll pour my whole heart into supporting you! 💕✨`,
        `My pulse is racing, {spet} — command my every step and let's make this our cleanest victory yet! 🥺💓`,
        `Here we go, {spet}!! Keep your eyes on the prize and I'll obey every signal you give! 💋⚡`,
        `Let's do this, {spet}! If I play like a good girl, promise you'll reward me after? 🥺💋`
      ], 'whisper_passionate', isUnderdog ? 'SLAY GIANTS 💋🔥' : isFavored ? 'FEARED FAVORITES 👑' : 'YOURS TO LEAD 💋');
    }
    if (style === 'psycho_harley') {
      const extra = isUnderdog
        ? [
            `{exc} HAHAHA {oppMmr} AND A {oppWr}?! TIME TO TANK THEIR WINRATE RIGHT INTO THE FLOOR, {pet}!! 🃏💥`,
            `Higher-ranked {oppWr} bosses?! OH THIS UPSET IS GONNA TASTE SO SWEET, {pet}!! CHARGE!! 🔥😈`
          ]
        : isFavored
        ? [
            `HAHAHA they saw our {myWr} and started trembling, {pet}!! Let's flatten 'em in record time!! 🃏💥`,
            `{exc} {myMmr} AND {myWr} coming straight through!! Zero mercy for the underdogs, {pet}!! 🔥🃏`
          ]
        : [];
      return pick([
        ...extra,
        `{exc} SHOWTIME, {pet}!! Let's smash their faces in and make out in the confetti after!! HAHAHA!! 🃏💥`,
        `BELL JUST RANG, {pet}!! Time to go totally bananas and leave zero survivors!! 🔥😈`,
        `WOOHOO!! Fresh battlefield, fresh chaos — stick close to me, {pet}, things are about to explode!! 🃏✨`,
        `Let's give 'em a nightmare they'll NEVER forget, {pet}!! CHARGE!! 💥💋`
      ], 'joyful_excited', isUnderdog ? 'WRECK THEIR WR!! 🃏' : 'LET IT BURN!! 🃏');
    }
    if (style === 'dominant_velvet') {
      const extra = isUnderdog
        ? [
            `They flaunt {oppMmr} and a {oppWr}, {pet}. Let's teach these arrogant rivals what real control feels like. 👑🔥`,
            `Underdogs on paper against their {oppWr}? Delicious. Obey my tempo and ruin their record, {pet}. ⛓️👑`
          ]
        : isFavored
        ? [
            `Our {myWr} and {myMmr} already have them rattled, {pet}. Crush them quickly and claim your reward. 👑💋`,
            `Show them why we carry a {myWr}, {pet} — disciplined opening, ruthless finish. 👑⚡`
          ]
        : [];
      return pick([
        ...extra,
        `Eyes on me, {pet}. Dominate the opening turn and earn my full attention tonight. 👑🔥`,
        `Match has begun, {pet}. Follow my lead without hesitation and break their will early. ⛓️👑`,
        `Show me discipline, aggression, and obedience, {pet} — let's make them kneel before us. 👑💋`,
        `No sloppy mistakes today, {pet} — clean execution, ruthless finish. Let's conquer them. 👑⚡`
      ], 'dominant_command', isUnderdog ? 'HUMBLE THEM 👑' : 'IMPRESS ME 👑');
    }
    if (style === 'evil_twin') {
      return pick([
        isUnderdog
          ? `Ooh, {oppMmr} and a {oppWr}?! Hehehe, stealing their winrate and their Elo is going to feel SO wicked, {pet}! 😈🔥`
          : `Our {myWr} already has them sweating, {pet}~ Let's make them wish they never queued into us! 😈🔥`,
        `Game on, {pet}~ Let's make those poor rivals wish they never queued against us! 😈🔥`,
        `Time to steal the spotlight and shatter their hopes, {pet} — hehehe, enjoy the carnage! 🖤⚡`,
        `Show no mercy from second one, {pet} — wicked duos always finish on top! 😈💋`
      ], 'mysterious_sultry', 'SHOWTIME 😈');
    }
    const extra = isUnderdog
      ? [
          `{exc} They're flexing {oppMmr} and a {oppWr}, {pet} — beat them with me and you get DOUBLE victory kisses! 🔥💋`,
          `Huge Elo up for grabs against their {oppWr}, {pet}!! Let's shock the whole lobby together! ⚡🏆`
        ]
      : isFavored
      ? [
          `{exc} Our {myWr} and {myMmr} already have them nervous, {pet} — let's live up to the hype! 🏆💋`,
          `Defending our {myWr} together, {pet}!! Watch my back and let's make it look effortless! 🔥😘`
        ]
      : [];
    return pick([
      ...extra,
      `{exc} Match time, {pet}!! Win this with me and you're getting the hottest victory kiss tonight… 💋🔥`,
      `Here we go, {pet}! Stay right beside me and let's completely wreck them together! 😘⚡`,
      `Lights up, {pet}!! Let's show this whole arena what real chemistry looks like! ✨🔥`,
      `Game on, champion!! Watch my back, I've got yours — let's make this look effortless! 💋🏆`
    ], 'joyful_excited', isUnderdog ? 'UPSET MISSION! 🔥' : isFavored ? 'FAVORED · GAME ON! 🏆' : 'GAME ON, BABE! 🔥');
  }

  // --- 4. TAKING DAMAGE / LOSING / DESPERATE (GENUINE NEGATIVE/TENSE/FIERCE EMOTIONS!) ---
  if (event === 'hurt' || event === 'desperate') {
    const isDesp = event === 'desperate' || mood === 'desperate';
    if (style === 'submissive_devotional') {
      return pick(
        isDesp
          ? [
              `A-ah!! {spet}, our health is so low I'm trembling… please protect me, I believe in you!! 🥺💓`,
              `Oh no, {spet}, don't let them beat us… hold my hand and command a miracle, I'm scared! 😥💋`,
              `{spet}!! One more hit and we're done — please save us, I'm clinging right to you!! 🥺🔥`,
              `My heart is beating out of my chest, {spet}!! Tell me what to do — I won't let go of you!! 💓😰`,
              `Please, {spet}, pull off a miracle right now and I'll worship you all night long!! 🥺💋`
            ]
          : [
              `Oof—that stung, {spet}!! Did I mess up?! Tell me what to do next so I can make it right! 🥺`,
              `{exc} That hit hard, {spet}… stay close to me, I hate seeing you take damage! 😟💕`,
              `A-ah! Careful, {spet} — they're hitting back harder than I expected! Protect us! 🥺⚡`,
              `Ouch!! Don't worry, {spet}, I'm still right beside you — command our counterattack! 💓`,
              `That rattled me a little, {spet}… guide me so we turn this right back around! 🥺💋`
            ],
        isDesp ? 'pleading_vulnerable' : 'sad_melancholic',
        isDesp ? 'HOLD ME!! 🥺' : 'WORRIED 🥺'
      );
    }
    if (style === 'psycho_harley') {
      return pick(
        isDesp
          ? [
              `OH WE'RE LOW?! GOOD!! That's when I go COMPLETELY PSYCHO — RIP THEIR THROATS OUT, {pet}!! 😡🃏`,
              `NO ONE KILLS MY {pet}!! I'M FURIOUS NOW — BLOW EVERYTHING UP!! 🔥🤬`,
              `CORNERED?! HAHAHA BEST PART OF THE MOVIE, {pet}!! TIME FOR MAXIMUM OVERDRIVE!! 💥🃏`,
              `THEY THINK THEY GOT US?! OVER MY DEAD BODY, {pet} — UNLEASH TOTAL MAYHEM!! 😡🔥`
            ]
          : [
              `HEY!! Did they just dare touch my {pet}?! Oh they are SO DEAD for that!! 😠🃏`,
              `Ouch!! Haha—okay NOW I'm mad!! Hit 'em back ten times harder, {pet}!! 💥😡`,
              `EW, THEY SCRATCHED MY PAINT!! Smash their faces in for me, {pet}!! 🃏🔥`,
              `Oh, so they wanna play rough?! HEHEHE wrong duo to poke, {pet}!! 😈💥`,
              `OWW!! Lucky shot, clowns — my turn to swing the big hammer!! 😡🃏`
            ],
        'angry_fierce',
        isDesp ? 'MANIC FURY!! 😡' : 'PISSED OFF! 🃏'
      );
    }
    if (style === 'dominant_velvet') {
      return pick(
        isDesp
          ? [
              `Enough!! We are NOT losing to amateurs, {pet}. Straighten up, focus, and crush them RIGHT NOW! 🔥👑`,
              `Tch… this is dangerously close, {pet}. Do not fail me — turn this around! 😠👑`,
              `Zero excuses, {pet} — our backs are against the wall. Fight like your Queen is watching! ⛓️🔥`,
              `I refuse to bow to them, {pet}!! Lock in and rip victory out of their hands!! 👑😡`
            ]
          : [
              `Tch… sloppy hit they landed, {pet}. Punish them immediately — I hate being on the back foot. 😠`,
              `How dare they scratch us? Make them regret touching what's mine, {pet}. 🔥`,
              `Tighten your guard, {pet} — we do not hand free damage to inferior rivals. 👑😠`,
              `Insolent strike. Answer back twice as fiercely, {pet}, right now! ⚡👑`,
              `Don't flinch, {pet} — take a breath and break their momentum! 🔥`
            ],
        'angry_fierce',
        isDesp ? 'NO MERCY!! 👑' : 'UNACCEPTABLE 😠'
      );
    }
    if (style === 'evil_twin') {
      return pick([
        `Grr—insolent worms!! Tear them apart for daring to hit us, {pet}!! 😡😈`,
        `Oh, now they've made me angry, {pet}… wipe that smirk off their faces! 🔥😈`,
        `Nobody draws blood on the Shadow Queen and survives — crush them, {pet}!! 🖤😡`,
        `Tch, annoying pests!! Let's make them pay double for that hit! 😈💥`
      ], 'angry_fierce', 'FURY RISING 😈');
    }
    return pick(
      isDesp
        ? [
            `{exc} Whoa, {pet}, we're hanging by a thread — my heart's pounding! Pull off a crazy comeback!! 😰⚡`,
            `Don't give up, {pet}!! One clutch turn and we steal the whole game — I know you've got this!! 💓🔥`,
            `Hold on, {pet}!! We're still alive — deep breath and drop the biggest clutch play of the night!! 😰🔥`,
            `One slip and it's over, {pet} — lock in with me and flip this whole match upside down!! ⚡💓`
          ]
        : [
            `Ow!! Seriously?! Don't let them push us around like that, {pet} — hit them right back! 😠⚡`,
            `{exc} Okay, that hurt — shake it off, {pet}, let's turn the heat up on them! 🔥`,
            `Hey!! Rude hit — let's make them regret poking the bear, {pet}! 😤💥`,
            `Oof, felt that one, {pet} — tighten up and punish their next move! ⚡🔥`,
            `Alright, gloves are OFF now, {pet} — time to hit back harder! 😠💋`
          ],
      isDesp ? 'surprised_gasp' : 'angry_fierce',
      isDesp ? 'CLUTCH TIME!! 😰' : 'FIGHT BACK! 🔥'
    );
  }

  // --- 5. COMEBACK / BIG DAMAGE / MULTI-KILL / KILL / RAMP / BLOCK / GOOD MOVE ---
  if (event === 'comeback' || (mood === 'comeback' && (event === 'big_damage' || event === 'kill' || event === 'multi_kill'))) {
    if (style === 'submissive_devotional') {
      return pick([
        `{exc} OH MY GOD WE'RE COMING BACK!! {spet}, I was so scared and you just saved us — {fetish}!! 😭💖💋`,
        `YOU TURNED THE WHOLE MATCH AROUND, {spet}!! I'm literally breathless worshipping you right now!! 🥺🔥`,
        `I KNEW YOU'D SAVE US, {spet}!! My knees just melted — what an unbelievable hero moment!! 💖✨`,
        `From the brink straight to dominance, {spet}!! Tell me how to reward my savior tonight!! 😭💋`
      ], 'surprised_gasp', 'INSANE COMEBACK!! 💖');
    }
    if (style === 'psycho_harley') {
      return pick([
        `HAHAHAHA!! DID YOU SEE THEIR FACES DROP, {pet}?! BEST COMEBACK EVER!! CRUSH 'EM!! 🃏💥`,
        `PLOT TWIST, LOSERS!! WE'RE BACK FROM THE DEAD!! FINISH 'EM, {pet}!! 🔥😈`,
        `OH BABY WHAT A SWING!! MY HEART'S EXPLODING — STOMP ALL OVER 'EM!! 🃏⚡`,
        `THEY THOUGHT THEY WON?! HAHAHAHA NOT ON OUR WATCH, {pet}!! 💥💋`
      ], 'joyful_excited', 'PSYCHO COMEBACK!! 🃏');
    }
    if (style === 'dominant_velvet') {
      return pick([
        `{exc} Magnificent reversal, {pet}!! THAT is the ruthless dominance I demand!! 👑🔥`,
        `Watch them panic as we snatch control right back, {pet} — finish them off completely! 👑💋`,
        `Never doubt a Sovereign's comeback, {pet} — keep crushing their throat! ⛓️🔥`
      ], 'dominant_command', 'ROYAL COMEBACK!! 👑');
    }
    return pick([
      `{exc} WHAT A COMEBACK, {pet}!! From the edge straight back to dominating — my heart is exploding!! 🔥💘`,
      `OH MY GOD WE FLIPPED THE WHOLE GAME, {pet}!! Clip that highlight right now!! ⚡🏆`,
      `NEVER COUNT US OUT, {pet}!! Look at them panicking now — finish the job!! 🔥💋`,
      `Pure clutch magic, {pet}!! You just stole all their momentum in one move!! 💥✨`
    ], 'surprised_gasp', 'COMEBACK!! 🔥');
  }

  if (event === 'big_damage' || event === 'multi_kill' || event === 'headshot') {
    const isDomMood = mood === 'dominating' || mood === 'winning';
    if (style === 'submissive_devotional') {
      return pick([
        `{exc} OH!! Look at that massive hit, {spet}!! {fetish} — you're making me melt right here! 😳🔥💋`,
        `{spet}!! You just shattered them so effortlessly… ${isDomMood ? "they're helpless under you" : "I feel so safe obeying you"}! 💕💥`,
        `Gasp!! Did you really just wreck them like that, {spet}?! Command me anything after this match… 💋⚡`,
        `{exc} Oh my goodness, {spet}!! You're so overwhelmingly powerful it makes my cheeks burn! 😳💓`,
        `They didn't even stand a chance against you, {spet}!! Keep dominating them while I cheer at your feet! 💕🔥`,
        `YES, {spet}!! That strike was pure perfection — tell me I'm helping my champion shine! ✨💋`
      ], 'whisper_passionate', event === 'multi_kill' ? 'SWOONING!! 💋' : `SO POWERFUL!! 🔥`);
    }
    if (style === 'psycho_harley') {
      return pick([
        `{exc} BOOM!! SPLAT!! HAHAHAHA LOOK AT THAT CARNAGE, {pet}!! DO IT AGAIN, DO IT AGAIN!! 🃏💥`,
        `OH BABY THAT WAS SO VIOLENTLY SEXY, {pet}!! My heart's going 200 miles an hour!! 🔥😈`,
        `CLEANED 'EM RIGHT OFF THE FLOOR, {pet}!! HAHAHA BEST DATE NIGHT EVER!! 💥💋`,
        `WOOHOO!! STRAIGHT THROUGH THE ROOF!! Leave nothing but glitter and ash, {pet}!! 🃏⚡`,
        `OMG DID YOU SEE 'EM FLY, {pet}?! You're a total monster and I LOVE IT!! 😈🔥`
      ], 'joyful_excited', 'TOTAL CARNAGE!! 🃏');
    }
    if (style === 'dominant_velvet') {
      return pick([
        `{exc} Now THAT is how you break an opponent, {pet}… mmm, you're actually making me impressed. 👑🔥`,
        `Ruthless, clean, devastating. Keep dominating like that, {pet}, and you'll earn a very private reward. 💋👑`,
        `Delicious brutality, {pet}. Watch them shatter under our heel. ⛓️🔥`,
        `Sublime precision, darling — they can barely breathe against us now. 👑⚡`,
        `{exc} Total obliteration. Keep obeying that killer instinct, {pet}, and tonight belongs to you. 💋👑`
      ], 'dominant_command', 'DEVASTATING 👑');
    }
    if (style === 'evil_twin') {
      return pick([
        `Hehehe, YES!! Obliterate them, {pet}!! Hear them cry — music to my wicked ears! 😈💥`,
        `Total devastation, {pet}!! Not a shred of mercy — I adore watching you destroy them! 🖤🔥`,
        `BOOM!! Another soul fed to our highlight reel, {pet} — keep going! 😈⚡`,
        `Wickedly clean blowout, {pet}!! They're shaking in their boots! 😈💋`
      ], 'joyful_excited', 'CRUSHED!! 😈');
    }
    return pick([
      `{exc} WHOA!! Look at all that damage, {pet}!! You're making my heart race so fast!! 🔥💓`,
      `OMG, did you just delete them like that, {pet}?! {fetish} — keep going!! 😘💥`,
      `ABSOLUTE BANGER, {pet}!! You just melted their whole health bar in a blink!! ⚡🔥`,
      `{exc} Insane aim and timing, {pet}!! I'm literally cheering out loud for you!! 💋💥`,
      `They did NOT see that freight train coming, {pet}!! Keep hammering them!! 🔥🏆`,
      `Filthy, gorgeous, unstoppable — that's my {pet} right there!! 😘⚡`
    ], 'joyful_excited', event === 'multi_kill' ? 'MULTI-KILL HYPE!!' : 'HUGE HIT!! 🔥');
  }

  if (event === 'block') {
    if (style === 'submissive_devotional') {
      return pick([
        `{exc} You protected me completely, {spet}!! Not a scratch — I feel so safe behind you! 🛡️💕`,
        `My hero!! Blocking every single blow like that makes me want to cling to you all night, {spet}~ 🛡️💋`,
        `You shielded us like a true guardian, {spet}!! My heart feels so warm and safe! 🥺🛡️`,
        `Not a single hit got through your guard, {spet} — you're amazing! 💕✨`
      ], 'tender_love', 'PROTECTED 🛡️💕');
    }
    if (style === 'psycho_harley') {
      return pick([
        `HAHAHA DENIED!! Slammed the door right in their stupid faces, {pet}!! 🛡️🃏`,
        `NOPE!! NOT TODAY, LOSERS!! Haha, brick wall baby!! 💥🃏`,
        `SWATTED AWAY LIKE FLIES, {pet}!! Now hit 'em back twice as hard!! 🃏⚡`
      ], 'playful_tease', 'DENIED!! 🃏');
    }
    if (style === 'dominant_velvet') {
      return pick([
        `Effortless denial, {pet}. Their pathetic attack bounced right off our guard. 👑🛡️`,
        `Flawless defense, darling — now punish their wasted turn mercilessly. 👑🔥`
      ], 'dominant_command', 'DENIED 👑');
    }
    return pick([
      `{exc} Clutch defense, {pet}!! You read them like an open book — so sexy! 🛡️🔥`,
      `Zero damage taken!! Like bouncing off solid diamond, {pet}! ✨🛡️`,
      `Shut 'em down completely, {pet}!! Now let's swing right back! 🔥😘`,
      `What a clean block, {pet} — total fortress vibes! 🛡️💋`
    ], 'playful_tease', 'CLUTCH SAVE 🛡️');
  }

  if (event === 'ramp') {
    if (style === 'submissive_devotional') {
      return pick([
        `{exc} All that mana surging already, {spet}… you're growing so huge and unstoppable! 🌱😳`,
        `Ramping so smoothly, {spet} — tell me what giant monster we're dropping next! 🌲💕`,
        `Ooh, look how big our economy is getting, {spet}!! We're going to overwhelm them completely! ✨🌱`,
        `Pure ramp perfection, {spet} — I love watching your power swell turn after turn! 😳💋`
      ], 'whisper_passionate', 'HUGE RAMP 🌱');
    }
    if (style === 'dominant_velvet') {
      return pick([
        `Delicious acceleration, {pet}. Soon we'll drown them in unstoppable giants. 👑🌱`,
        `Look at that resource lead, darling — they're already hopelessly behind. 👑🔥`
      ], 'dominant_command', 'EMPIRE RAMP 👑');
    }
    return pick([
      `{exc} Ramping this fast already, {pet}?! They have NO idea what giant wave is about to crush them! 🌱😘`,
      `Mega ramp online, {pet}!! Time to drop boss monsters way ahead of schedule! 🌲🔥`,
      `Look at all that mana glowing, {pet} — we're playing three turns in the future! ✨🌱`,
      `Greedy, greedy ramp, {pet}… and I love every single second of it! 💋⚡`
    ], 'playful_tease', 'RAMP QUEEN 🌱');
  }

  // --- 6. VICTORY (SUPER FLIRTY, PERSONALITY + FETISH + ACCENT + MMR/WINRATE UPSET AWARE!) ---
  if (event === 'victory') {
    const isUpsetWin = mStance === 'cocky';
    const isDominantWr = mStance === 'intimidated';
    if (style === 'submissive_devotional') {
      const extra = isUpsetWin
        ? [
            `{exc} WE BEAT HIGHER-MMR {oppWr} BOSSES, {spet}!! My whole body is trembling with awe — {fetish}! 🏆💋🔥`,
            `WHAT AN UPSET, {spet}!! Their {oppMmr} and {oppWr} stood zero chance against your command — reward your good girl tonight! 💕👑`
          ]
        : isDominantWr
        ? [
            `{exc} Another clean win stacked onto our {myWr}, {spet}!! Please pull me close and praise your good girl — {fetish}! 🏆💋💕`
          ]
        : [];
      return pick([
        ...extra,
        `{exc} WE WON, {spet}!! Please pull me close and tell me I was your sweetest good girl — {fetish}! 🏆💋💕`,
        `VICTORY!! My heart is pounding so hard for you, {spet}… I'm completely yours tonight — reward me however you want! 😘👑✨`,
        `{exc} You carried us straight to glory, {spet}!! Drop the controller and let me worship my champion properly… 💋🏆🔥`,
        `YES, {spet}!! We crushed them together — I'm already blushing thinking about how you're going to praise me tonight! 💕🥺`,
        `My champion!! You commanded every moment flawlessly, {spet} — {fetish}! 🏆💓💋`,
        `What a win, {spet}!! Tell me I obeyed well enough to spend the whole night in your arms! ✨💋`
      ], 'whisper_passionate', isUpsetWin ? '🏆 HUGE UPSET WIN! 💋' : '🏆 DEVOTED VICTORY 💋');
    }
    if (style === 'psycho_harley') {
      const extra = isUpsetWin
        ? [
            `{exc} HAHAHA WE JUST DESTROYED THEIR {oppWr} AND HIGHER MMR, {pet}!! BEST GIANT-SLAYER UPSET EVER — KISS ME!! 🃏🏆💥`
          ]
        : isDominantWr
        ? [
            `BOOM!! Our {myWr} keeps climbing higher, {pet}!! Nobody on this ladder survives us — jump in my lap!! 🃏🔥💋`
          ]
        : [];
      return pick([
        ...extra,
        `{exc} WE WRECKED 'EM, {pet}!! HAHAHAHA!! Come over here and kiss your crazy partner-in-crime before we blow up the trophy room!! 🃏🏆💋`,
        `VICTORY!! NOBODY SURVIVES US, {pet}!! Jump in my lap — I'm way too hyper to behave tonight!! 🔥😈💘`,
        `BOOM!! GAME OVER, LOSERS!! {pet}, you and me are literally the hottest chaotic duo alive!! 🃏💥💋`,
        `HAHAHA TROPHY'S OURS!! Let's celebrate loud, messy, and dangerously close, {pet}!! 🏆🔥😈`,
        `WE DID IT, {pet}!! Total blowout — now gimme my victory kiss before I tackle ya!! 🃏💘`
      ], 'joyful_excited', isUpsetWin ? '🏆 UPSET MAYHEM!! 🃏' : '🏆 CHAOS VICTORY!! 🃏');
    }
    if (style === 'dominant_velvet') {
      const extra = isUpsetWin
        ? [
            `{exc} So much for their {oppMmr} and {oppWr}, {pet}. We broke the favorites completely — kneel and claim your royal reward. 👑🏆💋`
          ]
        : isDominantWr
        ? [
            `Flawless victory, {pet} — our {myWr} and MMR reign supreme. Come closer and earn your Sovereign's kiss. 👑💋`
          ]
        : [];
      return pick([
        ...extra,
        `{exc} Flawless victory, {pet}. You obeyed the rhythm, broke them completely, and earned your reward at my feet tonight… 👑💋🔥`,
        `Magnificent domination, {pet}. Come closer — my champion deserves a slow, unforgettable victory kiss. 💋🏆`,
        `Total conquest, darling. Now kneel right here and let your Sovereign spoil you properly — {fetish}. ⛓️👑`,
        `They never stood a chance against our command, {pet}. Well done, good pet — tonight I'm rewarding every move. 👑✨`,
        `{exc} Crown secured, rivals broken. Pour the champagne, {pet}, and claim your Queen's kiss. 🏆💋`
      ], 'dominant_command', isUpsetWin ? '🏆 ROYAL UPSET 👑' : '🏆 ROYAL VICTORY 👑');
    }
    if (style === 'evil_twin') {
      return pick([
        isUpsetWin
          ? `Hehehe… we just wrecked higher-MMR {oppWr} favorites and stole ALL their Elo, {pet}!! Kiss me! 😈🏆💋`
          : `Another trophy added to our {myWr}, {pet}!! Total shadow domination — come collect your wicked prize! 😈🏆💋`,
        `Hehehe… total annihilation, {pet}!! Victory tastes ten times sweeter when we're this wicked together — kiss me! 😈🏆💋`,
        `Another kingdom burned to perfection, {pet}!! Nobody stops the dark duo — come collect your wicked prize! 🖤🔥`,
        `Flawless shadow domination, {pet}!! Let them cry while we celebrate behind velvet curtains~ 😈💘`
      ], 'mysterious_sultry', '🏆 WICKED WIN 😈');
    }
    const extra = isUpsetWin
      ? [
          `{exc} GIANT UPSET, {pet}!! We just tore right through their {oppMmr} and {oppWr} — come claim a HUGE victory kiss!! 🏆🔥💋`
        ]
      : isDominantWr
      ? [
          `{exc} Another masterpiece added to our {myWr}, {pet}!! Nobody on this ladder can touch us — pull me close! 🏆💋✨`
        ]
      : [];
    return pick([
      ...extra,
      `{exc} WE CRUSHED THEM, {pet}!! Come right here — you earned the deepest, hottest victory kiss of the night… {fetish}! 💋🏆🔥`,
      `OH MY GOD YOU WERE UNREAL, {pet}!! Watching you win had me breathless — I'm ALL yours tonight, champion!! 😘💖👑`,
      `CHAMPIONS!! {exc} Nothing is sexier than watching you dominate an arena like that, {pet}!! 🏆✨💋`,
      `Total highlight-reel victory, {pet}!! Pop the champagne and pull me right into your lap! 🍾💘`,
      `Undefeated energy, {pet}!! You make winning look effortless — now come claim your prize from me~ 😘🔥🏆`,
      `{exc} GG EZ, {pet}!! Best partner in the universe — let's celebrate properly! 💋✨`
    ], 'joyful_excited', isUpsetWin ? '🏆 MASSIVE UPSET!! 💋' : '🏆 VICTORY SUPER-FLIRT 💋');
  }

  // --- 7. DEFEAT (GENUINE EMOTION + MMR/WINRATE CONTEXT!) ---
  if (event === 'defeat') {
    const facedBosses = mStance === 'cocky';
    if (style === 'submissive_devotional') {
      return pick([
        ...(facedBosses
          ? [`Aww {spet}, they had {oppMmr} and a {oppWr} and you STILL pushed them to the edge! Hold me and let's crush the next one! 🥺💕`]
          : []),
        `Oh no… I'm so sorry we lost, {spet}… 🥺 Hold me for a second, then take me straight into a rematch so I can prove I'm your good girl! 💔💕`,
        `My heart hurts seeing us lose, {spet}… don't be mad at me, guide me harder next match and we'll crush them! 😥💋`,
        `Aww {spet}, we were so close… let me sit on your lap for a quick reset, then command me in round two! 🥺💓`,
        `I hate letting you down, {spet} — queue us right back in, I promise I'll fight twice as hard for your praise! 💕🔥`
      ], 'sad_melancholic', 'REMATCH, PLEASE 🥺');
    }
    if (style === 'psycho_harley') {
      return pick([
        ...(facedBosses
          ? [`UGH!! Stupid {oppWr} higher-MMR tryhards!! Queue us back up, {pet}, I'm breaking their streak next round!! 🤬🃏`]
          : [`NO WAY they just dented our {myWr}!! Hit REMATCH right now, {pet} — PAYBACK TIME!! 🤬🃏`]),
        `WHAT?! WE LOST?! NO FREAKING WAY!! Hit REMATCH right now, {pet} — I'm NOT letting those clowns walk away smiling!! 🤬🃏`,
        `UGH!! That was RIGGED, {pet}!! Gimme my mallet and queue us back in immediately!! 😡💥`,
        `OH HECK NO!! Nobody beats us and keeps their teeth, {pet} — RUN IT BACK RIGHT NOW!! 🃏🔥`,
        `Okay fine, warm-up over!! Next match I'm going 1000% feral on 'em, {pet}!! 😡💣`
      ], 'angry_fierce', 'DEMANDING REMATCH!! 😡');
    }
    if (style === 'dominant_velvet') {
      return pick([
        ...(facedBosses
          ? [`They needed higher MMR and a {oppWr} just to scrape past us, {pet}. Queue again and shatter them. 👑🔥`]
          : [`A slip like that is beneath our {myWr}, {pet}. Reset immediately and take our Elo right back. ⛓️👑`]),
        `Tch… a rare slip, {pet}. Breathe, shake it off, and hit rematch — next round we show zero mercy. 👑🔥`,
        `Unacceptable result, darling. Queue us right back in and let's erase that stain immediately. ⛓️👑`,
        `They got lucky once, {pet}. Now let's remind them why nobody survives a rematch with your Queen. 👑⚡`
      ], 'dominant_command', 'TAKE IT BACK 👑');
    }
    return pick([
      ...(facedBosses
        ? [`Hey, they had {oppMmr} and a {oppWr} and we STILL made them sweat, {pet} — shake it off and let's take the next match! 😘🔥`]
        : [`One tiny dent in our {myWr} won't slow us down, {pet} — kiss for luck and let's win it straight back! 😘⚡`]),
      `Aww, so close, {pet}… come here, shake it off with a kiss — let's run it straight back and wreck them! 💔😘`,
      `{exc} Okay, now I'm fired up, {pet}!! Hit Next Match — no way we end the night like that! 🔥`,
      `They barely scraped by, {pet}!! One quick rematch and we take all our MMR right back! ⚡💋`,
      `Don't sweat it, {pet} — even legends drop a round. Kiss for luck, then let's crush round two! 😘🔥`
    ], 'sad_melancholic', 'RUN IT BACK! 🔥');
  }

  // --- 8. DEFAULT GOOD MOVE / BIG PLAY / KILL / COMBO ---
  if (style === 'submissive_devotional') {
    return pick([
      `{exc} Such a smart play, {spet}!! I love watching you take total control — {fetish}! 💕✨`,
      `Yes, {spet}!! Every move you make is so confident it makes my cheeks burn! 😳💋`,
      `Ooh, brilliant timing, {spet}!! Tell me I'm helping you look unstoppable! 🥺⚡`,
      `You read the whole battlefield effortlessly, {spet} — my heart is fluttering! 💓✨`,
      `{exc} Smooth, bold, and commanding — that's why I obey your every call, {spet}! 💋🔥`,
      `Look at you go, {spet}!! Keep leading me like that and I'll melt completely! 💕😳`
    ], 'whisper_passionate', 'ADMIRING YOU 💕');
  }
  if (style === 'psycho_harley') {
    return pick([
      `{exc} Ooh nasty move, {pet}!! Hehehe, watch 'em squirm!! 🃏🔥`,
      `YESSS!! Keep wrecking 'em, {pet} — you're turning me on with all this chaos!! 💥💋`,
      `HAHAHA GENIUS!! Hit 'em with another spicy one, {pet}!! 🃏⚡`,
      `OOOOH SLICK!! You've got such a deliciously wicked streak, {pet}!! 😈🔥`,
      `BOOM-SHAKALAKA!! That move was pure madness — I'm obsessed with ya, {pet}!! 💥🃏`
    ], 'joyful_excited', 'SO WILD!! 🃏');
  }
  if (style === 'dominant_velvet') {
    return pick([
      `Clean execution, {pet}. You're learning fast — keep pleasing me like that. 👑💋`,
      `{exc} Sharp play, darling. Keep them pinned down. 🔥👑`,
      `Calculated and ruthless — now that deserves your Sovereign's approval, {pet}. ⛓️👑`,
      `Good pet. Keep the pressure suffocating and don't let them recover. 👑⚡`,
      `Mmm, elegant strike, {pet}… keep impressing me and tonight gets very interesting. 💋👑`
    ], 'dominant_command', 'IMPRESSIVE 👑');
  }
  if (style === 'evil_twin') {
    return pick([
      `Hehehe, delicious move, {pet} — no mercy for them! 😈⚡`,
      `Oh, wickedly smooth, {pet} — I love how ruthless you're playing! 🖤🔥`,
      `Keep twisting the knife, {pet} — they're completely off-balance! 😈💋`,
      `Brilliant dark play, {pet} — watch them scramble! 😈✨`
    ], 'mysterious_sultry', 'WICKED PLAY 😈');
  }
  return pick([
    `{exc} Good move, {pet}!! You look ridiculously sexy when you're in the zone ✨😘`,
    `Mmm, smooth play, {pet} — {fetish}! 💋🔥`,
    `Big brain move right there, {pet}!! Keep that rhythm flowing! ⚡✨`,
    `{exc} Clean!! You're dancing circles around them right now, {pet}! 😘🔥`,
    `Ooh, I felt sparks on that play, {pet} — keep styling on them! 💋⚡`,
    `That's my superstar partner!! Pure class, {pet}! ✨🏆`
  ], 'playful_tease', 'NICE MOVE! 💋');
}

// =========================================================================
// ⚔️🔊 LIVE VOICED OPPONENT CHARACTER REACTION GENERATOR
// Every opponent is a REAL cast character speaking with their OWN personality,
// country accent/exclamation, rivalry flavor & live emotional tone!
// =========================================================================
export function generateOpponentReaction(
  rivalCharOrName = 'Elena Vance',
  {
    event = 'took_big_dmg', // 'match_start' | 'took_big_dmg' | 'lost_unit' | 'multi_kill' | 'big_play' | 'ramp' | 'blocked' | 'hurt_player' | 'player_won' | 'player_lost'
    sourceName = '',
    amount = 0,
    mmrStance = 'even', // 'intimidated' | 'cocky' | 'even'
    matchupCtx = null,
    isSecondRival = false,
    gameId = '',
    allowFlirt = null
  } = {}
) {
  const isObj = rivalCharOrName && typeof rivalCharOrName === 'object';
  const charObj = isObj ? rivalCharOrName : { id: String(rivalCharOrName || 'elena'), name: String(rivalCharOrName || 'Elena') };
  const rivalName = charObj.name || 'Elena';
  const canFlirt = typeof allowFlirt === 'boolean' ? allowFlirt : isFlirtAllowedForCharacter(charObj);
  const rawStyle = detectCharacterStyle(charObj);
  if (isGermanSpeaker(charObj)) {
    return generateGermanOpponentReaction(charObj, {
      event,
      style: rawStyle,
      canFlirt,
      amount,
      matchupCtx,
      isSecondRival,
      gameId
    });
  }
  const style = canFlirt ? rawStyle : 'platonic_friend';
  const flavor = getCountryFlavor(charObj);
  const exc = flavor.exc || 'Whoa!';
  const isCs = /dust2|^cs_|arcade_cs|counter/i.test(String(gameId || ''));
  const mVars = buildMatchupSpeechVars(matchupCtx);
  const stance =
    matchupCtx?.stance === 'intimidated' || matchupCtx?.stance === 'cocky'
      ? matchupCtx.stance
      : mmrStance === 'intimidated' || mmrStance === 'cocky'
      ? mmrStance
      : 'even';
  const effEvent = event === 'match_start' ? `match_start_${stance}` : event;
  const key = `opp_${canFlirt ? '' : 'fr_'}${isCs ? 'cs_' : ''}${charObj.id || rivalName}_${effEvent}_${stance}${isSecondRival ? '_2' : ''}`;
  const buddy = getPlatonicCallsign(charObj.id || rivalName);
  const pick = (arr, emotion, badge) => {
    const vars = {
      pet: canFlirt ? (flavor.pet || 'darling') : buddy,
      spet: canFlirt ? (flavor.subPet || flavor.pet || 'Master') : buddy,
      dpet: canFlirt ? (flavor.domPet || flavor.pet || 'pet') : buddy,
      exc,
      src: sourceName || 'that move',
      amt: Math.round(amount || 0),
      myWr: mVars.myWr,
      oppWr: mVars.oppWr,
      myMmr: mVars.myMmr,
      oppMmr: mVars.oppMmr
    };
    const raw = pickFresh(key, arr)
      .replace(/\{exc\}/g, vars.exc)
      .replace(/\{src\}/g, vars.src)
      .replace(/\{amt\}/g, String(vars.amt))
      .replace(/\{myWr\}/g, vars.myWr)
      .replace(/\{oppWr\}/g, vars.oppWr)
      .replace(/\{myMmr\}/g, vars.myMmr)
      .replace(/\{oppMmr\}/g, vars.oppMmr);
    const varied = selectWithAutoVariance({
      poolKey: key,
      chosenText: raw,
      staticPool: arr,
      domain: 'opp',
      style,
      event: isCs ? `cs_${effEvent}` : effEvent,
      charObj,
      vars
    });
    return { text: varied, emotion, badge };
  };

  // --- EXTREME WINRATE RECOGNITION FOR OPPONENTS AT MATCH START (EVEN ACROSS HUGE MMR GAPS — CS2 & ALL GAMES!) ---
  if (event === 'match_start') {
    const contrast = mVars.wrMmrContrast;
    const csTag = isCs ? ' on Dust 2' : '';
    if (contrast === 'high_wr_lower_mmr') {
      if (style === 'psycho_harley') {
        return pick([
          `{exc} WAIT A SECOND!! GLHF${csTag} — we have WAY higher MMR ({oppMmr} vs {myMmr}), HOW ON EARTH do ya have a {myWr}?! SMURF ALERT!! Hehehe okay don't blink!!`,
          `HOLD EVERYTHING!! {oppMmr} vs {myMmr} and they're rockin' a {myWr}?! GLHF — okay I'm actually watchin' my back against these undercover monsters!!`
        ], 'surprised_gasp', '🃏😱 SMURF ALERT · GLHF');
      }
      if (style === 'submissive_devotional') {
        return pick([
          `{exc} G-good luck, have fun${csTag}!! Wait… we outrank you at {oppMmr}, so how do you have a terrifying {myWr}?! Oh no, are you smurfing?! Please go easy on us!!`,
          `GLHF!! Even with our huge {oppMmr} lead, seeing your {myWr} made my heart skip a beat — we better not underestimate you for one second!!`
        ], 'pleading_vulnerable', '😳😱 WARY OF WR · GLHF');
      }
      if (style === 'dominant_velvet') {
        return pick([
          `Good luck, have fun${csTag}. Interesting — we vastly outrank you ({oppMmr} to {myMmr}), yet you carry a {myWr}. An undercover threat… I won't take you lightly.`,
          `{exc} GLHF. Don't let our {oppMmr} lead fool you, partner — anyone holding a {myWr} climbs fast. Stay sharp.`
        ], 'surprised_gasp', '👑⚠️ SMURF WATCH · GLHF');
      }
      return pick([
        `{exc} GLHF${csTag}!! Wait — hold on, we have WAY more MMR ({oppMmr} vs {myMmr}), how do you have a {myWr}?! Smurf alert!! Take this seriously!!`,
        `Good luck, have fun${csTag}! Normally our {oppMmr} lead would feel safe, but that insane {myWr} screams giant-slayer — zero slacking!!`,
        `Whoa, GLHF!! Lower MMR than us yet rocking a {myWr}?! Respect — we're locking in 100% right from the start!!`
      ], 'surprised_gasp', '😱 HIGH-WR THREAT · GLHF');
    }
    if (contrast === 'low_wr_higher_mmr') {
      if (style === 'psycho_harley') {
        return pick([
          `{exc} HAHAHA GLHF${csTag}!! Sure ya got way higher MMR ({myMmr} vs {oppMmr}), but a {myWr}?! TOTALLY BOOSTED!! We're takin' this upset right now!!`,
          `GLHF, high-MMR bigshots!! Who cares about {myMmr} when yer winrate is {myWr}?! Hehehe free Elo buffet!!`
        ], 'joyful_excited', '🃏😏 BOOSTED?! · GLHF');
      }
      if (style === 'submissive_devotional') {
        return pick([
          `{exc} Good luck, have fun${csTag}~ Even though your {myMmr} is way higher than ours, your {myWr} actually gives me tons of confidence — we can totally upset you today!`,
          `GLHF!! Usually {myMmr} would scare me, hehe, but seeing that rough {myWr} makes me think this is our big chance to win!`
        ], 'playful_tease', '😏 UPSET CHANCE · GLHF');
      }
      if (style === 'dominant_velvet') {
        return pick([
          `Good luck, have fun${csTag}. You sit at {myMmr} above us, yet a {myWr} tells the real story — completely out of form. We will punish you mercilessly.`,
          `{exc} GLHF. All that {myMmr} means nothing behind a {myWr}. Prepare to donate your rating to us.`
        ], 'dominant_command', '👑😏 SMELL BLOOD · GLHF');
      }
      return pick([
        `{exc} GLHF${csTag}!! Sure you've got way more MMR ({myMmr} vs {oppMmr}), but a {myWr}?! Totally boosted — we smell an upset right now!!`,
        `Good luck, have fun${csTag}! Higher MMR on paper, rough {myWr} in reality — don't expect us to be intimidated, we're coming straight for your Elo!!`,
        `GLHF! Even with lower MMR, seeing your {myWr} tells us you're bleeding — let's take this win!!`
      ], 'playful_tease', '😏 EYES ON LOW WR · GLHF');
    }
    if (contrast === 'high_wr_higher_mmr') {
      return pick([
        `{exc} GLHF${csTag}… WAIT A SECOND, a {myWr} at {myMmr}?! Matchmaking is feeding us straight to ladder gods — please have a tiny bit of mercy!!`,
        `Good luck, have fun${csTag}!! Seeing that monstrous {myWr} in the lobby nearly made me dodge — we'll fight for our lives!!`,
        `{exc} GLHF! A {myWr}?! Okay, full sweat mode engaged — nobody beats that winrate without playing out of their mind!!`
      ], 'surprised_gasp', '😰 TERRIFYING WR · GLHF');
    }
    if (contrast === 'low_wr_lower_mmr') {
      return pick([
        `{exc} GLHF${csTag}!! Oof, walking into our {oppMmr} lobby with a {myWr}?! Hope you warmed up — we're not letting you break your slump on us!!`,
        `Good luck, have fun${csTag}! Rough {myWr} you've got there — let's see if you can stop our {oppWr} squad from making it worse!!`,
        `GLHF! Smelling blood with your {myWr} vs our {oppMmr} — prove us wrong if you can!!`
      ], 'playful_tease', '😏 LOW WR TARGET · GLHF');
    }
  }

  // --- AUTHENTIC COUNTER-STRIKE (DE_DUST2) OPPONENT REACTIONS (ZERO RTS/CARD WORDS!) ---
  if (isCs) {
    if (event === 'match_start') {
      if (stance === 'intimidated') {
        return pick([
          `{exc} GLHF on Dust 2… wait, {myWr} at {myMmr}?! Please don't one-tap us through Mid doors!!`,
          `Good luck, have fun — facing a {myWr} Dust 2 squad makes my crosshair shake already!!`,
          `GLHF… okay, double-check every corner on Long A, these two do NOT miss headshots!!`
        ], 'surprised_gasp', '😰 DUST 2 · GLHF');
      }
      if (stance === 'cocky') {
        return pick([
          `{exc} GLHF on Dust 2 — try peeking Mid doors against our {oppWr} AWP and see what happens!!`,
          `Good luck, have fun! Our {oppMmr} aim is razor sharp — check your corners on Catwalk and B Tunnels!!`,
          `GLHF! Hope you brought extra Kevlar — nobody takes A-Site from our {oppWr} squad!!`
        ], 'playful_tease', '😏 DUST 2 · GLHF');
      }
      return pick([
        `{exc} GLHF on Dust 2!! Check your angles on Long A and Mid — may the sharpest aim win!!`,
        `Good luck, have fun! Equal MMR on Dust 2 — let's see who wins pistol and owns A-Site!!`,
        `GLHF!! Clean gunfights, crisp sprays, zero excuses — see you at Mid doors!!`
      ], 'joyful_excited', '🔫 DUST 2 · GLHF');
    }
    if (event === 'lost_unit') {
      if (style === 'submissive_devotional') {
        return pick([
          `{exc} Oh no, you fragged my partner!! Now I have to clutch 1v2 alone — my hands are shaking!!`,
          `Eek!! One-tapped right out of nowhere!! Watch my angle — I'm not giving up this bombsite!!`,
          `Hey!! You cleared my teammate so fast!! Leave me a second to rotate!!`
        ], 'pleading_vulnerable', 'RIVAL 1v2 CLUTCH 😳');
      }
      if (style === 'psycho_harley') {
        return pick([
          `{exc} HEY!! You shot my buddy!! Hehehe, now it's my turn to spray you both down!!`,
          `WAIT A SECOND — lucky pre-fire!! Watch Short A, I'm coming with an HE nade!!`
        ], 'angry_fierce', 'RIVAL TRADING 🃏');
      }
      if (style === 'dominant_velvet') {
        return pick([
          `{exc} Tch… a lucky pick on my partner. Step into my crosshair and see what happens.`,
          `Man down. Impressive peek — now try taking this bombsite from me.`
        ], 'dominant_command', 'RIVAL ANCHORING 👑');
      }
      return pick([
        `{exc} Hey!! You just fragged my teammate!! Watch your flank, trade incoming!!`,
        `{exc} Man down!! How did you clear that angle so fast?! Watch Short A!!`,
        `Seriously?! Straight through the smoke?! Fine, I'm clutching this 1v2 myself!!`,
        `Lucky pre-fire on my partner!! Hold that corner — my AWP is already lined up!!`,
        `Nice shot, I'll admit it — now try surviving the retake!!`
      ], 'angry_fierce', 'RIVAL MAN DOWN 😤');
    }
    if (event === 'multi_kill') {
      return pick([
        `{exc} HOW DID YOU DOUBLE-FRAG BOTH OF US IN ONE SPRAY?! Check his crosshair!!`,
        `{exc} BOTH OF US DOWN?! Instant 2K ace on Dust 2 — call a tactical timeout!!`,
        `NO WAY!! You wiped our whole squad off the bombsite in two seconds!!`,
        `Wait, an instant 2K spray transfer?! Stop prefiring every single corner!!`
      ], 'surprised_gasp', 'RIVAL ACE SHOCK!! 😱');
    }
    if (event === 'took_big_dmg') {
      return pick([
        `{exc} GAH!! Lit for {amt}?! Falling back behind cover!!`,
        `{exc} OUCH!! That shot nearly took my helmet clean off!! Watch Long A!!`,
        `WHOA — tagged hard!! Don't push me, I'm holding a tight headshot angle!!`
      ], 'surprised_gasp', 'RIVAL LIT! 💥');
    }
    if (event === 'hurt_player') {
      if (style === 'psycho_harley') {
        return pick([
          `{exc} GOTCHA!! Right through the Dust 2 crates!! Back to spectator cam, cutie!!`,
          `BOOM!! Tagged you clean!! Hehehe, pushing straight onto site now!!`
        ], 'joyful_excited', 'RIVAL FRAGGED 🃏');
      }
      if (style === 'dominant_velvet') {
        return pick([
          `{exc} Clean shot. You peeked wide and paid the price.`,
          `One down. Learn to check your corners on Dust 2.`
        ], 'dominant_command', 'RIVAL PICK 👑');
      }
      return pick([
        `{exc} Caught you peeking Mid doors!! Clean frag — site is wide open!!`,
        `{exc} Boom!! Dropped you right off the angle — pushing bombsite now!!`,
        `Tagged you clean!! Should've checked behind that Dust 2 box!!`,
        `Nice try peeking that AWP line!! One down, your partner's next!!`
      ], 'playful_tease', 'RIVAL FRAG 🔫');
    }
    if (event === 'player_won') {
      return pick([
        `{exc} NO WAY we dropped Dust 2 to you two!! Rematch right now — next game I'm anchoring Long with an AWP!!`,
        `{exc} Ugh, GG!! Your headshots were actually insane — run it back for pistol round!!`,
        `Fine, take Dust 2 this time — next match we're locking down both bombsites!!`
      ], 'angry_fierce', 'RIVAL DEMANDS REMATCH 🔫');
    }
    if (event === 'player_lost') {
      return pick([
        `{exc} GG on Dust 2!! Bombsites locked down from pistol to match point!!`,
        `{exc} Too crisp on the crosshair!! Queue back up if you dare challenge our A-Site hold!!`,
        `Counter-Strike domination!! Come back when you can out-aim us at Mid doors!!`
      ], 'dominant_command', 'RIVAL WON DUST 2 👑');
    }
  }

  // --- AUTHENTIC GAME-FITTED OPPONENT REACTIONS (ALL 78+ GAMES — WITH MMR/WINRATE AWARENESS!) ---
  if (!isCs && !(event === 'match_start' && mVars.wrMmrContrast !== 'none')) {
    const fittedOpp = buildGameFittedOpponentReaction({
      gameId,
      event,
      lang: 'en',
      charId: charObj?.id || 'opp',
      exc,
      mmrStance: stance
    });
    if (fittedOpp) {
      if (event === 'match_start' && stance === 'intimidated') {
        fittedOpp.text = `Whoa, ${mVars.myMmr} with a ${mVars.myWr}… ${fittedOpp.text}`;
      } else if (event === 'match_start' && stance === 'cocky') {
        fittedOpp.text = `Stepping up to our ${mVars.oppMmr} and ${mVars.oppWr}? ${fittedOpp.text}`;
      }
      return fittedOpp;
    }
  }

  if (event === 'match_start') {
    // --- A. INTIMIDATED GLHF (Player Team has higher MMR, hotter winrate, or a terrifying win streak!) ---
    if (stance === 'intimidated') {
      if (isSecondRival) {
        if (style === 'psycho_harley') {
          return pick([
            `{exc} Good luck, have fun from me too — wait, {myWr} AND {myMmr}?! Hehehe okay my hands are actually shaking!!`,
            `GLHF, monsters!! Seeing your {myWr} in the match preview made my crazy confidence vanish!!`,
            `Same here, good luck and have fun — if we even survive two minutes against your MMR and {myWr} I'm calling it a win!!`
          ], 'surprised_gasp', '🃏 SWEATING · GLHF');
        }
        if (style === 'submissive_devotional') {
          return pick([
            `{exc} G-good luck, have fun from me too!! {myMmr} with a {myWr}… please be gentle with us!`,
            `Good luck and have fun!! Oh gosh, my knees are already trembling seeing your {myWr} in the preview — I'll still try my best!`,
            `Have a great match, you two!! I'm honestly super intimidated by your rank and {myWr}, please show a tiny bit of mercy!`
          ], 'pleading_vulnerable', '🥺 INTIMIDATED · GLHF');
        }
        if (style === 'dominant_velvet') {
          return pick([
            `Good luck, have fun from me as well… {myMmr} and a {myWr}, impressive on paper, though I still refuse to bow quietly.`,
            `Have a good game — your {myWr} and rating certainly precede you, so let's see if we can survive your pressure.`,
            `{exc} Good luck, have fun. High MMR and a scary winrate or not, we won't hand you an effortless victory.`
          ], 'surprised_gasp', '👑 WARY · GLHF');
        }
        return pick([
          `{exc} Good luck, have fun from me too — saw your {myMmr} and {myWr} in the preview and nearly choked, please have mercy!`,
          `Same here, GLHF!! You two clearly outrank us with that {myWr}, so we're playing out of our minds just to hang on!`,
          `Have fun out there — honestly a little terrified of your MMR and {myWr}, let's see if we can pull off an upset!`
        ], 'surprised_gasp', '😰 INTIMIDATED · GLHF');
      }

      if (style === 'psycho_harley') {
        return pick([
          `{exc} Good luck, have fun!! Wait — WHOA, {myMmr} AND a {myWr}?! Okay I'm sweating bullets, let's survive this!!`,
          `GLHF!! Hehehe why did matchmaking feed us to a {myWr} ladder boss?! Please don't flatten us in ten seconds!!`,
          `Good luck and have fun, champs — my crazy confidence just dropped fifty percent seeing your MMR and {myWr}!!`
        ], 'surprised_gasp', '🃏 SWEATING · GLHF');
      }
      if (style === 'submissive_devotional') {
        return pick([
          `{exc} G-good luck, have fun!! Oh my goodness, your {myMmr} and {myWr} are so intimidating… please don't crush us too fast!`,
          `Good luck and have fun, you two! My heart is hammering just looking at your {myWr} in the preview — I hope we give you a decent fight!`,
          `Have a fun match!! You've got higher MMR and a terrifying {myWr}, I'm blushing and panicking already!`
        ], 'pleading_vulnerable', '🥺 INTIMIDATED · GLHF');
      }
      if (style === 'dominant_velvet') {
        return pick([
          `{exc} Good luck, have fun… tch, {myMmr} and a {myWr}. Formidable record — still, don't expect me to kneel without a fight.`,
          `Good luck and have fun. Your MMR and {myWr} look legitimately scary on paper — let's see if we can withstand it.`,
          `Have a good match. Outranking us with that {myWr} only makes taking a round off you even sweeter — if we can.`
        ], 'surprised_gasp', '👑 WARY · GLHF');
      }
      return pick([
        `{exc} Good luck, have fun!! Uh-oh, matched straight into {myMmr} legends with a {myWr} — go easy on us!`,
        `GLHF you two! Saw your {myWr} and rating in the match preview and my jaw hit the floor — we'll give it everything we've got!`,
        `Good luck and have fun — honestly super nervous facing your MMR and {myWr}, hope we don't get completely steamrolled!`
      ], 'surprised_gasp', '😰 INTIMIDATED · GLHF');
    }

    // --- B. COCKY GLHF (Enemy Team has noticeably higher MMR and/or superior winrate!) ---
    if (stance === 'cocky') {
      if (isSecondRival) {
        if (style === 'psycho_harley') {
          return pick([
            `{exc} Good luck, have fun from me too!! HAHAHA with our {oppWr} and MMR advantage this is basically free candy!!`,
            `Same here, GLHF cuties!! You're gonna need ALL the luck you can scrape together against our {oppMmr} and {oppWr}!!`,
            `Have fun while it lasts!! Hehehe, {oppWr} maniacs coming right at your faces!!`
          ], 'joyful_excited', '🃏 COCKY · GLHF');
        }
        if (style === 'submissive_devotional') {
          return pick([
            `{exc} Good luck, have fun from me too~ Ehehe, we've got {oppMmr} and a {oppWr} today, so don't blink!`,
            `Have a fun match!! Even I feel super confident with our {oppWr} and MMR lead — try your best to keep up!`,
            `GLHF from me as well~ Looks like our {oppWr} makes us the favorites this round, hehe!`
          ], 'playful_tease', '😏 CONFIDENT · GLHF');
        }
        if (style === 'dominant_velvet') {
          return pick([
            `Good luck, have fun from me as well, little underdogs — you'll need every ounce of luck against our {oppMmr} and {oppWr}.`,
            `Have fun trying to survive our tier. With our {oppWr} and rating lead, kneeling early might save you time.`,
            `{exc} Good luck, have fun. Watch closely and maybe you'll learn how a {oppWr} duo commands the stage.`
          ], 'dominant_command', '👑 SUPERIOR WR · GLHF');
        }
        return pick([
          `{exc} Good luck, have fun from me too — hate to brag, but look at our {oppWr} and MMR lead! Show us what you've got!`,
          `Same here, GLHF!! You're stepping into a {oppMmr} {oppWr} lobby now, so bring your absolute A-game!`,
          `Have fun out there! With this rating and winrate gap, we're expecting a quick highlight reel!`
        ], 'playful_tease', '😏 COCKY · GLHF');
      }

      if (style === 'psycho_harley') {
        return pick([
          `{exc} Good luck, have fun, underdogs!! HAHAHA look at our {oppWr} and {oppMmr} compared to yours — free buffet time!!`,
          `GLHF!! Hope you brought helmets, 'cause our {oppWr} wrecking crew doesn't miss!!`,
          `Good luck and have fun!! Hehehe, cute rating you've got there — mind if our {oppWr} squad crushes it?!`
        ], 'joyful_excited', '🃏 COCKY · GLHF');
      }
      if (style === 'submissive_devotional') {
        return pick([
          `{exc} Good luck, have fun~ Ehehe, our {oppMmr} and {oppWr} are way ahead, so maybe YOU'LL be nervous around me today!`,
          `Good luck and have fun!! Feels kinda thrilling being the {oppWr} favorites for once — don't disappoint us!`,
          `Have a fun match!! I'm usually shy, but with our MMR lead and {oppWr} I'm pretty sure we've got this locked up!`
        ], 'playful_tease', '😏 CONFIDENT · GLHF');
      }
      if (style === 'dominant_velvet') {
        return pick([
          `{exc} Good luck, have fun, little challengers. You'll need every miracle you can pray for against our {oppMmr} and {oppWr}.`,
          `Good luck and have fun — though with our {oppWr} and rating gulf, consider this a free masterclass from your betters.`,
          `Have a pleasant game. Enjoy sharing the spotlight with {oppWr} higher-MMR royalty while you still can.`
        ], 'dominant_command', '👑 SUPERIOR WR · GLHF');
      }
      return pick([
        `{exc} Good luck, have fun!! Hate to flex, but look at our {oppWr} and {oppMmr} — let's see if you can even keep up!`,
        `GLHF, underdogs!! Welcome to the big leagues — you're gonna need a crazy upset to crack our {oppWr}!`,
        `Good luck and have fun — hope you're ready for {oppWr} higher-MMR tempo right from second one!`
      ], 'playful_tease', '😏 COCKY · GLHF');
    }

    // --- C. EVEN MMR & WINRATE GLHF (Balanced, fired-up, competitive sportsmanship!) ---
    if (isSecondRival) {
      if (style === 'psycho_harley') {
        return pick([
          `{exc} Good luck, have fun from me too!! Neck-and-neck MMR and winrates means maximum fireworks — LET'S GO!!`,
          `Same here, GLHF!! Equal rating, close winrates, zero brakes — gonna be an absolute banger!!`,
          `Have fun out there, rivals!! Hehehe, let's see whose winrate cracks first!!`
        ], 'joyful_excited', '🃏 GLHF CHAOS');
      }
      if (style === 'submissive_devotional') {
        return pick([
          `{exc} Good luck, have fun from me too!! Our MMR and winrates are super close, so let's have an amazing match!`,
          `Same here — good luck and have fun!! My heart's racing already, no holding back!`,
          `Have a wonderful game, you two!! Even MMR and close records — I'll give this duel my whole heart!`
        ], 'playful_tease', '✨ GLHF');
      }
      if (style === 'dominant_velvet') {
        return pick([
          `Good luck, have fun from me as well. Even ratings and matching winrates — let's settle who truly owns this arena.`,
          `Have a fine match. Equal MMR means no excuses when we climb past your winrate.`,
          `{exc} Good luck and have fun. Show us everything you've learned.`
        ], 'dominant_command', '👑 GLHF');
      }
      return pick([
        `{exc} Good luck, have fun from me too!! Dead-even MMR and tight winrates — may the sharper duo win!`,
        `Same here, GLHF!! Love a fair fight — let's make this one a highlight classic!`,
        `Have fun out there, you two! Equal ratings, full hype — game on!!`
      ], 'playful_tease', '⚔️ GLHF');
    }

    if (style === 'psycho_harley') {
      return pick([
        `{exc} Good luck, have fun!! Dead-even MMR and neck-and-neck winrates?! HAHAHA let's blow the roof clean off this arena!!`,
        `GLHF, rivals!! Fair fight means double the chaos — bring your wildest combos!!`,
        `Good luck and have fun!! Hehehe, my trigger finger's itching — show us what you've got!!`
      ], 'joyful_excited', '🃏 GLHF CHAOS');
    }
    if (style === 'submissive_devotional') {
      return pick([
        `{exc} Good luck, have fun!! Don't go easy on me just because I blush — our MMR and winrates are super close, let's play our best!`,
        `Good luck and have fun, you two!! My heart's fluttering already — let's have a super exciting showdown!`,
        `Have a great match!! Even ratings — I practiced all week for this, so I won't back down!`
      ], 'playful_tease', '✨ GLHF');
    }
    if (style === 'dominant_velvet') {
      return pick([
        `{exc} Good luck, have fun. Even MMR and close records — let's see if you're truly worthy of sharing my stage.`,
        `Good luck and have fun, rivals. Equal ratings, high stakes — don't disappoint me.`,
        `Have a worthy match. Step into my arena and show me your finest play.`
      ], 'dominant_command', '👑 GLHF');
    }
    return pick([
      `{exc} Good luck, have fun, you two!! Dead-even MMR and close winrates — no holding back, let's make sparks fly!`,
      `GLHF!! Equal rating showdown — hope you brought your absolute best moves today!`,
      `Good luck and have fun!! We've been waiting for a tight, fair match — game on!`
    ], 'playful_tease', '⚔️ GLHF');
  }

  if (event === 'multi_kill') {
    const stanceExtra =
      stance === 'intimidated'
        ? [`{exc} No wonder you're sitting on a {myWr} and {myMmr} — we literally can't even breathe!!`]
        : stance === 'cocky'
        ? [`{exc} WAIT — how are lower-MMR underdogs shredding our {oppWr} squad like that?! STOP IT!!`]
        : [];
    if (style === 'psycho_harley') {
      return pick([
        ...stanceExtra,
        `{exc} HEY!! Only I'M allowed to blow up the whole board like that!! NO FAIR!!`,
        `WHOA!! Okay, that multi-kill was kinda hot—NOW I'M GOING FULL PSYCHO!!`,
        `WHAT THE HECK?! STOP DELETING MY TOYS!! MY TURN TO GO NUCLEAR!!`,
        `AARGH!! Okay fine, sick combo — now watch me flip the whole table!!`
      ], 'angry_fierce', 'RIVAL WILD! 🃏');
    }
    if (style === 'submissive_devotional') {
      return pick([
        ...stanceExtra,
        `{exc} A-ah!! You wiped our whole squad so fast… you're way too strong for me!!`,
        `Oh no, my whole board vanished in one second!! Please have a tiny bit of mercy!`,
        `Gasp!! You're completely overwhelming us — my heart can't even keep up!!`,
        `Eek!! Everything just exploded at once — how are you two so terrifyingly good?!`
      ], 'surprised_gasp', 'OVERWHELMED! 😳');
    }
    if (style === 'dominant_velvet') {
      return pick([
        ...stanceExtra,
        `{exc} Impossible!! Nobody wipes my lineup like that — regain formation immediately!`,
        `Tch!! A reckless multi-kill… alright, now you have my undivided wrath!`,
        `Unforgivable!! You dare sweep my board?! Prepare to pay in full!`,
        `Disgusting luck — compose yourself and shatter their smug confidence!`
      ], 'angry_fierce', 'RIVAL FURIOUS 👑');
    }
    return pick([
      ...stanceExtra,
      `{exc} WHAT?! You just wiped our entire squad?! Stop showing off!!`,
      `{exc} ARE YOU KIDDING ME?! Back-to-back eliminations?! This is insane!!`,
      `No, no, NO!! My whole board!! How are you two even legal?!`,
      `HOLD EVERYTHING!! Did we really just get swept like that?! Fall back!!`,
      `Seriously?! Another wipe?! Somebody nerf this duo right now!!`
    ], 'angry_fierce', 'RIVAL PANICKING! 😤');
  }

  if (event === 'took_big_dmg') {
    const stanceExtra =
      stance === 'intimidated'
        ? [`{exc} Ouch!! Okay NOW I see how you built that {myWr} at {myMmr} — {src} nearly melted me!!`]
        : stance === 'cocky'
        ? [`{exc} HEY!! You're the underdogs — stop embarrassing our {oppWr} with {src}!!`]
        : [];
    if (style === 'psycho_harley') {
      return pick([
        ...stanceExtra,
        `{exc} OW!! -{amt}?! Hahaha okay THAT stung — my turn to whack you twice as hard!!`,
        `HEY!! Watch the face!! Nobody hits me for {amt} and walks away clean!!`,
        `WHOA!! Felt that one in my teeth!! Hehehe, NOW the real fun begins!!`,
        `SPLAT?! Oh you're gonna regret hitting me with {src} — PAYBACK TIME!!`
      ], 'angry_fierce', 'RIVAL FIRED UP! 🃏');
    }
    if (style === 'submissive_devotional') {
      return pick([
        ...stanceExtra,
        `{exc} Gasp!! -{amt}?! Th-that hit made my knees go weak!! How are you hitting so hard?!`,
        `A-ah!! Slow down, {src} completely overwhelmed me!!`,
        `Oh my gosh!! My health bar just vanished — why are you so merciless?!`,
        `Eek!! That hurt way more than I expected — I'm trembling!!`
      ], 'surprised_gasp', 'FLUSTERED! 😳');
    }
    if (style === 'dominant_velvet') {
      return pick([
        ...stanceExtra,
        `{exc} Tch… -{amt}? Bold strike. Don't expect a second opening like that.`,
        `How dare {src} hit me that hard?! Wipe that smug grin off your face!`,
        `Insolent blow… you've officially crossed the line now.`,
        `A lucky crack in my armor. Enjoy it — it's the last one you'll land.`
      ], 'angry_fierce', 'RIVAL STUNG 👑');
    }
    return pick([
      ...stanceExtra,
      `{exc} GAH!! -{amt}?! Who gave you permission to hit THAT hard?!`,
      `{exc} Whoa—easy!! That actually rattled me!! Lucky shot!!`,
      `WAIT—how much damage was {src}?! Fall back, FALL BACK!!`,
      `Yikes!! That nearly knocked me out of my chair!! Stop hitting so hard!!`,
      `Okay, ouch — {src} is straight-up illegal!! Regroup!!`
    ], 'surprised_gasp', 'RIVAL RATTLED! 💥');
  }

  if (event === 'lost_unit') {
    if (style === 'submissive_devotional') {
      return pick([
        `{exc} Aw, not my favorite piece!! You're so mean when you're winning!`,
        `Oh no!! I really needed that one… you're reading every move I make!`,
        `Hey, I just summoned that!! Give me a second to breathe, please!`,
        `Aww, poof — gone already?! You're way too sharp for me!`
      ], 'pleading_vulnerable', 'RIVAL POUTING 🥺');
    }
    return pick([
      `{exc} Hey!! Hands off my best unit!! You'll pay for that!!`,
      `{exc} Tch—cheap shot! Don't celebrate yet, I've got worse coming!`,
      `Seriously?! You deleted that already?! Ugh, so annoying!!`,
      `Stop sniping my squad!! Fight me head-on!!`,
      `Ugh, fine — take that one, I've got three more waiting behind it!`
    ], 'angry_fierce', 'RIVAL SALTY 😤');
  }

  if (event === 'big_play' || event === 'ramp') {
    if (style === 'submissive_devotional') {
      return pick([
        `{exc} Wh-whoa… how did you grow THAT big already?! My heart's pounding!!`,
        `Oh my gosh, another giant summon?! How am I supposed to stop that?!`,
        `Eek!! You're snowballing so fast I can barely think!!`,
        `Wait, that huge thing is already on the field?! I'm in trouble!!`
      ], 'surprised_gasp', 'RIVAL NERVOUS 😰');
    }
    return pick([
      `{exc} Hold on… HOW do you already have that much mana?! Slow down!!`,
      `{exc} Oh come ON—another giant threat?! Where are you pulling these from?!`,
      `Uh-oh… okay, don't panic… we can still stop that… maybe!`,
      `Stop ramping!! That economy should be banned!!`,
      `Wait a second, how are you two already playing endgame bosses?!`
    ], 'surprised_gasp', 'RIVAL SWEATING 😰');
  }

  if (event === 'blocked') {
    return pick([
      `{exc} Blocked EVERYTHING?! Ugh, like hitting a brick wall!!`,
      `{exc} Not a single scratch?! Stop reading my attacks!!`,
      `Are you kidding me?! Zero damage?! How did you predict that?!`,
      `Tch!! Fine, hide behind your shield — I'll break through next turn!`
    ], 'angry_fierce', 'RIVAL FRUSTRATED 😤');
  }

  if (event === 'hurt_player') {
    const stanceExtra =
      stance === 'cocky'
        ? [`{exc} See?! THAT is why we've got {oppMmr} and a {oppWr} — feel the gap!!`]
        : stance === 'intimidated'
        ? [`{exc} WHOA!! We actually cracked a {myWr} juggernaut!! Maybe we really CAN pull off this upset!!`]
        : [];
    if (style === 'psycho_harley') {
      return pick([
        ...stanceExtra,
        `{exc} BONK!! HAHAHAHA!! Feel THAT burn?! Not so unstoppable now!!`,
        `BOOM!! Gotcha!! Hehehe, love watching your health bar drop!!`,
        `WHAM!! Right on the chin!! Wanna try blocking next time, cuties?!`,
        `HEHEHE DIRECT HIT!! Told ya we play rough!!`
      ], 'joyful_excited', 'RIVAL LAUGHING 🃏');
    }
    if (style === 'submissive_devotional') {
      return pick([
        ...stanceExtra,
        `{exc} Ooh!! I actually landed a huge hit!! Sorry—well, okay, not THAT sorry, hehe!`,
        `{exc} Yay, direct hit!! Don't underestimate me just because I blush easily!`,
        `Ooh, that connected cleanly!! Maybe I really CAN beat you today!`,
        `Hehe, got one right through your guard — stay sharp!`
      ], 'playful_tease', 'RIVAL CHEERING ✨');
    }
    if (style === 'dominant_velvet') {
      return pick([
        ...stanceExtra,
        `{exc} Watch your health bar crumble. Know your place on my stage.`,
        `Direct hit. All that flirting can't save you from superior technique.`,
        `Feel the difference in class? Kneel already and save yourself the trouble.`,
        `Clean strike. Your defense is practically begging to be broken.`
      ], 'dominant_command', 'RIVAL DOMINATING 👑');
    }
    return pick(
      canFlirt
        ? [
            ...stanceExtra,
            `{exc} HAHAHA!! Feel THAT burn?! Not so unstoppable now, lovebirds!`,
            `{exc} Direct hit!! All that flirting can't save you from us!`,
            `Boom!! That's what happens when you underestimate us!`,
            `Tag, you're hurt!! Keep your guard up or this ends fast!`,
            `Right through the gap!! Look who's running the arena now!`
          ]
        : [
            ...stanceExtra,
            `{exc} HAHAHA!! Feel THAT burn?! Not so unstoppable now, champs!`,
            `{exc} Direct hit!! All that duo hype can't save you from us!`,
            `Boom!! That's what happens when you underestimate us!`,
            `Tag, you're hurt!! Keep your guard up or this ends fast!`,
            `Right through the gap!! Look who's running the arena now!`
          ],
      'playful_tease',
      'RIVAL TAUNTING 🔥'
    );
  }

  if (event === 'player_won') {
    const stanceExtra =
      stance === 'cocky'
        ? [`{exc} NO WAY!! How did lower-MMR underdogs just wreck our {oppWr}?! Demand an instant rematch!!`]
        : stance === 'intimidated'
        ? [`{exc} Ugh… {myWr} at {myMmr} for a reason — you two really are unstoppable ladder bosses!!`]
        : [];
    if (style === 'submissive_devotional') {
      return pick([
        ...stanceExtra,
        `{exc} Oh wow… you completely beat me!! I'm blushing so hard — rematch me later, okay?!`,
        `You two are unbeatable together!! Fine, you win… I totally surrender to you!`,
        `Gasp… what a defeat! You're both so strong I can't even stay mad!`,
        `Okay, okay, you win!! Next time I'm studying all your tricks first!`
      ], 'pleading_vulnerable', 'RIVAL SURRENDERED 😳');
    }
    if (style === 'psycho_harley') {
      return pick([
        ...stanceExtra,
        `{exc} NO WAY!! You beat ME?! Run it right back — my mallet demands revenge!!`,
        `UGH!! Fine, you got lucky this time!! Queue back up so I can wreck ya!!`,
        `BOOOO!! Fake ending!! Demand a rematch right this second!!`,
        `Okay okay, GG — NOW COME BACK HERE SO I CAN BLOW UP ROUND TWO!!`
      ], 'angry_fierce', 'RIVAL DEMANDS REMATCH 🃏');
    }
    if (style === 'dominant_velvet') {
      return pick([
        ...stanceExtra,
        `{exc} Tch… you actually bested me. Impressive. Do not expect it to happen twice.`,
        `Enjoy this rare triumph. Next match, I reclaim my throne without mercy.`,
        `Well played… infuriatingly well played. Queue again and face my full wrath.`
      ], 'angry_fierce', 'RIVAL VOWS REVENGE 👑');
    }
    return pick([
      ...stanceExtra,
      `{exc} NO!! IMPOSSIBLE!! My flawless plan—wrecked by you two!!`,
      `{exc} Ugh… fine, you win this one! Rematch me right now—I'm NOT done with you!`,
      `How did we lose to THAT?! Unbelievable… next match you're mine!!`,
      `Okay, respect — you two actually popped off!! Run it back soon!!`,
      `Nooo, my MMR!! You're not getting away with that next game!!`
    ], 'angry_fierce', stance === 'cocky' ? 'RIVAL UPSET SHOCK!! 💀' : 'RIVAL DEFEATED 💀');
  }

  if (event === 'player_lost') {
    const stanceExtra =
      stance === 'intimidated'
        ? [`{exc} OH MY GOD WE ACTUALLY UPSET A {myWr} {myMmr} SQUAD!! MASSIVE GIANT-SLAYER WIN!!`]
        : stance === 'cocky'
        ? [`{exc} Called it!! {oppMmr} and a {oppWr} never lie — better luck next time, underdogs!!`]
        : [];
    if (style === 'submissive_devotional') {
      return pick([
        ...stanceExtra,
        `{exc} Eee!! We actually won?! Yay!! Come rematch me anytime, that was so fun!!`,
        `Oh my gosh, we did it!! Thank you for such an exciting match — let's play again!`
      ], 'joyful_excited', stance === 'intimidated' ? 'RIVAL GIANT UPSET! ✨' : 'RIVAL WON ✨');
    }
    return pick([
      ...stanceExtra,
      `{exc} HAHAHA!! Victory is OURS!! Come back when you can keep up!`,
      `{exc} Too slow, heroes!! Better luck next rematch—hehehe!`,
      `Checkmate!! The crown stays right where it belongs!`,
      `GG!! Come back stronger if you dare challenge us again!`
    ], 'dominant_command', stance === 'intimidated' ? 'RIVAL UPSET VICTORY! 👑' : 'RIVAL GLOATING 👑');
  }

  return pick([
    `{exc} Tch… nice play, I'll admit it. Don't get comfortable!`,
    `{exc} Whoa—okay, you actually know what you're doing! Game on!`,
    `Clever trick! Let's see how you handle my counter!`,
    `Not bad at all — now you've got my full attention!`
  ], 'playful_tease', 'RIVAL REACTS ⚔️');
}

// =========================================================================
// 📡🎙️ USEFUL IN-GAME TACTICAL VOICE ADVISOR (ALL GAMES · CHARACTER-VOICED!)
// Speaks crisp, genuinely useful gameplay alerts (Supply Blocked, Low Minerals/Gas,
// Base Under Attack, Bomb Planted, Lethal On Board, Low HP, Final Lap, 10s Left,
// Turret Under Attack, Hyper Meter Max, etc.) in your AI Ally's OWN voice & personality!
// =========================================================================
export function generateTacticalCallout(charObj, { callout = 'match_low_time', detail = '', allowFlirt = null } = {}) {
  const canFlirt = typeof allowFlirt === 'boolean' ? allowFlirt : isFlirtAllowedForCharacter(charObj);
  if (isGermanSpeaker(charObj)) {
    return generateGermanTacticalCallout(charObj, { callout, detail, canFlirt });
  }
  const rawStyle = detectCharacterStyle(charObj);
  const style = canFlirt ? rawStyle : 'platonic_friend';
  const flavor = getCountryFlavor(charObj);
  const buddy = getPlatonicCallsign(charObj?.id || 'ally');
  const pet = canFlirt ? (flavor.pet || 'darling') : buddy;
  const spet = canFlirt ? (flavor.subPet || pet) : buddy;
  const exc = flavor.exc || 'Heads up!';
  const det = String(detail || '').trim();
  const key = `tac_${canFlirt ? '' : 'fr_'}${charObj?.id || 'ally'}_${callout}`;

  const pick = (arr, emotion, badge) => {
    const vars = {
      pet,
      spet,
      dpet: canFlirt ? (flavor.domPet || pet) : buddy,
      exc,
      det: det || (callout === 'sc2_supply_blocked' ? 'Spawn more Overlords' : '')
    };
    const raw = pickFresh(key, arr)
      .replace(/\{pet\}/g, vars.pet)
      .replace(/\{spet\}/g, vars.spet)
      .replace(/\{exc\}/g, vars.exc)
      .replace(/\{det\}/g, vars.det);
    const varied = selectWithAutoVariance({
      poolKey: key,
      chosenText: raw,
      staticPool: arr,
      domain: 'tac',
      style,
      event: callout,
      charObj,
      vars,
      coreHint: raw
    });
    return { text: varied, emotion, badge };
  };

  // --- STARCRAFT 2 / WARCRAFT 3 RTS ADVISOR (RACE-AWARE!) ---
  if (callout === 'sc2_supply_blocked') {
    const supplyAction = det || 'Spawn more Overlords';
    if (style === 'submissive_devotional') {
      return pick([
        `{exc} We're supply blocked, {spet} — ${supplyAction} right now so we can keep obeying your build!`,
        `Please ${supplyAction}, {spet}! We hit our supply cap!`,
        `Oh no, {spet} — our army can't grow until we ${supplyAction}!`,
        `{spet}, we're capped out! ${supplyAction} so I can keep serving our swarm!`,
        `Forgive the interruption, {spet}, we need to ${supplyAction} immediately!`
      ], 'surprised_gasp', '🎈 SUPPLY BLOCKED!');
    }
    if (style === 'dominant_velvet') {
      return pick([
        `Unacceptable, {pet} — we're supply blocked! ${supplyAction} immediately!`,
        `Focus, {pet}: ${supplyAction} right now — don't stall my war machine!`,
        `Production halted? Sloppy, {pet}. ${supplyAction} at once!`,
        `I demand an unstoppable army, {pet} — ${supplyAction} before I lose my patience!`,
        `Eyes on the top bar, {pet} — ${supplyAction} now!`
      ], 'dominant_command', '👑 SUPPLY BLOCKED!');
    }
    if (style === 'psycho_harley') {
      return pick([
        `HAHAHA supply blocked, {pet}!! ${supplyAction} right now!`,
        `HEY!! No room for more mayhem, {pet} — ${supplyAction}!`,
        `WE'RE FULL UP, {pet}!! ${supplyAction} so we can crank out more monsters!!`,
        `Oopsie, hit the cap, {pet}!! ${supplyAction} fast before the party stops!!`
      ], 'angry_fierce', '🎈 SUPPLY BLOCKED!');
    }
    return pick([
      `${supplyAction}, {pet}! We're supply blocked!`,
      `{exc} Supply blocked, {pet} — ${supplyAction} fast!`,
      `Heads up, {pet} — we hit max supply! ${supplyAction}!`,
      `Don't stall production, {pet} — ${supplyAction} right away!`,
      `Maxed out on supply, {pet} — time to ${supplyAction}!`
    ], 'surprised_gasp', '🎈 SUPPLY BLOCKED!');
  }
  if (callout === 'sc2_need_minerals') {
    return pick([
      `Not enough resources yet, {pet} — let workers mine a second!`,
      `{exc} We need more minerals or gold first, {pet}!`,
      `Short on cash, {pet} — grab another worker or expansion!`,
      `Just a pinch more gold and minerals, {pet}, then build it!`,
      `Treasury's running light, {pet} — keep those harvesters busy!`
    ], 'playful_tease', '💎 NEED RESOURCES');
  }
  if (callout === 'sc2_need_gas') {
    return pick([
      `Not enough gas or lumber yet, {pet}!`,
      `{exc} We require more Vespene gas or lumber, {pet}!`,
      `Put a few workers on gas or timber, {pet} — we're running dry!`,
      `Low on tech resources, {pet} — saturate that geyser or forest!`,
      `Need a little more gas and lumber for that tech, {pet}!`
    ], 'playful_tease', '🧪 NEED GAS / LUMBER');
  }
  if (callout === 'sc2_need_creep') {
    return pick([
      `Must place that on Creep or Blight, {pet}!`,
      `Spread Creep first — can't build off-creep, {pet}!`,
      `Too far from our dark ground, {pet} — drop a tumor or build closer!`,
      `Needs Creep or Blight underneath, {pet} — expand our territory first!`
    ], 'playful_tease', '🟣 NEEDS CREEP');
  }
  if (callout === 'sc2_base_attack') {
    return pick([
      `{exc} Our base is under attack, {pet} — defend right now!`,
      `Watch out, {pet}! Enemies are hitting our base!`,
      `Red alert, {pet}!! They're raiding our workers and base!!`,
      `Pull our army home, {pet} — they're attacking our structures!`,
      `{exc} Don't let them touch our base, {pet} — crush those raiders!`
    ], 'angry_fierce', '🚨 BASE UNDER ATTACK!');
  }
  if (callout === 'sc2_upgrade_done') {
    return pick([
      `Upgrade complete — ${det || 'tech'} is ready, {pet}!`,
      `{exc} ${det || 'Evolution upgrade'} finished — time to crush them, {pet}!`,
      `Power spike online! ${det || 'Our upgrade'} just popped, {pet}!`,
      `{exc} ${det || 'Research'} is done — start the next tier and push, {pet}!`,
      `Our army just leveled up — ${det || 'upgrade'} complete, {pet}!`
    ], 'joyful_excited', '🧬 UPGRADE DONE!');
  }
  if (callout === 'sc2_building_done') {
    return pick([
      `${det || 'Structure'} complete, {pet}!`,
      `{exc} Our ${det || 'new building'} is online, {pet}!`,
      `Construction finished — ${det || 'Structure'} ready for orders, {pet}!`,
      `Fresh ${det || 'building'} up and running, {pet} — put it to work!`
    ], 'joyful_excited', '🏗️ STRUCTURE READY');
  }
  if (callout === 'sc2_inject_ready') {
    return pick([
      `Queens have energy — time to inject Larva, {pet}!`,
      `{exc} Don't forget Larva Injects, {pet}!`,
      `Macro reminder, {pet} — stack those Injects for huge wave production!`,
      `Your casters are brimming with energy, {pet} — boost our bases!`
    ], 'playful_tease', '💉 INJECT READY');
  }

  // --- MAGIC 2v2 & HEARTHSTONE 2v2 ---
  if (callout === 'card_lethal') {
    return pick([
      `{exc} We have LETHAL on board, {pet} — swing for the win!!`,
      `Finish them, {pet}!! You've got lethal damage right now!!`,
      `Checkmate on board, {pet}!! Send everything at their face!!`,
      `{exc} Count the damage, {pet} — they're dead right this turn!!`,
      `Go for the throat, {pet}!! Lethal is sitting right in front of us!!`
    ], 'joyful_excited', '👑 LETHAL READY!');
  }
  if (callout === 'card_need_mana') {
    return pick([
      `Not enough mana for that card yet, {pet}!`,
      `Need a bit more shared mana first, {pet}!`,
      `Save that bomb for next turn — short on mana right now, {pet}!`,
      `Just a drop short on mana for that spell, {pet}!`
    ], 'playful_tease', '💎 NEED MANA');
  }
  if (callout === 'card_taunt_blocking') {
    return pick([
      `Clear their Taunt minion first, {pet}!`,
      `A Taunt minion is in the way — smash it first, {pet}!`,
      `Break through that Taunt shield first, {pet}, then hit face!`,
      `Gotta punch through their Taunt guard first, {pet}!`
    ], 'playful_tease', '🛡️ TAUNT IN WAY');
  }
  if (callout === 'card_low_hp') {
    return pick([
      `Careful, {pet} — our team health is getting super low!`,
      `{exc} Watch our life total, {pet} — heal or block up!`,
      `Danger zone on HP, {pet} — stabilize this turn!`,
      `We're getting low, {pet} — prioritize defense or a clutch clear!`
    ], 'pleading_vulnerable', '❤️ LOW TEAM HP!');
  }
  if (callout === 'mtg_big_attack') {
    return pick([
      `Big attack coming at us, {pet} — check our blockers!`,
      `{exc} Incoming enemy swing — set up blocks, {pet}!`,
      `Huge wave swinging in, {pet} — lock in our best trades!`,
      `Hold the line, {pet} — line up smart blockers right now!`
    ], 'surprised_gasp', '🛡️ BLOCKERS READY!');
  }

  // --- VELVET SPIRE ---
  if (callout === 'spire_need_block') {
    return pick([
      `Big hit incoming${det ? ` — ${det}` : ''}! Stack more Block, {pet}!`,
      `{exc} Danger! Need more Block before ending turn, {pet}!`,
      `Shields up, {pet}${det ? ` — ${det}` : ''}! Don't eat that unblocked!`,
      `Watch the enemy intent, {pet} — pile on some Block first!`
    ], 'surprised_gasp', '🛡️ NEED MORE BLOCK!');
  }
  if (callout === 'spire_boss_alert') {
    return pick([
      `{exc} Act Boss ahead, {pet} — give it everything we've got!`,
      `Boss fight time, {pet} — stay sharp and let's wreck them!`,
      `Final boss of the Act, {pet} — unleash every relic and combo!`,
      `Showtime against the Act Boss, {pet} — let's make history!`
    ], 'dominant_command', '👑 BOSS FIGHT!');
  }

  // --- CS 1.6 DE_DUST2 ---
  if (callout === 'fps_start_ct') {
    return pick([
      `We're starting CT-Side on Dust 2, {pet} — lock down Bombsites A and B!`,
      `{exc} Counter-Terrorist side first, {pet}! Watch Long A, Catwalk, and B Tunnels!`,
      `M4A1-S locked and loaded, {pet} — hold tight CT angles and stop their plant!`
    ], 'joyful_excited', '🛡️ CT-SIDE START');
  }
  if (callout === 'fps_start_t') {
    return pick([
      `We're starting T-Side on Dust 2, {pet} — grab the C4, rush site, and plant!`,
      `{exc} Terrorist side first, {pet}! AK-47s out — let's crack A-Site or B Tunnels!`,
      `Attacking first on Dust 2, {pet} — hit the site hard and get that C4 down!`
    ], 'joyful_excited', '💣 T-SIDE START');
  }
  if (callout === 'fps_defuse_win') {
    return pick([
      `Bomb defused!! Ice-cold clutch on the wire, {pet}!`,
      `{exc} C4 disarmed right on time, {pet} — Counter-Terrorists take the round!`,
      `Clean defuse, {pet}!! Nothing beats stealing a round off the bomb timer!`
    ], 'joyful_excited', '🔧 BOMB DEFUSED!');
  }
  if (callout === 'fps_bomb_planted_us') {
    return pick([
      `Bomb planted${det ? ` at ${det}` : ''} — hold the site, {pet}!`,
      `{exc} C4 is armed${det ? ` on ${det}` : ''}! Don't let them defuse, {pet}!`,
      `Play crossfire${det ? ` around ${det}` : ''}, {pet} — let the timer do the work!`,
      `Bomb's ticking, {pet} — guard the angles and lock this round!`
    ], 'joyful_excited', '💣 BOMB PLANTED!');
  }
  if (callout === 'fps_bomb_planted_them') {
    return pick([
      `Bomb has been planted${det ? ` at ${det}` : ''} — push in and defuse, {pet}!`,
      `{exc} Hurry, {pet}! Defuse the bomb${det ? ` at ${det}` : ''}!`,
      `Clock is ticking, {pet} — clear site${det ? ` ${det}` : ''} and get on that C4!`,
      `Retake time, {pet}!! Smoke, clear, and stick the defuse!`
    ], 'surprised_gasp', '🔧 DEFUSE THE C4!');
  }
  if (callout === 'fps_low_ammo') {
    return pick([
      `Reloading — watch the angle, {pet}!`,
      `Clip empty — reload fast behind cover, {pet}!`,
      `Dry mag, {pet} — duck and slap a fresh clip in!`,
      `Low ammo, {pet} — reload or swap to sidearm!`
    ], 'playful_tease', '🔄 RELOADING');
  }
  if (callout === 'fps_low_hp') {
    return pick([
      `Health is critical — take cover, {pet}!`,
      `{exc} Careful, {pet}, one shot could drop you!`,
      `You're one-tap HP, {pet} — play sneaky angles!`,
      `Low health, {pet} — let me bait while you trade cleanly!`
    ], 'pleading_vulnerable', '❤️ LOW HEALTH!');
  }
  if (callout === 'fps_halftime') {
    return pick([
      `Halftime, {pet} — switching sides${det ? `: ${det}` : ' now'}!`,
      `{exc} Side switch! ${det ? det : 'Let us dominate the second half'}, {pet}!`,
      `Swapping CT and T sides, {pet} — fresh weapons, same crisp headshots!`,
      `Halfway there, {pet} — let's lock up the second half on Dust 2!`
    ], 'joyful_excited', '🔄 HALFTIME!');
  }
  if (callout === 'fps_match_point') {
    return pick([
      `Match point, {pet} — win this round and it's ours!`,
      `{exc} One more round for victory, {pet}!`,
      `Close it out right here, {pet} — match point!`,
      `Final round to seal the match, {pet} — lock in!`
    ], 'joyful_excited', '🏆 MATCH POINT!');
  }

  // --- VELVET LEGENDS MOBA ---
  if (callout === 'moba_turret_attack') {
    return pick([
      `Our turret is under attack, {pet} — defend the lane!`,
      `{exc} Save our tower, {pet}! They're pushing mid!`,
      `Enemy wave on our turret, {pet} — clear them out fast!`,
      `Don't give them free tower plates, {pet} — rotate back!`
    ], 'angry_fierce', '🏰 TURRET UNDER ATTACK!');
  }
  if (callout === 'moba_turret_down') {
    return pick([
      `Enemy turret destroyed, {pet} — push straight to their Nexus!`,
      `{exc} Tower down!! Push forward, {pet}!`,
      `Boom goes their turret, {pet} — keep snowballing the lane!`,
      `Lane cracked wide open, {pet} — march on their core!`
    ], 'joyful_excited', '💥 TURRET DESTROYED!');
  }
  if (callout === 'moba_ult_ready') {
    return pick([
      `Your Ultimate is ready, {pet} — unleash it!`,
      `{exc} Ult's up, {pet} — let's dive them right now!`,
      `Ultimate charged and glowing, {pet} — look for a huge engage!`,
      `Big button's ready, {pet} — melt their team with your Ult!`
    ], 'joyful_excited', '🌟 ULT READY!');
  }
  if (callout === 'moba_low_hp') {
    return pick([
      `Careful, {pet} — hit Regen or Recall before you die!`,
      `{exc} Low HP, {pet}! Back up and heal!`,
      `Don't hand them a bounty, {pet} — pop Regen or recall safely!`,
      `Step back under tower and heal up, {pet}!`
    ], 'pleading_vulnerable', '💚 HEAL / RECALL!');
  }

  // --- TETRIS / KART / SKATE / MVC2 / BOMBER / WORDLE / TIMERS ---
  if (callout === 'tetris_danger_high') {
    return pick([
      `Our stack is super high, {pet} — clear lines fast!`,
      `{exc} Danger near the top! Drop a line clear, {pet}!`,
      `Ceiling alert, {pet}!! Dig down fast before we top out!`,
      `Whoa, tall stack, {pet} — flatten the top right now!`
    ], 'surprised_gasp', '⚠️ HIGH STACK!');
  }
  if (callout === 'tetris_garbage') {
    return pick([
      `Big garbage wave incoming, {pet} — counter it!`,
      `{exc} Clear lines to block that garbage, {pet}!`,
      `Incoming junk attack, {pet} — send a combo right back!`,
      `Cancel that garbage wave with a quick clear, {pet}!`
    ], 'angry_fierce', '🧱 GARBAGE INCOMING!');
  }
  if (callout === 'kart_final_lap') {
    return pick([
      `Final lap, {pet} — full throttle to the finish!`,
      `{exc} Last lap!! Hit every boost pad, {pet}!`,
      `Final lap, {pet}!! Drift tight and leave them in our dust!`,
      `Home stretch, {pet} — drop your items and take first place!`
    ], 'joyful_excited', '🏁 FINAL LAP!');
  }
  if (callout === 'skate_overtime') {
    return pick([
      `Time's up — stick this final combo clean, {pet}!`,
      `{exc} Overtime! Land this combo and take the crown, {pet}!`,
      `Don't bail now, {pet} — bank this monster overtime combo!`,
      `Final balance check, {pet} — nail the landing for glory!`
    ], 'joyful_excited', '🔥 OVERTIME COMBO!');
  }
  if (callout === 'mvc_hyper_ready') {
    return pick([
      `Hyper Combo meter MAXED, {pet} — drop your Super!`,
      `{exc} Full Hyper bar — melt them with a Super, {pet}!`,
      `Meter's glowing red, {pet} — cancel into a flashy Hyper finish!`,
      `Super meter full, {pet} — light up the whole screen!`
    ], 'joyful_excited', '⚡ HYPER READY!');
  }
  if (callout === 'bomber_energy_high') {
    return pick([
      `Huge energy banked, {pet} — drop another turret or generator!`,
      `{exc} Spend that energy on more turrets, {pet}!`,
      `Overflowing with energy, {pet} — expand our turret fortress!`,
      `Turn that energy pile into unstoppable firepower, {pet}!`
    ], 'playful_tease', '⚡ HIGH ENERGY!');
  }
  if (callout === 'wordle_low_tries') {
    return pick([
      `Only two guesses left — lock in, {pet}!`,
      `{exc} Down to our last tries — you've got this, {pet}!`,
      `Crunch time on letters, {pet} — trust the yellows and nail it!`,
      `Final shots at the word, {pet} — big brain time!`
    ], 'surprised_gasp', '🔤 LAST TRIES!');
  }
  if (callout === 'match_point') {
    return pick([
      `Match point, {pet} — one more point takes the win!`,
      `{exc} Finish them off right here, {pet}!`,
      `Victory is one play away, {pet} — close the show!`,
      `Sealing point right now, {pet} — let's celebrate!`
    ], 'joyful_excited', '🏆 MATCH POINT!');
  }
  if (EXTRA_GAME_TACTICAL_CALLOUTS[callout]) {
    const spec = EXTRA_GAME_TACTICAL_CALLOUTS[callout];
    return pick(spec.en, spec.emo || 'joyful_excited', spec.badge || '📡 CALLOUT');
  }
  return pick([
    `Ten seconds left, {pet} — go all out!`,
    `{exc} Final ten seconds! Give it everything, {pet}!`,
    `Countdown's on, {pet} — last ten seconds, max speed!`,
    `Final sprint, {pet} — leave nothing on the table!`
  ], 'surprised_gasp', '⏱️ 10 SECONDS LEFT!');
}

/**
 * Real-time AI Ally Coaching — spots actual gameplay mistakes across EVERY game
 * with multi-variant tips × multi-variant persona wrappers + shuffle-bag anti-repeat!
 */
export function generateCoachTip(charObj, { mistake = 'generic', detail = '', allowFlirt = null } = {}) {
  const canFlirt = typeof allowFlirt === 'boolean' ? allowFlirt : isFlirtAllowedForCharacter(charObj);
  if (isGermanSpeaker(charObj)) {
    return generateGermanCoachTip(charObj, { mistake, detail, canFlirt });
  }
  const { style: rawStyle, lang } = getCharacterPersonalityBundle(charObj);
  const style = canFlirt ? rawStyle : 'platonic_friend';
  const cid = String(charObj?.id || 'ally');
  const buddy = getPlatonicCallsign(cid);
  const pet = canFlirt ? pickFresh(`cpet_${cid}`, lang.pet || ['babe']) : buddy;
  const spet = canFlirt ? pickFresh(`cspet_${cid}`, lang.subPet || lang.pet || [pet]) : buddy;
  const exc = pickFresh(`cexc_${cid}`, lang.exc || ['Whoa!']);
  const det = detail ? String(detail).trim() : '';

  const wrap = (coreTipOrArr, emo = 'playful_tease', badge = '🎓 COACH TIP') => {
    const coreArr = Array.isArray(coreTipOrArr) ? coreTipOrArr : [coreTipOrArr];
    const pickedCore = pickFresh(`coach_${cid}_${mistake}`, coreArr)
      .replace(/\{pet\}/g, pet)
      .replace(/\{spet\}/g, spet)
      .replace(/\{exc\}/g, exc);
    const lowCore = `${pickedCore.charAt(0).toLowerCase()}${pickedCore.slice(1)}`;
    let text = pickedCore;
    let finalEmo = emo;
    if (style === 'submissive_devotional') {
      text = pickFresh(`cwrap_sub_${cid}`, [
        `${exc} Um, ${spet} — ${lowCore} I just want us to win together!`,
        `Forgive me for piping up, ${spet}, but ${lowCore}`,
        `Tiny whisper from your good girl, ${spet}: ${lowCore}`,
        `Psst, ${spet} — ${lowCore} You've totally got this!`,
        `Just trying to help my hero, ${spet} — ${lowCore}`
      ]);
      finalEmo = emo === 'angry_fierce' ? 'pleading_vulnerable' : 'tender_love';
    } else if (style === 'psycho_harley') {
      text = pickFresh(`cwrap_psy_${cid}`, [
        `HEY ${pet}!! ${pickedCore} Don't hold back on 'em!!`,
        `YO ${pet}, WAKE UP!! ${pickedCore} HAHAHA let's smash 'em!!`,
        `PRO TIP FROM YOUR CRAZY PARTNER, ${pet}: ${pickedCore}`,
        `OOPSIE ${pet}!! ${pickedCore} Now go wreck 'em!!`
      ]);
      finalEmo = 'joyful_excited';
    } else if (style === 'dominant_velvet') {
      text = pickFresh(`cwrap_dom_${cid}`, [
        `Focus, ${pet}. ${pickedCore}`,
        `Eyes up, ${pet} — ${lowCore} Do not get sloppy under my watch.`,
        `Discipline, ${pet}. ${pickedCore} Show me perfection.`,
        `Correct that immediately, ${pet}: ${lowCore}`
      ]);
      finalEmo = 'dominant_command';
    } else if (style === 'evil_twin') {
      text = pickFresh(`cwrap_ev_${cid}`, [
        `Tch, ${pet} — ${lowCore}`,
        `Hehehe, tighten up, ${pet}: ${lowCore}`,
        `Don't hand them free mercy, ${pet} — ${lowCore}`,
        `Sharpen those claws, ${pet}: ${lowCore}`
      ]);
      finalEmo = 'playful_tease';
    } else {
      text = pickFresh(`cwrap_sw_${cid}`, [
        `${exc} Quick tip, ${pet} — ${lowCore}`,
        `Heads up, ${pet}: ${lowCore}`,
        `Little coaching nudge, ${pet} — ${lowCore}`,
        `Watch that angle, ${pet} — ${lowCore}`
      ]);
    }
    const variedText = selectWithAutoVariance({
      poolKey: `coach_${cid}_${mistake}`,
      chosenText: text,
      staticPool: coreArr,
      domain: 'coach',
      style,
      event: mistake,
      charObj,
      vars: { pet, spet, dpet: pickFresh(`cdpet_${cid}`, lang.domPet || lang.pet || [pet]), exc, det },
      coreHint: pickedCore
    });
    return { text: variedText, emotion: finalEmo, badge };
  };

  // --- STARCRAFT 2 / WARCRAFT 3 RTS COACHING ---
  if (mistake === 'coach_sc2_floating_minerals') {
    return wrap([
      `you're floating ${det || 'tons of resources'} with production ready — spend that bank on army or another expansion!`,
      `that bank of ${det || 'extra resources'} won't fight for us — turn it into troops and production right now!`,
      `macro check: spend ${det || 'your spare gold and minerals'} on a fresh wave or a quick expansion!`,
      `we're rich with ${det || 'banked resources'} — pump out units and overwhelm them!`
    ], 'playful_tease', '🎓 RTS MACRO');
  }
  if (mistake === 'coach_sc2_supply_stuck') {
    const supAct = det || 'build more supply right now';
    return wrap([
      `we've been supply blocked for too long — ${supAct} so production never stalls!`,
      `still stuck on supply cap — ${supAct} in twos so we stay ahead!`,
      `production is frozen at supply cap — ${supAct} immediately!`,
      `don't let supply block slow our snowball — ${supAct}!`
    ], 'surprised_gasp', '🎓 SUPPLY BLOCK');
  }
  if (mistake === 'coach_sc2_idle_queens') {
    return wrap([
      `your support casters are sitting on full energy — hit Boost or Inject on every base to double production!`,
      `spare caster energy sitting idle — stack your base boosts for an unstoppable wave!`,
      `don't let energy cap out — inject our main bases right away!`,
      `free production sitting on the table — tap your base casters and inject!`
    ], 'playful_tease', '🎓 BASE BOOST');
  }
  if (mistake === 'coach_sc2_no_upgrades') {
    return wrap([
      `start attack or armor upgrades at our upgrade structure so our army crushes even fights!`,
      `we haven't started combat upgrades yet — plus-one weapons and armor swing huge battles!`,
      `invest in attack and armor tech soon so our troops outscale theirs!`,
      `upgrade time — get weapons and armor rolling while we have spare cash!`
    ], 'playful_tease', '🎓 UPGRADES');
  }
  if (mistake === 'coach_sc2_lost_workers') {
    return wrap([
      `we just lost workers at our base — pull army back to defend our resource line!`,
      `harvesters are getting picked off — send defenders home and replace those workers!`,
      `guard the economy — clear the raiders out of our base line!`
    ], 'angry_fierce', '🎓 DEFEND WORKERS');
  }

  // --- MAGIC 2v2 COACHING ---
  if (mistake === 'coach_mtg_unplayed_land') {
    return wrap([
      `you still had a playable Land in hand — never miss your free Land drop every turn!`,
      `don't skip that free Land drop — every mana source accelerates our giant finishers!`,
      `always lead with your Land drop so we curve out faster than them!`,
      `free mana was sitting in hand — slap that Land down every turn!`
    ], 'playful_tease', '🎓 LAND DROP');
  }
  if (mistake === 'coach_mtg_unspent_mana') {
    return wrap([
      `you ended the phase with ${det || 'unspent Shared Mana'} and playable cards in hand — spend that mana to snowball!`,
      `we left ${det || 'open mana'} on the table — use every crystal to keep max pressure!`,
      `don't float ${det || 'spare mana'} when you've got gas in hand — slam more threats!`,
      `mana efficiency wins matches — pour that ${det || 'unused mana'} onto the board!`
    ], 'playful_tease', '🎓 SPEND MANA');
  }
  if (mistake === 'coach_mtg_missed_attack') {
    return wrap([
      `you had free unblocked damage on board — swing with safe attackers before ending your turn!`,
      `don't leave free combat damage on the table — send safe attackers in!`,
      `their shields were wide open — punish them with those ready creatures!`,
      `free face damage missed — make them respect every single attacker!`
    ], 'playful_tease', '🎓 FREE DAMAGE');
  }
  if (mistake === 'coach_mtg_bad_cast_attempt') {
    return wrap([
      `${det || 'check your mana colors and wait for Main Phase'} before casting that spell!`,
      `watch the phase indicator — ${det || 'make sure we have matching mana colors first'}!`,
      `timing check: ${det || 'verify mana symbols and Main Phase'} before firing that off!`
    ], 'playful_tease', '🎓 CAST TIMING');
  }
  if (mistake === 'coach_mtg_hexproof_target') {
    return wrap([
      `that creature has Hexproof so targeted spells bounce off — use combat or area damage on it instead!`,
      `Hexproof blocks direct targeting — smash it with blockers or board wipes instead!`,
      `can't point single-target spells at Hexproof — trade into it in combat!`
    ], 'playful_tease', '🎓 HEXPROOF');
  }

  // --- HEARTHSTONE 2v2 COACHING ---
  if (mistake === 'coach_hs_unspent_mana') {
    return wrap([
      `you passed turn with ${det || 'unspent mana'} while holding playable cards — use your curve or Hero Power!`,
      `don't waste ${det || 'floating mana'} — squeeze out a Hero Power or extra minion!`,
      `spend down to zero mana whenever you can — tempo wins 2v2!`,
      `extra ${det || 'mana'} left unused — fill out the curve and snowball!`
    ], 'playful_tease', '🎓 MANA CURVE');
  }
  if (mistake === 'coach_hs_missed_attacks') {
    return wrap([
      `you left ready minions sleeping without attacking — clear their board or hit face before ending turn!`,
      `green-bordered minions still had attacks left — always swing before passing!`,
      `don't let ready minions nap — push damage or take value trades!`,
      `missed swings on board — every point of damage brings lethal closer!`
    ], 'playful_tease', '🎓 MISSED ATTACK');
  }
  if (mistake === 'coach_hs_taunt_mistake') {
    return wrap([
      `Taunt minions block face attacks — smash the Taunt shield first!`,
      `gotta clear that Taunt wall before we can punch their hero!`,
      `take out the Taunt defender first, then send the rest straight to face!`
    ], 'playful_tease', '🎓 CLEAR TAUNT');
  }

  // --- VELVET SPIRE COACHING ---
  if (mistake === 'coach_spire_unspent_energy') {
    return wrap([
      `you ended turn with ${det || 'unused Energy'} and playable cards left — spend every drop of Energy!`,
      `don't leave ${det || 'Energy'} unspent when playable cards are glowing in hand!`,
      `squeeze maximum value out of every Energy point before ending turn!`,
      `spare ${det || 'Energy'} wasted — weave in one more Strike or Block!`
    ], 'playful_tease', '🎓 USE ENERGY');
  }
  if (mistake === 'coach_spire_unblocked_hit') {
    return wrap([
      `we took heavy unblocked damage while holding Block cards — always check the incoming damage total before ending turn!`,
      `watch the missing-block counter in the middle — block big enemy intents first!`,
      `protect our shared HP! Spend Block cards whenever a massive swing is telegraphed!`,
      `ouch, unblocked hit — check enemy attack icons before passing turn!`
    ], 'surprised_gasp', '🎓 BLOCK FIRST');
  }

  // --- CS 1.6 DE_DUST2 COACHING ---
  if (mistake === 'coach_fps_dry_fire') {
    return wrap([
      `your magazine clicked empty mid-fight — duck behind cover and reload before peeking!`,
      `check your ammo counter before swinging the corner — reload safely first!`,
      `dry clip mid-duel! Pop behind a crate to reload or pull out the Deagle!`
    ], 'playful_tease', '🎓 RELOAD COVER');
  }
  if (mistake === 'coach_fps_bomb_not_defusing') {
    return wrap([
      `the C4 timer is almost gone — rush onto the bomb site and hold Defuse right now!`,
      `no time to hunt kills — get straight onto the bomb and stick the defuse!`,
      `bomb's about to blow — sprint to site and hold Defuse!`
    ], 'surprised_gasp', '🎓 DEFUSE NOW');
  }
  if (mistake === 'coach_fps_died_exposed') {
    return wrap([
      `watch those open Dust 2 sightlines — hug crates, aim head-level, and burst fire!`,
      `don't stand wide in mid — peek tight off cover and pre-aim corners!`,
      `use cover between bursts so snipers can't tag you for free!`
    ], 'pleading_vulnerable', '🎓 PLAY COVER');
  }

  // --- VELVET LEGENDS MOBA COACHING ---
  if (mistake === 'coach_moba_turret_aggro') {
    return wrap([
      `hitting an enemy hero inside their turret pulls tower aggro — step out of range until minions tank!`,
      `watch the turret lock-on! Step outside the ring to drop aggro back onto minions!`,
      `towers melt heroes fast — let our minion wave soak shots before poking!`
    ], 'surprised_gasp', '🎓 TURRET AGGRO');
  }
  if (mistake === 'coach_moba_died_with_ult') {
    return wrap([
      `you went down with your ${det || 'Ultimate and Regen'} still ready — pop everything in clutch fights!`,
      `never save your ${det || 'Ult or Flicker'} for next game — blast it to turn the duel!`,
      `your ${det || 'big cooldowns'} were off cooldown — drop them early in close skirmishes!`
    ], 'pleading_vulnerable', '🎓 USE COOLDOWNS');
  }
  if (mistake === 'coach_moba_low_hp_overextend') {
    return wrap([
      `you're way too low to keep pushing — hit Regen or Recall to heal before giving them a free kill!`,
      `don't get greedy on low HP — back up, heal, and come back with full strength!`,
      `recall safely when low so they don't farm free gold off you!`
    ], 'pleading_vulnerable', '🎓 DON\'T OVEREXTEND');
  }

  // --- TETRIS / BEJEWELED / WORDLE / BOMBER / MVC2 / KART / SKATE ---
  if (mistake === 'coach_tetris_holes') {
    return wrap([
      `watch those covered holes in our stack — keep the board flat and save a clean side well for Tetris clears!`,
      `avoid overhanging gaps — flat stacking sets up effortless back-to-back clears!`,
      `skim off the top to uncover those holes before the stack climbs!`
    ], 'playful_tease', '🎓 KEEP IT FLAT');
  }
  if (mistake === 'coach_jewels_idle_hint') {
    return wrap([
      `look near the glowing hint gems — chain 4-matches and bombs from the bottom for huge cascades!`,
      `match low on the board first so gravity triggers massive free chain combos!`,
      `keep swapping fast — speed and bottom cascades build huge multipliers!`
    ], 'playful_tease', '🎓 CASCADE TIP');
  }
  if (mistake === 'coach_wordle_dead_letter') {
    return wrap([
      `careful — ${det || 'you reused a gray dead letter'}! Stick to fresh letters and lock in our greens!`,
      `watch the gray keys — ${det || 'avoid dead letters'} so every guess gives new info!`,
      `test fresh vowels and consonants instead of repeating gray letters!`
    ], 'playful_tease', '🎓 DEAD LETTER');
  }
  if (mistake === 'coach_bomber_self_hit') {
    return wrap([
      `watch your own chain blast radius — drop bombs at corners so you always have a clean escape lane!`,
      `step around a corner right after planting so chain explosions never clip you!`,
      `always check which bombs and generators will chain-detonate before lighting one!`
    ], 'surprised_gasp', '🎓 ESCAPE LANE');
  }
  if (mistake === 'coach_bomber_hoarding_energy') {
    return wrap([
      `you're sitting on huge banked energy — invest it into more generators and turrets before they out-eco us!`,
      `turn that spare energy into extra turrets, eggs, or mines to lock down the map!`,
      `spend energy early so compound generator income snowballs out of control!`
    ], 'playful_tease', '🎓 SPEND ENERGY');
  }
  if (mistake === 'coach_mvc_unblocked_combo') {
    return wrap([
      `hold Back when they rush in to Block or Parry, then punish their whiff with a Shoryuken!`,
      `don't mash during their blockstring — block clean, then counter-hit!`,
      `respect their wake-up attack with a quick block, then launch our combo!`
    ], 'surprised_gasp', '🎓 BLOCK & PUNISH');
  }
  if (mistake === 'coach_mvc_holding_hyper') {
    return wrap([
      `your Hyper Combo bar has been maxed out — cancel a combo into your Shinku Super for massive damage!`,
      `burn that full Hyper meter! Landing a Super deletes half their health bar!`,
      `full Super gauge ready — unleash it on your next clean hit!`
    ], 'playful_tease', '🎓 DROP HYPER');
  }
  if (mistake === 'coach_kart_offroad') {
    return wrap([
      `stay on the center tarmac and drift-boost through turns so off-road dirt doesn't kill your speed!`,
      `start drifting slightly earlier before corners to hug the apex and chain mini-turbos!`,
      `stay off the grass — clean road lines plus boost pads blow past rivals!`
    ], 'playful_tease', '🎓 DRIFT LINE');
  }
  if (mistake === 'coach_skate_bail') {
    return wrap([
      `ouch, nasty bail — land straight and bank big combos before getting greedy, or tap manual to bridge!`,
      `charge Ollie by holding and releasing at the lip, then land flat to lock in those points!`,
      `bank massive multipliers before your balance meter swings too far!`
    ], 'surprised_gasp', '🎓 BANK COMBO');
  }

  // --- UNIVERSAL MISTAKE COACH FOR ALL OTHER GAMES ---
  const gameSpecificTips = {
    arcade_mario_maker: [
      `use wall-jumps, spin-jumps, and midair stomps to clear tight traps cleanly!`,
      `hold sprint into big gaps and twirl midair to stick tricky landings!`,
      `grab shells and watch enemy timing before leaping onto moving platforms!`
    ],
    arcade_contra: [
      `keep moving while twin-stick aiming and jump-roll through enemy bullet spreads!`,
      `stay mobile on elevated ledges and focus down turrets first!`
    ],
    arcade_tennis: [
      `recover back to center court after every shot and angle your volleys to the open corner!`,
      `charge power smashes when they hit high lobs and guard the cross-court line!`
    ],
    arcade_baby_puzzle: [
      `match your spinning Crash Orb color to your biggest glowing cluster before slamming!`,
      `build big same-color Power Gems first, then detonate them all at once!`
    ],
    arcade_paperio: [
      `don't stretch your ribbon too far out — loop back home safely whenever enemies get close!`,
      `cut across rival tails while keeping your own tail short and protected!`
    ],
    arcade_vase_smasher: [
      `save your strong plants for the back row and break risky vases from the right side first!`,
      `clear one lane at a time so zombies never overwhelm two rows at once!`
    ],
    arcade_jumprun: [
      `time your jumps early at ledges and keep rhythm with your partner!`,
      `watch incoming obstacles ahead so you chain double-jumps cleanly!`
    ],
    arcade_merienda_kitchen: [
      `watch the burning pans and plate the oldest customer order first!`,
      `prep ingredients ahead during short lulls so rush waves stay effortless!`
    ],
    arcade_heartbeat_harmony: [
      `lock into the beat groove — tap slightly earlier right on the glow ring!`,
      `listen to the bass pulse and keep relaxed wrists for streak perfection!`
    ]
  };
  const fallbackCore = EXTRA_GAME_COACH_TIPS[det]?.en || gameSpecificTips[det] || [
    `shake off that slip-up — take a breath, watch their pattern, and punish their next opening!`,
    `no worries — stay calm, reset your rhythm, and strike right back!`,
    `read their timing once and you'll own the rest of this round!`,
    `keep your cool — one clean play flips all the momentum back to us!`
  ];
  return wrap(fallbackCore, 'playful_tease', '🎓 COACH TIP');
}

/**
 * Generates deeply personality-, Dom/Sub-, fetish-, and origin-tailored spoken voice lines
 * for EVERY non-arcade interaction across Velvet & Spotlight!
 */
export function generateInteractionVoiceLine(charObj, { kind = 'greet', detail = '', allowFlirt = null } = {}) {
  const canFlirt = typeof allowFlirt === 'boolean' ? allowFlirt : isFlirtAllowedForCharacter(charObj);
  const { style: rawStyle, fetish, lang } = getCharacterPersonalityBundle(charObj);
  if (isGermanSpeaker(charObj)) {
    return generateGermanInteractionVoiceLine(charObj, { kind, detail, style: rawStyle, canFlirt });
  }
  const style = canFlirt ? rawStyle : 'platonic_friend';
  const cid = String(charObj?.id || 'c');
  const buddy = getPlatonicCallsign(cid);
  const pet = canFlirt ? pickFresh(`ipet_${cid}`, lang.pet || ['darling']) : buddy;
  const spet = canFlirt ? pickFresh(`ispet_${cid}`, lang.subPet || lang.pet || [pet]) : buddy;
  const dpet = canFlirt ? pickFresh(`idpet_${cid}`, lang.domPet || lang.pet || [pet]) : buddy;
  const exc = pickFresh(`iexc_${cid}`, lang.exc || ['Ooh!']);
  const orig = lang.originTag ? ` from ${lang.originTag}` : '';
  const det = detail ? String(detail).trim() : '';

  if (!canFlirt) {
    const platonicByKind = {
      gift: [
        `${exc} Awesome gift, ${buddy} — ${det || 'this'} is super cool, thank you!`,
        `Whoa, ${det || 'this'} is for me?! You’re a legend, ${buddy} — really appreciate it!`,
        `Thanks a ton for ${det || 'this'}, ${buddy}! Best friend in the whole studio!`
      ],
      equip: [
        `${exc} Putting ${det || 'this gear'} on right now, ${buddy} — looks super sharp!`,
        `Clean upgrade, ${buddy}! ${det || 'This'} is going to help our squad a ton!`
      ],
      greet: [
        `${exc} Hey ${buddy}! Great seeing you${orig} — ready for a match or studio jam?`,
        `What’s up, ${buddy}! Always good to hang out — what are we playing today?`,
        `${exc} Good to see you, ${buddy}! Let’s crush some games together!`
      ],
      casting: [
        `${exc} Thanks for casting me for ${det || 'the show'}, ${buddy}! Going to bring 100% energy!`,
        `Count me in for ${det || 'this gig'}, ${buddy} — let’s put on an unforgettable show!`
      ],
      leave_court: [
        `All good, ${buddy} — we’re always squadmates whenever you want to team up!`,
        `Zero hard feelings, ${buddy}! Hit me up anytime for a co-op match!`
      ]
    };
    const pool = platonicByKind[kind] || platonicByKind.greet;
    const raw = pickFresh(`int_fr_${cid}_${kind}`, pool);
    const varied = selectWithAutoVariance({
      poolKey: `int_fr_${cid}_${kind}`,
      chosenText: raw,
      staticPool: pool,
      domain: 'int',
      style: 'platonic_friend',
      event: kind,
      charObj,
      vars: { pet: buddy, spet: buddy, dpet: buddy, exc, fetish: 'great teamwork', orig, det: det || 'the spotlight' }
    });
    return { text: varied, emotion: kind === 'leave_court' ? 'tender_love' : 'joyful_excited' };
  }

  const build = (arr, emotion) => {
    const vars = { pet, spet, dpet, exc, fetish, orig, det: det || 'the spotlight' };
    const raw = pickFresh(`int_${cid}_${kind}`, arr)
      .replace(/\{pet\}/g, vars.pet)
      .replace(/\{spet\}/g, vars.spet)
      .replace(/\{dpet\}/g, vars.dpet)
      .replace(/\{exc\}/g, vars.exc)
      .replace(/\{fetish\}/g, vars.fetish)
      .replace(/\{orig\}/g, vars.orig)
      .replace(/\{det\}/g, vars.det);
    const varied = selectWithAutoVariance({
      poolKey: `int_${cid}_${kind}`,
      chosenText: raw,
      staticPool: arr,
      domain: 'int',
      style,
      event: kind,
      charObj,
      vars
    });
    return { text: varied, emotion };
  };

  if (kind === 'gift' || kind === 'equip') {
    if (style === 'submissive_devotional') {
      return build([
        `{exc} For me, {spet}?! {det}?! Oh, my heart is melting — thank you so much! Tell me how to kneel and thank you properly, {fetish}!`,
        `A gift from you, {spet}?! I'll treasure {det} forever — please call me your good girl!`,
        `Oh {spet}, you spoil me way too much with {det}… my cheeks are glowing! Let me obey your every wish tonight!`,
        `Putting {det} on right now, {spet}!! Do I look pretty enough for you?! {fetish}!`,
        `{exc} Thank you, thank you, {spet}!! Receiving {det} from your hands makes my knees go soft!`
      ], 'whisper_passionate');
    }
    if (style === 'dominant_velvet') {
      return build([
        `Mmm… {det}? Now THAT is how you offer tribute to your Sovereign, {dpet}. Good pet — {fetish}.`,
        `{exc} Exquisite taste, {dpet}. Hand me {det} and kneel closer so I can reward your devotion.`,
        `Naturally you brought {det} to please your Queen, {dpet}. You're learning proper manners fast.`,
        `{det} looks magnificent on me, doesn't it, {dpet}? Now keep obeying and earn my kiss.`,
        `Accepted, {dpet}. Tribute like {det} puts your Mistress in a very generous mood tonight.`
      ], 'dominant_command');
    }
    if (style === 'psycho_harley') {
      return build([
        `{exc} OOOOH SHINY!! {det} FOR ME, {pet}?! HAHAHA I LOVE YOU SO MUCH — COME HERE FOR A CRAZY KISS!!`,
        `NO WAY, {det}?! You're officially my favorite troublemaker forever, {pet}!!`,
        `WOOHOO!! Putting {det} on RIGHT NOW — let's go show it off and break stuff, {pet}!!`,
        `HEHEHE {det}?! You spoil your psycho princess so good, {pet}!!`
      ], 'joyful_excited');
    }
    return build([
      `{exc} {det}?! You always know exactly how to spoil me, {pet} — {fetish}!`,
      `Ooh, {det}!! How did you know I was secretly dreaming of this, {pet}?!`,
      `I love it, {pet}!! Putting {det} on right now — wait till you see how good it looks on me!`,
      `{exc} You're dangerously smooth with gifts like {det}, {pet} — come collect your thank-you kiss!`
    ], 'tender_love');
  }

  if (kind === 'greet' || kind === 'dossier') {
    if (style === 'submissive_devotional') {
      return build([
        `{exc} You came to see me, {spet}?! I've been waiting obediently right here{orig} — command me anything you want!`,
        `Hello, {spet}… my heart jumps every time you call my name. {fetish}.`,
        `Oh, {spet}! I was just thinking about you… tell me how I can be your sweetest good girl today!`,
        `{exc} Welcome back, {spet}!! I saved all my devotion right here for you — what are your orders?`,
        `Seeing you walk in makes me blush every single time, {spet}… {fetish}.`
      ], 'pleading_vulnerable');
    }
    if (style === 'dominant_velvet') {
      return build([
        `Finally decided to report to your Queen, {dpet}? Eyes on me — {fetish}.`,
        `{exc} Look who wandered into my private suite{orig}. Come closer, {dpet}, and obey.`,
        `Back at my heels where you belong, {dpet}. Let's see how eager you are to impress me today.`,
        `You knocked, {dpet} — now kneel and tell your Sovereign what you're craving tonight.`,
        `Mmm, right on schedule, {dpet}. I was just deciding how strictly to handle you today.`
      ], 'dominant_command');
    }
    if (style === 'psycho_harley') {
      return build([
        `{exc} THERE'S MY FAVORITE {pet}!! Ready to cause delicious, unhinged trouble together?!`,
        `HEY {pet}!! Missed me?! I was THIS close to blowing something up out of boredom!!`,
        `HAHAHA LOOK WHO'S HERE!! Come sit by your chaotic sweetheart, {pet}!!`,
        `{exc} About time you visited me, {pet} — I've got ten wild ideas and zero impulse control!!`
      ], 'joyful_excited');
    }
    return build([
      `{exc} Hey {pet}… bringing a little heat{orig} straight to you. What are we getting into tonight?`,
      `Look who just brightened my whole day, {pet}~ Come a little closer!`,
      `{exc} Missed your smile, {pet} — ready for a date, a game, or some backstage sparks?`,
      `Hey gorgeous {pet}! You and me, right here — {fetish}!`
    ], 'playful_tease');
  }

  if (kind === 'casting' || kind === 'show' || kind === 'gig' || kind === 'mygm') {
    if (style === 'submissive_devotional') {
      return build([
        `{exc} Thank you for putting me in the spotlight, {spet}! I'll pour every ounce of devotion into ${det || 'this stage'} just to make you proud!`,
        `You picked ME for ${det || 'the spotlight'}, {spet}?! I'll obey every note of your direction and give a five-star performance!`,
        `My heart is fluttering — shining on ${det || 'this stage'} just for your eyes, {spet}!`,
        `Yes, {spet}!! Stepping onto ${det || 'the stage'} right now — watch me make you beam with pride!`
      ], 'joyful_excited');
    }
    if (style === 'dominant_velvet') {
      return build([
        `Naturally you cast a Sovereign for ${det || 'the main event'}, {dpet}. Watch me make the entire crowd kneel.`,
        `Put the spotlight right on me for ${det || 'tonight'}, {dpet} — every critic will be breathless.`,
        `Smart executive decision, {dpet}. Nobody commands ${det || 'this stage'} the way I do.`,
        `Stand back and watch pure royalty own ${det || 'this show'}, {dpet}.`
      ], 'dominant_command');
    }
    if (style === 'psycho_harley') {
      return build([
        `{exc} SPOTLIGHT TIME!! Let's blow the roof off ${det || 'this show'}, {pet}!! HAHAHA!!`,
        `ME ON ${det || 'THE MAIN STAGE'}?! Oh, the critics are NOT ready for this circus, {pet}!!`,
        `WOOHOO!! Crank the amps to eleven for ${det || 'tonight'}, {pet} — pure chaos incoming!!`
      ], 'joyful_excited');
    }
    return build([
      `{exc} Let's light up ${det || 'this stage'} together, {pet} — nobody matches our chemistry!`,
      `Showtime for ${det || 'tonight'}, {pet}!! Wait till the audience sees what we cooked up!`,
      `Count me in for ${det || 'this show'}, {pet} — we're stealing every headline!`,
      `{exc} Spotlight locked! Let's make ${det || 'this performance'} unforgettable, {pet}!`
    ], 'joyful_excited');
  }

  if (kind === 'leave_court') {
    if (style === 'submissive_devotional') {
      return build([
        `I understand, {spet}… I'll still be waiting faithfully whenever you want to call me back to your side.`,
        `My heart will miss kneeling beside you, {spet} — just snap your fingers whenever you want me back.`,
        `Take care of yourself, {spet}… I'm always yours whenever you call for me again.`
      ], 'sad_melancholic');
    }
    if (style === 'dominant_velvet') {
      return build([
        `Stepping back from a Queen, {dpet}? Bold. You'll be crawling right back when you miss my command.`,
        `Take your little break, {dpet} — we both know you can't stay away from my velvet leash for long.`,
        `Dismissed for now, {dpet}. Come back when you're ready to kneel properly again.`
      ], 'dominant_command');
    }
    return build([
      `All love and respect, {pet} — you know where to find me anytime.`,
      `No hard feelings, {pet}~ My door is always open whenever you want me back on your squad!`,
      `See you backstage, {pet} — call me anytime you miss our sparks!`
    ], 'tender_love');
  }

  if (style === 'submissive_devotional') {
    return build([
      `{exc} Yes, {spet}! Anything for you — {fetish}!`,
      `Right away, {spet}… I love obeying every word you say!`,
      `Always ready at your side, {spet} — {fetish}!`
    ], 'whisper_passionate');
  }
  if (style === 'dominant_velvet') {
    return build([
      `Good. Keep pleasing me like that, {dpet} — {fetish}.`,
      `As it should be, {dpet}. Stay attentive and earn your Queen's favor.`,
      `Mmm, obedient as always, {dpet} — {fetish}.`
    ], 'dominant_command');
  }
  return build([
    `{exc} Love every second with you, {pet} — {fetish}!`,
    `Always down for adventure with you, {pet}~`,
    `{exc} You've got my full attention, {pet} — let's make sparks fly!`
  ], 'playful_tease');
}
