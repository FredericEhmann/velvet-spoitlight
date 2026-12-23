// Velvet & Spotlight — Core Persistent Game State, Progression & Weekly Simulation

import { CHARACTERS } from '../data/characters.js';
import { buildInitialExperiences } from '../data/experiences.js';
import { createInitialDifficulty, ensureDifficultyState, persistMmrLedger } from './difficulty.js';
import { createInitialConduct, getConductProfile } from './conduct.js';
import { createInitialWorldDecisions, getEndOfTodayMs, getLocalDayKey } from './charAutoResolve.js';
import { VENUE_TIERS, CASTING_BRIEFS, KARAOKE_SITUATIONS, EVENT_TEMPLATES } from '../data/industry.js';

const SAVE_KEY = 'velvet_spotlight_save_v1';
let activeSaveWorldId = 'main';
const saveListeners = new Set();

export function onLocalStateSaved(fn) {
  saveListeners.add(fn);
  return () => saveListeners.delete(fn);
}

export function setActiveSaveWorld(worldId = 'main') {
  activeSaveWorldId = String(worldId || 'main').trim() || 'main';
}

function getWorldSaveKey(worldId = null) {
  const wid = String(worldId || activeSaveWorldId || 'main').trim() || 'main';
  return wid === 'main' ? SAVE_KEY : `velvet_spotlight_save_w_${wid}`;
}

function createBlankBond(id) {
  return {
    trust: ['freder', 'graxdre'].includes(id) ? 88 : ['elena', 'leo'].includes(id) ? 18 : 10,
    chemistry: ['freder', 'graxdre'].includes(id) ? 92 : ['elena', 'damien'].includes(id) ? 16 : 8,
    dateStage: 0,
    hangoutStage: 0,
    storyChapter: 0,
    bondMode: 'auto',
    inCourt: ['freder', 'graxdre'].includes(id),
    dynamicRevealed: ['freder', 'graxdre'].includes(id),
    datedThisWeek: false,
    minigameDoneThisWeek: false,
    bdsmMinigameDoneThisWeek: false,
    everydayDoneThisWeek: false,
    partnerStatus: ['freder', 'graxdre'].includes(id) ? 'Soulmate Partner' : 'Acquaintance'
  };
}

export function createInitialEmpire() {
  const alignments = {};
  CHARACTERS.forEach((c, idx) => {
    const dyn = (c.dynamics?.powerDynamic || '').toLowerCase();
    alignments[c.id] = dyn.includes('dominant') || idx % 2 === 1 ? 'heel' : 'face';
  });
  return {
    mygm: {
      leagueName: 'Velvet Ring Championship',
      brandStyle: 'drama',
      fans: 18500,
      rivalName: 'Titan Apex Pro',
      rivalFans: 20000,
      showsRun: 0,
      ownedTitles: {}, // titleId -> { holderId, prestige, defenses }
      upgrades: {
        'stage-rig': 1,
        'pyro-fx': 0,
        'broadcast-crew': 1,
        'med-bay': 0,
        'merch-ppv': 0
      },
      alignments,
      rivalries: [
        { aId: 'elena', bId: 'damien', heat: 2 },
        { aId: 'sora', bId: 'nadia', heat: 1 }
      ],
      showHistory: []
    },
    shows: {
      showsProduced: 0,
      complianceScore: 95,
      history: []
    },
    gamemaker: {
      studioName: 'Velvet Interactive',
      engineLevel: 1,
      games: []
    },
    clubs: {}, // disciplineId -> { teamName, wins, losses, trophies, coachLevel, skills: {}, fans, history: [] }
    credibility: {
      mygm: 50,
      casting_tv: 50,
      after_dark: 50,
      gamemaker: 50,
      rts: 50,
      cards: 50,
      moba_fps: 50,
      sports: 50
    },
    seenQuizIds: []
  };
}

export function createInitialCustomContent() {
  return {
    characters: [],
    locations: [],
    shows: [],
    stageSets: [],
    roles: [],
    disciplines: []
  };
}

export function createInitialPlayPrefs() {
  return {
    detailMode: 'detailed', // 'detailed' | 'express'
    minigameMode: 'play',   // 'play' | 'sim' (Auto-Sim / Turn Off Minigames for Fast Focus!)
    tvMode: false,          // true = Xbox Series S / Living-Room TV Couch Mode
    autoFocus: 'balanced'   // 'balanced' | 'cash' | 'empire' | 'bonds'
  };
}

export function createInitialSatisfaction() {
  return {
    streak: 0,
    tasksCompletedTotal: 0,
    weeklyTasksDone: 0,
    weeklySocialDone: false,
    weeklyEmpireDone: false,
    weeklyGoalsClaimed: [],
    unlockedTrophies: []
  };
}

export function createInitialBands() {
  return {
    owned: {
      'velvet-echoes': {
        unlocked: true,
        skills: { vocals: 74, groove: 78, stagecraft: 52, chemistry: 68 },
        gigsPlayed: 0,
        fans: 900,
        lastCoachedWeek: 0,
        drillsThisWeek: 0
      },
      'cast-supergroup': {
        unlocked: true,
        skills: { vocals: 68, groove: 66, stagecraft: 72, chemistry: 68 },
        gigsPlayed: 0,
        fans: 1100,
        lastCoachedWeek: 0,
        drillsThisWeek: 0
      }
    },
    supergroupLineup: ['elena', 'leo', 'damien', 'sora'],
    gigHistory: []
  };
}

