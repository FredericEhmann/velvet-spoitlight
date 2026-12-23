// Velvet & Spotlight — 🃏🔥 VELVET HEARTHSTONE 2v2 ENGINE & MMR-SCALED TACTICAL AI
// Authentic Hearthstone 2v2 Rules:
//   • Shared 50 Team Health + Shared Team Armor per 2v2 Duo!
//   • Shared 7-Minion Team Battlefield Board + Individual Hands, Mana Crystals (1->10) & 2-Mana Class Hero Powers!
//   • Full Keywords: Taunt, Charge, Rush, Divine Shield, Lifesteal, Poisonous, Windfury, Freeze, Battlecry & Deathrattle!
//   • MMR-Based Tactical AI (scales smoothly from Bronze casual play up to Legend exact-lethal & value-trade sequencing!)

import {
  VELVET_COIN_CARD,
  buildHearthstoneDeckForClass,
  getHeroPowerForClass,
  getHsCardTemplateById,
  getHsDeckClass,
  getKawaiiHeroClass,
  instantiateCard
} from '../data/hearthstone2v2Cards.js';
import {
  commitHearthstoneMatchTelemetry,
  createHearthstoneBalanceSnapshot,
  createHearthstoneMatchTracker,
  trackHsCardEvent,
  trackHsHeroPowerEvent,
  trackHsTokenSummon
} from './autoBalanceTelemetry.js';

export const HS_SHARED_MAX_HP = 60;
export const HS_MAX_BOARD = 12;
export const HS_MAX_HAND = Infinity; // Unlimited hand size!
export const HS_TEAM_NORMAL_MAX_MANA = 12;
export const HS_TEAM_RAMP_MAX_MANA = 16;

let minionSeq = 1;

export function getTeamSeatIds(teamId, game = null) {
  if (game?.seats) {
    const dynamicIds = Object.keys(game.seats).filter((sid) => game.seats[sid]?.team === teamId);
    if (dynamicIds.length) return dynamicIds;
  }
  return teamId === 'blue' ? ['p1', 'p2'] : ['e1', 'e2'];
}

function syncTeamManaToSeats(game, teamId) {
  const team = game?.teams?.[teamId];
  if (!team) return;
  getTeamSeatIds(teamId, game).forEach((sid) => {
    const s = game.seats?.[sid];
    if (s) {
      s.mana = team.mana;
      s.maxMana = team.maxMana;
    }
  });
}

function modifyTeamMana(game, teamId, { deltaMana = 0, deltaMaxMana = 0, maxCap = HS_TEAM_RAMP_MAX_MANA } = {}) {
  const team = game?.teams?.[teamId];
  if (!team) return;
  if (deltaMaxMana) {
    team.maxMana = Math.max(0, Math.min(maxCap, (team.maxMana || 0) + deltaMaxMana));
  }
  if (deltaMana) {
    team.mana = Math.max(0, Math.min(maxCap, (team.mana || 0) + deltaMana));
  }
  syncTeamManaToSeats(game, teamId);
}

export function createHearthstone2v2Match({
  p1HeroId = 'dark_druid',
  p2HeroId = 'priest',
  e1HeroId = 'dark_knight',
  e2HeroId = 'elemental_mage',
  p1Name = 'Freder',
  p2Name = 'GraxDRE',
  e1Name = 'Shadow Rival 1',
  e2Name = 'Shadow Rival 2',
  p2IsHuman = false,
  teamSize = 2,
  allyNames = [],
  extraEnemyNames = [],
  mmr = 1000
} = {}) {
  const safeTeamSize = Math.max(2, Math.min(6, Math.round(Number(teamSize) || 2)));
  const scaledMaxHp = Math.round(HS_SHARED_MAX_HP * (safeTeamSize / 2));
  // Freeze live auto-rebalance snapshot at NEW MATCH start so balance NEVER changes mid-match!
  const balanceSnapshot = createHearthstoneBalanceSnapshot();

  const makeSeat = (id, team, heroId, name, isHuman) => {
    const cls = getHsDeckClass(heroId);
    return {
      id,
      team,
      name,
      heroId: cls.id,
      heroVisualId: cls.visualId || cls.id,
      heroName: cls.name,
      heroIcon: cls.icon,
      heroColor: cls.badgeCol || cls.accent,
      heroPower: getHeroPowerForClass(cls.id, balanceSnapshot),
      isHuman,
      deck: buildHearthstoneDeckForClass(cls.id, id, balanceSnapshot),
      hand: [],
      mana: 0,
      maxMana: 0,
      heroPowerUsed: false,
      cardsPlayed: 0,
      dmgDealt: 0
    };
  };

  const extraHeroPool = ['druid', 'paladin', 'shadow_priest', 'necromancer', 'knight', 'demonhunter', 'dragonwhisperer', 'beastmaster'];
  const seats = {
    p1: makeSeat('p1', 'blue', p1HeroId, p1Name, true),
    p2: makeSeat('p2', 'blue', p2HeroId, p2Name, p2IsHuman),
    e1: makeSeat('e1', 'red',  e1HeroId, e1Name, false),
    e2: makeSeat('e2', 'red',  e2HeroId, e2Name, false)
  };
  for (let i = 2; i < safeTeamSize; i++) {
    const pHero = extraHeroPool[(i * 2) % extraHeroPool.length];
    const eHero = extraHeroPool[(i * 2 + 1) % extraHeroPool.length];
    const pExtraName = allyNames[i - 2] || `Party Ally ${i + 1}`;
    const eExtraName = extraEnemyNames[i - 2] || `Shadow Rival ${i + 1}`;
    seats[`p${i + 1}`] = makeSeat(`p${i + 1}`, 'blue', pHero, pExtraName, false);
    seats[`e${i + 1}`] = makeSeat(`e${i + 1}`, 'red',  eHero, eExtraName, false);
  }

  const game = {
    turnNum: 1,
    teamSize: safeTeamSize,
    turnTeam: 'blue', // 'blue' | 'red' (Simultaneous Multi-Player Team Turns!)
    activeSeatId: 'p1', // Last acting seat on the active team
    phase: 'playing', // 'playing' | 'victory' | 'defeat'
    winnerTeam: null,
    mmr,
    balanceSnapshot,
    telemetry: null,
    balanceReport: null,
    teams: {
      blue: { id: 'blue', hp: scaledMaxHp, maxHp: scaledMaxHp, armor: 0, mana: 0, maxMana: 0, board: [], fatigue: 0 },
      red:  { id: 'red',  hp: scaledMaxHp, maxHp: scaledMaxHp, armor: 0, mana: 0, maxMana: 0, board: [], fatigue: 0 }
    },
    seats,
    log: [],
    pendingEvents: [] // Consumed by UI for floating damage numbers, animations & SFX!
  };
  game.telemetry = createHearthstoneMatchTracker(game);
  // Register every card in every seat's starting deck (for versioned in-deck WR telemetry!)
  Object.values(game.seats).forEach((seat) => {
    (seat.deck || []).forEach((c) => trackHsCardEvent(game, seat, c, 'in_deck'));
  });

  // Opening hands: 4 cards each + Red seat 2 gets a 0-Mana Velvet Coin for fair going-second tempo!
  Object.keys(game.seats).forEach((sid) => {
    for (let i = 0; i < 4; i++) drawCard(game, sid, { silent: true });
  });
  const coinCard = instantiateCard(VELVET_COIN_CARD, 'e2', '#fde047', balanceSnapshot);
  game.seats.e2.hand.push(coinCard);
  trackHsCardEvent(game, game.seats.e2, coinCard, 'in_deck');
  trackHsCardEvent(game, game.seats.e2, coinCard, 'drawn');

  // Start Simultaneous Blue Team Turn 1 (All party seats draw & share Team Mana!)
  beginTeamTurn(game, 'blue');
  const fmtLabel = `${safeTeamSize}v${safeTeamSize}`;
  pushLog(game, `⚔️ ${fmtLabel} Simultaneous Battle Begins! ${game.seats.p1.heroName} & ${game.seats.p2.heroName}${safeTeamSize > 2 ? ` +${safeTeamSize - 2} Allies` : ''} vs ${game.seats.e1.heroName} & ${game.seats.e2.heroName}${safeTeamSize > 2 ? ` +${safeTeamSize - 2} Rivals` : ''} (${mmr} MMR)!`);
  return game;
}

export function getEnemyTeamId(teamId) {
  return teamId === 'blue' ? 'red' : 'blue';
}

function emit(game, ev) {
  game.pendingEvents.push({ id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, ...ev });
}

function pushLog(game, msg) {
  game.log.unshift(msg);
  if (game.log.length > 26) game.log.length = 26;
}

export function drainMatchEvents(game) {
  const out = game.pendingEvents.splice(0, game.pendingEvents.length);
  return out;
}

export function drawCard(game, seatId, { silent = false } = {}) {
  const seat = game.seats[seatId];
  const team = game.teams[seat.team];
  if (!seat) return null;
  if (seat.deck.length === 0) {
    team.fatigue += 1;
    dealTeamFaceDamage(game, seat.team, team.fatigue, { sourceLabel: 'Fatigue' });
    if (!silent) pushLog(game, `💀 ${seat.name} takes ${team.fatigue} Fatigue damage!`);
    return null;
  }
  const card = seat.deck.pop();
  seat.hand.push(card);
  trackHsCardEvent(game, seat, card, 'drawn');
  if (!silent) emit(game, { kind: 'draw', seatId, cardName: card.name });
  return card;
}

