// Velvet & Spotlight — 🇩🇪 NATIVE GERMAN VOICE & TEXT REACTION ENGINE
// Provides 100% authentic, expressive German dialogue for ALL 20 German characters (`speaksGerman: true` / `de_*`)
// across EVERY game, event, Counter-Strike callout, RTS alert, Coaching tip, Opponent taunt, and Studio interaction!
// STRICTLY differentiates Friend Mode (🤝 Kumpel/Partner — zero flirting!) vs. Date Mode (💋 Submissive / Dominant / Wild / Switch)!

const _deBags = new Map();
const _deLast = new Map();

function pickDe(key, arr) {
  if (!Array.isArray(arr) || !arr.length) return '';
  if (arr.length === 1) return arr[0];
  let bag = _deBags.get(key);
  if (!bag || bag.length === 0 || bag.some((i) => i >= arr.length)) {
    bag = Array.from({ length: arr.length }, (_, i) => i);
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = bag[i];
      bag[i] = bag[j];
      bag[j] = tmp;
    }
    const last = _deLast.get(key);
    if (bag.length > 1 && bag[bag.length - 1] === last) {
      const sw = Math.floor(Math.random() * (bag.length - 1));
      const tmp = bag[bag.length - 1];
      bag[bag.length - 1] = bag[sw];
      bag[sw] = tmp;
    }
    _deBags.set(key, bag);
  }
  const idx = bag.pop();
  _deLast.set(key, idx);
  return arr[idx];
}

import { isCharacterAllowedBySpokenLanguages, resolveCharacterSpeechLanguage } from './languagePreferences.js';
import {
  buildGameFittedAllyReaction,
  buildGameFittedOpponentReaction,
  EXTRA_GAME_COACH_TIPS,
  EXTRA_GAME_TACTICAL_CALLOUTS
} from './gameVoiceProfiles.js';

export function isGermanSpeaker(charObj = null) {
  if (!charObj) return false;
  // Respect user's auto-detected region & Spoken Languages preference:
  // speak German ONLY when German is this character's resolved speech language!
  return resolveCharacterSpeechLanguage(charObj) === 'de';
}

const DE_FRIEND_CALLSIGNS = ['Kumpel', 'Partner', 'Alter', 'Legende', 'Bro', 'Teamkollege', 'Chef'];
const AT_FRIEND_CALLSIGNS = ['Oida', 'Spezl', 'Hawara', 'Partner', 'Legende', 'Chef'];
const CH_FRIEND_CALLSIGNS = ['Kolleg', 'Partner', 'Chef', 'Legände', 'Bro', 'Kumpel'];

const DE_SUB_PETS = ['mein Herr', 'mein König', 'Meister', 'mein Schatz', 'Liebling'];
const AT_SUB_PETS = ['mein Herr', 'mein König', 'mein Schatzerl', 'Liebling', 'Meister'];
const CH_SUB_PETS = ['min Herr', 'min König', 'Schatzi', 'Liebling', 'Meischter'];

const DE_DOM_PETS = ['mein braver Schatz', 'Liebling', 'mein Süßer', 'guter Junge', 'Kleiner'];
const AT_DOM_PETS = ['mein braves Schatzerl', 'Liebling', 'mein Süßer', 'braver Bua'];
const CH_DOM_PETS = ['mis brave Schatzi', 'Liebling', 'min Süesse', 'braver Bueb'];

const DE_SWITCH_PETS = ['Schatz', 'Liebling', 'mein König', 'Süßer', 'Herzblatt'];
const AT_SWITCH_PETS = ['Schatzerl', 'Liebling', 'mein König', 'Süßer', 'Herzerl'];
const CH_SWITCH_PETS = ['Schatzi', 'Liebling', 'min König', 'Süesse', 'Härzblatt'];

const DE_EXC = ['Hammer!', 'Krass!', 'Wahnsinn!', 'Jawohl!', 'Mega!', 'Geil!', 'Unglaublich!'];
const DE_NORTH_EXC = ['Moin, Hammer!', 'Klare Kante!', 'Richtig stark!', 'Wahnsinn!', 'Jawohl!'];
const DE_BERLIN_EXC = ['Knorke!', 'Icke feier das!', 'Krass, wa!', 'Hammer!', 'Mega!'];
const DE_BAVARIA_EXC = ['Servus, pfundig!', 'Mei, wie stark!', 'Sauber!', 'Wahnsinn!', 'Jawohl!'];
const DE_RHINE_EXC = ['Janz stark!', 'Herrlich!', 'Hammer!', 'Mega!', 'Unglaublich!'];
const DE_SWABIA_EXC = ['Richtig fein!', 'Saugut!', 'Stark!', 'Wahnsinn!', 'Mega!'];
const DE_EAST_EXC = ['Nu klar, mega!', 'Krass stark!', 'Hammer!', 'Wahnsinn!', 'Jawohl!'];
const AT_EXC = ['Leiwand!', 'Ur stark!', 'Oida, Wahnsinn!', 'Servus, sauber!', 'Bist du deppert, mega!', 'Griaß di, top!'];
const CH_EXC = ['Huere guet!', 'Mega lässig!', 'Merci vilmal!', 'Uhuere stark!', 'Hoi, Hammer!', 'Grüezi, weltklass!'];
const NERD_SC2_EXC = ['340 APM, krank!', 'Build-Order auf den Frame!', 'Null Supply-Block, GG!', 'Excel-Mathe bestätigt, mega!', 'Chrono-Boost-Perfektion!', 'Patchnotes-Niveau, krass!'];
const NERD_WC3_EXC = ['50-Food-Upkeep perfekt!', '1337-Micro, GG!', 'Creep-Jack auf die Sekunde!', 'Coil-Nova-Frame-Cancel!', 'LAN-Party-Legende, mega!', 'Rüstungstabelle stimmt exakt!'];
const WOW_ASCENSION_EXC = ['99er Parse, <Ascension> regiert!', 'Perfekter Kick, Null Wipe!', 'Epischer Crit, für Azeroth!', 'Cross-Faction Boss-Melt!', 'Aggro sitzt, gib ihm Vollgas!', 'Mythic+ Timer pulverisiert!'];

function detectGermanDialectBucket(charObj) {
  const id = String(charObj?.voiceCharId || charObj?.baseId || charObj?.id || '').replace(/^evil_/, '').toLowerCase();
  const cc = String(charObj?.countryCode || '').toUpperCase();
  const orig = `${charObj?.city || ''} ${charObj?.origin || ''}`.toLowerCase();
  if (cc === 'AT' || id.startsWith('at_') || /(austria|österreich|wien|vienna|salzburg|graz|innsbruck|linz|klagenfurt)/.test(orig)) {
    return 'AT';
  }
  if (cc === 'CH' || id.startsWith('ch_') || /(switzerland|schweiz|zürich|zurich|bern|basel|luzern|lucerne|st\.?\s*gallen|zug|genf|geneva)/.test(orig)) {
    return 'CH';
  }
  if (/(hamburg|bremen|sylt|hannover|kiel|lübeck)/.test(orig)) return 'DE_NORTH';
  if (/(berlin|potsdam)/.test(orig)) return 'DE_BERLIN';
  if (/(münchen|munich|nürnberg|nuremberg|augsburg|regensburg)/.test(orig)) return 'DE_BAVARIA';
  if (/(köln|cologne|düsseldorf|bonn|aachen|essen|dortmund)/.test(orig)) return 'DE_RHINE';
  if (/(stuttgart|freiburg|heidelberg|karlsruhe|mannheim|ulm)/.test(orig)) return 'DE_SWABIA';
  if (/(leipzig|dresden|chemnitz|erfurt|jena)/.test(orig)) return 'DE_EAST';
  return 'DE';
}

