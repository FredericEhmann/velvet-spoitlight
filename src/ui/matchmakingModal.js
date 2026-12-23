// Velvet & Spotlight — ⚡ 5-Second 2v2 Online Matchmaking Lobby & 📱 Phone 2 Live Controller Pad!
// - Waits up to 5.0 seconds to match real online allies (e.g. Partner on 2nd Phone!) & real opponents.
// - If solo on Xbox with 1 controller -> automatically fills Smart MMR AI Partner (GraxDRE) + Evil Mirror AI rivals at 0.0s!
// - If 2 controllers on Xbox -> instantly locks both couch seats & searches 5s for online opponents (or fills Evil AI)!
// - On Phone 2 (/p2) -> tap "Join 2v2 Match as P2" to pilot GraxDRE LIVE with a super-cute dual-thumb Phone Controller!

import { audio } from '../engine/audio.js';
import { gamepad } from '../engine/gamepad.js';
import { offlineSync } from '../engine/offlineSync.js';
import { worldPortal } from '../engine/worldPortal.js';
import { worldPresence } from '../engine/worldPresence.js';
import { getEvilRivalDuo } from '../data/evilAlterEgos.js';
import { getArenaAiProfile, rollDynamicOpponentMmr, setActiveMatchMmrBanner } from '../engine/teamArenaMmr.js';
import { getActiveMmrDeviceKey, getMmrDeviceMeta, getTaskMmrEntry } from '../engine/difficulty.js';
import { sendRemoteP2Input, setActiveArenaMatch } from '../engine/arenaSeatInput.js';
import { announceAiSearchingFlirt, renderAiFlirtBannerCardHtml } from '../engine/allyHypeAnnouncer.js';
import { getActiveAiCompanion, getActivePartyContext, getRolledRandomAiAlly, isRandomAiAllyMode, rollRandomAiAllyForGame } from '../engine/partyManager.js';
import { getRegionalProfileForGame } from '../data/gameCountryWeights.js';
import { KAWAII_HERO_CLASSES, getKawaiiHeroClass, getSelectedKawaiiHeroId } from '../data/kawaiiHeroClasses.js';
import { MTG_COLORS, getMtgArchetypeForHero } from '../data/magic2v2Cards.js';
import { getHeroPowerForClass } from '../data/hearthstone2v2Cards.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const MM_PREF_KEY = 'velvet_matchmaking_mode_v1';
export function getSavedMatchmakingMode() {
  try {
    const v = localStorage.getItem(MM_PREF_KEY);
    if (['auto', 'xbox_2pad', 'two_phones', 'solo_ai', 'online_2v2'].includes(v)) return v;
  } catch {}
  return 'auto';
}
export function setSavedMatchmakingMode(mode) {
  try { localStorage.setItem(MM_PREF_KEY, mode); } catch {}
}

let activeMmCleanup = null;
export function cleanupMatchmakingModal() {
  if (typeof activeMmCleanup === 'function') {
    try { activeMmCleanup(); } catch {}
    activeMmCleanup = null;
  }
}

export async function fetchOpen2v2Matches() {
  if (!offlineSync.canReachServer()) return [];
  try {
    const r = await fetch(`${offlineSync.getServerBase()}/api/matchmaking/open?playerId=${encodeURIComponent(worldPresence.playerId)}`);
    if (!r.ok) return [];
    const d = await r.json();
    return Array.isArray(d.matches) ? d.matches : [];
  } catch {
    return [];
  }
}