export function spawnMinion(game, teamId, ownerSeatId, spec) {
  const team = game.teams[teamId];
  if (!team || team.board.length >= HS_MAX_BOARD) return null;
  const maxHp = Math.max(1, Number(spec.hp) || 1);
  const atk = Math.max(0, Number(spec.atk) || 1);
  const canRush = Boolean(spec.rush);
  const canCharge = Boolean(spec.charge);
  const maxAtks = spec.windfury ? 2 : 1;
  const m = {
    uid: `hsm_${minionSeq++}`,
    team: teamId,
    ownerSeat: ownerSeatId,
    name: spec.name || 'Chibi Minion',
    icon: spec.icon || '⭐',
    classAccent: spec.classAccent || (teamId === 'blue' ? '#38bdf8' : '#fb7185'),
    atk,
    baseAtk: atk,
    hp: maxHp,
    maxHp,
    taunt: Boolean(spec.taunt),
    charge: canCharge,
    rush: canRush,
    divineShield: Boolean(spec.divineShield),
    lifesteal: Boolean(spec.lifesteal),
    poisonous: Boolean(spec.poisonous),
    windfury: Boolean(spec.windfury),
    deathrattle: spec.deathrattle || null,
    frozen: false,
    justPlayed: true,
    rushOnlyMinions: canRush && !canCharge,
    attacksLeft: (canCharge || canRush) ? maxAtks : 0
  };
  team.board.push(m);
  // Track summoned tokens separately from collectible minion cards!
  if (!spec.uid) {
    trackHsTokenSummon(game, teamId, spec);
  }
  emit(game, { kind: 'summon', team: teamId, minionUid: m.uid, name: m.name, icon: m.icon });
  return m;
}

export function healTeam(game, teamId, amount) {
  if (amount <= 0) return 0;
  const team = game.teams[teamId];
  const before = team.hp;
  team.hp = Math.min(team.maxHp, team.hp + Math.round(amount));
  const healed = team.hp - before;
  if (healed > 0) {
    emit(game, { kind: 'heal_face', team: teamId, amount: healed });
  }
  return healed;
}

export function addTeamArmor(game, teamId, amount) {
  if (amount <= 0) return 0;
  const team = game.teams[teamId];
  const gain = Math.round(amount);
  team.armor += gain;
  emit(game, { kind: 'armor_face', team: teamId, amount: gain });
  return gain;
}

export function dealTeamFaceDamage(game, targetTeamId, amount, { attackerSeatId = null, lifestealTeam = null } = {}) {
  const dmg = Math.max(0, Math.round(amount));
  if (dmg <= 0) return 0;
  const team = game.teams[targetTeamId];
  let rem = dmg;
  if (team.armor > 0) {
    const absorb = Math.min(team.armor, rem);
    team.armor -= absorb;
    rem -= absorb;
  }
  team.hp = Math.max(0, team.hp - rem);
  if (attackerSeatId && game.seats[attackerSeatId]) {
    game.seats[attackerSeatId].dmgDealt += dmg;
  }
  emit(game, { kind: 'dmg_face', team: targetTeamId, amount: dmg });
  if (lifestealTeam) healTeam(game, lifestealTeam, dmg);
  checkMatchOver(game);
  return dmg;
}

export function damageMinion(game, minion, amount, { poisonous = false, lifestealTeam = null, attackerSeatId = null } = {}) {
  if (!minion || minion.hp <= 0 || amount <= 0) return 0;
  if (minion.divineShield) {
    minion.divineShield = false;
    emit(game, { kind: 'shield_pop', team: minion.team, minionUid: minion.uid });
    return 0;
  }
  const dmg = Math.round(amount);
  minion.hp -= dmg;
  if (poisonous && dmg > 0) {
    minion.hp = 0;
    emit(game, { kind: 'poison_kill', team: minion.team, minionUid: minion.uid });
  }
  if (attackerSeatId && game.seats[attackerSeatId]) {
    game.seats[attackerSeatId].dmgDealt += dmg;
  }
  emit(game, { kind: 'dmg_minion', team: minion.team, minionUid: minion.uid, amount: dmg });
  if (lifestealTeam) healTeam(game, lifestealTeam, dmg);
  return dmg;
}

export function cleanupDeadMinions(game) {
  let anyDied = false;
  ['blue', 'red'].forEach((tid) => {
    const team = game.teams[tid];
    const dead = team.board.filter((m) => m.hp <= 0);
    if (!dead.length) return;
    anyDied = true;
    team.board = team.board.filter((m) => m.hp > 0);
    dead.forEach((d) => {
      emit(game, { kind: 'minion_die', team: tid, minionUid: d.uid, name: d.name });
      if (d.deathrattle) resolveDeathrattle(game, d);
    });
  });
  checkMatchOver(game);
  return anyDied;
}

function resolveDeathrattle(game, minion) {
  const dr = minion.deathrattle;
  const enemyTid = getEnemyTeamId(minion.team);
  if (dr.kind === 'dmg_random') {
    const targets = [...game.teams[enemyTid].board, 'face'];
    const pick = targets[Math.floor(Math.random() * targets.length)];
    if (pick === 'face') dealTeamFaceDamage(game, enemyTid, dr.dmg, { attackerSeatId: minion.ownerSeat });
    else damageMinion(game, pick, dr.dmg, { attackerSeatId: minion.ownerSeat });
    pushLog(game, `💀 ${minion.name} Deathrattle deals ${dr.dmg} dmg!`);
  } else if (dr.kind === 'aoe_enemy') {
    game.teams[enemyTid].board.forEach((m) => damageMinion(game, m, dr.dmg, { attackerSeatId: minion.ownerSeat }));
    pushLog(game, `🍄 ${minion.name} bursts for ${dr.dmg} AoE dmg!`);
  } else if (dr.kind === 'armor_up') {
    addTeamArmor(game, minion.team, dr.armor || 4);
    pushLog(game, `🛡️ ${minion.name} Deathrattle grants +${dr.armor} Team Armor!`);
  } else if (dr.kind === 'heal_team') {
    healTeam(game, minion.team, dr.heal || 6);
    pushLog(game, `💚 ${minion.name} Deathrattle restores +${dr.heal} Team HP!`);
  } else if (dr.kind === 'summon' && dr.token) {
    spawnMinion(game, minion.team, minion.ownerSeat, dr.token);
  } else if (dr.kind === 'summon2' && dr.token) {
    spawnMinion(game, minion.team, minion.ownerSeat, dr.token);
    spawnMinion(game, minion.team, minion.ownerSeat, dr.token);
  }
}

export function checkMatchOver(game) {
  if (game.phase !== 'playing') return game.winnerTeam;
  if (game.teams.red.hp <= 0) {
    game.phase = 'victory';
    game.winnerTeam = 'blue';
    game.balanceReport = commitHearthstoneMatchTelemetry(game, true, {
      getCardTemplate: getHsCardTemplateById,
      getHeroPowerDef: (hid) => getHeroPowerForClass(hid),
      getHeroClass: getHsDeckClass
    });
    emit(game, { kind: 'game_over', winner: 'blue' });
    pushLog(game, '🏆 VICTORY! Your 2v2 Squad shattered the Evil Duo!');
    return 'blue';
  }
  if (game.teams.blue.hp <= 0) {
    game.phase = 'defeat';
    game.winnerTeam = 'red';
    game.balanceReport = commitHearthstoneMatchTelemetry(game, false, {
      getCardTemplate: getHsCardTemplateById,
      getHeroPowerDef: (hid) => getHeroPowerForClass(hid),
      getHeroClass: getHsDeckClass
    });
    emit(game, { kind: 'game_over', winner: 'red' });
    pushLog(game, '💔 DEFEAT! Your Shared Team Health hit 0.');
    return 'red';
  }
  return null;
}

// =========================================================================
// SIMULTANEOUS TEAM TURN LIFECYCLE (Blue Team [P1+P2] <-> Red Team [E1+E2]!)
// =========================================================================
export function beginTeamTurn(game, teamId) {
  if (game.phase !== 'playing') return;
  game.turnTeam = teamId;
  const seatIds = getTeamSeatIds(teamId, game);
  game.activeSeatId = seatIds[0];
  const team = game.teams[teamId];

  // Shared Multi-Player Team Mana scales cleanly with party size (2v2: +2 up to 12; 3v3/4v4+: fair extra tempo!)
  const extraSeats = Math.max(0, (game.teamSize || 2) - 2);
  const normalCap = Math.min(HS_TEAM_RAMP_MAX_MANA, HS_TEAM_NORMAL_MAX_MANA + extraSeats * 2);
  const gainPerTurn = 2 + extraSeats;
  if (team.maxMana < normalCap) {
    team.maxMana = Math.min(normalCap, team.maxMana + gainPerTurn);
  }
  team.mana = team.maxMana;
  syncTeamManaToSeats(game, teamId);

  // Refresh ALL friendly board minions at the start of the team's turn!
  team.board.forEach((m) => {
    m.justPlayed = false;
    m.rushOnlyMinions = false;
    if (m.frozen) {
      m.frozen = false;
      m.attacksLeft = 0;
    } else {
      m.attacksLeft = m.windfury ? 2 : 1;
    }
  });

  // Reset BOTH teammates' Hero Powers & Draw 1 Card for BOTH teammates simultaneously!
  seatIds.forEach((sid) => {
    const s = game.seats[sid];
    if (!s) return;
    s.heroPowerUsed = false;
    drawCard(game, sid);
  });

  emit(game, { kind: 'turn_start', seatId: seatIds[0], team: teamId, mana: team.mana });
}