function fillVars(str, vars) {
  return String(str || '')
    .replace(/\{pet\}/g, vars.pet || 'Schatz')
    .replace(/\{spet\}/g, vars.spet || 'mein Herr')
    .replace(/\{dpet\}/g, vars.dpet || 'mein braver Schatz')
    .replace(/\{buddy\}/g, vars.buddy || 'Partner')
    .replace(/\{exc\}/g, vars.exc || 'Hammer!')
    .replace(/\{hero\}/g, vars.hero || 'dieser Held')
    .replace(/\{card\}/g, vars.card || 'diese Karte')
    .replace(/\{amt\}/g, String(Math.round(vars.amt || 0)))
    .replace(/\{det\}/g, vars.det || '')
    .replace(/\{myWr\}/g, vars.myWr || 'starke Winrate')
    .replace(/\{oppWr\}/g, vars.oppWr || 'starke Winrate')
    .replace(/\{myMmr\}/g, vars.myMmr || 'euer MMR')
    .replace(/\{oppMmr\}/g, vars.oppMmr || 'unser MMR');
}

function makeDeVars(charObj, { heroName = '', cardName = '', amount = 0, detail = '', matchupCtx = null } = {}) {
  const cid = String(charObj?.id || 'de');
  const dialect = detectGermanDialectBucket(charObj);
  const m = matchupCtx && typeof matchupCtx === 'object' ? matchupCtx : null;
  const myMmr = `${Math.round(Number(m?.teamMmr) || 1000)} MMR`;
  const oppMmr = `${Math.round(Number(m?.enemyMmr) || 1000)} MMR`;
  const teamMatches = Math.max(0, Number(m?.teamMatches) || 0);
  const teamWrNum = teamMatches > 0 && Number.isFinite(Number(m?.teamWinRate)) ? Math.round(Number(m.teamWinRate)) : null;
  const myWr = teamWrNum !== null ? `${teamWrNum}% Winrate` : 'frische Winrate';
  const oppWr = Number.isFinite(Number(m?.enemyWinRate)) ? `${Math.round(m.enemyWinRate)}% Winrate` : '50% Winrate';
  const mmrDelta = Number(m?.mmrDelta ?? m?.delta ?? ((Number(m?.enemyMmr) || 1000) - (Number(m?.teamMmr) || 1000))) || 0;
  const extremeHigh = teamWrNum !== null && ((teamMatches >= 2 && teamWrNum >= 80) || (teamMatches >= 3 && teamWrNum >= 72));
  const extremeLow = teamWrNum !== null && ((teamMatches >= 2 && teamWrNum <= 25) || (teamMatches >= 3 && teamWrNum <= 35));
  let wrMmrContrast = m?.wrMmrContrast || 'none';
  if (wrMmrContrast === 'none') {
    if (extremeHigh && mmrDelta >= 40) wrMmrContrast = 'high_wr_lower_mmr';
    else if (extremeLow && mmrDelta <= -35) wrMmrContrast = 'low_wr_higher_mmr';
    else if (extremeHigh) wrMmrContrast = 'high_wr_higher_mmr';
    else if (extremeLow) wrMmrContrast = 'low_wr_lower_mmr';
  }
  const friendPool = dialect === 'AT' ? AT_FRIEND_CALLSIGNS : dialect === 'CH' ? CH_FRIEND_CALLSIGNS : DE_FRIEND_CALLSIGNS;
  const petPool = dialect === 'AT' ? AT_SWITCH_PETS : dialect === 'CH' ? CH_SWITCH_PETS : DE_SWITCH_PETS;
  const spetPool = dialect === 'AT' ? AT_SUB_PETS : dialect === 'CH' ? CH_SUB_PETS : DE_SUB_PETS;
  const dpetPool = dialect === 'AT' ? AT_DOM_PETS : dialect === 'CH' ? CH_DOM_PETS : DE_DOM_PETS;
  const excMap = {
    AT: AT_EXC,
    CH: CH_EXC,
    DE_NORTH: DE_NORTH_EXC,
    DE_BERLIN: DE_BERLIN_EXC,
    DE_BAVARIA: DE_BAVARIA_EXC,
    DE_RHINE: DE_RHINE_EXC,
    DE_SWABIA: DE_SWABIA_EXC,
    DE_EAST: DE_EAST_EXC,
    DE: DE_EXC
  };
  return {
    buddy: pickDe(`de_bud_${cid}`, friendPool),
    pet: pickDe(`de_pet_${cid}`, petPool),
    spet: pickDe(`de_spet_${cid}`, spetPool),
    dpet: pickDe(`de_dpet_${cid}`, dpetPool),
    exc: pickDe(
      `de_exc_${cid}`,
      charObj?.rtsClan === 'goldmasters'
        ? NERD_SC2_EXC
        : charObj?.rtsClan === 'monstartrupp'
        ? NERD_WC3_EXC
        : charObj?.wowGuild === 'ascension'
        ? WOW_ASCENSION_EXC
        : excMap[dialect] || DE_EXC
    ),
    hero: heroName || 'dieser Champion',
    card: cardName || 'diese Karte',
    amt: Math.round(amount || 0),
    det: String(detail || '').trim(),
    myMmr,
    oppMmr,
    myWr,
    oppWr,
    wrMmrContrast
  };
}

