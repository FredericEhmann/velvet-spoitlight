// Velvet & Spotlight — Per-Task Elo / MMR Rating & Adaptive Flow Director
// Tracks a real, separate MMR rating (600..2400, starting at 1000 Silver) for EVERY active player
// in EVERY specific task/discipline (Karaoke, Casting, Events, Musicals, Romance, Friendship,
// MyGM Wrestling, Shows, Indie Game Maker, Esports Clubs & Pro Sports Clubs)!

import { getMinigameAssists } from './minigameAssists.js';
import { getDeviceProfile } from './deviceProfile.js';
import { gamepad } from './gamepad.js';
import { getActiveArenaMatch } from './arenaSeatInput.js';

export const MMR_DEVICES = {
  pc: { key: 'pc', icon: '🖥️', label: 'PC' },
  xbox: { key: 'xbox', icon: '🎮', label: '1P Controller' },
  xbox_2p: { key: 'xbox_2p', icon: '🎮🎮', label: '2P Controllers' },
  phone: { key: 'phone', icon: '📱', label: 'Phone' },
  tablet: { key: 'tablet', icon: '📲', label: 'Tablet' }
};

const MMR_LEDGER_STORAGE_KEY = 'velvet_mmr_ledger_v1';

function mergeMmrBucketEntry(dest, src) {
  if (!src || typeof src !== 'object') return dest;
  const srcMatches = Number(src.matches || 0);
  const srcMmr = Number(src.mmr);
  const validSrcMmr = Number.isFinite(srcMmr) ? Math.max(600, Math.min(2400, Math.round(srcMmr))) : 1000;
  if (!dest || typeof dest !== 'object') {
    return {
      ...createBlankTaskMmr(),
      ...src,
      mmr: validSrcMmr,
      matches: srcMatches,
      wins: Number(src.wins || 0),
      peak: Math.max(validSrcMmr, Number(src.peak || 1000)),
      bestPct: Number(src.bestPct || 0),
      updatedAt: Number(src.updatedAt || 0)
    };
  }
  const destMatches = Number(dest.matches || 0);
  const destMmr = Number.isFinite(Number(dest.mmr)) ? Math.round(Number(dest.mmr)) : 1000;
  const srcUpdated = Number(src.updatedAt || 0);
  const destUpdated = Number(dest.updatedAt || 0);
  const takeSrc =
    srcMatches > destMatches ||
    (srcMatches === destMatches && srcMatches > 0 && srcUpdated > destUpdated) ||
    (destMatches === 0 && destMmr === 1000 && (srcMatches > 0 || validSrcMmr !== 1000));

  if (takeSrc) {
    dest.mmr = validSrcMmr;
    dest.matches = Math.max(destMatches, srcMatches);
    dest.wins = Math.max(Number(dest.wins || 0), Number(src.wins || 0));
    dest.streak = Number(src.streak ?? dest.streak ?? 0);
    dest.lastDelta = Number(src.lastDelta ?? dest.lastDelta ?? 0);
    dest.updatedAt = Math.max(destUpdated, srcUpdated);
  } else {
    dest.matches = Math.max(destMatches, srcMatches);
    dest.wins = Math.max(Number(dest.wins || 0), Number(src.wins || 0));
  }
  dest.peak = Math.max(Number(dest.peak || 1000), Number(src.peak || 1000), dest.mmr);
  dest.bestPct = Math.max(Number(dest.bestPct || 0), Number(src.bestPct || 0));
  if (src.comboKey && !dest.comboKey) dest.comboKey = src.comboKey;
  if (src.comboLabel && !dest.comboLabel) dest.comboLabel = src.comboLabel;
  return dest;
}

export function mergeDifficultyUpward(targetDiff, sourceDiff) {
  if (!targetDiff || !sourceDiff || typeof sourceDiff !== 'object') return targetDiff;
  const srcByPlayer = sourceDiff.byPlayer || {};
  ['p1', 'p2'].forEach((pk) => {
    const sp = srcByPlayer[pk];
    if (!sp || typeof sp !== 'object') return;
    const dp = ensurePlayerDiff(targetDiff, pk);
    Object.entries(sp.tasks || {}).forEach(([tid, rec]) => {
      const norm = normalizeTaskId(tid);
      if (!norm) return;
      dp.tasks[norm] = mergeMmrBucketEntry(dp.tasks[norm], rec);
    });
    Object.entries(sp.tasksByDevice || {}).forEach(([dk, tMap]) => {
      if (!MMR_DEVICES[dk] || !tMap || typeof tMap !== 'object') return;
      if (!dp.tasksByDevice[dk]) dp.tasksByDevice[dk] = createAllBlankTaskMmrs();
      Object.entries(tMap).forEach(([tid, rec]) => {
        const norm = normalizeTaskId(tid);
        if (!norm) return;
        dp.tasksByDevice[dk][norm] = mergeMmrBucketEntry(dp.tasksByDevice[dk][norm], rec);
      });
    });
    Object.entries(sp.tasksByDeviceCombo || {}).forEach(([dk, tMap]) => {
      if (!MMR_DEVICES[dk] || !tMap || typeof tMap !== 'object') return;
      if (!dp.tasksByDeviceCombo[dk]) dp.tasksByDeviceCombo[dk] = {};
      Object.entries(tMap).forEach(([tid, cMap]) => {
        const norm = normalizeTaskId(tid);
        if (!norm || !cMap || typeof cMap !== 'object') return;
        if (!dp.tasksByDeviceCombo[dk][norm]) dp.tasksByDeviceCombo[dk][norm] = {};
        Object.entries(cMap).forEach(([ck, rec]) => {
          const normCk = normalizeMmrComboKey(ck);
          if (!normCk) return;
          dp.tasksByDeviceCombo[dk][norm][normCk] = mergeMmrBucketEntry(
            dp.tasksByDeviceCombo[dk][norm][normCk],
            rec
          );
        });
      });
    });
  });
  return targetDiff;
}

function compactMmrLedgerFromDiff(diff) {
  const out = { updatedAt: Date.now(), byPlayer: {} };
  const isInteresting = (rec) =>
    rec && typeof rec === 'object' && ((Number(rec.matches || 0) > 0) || (Number(rec.mmr ?? 1000) !== 1000));
  ['p1', 'p2'].forEach((pk) => {
    const pd = diff?.byPlayer?.[pk];
    if (!pd) return;
    const tasks = {};
    Object.entries(pd.tasks || {}).forEach(([tid, rec]) => {
      if (isInteresting(rec)) tasks[tid] = { ...rec };
    });
    const tasksByDevice = {};
    Object.entries(pd.tasksByDevice || {}).forEach(([dk, tMap]) => {
      const kept = {};
      Object.entries(tMap || {}).forEach(([tid, rec]) => {
        if (isInteresting(rec)) kept[tid] = { ...rec };
      });
      if (Object.keys(kept).length) tasksByDevice[dk] = kept;
    });
    const tasksByDeviceCombo = {};
    Object.entries(pd.tasksByDeviceCombo || {}).forEach(([dk, tMap]) => {
      const keptTasks = {};
      Object.entries(tMap || {}).forEach(([tid, cMap]) => {
        const keptCombos = {};
        Object.entries(cMap || {}).forEach(([ck, rec]) => {
          if (isInteresting(rec)) keptCombos[ck] = { ...rec };
        });
        if (Object.keys(keptCombos).length) keptTasks[tid] = keptCombos;
      });
      if (Object.keys(keptTasks).length) tasksByDeviceCombo[dk] = keptTasks;
    });
    out.byPlayer[pk] = { tasks, tasksByDevice, tasksByDeviceCombo };
  });
  return out;
}

export function persistMmrLedger(diff) {
  if (!diff || typeof diff !== 'object') return;
  try {
    // Merge with any existing ledger first so another tab/device bucket is never dropped!
    const existingRaw = localStorage.getItem(MMR_LEDGER_STORAGE_KEY);
    if (existingRaw) {
      const existing = JSON.parse(existingRaw);
      mergeDifficultyUpward(diff, existing);
    }
    const compact = compactMmrLedgerFromDiff(diff);
    localStorage.setItem(MMR_LEDGER_STORAGE_KEY, JSON.stringify(compact));
  } catch {}
}

export function hydrateDifficultyFromMmrLedger(diff) {
  if (!diff || typeof diff !== 'object') return diff;
  try {
    const raw = localStorage.getItem(MMR_LEDGER_STORAGE_KEY);
    if (!raw) return diff;
    const ledger = JSON.parse(raw);
    mergeDifficultyUpward(diff, ledger);
  } catch {}
  return diff;
}

export function getActiveMmrDeviceKey({ modeOverride = null } = {}) {
  try {
    const padCount = gamepad?.getCount ? gamepad.getCount() : 0;
    const activeMatch = getActiveArenaMatch ? getActiveArenaMatch() : null;
    const matchMode = modeOverride || activeMatch?.mode || null;
    const matchHas2Pads =
      matchMode === 'xbox_2pad' ||
      (activeMatch?.seats?.blue2?.type === 'human_local' && (padCount >= 2 || activeMatch?.mode === 'xbox_2pad'));

    // 2-Controller MMR is strictly separate from 1-Controller MMR!
    if (matchHas2Pads) return 'xbox_2p';
    if (matchMode === 'solo_ai') {
      const devId = getDeviceProfile({ gamepadCount: padCount })?.id || 'desktop';
      if (devId === 'phone') return 'phone';
      if (devId === 'tablet') return 'tablet';
      if (devId === 'xbox' || padCount >= 1) return 'xbox';
      return 'pc';
    }
    if (padCount >= 2) return 'xbox_2p';

    const id = getDeviceProfile({ gamepadCount: padCount })?.id || 'desktop';
    if (id === 'xbox' || padCount === 1) return 'xbox';
    if (id === 'phone') return 'phone';
    if (id === 'tablet') return 'tablet';
    return 'pc';
  } catch {
    return 'pc';
  }
}