export function endTeamTurn(game) {
  if (game.phase !== 'playing') return null;
  // Record affordable cards left unplayed at turn end (underused signal!)
  const endingSeats = getTeamSeatIds(game.turnTeam, game);
  endingSeats.forEach((sid) => {
    const s = game.seats[sid];
    if (!s) return;
    (s.hand || []).forEach((c) => {
      if (canPlayCard(game, sid, c)) {
        trackHsCardEvent(game, s, c, 'unplayed');
      }
    });
  });
  const nextTeam = getEnemyTeamId(game.turnTeam);
  if (nextTeam === 'blue') game.turnNum += 1;
  beginTeamTurn(game, nextTeam);
  return nextTeam;
}

// Legacy compatibility aliases
export function beginSeatPhase(game, seatId) {
  const teamId = game?.seats?.[seatId]?.team || 'blue';
  beginTeamTurn(game, teamId);
}

export function advanceToNextSeat(game) {
  const nextTeam = endTeamTurn(game);
  return nextTeam === 'blue' ? 'p1' : 'e1';
}

// =========================================================================
// VALID TARGETING & COMBAT RULES (Taunt, Rush, Charge, Spells, Hero Powers!)
// =========================================================================
export function getValidAttackTargets(game, attacker) {
  if (!attacker || attacker.hp <= 0 || attacker.attacksLeft <= 0 || attacker.frozen || attacker.atk <= 0) {
    return [];
  }
  const enemyTid = getEnemyTeamId(attacker.team);
  const enemyBoard = game.teams[enemyTid].board.filter((m) => m.hp > 0);
  const taunts = enemyBoard.filter((m) => m.taunt);
  if (taunts.length > 0) {
    return taunts.map((m) => ({ kind: 'minion', uid: m.uid }));
  }
  const list = enemyBoard.map((m) => ({ kind: 'minion', uid: m.uid }));
  if (!attacker.rushOnlyMinions) {
    list.push({ kind: 'face', team: enemyTid });
  }
  return list;
}

export function canAttackTarget(game, attacker, target) {
  const valid = getValidAttackTargets(game, attacker);
  return valid.some((v) =>
    v.kind === target.kind &&
    (v.kind === 'face' ? v.team === target.team : v.uid === target.uid)
  );
}

export function executeMinionAttack(game, attackerUid, target) {
  if (game.phase !== 'playing') return false;
  const myTeam = game.teams[game.turnTeam];
  const attacker = myTeam?.board.find((m) => m.uid === attackerUid);
  if (!attacker || !canAttackTarget(game, attacker, target)) return false;

  attacker.attacksLeft = Math.max(0, attacker.attacksLeft - 1);
  const enemyTid = getEnemyTeamId(attacker.team);

  if (target.kind === 'face') {
    emit(game, { kind: 'attack_lunge', attackerUid: attacker.uid, targetKind: 'face', targetTeam: enemyTid });
    dealTeamFaceDamage(game, enemyTid, attacker.atk, {
      attackerSeatId: attacker.ownerSeat,
      lifestealTeam: attacker.lifesteal ? attacker.team : null
    });
    pushLog(game, `⚔️ ${attacker.icon} ${attacker.name} hits ${enemyTid === 'red' ? 'Evil Squad' : 'Blue Squad'} Face for ${attacker.atk}!`);
  } else {
    const defender = game.teams[enemyTid].board.find((m) => m.uid === target.uid);
    if (!defender) return false;
    emit(game, { kind: 'attack_lunge', attackerUid: attacker.uid, targetKind: 'minion', targetUid: defender.uid });
    damageMinion(game, defender, attacker.atk, {
      poisonous: attacker.poisonous,
      lifestealTeam: attacker.lifesteal ? attacker.team : null,
      attackerSeatId: attacker.ownerSeat
    });
    if (defender.atk > 0) {
      damageMinion(game, attacker, defender.atk, {
        poisonous: defender.poisonous,
        lifestealTeam: defender.lifesteal ? defender.team : null,
        attackerSeatId: defender.ownerSeat
      });
    }
    pushLog(game, `⚔️ ${attacker.icon} ${attacker.name} (${attacker.atk}) clashes with ${defender.icon} ${defender.name} (${defender.atk})!`);
    cleanupDeadMinions(game);
  }
  return true;
}

export function cardNeedsTarget(card, game, seatId) {
  if (!card || card.kind !== 'spell') return null;
  if (!card.target || card.target === 'none') return null;
  const seat = game.seats[seatId];
  const enemyTid = getEnemyTeamId(seat.team);
  if (card.target === 'ally_minion') {
    return game.teams[seat.team].board.length > 0 ? 'ally_minion' : null;
  }
  if (card.target === 'enemy_minion') {
    return game.teams[enemyTid].board.length > 0 ? 'enemy_minion' : null;
  }
  if (card.target === 'enemy_any') {
    // When enemy board is empty, Enemy Face is the only target — fire immediately on click!
    return game.teams[enemyTid].board.length > 0 ? 'enemy_any' : null;
  }
  return card.target;
}

export function getHsShortTermRampGain(card) {
  if (!card) return 0;
  return Number(card.fx?.gainManaNow || 0) + Number(card.battlecry?.gainManaNow || 0);
}

export function sortHsSeatHand(game, seatId) {
  const seat = game?.seats?.[seatId];
  if (!seat || !Array.isArray(seat.hand) || seat.hand.length < 2) return seat?.hand || [];
  const team = game.teams[seat.team];
  const isMyTurn = game.turnTeam === seat.team;

  const canPlayNowOrAfford = (c) => {
    if (isMyTurn) return canPlayCard(game, seatId, c);
    // Keep hand steadily ordered by current mana affordability while opponent acts
    if (team.mana < c.cost) return false;
    if (c.kind === 'minion' && team.board.length >= HS_MAX_BOARD) return false;
    return true;
  };

  const getRank = (c) => {
    const playable = canPlayNowOrAfford(c);
    const cost = Number(c.cost || 0);
    const shortRamp = getHsShortTermRampGain(c);
    if (isPureTempManaCard(c)) {
      return { bucket: 3, prio: 0, cost };
    }
    if (playable && shortRamp > 0) {
      return { bucket: 1, prio: shortRamp - cost, cost };
    }
    if (playable) {
      const tie = (c.fx?.rampMana || c.battlecry?.rampMana ? 3 : 0) + (c.kind === 'minion' ? 2 : 1);
      return { bucket: 2, prio: tie, cost };
    }
    const tie = c.kind === 'minion' ? 2 : 1;
    return { bucket: 3, prio: tie, cost };
  };

  seat.hand.sort((a, b) => {
    const ra = getRank(a);
    const rb = getRank(b);
    if (ra.bucket !== rb.bucket) return ra.bucket - rb.bucket;
    if (ra.bucket === 1) {
      if (rb.prio !== ra.prio) return rb.prio - ra.prio;
      if (ra.cost !== rb.cost) return ra.cost - rb.cost;
    } else {
      if (rb.cost !== ra.cost) return rb.cost - ra.cost;
      if (rb.prio !== ra.prio) return rb.prio - ra.prio;
    }
    const nm = String(a.name || '').localeCompare(String(b.name || ''));
    if (nm !== 0) return nm;
    return String(a.uid || '').localeCompare(String(b.uid || ''));
  });
  return seat.hand;
}

export function isPureTempManaCard(card) {
  if (!card || card.kind !== 'spell') return false;
  const fx = card.fx || {};
  if (!(fx.gainManaNow > 0)) return false;
  const hasOtherEffect = Boolean(
    fx.draw ||
    fx.dmg ||
    fx.aoeEnemy ||
    fx.aoeDmg ||
    fx.healTeam ||
    fx.healAllies ||
    fx.armor ||
    fx.stealArmor ||
    fx.rampMana ||
    fx.summonCount ||
    fx.buffAll ||
    fx.buffAtk ||
    fx.buffHp ||
    fx.destroy ||
    fx.freeze
  );
  return !hasOtherEffect;
}

// Find the minimum pure temporary-mana cards (like Velvet Coin) needed to pay `neededCost`.
// Returns { ok: true, autoCards: [] } if current team.mana ALREADY covers neededCost (never wastes coins/rituals!).
export function findAutoTempManaPlan(game, seatId, neededCost, { excludeCardUid = null } = {}) {
  const seat = game?.seats?.[seatId];
  if (!seat) return { ok: false, autoCards: [] };
  const team = game.teams[seat.team];
  if (!team) return { ok: false, autoCards: [] };
  const costNum = Math.max(0, Number(neededCost) || 0);
  if (team.mana >= costNum) return { ok: true, autoCards: [] };

  const candidateSeatIds = seat.isHuman
    ? getTeamSeatIds(seat.team, game).filter((sid) => game.seats[sid]?.isHuman)
    : [seatId];

  const bursts = [];
  candidateSeatIds.forEach((sid) => {
    const s = game.seats[sid];
    (s?.hand || []).forEach((c) => {
      if (!c || c.uid === excludeCardUid || !isPureTempManaCard(c)) return;
      const net = (c.fx?.gainManaNow || 0) - (c.cost || 0);
      if (net > 0) bursts.push({ seatId: sid, card: c, net });
    });
  });
  // Spend smallest bursts first so we only pop what's strictly necessary!
  bursts.sort((a, b) => a.net - b.net || (a.card.cost || 0) - (b.card.cost || 0));

  let simMana = team.mana;
  const picked = [];
  for (const b of bursts) {
    if (simMana >= costNum) break;
    if (simMana >= (b.card.cost || 0)) {
      simMana = Math.min(HS_TEAM_RAMP_MAX_MANA, simMana - (b.card.cost || 0) + (b.card.fx?.gainManaNow || 0));
      picked.push({ seatId: b.seatId, cardUid: b.card.uid, cardName: b.card.name, icon: b.card.icon || '🪙' });
    }
  }
  return { ok: simMana >= costNum, autoCards: simMana >= costNum ? picked : [] };
}

