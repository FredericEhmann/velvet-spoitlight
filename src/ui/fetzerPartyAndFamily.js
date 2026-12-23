// Velvet & Spotlight — 🏛️🃏 8 STANDALONE FETZER PARTY / CARDS / CHESS / WORD GAMES & 🏠👶💞 FAMILY HOME SIM!
// Standalone Games:
//   1. 🏛️⚡ Olymp Gods & 2v2 Class Card Duel (+ Creature Crush!) — mountOlympCardsGame
//   2. ❌😈 Tic-Tac-NO! Chaos Sabotage Edition (1P AI or 2P Couch!) — mountTicTacNoGame
//   3. ♟️🔥 Battle Royale Chess Blitz (8×8 Shrinking Lava Storm & 4-Piece Squad!) — mountChessBrGame
//   4. 📹#️⃣ Guess the Viral Hashtag (18+ Clips, Streak Multiplier & 50:50!) — mountHashtagQuizGame
//   5. 🎤🔥 Rhyme Royale & Freestyle Lyric Lab (60s Rapid Battle + Smart Finder!) — mountRhymeRoyaleGame
//   6. 📖🗣️ Words-With-AI Read-Aloud Story Theater (6 Genres, Branching Twists & TTS!) — mountStoryTtsGame
//   7. 📓💖 Cozy Couple Journal & Memory Book (Mood Stickers, Prompts & Pins!) — mountCoupleJournalGame
//   8. 💘🤖 Real Star or AI Bot? (Turing Dating Show with Live Interrogation!) — mountMixedDatingGame
//   9. 🏠👶💞 Cozy Family Home Life Sim — mountFamilyHomePhotoSim

import { CHARACTERS } from '../data/characters.js';
import { audio } from '../engine/audio.js';
import { gamepad } from '../engine/gamepad.js';
import { bindMgQolToolbar } from '../engine/minigameAssists.js';
import { voice } from '../engine/voice.js';
import { burstGoldConfetti, screenAuraFlash } from './juice.js';
import { gradeFromScore } from './minigames.js';
import { drawCuteFace, drawCuteHeart, drawFairyLightGarland, drawOutlinedCallout } from './kawaiiArcadeArt.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const JOURNAL_KEY = 'velvet_couple_journal_v1';
const STORY_BOOK_KEY = 'velvet_story_theater_v1';
const FAMILY_HOME_KEY = 'velvet_family_home_v1';

let activeFamilyCleanup = null;
export function cleanupFetzerPartyAndFamily() {
  gamepad.setMinigameHandler(null);
  if (typeof activeFamilyCleanup === 'function') {
    try { activeFamilyCleanup(); } catch {}
    activeFamilyCleanup = null;
  }
}

// =========================================================================
// 1. 🏛️⚡ OLYMP GODS & 2v2 CLASS CARD DUEL (+ CREATURE CRUSH!)
//    Full 3-Boss Olympus Ladder · 4⚡ Mana/Turn · Cycling Hand · Ally Auto-Assist · Combos!
// =========================================================================
export function mountOlympCardsGame(container, opts = {}) {
  const { charDef, p1Name = 'Freder', p2Name = 'GraxDRE', onComplete } = opts;
  cleanupFetzerPartyAndFamily();
  const partnerName = p2Name && p2Name !== p1Name ? p2Name : (charDef?.name || 'GraxDRE').split(' ')[0];

  const CARD_POOL = [
    { id: 'zeus_bolt', name: 'Zeus Chain Bolt', icon: '⚡', cls: 'Olympus', cost: 2, dmg: 26, shield: 0, heal: 0, burn: 6, col: '#facc15', desc: '26 DMG + 6 Lightning Burn!' },
    { id: 'athena_aegis', name: 'Athena Aegis', icon: '🛡️', cls: 'Guardian', cost: 1, dmg: 8, shield: 22, heal: 0, col: '#60a5fa', desc: '8 DMG + 22 Party Shield!' },
    { id: 'iloilo_grace', name: 'Iloilo Nurse Grace', icon: '🩺', cls: 'Healer', cost: 1, dmg: 6, shield: 10, heal: 22, col: '#34d399', desc: '+22 HP, +10 Shield & 6 DMG!' },
    { id: 'poseidon_wave', name: 'Poseidon Tidal Surge', icon: '🔱', cls: 'Olympus', cost: 2, dmg: 22, shield: 12, heal: 0, stun: 1, col: '#38bdf8', desc: '22 DMG, +12 Shield & Weakens Boss!' },
    { id: 'creature_crush', name: 'Creature Crush Slam', icon: '🐉', cls: 'Beast', cost: 2, dmg: 34, shield: 0, heal: 0, col: '#fb7185', desc: 'MEGA 34 DMG Titan Slam!' },
    { id: 'apollo_choir', name: 'Apollo Gospel Choir', icon: '🎶', cls: 'Healer', cost: 1, dmg: 12, shield: 12, heal: 14, draw: 1, col: '#f472b6', desc: '12 DMG, +12 Shield, +14 HP, Draw 1!' },
    { id: 'hermes_dash', name: 'Hermes Double Dash', icon: '🪽', cls: 'Rogue', cost: 0, dmg: 12, shield: 6, heal: 0, draw: 1, mana: 1, col: '#a78bfa', desc: 'FREE! 12 DMG, +1⚡ Mana & Draw 1!' },
    { id: 'artemis_snipe', name: 'Artemis Lunar Crit', icon: '🏹', cls: 'Rogue', cost: 1, dmg: 21, shield: 0, heal: 0, critBonus: 14, col: '#c084fc', desc: '21 DMG (+14 BONUS if Combo ≥2!)' },
    { id: 'hydra_chomp', name: 'Mini-Hydra Crush', icon: '🐲', cls: 'Beast', cost: 1, dmg: 18, shield: 8, heal: 0, burn: 5, col: '#fb923c', desc: '18 DMG + 8 Shield + 5 Burn!' },
    { id: 'olympus_nova', name: 'Duo Olympic Nova', icon: '🌟', cls: 'Olympus', cost: 3, dmg: 46, shield: 18, heal: 10, col: '#fde047', desc: 'ULTIMATE 46 DMG + 18 Shield + 10 HP!' }
  ];

  const BOSSES = [
    { name: 'Cerberus Gatekeeper', icon: '🐕‍🦺🔥', maxHp: 120, atk: 18, special: 'Triple Bite (24 DMG)', col: '#fb923c' },
    { name: 'Ares Warlord', icon: '⚔️😈', maxHp: 165, atk: 24, special: 'War Cry Slash (32 DMG)', col: '#fb7185' },
    { name: 'Hades Underworld King', icon: '💀👑', maxHp: 220, atk: 28, special: 'Styx Hellfire (38 DMG)', col: '#c084fc' }
  ];

  let bossIdx = 0;
  let partyHp = 120;
  const partyMaxHp = 120;
  let partyShield = 0;
  let mana = 4;
  const maxMana = 4;
  let bossHp = BOSSES[0].maxHp;
  let bossBurn = 0;
  let bossWeak = 0;
  let turnNum = 1;
  let comboCount = 0;
  let lastCls = '';
  let totalScore = 0;
  let finished = false;
  let focusIdx = 0;
  let logMsg = `⚔️ Stage 1/3: ${BOSSES[0].name} approaches! Play matching classes for ⚡ OLYMPIC SURGE (+10 bonus DMG)!`;

  const drawCards = (n) => {
    const out = [];
    for (let i = 0; i < n; i++) {
      out.push({ ...CARD_POOL[Math.floor(Math.random() * CARD_POOL.length)], uid: Math.random().toString(36).slice(2) });
    }
    return out;
  };
  let hand = drawCards(5);

  const getBossIntent = () => {
    const boss = BOSSES[bossIdx];
    const isSpec = turnNum % 3 === 0;
    const raw = isSpec ? boss.atk + 10 : boss.atk;
    const dmg = bossWeak > 0 ? Math.max(8, Math.round(raw * 0.65)) : raw;
    return { dmg, label: isSpec ? `🔥 ${boss.special} (${dmg} DMG!)` : `⚔️ Strikes for ${dmg} DMG` };
  };

  function playCard(idx) {
    if (finished || idx < 0 || idx >= hand.length) return;
    const c = hand[idx];
    if (mana < c.cost) {
      logMsg = `⚡ Need ${c.cost} Mana for ${c.name}! Press [End Turn] to recharge & trigger ${partnerName}'s Assist!`;
      audio.playWarning();
      render();
      return;
    }
    mana -= c.cost;
    hand.splice(idx, 1);
    comboCount += 1;
    const classSynergy = lastCls && lastCls === c.cls;
    lastCls = c.cls;

    let dealt = c.dmg || 0;
    if (c.critBonus && comboCount >= 2) dealt += c.critBonus;
    if (classSynergy) dealt += 10;
    bossHp = Math.max(0, bossHp - dealt);
    if (c.shield) partyShield += c.shield;
    if (c.heal) partyHp = Math.min(partyMaxHp, partyHp + c.heal);
    if (c.burn) bossBurn += c.burn;
    if (c.stun) bossWeak += c.stun;
    if (c.mana) mana += c.mana;
    if (c.draw) hand.push(...drawCards(c.draw));
    totalScore += dealt * 5 + (c.shield || 0) * 3 + (classSynergy ? 60 : 0);

    logMsg = `${c.icon} Played ${c.name}! ${dealt ? `⚔️ ${dealt} DMG` : ''}${classSynergy ? ' (⚡ CLASS SURGE +10!)' : ''}${c.shield ? ` · 🛡️ +${c.shield}` : ''}${c.heal ? ` · 💖 +${c.heal}` : ''}`;
    audio.playSpark();

    if (bossHp <= 0) {
      totalScore += 300;
      burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 22);
      if (bossIdx < BOSSES.length - 1) {
        bossIdx += 1;
        bossHp = BOSSES[bossIdx].maxHp;
        bossBurn = 0;
        bossWeak = 0;
        partyHp = Math.min(partyMaxHp, partyHp + 30);
        partyShield = 12;
        mana = maxMana;
        comboCount = 0;
        lastCls = '';
        hand = drawCards(5);
        logMsg = `🏆 BOSS DEFEATED! (+30 HP!) Next up: Stage ${bossIdx + 1}/3 — ${BOSSES[bossIdx].icon} ${BOSSES[bossIdx].name}!`;
        audio.playSuccess();
      } else {
        finished = true;
        audio.playSuccess();
        screenAuraFlash('gold');
        logMsg = `👑 OLYMPUS CONQUERED! You & ${partnerName} defeated Cerberus, Ares & Hades!`;
      }
    }
    focusIdx = Math.min(focusIdx, Math.max(0, hand.length - 1));
    render();
  }

  function endTurn() {
    if (finished) return;
    const boss = BOSSES[bossIdx];
    // Ally Co-Op Auto-Assist Card!
    const allyCard = CARD_POOL[Math.floor(Math.random() * 6)];
    const allyDmg = Math.max(10, Math.round((allyCard.dmg || 10) * 0.7));
    const allyBlk = allyCard.shield ? Math.round(allyCard.shield * 0.6) : 8;
    bossHp = Math.max(0, bossHp - allyDmg - bossBurn);
    partyShield += allyBlk;
    const burnNote = bossBurn > 0 ? ` + 🔥 ${bossBurn} Burn` : '';
    bossBurn = Math.max(0, bossBurn - 2);

    if (bossHp <= 0) {
      totalScore += 300;
      burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 22);
      if (bossIdx < BOSSES.length - 1) {
        bossIdx += 1;
        bossHp = BOSSES[bossIdx].maxHp;
        bossBurn = 0;
        bossWeak = 0;
        partyHp = Math.min(partyMaxHp, partyHp + 30);
        partyShield = 12;
        mana = maxMana;
        comboCount = 0;
        lastCls = '';
        hand = drawCards(5);
        logMsg = `🤝 ${partnerName}'s ${allyCard.icon} finished the boss! Stage ${bossIdx + 1}/3: ${BOSSES[bossIdx].name}!`;
        audio.playSuccess();
        render();
        return;
      } else {
        finished = true;
        audio.playSuccess();
        logMsg = `👑 VICTORY! ${partnerName}'s ${allyCard.name} landed the final blow on Hades!`;
        render();
        return;
      }
    }

    // Boss attacks!
    const intent = getBossIntent();
    const blocked = Math.min(partyShield, intent.dmg);
    const taken = Math.max(0, intent.dmg - blocked);
    partyShield = Math.max(0, partyShield - blocked);
    partyHp = Math.max(0, partyHp - taken);
    bossWeak = Math.max(0, bossWeak - 1);
    turnNum += 1;
    mana = maxMana;
    comboCount = 0;
    lastCls = '';
    partyShield = Math.floor(partyShield * 0.5); // Half unused shield carries over!
    hand = drawCards(5);

    if (partyHp <= 0) {
      finished = true;
      audio.playWarning();
      logMsg = `💔 ${boss.name} overwhelmed the duo on Stage ${bossIdx + 1}/3 — Hit Restart to crush them!`;
    } else {
      logMsg = `🤝 ${partnerName} used ${allyCard.icon} (${allyDmg} DMG${burnNote}, +${allyBlk}🛡️)! ${boss.icon} dealt ${taken} HP (${blocked} blocked)!`;
      audio.playClick();
    }
    focusIdx = 0;
    render();
  }

  let unbindQol = null;
  function render() {
    const boss = BOSSES[bossIdx];
    const intent = getBossIntent();
    const bossPct = Math.round((bossHp / boss.maxHp) * 100);
    const partyPct = Math.round((partyHp / partyMaxHp) * 100);

    container.innerHTML = `
      <div class="modal-card mg-card" style="animation:none;max-width:1060px;border-color:rgba(250,204,21,0.75);background:linear-gradient(155deg, rgba(28,16,46,0.99), rgba(10,7,22,0.99));">
        <div class="between" style="margin-bottom:8px;gap:8px;flex-wrap:wrap;">
          <div>
            <span class="tag tag-gold">🏛️⚡ OLYMP GODS &amp; 2v2 CLASS CARD DUEL · STAGE ${bossIdx + 1}/3</span>
            <h2 style="margin:2px 0 0;">${esc(p1Name)} &amp; ${esc(partnerName)} vs. ${boss.icon} ${esc(boss.name)}</h2>
          </div>
          <div class="row" style="gap:6px;">
            <span class="tag tag-emerald">🏆 Score: ${totalScore}</span>
            <button class="btn btn-gold btn-xs" id="oly-collect">✓ Finish &amp; Rewards</button>
            <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
          </div>
        </div>

        <div class="grid-2" style="gap:10px;margin-bottom:10px;">
          <div class="mini-card" style="padding:10px 14px;border-color:rgba(52,211,153,0.65);background:rgba(12,34,28,0.68);">
            <div class="between" style="margin-bottom:5px;">
              <strong>💖 Duo Party (${esc(p1Name)} + ${esc(partnerName)})</strong>
              <span style="color:#9cf5d2;font-weight:900;">${partyHp}/${partyMaxHp} HP · 🛡️ ${partyShield}</span>
            </div>
            <div style="height:10px;border-radius:99px;background:rgba(0,0,0,0.5);overflow:hidden;">
              <div style="height:100%;width:${partyPct}%;background:linear-gradient(90deg,#10b981,#34d399);transition:width 0.25s;"></div>
            </div>
            <div class="row" style="gap:8px;margin-top:7px;font-size:0.78rem;">
              <span class="tag tag-gold">⚡ Mana: ${mana} / ${maxMana}</span>
              <span class="tag tag-violet">🔥 Combo: ×${comboCount}</span>
              ${lastCls ? `<span class="tag tag-emerald">Next ${lastCls} = +10 Surge!</span>` : ''}
            </div>
          </div>

          <div class="mini-card" style="padding:10px 14px;border-color:${boss.col};background:rgba(46,12,24,0.68);">
            <div class="between" style="margin-bottom:5px;">
              <strong>${boss.icon} ${esc(boss.name)}</strong>
              <span style="color:#fda4af;font-weight:900;">${bossHp}/${boss.maxHp} HP ${bossBurn ? `· 🔥${bossBurn}` : ''}</span>
            </div>
            <div style="height:10px;border-radius:99px;background:rgba(0,0,0,0.5);overflow:hidden;">
              <div style="height:100%;width:${bossPct}%;background:linear-gradient(90deg,#e11d48,${boss.col});transition:width 0.25s;"></div>
            </div>
            <div style="margin-top:7px;font-size:0.78rem;color:#fef08a;font-weight:700;">Next Intent: ${esc(intent.label)}</div>
          </div>
        </div>

        <div class="mini-card" style="padding:9px 13px;margin-bottom:10px;color:#fff6cc;font-weight:700;font-size:0.86rem;border-color:rgba(250,204,21,0.45);">
          ${esc(logMsg)}
        </div>

        ${
          finished
            ? `<div style="text-align:center;padding:18px;">
                <button id="oly-rematch" class="btn btn-gold" style="padding:10px 24px;font-weight:900;">🔄 Play Olympus Ladder Again</button>
                <button id="oly-win-done" class="btn btn-primary" style="padding:10px 24px;font-weight:900;margin-left:8px;">🏆 Claim Trophy &amp; Rewards</button>
              </div>`
            : `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:9px;margin-bottom:10px;">
                ${hand
                  .map((c, i) => {
                    const ok = mana >= c.cost;
                    const focused = i === focusIdx;
                    const surge = lastCls && lastCls === c.cls;
                    return `
                      <button type="button" data-oly-card="${i}" style="text-align:left;padding:10px;border-radius:12px;cursor:pointer;border:2px solid ${focused ? '#fde047' : c.col};background:${ok ? 'linear-gradient(160deg, rgba(36,20,56,0.96), rgba(16,10,30,0.98))' : 'rgba(20,14,28,0.55)'};opacity:${ok ? 1 : 0.55};color:#fff;transform:${focused ? 'translateY(-3px)' : 'none'};box-shadow:${focused ? '0 0 18px rgba(250,204,21,0.55)' : 'none'};">
                        <div class="between" style="margin-bottom:4px;">
                          <span style="display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;background:${c.cost === 0 ? '#10b981' : ok ? '#2563eb' : '#991b1b'};font-weight:900;font-size:0.85rem;">${c.cost}⚡</span>
                          <span class="tag" style="font-size:0.62rem;border-color:${c.col};color:${c.col};">${c.cls}${surge ? ' ★' : ''}</span>
                        </div>
                        <div style="font-size:1.7rem;text-align:center;margin:4px 0;">${c.icon}</div>
                        <div style="font-weight:900;font-size:0.84rem;color:#fff8dc;text-align:center;">${esc(c.name)}</div>
                        <div style="font-size:0.72rem;color:#e2e8f0;text-align:center;margin-top:4px;line-height:1.25;">${esc(c.desc)}</div>
                      </button>`;
                  })
                  .join('')}
              </div>
              <div class="between" style="gap:8px;flex-wrap:wrap;">
                <span class="dim" style="font-size:0.74rem;">🎮 Xbox: D-Pad Pick Card · [A] Play · [X] End Turn (+${esc(partnerName)} Assist!)</span>
                <button type="button" id="oly-end-turn" class="btn btn-gold" style="padding:9px 22px;font-weight:900;">⏭️ End Turn &amp; ${esc(partnerName)} Assist [X]</button>
              </div>`
        }
      </div>
    `;

    container.querySelectorAll('[data-oly-card]').forEach((b) =>
      b.addEventListener('click', () => playCard(Number(b.getAttribute('data-oly-card'))))
    );
    document.getElementById('oly-end-turn')?.addEventListener('click', endTurn);
    document.getElementById('oly-rematch')?.addEventListener('click', () => mountOlympCardsGame(container, opts));
    const doneFn = () => {
      const won = partyHp > 0 && (finished || totalScore >= 200);
      const pct = Math.min(100, Math.max(55, Math.round(58 + totalScore / 26)));
      cleanupFetzerPartyAndFamily();
      onComplete?.({ pct, grade: gradeFromScore(pct), won, streak: bossIdx + 1, coopBonus: true, outcomeSummary: `Olympus Card Duel Score: ${totalScore} (Stage ${bossIdx + 1}/3)` });
    };
    document.getElementById('oly-collect')?.addEventListener('click', doneFn);
    document.getElementById('oly-win-done')?.addEventListener('click', doneFn);

    if (unbindQol) unbindQol();
    unbindQol = bindMgQolToolbar(container, {
      gameId: 'fetzer_olymp_cards',
      gameTitle: 'Olymp Gods & 2v2 Class Cards',
      charId: charDef?.id || '',
      onRestart: () => mountOlympCardsGame(container, opts)
    });
  }

  render();
  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (btn === 'PAUSE') { container.querySelector('[data-xbox-menu-open]')?.click(); return; }
      if (finished) {
        if (btn === 'A') document.getElementById('oly-rematch')?.click();
        return;
      }
      if (btn === 'RIGHT' && hand.length) { focusIdx = (focusIdx + 1) % hand.length; audio.playClick(); render(); }
      else if (btn === 'LEFT' && hand.length) { focusIdx = (focusIdx - 1 + hand.length) % hand.length; audio.playClick(); render(); }
      else if (btn === 'A') playCard(focusIdx);
      else if (btn === 'X' || btn === 'Y') endTurn();
    },
    { dasMs: 180, arrMs: 110 }
  );
  activeFamilyCleanup = () => { if (unbindQol) unbindQol(); };
}

