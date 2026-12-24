// Velvet & Spotlight — 🔤🎲 2v2 VELVET BOGGLE BLITZ (SHARED-BOARD CO-OP WORD HUNT!)
// Simultaneous 2v2 Boggle Word Race on a Shared 4×4 or 5×5 Dice Board — Xbox / 2-Controllers / PC / Phone!
//   • Blue Team (Freder Seric & GraxDRE on 2 Controllers, or You + Smart AI Ally) vs 😈 Evil Rival Duo!
//   • BOTH players share the board simultaneously with independent Cyan (P1) & Rose (P2) cursors & word chains!
//   • Authentic Boggle rules: 8-direction adjacent letter paths, 'QU' die support, shared team word bank,
//     Team Sync Combos (+1 when partners score back-to-back!), Sudden Death tiebreaker & Missed Gems showcase!
//   • Dual Controllers: L-Stick/D-Pad Move (8-way!) · Hold or Tap [A/X] Chain · Release [A] or [RT/RB] Submit · [B] Undo · [Y] Clear
//   • PC: Click-Drag across dice OR simply type any word on your keyboard with live path preview + [Enter]!
//   • Phone/Tablet: Silky-smooth diagonal-friendly finger swipe across dice!

import { audio } from '../engine/audio.js';
import { gamepad } from '../engine/gamepad.js';
import { applyGameOrientation, mapClientToCanvas } from '../engine/screenOrientation.js';
import {
  bindMgQolToolbar,
  drawCanvasOverlayMessage,
  renderMgQolToolbarHtml,
  safeFrameDt
} from '../engine/minigameAssists.js';
import { getEvilRivalDuo } from '../data/evilAlterEgos.js';
import { getActiveAiCompanion } from '../engine/partyManager.js';
import { getArenaAiProfile, getUniversalMmrDifficulty, recordMatchStreakOutcome } from '../engine/teamArenaMmr.js';
import { createAllyHypeSession } from '../engine/allyHypeAnnouncer.js';
import { getActiveArenaMatch, getActiveP2SeatBadge, getSeat2LiveControl, onRemoteP2Button } from '../engine/arenaSeatInput.js';
import {
  findWordPathOnBoard,
  generateRichBoggleBoard,
  getBoggleDictionarySize,
  isValidBoggleWord,
  scoreBoggleWord
} from '../data/boggleDictionary.js';
import { burstGoldConfetti, screenAuraFlash, screenPunch } from './juice.js';
import { gradeFromScore } from './minigames.js';
import {
  drawFairyLightGarland,
  drawFloatingScorePop,
  drawOutlinedCallout,
  drawSakuraPetals,
  drawShockwaveRing,
  drawSparkleStar
} from './kawaiiArcadeArt.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

let activeBoggleCleanup = null;

export function cleanupBoggle2v2() {
  if (typeof activeBoggleCleanup === 'function') {
    const fn = activeBoggleCleanup;
    activeBoggleCleanup = null;
    try { fn(); } catch {}
  }
}