function executeAutoTempManaCards(game, autoCards, forLabel = '') {
  if (!Array.isArray(autoCards) || !autoCards.length) return;
  for (const ac of autoCards) {
    const rSeat = game.seats[ac.seatId];
    if (!rSeat) continue;
    const rIdx = rSeat.hand.findIndex((c) => c.uid === ac.cardUid);
    if (rIdx < 0) continue;
    const rCard = rSeat.hand[rIdx];
    rSeat.hand.splice(rIdx, 1);
    rSeat.cardsPlayed += 1;
    trackHsCardEvent(game, rSeat, rCard, 'played');
    const netDelta = (rCard.fx?.gainManaNow || 0) - (rCard.cost || 0);
    modifyTeamMana(game, rSeat.team, { deltaMana: netDelta });
    emit(game, {
      kind: 'auto_ritual',
      seatId: ac.seatId,
      team: rSeat.team,
      cardName: rCard.name,
      icon: rCard.icon || '🪙',
      forCardName: forLabel
    });
    pushLog(game, `🪙 Auto-cast ${rCard.icon || '🪙'} ${rCard.name} (+${rCard.fx?.gainManaNow || 1}💎) to pay for ${forLabel}!`);
  }
}

function canPlayCardRaw(game, seatId, card) {
  if (game.phase !== 'playing' || !card) return false;
  const seat = game.seats[seatId];
  if (!seat || game.turnTeam !== seat.team) return false;
  const team = game.teams[seat.team];
  if (!findAutoTempManaPlan(game, seatId, card.cost, { excludeCardUid: card.uid }).ok) return false;
  if (card.kind === 'minion' && team.board.length >= HS_MAX_BOARD) return false;
  if (card.kind === 'spell' && card.target === 'enemy_minion') {
    const enemyTid = getEnemyTeamId(seat.team);
    if (game.teams[enemyTid].board.length === 0) return false;
  }
  if (card.kind === 'spell' && card.target === 'ally_minion') {
    if (team.board.length === 0) return false;
  }
  return true;
}

// Pure temporary-mana bursts (like Velvet Coin) NEVER display as playable cards —
// instead, they automatically autoplay ONLY when needed to pay for another card or Hero Power!
export function canPlayCard(game, seatId, card) {
  if (!card || isPureTempManaCard(card)) return false;
  return canPlayCardRaw(game, seatId, card);
}

// Smart auto-target helper (used when suggesting an AI Ally card to play right now!)
export function chooseSmartTargetForHsCard(game, seatId, card) {
  if (!game || !card) return null;
  const seat = game.seats?.[seatId];
  if (!seat) return null;
  const myTeam = game.teams[seat.team];
  const enemyTid = getEnemyTeamId(seat.team);
  const enemyTeam = game.teams[enemyTid];
  if (card.target === 'ally_minion' && myTeam.board.length) {
    const best = [...myTeam.board].sort((a, b) => (b.atk + b.hp) - (a.atk + a.hp))[0];
    return { kind: 'ally_minion', uid: best.uid };
  }
  if (card.target === 'enemy_minion' && enemyTeam.board.length) {
    const best = [...enemyTeam.board].sort((a, b) => (b.atk * 1.4 + b.hp) - (a.atk * 1.4 + a.hp))[0];
    return { kind: 'enemy_minion', uid: best.uid };
  }
  if (card.target === 'enemy_any') {
    const dmg = card.fx?.dmg || 3;
    if (enemyTeam.hp + enemyTeam.armor <= dmg) return { kind: 'face' };
    const killable = enemyTeam.board
      .filter((m) => !m.divineShield && m.hp <= dmg)
      .sort((a, b) => b.atk - a.atk);
    if (killable.length) return { kind: 'enemy_minion', uid: killable[0].uid };
    return { kind: 'face' };
  }
  return null;
}

export function playCardFromHand(game, seatId, cardUid, target = null) {
  const seat = game.seats[seatId];
  if (!seat) return false;
  const idx = seat.hand.findIndex((c) => c.uid === cardUid);
  if (idx < 0) return false;
  const card = seat.hand[idx];
  if (!canPlayCard(game, seatId, card)) return false;

  const autoPlan = findAutoTempManaPlan(game, seatId, card.cost, { excludeCardUid: card.uid });
  if (!autoPlan.ok) return false;
  if (autoPlan.autoCards.length > 0) {
    executeAutoTempManaCards(game, autoPlan.autoCards, `${card.icon || '🃏'} ${card.name}`);
  }

  const curIdx = seat.hand.findIndex((c) => c.uid === cardUid);
  if (curIdx < 0) return false;
  game.activeSeatId = seatId;
  modifyTeamMana(game, seat.team, { deltaMana: -card.cost });
  seat.cardsPlayed += 1;
  seat.hand.splice(curIdx, 1);

  const myTeam = game.teams[seat.team];
  const enemyTid = getEnemyTeamId(seat.team);
  const enemyTeam = game.teams[enemyTid];
  const beforeDmgDealt = seat.dmgDealt || 0;
  const beforeTeamHp = myTeam.hp || 0;
  // Credit the play immediately so lethal finishing cards are ALWAYS counted before checkMatchOver commits!
  trackHsCardEvent(game, seat, card, 'played');

  emit(game, { kind: 'card_play', seatId, team: seat.team, cardName: card.name, icon: card.icon, cardKind: card.kind });

  if (card.kind === 'minion') {
    const spawned = spawnMinion(game, seat.team, seatId, card);
    pushLog(game, `🃏 ${seat.name} summoned ${card.icon} ${card.name} (${card.atk}/${card.hp})!`);
    if (spawned && card.battlecry) {
      resolveBattlecry(game, seat, card.battlecry, spawned);
      cleanupDeadMinions(game);
    }
    if (!game._telemetryCommitted) {
      trackHsCardEvent(game, seat, card, 'impact', {
        dmg: Math.max(0, (seat.dmgDealt || 0) - beforeDmgDealt),
        heal: Math.max(0, (myTeam.hp || 0) - beforeTeamHp)
      });
    }
    return true;
  }

  // Resolve Spell FX!
  const fx = card.fx || {};
  pushLog(game, `✨ ${seat.name} cast ${card.icon} ${card.name}!`);

  if (fx.selfDmg) dealTeamFaceDamage(game, seat.team, fx.selfDmg);
  if (fx.gainManaNow) modifyTeamMana(game, seat.team, { deltaMana: fx.gainManaNow });
  if (fx.rampMana) {
    const before = myTeam.maxMana;
    modifyTeamMana(game, seat.team, { deltaMaxMana: fx.rampMana });
    if (myTeam.maxMana > before) {
      pushLog(game, `🌱 ${seat.name} RAMPS Shared Team Mana to ${myTeam.maxMana} Max Crystals!`);
    }
  }
  if (fx.armor) addTeamArmor(game, seat.team, fx.armor);
  if (fx.stealArmor && enemyTeam.armor > 0) {
    const stolen = Math.min(enemyTeam.armor, fx.stealArmor);
    enemyTeam.armor -= stolen;
    addTeamArmor(game, seat.team, stolen);
  }
  if (fx.healTeam) healTeam(game, seat.team, fx.healTeam);
  if (fx.healAllies) {
    myTeam.board.forEach((m) => { m.hp = Math.min(m.maxHp, m.hp + fx.healAllies); });
  }
  if (fx.draw) {
    for (let i = 0; i < fx.draw; i++) drawCard(game, seatId);
  }
  if (fx.discountHand && seat.hand.length) {
    const discAmt = Math.max(1, Number(fx.discountHand) || 1);
    const candidates = seat.hand.filter((c) => (c.cost || 0) > 0);
    candidates.slice(0, 2).forEach((c) => {
      c.cost = Math.max(0, (c.cost || 0) - discAmt);
    });
    if (candidates.length) pushLog(game, `🌊 ${seat.name} discounts hand by (${discAmt})!`);
  }
  if (fx.addRandomClassCard) {
    const bonusPool = [
      { id: 'hs_ld_bonus_1', name: 'Emerald Dream Sprout', kind: 'minion', cost: 2, atk: 3, hp: 3, icon: '🌿', rush: true, desc: 'Discovered 3/3 Rush Dream Sprout!' },
      { id: 'hs_ld_bonus_2', name: 'Starfire Swipe', kind: 'spell', cost: 3, icon: '🌠', target: 'enemy_any', fx: { dmg: 4, draw: 1 }, desc: 'Discovered Starfire: Deal 4 dmg & Draw 1!' },
      { id: 'hs_ld_bonus_3', name: 'Dreamgrove Guardian', kind: 'minion', cost: 4, atk: 4, hp: 6, icon: '🦌', taunt: true, lifesteal: true, desc: 'Discovered 4/6 Taunt Lifesteal Guardian!' }
    ];
    for (let i = 0; i < fx.addRandomClassCard; i++) {
      const tpl = bonusPool[Math.floor(Math.random() * bonusPool.length)];
      seat.hand.push(instantiateCard(tpl, seatId, seat.heroColor || '#22c55e', game.balanceSnapshot));
    }
    pushLog(game, `🪶 ${seat.name} Discovers a bonus Druid card!`);
  }
  if (fx.summonCount && fx.token) {
    for (let i = 0; i < fx.summonCount; i++) spawnMinion(game, seat.team, seatId, fx.token);
  }
  if (fx.buffAllAtk || fx.buffAllHp) {
    myTeam.board.forEach((m) => {
      m.atk += fx.buffAllAtk || 0;
      m.hp += fx.buffAllHp || 0;
      m.maxHp += fx.buffAllHp || 0;
      emit(game, { kind: 'buff_minion', team: m.team, minionUid: m.uid });
    });
  }
  if (fx.grantRushAll) {
    myTeam.board.forEach((m) => {
      m.rush = true;
      if (m.justPlayed && m.attacksLeft === 0) {
        m.rushOnlyMinions = true;
        m.attacksLeft = 1;
      }
      emit(game, { kind: 'buff_minion', team: m.team, minionUid: m.uid });
    });
  }
  if (fx.snapHalf) {
    const cut = Math.min(14, Math.max(4, Math.floor(enemyTeam.hp * 0.2)));
    dealTeamFaceDamage(game, enemyTid, cut, { attackerSeatId: seatId });
  }
  if (fx.aoeEnemy) {
    enemyTeam.board.forEach((m) => damageMinion(game, m, fx.aoeEnemy, { attackerSeatId: seatId }));
  }
  if (fx.freezeAllEnemyBoard && enemyTeam.board.length) {
    enemyTeam.board.filter((m) => m.hp > 0).forEach((m) => {
      m.frozen = true;
      emit(game, { kind: 'freeze_minion', team: m.team, minionUid: m.uid });
    });
  }
  if (fx.freezeAllEnemy && enemyTeam.board.length) {
    const alive = enemyTeam.board.filter((m) => m.hp > 0);
    if (alive.length) {
      const pick = alive[Math.floor(Math.random() * alive.length)];
      pick.frozen = true;
      emit(game, { kind: 'freeze_minion', team: pick.team, minionUid: pick.uid });
    }
  }
  if (fx.faceDmg) {
    dealTeamFaceDamage(game, enemyTid, fx.faceDmg, { attackerSeatId: seatId });
  }
  if (fx.multiRandom) {
    for (let i = 0; i < fx.multiRandom; i++) {
      const pool = [...enemyTeam.board.filter((m) => m.hp > 0), 'face'];
      const pick = pool[Math.floor(Math.random() * pool.length)];
      if (pick === 'face') dealTeamFaceDamage(game, enemyTid, fx.dmg || 1, { attackerSeatId: seatId });
      else damageMinion(game, pick, fx.dmg || 1, { attackerSeatId: seatId });
    }
  }

  // Targeted Spell Effects
  if (target) {
    if (target.kind === 'ally_minion') {
      const ally = myTeam.board.find((m) => m.uid === target.uid);
      if (ally) {
        ally.atk += fx.buffAtk || 0;
        ally.hp += fx.buffHp || 0;
        ally.maxHp += fx.buffHp || 0;
        if (fx.divineShield) ally.divineShield = true;
        emit(game, { kind: 'buff_minion', team: ally.team, minionUid: ally.uid });
      }
    } else if (target.kind === 'enemy_minion') {
      const foe = enemyTeam.board.find((m) => m.uid === target.uid);
      if (foe) {
        if (fx.destroy) {
          foe.divineShield = false;
          foe.hp = 0;
          emit(game, { kind: 'dmg_minion', team: foe.team, minionUid: foe.uid, amount: 99 });
        } else if (fx.dmg || fx.armorScaleDmg) {
          const finalDmg = fx.armorScaleDmg
            ? (fx.dmg || 2) + Math.floor((myTeam.armor || 0) * 0.65)
            : fx.dmg;
          damageMinion(game, foe, finalDmg, { attackerSeatId: seatId });
        }
        if (fx.freeze && foe.hp > 0) {
          foe.frozen = true;
          emit(game, { kind: 'freeze_minion', team: foe.team, minionUid: foe.uid });
        }
      }
    } else if (target.kind === 'face') {
      if (fx.dmg) dealTeamFaceDamage(game, enemyTid, fx.dmg, { attackerSeatId: seatId });
    }
  } else if (fx.dmg && card.target === 'enemy_any') {
    // Fallback if AI/hotkey fires targeted spell without explicit target
    dealTeamFaceDamage(game, enemyTid, fx.dmg, { attackerSeatId: seatId });
  }

  if (!game._telemetryCommitted) {
    trackHsCardEvent(game, seat, card, 'impact', {
      dmg: Math.max(0, (seat.dmgDealt || 0) - beforeDmgDealt),
      heal: Math.max(0, (myTeam.hp || 0) - beforeTeamHp)
    });
  }
  cleanupDeadMinions(game);
  return true;
}