// =========================================================================
// 1. GERMAN AI ALLY REACTIONS (STRICT FRIEND vs DATE MODE!)
// =========================================================================
export function generateGermanAllyReaction(
  charObj,
  { event = 'good_move', mood = 'even', style = 'switch_playful', canFlirt = true, heroName = '', cardName = '', amount = 0, matchupCtx = null, gameId = '' } = {}
) {
  const cid = String(charObj?.id || 'de');
  const isCs = /dust2|^cs_|arcade_cs|counter/i.test(String(gameId || ''));
  const vars = makeDeVars(charObj, { heroName, cardName, amount, matchupCtx });
  const key = `de_ally_${cid}_${canFlirt ? style : 'friend'}_${isCs ? 'cs_' : ''}${event}_${mood}`;
  const out = (arr, emotion, badge) => ({ text: fillVars(pickDe(key, arr), vars), emotion, badge });

  // --- GAME-FITTED NATIVE GERMAN REACTIONS (ALL 78+ GAMES — STRICT FRIEND vs DATE + DIALECTS!) ---
  const skipDeGameFit =
    isCs ||
    ((event === 'lobby_enter' || event === 'searching_match' || event === 'match_start') && vars.wrMmrContrast !== 'none') ||
    event.startsWith('card_suggest') ||
    event.startsWith('heropower_suggest') ||
    event === 'hero_pick' ||
    event === 'lobby_enter' ||
    event === 'searching_match' ||
    ((event === 'ramp' || event === 'block') && /magic|hearthstone|spire/i.test(String(gameId || '')));
  if (!skipDeGameFit) {
    const fittedDe = buildGameFittedAllyReaction({
      gameId,
      event,
      lang: 'de',
      style,
      canFlirt,
      charId: cid,
      exc: vars.exc,
      pet: vars.pet,
      spet: vars.spet,
      dpet: vars.dpet,
      buddy: vars.buddy
    });
    if (fittedDe) return fittedDe;
  }

  // --- A. GERMAN FRIEND MODE (ZERO FLIRTING!) ---
  if (!canFlirt) {
    if (isCs) {
      if (event === 'headshot') {
        return out([
          `{exc} Was für ein krasser One-Tap-Headshot, {buddy}!! Sauberstes Aim auf Dust 2!!`,
          `BÄMM — direkt durch den Helm, {buddy}!! Ich decke dir den Rücken!!`,
          `{exc} Geiler Kopfschuss, {buddy}!! Keine Chance für die auf dem Spot!!`
        ], 'joyful_excited', '🎯 HEADSHOT!');
      }
      if (event === 'multi_kill') {
        return out([
          `{exc} DOPPELKILL AUF DUST 2, {buddy}!! Du hast den ganzen Bombenplatz abgeräumt!!`,
          `UNFASSBARER Spray-Transfer, {buddy}!! Direkt ins Highlight-Video damit!!`
        ], 'joyful_excited', '🔥 SPOT GERÄUMT!');
      }
      if (event === 'kill') {
        return out([
          `{exc} Sauberer Frag, {buddy}!! Ich rotiere direkt mit dir!`,
          `Starker Abschuss, {buddy} — einer weg, sichern wir den Spot!`
        ], 'joyful_excited', '🔫 SAUBERER FRAG!');
      }
      if (event === 'match_start') {
        return out([
          `{exc} Bereit auf Dust 2, {buddy}!! Du gehst vor, ich werfe Flash und sichere deinen Trade!`,
          `Holen wir uns die Pistolenrunde, {buddy}! A-Lang und Mitte im Blick — bestes Duo auf dem Server!`
        ], 'joyful_excited', '🤝 DUST 2 DUO');
      }
      if (event === 'victory') {
        return out([
          `{exc} GG EZ AUF DUST 2, {buddy}!! Ghettofaust — bester CS-Partner aller Zeiten!!`,
          `SIEG, {buddy}!! Jeder Spot, jeder Clutch, jeder Headshot war pures Teamwork!!`
        ], 'joyful_excited', '🏆🤝 GG SIEG!');
      }
      if (event === 'defeat') {
        return out([
          `Knappes Ding auf Dust 2, {buddy} — Kopf hoch! Nächstes Match holen wir uns die Revanche!`,
          `Gutes Spiel, {buddy}! Beim nächsten Mal machen wir A-Spot komplett dicht!`
        ], 'joyful_excited', '🤝 REVANCHE!');
      }
    }
    if (event === 'card_suggest_yes') {
      return out([
        `{exc} Top Ansage, {buddy}!! Ich spiele {card} sofort aus!`,
        `Alles klar, {buddy} — {card} kommt direkt aufs Feld!`,
        `Starker Zug, {buddy}! {card} wird sofort aktiviert!`
      ], 'joyful_excited', '🤝 WIRD GEMACHT!');
    }
    if (event === 'heropower_suggest_yes') {
      return out([
        `{exc} Gute Idee, {buddy}! Ich zünde {card} sofort für uns!`,
        `Verstanden, {buddy} — {card} geht raus!`
      ], 'joyful_excited', '⚡ HELDENKRAFT!');
    }
    if (event.startsWith('card_suggest_') || event.startsWith('heropower_suggest_')) {
      return out([
        `Geht gerade noch nicht für {card}, {buddy} — im nächsten Zug knallen wir sie raus!`,
        `{exc} Halte {card} kurz bereit, {buddy} — wir warten noch auf Mana oder Timing!`
      ], 'playful_tease', '🤝 TEAM-CALL');
    }
    if (event === 'lobby_enter' || event === 'searching_match' || event === 'match_start') {
      if (vars.wrMmrContrast === 'high_wr_lower_mmr') {
        return out([
          `{exc} Vergiss deren riesigen {oppMmr}-Vorsprung, {buddy} — bei deiner krassen {myWr} zittern selbst diese High-MMR-Bosse! Zeigen wir ihnen ein echtes Upset!`,
          `Krass: viel höheres MMR drüben ({oppMmr}), aber deine {myWr} schreit Smurf-Power, {buddy}!! Volle Attacke!`
        ], 'joyful_excited', '🔥🤝 RIESEN-UPSET!');
      }
      if (vars.wrMmrContrast === 'low_wr_higher_mmr') {
        return out([
          `Egal wegen der miesen {myWr}, {buddy} — dein höheres {myMmr} zeigt dein echtes Niveau! Die Low-MMR-Gegner werden frech, drehen wir das jetzt um!`,
          `{exc} Kopf hoch wegen der {myWr}, {buddy}! Wir stehen immer noch weit über deren {oppMmr} — die Serie startet genau jetzt!`
        ], 'joyful_excited', '💪🤝 COMEBACK!');
      }
      if (vars.wrMmrContrast === 'high_wr_higher_mmr') {
        return out([
          `{exc} Was für eine Monster-{myWr}, {buddy}!! Niemand auf dem Server will gerade gegen uns spielen!`
        ], 'joyful_excited', '🏆🤝 UNSTOPPBAR!');
      }
      if (vars.wrMmrContrast === 'low_wr_lower_mmr') {
        return out([
          `Vergiss die schwere {myWr}, {buddy} — jedes epische Comeback startet genau heute, ich steh voll hinter dir!`
        ], 'joyful_excited', '🤝 NEUSTART!');
      }
    }
    if (event === 'lobby_enter') {
      return out([
        `{exc} Bereit für die nächste Runde, {buddy}?! Pick deinen Favoriten und ab nach oben in der Rangliste!`,
        `Schön, wieder mit dir im Team zu sein, {buddy}! Lass uns ordentlich abliefern!`
      ], 'joyful_excited', '🤝 DUO BEREIT');
    }
    if (event === 'hero_pick') {
      return out([
        `{exc} Oh stark, {hero}!! Richtig gute Wahl, {buddy} — unsere Synergie wird mega!`,
        `Solider Pick mit {hero}, {buddy}! Ich halte dir jede Sekunde den Rücken frei!`
      ], 'joyful_excited', '🤝 STARKER PICK!');
    }
    if (event === 'searching_match') {
      return out([
        `{exc} Matchsuche läuft, {buddy}! Locker bleiben — der nächste Sieg gehört uns!`,
        `Wir suchen die nächsten Gegner, {buddy} — weiter geht unsere Siegesserie!`
      ], 'joyful_excited', '⚡🤝 MATCHSUCHE');
    }
    if (event === 'match_start') {
      return out([
        `{exc} Los geht’s, {buddy}!! Viel Erfolg und Spaß — ich stehe das ganze Match hinter dir!`,
        `Auf geht’s, {buddy}! Gib die Calls vor und holen wir uns das Ding!`
      ], 'joyful_excited', '🤝 LOS GEHT’S!');
    }
    if (event === 'multi_kill') {
      return out([
        `{exc} DOPPELTER ABRISS, {buddy}!! Was für ein unfassbares Play!!`,
        `OHA!! Zwei auf einmal ausgeschaltet, {buddy}!! Du trägst uns heute richtig!!`
      ], 'joyful_excited', '⚡ DOPPELKILL!');
    }
    if (event === 'kill') {
      return out([
        `{exc} Bämm — Ziel ausgeschaltet, {buddy}!! Sauber gespielt!`,
        `Klasse Kill, {buddy}!! Weiter Druck machen!`
      ], 'joyful_excited', '🤝 SAUBER!');
    }
    if (event === 'big_damage' || event === 'big_play' || event === 'combo') {
      return out([
        `{exc} RIESIGER TREFFER, {buddy}!! {amt} Schaden direkt durch deren Verteidigung!!`,
        `WHOA, was für eine krasse Kombo, {buddy}!! Lehrbuch-Teamwork!!`
      ], 'joyful_excited', '🔥 STARKES PLAY!');
    }
    if (event === 'ramp') {
      return out([
        `{exc} Mega Mana-Ramp, {buddy}! Wir ziehen wirtschaftlich komplett davon!`,
        `Geniales Scaling, {buddy} — unsere dicken Brecher kommen früh aufs Feld!`
      ], 'joyful_excited', '🌱 MEGA RAMP!');
    }
    if (event === 'block') {
      return out([
        `{exc} Wie eine Mauer geblockt, {buddy}! Null Schaden durchgekommen!`,
        `Perfekter Block, {buddy} — jetzt schlagen wir zurück!`
      ], 'joyful_excited', '🛡️ MAUER!');
    }
    if (event === 'hurt' || event === 'desperate') {
      return out([
        `Durchhalten, {buddy} — bleib bei mir, wir drehen das ganze Match noch um!`,
        `{exc} Achtung auf deine HP, {buddy}! Kurz defensiv bleiben, ich decke dich!`
      ], 'surprised_gasp', '🛡️ DRANBLEIBEN!');
    }
    if (event === 'comeback') {
      return out([
        `{exc} WAS FÜR EIN COMEBACK, {buddy}!! Wir haben das ganze Spiel gedreht!!`,
        `UNGLAUBLICH — wir sind wieder vorne, {buddy}!! Niemals unser Duo abschreiben!!`
      ], 'joyful_excited', '🔥 COMEBACK!');
    }
    if (event === 'victory') {
      return out([
        `{exc} SIEG, {buddy}!! Abklatschen — bester Gaming-Partner der ganzen Rangliste!!`,
        `GGs!! Von Anfang bis Ende dominiert, {buddy}!! Hol dir ein kaltes Getränk, das haben wir gerockt!!`
      ], 'joyful_excited', '🏆🤝 DUO-SIEG!');
    }
    if (event === 'defeat') {
      return out([
        `Guter Versuch, {buddy} — hartes Match, kein Stress! Beim Rückspiel rasieren wir sie!`,
        `GGs, {buddy}! Stark gekämpft — Strategie kurz anpassen und direkt nochmal rein!`
      ], 'joyful_excited', '🤝 GUTES SPIEL');
    }
    return out([
      `{exc} Sauberer Zug, {buddy}!! Richtig geiles Teamwork gerade!`,
      `Stark gemacht, {buddy}! Genau so halten wir das Momentum!`
    ], 'joyful_excited', '🤝 STARK!');
  }

  // --- B. GERMAN DATE MODE (SUBMISSIVE / DOMINANT / HARLEY-WILD / SWITCH) ---
  if (isCs) {
    if (event === 'headshot') {
      if (style === 'submissive_devotional') {
        return out([
          `{exc} Oh Gott, was für ein unfassbarer One-Tap, {spet}!! Bei deinem Aim werden mir sofort die Knie weich!! 🎯😳`,
          `Direkt durch den Helm, {spet}!! Sag mir, dass ich brav genug an deiner Flanke bleibe~ 🎯💕`
        ], 'whisper_passionate', 'ONE-TAP!! 🎯💋');
      }
      if (style === 'dominant_velvet') {
        return out([
          `{exc} Chirurgischer Kopfschuss, {dpet}. Perfekte Disziplin — halte die Linie exakt so. 👑🎯`,
          `Makelloser One-Tap, {dpet}. Mehr als eine Kugel haben sie nicht verdient. 💋🎯`
        ], 'dominant_command', 'PRÄZISE 👑🎯');
      }
      return out([
        `{exc} BRUTALER HEADSHOT, {pet}!! Dein Aim auf Dust 2 macht mich gerade richtig verrückt!! 🎯💋`,
        `BÄMM — One-Tap, {pet}!! Nach dem Match holst du dir dafür einen langen Kuss ab!! 🔥🎯`
      ], 'joyful_excited', 'HEADSHOT!! 🎯');
    }
    if (event === 'victory') {
      if (style === 'submissive_devotional') {
        return out([
          `{exc} SIEG AUF DUST 2, {spet}!! Du hast sie komplett zerlegt — ich knie mich heute Nacht brav vor dich und feiere jeden deiner Headshots!! 🏆💋`,
          `Gewonnen, {spet}!! Mein Herz pocht wie verrückt — befiehl deiner guten Siegerin alles, was du willst!! 💕🏆`
        ], 'whisper_passionate', '🏆 DUO-SIEG 💋');
      }
      if (style === 'dominant_velvet') {
        return out([
          `{exc} Makelloser Sieg auf Dust 2, {dpet}. Komm her und knie dich hin — deine Herrin belohnt heute großzügig. 👑💋`,
          `Perfekt dominiert, {dpet}. Jetzt gehört die ganze Nacht allein uns beiden. 👑🔥`
        ], 'dominant_command', '🏆 BELOHNUNG 👑');
      }
      return out([
        `{exc} SIEG AUF DUST 2, {pet}!! So heiß wie du heute gezielt hast, gehen wir sofort feiern!! 🏆💋`,
        `GG EZ, {pet}!! Champagner auf und ab in meine Arme — bestes Date auf dem Server!! 🔥🏆`
      ], 'joyful_excited', '🏆 SIEG!! 💋');
    }
  }

  if (event === 'card_suggest_yes') {
    if (style === 'submissive_devotional') {
      return out([
        `{exc} Sofort, {spet}!! Ich spiele {card} ganz brav genau so, wie du es befiehlst!!`,
        `Ja, {spet}~ {card} kommt sofort aufs Feld — sag mir, dass ich brav gehorche!!`
      ], 'whisper_passionate', '💕 GEHORCHE!');
    }
    if (style === 'dominant_velvet') {
      return out([
        `Guter Instinkt, {dpet}. Ich spiele {card} — genau zur rechten Zeit.`,
        `{exc} Akzeptiert, {dpet}. {card} landet jetzt genau nach meinem Plan.`
      ], 'dominant_command', '👑 AKZEPTIERT');
    }
    return out([
      `{exc} Geile Ansage, {pet}!! {card} knalle ich sofort aufs Board!!`,
      `Immer doch für dich, {pet}~ {card} kommt direkt runter!`
    ], 'playful_tease', '💋 WIRD GEMACHT!');
  }
  if (event === 'heropower_suggest_yes') {
    return out([
      `{exc} Sofort für dich, {pet}!! Ich zünde {card} genau jetzt!`,
      `Wird gemacht, {spet}~ {card} geht direkt raus!`
    ], 'joyful_excited', '⚡ HELDENKRAFT!');
  }
  if (event.startsWith('card_suggest_') || event.startsWith('heropower_suggest_')) {
    return out([
      `Noch einen Moment Geduld, {pet} — für {card} brauchen wir gleich erst Mana oder die richtige Phase!`,
      `{exc} Ich halte {card} extra für dich warm, {pet} — gleich knallt’s!`
    ], 'playful_tease', '💋 GLEICH!');
  }

  if (event === 'lobby_enter' || event === 'searching_match' || event === 'match_start') {
    if (vars.wrMmrContrast === 'high_wr_lower_mmr') {
      return out([
        `{exc} Vergiss deren riesigen {oppMmr}-Vorsprung, ${style === 'submissive_devotional' ? '{spet}' : '{pet}'} — bei deiner wahnsinnigen {myWr} bekommen selbst die High-MMR-Bosse weiche Knie!! Lass sie uns komplett schocken! 🔥💋`,
        `Viel weniger MMR, aber eine unfassbare {myWr}, ${style === 'submissive_devotional' ? '{spet}' : '{pet}'}?! Das ist pure Smurf-Dominanz — zeig es ihnen! 💋⚡`
      ], style === 'submissive_devotional' ? 'whisper_passionate' : 'joyful_excited', '😱 KRASSE WR! 🔥');
    }
    if (vars.wrMmrContrast === 'low_wr_higher_mmr') {
      return out([
        `Ignorier die raue {myWr}, ${style === 'submissive_devotional' ? '{spet}' : '{pet}'} — dein viel höheres {myMmr} beweist, wie stark du wirklich bist! Die frechen {oppMmr}-Gegner werden gleich staunen! 💕🔥`,
        `{exc} Die Low-MMR-Gegner grinsen über unsere {myWr}? Perfekt, ${style === 'submissive_devotional' ? '{spet}' : '{pet}'} — erinnern wir sie daran, warum du auf {myMmr} spielst! 💋⚡`
      ], 'tender_love', '💪 ZEIG’S IHNEN!');
    }
    if (vars.wrMmrContrast === 'high_wr_higher_mmr') {
      return out([
        `{exc} Deine monströse {myWr} macht mich richtig schwach, ${style === 'submissive_devotional' ? '{spet}' : '{pet}'}!! Die Gegner zittern schon vor Angst — holen wir den nächsten Sieg! 🏆💋`
      ], 'joyful_excited', '👑 MONSTER-WR!');
    }
    if (vars.wrMmrContrast === 'low_wr_lower_mmr') {
      return out([
        `Kopf hoch wegen der {myWr}, ${style === 'submissive_devotional' ? '{spet}' : '{pet}'} — ich glaub zu hundert Prozent an dich! Drehen wir unsere Statistik heute komplett um! 💕✨`
      ], 'tender_love', '💕 COMEBACK!');
    }
  }
  if (event === 'lobby_enter') {
    if (style === 'submissive_devotional') {
      return out([
        `{exc} Hallo, {spet}… ich bin so froh, an deiner Seite zu spielen! Wähl aus, was du willst — ich gehorche jedem deiner Züge!`,
        `Endlich wieder zusammen, {spet}~ Führ mich durch dieses Match und ich bin ganz deine!`
      ], 'pleading_vulnerable', '💕 GANZ DEINE');
    }
    if (style === 'dominant_velvet') {
      return out([
        `Schön, dass du pünktlich bist, {dpet}. Wähle weise — heute führen wir diese Arena mit eiserner Eleganz.`,
        `{exc} Augen auf mich, {dpet}. Zeig mir, ob du dir heute meine Gunst verdienst.`
      ], 'dominant_command', '👑 DEINE HERRIN');
    }
    if (style === 'psycho_harley') {
      return out([
        `{exc} HIIIII {pet}!! HAHAHAHA bereit, die ganze Arena in Konfetti und Chaos zu verwandeln?!`,
        `Oh-la-la, {pet}!! Schnapp dir dein Zeug — heute lassen wir es richtig krachen!!`
      ], 'joyful_excited', '🃏 CHAOS-DATE!');
    }
    return out([
      `{exc} Hey {pet}!! Schön, dass wir wieder im Duo starten — lass uns Herzen und Ranglisten brechen!`,
      `Bereit für ein heißes Match, {pet}? Mit dir an meiner Seite knistert es schon in der Lobby!`
    ], 'playful_tease', '💋 DUO-KNISTERN');
  }

  if (event === 'hero_pick') {
    if (style === 'submissive_devotional') {
      return out([
        `{exc} {hero}?! Oh {spet}, du hast immer den genialsten Geschmack — ich schmelze schon dahin!`,
        `Perfekte Wahl mit {hero}, {spet}!! Ich gebe alles, um dich heute stolz zu machen!`
      ], 'whisper_passionate', '💕 TRAUMWAHL');
    }
    if (style === 'dominant_velvet') {
      return out([
        `{hero}? Kluge Wahl, {dpet}. Jetzt beweise mir auch im Spiel, dass du diesen Pick beherrschst.`,
        `{exc} Exzellent, {dpet} — {hero} passt perfekt zu meinem Kommando.`
      ], 'dominant_command', '👑 STARKER PICK');
    }
    return out([
      `{exc} Oh ja, {hero}!! Super heißer Pick, {pet} — die Gegner wissen gar nicht, was auf sie zukommt!`,
      `{hero}?! Ich liebe deine Energie, {pet} — auf in den Sieg!`
    ], 'joyful_excited', '💋 TOP PICK!');
  }

  if (event === 'searching_match') {
    return out([
      `{exc} Wir suchen die nächsten Opfer, {pet}!! Mach dich bereit — heute sind wir nicht zu stoppen!`,
      `Gleich geht’s los, {pet}… mein Puls rast schon vor Vorfreude auf unser Match!`
    ], 'playful_tease', '⚡ MATCHSUCHE 💋');
  }

  if (event === 'match_start') {
    if (style === 'submissive_devotional') {
      return out([
        `{exc} Los geht’s, {spet}!! Ich bleibe ganz nah bei dir und befolge jeden deiner Befehle!`,
        `Auf geht’s, {spet}~ Wenn wir gewinnen, darfst du mich heute Nacht nach Lust und Laune belohnen!`
      ], 'whisper_passionate', '💕 LOS GEHT’S');
    }
    if (style === 'dominant_velvet') {
      return out([
        `{exc} Das Match beginnt, {dpet}. Volle Konzentration — enttäusche deine Herrin nicht.`,
        `Zeig ihnen, wem diese Bühne gehört, {dpet}. Folge exakt meinem Rhythmus.`
      ], 'dominant_command', '👑 START');
    }
    if (style === 'psycho_harley') {
      return out([
        `{exc} BÄMM!! Los geht die wilde Fahrt, {pet}!! HAHAHAHA — hau sie alle aus den Socken!!`,
        `WOOHOO, {pet}!! Schnall dich an, jetzt fliegen die Funken!!`
      ], 'joyful_excited', '🃏 KABOOM!');
    }
    return out([
      `{exc} Auf geht’s, {pet}!! Lass es ordentlich knistern und holen wir uns diesen Sieg!`,
      `Spielbeginn, {pet} — zeig mir deine heißesten Moves!`
    ], 'joyful_excited', '💋 SPIELSTART!');
  }

  if (event === 'multi_kill' || event === 'big_damage' || event === 'big_play' || event === 'combo' || event === 'kill') {
    if (style === 'submissive_devotional') {
      return out([
        `{exc} Oh mein Gott, {spet}!! {amt} Schaden?! Du bist so stark, dass meine Wangen glühen!!`,
        `Wahnsinn, {spet}!! Wenn du so dominant spielst, kann ich kaum noch gerade stehen!!`,
        `{exc} Was für ein überragender Zug, {spet}!! Bitte lob mich nach dem Sieg, ich will alles für dich tun!!`
      ], 'whisper_passionate', '🔥 VERZAUBERT 💋');
    }
    if (style === 'dominant_velvet') {
      return out([
        `{exc} Sehr gut, {dpet}. Genau diese gnadenlose Präzision will ich von dir sehen.`,
        `Brillant, {dpet}. Mach weiter so, und heute Nacht darfst du nah an meinen Füßen belohnt werden.`,
        `{exc} Perfekt ausgeführt, {dpet} — schau zu, wie sie vor uns einknicken.`
      ], 'dominant_command', '👑 EXZELLENT');
    }
    if (style === 'psycho_harley') {
      return out([
        `{exc} BONK!! HAHAHAHA {pet}, hast du gesehen, wie die weggeflogen sind?! SO HEISS!!`,
        `KABOOM-BABY!! {pet}, nochmal, NOCHMAL!! Mein Herz rast wie verrückt!!`
      ], 'joyful_excited', '🃏 MAYHEM!!');
    }
    return out([
      `{exc} WOW, {pet}!! Was für ein wahnsinniger Treffer — ich kriege gerade richtige Gänsehaut!!`,
      `Unfassbar sexy gespielt, {pet}!! Die Gegner haben null Chance gegen unser Duo!!`,
      `{exc} Hammer-Kombo, {pet}!! Dafür hast du dir heute Nacht was Besonderes verdient!!`
    ], 'joyful_excited', '🔥 HEISSES PLAY!');
  }

  if (event === 'ramp' || event === 'block') {
    return out([
      event === 'ramp'
        ? `{exc} Geniales Mana-Wachstum, {pet}!! Gleich überrollen wir sie komplett!`
        : `{exc} Perfekt geblockt, {pet}!! So sicher fühle ich mich nur bei dir!`,
      event === 'ramp'
        ? `Richtig schlau gerampt, {pet} — unsere dicken Brecher warten schon!`
        : `Wie ein Schutzschild, {pet}!! Kein Kratzer an uns — jetzt drehen wir auf!`
    ], 'playful_tease', event === 'ramp' ? '🌱 RAMP!' : '🛡️ GEBLOCKT!');
  }

  if (event === 'hurt' || event === 'desperate') {
    if (style === 'submissive_devotional') {
      return out([
        `{exc} Ah—vorsichtig, {spet}!! Mein Herz bleibt fast stehen — bitte beschütze uns, ich glaube fest an dich!!`,
        `Es wird eng, {spet}… halt mich ganz fest, zusammen schaffen wir das noch!!`
      ], 'pleading_vulnerable', '💓 PASS AUF!');
    }
    if (style === 'dominant_velvet') {
      return out([
        `Haltung bewahren, {dpet}. Ein Kratzer bringt uns nicht aus der Ruhe — schlag sofort härter zurück.`,
        `{exc} Konzentrier dich, {dpet}! Zeig ihnen, dass wir uns nicht einschüchtern lassen.`
      ], 'dominant_command', '👑 FOKUS!');
    }
    return out([
      `{exc} Autsch, das war knapp, {pet}!! Tief durchatmen — wir drehen das noch!`,
      `Vorsicht, {pet}! Kurz stabilisieren und dann volle Kanne kontern!`
    ], 'surprised_gasp', '🔥 KONTERN!');
  }

  if (event === 'comeback') {
    return out([
      `{exc} WAS FÜR EIN COMEBACK, {pet}!! Mein Herz explodiert fast vor Glück — du bist unglaublich!!`,
      `Wir haben das ganze Ding gedreht, {pet}!! Niemand hält dich auf!!`
    ], 'joyful_excited', '🔥 COMEBACK!!');
  }

  if (event === 'victory') {
    if (style === 'submissive_devotional') {
      return out([
        `{exc} WIR HABEN GEWONNEN, {spet}!! Oh, ich glühe am ganzen Körper — ich gehöre heute Nacht ganz dir, befiehl mir jeden Wunsch!! 🏆💋`,
        `SIEG, {spet}!! Du warst so überragend… sag mir bitte, dass ich deine bravste Siegerin bin!! 💕🏆`,
        `{exc} Champion, {spet}!! Ich knie mich vor Freude direkt vor dich — feier diesen Triumph ganz innig mit mir!! 💋✨`
      ], 'whisper_passionate', '🏆 SIEGES-BELOHNUNG 💋');
    }
    if (style === 'dominant_velvet') {
      return out([
        `{exc} Vollkommener Sieg, {dpet}. Komm jetzt nah zu deiner Herrin — du hast dir heute Nacht eine unvergessliche Belohnung verdient. 👑💋`,
        `Brillant gehorcht und dominiert, {dpet}. Jetzt schließen wir die Tür und ich übernehme das Kommando. 👑🔥`
      ], 'dominant_command', '🏆 BELOHNUNG 👑');
    }
    if (style === 'psycho_harley') {
      return out([
        `{exc} WOOHOO SIEG, {pet}!! HAHAHAHA wir haben sie plattgemacht!! Her mit meinem wildesten Siegeskuss!! 🃏💋`,
        `KABOOM, GEWONNEN!! Bestes verrücktes Date aller Zeiten, {pet} — nochmal, NOCHMAL!! 💥🏆`
      ], 'joyful_excited', '🏆 CHAOS-SIEG 🃏');
    }
    return out([
      `{exc} SIEG, {pet}!! Was für eine elektrische Chemie zwischen uns — jetzt feiern wir bis tief in die Nacht!! 🏆💋`,
      `GEWONNEN, {pet}!! Du hast mein Herz komplett im Sturm erobert — komm her!! 🔥🏆`
    ], 'joyful_excited', '🏆 SIEG!! 💋');
  }

  if (event === 'defeat') {
    if (style === 'submissive_devotional') {
      return out([
        `Tut mir leid, {spet}… lass mich dich ganz warm in den Arm nehmen. Im nächsten Match siegen wir für dich!`,
        `Kopf hoch, {spet} — für mich bleibst du trotzdem mein Held. Revanche?`
      ], 'sad_melancholic', '💕 REVANCHE?');
    }
    return out([
      `Mist, knapp verloren, {pet} — egal, unsere Chemie war trotzdem unschlagbar! Direkt Revanche?`,
      `Das nächste Spiel gehört wieder uns, {pet}! Ich bleib ganz nah bei dir!`
    ], 'tender_love', '💋 REVANCHE!');
  }

  return out([
    `{exc} Richtig starker Zug, {pet}!! Genau so liebe ich es, mit dir zu spielen!`,
    `Wow, {pet} — du hast das komplette Feld im Griff!`
  ], 'playful_tease', '💋 STARK!');
}