function clonePlayerSkills(seedSkills = null, role = 'p1') {
  const defs = [
    ['talentEye', 'Eye for Talent', 20],
    ['crowdHost', 'Karaoke Hosting', 25],
    ['eventOps', 'Event Management', 15],
    ['musicalDir', 'Musical Direction', 10],
    ['eq', 'Emotional Intelligence', 20]
  ];
  const out = {};
  defs.forEach(([k, label, defaultXp]) => {
    const src = seedSkills?.[k];
    const p2Edge = !src && role === 'p2' && (k === 'crowdHost' || k === 'eq') ? 1 : 0;
    out[k] = {
      level: Math.max(1, Number(src?.level || 1) + p2Edge),
      xp: Number(src?.xp ?? defaultXp),
      label: src?.label || label
    };
  });
  return out;
}

export function createInitialState(playerName = 'Freder Seric', studioName = 'Velvet & Spotlight') {
  const roster = {};
  const p2Bonds = {};
  CHARACTERS.forEach((c) => {
    roster[c.id] = {
      id: c.id,
      signed: ['freder', 'graxdre', 'elena', 'leo', 'damien', 'sora'].includes(c.id),
      autoReact: true,
      stats: { ...c.stats },
      experiences: buildInitialExperiences(c),
      fatigue: 8,
      morale: ['freder', 'graxdre'].includes(c.id) ? 92 : 76,
      fame: ['freder', 'graxdre', 'nadia', 'julian', 'marcus', 'camille'].includes(c.id) ? 40 : 15,
      ...createBlankBond(c.id),
      bookingsCount: 0
    };
    p2Bonds[c.id] = createBlankBond(c.id);
  });

  return {
    version: 4,
    started: false,
    playerName,
    studioName,
    romancePref: 'everyone', // 'women' | 'men' | 'everyone' | 'platonic'
    relationshipStyle: 'velvet-court', // 'velvet-court' (consensual harem/poly) | 'monogamous'
    courtEveningDoneThisWeek: false,
    courtScenarioIndex: 0,
    minigameBoosts: { karaoke: 0, casting: 0, event: 0 },
    minigamesDoneThisWeek: { karaoke: false, casting: false, event: false, musical: false },
    execFocusBonusClaimedThisWeek: false,
    coop: {
      enabled: false,
      activePlayer: 'p1', // 'p1' | 'p2'
      players: {
        p1: {
          name: playerName,
          founderName: playerName,
          personaCharId: 'freder',
          romancePref: 'everyone',
          relationshipStyle: 'velvet-court',
          actionsLeft: 3,
          maxActions: 3,
          courtEveningDoneThisWeek: false,
          skills: clonePlayerSkills(null, 'p1')
        },
        p2: {
          name: 'GraxDRE',
          founderName: 'GraxDRE',
          personaCharId: 'graxdre',
          romancePref: 'everyone',
          relationshipStyle: 'velvet-court',
          actionsLeft: 3,
          maxActions: 3,
          courtEveningDoneThisWeek: false,
          skills: clonePlayerSkills(null, 'p2')
        }
      },
      p2Bonds,
      coupleBond: 82,
      coupleDateDoneThisWeek: false,
      p1ActedThisWeek: false,
      p2ActedThisWeek: false
    },
    week: 1,
    season: 'Spring',
    year: 1,
    actionsLeft: 3,
    maxActions: 3,
    cash: 2600,
    reputation: 14,
    venueTierIndex: 0,
    skills: {
      talentEye: { level: 1, xp: 20, label: 'Eye for Talent' },
      crowdHost: { level: 1, xp: 25, label: 'Karaoke Hosting' },
      eventOps: { level: 1, xp: 15, label: 'Event Management' },
      musicalDir: { level: 1, xp: 10, label: 'Musical Direction' },
      eq: { level: 1, xp: 20, label: 'Emotional Intelligence' }
    },
    roster,
    empire: createInitialEmpire(),
    bands: createInitialBands(),
    satisfaction: createInitialSatisfaction(),
    difficulty: createInitialDifficulty(),
    conduct: createInitialConduct(),
    worldDecisions: createInitialWorldDecisions(),
    pendingCharReactions: [],
    customContent: createInitialCustomContent(),
    playPrefs: createInitialPlayPrefs(),
    activeMusical: null,
    pastMusicals: [],
    unlockedLessons: ['karaoke-rotation', 'eq-psychology'],
    weeklyBriefs: pickWeeklyBriefs(1),
    completedBriefIds: [],
    currentKaraokeCrisis: KARAOKE_SITUATIONS[0].id,
    currentEventIndex: 0,
    awardsWon: 0,
    history: [
      {
        week: 1,
        type: 'milestone',
        text: 'Opened doors at The Crimson Mic Lounge. Four artists are ready on your starter roster—time to build a legend.'
      }
    ]
  };
}

function pickWeeklyBriefs(week) {
  const shuffled = [...CASTING_BRIEFS].sort((a, b) => {
    const ha = (a.id.charCodeAt(0) + week * 13) % 17;
    const hb = (b.id.charCodeAt(0) + week * 13) % 17;
    return ha - hb;
  });
  return shuffled.slice(0, 3).map((b) => b.id);
}