function resolveBattlecry(game, seat, bc, selfMinion) {
  const myTeam = game.teams[seat.team];
  const enemyTid = getEnemyTeamId(seat.team);
  const enemyTeam = game.teams[enemyTid];

  if (bc.kind === 'heal_team') healTeam(game, seat.team, bc.heal || 3);
  else if (bc.kind === 'ramp_mana') {
    modifyTeamMana(game, seat.team, { deltaMaxMana: bc.rampMana || 1 });
    pushLog(game, `🌱 ${seat.name} RAMPS Shared Team Mana to ${myTeam.maxMana} Max Crystals!`);
    if (bc.heal) healTeam(game, seat.team, bc.heal);
    if (bc.draw) { for (let i = 0; i < bc.draw; i++) drawCard(game, seat.id); }
  } else if (bc.kind === 'titan_stomp') {
    if (bc.heal) healTeam(game, seat.team, bc.heal);
    if (bc.draw) { for (let i = 0; i < bc.draw; i++) drawCard(game, seat.id); }
    myTeam.board.forEach((m) => {
      if (m.uid === selfMinion.uid) return;
      m.atk += bc.buffAllAtk || 2;
      m.hp += bc.buffAllHp || 2;
      m.maxHp += bc.buffAllHp || 2;
      emit(game, { kind: 'buff_minion', team: m.team, minionUid: m.uid });
    });
  } else if (bc.kind === 'armor_up') addTeamArmor(game, seat.team, bc.armor || 4);
  else if (bc.kind === 'draw') {
    for (let i = 0; i < (bc.draw || 1); i++) drawCard(game, seat.id);
    if (bc.armor) addTeamArmor(game, seat.team, bc.armor);
  }
  else if (bc.kind === 'self_dmg') dealTeamFaceDamage(game, seat.team, bc.dmg || 2);
  else if (bc.kind === 'dmg_face') dealTeamFaceDamage(game, enemyTid, bc.dmg || 2, { attackerSeatId: seat.id });
  else if (bc.kind === 'dmg_random') {
    const pool = [...enemyTeam.board.filter((m) => m.hp > 0), 'face'];
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick === 'face') dealTeamFaceDamage(game, enemyTid, bc.dmg || 2, { attackerSeatId: seat.id });
    else damageMinion(game, pick, bc.dmg || 2, { attackerSeatId: seat.id });
  } else if (bc.kind === 'aoe_enemy') {
    enemyTeam.board.forEach((m) => damageMinion(game, m, bc.dmg || 2, { attackerSeatId: seat.id }));
    if (bc.draw) { for (let i = 0; i < bc.draw; i++) drawCard(game, seat.id); }
  } else if (bc.kind === 'buff_all') {
    myTeam.board.forEach((m) => {
      if (m.uid === selfMinion.uid) return;
      m.atk += bc.atk || 0;
      m.hp += bc.hp || 0;
      m.maxHp += bc.hp || 0;
      emit(game, { kind: 'buff_minion', team: m.team, minionUid: m.uid });
    });
  } else if (bc.kind === 'summon' && bc.token) {
    spawnMinion(game, seat.team, seat.id, bc.token);
    if (bc.draw) { for (let i = 0; i < bc.draw; i++) drawCard(game, seat.id); }
  } else if (bc.kind === 'summon2' && bc.token) {
    spawnMinion(game, seat.team, seat.id, bc.token);
    spawnMinion(game, seat.team, seat.id, bc.token);
    if (bc.draw) { for (let i = 0; i < bc.draw; i++) drawCard(game, seat.id); }
  } else if (bc.kind === 'avatar_hearthstone') {
    const pool = [...enemyTeam.board.filter((m) => m.hp > 0), 'face'];
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick === 'face') dealTeamFaceDamage(game, enemyTid, 5, { attackerSeatId: seat.id });
    else damageMinion(game, pick, 5, { attackerSeatId: seat.id });
    addTeamArmor(game, seat.team, 6);
    drawCard(game, seat.id);
    drawCard(game, seat.id);
    spawnMinion(game, seat.team, seat.id, { name: 'Tavern Champion', icon: '🏆', atk: 5, hp: 5, charge: true });
    pushLog(game, `🌀 ${seat.name}'s Avatar of Hearthstone unleashes Fireball (5), +6 Armor, Draw 2 & 5/5 Charge Champion!`);
  } else if (bc.kind === 'buff_self_per_hand') {
    const bonus = Math.min(8, Math.max(1, (seat.hand || []).length));
    selfMinion.atk += Math.floor(bonus / 2);
    selfMinion.hp += bonus;
    selfMinion.maxHp += bonus;
    emit(game, { kind: 'buff_minion', team: selfMinion.team, minionUid: selfMinion.uid });
  } else if (bc.kind === 'buff_self_per_played') {
    const bonus = Math.min(10, Math.max(2, (seat.cardsPlayed || 1) * 2));
    selfMinion.atk += bonus;
    selfMinion.hp += bonus;
    selfMinion.maxHp += bonus;
    emit(game, { kind: 'buff_minion', team: selfMinion.team, minionUid: selfMinion.uid });
  } else if (bc.kind === 'grant_rush_all') {
    myTeam.board.forEach((m) => {
      if (m.uid !== selfMinion.uid && bc.buffAllAtk) m.atk += bc.buffAllAtk;
      m.rush = true;
      if (m.justPlayed && m.attacksLeft === 0) {
        m.rushOnlyMinions = true;
        m.attacksLeft = 1;
      }
      emit(game, { kind: 'buff_minion', team: m.team, minionUid: m.uid });
    });
  } else if (bc.kind === 'discount_hand') {
    const amt = bc.amount || 1;
    (seat.hand || []).filter((c) => (c.cost || 0) > 0).slice(0, 2).forEach((c) => {
      c.cost = Math.max(0, (c.cost || 0) - amt);
    });
  } else if (bc.kind === 'freeze_random') {
    const alive = enemyTeam.board.filter((m) => m.hp > 0);
    if (alive.length) {
      const pick = alive[Math.floor(Math.random() * alive.length)];
      pick.frozen = true;
      emit(game, { kind: 'freeze_minion', team: pick.team, minionUid: pick.uid });
    }
  } else if (bc.kind === 'add_fireball') {
    seat.hand.push(
      instantiateCard(
        { id: 'hs_fm_fireball', name: 'Fireball', kind: 'spell', cost: 4, icon: '🔥', target: 'enemy_any', fx: { dmg: 6 }, desc: 'Deal 6 iconic Fire damage to ANY enemy!' },
        seat.id,
        seat.heroColor || '#38bdf8',
        game.balanceSnapshot
      )
    );
    pushLog(game, `🔥 Archmage Antonidas conjures a Fireball into ${seat.name}'s hand!`);
  } else if (bc.kind === 'alex_breath') {
    dealTeamFaceDamage(game, enemyTid, 7, { attackerSeatId: seat.id });
    healTeam(game, seat.team, 7);
    pushLog(game, `🐉 Alexstrasza breathes Dragonfire (7 dmg) & restores +7 Team HP!`);
  }
}