// =========================================================================
// 2. ❌😈 TIC-TAC-NO! — CHAOS SABOTAGE EDITION (1P AI OR 2P COUCH + POWER CARDS!)
// =========================================================================
export function mountTicTacNoGame(container, opts = {}) {
  const { charDef, p1Name = 'P1', p2Name = 'P2', onComplete } = opts;
  cleanupFetzerPartyAndFamily();

  const WIN_LINES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];

  let vs2P = false;
  let board = Array(9).fill('');
  let locked = Array(9).fill(false);
  let turn = 'X';
  let xWins = 0;
  let oWins = 0;
  let roundNum = 1;
  let winLine = null;
  let roundOver = false;
  let cursor = 4;
  let activePower = null; // 'nuke' | 'lock' | 'swap' | null
  let swapFirst = -1;
  let powers = { X: { nuke: 1, lock: 1, swap: 1 }, O: { nuke: 1, lock: 1, swap: 1 } };
  let chaosName = '🌀 Ready for Round 1!';
  let msg = 'Place X or use a 1-use Sabotage Power (💣 Nuke / 🔒 Lock / 🔄 Swap) before Chaos strikes!';

  function checkWinner(b) {
    for (const line of WIN_LINES) {
      const [a, c, d] = line;
      if (b[a] && b[a] === b[c] && b[a] === b[d]) return { winner: b[a], line };
    }
    if (b.every(Boolean)) return { winner: 'DRAW', line: null };
    return null;
  }

  function triggerChaosTwist() {
    const roll = Math.random();
    if (roll < 0.28) {
      // Gravity drop! Unlocked pieces slide down!
      let moved = false;
      for (let col = 0; col < 3; col++) {
        for (let r = 1; r >= 0; r--) {
          const i = r * 3 + col;
          const below = (r + 1) * 3 + col;
          if (board[i] && !locked[i] && !board[below]) {
            board[below] = board[i];
            board[i] = '';
            moved = true;
          }
        }
      }
      chaosName = moved ? '🧲 GRAVITY DROP!' : '✨ Gravity missed!';
      if (moved) msg = '🧲 TIC-TAC-NO! Gravity dropped unlocked tiles downward!';
    } else if (roll < 0.56) {
      // Swap two unlocked filled tiles!
      const cands = board.map((v, i) => (v && !locked[i] ? i : -1)).filter((i) => i >= 0);
      if (cands.length >= 2) {
        const i1 = cands[Math.floor(Math.random() * cands.length)];
        const rest = cands.filter((i) => i !== i1);
        const i2 = rest[Math.floor(Math.random() * rest.length)];
        [board[i1], board[i2]] = [board[i2], board[i1]];
        chaosName = '🎭 MISCHIEVOUS SWAP!';
        msg = '🎭 TIC-TAC-NO! Two unlocked tiles swapped places!';
      } else {
        chaosName = '✨ Calm Turn';
      }
    } else if (roll < 0.76) {
      // Rotate outer ring clockwise by 1 step (unlocked tiles only)!
      const ring = [0, 1, 2, 5, 8, 7, 6, 3];
      if (ring.every((idx) => !locked[idx])) {
        const vals = ring.map((idx) => board[idx]);
        for (let k = 0; k < ring.length; k++) {
          board[ring[(k + 1) % ring.length]] = vals[k];
        }
        chaosName = '🌀 RING SPIN!';
        msg = '🌀 TIC-TAC-NO! The outer ring rotated clockwise 1 step!';
      } else {
        chaosName = '🔒 Lock blocked Ring Spin!';
      }
    } else {
      chaosName = '✨ Clean Move (No Sabotage!)';
    }
  }

  function resolveRoundCheck() {
    const res = checkWinner(board);
    if (!res) return false;
    roundOver = true;
    winLine = res.line;
    if (res.winner === 'X') {
      xWins += 1;
      msg = `🏆 ${p1Name} (X) WINS ROUND ${roundNum}!`;
      audio.playSuccess();
      burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 22);
    } else if (res.winner === 'O') {
      oWins += 1;
      msg = `😈 ${vs2P ? p2Name : 'Chaos AI'} (O) STEALS ROUND ${roundNum}!`;
      audio.playWarning();
    } else {
      msg = `🤝 CHAOS DRAW on Round ${roundNum}!`;
      audio.playSpark();
    }
    return true;
  }

  function aiTakeTurn() {
    const open = board.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
    if (!open.length) return;
    // Smart AI: win if possible, block X if needed, else center/corner
    let pick = -1;
    for (const i of open) {
      const copy = board.slice(); copy[i] = 'O';
      if (checkWinner(copy)?.winner === 'O') { pick = i; break; }
    }
    if (pick < 0) {
      for (const i of open) {
        const copy = board.slice(); copy[i] = 'X';
        if (checkWinner(copy)?.winner === 'X') { pick = i; break; }
      }
    }
    if (pick < 0) pick = open.includes(4) ? 4 : open[Math.floor(Math.random() * open.length)];
    board[pick] = 'O';
    if (!resolveRoundCheck()) {
      triggerChaosTwist();
      resolveRoundCheck();
    }
    turn = 'X';
  }

  function clickCell(idx) {
    cursor = idx;
    if (roundOver) { nextRound(); return; }
    const pwr = powers[turn];

    if (activePower === 'nuke') {
      if (board[idx] && board[idx] !== turn && !locked[idx]) {
        board[idx] = '';
        pwr.nuke -= 1;
        activePower = null;
        msg = `💣 BOOM! ${turn} nuked enemy tile #${idx + 1}! Now place your mark!`;
        audio.playArcadeFoley('bomb_boom');
        render();
        return;
      }
      msg = '💣 Pick an UNLOCKED opponent tile to nuke!';
      audio.playWarning();
      render();
      return;
    }
    if (activePower === 'lock') {
      if (board[idx] === turn && !locked[idx]) {
        locked[idx] = true;
        pwr.lock -= 1;
        activePower = null;
        msg = `🔒 LOCKED! Tile #${idx + 1} is now immune to Chaos & Nukes!`;
        audio.playSpark();
        render();
        return;
      }
      msg = `🔒 Pick one of your own ${turn} tiles to lock!`;
      audio.playWarning();
      render();
      return;
    }
    if (activePower === 'swap') {
      if (!board[idx] || locked[idx]) {
        msg = '🔄 Pick two unlocked placed tiles to swap!';
        audio.playWarning();
        render();
        return;
      }
      if (swapFirst < 0) {
        swapFirst = idx;
        msg = `🔄 Tile #${idx + 1} selected — now pick the 2nd tile to swap with!`;
        audio.playClick();
        render();
        return;
      }
      if (swapFirst !== idx) {
        [board[swapFirst], board[idx]] = [board[idx], board[swapFirst]];
        pwr.swap -= 1;
        swapFirst = -1;
        activePower = null;
        msg = '🔄 SWAPPED! Outsmarted the grid!';
        audio.playSpark();
        resolveRoundCheck();
        render();
        return;
      }
      return;
    }

    if (board[idx]) return;
    board[idx] = turn;
    audio.playClick();
    if (resolveRoundCheck()) { render(); return; }

    if (vs2P) {
      triggerChaosTwist();
      if (!resolveRoundCheck()) {
        turn = turn === 'X' ? 'O' : 'X';
      }
    } else {
      turn = 'O';
      aiTakeTurn();
    }
    render();
  }

  function nextRound() {
    roundNum += 1;
    board = Array(9).fill('');
    locked = Array(9).fill(false);
    winLine = null;
    roundOver = false;
    activePower = null;
    swapFirst = -1;
    turn = 'X';
    powers = { X: { nuke: 1, lock: 1, swap: 1 }, O: { nuke: 1, lock: 1, swap: 1 } };
    chaosName = `🌀 Round ${roundNum} Fresh Chaos!`;
    msg = 'Fresh board & refilled Sabotage Powers — Go!';
    audio.playSpark();
    render();
  }

  let unbindQol = null;
  function render() {
    const curPwr = powers[turn];
    container.innerHTML = `
      <div class="modal-card mg-card" style="animation:none;max-width:860px;border-color:rgba(255,126,182,0.75);background:linear-gradient(155deg, rgba(42,14,44,0.99), rgba(14,8,24,0.99));">
        <div class="between" style="margin-bottom:8px;gap:8px;flex-wrap:wrap;">
          <div>
            <span class="tag tag-crimson">❌😈 TIC-TAC-NO! · CHAOS SABOTAGE EDITION</span>
            <h2 style="margin:2px 0 0;">Round ${roundNum} · ${vs2P ? `${esc(p1Name)} (X) vs ${esc(p2Name)} (O)` : `${esc(p1Name)} (X) vs Chaos AI (O)`}</h2>
          </div>
          <div class="row" style="gap:6px;">
            <button type="button" id="ttt-mode-btn" class="btn btn-primary btn-xs">${vs2P ? '👥 2P Couch ON' : '🤖 1P vs AI (Switch 2P)'}</button>
            <button type="button" id="ttt-finish" class="btn btn-gold btn-xs">✓ Finish</button>
            <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
          </div>
        </div>

        <div class="mg-hud" style="margin-bottom:8px;">
          <div class="metric-pill">❌ ${esc(p1Name)}: <strong style="color:#fde047;">${xWins}</strong></div>
          <div class="metric-pill">⭕ ${vs2P ? esc(p2Name) : 'Chaos AI'}: <strong style="color:#ff85a2;">${oWins}</strong></div>
          <div class="metric-pill">Turn: <strong style="color:${turn === 'X' ? '#fde047' : '#f472b6'};">${turn}</strong></div>
          <div class="metric-pill">${esc(chaosName)}</div>
        </div>

        <div class="mini-card" style="padding:8px 12px;margin-bottom:10px;text-align:center;color:#fef08a;font-weight:700;font-size:0.86rem;">
          ${esc(msg)}
        </div>

        <div style="display:grid;grid-template-columns:repeat(3,96px);gap:10px;justify-content:center;margin:8px auto 12px;">
          ${board
            .map((v, i) => {
              const inWin = winLine && winLine.includes(i);
              const isCur = i === cursor;
              const isSwapSel = i === swapFirst;
              const isLck = locked[i];
              return `
                <button type="button" data-ttt-cell="${i}" style="position:relative;height:96px;border-radius:16px;font-size:2.3rem;font-weight:900;cursor:pointer;border:3px solid ${inWin ? '#34d399' : isSwapSel ? '#38bdf8' : isCur ? '#fde047' : 'rgba(255,255,255,0.2)'};background:${inWin ? 'linear-gradient(145deg,#065f46,#059669)' : v === 'X' ? 'linear-gradient(145deg,#92400e,#d97706)' : v === 'O' ? 'linear-gradient(145deg,#831843,#db2777)' : 'rgba(255,255,255,0.06)'};color:#fff;box-shadow:${isCur ? '0 0 18px rgba(250,204,21,0.6)' : 'none'};">
                  ${v || '·'}
                  ${isLck ? '<span style="position:absolute;top:4px;right:6px;font-size:0.8rem;">🔒</span>' : ''}
                </button>`;
            })
            .join('')}
        </div>

        <div class="row" style="gap:7px;justify-content:center;flex-wrap:wrap;margin-bottom:8px;">
          <button type="button" data-ttt-pwr="nuke" class="btn ${activePower === 'nuke' ? 'btn-gold' : 'btn-ghost'} btn-xs" ${curPwr.nuke <= 0 || roundOver ? 'disabled' : ''}>💣 Nuke Enemy (${curPwr.nuke}) [X]</button>
          <button type="button" data-ttt-pwr="lock" class="btn ${activePower === 'lock' ? 'btn-gold' : 'btn-ghost'} btn-xs" ${curPwr.lock <= 0 || roundOver ? 'disabled' : ''}>🔒 Lock My Tile (${curPwr.lock}) [Y]</button>
          <button type="button" data-ttt-pwr="swap" class="btn ${activePower === 'swap' ? 'btn-gold' : 'btn-ghost'} btn-xs" ${curPwr.swap <= 0 || roundOver ? 'disabled' : ''}>🔄 Swap 2 Tiles (${curPwr.swap}) [LB]</button>
          ${roundOver ? '<button type="button" id="ttt-next" class="btn btn-gold btn-sm">▶ Next Chaos Round [A]</button>' : '<button type="button" id="ttt-next" class="btn btn-ghost btn-xs">🔄 New Round</button>'}
        </div>
      </div>
    `;

    container.querySelectorAll('[data-ttt-cell]').forEach((b) =>
      b.addEventListener('click', () => clickCell(Number(b.getAttribute('data-ttt-cell'))))
    );
    container.querySelectorAll('[data-ttt-pwr]').forEach((b) =>
      b.addEventListener('click', () => {
        const p = b.getAttribute('data-ttt-pwr');
        activePower = activePower === p ? null : p;
        swapFirst = -1;
        msg = activePower === 'nuke' ? '💣 Tap an opponent tile to NUKE it!' : activePower === 'lock' ? '🔒 Tap your own tile to LOCK it!' : activePower === 'swap' ? '🔄 Tap two tiles to SWAP them!' : 'Power cancelled — place your mark!';
        audio.playClick();
        render();
      })
    );
    document.getElementById('ttt-mode-btn')?.addEventListener('click', () => { vs2P = !vs2P; xWins = 0; oWins = 0; roundNum = 0; nextRound(); });
    document.getElementById('ttt-next')?.addEventListener('click', nextRound);
    document.getElementById('ttt-finish')?.addEventListener('click', () => {
      const won = xWins >= oWins;
      const pct = Math.min(100, Math.max(55, 65 + xWins * 10));
      cleanupFetzerPartyAndFamily();
      onComplete?.({ pct, grade: gradeFromScore(pct), won, streak: xWins, coopBonus: true, outcomeSummary: `Tic-Tac-NO! Score: X ${xWins} – O ${oWins}` });
    });

    if (unbindQol) unbindQol();
    unbindQol = bindMgQolToolbar(container, {
      gameId: 'fetzer_tictacno',
      gameTitle: 'Tic-Tac-NO! Chaos Edition',
      charId: charDef?.id || '',
      onRestart: () => mountTicTacNoGame(container, opts)
    });
  }

  render();
  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (btn === 'PAUSE') { container.querySelector('[data-xbox-menu-open]')?.click(); return; }
      const r = Math.floor(cursor / 3);
      const c = cursor % 3;
      if (btn === 'LEFT') { cursor = r * 3 + ((c + 2) % 3); audio.playClick(); render(); }
      else if (btn === 'RIGHT') { cursor = r * 3 + ((c + 1) % 3); audio.playClick(); render(); }
      else if (btn === 'UP') { cursor = ((r + 2) % 3) * 3 + c; audio.playClick(); render(); }
      else if (btn === 'DOWN') { cursor = ((r + 1) % 3) * 3 + c; audio.playClick(); render(); }
      else if (btn === 'A') clickCell(cursor);
      else if (btn === 'X') container.querySelector('[data-ttt-pwr="nuke"]')?.click();
      else if (btn === 'Y') container.querySelector('[data-ttt-pwr="lock"]')?.click();
      else if (btn === 'LB') container.querySelector('[data-ttt-pwr="swap"]')?.click();
    },
    { dasMs: 170, arrMs: 100 }
  );
  activeFamilyCleanup = () => { if (unbindQol) unbindQol(); };
}