export function migrateState(parsed) {
  if (!parsed || typeof parsed !== 'object' || !parsed.roster) return createInitialState();
  // Migrate older saves / remote Co-Op states gracefully with all fields & international cast!
  if (!parsed.romancePref) parsed.romancePref = 'everyone';
  // Authentic 52-week calendar year (13 weeks per season instead of rapid 16-week years!)
  if (typeof parsed.week === 'number' && parsed.week >= 1) {
    const seasons52 = ['Spring', 'Summer', 'Autumn', 'Winter'];
    parsed.season = seasons52[Math.floor(((parsed.week - 1) % 52) / 13)];
    parsed.year = Math.floor((parsed.week - 1) / 52) + 1;
  }
  if (!parsed.relationshipStyle) parsed.relationshipStyle = 'velvet-court';
  if (typeof parsed.courtEveningDoneThisWeek !== 'boolean') parsed.courtEveningDoneThisWeek = false;
  if (typeof parsed.courtScenarioIndex !== 'number') parsed.courtScenarioIndex = 0;
  if (!parsed.minigameBoosts) parsed.minigameBoosts = { karaoke: 0, casting: 0, event: 0 };
  if (!parsed.minigamesDoneThisWeek) {
    parsed.minigamesDoneThisWeek = { karaoke: false, casting: false, event: false, musical: false };
  }
  // Migrate Co-Op 2-Player Co-Founders structure seamlessly
  if (!parsed.coop) {
    const p2Bonds = {};
    CHARACTERS.forEach((c) => {
      p2Bonds[c.id] = createBlankBond(c.id);
    });
    parsed.coop = {
      enabled: false,
      activePlayer: 'p1',
      players: {
        p1: {
          name: parsed.playerName || 'Alex',
          romancePref: parsed.romancePref || 'everyone',
          relationshipStyle: parsed.relationshipStyle || 'velvet-court',
          actionsLeft: typeof parsed.actionsLeft === 'number' ? parsed.actionsLeft : 3,
          maxActions: parsed.maxActions || 3,
          courtEveningDoneThisWeek: Boolean(parsed.courtEveningDoneThisWeek)
        },
        p2: {
          name: 'Partner',
          romancePref: 'everyone',
          relationshipStyle: 'velvet-court',
          actionsLeft: 3,
          maxActions: 3,
          courtEveningDoneThisWeek: false
        }
      },
      p2Bonds,
      coupleBond: 82,
      coupleDateDoneThisWeek: false,
      p1ActedThisWeek: false,
      p2ActedThisWeek: false
    };
  }
  if (!parsed.coop.p2Bonds) parsed.coop.p2Bonds = {};
  if (parsed.coop.players?.p1) {
    if (!parsed.coop.players.p1.founderName) parsed.coop.players.p1.founderName = parsed.playerName || 'Freder Seric';
    if (!parsed.coop.players.p1.personaCharId) {
      parsed.coop.players.p1.personaCharId = 'freder';
      if (['Alex', 'Player 1', 'Founder', ''].includes(parsed.coop.players.p1.name || '')) {
        parsed.coop.players.p1.name = 'Freder Seric';
        parsed.playerName = 'Freder Seric';
      }
    }
    if (!parsed.coop.players.p1.skills) parsed.coop.players.p1.skills = clonePlayerSkills(parsed.skills, 'p1');
  }
  if (parsed.coop.players?.p2) {
    if (!parsed.coop.players.p2.founderName) parsed.coop.players.p2.founderName = parsed.coop.players.p2.name || 'GraxDRE';
    if (!parsed.coop.players.p2.personaCharId) {
      parsed.coop.players.p2.personaCharId = 'graxdre';
      if (['Partner', 'Player 2', 'Co-Founder', ''].includes(parsed.coop.players.p2.name || '')) {
        parsed.coop.players.p2.name = 'GraxDRE';
      }
    }
    if (!parsed.coop.players.p2.skills) parsed.coop.players.p2.skills = clonePlayerSkills(null, 'p2');
  }
  CHARACTERS.forEach((c) => {
    if (!parsed.roster[c.id]) {
      parsed.roster[c.id] = {
        id: c.id,
        signed: false,
        autoReact: true,
        stats: { ...c.stats },
        experiences: buildInitialExperiences(c),
        fatigue: 10,
        morale: 78,
        fame: 30,
        ...createBlankBond(c.id),
        bookingsCount: 0
      };
    }
    if (!parsed.coop.p2Bonds[c.id]) {
      parsed.coop.p2Bonds[c.id] = createBlankBond(c.id);
    }
  });
  Object.values(parsed.roster).forEach((cs) => {
    if (!cs.experiences) {
      const def = CHARACTERS.find((c) => c.id === cs.id);
      cs.experiences = buildInitialExperiences(def || { stats: cs.stats });
    }
    if (typeof cs.hangoutStage !== 'number') cs.hangoutStage = 0;
    if (typeof cs.storyChapter !== 'number') cs.storyChapter = 0;
    if (!cs.bondMode) cs.bondMode = 'auto';
    if (typeof cs.inCourt !== 'boolean') cs.inCourt = false;
    if (typeof cs.minigameDoneThisWeek !== 'boolean') cs.minigameDoneThisWeek = false;
    if (typeof cs.autoReact !== 'boolean') cs.autoReact = true;
  });
  Object.values(parsed.coop?.p2Bonds || {}).forEach((b) => {
    if (typeof b.hangoutStage !== 'number') b.hangoutStage = 0;
    if (typeof b.storyChapter !== 'number') b.storyChapter = 0;
    if (!b.bondMode) b.bondMode = 'auto';
    if (typeof b.inCourt !== 'boolean') b.inCourt = false;
    if (typeof b.minigameDoneThisWeek !== 'boolean') b.minigameDoneThisWeek = false;
    if (!b.partnerStatus) b.partnerStatus = getRelationshipTier(b);
  });
  if (!parsed.bands) {
    parsed.bands = createInitialBands();
  }
  if (!parsed.satisfaction) {
    parsed.satisfaction = createInitialSatisfaction();
  }
  if (!parsed.difficulty) {
    parsed.difficulty = createInitialDifficulty();
  }
  ensureDifficultyState(parsed);
  if (!parsed.conduct) {
    parsed.conduct = createInitialConduct();
  }
  if (!parsed.worldDecisions) {
    parsed.worldDecisions = createInitialWorldDecisions();
  } else {
    const freshWd = createInitialWorldDecisions();
    if (!parsed.worldDecisions.totals) parsed.worldDecisions.totals = freshWd.totals;
    if (!parsed.worldDecisions.byChar) parsed.worldDecisions.byChar = {};
    if (!Array.isArray(parsed.worldDecisions.recentLog)) parsed.worldDecisions.recentLog = [];
    if (!Array.isArray(parsed.worldDecisions.dailyAutoLog)) parsed.worldDecisions.dailyAutoLog = [];
    if (!parsed.worldDecisions.lastDailySweepDay) parsed.worldDecisions.lastDailySweepDay = getLocalDayKey();
  }
  if (!Array.isArray(parsed.pendingCharReactions)) {
    parsed.pendingCharReactions = [];
  } else {
    const nowTs = Date.now();
    parsed.pendingCharReactions.forEach((p) => {
      if (!p.createdAt) p.createdAt = nowTs;
      if (!p.createdDay) p.createdDay = getLocalDayKey(p.createdAt);
      if (!p.dueAt) p.dueAt = getEndOfTodayMs(p.createdAt);
      if (!p.createdWeek) p.createdWeek = parsed.week || 1;
    });
  }
  if (!parsed.empire) {
    parsed.empire = createInitialEmpire();
  } else {
    const freshEmp = createInitialEmpire();
    if (!parsed.empire.mygm) parsed.empire.mygm = freshEmp.mygm;
    if (!parsed.empire.shows) parsed.empire.shows = freshEmp.shows;
    if (!parsed.empire.gamemaker) parsed.empire.gamemaker = freshEmp.gamemaker;
    if (!parsed.empire.clubs) parsed.empire.clubs = {};
    if (!parsed.empire.credibility) parsed.empire.credibility = freshEmp.credibility;
    if (!Array.isArray(parsed.empire.seenQuizIds)) parsed.empire.seenQuizIds = [];
    CHARACTERS.forEach((c, idx) => {
      if (!parsed.empire.mygm.alignments[c.id]) {
        const dyn = (c.dynamics?.powerDynamic || '').toLowerCase();
        parsed.empire.mygm.alignments[c.id] = dyn.includes('dominant') || idx % 2 === 1 ? 'heel' : 'face';
      }
    });
  }
  if (!parsed.customContent) {
    parsed.customContent = createInitialCustomContent();
  } else {
    const freshC = createInitialCustomContent();
    Object.keys(freshC).forEach((k) => {
      if (!Array.isArray(parsed.customContent[k])) parsed.customContent[k] = [];
    });
  }
  if (!parsed.playPrefs) {
    parsed.playPrefs = createInitialPlayPrefs();
  } else {
    if (!parsed.playPrefs.minigameMode) parsed.playPrefs.minigameMode = 'play';
    if (typeof parsed.playPrefs.tvMode !== 'boolean') parsed.playPrefs.tvMode = false;
  }
  if (typeof parsed.execFocusBonusClaimedThisWeek !== 'boolean') {
    parsed.execFocusBonusClaimedThisWeek = false;
  }
  return parsed;
}