export function getMmrDeviceMeta(deviceKey = null) {
  const k = deviceKey && MMR_DEVICES[deviceKey] ? deviceKey : getActiveMmrDeviceKey();
  return MMR_DEVICES[k] || MMR_DEVICES.pc;
}

export function normalizeMmrComboKey(rawCombo = null) {
  if (!rawCombo) return null;
  const parts = Array.isArray(rawCombo)
    ? rawCombo
    : String(rawCombo)
        .split(/[+,|/]/)
        .map((s) => s.trim());
  const clean = parts
    .map((p) => String(p || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, ''))
    .filter(Boolean);
  return clean.length ? clean.join('+') : null;
}

export function formatMmrComboLabel(comboKey = null, customLabel = null) {
  if (customLabel && String(customLabel).trim()) return String(customLabel).trim();
  const norm = normalizeMmrComboKey(comboKey);
  if (!norm) return '';
  return norm
    .split('+')
    .map((seg) =>
      seg
        .split(/[_-]+/)
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ')
    )
    .join(' + ');
}

export const TASK_MMR_CATALOG = {
  karaoke: { id: 'karaoke', icon: '🎤', label: 'Karaoke Spotlight', short: 'Karaoke' },
  casting: { id: 'casting', icon: '🎬', label: 'Casting Agency', short: 'Casting' },
  event: { id: 'event', icon: '🥂', label: 'Live Event Ops', short: 'Events' },
  musical: { id: 'musical', icon: '🎭', label: 'Musical Stage', short: 'Musicals' },
  romance: { id: 'romance', icon: '💋', label: 'Romance Pulse', short: 'Romance' },
  friendship: { id: 'friendship', icon: '☕', label: 'Friendship Banter', short: 'Banter' },
  bdsm_shibari: { id: 'bdsm_shibari', icon: '🎀', label: 'Velvet Shibari', short: 'Shibari' },
  bdsm_sensory: { id: 'bdsm_sensory', icon: '🕯️', label: 'Sensory Flame', short: 'Sensory' },
  bdsm_command: { id: 'bdsm_command', icon: '👑', label: 'Command & Aftercare', short: 'Command' },
  everyday_dynamics: { id: 'everyday_dynamics', icon: '☕', label: 'Everyday Dynamics', short: 'Everyday' },
  velvet_spire: { id: 'velvet_spire', icon: '🃏', label: 'Velvet Spire Run', short: 'Spire' },
  arcade_tetris: { id: 'arcade_tetris', icon: '🧱', label: 'Backstage Tetris 2v2', short: 'Tetris' },
  arcade_tennis: { id: 'arcade_tennis', icon: '🎾', label: 'Velvet Tennis 2v2', short: 'Tennis' },
  arcade_jewels: { id: 'arcade_jewels', icon: '💎', label: 'Velvet Jewels 2v2', short: 'Jewels' },
  arcade_wordle: { id: 'arcade_wordle', icon: '🔤', label: 'Velvet Wordle Rush 2v2', short: 'Wordle' },
  arcade_magic_2v2: { id: 'arcade_magic_2v2', icon: '🧙‍♂️', label: 'Velvet Gathering 2v2 (Magic)', short: 'Magic2v2' },
  arcade_hearthstone_2v2: { id: 'arcade_hearthstone_2v2', icon: '🃏', label: 'Velvet Hearthstone 2v2', short: 'Hearth2v2' },
  arcade_fifa_3d: { id: 'arcade_fifa_3d', icon: '⚽', label: 'Velvet FIFA 3D (11v11 + Trainer)', short: 'FIFA 3D' },
  arcade_wow_3d: { id: 'arcade_wow_3d', icon: '⚔️', label: 'Velvet Azeroth 3D (5P WoW Dungeons)', short: 'WoW 3D' },
  arcade_wow_dungeon_01: { id: 'arcade_wow_dungeon_01', icon: '🔥', label: 'WoW 3D · Molten Core Sanctum', short: 'Molten Core' },
  arcade_wow_dungeon_02: { id: 'arcade_wow_dungeon_02', icon: '💀', label: 'WoW 3D · Stratholme Undead Citadel', short: 'Stratholme' },
  arcade_wow_dungeon_03: { id: 'arcade_wow_dungeon_03', icon: '🏰', label: 'WoW 3D · Scarlet Monastery Cathedral', short: 'Scarlet' },
  arcade_wow_dungeon_04: { id: 'arcade_wow_dungeon_04', icon: '❄️', label: 'WoW 3D · Icecrown Citadel Spire', short: 'Icecrown' },
  arcade_wow_dungeon_05: { id: 'arcade_wow_dungeon_05', icon: '🐉', label: 'WoW 3D · Blackwing Lair Dragonspire', short: 'Blackwing' },
  arcade_gt_3d: { id: 'arcade_gt_3d', icon: '🏎️', label: 'Gran Turismo 3D (3-Race GT3 GP)', short: 'GT3 3D' },
  arcade_f1_3d: { id: 'arcade_f1_3d', icon: '🏁', label: 'Formula 1 3D (3-Race F1 GP)', short: 'F1 3D' },
  arcade_rocket_league_3d: { id: 'arcade_rocket_league_3d', icon: '🚗⚽🚀', label: 'Velvet Rocket League 3D', short: 'Rocket 3D' },
  arcade_nba_hangtime_2v2: { id: 'arcade_nba_hangtime_2v2', icon: '🏀🔥', label: 'NBA Hangtime 3D Legends (2v2)', short: 'Hangtime3D' },
  arcade_pacman_256: { id: 'arcade_pacman_256', icon: '🟡👻', label: 'PAC-MAN 256 (2P Co-Op Glitch Maze)', short: 'PacMan256' },
  arcade_trackmania_3d: { id: 'arcade_trackmania_3d', icon: '🏁⚡', label: 'Velvet Trackmania 3D', short: 'Trackmania' },
  arcade_dust2: { id: 'arcade_dust2', icon: '🔫', label: 'CS 1.6 de_dust2 2v2 3D', short: 'Dust2' },
  arcade_zerg_2v2: { id: 'arcade_zerg_2v2', icon: '🪳', label: 'SwarmCraft 2 · ZvZ 2v2 RTS', short: 'SC2 ZvZ' },
  arcade_rts_mission_01: { id: 'arcade_rts_mission_01', icon: '🌹', label: 'RTS Mission 01 · Velvet Gate Awakening', short: 'Mission 01' },
  arcade_rts_mission_02: { id: 'arcade_rts_mission_02', icon: '⛓️', label: 'RTS Mission 02 · Chains of the Silk Boudoir', short: 'Mission 02' },
  arcade_rts_mission_03: { id: 'arcade_rts_mission_03', icon: '🏰', label: 'RTS Mission 03 · PrintF & Gaulzi Trap', short: 'Mission 03' },
  arcade_rts_mission_04: { id: 'arcade_rts_mission_04', icon: '💎', label: 'RTS Mission 04 · Champagne Gold Fever', short: 'Mission 04' },
  arcade_rts_mission_05: { id: 'arcade_rts_mission_05', icon: '🕯️', label: 'RTS Mission 05 · Four Obelisks of Temptation', short: 'Mission 05' },
  arcade_rts_mission_06: { id: 'arcade_rts_mission_06', icon: '👑', label: 'RTS Mission 06 · Hunt the Crimson Overlord', short: 'Mission 06' },
  arcade_rts_mission_07: { id: 'arcade_rts_mission_07', icon: '🌙', label: 'RTS Mission 07 · Moonlight Jungle Trials', short: 'Mission 07' },
  arcade_rts_mission_08: { id: 'arcade_rts_mission_08', icon: '🗼', label: 'RTS Mission 08 · Watchtowers of Desire', short: 'Mission 08' },
  arcade_rts_mission_09: { id: 'arcade_rts_mission_09', icon: '🃏', label: 'RTS Mission 09 · Harley Velvet Boom-Box', short: 'Mission 09' },
  arcade_rts_mission_10: { id: 'arcade_rts_mission_10', icon: '🪓', label: 'RTS Mission 10 · Warlord Forbidden Fortress', short: 'Mission 10' },
  arcade_rts_mission_11: { id: 'arcade_rts_mission_11', icon: '💀', label: 'RTS Mission 11 · Midnight Blight Masquerade', short: 'Mission 11' },
  arcade_rts_mission_12: { id: 'arcade_rts_mission_12', icon: '✨', label: 'RTS Mission 12 · Golden Sanctuary Defense', short: 'Mission 12' },
  arcade_rts_mission_13: { id: 'arcade_rts_mission_13', icon: '💃', label: 'RTS Mission 13 · Penthouse Drop-Pod Raid', short: 'Mission 13' },
  arcade_rts_mission_14: { id: 'arcade_rts_mission_14', icon: '🌿', label: 'RTS Mission 14 · Druid Queen Awakening', short: 'Mission 14' },
  arcade_rts_mission_15: { id: 'arcade_rts_mission_15', icon: '👑💋', label: 'RTS Mission 15 · Throne of Velvet & Starlight', short: 'Mission 15' },
  arcade_mario_maker: { id: 'arcade_mario_maker', icon: '🧱', label: 'Velvet Maker 2P (Level Editor)', short: 'Maker2P' },
  arcade_ilonggo_lingo: { id: 'arcade_ilonggo_lingo', icon: '🦉', label: 'Velvet Lingo · Ilonggo / Hiligaynon', short: 'Ilonggo' },
  arcade_vase_smasher: { id: 'arcade_vase_smasher', icon: '🏺', label: 'Vase Smasher Endless', short: 'Vases' },
  arcade_jumprun: { id: 'arcade_jumprun', icon: '🏃', label: 'Heartstring Runners', short: 'JumpRun' },
  arcade_merienda_kitchen: { id: 'arcade_merienda_kitchen', icon: '🍲', label: 'Merienda Kitchen', short: 'Kitchen' },
  arcade_heartbeat_harmony: { id: 'arcade_heartbeat_harmony', icon: '💞', label: 'Heartbeat Harmony', short: 'Harmony' },
  arcade_bug_bomber: { id: 'arcade_bug_bomber', icon: '🐞', label: 'Bug Bomber 2v2', short: 'BugBomb' },
  arcade_mvc2: { id: 'arcade_mvc2', icon: '⚡', label: 'Velvet vs Shadow 2v2', short: 'MvC2' },
  arcade_contra: { id: 'arcade_contra', icon: '🔫', label: 'Contra Velvet 2v2', short: 'Contra' },
  arcade_baby_puzzle: { id: 'arcade_baby_puzzle', icon: '👶', label: 'Baby Puzzle Fighter 2v2', short: 'BabyPuz' },
  arcade_moba: { id: 'arcade_moba', icon: '⚔️', label: 'Velvet Legends', short: 'Velvet' },
  arcade_paperio: { id: 'arcade_paperio', icon: '🎨', label: 'Velvet Territory Paper.io 2v2', short: 'PaperIO' },
  arcade_brick_breaker: { id: 'arcade_brick_breaker', icon: '🧱', label: '2P Brick Breaker', short: 'Bricks' },
  arcade_element_td: { id: 'arcade_element_td', icon: '🔥', label: '2v2 Element TD', short: 'ElemTD' },
  arcade_legion_td: { id: 'arcade_legion_td', icon: '🛡️', label: '2v2 Legion TD', short: 'LegionTD' },
  arcade_clash_royale: { id: 'arcade_clash_royale', icon: '👑', label: '2v2 Clash Royale', short: 'Clash2v2' },
  arcade_chess_2v2: { id: 'arcade_chess_2v2', icon: '♟️', label: '2v2 Bughouse Chess', short: 'Chess2v2' },
  arcade_sudoku_2v2: { id: 'arcade_sudoku_2v2', icon: '🔢', label: '2v2 Speed Sudoku', short: 'Sudoku2v2' },
  arcade_boggle_2v2: { id: 'arcade_boggle_2v2', icon: '🔤🎲', label: '2v2 Velvet Boggle Blitz', short: 'Boggle2v2' },
  arcade_chore_2v2: { id: 'arcade_chore_2v2', icon: '🧹', label: '2v2 Chore Rush Co-Op', short: 'Chore2v2' },
  arcade_soulcalibur_3d: { id: 'arcade_soulcalibur_3d', icon: '⚔️', label: 'Velvet Calibur 3D (1v1 & 2v2)', short: 'Calibur3D' },
  arcade_petty_ungodliness: { id: 'arcade_petty_ungodliness', icon: '🏛️', label: 'Petty Ungodliness (1v1 & 2v2)', short: 'Ungodly' },
  arcade_creature_crush: { id: 'arcade_creature_crush', icon: '🎲', label: 'Creature Crush DCG (1v1 & 2v2)', short: 'CrushDCG' },
  fetzer_vault: { id: 'fetzer_vault', icon: '🕹️', label: 'Fetzer Mega Arcade Vault', short: 'Fetzer' },
  mygm: { id: 'mygm', icon: '🤼', label: 'MyGM Wrestling', short: 'MyGM' },
  shows: { id: 'shows', icon: '📺', label: 'TV & Casting Shows', short: 'Shows' },
  gamemaker: { id: 'gamemaker', icon: '🎮', label: 'Indie Game Maker', short: 'Game Dev' },
  esports: { id: 'esports', icon: '🚀', label: 'Esports Clubs', short: 'Esports' },
  sports: { id: 'sports', icon: '⚽', label: 'Pro Sports Clubs', short: 'Sports' }
};

