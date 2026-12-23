// Velvet & Spotlight — 🧙‍♂️🌲🔥 VELVET GATHERING 2v2 ENGINE (MAGIC: THE GATHERING TWO-HEADED GIANT!)
// Authentic Magic: The Gathering Rules:
//   • Shared 30 Two-Headed Giant Team Life (Blue Duo vs Red Evil Duo)
//   • 5 Mana Colors (W/U/B/R/G) + Dual Lands + Smart MTG-Arena Auto-Tapper (Lands + Mana Dorks + Floating Pool!)
//   • Real Turn Phases: Main 1 -> Declare Attackers -> Declare Blockers (+ Instant Combat Tricks!) -> Combat Damage -> Main 2
//   • Authentic Keywords: Trample, Flying, Reach, First Strike, Deathtouch, Lifelink, Vigilance, Haste, Hexproof!
//   • Authentic MTG Damage Healing at End of Turn + Dies Triggers + MMR-Scaled Tactical AI!

import {
  MTG_LANDS,
  buildMtgDeckForHero,
  getBasicLandForColor,
  getDualLandForPair,
  getMtgArchetypeForHero,
  getMtgDeckClass,
  getTotalManaCost,
  instantiateMtgCard
} from '../data/magic2v2Cards.js';

export const MTG_SHARED_MAX_HP = 40;
export const MTG_MAX_BOARD = Infinity;
export const MTG_MAX_HAND = Infinity; // Unlimited hand size!

let permSeq = 1;

function emptyPool() {
  return { W: 0, U: 0, B: 0, R: 0, G: 0 };
}

export function getEnemyTeamId(teamId) {
  return teamId === 'blue' ? 'red' : 'blue';
}

export function getTeamSeatIds(teamId, game = null) {
  if (game?.seats) {
    const dynamic = Object.keys(game.seats).filter((sid) => game.seats[sid]?.team === teamId);
    if (dynamic.length > 0) return dynamic;
  }
  return teamId === 'blue' ? ['p1', 'p2'] : ['e1', 'e2'];
}

export function effPow(c) {
  return Math.max(0, (c.pow || 0) + (c.permPow || 0) + (c.tempPow || 0));
}

export function effTgh(c) {
  return Math.max(1, (c.tgh || 1) + (c.permTgh || 0) + (c.tempTgh || 0));
}

export function hasKw(c, kw) {
  if (!c) return false;
  if (kw === 'trample') return Boolean(c.trample || c.tempTrample);
  if (kw === 'firstStrike') return Boolean(c.firstStrike || c.tempFirstStrike);
  return Boolean(c[kw]);
}

function emit(game, ev) {
  game.pendingEvents.push({ id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, ...ev });
}

function pushLog(game, msg) {
  game.log.unshift(msg);
  if (game.log.length > 28) game.log.length = 28;
}

export function drainMtgEvents(game) {
  return game.pendingEvents.splice(0, game.pendingEvents.length);
}

export function createMagic2v2Match({
  p1HeroId = 'druid',
  p2HeroId = 'dark_druid',
  e1HeroId = 'elemental_mage',
  e2HeroId = 'orc_axewarrior',
  p1Name = 'Freder',
  p2Name = 'GraxDRE',
  e1Name = 'Shadow Planeswalker 1',
  e2Name = 'Shadow Planeswalker 2',
  p2IsHuman = false,
  teamSize = 2,
  allyNames = [],
  extraEnemyNames = [],
  mmr = 1000
} = {}) {
  const safeTeamSize = Math.max(2, Math.min(6, Number(teamSize) || 2));
  const scaledMaxHp = Math.round(MTG_SHARED_MAX_HP * (safeTeamSize / 2));
  const blueTeam = { id: 'blue', hp: scaledMaxHp, maxHp: scaledMaxHp, creatures: [], lands: [], pool: emptyPool(), beanstalks: 0, innkeeperTalents: 0 };
  const redTeam  = { id: 'red',  hp: scaledMaxHp, maxHp: scaledMaxHp, creatures: [], lands: [], pool: emptyPool(), beanstalks: 0, innkeeperTalents: 0 };

  const makeSeat = (id, team, heroId, name, isHuman) => {
    const cls = getMtgDeckClass(heroId);
    const arch = getMtgArchetypeForHero(cls.id);
    const teamRef = team === 'blue' ? blueTeam : redTeam;
    return {
      id,
      team,
      name,
      heroId: cls.id,
      heroVisualId: cls.visualId || cls.id,
      heroName: cls.name,
      heroIcon: cls.icon,
      heroColor: cls.badgeCol || cls.accent,
      archTitle: arch.title,
      colors: arch.colors,
      isHuman,
      deck: buildMtgDeckForHero(cls.id, id),
      hand: [],
      lands: teamRef.lands,
      pool: teamRef.pool,
      landPlayedThisTurn: false,
      cardsPlayed: 0,
      dmgDealt: 0
    };
  };

  const game = {
    turnNum: 1,
    turnTeam: 'blue', // 'blue' | 'red'
    activeSeatId: 'p1', // Last active seat during simultaneous team turn
    phase: 'main1', // 'main1' | 'declare_attackers' | 'declare_blockers' | 'main2'
    status: 'playing', // 'playing' | 'victory' | 'defeat'
    winnerTeam: null,
    teamSize: safeTeamSize,
    mmr,
    teams: {
      blue: blueTeam,
      red:  redTeam
    },
    seats: {
      p1: makeSeat('p1', 'blue', p1HeroId, p1Name, true),
      p2: makeSeat('p2', 'blue', p2HeroId, p2Name, p2IsHuman),
      e1: makeSeat('e1', 'red',  e1HeroId, e1Name, false),
      e2: makeSeat('e2', 'red',  e2HeroId, e2Name, false)
    },
    combat: {
      attackers: [], // array of creature uids
      blocks: {}     // attackerUid -> [blockerUid, ...]
    },
    log: [],
    pendingEvents: []
  };

  // Fair-Fight Multi-Device Party Scaling: add extra Blue teammates & matching extra Red opponents for 3v3 / 4v4 / 5v5+!
  const EXTRA_HERO_POOL = ['paladin', 'necromancer', 'beastmaster', 'priest', 'knight', 'dragonwhisperer', 'dark_knight', 'shadow_priest'];
  for (let i = 2; i < safeTeamSize; i++) {
    const pSid = `p${i + 1}`;
    const eSid = `e${i + 1}`;
    const bHero = EXTRA_HERO_POOL[(i * 2) % EXTRA_HERO_POOL.length];
    const rHero = EXTRA_HERO_POOL[(i * 2 + 1) % EXTRA_HERO_POOL.length];
    const bName = allyNames[i - 1] || `Party Ally ${i + 1}`;
    const rName = extraEnemyNames[i - 2] || `Shadow Rival ${i + 1}`;
    game.seats[pSid] = makeSeat(pSid, 'blue', bHero, bName, false);
    game.seats[eSid] = makeSeat(eSid, 'red', rHero, rName, false);
  }

  // Opening 6-card hands for ALL seats!
  Object.keys(game.seats).forEach((sid) => {
    for (let i = 0; i < 6; i++) drawMtgCard(game, sid, { silent: true });
    sortMtgSeatHand(game, sid);
  });

  // Start Turn 1
  pushLog(game, `🧙‍♂️ ${safeTeamSize}v${safeTeamSize} Velvet Gathering Begins! ${game.seats.p1.archTitle} & Squad vs ${safeTeamSize} Shadow Planeswalkers!`);
  emit(game, { kind: 'turn_start', team: 'blue', turnNum: 1 });
  return game;
}

export function drawMtgCard(game, seatId, { silent = false } = {}) {
  const seat = game.seats[seatId];
  if (!seat) return null;
  if (seat.deck.length === 0) {
    // Decked out takes 2 fatigue life loss
    changeTeamHp(game, seat.team, -2, { label: 'Empty Library' });
    if (!silent) pushLog(game, `📜 ${seat.name}'s library is empty! -2 Team Life.`);
    return null;
  }
  const card = seat.deck.pop();
  seat.hand.push(card);
  if (!silent) emit(game, { kind: 'draw', seatId, cardName: card.name });
  return card;
}

export function changeTeamHp(game, teamId, delta, { attackerSeatId = null, label = '' } = {}) {
  const team = game.teams[teamId];
  if (!team || !delta) return;
  team.hp = Math.max(0, Math.min(Math.max(60, team.maxHp + 20), team.hp + delta));
  if (delta < 0 && attackerSeatId && game.seats[attackerSeatId]) {
    game.seats[attackerSeatId].dmgDealt += Math.abs(delta);
  }
  emit(game, { kind: delta < 0 ? 'team_dmg' : 'team_heal', team: teamId, amount: Math.abs(delta), label });
  checkMtgVictory(game);
}

export function checkMtgVictory(game) {
  if (game.status !== 'playing') return game.winnerTeam;
  if (game.teams.red.hp <= 0) {
    game.status = 'victory';
    game.winnerTeam = 'blue';
    emit(game, { kind: 'game_over', winner: 'blue' });
    pushLog(game, '🏆 VICTORY! Your Two-Headed Giant Squad crushed the Shadow Planeswalkers!');
    return 'blue';
  }
  if (game.teams.blue.hp <= 0) {
    game.status = 'defeat';
    game.winnerTeam = 'red';
    emit(game, { kind: 'game_over', winner: 'red' });
    pushLog(game, '💔 DEFEAT! Your Shared 30 Team Life hit 0.');
    return 'red';
  }
  return null;
}

// =========================================================================
// 💎 AUTHENTIC MTG SHARED-TEAM SMART AUTO-TAPPER (Shared Lands + Dorks + Pool!)
// =========================================================================
export function getSeatAvailableManaSummary(game, seatId) {
  const seat = game.seats[seatId];
  if (!seat) return { total: 0, colors: emptyPool(), landCount: 0, untappedLands: 0, dorks: 0 };
  const team = game.teams[seat.team];
  const teamPool = team.pool || seat.pool || emptyPool();
  const teamLands = team.lands || seat.lands || [];
  const cols = { ...teamPool };
  let total = Object.values(teamPool).reduce((a, b) => a + b, 0);
  let untappedLands = 0;

  teamLands.forEach((l) => {
    if (!l.tapped) {
      untappedLands += 1;
      total += 1;
      (l.produces || []).forEach((c) => { cols[c] = (cols[c] || 0) + 1; });
    }
  });

  let dorks = 0;
  team.creatures.forEach((cr) => {
    if (cr.manaTap && cr.manaTap.length && !cr.tapped && (!cr.sick || cr.haste)) {
      dorks += 1;
      total += 1;
      cr.manaTap.forEach((c) => { cols[c] = (cols[c] || 0) + 1; });
    }
  });

  return { total, colors: cols, landCount: teamLands.length, untappedLands, dorks };
}

// Direct solver over SHARED TEAM MANA (floating pool + untapped lands + mana dorks, WITHOUT spending ritual cards in hand!)
function solveManaPaymentDirect(game, seatId, cost = {}) {
  const seat = game.seats[seatId];
  if (!seat) return null;
  const team = game.teams[seat.team];
  const teamPool = team.pool || seat.pool;
  const teamLands = team.lands || seat.lands;

  // Collect colored pip requirements as a list (e.g. ['B', 'G', 'G'])
  const colorReqs = [];
  ['W', 'U', 'B', 'R', 'G'].forEach((c) => {
    const n = cost[c] || 0;
    for (let i = 0; i < n; i++) colorReqs.push(c);
  });
  let genericReq = cost.generic || 0;

  // Step 1: Spend matching floating shared team pool mana first!
  const poolLeft = { ...teamPool };
  const poolSpend = emptyPool();
  const remColorReqs = [];
  colorReqs.forEach((c) => {
    if (poolLeft[c] > 0) {
      poolLeft[c] -= 1;
      poolSpend[c] += 1;
    } else {
      remColorReqs.push(c);
    }
  });

  // Step 2: Gather ALL friendly tappable sources across the team (mono lands -> dual lands -> mana dorks!)
  const sources = [];
  teamLands.forEach((l) => {
    if (!l.tapped) {
      sources.push({ kind: 'land', ref: l, produces: l.produces || ['G'], priority: (l.produces?.length || 1) });
    }
  });
  team.creatures.forEach((cr) => {
    if (cr.manaTap && cr.manaTap.length && !cr.tapped && (!cr.sick || cr.haste)) {
      sources.push({ kind: 'dork', ref: cr, produces: cr.manaTap, priority: 10 + cr.manaTap.length });
    }
  });
  sources.sort((a, b) => a.priority - b.priority);

  // Backtracking exact match for remaining colored pips
  const usedIdx = new Set();
  const matchColorPips = (reqIdx) => {
    if (reqIdx >= remColorReqs.length) return true;
    const need = remColorReqs[reqIdx];
    for (let i = 0; i < sources.length; i++) {
      if (usedIdx.has(i)) continue;
      if (sources[i].produces.includes(need)) {
        usedIdx.add(i);
        if (matchColorPips(reqIdx + 1)) return true;
        usedIdx.delete(i);
      }
    }
    return false;
  };

  if (!matchColorPips(0)) return null;

  // Step 3: Pay generic mana from leftover pool first, then unused untapped sources!
  ['W', 'U', 'B', 'R', 'G'].forEach((c) => {
    while (genericReq > 0 && poolLeft[c] > 0) {
      poolLeft[c] -= 1;
      poolSpend[c] += 1;
      genericReq -= 1;
    }
  });

  for (let i = 0; i < sources.length && genericReq > 0; i++) {
    if (usedIdx.has(i)) continue;
    usedIdx.add(i);
    genericReq -= 1;
  }

  if (genericReq > 0) return null;

  const tapLands = [];
  const tapDorks = [];
  usedIdx.forEach((idx) => {
    const s = sources[idx];
    if (s.kind === 'land') tapLands.push(s.ref);
    else tapDorks.push(s.ref);
  });
  return { poolSpend, tapLands, tapDorks, autoRituals: [] };
}