// =========================================================================
// 2-MANA CLASS HERO POWER EXECUTION (ALL 29 CLASSES!)
// =========================================================================
export function canUseHeroPower(game, seatId) {
  if (game.phase !== 'playing') return false;
  const seat = game.seats[seatId];
  if (!seat || game.turnTeam !== seat.team) return false;
  const team = game.teams[seat.team];
  if (seat.heroPowerUsed) return false;
  if (!findAutoTempManaPlan(game, seatId, seat.heroPower.cost || 2).ok) return false;
  if (seat.heroPower.kind === 'summon' && team.board.length >= HS_MAX_BOARD) return false;
  return true;
}

export function heroPowerNeedsTarget(game, seatId) {
  const seat = game.seats[seatId];
  if (!seat) return null;
  const t = seat.heroPower.target;
  if (t === 'ally_minion') return game.teams[seat.team].board.length > 0 ? 'ally_minion' : null;
  if (t === 'enemy_any') {
    const enemyTid = getEnemyTeamId(seat.team);
    return game.teams[enemyTid].board.length > 0 ? 'enemy_any' : null;
  }
  return null;
}

// Smart auto-target helper for Hero Powers (used by AI Partner, Evil Rivals, and advising your AI Ally!)
export function chooseSmartTargetForHsHeroPower(game, seatId, mmrSkill = 0.85) {
  const seat = game?.seats?.[seatId];
  if (!seat) return null;
  const needT = heroPowerNeedsTarget(game, seatId);
  if (!needT) return null;
  const hp = seat.heroPower || {};
  const myTeam = game.teams[seat.team];
  const enemyTid = getEnemyTeamId(seat.team);
  const enemyTeam = game.teams[enemyTid];

  if (needT === 'ally_minion' && myTeam.board.length) {
    if (hp.kind === 'buff_rush') {
      const sleepy = myTeam.board
        .filter((m) => m.justPlayed && m.attacksLeft === 0)
        .sort((a, b) => (b.atk * 2 + b.hp) - (a.atk * 2 + a.hp));
      if (sleepy.length) return { kind: 'ally_minion', uid: sleepy[0].uid };
    }
    const sorted = [...myTeam.board].sort(
      (a, b) =>
        ((b.attacksLeft > 0 ? 4 : 0) + (b.windfury ? 4 : 0) + b.atk + b.hp) -
        ((a.attacksLeft > 0 ? 4 : 0) + (a.windfury ? 4 : 0) + a.atk + a.hp)
    );
    return { kind: 'ally_minion', uid: sorted[0].uid };
  }

  if (needT === 'enemy_any') {
    const faceDmg = hp.kind === 'fel_strike'
      ? (hp.faceDmg || 2)
      : (hp.dmg || 2) + (hp.kind === 'gord_zap' ? (hp.faceDmg || 1) : 0);
    const enemyEhp = (enemyTeam.hp || 0) + (enemyTeam.armor || 0);
    // Exact Lethal on enemy face always wins immediately!
    if (enemyEhp <= faceDmg) return { kind: 'face', team: enemyTid };

    const minionDmg = (m) => {
      if (hp.kind === 'fel_strike') return hp.minionDmg || 3;
      const base = hp.dmg || 2;
      if (hp.kind === 'dmg_poison' && m.hp < m.maxHp) return base + 1;
      return base;
    };

    const killable = enemyTeam.board
      .filter((m) => !m.divineShield && m.hp <= minionDmg(m))
      .sort((a, b) => (b.atk * 2 + (b.taunt ? 4 : 0) + (b.windfury || b.poisonous ? 4 : 0)) - (a.atk * 2 + (a.taunt ? 4 : 0) + (a.windfury || a.poisonous ? 4 : 0)));
    if (killable.length && mmrSkill >= 0.35) {
      return { kind: 'enemy_minion', uid: killable[0].uid };
    }

    const shielded = enemyTeam.board
      .filter((m) => m.divineShield)
      .sort((a, b) => (b.atk * 2 + (b.taunt ? 4 : 0)) - (a.atk * 2 + (a.taunt ? 4 : 0)));
    if (shielded.length && mmrSkill >= 0.55) {
      return { kind: 'enemy_minion', uid: shielded[0].uid };
    }

    return { kind: 'face', team: enemyTid };
  }

  return null;
}