export function normalizeTaskId(raw) {
  const k = String(raw || '').trim().toLowerCase();
  if (!k) return null;
  if (TASK_MMR_CATALOG[k]) return k;
  if (k === 'arcade_bejeweled' || k === 'bejeweled' || k === 'jewels') return 'arcade_jewels';
  if (k === 'after_dark' || k === 'studio_show' || k === 'show') return 'shows';
  if (k === 'events' || k === 'showtime') return 'event';
  if (k === 'musicals') return 'musical';
  if (k === 'starforge2' || k === 'tavernstone' || k === 'arena' || k === 'club') return 'esports';
  if (k === 'football' || k === 'basketball' || k === 'mma') return 'sports';
  if (k.startsWith('fetzer_')) return 'fetzer_vault';
  return null;
}

export const MMR_DIVISIONS = [
  {
    id: 'rookie',
    tierId: 'supportive',
    minMmr: 0,
    icon: '🌱',
    label: 'Rookie',
    cls: 'tag-emerald',
    castingDelta: -8,
    rivalStarsDelta: -0.45,
    clubRivalDelta: -10,
    mgSpeedMult: 0.82,
    mgWindowMult: 1.28,
    payoutMult: 1.0,
    quizLifeline: true,
    desc: 'Supportive MMR calibration — wider hit windows, calmer tempo & Crew Quiz Lifeline!'
  },
  {
    id: 'bronze',
    tierId: 'supportive',
    minMmr: 850,
    icon: '🥉',
    label: 'Bronze',
    cls: 'tag-emerald',
    castingDelta: -4,
    rivalStarsDelta: -0.22,
    clubRivalDelta: -5,
    mgSpeedMult: 0.9,
    mgWindowMult: 1.15,
    payoutMult: 1.0,
    quizLifeline: true,
    desc: 'Warming up in this task — generous timing & Crew Hint active while your MMR climbs!'
  },
  {
    id: 'silver',
    tierId: 'balanced',
    minMmr: 1000,
    icon: '🥈',
    label: 'Silver',
    cls: 'tag-gold',
    castingDelta: 0,
    rivalStarsDelta: 0,
    clubRivalDelta: 0,
    mgSpeedMult: 1.0,
    mgWindowMult: 1.0,
    payoutMult: 1.04,
    quizLifeline: false,
    desc: 'Balanced competitive MMR — crisp standard pacing + 4% Ranked Bonus!'
  },
  {
    id: 'gold',
    tierId: 'rising',
    minMmr: 1175,
    icon: '🥇',
    label: 'Gold',
    cls: 'tag-gold',
    castingDelta: 4,
    rivalStarsDelta: 0.25,
    clubRivalDelta: 6,
    mgSpeedMult: 1.09,
    mgWindowMult: 0.94,
    payoutMult: 1.12,
    quizLifeline: false,
    desc: 'Strong task MMR! Sharper rivals & faster rhythm + 12% Ranked Payouts!'
  },
  {
    id: 'platinum',
    tierId: 'mogul',
    minMmr: 1350,
    icon: '💎',
    label: 'Platinum',
    cls: 'tag-violet',
    castingDelta: 6,
    rivalStarsDelta: 0.45,
    clubRivalDelta: 10,
    mgSpeedMult: 1.18,
    mgWindowMult: 0.88,
    payoutMult: 1.22,
    quizLifeline: false,
    desc: 'Pro-grade task MMR — tight timing windows, tough rivals + 22% Ranked Payouts!'
  },
  {
    id: 'diamond',
    tierId: 'mogul',
    minMmr: 1550,
    icon: '👑',
    label: 'Diamond',
    cls: 'tag-crimson',
    castingDelta: 8,
    rivalStarsDelta: 0.6,
    clubRivalDelta: 13,
    mgSpeedMult: 1.25,
    mgWindowMult: 0.83,
    payoutMult: 1.32,
    quizLifeline: false,
    desc: 'Elite task MMR — championship-level challenge + 32% Prestige Payouts!'
  },
  {
    id: 'master',
    tierId: 'legend',
    minMmr: 1800,
    icon: '🔥',
    label: 'Master',
    cls: 'tag-crimson',
    castingDelta: 11,
    rivalStarsDelta: 0.75,
    clubRivalDelta: 16,
    mgSpeedMult: 1.32,
    mgWindowMult: 0.78,
    payoutMult: 1.45,
    quizLifeline: false,
    desc: 'Peak Master MMR in this discipline — blistering tempo + 45% Legend Payouts!'
  }
];

// Legacy overall Flow tiers kept for manual override locking & backwards compatibility
export const DIFFICULTY_TIERS = [
  { ...MMR_DIVISIONS[0], id: 'supportive', minRating: 0, label: 'Supportive Flow' },
  { ...MMR_DIVISIONS[2], id: 'balanced', minRating: 28, label: 'Balanced Flow', payoutMult: 1.0 },
  { ...MMR_DIVISIONS[3], id: 'rising', minRating: 59, label: 'Rising Stakes' },
  { ...MMR_DIVISIONS[5], id: 'mogul', minRating: 77, label: 'Mogul Challenge', payoutMult: 1.24 },
  { ...MMR_DIVISIONS[6], id: 'legend', minRating: 90, label: 'Legend Spotlight', payoutMult: 1.38 }
];

export const DIFFICULTY_MODES = [
  { id: 'auto', label: '🏅 Auto Task MMR' },
  { id: 'supportive', label: '🌱 Locked: Chill' },
  { id: 'balanced', label: '⚖️ Locked: Standard' },
  { id: 'mogul', label: '👑 Locked: Pro' },
  { id: 'legend', label: '💎 Locked: Legend' }
];

function createBlankTaskMmr() {
  return {
    mmr: 1000,
    matches: 0,
    wins: 0,
    streak: 0,
    peak: 1000,
    bestPct: 0,
    lastDelta: 0
  };
}