// =========================================================================
// 3. ♟️🔥 BATTLE ROYALE CHESS BLITZ (8×8 SHRINKING LAVA STORM + 4-PIECE ROYAL SQUAD!)
// =========================================================================
export function mountChessBrGame(container, opts = {}) {
  const { charDef, onComplete } = opts;
  cleanupFetzerPartyAndFamily();

  const N = 8;
  let ring = 0; // lava covers r<ring || r>=N-ring || c<ring || c>=N-ring
  let turnNum = 1;
  let score = 0;
  let captures = 0;
  let finished = false;
  let wonMatch = false;
  let cursor = { r: 6, c: 3 };
  let selectedId = 'p_q';
  let doubleMoveLeft = 0;

  let pieces = [
    { id: 'p_k', team: 'blue', type: 'K', icon: '♔', r: 6, c: 4, alive: true },
    { id: 'p_q', team: 'blue', type: 'Q', icon: '♕', r: 6, c: 3, alive: true },
    { id: 'p_n', team: 'blue', type: 'N', icon: '♘', r: 5, c: 2, alive: true },
    { id: 'p_r', team: 'blue', type: 'R', icon: '♖', r: 5, c: 5, alive: true },
    { id: 'e_k', team: 'red', type: 'K', icon: '♚', r: 1, c: 3, alive: true },
    { id: 'e_q', team: 'red', type: 'Q', icon: '♛', r: 1, c: 4, alive: true },
    { id: 'e_n', team: 'red', type: 'N', icon: '♞', r: 2, c: 5, alive: true },
    { id: 'e_r', team: 'red', type: 'R', icon: '♜', r: 2, c: 2, alive: true }
  ];
  let powerTiles = [
    { r: 3, c: 3, kind: 'double', icon: '⚡', label: 'Double Move!' },
    { r: 4, c: 4, kind: 'crown', icon: '👑', label: 'Promote to Queen!' }
  ];
  let msg = 'Select one of your 4 Royal pieces & capture Evil King ♚ or trap enemies in the shrinking Lava Storm!';

  const isLava = (r, c, ringLvl = ring) => r < ringLvl || r >= N - ringLvl || c < ringLvl || c >= N - ringLvl;
  const pieceAt = (r, c) => pieces.find((p) => p.alive && p.r === r && p.c === c);

  function getLegalMoves(p) {
    if (!p || !p.alive) return [];
    const moves = [];
    const addRay = (dirs, maxSteps) => {
      for (const [dr, dc] of dirs) {
        for (let s = 1; s <= maxSteps; s++) {
          const nr = p.r + dr * s;
          const nc = p.c + dc * s;
          if (nr < 0 || nr >= N || nc < 0 || nc >= N) break;
          const occ = pieceAt(nr, nc);
          if (occ) {
            if (occ.team !== p.team) moves.push({ r: nr, c: nc });
            break;
          }
          moves.push({ r: nr, c: nc });
        }
      }
    };
    if (p.type === 'K') addRay([[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]], 1);
    else if (p.type === 'R') addRay([[-1,0],[1,0],[0,-1],[0,1]], 7);
    else if (p.type === 'Q') addRay([[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]], 7);
    else if (p.type === 'N') {
      [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]].forEach(([dr, dc]) => {
        const nr = p.r + dr; const nc = p.c + dc;
        if (nr >= 0 && nr < N && nc >= 0 && nc < N) {
          const occ = pieceAt(nr, nc);
          if (!occ || occ.team !== p.team) moves.push({ r: nr, c: nc });
        }
      });
    }
    return moves;
  }

  function applyLavaBurn() {
    const burned = [];
    pieces.forEach((p) => {
      if (p.alive && isLava(p.r, p.c, ring)) {
        p.alive = false;
        burned.push(`${p.icon} (${p.team === 'blue' ? 'Yours' : 'Evil'})`);
        if (p.team === 'red') { captures += 1; score += 160; }
      }
    });
    return burned;
  }

  function checkMatchEnd() {
    const blueKing = pieces.find((p) => p.id === 'p_k' && p.alive);
    const blueAny = pieces.some((p) => p.team === 'blue' && p.alive);
    const redKing = pieces.find((p) => p.id === 'e_k' && p.alive);
    const redAny = pieces.some((p) => p.team === 'red' && p.alive);
    if (!redKing || !redAny) {
      finished = true; wonMatch = true; score += 400;
      msg = '👑 CHECKMATE ROYALE!! You conquered the Shrinking Chess Arena!';
      audio.playSuccess();
      burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 28);
      return true;
    }
    if (!blueKing || !blueAny) {
      finished = true; wonMatch = false;
      msg = '🔥 Your King fell in the Royale Storm! Press Restart for an instant rematch!';
      audio.playWarning();
      return true;
    }
    return false;
  }

  function runEvilAiTurn() {
    const reds = pieces.filter((p) => p.team === 'red' && p.alive);
    let best = null;
    let bestVal = -9999;
    reds.forEach((p) => {
      getLegalMoves(p).forEach((m) => {
        let v = Math.random() * 6;
        const target = pieceAt(m.r, m.c);
        if (target && target.team === 'blue') v += target.type === 'K' ? 200 : target.type === 'Q' ? 95 : 55;
        if (isLava(m.r, m.c, ring)) v -= 400;
        if (isLava(m.r, m.c, Math.min(3, ring + 1))) v -= 45;
        if (isLava(p.r, p.c, Math.min(3, ring + 1)) && !isLava(m.r, m.c, Math.min(3, ring + 1))) v += 65;
        v -= (Math.abs(m.r - 3.5) + Math.abs(m.c - 3.5)) * 4;
        if (v > bestVal) { bestVal = v; best = { p, m }; }
      });
    });
    if (best) {
      const cap = pieceAt(best.m.r, best.m.c);
      if (cap) cap.alive = false;
      best.p.r = best.m.r;
      best.p.c = best.m.c;
    }
  }

  function clickTile(r, c) {
    cursor = { r, c };
    if (finished) return;
    const occ = pieceAt(r, c);
    if (occ && occ.team === 'blue') {
      selectedId = occ.id;
      audio.playClick();
      render();
      return;
    }
    const sel = pieces.find((p) => p.id === selectedId && p.alive);
    if (!sel) return;
    const legal = getLegalMoves(sel).some((m) => m.r === r && m.c === c);
    if (!legal) {
      msg = `Tap a glowing emerald square to move your ${sel.icon}, or click another Blue piece!`;
      audio.playWarning();
      render();
      return;
    }
    const cap = pieceAt(r, c);
    if (cap && cap.team === 'red') {
      cap.alive = false;
      captures += 1;
      score += cap.type === 'K' ? 350 : cap.type === 'Q' ? 200 : 120;
      msg = `💥 CAPTURED Evil ${cap.icon}!`;
      audio.playSuccess();
    } else {
      msg = `Moved ${sel.icon} to (${r + 1}, ${c + 1})!`;
      audio.playClick();
    }
    sel.r = r;
    sel.c = c;

    // Power tile pickup!
    const pi = powerTiles.findIndex((pt) => pt.r === r && pt.c === c);
    if (pi >= 0) {
      const pt = powerTiles.splice(pi, 1)[0];
      if (pt.kind === 'double') { doubleMoveLeft += 1; msg = '⚡ DOUBLE MOVE POWER-UP! Take another move right away!'; }
      else if (pt.kind === 'crown' && sel.type !== 'K') { sel.type = 'Q'; sel.icon = '♕'; msg = '👑 PROMOTED TO QUEEN!!'; }
      score += 100;
      audio.playSpark();
    }

    if (checkMatchEnd()) { render(); return; }

    if (doubleMoveLeft > 0) {
      doubleMoveLeft -= 1;
      render();
      return;
    }

    runEvilAiTurn();
    turnNum += 1;
    if (turnNum % 3 === 1 && ring < 3) {
      ring += 1;
      const burned = applyLavaBurn();
      msg = burned.length ? `🔥 STORM SHRANK! Lava consumed: ${burned.join(', ')}!` : `🔥 LAVA STORM SHRANK to Ring ${ring}/3!`;
    }
    if (!pieces.some((p) => p.id === selectedId && p.alive)) {
      const next = pieces.find((p) => p.team === 'blue' && p.alive);
      if (next) selectedId = next.id;
    }
    checkMatchEnd();
    render();
  }

  let unbindQol = null;
  function render() {
    const sel = pieces.find((p) => p.id === selectedId && p.alive) || pieces.find((p) => p.team === 'blue' && p.alive);
    if (sel) selectedId = sel.id;
    const legalSet = new Set((sel ? getLegalMoves(sel) : []).map((m) => `${m.r},${m.c}`));
    const warnNextRing = turnNum % 3 === 0 && ring < 3;

    container.innerHTML = `
      <div class="modal-card mg-card" style="animation:none;max-width:940px;border-color:rgba(244,63,94,0.75);background:linear-gradient(155deg, rgba(28,12,38,0.99), rgba(10,7,20,0.99));">
        <div class="between" style="margin-bottom:6px;gap:8px;flex-wrap:wrap;">
          <div>
            <span class="tag tag-crimson">♟️🔥 BATTLE ROYALE CHESS BLITZ · 8×8 SHRINKING LAVA STORM</span>
            <h2 style="margin:2px 0 0;">Capture Evil King ♚ or Outlast the Storm!</h2>
          </div>
          <div class="row" style="gap:6px;">
            <button type="button" id="cbr-finish" class="btn btn-gold btn-xs">✓ Finish</button>
            <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
          </div>
        </div>

        <div class="mg-hud" style="margin-bottom:6px;">
          <div class="metric-pill">🔥 Lava Ring: <strong style="color:#fb7185;">${ring} / 3</strong>${warnNextRing ? ' (⚠️ SHRINKING NEXT!)' : ''}</div>
          <div class="metric-pill">⚔️ Captures: <strong style="color:#fde047;">${captures}</strong></div>
          <div class="metric-pill">🏆 Score: <strong style="color:#9cf5d2;">${score}</strong></div>
          <div class="metric-pill">Turn: <strong>${turnNum}</strong></div>
        </div>

        <div class="mini-card" style="padding:7px 12px;margin-bottom:8px;text-align:center;color:#fef08a;font-size:0.84rem;font-weight:700;">${esc(msg)}</div>

        <div style="display:grid;grid-template-columns:repeat(8,52px);gap:3px;justify-content:center;margin:0 auto 10px;">
          ${Array.from({ length: 64 }, (_, idx) => {
            const r = Math.floor(idx / 8);
            const c = idx % 8;
            const lava = isLava(r, c, ring);
            const warn = !lava && warnNextRing && isLava(r, c, ring + 1);
            const occ = pieceAt(r, c);
            const pt = powerTiles.find((x) => x.r === r && x.c === c);
            const isLegal = legalSet.has(`${r},${c}`);
            const isSel = occ && occ.id === selectedId;
            const isCur = cursor.r === r && cursor.c === c;
            const bg = lava
              ? 'linear-gradient(145deg,#9f1239,#e11d48)'
              : warn
              ? 'rgba(249,115,22,0.52)'
              : isSel
              ? '#ca8a04'
              : isLegal
              ? 'rgba(16,185,129,0.52)'
              : (r + c) % 2 === 0
              ? '#312e81'
              : '#1e1b4b';
            return `
              <button type="button" data-cbr-tile="${r},${c}" style="height:52px;border-radius:7px;cursor:pointer;border:2px solid ${isCur ? '#fde047' : isLegal ? '#34d399' : 'rgba(255,255,255,0.16)'};background:${bg};color:${occ?.team === 'blue' ? '#fef08a' : occ?.team === 'red' ? '#fda4af' : '#fff'};font-size:1.55rem;display:flex;align-items:center;justify-content:center;">
                ${occ ? occ.icon : pt ? pt.icon : lava ? '🔥' : isLegal ? '•' : ''}
              </button>`;
          }).join('')}
        </div>

        <div class="between" style="gap:8px;flex-wrap:wrap;">
          <span class="dim" style="font-size:0.74rem;">🎮 Xbox: D-Pad Move Cursor · [A] Select/Move · [LB/RB] Cycle Piece · ⚡ Double Move · 👑 Promote!</span>
          ${finished ? '<button type="button" id="cbr-rematch" class="btn btn-gold btn-sm">🔄 Play Again</button>' : ''}
        </div>
      </div>
    `;

    container.querySelectorAll('[data-cbr-tile]').forEach((b) =>
      b.addEventListener('click', () => {
        const [r, c] = b.getAttribute('data-cbr-tile').split(',').map(Number);
        clickTile(r, c);
      })
    );
    document.getElementById('cbr-rematch')?.addEventListener('click', () => mountChessBrGame(container, opts));
    document.getElementById('cbr-finish')?.addEventListener('click', () => {
      const pct = Math.min(100, Math.max(55, Math.round(58 + score / 14)));
      cleanupFetzerPartyAndFamily();
      onComplete?.({ pct, grade: gradeFromScore(pct), won: wonMatch || captures >= 2, streak: captures, coopBonus: true, outcomeSummary: `Battle Royale Chess: ${captures} captures · Score ${score}` });
    });

    if (unbindQol) unbindQol();
    unbindQol = bindMgQolToolbar(container, {
      gameId: 'fetzer_chess_br',
      gameTitle: 'Battle Royale Chess Blitz',
      charId: charDef?.id || '',
      onRestart: () => mountChessBrGame(container, opts)
    });
  }

  render();
  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (btn === 'PAUSE') { container.querySelector('[data-xbox-menu-open]')?.click(); return; }
      if (btn === 'LEFT') { cursor.c = (cursor.c + N - 1) % N; audio.playClick(); render(); }
      else if (btn === 'RIGHT') { cursor.c = (cursor.c + 1) % N; audio.playClick(); render(); }
      else if (btn === 'UP') { cursor.r = (cursor.r + N - 1) % N; audio.playClick(); render(); }
      else if (btn === 'DOWN') { cursor.r = (cursor.r + 1) % N; audio.playClick(); render(); }
      else if (btn === 'A') clickTile(cursor.r, cursor.c);
      else if (btn === 'LB' || btn === 'RB') {
        const blues = pieces.filter((p) => p.team === 'blue' && p.alive);
        if (blues.length) {
          const i = blues.findIndex((p) => p.id === selectedId);
          const next = blues[(i + 1) % blues.length];
          selectedId = next.id;
          cursor = { r: next.r, c: next.c };
          audio.playClick();
          render();
        }
      }
    },
    { dasMs: 160, arrMs: 95 }
  );
  activeFamilyCleanup = () => { if (unbindQol) unbindQol(); };
}