export function loadState(worldId = null) {
  try {
    const raw = localStorage.getItem(getWorldSaveKey(worldId));
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    return migrateState(parsed);
  } catch {
    return createInitialState();
  }
}

export function saveState(state, worldId = null, { skipSyncMark = false, note = '' } = {}) {
  const wid = String(worldId || activeSaveWorldId || 'main').trim() || 'main';
  if (state?.difficulty) {
    try { persistMmrLedger(state.difficulty); } catch {}
  }
  // Keep per-character Friend vs. Romance bondMode overrides synced to localStorage for every voice call!
  try {
    if (state && typeof localStorage !== 'undefined') {
      const activeP2 = Boolean(state.coop?.enabled && state.coop?.activePlayer === 'p2');
      const src = activeP2 && state.coop?.p2Bonds ? state.coop.p2Bonds : state.roster || {};
      const bondMap = {};
      for (const [cid, rec] of Object.entries(src)) {
        if (rec?.bondMode === 'friendship' || rec?.bondMode === 'friend') bondMap[cid] = 'friend';
        else if (rec?.bondMode === 'romance') bondMap[cid] = 'romance';
      }
      localStorage.setItem('velvet_char_bond_modes_v1', JSON.stringify(bondMap));
    }
  } catch {}
  try {
    if (state && typeof state === 'object') {
      state.lastModifiedAt = Date.now();
    }
    localStorage.setItem(getWorldSaveKey(wid), JSON.stringify(state));
  } catch {
    // Quota safety: trim verbose historical logs and retry saving so MMR & progress NEVER get silently dropped!
    try {
      if (state && typeof state === 'object') {
        if (Array.isArray(state.log) && state.log.length > 60) state.log = state.log.slice(0, 60);
        if (Array.isArray(state.worldDecisions?.recentLog) && state.worldDecisions.recentLog.length > 35) {
          state.worldDecisions.recentLog = state.worldDecisions.recentLog.slice(0, 35);
        }
        if (Array.isArray(state.worldDecisions?.dailyAutoLog) && state.worldDecisions.dailyAutoLog.length > 25) {
          state.worldDecisions.dailyAutoLog = state.worldDecisions.dailyAutoLog.slice(0, 25);
        }
        if (Array.isArray(state.empire?.mygm?.showHistory) && state.empire.mygm.showHistory.length > 20) {
          state.empire.mygm.showHistory = state.empire.mygm.showHistory.slice(0, 20);
        }
        if (Array.isArray(state.empire?.shows?.history) && state.empire.shows.history.length > 20) {
          state.empire.shows.history = state.empire.shows.history.slice(0, 20);
        }
        if (Array.isArray(state.bands?.gigHistory) && state.bands.gigHistory.length > 20) {
          state.bands.gigHistory = state.bands.gigHistory.slice(0, 20);
        }
        localStorage.setItem(getWorldSaveKey(wid), JSON.stringify(state));
      }
    } catch {}
  }
  if (!skipSyncMark) {
    saveListeners.forEach((fn) => {
      try {
        fn(wid, state, note);
      } catch {}
    });
  }
}