function createAllBlankTaskMmrs() {
  const tasks = {};
  Object.keys(TASK_MMR_CATALOG).forEach((id) => {
    tasks[id] = createBlankTaskMmr();
  });
  return tasks;
}

function createAllDeviceTaskBuckets() {
  return {
    pc: createAllBlankTaskMmrs(),
    xbox: createAllBlankTaskMmrs(),
    xbox_2p: createAllBlankTaskMmrs(),
    phone: createAllBlankTaskMmrs(),
    tablet: createAllBlankTaskMmrs()
  };
}

function createAllDeviceComboBuckets() {
  return {
    pc: {},
    xbox: {},
    xbox_2p: {},
    phone: {},
    tablet: {}
  };
}

export function createInitialDifficulty() {
  return {
    mode: 'auto',
    rating: 48,
    winStreak: 0,
    lossStreak: 0,
    recent: [],
    byPlayer: {
      p1: { rating: 48, winStreak: 0, lossStreak: 0, recent: [], tasks: createAllBlankTaskMmrs(), tasksByDevice: createAllDeviceTaskBuckets(), tasksByDeviceCombo: createAllDeviceComboBuckets() },
      p2: { rating: 48, winStreak: 0, lossStreak: 0, recent: [], tasks: createAllBlankTaskMmrs(), tasksByDevice: createAllDeviceTaskBuckets(), tasksByDeviceCombo: createAllDeviceComboBuckets() }
    }
  };
}

export function ensureDifficultyState(state) {
  if (!state.difficulty || typeof state.difficulty !== 'object') {
    state.difficulty = createInitialDifficulty();
  }
  ensurePlayerDiff(state.difficulty, 'p1');
  ensurePlayerDiff(state.difficulty, 'p2');
  hydrateDifficultyFromMmrLedger(state.difficulty);
  return state.difficulty;
}

function ensurePlayerDiff(diff, key) {
  if (!diff.byPlayer) {
    diff.byPlayer = {
      p1: { rating: diff.rating ?? 48, winStreak: diff.winStreak || 0, lossStreak: diff.lossStreak || 0, recent: [...(diff.recent || [])], tasks: createAllBlankTaskMmrs(), tasksByDevice: createAllDeviceTaskBuckets() },
      p2: { rating: 48, winStreak: 0, lossStreak: 0, recent: [], tasks: createAllBlankTaskMmrs(), tasksByDevice: createAllDeviceTaskBuckets() }
    };
  }
  if (!diff.byPlayer[key]) {
    diff.byPlayer[key] = { rating: 48, winStreak: 0, lossStreak: 0, recent: [], tasks: createAllBlankTaskMmrs(), tasksByDevice: createAllDeviceTaskBuckets() };
  }
  if (!diff.byPlayer[key].tasks || typeof diff.byPlayer[key].tasks !== 'object') {
    diff.byPlayer[key].tasks = createAllBlankTaskMmrs();
  }
  if (!diff.byPlayer[key].tasksByDevice || typeof diff.byPlayer[key].tasksByDevice !== 'object') {
    // STRICT DEVICE ISOLATION: legacy pre-device saves ALWAYS belonged to 'pc' — NEVER bleed PC MMR into Phone/Tablet/Xbox!
    diff.byPlayer[key].tasksByDevice = createAllDeviceTaskBuckets();
    Object.keys(diff.byPlayer[key].tasks).forEach((tid) => {
      const legacy = diff.byPlayer[key].tasks[tid];
      if (legacy && typeof legacy === 'object') {
        diff.byPlayer[key].tasksByDevice.pc[tid] = { ...createBlankTaskMmr(), ...legacy };
      }
    });
  }
  Object.keys(MMR_DEVICES).forEach((dk) => {
    if (!diff.byPlayer[key].tasksByDevice[dk]) diff.byPlayer[key].tasksByDevice[dk] = createAllBlankTaskMmrs();
  });
  if (!diff.byPlayer[key].tasksByDeviceCombo || typeof diff.byPlayer[key].tasksByDeviceCombo !== 'object') {
    diff.byPlayer[key].tasksByDeviceCombo = createAllDeviceComboBuckets();
  }
  Object.keys(MMR_DEVICES).forEach((dk) => {
    if (!diff.byPlayer[key].tasksByDeviceCombo[dk] || typeof diff.byPlayer[key].tasksByDeviceCombo[dk] !== 'object') {
      diff.byPlayer[key].tasksByDeviceCombo[dk] = {};
    }
  });
  return diff.byPlayer[key];
}

function ensureTaskEntry(playerDiff, taskId, deviceKey = null) {
  const norm = normalizeTaskId(taskId) || 'karaoke';
  const dk = deviceKey && MMR_DEVICES[deviceKey] ? deviceKey : getActiveMmrDeviceKey();
  if (!playerDiff.tasksByDevice) playerDiff.tasksByDevice = createAllDeviceTaskBuckets();
  if (!playerDiff.tasksByDevice[dk]) playerDiff.tasksByDevice[dk] = createAllBlankTaskMmrs();
  if (!playerDiff.tasksByDevice[dk][norm]) {
    playerDiff.tasksByDevice[dk][norm] = createBlankTaskMmr();
  }
  return playerDiff.tasksByDevice[dk][norm];
}

function ensureComboTaskEntry(playerDiff, taskId, comboKey, deviceKey = null, comboLabel = null) {
  const normTask = normalizeTaskId(taskId) || 'karaoke';
  const normCombo = normalizeMmrComboKey(comboKey);
  if (!normCombo) return ensureTaskEntry(playerDiff, normTask, deviceKey);
  const dk = deviceKey && MMR_DEVICES[deviceKey] ? deviceKey : getActiveMmrDeviceKey();
  if (!playerDiff.tasksByDeviceCombo) playerDiff.tasksByDeviceCombo = createAllDeviceComboBuckets();
  if (!playerDiff.tasksByDeviceCombo[dk]) playerDiff.tasksByDeviceCombo[dk] = {};
  if (!playerDiff.tasksByDeviceCombo[dk][normTask]) playerDiff.tasksByDeviceCombo[dk][normTask] = {};
  if (!playerDiff.tasksByDeviceCombo[dk][normTask][normCombo]) {
    playerDiff.tasksByDeviceCombo[dk][normTask][normCombo] = {
      ...createBlankTaskMmr(),
      comboKey: normCombo,
      comboLabel: formatMmrComboLabel(normCombo, comboLabel)
    };
  } else if (comboLabel && String(comboLabel).trim()) {
    playerDiff.tasksByDeviceCombo[dk][normTask][normCombo].comboLabel = String(comboLabel).trim();
  }
  return playerDiff.tasksByDeviceCombo[dk][normTask][normCombo];
}

export function getDivisionFromMmr(mmr = 1000) {
  const val = Math.max(600, Math.min(2400, Math.round(Number(mmr) || 1000)));
  let div = MMR_DIVISIONS[0];
  for (const d of MMR_DIVISIONS) {
    if (val >= d.minMmr) div = d;
  }
  return { ...div, mmr: val };
}

function tierFromRating(rating) {
  const r = Math.max(0, Math.min(100, Math.round(rating ?? 48)));
  let tier = DIFFICULTY_TIERS[0];
  for (const t of DIFFICULTY_TIERS) {
    if (r >= t.minRating) tier = t;
  }
  return { ...tier, rating: r };
}

export function getTaskMmrEntry(
  state,
  taskId,
  playerKey = null,
  deviceKey = null,
  { comboKey = null, comboLabel = null } = {}
) {
  if (state && !state.difficulty) state.difficulty = createInitialDifficulty();
  const diff = state?.difficulty || createInitialDifficulty();
  const key = playerKey || (state?.coop?.enabled && state.coop.activePlayer === 'p2' ? 'p2' : 'p1');
  const devMeta = getMmrDeviceMeta(deviceKey);
  const pd = ensurePlayerDiff(diff, key);
  const norm = normalizeTaskId(taskId) || 'karaoke';
  const normCombo = normalizeMmrComboKey(comboKey);
  const entry = normCombo
    ? ensureComboTaskEntry(pd, norm, normCombo, devMeta.key, comboLabel)
    : ensureTaskEntry(pd, norm, devMeta.key);
  const meta = TASK_MMR_CATALOG[norm];
  const div = getDivisionFromMmr(entry.mmr);
  return {
    taskId: norm,
    comboKey: normCombo,
    comboLabel: normCombo ? formatMmrComboLabel(normCombo, comboLabel || entry.comboLabel) : '',
    playerKey: key,
    deviceKey: devMeta.key,
    deviceIcon: devMeta.icon,
    deviceLabel: devMeta.label,
    icon: meta.icon,
    label: meta.label,
    short: meta.short,
    mmr: entry.mmr,
    matches: entry.matches || 0,
    wins: entry.wins || 0,
    streak: entry.streak || 0,
    peak: entry.peak || entry.mmr,
    bestPct: entry.bestPct || 0,
    lastDelta: entry.lastDelta || 0,
    isPlacement: (entry.matches || 0) < 3,
    rank: div
  };
}

export function getTaskComboMmrList(state, taskId, playerKey = null, deviceKey = null) {
  if (!state?.difficulty) return [];
  const key = playerKey || (state?.coop?.enabled && state.coop.activePlayer === 'p2' ? 'p2' : 'p1');
  const devMeta = getMmrDeviceMeta(deviceKey);
  const pd = ensurePlayerDiff(state.difficulty, key);
  const norm = normalizeTaskId(taskId);
  if (!norm) return [];
  const map = pd.tasksByDeviceCombo?.[devMeta.key]?.[norm] || {};
  return Object.entries(map)
    .map(([ck, raw]) => ({
      comboKey: ck,
      comboLabel: formatMmrComboLabel(ck, raw?.comboLabel),
      mmr: raw?.mmr || 1000,
      matches: raw?.matches || 0,
      wins: raw?.wins || 0,
      peak: raw?.peak || raw?.mmr || 1000,
      rank: getDivisionFromMmr(raw?.mmr || 1000)
    }))
    .filter((x) => x.matches > 0)
    .sort((a, b) => b.mmr - a.mmr || b.matches - a.matches);
}