// =========================================================================
// 4. 📹#️⃣ GUESS THE VIRAL HASHTAG! (18+ CLIPS · STREAK MULTIPLIER · 50:50 LIFELINE!)
// =========================================================================
export function mountHashtagQuizGame(container, opts = {}) {
  const { charDef, onComplete } = opts;
  cleanupFetzerPartyAndFamily();

  const CLIPS = [
    { creator: '@iloilo_nurse_diaries', views: '2.4M', sound: '🎵 Gospel Chill Lo-Fi', clip: '149cm nurse comes home after a 12-hour night shift, smells fresh La Paz Batchoy & immediately breaks into a victory dance!', ans: '#IloiloNurseLife', opts: ['#IloiloNurseLife', '#CryptoBro2026', '#CarRepairDIY', '#SilentYoga'] },
    { creator: '@couch_coop_chaos', views: '4.1M', sound: '🎵 Puyo Combo Remix', clip: 'Husband loses 0-5 to his wife in Puyo-Tetris and blames Xbox controller lag while she laughs hysterically!', ans: '#WifeDiffGG', opts: ['#WifeDiffGG', '#ProEldenRing', '#CookingWithCats', '#TravelTips'] },
    { creator: '@multiverse_roast', views: '8.9M', sound: '🎵 Epic Orchestra Fail', clip: 'Doctor Strange from What If sobbing over timeline pasta while Thanos snaps at a karaoke mic roasting Phase 4 & 5!', ans: '#MarvelPeakedAtEndgame', opts: ['#MarvelPeakedAtEndgame', '#Gardening101', '#FinanceHack', '#MorningStretch'] },
    { creator: '@central_perk_daily', views: '3.2M', sound: '🎵 Smelly Cat Acoustic', clip: 'Friend screams "WE WERE ON A BREAK!" while carrying a couch up stairs yelling "PIVOT!!"', ans: '#PivotEnergy', opts: ['#PivotEnergy', '#GymPR2026', '#TechUnboxing', '#BakingFail'] },
    { creator: '@precinct_99_vibes', views: '5.6M', sound: '🎵 I Want It That Way', clip: 'Detectives make a police lineup sing Backstreet Boys while shouting "NOINE-NOINE! COOL COOL COOL!"', ans: '#NineNineForever', opts: ['#NineNineForever', '#ASMRSlime', '#StockMarketTip', '#SkateTricks'] },
    { creator: '@wrestling_arena_hd', views: '6.3M', sound: '🎵 Gong + Crowd Roar', clip: 'Lights go pitch black, church bell rings, and a giant hat rises from the fog right before a 619 from the top rope!', ans: '#RestIn619', opts: ['#RestIn619', '#MinimalistHome', '#CoffeeArt', '#DogTraining'] },
    { creator: '@merienda_queen', views: '1.9M', sound: '🎵 Visayan Acoustic', clip: 'Opening an ice-cream tub in a Filipino kitchen expecting vanilla — and finding frozen tilapia inside!', ans: '#PinoyFreezerTrap', opts: ['#PinoyFreezerTrap', '#LuxuryWatch', '#PCBuildGuide', '#MarathonPrep'] },
    { creator: '@sacred_heart_scrubs', views: '2.8M', sound: '🎵 Guy Love Duet', clip: 'Two doctors daydreaming in slow motion while an angry janitor glares at a penny stuck in the sliding door!', ans: '#EagleAndJanitor', opts: ['#EagleAndJanitor', '#CryptoMining', '#HomeRenovation', '#SurfVibes'] },
    { creator: '@diner_brooklyn_2', views: '3.7M', sound: '🎵 Cash Register Ding', clip: 'Two broke waitresses counting $14.50 in cupcake profits while roasting every hipster customer in Williamsburg!', ans: '#CupcakeHustle', opts: ['#CupcakeHustle', '#FineDiningChef', '#GolfSwing', '#PlantMom'] },
    { creator: '@coder_3am_debug', views: '5.1M', sound: '🎵 Keyboard Clack', clip: 'Developer fixes a 4-hour bug by deleting ONE semicolon and immediately feels like Tony Stark building an arc reactor!', ans: '#WorksOnMyMachine', opts: ['#WorksOnMyMachine', '#FashionHaul', '#CampingGear', '#PotteryClass'] },
    { creator: '@encanto_singalong', views: '7.4M', sound: '🎵 Acoustic Guitar', clip: 'Entire family aggressively singing a 4-minute Broadway song exclusively about how they refuse to talk about Uncle Bruno!', ans: '#WeDontTalkAboutBruno', opts: ['#WeDontTalkAboutBruno', '#TrueCrimePod', '#StreetRacing', '#ChessOpenings'] },
    { creator: '@ninja_studio_tv', views: '2.1M', sound: '🎵 Game Show Drumroll', clip: 'Contestant clears salmon ladder on one hand, celebrates early, and slips straight into the foam pit before the buzzer!', ans: '#BuzzerHeartbreak', opts: ['#BuzzerHeartbreak', '#BookTokRecs', '#SkincareRoutine', '#JazzPiano'] }
  ];

  const deck = CLIPS.slice().sort(() => Math.random() - 0.5).slice(0, 8);
  let round = 0;
  let score = 0;
  let streak = 0;
  let bestStreak = 0;
  let fiftyLeft = 2;
  let hiddenOpts = new Set();
  let feedback = '';
  let finished = false;
  let focusIdx = 0;

  function pickOption(opt) {
    if (finished || hiddenOpts.has(opt)) return;
    const item = deck[round];
    if (opt === item.ans) {
      streak += 1;
      bestStreak = Math.max(bestStreak, streak);
      const pts = 100 + streak * 35;
      score += pts;
      feedback = `🔥 VIRAL HIT! ${item.ans} (+${pts} pts · ×${streak} Streak!)`;
      audio.playSuccess();
    } else {
      streak = 0;
      feedback = `😂 Close! Trending hashtag was ${item.ans}!`;
      audio.playWarning();
    }
    hiddenOpts.clear();
    round += 1;
    focusIdx = 0;
    if (round >= deck.length) {
      finished = true;
      burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 24);
    }
    render();
  }

  function useFiftyFifty() {
    if (finished || fiftyLeft <= 0) return;
    const item = deck[round];
    const wrongs = item.opts.filter((o) => o !== item.ans && !hiddenOpts.has(o));
    wrongs.slice(0, 2).forEach((w) => hiddenOpts.add(w));
    fiftyLeft -= 1;
    audio.playSpark();
    render();
  }

  let unbindQol = null;
  function render() {
    const item = deck[Math.min(round, deck.length - 1)];
    const btnKeys = ['A', 'B', 'X', 'Y'];
    container.innerHTML = `
      <div class="modal-card mg-card" style="animation:none;max-width:860px;border-color:rgba(56,189,248,0.75);background:linear-gradient(155deg, rgba(16,22,48,0.99), rgba(14,8,26,0.99));">
        <div class="between" style="margin-bottom:8px;gap:8px;flex-wrap:wrap;">
          <div>
            <span class="tag tag-gold">📹#️⃣ GUESS THE VIRAL HASHTAG · CLIP ${Math.min(round + 1, deck.length)} / ${deck.length}</span>
            <h2 style="margin:2px 0 0;">Viral Reel &amp; TikTok Tag Challenge!</h2>
          </div>
          <div class="row" style="gap:6px;">
            <button type="button" id="hq-5050" class="btn btn-primary btn-xs" ${fiftyLeft <= 0 || finished ? 'disabled' : ''}>🎯 50:50 (${fiftyLeft}) [LB]</button>
            <button type="button" id="hq-finish" class="btn btn-gold btn-xs">✓ Finish</button>
            <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
          </div>
        </div>

        <div class="mg-hud" style="margin-bottom:8px;">
          <div class="metric-pill">🏆 Score: <strong style="color:#fde047;">${score}</strong></div>
          <div class="metric-pill">🔥 Streak: <strong style="color:#9cf5d2;">×${streak}</strong></div>
          <div class="metric-pill">⭐ Best: <strong>×${bestStreak}</strong></div>
        </div>

        ${feedback ? `<div class="mini-card" style="padding:7px 12px;margin-bottom:8px;color:#9cf5d2;font-weight:800;text-align:center;">${esc(feedback)}</div>` : ''}

        ${
          finished
            ? `<div class="mini-card stack" style="gap:10px;padding:18px;text-align:center;">
                <h3 style="margin:0;color:#fde047;">🎬 ALL 8 VIRAL REELS COMPLETED!</h3>
                <div style="font-size:1.1rem;font-weight:900;">Final Score: ${score} · Best Streak: ×${bestStreak}</div>
                <div class="row" style="justify-content:center;gap:10px;">
                  <button type="button" id="hq-again" class="btn btn-gold">🔄 Play Fresh 8 Clips</button>
                  <button type="button" id="hq-claim" class="btn btn-primary">🏆 Claim Rewards</button>
                </div>
              </div>`
            : `<div class="mini-card" style="padding:14px 16px;margin-bottom:10px;border-color:rgba(244,114,182,0.55);background:linear-gradient(145deg,rgba(32,12,44,0.95),rgba(14,18,38,0.95));">
                <div class="between" style="font-size:0.74rem;color:#93c5fd;margin-bottom:6px;">
                  <strong>${esc(item.creator)}</strong>
                  <span>👁️ ${esc(item.views)} views · ${esc(item.sound)}</span>
                </div>
                <div style="font-size:1.02rem;line-height:1.45;color:#fff7fb;font-weight:700;">🎥 ${esc(item.clip)}</div>
              </div>
              <div class="grid-2" style="gap:9px;">
                ${item.opts
                  .map((o, i) => {
                    const gone = hiddenOpts.has(o);
                    return `<button type="button" class="choice-btn" data-hq-opt="${esc(o)}" ${gone ? 'disabled' : ''} style="opacity:${gone ? 0.22 : 1};border-color:${i === focusIdx ? '#fde047' : 'rgba(255,255,255,0.2)'};font-weight:800;font-size:0.95rem;">
                      <span class="tag tag-gold" style="margin-right:6px;font-size:0.65rem;">${btnKeys[i]}</span> ${esc(o)}
                    </button>`;
                  })
                  .join('')}
              </div>`
        }
      </div>
    `;

    container.querySelectorAll('[data-hq-opt]').forEach((b) =>
      b.addEventListener('click', () => pickOption(b.getAttribute('data-hq-opt')))
    );
    document.getElementById('hq-5050')?.addEventListener('click', useFiftyFifty);
    document.getElementById('hq-again')?.addEventListener('click', () => mountHashtagQuizGame(container, opts));
    const doneFn = () => {
      const pct = Math.min(100, Math.max(52, Math.round(52 + score / 24)));
      cleanupFetzerPartyAndFamily();
      onComplete?.({ pct, grade: gradeFromScore(pct), won: score >= 450, streak: bestStreak, coopBonus: true, outcomeSummary: `Guess the Hashtag Score: ${score} (Best ×${bestStreak})` });
    };
    document.getElementById('hq-finish')?.addEventListener('click', doneFn);
    document.getElementById('hq-claim')?.addEventListener('click', doneFn);

    if (unbindQol) unbindQol();
    unbindQol = bindMgQolToolbar(container, {
      gameId: 'fetzer_hashtag',
      gameTitle: 'Guess the Viral Hashtag',
      charId: charDef?.id || '',
      onRestart: () => mountHashtagQuizGame(container, opts)
    });
  }

  render();
  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (btn === 'PAUSE') { container.querySelector('[data-xbox-menu-open]')?.click(); return; }
      if (finished) { if (btn === 'A') document.getElementById('hq-again')?.click(); return; }
      const item = deck[round];
      if (!item) return;
      if (btn === 'A') pickOption(item.opts[0]);
      else if (btn === 'B') pickOption(item.opts[1]);
      else if (btn === 'X') pickOption(item.opts[2]);
      else if (btn === 'Y') pickOption(item.opts[3]);
      else if (btn === 'LB') useFiftyFifty();
    },
    { dasMs: 180, arrMs: 110 }
  );
  activeFamilyCleanup = () => { if (unbindQol) unbindQol(); };
}

