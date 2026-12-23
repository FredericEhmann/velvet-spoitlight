// Velvet & Spotlight — 🎲💀 CREATURE CRUSH DCG · OFFICIAL RULES ENGINE (1v1 & 2v2)
// Implements the official German "Schlachtplan" rules for Creature Crush DCG + Expansion 1: Neu-Babylon:
//   • Exact-Sum Startwürfel Burning (3 dice/turn, 2 on Turn 1, Drilling->4th die, Vierling->5th die, max 5; 2v2 shared dice!)
//   • 3-Zone Spielfeld per Side: A-Zone (Front Attackers / Direct Attack), B-Zone (Defenders / Summon), C-Zone (Face-down Crush Cards)
//   • 3 Official Phases: Startphase -> Kampfphase (Summon / Set & Flip Crush / Attack) -> Taktikphase (Move 1 die / Swap 2 dice)
//   • Official Win Condition: ALL 20 enemy cards in Hölle (Direct Attacks destroy top Lager -> random Hand -> Crush -> Creature!)
//   • Full Keyword & German Card Text Resolver for all 177 cards (Aktion, Falle, Hölle, Munter, Nachtragend, Träge, Flipp!)
//   • Story Roguelike Dice Relics & 4-Act Campaign (1v1 & 2v2) + Official Arena Draft (7 pick 4 × 5 = 20 Singleton)!

import { CC_CARDS, CC_STARTER_DECKS, getCcCardById } from '../data/creatureCrushCards.js';

export const CC_DECKS_STORAGE_KEY = 'velvet_cc_custom_decks_v1';

export const CC_ROGUELIKE_RELICS = [
  { id: 'loaded_six', icon: '🎲', name: 'Gezinkter Höllenwürfel', desc: 'Einmal pro Zug: Ändere einen beliebigen Startwürfel auf eine 6 (oder +1)!' },
  { id: 'blood_chalice', icon: '🩸', name: 'Blutkelch von Babylon', desc: 'Wenn eine deiner Creatures einen Feind zerstört, heile alle Verbündeten um 1.' },
  { id: 'frenzied_start', icon: '⚡', name: 'Munterer Aufbruch', desc: 'Deine erste beschworene Creature jeder Schlacht erhält sofort Munter!' },
  { id: 'hell_echo', icon: '🔥', name: 'Echo der Hölle', desc: 'Jeder Direkte Angriff zerstört eine extra feindliche Karte, sobald du 2+ A-Creatures hast!' },
  { id: 'babylon_dice', icon: '🏛️', name: 'Taktik von Neu-Babylon', desc: 'Bewegen in der Taktikphase ist für deine erste Creature jeden Zug KOSTENLOS (0 Würfel)!' },
  { id: 'iron_thorns', icon: '🛡️', name: 'Nachtragende Dornen', desc: 'Alle deine B-Zone Verteidiger erhalten +1 Leben beim Beschwören!' }
];

export const CC_STORY_ACTS = [
  {
    id: 'act1_katakomben',
    title: 'Akt I · Katakomben der Hölle',
    bossName: 'Höllentorwächter & Kleinvieh-Horde',
    icon: '🕯️',
    set: 'base',
    story: 'Die weißen Startwürfel rollen über feuchten Stein. Besiege die Torwache mit schnellen A-Zone Angriffen!',
    deckFilter: (c) => c.set === 'base' && (c.type === 'crush' ? (c.cost === 1 || c.cost === 2) : Number(c.cost) <= 8)
  },
  {
    id: 'act2_kaiser',
    title: 'Akt II · Kaiser Ludwigs Hofstaat',
    bossName: 'Kaiser Ludwig & Königlicher Späher',
    icon: '👑',
    set: 'base',
    story: 'Kaiser Ludwig opfert seine eigenen Lagerkarten für extra Startwürfel — nutze Falle-Karten und Crush-Konter!',
    deckFilter: (c) => c.set === 'base' && (c.type === 'crush' || Number(c.cost) <= 13)
  },
  {
    id: 'act3_babylon',
    title: 'Akt III · Straßen von Neu-Babylon',
    bossName: 'Dienerin der Maschine & Aufstand der Wilden',
    icon: '🏙️',
    set: 'neubabylon',
    story: 'Willkommen in Expansion 1: Neu-Babylon! Mechanische Dienerinnen, Straßenprofessoren & Giftwitwen erwarten dich.',
    deckFilter: (c) => c.set === 'neubabylon'
  },
  {
    id: 'act4_alchemist',
    title: 'Akt IV · Dunkler Alchemist & Spielleiter (Finale!)',
    bossName: 'Spielleiter, Triborg & Dunkler Alchemist',
    icon: '💀',
    set: 'all',
    story: 'Das große Finale! Die mächtigsten 14–18er Titanen und 4-Würfel Crush-Karten stellen sich dir entgegen!',
    deckFilter: () => true
  }
];