// Pack all local combo MMR rankings across every device into a compact object for /api/world/heartbeat sync!
export function getAllLocalComboTasksPayload(state, playerKey = 'p1') {
  if (!state?.difficulty) return {};
  const pd = ensurePlayerDiff(state.difficulty, playerKey);
  const byDev = pd.tasksByDeviceCombo || {};
  const bestByTaskCombo = {};
  Object.values(byDev).forEach((taskMap) => {
    if (!taskMap || typeof taskMap !== 'object') return;
    Object.entries(taskMap).forEach(([tid, comboMap]) => {
      if (!comboMap || typeof comboMap !== 'object') return;
      const bucket = (bestByTaskCombo[tid] = bestByTaskCombo[tid] || {});
      Object.entries(comboMap).forEach(([ck, raw]) => {
        const matches = Number(raw?.matches || 0);
        if (matches <= 0) return;
        const mmr = Math.round(Number(raw?.mmr || 1000));
        const prev = bucket[ck];
        if (!prev || mmr > prev.mmr || (mmr === prev.mmr && matches > prev.matches)) {
          bucket[ck] = {
            comboKey: ck,
            comboLabel: formatMmrComboLabel(ck, raw?.comboLabel),
            mmr,
            matches,
            wins: Math.max(0, Math.min(matches, Number(raw?.wins || 0)))
          };
        }
      });
    });
  });
  const out = {};
  Object.entries(bestByTaskCombo).forEach(([tid, map]) => {
    const sorted = Object.values(map).sort((a, b) => b.mmr - a.mmr || b.wins - a.wins).slice(0, 10);
    if (sorted.length) out[tid] = sorted;
  });
  return out;
}

// Global Ladder Meta Champions (merged with ALL live synced LAN/online players + your own high scores!)
const GLOBAL_META_COMBO_SEEDS = {
  arcade_hearthstone_2v2: [
    { playerName: '🇰🇷 Seo-Yeon (Grandmaster)', comboKey: 'hs_ladder_druid+freder_seric', comboLabel: '🕷️ Ladder Ready Druid + 👑 Freder Seric', mmr: 1745, matches: 42, wins: 31 },
    { playerName: '🇩🇪 Viktoria (Legend #2)', comboKey: 'hs_freeze_burn_mage+hs_odd_control_warrior', comboLabel: '❄️ Freeze & Burn Mage + 🛡️ Control Armor Warrior', mmr: 1660, matches: 38, wins: 27 },
    { playerName: '🇺🇸 Natasha (Legend #3)', comboKey: 'hs_pirate_rogue+hs_overload_shaman', comboLabel: '🏴‍☠️ Pirate Aggro Rogue + ⚡ Overload Burn Shaman', mmr: 1590, matches: 35, wins: 24 }
  ],
  arcade_magic_2v2: [
    { playerName: '🇩🇪 FrederPro (Mythic #1)', comboKey: 'freder_seric+mtg_green_stompy', comboLabel: '👑 Freder Seric + 🌳 Mono-Green Craterhoof', mmr: 1780, matches: 48, wins: 36 },
    { playerName: '🇯🇵 Sora (Mythic #2)', comboKey: 'mtg_azorius_control+mtg_esper_legends', comboLabel: '🏛️ Azorius Hard Control + 👑 Esper Midrange Legends', mmr: 1690, matches: 40, wins: 29 },
    { playerName: '🇵🇭 Marisol (Mythic #3)', comboKey: 'mtg_rdw_burn+mtg_boros_aggro', comboLabel: '🔥 Mono-Red Burn (RDW) + ⚔️ Boros Equipment Aggro', mmr: 1615, matches: 34, wins: 24 }
  ],
  velvet_spire: [
    { playerName: '🇰🇷 Ji-Hye (Ascension #1)', comboKey: 'freder_seric+druid', comboLabel: '👑 Freder Seric + 🌿 Druid', mmr: 1710, matches: 36, wins: 27 },
    { playerName: '🇦🇹 Katharina (Spire #2)', comboKey: 'dark_druid+priest', comboLabel: '🍄 Dark Druid + ✨ Priest', mmr: 1630, matches: 31, wins: 22 },
    { playerName: '🇨🇭 Noemi (Spire #3)', comboKey: 'knight+elemental_mage', comboLabel: '⚔️ Knight + 🔥 Elemental Mage', mmr: 1555, matches: 29, wins: 20 }
  ],
  arcade_moba: [
    { playerName: '🇵🇭 Tala (Mythical Glory)', comboKey: 'estelle+tigreon', comboLabel: '🌙 Estelle + 🛡️ Tigreon', mmr: 1760, matches: 52, wins: 38 },
    { playerName: '🇮🇩 Sari (Mythic #2)', comboKey: 'pharsia+balmog', comboLabel: '🦅 Pharsia + 🪓 Balmog', mmr: 1675, matches: 44, wins: 31 },
    { playerName: '🇻🇳 Linh (Mythic #3)', comboKey: 'odetta+valen', comboLabel: '🦢 Odetta + 🌪️ Valen', mmr: 1605, matches: 39, wins: 27 }
  ],
  arcade_zerg_rts: [
    { playerName: '🇰🇷 Min-Jae (GM #1)', comboKey: 'zerg+protoss', comboLabel: '🐛 Zerg Swarm + 🔮 Protoss Golden Armada', mmr: 1795, matches: 55, wins: 42 },
    { playerName: '🇰🇷 Hae-Jin (GM #2)', comboKey: 'terran+zerg', comboLabel: '🚀 Terran Dominion + 🐛 Zerg Swarm', mmr: 1700, matches: 46, wins: 33 },
    { playerName: '🇩🇪 Lukas (Master #3)', comboKey: 'night_elf+orc', comboLabel: '🌙 Night Elf + 🪓 Orc', mmr: 1620, matches: 37, wins: 26 }
  ]
};

// Returns the Top-N highest-MMR combinations across ALL players (live synced players + local players + global ladder leaders)!
export function getGlobalTopComboMmrList(state, taskId, serverLeaderboards = null, { limit = 3 } = {}) {
  const norm = normalizeTaskId(taskId);
  if (!norm) return [];

  const candidates = [];

  // 1. Live synced real players from server /api/leaderboards -> comboByGame
  const srvRows = serverLeaderboards?.comboByGame?.[norm];
  if (Array.isArray(srvRows)) {
    srvRows.forEach((r) => {
      if (!r?.comboKey) return;
      const mmr = Math.round(Number(r.mmr) || 1000);
      candidates.push({
        comboKey: r.comboKey,
        comboLabel: formatMmrComboLabel(r.comboKey, r.comboLabel),
        mmr,
        matches: Number(r.matches) || 0,
        wins: Number(r.wins) || 0,
        playerName: r.isSelf ? `👑 ${r.playerName || 'You'} (YOU)` : `${r.playerBadge || '✦'} ${r.playerName || 'Player'}`,
        isSelf: Boolean(r.isSelf),
        isLivePlayer: true,
        rank: getDivisionFromMmr(mmr)
      });
    });
  }

  // 2. Local players (p1 & p2 across all devices in local state)
  if (state?.difficulty) {
    [
      { pk: 'p1', name: state.playerName || 'You', isSelf: true },
      { pk: 'p2', name: state.coop?.players?.p2?.name || 'Partner P2', isSelf: false }
    ].forEach(({ pk, name, isSelf }) => {
      const pd = ensurePlayerDiff(state.difficulty, pk);
      Object.values(pd.tasksByDeviceCombo || {}).forEach((taskMap) => {
        const cmap = taskMap?.[norm];
        if (!cmap) return;
        Object.entries(cmap).forEach(([ck, raw]) => {
          const matches = Number(raw?.matches || 0);
          if (matches <= 0) return;
          const mmr = Math.round(Number(raw?.mmr || 1000));
          candidates.push({
            comboKey: ck,
            comboLabel: formatMmrComboLabel(ck, raw?.comboLabel),
            mmr,
            matches,
            wins: Number(raw?.wins || 0),
            playerName: isSelf ? `👑 ${name} (YOU)` : `💎 ${name}`,
            isSelf,
            isLivePlayer: true,
            rank: getDivisionFromMmr(mmr)
          });
        });
      });
    });
  }

  // 3. Ranked Global Meta Ladder Leaders (so players always see top meta builds to copy & beat!)
  (GLOBAL_META_COMBO_SEEDS[norm] || []).forEach((s) => {
    candidates.push({
      comboKey: s.comboKey,
      comboLabel: s.comboLabel,
      mmr: s.mmr,
      matches: s.matches,
      wins: s.wins,
      playerName: s.playerName,
      isSelf: false,
      isLivePlayer: false,
      rank: getDivisionFromMmr(s.mmr)
    });
  });

  // Sort by highest MMR, then deduplicate by comboKey so Top 3 showcases 3 distinct top-rated combinations!
  candidates.sort((a, b) => b.mmr - a.mmr || b.wins - a.wins || (b.isLivePlayer ? 1 : 0) - (a.isLivePlayer ? 1 : 0));
  const bestPerCombo = [];
  const seenKey = new Set();
  for (const c of candidates) {
    if (seenKey.has(c.comboKey)) continue;
    seenKey.add(c.comboKey);
    bestPerCombo.push(c);
    if (bestPerCombo.length >= limit) break;
  }
  return bestPerCombo;
}