export function useHeroPower(game, seatId, target = null) {
  if (!canUseHeroPower(game, seatId)) return false;
  const seat = game.seats[seatId];
  const hp = seat.heroPower;
  const cost = hp.cost || 2;
  const autoPlan = findAutoTempManaPlan(game, seatId, cost);
  if (!autoPlan.ok) return false;
  if (autoPlan.autoCards.length > 0) {
    executeAutoTempManaCards(game, autoPlan.autoCards, `${hp.icon || '⚡'} ${hp.name}`);
  }
  game.activeSeatId = seatId;
  modifyTeamMana(game, seat.team, { deltaMana: -cost });
  seat.heroPowerUsed = true;
  trackHsHeroPowerEvent(game, seat);

  const myTeam = game.teams[seat.team];
  const enemyTid = getEnemyTeamId(seat.team);
  const enemyTeam = game.teams[enemyTid];

  emit(game, { kind: 'hero_power', seatId, team: seat.team, icon: hp.icon, name: hp.name });
  pushLog(game, `⚡ ${seat.name} used ${hp.icon} ${hp.name}!`);

  const hitEnemyTarget = (dmg, { lifesteal = false, bonusDamaged = 0 } = {}) => {
    if (target && target.kind === 'enemy_minion') {
      const m = enemyTeam.board.find((x) => x.uid === target.uid);
      if (m) {
        const finalDmg = dmg + (bonusDamaged && m.hp < m.maxHp ? bonusDamaged : 0);
        damageMinion(game, m, finalDmg, { lifestealTeam: lifesteal ? seat.team : null, attackerSeatId: seatId });
        return;
      }
    }
    dealTeamFaceDamage(game, enemyTid, dmg, { lifestealTeam: lifesteal ? seat.team : null, attackerSeatId: seatId });
  };

  if (hp.kind === 'summon') {
    spawnMinion(game, seat.team, seatId, hp.token);
  } else if (hp.kind === 'summon_arm' || hp.kind === 'scarab_shift') {
    addTeamArmor(game, seat.team, hp.armor || 2);
    spawnMinion(game, seat.team, seatId, hp.token);
  } else if (hp.kind === 'frost_zap') {
    hitEnemyTarget(hp.dmg || 2);
    if (target && target.kind === 'enemy_minion') {
      const m = enemyTeam.board.find((x) => x.uid === target.uid);
      if (m && m.hp > 0) {
        m.frozen = true;
        emit(game, { kind: 'freeze_minion', team: m.team, minionUid: m.uid });
      }
    }
  } else if (hp.kind === 'armor_up') {
    addTeamArmor(game, seat.team, hp.armor || 4);
  } else if (hp.kind === 'heal_team') {
    healTeam(game, seat.team, hp.heal || 4);
    myTeam.board.forEach((m) => { m.hp = Math.min(m.maxHp, m.hp + 2); });
  } else if (hp.kind === 'dmg') {
    hitEnemyTarget(hp.dmg || 2);
  } else if (hp.kind === 'dmg_poison') {
    hitEnemyTarget(hp.dmg || 2, { bonusDamaged: 1 });
  } else if (hp.kind === 'drain') {
    hitEnemyTarget(hp.dmg || 2, { lifesteal: true });
  } else if (hp.kind === 'gord_zap') {
    hitEnemyTarget(hp.dmg || 2);
    dealTeamFaceDamage(game, enemyTid, hp.faceDmg || 1, { attackerSeatId: seatId });
  } else if (hp.kind === 'fel_strike') {
    if (target && target.kind === 'enemy_minion') hitEnemyTarget(hp.minionDmg || 3);
    else dealTeamFaceDamage(game, enemyTid, hp.faceDmg || 2, { attackerSeatId: seatId });
  } else if (hp.kind === 'orb_zap') {
    const pool = [...enemyTeam.board, 'face'];
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick === 'face') dealTeamFaceDamage(game, enemyTid, hp.dmg || 2, { attackerSeatId: seatId });
    else damageMinion(game, pick, hp.dmg || 2, { attackerSeatId: seatId });
    addTeamArmor(game, seat.team, hp.armor || 2);
  } else if (hp.kind === 'druid_shift' || hp.kind === 'beanstalk_ramp') {
    if (hp.armor) addTeamArmor(game, seat.team, hp.armor);
    if (myTeam.maxMana < HS_TEAM_RAMP_MAX_MANA) {
      modifyTeamMana(game, seat.team, { deltaMaxMana: hp.rampMana || 1 });
      if (hp.draw) drawCard(game, seatId);
      pushLog(game, `🌱 ${seat.name} RAMPS Shared Team Mana to ${myTeam.maxMana} Max${hp.draw ? ' & Draws 1' : ''}!`);
    } else {
      drawCard(game, seatId);
      if (myTeam.board.length) {
        const m = myTeam.board[Math.floor(Math.random() * myTeam.board.length)];
        m.atk += hp.buffAtk || 2; m.hp += hp.buffHp || 2; m.maxHp += hp.buffHp || 2;
        emit(game, { kind: 'buff_minion', team: m.team, minionUid: m.uid });
      }
    }
  } else if (hp.kind === 'dark_spores') {
    if (myTeam.maxMana < HS_TEAM_RAMP_MAX_MANA) {
      dealTeamFaceDamage(game, seat.team, hp.selfDmg || 2);
      modifyTeamMana(game, seat.team, { deltaMaxMana: hp.rampMana || 1, deltaMana: hp.gainManaNow || 1 });
      pushLog(game, `🍄 ${seat.name} DARK-RAMPS Shared Team Mana to ${myTeam.maxMana} Max!`);
    } else {
      drawCard(game, seatId);
      enemyTeam.board.forEach((m) => damageMinion(game, m, hp.aoeDmg || 2, { attackerSeatId: seatId }));
      healTeam(game, seat.team, hp.heal || 4);
    }
  } else if (hp.kind === 'dark_drain') {
    enemyTeam.board.forEach((m) => damageMinion(game, m, hp.aoeDmg || 1, { attackerSeatId: seatId }));
    healTeam(game, seat.team, hp.heal || 2);
  } else if (hp.kind === 'life_tap') {
    dealTeamFaceDamage(game, seat.team, hp.selfDmg || 2);
    drawCard(game, seatId);
    if (myTeam.board.length) {
      const m = myTeam.board[Math.floor(Math.random() * myTeam.board.length)];
      m.atk += hp.buffAtk || 2;
      emit(game, { kind: 'buff_minion', team: m.team, minionUid: m.uid });
    }
  } else if (hp.kind === 'steal_armor') {
    const take = Math.min(enemyTeam.armor, hp.armor || 3);
    enemyTeam.armor -= take;
    addTeamArmor(game, seat.team, (hp.armor || 3) + take);
    dealTeamFaceDamage(game, enemyTid, hp.dmg || 1, { attackerSeatId: seatId });
  } else if (hp.kind === 'taco_chaos') {
    healTeam(game, seat.team, hp.heal || 2);
    const pool = [...enemyTeam.board, 'face'];
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick === 'face') dealTeamFaceDamage(game, enemyTid, hp.dmg || 2, { attackerSeatId: seatId });
    else damageMinion(game, pick, hp.dmg || 2, { attackerSeatId: seatId });
  } else if (hp.kind === 'claw_buff') {
    hitEnemyTarget(hp.dmg || 2);
    if (myTeam.board.length) {
      const m = myTeam.board[0];
      m.atk += hp.buffAtk || 1;
      emit(game, { kind: 'buff_minion', team: m.team, minionUid: m.uid });
    }
  } else if (hp.kind === 'buff_minion' || hp.kind === 'buff_rush') {
    const ally = (target && target.kind === 'ally_minion')
      ? myTeam.board.find((m) => m.uid === target.uid)
      : myTeam.board[0];
    if (ally) {
      ally.atk += hp.buffAtk || 2;
      ally.hp += hp.buffHp || 0;
      ally.maxHp += hp.buffHp || 0;
      if (hp.kind === 'buff_rush' && ally.justPlayed && ally.attacksLeft === 0) {
        ally.rush = true;
        ally.rushOnlyMinions = true;
        ally.attacksLeft = 1;
      }
      emit(game, { kind: 'buff_minion', team: ally.team, minionUid: ally.uid });
    } else if (hp.kind === 'buff_rush') {
      dealTeamFaceDamage(game, enemyTid, 2, { attackerSeatId: seatId });
    } else {
      addTeamArmor(game, seat.team, 3);
    }
  } else if (hp.kind === 'draw_armor') {
    drawCard(game, seatId);
    addTeamArmor(game, seat.team, hp.armor || 1);
  } else if (hp.kind === 'coder_patch') {
    drawCard(game, seatId);
    const unshielded = myTeam.board.filter((m) => !m.divineShield);
    if (unshielded.length) {
      const pick = unshielded[Math.floor(Math.random() * unshielded.length)];
      pick.divineShield = true;
      emit(game, { kind: 'buff_minion', team: pick.team, minionUid: pick.uid });
    }
  } else if (hp.kind === 'multi_zap') {
    for (let i = 0; i < (hp.hits || 2); i++) {
      const pool = [...enemyTeam.board.filter((m) => m.hp > 0), 'face'];
      const pick = pool[Math.floor(Math.random() * pool.length)];
      if (pick === 'face') dealTeamFaceDamage(game, enemyTid, hp.dmg || 1, { attackerSeatId: seatId });
      else damageMinion(game, pick, hp.dmg || 1, { attackerSeatId: seatId });
    }
    dealTeamFaceDamage(game, enemyTid, hp.faceDmg || 1, { attackerSeatId: seatId });
  }

  cleanupDeadMinions(game);
  return true;
}