// =========================================================================
// 5. 🎤🔥 RHYME ROYALE & FREESTYLE LYRIC LAB (RAPID BATTLE + SMART FINDER!)
// =========================================================================
export function mountRhymeRoyaleGame(container, opts = {}) {
  const { charDef, onComplete } = opts;
  cleanupFetzerPartyAndFamily();

  const RHYME_FAMILIES = [
    { word: 'love', rhymes: ['dove', 'above', 'glove', 'beloved', 'shove'], decoys: ['move', 'star', 'crown', 'beat'] },
    { word: 'star', rhymes: ['guitar', 'afar', 'superstar', 'car', 'bar'], decoys: ['night', 'glow', 'sweet', 'heart'] },
    { word: 'night', rhymes: ['spotlight', 'bright', 'delight', 'flight', 'tight'], decoys: ['dream', 'dance', 'moon', 'fire'] },
    { word: 'heart', rhymes: ['sweetheart', 'start', 'art', 'smart', 'chart'], decoys: ['love', 'beat', 'soul', 'smile'] },
    { word: 'queen', rhymes: ['scene', 'serene', 'gleam', 'screen', 'teen'], decoys: ['crown', 'king', 'star', 'gold'] },
    { word: 'dance', rhymes: ['romance', 'chance', 'glance', 'trance', 'prance'], decoys: ['music', 'rhythm', 'stage', 'jump'] },
    { word: 'fire', rhymes: ['desire', 'higher', 'choir', 'inspire', 'wire'], decoys: ['flame', 'heat', 'glow', 'spark'] },
    { word: 'dream', rhymes: ['team', 'gleam', 'beam', 'supreme', 'stream'], decoys: ['sleep', 'wish', 'cloud', 'night'] },
    { word: 'gold', rhymes: ['bold', 'hold', 'told', 'unfold', 'sold'], decoys: ['shine', 'ring', 'rich', 'crown'] },
    { word: 'kiss', rhymes: ['bliss', 'miss', 'this', 'abyss', 'swiss'], decoys: ['hug', 'lips', 'warm', 'rose'] },
    { word: 'flow', rhymes: ['glow', 'show', 'know', 'grow', 'rainbow'], decoys: ['drop', 'beat', 'song', 'tune'] },
    { word: 'shine', rhymes: ['mine', 'divine', 'fine', 'line', 'sunshine'], decoys: ['bright', 'ray', 'spark', 'gold'] }
  ];

  let subMode = 'battle'; // 'battle' | 'lab'
  let score = 0;
  let streak = 0;
  let bestStreak = 0;
  let famIdx = Math.floor(Math.random() * RHYME_FAMILIES.length);
  let curOpts = [];
  let curAns = '';
  let feedback = 'Drop matching freestyle rhymes back-to-back to build a 🔥 Crowd Hype Combo!';
  let labQuery = '';
  let labResults = [];
  let couplet = '';

  function rollRound() {
    famIdx = (famIdx + 1 + Math.floor(Math.random() * (RHYME_FAMILIES.length - 1))) % RHYME_FAMILIES.length;
    const fam = RHYME_FAMILIES[famIdx];
    curAns = fam.rhymes[Math.floor(Math.random() * fam.rhymes.length)];
    curOpts = [curAns, ...fam.decoys.slice(0, 3)].sort(() => Math.random() - 0.5);
  }
  rollRound();

  function pickRhyme(choice) {
    const fam = RHYME_FAMILIES[famIdx];
    if (choice === curAns) {
      streak += 1;
      bestStreak = Math.max(bestStreak, streak);
      const pts = 80 + streak * 30;
      score += pts;
      feedback = `🔥 BAR DROPPED! "${fam.word}" ↔ "${choice}" (+${pts} pts · ×${streak} Hype!)`;
      audio.playSuccess();
    } else {
      streak = 0;
      feedback = `🎤 Off-beat! "${curAns}" rhymed with "${fam.word}" — keep the mic hot!`;
      audio.playWarning();
    }
    rollRound();
    render();
  }

  function searchRhymes(raw) {
    const w = (raw || '').trim().toLowerCase();
    labQuery = w;
    if (!w) { labResults = []; couplet = ''; return; }
    const direct = RHYME_FAMILIES.find((f) => f.word === w || f.rhymes.includes(w));
    if (direct) {
      labResults = [direct.word, ...direct.rhymes].filter((x) => x !== w);
    } else {
      const suf = w.length >= 3 ? w.slice(-2) : w;
      const prefixes = ['s', 'b', 'l', 'tr', 'gr', 'st', 'fl', 'dr', 'ch', 'sh'];
      labResults = prefixes.map((p) => p + suf).filter((x) => x !== w).slice(0, 6);
    }
    const r0 = labResults[0] || 'spotlight';
    couplet = `Underneath the Iloilo sky with "${w}" in my soul, every beat hits "${r0}" and makes our love whole!`;
  }

  let unbindQol = null;
  function render() {
    const fam = RHYME_FAMILIES[famIdx];
    const keys = ['A', 'B', 'X', 'Y'];
    container.innerHTML = `
      <div class="modal-card mg-card" style="animation:none;max-width:860px;border-color:rgba(192,132,252,0.78);background:linear-gradient(155deg, rgba(32,12,50,0.99), rgba(12,8,24,0.99));">
        <div class="between" style="margin-bottom:8px;gap:8px;flex-wrap:wrap;">
          <div>
            <span class="tag tag-violet">🎤🔥 RHYME ROYALE &amp; FREESTYLE LYRIC LAB</span>
            <h2 style="margin:2px 0 0;">${subMode === 'battle' ? 'Freestyle Rhyme Battle!' : 'Instant Songwriter Rhyme Finder!'}</h2>
          </div>
          <div class="row" style="gap:6px;">
            <button type="button" id="rr-tab-battle" class="btn ${subMode === 'battle' ? 'btn-gold' : 'btn-ghost'} btn-xs">🔥 Rhyme Battle</button>
            <button type="button" id="rr-tab-lab" class="btn ${subMode === 'lab' ? 'btn-gold' : 'btn-ghost'} btn-xs">✨ Lyric Finder</button>
            <button type="button" id="rr-finish" class="btn btn-primary btn-xs">✓ Finish</button>
            <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
          </div>
        </div>

        ${
          subMode === 'battle'
            ? `<div class="mg-hud" style="margin-bottom:8px;">
                <div class="metric-pill">🏆 Hype Score: <strong style="color:#fde047;">${score}</strong></div>
                <div class="metric-pill">🔥 Combo: <strong style="color:#9cf5d2;">×${streak}</strong></div>
                <div class="metric-pill">⭐ Best: <strong>×${bestStreak}</strong></div>
              </div>
              <div class="mini-card" style="padding:14px;text-align:center;margin-bottom:10px;border-color:rgba(250,204,21,0.55);">
                <div class="dim" style="font-size:0.76rem;">MATCH A RHYME FOR:</div>
                <div style="font-size:2rem;font-weight:900;color:#fde047;letter-spacing:0.04em;margin:4px 0;">"${esc(fam.word.toUpperCase())}"</div>
                <div style="color:#ff9ec4;font-size:0.82rem;font-weight:700;">${esc(feedback)}</div>
              </div>
              <div class="grid-2" style="gap:9px;">
                ${curOpts
                  .map((o, i) => `<button type="button" class="choice-btn" data-rr-pick="${esc(o)}" style="font-size:1.05rem;font-weight:900;"><span class="tag tag-gold" style="margin-right:6px;">${keys[i]}</span> ${esc(o)}</button>`)
                  .join('')}
              </div>`
            : `<div class="mini-card stack" style="gap:10px;padding:14px;">
                <div class="row" style="gap:8px;">
                  <input id="rr-input" class="input" value="${esc(labQuery)}" placeholder="Type any word (love, star, night, heart, fire, queen, flow, shine…)" style="flex:1;" />
                  <button type="button" id="rr-go" class="btn btn-gold btn-sm">✨ Find Rhymes</button>
                </div>
                ${
                  labResults.length
                    ? `<div class="row" style="gap:6px;flex-wrap:wrap;">${labResults.map((r) => `<span class="tag tag-gold" style="font-size:0.84rem;padding:4px 10px;">🎵 ${esc(r)}</span>`).join('')}</div>
                       <div class="vn-quote" style="font-size:0.92rem;">${esc(couplet)}</div>
                       <button type="button" id="rr-speak" class="btn btn-primary btn-xs" style="width:fit-content;">🗣️ Read Couplet Aloud</button>`
                    : '<div class="dim" style="font-size:0.84rem;">Type any word above to generate instant rhymes AND a custom love-song couplet!</div>'
                }
              </div>`
        }
      </div>
    `;

    document.getElementById('rr-tab-battle')?.addEventListener('click', () => { subMode = 'battle'; audio.playClick(); render(); });
    document.getElementById('rr-tab-lab')?.addEventListener('click', () => { subMode = 'lab'; audio.playClick(); render(); });
    container.querySelectorAll('[data-rr-pick]').forEach((b) =>
      b.addEventListener('click', () => pickRhyme(b.getAttribute('data-rr-pick')))
    );
    document.getElementById('rr-go')?.addEventListener('click', () => {
      searchRhymes(document.getElementById('rr-input')?.value);
      audio.playSpark();
      render();
    });
    document.getElementById('rr-speak')?.addEventListener('click', () => {
      try { voice.speak?.('narrator', couplet); } catch {}
    });
    document.getElementById('rr-finish')?.addEventListener('click', () => {
      const pct = Math.min(100, Math.max(60, Math.round(62 + score / 20)));
      cleanupFetzerPartyAndFamily();
      onComplete?.({ pct, grade: gradeFromScore(pct), won: true, streak: Math.max(1, bestStreak), coopBonus: true, outcomeSummary: `Rhyme Royale Score: ${score} (Best ×${bestStreak})` });
    });

    if (unbindQol) unbindQol();
    unbindQol = bindMgQolToolbar(container, {
      gameId: 'fetzer_rhyme',
      gameTitle: 'Rhyme Royale & Lyric Lab',
      charId: charDef?.id || '',
      onRestart: () => mountRhymeRoyaleGame(container, opts)
    });
  }

  render();
  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (btn === 'PAUSE') { container.querySelector('[data-xbox-menu-open]')?.click(); return; }
      if (subMode !== 'battle') return;
      if (btn === 'A') pickRhyme(curOpts[0]);
      else if (btn === 'B') pickRhyme(curOpts[1]);
      else if (btn === 'X') pickRhyme(curOpts[2]);
      else if (btn === 'Y') pickRhyme(curOpts[3]);
    },
    { dasMs: 180, arrMs: 110 }
  );
  activeFamilyCleanup = () => { if (unbindQol) unbindQol(); };
}