export function getPlayerMmrByDeviceSummary(state, taskId = 'arcade_moba', playerKey = 'p1') {
  return Object.keys(MMR_DEVICES).map((dk) => getTaskMmrEntry(state, taskId, playerKey, dk));
}

export function getAllTaskMmrs(state, playerKey = null, deviceKey = null) {
  return Object.keys(TASK_MMR_CATALOG).map((tid) => getTaskMmrEntry(state, tid, playerKey, deviceKey));
}

export function getAveragePlayerMmr(state, playerKey = null) {
  const all = getAllTaskMmrs(state, playerKey);
  const played = all.filter((t) => t.matches > 0);
  const src = played.length ? played : all;
  const avg = Math.round(src.reduce((acc, t) => acc + t.mmr, 0) / Math.max(1, src.length));
  return { mmr: avg, rank: getDivisionFromMmr(avg), playedCount: played.length };
}

// Automatically calibrates to the ACTIVE PLAYER(S), DEVICE, SPECIFIC TASK & CLASS/RACE COMBO currently being performed!
export function getDifficultyProfile(
  state,
  { coopTogether = false, playerKey = null, taskId = null, comboKey = null, comboLabel = null } = {}
) {
  const diff = state?.difficulty || createInitialDifficulty();
  const activeKey = playerKey || (state?.coop?.enabled && state.coop.activePlayer === 'p2' ? 'p2' : 'p1');
  const p1 = ensurePlayerDiff(diff, 'p1');
  const p2 = ensurePlayerDiff(diff, 'p2');
  const activeObj = activeKey === 'p2' ? p2 : p1;
  const normTask = normalizeTaskId(taskId);
  const normCombo = normalizeMmrComboKey(comboKey);

  let scopeLabel = state?.coop?.enabled
    ? activeKey === 'p2'
      ? `💎 ${state.coop.players?.p2?.name || 'P2'}`
      : `👑 ${state.playerName || 'P1'}`
    : state?.playerName || 'Solo';

  // Per-Task (+ Per-Combo!) MMR Calibration when a specific task is active!
  if (normTask) {
    const tMeta = TASK_MMR_CATALOG[normTask];
    const p1Task = normCombo ? ensureComboTaskEntry(p1, normTask, normCombo, null, comboLabel) : ensureTaskEntry(p1, normTask);
    const p2Task = normCombo ? ensureComboTaskEntry(p2, normTask, normCombo, null, comboLabel) : ensureTaskEntry(p2, normTask);
    const activeTask = activeKey === 'p2' ? p2Task : p1Task;

    const p1Div = getDivisionFromMmr(p1Task.mmr);
    const p2Div = getDivisionFromMmr(p2Task.mmr);

    let effectiveMmr = activeTask.mmr;
    if (coopTogether && state?.coop?.enabled) {
      const low = Math.min(p1Task.mmr, p2Task.mmr);
      const high = Math.max(p1Task.mmr, p2Task.mmr);
      effectiveMmr = Math.round(low * 0.6 + high * 0.4);
      scopeLabel = `👥 ${state.playerName || 'P1'} (${p1Task.mmr}) + ${state.coop.players?.p2?.name || 'P2'} (${p2Task.mmr})`;
    }

    const effectiveDiv = getDivisionFromMmr(effectiveMmr);
    const approxRating = Math.max(0, Math.min(100, Math.round((effectiveMmr - 650) / 12.5)));

    if (diff.mode && diff.mode !== 'auto') {
      const manual = DIFFICULTY_TIERS.find((t) => t.id === diff.mode) || DIFFICULTY_TIERS[1];
      return {
        ...manual,
        rating: approxRating,
        mode: diff.mode,
        scopeLabel,
        coopTogether,
        taskId: normTask,
        taskIcon: tMeta.icon,
        taskLabel: tMeta.label,
        taskShort: tMeta.short,
        mmr: effectiveMmr,
        mmrRank: effectiveDiv,
        p1Mmr: p1Task.mmr,
        p2Mmr: p2Task.mmr,
        p1Rank: p1Div,
        p2Rank: p2Div,
        p1WindowMult: manual.mgWindowMult,
        p2WindowMult: manual.mgWindowMult,
        winStreak: activeTask.streak || 0,
        lossStreak: activeObj.lossStreak || 0
      };
    }

    return {
      ...effectiveDiv,
      id: effectiveDiv.tierId,
      rating: approxRating,
      mode: 'auto',
      scopeLabel,
      coopTogether,
      taskId: normTask,
      taskIcon: tMeta.icon,
      taskLabel: tMeta.label,
      taskShort: tMeta.short,
      mmr: effectiveMmr,
      mmrRank: effectiveDiv,
      p1Mmr: p1Task.mmr,
      p2Mmr: p2Task.mmr,
      p1Rank: p1Div,
      p2Rank: p2Div,
      p1WindowMult: p1Div.mgWindowMult,
      p2WindowMult: p2Div.mgWindowMult,
      winStreak: activeTask.streak || 0,
      lossStreak: activeObj.lossStreak || 0
    };
  }

  // Overall average profile when no single task is specified (e.g., global HUD)
  const avgObj = getAveragePlayerMmr(state, activeKey);
  let effectiveRating = activeObj.rating;
  if (coopTogether && state?.coop?.enabled) {
    const low = Math.min(p1.rating, p2.rating);
    const high = Math.max(p1.rating, p2.rating);
    effectiveRating = Math.round(low * 0.6 + high * 0.4);
    scopeLabel = `👥 ${state.playerName || 'P1'} + ${state.coop.players?.p2?.name || 'P2'}`;
  }

  if (diff.mode && diff.mode !== 'auto') {
    const manual = DIFFICULTY_TIERS.find((t) => t.id === diff.mode) || DIFFICULTY_TIERS[1];
    return {
      ...manual,
      rating: effectiveRating,
      mmr: avgObj.mmr,
      mmrRank: avgObj.rank,
      mode: diff.mode,
      scopeLabel,
      coopTogether,
      winStreak: activeObj.winStreak,
      lossStreak: activeObj.lossStreak
    };
  }

  const tier = tierFromRating(effectiveRating);
  return {
    ...tier,
    mmr: avgObj.mmr,
    mmrRank: avgObj.rank,
    mode: 'auto',
    scopeLabel,
    coopTogether,
    winStreak: activeObj.winStreak || 0,
    lossStreak: activeObj.lossStreak || 0
  };
}

function parseScorePairFromSummary(outcomeSummary = '', succeeded = true) {
  const txt = String(outcomeSummary || '').trim();
  if (!txt) return null;
  // Strip clock timestamps like "in 2:14" or "0:45" so they are never mistaken for scores
  const cleaned = txt.replace(/\b(?:in|at|time)\s+\d{1,2}:\d{2}\b/gi, ' ').replace(/\b0:\d{2}\b/g, ' ');
  const parseNum = (s) => Number(String(s || '').replace(/,/g, ''));

  // Pattern 1: "Blue 5 : 1 Orange" / "Our Team 7 – 2 Rivals" / "Blue 4 - 2 Red"
  const teamDelim = cleaned.match(/\b(?:blue|our\s+team|your\s+team|you|us|team\s*1)\s*(?:team|squad)?\s*[:=]?\s*(\d[\d,]*)\s*(?::|–|—|-|\bto\b|\bvs\.?\b)\s*(?:evil|orange|red|rival(?:s)?|enemy|cpu|ai)?\s*(?:team|squad)?\s*(\d[\d,]*)\b/i);
  if (teamDelim) {
    const a = parseNum(teamDelim[1]);
    const b = parseNum(teamDelim[2]);
    if (Number.isFinite(a) && Number.isFinite(b)) return { playerScore: a, opponentScore: b };
  }

  // Pattern 2: "45,200 pts vs Evil 12,400 pts" / "Blue 18,400 pts (12L) vs Evil 9,200 pts"
  const ptsVs = cleaned.match(/(\d[\d,]*)\s*(?:pts?|points?)\b(?:\s*\([^)]{1,18}\))?[^0-9]{0,20}\b(?:vs\.?|to)\b[^0-9]{1,28}(\d[\d,]*)\s*(?:pts?|points?)?/i);
  if (ptsVs) {
    const a = parseNum(ptsVs[1]);
    const b = parseNum(ptsVs[2]);
    if (Number.isFinite(a) && Number.isFinite(b)) {
      return succeeded ? { playerScore: Math.max(a, b), opponentScore: Math.min(a, b) } : { playerScore: Math.min(a, b), opponentScore: Math.max(a, b) };
    }
  }

  // Pattern 3: Compact scoreline like "5 : 1", "4-0", "21–12" (rejecting time-like 2-digit second strings > 15 on right with ':')
  const compact = cleaned.match(/(?:^|[\s(—-])(\d{1,6})\s*([:–—-])\s*(\d{1,6})(?=$|[\s),.!])/);
  if (compact) {
    const a = parseNum(compact[1]);
    const sep = compact[2];
    const b = parseNum(compact[3]);
    const looksLikeClock = sep === ':' && compact[3].length === 2 && b >= 15 && a <= 9;
    if (!looksLikeClock && Number.isFinite(a) && Number.isFinite(b)) {
      return succeeded ? { playerScore: Math.max(a, b), opponentScore: Math.min(a, b) } : { playerScore: Math.min(a, b), opponentScore: Math.max(a, b) };
    }
  }
  return null;
}