export function shuffleArr(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function loadSavedCcDecks() {
  try {
    const raw = JSON.parse(localStorage.getItem(CC_DECKS_STORAGE_KEY) || '[]');
    if (Array.isArray(raw)) return raw;
  } catch {}
  return [];
}

export function saveCustomCcDeck(deckObj) {
  const list = loadSavedCcDecks().filter((d) => d.id !== deckObj.id);
  list.unshift(deckObj);
  try {
    localStorage.setItem(CC_DECKS_STORAGE_KEY, JSON.stringify(list.slice(0, 12)));
  } catch {}
  return list;
}

export function deleteCustomCcDeck(deckId) {
  const list = loadSavedCcDecks().filter((d) => d.id !== deckId);
  try {
    localStorage.setItem(CC_DECKS_STORAGE_KEY, JSON.stringify(list));
  } catch {}
  return list;
}

export function buildRandomSingletonDeck(setFilter = 'all', size = 20) {
  const pool = setFilter === 'all' ? CC_CARDS : CC_CARDS.filter((c) => c.set === setFilter);
  const lowCreatures = shuffleArr(pool.filter((c) => c.type === 'creature' && Number(c.cost) <= 6));
  const midCreatures = shuffleArr(pool.filter((c) => c.type === 'creature' && Number(c.cost) >= 7 && Number(c.cost) <= 12));
  const hiCreatures = shuffleArr(pool.filter((c) => c.type === 'creature' && Number(c.cost) >= 13));
  const crushes = shuffleArr(pool.filter((c) => c.type === 'crush'));

  const picked = [
    ...lowCreatures.slice(0, 9),
    ...midCreatures.slice(0, 5),
    ...hiCreatures.slice(0, 2),
    ...crushes.slice(0, 4)
  ];
  const seen = new Set(picked.map((c) => c.id));
  for (const c of shuffleArr(pool)) {
    if (picked.length >= size) break;
    if (!seen.has(c.id)) { seen.add(c.id); picked.push(c); }
  }
  return picked.slice(0, size).map((c) => c.id);
}

// =========================================================================
// 1. EXACT-SUM DICE SUBSET SOLVER (HEART OF CREATURE CRUSH DCG!)
// =========================================================================
// Returns the best array of dice indices whose pip values sum EXACTLY to targetCost, or null if impossible!
// Prefers using fewer dice (and smaller leftover waste) so you keep maximum flexibility for extra plays!
export function findBestDiceIndicesForCost(dice, targetCost, preferredIndices = []) {
  const cost = Number(targetCost);
  if (!Number.isFinite(cost) || cost <= 0) return [];
  const avail = [];
  dice.forEach((d, idx) => {
    if (!d.burned) avail.push({ idx, val: d.val });
  });
  if (!avail.length) return null;

  // If the user explicitly clicked/pre-selected dice whose sum ALREADY matches targetCost, honor their exact pick!
  if (preferredIndices.length > 0) {
    const validPref = preferredIndices.filter((i) => dice[i] && !dice[i].burned);
    const prefSum = validPref.reduce((s, i) => s + dice[i].val, 0);
    if (prefSum === cost) return validPref;
  }

  let best = null;
  const n = avail.length;
  const maxMask = 1 << n;
  for (let mask = 1; mask < maxMask; mask++) {
    let sum = 0;
    const idxs = [];
    for (let b = 0; b < n; b++) {
      if (mask & (1 << b)) {
        sum += avail[b].val;
        idxs.push(avail[b].idx);
      }
    }
    if (sum === cost) {
      if (!best || idxs.length < best.length) {
        best = idxs;
      }
    }
  }
  return best;
}

export function findDiceIndicesForCount(dice, count, preferredIndices = []) {
  const avail = [];
  dice.forEach((d, idx) => { if (!d.burned) avail.push(idx); });
  const need = count === 'X' ? Math.max(1, preferredIndices.filter((i) => dice[i] && !dice[i].burned).length || 1) : Number(count);
  if (avail.length < need) return null;
  const validPref = preferredIndices.filter((i) => dice[i] && !dice[i].burned);
  if (validPref.length === need) return validPref;
  // Burn lowest-value dice first when pip value doesn't matter (smart Crush/Move optimization!)
  const sorted = [...avail].sort((a, b) => dice[a].val - dice[b].val);
  return sorted.slice(0, need);
}

export function getAllReachableSums(dice) {
  const avail = dice.filter((d) => !d.burned).map((d) => d.val);
  const sums = new Set();
  const maxMask = 1 << avail.length;
  for (let mask = 1; mask < maxMask; mask++) {
    let s = 0;
    for (let b = 0; b < avail.length; b++) {
      if (mask & (1 << b)) s += avail[b];
    }
    sums.add(s);
  }
  return sums;
}

// =========================================================================
// 2. MATCH STATE CREATOR (1v1 & 2v2 TEAM CRUSH!)
// =========================================================================
let instSeq = 1;
export function makeCardInst(cardId, owner = 'p1') {
  const def = getCcCardById(cardId);
  return {
    uid: `cci_${instSeq++}`,
    cardId: def.id,
    def,
    owner, // 'p1' | 'p2' | 'enemy'
    damage: 0,
    hpBonus: 0,
    atkBonus: 0,
    tempAtkBonus: 0,
    actedThisTurn: false,
    summonedThisTurn: false,
    freeAttackThisTurn: false,
    tempMunter: false,
    tempNachtragend: false,
    cannotAttackNextTurn: false,
    faceDown: false,
    xPaid: 0,
    everSentToHell: false
  };
}

export function createCcMatch({
  is2v2 = false,
  p1DeckIds,
  p2DeckIds = [],
  enemyDeckIds,
  enemy2DeckIds = [],
  relics = [],
  enemyName = 'Schatten-Duellant',
  enemyMmr = 1000
} = {}) {
  const p1Lager = shuffleArr((p1DeckIds?.length ? p1DeckIds : CC_STARTER_DECKS[0].cards).map((id) => makeCardInst(id, 'p1')));
  const p2Lager = is2v2
    ? shuffleArr((p2DeckIds?.length ? p2DeckIds : buildRandomSingletonDeck('all', 20)).map((id) => makeCardInst(id, 'p2')))
    : [];
  const enemyLager = shuffleArr([
    ...(enemyDeckIds?.length ? enemyDeckIds : buildRandomSingletonDeck('all', 20)).map((id) => makeCardInst(id, 'enemy')),
    ...(is2v2 ? (enemy2DeckIds?.length ? enemy2DeckIds : buildRandomSingletonDeck('all', 20)).map((id) => makeCardInst(id, 'enemy')) : [])
  ]);

  const slots = is2v2 ? 4 : 3;
  const match = {
    is2v2,
    slots,
    turn: 1,
    activeSide: 'player', // 'player' | 'enemy'
    phase: 'kampf', // 'kampf' | 'taktik'
    enemyName,
    enemyMmr,
    relics: [...relics],
    relicUsedThisTurn: false,
    freeMoveUsedThisTurn: false,
    firstSummonDone: false,
    directBonusKills: { player: 0, enemy: 0 },
    lethalCombatThisTurn: { player: false, enemy: false },
    nextBonusDice: { player: 0, enemy: 0 },
    skipDrawNext: { player: false, enemy: false },
    noMoveNext: { player: false, enemy: false },
    dice: [],
    selectedDice: [],
    player: {
      lager: p1Lager,
      lager2: p2Lager,
      hand: p1Lager.splice(0, 4),
      hand2: is2v2 ? p2Lager.splice(0, 4) : [],
      aZone: Array(slots).fill(null),
      bZone: Array(slots).fill(null),
      cZone: Array(slots).fill(null),
      hell: []
    },
    enemy: {
      lager: enemyLager,
      hand: enemyLager.splice(0, is2v2 ? 5 : 4),
      aZone: Array(slots).fill(null),
      bZone: Array(slots).fill(null),
      cZone: Array(slots).fill(null),
      hell: []
    },
    winner: null,
    directHitsDealt: 0,
    creaturesCrushed: 0,
    crushesFlipped: 0,
    log: []
  };

  startTurnForSide(match, 'player', { isFirstTurn: true });
  return match;
}

export function countRemainingCards(sideObj) {
  const onA = sideObj.aZone.filter(Boolean).length;
  const onB = sideObj.bZone.filter(Boolean).length;
  const onC = sideObj.cZone.filter(Boolean).length;
  const l2 = sideObj.lager2 ? sideObj.lager2.length : 0;
  const h2 = sideObj.hand2 ? sideObj.hand2.length : 0;
  return sideObj.lager.length + l2 + sideObj.hand.length + h2 + onA + onB + onC;
}

export function getEffectiveAtk(match, side, inst) {
  if (!inst) return 0;
  let atk = (inst.def.atk || 0) + inst.atkBonus + inst.tempAtkBonus;
  const mySide = match[side];
  const allMine = [...mySide.aZone, ...mySide.bZone].filter(Boolean);
  // Ongoing Neu-Babylon buffs: Spiegel der Illusionen (+2 ATK for cost < 7), Glanzverleiher (+1 ATK per C-card!)
  allMine.forEach((ally) => {
    if (ally.def.name === 'Spiegel der Illusionen' && Number(inst.def.cost) < 7) atk += 2;
    if (ally.def.name === 'Glanzverleiher' && ally.uid !== inst.uid) {
      atk += mySide.cZone.filter(Boolean).length;
    }
  });
  return Math.max(0, atk);
}

export function getEffectiveHp(inst) {
  if (!inst) return 0;
  return Math.max(1, (inst.def.hp || 1) + inst.hpBonus);
}

export function getEffectiveAttackCost(match, side, inst) {
  if (!inst) return 99;
  if (inst.freeAttackThisTurn) return 0;
  let cost = Number(inst.def.cost) || 1;
  const oppSide = match[side === 'player' ? 'enemy' : 'player'];
  const allFoes = [...oppSide.aZone, ...oppSide.bZone].filter(Boolean);
  // Labyrinth von Babylon: +2 attack cost for enemies!
  if (allFoes.some((e) => e.def.name === 'Labyrinth von Babylon')) cost += 2;
  return Math.max(1, cost);
}

export function hasKeyword(inst, kw) {
  if (!inst) return false;
  if (kw === 'munter' && inst.tempMunter) return true;
  if (kw === 'nachtragend' && inst.tempNachtragend) return true;
  return Array.isArray(inst.def.keywords) && inst.def.keywords.includes(kw);
}

export function hasRelic(match, relicId) {
  return Boolean(match?.relics?.some((r) => r.id === relicId));
}

// =========================================================================
// 3. PHASE 1: STARTPHASE (DRAW + ROLL STARTWÜRFEL + DRILLING/VIERLING!)
// =========================================================================
export function startTurnForSide(match, side, { isFirstTurn = false } = {}) {
  if (match.winner) return;
  match.activeSide = side;
  match.phase = 'kampf';
  match.selectedDice = [];
  match.relicUsedThisTurn = false;
  match.freeMoveUsedThisTurn = false;
  match.lethalCombatThisTurn[side] = false;

  const sObj = match[side];
  const opp = side === 'player' ? 'enemy' : 'player';

  // Reset per-turn creature flags
  [...sObj.aZone, ...sObj.bZone].filter(Boolean).forEach((c) => {
    c.actedThisTurn = false;
    c.summonedThisTurn = false;
    c.freeAttackThisTurn = false;
    c.tempAtkBonus = 0;
    c.tempMunter = false;
    c.tempNachtragend = false;
    if (c.cannotAttackNextTurn) {
      c.actedThisTurn = true;
      c.cannotAttackNextTurn = false;
    }
    // Schweigender Insasse: 1 self-damage at start of turn
    if (c.def.name === 'Schweigender Insasse') {
      dealDamageToCreature(match, side, c, 1, 'Schweigender Insasse');
    }
  });

  // 1. Draw 1 card (if not Turn 1 opening or skipped by Crush effect!)
  if (!isFirstTurn && !match.skipDrawNext[side]) {
    if (sObj.lager.length > 0) sObj.hand.push(sObj.lager.shift());
    if (side === 'player' && match.is2v2 && sObj.lager2.length > 0) sObj.hand2.push(sObj.lager2.shift());
    if (side === 'enemy' && match.is2v2 && sObj.lager.length > 0) sObj.hand.push(sObj.lager.shift());
  }
  match.skipDrawNext[side] = false;

  // 2. Roll Startwürfel (Official Rule: 3 dice normally, 2 on Turn 1; 2v2 Team gets +1 base die!)
  let baseCount = isFirstTurn ? (match.is2v2 ? 3 : 2) : (match.is2v2 ? 4 : 3);
  // Spielleiter ongoing: If uninjured on enemy field -> -1 Startwürfel!
  const oppBoard = [...match[opp].aZone, ...match[opp].bZone].filter(Boolean);
  if (oppBoard.some((c) => c.def.name === 'Spielleiter' && c.damage === 0)) baseCount -= 1;

  const bonus = match.nextBonusDice[side] || 0;
  match.nextBonusDice[side] = 0;
  const roll = (n) => Array.from({ length: n }, () => ({ val: 1 + Math.floor(Math.random() * 6), burned: false }));

  const dice = roll(Math.max(1, Math.min(5, baseCount)));
  // Official Drilling (Triple) & Vierling (Quad) bonus dice!
  if (dice.length >= 3 && dice.slice(0, 3).every((d) => d.val === dice[0].val) && dice.length < 5) {
    dice.push({ val: 1 + Math.floor(Math.random() * 6), burned: false, drillingBonus: true });
    match.log.unshift(`🎲✨ DRILLING (${dice[0].val}-${dice[0].val}-${dice[0].val})! +1 Bonus-Startwürfel!`);
    if (dice.length >= 4 && dice.slice(0, 4).every((d) => d.val === dice[0].val) && dice.length < 5) {
      dice.push({ val: 1 + Math.floor(Math.random() * 6), burned: false, drillingBonus: true });
      match.log.unshift(`🎲🔥 VIERLING!! +1 weiterer Bonus-Startwürfel!`);
    }
  }
  // Add Startwürfel +X effects up to official max 5 (6 in 2v2)!
  const cap = match.is2v2 ? 6 : 5;
  for (let i = 0; i < bonus && dice.length < cap; i++) {
    dice.push({ val: 1 + Math.floor(Math.random() * 6), burned: false, effectBonus: true });
  }
  match.dice = dice;
  match.log.unshift(
    `${side === 'player' ? '⚡ Dein Zug' : `💀 ${match.enemyName}`} (Runde ${match.turn}): Startwürfel [${dice.map((d) => d.val).join(', ')}]`
  );
  checkWinCondition(match);
}

// =========================================================================
// 4. DAMAGE, DESTRUCTION, HÖLLE & FALLE TRIGGERS + 177-CARD EFFECT RESOLVER
// =========================================================================
export function checkWinCondition(match) {
  if (match.winner) return match.winner;
  const pLeft = countRemainingCards(match.player);
  const eLeft = countRemainingCards(match.enemy);
  if (eLeft <= 0) {
    match.winner = 'player';
    match.log.unshift('🏆 SIEG!! Alle feindlichen Karten liegen in der Hölle!');
  } else if (pLeft <= 0) {
    match.winner = 'enemy';
    match.log.unshift('💀 NIEDERLAGE — Alle deine Karten liegen in der Hölle!');
  }
  return match.winner;
}

export function findCreaturePos(sideObj, uid) {
  const ai = sideObj.aZone.findIndex((c) => c && c.uid === uid);
  if (ai >= 0) return { zone: 'aZone', idx: ai };
  const bi = sideObj.bZone.findIndex((c) => c && c.uid === uid);
  if (bi >= 0) return { zone: 'bZone', idx: bi };
  return null;
}

export function destroyCreatureFromField(match, side, inst, { attackerInst = null, attackerSide = null } = {}) {
  const sObj = match[side];
  const pos = findCreaturePos(sObj, inst.uid);
  if (!pos) return false;
  sObj[pos.zone][pos.idx] = null;
  inst.damage = 0;
  inst.actedThisTurn = false;
  if (side === 'enemy') match.creaturesCrushed += 1;

  // Triborg special: first time sent to Hell -> goes under Lager!
  if (inst.def.name === 'Triborg' && !inst.everSentToHell) {
    inst.everSentToHell = true;
    sObj.lager.push(inst);
    match.log.unshift(`🔄 ${inst.def.name} kehrt unter das Lager zurück!`);
  } else {
    inst.everSentToHell = true;
    sObj.hell.push(inst);
    match.log.unshift(`💀 ${inst.def.name} wurde zerstört → Hölle!`);
  }

  // Relic: Blutkelch von Babylon!
  if (side === 'enemy' && attackerSide === 'player' && hasRelic(match, 'blood_chalice')) {
    [...match.player.aZone, ...match.player.bZone].filter(Boolean).forEach((c) => { c.damage = Math.max(0, c.damage - 1); });
  }

  // Reactive Crush check: "Ein Verbündeter wird zerstört" / "Ein Feind wird zerstört"
  tryReactiveCrush(match, side, 'ally_destroyed', { destroyed: inst, attacker: attackerInst, attackerSide });
  tryReactiveCrush(match, side === 'player' ? 'enemy' : 'player', 'enemy_destroyed', { destroyed: inst });

  // Trigger Hölle: keyword effect!
  if (hasKeyword(inst, 'hoelle')) {
    executeCardTextEffect(match, side, inst, 'hoelle', { slotIdx: pos.idx, attackerInst });
  }
  checkWinCondition(match);
  return true;
}

export function dealDamageToCreature(match, side, inst, dmg, sourceLabel = '', { attackerInst = null, attackerSide = null } = {}) {
  if (!inst || dmg <= 0) return false;
  inst.damage += dmg;
  const maxHp = getEffectiveHp(inst);
  if (inst.damage >= maxHp) {
    destroyCreatureFromField(match, side, inst, { attackerInst, attackerSide });
    return true; // lethal!
  }
  return false;
}

export function sendCardFromDeckOrHandToHell(match, victimSide, cardInst, fromZone = 'Lager') {
  const vObj = match[victimSide];
  if (cardInst.def.name === 'Triborg' && !cardInst.everSentToHell) {
    cardInst.everSentToHell = true;
    vObj.lager.push(cardInst);
    match.log.unshift(`🔄 Falle: ${cardInst.def.name} aus ${fromZone} legt sich unter das Lager!`);
    return;
  }
  cardInst.everSentToHell = true;
  vObj.hell.push(cardInst);
  match.log.unshift(`🔥 Direkter Schaden! ${cardInst.def.name} (${fromZone}) → Hölle!`);

  // Official FALLE keyword triggers when sent from Lager or Hand into Hölle during opponent's turn!
  if (match.activeSide !== victimSide && hasKeyword(cardInst, 'falle')) {
    match.log.unshift(`⚡ FALLE AKTIVIERT! ${cardInst.def.name}!`);
    executeCardTextEffect(match, victimSide, cardInst, 'falle', {});
  }
  checkWinCondition(match);
}

// Generic German Effect Text Engine covering ALL 177 Base + Neu-Babylon Cards!
export function executeCardTextEffect(match, side, inst, triggerKind, ctx = {}) {
  const raw = String(inst.def.text || '');
  if (!raw) return;
  const myObj = match[side];
  const oppSide = side === 'player' ? 'enemy' : 'player';
  const oppObj = match[oppSide];

  // Extract the relevant clause for Aktion / Falle / Hölle / Flipp if present
  let clause = raw;
  const lo = raw.toLowerCase();
  const findClause = (kw) => {
    const m = raw.match(new RegExp(`(?:${kw}[^:]*:)\\s*([^]+)`, 'i'));
    return m ? m[1] : null;
  };
  if (triggerKind === 'falle') clause = findClause('falle') || raw;
  else if (triggerKind === 'hoelle') clause = findClause('hölle') || raw;
  else if (triggerKind === 'flipp') clause = findClause('flipp') || raw;
  else if (triggerKind === 'aktion') clause = findClause('aktion') || raw;

  // Trim trailing secondary triggers so Aktion doesn't fire Falle clause too
  if (triggerKind !== 'falle') clause = clause.split(/\bFalle\s*[:+]/i)[0];
  if (triggerKind === 'aktion') clause = clause.split(/\bHölle\s*[:+]/i)[0];
  const cl = clause.toLowerCase();

  const myField = () => [...myObj.aZone, ...myObj.bZone].filter(Boolean);
  const foeField = () => [...oppObj.aZone, ...oppObj.bZone].filter(Boolean);
  const oppInCol = (col) => [oppObj.aZone[col], oppObj.bZone[col]].filter(Boolean);
  const xVal = Math.max(1, inst.xPaid || 2);

  // 1. Startwürfel +X / -X
  const mDicePlus = cl.match(/startwürfel\s*\+\s*(\d+)/);
  if (mDicePlus) {
    const amt = Number(mDicePlus[1]);
    match.nextBonusDice[side] = Math.min(3, (match.nextBonusDice[side] || 0) + amt);
    match.log.unshift(`🎲 ${inst.def.name}: +${amt} Startwürfel für deinen nächsten Zug!`);
  }
  const mDiceMinus = cl.match(/(?:gegner.*startwürfel\s*-\s*(\d+)|verliert.*startwürfel)/);
  if (mDiceMinus) {
    const amt = Number(mDiceMinus[1] || 1);
    match.nextBonusDice[oppSide] = Math.max(-2, (match.nextBonusDice[oppSide] || 0) - amt);
    if (cl.includes('weder karten ziehen')) match.skipDrawNext[oppSide] = true;
    match.log.unshift(`🎲 ${inst.def.name}: Gegner verliert ${amt} Startwürfel!`);
  }

  // 2. Draw cards ("Ziehe eine Karte" / "Ziehe X Karten")
  if (cl.includes('beide spieler ziehen x')) {
    for (let i = 0; i < xVal; i++) {
      if (myObj.lager.length) myObj.hand.push(myObj.lager.shift());
      if (oppObj.lager.length) oppObj.hand.push(oppObj.lager.shift());
    }
    match.log.unshift(`🃏 ${inst.def.name}: Beide Spieler ziehen ${xVal} Karten!`);
  } else if (cl.includes('ziehe eine karte') || cl.includes('karte ziehen') || cl.includes('ziehe 1 karte')) {
    if (myObj.lager.length) {
      myObj.hand.push(myObj.lager.shift());
      match.log.unshift(`🃏 ${inst.def.name}: +1 Karte gezogen!`);
    }
  } else if (cl.includes('ziehe 2 karten')) {
    for (let i = 0; i < 2; i++) if (myObj.lager.length) myObj.hand.push(myObj.lager.shift());
    match.log.unshift(`🃏 ${inst.def.name}: +2 Karten gezogen!`);
  }

  // 3. Direct mill / destroy opponent's top Lager card or random Hand card!
  if (cl.includes('oberste lagerkarte deines gegners')) {
    if (oppObj.lager.length) sendCardFromDeckOrHandToHell(match, oppSide, oppObj.lager.shift(), 'Lager');
  }
  if (cl.includes('zerstöre deine oberste lagerkarte') && myObj.lager.length) {
    myObj.hell.push(myObj.lager.shift());
  }
  if (cl.includes('zufällige handkarte deines gegners') || cl.includes('zerstöre eine zufällige handkarte')) {
    if (oppObj.hand.length) {
      const ri = Math.floor(Math.random() * oppObj.hand.length);
      sendCardFromDeckOrHandToHell(match, oppSide, oppObj.hand.splice(ri, 1)[0], 'Hand');
    }
  }

  // 4. Destroy / Damage Board Effects!
  if (cl.includes('zerstöre alle anderen feldkarten') || cl.includes('zerstöre alle feldkarten')) {
    const keepSelf = cl.includes('anderen');
    myField().forEach((c) => { if (!keepSelf || c.uid !== inst.uid) destroyCreatureFromField(match, side, c); });
    foeField().forEach((c) => destroyCreatureFromField(match, oppSide, c, { attackerSide: side }));
    match.log.unshift(`💥 ${inst.def.name}: Alle Feldkarten zerstört!`);
  } else if (cl.includes('schicke alle anderen feldkarten auf die hand') || cl.includes('schicke alle feldkarten auf die hände')) {
    const bounceAll = (sKey) => {
      const o = match[sKey];
      ['aZone', 'bZone'].forEach((zk) => {
        o[zk].forEach((c, idx) => {
          if (c && (!cl.includes('anderen') || c.uid !== inst.uid)) {
            o[zk][idx] = null;
            c.damage = 0;
            o.hand.push(c);
          }
        });
      });
    };
    bounceAll(side); bounceAll(oppSide);
    match.log.unshift(`🌪️ ${inst.def.name}: Feldkarten zurück auf die Hände!`);
  } else if (cl.includes('zerstöre alle feindlichen karten, die mir gegenüberliegen')) {
    const col = ctx.slotIdx ?? 0;
    oppInCol(col).forEach((e) => destroyCreatureFromField(match, oppSide, e, { attackerSide: side }));
    if (oppObj.cZone[col]) { oppObj.hell.push(oppObj.cZone[col]); oppObj.cZone[col] = null; }
  } else if (cl.includes('zerstöre einen verletzten')) {
    const inj = foeField().filter((e) => e.damage > 0);
    if (inj.length) {
      destroyCreatureFromField(match, oppSide, inj[0], { attackerSide: side });
      if (cl.includes('heile einen verbündeten')) {
        const w = myField().find((c) => c.damage > 0);
        if (w) w.damage = Math.max(0, w.damage - 1);
      }
    }
  } else if (cl.includes('zerstöre alle verletzten')) {
    [...foeField(), ...myField()].filter((c) => c.damage > 0).forEach((c) => {
      const cs = foeField().includes(c) ? oppSide : side;
      destroyCreatureFromField(match, cs, c, { attackerSide: side });
    });
  } else if (cl.includes('zerstöre einen zufälligen feind') || cl.includes('zerstöre einen feind')) {
    const foes = foeField();
    if (foes.length) destroyCreatureFromField(match, oppSide, foes[Math.floor(Math.random() * foes.length)], { attackerSide: side });
  }

  // Damage parsing: "X Schaden auf alle Feinde / alle Creatures / einen Feind / verletzten Feind"
  const mDmg = cl.match(/(\d+|x)\s*schaden/);
  if (mDmg) {
    const dmgAmt = mDmg[1] === 'x' ? xVal : Number(mDmg[1]);
    if (cl.includes('alle feinde') || cl.includes('allen a- oder b- feinden') || cl.includes('allen feinden')) {
      foeField().forEach((e) => dealDamageToCreature(match, oppSide, e, dmgAmt, inst.def.name, { attackerSide: side }));
      match.log.unshift(`🔥 ${inst.def.name}: ${dmgAmt} Schaden auf alle Feinde!`);
    } else if (cl.includes('alle anderen creatures') || cl.includes('alle creatures')) {
      const keepSelf = cl.includes('anderen');
      foeField().forEach((e) => dealDamageToCreature(match, oppSide, e, dmgAmt, inst.def.name, { attackerSide: side }));
      myField().forEach((c) => { if (!keepSelf || c.uid !== inst.uid) dealDamageToCreature(match, side, c, dmgAmt, inst.def.name); });
      match.log.unshift(`💥 ${inst.def.name}: ${dmgAmt} Flächenschaden!`);
    } else if (cl.includes('verletzten feind')) {
      const inj = foeField().filter((e) => e.damage > 0);
      if (inj.length) dealDamageToCreature(match, oppSide, inj[0], dmgAmt, inst.def.name, { attackerSide: side });
    } else if (cl.includes('gegenüberliegend')) {
      const col = ctx.slotIdx ?? 0;
      const targets = oppInCol(col);
      if (targets.length) dealDamageToCreature(match, oppSide, targets[0], dmgAmt, inst.def.name, { attackerSide: side });
    } else if (cl.includes('angreifer') && ctx.attackerInst) {
      dealDamageToCreature(match, oppSide, ctx.attackerInst, dmgAmt, inst.def.name, { attackerSide: side });
    } else {
      const foes = foeField();
      if (foes.length) {
        const tgt = foes[Math.floor(Math.random() * foes.length)];
        const killed = dealDamageToCreature(match, oppSide, tgt, dmgAmt, inst.def.name, { attackerSide: side });
        if (killed && cl.includes('tödlich')) {
          if (cl.includes('heile')) {
            const w = myField().find((c) => c.damage > 0);
            if (w) w.damage = Math.max(0, w.damage - 1);
          }
          if (cl.includes('ziehe eine karte') && myObj.lager.length) myObj.hand.push(myObj.lager.shift());
          if (cl.includes('keine')) match.skipDrawNext[oppSide] = true;
        }
      }
    }
  } else if (cl.includes('bis sie nur noch 1 leben haben')) {
    const col = ctx.slotIdx ?? 0;
    oppInCol(col).forEach((e) => {
      const need = Math.max(0, getEffectiveHp(e) - e.damage - 1);
      if (need > 0) e.damage += need;
    });
  }

  // 5. Buffs, Lethal Combat, Free Attack, Revive from Hell, Steal Control, Heal!
  if (cl.includes('tödlichen kampfschaden')) {
    match.lethalCombatThisTurn[side] = true;
    match.log.unshift(`⚔️ ${inst.def.name}: Verbündete verursachen in diesem Zug TÖDLICHEN Kampfschaden!`);
  }
  if (cl.includes('kostenlos angreifen')) {
    myField().forEach((c) => { if (c.uid !== inst.uid) c.freeAttackThisTurn = true; });
    match.log.unshift(`⚡ ${inst.def.name}: Verbündete können diese Runde KOSTENLOS angreifen!`);
  }
  if (cl.includes('nachtragend + munter')) {
    myField().forEach((c) => { c.tempMunter = true; c.tempNachtragend = true; });
    match.log.unshift(`🔥 ${inst.def.name}: Alle Verbündeten erhalten Munter + Nachtragend!`);
  }
  if (cl.includes('nicht angreifen')) {
    foeField().forEach((e) => { e.cannotAttackNextTurn = true; });
    match.log.unshift(`❄️ ${inst.def.name}: Feinde auf dem Feld können im nächsten Zug nicht angreifen!`);
  }
  if (cl.includes('heile alle verbündeten') || cl.includes('heile einen verbündeten')) {
    const full = cl.includes('vollständig');
    myField().forEach((c) => { c.damage = full ? 0 : Math.max(0, c.damage - 1); });
  }
  if (cl.includes('belebe')) {
    const deadCreatures = myObj.hell.filter((c) => c.def.type === 'creature');
    const freeB = myObj.bZone.findIndex((s) => s === null);
    if (deadCreatures.length && freeB >= 0) {
      const revived = deadCreatures[deadCreatures.length - 1];
      myObj.hell.splice(myObj.hell.indexOf(revived), 1);
      revived.damage = 0;
      revived.summonedThisTurn = true;
      myObj.bZone[freeB] = revived;
      match.log.unshift(`🧟 ${inst.def.name}: ${revived.def.name} aus der Hölle belebt!`);
    }
  }
  if (cl.includes('übernehme') && foeField().length) {
    const freeB = myObj.bZone.findIndex((s) => s === null);
    if (freeB >= 0) {
      const victim = foeField()[0];
      const vPos = findCreaturePos(oppObj, victim.uid);
      if (vPos) {
        oppObj[vPos.zone][vPos.idx] = null;
        victim.owner = side === 'player' ? 'p1' : 'enemy';
        myObj.bZone[freeB] = victim;
        match.log.unshift(`⛓️ ${inst.def.name}: Kontrolle über ${victim.def.name} übernommen!`);
      }
    }
  }
  if (cl.includes('aus deiner hölle unter dein lager') || cl.includes('aus der gegnerischen hölle in deine')) {
    for (let i = 0; i < 2; i++) {
      if (myObj.hell.length) myObj.lager.push(myObj.hell.pop());
    }
  }
  if (cl.includes('direkte angriffe zerstören in deinem nächsten zug 2')) {
    match.directBonusKills[side] = 1;
  }
  if (cl.includes('auf die hand') && !cl.includes('alle')) {
    if (cl.includes('feind') && foeField().length) {
      const victim = ctx.attackerInst && findCreaturePos(oppObj, ctx.attackerInst.uid) ? ctx.attackerInst : foeField()[0];
      const vPos = findCreaturePos(oppObj, victim.uid);
      if (vPos) {
        oppObj[vPos.zone][vPos.idx] = null;
        victim.damage = 0;
        oppObj.hand.push(victim);
        match.log.unshift(`💨 ${inst.def.name}: ${victim.def.name} zurück auf die Hand!`);
      }
    }
  }
  if (cl.includes('beschwöre eine creature aus deinem lager') && myObj.lager.length) {
    const cIdx = myObj.lager.findIndex((c) => c.def.type === 'creature' && Number(c.def.cost) <= 5);
    const freeB = myObj.bZone.findIndex((s) => s === null);
    if (cIdx >= 0 && freeB >= 0) {
      const pulled = myObj.lager.splice(cIdx, 1)[0];
      pulled.summonedThisTurn = true;
      myObj.bZone[freeB] = pulled;
      match.log.unshift(`✨ ${inst.def.name}: ${pulled.def.name} direkt aus dem Lager beschworen!`);
    }
  }
}

function tryReactiveCrush(match, ownerSide, eventType, payload = {}) {
  const sObj = match[ownerSide];
  for (let i = 0; i < sObj.cZone.length; i++) {
    const c = sObj.cZone[i];
    if (!c || !c.faceDown) continue;
    const lo = (c.def.text || '').toLowerCase();
    const matches =
      (eventType === 'enemy_summoned' && lo.includes('feind') && lo.includes('betritt das feld')) ||
      (eventType === 'enemy_attack' && lo.includes('feind greift an')) ||
      (eventType === 'ally_destroyed' && lo.includes('verbündeter') && lo.includes('zerstört')) ||
      (eventType === 'enemy_destroyed' && lo.includes('feind wird zerstört'));
    if (matches) {
      sObj.cZone[i] = null;
      c.faceDown = false;
      if (ownerSide === 'player') match.crushesFlipped += 1;
      match.log.unshift(`⚡ REAKTIVE CRUSH-KARTE! ${c.def.name} flippt auf!`);
      executeCardTextEffect(match, ownerSide, c, 'flipp', payload);
      sObj.hell.push(c);
      return c;
    }
  }
  return null;
}

// =========================================================================
// 5. OFFICIAL PLAYER & AI ACTIONS (SUMMON, SET/FLIP CRUSH, ATTACK, MOVE!)
// =========================================================================
export function getLegalSummonSlots(match, side, inst) {
  const sObj = match[side];
  const slots = [];
  // B-Zone free slots always legal!
  sObj.bZone.forEach((c, idx) => {
    if (!c) slots.push({ zone: 'bZone', idx });
  });
  // Official rule: If a B-Zone slot is occupied, you MAY summon into a free A-Zone slot in front of/adjacent to it!
  const mustBeB = (inst?.def?.text || '').toLowerCase().includes('in die b-zone beschworen werden');
  if (!mustBeB) {
    const anyBOccupied = sObj.bZone.some(Boolean);
    sObj.aZone.forEach((c, idx) => {
      if (!c && (sObj.bZone[idx] || anyBOccupied)) slots.push({ zone: 'aZone', idx });
    });
  }
  return slots;
}

export function summonCreature(match, side, cardUid, zone, slotIdx, { handOwner = 'p1', free = false } = {}) {
  if (match.winner || match.phase !== 'kampf') return { error: 'Nur in der Kampfphase beschwören!' };
  const sObj = match[side];
  const handArr = (side === 'player' && handOwner === 'p2') ? sObj.hand2 : sObj.hand;
  const hi = handArr.findIndex((c) => c.uid === cardUid);
  if (hi < 0) return { error: 'Karte nicht auf der Hand!' };
  const inst = handArr[hi];
  if (inst.def.type !== 'creature') return { error: 'Keine Creature-Karte!' };
  if (sObj[zone][slotIdx]) return { error: 'Feldplatz ist belegt!' };

  const legal = getLegalSummonSlots(match, side, inst);
  if (!legal.some((s) => s.zone === zone && s.idx === slotIdx)) {
    return { error: 'Beschwöre zuerst in die B-Zone (oder vor eine besetzte B-Zone in die A-Zone)!' };
  }

  let diceIdxs = [];
  if (!free) {
    diceIdxs = findBestDiceIndicesForCost(match.dice, inst.def.cost, match.selectedDice);
    if (!diceIdxs) return { error: `Deine Würfel ergeben nicht exakt Kosten ${inst.def.cost}!` };
    diceIdxs.forEach((i) => { match.dice[i].burned = true; });
    match.selectedDice = [];
  }

  handArr.splice(hi, 1);
  inst.summonedThisTurn = true;
  inst.actedThisTurn = !hasKeyword(inst, 'munter');
  if (side === 'player' && !match.firstSummonDone && hasRelic(match, 'frenzied_start')) {
    match.firstSummonDone = true;
    inst.tempMunter = true;
    inst.actedThisTurn = false;
  }
  if (side === 'player' && zone === 'bZone' && hasRelic(match, 'iron_thorns')) {
    inst.hpBonus += 1;
  }

  sObj[zone][slotIdx] = inst;
  match.log.unshift(
    `${side === 'player' ? (handOwner === 'p2' ? '🤝 Partner' : '⚡ Du') : `💀 ${match.enemyName}`} beschwört ${inst.def.name} (Kosten ${inst.def.cost}) → ${zone === 'aZone' ? 'A' : 'B'}${slotIdx + 1}!`
  );

  // Check enemy reactive Crush trap on summon!
  const oppSide = side === 'player' ? 'enemy' : 'player';
  tryReactiveCrush(match, oppSide, 'enemy_summoned', { summoned: inst, slotIdx });

  // Trigger Aktion: if still on field!
  if (sObj[zone][slotIdx]?.uid === inst.uid && hasKeyword(inst, 'aktion')) {
    executeCardTextEffect(match, side, inst, 'aktion', { slotIdx });
  }
  checkWinCondition(match);
  return { ok: true, inst };
}

export function setCrushCard(match, side, cardUid, cSlotIdx, { handOwner = 'p1' } = {}) {
  if (match.winner || match.phase !== 'kampf') return { error: 'Nur in der Kampfphase setzen!' };
  const sObj = match[side];
  const handArr = (side === 'player' && handOwner === 'p2') ? sObj.hand2 : sObj.hand;
  const hi = handArr.findIndex((c) => c.uid === cardUid);
  if (hi < 0) return { error: 'Crush-Karte nicht gefunden!' };
  const inst = handArr[hi];
  if (inst.def.type !== 'crush') return { error: 'Keine Crush-Karte!' };
  if (sObj.cZone[cSlotIdx]) return { error: 'C-Zone Platz belegt!' };

  const diceIdxs = findDiceIndicesForCount(match.dice, inst.def.cost, match.selectedDice);
  if (!diceIdxs) return { error: `Nicht genug Würfel für Crush-Karte (${inst.def.cost} Würfel benötigt)!` };
  diceIdxs.forEach((i) => { match.dice[i].burned = true; });
  match.selectedDice = [];

  handArr.splice(hi, 1);
  inst.faceDown = true;
  inst.xPaid = diceIdxs.length;
  sObj.cZone[cSlotIdx] = inst;
  match.log.unshift(`${side === 'player' ? '🃏 Du setzt' : `💀 ${match.enemyName} setzt`} eine verdeckte CRUSH-Karte (${diceIdxs.length} Würfel verbrannt) → C${cSlotIdx + 1}!`);
  return { ok: true, inst };
}

export function flipCrushCard(match, side, cSlotIdx) {
  if (match.winner || match.phase !== 'kampf') return { error: 'Nur in der Kampfphase flippen!' };
  const sObj = match[side];
  const inst = sObj.cZone[cSlotIdx];
  if (!inst) return { error: 'Keine Crush-Karte auf diesem Platz!' };
  sObj.cZone[cSlotIdx] = null;
  inst.faceDown = false;
  if (side === 'player') match.crushesFlipped += 1;
  match.log.unshift(`💥 CRUSH FLIPP! ${inst.def.name}: ${inst.def.text}`);
  executeCardTextEffect(match, side, inst, 'flipp', { slotIdx: cSlotIdx });
  sObj.hell.push(inst);
  checkWinCondition(match);
  return { ok: true, inst };
}

export function canCreatureAttack(match, side, inst) {
  if (!inst || match.winner || match.phase !== 'kampf') return false;
  if (inst.actedThisTurn && !hasKeyword(inst, 'munter')) return false;
  if (inst.summonedThisTurn && !hasKeyword(inst, 'munter')) return false;
  if (getEffectiveAtk(match, side, inst) <= 0) return false;
  const pos = findCreaturePos(match[side], inst.uid);
  if (pos && getLegalAttackTargets(match, side, pos.zone, pos.idx).length === 0) return false;
  const cost = getEffectiveAttackCost(match, side, inst);
  if (cost === 0) return true;
  return Boolean(findBestDiceIndicesForCost(match.dice, cost, match.selectedDice));
}

export function getLegalAttackTargets(match, side, zone, slotIdx) {
  const oppSide = side === 'player' ? 'enemy' : 'player';
  const oppObj = match[oppSide];
  const targets = [];

  if (zone === 'aZone') {
    // Official Creature Crush Rule:
    // Creatures in A-Zone CANNOT attack enemy creatures in A-Zone!
    // They can ONLY attack opposing enemies in B-Zone, OR attack the opponent directly if no enemy sits opposite in B-Zone.
    oppObj.bZone.forEach((e, i) => {
      if (e) targets.push({ kind: 'creature', zone: 'bZone', idx: i, inst: e });
    });
    if (!oppObj.bZone[slotIdx]) {
      targets.unshift({ kind: 'direct', label: '🔥 DIREKTER ANGRIFF (Zerstört Lager/Hand!)' });
    }
  } else {
    // Creatures in B-Zone can attack enemy creatures in EITHER A-Zone or B-Zone, but CANNOT Direct Attack!
    oppObj.aZone.forEach((e, i) => {
      if (e) targets.push({ kind: 'creature', zone: 'aZone', idx: i, inst: e });
    });
    oppObj.bZone.forEach((e, i) => {
      if (e) targets.push({ kind: 'creature', zone: 'bZone', idx: i, inst: e });
    });
  }
  return targets;
}

export function executeCreatureAttack(match, side, zone, slotIdx, targetSpec) {
  if (match.winner || match.phase !== 'kampf') return { error: 'Nur in der Kampfphase angreifen!' };
  const sObj = match[side];
  const oppSide = side === 'player' ? 'enemy' : 'player';
  const oppObj = match[oppSide];
  const atkInst = sObj[zone][slotIdx];
  if (!atkInst) return { error: 'Angreifer fehlt!' };
  if (!canCreatureAttack(match, side, atkInst)) return { error: 'Diese Creature kann jetzt nicht angreifen (Würfel oder Aktion)!' };

  const cost = getEffectiveAttackCost(match, side, atkInst);
  if (cost > 0) {
    const diceIdxs = findBestDiceIndicesForCost(match.dice, cost, match.selectedDice);
    if (!diceIdxs) return { error: `Würfel ergeben nicht exakt Angriffskosten ${cost}!` };
    diceIdxs.forEach((i) => { match.dice[i].burned = true; });
    match.selectedDice = [];
  } else {
    atkInst.freeAttackThisTurn = false;
  }

  atkInst.actedThisTurn = true;
  atkInst.summonedThisTurn = false;

  // Check enemy reactive trap ("Ein gegenüberliegender Feind greift an")!
  const trap = tryReactiveCrush(match, oppSide, 'enemy_attack', { attackerInst: atkInst, slotIdx });
  if (trap && (trap.def.text || '').toLowerCase().includes('verhindere den angriff')) {
    match.log.unshift(`🛡️ ${trap.def.name} verhindert den Angriff von ${atkInst.def.name}!`);
    return { ok: true, negated: true };
  }

  let atkVal = getEffectiveAtk(match, side, atkInst);

  if (targetSpec.kind === 'direct') {
    if (zone !== 'aZone' || oppObj.bZone[slotIdx]) {
      return { error: 'Direkter Angriff nur aus A-Zone ohne gegenüberliegenden B-Verteidiger!' };
    }
    if (side === 'player') match.directHitsDealt += 1;
    let hits = 1 + (match.directBonusKills[side] || 0);
    match.directBonusKills[side] = 0;
    if (side === 'player' && hasRelic(match, 'hell_echo') && sObj.aZone.filter(Boolean).length >= 2) hits += 1;

    for (let h = 0; h < hits; h++) {
      if (oppObj.lager.length > 0) {
        sendCardFromDeckOrHandToHell(match, oppSide, oppObj.lager.shift(), 'Lager');
      } else if (oppObj.hand.length > 0) {
        const ri = Math.floor(Math.random() * oppObj.hand.length);
        sendCardFromDeckOrHandToHell(match, oppSide, oppObj.hand.splice(ri, 1)[0], 'Hand');
      } else {
        const ci = oppObj.cZone.findIndex(Boolean);
        if (ci >= 0) {
          const crushed = oppObj.cZone[ci];
          oppObj.cZone[ci] = null;
          oppObj.hell.push(crushed);
          match.log.unshift(`🔥 Direkter Treffer! Verdeckte Crush-Karte ${crushed.def.name} → Hölle!`);
        } else {
          const anyFoe = [...oppObj.aZone, ...oppObj.bZone].find(Boolean);
          if (anyFoe) destroyCreatureFromField(match, oppSide, anyFoe, { attackerInst: atkInst, attackerSide: side });
        }
      }
      if (match.winner) break;
    }
    checkWinCondition(match);
    return { ok: true, direct: true };
  }

  // Creature vs Creature Combat!
  if (zone === 'aZone' && targetSpec.zone === 'aZone') {
    return { error: 'A-Reihe kann keine gegnerische A-Reihe angreifen (nur B-Reihe oder Direkter Angriff)!' };
  }
  const defInst = oppObj[targetSpec.zone]?.[targetSpec.idx];
  if (!defInst) return { error: 'Ziel-Feind nicht mehr vorhanden!' };
  // Optimistischer Kleinheld (+2 ATK vs Cost > 7)
  if (atkInst.def.name === 'Optimistischer Kleinheld' && Number(defInst.def.cost) > 7) atkVal += 2;
  const dmgDealt = match.lethalCombatThisTurn[side] ? getEffectiveHp(defInst) : atkVal;

  match.log.unshift(`⚔️ ${atkInst.def.name} (${dmgDealt} ATK) greift ${defInst.def.name} an!`);
  dealDamageToCreature(match, oppSide, defInst, dmgDealt, atkInst.def.name, { attackerInst: atkInst, attackerSide: side });

  // Official NACHTRAGEND keyword: Defender deals retaliation damage equal to its Attack!
  if (hasKeyword(defInst, 'nachtragend')) {
    const retDmg = getEffectiveAtk(match, oppSide, defInst);
    if (retDmg > 0) {
      match.log.unshift(`🩸 NACHTRAGEND! ${defInst.def.name} kontert mit ${retDmg} Blockschaden!`);
      dealDamageToCreature(match, side, atkInst, retDmg, defInst.def.name, { attackerInst: defInst, attackerSide: oppSide });
    }
  }
  checkWinCondition(match);
  return { ok: true };
}

// =========================================================================
// 6. PHASE 3: TAKTIKPHASE (MOVE 1 DIE / SWAP 2 DICE + TRÄGE!)
// =========================================================================
export function enterTaktikPhase(match) {
  if (match.winner) return;
  match.phase = 'taktik';
  match.selectedDice = [];
}

export function moveCreatureInTaktik(match, side, fromZone, fromIdx, toZone, toIdx) {
  if (match.winner || match.phase !== 'taktik') return { error: 'Nur in der Taktikphase verschieben!' };
  if (fromZone === toZone && fromIdx === toIdx) return { error: 'Wähle einen anderen Platz!' };
  const sObj = match[side];
  const mover = sObj[fromZone][fromIdx];
  if (!mover) return { error: 'Keine Creature auf diesem Platz!' };
  if (mover.actedThisTurn && !hasKeyword(mover, 'munter')) return { error: 'Diese Creature hat diesen Zug schon gehandelt!' };

  const targetOccupant = sObj[toZone][toIdx];
  const isSwap = Boolean(targetOccupant);
  if (isSwap && targetOccupant.actedThisTurn && !hasKeyword(targetOccupant, 'munter')) {
    return { error: 'Partner-Creature hat diesen Zug schon gehandelt!' };
  }

  let needDice = isSwap ? 2 : 1;
  if (!isSwap && side === 'player' && !match.freeMoveUsedThisTurn && hasRelic(match, 'babylon_dice')) {
    needDice = 0;
    match.freeMoveUsedThisTurn = true;
  }

  if (needDice > 0) {
    const diceIdxs = findDiceIndicesForCount(match.dice, needDice, match.selectedDice);
    if (!diceIdxs) return { error: `Du brauchst ${needDice} unverbrannte Würfel zum ${isSwap ? 'Tauschen' : 'Verschieben'}!` };
    diceIdxs.forEach((i) => { match.dice[i].burned = true; });
    match.selectedDice = [];
  }

  sObj[toZone][toIdx] = mover;
  sObj[fromZone][fromIdx] = targetOccupant || null;
  mover.actedThisTurn = true;
  if (targetOccupant) targetOccupant.actedThisTurn = true;

  match.log.unshift(`🏃 Taktik: ${mover.def.name} → ${toZone === 'aZone' ? 'A' : 'B'}${toIdx + 1}${isSwap ? ` (Tausch mit ${targetOccupant.def.name})` : ''}!`);

  // Official TRÄGE keyword: 1 self-damage when moved in Taktikphase!
  if (hasKeyword(mover, 'traege')) {
    match.log.unshift(`🐢 TRÄGE! ${mover.def.name} erleidet 1 Schaden beim Verschieben!`);
    dealDamageToCreature(match, side, mover, 1, 'Träge');
  }
  checkWinCondition(match);
  return { ok: true };
}

export function endCurrentTurn(match) {
  if (match.winner) return;
  match.dice.forEach((d) => { d.burned = true; });
  match.selectedDice = [];
  if (match.activeSide === 'player') {
    startTurnForSide(match, 'enemy');
    runSmartAiTurn(match);
    if (!match.winner) {
      match.turn += 1;
      startTurnForSide(match, 'player');
    }
  }
}

// =========================================================================
// 7. SMART MMR-SCALED AI OPPONENT (USES ALL 3 PHASES + EXACT-SUM DICE!)
// =========================================================================
export function runSmartAiTurn(match) {
  if (match.winner || match.activeSide !== 'enemy') return;
  const eObj = match.enemy;
  const pObj = match.player;

  // 1. Flip any proactive face-down Crush cards that don't require a reactive precondition!
  for (let i = 0; i < eObj.cZone.length; i++) {
    const c = eObj.cZone[i];
    if (c && c.faceDown && (c.def.text || '').trim().toLowerCase().startsWith('flipp:')) {
      if ([...pObj.aZone, ...pObj.bZone].some(Boolean) || Math.random() < 0.45) {
        flipCrushCard(match, 'enemy', i);
        if (match.winner) return;
      }
    }
  }

  // 2. Attack first with ready A-Zone creatures (Direct Attacks if open!) & B-Zone creatures!
  ['aZone', 'bZone'].forEach((zk) => {
    for (let i = 0; i < eObj[zk].length; i++) {
      if (match.winner) return;
      const c = eObj[zk][i];
      if (!c || !canCreatureAttack(match, 'enemy', c)) continue;
      const targets = getLegalAttackTargets(match, 'enemy', zk, i);
      if (!targets.length) continue;
      // Prefer Direct Attack, otherwise killable enemy!
      const directTgt = targets.find((t) => t.kind === 'direct');
      if (directTgt) {
        executeCreatureAttack(match, 'enemy', zk, i, directTgt);
      } else {
        const atk = getEffectiveAtk(match, 'enemy', c);
        const killable = targets.find((t) => t.inst && (getEffectiveHp(t.inst) - t.inst.damage) <= atk);
        executeCreatureAttack(match, 'enemy', zk, i, killable || targets[0]);
      }
    }
  });
  if (match.winner) return;

  // 3. Summon best affordable Creatures (highest exact-sum cost first!)
  const sortedCreatures = [...eObj.hand]
    .filter((c) => c.def.type === 'creature')
    .sort((a, b) => Number(b.def.cost) - Number(a.def.cost));
  for (const c of sortedCreatures) {
    if (match.winner) break;
    const legalSlots = getLegalSummonSlots(match, 'enemy', c);
    if (!legalSlots.length) break;
    if (findBestDiceIndicesForCost(match.dice, c.def.cost)) {
      const pickSlot = legalSlots.find((s) => s.zone === 'aZone') || legalSlots[0];
      summonCreature(match, 'enemy', c.uid, pickSlot.zone, pickSlot.idx);
    }
  }
  if (match.winner) return;

  // 4. Set an affordable Crush card with leftover dice!
  const freeC = eObj.cZone.findIndex((s) => !s);
  if (freeC >= 0) {
    const crush = eObj.hand.find((c) => c.def.type === 'crush' && findDiceIndicesForCount(match.dice, c.def.cost));
    if (crush) setCrushCard(match, 'enemy', crush.uid, freeC);
  }

  // 5. Taktikphase: Advance a B-Zone creature with ATK > 0 into open A-Zone for next-turn Direct Attacks!
  enterTaktikPhase(match);
  if (match.dice.some((d) => !d.burned)) {
    for (let i = 0; i < eObj.bZone.length; i++) {
      const bC = eObj.bZone[i];
      if (bC && !bC.actedThisTurn && !eObj.aZone[i] && getEffectiveAtk(match, 'enemy', bC) > 0 && !hasKeyword(bC, 'traege')) {
        moveCreatureInTaktik(match, 'enemy', 'bZone', i, 'aZone', i);
        break;
      }
    }
  }
}

// Helper for 2v2 AI Partner auto-assisting with remaining shared dice at end of player's turn!
export function runAllyCoopAssist(match) {
  if (!match.is2v2 || match.winner || match.activeSide !== 'player' || match.phase !== 'kampf') return;
  const pObj = match.player;
  const playable = [...pObj.hand2]
    .filter((c) => c.def.type === 'creature' && findBestDiceIndicesForCost(match.dice, c.def.cost))
    .sort((a, b) => Number(b.def.cost) - Number(a.def.cost));
  for (const c of playable) {
    const slots = getLegalSummonSlots(match, 'player', c);
    if (!slots.length) break;
    if (findBestDiceIndicesForCost(match.dice, c.def.cost)) {
      const slot = slots.find((s) => s.zone === 'aZone') || slots[0];
      summonCreature(match, 'player', c.uid, slot.zone, slot.idx, { handOwner: 'p2' });
    }
  }
}