export function resetState(worldId = null) {
  localStorage.removeItem(getWorldSaveKey(worldId));
  return createInitialState();
}

export function getVenue(state) {
  return VENUE_TIERS[state.venueTierIndex] || VENUE_TIERS[0];
}

export function addSkillXp(state, skillKey, amount) {
  const studioSkill = state.skills?.[skillKey];
  if (!studioSkill) return false;
  const activeKey = getActivePlayerKey(state);
  const pObj = state.coop?.players?.[activeKey];
  if (pObj && !pObj.skills) {
    pObj.skills = clonePlayerSkills(activeKey === 'p1' ? state.skills : null, activeKey);
  }
  const pSkill = pObj?.skills?.[skillKey];

  // +25% Catch-Up Growth Focus XP whenever the active player trains their lowest skill!
  let bonusMult = 1.0;
  if (pObj?.skills) {
    const lowest = Object.entries(pObj.skills).sort((a, b) => a[1].level - b[1].level || a[1].xp - b[1].xp)[0];
    if (lowest && lowest[0] === skillKey) bonusMult = 1.25;
  }
  const finalAmount = Math.max(1, Math.round(amount * bonusMult));

  let leveled = false;
  if (pSkill) {
    pSkill.xp += finalAmount;
    while (pSkill.xp >= pSkill.level * 60 && pSkill.level < 10) {
      pSkill.xp -= pSkill.level * 60;
      pSkill.level += 1;
      leveled = true;
    }
  }

  studioSkill.xp += finalAmount;
  while (studioSkill.xp >= studioSkill.level * 60 && studioSkill.level < 10) {
    studioSkill.xp -= studioSkill.level * 60;
    studioSkill.level += 1;
    leveled = true;
  }
  if (pSkill && pSkill.level > studioSkill.level) {
    studioSkill.level = pSkill.level;
  }
  return leveled;
}

export function unlockLesson(state, lessonId) {
  if (lessonId && !state.unlockedLessons.includes(lessonId)) {
    state.unlockedLessons.push(lessonId);
    return true;
  }
  return false;
}

export function getRelationshipTier(charState) {
  const bond = (charState.trust + charState.chemistry) / 2;
  if (bond >= 80) return 'Deeply Devoted';
  if (bond >= 62) return 'Passionate Partner';
  if (bond >= 44) return 'Intimate Spark';
  if (bond >= 26) return 'Flirtatious Trust';
  return 'Acquaintance';
}

export function getFriendshipTier(charState) {
  const t = charState.trust;
  if (t >= 78) return 'Ride-or-Die Bestie';
  if (t >= 56) return 'Close Confidant';
  if (t >= 34) return 'Trusted Friend';
  if (t >= 18) return 'Friendly Ally';
  return 'Colleague';
}

// 2-Player Co-Op Helpers (each partner has separate actions, preferences, and character bonds!)
export function getActivePlayerKey(state) {
  return state.coop?.enabled && state.coop.activePlayer === 'p2' ? 'p2' : 'p1';
}

export function getActivePlayerObj(state) {
  const key = getActivePlayerKey(state);
  if (!state.coop?.players?.[key]) {
    return {
      key: 'p1',
      name: state.playerName,
      founderName: state.playerName,
      personaCharId: null,
      romancePref: state.romancePref || 'everyone',
      relationshipStyle: state.relationshipStyle || 'velvet-court',
      actionsLeft: state.actionsLeft,
      maxActions: state.maxActions
    };
  }
  const p = state.coop.players[key];
  if (key === 'p1') {
    p.name = state.playerName;
    p.actionsLeft = state.actionsLeft;
    p.romancePref = state.romancePref;
    p.relationshipStyle = state.relationshipStyle;
    p.courtEveningDoneThisWeek = state.courtEveningDoneThisWeek;
  }
  return { key, ...p };
}

export function getPlayerPersonaDef(state, playerKey = null) {
  const key = playerKey || getActivePlayerKey(state);
  const pid = state.coop?.players?.[key]?.personaCharId;
  if (!pid) return null;
  return CHARACTERS.find((c) => c.id === pid) || null;
}

export function getActivePersonaDef(state) {
  return getPlayerPersonaDef(state, getActivePlayerKey(state));
}