function computeVictoryMarginScale({
  succeeded = true,
  scorePct = null,
  margin = null,
  playerScore = null,
  opponentScore = null,
  outcomeSummary = ''
} = {}) {
  let dominance = null; // 0.0 = razor-close game, 0.5 = standard margin, 1.0 = total blowout!

  if (typeof margin === 'number' && Number.isFinite(margin)) {
    dominance = Math.max(0, Math.min(1, margin));
  } else {
    let pScore = typeof playerScore === 'number' && Number.isFinite(playerScore) ? playerScore : null;
    let oScore = typeof opponentScore === 'number' && Number.isFinite(opponentScore) ? opponentScore : null;
    if (pScore === null || oScore === null) {
      const parsed = parseScorePairFromSummary(outcomeSummary, succeeded);
      if (parsed) {
        pScore = parsed.playerScore;
        oScore = parsed.opponentScore;
      }
    }
    if (pScore !== null && oScore !== null) {
      const diff = Math.abs(pScore - oScore);
      const maxScore = Math.max(Math.abs(pScore), Math.abs(oScore), 1);
      if (diff === 0) {
        dominance = 0.08;
      } else if (maxScore <= 15) {
        // Low-scoring sports / sets / rounds (e.g. Rocket League, FIFA, Tennis, Soul Calibur):
        // 1-point nail-biter -> ~0.16, 2-point solid -> ~0.42, 3-point strong -> ~0.68, 5+ blowout -> 1.0
        const absDom = Math.max(0, Math.min(1, (diff - 0.5) / 4.2));
        const relDom = Math.max(0, Math.min(1, diff / maxScore));
        dominance = Math.max(0, Math.min(1, absDom * 0.68 + relDom * 0.32));
      } else {
        // High-scoring points / HP / territory games (e.g. Tony Hawk, Tetris, Bejeweled, Cards):
        // Smooth concave curve so winning 45,000 vs 8,000 pays big while 12,400 vs 11,900 is clearly close!
        const relDom = Math.max(0, Math.min(1, diff / maxScore));
        dominance = Math.max(0, Math.min(1, Math.pow(relDom, 0.82)));
      }
    } else if (typeof scorePct === 'number' && Number.isFinite(scorePct)) {
      if (succeeded) {
        dominance = Math.max(0, Math.min(1, (scorePct - 65) / 35));
      } else {
        dominance = Math.max(0, Math.min(1, (68 - scorePct) / 46));
      }
    }
  }

  if (dominance === null) {
    return { marginMult: 1.0, dominance: 0.5, marginLabel: '' };
  }

  if (succeeded) {
    // Win multiplier: 0.64x for razor-close win -> 1.00x normal -> up to 1.65x for a huge blowout!
    const marginMult = Number((0.64 + dominance * 1.01).toFixed(2));
    let marginLabel = '';
    if (marginMult >= 1.38) marginLabel = `💥 Blowout Win ×${marginMult.toFixed(2)} MMR`;
    else if (marginMult >= 1.16) marginLabel = `🔥 Big Margin ×${marginMult.toFixed(2)} MMR`;
    else if (marginMult <= 0.84) marginLabel = `⚔️ Close Win ×${marginMult.toFixed(2)} MMR`;
    return { marginMult, dominance, marginLabel };
  }

  // Loss multiplier: 0.68x cushion for a close loss -> 1.00x normal -> 1.40x for a heavy defeat!
  const marginMult = Number((0.68 + dominance * 0.72).toFixed(2));
  let marginLabel = '';
  if (marginMult <= 0.84) marginLabel = `🛡️ Close Loss ×${marginMult.toFixed(2)} MMR`;
  else if (marginMult >= 1.24) marginLabel = `📉 Heavy Defeat ×${marginMult.toFixed(2)} MMR`;
  return { marginMult, dominance, marginLabel };
}

function applyEloUpdateToEntry(
  te,
  succeeded,
  weight,
  scorePct,
  isPractice,
  opponentMmr = null,
  { margin = null, playerScore = null, opponentScore = null, outcomeSummary = '' } = {}
) {
  const prevMmr = te.mmr;
  const prevRank = getDivisionFromMmr(prevMmr);
  const prevMatches = Math.max(0, Number(te.matches || 0));
  const prevWins = Math.min(prevMatches, Math.max(0, Number(te.wins || 0)));
  const prevStreak = Math.max(0, Number(te.streak || 0));
  const prevLossStreak = Math.max(0, Number(te.lossStreak || 0));
  const isPlacement = prevMatches < 3;
  const kFactor = (isPlacement ? 56 : 34) * Math.max(0.65, Math.min(1.4, weight));

  const actual =
    typeof scorePct === 'number' && !Number.isNaN(scorePct)
      ? Math.max(0, Math.min(1, (scorePct - 30) / 65))
      : succeeded
      ? 0.92
      : 0.12;
  const benchmarkMmr =
    typeof opponentMmr === 'number' && Number.isFinite(opponentMmr) && opponentMmr >= 400
      ? Math.round(opponentMmr)
      : 1000 + Math.round((prevMmr - 1000) * 0.72);
  const expected = 1 / (1 + Math.pow(10, (benchmarkMmr - prevMmr) / 400));

  let rawDelta = Math.round(kFactor * (actual - expected));
  let wrMult = 1.0;
  let wrBoostLabel = '';
  const marginInfo = computeVictoryMarginScale({
    succeeded,
    scorePct,
    margin,
    playerScore,
    opponentScore,
    outcomeSummary
  });
  const marginMult = isPractice ? 1.0 : marginInfo.marginMult;
  const marginLabel = isPractice ? '' : marginInfo.marginLabel;

  const nextMatches = prevMatches + 1;
  const nextWins = prevWins + (succeeded ? 1 : 0);
  const nextLosses = Math.max(0, nextMatches - nextWins);
  const nextStreak = succeeded ? prevStreak + 1 : 0;
  const nextLossStreak = succeeded ? 0 : prevLossStreak + 1;
  const nextWr = nextMatches > 0 ? nextWins / nextMatches : 0.5;
  const nextWrPct = Math.round(nextWr * 100);

  if (isPractice) {
    rawDelta = 0;
  } else {
    if (succeeded && rawDelta < 8) rawDelta = Math.max(8, Math.round(12 * weight));
    if (!succeeded && rawDelta > -8) rawDelta = -Math.max(8, Math.round(12 * weight));

    // MARGIN-OF-VICTORY MMR SCALING:
    // Winning by a huge point/goal blowout pays significantly more MMR than a razor-close nail-biter
    // (and a razor-close defeat softens your MMR drop compared to getting blown out)!
    if (succeeded) {
      rawDelta = Math.max(6, Math.round(rawDelta * marginMult));
    } else {
      rawDelta = Math.min(-6, Math.round(rawDelta * marginMult));
    }

    // EXPONENTIAL WIN-STREAK & LOSS-STREAK + WINRATE MMR ACCELERATOR:
    // Both consecutive win streaks AND consecutive loss streaks scale exponentially so hot streaks rocket
    // upward to your true rating fast and cold streaks recalibrate downward smoothly without endless grinding!
    //   2W/2L -> ~1.36x | 3W/3L -> ~1.85x | 4W/4L -> ~2.52x | 5W/5L -> ~3.42x | 6W/6L -> ~4.65x | 7+ -> up to 6.5x!
    const conf = Math.min(1, nextMatches / 6);
    if (succeeded) {
      const wrAbove = Math.max(0, nextWr - 0.55); // up to 0.45 at 100% WR
      const wrFactor = 1 + conf * wrAbove * 1.45; // up to 1.65x at 100% WR
      const expStreakMult = nextStreak >= 2 ? Math.pow(1.36, nextStreak - 1) : 1.0;
      wrMult = Number(Math.min(6.5, expStreakMult * Math.max(1, wrFactor)).toFixed(2));
      if (wrMult > 1.04) {
        rawDelta = Math.max(rawDelta + 3, Math.round(rawDelta * wrMult));
        if (nextStreak >= 2) {
          wrBoostLabel = `🔥 ${nextStreak}W EXP STREAK ×${wrMult.toFixed(2)} MMR${nextMatches >= 4 && nextWrPct >= 70 ? ` (${nextWrPct}% WR)` : ''}!`;
        } else if (nextMatches >= 4 && nextWrPct >= 75) {
          wrBoostLabel = `⚡ ${nextWrPct}% WR (${nextWins}W-${nextLosses}L) ×${wrMult.toFixed(2)} MMR`;
        }
      }
      rawDelta = Math.min(240, rawDelta);
    } else {
      const prevWr = prevMatches > 0 ? prevWins / prevMatches : 0.5;
      if (nextLossStreak >= 2) {
        const wrBelow = Math.max(0, 0.45 - nextWr);
        const lowWrBonus = nextMatches >= 4 && nextWr <= 0.38 ? 1 + conf * wrBelow * 1.15 : 1.0;
        const expLossMult = Math.pow(1.34, nextLossStreak - 1);
        wrMult = Number(Math.min(6.0, expLossMult * lowWrBonus).toFixed(2));
        rawDelta = Math.min(rawDelta - 3, Math.round(rawDelta * wrMult));
        wrBoostLabel = `❄️ ${nextLossStreak}L EXP STREAK ×${wrMult.toFixed(2)} Recalibration`;
      } else if (nextMatches >= 4 && nextWr <= 0.38) {
        const wrBelow = Math.max(0, 0.45 - nextWr);
        wrMult = Number(Math.min(1.85, 1 + conf * wrBelow * 1.35).toFixed(2));
        rawDelta = Math.round(rawDelta * wrMult);
        wrBoostLabel = `📉 ${nextWrPct}% WR (${nextWins}W-${nextLosses}L) · Fast Recalibration ×${wrMult.toFixed(2)}`;
      } else if (prevMatches >= 5 && prevWr >= 0.72) {
        // Single fluke-loss cushion when your season winrate is still super high (only on 1st loss, not a streak!)
        wrMult = 0.78;
        rawDelta = Math.min(-5, Math.round(rawDelta * wrMult));
        wrBoostLabel = `🛡️ High-WR Cushion (${nextWrPct}% WR · ×0.78 loss)`;
      }
      rawDelta = Math.max(-220, rawDelta);
    }
  }

  if (!isPractice) {
    te.matches = nextMatches;
    te.wins = nextWins;
    te.streak = nextStreak;
    te.lossStreak = nextLossStreak;
  }

  te.mmr = Math.max(600, Math.min(2400, prevMmr + rawDelta));
  te.lastDelta = te.mmr - prevMmr;
  te.peak = Math.max(te.peak || 1000, te.mmr);
  te.updatedAt = Date.now();
  if (typeof scorePct === 'number' && !Number.isNaN(scorePct)) {
    te.bestPct = Math.max(te.bestPct || 0, Math.round(scorePct));
  }
  return {
    prevMmr,
    prevRank,
    isPlacement,
    opponentMmr: benchmarkMmr,
    newRank: getDivisionFromMmr(te.mmr),
    wrMult,
    wrBoostLabel,
    marginMult,
    marginLabel,
    winRatePct: nextWrPct,
    wins: te.wins || 0,
    matches: te.matches || 0,
    winStreak: te.streak || 0
  };
}