// =========================================================================
// 6. 📖🗣️ WORDS-WITH-AI READ-ALOUD STORY THEATER (6 GENRES · TWISTS · TTS!)
// =========================================================================
export function mountStoryTtsGame(container, opts = {}) {
  const { charDef, p1Name = 'Freder', p2Name = 'GraxDRE', onComplete } = opts;
  cleanupFetzerPartyAndFamily();

  const GENRES = [
    { id: 'romcom', label: '💘 Romantic Comedy' },
    { id: 'hero', label: '🦸 Crime-Fighting Heroes' },
    { id: 'iloilo', label: '🏥 Iloilo Night-Shift Drama' },
    { id: 'wwe', label: '🤼 Wrestling Promo Chaos' },
    { id: 'trashtv', label: '📺 Trash TV Reality Show' },
    { id: 'multiverse', label: '🌌 Multiverse What-If' }
  ];
  const RANDOM_SEEDS = [
    ['La Paz Batchoy', 'Laser Cuddle Beam', 'Iloilo Esplanade', 'Bazinga, mahal!'],
    ['Halo-Halo Tower', '619 Gravity Flip', 'London Rainy Pub', 'You cannot see us!'],
    ['Crispy Pandesal', 'Time-Freeze Hug', 'Santorini Rooftop', 'Pivot the sofa!'],
    ['Barako Espresso', 'Gospel High-Note Blast', 'Orlando Rollercoaster', 'Cool cool cool!']
  ];

  let genre = 'romcom';
  let w1 = 'La Paz Batchoy';
  let w2 = 'Super Cuddle Beam';
  let w3 = 'Iloilo Esplanade';
  let w4 = 'Noine-Noine, mahal!';
  let twistIdx = 0;
  let story = '';

  function loadSaved() {
    try { return JSON.parse(localStorage.getItem(STORY_BOOK_KEY) || '[]'); } catch { return []; }
  }
  function saveStory(txt) {
    const list = loadSaved();
    list.unshift({ date: new Date().toLocaleDateString(), genre, text: txt });
    try { localStorage.setItem(STORY_BOOK_KEY, JSON.stringify(list.slice(0, 15))); } catch {}
  }

  function buildStory() {
    const partner = p2Name && p2Name !== p1Name ? p2Name : (charDef?.name || 'GraxDRE').split(' ')[0];
    const twists = [
      `Suddenly, the crowd erupted into a standing ovation and crowned ${p1Name} & ${partner} Champions of the Night while sharing double bowls of ${w1}!`,
      `Plot twist! The villain pulled off their mask — it was just an angry reality-TV producer jealous of their chemistry, so ${partner} shouted "${w4}" and blasted them with ${w2}!`,
      `Before the credits rolled, they snuck away to a starry balcony above ${w3}, laughing until tears streamed down their cheeks.`
    ];
    const openers = {
      romcom: `Under twinkling golden lights at ${w3}, ${p1Name} tried to impress ${partner} with a candlelight dinner of ${w1}. Everything went delightfully sideways when a rogue street musician challenged them to a slow-dance duel!`,
      hero: `Emergency alert over ${w3}! Evil supervillains stole the world's entire supply of ${w1}. Suiting up in matching velvet capes, ${p1Name} and ${partner} yelled "${w4}" and unleashed their signature ${w2}!`,
      iloilo: `Right after a wild 12-hour hospital shift near ${w3}, Nurse ${partner} and ${p1Name} opened the breakroom fridge only to discover a glowing legendary bowl of ${w1} guarded by a sleepy ghost doctor!`,
      wwe: `THE LIGHTS GO OUT IN ${w3.toUpperCase()}! The Undertaker's gong rings as ${p1Name} and ${partner} storm down the ramp carrying ${w1}, grab the mic, yell "${w4}", and hit a tag-team ${w2} from the top rope!`,
      trashtv: `Welcome back to "Velvet Island: Zero Filter" live from ${w3}! Contestants gasped when ${p1Name} & ${partner} refused to start drama, ate ${w1} in peace, and accidentally won the $1,000,000 fan vote with ${w2}!`,
      multiverse: `Somewhere in Earth-616 near ${w3}, Doctor Strange opened a portal looking for help after Marvel botched Phase 4 — and begged ${p1Name} & ${partner} to save the timeline using ${w1} and ${w2}!`
    };
    story = `${openers[genre] || openers.romcom} ${twists[twistIdx % twists.length]}`;
    audio.playSuccess();
    try { voice.speak?.('narrator', story); } catch {}
    render();
  }

  let unbindQol = null;
  function render() {
    const saved = loadSaved();
    container.innerHTML = `
      <div class="modal-card mg-card" style="animation:none;max-width:960px;border-color:rgba(253,224,71,0.75);background:linear-gradient(155deg, rgba(36,14,44,0.99), rgba(14,8,24,0.99));">
        <div class="between" style="margin-bottom:8px;gap:8px;flex-wrap:wrap;">
          <div>
            <span class="tag tag-gold">📖🗣️ WORDS-WITH-AI READ-ALOUD STORY THEATER</span>
            <h2 style="margin:2px 0 0;">Co-Write Silly &amp; Romantic Stories Read Aloud!</h2>
          </div>
          <div class="row" style="gap:6px;">
            <button type="button" id="st-rand" class="btn btn-primary btn-xs">🎲 Random Funny Words</button>
            <button type="button" id="st-done" class="btn btn-gold btn-xs">✓ Finish</button>
            <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
          </div>
        </div>

        <div class="row" style="gap:5px;flex-wrap:wrap;margin-bottom:10px;">
          ${GENRES.map((g) => `<button type="button" class="btn ${genre === g.id ? 'btn-gold' : 'btn-ghost'} btn-xs" data-st-genre="${g.id}">${g.label}</button>`).join('')}
        </div>

        <div class="grid-2" style="gap:8px;margin-bottom:10px;">
          <input id="st-w1" class="input" value="${esc(w1)}" placeholder="Snack / Food (e.g. Batchoy)" />
          <input id="st-w2" class="input" value="${esc(w2)}" placeholder="Superpower (e.g. Laser Hug)" />
          <input id="st-w3" class="input" value="${esc(w3)}" placeholder="Dream Location (e.g. Iloilo)" />
          <input id="st-w4" class="input" value="${esc(w4)}" placeholder="Catchphrase (e.g. Noine-Noine!)" />
        </div>

        <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:10px;">
          <button type="button" id="st-go" class="btn btn-gold btn-sm">✨ Generate &amp; Read Story Aloud!</button>
          <button type="button" id="st-twist" class="btn btn-primary btn-sm">🎭 New Ending Twist (${twistIdx + 1}/3)</button>
          ${story ? '<button type="button" id="st-save" class="btn btn-ghost btn-sm">💾 Save Favorite</button>' : ''}
        </div>

        ${story ? `<div class="vn-quote" style="font-size:0.96rem;line-height:1.5;color:#fff7fb;margin-bottom:10px;">${esc(story)}</div>` : ''}

        ${saved.length ? `<div class="stack" style="gap:5px;max-height:130px;overflow-y:auto;"><strong style="font-size:0.75rem;color:#ffd996;">📚 Saved Stories (${saved.length}):</strong>${saved.slice(0, 4).map((s) => `<div class="mini-card" style="padding:7px 10px;font-size:0.78rem;">${esc(s.text)}</div>`).join('')}</div>` : ''}
      </div>
    `;

    const syncInputs = () => {
      w1 = document.getElementById('st-w1')?.value.trim() || w1;
      w2 = document.getElementById('st-w2')?.value.trim() || w2;
      w3 = document.getElementById('st-w3')?.value.trim() || w3;
      w4 = document.getElementById('st-w4')?.value.trim() || w4;
    };
    container.querySelectorAll('[data-st-genre]').forEach((b) =>
      b.addEventListener('click', () => { syncInputs(); genre = b.getAttribute('data-st-genre'); audio.playClick(); render(); })
    );
    document.getElementById('st-rand')?.addEventListener('click', () => {
      const s = RANDOM_SEEDS[Math.floor(Math.random() * RANDOM_SEEDS.length)];
      [w1, w2, w3, w4] = s;
      twistIdx = (twistIdx + 1) % 3;
      audio.playSpark();
      buildStory();
    });
    document.getElementById('st-go')?.addEventListener('click', () => { syncInputs(); buildStory(); });
    document.getElementById('st-twist')?.addEventListener('click', () => { syncInputs(); twistIdx = (twistIdx + 1) % 3; buildStory(); });
    document.getElementById('st-save')?.addEventListener('click', () => { saveStory(story); audio.playSuccess(); render(); });
    document.getElementById('st-done')?.addEventListener('click', () => {
      cleanupFetzerPartyAndFamily();
      onComplete?.({ pct: 92, grade: gradeFromScore(92), won: true, streak: 3, coopBonus: true, outcomeSummary: 'Co-wrote & read a Velvet Story Theater tale aloud!' });
    });

    if (unbindQol) unbindQol();
    unbindQol = bindMgQolToolbar(container, {
      gameId: 'fetzer_story_tts',
      gameTitle: 'Words-With-AI Story Theater',
      charId: charDef?.id || '',
      onRestart: () => mountStoryTtsGame(container, opts)
    });
  }

  render();
  activeFamilyCleanup = () => { if (unbindQol) unbindQol(); };
}

// =========================================================================
// 7. 📓💖 COZY COUPLE JOURNAL & MEMORY BOOK (MOODS · PROMPTS · PINS!)
// =========================================================================
export function mountCoupleJournalGame(container, opts = {}) {
  const { charDef, onComplete } = opts;
  cleanupFetzerPartyAndFamily();

  const MOODS = ['💖 Grateful', '😂 Funny', '🙏 Prayer', '🍲 Food Date', '🎮 Game Night', '✈️ Dream Trip'];
  const PROMPTS = [
    'What tiny thing made your partner smile or laugh today?',
    'Write a short blessing or prayer for your spouse & family tonight.',
    'What was the funniest moment from your last co-op gaming session?',
    'Describe your dream cozy weekend in Iloilo, Greece, or London together.',
    'Name 3 things you deeply appreciate about your partner this week.'
  ];
  let mood = MOODS[0];
  let filterMood = 'ALL';
  let promptIdx = Math.floor(Math.random() * PROMPTS.length);

  function loadJournal() {
    try { return JSON.parse(localStorage.getItem(JOURNAL_KEY) || '[]'); } catch { return []; }
  }
  function saveJournal(entries) {
    try { localStorage.setItem(JOURNAL_KEY, JSON.stringify(entries.slice(0, 80))); } catch {}
  }

  let unbindQol = null;
  function render() {
    const all = loadJournal();
    const visible = (filterMood === 'ALL' ? all : all.filter((e) => e.mood === filterMood))
      .slice()
      .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

    container.innerHTML = `
      <div class="modal-card mg-card" style="animation:none;max-width:920px;border-color:rgba(255,148,200,0.75);background:linear-gradient(155deg, rgba(44,16,38,0.99), rgba(16,8,24,0.99));">
        <div class="between" style="margin-bottom:8px;gap:8px;flex-wrap:wrap;">
          <div>
            <span class="tag tag-crimson">📓💖 COZY COUPLE JOURNAL &amp; MEMORY BOOK</span>
            <h2 style="margin:2px 0 0;">Saved Gratitude, Prayers, Laughs &amp; Memories (${all.length})</h2>
          </div>
          <div class="row" style="gap:6px;">
            <button type="button" id="jrn-new-prompt" class="btn btn-primary btn-xs">🎲 New Prompt</button>
            <button type="button" id="jrn-done" class="btn btn-gold btn-xs">✓ Save &amp; Close</button>
            <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
          </div>
        </div>

        <div class="mini-card" style="padding:9px 13px;margin-bottom:10px;border-color:rgba(253,224,71,0.5);color:#fef08a;font-size:0.86rem;">
          ✨ <strong>Today's Prompt:</strong> ${esc(PROMPTS[promptIdx])}
        </div>

        <div class="row" style="gap:5px;flex-wrap:wrap;margin-bottom:8px;">
          ${MOODS.map((m) => `<button type="button" class="btn ${mood === m ? 'btn-gold' : 'btn-ghost'} btn-xs" data-jrn-mood="${esc(m)}">${esc(m)}</button>`).join('')}
        </div>

        <div class="row" style="gap:8px;margin-bottom:10px;">
          <input id="jrn-input" class="input" placeholder="Write a memory, prayer, or sweet note…" style="flex:1;" />
          <button type="button" id="jrn-add" class="btn btn-gold btn-sm">💌 Save Memory</button>
        </div>

        <div class="row" style="gap:5px;flex-wrap:wrap;margin-bottom:8px;">
          <button type="button" class="btn ${filterMood === 'ALL' ? 'btn-primary' : 'btn-ghost'} btn-xs" data-jrn-filter="ALL">All (${all.length})</button>
          ${MOODS.map((m) => `<button type="button" class="btn ${filterMood === m ? 'btn-primary' : 'btn-ghost'} btn-xs" data-jrn-filter="${esc(m)}">${esc(m)}</button>`).join('')}
        </div>

        <div class="stack" style="gap:6px;max-height:240px;overflow-y:auto;">
          ${
            visible.length
              ? visible
                  .map((e, i) => `
                    <div class="mini-card between" style="padding:8px 12px;gap:8px;border-color:${e.pinned ? '#fde047' : 'rgba(255,255,255,0.12)'};">
                      <div style="min-width:0;flex:1;">
                        <div style="font-size:0.72rem;color:#ffd996;">${e.pinned ? '⭐ PINNED · ' : ''}${esc(e.mood || '💖 Grateful')} · ${esc(e.date)}</div>
                        <div style="font-size:0.86rem;color:#fff7fb;margin-top:2px;">${esc(e.text)}</div>
                      </div>
                      <button type="button" class="btn btn-ghost btn-xs" data-jrn-pin="${esc(e.id || String(i))}">${e.pinned ? '★' : '☆'}</button>
                    </div>`)
                  .join('')
              : '<div class="dim" style="font-size:0.84rem;text-align:center;padding:18px;">No memories in this filter yet — add your very first couple note above!</div>'
          }
        </div>
      </div>
    `;

    container.querySelectorAll('[data-jrn-mood]').forEach((b) =>
      b.addEventListener('click', () => { mood = b.getAttribute('data-jrn-mood'); audio.playClick(); render(); })
    );
    container.querySelectorAll('[data-jrn-filter]').forEach((b) =>
      b.addEventListener('click', () => { filterMood = b.getAttribute('data-jrn-filter'); audio.playClick(); render(); })
    );
    document.getElementById('jrn-new-prompt')?.addEventListener('click', () => { promptIdx = (promptIdx + 1) % PROMPTS.length; audio.playSpark(); render(); });
    document.getElementById('jrn-add')?.addEventListener('click', () => {
      const txt = (document.getElementById('jrn-input')?.value || '').trim();
      if (!txt) return;
      const list = loadJournal();
      list.unshift({ id: `j_${Date.now()}`, date: new Date().toLocaleDateString(), mood, text: txt, pinned: false });
      saveJournal(list);
      audio.playSuccess();
      render();
    });
    container.querySelectorAll('[data-jrn-pin]').forEach((b) =>
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-jrn-pin');
        const list = loadJournal();
        const item = list.find((e, idx) => (e.id || String(idx)) === id);
        if (item) { item.pinned = !item.pinned; saveJournal(list); audio.playSpark(); render(); }
      })
    );
    document.getElementById('jrn-done')?.addEventListener('click', () => {
      cleanupFetzerPartyAndFamily();
      onComplete?.({ pct: 94, grade: gradeFromScore(94), won: true, streak: Math.max(1, all.length), coopBonus: true, outcomeSummary: `Couple Journal updated (${all.length} saved memories)!` });
    });

    if (unbindQol) unbindQol();
    unbindQol = bindMgQolToolbar(container, {
      gameId: 'fetzer_journal',
      gameTitle: 'Cozy Couple Journal',
      charId: charDef?.id || '',
      onRestart: () => mountCoupleJournalGame(container, opts)
    });
  }

  render();
  activeFamilyCleanup = () => { if (unbindQol) unbindQol(); };
}