export function mountBoggle2v2Game(container, opts = {}) {
  cleanupBoggle2v2();
  applyGameOrientation('arcade_boggle_2v2');

  const W = 1120;
  const H = 540;
  const ROUND_SECS = 120;

  const twoPads = () => (gamepad?.getCount ? gamepad.getCount() : 0) >= 2 || getActiveArenaMatch?.()?.mode === 'xbox_2pad';
  const isTwoPadNow = twoPads();
  const coop = Boolean(opts.coop || isTwoPadNow);
  const charDef = opts.charDef || null;
  const activeAlly = getActiveAiCompanion(charDef?.id || 'graxdre', { gameId: 'arcade_boggle_2v2' });
  const p1Name = isTwoPadNow ? 'Freder Seric' : (opts.p1Name || 'Freder Seric');
  const p2Name = isTwoPadNow ? 'GraxDRE' : (opts.p2Name || activeAlly?.name || 'GraxDRE');
  const p1Short = p1Name.split(' ')[0];
  const p2Short = p2Name.split(' ')[0];
  const mmr = Number(opts.teamMmr || opts.skillCalibration?.mmr || 1000);
  const aiProf = getArenaAiProfile(mmr);
  const diff = getUniversalMmrDifficulty(mmr);
  const rivals = getEvilRivalDuo('arcade_boggle_2v2', activeAlly?.id || charDef?.id || 'graxdre');
  const rival1 = rivals?.[0] || { name: 'Shadow Lex', flag: '😈' };
  const rival2 = rivals?.[1] || { name: 'Vex Cipher', flag: '😈' };
  const rivalTeamLabel = `${rival1.name.split(' ')[0]} & ${rival2.name.split(' ')[0]}`;

  const onComplete = typeof opts.onComplete === 'function' ? opts.onComplete : () => {};

  let boardSize = Number(opts.boardSize) === 5 ? 5 : 4;
  let lang = opts.lang === 'de' ? 'de' : 'en';

  // Generate guaranteed rich dice board!
  let { grid, solutions } = generateRichBoggleBoard({ size: boardSize, lang });
  let sortedSolutionList = [...solutions.keys()].sort((a, b) => b.length - a.length);

  // Subtle decorative die angles for authentic tactile Boggle tray feel
  let dieAngles = Array.from({ length: boardSize }, () =>
    Array.from({ length: boardSize }, () => (Math.random() - 0.5) * 0.055)
  );

  // Match State
  let timeLeft = ROUND_SECS;
  let suddenDeath = false;
  let paused = false;
  let finished = false;
  let animT = 0;
  let lowTimeAlerted = false;

  let blueScore = 0;
  let redScore = 0;
  let blueFound = new Set();
  let redFound = new Set();
  let blueWordLog = []; // { word, pts, bySlot: 0|1, byName, syncBonus, t }
  let redWordLog = [];  // { word, pts, byName, t }
  let lastBlueScorer = -1;
  let lastBlueScoreAt = -99;
  let teamSyncCount = 0;
  let bestBlueWord = '';
  let bestBluePts = 0;

  // Dual Independent Player Cursors & Chains (ZERO cross-interference between P1 & P2!)
  const players = [
    {
      slot: 0,
      name: p1Short,
      color: '#38bdf8',
      glow: '#7dd3fc',
      cur: { r: 1, c: 1 },
      chain: [],
      holdTracing: false,
      holdDownAt: 0,
      prevHoldA: false,
      stickMoveCd: 0,
      typedBuffer: '',
      statusText: '',
      statusColor: '#bae6fd',
      statusT: 0
    },
    {
      slot: 1,
      name: p2Short,
      color: '#f472b6',
      glow: '#fbcfe8',
      cur: { r: boardSize - 2, c: boardSize - 2 },
      chain: [],
      holdTracing: false,
      holdDownAt: 0,
      prevHoldA: false,
      stickMoveCd: 0,
      typedBuffer: '',
      statusText: '',
      statusColor: '#fbcfe8',
      statusT: 0
    }
  ];

  // Visual Juice & Animations
  let flashPaths = []; // { path, color, ttl, maxTtl, label }
  let pops = [];
  let rings = [];
  let callouts = [];
  let particles = [];
  let p2HumanTs = isTwoPadNow ? performance.now() : 0;
  // On phone/touch, keep dice 100% pure & uncluttered — only show P1/P2 controller cursor badges when a gamepad is actually used!
  const isMobileTouchDevice = typeof document !== 'undefined' && (
    document.body.classList.contains('device-phone') ||
    document.body.classList.contains('device-tablet')
  );
  let gamepadCursorActive = Boolean(!isMobileTouchDevice && (isTwoPadNow || (gamepad?.getCount ? gamepad.getCount() : 0) > 0));
  if (typeof document !== 'undefined' && document.body) {
    document.body.classList.add('boggle-active');
  }

  // AI Timers (Ally only active when NOT 2-controller / 2P human!)
  let allyAiTimer = 3.2 + Math.random() * 1.8;
  let rivalAiTimer = clamp(4.8 - aiProf.skill * 2.1, 2.0, 5.4);

  // Hype & Voice Session (automatically suppresses coaching tips on 2 controllers!)
  const boggleHype = createAllyHypeSession({
    allyName: activeAlly?.name || p2Name,
    allyIcon: activeAlly?.flag || '🎲',
    allyCharId: activeAlly?.id || charDef?.id || null,
    enemies: rivals,
    isAiAlly: !isTwoPadNow,
    hasOpponents: true,
    gameId: 'arcade_boggle_2v2',
    announceStart: true
  });

  // Layout Geometry Helper (Board Center Stage!)
  function getBoardRect() {
    const traySize = 420;
    const x = Math.round((W - traySize) / 2);
    const y = 70;
    const pad = 16;
    const inner = traySize - pad * 2;
    const gap = boardSize === 5 ? 7 : 10;
    const cell = (inner - gap * (boardSize - 1)) / boardSize;
    return { x, y, size: traySize, pad, gap, cell };
  }

  function getTileCenter(r, c) {
    const b = getBoardRect();
    return {
      x: b.x + b.pad + c * (b.cell + b.gap) + b.cell / 2,
      y: b.y + b.pad + r * (b.cell + b.gap) + b.cell / 2
    };
  }

  function isAdjacent(a, b) {
    if (!a || !b) return false;
    const dr = Math.abs(a.r - b.r);
    const dc = Math.abs(a.c - b.c);
    return dr <= 1 && dc <= 1 && (dr !== 0 || dc !== 0);
  }

  function chainToWord(chain) {
    return chain.map((p) => String(grid[p.r]?.[p.c] || '')).join('').toUpperCase();
  }

  function setPlayerStatus(slot, text, color = '#fde68a', ttl = 1.65) {
    const pl = players[slot];
    if (!pl) return;
    pl.statusText = text;
    pl.statusColor = color;
    pl.statusT = ttl;
  }

  function spawnSparkles(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 45 + Math.random() * 115;
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        r: 2.5 + Math.random() * 3.5,
        color,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8
      });
    }
  }

  function clearPlayerChain(slot, silent = false) {
    const pl = players[slot];
    if (!pl) return;
    pl.chain = [];
    pl.typedBuffer = '';
    pl.holdTracing = false;
    if (!silent) audio.playClick();
  }

  function undoPlayerChain(slot) {
    const pl = players[slot];
    if (!pl) return;
    if (pl.typedBuffer.length > 0) {
      pl.typedBuffer = pl.typedBuffer.slice(0, -1);
      const foundPath = pl.typedBuffer ? findWordPathOnBoard(grid, pl.typedBuffer) : [];
      pl.chain = foundPath || [];
      audio.playClick();
      return;
    }
    if (pl.chain.length > 0) {
      pl.chain.pop();
      audio.playClick();
    }
  }

  function addTileToChain(slot, r, c, { allowBacktrack = true, restartIfNotAdj = false } = {}) {
    const pl = players[slot];
    if (!pl || r < 0 || r >= boardSize || c < 0 || c >= boardSize) return false;
    pl.typedBuffer = '';
    const existingIdx = pl.chain.findIndex((p) => p.r === r && p.c === c);
    if (existingIdx >= 0) {
      // Backtrack cleanly if stepping onto the previous tile in the chain!
      if (allowBacktrack && existingIdx === pl.chain.length - 2) {
        pl.chain.pop();
        audio.playClick();
        return true;
      }
      return false;
    }
    if (pl.chain.length === 0) {
      pl.chain.push({ r, c });
      audio.playClick();
      return true;
    }
    const last = pl.chain[pl.chain.length - 1];
    if (isAdjacent(last, { r, c })) {
      pl.chain.push({ r, c });
      audio.playClick();
      return true;
    }
    if (restartIfNotAdj) {
      pl.chain = [{ r, c }];
      audio.playClick();
      return true;
    }
    return false;
  }

  function submitPlayerChain(slot, { overridePath = null, byAi = false } = {}) {
    if (finished || paused) return false;
    const pl = players[slot];
    const path = overridePath ? overridePath.slice() : pl.chain.slice();
    if (!byAi) {
      pl.chain = [];
      pl.typedBuffer = '';
      pl.holdTracing = false;
    }
    if (path.length === 0) return false;
    const word = chainToWord(path);
    if (word.length < 3) {
      if (!byAi) {
        setPlayerStatus(slot, `${word} — 3+ letters needed`, '#94a3b8', 1.15);
      }
      return false;
    }
    if (blueFound.has(word)) {
      if (!byAi) {
        const prevEntry = blueWordLog.find((e) => e.word === word);
        const finder = prevEntry ? prevEntry.byName : 'Team';
        setPlayerStatus(slot, `"${word}" already found by ${finder}!`, '#fbbf24', 1.5);
        audio.playClick();
      }
      return false;
    }
    // Accept any word in dictionary OR pre-solved board solution!
    const valid = solutions.has(word) || isValidBoggleWord(word, lang);
    if (!valid) {
      if (!byAi) {
        setPlayerStatus(slot, `"${word}" — not in ${lang === 'de' ? 'DE' : 'EN'} dictionary`, '#fda4af', 1.45);
        audio.playWarning();
      }
      return false;
    }

    // VALID TEAM WORD!!
    blueFound.add(word);
    const basePts = scoreBoggleWord(word);
    const isSync = lastBlueScorer !== -1 && lastBlueScorer !== slot && animT - lastBlueScoreAt <= 6.5;
    const syncBonus = isSync ? 1 : 0;
    const totalPts = basePts + syncBonus;
    blueScore += totalPts;
    lastBlueScorer = slot;
    lastBlueScoreAt = animT;
    if (isSync) teamSyncCount += 1;

    if (word.length > bestBlueWord.length || (word.length === bestBlueWord.length && totalPts > bestBluePts)) {
      bestBlueWord = word;
      bestBluePts = totalPts;
    }

    const byName = slot === 0 ? p1Short : p2Short;
    blueWordLog.unshift({ word, pts: totalPts, bySlot: slot, byName, syncBonus, t: animT });
    if (blueWordLog.length > 48) blueWordLog.pop();

    // Juice! Keep ALL floating score pops & big callouts OFF the letterboard (docked cleanly in the left Blue score panel!)
    const midTile = path[Math.floor(path.length / 2)];
    const tc = getTileCenter(midTile.r, midTile.c);
    flashPaths.push({
      path: path.map((p) => ({ r: p.r, c: p.c })),
      color: slot === 0 ? '#38bdf8' : '#f472b6',
      ttl: 1.25,
      maxTtl: 1.25,
      label: `${word} +${totalPts}`
    });
    spawnSparkles(tc.x, tc.y, isSync ? '#fde047' : pl.color, word.length >= 5 ? 18 : 10);
    rings.push({ x: tc.x, y: tc.y, r: 12, maxR: word.length >= 6 ? 110 : 72, color: isSync ? '#fde047' : pl.color, life: 0.5, maxLife: 0.5 });
    pops.push({
      x: 145,
      y: 196,
      text: isSync ? `${word} +${totalPts} 🤝SYNC!` : `${word} +${totalPts}!`,
      color: isSync ? '#fef08a' : '#86efac',
      life: 1.15,
      maxLife: 1.15
    });
    setPlayerStatus(
      slot,
      isSync ? `✨ ${word} (+${totalPts} · TEAM SYNC!)` : `✅ ${word} (+${totalPts} pts!)`,
      isSync ? '#fde047' : '#86efac',
      1.75
    );

    if (word.length >= 6) {
      audio.playSuccess();
      screenPunch(3.5);
      callouts.push({ text: `💎 ${word} +${totalPts}!`, color: '#fef08a', life: 1.5, maxLife: 1.5 });
      boggleHype.onKill({ count: 1, allowSingleFlirt: true });
      if (!byAi) gamepad.rumble('big');
    } else if (word.length === 5 || isSync) {
      audio.playSpark();
      boggleHype.onDamage({ amount: totalPts * 2, isFace: true, sourceName: word });
      if (!byAi) gamepad.rumble('tap');
    } else {
      audio.playSpark();
      if (blueWordLog.length % 3 === 0) boggleHype.onGoodMove({ kind: 'good_move' });
      if (!byAi) gamepad.rumble('tap');
    }

    if (suddenDeath && blueScore > redScore) {
      finishMatch(true);
    }
    return true;
  }

  function runAllyAiWord() {
    if (finished || paused) return;
    if (twoPads()) return;
    const p2Ctrl = getSeat2LiveControl({ p2HumanTs });
    if (p2Ctrl.isHuman || performance.now() - p2HumanTs < 8000) return;

    // Pick a real unfound word on the board matching MMR skill!
    const avail = sortedSolutionList.filter((w) => !blueFound.has(w));
    if (!avail.length) return;
    const maxLen = aiProf.skill > 0.72 ? 7 : aiProf.skill > 0.45 ? 6 : 5;
    const pool = avail.filter((w) => w.length <= maxLen);
    const chosenPool = pool.length ? pool : avail;
    // Prefer lively 3-5 letter words with occasional 6-letter gems!
    const pickIdx = Math.min(
      chosenPool.length - 1,
      Math.floor(Math.pow(Math.random(), 1.35) * chosenPool.length)
    );
    const word = chosenPool[chosenPool.length - 1 - pickIdx];
    const path = solutions.get(word);
    if (!path) return;
    players[1].cur = { r: path[path.length - 1].r, c: path[path.length - 1].c };
    submitPlayerChain(1, { overridePath: path, byAi: true });
  }

  function runRivalAiWord() {
    if (finished || paused) return;
    const avail = sortedSolutionList.filter((w) => !redFound.has(w));
    if (!avail.length) return;
    // Scale rival word length by MMR!
    const maxLen = mmr >= 1600 ? 8 : mmr >= 1250 ? 6 : mmr >= 950 ? 5 : 4;
    const pool = avail.filter((w) => w.length <= maxLen);
    const chosenPool = pool.length ? pool : avail;
    // Higher MMR rivals pick longer words more often!
    const bias = clamp(0.45 + aiProf.skill * 0.48, 0.4, 0.92);
    const idx = Math.random() < bias
      ? Math.floor(Math.random() * Math.min(chosenPool.length, 18))
      : Math.floor(Math.random() * chosenPool.length);
    const word = chosenPool[idx];
    if (!word) return;
    redFound.add(word);
    const pts = scoreBoggleWord(word);
    redScore += pts;
    const who = Math.random() < 0.5 ? rival1.name.split(' ')[0] : rival2.name.split(' ')[0];
    redWordLog.unshift({ word, pts, byName: who, t: animT });
    if (redWordLog.length > 48) redWordLog.pop();

    if (pts >= 6) {
      boggleHype.opponentReact('big_play', { force: false });
    }
    if (suddenDeath && redScore > blueScore) {
      finishMatch(false);
    }
  }

  function resetBoard({ newSize = boardSize, newLang = lang } = {}) {
    boardSize = newSize;
    lang = newLang;
    const gen = generateRichBoggleBoard({ size: boardSize, lang });
    grid = gen.grid;
    solutions = gen.solutions;
    sortedSolutionList = [...solutions.keys()].sort((a, b) => b.length - a.length);
    dieAngles = Array.from({ length: boardSize }, () =>
      Array.from({ length: boardSize }, () => (Math.random() - 0.5) * 0.055)
    );
    timeLeft = ROUND_SECS;
    suddenDeath = false;
    finished = false;
    paused = false;
    lowTimeAlerted = false;
    blueScore = 0;
    redScore = 0;
    blueFound.clear();
    redFound.clear();
    blueWordLog = [];
    redWordLog = [];
    lastBlueScorer = -1;
    lastBlueScoreAt = -99;
    teamSyncCount = 0;
    bestBlueWord = '';
    bestBluePts = 0;
    flashPaths = [];
    pops = [];
    rings = [];
    callouts = [];
    particles = [];
    players[0].cur = { r: 1, c: 1 };
    players[0].chain = [];
    players[0].typedBuffer = '';
    players[0].holdTracing = false;
    players[1].cur = { r: Math.max(0, boardSize - 2), c: Math.max(0, boardSize - 2) };
    players[1].chain = [];
    players[1].typedBuffer = '';
    players[1].holdTracing = false;
    allyAiTimer = 3.2 + Math.random() * 1.6;
    rivalAiTimer = clamp(4.8 - aiProf.skill * 2.1, 2.0, 5.4);
    boggleHype.resetMatch();
    syncHeaderButtons();
  }

  function finishMatch(won) {
    if (finished) return;
    finished = true;
    try { recordMatchStreakOutcome('arcade_boggle_2v2', won); } catch {}
    if (won) {
      burstGoldConfetti();
      screenAuraFlash('gold');
      audio.playSuccess();
      boggleHype.onVictory();
    } else {
      audio.playWarning();
      boggleHype.onDefeat();
    }
    const missedGems = sortedSolutionList.filter((w) => !blueFound.has(w)).slice(0, 4);
    const margin = blueScore - redScore;
    const pct = clamp(
      won
        ? Math.round(74 + Math.min(26, Math.max(4, margin * 1.4)))
        : Math.round(32 + Math.min(34, (blueScore / Math.max(1, redScore)) * 34)),
      22,
      100
    );
    const bestTxt = bestBlueWord ? ` · Best: ${bestBlueWord} (+${bestBluePts})` : '';
    const gemsTxt = missedGems.length ? ` · Board Gems: ${missedGems.join(', ')}` : '';
    setTimeout(() => {
      onComplete({
        kind: 'arcade_boggle_2v2',
        mmrTaskId: 'arcade_boggle_2v2',
        won,
        score: pct,
        pct,
        grade: gradeFromScore(pct),
        scoreMargin: margin,
        blueScore,
        redScore,
        streakRecorded: true,
        outcomeSummary: won
          ? `🔤🎲 Blue Team (${p1Short} & ${p2Short}) won 2v2 Boggle ${blueScore}–${redScore} (${blueWordLog.length} words${bestTxt})!${gemsTxt}`
          : `🔤🎲 Rivals edged out 2v2 Boggle ${redScore}–${blueScore} (${blueWordLog.length} team words${bestTxt})${gemsTxt}`
      });
    }, 1800);
  }

  // Mount Clean Responsive DOM Shell (Zero Fixed Overlaps, Pure Direct Word Touch on Phone!)
  const dictCount = getBoggleDictionarySize(lang);
  container.innerHTML = `
    <div class="modal-card mg-cute-stage boggle-stage-active stack" style="max-width:1160px;gap:6px;padding:8px 10px;background:linear-gradient(155deg,#1d0e36,#0c071b);border-color:rgba(250,204,21,0.72);">
      ${renderMgQolToolbarHtml({
        gameId: 'arcade_boggle_2v2',
        title: `🔤🎲 2v2 Velvet Boggle Blitz · ${isTwoPadNow ? 'Freder Seric & GraxDRE' : `${p1Short} & ${p2Short}`}`,
        showCoopBar: false
      })}
      <div class="between boggle-meta-bar" style="gap:6px;flex-wrap:wrap;padding:2px 4px;align-items:center;">
        <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;">
          <span class="tag tag-gold" style="font-size:0.66rem;">${esc(getActiveP2SeatBadge() || `💙 ${p1Short} & ${p2Short}`)}</span>
          <span class="tag tag-violet" style="font-size:0.65rem;">😈 vs ${esc(rivalTeamLabel)} (${mmr} MMR)</span>
          <span class="dim" id="boggle-dict-info" style="font-size:0.66rem;">📖 ${dictCount.toLocaleString()} words · ${solutions.size} on board</span>
        </div>
        <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;">
          <button type="button" class="btn ${boardSize === 4 ? 'btn-gold' : 'btn-ghost'} btn-xs" id="boggle-size-4">4×4 Classic</button>
          <button type="button" class="btn ${boardSize === 5 ? 'btn-gold' : 'btn-ghost'} btn-xs" id="boggle-size-5">5×5 Big</button>
          <button type="button" class="btn ${lang === 'en' ? 'btn-gold' : 'btn-ghost'} btn-xs" id="boggle-lang-en">🇬🇧 EN</button>
          <button type="button" class="btn ${lang === 'de' ? 'btn-gold' : 'btn-ghost'} btn-xs" id="boggle-lang-de">🇩🇪 DE</button>
          <button type="button" class="btn btn-ghost btn-xs" id="boggle-shake-btn">🎲 Re-Shake</button>
        </div>
      </div>
      <canvas id="boggle-canvas" class="mg-canvas" width="${W}" height="${H}" style="width:100%;max-height:74vh;aspect-ratio:1120/540;cursor:pointer;touch-action:none;border-color:rgba(250,204,21,0.52);"></canvas>
      <div class="between boggle-controls-footer" style="gap:8px;flex-wrap:wrap;font-size:0.69rem;color:#cbd5e1;padding:2px 4px;">
        <span class="boggle-desktop-controls">🎮 <strong>Controllers (P1 Cyan / P2 Rose):</strong> 8-Way Stick/D-Pad Move · <strong>Hold/Tap [A/X]</strong> Chain · <strong>Release [A] or [RT/RB]</strong> Submit · <strong>[B]</strong> Undo · <strong>[Y]</strong> Clear</span>
        <span>📱 <strong>Touch / Swipe:</strong> Slide finger directly across letters — release to submit word!</span>
      </div>
    </div>
  `;

  const canvas = container.querySelector('#boggle-canvas');
  const ctx = canvas.getContext('2d');

  function syncHeaderButtons() {
    const s4 = container.querySelector('#boggle-size-4');
    const s5 = container.querySelector('#boggle-size-5');
    const le = container.querySelector('#boggle-lang-en');
    const ld = container.querySelector('#boggle-lang-de');
    const info = container.querySelector('#boggle-dict-info');
    if (s4) s4.className = `btn ${boardSize === 4 ? 'btn-gold' : 'btn-ghost'} btn-xs`;
    if (s5) s5.className = `btn ${boardSize === 5 ? 'btn-gold' : 'btn-ghost'} btn-xs`;
    if (le) le.className = `btn ${lang === 'en' ? 'btn-gold' : 'btn-ghost'} btn-xs`;
    if (ld) ld.className = `btn ${lang === 'de' ? 'btn-gold' : 'btn-ghost'} btn-xs`;
    if (info) info.textContent = `📖 ${getBoggleDictionarySize(lang).toLocaleString()} words · ${solutions.size} on board`;
  }

  // Header Control Buttons
  const onBtnClick = (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.id === 'boggle-size-4' && boardSize !== 4) { audio.playClick(); resetBoard({ newSize: 4, newLang: lang }); }
    else if (t.id === 'boggle-size-5' && boardSize !== 5) { audio.playClick(); resetBoard({ newSize: 5, newLang: lang }); }
    else if (t.id === 'boggle-lang-en' && lang !== 'en') { audio.playClick(); resetBoard({ newSize: boardSize, newLang: 'en' }); }
    else if (t.id === 'boggle-lang-de' && lang !== 'de') { audio.playClick(); resetBoard({ newSize: boardSize, newLang: 'de' }); }
    else if (t.id === 'boggle-shake-btn') { audio.playSpark(); resetBoard({ newSize: boardSize, newLang: lang }); }
    t.blur?.();
  };
  container.addEventListener('click', onBtnClick);

  // =========================================================================
  // MOUSE & TOUCH SWIPE INPUT (Forgiving circular hitboxes for clean diagonals!)
  // =========================================================================
  let pointerDragging = false;
  let pointerIdActive = null;
  let pointerMovedToNewTile = false;
  let pointerStartTile = null;

  function hitTestTile(clientX, clientY, isDrag = false) {
    const pt = mapClientToCanvas(canvas, clientX, clientY);
    const b = getBoardRect();
    const radiusScale = isDrag ? 0.42 : 0.50; // Smooth inner circle on swipe makes diagonal finger tracing effortless!
    const maxDist = b.cell * radiusScale;
    for (let r = 0; r < boardSize; r++) {
      for (let c = 0; c < boardSize; c++) {
        const tc = getTileCenter(r, c);
        const dx = pt.x - tc.x;
        const dy = pt.y - tc.y;
        if (dx * dx + dy * dy <= maxDist * maxDist) {
          return { r, c };
        }
      }
    }
    return null;
  }

  const onPointerDown = (e) => {
    if (finished || paused) return;
    if (e.pointerType === 'touch' || !twoPads()) gamepadCursorActive = false;
    const hit = hitTestTile(e.clientX, e.clientY, false);
    if (!hit) {
      clearPlayerChain(0, true);
      return;
    }
    e.preventDefault();
    pointerDragging = true;
    pointerIdActive = e.pointerId;
    pointerMovedToNewTile = false;
    pointerStartTile = hit;
    players[0].cur = { r: hit.r, c: hit.c };
    try { canvas.setPointerCapture(e.pointerId); } catch {}

    const ch = players[0].chain;
    // If clicking the last tile of an existing tap-chain of length >= 3, submit it!
    if (ch.length >= 3 && ch[ch.length - 1].r === hit.r && ch[ch.length - 1].c === hit.c) {
      pointerDragging = false;
      submitPlayerChain(0);
      return;
    }
    addTileToChain(0, hit.r, hit.c, { allowBacktrack: true, restartIfNotAdj: true });
  };

  const onPointerMove = (e) => {
    if (!pointerDragging || (pointerIdActive !== null && e.pointerId !== pointerIdActive)) return;
    if (finished || paused) return;
    const hit = hitTestTile(e.clientX, e.clientY, true);
    if (!hit) return;
    if (!pointerStartTile || hit.r !== pointerStartTile.r || hit.c !== pointerStartTile.c) {
      pointerMovedToNewTile = true;
    }
    players[0].cur = { r: hit.r, c: hit.c };
    addTileToChain(0, hit.r, hit.c, { allowBacktrack: true, restartIfNotAdj: false });
  };

  const onPointerUp = (e) => {
    if (!pointerDragging || (pointerIdActive !== null && e.pointerId !== pointerIdActive)) return;
    pointerDragging = false;
    pointerIdActive = null;
    if (finished || paused) return;
    // If user dragged across tiles, submit automatically on release!
    if (pointerMovedToNewTile) {
      if (players[0].chain.length >= 3) {
        submitPlayerChain(0);
      } else {
        clearPlayerChain(0, true);
      }
    }
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);

  // =========================================================================
  // PC KEYBOARD DIRECT TYPING WITH LIVE BOARD PATH HIGHLIGHTING!
  // =========================================================================
  const onKeyDown = (e) => {
    if (finished || paused) return;
    const tag = String(e.target?.tagName || '').toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.key === 'Enter' || e.key === ' ') {
      if (players[0].chain.length > 0) {
        e.preventDefault();
        submitPlayerChain(0);
      }
      return;
    }
    if (e.key === 'Backspace') {
      e.preventDefault();
      undoPlayerChain(0);
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      clearPlayerChain(0);
      return;
    }
    if (/^[a-zA-Z]$/.test(e.key)) {
      e.preventDefault();
      const ch = e.key.toUpperCase();
      const nextTyped = players[0].typedBuffer + ch;
      const matchedPath = findWordPathOnBoard(grid, nextTyped);
      if (matchedPath && matchedPath.length > 0) {
        players[0].typedBuffer = nextTyped;
        players[0].chain = matchedPath;
        players[0].cur = { r: matchedPath[matchedPath.length - 1].r, c: matchedPath[matchedPath.length - 1].c };
        audio.playClick();
      } else {
        // Also try auto-appending 'U' if user typed 'Q' and board has 'QU'
        setPlayerStatus(0, `"${nextTyped}" not adjacent on board`, '#fda4af', 1.0);
        audio.playWarning();
      }
    }
  };
  window.addEventListener('keydown', onKeyDown);

  // =========================================================================
  // DUAL-CONTROLLER HANDLER (P1 = Slot 0, P2 = Slot 1 — 100% Isolated!)
  // =========================================================================
  function stepPlayerCursor(slot, dr, dc) {
    const pl = players[slot];
    if (!pl) return;
    const nr = clamp(pl.cur.r + dr, 0, boardSize - 1);
    const nc = clamp(pl.cur.c + dc, 0, boardSize - 1);
    if (nr === pl.cur.r && nc === pl.cur.c) return;
    pl.cur.r = nr;
    pl.cur.c = nc;
    const pad = gamepad.getLivePad(slot);
    if (pl.holdTracing || pad?.a || pad?.x) {
      pl.holdTracing = true;
      addTileToChain(slot, nr, nc, { allowBacktrack: true, restartIfNotAdj: false });
    }
  }

  function handlePadAction(slot, btn) {
    if (finished || paused) return;
    gamepadCursorActive = true;
    const s = slot === 1 ? 1 : 0;
    if (s === 1) p2HumanTs = performance.now();
    const pl = players[s];
    if (btn === 'UP') stepPlayerCursor(s, -1, 0);
    else if (btn === 'DOWN') stepPlayerCursor(s, 1, 0);
    else if (btn === 'LEFT') stepPlayerCursor(s, 0, -1);
    else if (btn === 'RIGHT') stepPlayerCursor(s, 0, 1);
    else if (btn === 'A' || btn === 'X') {
      // Tap [A] or [X] on last tile of a 3+ chain -> SUBMIT! Otherwise start/extend chain!
      const ch = pl.chain;
      const cur = pl.cur;
      if (ch.length >= 3 && ch[ch.length - 1].r === cur.r && ch[ch.length - 1].c === cur.c) {
        submitPlayerChain(s);
      } else {
        const added = addTileToChain(s, cur.r, cur.c, { allowBacktrack: true, restartIfNotAdj: true });
        if (added) {
          pl.holdTracing = false;
          pl.holdDownAt = performance.now();
        }
      }
    } else if (btn === 'RT' || btn === 'RB') {
      submitPlayerChain(s);
    } else if (btn === 'B') {
      undoPlayerChain(s);
    } else if (btn === 'Y') {
      clearPlayerChain(s);
    }
  }

  gamepad.clearFocus?.();
  gamepad.setMinigameHandler(handlePadAction, {
    dasMs: 175,
    arrMs: 85,
    consumeRb: true,
    suppressRightStickScroll: true
  });

  const unsubRemoteP2 = onRemoteP2Button((btn) => {
    p2HumanTs = performance.now();
    handlePadAction(1, btn);
  });

  // 8-Way Analog Stick Diagonal Gliding + Hold-[A/X]-and-Release Auto-Submit!
  function pollDualControllerExtras(dt) {
    const padSlots = twoPads() ? [0, 1] : [0];
    for (const s of padSlots) {
      const pl = players[s];
      const pad = gamepad.getLivePad(s);
      if (!pad || !pad.connected) continue;
      if (s === 1 && (Math.abs(pad.lx) > 0.25 || Math.abs(pad.ly) > 0.25 || pad.a || pad.b || pad.x || pad.y)) {
        p2HumanTs = performance.now();
      }
      const holdNow = Boolean(pad.a || pad.x);
      // Detect diagonal Left Stick flicks/glides cleanly (45° sectors!)
      pl.stickMoveCd = Math.max(0, pl.stickMoveCd - dt);
      const ax = pad.lx || 0;
      const ay = pad.ly || 0;
      const mag = Math.hypot(ax, ay);
      if (mag > 0.48 && pl.stickMoveCd <= 0) {
        const dr = Math.abs(ay) > 0.34 ? Math.sign(ay) : 0;
        const dc = Math.abs(ax) > 0.34 ? Math.sign(ax) : 0;
        if (dr !== 0 && dc !== 0) {
          // True diagonal step! (Orthogonal is handled smoothly by minigameHandler DAS/ARR!)
          stepPlayerCursor(s, dr, dc);
          pl.stickMoveCd = 0.19;
        }
      }
      // If user held A/X to swipe-trace across multiple tiles and just RELEASED A/X -> auto-submit!
      if (pl.prevHoldA && !holdNow && pl.holdTracing) {
        if (pl.chain.length >= 3) {
          submitPlayerChain(s);
        } else {
          pl.holdTracing = false;
        }
      }
      pl.prevHoldA = holdNow;
    }
  }

  // =========================================================================
  // RENDER LOOP (60fps Tactile Velvet Boggle Canvas!)
  // =========================================================================
  function drawWordPanel(x, y, w, h, { title, score, teamColor, borderColor, log, isBlue }) {
    ctx.save();
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, isBlue ? 'rgba(14, 34, 62, 0.90)' : 'rgba(54, 14, 34, 0.90)');
    grad.addColorStop(1, 'rgba(11, 8, 24, 0.94)');
    ctx.fillStyle = grad;
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 16);
    ctx.fill();
    ctx.stroke();

    // Header
    ctx.fillStyle = teamColor;
    ctx.font = '900 13px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, x + 12, y + 20);

    // Big Animated Score
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 32px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${score}`, x + 12, y + 54);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`PTS · ${log.length} words`, x + 78, y + 58);

    // Divider
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 12, y + 76);
    ctx.lineTo(x + w - 12, y + 76);
    ctx.stroke();

    // Found Word Chips (newest first!)
    const startY = y + 86;
    const maxRows = Math.floor((h - 98) / 26);
    if (log.length === 0) {
      ctx.fillStyle = 'rgba(203, 213, 225, 0.55)';
      ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(isBlue ? 'Trace adjacent dice to score!' : 'Rivals scanning board...', x + w / 2, startY + 26);
    } else {
      for (let i = 0; i < Math.min(log.length, maxRows); i++) {
        const entry = log[i];
        const ry = startY + i * 26;
        const isFresh = animT - entry.t < 1.2;
        ctx.fillStyle = isFresh
          ? (isBlue ? 'rgba(56, 211, 153, 0.28)' : 'rgba(251, 113, 133, 0.28)')
          : 'rgba(255, 255, 255, 0.06)';
        ctx.beginPath();
        ctx.roundRect(x + 10, ry, w - 20, 22, 7);
        ctx.fill();

        const whoIcon = isBlue ? (entry.bySlot === 0 ? '👑' : '🎀') : '😈';
        ctx.fillStyle = '#f8fafc';
        ctx.font = '800 12px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`${whoIcon} ${entry.word}`, x + 16, ry + 11.5);

        ctx.fillStyle = entry.syncBonus ? '#fde047' : (isBlue ? '#6ee7b7' : '#fda4af');
        ctx.font = '900 11px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(`${entry.syncBonus ? '🤝 ' : ''}+${entry.pts}`, x + w - 16, ry + 11.5);
      }
    }
    ctx.restore();
  }

  function drawTrail(path, color, alpha = 0.85, lineW = 10) {
    if (!path || path.length < 2) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = lineW;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    path.forEach((p, i) => {
      const tc = getTileCenter(p.r, p.c);
      if (i === 0) ctx.moveTo(tc.x, tc.y);
      else ctx.lineTo(tc.x, tc.y);
    });
    ctx.stroke();
    ctx.restore();
  }

  function drawBoard() {
    const b = getBoardRect();

    // Recessed Royal Velvet Boggle Tray
    ctx.save();
    const trayGrad = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.size);
    trayGrad.addColorStop(0, '#36195a');
    trayGrad.addColorStop(1, '#1c0c34');
    ctx.fillStyle = trayGrad;
    ctx.strokeStyle = suddenDeath ? '#fb7185' : 'rgba(250, 204, 21, 0.82)';
    ctx.lineWidth = 4;
    ctx.shadowColor = suddenDeath ? 'rgba(251, 113, 133, 0.45)' : 'rgba(250, 204, 21, 0.28)';
    ctx.shadowBlur = 22;
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.size, b.size, 22);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Draw individual beveled 3D ivory Boggle dice!
    const p1Set = new Set(players[0].chain.map((p) => `${p.r},${p.c}`));
    const p2Set = new Set(players[1].chain.map((p) => `${p.r},${p.c}`));
    const showP1Cur = gamepadCursorActive;
    const showP2Cur = gamepadCursorActive && (twoPads() || coop || performance.now() - p2HumanTs < 10000);

    for (let r = 0; r < boardSize; r++) {
      for (let c = 0; c < boardSize; c++) {
        const key = `${r},${c}`;
        const inP1 = p1Set.has(key);
        const inP2 = p2Set.has(key);
        const isP1Cur = showP1Cur && players[0].cur.r === r && players[0].cur.c === c;
        const isP2Cur = showP2Cur && players[1].cur.r === r && players[1].cur.c === c;
        const tc = getTileCenter(r, c);
        const sz = b.cell;
        const half = sz / 2;
        const ang = dieAngles[r]?.[c] || 0;

        ctx.save();
        ctx.translate(tc.x, tc.y);
        ctx.rotate(ang);

        // Die socket shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
        ctx.beginPath();
        ctx.roundRect(-half + 2, -half + 5, sz, sz, 14);
        ctx.fill();

        // Ivory / Active Glow Cube Face
        const cubeGrad = ctx.createLinearGradient(-half, -half, half, half);
        if (inP1 && inP2) {
          cubeGrad.addColorStop(0, '#fef08a');
          cubeGrad.addColorStop(1, '#f472b6');
        } else if (inP1) {
          cubeGrad.addColorStop(0, '#e0f2fe');
          cubeGrad.addColorStop(1, '#38bdf8');
        } else if (inP2) {
          cubeGrad.addColorStop(0, '#fce7f3');
          cubeGrad.addColorStop(1, '#f472b6');
        } else {
          cubeGrad.addColorStop(0, '#fffdf7');
          cubeGrad.addColorStop(1, '#f1e4cf');
        }
        ctx.fillStyle = cubeGrad;
        ctx.strokeStyle = inP1 && inP2 ? '#fde047' : inP1 ? '#0284c7' : inP2 ? '#db2777' : '#d6c1a3';
        ctx.lineWidth = inP1 || inP2 ? 3 : 2;
        ctx.beginPath();
        ctx.roundRect(-half, -half, sz, sz, 14);
        ctx.fill();
        ctx.stroke();

        // Inner circular concave Boggle dimple!
        ctx.fillStyle = inP1 || inP2 ? 'rgba(255,255,255,0.28)' : 'rgba(255, 255, 255, 0.62)';
        ctx.beginPath();
        ctx.arc(0, 0, half * 0.78, 0, Math.PI * 2);
        ctx.fill();

        // Letter Glyph
        const letter = String(grid[r][c] || '');
        const fontPx = letter.length > 1
          ? Math.round(sz * 0.42)
          : Math.round(sz * 0.56);
        ctx.fillStyle = inP1 || inP2 ? '#0f172a' : '#231438';
        ctx.font = `900 ${fontPx}px "Plus Jakarta Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(letter, 0, 2);

        // Classic Boggle underline under M, W, N, Z so orientation is unambiguous!
        if (letter === 'M' || letter === 'W' || letter === 'N' || letter === 'Z') {
          ctx.fillStyle = inP1 || inP2 ? '#0f172a' : 'rgba(35, 20, 56, 0.48)';
          ctx.fillRect(-sz * 0.16, sz * 0.27, sz * 0.32, 3);
        }

        // Cursor Rings (P1 Cyan Top-Left Corner, P2 Rose Bottom-Right Corner — crystal clear when overlapping!)
        if (isP1Cur) {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 4;
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.roundRect(-half - 3, -half - 3, sz + 6, sz + 6, 16);
          ctx.stroke();
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#0284c7';
          ctx.beginPath();
          ctx.roundRect(-half - 4, -half - 10, 30, 16, 6);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = '900 10px "Plus Jakarta Sans", sans-serif';
          ctx.fillText('P1', -half + 11, -half - 2);
        }
        if (isP2Cur) {
          ctx.strokeStyle = '#f472b6';
          ctx.lineWidth = 3.5;
          ctx.shadowColor = '#f472b6';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.roundRect(-half - 6, -half - 6, sz + 12, sz + 12, 18);
          ctx.stroke();
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#db2777';
          ctx.beginPath();
          ctx.roundRect(half - 26, half - 6, 30, 16, 6);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = '900 10px "Plus Jakarta Sans", sans-serif';
          ctx.fillText('P2', half - 11, half + 2);
        }

        ctx.restore();
      }
    }

    // Scored Path Flashes!
    flashPaths.forEach((fp) => {
      const a = clamp(fp.ttl / fp.maxTtl, 0, 1);
      drawTrail(fp.path, fp.color, a * 0.78, 12);
    });

    // Live Active Trails for P1 (Cyan) and P2 (Rose)!
    drawTrail(players[0].chain, '#38bdf8', 0.9, 9);
    drawTrail(players[1].chain, '#f472b6', 0.9, 9);

    // Bottom Live Word Preview Strip under the Dice Tray!
    const stripY = b.y + b.size + 10;
    const p1Word = chainToWord(players[0].chain);
    const p2Word = chainToWord(players[1].chain);
    const showDualPreview = twoPads() || p2Word.length > 0 || players[1].statusT > 0;

    if (showDualPreview) {
      drawPreviewPill(b.x, stripY, b.size / 2 - 5, 34, players[0], p1Word, '👑 P1');
      drawPreviewPill(b.x + b.size / 2 + 5, stripY, b.size / 2 - 5, 34, players[1], p2Word, '🎀 P2');
    } else {
      drawPreviewPill(b.x, stripY, b.size, 34, players[0], p1Word, `👑 ${p1Short}`);
    }
  }

  function drawPreviewPill(x, y, w, h, pl, word, tag) {
    ctx.save();
    const isValidNow = word.length >= 3 && (solutions.has(word) || isValidBoggleWord(word, lang)) && !blueFound.has(word);
    ctx.fillStyle = isValidNow ? 'rgba(16, 185, 129, 0.25)' : 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = isValidNow ? '#34d399' : pl.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 10);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (word.length > 0) {
      const pts = isValidNow ? ` (+${scoreBoggleWord(word)})` : '';
      ctx.fillStyle = isValidNow ? '#86efac' : '#ffffff';
      ctx.font = '900 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`${tag}: ${word}${pts}`, x + w / 2, y + h / 2 + 0.5);
    } else if (pl.statusT > 0 && pl.statusText) {
      ctx.fillStyle = pl.statusColor || '#fde68a';
      ctx.font = '800 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(pl.statusText, x + w / 2, y + h / 2 + 0.5);
    } else {
      ctx.fillStyle = '#94a3b8';
      ctx.font = '700 11.5px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`${tag} · Trace letters or type!`, x + w / 2, y + h / 2 + 0.5);
    }
    ctx.restore();
  }

  function drawTopMatchBar() {
    // Tug-of-War Score Bar + Match Timer across top!
    const total = Math.max(1, blueScore + redScore);
    const blueRatio = blueScore === redScore ? 0.5 : clamp(blueScore / total, 0.08, 0.92);

    ctx.save();
    const barX = 290;
    const barW = W - 580;
    const barY = 18;
    const barH = 34;

    ctx.fillStyle = 'rgba(15, 10, 32, 0.88)';
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, barH, 17);
    ctx.fill();
    ctx.stroke();

    // Inner fill bar
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(barX + 3, barY + 3, barW - 6, barH - 6, 14);
    ctx.clip();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.fillRect(barX + 3, barY + 3, (barW - 6) * blueRatio, barH - 6);
    ctx.fillStyle = 'rgba(244, 63, 94, 0.35)';
    ctx.fillRect(barX + 3 + (barW - 6) * blueRatio, barY + 3, (barW - 6) * (1 - blueRatio), barH - 6);
    ctx.restore();

    // Timer Pill in Center
    const mins = Math.floor(Math.max(0, timeLeft) / 60);
    const secs = Math.floor(Math.max(0, timeLeft) % 60);
    const clockStr = suddenDeath
      ? '⚡ SUDDEN DEATH'
      : `${mins}:${String(secs).padStart(2, '0')}`;
    ctx.fillStyle = suddenDeath || timeLeft <= 15 ? '#fda4af' : '#fef08a';
    ctx.font = '900 17px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`⏱️ ${clockStr}`, W / 2, barY + barH / 2 + 0.5);

    // Team Sync Badge on Left, Board Count on Right
    ctx.fillStyle = '#bae6fd';
    ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`💙 ${blueScore}  ${teamSyncCount > 0 ? `· 🤝${teamSyncCount} Sync` : ''}`, barX + 14, barY + barH / 2 + 0.5);

    ctx.fillStyle = '#fecdd3';
    ctx.textAlign = 'right';
    ctx.fillText(`${redScore} 😈`, barX + barW - 14, barY + barH / 2 + 0.5);
    ctx.restore();
  }

  let rafId = null;
  let lastTs = performance.now();

  function frame(ts) {
    if (!canvas || !canvas.isConnected) {
      cleanupBoggle2v2();
      return;
    }
    const dt = safeFrameDt(ts, lastTs);
    lastTs = ts;
    animT += dt;

    if (!paused && !finished) {
      pollDualControllerExtras(dt);

      // Update countdown clock
      if (!suddenDeath) {
        timeLeft -= dt;
        if (timeLeft <= 15 && !lowTimeAlerted) {
          lowTimeAlerted = true;
          boggleHype.tactical('match_low_time', { cooldownMs: 25000 });
        }
        if (timeLeft <= 0) {
          timeLeft = 0;
          if (blueScore === redScore) {
            suddenDeath = true;
            audio.playSpark();
            callouts.push({ text: '⚡ SUDDEN DEATH — NEXT WORD WINS!', color: '#fb7185', life: 2.2, maxLife: 2.2 });
          } else {
            finishMatch(blueScore > redScore);
          }
        }
      }

      // Smart AI Partner (solo mode only!)
      allyAiTimer -= dt;
      if (allyAiTimer <= 0) {
        runAllyAiWord();
        allyAiTimer = clamp(5.8 - aiProf.skill * 2.2, 2.8, 6.2) + Math.random() * 2.2;
      }

      // MMR-Scaled Rival 2v2 Team!
      rivalAiTimer -= dt;
      if (rivalAiTimer <= 0) {
        runRivalAiWord();
        rivalAiTimer = clamp(5.2 - diff.enemySpeedMult * 1.45, 1.9, 5.6) + Math.random() * 2.1;
      }
    }

    // Decay transient visual effects
    players.forEach((p) => { if (p.statusT > 0) p.statusT = Math.max(0, p.statusT - dt); });
    flashPaths = flashPaths.filter((fp) => { fp.ttl -= dt; return fp.ttl > 0; });
    pops = pops.filter((p) => { p.y -= dt * 36; p.life -= dt; return p.life > 0; });
    rings = rings.filter((r) => { r.life -= dt; return r.life > 0; });
    callouts = callouts.filter((c) => { c.life -= dt; return c.life > 0; });
    particles = particles.filter((pt) => {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 180 * dt;
      pt.life -= dt;
      return pt.life > 0;
    });

    // Draw Background
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#1a0c30');
    bg.addColorStop(0.5, '#120824');
    bg.addColorStop(1, '#1e0b2a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    drawSakuraPetals(ctx, W, H, animT, 14);
    drawFairyLightGarland(ctx, 24, W - 24, 10, animT, 16);

    // Draw Panels & Dice Board
    drawTopMatchBar();
    drawWordPanel(16, 68, 258, 456, {
      title: `💙 ${p1Short} & ${p2Short}`,
      score: blueScore,
      teamColor: '#7dd3fc',
      borderColor: 'rgba(56, 189, 248, 0.55)',
      log: blueWordLog,
      isBlue: true
    });
    drawBoard();
    drawWordPanel(W - 274, 68, 258, 456, {
      title: `😈 ${rivalTeamLabel}`,
      score: redScore,
      teamColor: '#fda4af',
      borderColor: 'rgba(244, 63, 94, 0.55)',
      log: redWordLog,
      isBlue: false
    });

    // Rings, Sparkles, Score Pops & Big Callouts!
    rings.forEach((r) => {
      const prog = 1 - r.life / r.maxLife;
      drawShockwaveRing(ctx, r.x, r.y, r.r + (r.maxR - r.r) * prog, r.color, 1 - prog);
    });
    particles.forEach((pt) => {
      ctx.save();
      ctx.globalAlpha = clamp(pt.life / pt.maxLife, 0, 1);
      drawSparkleStar(ctx, pt.x, pt.y, pt.r, pt.color);
      ctx.restore();
    });
    pops.forEach((p) => {
      drawFloatingScorePop(ctx, p.text, p.x, p.y, p.color, clamp(p.life / p.maxLife, 0, 1), 16);
    });
    // Render big callouts safely over the LEFT Blue score header (NEVER over the center letterboard dice!)
    callouts.forEach((c, idx) => {
      drawOutlinedCallout(ctx, c.text, 145, 96 + idx * 28, c.color, 17, 1, clamp(c.life / c.maxLife, 0, 1));
    });

    if (paused && !finished) {
      drawCanvasOverlayMessage(ctx, W, H, {
        title: '⏸️ BOGGLE PAUSED',
        subtitle: 'Press [Start] or [P] to resume!',
        accent: '#f0b85b'
      });
    }
    if (finished) {
      const won = blueScore >= redScore;
      const missedGems = sortedSolutionList.filter((w) => !blueFound.has(w)).slice(0, 4);
      drawCanvasOverlayMessage(ctx, W, H, {
        title: won ? `🏆 BLUE TEAM WINS ${blueScore}–${redScore}!` : `😈 RIVALS WIN ${redScore}–${blueScore}`,
        subtitle: missedGems.length ? `💎 Top Missed Gems: ${missedGems.join(' · ')}` : 'Calculating MMR & rewards...',
        accent: won ? '#38d399' : '#fb7185'
      });
    }

    rafId = requestAnimationFrame(frame);
  }
  rafId = requestAnimationFrame(frame);

  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'arcade_boggle_2v2',
    gameTitle: '2v2 Velvet Boggle Blitz',
    onPauseToggle: () => { paused = !paused; return paused; },
    onRestart: () => resetBoard({ newSize: boardSize, newLang: lang })
  });

  activeBoggleCleanup = () => {
    finished = true;
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.remove('boggle-active');
    }
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    window.removeEventListener('keydown', onKeyDown);
    container.removeEventListener('click', onBtnClick);
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('pointercancel', onPointerUp);
    gamepad.setMinigameHandler(null);
    try { unsubRemoteP2(); } catch {}
    try { boggleHype.destroy(); } catch {}
    try { unbindQol(); } catch {}
  };
}