// Feed every task outcome into BOTH the exact Per-Task (+ Per-Class/Hero/Race Combo!) Elo/MMR AND overall Flow rating!
export function recordDifficultyOutcome(
  state,
  succeeded,
  weight = 1,
  {
    coopTogether = false,
    taskId = null,
    scorePct = null,
    comboKey = null,
    comboLabel = null,
    opponentMmr = null,
    deviceKey = null,
    margin = null,
    playerScore = null,
    opponentScore = null,
    outcomeSummary = ''
  } = {}
) {
  if (!state.difficulty) state.difficulty = createInitialDifficulty();
  hydrateDifficultyFromMmrLedger(state.difficulty);
  const d = state.difficulty;
  const activeKey = state?.coop?.enabled && state.coop.activePlayer === 'p2' ? 'p2' : 'p1';
  const effectiveDeviceKey = deviceKey && MMR_DEVICES[deviceKey] ? deviceKey : getActiveMmrDeviceKey();
  const normTask = normalizeTaskId(taskId);
  const normCombo = normalizeMmrComboKey(comboKey);
  const prettyComboLabel = normCombo ? formatMmrComboLabel(normCombo, comboLabel) : '';
  const prevTier = getDifficultyProfile(state, { coopTogether, taskId: normTask, comboKey: normCombo, comboLabel: prettyComboLabel });

  const keysToUpdate = coopTogether && state?.coop?.enabled ? ['p1', 'p2'] : [activeKey];
  const perPlayerMmrResults = {};
  const isPractice = Boolean(getMinigameAssists().practiceMode);
  const marginOpts = { margin, playerScore, opponentScore, outcomeSummary };

  keysToUpdate.forEach((k) => {
    const pd = ensurePlayerDiff(d, k);
    pd.recent = [...(pd.recent || []), Boolean(succeeded)].slice(-8);

    // 1. Update exact Per-Task (and independent Per-Class/Hero/Race Combo!) Elo / MMR Rating!
    if (normTask) {
      const baseEntry = ensureTaskEntry(pd, normTask, effectiveDeviceKey);
      const baseRes = applyEloUpdateToEntry(baseEntry, succeeded, normCombo ? weight * 0.65 : weight, scorePct, isPractice, opponentMmr, marginOpts);
      // Mirror ONLY PC ratings onto legacy pd.tasks so Phone/Tablet/Xbox MMR NEVER cross-contaminates with PC!
      if (effectiveDeviceKey === 'pc') {
        pd.tasks[normTask] = { ...baseEntry };
      }

      let primaryEntry = baseEntry;
      let primaryRes = baseRes;
      if (normCombo) {
        primaryEntry = ensureComboTaskEntry(pd, normTask, normCombo, effectiveDeviceKey, prettyComboLabel);
        primaryRes = applyEloUpdateToEntry(primaryEntry, succeeded, weight, scorePct, isPractice, opponentMmr, marginOpts);
      }

      const devMeta = getMmrDeviceMeta(effectiveDeviceKey);
      const tMeta = TASK_MMR_CATALOG[normTask];

      perPlayerMmrResults[k] = {
        playerKey: k,
        playerName: k === 'p2' && state.coop?.enabled ? state.coop.players?.p2?.name || 'Partner' : state.playerName || 'P1',
        deviceKey: devMeta.key,
        deviceIcon: devMeta.icon,
        deviceLabel: devMeta.label,
        taskId: normTask,
        taskIcon: tMeta.icon,
        taskLabel: tMeta.label,
        taskShort: tMeta.short,
        comboKey: normCombo,
        comboLabel: prettyComboLabel,
        prevMmr: primaryRes.prevMmr,
        newMmr: primaryEntry.mmr,
        delta: primaryEntry.lastDelta,
        prevRank: primaryRes.prevRank,
        newRank: primaryRes.newRank,
        rankChanged: primaryRes.prevRank.id !== primaryRes.newRank.id,
        direction: primaryEntry.lastDelta >= 0 ? 'up' : 'down',
        isPlacement: primaryRes.isPlacement,
        matches: primaryEntry.matches,
        wins: primaryEntry.wins || 0,
        winRatePct: primaryRes.winRatePct,
        winStreak: primaryRes.winStreak || 0,
        wrMult: primaryRes.wrMult || 1.0,
        wrBoostLabel: primaryRes.wrBoostLabel || '',
        marginMult: primaryRes.marginMult || 1.0,
        marginLabel: primaryRes.marginLabel || '',
        overallTaskPrevMmr: baseRes.prevMmr,
        overallTaskMmr: baseEntry.mmr,
        overallTaskDelta: baseEntry.lastDelta,
        overallTaskMatches: baseEntry.matches,
        opponentMmr: Number.isFinite(Number(opponentMmr)) && Number(opponentMmr) > 0 ? Math.round(Number(opponentMmr)) : null
      };
    }

    // 2. Also update player's overall global Flow rating smoothly
    if (succeeded) {
      pd.winStreak = (pd.winStreak || 0) + 1;
      pd.lossStreak = 0;
      const delta = Math.round((5 + Math.min(7, pd.winStreak * 2)) * weight);
      pd.rating = Math.min(100, (pd.rating ?? 48) + delta);
    } else {
      pd.lossStreak = (pd.lossStreak || 0) + 1;
      pd.winStreak = 0;
      const delta = Math.round((8 + Math.min(10, pd.lossStreak * 3)) * weight);
      pd.rating = Math.max(0, (pd.rating ?? 48) - delta);
    }
  });

  const cur = ensurePlayerDiff(d, activeKey);
  d.rating = cur.rating;
  d.winStreak = cur.winStreak;
  d.lossStreak = cur.lossStreak;
  d.recent = [...cur.recent];
  persistMmrLedger(d);

  const nextTier = getDifficultyProfile(state, { coopTogether, taskId: normTask, comboKey: normCombo, comboLabel: prettyComboLabel });
  const primaryMmr = perPlayerMmrResults[activeKey] || Object.values(perPlayerMmrResults)[0] || null;
  const mmrUpdate = primaryMmr
    ? {
        ...primaryMmr,
        byPlayer: perPlayerMmrResults
      }
    : null;

  const shifted = d.mode === 'auto' && (Boolean(mmrUpdate?.rankChanged) || prevTier.id !== nextTier.id);
  let direction = null;
  let message = '';
  if (mmrUpdate?.rankChanged) {
    direction = mmrUpdate.delta >= 0 ? 'up' : 'down';
    const comboBit = mmrUpdate.comboLabel ? ` · ${mmrUpdate.comboLabel}` : '';
    message =
      direction === 'up'
        ? `🏅 ${mmrUpdate.deviceIcon || '🖥️'} ${mmrUpdate.deviceLabel || 'PC'} · ${mmrUpdate.taskIcon} ${mmrUpdate.taskShort}${comboBit} MMR RANK UP! ${mmrUpdate.newRank.icon} ${mmrUpdate.newRank.label} (${mmrUpdate.newMmr} MMR · +${mmrUpdate.delta})!`
        : `🏅 ${mmrUpdate.deviceIcon || '🖥️'} ${mmrUpdate.deviceLabel || 'PC'} · ${mmrUpdate.taskIcon} ${mmrUpdate.taskShort}${comboBit} MMR adjusted to ${mmrUpdate.newRank.icon} ${mmrUpdate.newRank.label} (${mmrUpdate.newMmr} MMR) — calibrated for this combo!`;
  } else if (shifted) {
    const prevIdx = DIFFICULTY_TIERS.findIndex((t) => t.id === prevTier.id);
    const nextIdx = DIFFICULTY_TIERS.findIndex((t) => t.id === nextTier.id);
    direction = nextIdx > prevIdx ? 'up' : 'down';
    message =
      direction === 'up'
        ? `🎯 Flow AI (${nextTier.scopeLabel}) stepped up to ${nextTier.icon} ${nextTier.label}!`
        : `🎯 Flow AI (${nextTier.scopeLabel}) eased to ${nextTier.icon} ${nextTier.label}!`;
  }

  return { shifted, direction, prevTier, nextTier, message, mmrUpdate };
}

export function cycleDifficultyMode(state) {
  if (!state.difficulty) state.difficulty = createInitialDifficulty();
  const idx = DIFFICULTY_MODES.findIndex((m) => m.id === state.difficulty.mode);
  const next = DIFFICULTY_MODES[(idx + 1) % DIFFICULTY_MODES.length];
  state.difficulty.mode = next.id;
  return { modeObj: next, profile: getDifficultyProfile(state) };
}