// =========================================================================
// MMR-BASED TACTICAL HEARTHSTONE 2v2 AI (Used for Both AI Partner & Evil Rivals!)
// Scales cleanly with mmrSkill (0.15 Bronze -> 0.95 Legend exact-lethal & value trades!)
// =========================================================================
export function executeSingleAiAction(game, seatId, mmrSkill = 0.5, { allowBoardAttacks = true } = {}) {
  if (game.phase !== 'playing') return false;
  const seat = game.seats[seatId];
  if (!seat || game.turnTeam !== seat.team) return false;
  const myTeam = game.teams[seat.team];
  const enemyTid = getEnemyTeamId(seat.team);
  const enemyTeam = game.teams[enemyTid];

  // 1. Check EXACT LETHAL on Enemy Shared HP (Gold+ MMR!)
  const enemyHasTaunt = enemyTeam.board.some((m) => m.taunt && m.hp > 0);
  const faceAttackers = myTeam.board.filter((m) => m.attacksLeft > 0 && !m.frozen && !m.rushOnlyMinions && m.atk > 0);
  const readyFaceDmg = enemyHasTaunt ? 0 : faceAttackers.reduce((s, m) => s + m.atk * m.attacksLeft, 0);
  const enemyTotalEhp = enemyTeam.hp + enemyTeam.armor;

  if (mmrSkill >= 0.42 && !enemyHasTaunt && readyFaceDmg >= enemyTotalEhp && faceAttackers.length > 0) {
    executeMinionAttack(game, faceAttackers[0].uid, { kind: 'face', team: enemyTid });
    return true;
  }

  // 2. Evaluate best playable card from hand!
  const playable = seat.hand.filter((c) => canPlayCard(game, seatId, c));
  if (playable.length > 0) {
    let bestCard = null;
    let bestScore = -999;
    let bestTarget = null;

    playable.forEach((c) => {
      let score = c.cost * 3.2 + (c.isClassCard ? 1.4 : 0);
      let pickTgt = null;

      if (c.kind === 'minion') {
        score += (c.atk + c.hp) * 0.78 + (c.taunt ? 2.5 : 0) + (c.divineShield ? 2.2 : 0) + (c.rush || c.charge ? 2.4 : 0);
        if (c.battlecry?.kind === 'ramp_mana' && seat.maxMana < 11) score += 11;
        if (myTeam.hp < 26 && (c.taunt || c.lifesteal)) score += 4.5;
      } else {
        const fx = c.fx || {};
        if (fx.gainManaNow) score += 9;
        if (fx.rampMana) score += seat.maxMana < 11 ? 12 * fx.rampMana : -1;
        if (fx.aoeEnemy) {
          score += enemyTeam.board.length >= 2 ? enemyTeam.board.length * 4.5 : -6;
        }
        if (fx.healTeam) score += myTeam.hp < 36 ? (45 - myTeam.hp) * 0.35 : -3;
        if (fx.buffAllAtk || fx.buffAllHp) score += myTeam.board.length >= 2 ? myTeam.board.length * 4.2 : -5;
        if (fx.draw) score += seat.hand.length <= 5 ? 4.5 : 0.5;
        if (fx.summonCount) score += myTeam.board.length <= 9 ? 5.5 : -4;
        if (fx.snapHalf) score += 14;

        // Pick best target for targeted spells
        if (c.target === 'ally_minion' && myTeam.board.length) {
          const sorted = [...myTeam.board].sort((a, b) => (b.attacksLeft * 4 + b.atk + b.hp) - (a.attacksLeft * 4 + a.atk + a.hp));
          pickTgt = { kind: 'ally_minion', uid: sorted[0].uid };
          score += 4.2;
        } else if (c.target === 'enemy_minion' && enemyTeam.board.length) {
          const sorted = [...enemyTeam.board].sort((a, b) => (b.atk * 2 + b.hp + (b.taunt ? 3 : 0)) - (a.atk * 2 + a.hp + (a.taunt ? 3 : 0)));
          pickTgt = { kind: 'enemy_minion', uid: sorted[0].uid };
          score += 6;
        } else if (c.target === 'enemy_any') {
          const dmg = fx.dmg || 3;
          // Kill enemy lethal or high-threat minion, otherwise go Face!
          const killable = enemyTeam.board
            .filter((m) => !m.divineShield && m.hp <= dmg)
            .sort((a, b) => (b.atk * 2 + (b.taunt ? 4 : 0)) - (a.atk * 2 + (a.taunt ? 4 : 0)));
          if (enemyTotalEhp <= dmg) {
            pickTgt = { kind: 'face', team: enemyTid };
            score += 30;
          } else if (killable.length > 0 && mmrSkill >= 0.35) {
            pickTgt = { kind: 'enemy_minion', uid: killable[0].uid };
            score += 5 + killable[0].atk * 1.2;
          } else if (enemyTeam.board.length > 0 && enemyTeam.board[0].atk >= 4 && mmrSkill >= 0.45) {
            pickTgt = { kind: 'enemy_minion', uid: enemyTeam.board[0].uid };
            score += 3.5;
          } else {
            pickTgt = { kind: 'face', team: enemyTid };
            score += 2.2;
          }
        }
      }
      // Low MMR introduces natural human variance; high MMR plays laser-sharp!
      score += (Math.random() - 0.5) * (1 - mmrSkill) * 8;
      if (score > bestScore) {
        bestScore = score;
        bestCard = c;
        bestTarget = pickTgt;
      }
    });

    if (bestCard && bestScore > -1) {
      playCardFromHand(game, seatId, bestCard.uid, bestTarget);
      return true;
    }
  }

  // 3. Use Class Hero Power if Mana >= 2!
  if (canUseHeroPower(game, seatId)) {
    const hpTgt = chooseSmartTargetForHsHeroPower(game, seatId, mmrSkill);
    useHeroPower(game, seatId, hpTgt);
    return true;
  }

  // 4. Execute Minion Attacks (only when allowBoardAttacks is enabled!)
  if (!allowBoardAttacks) return false;
  const readyMinions = myTeam.board.filter((m) => m.attacksLeft > 0 && !m.frozen && m.atk > 0);
  if (readyMinions.length > 0) {
    // High MMR pops Divine Shields with lowest-attack minion first!
    const orderedAttackers = mmrSkill >= 0.55
      ? [...readyMinions].sort((a, b) => a.atk - b.atk)
      : readyMinions;

    for (const att of orderedAttackers) {
      const valid = getValidAttackTargets(game, att);
      if (!valid.length) continue;

      let chosen = valid[0];
      let bestVal = -999;
      valid.forEach((v) => {
        let val = 0;
        if (v.kind === 'face') {
          val = att.atk * (myTeam.hp < 20 ? 0.9 : 1.45) + (enemyTotalEhp <= att.atk ? 100 : 0);
        } else {
          const def = enemyTeam.board.find((m) => m.uid === v.uid);
          if (!def) return;
          const killsDef = !def.divineShield && (att.atk >= def.hp || att.poisonous);
          const survives = att.divineShield || (!def.poisonous && def.atk < att.hp);
          val = (killsDef ? def.atk * 2.2 + def.hp * 0.7 + 4 : def.divineShield ? (att.atk <= 2 ? 5 : 1) : 1.2)
            + (survives ? 4.5 : -att.atk * 0.8)
            + (def.taunt ? 3.5 : 0)
            + (def.windfury || def.poisonous ? 3.2 : 0);
        }
        val += (Math.random() - 0.5) * (1 - mmrSkill) * 7;
        if (val > bestVal) {
          bestVal = val;
          chosen = v;
        }
      });

      executeMinionAttack(game, att.uid, chosen);
      return true;
    }
  }

  return false; // No more actions for this AI seat -> End Phase!
}

// Simultaneous Team AI step for Red Team (plays cards/hero powers across ALL E1..EN seats using Shared Team Mana, then attacks!)
export function executeTeamAiAction(game, teamId = 'red', mmrSkill = 0.5) {
  if (game.phase !== 'playing' || game.turnTeam !== teamId) return false;
  const seatIds = getTeamSeatIds(teamId, game);
  if (!seatIds.length) return false;
  const lastIdx = seatIds.indexOf(game._lastAiSeat);
  const ordered = [];
  for (let i = 0; i < seatIds.length; i++) {
    ordered.push(seatIds[(lastIdx + 1 + i) % seatIds.length]);
  }
  for (const sid of ordered) {
    if (executeSingleAiAction(game, sid, mmrSkill, { allowBoardAttacks: false })) {
      game._lastAiSeat = sid;
      return true;
    }
  }
  // Once all team hands spent mana, attack with shared team minions!
  if (executeSingleAiAction(game, ordered[0], mmrSkill, { allowBoardAttacks: true })) {
    game._lastAiSeat = ordered[0];
    return true;
  }
  return false;
}

// Smart single-step Auto-Attack for Human Squad's [⚔️ Attack All] button!
// Spots direct Lethal, clears Taunts cleanly (shield-pop / Poison / surviving trades first),
// trades Rush minions intelligently, takes clean value kills, and smashes remaining Face!
export function executeSingleAutoAttack(game, teamId = 'blue') {
  if (!game || game.phase !== 'playing' || game.turnTeam !== teamId) return false;
  const myTeam = game.teams[teamId];
  const enemyTid = getEnemyTeamId(teamId);
  const enemyTeam = game.teams[enemyTid];
  if (!myTeam || !enemyTeam) return false;

  const ready = myTeam.board.filter((m) => m.attacksLeft > 0 && !m.frozen && m.atk > 0 && getValidAttackTargets(game, m).length > 0);
  if (!ready.length) return false;

  const enemyEhp = enemyTeam.hp + enemyTeam.armor;
  const enemyTaunts = enemyTeam.board.filter((m) => m.hp > 0 && m.taunt);

  // 1. Direct Lethal Check: if no Taunts block Face and total face-eligible damage >= Enemy HP + Armor -> ALL FACE!
  if (enemyTaunts.length === 0) {
    const faceReady = ready.filter((m) => !m.rushOnlyMinions);
    const totalFaceDmg = faceReady.reduce((sum, m) => sum + m.atk * m.attacksLeft, 0);
    if (faceReady.length > 0 && totalFaceDmg >= enemyEhp) {
      const biggest = [...faceReady].sort((a, b) => b.atk - a.atk)[0];
      return executeMinionAttack(game, biggest.uid, { kind: 'face', team: enemyTid });
    }
  }

  // 2. Choose the highest-value (attacker, target) pair right now!
  let bestAtt = null;
  let bestTarget = null;
  let bestScore = -1e9;

  for (const att of ready) {
    const valid = getValidAttackTargets(game, att);
    for (const v of valid) {
      let score = 0;
      if (v.kind === 'face') {
        score = att.atk * 1.65 + (enemyEhp <= att.atk ? 150 : 0);
      } else {
        const def = enemyTeam.board.find((m) => m.uid === v.uid);
        if (!def) continue;
        if (def.divineShield) {
          // Pop Divine Shield with lowest-attack ready minion first!
          score = (att.atk <= 2 ? 14 : 4 - att.atk * 0.5) + (def.taunt ? 8 : 0) + (att.divineShield ? 4 : 0);
        } else {
          const kills = att.atk >= def.hp || att.poisonous;
          const survives = att.divineShield || (!def.poisonous && def.atk < att.hp);
          const waste = kills && !att.poisonous ? Math.max(0, att.atk - def.hp) : 0;
          const threat = def.atk * 1.8 + (def.windfury || def.poisonous || def.lifesteal ? 5 : 0);
          if (def.taunt) {
            score = 10 + (kills ? 14 - waste * 0.6 : att.atk * 1.1) + (survives ? 8 : -att.atk * 0.4) + (att.poisonous ? 9 : 0);
          } else if (att.rushOnlyMinions) {
            score = 6 + (kills ? threat + 6 - waste * 0.4 : att.atk) + (survives ? 6 : -att.atk * 0.3);
          } else if (kills && survives && (def.atk >= 3 || def.windfury || def.poisonous || def.lifesteal)) {
            // Free/surviving value trade into a real threat beats blindly skipping it!
            score = threat + 10 - waste * 0.4;
          } else {
            score = (kills ? threat - att.atk * 1.1 : -4) + (survives ? 2 : -att.atk);
          }
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestAtt = att;
        bestTarget = v;
      }
    }
  }

  if (bestAtt && bestTarget) {
    return executeMinionAttack(game, bestAtt.uid, bestTarget);
  }
  return false;
}