export function getPersonaPassive(state, playerKey = null) {
  const def = getPlayerPersonaDef(state, playerKey);
  if (!def) return null;
  const spec = def.specialization;
  if (spec === 'vocal_ace') return { short: '🎤 Vocal Ace', vocalBonus: 8, musicalBonus: 6, castingBonus: 0, eventBonus: 0 };
  if (spec === 'casting_pro') return { short: '🎬 Casting Pro', vocalBonus: 0, musicalBonus: 0, castingBonus: 7, eventBonus: 0 };
  if (spec === 'ring_showstopper') return { short: '🤼 Showstopper', vocalBonus: 0, musicalBonus: 0, castingBonus: 0, eventBonus: 8 };
  if (spec === 'velvet_muse') return { short: '💋 Velvet Muse', vocalBonus: 4, musicalBonus: 4, castingBonus: 0, eventBonus: 6 };
  if (spec === 'studio_anchor') return { short: '🎸 Producer', vocalBonus: 5, musicalBonus: 5, castingBonus: 4, eventBonus: 4 };
  if ((def.stats?.vocals || 0) >= 86) return { short: '🎤 +6% Vocal', vocalBonus: 6, musicalBonus: 6, castingBonus: 0, eventBonus: 0 };
  if ((def.stats?.acting || 0) >= 85) return { short: '🎬 +5 Casting', vocalBonus: 0, musicalBonus: 0, castingBonus: 5, eventBonus: 0 };
  if ((def.stats?.stagePresence || 0) >= 88) return { short: '🌟 +6% Stage', vocalBonus: 0, musicalBonus: 0, castingBonus: 0, eventBonus: 6 };
  return { short: '💫 +4 All Craft', vocalBonus: 4, musicalBonus: 4, castingBonus: 3, eventBonus: 4 };
}

export function setPlayerPersona(state, playerKey, charId) {
  const key = playerKey === 'p2' && state.coop?.enabled ? 'p2' : 'p1';
  const otherKey = key === 'p2' ? 'p1' : 'p2';
  const player = state.coop?.players?.[key];
  const other = state.coop?.players?.[otherKey];
  if (!player) return { error: 'Player slot unavailable.' };

  if (!charId || charId === 'founder') {
    player.personaCharId = null;
    const restored = player.founderName || (key === 'p1' ? 'Alex' : 'Partner');
    player.name = restored;
    if (key === 'p1') state.playerName = restored;
    saveState(state);
    return { ok: true, key, name: restored, charDef: null };
  }

  const def = CHARACTERS.find((c) => c.id === charId);
  if (!def) return { error: 'Character not found.' };

  // If the other player is currently playing as this character, swap personas cleanly!
  if (state.coop?.enabled && other && other.personaCharId === charId) {
    const prevMine = player.personaCharId || null;
    other.personaCharId = prevMine;
    if (prevMine) {
      const prevDef = CHARACTERS.find((c) => c.id === prevMine);
      other.name = prevDef ? prevDef.name : other.founderName || 'Partner';
    } else {
      other.name = other.founderName || (otherKey === 'p1' ? 'Alex' : 'Partner');
    }
    if (otherKey === 'p1') state.playerName = other.name;
  }

  if (!player.personaCharId && player.name) {
    player.founderName = player.name;
  }
  player.personaCharId = def.id;
  player.name = def.name;
  if (key === 'p1') state.playerName = def.name;
  // Ensure the character you're playing as is signed to the studio roster so you can jump straight into shows!
  if (state.roster?.[def.id]) {
    state.roster[def.id].signed = true;
  }
  logEvent(state, 'milestone', `🎭 ${key.toUpperCase()} stepped into the spotlight as ${def.name} (${def.role})!`);
  saveState(state);
  return { ok: true, key, name: def.name, charDef: def };
}

export function practiceSelfPersona(state, charId) {
  const def = CHARACTERS.find((c) => c.id === charId);
  const cs = state.roster?.[charId];
  if (!def || !cs) return { error: 'Character not found.' };
  const bond = getCharBond(state, charId);
  if (bond?.datedThisWeek) return { error: `${def.name.split(' ')[0]} already completed personal craft prep this week!` };

  const statKeys = ['vocals', 'acting', 'stagePresence', 'dance', 'reliability'];
  const bestKey = statKeys.sort((a, b) => (cs.stats[b] || 0) - (cs.stats[a] || 0))[0];
  cs.stats[bestKey] = Math.min(99, (cs.stats[bestKey] || 75) + 2);
  cs.fatigue = Math.max(0, cs.fatigue - 16);
  cs.morale = Math.min(100, cs.morale + 8);
  if (bond) bond.datedThisWeek = true;
  addSkillXp(state, 'eq', 16);
  logEvent(state, 'week', `🌟 ${def.name} ran solo spotlight training (+2 ${bestKey}, -16 Fatigue, +8 Morale)!`);
  saveState(state);
  return { def, bestKey, newVal: cs.stats[bestKey] };
}

// Per-Character Auto-React vs Manual Reaction Control!
export function isCharAutoReact(state, charId) {
  if (!charId) return true;
  return state.roster?.[charId]?.autoReact !== false;
}

export function toggleCharAutoReact(state, charId, forceVal = null) {
  const cs = state.roster?.[charId];
  if (!cs) return { error: 'Character not found.' };
  cs.autoReact = typeof forceVal === 'boolean' ? forceVal : cs.autoReact === false;
  saveState(state);
  return { charId, autoReact: cs.autoReact };
}

export function queuePendingCharReaction(state, entry) {
  if (!Array.isArray(state.pendingCharReactions)) state.pendingCharReactions = [];
  const now = Date.now();
  const stamped = {
    ...entry,
    createdAt: entry.createdAt || now,
    createdDay: entry.createdDay || getLocalDayKey(entry.createdAt || now),
    createdWeek: entry.createdWeek || state.week || 1,
    dueAt: entry.dueAt || getEndOfTodayMs(entry.createdAt || now)
  };
  const exists = state.pendingCharReactions.some((p) => p.id === stamped.id);
  if (!exists) {
    state.pendingCharReactions.unshift(stamped);
    state.pendingCharReactions = state.pendingCharReactions.slice(0, 20);
  }
  saveState(state);
  return stamped;
}