// =========================================================================
// 1. ⚡ 5-SECOND 2v2 MATCHMAKING LOBBY MODAL
// =========================================================================
export function open2v2MatchmakingLobby(
  container,
  { state, gameId, gameTitle, charDef, p1Name = 'Freder Seric', p2Name = 'GraxDRE', mmr = 1000, onLaunchMatch }
) {
  cleanupMatchmakingModal();

  const padCount = gamepad.getCount ? gamepad.getCount() : 0;
  // With 2 Controllers connected, ALWAYS show Freder Seric playing with GraxDRE!
  if (padCount >= 2) {
    p1Name = 'Freder Seric';
    p2Name = 'GraxDRE';
  }
  const initDevKey = getActiveMmrDeviceKey({ modeOverride: padCount >= 2 ? 'xbox_2pad' : getSavedMatchmakingMode() });
  const initEntry = state ? getTaskMmrEntry(state, gameId, 'p1', initDevKey) : null;
  const initPlayerMmr = Math.round(Number(initEntry?.mmr || mmr || 1000));
  const partyAtOpen = getActivePartyContext(state);
  let rolledAlly = null;
  if (padCount < 2 && partyAtOpen.isAiAllyMode && isRandomAiAllyMode()) {
    rolledAlly = rollRandomAiAllyForGame({ gameId, playerMmr: initPlayerMmr });
  }
  const activeAllyComp = padCount >= 2
    ? getActiveAiCompanion('graxdre', { gameId })
    : (rolledAlly?.companion || getActiveAiCompanion(charDef?.id || 'graxdre', { gameId }));
  const effectiveP2Name = padCount >= 2 ? 'GraxDRE' : (partyAtOpen.isAiAllyMode && activeAllyComp ? activeAllyComp.name : p2Name);
  const effectiveAllyId = padCount >= 2 ? 'graxdre' : (activeAllyComp?.id || charDef?.id || 'graxdre');
  const [evil1, evil2] = getEvilRivalDuo(gameId, effectiveAllyId);
  const regionalProfile = getRegionalProfileForGame(gameId);

  const RTS_RACE_META = {
    random: { icon: '🎲', name: 'Random (SC2 × WC3)' },
    zerg: { icon: '🪳', name: 'Zerg (SC2)' },
    terran: { icon: '🚀', name: 'Terran (SC2)' },
    protoss: { icon: '⚡', name: 'Protoss (SC2)' },
    human: { icon: '🛡️', name: 'Human (WC3)' },
    orc: { icon: '🪓', name: 'Orc (WC3)' },
    nightelf: { icon: '🌙', name: 'Night Elf (WC3)' },
    undead: { icon: '💀', name: 'Undead (WC3)' }
  };

  function buildGameMatchupPreview(gId) {
    const readLs = (k, fb = '') => {
      try { return localStorage.getItem(k) || fb; } catch { return fb; }
    };
    const pickTwoDistinctHeroes = (excludeA, excludeB) => {
      const pool = KAWAII_HERO_CLASSES.filter((h) => h.id !== excludeA && h.id !== excludeB);
      const h1 = pool[Math.floor(Math.random() * pool.length)] || KAWAII_HERO_CLASSES[4];
      const pool2 = pool.filter((h) => h.id !== h1.id);
      const h2 = pool2[Math.floor(Math.random() * pool2.length)] || KAWAII_HERO_CLASSES[8];
      return [h1, h2];
    };

    if (gId === 'arcade_magic_2v2') {
      const rawP1 = readLs('velvet_mtg2v2_p1_hero_v1', '') || getSelectedKawaiiHeroId() || 'druid';
      const rawP2 = readLs('velvet_mtg2v2_p2_hero_v1', '') || (rawP1 === 'dark_druid' ? 'druid' : 'dark_druid');
      const p1Rand = rawP1 === 'random';
      const p2Rand = rawP2 === 'random';
      const p1Cls = p1Rand ? { id: 'random', icon: '🎲', name: 'Random Deck' } : getKawaiiHeroClass(rawP1);
      const p2Cls = p2Rand ? { id: 'random', icon: '🎲', name: 'Random Deck' } : getKawaiiHeroClass(rawP2);
      const [e1Cls, e2Cls] = pickTwoDistinctHeroes(p1Cls.id, p2Cls.id);
      const p1A = p1Rand ? { title: 'Rolled Each Match', colors: [] } : getMtgArchetypeForHero(p1Cls.id);
      const p2A = p2Rand ? { title: 'Rolled Each Match', colors: [] } : getMtgArchetypeForHero(p2Cls.id);
      const e1A = getMtgArchetypeForHero(e1Cls.id);
      const e2A = getMtgArchetypeForHero(e2Cls.id);
      const pips = (cols = []) => cols.map((c) => MTG_COLORS[c]?.icon || '').join('');
      const fmt = (cls, arch) => `${cls.icon} ${cls.name} · ${arch.title} ${pips(arch.colors)}`.trim();
      return {
        categoryLabel: '🧙‍♂️ MTG 2v2 Deck Matchup',
        blueLineup: `${fmt(p1Cls, p1A)}  +  ${fmt(p2Cls, p2A)}`,
        redLineup: `${fmt(e1Cls, e1A)}  +  ${fmt(e2Cls, e2A)}`,
        blueSeatTags: [`Deck: ${p1Cls.icon} ${p1A.title} ${pips(p1A.colors)}`.trim(), `Deck: ${p2Cls.icon} ${p2A.title} ${pips(p2A.colors)}`.trim()],
        redSeatTags: [`Deck: ${e1Cls.icon} ${e1A.title} ${pips(e1A.colors)}`, `Deck: ${e2Cls.icon} ${e2A.title} ${pips(e2A.colors)}`],
        previewEnemyHeroIds: [e1Cls.id, e2Cls.id],
        shortLineup: `${p1Cls.name}+${p2Cls.name} vs ${e1Cls.name}+${e2Cls.name}`
      };
    }

    if (gId === 'arcade_hearthstone_2v2') {
      const rawP1 = readLs('velvet_hs2v2_p1_deck_v1', '') || getSelectedKawaiiHeroId() || 'druid';
      const rawP2 = readLs('velvet_hs2v2_p2_hero_v1', '') || (rawP1 === 'dark_druid' ? 'druid' : 'dark_druid');
      const p1Rand = rawP1 === 'random';
      const p2Rand = rawP2 === 'random';
      const p1Cls = p1Rand ? { id: 'random', icon: '🎲', name: 'Random Deck' } : getKawaiiHeroClass(rawP1);
      const p2Cls = p2Rand ? { id: 'random', icon: '🎲', name: 'Random Deck' } : getKawaiiHeroClass(rawP2);
      const [e1Cls, e2Cls] = pickTwoDistinctHeroes(p1Cls.id, p2Cls.id);
      const p1Hp = p1Rand ? { icon: '🎲', name: 'Mystery' } : getHeroPowerForClass(p1Cls.id);
      const p2Hp = p2Rand ? { icon: '🎲', name: 'Mystery' } : getHeroPowerForClass(p2Cls.id);
      const e1Hp = getHeroPowerForClass(e1Cls.id);
      const e2Hp = getHeroPowerForClass(e2Cls.id);
      const fmt = (cls, hp) => `${cls.icon} ${cls.name} (${hp.icon} ${hp.name})`;
      return {
        categoryLabel: '🃏 Hearthstone 2v2 Class & Deck Matchup',
        blueLineup: `${fmt(p1Cls, p1Hp)}  +  ${fmt(p2Cls, p2Hp)}`,
        redLineup: `${fmt(e1Cls, e1Hp)}  +  ${fmt(e2Cls, e2Hp)}`,
        blueSeatTags: [`Class: ${fmt(p1Cls, p1Hp)}`, `Class: ${fmt(p2Cls, p2Hp)}`],
        redSeatTags: [`Class: ${fmt(e1Cls, e1Hp)}`, `Class: ${fmt(e2Cls, e2Hp)}`],
        previewEnemyHeroIds: [e1Cls.id, e2Cls.id],
        shortLineup: `${p1Cls.name}+${p2Cls.name} vs ${e1Cls.name}+${e2Cls.name}`
      };
    }

    if (gId === 'arcade_zerg_2v2') {
      let prefs = { p1: 'zerg', p2: 'protoss', e1: 'terran', e2: 'undead' };
      try {
        const raw = JSON.parse(localStorage.getItem('velvet_rts_race_prefs_v1') || 'null');
        if (raw && typeof raw === 'object') prefs = { ...prefs, ...raw };
      } catch {}
      const r = (id) => RTS_RACE_META[id] || RTS_RACE_META.zerg;
      const p1R = r(prefs.p1);
      const p2R = r(prefs.p2);
      const e1R = r(prefs.e1);
      const e2R = r(prefs.e2);
      return {
        categoryLabel: '🌌 SC2 × WC3 2v2 Race Matchup',
        blueLineup: `${p1R.icon} ${p1R.name}  +  ${p2R.icon} ${p2R.name}`,
        redLineup: `${e1R.icon} ${e1R.name}  +  ${e2R.icon} ${e2R.name}`,
        blueSeatTags: [`Race: ${p1R.icon} ${p1R.name}`, `Race: ${p2R.icon} ${p2R.name}`],
        redSeatTags: [`Race: ${e1R.icon} ${e1R.name}`, `Race: ${e2R.icon} ${e2R.name}`],
        previewRaces: { ...prefs },
        shortLineup: `${p1R.name}+${p2R.name} vs ${e1R.name}+${e2R.name}`
      };
    }

    if (gId === 'arcade_moba') {
      const p1Cls = getKawaiiHeroClass(getSelectedKawaiiHeroId() || 'druid');
      const p2Cls = getKawaiiHeroClass(p1Cls.id === 'paladin' ? 'priest' : 'paladin');
      const [e1Cls, e2Cls] = pickTwoDistinctHeroes(p1Cls.id, p2Cls.id);
      const fmt = (c) => `${c.icon} ${c.name} (${c.role})`;
      return {
        categoryLabel: '⚔️ MOBA 2v2 Hero Matchup',
        blueLineup: `${fmt(p1Cls)}  +  ${fmt(p2Cls)}`,
        redLineup: `${fmt(e1Cls)}  +  ${fmt(e2Cls)}`,
        blueSeatTags: [`Hero: ${fmt(p1Cls)}`, `Hero: ${fmt(p2Cls)}`],
        redSeatTags: [`Hero: ${fmt(e1Cls)}`, `Hero: ${fmt(e2Cls)}`],
        previewEnemyHeroIds: [e1Cls.id, e2Cls.id],
        shortLineup: `${p1Cls.name}+${p2Cls.name} vs ${e1Cls.name}+${e2Cls.name}`
      };
    }

    const GENERIC_LOADOUTS = {
      arcade_dust2: ['🔫 Tactical FPS Matchup', 'CT Defuse · M4A4 & AWP Duo', 'T Rush · AK-47 & Entry Squad'],
      arcade_bug_bomber: ['💣 Bomber Arena Matchup', 'Proximity Mine & Turret Duo', 'Chain-Blast Demolition Squad'],
      arcade_mvc2: ['🥊 Tag-Fighter Matchup', 'Hyper-Combo Striker Duo', 'Dark Mirror Rushdown Duo'],
      arcade_contra: ['🔥 Co-Op Run & Gun Matchup', 'Spread-Shot & Laser Duo', 'Armored Boss & Turret Squad'],
      fetzer_kart: ['🏎️ Grand Prix Matchup', 'Drift-Boost Speedster Karts', 'Heavy Nitro Rival Karts'],
      arcade_tetris: ['🧱 Puzzle Clash Matchup', 'T-Spin & Tetris Garbage Duo', 'Speed-Stack Counter Duo'],
      arcade_wordle: ['🔤 Speed Wordle Matchup', 'Vowel-Strike Solver Duo', 'Clutch 3-Guess Rival Duo']
    };
    const [cat, bLine, rLine] = GENERIC_LOADOUTS[gId] || ['⚔️ 2v2 Arena Matchup', 'Blue Squad · Co-Op Synergy', 'Evil Red Squad · Counter-Tactics'];
    return {
      categoryLabel: cat,
      blueLineup: bLine,
      redLineup: rLine,
      blueSeatTags: [bLine, bLine],
      redSeatTags: [rLine, rLine],
      shortLineup: `${bLine} vs ${rLine}`
    };
  }
  const previewMatchup = buildGameMatchupPreview(gameId);

  let mode = getSavedMatchmakingMode();
  if (padCount >= 2) {
    mode = 'xbox_2pad';
  } else if (mode === 'auto') {
    if (Boolean(state?.coop?.enabled)) mode = 'two_phones';
    else mode = 'online_2v2';
  }

  function resolveLiveMmrCtx() {
    const devKey = getActiveMmrDeviceKey({ modeOverride: mode });
    const devMeta = getMmrDeviceMeta(devKey);
    const entry = state ? getTaskMmrEntry(state, gameId, 'p1', devKey) : null;
    const liveMmr = Math.round(Number(entry?.mmr || mmr || 1000));
    const wins = Math.max(0, Number(entry?.wins) || 0);
    const matches = Math.max(wins, Number(entry?.matches) || 0);
    return { devKey, devMeta, liveMmr, wins, matches, aiProf: getArenaAiProfile(liveMmr) };
  }
  let mmrCtx = resolveLiveMmrCtx();
  let aiProf = mmrCtx.aiProf;
  let rolledMatchup = rollDynamicOpponentMmr({
    teamMmr: mmrCtx.liveMmr,
    allyMmr: rolledAlly?.allyMmr || null,
    allyName: activeAllyComp?.name || effectiveP2Name || '',
    allyFlag: activeAllyComp?.flag || '',
    allyMmrDelta: rolledAlly?.allyMmrDelta ?? null,
    allyWinRate: rolledAlly?.allyWinRate ?? null,
    allyMatches: rolledAlly?.allyMatches ?? null,
    gameId,
    winStreak: state?.difficulty?.winStreak || 0,
    lossStreak: state?.difficulty?.lossStreak || 0,
    teamWins: mmrCtx.wins,
    teamMatches: mmrCtx.matches
  });
  rolledMatchup.previewMatchup = previewMatchup;
  rolledMatchup.previewEnemyHeroIds = previewMatchup.previewEnemyHeroIds || null;
  rolledMatchup.matchupLineupShort = previewMatchup.shortLineup || '';
  rolledMatchup.regionalLabel = regionalProfile?.label || '';
  rolledMatchup.rivals = [evil1, evil2];
  rolledMatchup.allyCompanion = activeAllyComp;
  setActiveMatchMmrBanner(rolledMatchup);
  let lastRolledSig = `${mmrCtx.devKey}:${mmrCtx.liveMmr}:${mmrCtx.wins}:${mmrCtx.matches}`;

  function ensureMatchupForMmr(curMmr) {
    const nextSig = `${mmrCtx.devKey}:${curMmr}:${mmrCtx.wins}:${mmrCtx.matches}`;
    if (!rolledMatchup || nextSig !== lastRolledSig) {
      rolledMatchup = rollDynamicOpponentMmr({
        teamMmr: curMmr,
        allyMmr: rolledAlly?.allyMmr || null,
        allyName: activeAllyComp?.name || effectiveP2Name || '',
        allyFlag: activeAllyComp?.flag || '',
        allyMmrDelta: rolledAlly?.allyMmrDelta ?? null,
        allyWinRate: rolledAlly?.allyWinRate ?? null,
        allyMatches: rolledAlly?.allyMatches ?? null,
        gameId,
        winStreak: state?.difficulty?.winStreak || 0,
        lossStreak: state?.difficulty?.lossStreak || 0,
        teamWins: mmrCtx.wins,
        teamMatches: mmrCtx.matches
      });
      rolledMatchup.previewMatchup = previewMatchup;
      rolledMatchup.previewEnemyHeroIds = previewMatchup.previewEnemyHeroIds || null;
      rolledMatchup.matchupLineupShort = previewMatchup.shortLineup || '';
      rolledMatchup.regionalLabel = regionalProfile?.label || '';
      rolledMatchup.rivals = [evil1, evil2];
      rolledMatchup.allyCompanion = activeAllyComp;
      lastRolledSig = nextSig;
      setActiveMatchMmrBanner(rolledMatchup);
    }
    return rolledMatchup;
  }

  let match = null;
  let pendingJoinPromise = null;
  let remaining = 5.0;
  let launched = false;
  let cancelled = false;
  let pollTimer = null;
  let tickTimer = null;
  let serverOnline = offlineSync.canReachServer();

  function buildLocalFallbackMatch() {
    mmrCtx = resolveLiveMmrCtx();
    const curMmr = mmrCtx.liveMmr;
    const mu = ensureMatchupForMmr(curMmr);
    const allyMmrSub = `${rolledAlly ? '🎲 Random Ally' : '🤖 AI Ally'} (${activeAllyComp?.origin || 'Global'}) · ${mu.allyMmr} MMR (${mu.allyMmrDelta >= 0 ? '+' : ''}${mu.allyMmrDelta}) · ${mu.allyWrLabel || `${mu.allyWinRate || 50}% WR`}`;
    const o1 = mu.opp1 || { mmr: mu.enemyMmr, wrLabel: mu.enemyWrLabel };
    const o2 = mu.opp2 || { mmr: mu.enemyMmr, wrLabel: mu.enemyWrLabel };
    const isTwoPad = mode === 'xbox_2pad' || padCount >= 2;
    const seat1Name = isTwoPad ? 'Freder Seric' : p1Name;
    const seat2Name = isTwoPad ? 'GraxDRE' : p2Name;
    return {
      matchId: `local_${Date.now()}`,
      gameId,
      gameTitle,
      status: 'ready',
      mode,
      mmrDeviceKey: mmrCtx.devKey,
      mmr: curMmr,
      teamMmr: mu.teamMmr,
      enemyMmr: mu.enemyMmr,
      matchup: mu,
      allyCompanion: activeAllyComp,
      rolledAlly,
      rivals: [evil1, evil2],
      remainingSec: 0,
      seats: {
        blue1: { type: 'human_local', name: seat1Name, portrait: seat1Name === 'Freder Seric' ? 'assets/images/freder.jpg' : '', personaId: 'freder', source: `👑 Local P1 · ${curMmr} MMR (${mu.teamWrLabel}) · ${previewMatchup.blueSeatTags[0] || ''}` },
        blue2:
          isTwoPad
            ? { type: 'human_local', name: seat2Name, portrait: seat2Name === 'GraxDRE' ? 'assets/images/graxdre.jpg' : '', personaId: 'graxdre', source: `🎮 Controller 2 · ${previewMatchup.blueSeatTags[1] || ''}` }
            : { type: 'ai', name: `${activeAllyComp?.flag || '💋'} ${effectiveP2Name}`, portrait: activeAllyComp?.portrait || '', personaId: effectiveAllyId, source: `${allyMmrSub} · ${previewMatchup.blueSeatTags[1] || ''}` },
        red1: { type: 'ai', name: `${evil1.flag || '⚔️'} ${evil1.name}`, portrait: evil1.portrait || '', personaId: evil1.id, source: `🎙️ ${evil1.origin || 'Rival'} · ${o1.mmr} MMR · ${o1.wrLabel} · ${previewMatchup.redSeatTags[0] || 'Voiced Rival'}` },
        red2: { type: 'ai', name: `${evil2.flag || '⚔️'} ${evil2.name}`, portrait: evil2.portrait || '', personaId: evil2.id, source: `🎙️ ${evil2.origin || 'Rival'} · ${o2.mmr} MMR · ${o2.wrLabel} · ${previewMatchup.redSeatTags[1] || 'Voiced Rival'}` }
      }
    };
  }

  function launchNow(finalMatch) {
    if (launched || cancelled) return;
    launched = true;
    cleanupMatchmakingModal();
    const resolved = finalMatch || match || buildLocalFallbackMatch();
    if (mode === 'xbox_2pad' || padCount >= 2) {
      resolved.mode = 'xbox_2pad';
      if (resolved.seats?.blue1) {
        resolved.seats.blue1.name = 'Freder Seric';
        resolved.seats.blue1.portrait = 'assets/images/freder.jpg';
        resolved.seats.blue1.type = 'human_local';
      }
      if (resolved.seats?.blue2) {
        resolved.seats.blue2.name = 'GraxDRE';
        resolved.seats.blue2.portrait = 'assets/images/graxdre.jpg';
        resolved.seats.blue2.type = 'human_local';
      }
    }
    const mu = ensureMatchupForMmr(Number(resolved.mmr || mmrCtx.liveMmr || 1000));
    resolved.teamMmr = mu.teamMmr;
    resolved.enemyMmr = mu.enemyMmr;
    resolved.matchup = mu;
    resolved.allyCompanion = activeAllyComp;
    resolved.rolledAlly = rolledAlly;
    resolved.rivals = [evil1, evil2];
    setActiveArenaMatch(resolved);
    audio.playSuccess();
    onLaunchMatch?.(resolved);
  }

  function renderSeatCard(seat, fallbackTitle, accent, searchingText) {
    if (!seat) {
      return `
        <div class="mini-card stack" style="gap:4px;padding:10px;border-color:rgba(255,255,255,0.18);background:rgba(16,8,28,0.75);">
          <strong style="font-size:0.82rem;color:#cbd5e1;">🔍 ${esc(fallbackTitle)}</strong>
          <span class="dim" style="font-size:0.7rem;">${esc(searchingText)}</span>
        </div>`;
    }
    const isHuman = seat.type !== 'ai';
    const seatAva = seat.portrait
      ? `<img src="${esc(seat.portrait)}" alt="${esc(seat.name)}" style="width:30px;height:30px;border-radius:50%;object-fit:cover;border:1.5px solid ${accent};flex-shrink:0;" onerror="this.style.display='none'" />`
      : '';
    return `
      <div class="mini-card stack" style="gap:4px;padding:10px;border-color:${accent};background:rgba(36,14,48,0.92);">
        <div class="between" style="gap:6px;">
          <div class="row" style="gap:6px;align-items:center;min-width:0;">
            ${seatAva}
            <strong style="font-size:0.86rem;color:#fff7fb;">${isHuman ? '🟢' : '🎙️'} ${esc(seat.name)}</strong>
          </div>
          <span class="tag ${isHuman ? 'tag-emerald' : 'tag-violet'}" style="font-size:0.6rem;">${isHuman ? 'HUMAN' : 'VOICED AI'}</span>
        </div>
        <span style="font-size:0.7rem;color:#fde68a;">${esc(seat.source || '')}</span>
      </div>`;
  }

  let modalMounted = false;
  let lastSeatSig = '';

  function computeCurrentSeats() {
    const mu = ensureMatchupForMmr(mmrCtx.liveMmr);
    const allyMmrSub = `${rolledAlly ? '🎲 Random Ally' : '🤖 AI Ally'} (${activeAllyComp?.origin || 'Global'}) · ${mu.allyMmr} MMR (${mu.allyMmrDelta >= 0 ? '+' : ''}${mu.allyMmrDelta}) · ${mu.allyWrLabel || `${mu.allyWinRate || 50}% WR`}`;
    const o1 = mu.opp1 || { mmr: mu.enemyMmr, wrLabel: mu.enemyWrLabel };
    const o2 = mu.opp2 || { mmr: mu.enemyMmr, wrLabel: mu.enemyWrLabel };
    const isTwoPad = mode === 'xbox_2pad' || padCount >= 2;
    const baseSeats = match?.seats ? { ...match.seats } : {
      blue1: { type: 'human_local', name: p1Name, portrait: p1Name === 'Freder Seric' ? 'assets/images/freder.jpg' : '', source: `${padCount >= 1 ? '🎮 Controller 1' : '👑 Local Host'} · ${mmrCtx.liveMmr} MMR (${mu.teamWrLabel}) · ${previewMatchup.blueSeatTags[0] || ''}` },
      blue2:
        isTwoPad
          ? { type: 'human_local', name: 'GraxDRE', portrait: 'assets/images/graxdre.jpg', source: `🎮 Controller 2 · ${previewMatchup.blueSeatTags[1] || ''}` }
          : { type: 'ai', name: `${activeAllyComp?.flag || '💋'} ${effectiveP2Name}`, portrait: activeAllyComp?.portrait || '', source: `${allyMmrSub} · ${previewMatchup.blueSeatTags[1] || ''}` },
      red1: { type: 'ai', name: `${evil1.flag || '⚔️'} ${evil1.name}`, portrait: evil1.portrait || '', source: `🎙️ ${evil1.origin || 'Rival'} · ${o1.mmr} MMR · ${o1.wrLabel} · ${previewMatchup.redSeatTags[0] || 'Voiced Rival'}` },
      red2: { type: 'ai', name: `${evil2.flag || '⚔️'} ${evil2.name}`, portrait: evil2.portrait || '', source: `🎙️ ${evil2.origin || 'Rival'} · ${o2.mmr} MMR · ${o2.wrLabel} · ${previewMatchup.redSeatTags[1] || 'Voiced Rival'}` }
    };
    if (isTwoPad) {
      baseSeats.blue1 = { ...(baseSeats.blue1 || {}), type: 'human_local', name: 'Freder Seric', portrait: 'assets/images/freder.jpg', source: `🎮 Controller 1 · ${mmrCtx.liveMmr} MMR (${mu.teamWrLabel}) · ${previewMatchup.blueSeatTags[0] || ''}` };
      baseSeats.blue2 = { ...(baseSeats.blue2 || {}), type: 'human_local', name: 'GraxDRE', portrait: 'assets/images/graxdre.jpg', source: `🎮 Controller 2 · ${previewMatchup.blueSeatTags[1] || ''}` };
    }
    return baseSeats;
  }

  // Zero-flicker live updater: updates ONLY changed countdown/progress/seat elements without rebuilding DOM!
  function syncLiveElements() {
    if (cancelled || launched || !modalMounted) return;
    const pct = Math.max(0, Math.min(100, ((5.0 - remaining) / 5.0) * 100));
    const cdEl = document.getElementById('mm-countdown-label');
    const barEl = document.getElementById('mm-search-bar');
    if (cdEl) cdEl.textContent = `Searching for Match… ${remaining.toFixed(1)}s`;
    if (barEl) barEl.style.width = `${pct.toFixed(1)}%`;
    mmrCtx = resolveLiveMmrCtx();
    aiProf = mmrCtx.aiProf;
    const mu = ensureMatchupForMmr(mmrCtx.liveMmr);
    const diffTxt = mu.delta > 0 ? `+${mu.delta}` : `${mu.delta}`;
    const myWrTxt = mu.teamMatches > 0 ? `${mu.teamWinRate}% WR · ${mu.teamMatches} game${mu.teamMatches === 1 ? '' : 's'} (${mu.teamWins}W-${mu.teamLosses}L)` : '0 games (New)';
    const oppWrTxt = `${mu.enemyWinRate || 50}% WR · ${mu.enemyMatches || 12} games (${mu.enemyWins || 6}W-${mu.enemyLosses || 6}L)`;
    const stanceNote =
      mu.stanceBadge ||
      (mu.stance === 'intimidated'
        ? '😰 Rivals look intimidated by your MMR & Winrate!'
        : mu.stance === 'cocky'
        ? '😏 Rivals look cocky about their MMR & Winrate!'
        : '⚔️ Tightly matched MMR & Winrates — fair showdown!');
    const mmrBadgeEl = document.getElementById('mm-live-mmr-badge');
    if (mmrBadgeEl) {
      mmrBadgeEl.className = `tag ${mu.matchupCls}`;
      mmrBadgeEl.textContent = `${mmrCtx.devMeta.icon} ${mmrCtx.devMeta.label} · 💙 ${mu.teamMmr} (${mu.teamMatches > 0 ? `${mu.teamWinRate}% WR · ${mu.teamMatches}g` : '0g New'}) vs 😈 ${mu.enemyMmr} (${diffTxt} · ${mu.enemyWinRate}% WR · ${mu.enemyMatches || 12}g) · ${mu.matchupTag}`;
    }
    const wrStrip = document.getElementById('mm-winrate-preview-strip');
    if (wrStrip) {
      wrStrip.innerHTML = `
        <div class="between" style="width:100%;gap:8px;flex-wrap:wrap;">
          <span style="color:#9cf5d2;">💙 Your Record: <strong>${esc(myWrTxt)}</strong> · <strong>${mu.teamMmr} MMR</strong></span>
          <span class="tag ${esc(mu.matchupCls)}" style="font-size:0.66rem;">${esc(stanceNote)}</span>
          <span style="color:#fda4af;">😈 Enemy Record: <strong>${esc(oppWrTxt)}</strong> · <strong>${mu.enemyMmr} MMR</strong> (${diffTxt})</span>
        </div>
        <div class="between" style="width:100%;gap:8px;flex-wrap:wrap;margin-top:4px;padding-top:5px;border-top:1px solid rgba(255,255,255,0.1);font-size:0.72rem;">
          <span style="color:#bae6fd;"><strong style="color:#fde68a;">${esc(previewMatchup.categoryLabel)}:</strong> 💙 ${esc(previewMatchup.blueLineup)}</span>
          <span style="color:#fecdd3;"><strong>VS</strong> 😈 ${esc(previewMatchup.redLineup)}</span>
        </div>
        ${regionalProfile?.label ? `<div class="dim" style="font-size:0.68rem;margin-top:2px;">🌍 Regional Matchmaking Pool: <strong style="color:#fde68a;">${esc(regionalProfile.label)}</strong>${rolledAlly ? ` · 🎲 Rolled Ally: <strong style="color:#f9a8d4;">${esc(activeAllyComp?.flag || '')} ${esc(effectiveP2Name)} (${rolledAlly.allyMmr} MMR, ${rolledAlly.allyMmrDelta >= 0 ? '+' : ''}${rolledAlly.allyMmrDelta})</strong>` : ''}</div>` : ''}
      `;
    }
    const blueHdr = document.getElementById('mm-blue-mmr-hdr');
    if (blueHdr) {
      blueHdr.innerHTML = `💎 BLUE TEAM (YOUR SQUAD · <strong>${mu.teamMmr} MMR</strong> · <span style="color:#86efac;">${esc(myWrTxt)}</span>${mu.winStreak >= 2 ? ` · 🔥 ${mu.winStreak}W` : ''})`;
    }
    const redHdr = document.getElementById('mm-red-mmr-hdr');
    if (redHdr) {
      redHdr.innerHTML = `😈 EVIL RED TEAM (<strong>${mu.enemyMmr} MMR</strong> · ${diffTxt} · <span style="color:#fda4af;">${esc(oppWrTxt)}</span> · ${esc(mu.matchupTag)})`;
    }

    const seats = computeCurrentSeats();
    const sig = JSON.stringify([mode, seats.blue1?.name, seats.blue1?.type, seats.blue2?.name, seats.blue2?.type, seats.red1?.name, seats.red1?.type, seats.red2?.name, seats.red2?.type]);
    if (sig !== lastSeatSig) {
      lastSeatSig = sig;
      const b1 = document.getElementById('mm-seat-b1');
      const b2 = document.getElementById('mm-seat-b2');
      const r1 = document.getElementById('mm-seat-r1');
      const r2 = document.getElementById('mm-seat-r2');
      if (b1) b1.innerHTML = renderSeatCard(seats.blue1, p1Name, '#facc15', previewMatchup.blueSeatTags[0] || 'Ready!');
      if (b2) b2.innerHTML = renderSeatCard(seats.blue2, `${p2Name} (Ally Slot)`, '#ff7eb6', `${previewMatchup.blueSeatTags[1] || 'AI ready'} · Searching Partner…`);
      if (r1) r1.innerHTML = renderSeatCard(seats.red1, `${evil1.flag || '⚔️'} ${evil1.name}`, '#fb7185', `${previewMatchup.redSeatTags[0] || 'Voiced Rival'} · Locking in…`);
      if (r2) r2.innerHTML = renderSeatCard(seats.red2, `${evil2.flag || '⚔️'} ${evil2.name}`, '#c084fc', `${previewMatchup.redSeatTags[1] || 'Voiced Rival'} · Locking in…`);

      const phoneTip = document.getElementById('mm-phone2-tip');
      if (phoneTip) phoneTip.style.display = mode === 'two_phones' ? 'block' : 'none';
      container.querySelectorAll('[data-mm-mode]').forEach((btn) => {
        const active = btn.getAttribute('data-mm-mode') === mode;
        btn.classList.toggle('btn-gold', active);
        btn.classList.toggle('btn-ghost', !active);
      });
    }
  }

  function mountModalOnce() {
    if (cancelled || launched) return;
    if (modalMounted) { syncLiveElements(); return; }
    modalMounted = true;
    const lanHost = window.location.host || '192.168.178.69:8088';

    container.innerHTML = `
      <div class="modal-card mg-card mm-polished-card" style="max-width:860px;border-color:rgba(240,184,91,0.78);background:linear-gradient(155deg, rgba(26,10,46,0.99), rgba(9,6,22,0.99));">
        <div class="between" style="margin-bottom:10px;gap:8px;flex-wrap:wrap;">
          <div>
            <div class="row" style="gap:6px;flex-wrap:wrap;">
              <span class="tag tag-gold">⚡ 2v2 MATCHMAKING</span>
              <span class="tag ${aiProf.tierCls}" id="mm-live-mmr-badge">${mmrCtx.devMeta.icon} ${esc(mmrCtx.devMeta.label)} · ${esc(aiProf.badge)}</span>
            </div>
            <h2 style="margin-top:4px;">${esc(gameTitle)}</h2>
          </div>
          <button class="btn btn-ghost btn-sm" id="mm-cancel-btn" data-close-modal>✕</button>
        </div>

        <!-- AAA Smooth Animated Radar Search Hero (Pure GPU CSS — Zero Flicker!) -->
        <div class="mm-radar-banner">
          <div class="mm-radar-orb" aria-hidden="true">
            <span class="mm-radar-ring mm-r1"></span>
            <span class="mm-radar-ring mm-r2"></span>
            <span class="mm-radar-sweep"></span>
            <span class="mm-radar-core">✦</span>
          </div>
          <div style="flex:1;min-width:210px;">
            <div class="mm-search-title" id="mm-countdown-label">Searching for Match… ${remaining.toFixed(1)}s</div>
            <div class="dim" style="font-size:0.75rem;margin-top:2px;">
              ${serverOnline ? `Matching real players closest to ${mmrCtx.liveMmr} MMR (±220 MMR) — seamless ${aiProf.tierLabel} fill ready!` : `Locking in your Smart Partner & ${aiProf.badge} Rival Squad…`}
            </div>
            <div class="mm-progress-track">
              <div class="mm-progress-fill" id="mm-search-bar" style="width:0%;"></div>
            </div>
          </div>
          <button type="button" class="btn btn-gold btn-sm" id="mm-start-now-btn" style="font-weight:900;padding:10px 16px;">
            ⚡ Start Now [A / Space]
          </button>
        </div>

        ${getActivePartyContext(state).isAiAllyMode ? `<div style="margin-bottom:10px;">${renderAiFlirtBannerCardHtml({ mode: 'searching', compact: true })}</div>` : ''}

        <!-- Tale of the Tape: Live MMR + Winrate + Games Played + Deck/Hero/Race Matchup Preview -->
        <div id="mm-winrate-preview-strip" class="mini-card stack" style="margin-bottom:10px;gap:4px;padding:8px 12px;border-color:rgba(240,184,91,0.45);background:rgba(20,10,36,0.92);font-size:0.75rem;">
          <div class="between" style="width:100%;gap:8px;flex-wrap:wrap;">
            <span style="color:#9cf5d2;">💙 Your Record: <strong>${esc(rolledMatchup.teamWrLabel || '0 games (New)')}</strong> · <strong>${rolledMatchup.teamMmr} MMR</strong></span>
            <span class="tag ${esc(rolledMatchup.matchupCls)}" style="font-size:0.66rem;">${esc(rolledMatchup.stanceBadge || (rolledMatchup.stance === 'intimidated' ? '😰 Rivals look intimidated by your MMR & Winrate!' : rolledMatchup.stance === 'cocky' ? '😏 Rivals look cocky about their MMR & Winrate!' : '⚔️ Tightly matched MMR & Winrates — fair showdown!'))}</span>
            <span style="color:#fda4af;">😈 Enemy Record: <strong>${esc(rolledMatchup.enemyWrLabel || `${rolledMatchup.enemyWinRate || 50}% WR · ${rolledMatchup.enemyMatches || 12}g`)}</strong> · <strong>${rolledMatchup.enemyMmr} MMR</strong> (${rolledMatchup.delta > 0 ? `+${rolledMatchup.delta}` : rolledMatchup.delta})</span>
          </div>
          <div class="between" style="width:100%;gap:8px;flex-wrap:wrap;margin-top:4px;padding-top:5px;border-top:1px solid rgba(255,255,255,0.1);font-size:0.72rem;">
            <span style="color:#bae6fd;"><strong style="color:#fde68a;">${esc(previewMatchup.categoryLabel)}:</strong> 💙 ${esc(previewMatchup.blueLineup)}</span>
            <span style="color:#fecdd3;"><strong>VS</strong> 😈 ${esc(previewMatchup.redLineup)}</span>
          </div>
        </div>

        <!-- Play Mode Selector -->
        <div class="mini-card between" style="margin-bottom:10px;gap:6px;flex-wrap:wrap;padding:8px 11px;border-color:rgba(96,165,250,0.45);">
          <strong style="font-size:0.74rem;color:#bae6fd;">🎮 Play Setup:</strong>
          <div class="row" style="gap:5px;flex-wrap:wrap;">
            <button type="button" class="btn ${mode === 'xbox_2pad' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-mm-mode="xbox_2pad">🎮 2 Xbox Pads</button>
            <button type="button" class="btn ${mode === 'two_phones' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-mm-mode="two_phones">📱 2 Phones</button>
            <button type="button" class="btn ${mode === 'solo_ai' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-mm-mode="solo_ai">🤖 Solo + AI</button>
            <button type="button" class="btn ${mode === 'online_2v2' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-mm-mode="online_2v2">🌐 Online 2v2</button>
          </div>
        </div>

        <div id="mm-phone2-tip" class="mini-card" style="display:${mode === 'two_phones' ? 'block' : 'none'};margin-bottom:10px;padding:8px 12px;border-color:#38d399;background:rgba(14,44,38,0.85);font-size:0.76rem;color:#ecfff6;">
          📱 <strong>2-Phone Co-Op:</strong> Open <strong>http://${esc(lanHost)}/p2</strong> on Phone 2 to join as P2 anytime!
        </div>

        <!-- 2v2 Roster Grid (In-place slot updates, zero DOM tear-down!) -->
        <div class="grid-2" style="gap:12px;">
          <div class="stack" style="gap:8px;">
            <strong id="mm-blue-mmr-hdr" style="color:#9cf5d2;font-size:0.82rem;">💎 BLUE TEAM (YOUR SQUAD · ${rolledMatchup.teamMmr} MMR${rolledMatchup.winStreak >= 2 ? ` · 🔥 ${rolledMatchup.winStreak}W` : ''})</strong>
            <div id="mm-seat-b1"></div>
            <div id="mm-seat-b2"></div>
          </div>
          <div class="stack" style="gap:8px;">
            <strong id="mm-red-mmr-hdr" style="color:#ff85a2;font-size:0.82rem;">😈 EVIL RED TEAM (${rolledMatchup.enemyMmr} MMR · ${rolledMatchup.delta > 0 ? `+${rolledMatchup.delta}` : rolledMatchup.delta} · ${esc(rolledMatchup.matchupTag)})</strong>
            <div id="mm-seat-r1"></div>
            <div id="mm-seat-r2"></div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-mm-mode]').forEach((b) =>
      b.addEventListener('click', () => {
        mode = b.getAttribute('data-mm-mode');
        setSavedMatchmakingMode(mode);
        if (match?.seats && match.seats.blue2?.type !== 'human_phone') {
          match.mode = mode;
          match.seats.blue2 =
            mode === 'xbox_2pad'
              ? { type: 'human_local', name: p2Name, source: '🎮 Xbox Controller 2 (Same TV!)' }
              : mode === 'solo_ai'
              ? { type: 'ai', name: p2Name, source: '🤖 Smart MMR AI Partner (Solo Xbox)' }
              : null;
        }
        remaining = 5.0;
        audio.playClick();
        syncLiveElements();
        joinServerQueue();
      })
    );
    document.getElementById('mm-start-now-btn')?.addEventListener('click', async () => {
      if (pendingJoinPromise) {
        try { await pendingJoinPromise; } catch {}
      }
      if (match?.matchId && serverOnline) {
        try {
          const r = await fetch(`${offlineSync.getServerBase()}/api/matchmaking/start_now`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ matchId: match.matchId })
          });
          const d = await r.json();
          if (d.ok && d.match) { launchNow(d.match); return; }
        } catch {}
      }
      launchNow(buildLocalFallbackMatch());
    });
    document.getElementById('mm-cancel-btn')?.addEventListener('click', () => {
      cancelled = true;
      cleanupMatchmakingModal();
    });
    syncLiveElements();
    if (getActivePartyContext(state).isAiAllyMode) {
      announceAiSearchingFlirt({ gameTitle });
    }
  }

  function joinServerQueue() {
    mountModalOnce();
    if (!offlineSync.canReachServer()) {
      serverOnline = false;
      pendingJoinPromise = null;
      return Promise.resolve();
    }
    const req = (async () => {
      try {
        const resp = await fetch(`${offlineSync.getServerBase()}/api/matchmaking/join`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            worldId: worldPortal.getActiveWorldId(),
            gameId,
            gameTitle,
            playerId: worldPresence.playerId,
            playerName: p1Name,
            personaId: 'freder',
            partnerName: p2Name,
            partnerPersona: 'graxdre',
            mode,
            mmr: resolveLiveMmrCtx().liveMmr
          })
        });
        if (!resp.ok) return;
        const d = await resp.json();
        if (d.ok && d.match) {
          match = d.match;
          remaining = typeof match.remainingSec === 'number' ? match.remainingSec : 5.0;
          if (match.status === 'ready') { launchNow(match); return; }
          syncLiveElements();
        }
      } catch {
        serverOnline = false;
      }
    })();
    pendingJoinPromise = req;
    return req;
  }

  const onMmKey = (e) => {
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      document.getElementById('mm-start-now-btn')?.click();
    }
  };
  window.addEventListener('keydown', onMmKey);
  gamepad.setMinigameHandler(
    (_, btn) => {
      if (btn === 'A' || btn === 'START') document.getElementById('mm-start-now-btn')?.click();
      else if (btn === 'B') document.getElementById('mm-cancel-btn')?.click();
      else if (btn === 'LEFT' || btn === 'RIGHT') {
        const modeBtns = [...container.querySelectorAll('[data-mm-mode]')];
        if (modeBtns.length) {
          const curIdx = Math.max(0, modeBtns.findIndex((b) => b.classList.contains('btn-gold')));
          const next = btn === 'RIGHT' ? (curIdx + 1) % modeBtns.length : (curIdx - 1 + modeBtns.length) % modeBtns.length;
          modeBtns[next]?.click();
        }
      }
    },
    { consumeRb: true, suppressRightStickScroll: true }
  );

  // Smooth 100ms local countdown + 550ms server poll -> ZERO DOM flicker!
  tickTimer = setInterval(() => {
    if (launched || cancelled) return;
    remaining = Math.max(0, remaining - 0.1);
    syncLiveElements();
    if (remaining <= 0) {
      document.getElementById('mm-start-now-btn')?.click();
    }
  }, 100);

  let mmPollInFlight = false;
  pollTimer = setInterval(async () => {
    if (launched || cancelled || mmPollInFlight || !match?.matchId || !serverOnline) return;
    mmPollInFlight = true;
    try {
      const r = await fetch(`${offlineSync.getServerBase()}/api/matchmaking/status?matchId=${encodeURIComponent(match.matchId)}`);
      if (!r.ok) return;
      const d = await r.json();
      if (d.ok && d.match) {
        match = d.match;
        remaining = Math.min(remaining, d.match.remainingSec);
        if (d.match.status === 'ready') {
          launchNow(d.match);
        } else {
          syncLiveElements();
        }
      }
    } catch {} finally {
      mmPollInFlight = false;
    }
  }, 550);

  activeMmCleanup = () => {
    if (tickTimer) clearInterval(tickTimer);
    if (pollTimer) clearInterval(pollTimer);
    window.removeEventListener('keydown', onMmKey);
    gamepad.setMinigameHandler(null);
  };

  joinServerQueue();
}

// =========================================================================
// 2. 📱 PARTNER PHONE 2 LIVE 2v2 TOUCH CONTROLLER PAD!
//    When wife opens /p2 on her phone and joins Freder's 2v2 match, she can
//    steer GraxDRE (P2) live over Wi-Fi with zero lag using a cute touch pad!
// =========================================================================
export function mountRemotePhoneP2Pad(container, { match, playerName = 'GraxDRE' }) {
  cleanupMatchmakingModal();
  const mid = match?.matchId || '';
  let stickX = 0;
  let stickY = 0;
  let keepAlive = null;

  container.innerHTML = `
    <div class="modal-card mg-card" style="max-width:560px;border-color:rgba(255,126,182,0.82);background:linear-gradient(155deg, rgba(46,14,50,0.99), rgba(16,8,28,0.99));">
      <div class="between" style="margin-bottom:10px;">
        <div>
          <span class="tag tag-emerald">📱 LIVE 2-PHONE CO-OP CONTROLLER · SEAT: BLUE P2</span>
          <h2 style="margin-top:4px;">🎀 ${esc(playerName)} → ${esc(match?.gameTitle || '2v2 Arena')}</h2>
          <p class="dim" style="font-size:0.76rem;">Drag the left pink thumb-stick to move &amp; tap the right action pads — your inputs pilot P2 live on ${esc(match?.hostName || 'Freder')}'s screen!</p>
        </div>
        <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
      </div>

      <div class="between" style="gap:16px;align-items:center;justify-content:space-around;padding:12px 6px;flex-wrap:wrap;">
        <!-- Virtual Cute Analog Thumb Stick -->
        <div id="p2-touch-stick" style="position:relative;width:154px;height:154px;border-radius:50%;background:radial-gradient(circle, rgba(255,148,200,0.28), rgba(24,10,36,0.92));border:3px solid #ff7eb6;touch-action:none;box-shadow:0 0 24px rgba(255,126,182,0.35);">
          <div id="p2-touch-knob" style="position:absolute;left:50%;top:50%;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;background:radial-gradient(circle at 30% 30%, #fff0f7, #ec4899);border:2.5px solid #fff;box-shadow:0 6px 16px rgba(0,0,0,0.45);pointer-events:none;"></div>
        </div>

        <!-- Xbox-Mapped Kawaii Action Buttons -->
        <div style="display:grid;grid-template-columns:repeat(2,74px);gap:10px;">
          <button type="button" class="btn btn-gold" data-p2-pad-btn="Y" style="height:64px;border-radius:16px;font-weight:900;">⭐ Y<br/><span style="font-size:0.6rem;">Special</span></button>
          <button type="button" class="btn btn-primary" data-p2-pad-btn="B" style="height:64px;border-radius:16px;font-weight:900;">💨 B<br/><span style="font-size:0.6rem;">Dash/Rot</span></button>
          <button type="button" class="btn btn-primary" data-p2-pad-btn="X" style="height:64px;border-radius:16px;font-weight:900;">🥚 X<br/><span style="font-size:0.6rem;">Egg/Atk</span></button>
          <button type="button" class="btn btn-gold" data-p2-pad-btn="A" style="height:64px;border-radius:16px;font-weight:900;">💣 A<br/><span style="font-size:0.6rem;">Bomb/Jump</span></button>
          <button type="button" class="btn btn-ghost btn-xs" data-p2-pad-btn="LT" style="grid-column:span 2;height:40px;">💖 LT / RT — Team Heal &amp; Hyper Boost!</button>
        </div>
      </div>

      <div id="p2-pad-status" class="mini-card" style="text-align:center;font-size:0.78rem;color:#9cf5d2;margin-top:8px;">
        🟢 Connected Live to Match <strong>${esc(mid)}</strong> — piloting P2 in real time!
      </div>
    </div>
  `;

  const stick = document.getElementById('p2-touch-stick');
  const knob = document.getElementById('p2-touch-knob');
  let dragging = false;

  const updateStick = (clientX, clientY) => {
    const r = stick.getBoundingClientRect();
    const dx = (clientX - (r.left + r.width / 2)) / (r.width * 0.42);
    const dy = (clientY - (r.top + r.height / 2)) / (r.height * 0.42);
    const mag = Math.hypot(dx, dy);
    stickX = mag > 1 ? dx / mag : dx;
    stickY = mag > 1 ? dy / mag : dy;
    knob.style.transform = `translate(${Math.round(stickX * 42)}px, ${Math.round(stickY * 42)}px)`;
    sendRemoteP2Input({ matchId: mid, lx: stickX, ly: stickY });
  };

  stick?.addEventListener('pointerdown', (e) => { dragging = true; stick.setPointerCapture?.(e.pointerId); updateStick(e.clientX, e.clientY); });
  stick?.addEventListener('pointermove', (e) => { if (dragging) updateStick(e.clientX, e.clientY); });
  const endStick = () => {
    dragging = false; stickX = 0; stickY = 0;
    if (knob) knob.style.transform = 'translate(0px, 0px)';
    sendRemoteP2Input({ matchId: mid, lx: 0, ly: 0 });
  };
  stick?.addEventListener('pointerup', endStick);
  stick?.addEventListener('pointercancel', endStick);

  container.querySelectorAll('[data-p2-pad-btn]').forEach((b) =>
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const btn = b.getAttribute('data-p2-pad-btn');
      audio.playClick();
      sendRemoteP2Input({ matchId: mid, lx: stickX, ly: stickY, btn });
    })
  );

  keepAlive = setInterval(() => {
    sendRemoteP2Input({ matchId: mid, lx: stickX, ly: stickY });
  }, 450);

  activeMmCleanup = () => {
    if (keepAlive) clearInterval(keepAlive);
  };
}