function findAutoRitualCandidates(game, seatId, excludeCardUid = null) {
  const seat = game?.seats?.[seatId];
  if (!seat) return [];
  const isMyTurn = game.turnTeam === seat.team;
  const isMain = isMyTurn && (game.phase === 'main1' || game.phase === 'main2');
  const candidateSeatIds = seat.isHuman
    ? getTeamSeatIds(seat.team, game).filter((sid) => game.seats[sid]?.isHuman)
    : [seatId];
  const out = [];
  candidateSeatIds.forEach((sid) => {
    const s = game.seats[sid];
    (s?.hand || []).forEach((c) => {
      if (!c || c.uid === excludeCardUid || !isPureShortTermManaBurstCard(c)) return;
      const legalWindow =
        c.type === 'instant'
          ? (isMain || game.phase === 'declare_blockers' || (isMyTurn && game.phase === 'declare_attackers'))
          : isMain;
      if (legalWindow) out.push({ seatId: sid, card: c });
    });
  });
  return out;
}

// Exact solver over SHARED TEAM MANA:
//   1) Tries direct payment (floating pool + untapped lands + mana dorks) FIRST -> zero rituals wasted!
//   2) ONLY if direct payment fails, automatically finds the minimum Dark Ritual(s) in hand needed to pay!
export function solveManaPayment(game, seatId, cost = {}, { allowAutoRituals = true, excludeCardUid = null } = {}) {
  const direct = solveManaPaymentDirect(game, seatId, cost);
  if (direct) return direct;
  if (!allowAutoRituals) return null;

  const seat = game?.seats?.[seatId];
  if (!seat) return null;
  const team = game.teams[seat.team];
  if (!team) return null;
  const rituals = findAutoRitualCandidates(game, seatId, excludeCardUid);
  if (!rituals.length) return null;

  const pool = team.pool || seat.pool;

  const searchWithDepth = (maxDepth, usedUids, accLands, accDorks, accRituals) => {
    for (let i = 0; i < rituals.length; i++) {
      const r = rituals[i];
      if (usedUids.has(r.card.uid)) continue;
      const rPlan = solveManaPaymentDirect(game, r.seatId, r.card.cost);
      if (!rPlan) continue;

      const prevPool = { ...pool };
      const landStates = rPlan.tapLands.map((l) => [l, l.tapped]);
      const dorkStates = rPlan.tapDorks.map((d) => [d, d.tapped]);
      try {
        ['W', 'U', 'B', 'R', 'G'].forEach((c) => {
          pool[c] = Math.max(0, (pool[c] || 0) - (rPlan.poolSpend[c] || 0));
        });
        rPlan.tapLands.forEach((l) => { l.tapped = true; });
        rPlan.tapDorks.forEach((d) => { d.tapped = true; });
        Object.entries(r.card.fx?.addPool || {}).forEach(([col, amt]) => {
          pool[col] = (pool[col] || 0) + (Number(amt) || 0);
        });

        const nextLands = [...accLands, ...rPlan.tapLands];
        const nextDorks = [...accDorks, ...rPlan.tapDorks];
        const nextRituals = [
          ...accRituals,
          { seatId: r.seatId, cardUid: r.card.uid, cardName: r.card.name, icon: r.card.icon || '🕯️' }
        ];

        const afterDirect = solveManaPaymentDirect(game, seatId, cost);
        if (afterDirect) {
          return {
            poolSpend: afterDirect.poolSpend,
            tapLands: [...nextLands, ...afterDirect.tapLands],
            tapDorks: [...nextDorks, ...afterDirect.tapDorks],
            autoRituals: nextRituals
          };
        }

        if (maxDepth > 1) {
          const nextUsed = new Set(usedUids);
          nextUsed.add(r.card.uid);
          const deeper = searchWithDepth(maxDepth - 1, nextUsed, nextLands, nextDorks, nextRituals);
          if (deeper) return deeper;
        }
      } finally {
        ['W', 'U', 'B', 'R', 'G'].forEach((c) => { pool[c] = prevPool[c] || 0; });
        landStates.forEach(([l, wasTapped]) => { l.tapped = wasTapped; });
        dorkStates.forEach(([d, wasTapped]) => { d.tapped = wasTapped; });
      }
    }
    return null;
  };

  // Iterative deepening: prefer spending 1 ritual over 2, 2 over 3!
  const maxAllowed = Math.min(3, rituals.length);
  for (let depth = 1; depth <= maxAllowed; depth++) {
    const found = searchWithDepth(depth, new Set(), [], [], []);
    if (found) return found;
  }
  return null;
}

function commitManaPayment(game, seat, plan) {
  const team = game.teams[seat.team];
  const pool = team?.pool || seat.pool;
  ['W', 'U', 'B', 'R', 'G'].forEach((c) => {
    pool[c] = Math.max(0, (pool[c] || 0) - (plan.poolSpend[c] || 0));
  });
  plan.tapLands.forEach((l) => { l.tapped = true; });
  plan.tapDorks.forEach((d) => {
    d.tapped = true;
    const col = d.manaTap?.[0] || 'G';
    emit(game, { kind: 'dork_mana', team: seat.team, creatureUid: d.uid, color: col, name: d.name, icon: d.icon, auto: true });
    pushLog(game, `💎 Auto-tapped ${d.icon} ${d.name} for mana!`);
  });
}

// =========================================================================
// 🃏 SMART HAND ORDERING:
//   1) Playable Lands (Duals first)
//   2) Playable Short-Term Ramp (Dark Ritual / immediate mana burst)
//   3) Playable Cards sorted Highest Cost -> Lowest Cost
//   4) Unplayable Non-Lands (Highest -> Lowest Cost), then Unplayable Lands
// =========================================================================
export function getMtgShortTermRampGain(card) {
  if (!card || card.type === 'land') return 0;
  const poolObj = card.fx?.addPool || card.etb?.addPool || null;
  if (!poolObj) return 0;
  return Object.values(poolObj).reduce((sum, n) => sum + (Number(n) || 0), 0);
}