export function removePendingCharReaction(state, reactionId) {
  if (!Array.isArray(state.pendingCharReactions)) return;
  state.pendingCharReactions = state.pendingCharReactions.filter((p) => p.id !== reactionId);
  saveState(state);
}

export function getPendingReactionsForChar(state, charId) {
  return (state.pendingCharReactions || []).filter((p) => p.charId === charId);
}

export function getActiveActionsLeft(state) {
  // Max action points per day/week removed — unlimited actions anytime!
  return 99;
}

export function spendActiveAction(state) {
  // Unlimited actions: track Co-Op participation without decrementing or blocking actions!
  const key = getActivePlayerKey(state);
  if (key === 'p2' && state.coop?.enabled) {
    state.coop.p2ActedThisWeek = true;
  } else if (state.coop?.players?.p1) {
    state.coop.p1ActedThisWeek = true;
  }
}

export function getCharBond(state, charId) {
  const key = getActivePlayerKey(state);
  if (key === 'p2' && state.coop?.enabled && state.coop.p2Bonds?.[charId]) {
    return state.coop.p2Bonds[charId];
  }
  return state.roster[charId];
}

export function getActiveRomancePref(state) {
  const key = getActivePlayerKey(state);
  const pref =
    key === 'p2' && state.coop?.enabled
      ? state.coop.players.p2.romancePref || 'everyone'
      : state.romancePref || 'everyone';
  try {
    if (typeof localStorage !== 'undefined' && localStorage.getItem('velvet_romance_pref_v1') !== pref) {
      localStorage.setItem('velvet_romance_pref_v1', pref);
    }
  } catch {}
  return pref;
}

export function getActiveRelStyle(state) {
  const key = getActivePlayerKey(state);
  if (key === 'p2' && state.coop?.enabled) return state.coop.players.p2.relationshipStyle || 'velvet-court';
  return state.relationshipStyle || 'velvet-court';
}

export function isRomanticEligible(state, charDef) {
  const bond = getCharBond(state, charDef.id);
  if (bond?.bondMode === 'friendship') return false;
  if (bond?.bondMode === 'romance') return true;
  const pref = getActiveRomancePref(state);
  if (pref === 'platonic') return false;
  if (pref === 'women') return charDef.gender === 'female';
  if (pref === 'men') return charDef.gender === 'male';
  return true;
}

export function getBondDisplay(state, charDef) {
  const cs = getCharBond(state, charDef.id);
  const romantic = isRomanticEligible(state, charDef);
  const style = getActiveRelStyle(state);
  let label = romantic ? getRelationshipTier(cs) : getFriendshipTier(cs);
  if (romantic && cs.inCourt) {
    label = style === 'monogamous' ? '💍 Official Partner' : '👑 Velvet Court';
  }
  return {
    romantic,
    inCourt: Boolean(cs.inCourt),
    label,
    friendshipLabel: getFriendshipTier(cs)
  };
}

export function getCourtMembers(state) {
  return CHARACTERS.filter((c) => getCharBond(state, c.id)?.inCourt && isRomanticEligible(state, c));
}

export function getCourtHarmony(state) {
  const members = getCourtMembers(state);
  if (members.length === 0) return 0;
  let total = 0;
  members.forEach((m) => {
    const cs = getCharBond(state, m.id);
    const morale = state.roster[m.id]?.morale ?? 75;
    total += cs.trust * 0.45 + cs.chemistry * 0.35 + morale * 0.2;
  });
  let avg = total / members.length;
  for (let i = 0; i < members.length; i++) {
    for (let j = i + 1; j < members.length; j++) {
      if (members[i].synergies.chemistryWith.includes(members[j].id)) avg += 4;
      if (members[i].synergies.tensionWith.includes(members[j].id) && state.skills.eq.level < 3) avg -= 4;
    }
  }
  return Math.max(20, Math.min(100, Math.round(avg)));
}

export function getDiscoveryLevel(charState) {
  // Returns 0..3 revealing realistic layers of their personality & intimate dynamic
  const score = Math.max(charState.trust, charState.trust * 0.55 + charState.chemistry * 0.45);
  if (charState.dynamicRevealed || score >= 52) return 3;
  if (score >= 34) return 2;
  if (score >= 20) return 1;
  return 0;
}

export function logEvent(state, type, text) {
  state.history.unshift({ week: state.week, type, text });
  if (state.history.length > 40) state.history.pop();
}