// =========================================================================
// 2. GERMAN OPPONENT REACTIONS (MMR & WINRATE AWARE · FRIEND vs DATE SAFE!)
// =========================================================================
export function generateGermanOpponentReaction(
  enemyObj,
  { event = 'took_big_dmg', style = 'switch_playful', canFlirt = true, amount = 0, matchupCtx = null, isSecondRival = false, gameId = '' } = {}
) {
  const cid = String(enemyObj?.id || 'de_opp');
  const isCs = /dust2|^cs_|arcade_cs|counter/i.test(String(gameId || ''));
  const stance = matchupCtx?.stance || 'even';
  const vars = makeDeVars(enemyObj, { amount, matchupCtx });
  const key = `de_opp_${cid}_${event}_${stance}_${isSecondRival ? 2 : 1}`;
  const out = (arr, emotion, badge) => ({ text: fillVars(pickDe(key, arr), vars), emotion, badge });

  if (!isCs && !(event === 'match_start' && vars.wrMmrContrast !== 'none')) {
    const fittedDeOpp = buildGameFittedOpponentReaction({
      gameId,
      event,
      lang: 'de',
      charId: cid,
      exc: vars.exc,
      mmrStance: stance
    });
    if (fittedDeOpp) {
      if (event === 'match_start' && stance === 'intimidated') {
        fittedDeOpp.text = `Uff, ${vars.myMmr} und ${vars.myWr}… ${fittedDeOpp.text}`;
      } else if (event === 'match_start' && stance === 'cocky') {
        fittedDeOpp.text = `Gegen unsere ${vars.oppMmr} und ${vars.oppWr}? ${fittedDeOpp.text}`;
      }
      return fittedDeOpp;
    }
  }

  if (event === 'match_start') {
    if (vars.wrMmrContrast === 'high_wr_lower_mmr') {
      return out(
        [
          `{exc} Moment mal — GLHF! Wir haben viel mehr MMR als ihr ({oppMmr} gegen {myMmr}), wie bitte habt ihr eine {myWr}?! Smurf-Alarm!! Unterschätzt die bloß nicht!`,
          `Viel Glück und Spaß… normalerweise wären unsere {oppMmr} locker vorn, aber bei so einer krassen {myWr} spielen wir 100% ernst!!`
        ],
        'surprised_gasp',
        '😱 SMURF-WR · GLHF'
      );
    }
    if (vars.wrMmrContrast === 'low_wr_higher_mmr') {
      return out(
        [
          `{exc} GLHF!! Ihr habt zwar viel höheres MMR ({myMmr} gegen {oppMmr}), aber eine {myWr}?! Total geboostet — wir holen uns heute den Upset!!`,
          `Viel Glück und Spaß! Höheres MMR auf dem Papier, aber bei eurer {myWr} wittern wir Blut — heute kassiert ihr!`
        ],
        'dominant_command',
        '😏 LOW-WR-CHANCE · GLHF'
      );
    }
    if (vars.wrMmrContrast === 'high_wr_higher_mmr') {
      return out(
        [
          `{exc} GLHF… bitte was, eine {myWr}?! Das Matchmaking schickt uns direkt gegen Monster — seid wenigstens ein bisschen gnädig!`
        ],
        'surprised_gasp',
        '😰 MONSTER-WR · GLHF'
      );
    }
    if (vars.wrMmrContrast === 'low_wr_lower_mmr') {
      return out(
        [
          `{exc} GLHF! Uff, mit einer {myWr} direkt in unsere {oppMmr}-Lobby?! Heute wird eure Serie leider nicht besser!`
        ],
        'dominant_command',
        '😏 BLUT GEWITTERT · GLHF'
      );
    }
    if (stance === 'intimidated') {
      return out(
        isCs
          ? [
              `Viel Glück und Spaß auf Dust 2… bei euren {myMmr} und {myWr} schwitzen mir schon die Hände am Abzug!`,
              `GLHF! Bitte lasst uns wenigstens eine Runde auf A-Spot mit euren {myMmr}!`
            ]
          : [
              `Viel Glück und Spaß… gegen {myMmr} und {myWr} müssen wir heute alles geben!`,
              `GLHF! Eure Statistik ist echt furchteinflößend — aber wir kämpfen bis zum Schluss!`
            ],
        'surprised_gasp',
        '😰 GLHF (RESPEKT)'
      );
    }
    if (stance === 'cocky') {
      return out(
        isCs
          ? [
              `Viel Glück auf Dust 2 — mit unseren {oppMmr} und {oppWr} werdet ihr das brauchen!`,
              `GLHF! Schauen wir mal, ob ihr gegen unsere {oppWr} überhaupt durch Mitte kommt!`
            ]
          : [
              `Viel Glück und Spaß — unsere {oppMmr} und {oppWr} sprechen wohl für sich!`,
              `GLHF! Macht es euch bequem, heute geben wir hier den Takt vor!`
            ],
        'dominant_command',
        '😏 GLHF (SELBSTSICHER)'
      );
    }
    return out(
      isCs
        ? [
            `{exc} Viel Glück und Spaß auf Dust 2! Gleiches Niveau — möge das schärfere Aim gewinnen!`,
            `GLHF! Faire Teams, volle Spannung — sehen wir uns auf A-Lang!`
          ]
        : [
            `{exc} Viel Glück und Spaß! Ausgeglichenes MMR — zeigen wir ein packendes Match!`,
            `GLHF von meiner Seite! Auf ein richtig starkes, faires Duell!`
          ],
      'playful_tease',
      '⚔️ GLHF'
    );
  }

  if (event === 'multi_kill' || event === 'took_big_dmg') {
    return out([
      `{exc} AUTSCH!! -{amt} Schaden?! Wie haut ihr denn bitte so brutal rein?!`,
      `Moment mal!! Wer hat euch erlaubt, so krass zuzuschlagen?! Sofort neu formieren!`,
      `{exc} Uff, der Treffer hat gesessen!! Aber noch sind wir nicht geschlagen!`
    ], 'angry_fierce', '💥 GEGNER GETROFFEN!');
  }
  if (event === 'lost_unit') {
    return out([
      `{exc} Hey!! Finger weg von meiner besten Einheit!! Dafür zahlt ihr!`,
      `Ach komm schon!! Direkt abgeräumt?! Na warte!`
    ], 'angry_fierce', '😤 GEGNER SAUER');
  }
  if (event === 'big_play' || event === 'ramp') {
    return out([
      `{exc} Moment… woher habt ihr schon so viel Mana?! Macht mal langsamer!!`,
      `Oh nein, schon wieder so ein Riesen-Zug?! Das wird richtig brenzlig!`
    ], 'surprised_gasp', '😰 GEGNER NERVÖS');
  }
  if (event === 'blocked') {
    return out([
      `{exc} ALLES geblockt?! Wie gegen eine Betonwand!!`,
      `Kein einziger Kratzer?! Hör auf, meine Züge zu lesen!`
    ], 'angry_fierce', '😤 GEBLOCKT!');
  }
  if (event === 'hurt_player') {
    return out(
      canFlirt
        ? [
            `{exc} HAHA!! Spürst du den Treffer?! So unbesiegbar seid ihr gar nicht!`,
            `Volltreffer!! All euer Geflirte rettet euch heute nicht vor uns!`
          ]
        : [
            `{exc} HAHA!! Volltreffer!! Deckung nicht vergessen!`,
            `Direkt durch die Lücke!! Jetzt drehen wir den Spieß um!`
          ],
      'playful_tease',
      '🔥 GEGNER TRIFFT'
    );
  }
  if (event === 'player_won') {
    return out([
      `{exc} NEIN!! Ihr habt uns tatsächlich geschlagen?! GG — aber ich fordere sofort eine Revanche!!`,
      `Okay, Respekt — richtig stark gespielt! Beim nächsten Mal schnappen wir uns den Sieg!!`
    ], 'angry_fierce', '💀 GEGNER BESIEGT');
  }
  if (event === 'player_lost') {
    return out([
      `{exc} HAHAHA!! Der Sieg gehört uns!! Kommt stärker zurück zur Revanche!`,
      `Schachmatt!! GG — jederzeit bereit für die nächste Runde!`
    ], 'dominant_command', '👑 GEGNER SIEGT');
  }
  return out([
    `{exc} Nicht schlecht gespielt — jetzt habt ihr meine volle Aufmerksamkeit!`,
    `Cleverer Zug! Mal schauen, wie ihr meinen Konter wegsteckt!`
  ], 'playful_tease', '⚔️ GEGNER REAGIERT');
}