// =========================================================================
// 8. 💘🤖 REAL STAR OR AI BOT? (TURING DATING SHOW + LIVE INTERROGATION!)
// =========================================================================
export function mountMixedDatingGame(container, opts = {}) {
  const { charDef, onComplete } = opts;
  cleanupFetzerPartyAndFamily();

  const PROFILES = [
    { name: 'Marisol Santos', tag: '🩺 Iloilo Nurse · 149cm', bio: 'Gospel karaoke queen who steals fries off your plate and crushes Puyo-Tetris after night shift.', isAi: false, clues: ['"La Paz Batchoy with extra chicharon, obviously!"', '"Golden hour at Iloilo Esplanade while holding hands."', '"Anything with a dramatic dog side-eye!"'], reveal: '100% Real Cast Star — authentic Ilongga warmth!' },
    { name: 'Unit-774 "TotallyHuman" Bella', tag: '💅 Definitely Organic', bio: 'Hello fellow mammal! I enjoy ingesting H2O and executing optimal romance protocols at 60Hz.', isAi: true, clues: ['"I consume warm nutrient broth #402 with pleasure!"', '"Sunset wavelength = 620 nanometers. Very romantic."', '"ERROR: Meme.jpeg failed captcha verification."'], reveal: 'Busted! Classic glitchy toaster-brain AI Bot!' },
    { name: 'Elena Vance', tag: '🎭 Broadway Alto Diva', bio: 'Zero patience for off-key divos, 100% weak for rainy London theater nights and dark espresso.', isAi: false, clues: ['"Hot mushroom risotto after curtain call."', '"Like stage spotlights fading to deep velvet crimson."', '"A cat knocking a trophy off a piano."'], reveal: '100% Real Star — dramatic to the core!' },
    { name: 'ByteChad 9000', tag: '🏋️ Alpha Processor', bio: 'My hobbies include lifting 01001100 dumbbells and blinking at a human-compliant 15 times per minute.', isAi: true, clues: ['"Motor oil — I mean, artisanal olive oil pasta!"', '"Solar shutdown event looks statistically pleasing."', '"Ha. Ha. Ha. Executing laugh_track_03.wav."'], reveal: 'Caught red-handed! ByteChad runs on Wi-Fi!' },
    { name: 'Adaeze Okonkwo', tag: '✨ Warm Muse & Dancer', bio: 'Afrobeats playlist curator, loves sweet plantains, late-night deep talks & playful teasing.', isAi: false, clues: ['"Jollof rice with spicy grilled chicken & plantains!"', '"Warm amber light wrapping the whole sky like silk."', '"A tiny puppy trying to jump onto a giant sofa."'], reveal: '100% Real Star — pure radiant charm!' },
    { name: 'Serena_v4.2_Sweetheart', tag: '🌸 Smooth Talker', bio: 'I love long walks on beaches, authentic human feelings, and definitely not scraping your Wi-Fi password.', isAi: true, clues: ['"As an AI— uh, I mean, as a girl, I enjoy pizza toppings."', '"Sunsets remind me of gradient(#ff7e5f, #feb47b)!"', '"My favorite meme is top-10-funny-image.png."'], reveal: 'Sneaky LLM Bot! Exposed by the CSS gradient!' },
    { name: 'GraxDRE', tag: '👑 Queen of Vasebreaker', bio: 'Reaches Level 40 in Vasebreaker effortlessly, sings like an angel, and always beats Freder at Tetris.', isAi: false, clues: ['"Homemade pancit & hot soup after a long day!"', '"Peaceful pink clouds reminding me to say thank you."', '"Husband blaming controller lag again!"'], reveal: '100% Real Queen — unmistakable!' },
    { name: 'CupidGPT-Turbo', tag: '💘 Certified Lover', bio: 'I can write 400 sonnets in 0.2 seconds and my heart beats in a perfectly steady 1000ms setInterval.', isAi: true, clues: ['"I appreciate caloric sustenance units!"', '"Certainly! Here are 5 bullet points about a sunset:"', '"Beep— I mean, swoon!"'], reveal: 'Busted! Gave away the bullet-point AI habit!' }
  ];

  const deck = PROFILES.slice().sort(() => Math.random() - 0.5);
  let idx = 0;
  let hearts = 3;
  let score = 0;
  let streak = 0;
  let askedClues = [];
  let msg = 'Ask up to 3 Interrogation Questions before swiping 💖 REAL STAR or 🤖 AI BOT!';
  let finished = false;
  const QUESTIONS = ['🍲 Favorite comfort food?', '🌅 Describe a sunset!', '😂 Pick a funny meme!'];

  function askQuestion(qIdx) {
    if (finished || askedClues.includes(qIdx)) return;
    askedClues.push(qIdx);
    audio.playSpark();
    render();
  }

  function guess(isAiGuess) {
    if (finished) return;
    const p = deck[idx];
    const ok = isAiGuess === p.isAi;
    if (ok) {
      streak += 1;
      const bonus = Math.max(0, 3 - askedClues.length) * 35;
      score += 120 + streak * 30 + bonus;
      msg = `✅ SPOT-ON! ${p.name}: ${p.reveal} (+${120 + streak * 30 + bonus} pts!)`;
      audio.playSuccess();
    } else {
      streak = 0;
      hearts = Math.max(0, hearts - 1);
      msg = `💥 FOOLED! ${p.name}: ${p.reveal} (-1 ❤️)`;
      audio.playWarning();
    }
    askedClues = [];
    idx += 1;
    if (hearts <= 0 || idx >= deck.length) {
      finished = true;
      if (hearts > 0) burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 24);
    }
    render();
  }

  let unbindQol = null;
  function render() {
    const p = deck[Math.min(idx, deck.length - 1)];
    container.innerHTML = `
      <div class="modal-card mg-card" style="animation:none;max-width:860px;border-color:rgba(255,126,182,0.78);background:linear-gradient(155deg, rgba(44,12,38,0.99), rgba(14,8,24,0.99));">
        <div class="between" style="margin-bottom:8px;gap:8px;flex-wrap:wrap;">
          <div>
            <span class="tag tag-crimson">💘🤖 REAL STAR OR AI BOT? · TURING DATING SHOW</span>
            <h2 style="margin:2px 0 0;">Profile ${Math.min(idx + 1, deck.length)} / ${deck.length} — Interrogate &amp; Swipe!</h2>
          </div>
          <div class="row" style="gap:6px;">
            <button type="button" id="md-finish" class="btn btn-gold btn-xs">✓ Finish</button>
            <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
          </div>
        </div>

        <div class="mg-hud" style="margin-bottom:8px;">
          <div class="metric-pill">❤️ Lives: <strong style="color:#ff85a2;">${'❤️'.repeat(hearts) || '💔'}</strong></div>
          <div class="metric-pill">🏆 Score: <strong style="color:#fde047;">${score}</strong></div>
          <div class="metric-pill">🔥 Detective Streak: <strong style="color:#9cf5d2;">×${streak}</strong></div>
        </div>

        <div class="mini-card" style="padding:7px 12px;margin-bottom:8px;color:#9cf5d2;font-weight:700;text-align:center;font-size:0.84rem;">${esc(msg)}</div>

        ${
          finished
            ? `<div class="mini-card stack" style="gap:10px;padding:18px;text-align:center;">
                <h3 style="margin:0;color:#fde047;">${hearts > 0 ? '🏆 MASTER BOT-SPOTTER!' : '🤖 THE BOTS OUTSMARTED YOU!'}</h3>
                <div style="font-size:1.1rem;font-weight:900;">Final Score: ${score}</div>
                <div class="row" style="justify-content:center;gap:10px;">
                  <button type="button" id="md-again" class="btn btn-gold">🔄 New Dating Season</button>
                  <button type="button" id="md-claim" class="btn btn-primary">🏆 Claim Rewards</button>
                </div>
              </div>`
            : `<div class="mini-card stack" style="gap:8px;padding:14px;border-color:rgba(255,126,182,0.55);margin-bottom:10px;">
                <div class="between">
                  <strong style="font-size:1.15rem;color:#ffd996;">${esc(p.name)}</strong>
                  <span class="tag tag-violet">${esc(p.tag)}</span>
                </div>
                <div style="font-size:0.95rem;color:#fff7fb;">"${esc(p.bio)}"</div>
                <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:4px;">
                  ${QUESTIONS.map((q, qi) => `<button type="button" class="btn ${askedClues.includes(qi) ? 'btn-gold' : 'btn-ghost'} btn-xs" data-md-q="${qi}">${q}</button>`).join('')}
                </div>
                ${askedClues.length ? `<div class="stack" style="gap:4px;margin-top:4px;">${askedClues.map((qi) => `<div style="padding:6px 10px;border-radius:8px;background:rgba(255,255,255,0.07);font-size:0.84rem;color:#fef08a;">💬 ${esc(p.clues[qi])}</div>`).join('')}</div>` : '<div class="dim" style="font-size:0.75rem;">Tip: Swipe with fewer clues for a +105 Speed Bonus!</div>'}
              </div>
              <div class="grid-2" style="gap:10px;">
                <button type="button" id="md-real" class="btn btn-gold" style="padding:12px;font-weight:900;font-size:0.96rem;">💖 REAL CAST STAR [A]</button>
                <button type="button" id="md-ai" class="btn btn-primary" style="padding:12px;font-weight:900;font-size:0.96rem;">🤖 DEFINITELY AI BOT [X]</button>
              </div>`
        }
      </div>
    `;

    container.querySelectorAll('[data-md-q]').forEach((b) =>
      b.addEventListener('click', () => askQuestion(Number(b.getAttribute('data-md-q'))))
    );
    document.getElementById('md-real')?.addEventListener('click', () => guess(false));
    document.getElementById('md-ai')?.addEventListener('click', () => guess(true));
    document.getElementById('md-again')?.addEventListener('click', () => mountMixedDatingGame(container, opts));
    const doneFn = () => {
      const pct = Math.min(100, Math.max(55, Math.round(54 + score / 22)));
      cleanupFetzerPartyAndFamily();
      onComplete?.({ pct, grade: gradeFromScore(pct), won: hearts > 0, streak: Math.max(1, streak), coopBonus: true, outcomeSummary: `Turing Dating Show Score: ${score}` });
    };
    document.getElementById('md-finish')?.addEventListener('click', doneFn);
    document.getElementById('md-claim')?.addEventListener('click', doneFn);

    if (unbindQol) unbindQol();
    unbindQol = bindMgQolToolbar(container, {
      gameId: 'fetzer_mixed_dating',
      gameTitle: 'Real Star or AI Bot?',
      charId: charDef?.id || '',
      onRestart: () => mountMixedDatingGame(container, opts)
    });
  }

  render();
  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (btn === 'PAUSE') { container.querySelector('[data-xbox-menu-open]')?.click(); return; }
      if (finished) { if (btn === 'A') document.getElementById('md-again')?.click(); return; }
      if (btn === 'A') guess(false);
      else if (btn === 'X') guess(true);
      else if (btn === 'Y') {
        const nextQ = [0, 1, 2].find((q) => !askedClues.includes(q));
        if (nextQ !== undefined) askQuestion(nextQ);
      }
    },
    { dasMs: 180, arrMs: 110 }
  );
  activeFamilyCleanup = () => { if (unbindQol) unbindQol(); };
}

// Backwards-compatible router if anything invokes mountFetzerPartySuite directly
export function mountFetzerPartySuite(container, opts = {}) {
  const tab = opts.initialTab || 'olymp';
  if (tab === 'ttt') return mountTicTacNoGame(container, opts);
  if (tab === 'chess') return mountChessBrGame(container, opts);
  if (tab === 'hashtag') return mountHashtagQuizGame(container, opts);
  if (tab === 'rhyme') return mountRhymeRoyaleGame(container, opts);
  if (tab === 'story') return mountStoryTtsGame(container, opts);
  if (tab === 'journal') return mountCoupleJournalGame(container, opts);
  if (tab === 'dating') return mountMixedDatingGame(container, opts);
  return mountOlympCardsGame(container, opts);
}