export function advanceWeek(state) {
  const venue = getVenue(state);
  const overhead = venue.weeklyOverhead;
  // Power Couple Synergy Bonus when both P1 & P2 worked together during the week!
  const coupleBonus =
    state.coop?.enabled && state.coop.p1ActedThisWeek && state.coop.p2ActedThisWeek ? 1.15 : 1.0;
  // Empire weekly sponsorship trickle (Wrestling TV share + Game tail sales + Club sponsors!)
  let empireIncome = 0;
  if (state.empire) {
    const gm = state.empire.mygm;
    if (gm && gm.showsRun > 0) {
      empireIncome += Math.round((gm.fans / 450) + (gm.upgrades['merch-ppv'] || 0) * 110);
    }
    const recentGames = (state.empire.gamemaker?.games || []).slice(0, 3);
    recentGames.forEach((g) => {
      if (g.criticScore >= 70) empireIncome += Math.round(g.criticScore * 2.2);
    });
    Object.values(state.empire.clubs || {}).forEach((club) => {
      empireIncome += Math.round((club.fans || 500) / 25 + (club.trophies || 0) * 90);
    });
  }

  const conductProf = getConductProfile(state);
  const graceDividend = conductProf.weeklyDividend || 0;
  const passiveIncome =
    Math.round((280 + state.reputation * 12 + state.venueTierIndex * 420) * coupleBonus) + empireIncome + graceDividend;
  const netWeekly = passiveIncome - overhead;

  state.cash += netWeekly;
  state.week += 1;
  const seasons = ['Spring', 'Summer', 'Autumn', 'Winter'];
  state.season = seasons[Math.floor(((state.week - 1) % 52) / 13)];
  state.year = Math.floor((state.week - 1) / 52) + 1;
  state.actionsLeft = state.maxActions;
  state.completedBriefIds = [];
  state.courtEveningDoneThisWeek = false;
  state.minigamesDoneThisWeek = { karaoke: false, casting: false, event: false, musical: false };
  state.execFocusBonusClaimedThisWeek = false;
  if (state.satisfaction) {
    state.satisfaction.streak = 0;
    state.satisfaction.weeklyTasksDone = 0;
    state.satisfaction.weeklySocialDone = false;
    state.satisfaction.weeklyEmpireDone = false;
    state.satisfaction.weeklyGoalsClaimed = [];
  }
  state.weeklyBriefs = pickWeeklyBriefs(state.week);
  state.currentKaraokeCrisis = KARAOKE_SITUATIONS[state.week % KARAOKE_SITUATIONS.length].id;
  state.currentEventIndex = state.week % EVENT_TEMPLATES.length;

  const notes = [];
  if (graceDividend > 0) {
    notes.push(`${conductProf.icon} ${conductProf.label} Sponsor Dividend: +$${graceDividend} bonus for your respected reputation!`);
  }
  if (coupleBonus > 1.0) {
    state.reputation = Math.min(100, state.reputation + 3);
    state.coop.coupleBond = Math.min(100, (state.coop.coupleBond || 80) + 4);
    notes.push(
      `💑 Co-Op Teamwork Bonus! ${state.playerName} & ${state.coop.players.p2.name} both drove the studio this week (+15% lounge income, +3 Rep)!`
    );
  }

  if (state.coop?.players) {
    state.coop.players.p1.actionsLeft = state.maxActions;
    state.coop.players.p2.actionsLeft = state.coop.players.p2.maxActions || 3;
    state.coop.players.p1.courtEveningDoneThisWeek = false;
    state.coop.players.p2.courtEveningDoneThisWeek = false;
    state.coop.coupleDateDoneThisWeek = false;
    state.coop.p1ActedThisWeek = false;
    state.coop.p2ActedThisWeek = false;
    Object.values(state.coop.p2Bonds || {}).forEach((b) => {
      b.datedThisWeek = false;
      b.minigameDoneThisWeek = false;
      b.bdsmMinigameDoneThisWeek = false;
      b.everydayDoneThisWeek = false;
      b.partnerStatus = getRelationshipTier(b);
    });
  }
  Object.values(state.roster).forEach((cs) => {
    cs.datedThisWeek = false;
    cs.minigameDoneThisWeek = false;
    cs.bdsmMinigameDoneThisWeek = false;
    cs.everydayDoneThisWeek = false;
    cs.fatigue = Math.max(0, cs.fatigue - 18);
    if (cs.signed) {
      if (cs.fatigue > 70) {
        cs.morale = Math.max(20, cs.morale - 8);
        const charInfo = CHARACTERS.find((c) => c.id === cs.id);
        if (charInfo) {
          notes.push(`${charInfo.name} is feeling burnt out—schedule rest or lighter sets.`);
        }
      } else {
        cs.morale = Math.min(100, cs.morale + 4);
      }
      // Subtle organic skill growth over time
      if (state.week % 3 === 0) {
        const statKeys = ['vocals', 'acting', 'stagePresence', 'dance'];
        const growKey = statKeys[(state.week + cs.id.charCodeAt(0)) % statKeys.length];
        cs.stats[growKey] = Math.min(99, cs.stats[growKey] + 1);
      }
    }
    cs.partnerStatus = getRelationshipTier(cs);
  });

  // Backstage chemistry / life vignette every few weeks
  if (state.week % 2 === 0) {
    const vignettes = [
      'Elena and Marcus stayed late running jazz footwork together—their onstage synergy feels sharper.',
      'Leo covered a quiet acoustic encore at the bar; two local theater bloggers asked for his name.',
      'Sora sketched a blistering new chorus on a cocktail napkin and slipped it onto your desk.',
      'Julian and Camille debated Chekhov over espresso until 2 AM—electric tension in the green room.',
      'Damien charmed a pair of Broadway investors during intermission, boosting studio buzz (+2 Rep).'
    ];
    const v = vignettes[state.week % vignettes.length];
    if (v.includes('+2 Rep')) state.reputation = Math.min(100, state.reputation + 2);
    notes.push(v);
  }

  logEvent(
    state,
    'week',
    `Week ${state.week} (${state.season}, Yr ${state.year}): Lounge net ${netWeekly >= 0 ? '+' : '-'}$${Math.abs(netWeekly)} (Income $${passiveIncome} − Overhead $${overhead}).`
  );

  saveState(state);
  return { passiveIncome, overhead, netWeekly, notes };
}