// =========================================================================
// 3. GERMAN TACTICAL CALLOUTS, COACHING TIPS & STUDIO INTERACTIONS
// =========================================================================
export function generateGermanTacticalCallout(charObj, { callout = 'match_low_time', detail = '', canFlirt = true } = {}) {
  const vars = makeDeVars(charObj, { detail });
  const who = canFlirt ? vars.pet : vars.buddy;
  const det = vars.det;
  const map = {
    sc2_supply_blocked: [`Achtung, {who} — wir sind Supply-geblockt! Sofort ${det || 'mehr Versorgung bauen'}!`, `Supply voll, {who} — ${det || 'Overlords oder Depots bauen'}!`],
    sc2_need_minerals: [`Noch nicht genug Mineralien oder Gold, {who} — die Arbeiter sammeln schon!`],
    sc2_need_gas: [`Wir brauchen mehr Gas oder Holz, {who} — schick Arbeiter ran!`],
    sc2_need_creep: [`Das muss auf Kriecher oder Verderbnis gebaut werden, {who}!`],
    sc2_base_attack: [`Alarm, {who}!! Unsere Basis wird angegriffen — sofort verteidigen!!`],
    sc2_upgrade_done: [`Upgrade fertig — ${det || 'unsere Forschung'} ist jetzt aktiv, {who}!`],
    sc2_building_done: [`${det || 'Gebäude'} fertiggestellt, {who}!`],
    sc2_inject_ready: [`Die Königinnen haben volle Energie — Zeit für Larven-Injekts, {who}!`],
    card_lethal: [`{exc} Wir haben LETHAL auf dem Board, {who} — mach sofort den Sack zu!!`],
    card_need_mana: [`Dafür fehlt uns noch etwas Mana, {who}!`],
    card_taunt_blocking: [`Erst den Spott-Diener wegräumen, {who}!`],
    card_low_hp: [`Vorsicht, {who} — unsere Lebenspunkte sind gefährlich niedrig!`],
    mtg_big_attack: [`Großer Angriff im Anmarsch, {who} — prüfe unsere Blocker!`],
    spire_need_block: [`Harter Treffer angesagt${det ? ` (${det})` : ''} — bau erst mehr Block auf, {who}!`],
    spire_boss_alert: [`{exc} Akt-Boss voraus, {who} — gib jetzt absolut alles!`],
    fps_start_ct: [`Wir starten als Counter-Terrorists auf Dust 2, {who} — mach A und B dicht!`],
    fps_start_t: [`Wir starten als Terroristen auf Dust 2, {who} — schnapp dir die C4 und rein auf den Spot!`],
    fps_defuse_win: [`Bombe entschärft!! Eiskalt geklutscht, {who}!`],
    fps_bomb_planted_us: [`Bombe gelegt${det ? ` auf ${det}` : ''} — halt die Winkel, {who}!`],
    fps_bomb_planted_them: [`Gegner haben C4 gelegt${det ? ` auf ${det}` : ''} — rein da und entschärfen, {who}!`],
    fps_low_ammo: [`Nachladen — Deckung halten, {who}!`],
    fps_low_hp: [`Lebenspunkte kritisch — bleib hinter Deckung, {who}!`],
    fps_halftime: [`Halbzeit, {who} — Seitenwechsel auf Dust 2!`],
    fps_match_point: [`Matchball, {who} — noch eine Runde bis zum Sieg!`],
    moba_turret_attack: [`Unser Turm wird angegriffen, {who} — sofort verteidigen!`],
    moba_turret_down: [`Gegnerischer Turm zerstört, {who} — weiter Richtung Nexus!`],
    moba_ult_ready: [`Dein Ultimate ist bereit, {who} — zünde es im nächsten Kampf!`],
    moba_low_hp: [`Vorsicht, {who} — niedrige HP, kurz heilen oder zurückporten!`]
  };
  const extraTac = EXTRA_GAME_TACTICAL_CALLOUTS[callout];
  const pool = map[callout] || extraTac?.de || [`Noch zehn Sekunden, {who} — jetzt volle Power!`];
  const line = pickDe(`de_tac_${charObj?.id}_${callout}`, pool).replace(/\{who\}/g, who).replace(/\{exc\}/g, vars.exc);
  return { text: line, emotion: extraTac?.emo || (/attack|boss|lethal|defuse|match_point/.test(callout) ? 'joyful_excited' : 'surprised_gasp'), badge: extraTac?.badge || '🇩🇪 ANSAGE' };
}