export function sortMtgSeatHand(game, seatId) {
  const seat = game?.seats?.[seatId];
  if (!seat || !Array.isArray(seat.hand) || seat.hand.length < 2) return seat?.hand || [];

  const getRank = (c) => {
    const playable = canPlayMtgCard(game, seatId, c);
    const mv = getTotalManaCost(c.cost);
    const shortRamp = getMtgShortTermRampGain(c);
    if (c.type === 'land') {
      if (playable) return { bucket: 0, prio: (c.produces?.length || 1), cost: 0 };
      return { bucket: 4, prio: (c.produces?.length || 1), cost: 0 };
    }
    if (isPureShortTermManaBurstCard(c)) {
      return { bucket: 3, prio: 0, cost: mv };
    }
    if (playable && shortRamp > 0) {
      return { bucket: 1, prio: shortRamp - mv, cost: mv };
    }
    if (playable) {
      const tie = (c.fx?.rampLand || c.etb?.rampLand ? 3 : 0) + (c.type === 'creature' ? 2 : 1);
      return { bucket: 2, prio: tie, cost: mv };
    }
    const tie = c.type === 'creature' ? 2 : 1;
    return { bucket: 3, prio: tie, cost: mv };
  };

  seat.hand.sort((a, b) => {
    const ra = getRank(a);
    const rb = getRank(b);
    if (ra.bucket !== rb.bucket) return ra.bucket - rb.bucket;
    if (ra.bucket === 0 || ra.bucket === 4) {
      if (rb.prio !== ra.prio) return rb.prio - ra.prio;
    } else if (ra.bucket === 1) {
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

// =========================================================================
// 🃏 PLAYING LANDS, CREATURES, SORCERIES & INSTANTS
// =========================================================================
export function isManaGainerCreature(cr) {
  return Boolean(cr && Array.isArray(cr.manaTap) && cr.manaTap.length > 0);
}

export function canCreatureTapForMana(cr) {
  return Boolean(isManaGainerCreature(cr) && !cr.tapped && (!cr.sick || cr.haste));
}

export function tapCreatureForMana(game, creatureUid, preferredColor = null, teamId = null) {
  if (!game || game.status !== 'playing') return null;
  const tid = teamId || game.turnTeam;
  let team = game.teams[tid];
  let cr = team?.creatures?.find((m) => m.uid === creatureUid);
  if (!cr && !teamId) {
    const otherTid = getEnemyTeamId(tid);
    const otherTeam = game.teams[otherTid];
    const found = otherTeam?.creatures?.find((m) => m.uid === creatureUid);
    if (found) {
      team = otherTeam;
      cr = found;
    }
  }
  if (!cr || !canCreatureTapForMana(cr)) return null;

  // Smart color pick for multi-color dorks (Elves of Deep Shadow / Birds of Paradise):
  // inspect friendly hands and choose the color most needed to cast a spell right now!
  let chosenColor = preferredColor && cr.manaTap.includes(preferredColor) ? preferredColor : cr.manaTap[0];
  if (!preferredColor && cr.manaTap.length > 1) {
    const seats = getTeamSeatIds(team.id).map((sid) => game.seats[sid]).filter(Boolean);
    const manaNow = getSeatAvailableManaSummary(game, seats[0]?.id || 'p1');
    let bestCol = chosenColor;
    let bestNeed = -1;
    cr.manaTap.forEach((col) => {
      let need = 0;
      seats.forEach((s) => {
        s.hand.forEach((c) => {
          if (c.type !== 'land' && (c.cost?.[col] || 0) > (manaNow.colors[col] || 0) - 1) {
            need += (c.cost[col] || 0);
          }
        });
      });
      if (need > bestNeed) {
        bestNeed = need;
        bestCol = col;
      }
    });
    chosenColor = bestCol;
  }

  cr.tapped = true;
  const pool = team.pool;
  pool[chosenColor] = (pool[chosenColor] || 0) + 1;
  emit(game, { kind: 'dork_mana', team: team.id, creatureUid: cr.uid, color: chosenColor, name: cr.name, icon: cr.icon });
  pushLog(game, `💎 Tapped ${cr.icon} ${cr.name} for +1 ${chosenColor} Shared Team Mana!`);
  return chosenColor;
}

export function isPureShortTermManaBurstCard(card) {
  if (!card || card.type === 'land' || card.type === 'creature') return false;
  const fx = card.fx || {};
  const poolObj = fx.addPool;
  if (!poolObj) return false;
  const gain = Object.values(poolObj).reduce((s, n) => s + (Number(n) || 0), 0);
  if (gain <= 0) return false;
  const hasOtherEffect = Boolean(
    fx.draw ||
    fx.dmg ||
    fx.aoeEnemyCreatures ||
    fx.healTeam ||
    fx.rampLand ||
    fx.addLandToHand ||
    fx.destroy ||
    fx.bounce ||
    fx.tapEnemies ||
    fx.tempPow ||
    fx.tempTgh ||
    fx.teamTempPow ||
    fx.teamTempTgh
  );
  return !hasOtherEffect;
}

function canPlayMtgCardRaw(game, seatId, card) {
  if (game.status !== 'playing' || !card) return false;
  const seat = game.seats[seatId];
  if (!seat) return false;
  const isMyTurn = game.turnTeam === seat.team;
  const isMain = isMyTurn && (game.phase === 'main1' || game.phase === 'main2');

  if (card.type === 'land') {
    return isMain && !seat.landPlayedThisTurn;
  }

  // Instants can be played during Main 1, Main 2, OR Combat (Declare Attackers / Declare Blockers) on EITHER team's turn!
  const isInstantWindow =
    card.type === 'instant' &&
    (isMain || game.phase === 'declare_blockers' || (isMyTurn && game.phase === 'declare_attackers'));
  if (card.type === 'instant') {
    if (!isInstantWindow) return false;
  } else {
    if (!isMain) return false;
  }

  const enemyTid = getEnemyTeamId(seat.team);
  if (card.target === 'ally_creature' && game.teams[seat.team].creatures.length === 0) return false;
  if (card.target === 'enemy_creature') {
    const targetable = game.teams[enemyTid].creatures.filter((cr) => !cr.hexproof);
    if (targetable.length === 0) return false;
  }

  return Boolean(solveManaPayment(game, seatId, card.cost, { allowAutoRituals: true, excludeCardUid: card.uid }));
}

// Pure short-term mana rituals (like Dark Ritual) NEVER display as manually playable cards —
// instead, solveManaPayment & playMtgCardFromHand automatically auto-cast them ONLY when needed to pay for another card!
export function canPlayMtgCard(game, seatId, card) {
  if (!card || isPureShortTermManaBurstCard(card)) return false;
  return canPlayMtgCardRaw(game, seatId, card);
}

// Smart auto-target helper (used both by AI turns and when player clicks an AI Ally card to suggest playing it!)
export function chooseSmartTargetForMtgCard(game, seatId, card) {
  if (!game || !card) return null;
  const seat = game.seats?.[seatId];
  if (!seat) return null;
  const myTeam = game.teams[seat.team];
  const enemyTid = getEnemyTeamId(seat.team);
  const enemyTeam = game.teams[enemyTid];
  if (card.target === 'ally_creature' && myTeam.creatures.length) {
    const sorted = [...myTeam.creatures].sort((a, b) => effPow(b) - effPow(a));
    return { kind: 'ally_creature', uid: sorted[0].uid };
  }
  if (card.target === 'enemy_creature') {
    const valid = enemyTeam.creatures.filter((m) => !m.hexproof).sort((a, b) => (effPow(b) + effTgh(b)) - (effPow(a) + effTgh(a)));
    return valid.length ? { kind: 'enemy_creature', uid: valid[0].uid } : null;
  }
  if (card.target === 'enemy_any') {
    const dmg = card.fx?.dmg || 3;
    if (enemyTeam.hp <= dmg) return { kind: 'face', team: enemyTid };
    const killable = enemyTeam.creatures
      .filter((m) => !m.hexproof && effTgh(m) - m.damageMarked <= dmg)
      .sort((a, b) => effPow(b) - effPow(a));
    if (killable.length) return { kind: 'enemy_creature', uid: killable[0].uid };
    return { kind: 'face', team: enemyTid };
  }
  return null;
}

export function mtgCardNeedsTarget(card, game, seatId) {
  if (!card || card.type === 'land' || card.type === 'creature') return null;
  if (!card.target || card.target === 'none') return null;
  return card.target; // 'ally_creature' | 'enemy_creature' | 'enemy_any'
}

export function addLandToBattlefield(game, seatId, landTpl, { tapped = false, freeRamp = false } = {}) {
  const seat = game.seats[seatId];
  if (!seat) return null;
  const team = game.teams[seat.team];
  const landObj = {
    ...landTpl,
    uid: `mtgl_${permSeq++}`,
    ownerSeat: seatId,
    tapped: Boolean(tapped)
  };
  (team?.lands || seat.lands).push(landObj);
  emit(game, { kind: freeRamp ? 'ramp_land' : 'play_land', seatId, team: seat.team, icon: landObj.icon, name: landObj.name });
  return landObj;
}

export function spawnMtgCreature(game, teamId, ownerSeatId, spec) {
  const team = game.teams[teamId];
  if (!team) return null;
  const cr = {
    uid: `mtgcr_${permSeq++}`,
    id: spec.id || 'token',
    name: spec.name,
    icon: spec.icon || '🐉',
    colors: spec.colors || ['G'],
    team: teamId,
    ownerSeat: ownerSeatId,
    pow: spec.pow !== undefined && spec.pow !== null ? Number(spec.pow) : 1,
    tgh: Math.max(1, Number(spec.tgh) || 1),
    permPow: 0,
    permTgh: 0,
    tempPow: 0,
    tempTgh: 0,
    damageMarked: 0,
    tapped: false,
    sick: true,
    flying: Boolean(spec.flying),
    reach: Boolean(spec.reach),
    trample: Boolean(spec.trample),
    haste: Boolean(spec.haste),
    vigilance: Boolean(spec.vigilance),
    lifelink: Boolean(spec.lifelink),
    deathtouch: Boolean(spec.deathtouch),
    firstStrike: Boolean(spec.firstStrike),
    hexproof: Boolean(spec.hexproof),
    tempTrample: false,
    tempFirstStrike: false,
    manaTap: spec.manaTap ? [...spec.manaTap] : null,
    doublesEtb: Boolean(spec.doublesEtb),
    defilerAura: Boolean(spec.defilerAura),
    vaultbornTrigger: Boolean(spec.vaultbornTrigger),
    dies: spec.dies || null,
    desc: spec.desc || ''
  };
  if (spec.powEqLands) {
    const landStat = Math.max(cr.pow || 7, team.lands.length);
    cr.pow = landStat;
    cr.tgh = landStat;
  }
  team.creatures.push(cr);
  emit(game, { kind: 'summon', team: teamId, creatureUid: cr.uid, icon: cr.icon, name: cr.name });
  return cr;
}

function resolveRampEffect(game, seatId, rampLandCode, count = 1, tapped = true) {
  for (let i = 0; i < count; i++) {
    const landTpl =
      rampLandCode === 'EVERYWHERE'
        ? MTG_LANDS.everywhere_land
        : rampLandCode === 'BG'
        ? MTG_LANDS.overgrown_tomb
        : rampLandCode && rampLandCode.length === 2
        ? getDualLandForPair(rampLandCode[0], rampLandCode[1])
        : getBasicLandForColor(rampLandCode || 'G');
    addLandToBattlefield(game, seatId, landTpl, { tapped, freeRamp: true });
  }
  const seat = game.seats[seatId];
  pushLog(game, `🌱 ${seat.name} RAMPS +${count} Land${count > 1 ? 's' : ''} onto the battlefield (${seat.lands.length} total)!`);
}

function cleanupDeadCreatures(game) {
  ['blue', 'red'].forEach((tid) => {
    const team = game.teams[tid];
    const dead = team.creatures.filter((cr) => cr.destroyed || cr.damageMarked >= effTgh(cr));
    if (!dead.length) return;
    const deadIds = new Set(dead.map((d) => d.uid));
    team.creatures = team.creatures.filter((cr) => !deadIds.has(cr.uid));

    // Clean references in active combat
    game.combat.attackers = game.combat.attackers.filter((uid) => !deadIds.has(uid));
    Object.keys(game.combat.blocks).forEach((atkUid) => {
      if (deadIds.has(atkUid)) delete game.combat.blocks[atkUid];
      else game.combat.blocks[atkUid] = (game.combat.blocks[atkUid] || []).filter((bUid) => !deadIds.has(bUid));
    });

    dead.forEach((d) => {
      emit(game, { kind: 'creature_die', team: tid, creatureUid: d.uid, name: d.name, icon: d.icon });
      if (d.dies?.summonCount && d.dies?.token) {
        for (let i = 0; i < d.dies.summonCount; i++) {
          spawnMtgCreature(game, tid, d.ownerSeat, d.dies.token);
        }
        pushLog(game, `🐛 ${d.name} splits into ${d.dies.summonCount}× ${d.dies.token.name} (${d.dies.token.pow}/${d.dies.token.tgh})!`);
      }
      if (d.dies?.rebornToken) {
        const rb = d.dies.rebornToken;
        spawnMtgCreature(game, tid, d.ownerSeat, rb);
        pushLog(game, `🦖 ${d.name} returns as ${rb.icon || '🤖'} ${rb.name} (${rb.pow}/${rb.tgh})!`);
      }
    });
  });
  checkMtgVictory(game);
}

export function playMtgCardFromHand(game, seatId, cardUid, target = null) {
  const seat = game.seats[seatId];
  if (!seat) return false;
  const idx = seat.hand.findIndex((c) => c.uid === cardUid);
  if (idx < 0) return false;
  const card = seat.hand[idx];
  if (!canPlayMtgCard(game, seatId, card)) return false;

  // LAND PLAY
  if (card.type === 'land') {
    seat.hand.splice(idx, 1);
    seat.landPlayedThisTurn = true;
    addLandToBattlefield(game, seatId, card, { tapped: false, freeRamp: false });
    pushLog(game, `${card.icon} ${seat.name} played ${card.name} (${seat.lands.length} lands).`);
    sortMtgSeatHand(game, seatId);
    getTeamSeatIds(seat.team, game).forEach((sid) => { if (sid !== seatId) sortMtgSeatHand(game, sid); });
    return true;
  }

  // PAY MANA VIA SHARED-TEAM SMART AUTO-TAPPER (Auto-casts Dark Ritual ONLY when needed to cover cost!)
  // Fully atomic: snapshots lands/dorks/pool/hands so a failed ritual sub-plan NEVER wastes mana or drops cards!
  const plan = solveManaPayment(game, seatId, card.cost, { allowAutoRituals: true, excludeCardUid: card.uid });
  if (!plan) return false;
  const myTeam = game.teams[seat.team];
  if (plan.autoRituals && plan.autoRituals.length > 0) {
    const teamPool = myTeam.pool || seat.pool;
    const snapPool = { ...teamPool };
    const snapLands = (myTeam.lands || []).map((l) => [l, l.tapped]);
    const snapDorks = (myTeam.creatures || []).map((d) => [d, d.tapped]);
    const snapHands = new Map();
    const snapPlayed = new Map();
    plan.autoRituals.forEach((ar) => {
      const rs = game.seats[ar.seatId];
      if (rs && !snapHands.has(ar.seatId)) {
        snapHands.set(ar.seatId, [...rs.hand]);
        snapPlayed.set(ar.seatId, rs.cardsPlayed);
      }
    });
    const rollbackRituals = () => {
      ['W', 'U', 'B', 'R', 'G'].forEach((c) => { teamPool[c] = snapPool[c] || 0; });
      snapLands.forEach(([l, was]) => { l.tapped = was; });
      snapDorks.forEach(([d, was]) => { d.tapped = was; });
      snapHands.forEach((hCopy, sid) => {
        if (game.seats[sid]) {
          game.seats[sid].hand = hCopy;
          game.seats[sid].cardsPlayed = snapPlayed.get(sid) || 0;
        }
      });
    };

    const ritualNotices = [];
    for (const ar of plan.autoRituals) {
      const rSeat = game.seats[ar.seatId];
      if (!rSeat) { rollbackRituals(); return false; }
      const rIdx = rSeat.hand.findIndex((c) => c.uid === ar.cardUid);
      if (rIdx < 0) { rollbackRituals(); return false; }
      const rCard = rSeat.hand[rIdx];
      const rPlan = solveManaPaymentDirect(game, ar.seatId, rCard.cost);
      if (!rPlan) { rollbackRituals(); return false; }
      commitManaPayment(game, rSeat, rPlan);
      rSeat.hand.splice(rIdx, 1);
      rSeat.cardsPlayed += 1;
      Object.entries(rCard.fx?.addPool || {}).forEach(([col, amt]) => {
        teamPool[col] = (teamPool[col] || 0) + (Number(amt) || 0);
      });
      ritualNotices.push({ seatId: ar.seatId, rCard });
    }
    const finalPlan = solveManaPaymentDirect(game, seatId, card.cost);
    if (!finalPlan) {
      rollbackRituals();
      return false;
    }
    ritualNotices.forEach(({ seatId: rSid, rCard }) => {
      emit(game, {
        kind: 'auto_ritual',
        seatId: rSid,
        team: seat.team,
        cardName: rCard.name,
        icon: rCard.icon || '🕯️',
        forCardName: card.name
      });
      pushLog(game, `🕯️ Auto-cast ${rCard.icon || '🕯️'} ${rCard.name} to pay for ${card.icon} ${card.name}!`);
    });
    commitManaPayment(game, seat, finalPlan);
  } else {
    commitManaPayment(game, seat, plan);
  }
  const curIdx = seat.hand.findIndex((c) => c.uid === cardUid);
  if (curIdx < 0) return false;
  seat.hand.splice(curIdx, 1);
  seat.cardsPlayed += 1;

  const enemyTid = getEnemyTeamId(seat.team);
  const enemyTeam = game.teams[enemyTid];

  emit(game, { kind: 'cast_spell', seatId, team: seat.team, cardName: card.name, icon: card.icon, cardType: card.type });

  // 🌱 UP THE BEANSTALK passive trigger: whenever you cast a MV 5+ spell, draw +1 per Beanstalk!
  const castMv = getTotalManaCost(card.cost || {});
  if (castMv >= 5 && (myTeam.beanstalks || 0) > 0) {
    for (let i = 0; i < myTeam.beanstalks; i++) drawMtgCard(game, seatId);
    pushLog(game, `🌱 Up the Beanstalk triggers on ${card.name} (MV ${castMv}) — Draw ${myTeam.beanstalks}!`);
  }

  // 🐍 DEFILER OF VIGOR passive trigger: whenever you cast a Green spell, ALL allies gain +1/+1!
  if ((card.colors || []).includes('G') && myTeam.creatures.some((m) => m.defilerAura)) {
    const bonus = 1 + (myTeam.innkeeperTalents || 0);
    myTeam.creatures.forEach((m) => {
      m.permPow += bonus;
      m.permTgh += bonus;
      emit(game, { kind: 'buff', team: seat.team, creatureUid: m.uid });
    });
    pushLog(game, `🐍 Defiler of Vigor triggers! ALL allies gain +${bonus}/+${bonus}!`);
  }

  // CREATURE SPELL
  if (card.type === 'creature') {
    const cr = spawnMtgCreature(game, seat.team, seatId, card);
    pushLog(game, `🃏 ${seat.name} summoned ${card.icon} ${card.name} (${effPow(cr)}/${effTgh(cr)})!`);
    const etbMult = myTeam.creatures.some((m) => m.doublesEtb && m.uid !== cr.uid) ? 2 : 1;
    if (etbMult > 1 && card.etb) {
      pushLog(game, `👑 Elesh Norn, Mother of Machines DOUBLES ${card.name}’s ETB trigger!`);
    }
    // 🦖 VAULTBORN TYRANT passive trigger when another 4+ power creature enters!
    if (effPow(cr) >= 4) {
      const tyrants = myTeam.creatures.filter((m) => m.vaultbornTrigger && m.uid !== cr.uid).length;
      if (tyrants > 0) {
        changeTeamHp(game, seat.team, 3 * tyrants * etbMult, { label: 'Vaultborn Tyrant' });
        for (let i = 0; i < tyrants * etbMult; i++) drawMtgCard(game, seatId);
        pushLog(game, `🦖 Vaultborn Tyrant triggers on ${card.name}! +${3 * tyrants * etbMult} Life & Draw ${tyrants * etbMult}!`);
      }
    }
    if (cr && card.etb) {
      const etb = card.etb;
      for (let etbRun = 0; etbRun < etbMult; etbRun++) {
        if (etb.rampLand) resolveRampEffect(game, seatId, etb.rampLand, etb.rampCount || 1, etb.tapped !== false);
        if (etb.draw) { for (let i = 0; i < etb.draw; i++) drawMtgCard(game, seatId); }
        if (etb.summonCount && etb.token) {
          for (let i = 0; i < etb.summonCount; i++) spawnMtgCreature(game, seat.team, seatId, etb.token);
          pushLog(game, `✨ ${card.name} summons ${etb.summonCount}× ${etb.token.name} (${etb.token.pow}/${etb.token.tgh})!`);
        }
        if (etb.healTeam) changeTeamHp(game, seat.team, etb.healTeam, { label: card.name });
        if (etb.drainTeam) {
          changeTeamHp(game, enemyTid, -etb.drainTeam, { attackerSeatId: seatId, label: card.name });
          changeTeamHp(game, seat.team, etb.drainTeam, { label: card.name });
          pushLog(game, `🌑 ${card.name} drains ${etb.drainTeam} Team Life!`);
        }
        if (etb.faceDmg) changeTeamHp(game, enemyTid, -etb.faceDmg, { attackerSeatId: seatId, label: card.name });
        if (etb.dmgRandomEnemy && enemyTeam.creatures.length) {
          const pick = enemyTeam.creatures[Math.floor(Math.random() * enemyTeam.creatures.length)];
          pick.damageMarked += etb.dmgRandomEnemy;
          emit(game, { kind: 'creature_dmg', team: enemyTid, creatureUid: pick.uid, amount: etb.dmgRandomEnemy });
          pushLog(game, `💥 ${card.name} stomps ${pick.name} for ${etb.dmgRandomEnemy} dmg!`);
        }
        if (etb.buffStrongestAlly) {
          const others = myTeam.creatures.filter((m) => m.uid !== cr.uid);
          const tgt = others.sort((a, b) => effPow(b) - effPow(a))[0] || cr;
          const inc = etb.buffStrongestAlly + (myTeam.innkeeperTalents || 0);
          tgt.permPow += inc;
          tgt.permTgh += inc;
          emit(game, { kind: 'buff', team: seat.team, creatureUid: tgt.uid });
          pushLog(game, `💪 ${card.name} empowers ${tgt.name} by +${inc}/+${inc}!`);
        }
        if (etb.overrunByLands) {
          const x = Math.max(4, myTeam.lands.length);
          spawnMtgCreature(game, seat.team, seatId, { name: 'Phyrexian Horror', pow: x, tgh: x, icon: '🌿', trample: true });
          myTeam.creatures.forEach((m) => {
            m.tempPow += Math.min(8, Math.max(3, Math.floor(x * 0.6)));
            m.tempTgh += Math.min(8, Math.max(3, Math.floor(x * 0.6)));
            m.tempTrample = true;
            emit(game, { kind: 'buff', team: seat.team, creatureUid: m.uid });
          });
          pushLog(game, `🧝‍♀️ Nissa summons a ${x}/${x} Horror & OVERRUNS all allies with Trample!`);
        }
        if (etb.teamTempPow || etb.teamTempTgh || etb.grantTeamTrample) {
          myTeam.creatures.forEach((m) => {
            m.tempPow += etb.teamTempPow || 0;
            m.tempTgh += etb.teamTempTgh || 0;
            if (etb.grantTeamTrample) m.tempTrample = true;
            emit(game, { kind: 'buff', team: seat.team, creatureUid: m.uid });
          });
          pushLog(game, `🦖 ${card.name} roars! ALL allies gain +${etb.teamTempPow || 0}/+${etb.teamTempTgh || 0}${etb.grantTeamTrample ? ' & Trample' : ''}!`);
        }
        if (etb.teamPermPow || etb.teamPermTgh) {
          const extra = myTeam.innkeeperTalents || 0;
          myTeam.creatures.forEach((m) => {
            if (m.uid === cr.uid) return;
            m.permPow += (etb.teamPermPow || 0) + extra;
            m.permTgh += (etb.teamPermTgh || 0) + extra;
          });
        }
        if (etb.millEnemy) {
          let milled = 0;
          const enemySeatIds = getTeamSeatIds(enemyTid, game);
          for (let mi = 0; mi < etb.millEnemy; mi++) {
            const es = game.seats[enemySeatIds[mi % enemySeatIds.length]];
            if (es && es.deck.length > 0) { es.deck.pop(); milled += 1; }
          }
          const psychicDmg = Math.max(1, Math.floor(etb.millEnemy / 2));
          changeTeamHp(game, enemyTid, -psychicDmg, { attackerSeatId: seatId, label: `${card.name} Mill` });
          pushLog(game, `🌀 ${card.name} mills ${milled} cards & deals ${psychicDmg} Psychic Mill dmg!`);
        }
        if (etb.webOfLifeCheat) {
          const deckIdx = seat.deck.reduce((best, c, i) => (c.type === 'creature' && (best < 0 || (c.pow || 0) > (seat.deck[best].pow || 0)) ? i : best), -1);
          if (deckIdx >= 0) {
            const cheated = seat.deck.splice(deckIdx, 1)[0];
            const sp = spawnMtgCreature(game, seat.team, seatId, cheated);
            pushLog(game, `🦖 ${card.name} cheats ${cheated.icon || '✨'} ${cheated.name} (${effPow(sp)}/${effTgh(sp)}) FREE!`);
          }
        }
      }
      cleanupDeadCreatures(game);
    }
    sortMtgSeatHand(game, seatId);
    getTeamSeatIds(seat.team, game).forEach((sid) => { if (sid !== seatId) sortMtgSeatHand(game, sid); });
    return true;
  }

  // INSTANT OR SORCERY
  const fx = card.fx || {};
  pushLog(game, `✨ ${seat.name} cast ${card.icon} ${card.name}!`);

  if (fx.addBeanstalk) {
    myTeam.beanstalks = (myTeam.beanstalks || 0) + fx.addBeanstalk;
    pushLog(game, `🌱 Up the Beanstalk active (×${myTeam.beanstalks}) — every 5+ MV spell draws +${myTeam.beanstalks}!`);
  }
  if (fx.innkeeperTalent) {
    myTeam.innkeeperTalents = (myTeam.innkeeperTalents || 0) + fx.innkeeperTalent;
    const strongest = [...myTeam.creatures].sort((a, b) => effPow(b) - effPow(a))[0];
    if (strongest) strongest.hexproof = true;
    pushLog(game, `🏡 Innkeeper's Talent leveled up (×${myTeam.innkeeperTalents}) — counters amplified & Hexproof ward active!`);
  }
  if (fx.teamPermPow || fx.teamPermTgh) {
    myTeam.creatures.forEach((m) => {
      m.permPow += fx.teamPermPow || 0;
      m.permTgh += fx.teamPermTgh || 0;
      emit(game, { kind: 'buff', team: seat.team, creatureUid: m.uid });
    });
  }
  if (fx.summonToken) {
    spawnMtgCreature(game, seat.team, seatId, fx.summonToken);
    pushLog(game, `✨ ${card.name} creates ${fx.summonToken.icon || '✨'} ${fx.summonToken.name} (${fx.summonToken.pow}/${fx.summonToken.tgh})!`);
  }
  if (fx.exileAllEnemiesIncubate) {
    const exiledCount = enemyTeam.creatures.length;
    enemyTeam.creatures.forEach((m) => { m.destroyed = true; m.dies = null; });
    const size = Math.max(4, exiledCount + 3);
    spawnMtgCreature(game, seat.team, seatId, { name: 'Phyrexian Incubator', pow: size, tgh: size, icon: '☀️', vigilance: true, trample: true });
    pushLog(game, `☀️ SUNFALL exiles ${exiledCount} enemies & Incubates a ${size}/${size} Phyrexian Titan!`);
  }
  if (fx.starfallInvoke) {
    const wiped = enemyTeam.creatures.length;
    enemyTeam.creatures.forEach((m) => { m.destroyed = true; });
    spawnMtgCreature(game, seat.team, seatId, { name: 'Starfall Seraph', pow: 6, tgh: 6, icon: '🌠', flying: true, lifelink: true });
    pushLog(game, `🌠 STARFALL INVOCATION wipes ${wiped} enemies & reanimates a 6/6 Flying Lifelink Seraph!`);
  }
  if (fx.splitUp) {
    const tappedFoes = enemyTeam.creatures.filter((m) => m.tapped);
    const victims = tappedFoes.length ? tappedFoes : enemyTeam.creatures.filter((m) => effPow(m) <= 4);
    victims.forEach((m) => { m.destroyed = true; emit(game, { kind: 'creature_dmg', team: enemyTid, creatureUid: m.uid, amount: 99 }); });
    pushLog(game, `⚡ Split Up destroys ${victims.length} enemy creature${victims.length === 1 ? '' : 's'}!`);
  }
  if (fx.doubleBiggestPow && myTeam.creatures.length) {
    const big = [...myTeam.creatures].sort((a, b) => effPow(b) - effPow(a))[0];
    if (big) {
      const gain = effPow(big);
      big.tempPow += gain;
      emit(game, { kind: 'buff', team: seat.team, creatureUid: big.uid });
      pushLog(game, `🍄 Skullspore Nexus DOUBLES ${big.name}’s power (+${gain}/+0)!`);
    }
  }
  if (fx.webOfLifeCheat || fx.reanimateBig) {
    const handCr = seat.hand.filter((c) => c.type === 'creature').sort((a, b) => (b.pow || 0) - (a.pow || 0))[0];
    let cheated = null;
    if (handCr) {
      const hi = seat.hand.findIndex((c) => c.uid === handCr.uid);
      if (hi >= 0) seat.hand.splice(hi, 1);
      cheated = handCr;
    } else {
      const deckIdx = seat.deck.reduce((best, c, i) => (c.type === 'creature' && (best < 0 || (c.pow || 0) > (seat.deck[best].pow || 0)) ? i : best), -1);
      if (deckIdx >= 0) cheated = seat.deck.splice(deckIdx, 1)[0];
    }
    if (cheated) {
      const spawned = spawnMtgCreature(game, seat.team, seatId, cheated);
      pushLog(game, `${card.icon || '⚰️'} ${card.name} puts ${cheated.icon || '🦖'} ${cheated.name} (${effPow(spawned)}/${effTgh(spawned)}) straight onto the battlefield!`);
    } else {
      spawnMtgCreature(game, seat.team, seatId, { name: 'Reanimated Titan', pow: 7, tgh: 7, icon: '💀', trample: true });
    }
  }
  if (fx.millEnemy) {
    let milled = 0;
    const enemySeatIds = getTeamSeatIds(enemyTid, game);
    for (let mi = 0; mi < fx.millEnemy; mi++) {
      const es = game.seats[enemySeatIds[mi % enemySeatIds.length]];
      if (es && es.deck.length > 0) { es.deck.pop(); milled += 1; }
    }
    const psychicDmg = Math.max(2, Math.floor(fx.millEnemy * 0.55));
    changeTeamHp(game, enemyTid, -psychicDmg, { attackerSeatId: seatId, label: `${card.name} Mill` });
    pushLog(game, `🌀 ${card.name} mills ${milled} enemy cards & deals ${psychicDmg} Mill dmg!`);
  }
  if (fx.bounceAllEnemy && enemyTeam.creatures.length) {
    const bounced = enemyTeam.creatures.splice(0, enemyTeam.creatures.length);
    bounced.forEach((cr) => {
      const owner = game.seats[cr.ownerSeat] || game.seats[getTeamSeatIds(enemyTid, game)[0]];
      if (owner) owner.hand.push(instantiateMtgCard({ ...cr, damageMarked: 0, tapped: false }, owner.id));
    });
    pushLog(game, `🌪️ ${card.name} bounces ALL ${bounced.length} enemy creatures back to hand!`);
  }
  if (fx.untapAllAllies) {
    myTeam.creatures.forEach((m) => { m.tapped = false; m.sick = false; });
    pushLog(game, `⏳ ${card.name} untaps ALL friendly creatures for another assault!`);
  }
  if (fx.faceDmg) {
    changeTeamHp(game, enemyTid, -fx.faceDmg, { attackerSeatId: seatId, label: card.name });
  }

  if (fx.addPool) {
    const teamPool = myTeam.pool || seat.pool;
    Object.entries(fx.addPool).forEach(([col, amt]) => {
      teamPool[col] = (teamPool[col] || 0) + amt;
    });
    pushLog(game, `🕯️ ${seat.name} channels Dark Ritual (+3 💀 Shared Team Black Mana)!`);
  }
  if (fx.rampLand) resolveRampEffect(game, seatId, fx.rampLand, fx.rampCount || 1, fx.tapped !== false);
  if (fx.addLandToHand) {
    seat.hand.push(instantiateMtgCard(getBasicLandForColor(fx.addLandToHand), seatId));
  }
  if (fx.selfDmg) changeTeamHp(game, seat.team, -fx.selfDmg, { label: card.name });
  if (fx.draw) { for (let i = 0; i < fx.draw; i++) drawMtgCard(game, seatId); }
  if (fx.healTeam) changeTeamHp(game, seat.team, fx.healTeam, { label: card.name });
  if (fx.enemyHeal) changeTeamHp(game, enemyTid, fx.enemyHeal, { label: card.name });

  if (fx.teamTempPow || fx.teamTempTgh) {
    myTeam.creatures.forEach((m) => {
      m.tempPow += fx.teamTempPow || 0;
      m.tempTgh += fx.teamTempTgh || 0;
      emit(game, { kind: 'buff', team: seat.team, creatureUid: m.uid });
    });
  }
  if (fx.aoeEnemyCreatures || fx.aoeEnemy) {
    const aoeAmt = fx.aoeEnemyCreatures || fx.aoeEnemy;
    enemyTeam.creatures.forEach((m) => {
      if (aoeAmt >= 50) m.destroyed = true;
      else m.damageMarked += aoeAmt;
      emit(game, { kind: 'creature_dmg', team: enemyTid, creatureUid: m.uid, amount: aoeAmt });
    });
  }
  if (fx.tapEnemies) {
    const untapped = enemyTeam.creatures.filter((m) => !m.tapped && !m.hexproof);
    untapped.slice(0, fx.tapEnemies).forEach((m) => {
      m.tapped = true;
      emit(game, { kind: 'tap_fx', team: enemyTid, creatureUid: m.uid });
    });
  }

  // Targeted Instant/Sorcery Resolution
  if (target) {
    if (target.kind === 'ally_creature') {
      const ally = myTeam.creatures.find((m) => m.uid === target.uid);
      if (ally) {
        ally.tempPow += fx.tempPow || 0;
        ally.tempTgh += fx.tempTgh || 0;
        if (fx.grantFirstStrike) ally.tempFirstStrike = true;
        if (fx.grantTrample) ally.tempTrample = true;
        emit(game, { kind: 'buff', team: seat.team, creatureUid: ally.uid });
        pushLog(game, `💪 ${ally.name} surges to ${effPow(ally)}/${effTgh(ally)}!`);
      }
    } else if (target.kind === 'enemy_creature') {
      const foe = enemyTeam.creatures.find((m) => m.uid === target.uid && !m.hexproof);
      if (foe) {
        if (fx.destroy) {
          foe.destroyed = true;
          emit(game, { kind: 'creature_dmg', team: enemyTid, creatureUid: foe.uid, amount: 99 });
          pushLog(game, `☠️ ${foe.name} was destroyed by ${card.name}!`);
        } else if (fx.bounce) {
          enemyTeam.creatures = enemyTeam.creatures.filter((m) => m.uid !== foe.uid);
          game.combat.attackers = game.combat.attackers.filter((u) => u !== foe.uid);
          delete game.combat.blocks[foe.uid];
          const owner = game.seats[foe.ownerSeat];
          if (owner) {
            owner.hand.push(instantiateMtgCard({ ...foe, type: 'creature', cost: foe.cost || { generic: 2 } }, foe.ownerSeat));
          }
          pushLog(game, `🌀 ${foe.name} bounced back to hand!`);
        } else if (fx.dmg) {
          foe.damageMarked += fx.dmg;
          emit(game, { kind: 'creature_dmg', team: enemyTid, creatureUid: foe.uid, amount: fx.dmg });
        }
      }
    } else if (target.kind === 'face') {
      if (fx.dmg) changeTeamHp(game, enemyTid, -fx.dmg, { attackerSeatId: seatId, label: card.name });
    }
  } else if (fx.dmg && card.target === 'enemy_any') {
    changeTeamHp(game, enemyTid, -fx.dmg, { attackerSeatId: seatId, label: card.name });
  }

  cleanupDeadCreatures(game);
  sortMtgSeatHand(game, seatId);
  getTeamSeatIds(seat.team, game).forEach((sid) => { if (sid !== seatId) sortMtgSeatHand(game, sid); });
  return true;
}

// =========================================================================
// ⚔️ AUTHENTIC MTG COMBAT PHASES (Declare Attackers -> Blockers -> Damage!)
// =========================================================================
export function canCreatureAttack(game, cr) {
  if (!cr || cr.team !== game.turnTeam) return false;
  if (cr.tapped || effPow(cr) <= 0) return false;
  if (cr.sick && !cr.haste) return false;
  return true;
}

export function canCreatureBlockAttacker(blocker, attacker) {
  if (!blocker || !attacker) return false;
  if (blocker.team === attacker.team) return false;
  if (blocker.tapped) return false;
  // Authentic MTG Flying rule: Flying creatures can ONLY be blocked by Flying or Reach!
  if (attacker.flying && !blocker.flying && !blocker.reach) return false;
  return true;
}

export function enterDeclareAttackersPhase(game) {
  if (game.status !== 'playing' || game.phase !== 'main1') return false;
  const myTeam = game.teams[game.turnTeam];
  const ready = myTeam.creatures.filter((cr) => canCreatureAttack(game, cr));
  if (ready.length === 0) {
    // No ready attackers -> skip straight to end turn / main2 cleanly!
    game.phase = 'main2';
    return false;
  }
  game.phase = 'declare_attackers';
  game.combat.attackers = [];
  game.combat.blocks = {};
  emit(game, { kind: 'phase', phase: 'declare_attackers', team: game.turnTeam });
  return true;
}

export function toggleAttacker(game, creatureUid) {
  if (game.phase !== 'declare_attackers') return false;
  const team = game.teams[game.turnTeam];
  const cr = team.creatures.find((m) => m.uid === creatureUid);
  if (!cr || !canCreatureAttack(game, cr)) return false;
  const i = game.combat.attackers.indexOf(creatureUid);
  if (i >= 0) game.combat.attackers.splice(i, 1);
  else game.combat.attackers.push(creatureUid);
  return true;
}

// =========================================================================
// 🧠 EXACT MTG COMBAT SIMULATOR, TOURNAMENT AUTO-BLOCK & SMART AUTO-ATTACK
// =========================================================================
function evaluateCreatureValue(cr) {
  if (!cr) return 0;
  const base = effPow(cr) * 1.35 + effTgh(cr) * 0.85;
  const kwBonus =
    (cr.flying ? 1.5 : 0) +
    (hasKw(cr, 'trample') ? 1.4 : 0) +
    (cr.deathtouch ? 2.4 : 0) +
    (cr.lifelink ? 1.8 : 0) +
    (hasKw(cr, 'firstStrike') ? 1.6 : 0) +
    (cr.vigilance ? 1.1 : 0) +
    (cr.reach ? 0.5 : 0) +
    (cr.hexproof ? 1.0 : 0) +
    (cr.manaTap ? 2.2 : 0) +
    (cr.dies?.summonCount ? 3.5 : 0);
  return base + kwBonus;
}

// Pure exact simulation of ONE attacking lane (1 Attacker vs 0..N Blockers).
// Mirrors resolveCombatDamage() 1-for-1: First Strike -> Regular Strike -> Deathtouch -> Trample -> Lifelink!
export function simulateCombatLane(attacker, blockers = []) {
  if (!attacker) {
    return {
      attDies: false,
      deadBlockerUids: [],
      survivingBlockerUids: [],
      faceDmg: 0,
      faceDmgPrevented: 0,
      attHeal: 0,
      blkHeal: 0,
      summaryTag: '',
      outcomeTone: 'neutral'
    };
  }
  const attPow = effPow(attacker);
  const attTgh = effTgh(attacker);
  let attDmg = attacker.damageMarked || 0;
  let attDead = Boolean(attacker.destroyed || attDmg >= attTgh);
  const attFS = hasKw(attacker, 'firstStrike');
  const attDT = Boolean(attacker.deathtouch);
  const attTrample = hasKw(attacker, 'trample');
  const attLL = Boolean(attacker.lifelink);

  const blkStates = (blockers || []).filter(Boolean).map((b) => ({
    uid: b.uid,
    cr: b,
    pow: effPow(b),
    tgh: effTgh(b),
    dmg: b.damageMarked || 0,
    dead: Boolean(b.destroyed || (b.damageMarked || 0) >= effTgh(b)),
    fs: hasKw(b, 'firstStrike'),
    dt: Boolean(b.deathtouch),
    ll: Boolean(b.lifelink)
  }));

  let faceDmg = 0;
  let attHeal = 0;
  let blkHeal = 0;
  const wasBlockedInitially = blkStates.some((b) => !b.dead);

  const runStep = (firstStrikeOnly) => {
    if (attDead) return;
    const aliveBlks = blkStates.filter((b) => !b.dead);
    const attStrikesNow = firstStrikeOnly ? attFS : !attFS;

    if (!wasBlockedInitially) {
      if (attStrikesNow && attPow > 0) {
        faceDmg += attPow;
        if (attLL) attHeal += attPow;
      }
      return;
    }

    if (aliveBlks.length === 0) return;

    if (attStrikesNow && attPow > 0) {
      let remPow = attPow;
      let dealt = 0;
      aliveBlks.forEach((b, idx) => {
        if (remPow <= 0) return;
        const needToKill = attDT ? 1 : Math.max(1, b.tgh - b.dmg);
        const isLast = idx === aliveBlks.length - 1;
        const assign = attTrample || !isLast ? Math.min(remPow, needToKill) : remPow;
        remPow -= assign;
        dealt += assign;
        b.dmg += assign;
        if (attDT && assign > 0) b.dead = true;
      });
      if (remPow > 0 && attTrample) {
        faceDmg += remPow;
        dealt += remPow;
      }
      if (attLL && dealt > 0) attHeal += dealt;
    }

    aliveBlks.forEach((b) => {
      const blkStrikesNow = firstStrikeOnly ? b.fs : !b.fs;
      if (!blkStrikesNow || b.pow <= 0) return;
      attDmg += b.pow;
      if (b.dt && b.pow > 0) attDead = true;
      if (b.ll) blkHeal += b.pow;
    });

    if (attDmg >= attTgh) attDead = true;
    aliveBlks.forEach((b) => {
      if (b.dmg >= b.tgh) b.dead = true;
    });
  };

  runStep(true);
  runStep(false);

  const deadBlockerUids = blkStates.filter((b) => b.dead).map((b) => b.uid);
  const survivingBlockerUids = blkStates.filter((b) => !b.dead).map((b) => b.uid);
  const faceDmgPrevented = Math.max(0, attPow - faceDmg);

  // Human-readable predicted outcome label (from defender's perspective when defending, clear for both!)
  let summaryTag = '';
  let outcomeTone = 'neutral';
  if (!wasBlockedInitially) {
    summaryTag = `💥 Unblocked → -${faceDmg} ❤️`;
    outcomeTone = 'danger';
  } else if (attDead && deadBlockerUids.length === 0) {
    summaryTag = `🏆 Kills Attacker · Blocker Lives!`;
    outcomeTone = 'win';
  } else if (attDead && deadBlockerUids.length > 0 && survivingBlockerUids.length > 0) {
    summaryTag = `⚔️ Kills Attacker (${deadBlockerUids.length} dies, ${survivingBlockerUids.length} lives)${faceDmg > 0 ? ` · -${faceDmg} ❤️` : ''}`;
    outcomeTone = 'trade';
  } else if (attDead && deadBlockerUids.length > 0) {
    summaryTag = `⚔️ Trade (Both Die)${faceDmg > 0 ? ` · -${faceDmg} ❤️ Trample` : ''}`;
    outcomeTone = 'trade';
  } else if (!attDead && deadBlockerUids.length === 0) {
    summaryTag = faceDmg > 0 ? `🛡️ Bounce · -${faceDmg} ❤️ Trample` : `🛡️ Clean Block (0 Dmg · Both Live)`;
    outcomeTone = faceDmg > 0 ? 'warn' : 'safe';
  } else {
    summaryTag = faceDmg > 0
      ? `💀 Blocker Dies · -${faceDmg} ❤️ Trample`
      : `🛡️ Chump Block (0 Dmg · Blocker Dies)`;
    outcomeTone = faceDmg > 0 ? 'danger' : 'warn';
  }

  return {
    attDies: attDead,
    deadBlockerUids,
    survivingBlockerUids,
    faceDmg,
    faceDmgPrevented,
    attHeal,
    blkHeal,
    summaryTag,
    outcomeTone
  };
}

// Pure Tournament-Grade Auto-Block Solver (Clean Kills -> Deathtouch/Value Trades -> Double-Blocks -> Free Soaks -> Lethal Survival!)
function computeOptimalBlocks(attackers, defBlockers, defHp, { mmrSkill = 1.0 } = {}) {
  const blocks = {};
  (attackers || []).forEach((a) => { blocks[a.uid] = []; });
  if (!attackers?.length || !defBlockers?.length) return blocks;

  // Mana gainers (Llanowar Elves, Birds of Paradise, Elves of Deep Shadow) NEVER auto-block!
  const avail = defBlockers.filter((b) => !isManaGainerCreature(b));
  if (!avail.length) return blocks;
  // Prioritize Flying attackers first (scarce Flying/Reach blockers), then biggest threats (Power + Trample + Lifelink)
  const orderedAtts = [...attackers].sort((a, b) => {
    const flyDiff = (b.flying ? 1 : 0) - (a.flying ? 1 : 0);
    if (flyDiff !== 0) return flyDiff;
    const score = (x) => effPow(x) * 1.4 + (hasKw(x, 'trample') ? 2.4 : 0) + (x.lifelink ? 2.0 : 0) + (x.deathtouch ? 1.2 : 0);
    return score(b) - score(a);
  });

  const blockerReservePenalty = (b, att) =>
    // Avoid wasting Flying/Reach on ground attackers or risking Mana Dorks unnecessarily
    ((!att.flying && (b.flying || b.reach)) ? 1.1 : 0) + (b.manaTap ? 1.4 : 0);

  // PASS 1: Clean Kills (Blocker kills attacker & SURVIVES!) — use cheapest winning blocker!
  orderedAtts.forEach((att) => {
    if (blocks[att.uid].length) return;
    const legal = avail.filter((b) => canCreatureBlockAttacker(b, att));
    let best = null;
    let bestCost = Infinity;
    legal.forEach((b) => {
      const sim = simulateCombatLane(att, [b]);
      if (sim.attDies && sim.deadBlockerUids.length === 0) {
        const cost = evaluateCreatureValue(b) + blockerReservePenalty(b, att) - sim.blkHeal * 0.4;
        if (cost < bestCost) {
          bestCost = cost;
          best = b;
        }
      }
    });
    if (best) {
      blocks[att.uid].push(best.uid);
      avail.splice(avail.indexOf(best), 1);
    }
  });

  // PASS 2: High-Value Single Trades (Deathtouch snipes & favorable/even trades!)
  orderedAtts.forEach((att) => {
    if (blocks[att.uid].length) return;
    const legal = avail.filter((b) => canCreatureBlockAttacker(b, att));
    const attVal = evaluateCreatureValue(att);
    let best = null;
    let bestGain = -Infinity;
    legal.forEach((b) => {
      const sim = simulateCombatLane(att, [b]);
      if (!sim.attDies) return;
      const blkVal = evaluateCreatureValue(b);
      const gain = attVal - blkVal + sim.faceDmgPrevented * 0.48 + sim.blkHeal * 0.5 - sim.attHeal * 0.35 - blockerReservePenalty(b, att) * 0.35;
      const isDeathtouchSnipe = b.deathtouch && effPow(att) >= 3 && mmrSkill >= 0.3;
      if ((gain >= -0.45 || attVal >= blkVal * 0.94 || isDeathtouchSnipe) && gain > bestGain) {
        bestGain = gain;
        best = b;
      }
    });
    if (best) {
      blocks[att.uid].push(best.uid);
      avail.splice(avail.indexOf(best), 1);
    }
  });

  // PASS 3: Smart Double-Blocks (2 blockers team up to KILL a massive threat!)
  if (mmrSkill >= 0.45) {
    orderedAtts.forEach((att) => {
      if (blocks[att.uid].length) return;
      const legal = avail.filter((b) => canCreatureBlockAttacker(b, att));
      if (legal.length < 2) return;
      const attVal = evaluateCreatureValue(att);
      let bestPair = null;
      let bestGain = -Infinity;

      for (let i = 0; i < legal.length; i++) {
        for (let j = 0; j < legal.length; j++) {
          if (i === j) continue;
          const b1 = legal[i];
          const b2 = legal[j];
          const sim = simulateCombatLane(att, [b1, b2]);
          if (!sim.attDies) continue;
          const lostVal =
            (sim.deadBlockerUids.includes(b1.uid) ? evaluateCreatureValue(b1) : 0) +
            (sim.deadBlockerUids.includes(b2.uid) ? evaluateCreatureValue(b2) : 0);
          const gain = attVal - lostVal + sim.faceDmgPrevented * 0.45 + sim.blkHeal * 0.45 - sim.attHeal * 0.3;
          const bothLive = lostVal === 0;
          const worthIt = bothLive || gain >= 0.45 || (effPow(att) >= 5 && lostVal <= attVal * 1.12);
          if (worthIt && gain > bestGain) {
            bestGain = gain;
            bestPair = [b1, b2];
          }
        }
      }

      if (bestPair) {
        bestPair.forEach((b) => {
          blocks[att.uid].push(b.uid);
          const idx = avail.indexOf(b);
          if (idx >= 0) avail.splice(idx, 1);
        });
      }
    });
  }

  // PASS 4: Free Damage-Soak / Wall Blocks (Blocker SURVIVES without killing attacker!)
  orderedAtts.forEach((att) => {
    if (blocks[att.uid].length) return;
    const legal = avail.filter((b) => canCreatureBlockAttacker(b, att));
    let best = null;
    let bestScore = -Infinity;
    legal.forEach((b) => {
      const sim = simulateCombatLane(att, [b]);
      if (sim.deadBlockerUids.length === 0 && (sim.faceDmgPrevented >= 2 || sim.blkHeal > 0)) {
        const sc = sim.faceDmgPrevented * 1.2 + sim.blkHeal * 1.1 - evaluateCreatureValue(b) * 0.15 - blockerReservePenalty(b, att) * 0.5;
        if (sc > bestScore) {
          bestScore = sc;
          best = b;
        }
      }
    });
    if (best) {
      blocks[att.uid].push(best.uid);
      avail.splice(avail.indexOf(best), 1);
    }
  });

  // Helper: evaluate total net incoming damage to defending team given current blocks
  const calcNetIncoming = () => {
    let faceDmg = 0;
    let blkHeal = 0;
    orderedAtts.forEach((att) => {
      const blks = (blocks[att.uid] || []).map((uid) => defBlockers.find((m) => m.uid === uid)).filter(Boolean);
      const sim = simulateCombatLane(att, blks);
      faceDmg += sim.faceDmg;
      blkHeal += sim.blkHeal;
    });
    return { faceDmg, blkHeal, netDmg: faceDmg - blkHeal };
  };

  // PASS 5: Survival Chump-Blocks & Heavy Non-Trample Stops!
  while (avail.length > 0) {
    const status = calcNetIncoming();
    const mustSurvive = status.netDmg >= defHp;
    const dangerZone = status.netDmg >= Math.max(8, defHp * 0.65);

    const unblocked = orderedAtts.filter((a) => blocks[a.uid].length === 0);
    let bestChoice = null;

    unblocked.forEach((att) => {
      const legal = avail.filter((b) => canCreatureBlockAttacker(b, att));
      if (!legal.length) return;
      // Prefer cheapest non-dork first unless survival demands anything
      const sortedCheap = [...legal].sort((x, y) => {
        const dx = evaluateCreatureValue(x) + (x.manaTap && !mustSurvive ? 3.5 : 0);
        const dy = evaluateCreatureValue(y) + (y.manaTap && !mustSurvive ? 3.5 : 0);
        return dx - dy;
      });
      const cheap = sortedCheap[0];
      const sim = simulateCombatLane(att, [cheap]);
      const saved = sim.faceDmgPrevented + sim.blkHeal;
      if (saved <= 0) return;

      const cheapVal = evaluateCreatureValue(cheap);
      const shouldChump =
        mustSurvive ||
        (dangerZone && saved >= 4 && cheapVal <= saved * 1.05) ||
        (saved >= 6 && cheapVal <= 4.4 && !cheap.manaTap);

      if (shouldChump) {
        const priority = saved * 2.2 - cheapVal * 0.65;
        if (!bestChoice || priority > bestChoice.priority) {
          bestChoice = { att, blk: cheap, priority };
        }
      }
    });

    if (!bestChoice) break;
    blocks[bestChoice.att.uid].push(bestChoice.blk.uid);
    avail.splice(avail.indexOf(bestChoice.blk), 1);
  }

  // PASS 6: Emergency Multi-Soak vs Lethal Trample (stack remaining blockers on huge Trample to survive!)
  while (avail.length > 0 && calcNetIncoming().netDmg >= defHp) {
    let bestSoak = null;
    orderedAtts.forEach((att) => {
      if (!hasKw(att, 'trample')) return;
      const curBlks = (blocks[att.uid] || []).map((uid) => defBlockers.find((m) => m.uid === uid)).filter(Boolean);
      const curSim = simulateCombatLane(att, curBlks);
      if (curSim.faceDmg <= 0) return;
      const legal = avail.filter((b) => canCreatureBlockAttacker(b, att));
      legal.forEach((b) => {
        const nextSim = simulateCombatLane(att, [...curBlks, b]);
        const deltaSaved = (curSim.faceDmg - nextSim.faceDmg) + (nextSim.blkHeal - curSim.blkHeal);
        if (deltaSaved > 0) {
          const score = deltaSaved * 2.5 - evaluateCreatureValue(b) * 0.4;
          if (!bestSoak || score > bestSoak.score) {
            bestSoak = { att, blk: b, score };
          }
        }
      });
    });
    if (!bestSoak) break;
    blocks[bestSoak.att.uid].push(bestSoak.blk.uid);
    avail.splice(avail.indexOf(bestSoak.blk), 1);
  }

  return blocks;
}

// Tournament-Grade Smart Auto-Attack Solver (Exact Lethal Check -> Best-Response Wave Optimization -> Crackback Guard!)
export function computeSmartAttackers(game, teamId = game?.turnTeam) {
  if (!game || !teamId) return { attackerUids: [], isLethal: false, reason: 'none' };
  const atkTeam = game.teams[teamId];
  const defTeam = game.teams[getEnemyTeamId(teamId)];
  if (!atkTeam || !defTeam) return { attackerUids: [], isLethal: false, reason: 'none' };

  const ready = atkTeam.creatures.filter((cr) => !cr.tapped && effPow(cr) > 0 && (!cr.sick || cr.haste));
  if (!ready.length) return { attackerUids: [], isLethal: false, reason: 'none' };

  const defBlockers = defTeam.creatures.filter((cr) => !cr.tapped);
  // Mana gainers (Llanowar Elves, Birds of Paradise, Elves of Deep Shadow) NEVER auto-attack!
  const nonDorks = ready.filter((cr) => !isManaGainerCreature(cr));
  if (!nonDorks.length) return { attackerUids: [], isLethal: false, reason: 'none' };

  const evalWave = (cand) => {
    if (!cand.length) {
      return { faceDmg: 0, atkHeal: 0, defHeal: 0, atkValLost: 0, defValKilled: 0, netScore: 0, isLethal: false };
    }
    const blkMap = computeOptimalBlocks(cand, defBlockers, defTeam.hp, { mmrSkill: 1.0 });
    let faceDmg = 0;
    let atkHeal = 0;
    let defHeal = 0;
    let atkValLost = 0;
    let defValKilled = 0;
    cand.forEach((att) => {
      const blks = (blkMap[att.uid] || []).map((uid) => defBlockers.find((m) => m.uid === uid)).filter(Boolean);
      const sim = simulateCombatLane(att, blks);
      faceDmg += sim.faceDmg;
      atkHeal += sim.attHeal;
      defHeal += sim.blkHeal;
      if (sim.attDies) atkValLost += evaluateCreatureValue(att);
      sim.deadBlockerUids.forEach((uid) => {
        const d = defBlockers.find((m) => m.uid === uid);
        if (d) defValKilled += evaluateCreatureValue(d);
      });
    });
    const isLethal = faceDmg - defHeal >= defTeam.hp || faceDmg >= defTeam.hp;
    const netScore =
      faceDmg * 1.45 +
      defValKilled * 1.15 -
      atkValLost * 1.28 +
      atkHeal * 0.9 -
      defHeal * 0.65 +
      (isLethal ? 1000 : 0);
    return { faceDmg, atkHeal, defHeal, atkValLost, defValKilled, netScore, isLethal };
  };

  // 1. GUARANTEED LETHAL ALPHA STRIKE CHECK (never tapping mana gainers for auto-attack!)
  if (nonDorks.length > 0 && evalWave(nonDorks).isLethal) {
    return { attackerUids: nonDorks.map((c) => c.uid), isLethal: true, reason: 'lethal' };
  }

  // Crackback danger estimate (all opponent creatures untap on their turn!)
  const enemyCrackbackPow = defTeam.creatures.reduce((s, c) => s + effPow(c), 0);

  // 2. OPEN BOARD (Opponent has ZERO untapped blockers!)
  if (defBlockers.length === 0) {
    let picked = [...nonDorks];
    if (enemyCrackbackPow >= atkTeam.hp) {
      // Hold back just enough non-vigilance blockers to survive enemy crackback!
      const alreadyDefense = atkTeam.creatures.filter((c) => !c.tapped && !picked.includes(c));
      let remainThreat = enemyCrackbackPow - alreadyDefense.reduce((s, c) => s + Math.max(effPow(c), effTgh(c)), 0);
      const expendableDefense = picked
        .filter((c) => !c.vigilance)
        .sort((a, b) => (effTgh(b) - effPow(b)) - (effTgh(a) - effPow(a)));
      for (const defCand of expendableDefense) {
        if (remainThreat < atkTeam.hp) break;
        picked = picked.filter((x) => x.uid !== defCand.uid);
        remainThreat -= Math.max(effPow(defCand), effTgh(defCand));
      }
    }
    return { attackerUids: picked.map((c) => c.uid), isLethal: false, reason: picked.length ? 'open_board' : 'hold' };
  }

  // 3. TACTICAL BEST-RESPONSE WAVE OPTIMIZATION!
  // Seed with individually profitable attackers (unblockable flyers, dominant threats, safe vigilance, favorable trades)
  let picked = nonDorks.filter((c) => {
    const solo = evalWave([c]);
    if (solo.isLethal) return true;
    if (solo.atkValLost === 0 && (solo.faceDmg > 0 || solo.defValKilled > 0)) return true;
    if (c.vigilance && solo.netScore >= 0.4) return true;
    return solo.netScore >= 0.9;
  });

  // Greedy Add: discover wide-board floods (attacking with more bodies than opponent has blockers!)
  for (let iter = 0; iter < nonDorks.length; iter++) {
    const curScore = evalWave(picked).netScore;
    let bestAdd = null;
    let bestDelta = 0.55;
    nonDorks.forEach((c) => {
      if (picked.includes(c)) return;
      const next = evalWave([...picked, c]);
      const delta = next.netScore - curScore;
      if (delta > bestDelta) {
        bestDelta = delta;
        bestAdd = c;
      }
    });
    if (!bestAdd) break;
    picked.push(bestAdd);
  }

  // Greedy Prune: drop any attacker whose inclusion actually hurts our net combat outcome!
  for (let iter = 0; iter < picked.length; iter++) {
    const curScore = evalWave(picked).netScore;
    let worstDrop = null;
    let bestGain = 0.25;
    picked.forEach((c) => {
      const next = evalWave(picked.filter((x) => x !== c));
      const gain = next.netScore - curScore;
      if (gain > bestGain) {
        bestGain = gain;
        worstDrop = c;
      }
    });
    if (!worstDrop) break;
    picked = picked.filter((x) => x !== worstDrop);
  }

  // 4. Crackback Safety Guard (don't tap out and die to enemy counter-swing next turn!)
  const finalEval = evalWave(picked);
  if (!finalEval.isLethal && enemyCrackbackPow >= atkTeam.hp + finalEval.atkHeal) {
    const keptBlockers = atkTeam.creatures.filter((c) => !c.tapped && (!picked.includes(c) || c.vigilance));
    let defBudget = keptBlockers.reduce((s, c) => s + Math.max(effPow(c), effTgh(c)), 0);
    const holdCandidates = picked
      .filter((c) => !c.vigilance)
      .sort((a, b) => effPow(a) - effPow(b));
    for (const c of holdCandidates) {
      if (enemyCrackbackPow - defBudget < atkTeam.hp + finalEval.atkHeal) break;
      picked = picked.filter((x) => x !== c);
      defBudget += Math.max(effPow(c), effTgh(c));
    }
  }

  return { attackerUids: picked.map((c) => c.uid), isLethal: finalEval.isLethal, reason: picked.length ? 'smart' : 'hold' };
}

export function selectAllAttackers(game, { forceAll = false } = {}) {
  if (game.phase === 'main1') {
    if (!enterDeclareAttackersPhase(game)) return false;
  }
  if (game.phase !== 'declare_attackers') return false;
  const team = game.teams[game.turnTeam];
  const ready = team.creatures.filter((cr) => canCreatureAttack(game, cr));
  if (!ready.length) {
    game.combat.attackers = [];
    return false;
  }

  if (forceAll) {
    const nonDorks = ready.filter((cr) => !isManaGainerCreature(cr));
    const curSet = new Set(game.combat.attackers);
    const nonDorkUids = nonDorks.map((c) => c.uid);
    const allNonDorksSelected = nonDorkUids.length > 0 && nonDorkUids.every((u) => curSet.has(u));
    // If all non-dorks are already selected (or only dorks exist), force-select EVERY ready creature!
    const picked = allNonDorksSelected || nonDorkUids.length === 0 ? ready : nonDorks;
    game.combat.attackers = picked.map((cr) => cr.uid);
    return game.combat.attackers.length > 0;
  }

  const smart = computeSmartAttackers(game, game.turnTeam);
  game.combat.attackers = [...smart.attackerUids];
  return game.combat.attackers.length > 0;
}

export function clearAllBlockers(game) {
  if (!game || game.phase !== 'declare_blockers') return false;
  game.combat.attackers.forEach((uid) => {
    game.combat.blocks[uid] = [];
  });
  return true;
}

export function cancelDeclareAttackersToMain1(game) {
  if (!game || game.phase !== 'declare_attackers') return false;
  game.combat.attackers = [];
  game.combat.blocks = {};
  game.phase = 'main1';
  emit(game, { kind: 'phase', phase: 'main1', team: game.turnTeam });
  return true;
}

export function confirmAttackers(game) {
  if (game.phase !== 'declare_attackers') return false;
  if (game.combat.attackers.length === 0) {
    game.phase = 'main2';
    return true;
  }
  const atkTeam = game.teams[game.turnTeam];
  game.combat.attackers.forEach((uid) => {
    const cr = atkTeam.creatures.find((m) => m.uid === uid);
    if (cr && !cr.vigilance) cr.tapped = true;
  });
  game.combat.blocks = {};
  game.combat.attackers.forEach((uid) => { game.combat.blocks[uid] = []; });
  game.phase = 'declare_blockers';
  pushLog(game, `⚔️ ${game.turnTeam === 'blue' ? 'Blue Squad' : 'Evil Squad'} attacks with ${game.combat.attackers.length} creature${game.combat.attackers.length > 1 ? 's' : ''}!`);
  emit(game, { kind: 'phase', phase: 'declare_blockers', team: game.turnTeam });
  return true;
}

export function assignBlocker(game, blockerUid, attackerUid) {
  if (game.phase !== 'declare_blockers') return false;
  const defTid = getEnemyTeamId(game.turnTeam);
  const atkTeam = game.teams[game.turnTeam];
  const defTeam = game.teams[defTid];
  const blocker = defTeam.creatures.find((m) => m.uid === blockerUid);
  const attacker = atkTeam.creatures.find((m) => m.uid === attackerUid);

  // Remove blocker from any previous assignment first
  Object.keys(game.combat.blocks).forEach((aUid) => {
    game.combat.blocks[aUid] = (game.combat.blocks[aUid] || []).filter((u) => u !== blockerUid);
  });

  if (!attackerUid) return true; // Unassigning cleanly
  if (!blocker || !attacker || !game.combat.attackers.includes(attackerUid)) return false;
  if (!canCreatureBlockAttacker(blocker, attacker)) return false;

  if (!Array.isArray(game.combat.blocks[attackerUid])) game.combat.blocks[attackerUid] = [];
  game.combat.blocks[attackerUid].push(blockerUid);
  return true;
}

export function getBlockedAttackerForBlocker(game, blockerUid) {
  for (const [aUid, bList] of Object.entries(game.combat.blocks || {})) {
    if ((bList || []).includes(blockerUid)) return aUid;
  }
  return null;
}

export function autoAssignBlockers(game, defTeamId, mmrSkill = 0.85) {
  if (game.phase !== 'declare_blockers') return;
  const atkTid = game.turnTeam;
  if (defTeamId === atkTid) return;
  const atkTeam = game.teams[atkTid];
  const defTeam = game.teams[defTeamId];

  const attackers = game.combat.attackers
    .map((uid) => atkTeam.creatures.find((m) => m.uid === uid))
    .filter(Boolean);
  const freeBlockers = defTeam.creatures.filter((m) => !m.tapped);

  // Use maximum tactical precision when Auto-Blocking for human Blue squad; MMR-scaled for Red AI
  const effectiveSkill = defTeamId === 'blue' ? 1.0 : mmrSkill;
  const optimal = computeOptimalBlocks(attackers, freeBlockers, defTeam.hp, { mmrSkill: effectiveSkill });

  game.combat.attackers.forEach((uid) => {
    game.combat.blocks[uid] = [...(optimal[uid] || [])];
  });
}

// Resolve full MTG Combat Damage (First Strike -> Regular Strike -> Trample -> Lifelink -> Dies!)
export function resolveCombatDamage(game) {
  if (game.phase !== 'declare_blockers' || game.status !== 'playing') return false;
  const atkTid = game.turnTeam;
  const defTid = getEnemyTeamId(atkTid);
  const atkTeam = game.teams[atkTid];
  const defTeam = game.teams[defTid];

  const runDamageStep = (firstStrikeOnly) => {
    game.combat.attackers.forEach((aUid) => {
      const att = atkTeam.creatures.find((m) => m.uid === aUid);
      if (!att || att.destroyed || att.damageMarked >= effTgh(att)) return;
      const attHasFS = hasKw(att, 'firstStrike');
      const attStrikesNow = firstStrikeOnly ? attHasFS : !attHasFS;

      const blockerUids = game.combat.blocks[aUid] || [];
      const blockers = blockerUids
        .map((bUid) => defTeam.creatures.find((m) => m.uid === bUid))
        .filter((b) => b && !b.destroyed && b.damageMarked < effTgh(b));

      if (blockers.length === 0) {
        if (attStrikesNow && effPow(att) > 0) {
          const dmg = effPow(att);
          emit(game, { kind: 'combat_hit', attackerUid: att.uid, targetKind: 'face', targetTeam: defTid, amount: dmg });
          changeTeamHp(game, defTid, -dmg, { attackerSeatId: att.ownerSeat, label: att.name });
          if (att.lifelink) changeTeamHp(game, atkTid, dmg, { label: 'Lifelink' });
          pushLog(game, `⚔️ ${att.icon} ${att.name} strikes ${defTid === 'red' ? 'Evil Squad' : 'Blue Squad'} for ${dmg}!`);
        }
        return;
      }

      // Blocked Combat!
      if (attStrikesNow && effPow(att) > 0) {
        let remPow = effPow(att);
        let totalDealt = 0;
        blockers.forEach((blk, idx) => {
          if (remPow <= 0) return;
          const needToKill = att.deathtouch ? 1 : Math.max(1, effTgh(blk) - blk.damageMarked);
          const isLastBlocker = idx === blockers.length - 1;
          const assign = (hasKw(att, 'trample') || !isLastBlocker) ? Math.min(remPow, needToKill) : remPow;
          remPow -= assign;
          totalDealt += assign;
          blk.damageMarked += assign;
          if (att.deathtouch && assign > 0) blk.destroyed = true;
          emit(game, { kind: 'creature_dmg', team: defTid, creatureUid: blk.uid, amount: assign });
        });
        // TRAMPLE excess damage punches straight through to defending Team Life!
        if (remPow > 0 && hasKw(att, 'trample')) {
          totalDealt += remPow;
          changeTeamHp(game, defTid, -remPow, { attackerSeatId: att.ownerSeat, label: `${att.name} Trample` });
          pushLog(game, `🦶 TRAMPLE! ${att.icon} ${att.name} punches ${remPow} excess dmg straight to Face!`);
        }
        if (att.lifelink && totalDealt > 0) {
          changeTeamHp(game, atkTid, totalDealt, { label: 'Lifelink' });
        }
      }

      // Blockers deal damage back to Attacker!
      blockers.forEach((blk) => {
        const blkHasFS = hasKw(blk, 'firstStrike');
        const blkStrikesNow = firstStrikeOnly ? blkHasFS : !blkHasFS;
        if (!blkStrikesNow || effPow(blk) <= 0) return;
        const dmg = effPow(blk);
        att.damageMarked += dmg;
        if (blk.deathtouch && dmg > 0) att.destroyed = true;
        emit(game, { kind: 'creature_dmg', team: atkTid, creatureUid: att.uid, amount: dmg });
        if (blk.lifelink) changeTeamHp(game, defTid, dmg, { label: 'Lifelink' });
      });
    });

    cleanupDeadCreatures(game);
  };

  // Step 1: First Strike Combat Damage
  runDamageStep(true);
  if (game.status !== 'playing') return true;
  // Step 2: Regular Combat Damage
  runDamageStep(false);

  game.combat.attackers = [];
  game.combat.blocks = {};
  if (game.status === 'playing') {
    game.phase = 'main2';
    emit(game, { kind: 'phase', phase: 'main2', team: game.turnTeam });
  }
  return true;
}

// =========================================================================
// 🔄 END TURN & UNTAP / DRAW STEP (Authentic MTG Damage Healing!)
// =========================================================================
export function endMtgTurn(game) {
  if (game.status !== 'playing') return;

  // Clear end-of-turn damage & temporary buffs on ALL creatures (Authentic MTG!)
  ['blue', 'red'].forEach((tid) => {
    game.teams[tid].creatures.forEach((cr) => {
      cr.damageMarked = 0;
      cr.tempPow = 0;
      cr.tempTgh = 0;
      cr.tempTrample = false;
      cr.tempFirstStrike = false;
    });
  });

  // Drain shared floating mana pools cleanly
  ['blue', 'red'].forEach((tid) => {
    const fresh = emptyPool();
    game.teams[tid].pool = fresh;
    getTeamSeatIds(tid, game).forEach((sid) => {
      if (game.seats[sid]) {
        game.seats[sid].pool = fresh;
        game.seats[sid].lands = game.teams[tid].lands;
      }
    });
  });

  // Switch Turn Team!
  const nextTeam = getEnemyTeamId(game.turnTeam);
  game.turnTeam = nextTeam;
  if (nextTeam === 'blue') game.turnNum += 1;
  game.activeSeatId = nextTeam === 'blue' ? 'p1' : 'e1';
  game.phase = 'main1';
  game.combat.attackers = [];
  game.combat.blocks = {};

  // Untap Step + Refresh Summoning Sickness + Draw 1 Card for BOTH teammates!
  game.teams[nextTeam].creatures.forEach((cr) => {
    cr.tapped = false;
    cr.sick = false;
  });
  (game.teams[nextTeam].lands || []).forEach((l) => { l.tapped = false; });
  getTeamSeatIds(nextTeam, game).forEach((sid) => {
    const s = game.seats[sid];
    s.landPlayedThisTurn = false;
    drawMtgCard(game, sid);
    sortMtgSeatHand(game, sid);
  });

  pushLog(game, `🔄 Turn ${game.turnNum}: ${nextTeam === 'blue' ? 'Blue Squad' : 'Evil Squad'} Untaps & Draws!`);
  emit(game, { kind: 'turn_start', team: nextTeam, turnNum: game.turnNum });
}

// =========================================================================
// 🧠 MMR-SCALED TACTICAL MTG AI (Runs for P2 AI Ally & Evil Rivals!)
// =========================================================================
export function executeSingleMtgAiMainAction(game, seatId, mmrSkill = 0.55, { landsOnly = false } = {}) {
  if (game.status !== 'playing') return false;
  const seat = game.seats[seatId];
  if (!seat || game.turnTeam !== seat.team) return false;
  if (game.phase !== 'main1' && game.phase !== 'main2') return false;

  // 1. ALWAYS play a Land first if available! (Prefer Dual Lands early for color fixing!)
  if (!seat.landPlayedThisTurn) {
    const lands = seat.hand.filter((c) => c.type === 'land');
    if (lands.length > 0) {
      lands.sort((a, b) => (b.produces?.length || 1) - (a.produces?.length || 1));
      return playMtgCardFromHand(game, seatId, lands[0].uid);
    }
  }
  if (landsOnly) return false;

  // 2. Evaluate best castable spell/creature!
  const playable = seat.hand.filter((c) => c.type !== 'land' && canPlayMtgCard(game, seatId, c));
  if (!playable.length) return false;

  const myTeam = game.teams[seat.team];
  const enemyTid = getEnemyTeamId(seat.team);
  const enemyTeam = game.teams[enemyTid];

  let best = null;
  let bestScore = -999;
  let bestTgt = null;

  playable.forEach((c) => {
    const cmc = getTotalManaCost(c.cost);
    let score = cmc * 3.0;
    let pickTgt = null;

    if (c.type === 'creature') {
      score += (c.pow + c.tgh) * 0.9 + (c.trample ? 2.5 : 0) + (c.flying ? 2.2 : 0) + (c.haste ? 2.2 : 0) + (c.lifelink ? 2 : 0);
      if (c.manaTap) score += seat.lands.length < 7 ? 12 : 1; // Prioritize Llanowar Elves / Birds / Deep-Shadow Elf early!
      if (c.etb?.rampLand) score += 9;
      if (c.etb?.teamTempPow) score += myTeam.creatures.length >= 2 ? 15 : 4;
    } else {
      const fx = c.fx || {};
      if (fx.rampLand) score += seat.lands.length < 9 ? 14 : 2;
      if (fx.addPool) {
        // Only cast Dark Ritual if seat has another non-land card to spend it on!
        const hasFollowup = seat.hand.some((o) => o.uid !== c.uid && o.type !== 'land');
        score += hasFollowup ? 13 : -20;
      }
      if (fx.draw) score += seat.hand.length <= 5 ? 7 : 1;
      if (fx.aoeEnemyCreatures) score += enemyTeam.creatures.length >= 2 ? enemyTeam.creatures.length * 5 : -8;
      if (fx.tapEnemies) score += game.phase === 'main1' && myTeam.creatures.length > 0 && enemyTeam.creatures.some((m) => !m.tapped) ? 9 : -6;
      if (fx.tempPow && !fx.healTeam) {
        // Hold combat tricks like Giant Growth until combat unless we have mana to spare in main1 with ready attackers
        score -= game.phase === 'main2' ? 20 : 6;
      }

      if (c.target === 'ally_creature' && myTeam.creatures.length) {
        const sorted = [...myTeam.creatures].sort((a, b) => effPow(b) - effPow(a));
        pickTgt = { kind: 'ally_creature', uid: sorted[0].uid };
      } else if (c.target === 'enemy_creature') {
        const valid = enemyTeam.creatures.filter((m) => !m.hexproof).sort((a, b) => (effPow(b) + effTgh(b)) - (effPow(a) + effTgh(a)));
        if (valid.length) {
          pickTgt = { kind: 'enemy_creature', uid: valid[0].uid };
          score += 6 + effPow(valid[0]) * 1.4;
        } else {
          score = -999;
        }
      } else if (c.target === 'enemy_any') {
        const dmg = fx.dmg || 3;
        if (enemyTeam.hp <= dmg) {
          pickTgt = { kind: 'face', team: enemyTid };
          score += 40;
        } else {
          const killable = enemyTeam.creatures
            .filter((m) => !m.hexproof && effTgh(m) - m.damageMarked <= dmg)
            .sort((a, b) => effPow(b) - effPow(a));
          if (killable.length && mmrSkill >= 0.35) {
            pickTgt = { kind: 'enemy_creature', uid: killable[0].uid };
            score += 6 + effPow(killable[0]) * 1.5;
          } else {
            pickTgt = { kind: 'face', team: enemyTid };
            score += 3;
          }
        }
      }
    }

    score += (Math.random() - 0.5) * (1 - mmrSkill) * 6;
    if (score > bestScore) {
      bestScore = score;
      best = c;
      bestTgt = pickTgt;
    }
  });

  if (best && bestScore > 0) {
    return playMtgCardFromHand(game, seatId, best.uid, bestTgt);
  }
  return false;
}

// Choose smart attackers for AI turn!
export function aiChooseAttackers(game, mmrSkill = 0.55) {
  if (game.phase !== 'declare_attackers') return;
  const smart = computeSmartAttackers(game, game.turnTeam);
  if (mmrSkill >= 0.45 || smart.isLethal) {
    game.combat.attackers = [...smart.attackerUids];
    return;
  }
  // Low-MMR AI plays slightly softer / occasional conservative attacks
  const atkTeam = game.teams[game.turnTeam];
  const defTeam = game.teams[getEnemyTeamId(game.turnTeam)];
  const ready = atkTeam.creatures.filter((cr) => canCreatureAttack(game, cr));
  const defBlockers = defTeam.creatures.filter((cr) => !cr.tapped);
  const maxGroundBlkPow = defBlockers.reduce((m, b) => Math.max(m, effPow(b)), 0);

  game.combat.attackers = [];
  ready.forEach((cr) => {
    if (isManaGainerCreature(cr)) return;
    if (cr.vigilance || cr.flying || hasKw(cr, 'trample') || defBlockers.length === 0) {
      game.combat.attackers.push(cr.uid);
      return;
    }
    if (effTgh(cr) > maxGroundBlkPow || effPow(cr) >= 4 || Math.random() < 0.45 + mmrSkill * 0.25) {
      game.combat.attackers.push(cr.uid);
    }
  });
}