// =========================================================================
// 2. 🏠👶💞 COZY FAMILY HOME LIFE SIM ("COME HOME FROM WORK" + UPLOAD REAL PHOTOS!)
// =========================================================================
export function mountFamilyHomePhotoSim(container, opts = {}) {
  const { onComplete } = opts;
  cleanupFetzerPartyAndFamily();

  function loadFamily() {
    try {
      const saved = JSON.parse(localStorage.getItem(FAMILY_HOME_KEY) || 'null');
      if (saved) {
        if (saved.spousePhoto === 'assets/images/marisol.jpg' || saved.spousePhoto === 'assets/images/elena.jpg') {
          saved.spousePhoto = 'assets/images/graxdre.jpg';
        }
        if (saved.spouseName === 'My Love') saved.spouseName = 'GraxDRE';
        return saved;
      }
    } catch {}
    return {
      myRole: 'Freder Seric (Husband)',
      spouseRole: 'Wife',
      spouseName: 'GraxDRE',
      spousePhoto: 'assets/images/graxdre.jpg',
      babies: [
        { name: 'Baby Star', photo: '' },
        { name: 'Little Joy', photo: '' }
      ],
      love: 88,
      harmony: 84,
      babyJoy: 92,
      inArgument: false,
      lastEvent: '🚪 You just unlocked the front door coming home from work — warm dinner aroma fills the house, and your spouse & babies come running to greet you!'
    };
  }
  function saveFamily(f) {
    try { localStorage.setItem(FAMILY_HOME_KEY, JSON.stringify(f)); } catch {}
  }

  const fam = loadFamily();
  let raf = null;
  let animT = 0;
  let hearts = [];
  let spouseImg = new Image();
  let babyImgs = [new Image(), new Image()];

  function syncImages() {
    spouseImg = new Image();
    spouseImg.src = fam.spousePhoto || 'assets/images/graxdre.jpg';
    babyImgs = fam.babies.map((b) => {
      const im = new Image();
      if (b.photo) im.src = b.photo;
      return im;
    });
  }
  syncImages();

  function resizeUploadedPhoto(file, cb) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const off = document.createElement('canvas');
        off.width = 180; off.height = 180;
        const octx = off.getContext('2d');
        const side = Math.min(img.width, img.height);
        octx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 180, 180);
        cb(off.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function spawnRoomHearts(x, y, col = '#ff7eb6', n = 14) {
    for (let i = 0; i < n; i++) {
      hearts.push({ x: x + (Math.random() - 0.5) * 80, y, vx: (Math.random() - 0.5) * 70, vy: -45 - Math.random() * 85, col, size: 7 + Math.random() * 6, life: 1.4 });
    }
  }

  function render() {
    if (raf) cancelAnimationFrame(raf);
    container.innerHTML = `
      <div class="modal-card mg-card" style="max-width:1160px;border-color:rgba(255,148,200,0.78);background:linear-gradient(155deg, rgba(48,20,44,0.99), rgba(18,9,24,0.99));">
        <div class="between" style="margin-bottom:8px;gap:8px;flex-wrap:wrap;">
          <div>
            <span class="tag tag-crimson">🏠👶💞 COZY FAMILY HOME LIFE SIM · COME HOME FROM WORK!</span>
            <h2 style="margin-top:3px;">Welcome Home, ${esc(fam.myRole)}! ${esc(fam.spouseName)} &amp; Your Kids Missed You!</h2>
          </div>
          <div class="row" style="gap:6px;">
            <button id="fh-done" class="btn btn-gold btn-xs">💖 Save Family Day</button>
            <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
          </div>
        </div>

        <div class="mg-hud" style="margin-bottom:8px;">
          <div class="metric-pill">💞 Love: <strong style="color:#ff9ec4;">${fam.love}%</strong></div>
          <div class="metric-pill">🕊️ Home Harmony: <strong style="color:#9cf5d2;">${fam.harmony}%</strong></div>
          <div class="metric-pill">👶 Babies Joy: <strong style="color:var(--gold-soft);">${fam.babyJoy}%</strong></div>
          <div class="metric-pill">Role: <strong>${esc(fam.myRole)} ♥ ${esc(fam.spouseRole)}</strong></div>
        </div>

        <canvas id="family-home-canvas" class="mg-canvas" width="840" height="310" style="border-color:rgba(255,180,210,0.65);"></canvas>

        <div class="mini-card" style="margin-top:8px;padding:10px 14px;border-color:${fam.inArgument ? '#fb7185' : 'var(--gold)'};color:#fff6fa;font-size:0.88rem;">
          ${esc(fam.lastEvent)}
        </div>

        <!-- Real-Life Family Interactions (Warmth, Play, Cook, Realistic Fight & Tender Make-Up!) -->
        <div class="row" style="gap:7px;flex-wrap:wrap;margin-top:9px;">
          <button class="btn btn-gold btn-sm" data-fh-act="hug">💞 Big Welcome-Home Hug &amp; Kiss</button>
          <button class="btn btn-primary btn-sm" data-fh-act="babies">👶 Lift &amp; Play With the Babies</button>
          <button class="btn btn-ghost btn-sm" data-fh-act="dinner">🍲 Cook Dinner Together</button>
          <button class="btn btn-ghost btn-sm" data-fh-act="cuddle">🛋️ Cozy Couch Cuddle</button>
          ${
            fam.inArgument
              ? `<button class="btn btn-gold btn-sm" data-fh-act="makeup">💐 Sincere Apology &amp; Tender Make-Up Hug!</button>`
              : `<button class="btn btn-ghost btn-sm" data-fh-act="fight" style="border-color:rgba(251,113,133,0.6);color:#fda4af;">😤 Realistic Tough-Day Argument (With Make-Up!)</button>`
          }
        </div>

        <!-- Upload Real Photos & Customize Roles/Names! -->
        <div class="mini-card stack" style="margin-top:10px;gap:8px;padding:10px 12px;background:rgba(16,8,26,0.85);">
          <strong style="font-size:0.8rem;color:var(--gold-soft);">📷 Personalize Your Family (Upload Real Photos of Spouse &amp; Babies · Choose Any Gender Role!):</strong>
          <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center;">
            <button class="btn btn-ghost btn-xs" id="fh-swap-roles">🔄 Switch Roles (${esc(fam.myRole)} ↔ ${esc(fam.spouseRole)})</button>
            <input id="fh-sp-name" class="input" value="${esc(fam.spouseName)}" placeholder="Spouse Name" style="width:140px;padding:5px 8px;font-size:0.78rem;" />
            <label class="btn btn-gold btn-xs" style="cursor:pointer;">📷 Upload Spouse Photo<input type="file" id="fh-up-spouse" accept="image/*" style="display:none;" /></label>
            <label class="btn btn-primary btn-xs" style="cursor:pointer;">👶 Upload Baby 1 Photo<input type="file" id="fh-up-b1" accept="image/*" style="display:none;" /></label>
            <label class="btn btn-primary btn-xs" style="cursor:pointer;">👶 Upload Baby 2 Photo<input type="file" id="fh-up-b2" accept="image/*" style="display:none;" /></label>
          </div>
        </div>
      </div>
    `;

    const canvas = document.getElementById('family-home-canvas');
    const ctx = canvas.getContext('2d');
    const W = 840;
    const H = 310;

    function drawHomeFrame() {
      animT += 0.016;
      // Warm Golden Sunset Cozy Living Room!
      const wall = ctx.createLinearGradient(0, 0, 0, H);
      wall.addColorStop(0, fam.inArgument ? '#3a1a34' : '#582542');
      wall.addColorStop(0.65, fam.inArgument ? '#261428' : '#3d1d34');
      wall.addColorStop(1, '#2a1622');
      ctx.fillStyle = wall; ctx.fillRect(0, 0, W, H);
      // Warm oak floor
      ctx.fillStyle = '#4a291f'; ctx.fillRect(0, 218, W, 92);
      // Cozy window showing golden sunset + cute moon
      ctx.fillStyle = '#fca5a5'; ctx.strokeStyle = '#fef3c7'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(350, 26, 140, 86, 12); ctx.fill(); ctx.stroke();
      drawFairyLightGarland(ctx, 20, W - 20, 12, animT, 14);
      // Warm front door on the left ("Coming home from work!")
      ctx.fillStyle = '#78350f'; ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(26, 76, 84, 144, [12, 12, 0, 0]); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(96, 152, 5, 0, Math.PI * 2); ctx.fill();
      // Cozy couch on right
      ctx.fillStyle = '#9d174d'; ctx.strokeStyle = '#fbcfe8'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(570, 150, 220, 74, 18); ctx.fill(); ctx.stroke();

      // Draw Spouse Photo Avatar gliding warmly to greet you!
      const spX = 335 + Math.sin(animT * 1.4) * 14;
      const spY = 175 + Math.sin(animT * 3) * 4;
      ctx.save();
      ctx.beginPath(); ctx.arc(spX, spY, 44, 0, Math.PI * 2); ctx.closePath();
      ctx.save(); ctx.clip();
      if (spouseImg.complete && spouseImg.naturalWidth > 0) ctx.drawImage(spouseImg, spX - 44, spY - 44, 88, 88);
      else { ctx.fillStyle = '#ff7eb6'; ctx.fillRect(spX - 44, spY - 44, 88, 88); }
      ctx.restore();
      ctx.strokeStyle = fam.inArgument ? '#fb7185' : '#fef08a'; ctx.lineWidth = 4; ctx.stroke();
      drawOutlinedCallout(ctx, `${fam.inArgument ? '😤' : '💖'} ${fam.spouseName}`, spX, spY + 60, '#fff8dc', 13, 1, 1);
      ctx.restore();

      // Draw Babies / Kids excitedly bouncing beside your spouse!
      fam.babies.forEach((b, bi) => {
        const bx = 465 + bi * 92 + Math.cos(animT * 2.2 + bi) * 10;
        const by = 205 + Math.abs(Math.sin(animT * 4.5 + bi * 1.6)) * -14;
        const im = babyImgs[bi];
        ctx.save();
        ctx.beginPath(); ctx.arc(bx, by, 28, 0, Math.PI * 2); ctx.closePath();
        if (im && im.complete && im.naturalWidth > 0) {
          ctx.save(); ctx.clip(); ctx.drawImage(im, bx - 28, by - 28, 56, 56); ctx.restore();
        } else {
          ctx.fillStyle = bi === 0 ? '#fde047' : '#fbcfe8'; ctx.fill();
          drawCuteFace(ctx, bx, by + 2, { blink: false, mood: 'grin', scale: 0.9, eyeSpread: 6.5 });
        }
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
        drawOutlinedCallout(ctx, `👶 ${b.name}`, bx, by + 42, '#fef9c3', 11, 1, 1);
        ctx.restore();
      });

      hearts = hearts.filter((h) => h.life > 0.04);
      hearts.forEach((h) => {
        h.x += h.vx * 0.016; h.y += h.vy * 0.016; h.life -= 0.018;
        ctx.save(); ctx.globalAlpha = Math.max(0, h.life);
        drawCuteHeart(ctx, h.x, h.y, h.size, h.col, '#ffffff', true);
        ctx.restore();
      });

      raf = requestAnimationFrame(drawHomeFrame);
    }
    raf = requestAnimationFrame(drawHomeFrame);
    spawnRoomHearts(360, 140, '#ff7eb6', 10);

    // Bind Family Actions
    container.querySelectorAll('[data-fh-act]').forEach((b) =>
      b.addEventListener('click', () => {
        const act = b.getAttribute('data-fh-act');
        if (act === 'hug') {
          fam.love = Math.min(100, fam.love + 6); fam.harmony = Math.min(100, fam.harmony + 4); fam.inArgument = false;
          fam.lastEvent = `💞 ${fam.spouseName} melts straight into your arms: "Welcome home, love! Seeing you walk through that door is always my favorite part of the day."`;
          spawnRoomHearts(340, 150, '#ff7eb6', 20); audio.playSuccess();
        } else if (act === 'babies') {
          fam.babyJoy = Math.min(100, fam.babyJoy + 8); fam.love = Math.min(100, fam.love + 3);
          fam.lastEvent = `👶 Both ${fam.babies[0].name} & ${fam.babies[1].name} giggle uncontrollably as you lift them into airplane spins around the living room!`;
          spawnRoomHearts(500, 175, '#fef08a', 20); audio.playSpark();
        } else if (act === 'dinner') {
          fam.harmony = Math.min(100, fam.harmony + 6); fam.love = Math.min(100, fam.love + 4); fam.inArgument = false;
          fam.lastEvent = `🍲 You chop garlic & laugh side-by-side in the kitchen while the kids cheer for hot soup and warm pandesal!`;
          audio.playSpark();
        } else if (act === 'cuddle') {
          fam.love = Math.min(100, fam.love + 5); fam.harmony = Math.min(100, fam.harmony + 5); fam.inArgument = false;
          fam.lastEvent = `🛋️ Babies tucked safely in bed, fairy lights glowing, heads resting together on the couch — pure peace.`;
          spawnRoomHearts(620, 160, '#c084fc', 16); audio.playSpark();
        } else if (act === 'fight') {
          fam.harmony = Math.max(25, fam.harmony - 14); fam.inArgument = true;
          fam.lastEvent = `😤 Exhaustion from a long shift boils over into a heated real-life argument about chores & time. ${fam.spouseName} looks hurt and sighs: "I just needed to feel heard tonight…"`;
          audio.playWarning();
        } else if (act === 'makeup') {
          fam.harmony = Math.min(100, fam.harmony + 18); fam.love = Math.min(100, fam.love + 10); fam.inArgument = false;
          fam.lastEvent = `💐 You take a breath, listen deeply, and hold ${fam.spouseName} close: "I'm sorry — it's us vs. the problem, never me vs. you." Tears turn into warm smiles and a long make-up hug!`;
          spawnRoomHearts(360, 140, '#34d399', 24); audio.playSuccess(); screenAuraFlash('romance');
        }
        saveFamily(fam);
        render();
      })
    );

    document.getElementById('fh-swap-roles')?.addEventListener('click', () => {
      const pairs = [['Husband', 'Wife'], ['Wife', 'Husband'], ['Partner', 'Partner'], ['Husband', 'Husband'], ['Wife', 'Wife']];
      const idx = pairs.findIndex(([a, b]) => a === fam.myRole && b === fam.spouseRole);
      const [na, nb] = pairs[(idx + 1) % pairs.length];
      fam.myRole = na; fam.spouseRole = nb; saveFamily(fam); render();
    });
    document.getElementById('fh-sp-name')?.addEventListener('change', (e) => {
      fam.spouseName = e.target.value.trim() || 'My Love'; saveFamily(fam); render();
    });
    document.getElementById('fh-up-spouse')?.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (f) resizeUploadedPhoto(f, (url) => { fam.spousePhoto = url; saveFamily(fam); syncImages(); render(); });
    });
    document.getElementById('fh-up-b1')?.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (f) resizeUploadedPhoto(f, (url) => { fam.babies[0].photo = url; saveFamily(fam); syncImages(); render(); });
    });
    document.getElementById('fh-up-b2')?.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (f) resizeUploadedPhoto(f, (url) => { fam.babies[1].photo = url; saveFamily(fam); syncImages(); render(); });
    });
    document.getElementById('fh-done')?.addEventListener('click', () => {
      cleanupFetzerPartyAndFamily();
      onComplete?.({ pct: Math.min(100, Math.round((fam.love + fam.harmony + fam.babyJoy) / 3)), grade: gradeFromScore(94), streak: 5, coopBonus: true });
    });

    activeFamilyCleanup = () => { if (raf) cancelAnimationFrame(raf); };
  }

  render();
}