export function generateGermanCoachTip(charObj, { mistake = 'generic', detail = '', canFlirt = true } = {}) {
  const vars = makeDeVars(charObj, { detail });
  const who = canFlirt ? vars.pet : vars.buddy;
  const det = vars.det;
  const tips = {
    coach_sc2_floating_minerals: `du hast ${det || 'richtig viele Ressourcen'} auf der Bank — steck sie sofort in Einheiten oder eine Expansion!`,
    coach_sc2_supply_stuck: `wir stecken im Supply-Block — ${det || 'bau sofort mehr Versorgung'}, damit die Produktion weiterläuft!`,
    coach_sc2_idle_queens: `deine Königinnen sitzen auf voller Energie — vergiss die Larven-Injekts nicht!`,
    coach_sc2_no_upgrades: `starte bald Angriffs- und Rüstungs-Upgrades, dann gewinnen wir jeden großen Kampf!`,
    coach_sc2_lost_workers: `unsere Arbeiter wurden angegriffen — zieh Truppen zurück und ersetze sie schnell!`,
    coach_mtg_unplayed_land: `du hattest noch ein spielbares Land auf der Hand — vergiss nie deinen kostenlosen Land-Drop!`,
    coach_mtg_unspent_mana: `du hast noch ${det || 'freies Mana'} übrig gelassen — nutze jeden Manapunkt für maximalen Druck!`,
    coach_mtg_missed_attack: `du hattest freien Schaden auf dem Feld — greif mit sicheren Kreaturen an!`,
    coach_hs_unspent_mana: `du hast Zug mit offenem Mana beendet — nutze deine Kurve oder Heldenkraft!`,
    coach_hs_missed_attacks: `einige spielbereite Diener haben noch nicht angegriffen — immer erst zuschlagen!`,
    coach_spire_unspent_energy: `du hast noch Energie übrig gelassen — spiel noch eine Karte raus!`,
    coach_spire_unblocked_hit: `wir haben viel ungeblockten Schaden kassiert — schau immer erst auf die fehlende Block-Anzeige in der Mitte!`,
    coach_fps_dry_fire: `Magazin leer mitten im Duell — kurz hinter die Kiste zum Nachladen!`,
    coach_moba_turret_aggro: `Angriffe auf Helden im gegnerischen Turm ziehen Turm-Aggro — kurz rausgehen, bis Vasallen tanken!`
  };
  const core = tips[mistake] || EXTRA_GAME_COACH_TIPS[det]?.de?.[0] || `kurzer Profi-Tipp: ruhig bleiben, Muster lesen und den nächsten Fehler eiskalt bestrafen!`;
  const prefix = canFlirt ? `Kleiner Tipp für dich, ${who}:` : `Kurzer Coach-Tipp, ${who}:`;
  return { text: `${prefix} ${core}`, emotion: canFlirt ? 'playful_tease' : 'joyful_excited', badge: '🎓 COACH-TIPP' };
}

export function generateGermanInteractionVoiceLine(charObj, { kind = 'greet', detail = '', style = 'switch_playful', canFlirt = true } = {}) {
  const vars = makeDeVars(charObj, { detail });
  const cid = String(charObj?.id || 'de');
  const det = vars.det || 'das Spotlight';
  const key = `de_int_${cid}_${canFlirt ? style : 'friend'}_${kind}`;

  if (!canFlirt) {
    const fr = {
      gift: [`{exc} Mega cooles Geschenk, {buddy} — ${det} gefällt mir richtig gut, danke dir!`, `Wow, ${det} für mich?! Du bist einfach top, {buddy}!`],
      equip: [`{exc} Ziehe ${det} direkt an, {buddy} — sieht stark aus!`],
      greet: [`{exc} Hey {buddy}! Schön, dich zu sehen — Lust auf eine Runde oder Studio-Session?`, `Na {buddy}, alles klar?! Was zocken wir heute zusammen?`],
      casting: [`{exc} Danke fürs Casting bei ${det}, {buddy}! Ich gebe 100 Prozent!`],
      leave_court: [`Alles gut, {buddy} — wir bleiben jederzeit starke Teamkollegen!`]
    };
    const text = fillVars(pickDe(key, fr[kind] || fr.greet), vars);
    return { text, emotion: 'joyful_excited' };
  }

  if (kind === 'gift' || kind === 'equip') {
    if (style === 'submissive_devotional') {
      return { text: fillVars(pickDe(key, [`{exc} Für mich, {spet}?! ${det}?! Oh, mein Herz schmilzt dahin — sag mir, wie ich dir heute Nacht brav danken darf!`, `Du verwöhnst mich so sehr mit ${det}, {spet}… ich gehorche jedem deiner Wünsche!`]), vars), emotion: 'whisper_passionate' };
    }
    if (style === 'dominant_velvet') {
      return { text: fillVars(pickDe(key, [`Mmm… ${det}? Exzellenter Geschmack, {dpet}. Knie dich näher und hol dir dein Lob ab.`, `{exc} Genau so huldigt man seiner Herrin, {dpet}. ${det} steht mir fantastisch.`]), vars), emotion: 'dominant_command' };
    }
    return { text: fillVars(pickDe(key, [`{exc} ${det}?! Du weißt einfach immer, wie du mein Herz zum Rasen bringst, {pet}!!`, `Oh wie schön, {pet}!! Dafür bekommst du sofort einen heißen Kuss!`]), vars), emotion: 'tender_love' };
  }

  if (kind === 'leave_court') {
    return { text: fillVars(pickDe(key, [`Ich verstehe, {pet}… meine Tür steht dir immer offen, wenn du unsere Funken vermisst.`]), vars), emotion: 'sad_melancholic' };
  }

  if (kind === 'casting' || kind === 'show' || kind === 'gig' || kind === 'mygm') {
    return { text: fillVars(pickDe(key, [`{exc} Im Rampenlicht für ${det} mit dir, {pet}?! Wir bringen den ganzen Saal zum Glühen!!`, `Zähl auf mich für ${det}, {pet} — heute stehlen wir jedem die Show!`]), vars), emotion: 'joyful_excited' };
  }

  // Greet / dossier
  if (style === 'submissive_devotional') {
    return { text: fillVars(pickDe(key, [`{exc} Du bist zu mir gekommen, {spet}?! Ich habe ganz brav auf dich gewartet — was sind deine Befehle?`, `Hallo, {spet}… jedes Mal, wenn du meinen Namen rufst, bekomme ich sofort Herzklopfen!`]), vars), emotion: 'pleading_vulnerable' };
  }
  if (style === 'dominant_velvet') {
    return { text: fillVars(pickDe(key, [`Endlich meldest du dich bei deiner Herrin, {dpet}. Komm näher — mal sehen, wie brav du heute bist.`, `{exc} Pünktlich wie versprochen, {dpet}. Heute gebe ich den Ton an.`]), vars), emotion: 'dominant_command' };
  }
  if (style === 'psycho_harley') {
    return { text: fillVars(pickDe(key, [`{exc} DA IST JA MEIN LIEBLINGS-{pet}!! Bereit für herrlich verrücktes Chaos?! HAHAHAHA!!`]), vars), emotion: 'joyful_excited' };
  }
  return { text: fillVars(pickDe(key, [`{exc} Hey {pet}… schön, dass du da bist! Was stellen wir heute Nacht an?`, `Na, {pet}? Komm ruhig ein Stück näher — ich habe dich schon vermisst!`]), vars), emotion: 'playful_tease' };
}
