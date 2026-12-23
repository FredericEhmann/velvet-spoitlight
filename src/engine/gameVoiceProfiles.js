// Velvet & Spotlight — 🎙️ UNIVERSAL PER-GAME VOICE PROFILE ENGINE (ALL 78+ GAMES · EN + DE!)
// Ensures EVERY SINGLE GAME across the entire Velvet Arcade, 3D Sports/Racing/Fighters, Card Games,
// Strategy/RTS/MOBA/TD, Board/Puzzle/Party, Studio/Empire, Romance & Real-Life Tasks has authentic,
// game-fitting AI Ally, Opponent, Tactical Callout, Coaching, and Banner voices —
// while preserving each character's unique personality (Submissive / Dominant / Psycho Harley / Evil Twin / Switch),
// cultural dialect exclamations & endearments, and strict Date vs. Friend mode!

export function resolveGameVoiceDomain(gameId = '') {
  const raw = String(gameId || '').toLowerCase().trim();
  if (!raw || raw === 'arcade') return 'generic';

  // Counter-Strike Dust 2 already has its own deeply dedicated handler in characterReactionVoice.js & germanVoiceLines.js
  if (/dust2|^cs_|arcade_cs|counter/.test(raw)) return 'cs_dust2';

  // 3D Sports, Racing & Combat
  if (/rocket_league|rocketleague/.test(raw)) return 'rocket_league';
  if (/trackmania/.test(raw)) return 'trackmania';
  if (/fifa|soccer|football/.test(raw)) return 'fifa_3d';
  if (/f1|formula/.test(raw)) return 'f1_3d';
  if (/gt_3d|gran_turismo|turismo/.test(raw)) return 'gt_3d';
  if (/kart/.test(raw)) return 'kart_racing';
  if (/skate|thps/.test(raw)) return 'skatepark';
  if (/soulcalibur|calibur/.test(raw)) return 'soulcalibur_3d';
  if (/mvc2|marvel_vs|fighting/.test(raw)) return 'mvc2_fighter';
  if (/wow_3d|dungeon|azeroth/.test(raw)) return 'wow_dungeon';

  // Card, Deckbuilder & Dice-Card Games
  if (/creature_crush|creaturecrush/.test(raw)) return 'creature_crush';
  if (/petty_ungodliness|ungodliness/.test(raw)) return 'petty_ungodliness';
  if (/magic_2v2|mtg/.test(raw)) return 'magic_2v2';
  if (/hearthstone/.test(raw)) return 'hearthstone_2v2';
  if (/spire/.test(raw)) return 'velvet_spire';
  if (/olymp_cards|cards_party/.test(raw)) return 'party_cards';

  // RTS, MOBA & Tower Defense / Lane Strategy
  if (/zerg|starcraft|warcraft|swarmcraft/.test(raw)) return 'rts_sc2_wc3';
  if (/moba|velvet_legends|mobile_legends/.test(raw)) return 'moba';
  if (/element_td/.test(raw)) return 'element_td';
  if (/legion_td/.test(raw)) return 'legion_td';
  if (/clash_royale/.test(raw)) return 'clash_royale';
  if (/vase_smasher|vasebreaker|pvz/.test(raw)) return 'vase_smasher';
  if (/bug_bomber|bomber/.test(raw)) return 'bug_bomber';

  // Action, Platformer & Arcade Classics
  if (/mario_maker/.test(raw)) return 'mario_maker';
  if (/pacman/.test(raw)) return 'pacman_256';
  if (/contra/.test(raw)) return 'contra_run';
  if (/vampire/.test(raw)) return 'vampire_survivors';
  if (/ambush/.test(raw)) return 'infantry_ambush';
  if (/brick_breaker/.test(raw)) return 'brick_breaker';
  if (/tennis/.test(raw)) return 'tennis';
  if (/hangtime|basketball/.test(raw)) return 'basketball_hangtime';
  if (/paperio/.test(raw)) return 'paperio';
  if (/jumprun/.test(raw)) return 'jumprun';
  if (/memes/.test(raw)) return 'avoiding_memes';

  // Board, Puzzle & Word Games
  if (/chess/.test(raw)) return 'chess_2v2';
  if (/sudoku/.test(raw)) return 'sudoku_2v2';
  if (/tetris/.test(raw)) return 'tetris';
  if (/jewel|bejeweled|baby_puzzle/.test(raw)) return 'match3_puzzle';
  if (/wordle/.test(raw)) return 'wordle';
  if (/boggle/.test(raw)) return 'boggle_2v2';
  if (/tictac/.test(raw)) return 'tictacno';

  // Co-Op Lifestyle, Chores, Cooking & Real-World Tasks
  if (/chore_2v2/.test(raw)) return 'chore_rush';
  if (/real_life_tasks/.test(raw)) return 'real_life_tasks';
  if (/merienda|kitchen|cook/.test(raw)) return 'cooking_kitchen';

  // Music, Rhythm, Karaoke, Rap & Video Production
  if (/heartbeat_harmony|rhythm/.test(raw)) return 'rhythm_harmony';
  if (/karaoke|gospel_opm/.test(raw)) return 'karaoke_singing';
  if (/rap_studio/.test(raw)) return 'rap_studio';
  if (/mv_editor|music_video/.test(raw)) return 'music_video';
  if (/ilonggo/.test(raw)) return 'ilonggo_learn';

  // Quiz, Party & Trivia
  if (/millionaire|hashtag|rhyme|story_tts/.test(raw)) return 'quiz_party';

  // Wrestling MyGM & Empire / Studio / Career Sims
  if (/mygm/.test(raw)) return 'mygm_wrestling';
  if (/mega_ventures|tv_movies|indie_game|sports_esports|care_cs|police_vs_crime|after_dark|bands_coaching|casting_audition|event_ops|musicals_stage|conscience_ops|mastery_dojo/.test(raw)) {
    return 'studio_empire';
  }

  // Romance, Cozy, BDSM, Everyday & Family Sims
  if (/romance|bdsm|kink|everyday|sanctuary|couple_bridge|live_coop|dating|journal|family_home|dream_chat/.test(raw)) {
    return 'romance_sensual';
  }

  return 'generic';
}

// =========================================================================
// GAME-SPECIFIC BANNERS (replaces generic "DOUBLE KILL" / "HP" in non-combat games!)
// =========================================================================
export const GAME_BANNER_STYLES = {
  rocket_league: {
    killTitle: '💥 SUPERSONIC POWER-SHOT!!', killSub: 'Ripped a rocket cannon straight past their keeper!',
    multiTitle: '🚀 AERIAL BANGER!!', multiSub: 'Flip-reset cannon straight into the upper ninety!',
    bigTitle: '⚽🚀 ROCKET GOAL!!', bigSub: 'Goal explosion shook the entire arena!',
    moveTitle: '🔥 NICE SHOT!!', tone: 'gold'
  },
  trackmania: {
    killTitle: '⚡ TURBO RECORD!!', killSub: 'Blazing fullspeed split — flying ahead of the ghost!',
    multiTitle: '💚 AUTHOR PACE!!', multiSub: 'Clean Neo-Drift and mega-ramp landing!',
    bigTitle: '🛫 HUGE AIRTIME!!', bigSub: 'Reactor boost nailed the skyway gap!',
    moveTitle: '🏁 PURPLE SPLIT!!', tone: 'emerald'
  },
  fifa_3d: {
    killTitle: '⚽ GOOOAL!!', killSub: 'Clinical finish straight into the top corner!',
    multiTitle: '⚽🔥 BRACE — UNSTOPPABLE!!', multiSub: 'Back-to-back goals tearing their defense apart!',
    bigTitle: '🎯 HUGE CHANCE!!', bigSub: 'Sliced their backline wide open!',
    moveTitle: '⚡ TIKI-TAKA!!', tone: 'emerald'
  },
  f1_3d: {
    killTitle: '🏎️ CLEAN OVERTAKE!!', killSub: 'DRS open — blew right past them on the straight!',
    multiTitle: '🏎️🔥 DOUBLE OVERTAKE!!', multiSub: 'Late on the brakes — two cars passed in one corner!',
    bigTitle: '🟣 PURPLE SECTOR!!', bigSub: 'Fastest lap pace on the grid!',
    moveTitle: '⚡ PERFECT APEX!!', tone: 'crimson'
  },
  gt_3d: {
    killTitle: '🏁 SUPERCAR PASS!!', killSub: 'Slipstreamed clean through the apex!',
    multiTitle: '🏎️💨 PACK SHREDDED!!', multiSub: 'Left the whole GT3 field in your exhaust!',
    bigTitle: '⚡ FASTEST SPLIT!!', bigSub: 'Trail-braking perfection through the chicane!',
    moveTitle: '🏁 CLEAN LINE!!', tone: 'gold'
  },
  kart_racing: {
    killTitle: '🐢 SHELL SNIPE!!', killSub: 'Direct hit — rival spun right out!',
    multiTitle: '🌈 DOUBLE SPIN-OUT!!', multiSub: 'Star-power drift chaos across the track!',
    bigTitle: '⚡ TURBO DRIFT!!', bigSub: 'Blazing boost pad chain!',
    moveTitle: '🍄 BOOST PAD!!', tone: 'gold'
  },
  skatepark: {
    killTitle: '🛹 SICK COMBO!!', killSub: 'Nailed the rail grind and stuck the landing!',
    multiTitle: '🔥 MONSTER TRICK LINE!!', multiSub: 'Insane multiplier across the whole halfpipe!',
    bigTitle: '⚡ SPECIAL TRICK!!', bigSub: 'Huge air and flawless manual bridge!',
    moveTitle: '🛹 CLEAN LANDING!!', tone: 'gold'
  },
  soulcalibur_3d: {
    killTitle: '⚔️ RING OUT!!', killSub: 'Launched straight off the arena edge!',
    multiTitle: '🔥 CRITICAL EDGE K.O.!!', multiSub: 'Devastating Soul Charge weapon combo!',
    bigTitle: '🛡️ GUARD IMPACT!!', bigSub: 'Perfect parry into massive counter-slash!',
    moveTitle: '⚔️ SOUL CHARGE!!', tone: 'crimson'
  },
  mvc2_fighter: {
    killTitle: '💥 HYPER K.O.!!', killSub: 'Tag-team assist obliterated their health bar!',
    multiTitle: '⚡ DOUBLE SNAP-BACK!!', multiSub: '100-hit air combo — absolute arcade domination!',
    bigTitle: '🔥 HYPER COMBO!!', bigSub: 'Super meter melted their squad!',
    moveTitle: '⚡ TAG ASSIST!!', tone: 'fire'
  },
  wow_dungeon: {
    killTitle: '🐉 BOSS DOWN!!', killSub: 'Clean tanking, clutch heals, massive Mythic DPS!',
    multiTitle: '⚔️ PACK MELTED!!', multiSub: 'AoE cleave deleted the entire dungeon pull!',
    bigTitle: '💥 MASSIVE CRIT!!', bigSub: '99-parse burst window straight through the boss!',
    moveTitle: '🛡️ CLEAN KICK!!', tone: 'gold'
  },
  creature_crush: {
    killTitle: '💀 CREATURE CRUSHED!!', killSub: 'Sent straight into die Hölle with lethal dice!',
    multiTitle: '🎲🔥 CRUSH CHAIN!!', multiSub: 'Back-to-back Crush flips wrecked their whole Lager!',
    bigTitle: '🎲 PERFECT ROLL!!', bigSub: 'Massive Würfel combo straight to their Feld!',
    moveTitle: '🃏 CRUSH FLIP!!', tone: 'crimson'
  },
  petty_ungodliness: {
    killTitle: '🏛️ PLACE OF POWER LOCKED!!', killSub: 'Out-powered their pantheon at the location!',
    multiTitle: '✨ HOLLOW AWAKENING!!', multiSub: 'Cosmic retail-god combo flipped two locations at once!',
    bigTitle: '⚡ DIVINE SNAP!!', bigSub: 'Huge artifact & rune power surge!',
    moveTitle: '🏛️ RUNE SURGE!!', tone: 'legendary'
  },
  chess_2v2: {
    killTitle: '♟️ BRILLIANT CAPTURE!!', killSub: 'Piece sent straight to your partner’s Bughouse reserve!',
    multiTitle: '👑 CHECKMATE ATTACK!!', multiSub: 'Twin-board tactical fork — their King has nowhere to hide!',
    bigTitle: '♞ GRANDMASTER FORK!!', bigSub: 'Devastating Bughouse drop shattered their defense!',
    moveTitle: '♟️ SHARP MOVE!!', tone: 'gold'
  },
  sudoku_2v2: {
    killTitle: '🔢 3×3 BOX COMPLETED!!', killSub: 'Zero mistakes — locked the grid down clean!',
    multiTitle: '🧠 GENIUS SOLVE STREAK!!', multiSub: 'Blazing deduction speed leaving rivals behind!',
    bigTitle: '⚡ ROW & COLUMN CLEAR!!', bigSub: 'Lightning-fast logic combo!',
    moveTitle: '🔢 CLEAN DIGIT!!', tone: 'emerald'
  },
  tetris: {
    killTitle: '🧱 TETRIS CLEAR!!', killSub: 'Four lines erased — massive garbage wave sent!',
    multiTitle: '⚡ BACK-TO-BACK TETRIS!!', multiSub: 'Unstoppable T-Spin & quad combo pressure!',
    bigTitle: '🔥 HUGE COMBO CLEAR!!', bigSub: 'Stack flattened and rivals buried in garbage!',
    moveTitle: '🧱 CLEAN CLEAR!!', tone: 'gold'
  },
  match3_puzzle: {
    killTitle: '💎 HYPER CASCADE!!', killSub: 'Board exploded in a dazzling gem chain!',
    multiTitle: '✨ MEGA CHAIN REACTION!!', multiSub: 'Power gems detonating nonstop across the board!',
    bigTitle: '💥 BIG GEM CRASH!!', bigSub: 'Huge color cluster cleared in one swap!',
    moveTitle: '💎 SWEET MATCH!!', tone: 'gold'
  },
  wordle: {
    killTitle: '🔤 WORD SOLVED!!', killSub: 'All five green tiles locked in record guesses!',
    multiTitle: '🧠 CLUTCH GENIUS SOLVE!!', multiSub: 'Read every yellow clue like a grandmaster!',
    bigTitle: '🟩 GREEN LETTER LOCK!!', bigSub: 'Nailed the exact letter positions!',
    moveTitle: '🔤 SHARP GUESS!!', tone: 'emerald'
  },
  boggle_2v2: {
    killTitle: '🔤🎲 MONSTER WORD!!', killSub: 'Massive high-letter Boggle gem straight off the dice!',
    multiTitle: '🤝 TEAM WORD SYNC!!', multiSub: 'Back-to-back team word discovery burning up the board!',
    bigTitle: '💎 LONG WORD GEM!!', bigSub: 'Spotted a sneaky diagonal chain the rivals missed!',
    moveTitle: '🔤 NICE FIND!!', tone: 'gold'
  },
  chore_rush: {
    killTitle: '🧹 ZONE SPARKLING!!', killSub: 'Cleaned and tidied faster than the rival team!',
    multiTitle: '✨ SPOTLESS STREAK!!', multiSub: 'Room is gleaming from corner to corner!',
    bigTitle: '🫧 SUPER TIDY COMBO!!', bigSub: 'Huge mess cleared in record time!',
    moveTitle: '✨ NICE & TIDY!!', tone: 'emerald'
  },
  real_life_tasks: {
    killTitle: '✅ REAL-LIFE TASK DONE!!', killSub: 'Leveling up in real life AND earning studio rewards!',
    multiTitle: '🔥 HABIT STREAK ON FIRE!!', multiSub: 'Unstoppable daily consistency!',
    bigTitle: '🌟 PRODUCTIVITY BOOST!!', bigSub: 'Cash, reputation & streak bonus unlocked!',
    moveTitle: '✅ TASK CHECKED!!', tone: 'emerald'
  },
  cooking_kitchen: {
    killTitle: '🍳 FIVE-STAR DISH SERVED!!', killSub: 'Piping hot merienda plated right on time!',
    multiTitle: '🔥 RUSH HOUR MASTERCHEF!!', multiSub: 'Combo orders flying off the counter!',
    bigTitle: '⭐ PERFECT PLATE!!', bigSub: 'Happy customers & massive tip streak!',
    moveTitle: '🍳 SAVORY HIT!!', tone: 'gold'
  },
  element_td: {
    killTitle: '🗼 WAVE VAPORIZED!!', killSub: 'Elemental tower synergy shredded the entire creep wave!',
    multiTitle: '⚡ ELEMENTAL OVERLOAD!!', multiSub: 'Boss creep melted before touching our core!',
    bigTitle: '🔥 TOWER COMBO!!', bigSub: 'Upgraded elements roasting the lane!',
    moveTitle: '🗼 SMART BUILD!!', tone: 'gold'
  },
  legion_td: {
    killTitle: '⚔️ WAVE HELD CLEAN!!', killSub: 'Zero leaks — fighters crushed every attacker!',
    multiTitle: '👑 KING PROTECTED!!', multiSub: 'Huge mercenary send overwhelmed the enemy lane!',
    bigTitle: '🔥 MERCENARY SEND!!', bigSub: 'Enemy lane leaking hard!',
    moveTitle: '🛡️ SOLID FORMATION!!', tone: 'gold'
  },
  clash_royale: {
    killTitle: '👑 CROWN TOWER DOWN!!', killSub: 'Elixir push smashed straight through their Princess Tower!',
    multiTitle: '👑🔥 THREE-CROWN PUSH!!', multiSub: 'Double Elixir steamroll straight to the King Tower!',
    bigTitle: '⚡ POSITIVE ELIXIR TRADE!!', bigSub: 'Counter-push rolling down the bridge!',
    moveTitle: '⚔️ CLEAN COUNTER!!', tone: 'gold'
  },
  brick_breaker: {
    killTitle: '🧱 WALL SHATTERED!!', killSub: 'Multiball storm wiped half the ceiling!',
    multiTitle: '⚡ HYPER MULTIBALL!!', multiSub: 'Bricks exploding nonstop off every paddle bounce!',
    bigTitle: '💥 LASER PADDLE BLAST!!', bigSub: 'Power-up chain shredding tough blocks!',
    moveTitle: '🧱 CLEAN BOUNCE!!', tone: 'gold'
  },
  boggle_2v2: {
    badge: '🔤🎲 BOGGLE 2v2',
    en: {
      start: [
        'Fresh Boggle dice tray! Scan the diagonals, chain long words together, and outscore the rivals!',
        '2v2 Boggle Blitz is live! Spot every hidden word on the board and chain Team Sync bonuses!'
      ],
      good: ['Sharp word find! Our team score is climbing fast!', 'Clean chain across the dice — keep those words flowing!'],
      big: ['HUGE BOGGLE GEM!! What an insane long word straight off the tray!!'],
      hurt: ['Ooh, rivals just snagged a nice word — fire back with a five-letter chain!'],
      victory: ['BOGGLE CHAMPIONS!! Our team spotted way more words and owned the entire board!!'],
      defeat: ['Close word race — shake a fresh tray and let’s crush them next round!'],
      oppStart: ['Our eyes scan every diagonal in seconds — good luck keeping up on this board!'],
      oppHit: ['WHERE DID YOU EVEN SEE THAT WORD?! Stop stealing all the big gems!!'],
      oppHurtPlayer: ['Points piling up on our side — tick-tock on the Boggle timer!'],
      oppLose: ['Outscored on the exact same dice?! Fine, shake the tray again!!'],
      oppWin: ['Board mastered!! Pure Boggle vocabulary domination!']
    },
    de: {
      start: [
        'Frisches Boggle-Brett! Sucht alle Diagonalen ab, kettet lange Wörter und schlagt die Gegner!',
        '2v2 Boggle Blitz startet! Findet gemeinsam möglichst viele Wörter auf dem Brett!'
      ],
      good: ['Starkes Wort gefunden! Unsere Punkte schießen hoch!', 'Saubere Buchstabenkette — weiter so!'],
      big: ['WAS FÜR EIN LANGES WORT!! Absoluter Boggle-Volltreffer!!'],
      hurt: ['Die Gegner punkten — kontert sofort mit einem langen Wort!'],
      victory: ['BOGGLE-SIEG!! Gemeinsam das komplette Würfelbrett abgeräumt!!'],
      defeat: ['Knappes Wortrennen — einmal neu schütteln und Revanche holen!'],
      oppStart: ['Wir sehen jedes lange Wort in Sekunden — viel Glück beim Mithalten!'],
      oppHit: ['WO HABT IHR DIESES WORT GESEHEN?! Hört auf die ganzen Punkte abzuräumen!!'],
      oppHurtPlayer: ['Unser Punktestand zieht davon — die Uhr läuft!'],
      oppLose: ['Auf genau demselben Brett geschlagen?! Noch eine Runde!!'],
      oppWin: ['Wortmeister-Sieg auf dem Boggle-Brett!!']
    }
  },

  tennis: {
    killTitle: '🎾 UNRETURNABLE ACE!!', killSub: 'Blistered straight down the line!',
    multiTitle: '🏆 BREAK POINT WON!!', multiSub: 'Back-to-back cross-court smashes!',
    bigTitle: '⚡ POWER SMASH!!', bigSub: 'Rivals stranded on the wrong side of the court!',
    moveTitle: '🎾 CRISP VOLLEY!!', tone: 'emerald'
  },
  basketball_hangtime: {
    killTitle: '🏀 MONSTER DUNK!!', killSub: 'Shattered the backboard from the free-throw line!',
    multiTitle: '🔥 HE’S ON FIRE!!', multiSub: 'Back-to-back alley-oops lighting up the rim!',
    bigTitle: '⚡ DEEP THREE-POINTER!!', bigSub: 'Nothing but net!',
    moveTitle: '🏀 CLEAN BUCKET!!', tone: 'fire'
  },
  mario_maker: {
    killTitle: '🍄 STAGE CRUSHED!!', killSub: 'Wall-jumps and stomps straight to the flagpole!',
    multiTitle: '⭐ KAIZO PERFECTION!!', multiSub: 'Cleared every spike and shell trap without a scratch!',
    bigTitle: '🔥 SHELL BOUNCE!!', bigSub: 'Clean platforming flow!',
    moveTitle: '⭐ CHECKPOINT!!', tone: 'gold'
  },
  paperio: {
    killTitle: '✂️ RIVAL TAIL SNIPED!!', killSub: 'Eliminated them and claimed their territory!',
    multiTitle: '🗺️ MASSIVE LAND GRAB!!', multiSub: 'Huge chunk of the arena painted in our color!',
    bigTitle: '👑 MAP TAKEOVER!!', bigSub: 'Territory percentage skyrocketing!',
    moveTitle: '🗺️ SAFE LOOP!!', tone: 'emerald'
  },
  vase_smasher: {
    killTitle: '🏺 LANE CLEARED!!', killSub: 'Plants crushed every zombie out of those vases!',
    multiTitle: '🌻 BOSS GARGANTUAR DOWN!!', multiSub: 'Lawn completely defended without losing a mower!',
    bigTitle: '💥 CHERRY BOMB BLAST!!', bigSub: 'Whole zombie lane vaporized!',
    moveTitle: '🌻 SMART PLANT!!', tone: 'emerald'
  },
  rhythm_harmony: {
    killTitle: '🎵 PERFECT GROOVE!!', killSub: 'Locked right into the heartbeat rhythm!',
    multiTitle: '✨ FULL COMBO FEVER!!', multiSub: 'Not a single missed beat — pure synergy!',
    bigTitle: '💖 HARMONY SURGE!!', bigSub: 'Multiplier soaring on the bass drop!',
    moveTitle: '🎵 ON BEAT!!', tone: 'gold'
  },
  karaoke_singing: {
    killTitle: '🎤 GOLDEN NOTE!!', killSub: 'Hit that high note and brought the house down!',
    multiTitle: '🌟 ENCORE OVATION!!', multiSub: 'Crowd is screaming for another chorus!',
    bigTitle: '🎶 VOCAL RUN!!', bigSub: 'Pitch-perfect harmony!',
    moveTitle: '🎤 SMOOTH VOCALS!!', tone: 'gold'
  },
  rap_studio: {
    killTitle: '🎙️ FIRE BARS!!', killSub: 'Double-time flow straight onto the platinum track!',
    multiTitle: '🔥 STUDIO ON FIRE!!', multiSub: 'Beat drop and punchlines hitting 10/10!',
    bigTitle: '🎧 PLATINUM HOOK!!', bigSub: 'Crowd chanting every lyric!',
    moveTitle: '🎙️ CLEAN FLOW!!', tone: 'fire'
  },
  music_video: {
    killTitle: '🎬 VIRAL CUT!!', killSub: 'Lighting, camera angle and beat sync are pure cinema!',
    multiTitle: '🏆 AWARD-WINNING REEL!!', multiSub: 'Millions of views incoming!',
    bigTitle: '✨ CINEMATIC SHOT!!', bigSub: 'Director-level timing!',
    moveTitle: '🎬 CLEAN EDIT!!', tone: 'gold'
  },
  mygm_wrestling: {
    killTitle: '🤼 FIVE-STAR MAIN EVENT!!', killSub: 'Heel vs. Face rivalry blew the roof off the arena!',
    multiTitle: '🏆 RATINGS RECORD SHATTERED!!', multiSub: 'Fans chanting THIS IS AWESOME!!',
    bigTitle: '🔥 SHOW-STEALER MATCH!!', bigSub: 'Perfect class matchup & huge crowd pop!',
    moveTitle: '📋 GENIUS BOOKING!!', tone: 'gold'
  },
  quiz_party: {
    killTitle: '🧠 GENIUS ANSWER!!', killSub: 'Nailed it under pressure without breaking a sweat!',
    multiTitle: '🏆 TRIVIA UNSTOPPABLE!!', multiSub: 'Hot streak leaving every rival speechless!',
    bigTitle: '⚡ CLUTCH BUZZER!!', bigSub: 'Locked in the exact winning answer!',
    moveTitle: '🧠 SHARP MIND!!', tone: 'gold'
  },
  romance_sensual: {
    killTitle: '💋 BREATHLESS SPARK!!', killSub: 'Heartbeats racing in total velvet harmony!',
    multiTitle: '💖 PURE ECSTASY SYNC!!', multiSub: 'Unforgettable chemistry between you two!',
    bigTitle: '✨ VELVET PULSE!!', bigSub: 'Perfect rhythm and devotion!',
    moveTitle: '💕 SWEET SYNC!!', tone: 'legendary'
  },
  studio_empire: {
    killTitle: '🎬 BLOCKBUSTER HIT!!', killSub: 'Critics raving and box-office cash pouring in!',
    multiTitle: '🏆 EMPIRE TAKEOVER!!', multiSub: 'Every venture hitting chart-topping records!',
    bigTitle: '📈 MASSIVE GROWTH!!', bigSub: 'Executive brilliance paying off!',
    moveTitle: '💼 SMART MOVE!!', tone: 'gold'
  },
  pacman_256: {
    killTitle: '👻 GHOST CHOMPED!!', killSub: 'Power Pellet & 256 weapons clearing the neon maze!',
    multiTitle: '💥 256 GLITCH NUKE!!', multiSub: '256 dots in a row — EVERY ghost vaporized!!',
    bigTitle: '⚡ LASER & FIRE COMBO!!', bigSub: 'Outrunning the rising 256 Glitch wave together!',
    moveTitle: '🟡 CLEAN CHAIN!!', tone: 'gold'
  }
};

export function getGameBannerStyle(gameId = '') {
  const domain = resolveGameVoiceDomain(gameId);
  return GAME_BANNER_STYLES[domain] || null;
}

// =========================================================================
// COMPACT PER-DOMAIN VOCABULARY & BESPOKE LINE POOLS (EN + DE)
// Every single one of the 35 game domains speaks its OWN authentic lingo!
// =========================================================================
const GAME_VOICE_BANK = {
  pacman_256: {
    badge: '🟡 PAC-MAN 256',
    en: {
      start: [
        'Waka waka! Outrun the 256 Glitch wave and let us hit a 256-dot nuke together!',
        'Laser, Fire Trail, Freeze — grab every power-up and watch out for Pinky dashing down corridors!',
        'Neon maze is live! Stay ahead of the glitch and grab my Revive Heart if a ghost tags me!'
      ],
      good: [
        'Smooth corner turn! Keep that 256 dot chain alive!',
        'Nice power-up grab — melt those ghosts right off the corridor!',
        'Clean ghost chomp! Push upward ahead of the rising glitch wave!'
      ],
      big: [
        'BOOM!! MASSIVE 256 CHAIN — THE WHOLE MAZE IS LIGHTING UP!!',
        'UNSTOPPABLE!! Laser beams and ghost chomps straight through the labyrinth!!'
      ],
      hurt: [
        'Watch out for Blinky and the 256 Glitch! Grab the glowing Revive Heart ahead!',
        'Close call in that corridor — take the side warp tunnel to shake them!'
      ],
      victory: [
        'HIGH SCORE LEGEND!! We outran the 256 Glitch and owned the entire neon maze!!',
        'WHAT A CO-OP RUN!! Ghosts terrified and 256 chains blazing!!'
      ],
      defeat: [
        'The 256 Glitch caught us — run it back right now and beat that high score!',
        'One more run! Next time we hit the 256 Glitch Nuke twice!'
      ],
      oppStart: ['Waka waka — the 256 Glitch and all six ghosts are right behind you!'],
      oppHit: ['Whoa, stop zapping our ghosts with that Laser!!'],
      oppHurtPlayer: ['Gotcha in the corridor!!'],
      oppLose: ['No way you outran the 256 Glitch that far!'],
      oppWin: ['The 256 Glitch claims another maze run!']
    },
    de: {
      start: [
        'Waka waka! Lauf der 256-Glitch-Welle davon und lass uns die 256er-Kette knacken!',
        'Laser, Feuerspur und Frost — schnapp dir jedes Power-up und pass auf Pinky auf!'
      ],
      good: [
        'Sauber um die Ecke! Halt die 256er-Punktekette am Laufen!',
        'Starkes Power-up — feg die Geister aus dem Gang!'
      ],
      big: ['BOOM!! RIESIGE 256ER-KOMBO — ALLE GEISTER WEGGEFEGT!!'],
      hurt: ['Vorsicht vor der 256-Glitch-Welle! Schnapp dir das Herz vorne zum Wiederbeleben!'],
      victory: ['NEUER HIGHSCORE!! Wir haben den 256-Glitch komplett abgehängt!!'],
      defeat: ['Der 256-Glitch hat uns erwischt — sofort noch eine Runde!'],
      oppStart: ['Die 256-Glitch-Welle kommt!'],
      oppHit: ['Hey, hör auf unsere Geister mit dem Laser zu grillen!'],
      oppHurtPlayer: ['Erwischt im Labyrinth!'],
      oppLose: ['Unglaublicher Highscore!'],
      oppWin: ['Der 256-Glitch hat gewonnen!']
    }
  },
  rocket_league: {
    badge: '🚀 ROCKET COMMS',
    en: {
      start: [
        'Three, two, one, kickoff! Grab the corner hundred-boost and rotate fast!',
        'Ball cam locked, thrusters hot — I will center it off the corner for your aerial shot!',
        'Boost canisters glowing! Let us dominate kickoff and score a supersonic banger!'
      ],
      good: [
        'Clean power-clear off the wall! Grab mid-boost and follow up!',
        'Nice touch! Rotating behind you so you can stay aggressive on the ball!',
        'What a save right off the goal line! Counter-attack wide open now!'
      ],
      big: [
        'WHAT A ROCKET BANGER!! Straight into the top corner with a massive goal explosion!!',
        'CALCULATED!! That dodge-flip aerial shot blew their whole defense off the pitch!!',
        'BOOM! Supersonic bump play and an open-net rocket goal — pure Grand Champion energy!!'
      ],
      hurt: [
        'Close one — grab back-post boost and tighten our rotation on defense!',
        'Shake off that kickoff goal! Reset fast and boom the next ball straight downfield!'
      ],
      victory: [
        'GG WELL PLAYED!! Every aerial, save, and supersonic goal was pure championship Rocket League!',
        'ARENA CHAMPIONS!! The crowd is roaring and our boost trails lit up the whole stadium!'
      ],
      defeat: [
        'Zero-second heartbreak — requeue right now and let us destroy them on kickoff!',
        'Close overtime battle — next match our aerials bury them early!'
      ],
      oppStart: [
        'Hope you know how to fast-aerial — we are dunking every kickoff and taking every corner boost!',
        'No boost for you today — our supersonic rotation owns this whole stadium!'
      ],
      oppHit: [
        'WHAT A SAVE?! Wait — how did you flip-cancel that straight into our top shelf?!',
        'Whoa, stop bumping our keeper and give us a second to grab boost!!'
      ],
      oppHurtPlayer: [
        'WHAT A SAVE! WHAT A SAVE! Straight into your net — watch that goal explosion!!',
        'Calculated!! Left your boost empty and slammed it top bins!'
      ],
      oppLose: ['GG, lucky kickoff pinch! Rematch us right now!'],
      oppWin: ['Ez clap in the arena! Better hit Free Play before next match!']
    },
    de: {
      start: [
        'Drei, zwei, eins, Anstoß! Schnapp dir den Hunderter-Boost in der Ecke und Vollgas!',
        'Ball-Kamera an, Düsen glühen — ich flanke über die Bande für deinen Aerial-Schuss!'
      ],
      good: [
        'Sauberer Befreiungsschlag! Ich rotiere hinter dich — bleib voll drauf!',
        'Was für eine Parade direkt auf der Linie! Jetzt sofort der Konter!'
      ],
      big: [
        'WAS FÜR EIN RAKETEN-TOR!! Direkt mit Dodge-Flip in den Winkel gezimmert!!',
        'TRAUMTOR UND TOR-EXPLOSION!! Überschall-Pass und eiskalt versenkt!!'
      ],
      hurt: [
        'Schnell zurück ins Tor und Boost tanken — wir drehen das sofort!',
        'Kein Stress nach dem Gegentor — beim nächsten Anstoß knallen wir zurück!'
      ],
      victory: [
        'SIEG IN DER ARENA!! Jedes Aerial, jede Parade und jedes Tor war Weltklasse!',
        'GG! Überschall-Dominanz von Anfang bis Ende — ab in die nächste Runde!'
      ],
      defeat: [
        'Knappe Kiste in der Verlängerung — direkt Revanche und diesmal gewinnen wir!',
        'Stark gekämpft — im nächsten Match holen wir uns den Pokal!'
      ],
      oppStart: ['Hoffentlich könnt ihr fliegen — wir schnappen euch jeden Boost weg!'],
      oppHit: ['WIE BITTE GING DER REIN?! Lasst unserem Torwart doch mal kurz Luft!!'],
      oppHurtPlayer: ['TOR!! Eiskalt versenkt — genießt die Explosion!'],
      oppLose: ['GG — das nächste Match holen wir uns zurück!'],
      oppWin: ['Abpfiff — die Arena gehört heute komplett uns!']
    }
  },

  trackmania: {
    badge: '🏁 TM SPLIT',
    en: {
      start: [
        'Three, two, one — full throttle! Hit every turbo strip and chase that Author Medal!',
        'Ghost car loaded on the grid! Nail the Neo-Drifts and keep full speed off the mega-ramps!',
        'Trackmania stadium lights green — tap brake mid-air to stick flat landings and beat the split!'
      ],
      good: [
        'Blue checkpoint split! You are flying tenths ahead of the ghost car!',
        'Silky smooth Neo-Drift through that hairpin — zero speed scrubbed!'
      ],
      big: [
        'AUTHOR TRACKMASTER PACE!! Blistering reactor boost and a flawless mega-ramp landing!!',
        'HUGE NEGATIVE SPLIT!! You just obliterated the ghost across the skyway jump!!'
      ],
      hurt: [
        'Small wall rub — tap checkpoint respawn or instant restart if you want a cleaner Author run!',
        'Stay tight on the apex after the turbo pad so the wall never clips your exit speed!'
      ],
      victory: [
        'FINISH LINE CROSSED — MEDAL SECURED!! Pure Trackmania fullspeed perfection!!',
        'NEW PERSONAL BEST AND TEAM CUP VICTORY!! Not a single millisecond wasted on track!!'
      ],
      defeat: [
        'Just tenths off the target time — hit instant restart and smash that ghost car right now!',
        'Clean lines already — one tighter drift on the final hairpin locks the win!'
      ],
      oppStart: [
        'Try keeping up with our ghost splits — we already have the Author Medal line memorized!',
        'Let us see if you survive the mega-ramp without tapping checkpoint respawn!'
      ],
      oppHit: [
        'HOW ARE YOU HALF A SECOND AHEAD AT THAT CHECKPOINT?! What was that Neo-Drift?!',
        'Unreal reactor jump — our ghost car just got left in the dust!!'
      ],
      oppHurtPlayer: [
        'Red split for you! Better hit instant restart and try catching our ghost again!',
        'Clipped the barrier — our fullspeed run just took the lead!'
      ],
      oppLose: ['Insane Author-medal pace! One more run on the next track!'],
      oppWin: ['Checkered flag! Our combined team time topped the server leaderboard!']
    },
    de: {
      start: [
        'Drei, zwei, eins — Vollgas! Jeden Turbo-Streifen mitnehmen und ab zur Autoren-Medaille!',
        'Geist-Auto steht bereit! Saubere Drifts und volle Kanne über die Mega-Rampe!'
      ],
      good: [
        'Blauer Checkpoint-Split! Du liegst voll vor dem Ghost-Auto!',
        'Butterweicher Drift durch die Kurve — null Speed verloren!'
      ],
      big: [
        'AUTOREN-MEDAILLEN-TEMPO!! Perfekter Reaktor-Sprung und Mega-Landung!!',
        'WAHNSINNS-SPLIT!! Den Geist einfach komplett stehen gelassen!!'
      ],
      hurt: [
        'Kurz die Bande gestreift — mit Checkpoint-Respawn oder Neustart sofort wieder auf Bestzeit!',
        'Nach dem Turbo eng am Scheitelpunkt bleiben, dann fliegst du durch!'
      ],
      victory: [
        'IM ZIEL — MEDAILLE UND SIEG!! Absolute Trackmania-Bestzeit!!',
        'NEUE PERSÖNLICHE BESTZEIT!! Jede Kurve und jeder Sprung hat gesessen!!'
      ],
      defeat: [
        'Nur ein paar Zehntel hinter der Bestzeit — direkt Neustart und den Geist schlagen!',
        'Starke Linie — ein noch saubererer Drift und der Sieg gehört uns!'
      ],
      oppStart: ['Versuch mal an unserem Ghost dranzubleiben — wir fahren Autoren-Tempo!'],
      oppHit: ['WIE BIST DU SO SCHNELL DURCH DEN CHECKPOINT GEFLOGEN?!'],
      oppHurtPlayer: ['Roter Split für dich! Unser Ghost zieht vorne weg!'],
      oppLose: ['Kranke Bestzeit! Auf der nächsten Strecke holen wir dich!'],
      oppWin: ['Zieleinlauf — unsere Teamzeit dominiert das Leaderboard!']
    }
  },

  fifa_3d: {
    badge: '⚽ PITCH CALL',
    en: {
      start: [
        'Kickoff under the stadium lights! Make diagonal runs and call for the through-ball!',
        'Formation set, boots laced — pass sharp, work the flanks, and bury our chances!',
        'Full 11v11 stadium atmosphere — press high, link passes, and own the midfield!'
      ],
      good: [
        'Crisp one-two pass! Love that movement into space!',
        'Smart positioning on the wing — keep pulling their defenders out of shape!',
        'Clean tackle and instant counter-attack! Keep the ball moving!'
      ],
      big: [
        'WHAT A SCREAMER INTO THE TOP CORNER!! The keeper never stood a chance!!',
        'GOOOAL!! Pure tiki-taka brilliance from midfield straight into the back of the net!!',
        'Unreal nutmeg and laser cross! Their backline is completely dizzy!!'
      ],
      hurt: [
        'Track back on defense — close down their striker before they shoot!',
        'Tighten up the back four! Cut off their passing lane to the box!',
        'Shake off that goal — reset from kickoff and answer right back!'
      ],
      victory: [
        'FULL-TIME WHISTLE — WE LIFT THE TROPHY!! Every pass, tackle, and goal was pure magic!',
        'STADIUM CHAMPIONS!! What a dominant football clinic from kickoff to stoppage time!'
      ],
      defeat: [
        'Tough result at the final whistle — lace right back up for the second leg and take the cup!',
        'Close match on the pitch — next game our finishing buries them early!'
      ],
      oppStart: [
        'Hope your keeper stretched today — our strikers are banging in top-corner goals all match!',
        'Welcome to our pitch — try keeping possession against our high press!'
      ],
      oppHit: [
        'HOW DID THAT CURL INTO THE TOP CORNER?! Mark the runner next time!!',
        'Offside?! No way — our defenders just got completely turned inside out!!'
      ],
      oppHurtPlayer: [
        'GOOOAL!! Straight past your keeper — hear that away crowd roar!!',
        'Sliced right through your defense! Back to the center circle you go!'
      ],
      oppLose: ['Ref blew full time?! Fine — rematch at our home stadium next!'],
      oppWin: ['Full-time dominance! Three points and the match ball are ours!']
    },
    de: {
      start: [
        'Anpfiff im Flutlicht! Lauf dich auf dem Flügel frei und fordere den Steilpass!',
        'Elf gegen Elf — scharfe Doppelpässe, Flanken und eiskalt vor dem Tor!'
      ],
      good: [
        'Traumpass in die Schnittstelle! Super Laufweg in den freien Raum!',
        'Sauberer Zweikampf und direkt der Konter — starkes Stellungsspiel!'
      ],
      big: [
        'TOOOOR!! Direkt in den Winkel gezimmert — der Keeper konnte nur staunen!!',
        'WAS FÜR EIN TRAUMTOR!! Tiki-Taka vom Feinsten durch ihre komplette Abwehr!!'
      ],
      hurt: [
        'Sofort zurück in die Abwehr — macht den Strafraum dicht!',
        'Kopf hoch nach dem Gegentor — direkt vom Anstoß ausgleichen!'
      ],
      victory: [
        'ABPFIFF — POKALSIEG!! Jedes Tor und jeder Pass war reine Weltklasse!',
        'DERBYSIEG!! Von der ersten Minute bis zur Nachspielzeit komplett dominiert!'
      ],
      defeat: [
        'Knappe Niederlage auf dem Rasen — im Rückspiel drehen wir das locker!',
        'Gute Chancen gehabt — im nächsten Spiel knallen wir jeden Ball rein!'
      ],
      oppStart: [
        'Hoffentlich ist euer Torwart warm — heute regnet es Traumtore!',
        'Auf unserem Rasen kriegt ihr heute keinen einzigen Stich!'
      ],
      oppHit: ['WIE BITTE GING DER IN DEN WINKEL?! Abwehr, aufwachen!!'],
      oppHurtPlayer: ['TOOOOR!! Eiskalt versenkt — zurück zum Mittelkreis!'],
      oppLose: ['Abpfiff?! Das Rückspiel holen wir uns sofort zurück!'],
      oppWin: ['Schlusspfiff — die drei Punkte bleiben bei uns!']
    }
  },

  f1_3d: {
    badge: '🏎️ F1 RADIO',
    en: {
      start: [
        'Lights out and away we go! Warm the tires, nail Turn 1, and stay in DRS range!',
        'Pit wall to driver: clean getaway off the grid, smooth apexes, full ERS out of the hairpins!',
        'Grand Prix race start — watch your braking points and let us lock out the front row!'
      ],
      good: [
        'Box wall confirms: green sector! Your trail-braking through the chicane is razor sharp!',
        'Clean slipstream pull — keep hugging the racing line and save battery for the main straight!'
      ],
      big: [
        'PURPLE SECTOR!! What a late-braking divebomb into the apex — P1 pace!!',
        'DRS WIDE OPEN — YOU BLEW RIGHT PAST THEM ON THE STRAIGHT!! Pure Formula 1 mastery!!'
      ],
      hurt: [
        'Watch track limits and tire grip — stay off the gravel and keep your momentum up!',
        'They got a tow on the straight — deploy overtake mode and take that place right back!'
      ],
      victory: [
        'CHECKERED FLAG — P1 GRAND PRIX VICTORY!! Champagne on the top step of the podium!!',
        'CONSTRUCTORS CHAMPIONSHIP LOCKED!! Fastest lap, zero mistakes, pure F1 legend!!'
      ],
      defeat: [
        'Tough Grand Prix — pit crew is tweaking downforce for the next race in the championship!',
        'Good points in the constructors fight — next circuit we take pole and never look back!'
      ],
      oppStart: [
        'Check your mirrors off the start — our car has way more pace down the straights!',
        'Lights out soon — hope you enjoy staring at our rear wing all Grand Prix!'
      ],
      oppHit: [
        'WAIT — HOW DID YOU BRAKE THAT LATE INTO THE APEX?! Check their DRS!!',
        'No way you just set a purple sector right past my sidepod!!'
      ],
      oppHurtPlayer: [
        'Clean overtake on the inside! Thanks for leaving the door wide open!',
        'See ya in my mirrors — my pit wall says gap is already growing!'
      ],
      oppLose: ['Checkered flag to you?! Fine — next Grand Prix track is ours!'],
      oppWin: ['P1 across the line! Champagne tastes extra sweet from the top step!']
    },
    de: {
      start: [
        'Ampeln aus und los geht der Grand Prix! Perfekt durch Kurve 1 und ab ins DRS-Fenster!',
        'Boxenfunk: Reifen auf Temperatur bringen, Scheitelpunkte sauber treffen und Vollgas!'
      ],
      good: [
        'Grüner Sektor bestätigt! Dein Anbremsen in der Schikane ist absolut präzise!',
        'Perfekter Windschatten — halte die Ideallinie und zünde ERS auf der Geraden!'
      ],
      big: [
        'LILA SEKTOR!! Was für ein spätes Ausbremsen am Scheitelpunkt — P1-Tempo!!',
        'DRS AUF UND VORBEIGEFLOGEN!! Echte Formel-1-Weltklasse auf der Geraden!!'
      ],
      hurt: [
        'Achtung auf die Streckenbegrenzung — raus aus dem Kies und sauber beschleunigen!',
        'Die haben Windschatten gezogen — zünde Überholmodus und hol dir den Platz zurück!'
      ],
      victory: [
        'ZIELFLAGGE — P1 GRAND-PRIX-SIEG!! Champagner ganz oben auf dem Podium!!',
        'KONSTRUKTEURS-TRIUMPH!! Schnellste Rennrunde und absolut fehlerfrei gefahren!!'
      ],
      defeat: [
        'Knappes Rennen — wir stellen den Abtrieb neu ein und holen uns den nächsten Grand Prix!',
        'Wichtige Punkte gesammelt — beim nächsten Rennen starten wir von Pole!'
      ],
      oppStart: [
        'Schau lieber in den Rückspiegel — auf der Geraden ziehen wir euch locker davon!',
        'Viel Spaß beim Anblick unseres Heckflügels über alle Runden!'
      ],
      oppHit: ['WAS FÜR EIN SPÄTES BREMSMANÖVER?! Wie viel Grip hast du bitte?!'],
      oppHurtPlayer: ['Sauber innen vorbei! Danke für den Platz am Scheitelpunkt!'],
      oppLose: ['Zielflagge an euch?! Auf der nächsten Strecke schlagen wir zurück!'],
      oppWin: ['P1 im Ziel! Der Champagner gehört heute ganz uns!']
    }
  },

  gt_3d: {
    badge: '🏁 GT3 TEAM',
    en: {
      start: [
        'Engines roaring on the GT3 grid! Smooth steering, hit every apex, and draft together!',
        'Three-race Grand Turismo championship starts now — trail-brake clean and unleash the supercar!'
      ],
      good: [
        'Silky smooth corner exit! Carrying massive speed onto the straight!',
        'Great slipstream line — keep those tires gripping the tarmac!'
      ],
      big: [
        'UNREAL SUPERCAR OVERTAKE!! Sliced right past them through the sweeping corner!!',
        'Blistering sector time!! You are driving that GT3 machine on the ragged edge!!'
      ],
      hurt: [
        'Careful on the rumble strips — ease the wheel back onto clean asphalt!',
        'Rival supercar bumped past — tuck into their slipstream and slingshot right back!'
      ],
      victory: [
        'GRAND TURISMO CHAMPIONSHIP VICTORY!! Checkered flag and pure racing glory!!',
        'P1 FINISH IN STYLE!! Our team liveries just swept the whole podium!!'
      ],
      defeat: [
        'Close GT3 battle — next circuit we nail every braking zone and take P1!',
        'Shake off that stint — fresh tires and clean lines next race!'
      ],
      oppStart: [
        'Our GT3 supercars are tuned to perfection — try keeping up through the mountain corners!',
        'Rolling start — let’s see if your steering holds up on the tight hairpins!'
      ],
      oppHit: ['WHOA — you just slingshotted straight out of my slipstream!!'],
      oppHurtPlayer: ['Clean pass through the chicane — enjoy the view of my taillights!'],
      oppLose: ['You took the checkered flag?! Next track on the Grand Prix calendar is mine!'],
      oppWin: ['GT3 trophy secured! Out-drove you in every single corner!']
    },
    de: {
      start: [
        'Motoren brüllen im GT3-Starterfeld! Sauber lenken, Scheitelpunkte treffen und im Windschatten bleiben!',
        'Gran-Turismo-Meisterschaft läuft — weich anbremsen und volle Power am Kurvenausgang!'
      ],
      good: [
        'Butterweicher Kurvenausgang! Perfektes Tempo auf die nächste Gerade!',
        'Starke Ideallinie — kein bisschen Grip verschenkt!'
      ],
      big: [
        'WAHNSINNS-ÜBERHOLMANÖVER!! Mit dem Supersportwagen eiskalt außen vorbei!!',
        'Bestzeit im Sektor!! Du fliegst förmlich über den Asphalt!!'
      ],
      hurt: [
        'Vorsicht auf den Curbs — ruhig zurück auf die Ideallinie ziehen!',
        'Direkt wieder in den Windschatten hängen und auf der Geraden kontern!'
      ],
      victory: [
        'GRAN-TURISMO-SIEG!! Zielflagge und Doppelsieg für unser Team!!',
        'P1 IN BESTZEIT!! Unsere GT3-Boliden haben das gesamte Feld dominiert!!'
      ],
      defeat: [
        'Enges GT3-Duell — auf der nächsten Strecke schnappen wir uns P1!',
        'Kopf hoch — beim nächsten Rennen sitzen alle Bremspunkte perfekt!'
      ],
      oppStart: ['Unsere GT3-Boliden kleben auf dem Asphalt — haltet mal mit!'],
      oppHit: ['WHOA — direkt aus meinem Windschatten vorbeigeschossen?!'],
      oppHurtPlayer: ['Sauber durch die Schikane vorbei — viel Spaß mit meinen Rücklichtern!'],
      oppLose: ['Zielflagge für euch?! Im nächsten Rennen drehen wir den Spieß um!'],
      oppWin: ['P1 im GT3-Finale — jede Kurve perfekt getroffen!']
    }
  },

  kart_racing: {
    badge: '🍄 KART 2v2',
    en: {
      start: [
        'Three, two, one — BOOST START! Chain those drift mini-turbos and grab every item box!',
        'Engines revving on Rainbow Road! Drift tight, dodge shells, and take 1-2 finish!'
      ],
      good: [
        'Crispy purple mini-turbo drift! Flying around that corner!',
        'Nice item pickup — hold a shell behind you to block incoming hits!'
      ],
      big: [
        'DIRECT SHELL SNIPE!! Sent them spinning straight off the racing line!!',
        'STAR POWER BOOST CHAIN!! Blasted past the whole pack!!'
      ],
      hurt: [
        'Ouch, clipped by a shell — hop right back into a drift boost and catch up!',
        'Watch the bananas on the apex — hit the next boost chevron!'
      ],
      victory: [
        'FIRST PLACE ACROSS THE FINISH LINE!! Gold cup trophy and rainbow confetti!!',
        'KART 2v2 CHAMPIONS!! Nobody touches our drift lines!!'
      ],
      defeat: [
        'Blue shell robbery! Run the next cup right back and blow them off the track!',
        'Photo finish! Next race our turbo drifts lock down first place!'
      ],
      oppStart: ['Hope you like eating banana peels and red shells all race long!'],
      oppHit: ['HEY!! Who threw that shell right on the corner?! My kart spun out!!'],
      oppHurtPlayer: ['BULLSEYE!! Enjoy spinning in place while I zoom into first!'],
      oppLose: ['No way you stole first on the final stretch?! Rematch cup now!'],
      oppWin: ['First place trophy!! Better luck dodging our items next cup!']
    },
    de: {
      start: [
        'Drei, zwei, eins — TURBOSTART! Drift-Boosts verketten und alle Item-Boxen schnappen!',
        'Vollgas auf der Kart-Strecke! Eng driften, Panzern ausweichen und Platz 1 holen!'
      ],
      good: ['Mega Drift-Boost um die Kurve! Richtig hohes Tempo!', 'Super Item — halt den Panzer als Schild bereit!'],
      big: ['VOLLTREFFER MIT DEM PANZER!! Direkt von der Strecke geschleudert!!', 'STERNEN-TURBO!! Am gesamten Feld vorbeigeflogen!!'],
      hurt: ['Autsch, Panzer abbekommen — sofort wieder in den Drift-Boost!', 'Achtung vor Bananen in der Kurve — ab aufs nächste Boost-Feld!'],
      victory: ['PLATZ EINS IM ZIEL!! Goldpokal und perfekte Drift-Linien!!'],
      defeat: ['Was für ein Fotofinish! Im nächsten Cup gehören die Boosts uns!'],
      oppStart: ['Hoffentlich mögt ihr rote Panzer und Bananenschalen!'],
      oppHit: ['HEY!! Wer hat mir diesen Panzer genau in die Kurve geworfen?!'],
      oppHurtPlayer: ['VOLLE BREITSEITE!! Dreh dich ruhig, ich fahr schon nach vorn!'],
      oppLose: ['Auf der Zielgeraden noch abgefangen?! Sofort nächster Cup!'],
      oppWin: ['Goldpokal für uns!! Unser Drift-Tempo war einfach unschlagbar!']
    }
  },

  skatepark: {
    badge: '🛹 SKATEPARK',
    en: {
      start: [
        'Drop into the halfpipe! Chain kickflips, rail grinds, and manuals into a monster score!',
        'Wheels rolling — charge big Ollies, spin clean, and never bail a huge multiplier!'
      ],
      good: [
        'Steezy rail grind! Keep that balance meter centered and bridge with a manual!',
        'Crisp kickflip right off the quarterpipe — multiplier climbing fast!'
      ],
      big: [
        'INSANE SPECIAL TRICK COMBO!! The whole skatepark just lost its mind!!',
        'HUGE AIR AND FLAWLESS LANDING!! That multiplier just shattered the leaderboard!!'
      ],
      hurt: [
        'Ouch, rough bail — hop right back on the board and bank your next big line!',
        'Careful with that balance bar — land clean before getting too greedy!'
      ],
      victory: [
        'SKATEPARK ROYALTY!! Highest combo score in the whole session!!',
        'CLEANEST LINES ON THE HALFPIPE!! Gold medal and eternal street cred!!'
      ],
      defeat: [
        'Tight score battle — drop right back into the bowl and smash their high score!',
        'One extra manual chain next run and the crown is ours!'
      ],
      oppStart: ['Watch how real pros shred this halfpipe — try matching our multipliers!'],
      oppHit: ['WHOA!! How did you even land a combo multiplier THAT gigantic?!'],
      oppHurtPlayer: ['HAHAHA brutal bail!! There goes your whole combo score!'],
      oppLose: ['No way your trick line topped ours!! Rematch in the bowl right now!'],
      oppWin: ['Skatepark kings!! Nobody beats our rail-to-manual flow!']
    },
    de: {
      start: [
        'Rein in die Halfpipe! Kickflips, Rail-Grinds und Manuals zur Monster-Kombo verketten!',
        'Rollen laufen — große Ollies aufladen, sauber landen und den Multiplikator hochjagen!'
      ],
      good: ['Starker Rail-Grind! Balance halten und direkt ins Manual überleiten!', 'Sauberer Kickflip über die Ramp — der Multiplikator fliegt!'],
      big: ['KRASSE SPECIAL-KOMBO!! Der ganze Skatepark rastet komplett aus!!', 'RIESEN-AIR UND BUTTERWEICH GELANDET!! Was für eine Traum-Punktzahl!!'],
      hurt: ['Autsch, harter Sturz — direkt wieder aufs Board und die nächste Kombo sichern!'],
      victory: ['KÖNIGE DES SKATEPARKS!! Unschlagbare Bestpunktzahl in der Halfpipe!!'],
      defeat: ['Knappes Punkteduell — nächste Session knacken wir locker den Rekord!'],
      oppStart: ['Schaut zu, wie echte Profis die Halfpipe zerlegen!'],
      oppHit: ['WAS?! Wie hast du bitte DIESEN riesigen Multiplikator gestanden?!'],
      oppHurtPlayer: ['HAHAHA sauber hingeflogen — tschüss Kombo-Punkte!'],
      oppLose: ['Euer Lauf war tatsächlich stärker?! Revanche im Bowl!'],
      oppWin: ['Skatepark dominiert!! Gegen unseren Flow war kein Kraut gewachsen!']
    }
  },

  soulcalibur_3d: {
    badge: '⚔️ SOUL CALIBUR',
    en: {
      start: [
        'Blades drawn! Sidestep in 8-Way Run, fish for Guard Impacts, and push them toward the Ring-Out edge!',
        'The stage of history is set! Mix horizontal sweeps, vertical launchers, and Soul Charge pressure!'
      ],
      good: [
        'Clean 8-Way Run sidestep! Punish their whiffed vertical slash!',
        'Crisp Guard Impact parry! Their posture is wide open!'
      ],
      big: [
        'RING OUT!! Sent them flying straight off the arena floor!!',
        'CRITICAL EDGE DEVASTATION!! That weapon combo just shattered their Guard Gauge!!'
      ],
      hurt: [
        'Watch the ring edge behind you — sidestep back toward center stage and block!',
        'Respect their wake-up sweep — Guard Impact their next swing and reverse it!'
      ],
      victory: [
        'A LEGEND WILL NEVER DIE — VICTORY ON THE STAGE OF HISTORY!!',
        'FLAWLESS BLADEWORK!! Soul Charge, parries, and Ring-Outs in total perfection!!'
      ],
      defeat: [
        'Tough round of steel — step right back onto the stage and slice them apart next set!',
        'Close duel! Next match we read their lows and send them flying off the edge!'
      ],
      oppStart: [
        'Draw your blade — my steel will send you straight over the Ring-Out ledge!',
        'Transcending history and the world — prepare to taste my Critical Edge!'
      ],
      oppHit: [
        'GAH!! You Guard-Impacted my heaviest slash?! Watch the edge!!',
        'NO WAY!! Almost knocked me clean out of the ring!!'
      ],
      oppHurtPlayer: [
        'Too slow on the sidestep! My blade owns center stage!',
        'Guard broken! Now feel the weight of real steel!'
      ],
      oppLose: ['Defeated on the stage of history?! Unbelievable — draw steel for a rematch!'],
      oppWin: ['Your soul burns out here! Victory belongs to the sharper blade!']
    },
    de: {
      start: [
        'Klingen raus! Nutze 8-Way-Run, Guard Impacts und dräng sie direkt an den Ring-Out-Rand!',
        'Die Bühne der Geschichte ruft! Mische horizontale Hiebe, vertikale Launcher und Soul Charge!'
      ],
      good: ['Sauberer Sidestep! Bestraf sofort ihren verfehlten Vertikalhieb!', 'Perfekter Guard Impact! Ihre Deckung ist komplett offen!'],
      big: ['RING OUT!! Direkt über die Arena-Kante hinausgefegt!!', 'CRITICAL EDGE VOLLTREFFER!! Ihre Deckung ist in tausend Stücke zerbrochen!!'],
      hurt: ['Pass auf die Ringkante hinter dir auf — zurück in die Mitte und blocken!'],
      victory: ['TRIUMPH AUF DER BÜHNE DER GESCHICHTE!! Makellose Schwertkunst!!'],
      defeat: ['Knappes Klingenduell — in der nächsten Runde fliegen sie aus dem Ring!'],
      oppStart: ['Zieh deine Klinge — ich fege dich heute direkt über den Ring-Out-Rand!'],
      oppHit: ['WAS?! Mein schwerster Hieb einfach mit Guard Impact pariert?!'],
      oppHurtPlayer: ['Zu langsam ausgewichen! Meine Klinge beherrscht die Arena!'],
      oppLose: ['Auf der Bühne der Geschichte besiegt?! Sofort Revanche!'],
      oppWin: ['Mein Stahl hat gesiegt! Komm wieder, wenn deine Deckung hält!']
    }
  },

  mvc2_fighter: {
    badge: '💥 HYPER TAG',
    en: {
      start: [
        'Gonna take you for a ride! Call tag assists, launch air combos, and build that Hyper meter!',
        'Fighters locked in! Mix fireballs, anti-air Shoryukens, and flashy double Hypers!'
      ],
      good: [
        'Clean launcher into air rave! Keep juggling them across the screen!',
        'Clutch tag assist! Locked them down in the corner!'
      ],
      big: [
        'HYPER COMBO FINISH!! Melted their whole life bar in fifty hits!!',
        'SHORYUKEN ANTI-AIR INTO SUPER!! Pure fighting-game perfection!!'
      ],
      hurt: [
        'Hold back to block that rushdown string, then tag out to recover red health!',
        'Careful in the corner — push-block and turn the tables with a Super!'
      ],
      victory: [
        'K.O. — HYPER COMBO VICTORY!! Best tag-team fighting duo in the arcade!!',
        'TOTAL ARCADE DOMINATION!! Flawless assists and godlike execution!!'
      ],
      defeat: [
        'Insert coin and run it right back! Next set our Hyper combos erase them!',
        'Close last pixel! Runback time — we’ve got their pattern downloaded now!'
      ],
      oppStart: ['Ready to get caught in an infinite corner combo?! Let’s brawl!'],
      oppHit: ['WAIT A SECOND — HOW LONG IS THIS AIR COMBO?! Let me touch the ground!!'],
      oppHurtPlayer: ['COUNTER HIT!! Right into my corner pressure — block this!'],
      oppLose: ['Hyper Combo K.O.’d?! No way — runback right now!'],
      oppWin: ['K.O.!! Too fast on the stick, too clean on the assists!']
    },
    de: {
      start: [
        'Tag-Team bereit! Rufe Assists, starte Luft-Kombos und lad die Hyper-Leiste voll!',
        'Feuerbälle, Anti-Air-Shoryukens und fette Doppel-Hypers — los geht die Prügelei!'
      ],
      good: ['Sauberer Launcher in die Luft-Kombo! Weiter in der Ecke festnageln!', 'Starker Tag-Assist! Perfekter Druck!'],
      big: ['HYPER-KOMBO-FINISH!! Fünfzig Treffer mitten durch die Lebensleiste!!', 'ANTI-AIR DIREKT IN DEN SUPER!! Pure Arcade-Perfektion!!'],
      hurt: ['Hinten halten und die Kombo blocken — dann kurz austauschen zum Heilen!'],
      victory: ['K.O. — HYPER-SIEG!! Unschlagbares Tag-Team im ganzen Arcade!!'],
      defeat: ['Auf dem letzten Pixel verloren — sofort Revanche, jetzt kennen wir ihr Muster!'],
      oppStart: ['Bereit für eine endlose Ecken-Kombo?! Zeig was du kannst!'],
      oppHit: ['STOPP — WIE LANG IST DIESE LUFT-KOMBO BITTE?! Lass mich landen!!'],
      oppHurtPlayer: ['KONTERTREFFER!! Direkt in meine Ecke — block das mal!'],
      oppLose: ['Durch eine Hyper-Kombo K.O.?! Sofort Rückkampf!'],
      oppWin: ['K.O.!! Unsere Assists und Kombos waren einfach zu schnell!']
    }
  },

  wow_dungeon: {
    badge: '🐉 DUNGEON RAID',
    en: {
      start: [
        'Ready check passed! Tank pulls aggro, Healer tops the party, DPS melts the trash packs!',
        'Cross-faction 5-player dungeon run! Watch boss telegraphs, interrupt casts, and dodge red zones!'
      ],
      good: [
        'Clean interrupt on that cast! Tank’s threat is rock-solid!',
        'Huge cleave DPS and clutch party heals! Moving smooth through the dungeon!'
      ],
      big: [
        'MASSIVE MYTHIC CRIT!! The dungeon boss’s health bar just dropped a whole phase!!',
        'BLOODLUST BURST WINDOW!! 99-parse damage melting the entire pack!!'
      ],
      hurt: [
        'Move out of the red fire zone! Pop a defensive cooldown while Healer tops us off!',
        'Big boss AoE incoming — stack for heals and keep the tank alive!'
      ],
      victory: [
        'DUNGEON CLEARED — EPIC LOOT CHEST UNLOCKED!! Zero wipes, Mythic+ timer crushed!!',
        'FINAL BOSS SLAIN!! <Ascension>-tier teamwork across all five party roles!!'
      ],
      defeat: [
        'Tough dungeon wipe — release spirit, buff up, and melt that boss on pull two!',
        'We learned the boss mechanics now — next pull is a clean one-shot!'
      ],
      oppStart: [
        'Foolish mortals! You dare enter my dungeon with that gear?! Prepare to wipe!',
        'Your tank will crumble and your healer will run dry of mana!'
      ],
      oppHit: [
        'IMPOSSIBLE!! How is your party’s DPS shredding through my armor phase so fast?!',
        'STOP INTERRUPTING MY DARK RITUAL!! My minions are falling like flies!!'
      ],
      oppHurtPlayer: [
        'FEEL MY DUNGEON CLEAVE!! Stand in the fire and perish!!',
        'Your party’s health bars are plummeting — heal faster, mortals!'
      ],
      oppLose: ['NO!! My dungeon conquered and my epic loot chest claimed?! Curssse you!!'],
      oppWin: ['WIPE!! Run back from the graveyard, mortals — this dungeon remains mine!']
    },
    de: {
      start: [
        'Ready-Check steht! Tank zieht Aggro, Heiler hält die Gruppe oben und DPS schmilzt die Mobs!',
        '5-Spieler-Dungeon läuft! Rote Flächen meiden, Zauber unterbrechen und Boss-Phasen sauber spielen!'
      ],
      good: ['Perfekter Kick auf den Zauber! Die Tank-Aggro sitzt bombenfest!', 'Starker AoE-Schaden und schnelle Heilung — super Tempo im Dungeon!'],
      big: ['EPISCHER MYTHIC-CRIT!! Die Lebensleiste vom Dungeon-Boss schmilzt dahin!!', 'KAMPFRAUSCH-BURST!! 99er-Parse-Schaden direkt in die Boss-Phase!!'],
      hurt: ['Raus aus der roten Fläche!! Defensiv-Cooldown ziehen, Heilung kommt!'],
      victory: ['DUNGEON GECLEART — EPISCHE BEUTE!! Kein Wipe und Timer pulverisiert!!'],
      defeat: ['Knapper Wipe beim Boss — kurz neu buffen, beim nächsten Pull liegt er garantiert!'],
      oppStart: ['Törichte Sterbliche! Euer Tank wird fallen und eure Gruppe wird wipen!'],
      oppHit: ['UNMÖGLICH!! Wie zerlegt eure Gruppe meine Boss-Phase bitte so schnell?!'],
      oppHurtPlayer: ['SPÜRT MEINEN DUNGEON-FLÄCHENSCHADEN!! Heilt schneller, Sterbliche!'],
      oppLose: ['NEIN!! Mein Dungeon bezwungen und meine epische Truhe geplündert?!'],
      oppWin: ['WIPE!! Zurück zum Friedhof — dieser Dungeon gehört weiter mir!']
    }
  },

  creature_crush: {
    badge: '🎲 CREATURE CRUSH',
    en: {
      start: [
        'Roll those Startwürfel! Build your A-Zone and B-Zone carefully and hide sneaky Crush cards!',
        'Creature Crush DCG duel is live! Sum your dice smartly and shatter their 20-card Lager!'
      ],
      good: [
        'Smart dice sum! Summoning right into the B-Zone to pressure their frontline!',
        'Sneaky face-down Crush card set — let’s see them walk right into that trap!'
      ],
      big: [
        'CRUSH FLIP DEVASTATION!! Sent their biggest Creature straight into die Hölle!!',
        'PERFECT DICE COMBO!! Direct attack tore straight into their Lager deck!!'
      ],
      hurt: [
        'Watch their face-down Crush traps and protect your A-Zone before burning all dice!',
        'Ouch, lost a card from the Lager — shift a blocker over in Taktikphase!'
      ],
      victory: [
        'LAGER EMPTIED — CREATURE CRUSH VICTORY!! Every dice roll and Crush flip was pure genius!!',
        'CHAMPION OF NEU-BABYLON!! Sent their entire deck straight to die Hölle!!'
      ],
      defeat: [
        'Rough dice rolls that match — shuffle up a fresh 20-card Lager and crush them next duel!',
        'Close battle in the A-Zone! Next game our Crush traps turn the whole board!'
      ],
      oppStart: [
        'Hope your Startwürfel roll low — my Neu-Babylon Crush traps are ready for you!',
        'Twenty cards in your Lager won’t last long against my Creatures!'
      ],
      oppHit: [
        'WAIT — YOU FLIPPED A CRUSH CARD RIGHT NOW?! My strongest Creature just went to die Hölle!!',
        'HOW DID YOUR DICE ADD UP TO THAT EXACT COST?! My Lager is getting shredded!!'
      ],
      oppHurtPlayer: [
        'Direct attack through your empty B-Zone! Straight off the top of your Lager into die Hölle!',
        'Triggered my Crush trap! Burned your momentum right in Kampfphase!'
      ],
      oppLose: ['My entire Lager sent to die Hölle?! Reshuffle — rematch in Liga right now!'],
      oppWin: ['Your Lager is empty! Bow before the true Creature Crush master!']
    },
    de: {
      start: [
        'Würfel rollen! Stell deine A-Zone und B-Zone stark auf und leg fiese Crush-Karten verdeckt!',
        'Creature Crush DCG läuft! Addiere deine Startwürfel schlau und zerlege ihr 20-Karten-Lager!'
      ],
      good: [
        'Clevere Würfel-Summe! Starke Creature direkt in die B-Zone beschworen!',
        'Verdeckte Crush-Karte gelegt — mal sehen, ob sie direkt in die Falle laufen!'
      ],
      big: [
        'CRUSH-FLIP-VOLLTREFFER!! Ihre stärkste Creature fliegt direkt in die Hölle!!',
        'PERFEKTE WÜRFEL-KOMBO!! Direkter Angriff mitten ins gegnerische Lager!!'
      ],
      hurt: [
        'Pass auf verdeckte Crush-Karten auf und verschieb in der Taktikphase einen Blocker vor!',
        'Autsch, Lagerkarte verloren — mit dem nächsten Würfelwurf schlagen wir hart zurück!'
      ],
      victory: [
        'LAGER LEERGERÄUMT — CREATURE-CRUSH-SIEG!! Jeder Würfelwurf und jeder Flip war genial!!',
        'CHAMPION VON NEU-BABYLON!! Ihr komplettes Deck liegt in der Hölle!!'
      ],
      defeat: [
        'Knappe Würfelpech-Runde — neues 20er-Lager mischen und im Rückkampf rasieren!',
        'Enges Duell auf den Zonen! Beim nächsten Mal schnappen unsere Crush-Fallen zu!'
      ],
      oppStart: [
        'Hoffentlich würfelt ihr lauter Einsen — meine Neu-Babylon-Fallen warten schon!',
        'Euer 20-Karten-Lager hält gegen meine Creatures keine fünf Runden!'
      ],
      oppHit: [
        'WAS — GENAU JETZT EIN CRUSH-FLIP?! Meine beste Creature direkt in die Hölle?!',
        'WIE HABEN DEINE WÜRFEL EXAKT DIESE KOSTEN ERGEBEN?! Mein Lager brennt!!'
      ],
      oppHurtPlayer: [
        'Direkter Treffer durch deine offene B-Zone! Ab mit deiner obersten Lagerkarte in die Hölle!',
        'Voll in meine verdeckte Crush-Karte gelaufen! Perfektes Timing!'
      ],
      oppLose: ['Mein ganzes Lager in der Hölle?! Sofort neu mischen zur Revanche!'],
      oppWin: ['Dein Lager ist leer! Niemand schlägt mein Creature-Crush-Deck!']
    }
  },

  petty_ungodliness: {
    badge: '🏛️ PETTY GODS',
    en: {
      start: [
        'Clock in for the divine shift! Win two of the three Places of Power and charge Hollow Awakening!',
        'Petty gods assembled! Stack artifacts, grab Central Runes, and out-scheme their shift manager!'
      ],
      good: [
        'Clever play at that Place of Power! Our power total is pulling ahead cleanly!',
        'Smart artifact synergy — that retail-god passive is paying off big!'
      ],
      big: [
        'HOLLOW AWAKENING UNLEASHED!! Flipped two Places of Power in one divine turn!!',
        'COSMIC SNAP SWING!! Their entire pantheon just got demoted to night shift!!'
      ],
      hurt: [
        'They spiked power in that lane — pivot to the other two Places of Power to lock the win!',
        'Careful on their final-turn swing — drop our biggest god on the contested location!'
      ],
      victory: [
        'TWO PLACES OF POWER CONQUERED — DIVINE PROMOTION!! Best petty pantheon in the cosmos!!',
        'EMPLOYEE OF THE MILLENNIUM!! Out-snapped and out-schemed them on every location!!'
      ],
      defeat: [
        'They stole that location by a hair! Draft a nastier Central Rune and flip them next shift!',
        'Close cosmic battle — next run our Hollow Awakening takes all three lanes!'
      ],
      oppStart: [
        'Read the cosmic schedule — all three Places of Power belong to our pantheon today!',
        'Bringing minimum-wage deities against our maxed-out Artifacts? Bold choice!'
      ],
      oppHit: [
        'WAIT — HOW DID YOU FLIP THAT PLACE OF POWER ON ONE PLAY?! Check the rune math!!',
        'HOLLOW AWAKENING ALREADY?! My whole location advantage just evaporated!!'
      ],
      oppHurtPlayer: [
        'Location locked! My deity just out-powered your whole side of the board!',
        'Denied that Place of Power! Better clock out early!'
      ],
      oppLose: ['Lost two Places of Power?! I demand to speak to the cosmic manager — rematch!'],
      oppWin: ['Pantheon supremacy! All three Places of Power bow to us!']
    },
    de: {
      start: [
        'Göttliche Schicht beginnt! Erobere zwei der drei Orte der Macht und lade Hollow Awakening auf!',
        'Artefakte stapeln, Runen sichern und ihren Göttern die Show stehlen!'
      ],
      good: ['Starker Zug am Ort der Macht! Unsere Stärke zieht sauber davon!', 'Clevere Artefakt-Synergie — die Kombo lohnt sich richtig!'],
      big: ['HOLLOW AWAKENING GEZÜNDET!! Zwei Orte der Macht in einem einzigen Zug gedreht!!', 'GÖTTLICHER SNAP-SWING!! Ihr komplettes Pantheon ist komplett überrumpelt!!'],
      hurt: ['Sie drücken stark auf diese Bahn — fokussieren wir die anderen beiden Orte der Macht!'],
      victory: ['ZWEI ORTE DER MACHT EROBERT — GÖTTLICHER SIEG!! Bestes Pantheon im Kosmos!!'],
      defeat: ['Um einen Punkt den Ort verpasst — beim nächsten Shift drehen wir alle drei Bahnen!'],
      oppStart: ['Alle drei Orte der Macht gehören heute unserem Pantheon!'],
      oppHit: ['WAS — WIE HAST DU DIESEN ORT DER MACHT GERADE GEDREHT?!'],
      oppHurtPlayer: ['Ort der Macht gesichert! Meine Gottheit dominiert diese Bahn!'],
      oppLose: ['Zwei Orte der Macht verloren?! Ich will sofort eine Revanche!'],
      oppWin: ['Kosmische Übermacht! Alle Orte der Macht gehören uns!']
    }
  },

  magic_2v2: {
    badge: '🧙 MTG 2v2',
    en: {
      start: [
        'Draw seven, drop your Land, and let’s ramp straight into unstoppable mythic threats!',
        'Shared mana pool ready! Curve out cleanly, hold combat tricks, and smash their life total!'
      ],
      good: [
        'Clean spell on curve! Building an overwhelming board state!',
        'Smart mana tap and value trigger — our card advantage is huge!'
      ],
      big: [
        'MASSIVE TRAMPLE BLOWOUT!! Straight through their blockers for devastating damage!!',
        'MYTHIC BOMB RESOLVED!! The whole battlefield just tilted completely in our favor!!'
      ],
      hurt: [
        'Protect our shared life total — line up profitable blocks and stabilize the board!',
        'Big swing from them — hold removal or a board wipe to flip momentum!'
      ],
      victory: [
        'OPPONENT LIFE HIT ZERO — PLANESWALKER VICTORY!! Our deck synergy was pure perfection!!',
        'CLEAN SWEEP ON THE BATTLEFIELD!! Mythic-rank 2v2 Magic mastery!!'
      ],
      defeat: [
        'Rough draw order — shuffle back up and our ramp blows them off the table next game!',
        'Close top-deck war! Run it right back — our finishers win game two!'
      ],
      oppStart: [
        'Hope you kept a fast hand — our synergy is about to overrun the whole table!',
        'Untap, upkeep, draw — prepare to face our strongest spells!'
      ],
      oppHit: [
        'WAIT — HOW DO YOU HAVE THAT MUCH MANA ALREADY?! Stop slamming giant mythics!!',
        'NO WAY that just resolved with Trample!! Our blockers got completely flattened!!'
      ],
      oppHurtPlayer: [
        'Clean swing straight to face! Watch your shared life total drop!',
        'Resolved right through your defenses — feel that spell damage!'
      ],
      oppLose: ['Zero life?! Okay, your deck popped off — rematch right now!'],
      oppWin: ['Lethal on board! Our deck curved out like pure perfection!']
    },
    de: {
      start: [
        'Sieben Karten gezogen, Land legen und direkt in unsere riesigen Mythics rampen!',
        'Geteilter Manapool steht! Sauber ausspielen und ihr Leben auf Null drücken!'
      ],
      good: ['Starker Zauber genau auf Kurve! Unser Board wächst gewaltig!', 'Clever getappt — riesiger Kartenvorteil für uns!'],
      big: ['BRUTALER TRAMPEL-SCHADEN!! Mitten durch alle Blocker direkt ins Gesicht!!', 'MYTHISCHE BOMBE AUF DEM FELD!! Das ganze Match kippt komplett zu uns!!'],
      hurt: ['Schütz unsere gemeinsamen Lebenspunkte — stell schlaue Blocker auf!'],
      victory: ['LEBEN AUF NULL — PLANESWALKER-SIEG!! Unschlagbare Deck-Synergie!!'],
      defeat: ['Knapper Top-Deck-Kampf — neu mischen und im nächsten Spiel überrollen wir sie!'],
      oppStart: ['Hoffentlich habt ihr eine schnelle Starthand — unser Deck eskaliert gleich!'],
      oppHit: ['WOHER HABT IHR SCHON SO VIEL MANA?! Hört auf, Riesen-Kreaturen zu werfen!!'],
      oppHurtPlayer: ['Voller Angriff durch eure Deckung! Schau zu, wie euer Leben fällt!'],
      oppLose: ['Auf Null runter?! Okay, krasses Deck — sofort Revanche!'],
      oppWin: ['Lethal auf dem Board! Unser Deck lief einfach wie ein Uhrwerk!']
    }
  },

  hearthstone_2v2: {
    badge: '🍺 TAVERN 2v2',
    en: {
      start: [
        'Pull up a chair by the hearth! Curve out minions, weave Hero Powers, and rule the Tavern!',
        'Fresh mulligan locked! Clear their board, protect face, and snowball our 12-slot army!'
      ],
      good: [
        'Value trade on the board! Clean tempo and Hero Power efficiency!',
        'Awesome Battlecry trigger — our board presence is getting scary!'
      ],
      big: [
        'MASSIVE FACE BLOWOUT!! Their Hero portrait is cracking wide open!!',
        'LEGENDARY TOP-DECK!! That combo just obliterated their whole board!!'
      ],
      hurt: [
        'Clear their biggest threat or drop a Taunt wall to protect our Hero HP!',
        'Watch out for lethal burst — stabilize the board and heal up!'
      ],
      victory: [
        'HERO PORTRAIT SHATTERED — TAVERN LEGEND VICTORY!! Drinks are on the house!!',
        'GRANDMASTER 2v2 WIN!! That deck curve and Hero Power combo was unstoppable!!'
      ],
      defeat: [
        'Insane top-deck luck from them — requeue right back at the Tavern and crush them!',
        'Close fatigue thriller! Next match our board floods them early!'
      ],
      oppStart: [
        'Welcome to the Tavern — hope you brought board clears for our swarm!',
        'Let’s see if your Hero Power can survive our early tempo curve!'
      ],
      oppHit: [
        'WHAT A DISGUSTING TOP-DECK!! My whole Taunt wall just vanished!!',
        'OUCH!! Straight to my Hero portrait?! Slow down on that burst damage!!'
      ],
      oppHurtPlayer: [
        'Right to face!! Watch your Hero health crumble!',
        'Clean board clear and value trade — Tavern tempo belongs to us!'
      ],
      oppLose: ['My portrait exploded?! Well played — rematch at the Tavern right now!'],
      oppWin: ['Well played! Our board tempo owned the Tavern from turn one!']
    },
    de: {
      start: [
        'Ran an den Tavernen-Tisch! Diener auf Kurve spielen, Heldenkraft nutzen und das Feld dominieren!',
        'Starthand steht! Board sauber halten und unsere 12er-Armee aufbauen!'
      ],
      good: ['Super Value-Trade! Richtig starkes Tempo auf dem Brett!', 'Geiler Kampfschrei — unser Board wird brandgefährlich!'],
      big: ['BRUTALER GESICHTS-SCHADEN!! Ihr Heldenporträt bekommt schon Risse!!', 'LEGENDÄRER TOP-DECK!! Ihr komplettes Board wurde wegrasiert!!'],
      hurt: ['Räum erst ihre größte Bedrohung weg oder stell einen Spott-Diener vors Gesicht!'],
      victory: ['HELDENPORTRÄT ZERBROCHEN — TAVERNEN-SIEG!! Legendäre 2v2-Runde!!'],
      defeat: ['Krasses Top-Deck-Glück drüben — direkt wieder an den Tisch zur Revanche!'],
      oppStart: ['Willkommen in der Taverne — hoffentlich habt ihr genug Board-Clears dabei!'],
      oppHit: ['WAS FÜR EIN UNFAIRER TOP-DECK?! Meine ganze Spott-Mauer ist weg!!'],
      oppHurtPlayer: ['Direkt ins Gesicht!! Schau zu, wie dein Heldenporträt bröckelt!'],
      oppLose: ['Porträt gesprengt?! Gut gespielt — sofort Rückrunde!'],
      oppWin: ['Gut gespielt! Unser Tempo hat die ganze Taverne dominiert!']
    }
  },

  velvet_spire: {
    badge: '🗼 SPIRE CLIMB',
    en: {
      start: [
        'Ascending the Spire! Watch enemy intents, stack Block before big hits, and combo our Relics!',
        'Deck shuffled, Potions ready! Build scaling powers and climb straight to the Act Boss!'
      ],
      good: [
        'Clean Block and Energy efficiency! Zero chip damage taken!',
        'Nice Relic synergy — our scaling deck is coming together beautifully!'
      ],
      big: [
        'MASSIVE VULNERABLE BURST!! That card chain just melted the enemy intent!!',
        'HUGE RELIC COMBO!! Crushed that Spire floor without taking a scratch!!'
      ],
      hurt: [
        'Check the missing-block counter in the middle — stack Shields or pop a Potion!',
        'Big enemy intent coming — prioritize Block first so we stay healthy for the Act Boss!'
      ],
      victory: [
        'ACT BOSS SLAIN — SPIRE CONQUERED!! What a god-tier deck build and Relic synergy!!',
        'HEART OF THE SPIRE SHATTERED!! Unstoppable roguelike run!!'
      ],
      defeat: [
        'Brutal Spire climb — grab a fresh starting Relic and build an even nastier combo next run!',
        'Almost cleared the Act! Next run our scaling deck obliterates every boss!'
      ],
      oppStart: [
        'You dare climb my Spire floor?! My heavy intent will crack your Block in half!',
        'No Relic or Potion can save you from the guardians of this Act!'
      ],
      oppHit: [
        'ARGH!! How many zero-cost cards did you just chain in a single turn?!',
        'MY ARMOR SHATTERED!! That Vulnerable combo hit like a meteor!!'
      ],
      oppHurtPlayer: [
        'Unblocked strike straight through your guard! Feel the Spire’s wrath!',
        'Should have played one more Defend — my attack tore right through!'
      ],
      oppLose: ['Defeated?! Take your Relic reward and climb higher — the Act Boss awaits!'],
      oppWin: ['Your Spire run ends on this floor! Better luck on the next climb!']
    },
    de: {
      start: [
        'Auf in den Turm! Achte auf gegnerische Absichten, bau genug Block auf und nutze unsere Relikte!',
        'Deck gemischt, Tränke bereit! Skalieren wir uns direkt bis zum Akt-Boss hoch!'
      ],
      good: ['Perfekter Block und jeder Energiepunkt genutzt! Null Schaden kassiert!', 'Starke Relikt-Synergie — unser Deck läuft immer runder!'],
      big: ['BRUTALE VERWUNDBAR-KOMBO!! Die ganze Etage in einem einzigen Zug zerschmettert!!', 'RIESEN-SYNERGIE!! Durch den Turm gefegt ohne einen Kratzer!!'],
      hurt: ['Schau auf die fehlende Block-Anzeige in der Mitte — erst blocken oder Trank nutzen!'],
      victory: ['AKT-BOSS BESIEGT — TURM EROBERT!! Was für ein überragendes Deck-Build!!'],
      defeat: ['Harte Etage im Turm — im nächsten Run bauen wir eine noch stärkere Relikt-Kombo!'],
      oppStart: ['Ihr wagt es auf meine Turm-Etage?! Mein schwerer Angriff sprengt euren Block!'],
      oppHit: ['ARGH!! Wie viele Karten hast du bitte gerade in einem einzigen Zug verkettet?!'],
      oppHurtPlayer: ['Ungeblockter Treffer mitten durch eure Deckung!'],
      oppLose: ['Besiegt?! Schnappt euch euer Relikt — der Akt-Boss wartet schon!'],
      oppWin: ['Euer Turm-Aufstieg endet genau hier!']
    }
  },

  rts_sc2_wc3: {
    badge: '⚔️ RTS COMMAND',
    en: {
      start: [
        'Bases online! Saturate resources fast, summon your Heroes at the Shrine, and scout the map!',
        'Commanders ready! Expand early, hold our fortified choke, and level up Heroes on creep camps!'
      ],
      good: [
        'Crisp macro and army positioning! Our economy is pulling way ahead!',
        'Great Hero micro and creep camp clear — XP and items flowing in!'
      ],
      big: [
        'ARMY OBLITERATED!! Their entire front line melted under our flank and Hero spells!!',
        'ENEMY EXPANSION RAZED!! Total map control and unstoppable macro snowball!!'
      ],
      hurt: [
        'Pull army back into our Home Fortress defense zone — use our defender’s advantage!',
        'Watch our worker line and rebuild supply so our counter-wave hits twice as hard!'
      ],
      victory: [
        'GG — ALL ENEMY BASES RAZED!! Grandmaster macro, crisp Hero micro, total victory!!',
        'COMMANDER TRIUMPH!! Our 2v2 strategy and Hero squad completely crushed them!!'
      ],
      defeat: [
        'GG — tough RTS skirmish! Next match we expand faster and hit an unstoppable timing!',
        'Close macro war! Requeue and our Hero timing push rolls right through their main!'
      ],
      oppStart: [
        'GLHF! Hope your base defenses are ready — our timing push hits hard and fast!',
        'Build all the towers you want — our army and Heroes will crack your front gate!'
      ],
      oppHit: [
        'MY ARMY JUST EVAPORATED!! How is your macro and Hero level already that high?!',
        'STOP RAZING MY EXPANSION!! Pull everything back to defend!!'
      ],
      oppHurtPlayer: [
        'Right into your resource line! Watch your structures burn!',
        'Our wave broke right through your front line — GG soon!'
      ],
      oppLose: ['GG!! Your macro and Hero micro completely outclassed us — rematch!'],
      oppWin: ['GG!! Total map domination from opening build order to final push!']
    },
    de: {
      start: [
        'Basis steht! Ressourcen schnell sättigen, Helden am Schrein rufen und die Karte scouten!',
        'Kommandanten bereit! Früh expandieren, den Eingang halten und Helden an Creeps leveln!'
      ],
      good: ['Starkes Makro und saubere Armee-Positionierung! Unsere Wirtschaft zieht davon!', 'Starkes Helden-Micro und Creep-Camp sauber geräumt!'],
      big: ['FEINDLICHE ARMEE ZERSCHMETTERT!! Unsere Helden-Zauber haben sie komplett zerlegt!!', 'GEGNERISCHE EXPANSION ZERSTÖRT!! Totale Kartenkontrolle für uns!!'],
      hurt: ['Zieh die Armee in unsere Heim-Verteidigungszone zurück — nutz unseren Verteidiger-Vorteil!'],
      victory: ['GG — ALLE FEINDLICHEN BASEN ZERSTÖRT!! Großmeister-Makro und perfekte Helden!!'],
      defeat: ['GG — hartes RTS-Gefecht! Nächstes Match überrollen wir sie mit unserem Timing-Push!'],
      oppStart: ['GLHF! Hoffentlich stehen eure Türme — unser Timing-Push kommt schnell und brutal!'],
      oppHit: ['MEINE ARMEE IST WEG!! Wie hoch ist euer Makro und Helden-Level bitte schon?!'],
      oppHurtPlayer: ['Mitten in eure Basis!! Schaut zu, wie eure Gebäude brennen!'],
      oppLose: ['GG!! Euer Makro und Micro waren einfach stärker — sofort Revanche!'],
      oppWin: ['GG!! Totale Kartenkontrolle von Anfang bis Ende!']
    }
  },

  moba: {
    badge: '🏰 MOBA LANE',
    en: {
      start: [
        'Welcome to the arena! Farm minion waves, poke safely, and rush Lord when we get a pick!',
        'Lane phase starts now! Watch your Ult cooldown, guard our turrets, and snowball together!'
      ],
      good: [
        'Nice poke and wave clear! Pushing them right back under their turret!',
        'Awesome rotation and stun setup — keep farming gold and XP!'
      ],
      big: [
        'SAVAGE TEAMFIGHT!! Melted their carries and cracked their turret wide open!!',
        'LORD SECURED AND ENEMY WIPED!! March straight down mid to their Base!!'
      ],
      hurt: [
        'Step out of turret aggro and tap Regen or Recall before giving up a bounty!',
        'Careful of their gank — hug our tower until our cooldowns come back up!'
      ],
      victory: [
        'ENEMY BASE DESTROYED — MVP VICTORY!! Pure lane dominance and godlike teamfights!!',
        'LEGENDARY MOBA WIN!! Every Ult combo and turret siege was textbook!!'
      ],
      defeat: [
        'Tough late-game teamfight — requeue and we’ll snowball mid lane from minute one!',
        'Close base race! Next match we grab Lord and end cleanly!'
      ],
      oppStart: [
        'Enjoy laning phase while it lasts — our ganks are taking your turret early!',
        'Try not to feed our carry when we clash in mid lane!'
      ],
      oppHit: [
        'WHO FED YOU ALREADY?! That Ultimate just deleted half our squad!!',
        'DEFEND THE TURRET!! How are you hitting that hard already?!'
      ],
      oppHurtPlayer: [
        'Shut down!! Enjoy the respawn timer while we take your tower plates!',
        'Caught out of position! Free gold and free turret push!'
      ],
      oppLose: ['Our Nexus exploded?! MVP diff — rematch on the rift right now!'],
      oppWin: ['Base destroyed! Lane diff from minute one to finish!']
    },
    de: {
      start: [
        'Auf die Lane! Vasallen farmen, sicher poken und bei jedem Pick direkt den Lord holen!',
        'Ult-Cooldown im Blick, Türme schützen und zusammen den Snowball starten!'
      ],
      good: ['Starker Poke und schneller Wave-Clear! Sie stecken unter ihrem Turm fest!', 'Perfekte Rotation — weiter Gold und XP sammeln!'],
      big: ['SAVAGE IM TEAMFIGHT!! Carrys gelöscht und ihren Turm eingerissen!!', 'LORD GESICHERT UND GEGNER GEWIPED!! Direkt durch die Mitte auf ihre Basis!!'],
      hurt: ['Raus aus der Turm-Aggro und kurz heilen oder zurückporten!'],
      victory: ['GEGNERISCHE BASIS ZERSTÖRT — MVP-SIEG!! Legendäre Teamfights!!'],
      defeat: ['Knappes Late-Game — direkt nächste Runde, dann dominieren wir die Lane!'],
      oppStart: ['Passt auf unsere Ganks auf — euer erster Turm fällt früh!'],
      oppHit: ['WER HAT EUCH BITTE SO GEFEEDET?! Das Ultimate hat uns gerade ausgelöscht!!'],
      oppHurtPlayer: ['Abgeräumt!! Genießt den Respawn-Timer, wir nehmen euren Turm mit!'],
      oppLose: ['Unsere Basis gefallen?! Sofort Revanche auf der Lane!'],
      oppWin: ['Basis zerstört! Von Minute eins an komplett dominiert!']
    }
  },

  element_td: {
    badge: '🗼 ELEMENT TD',
    en: {
      start: [
        'Elemental maze ready! Mix Fire, Water, Nature, Light & Darkness towers for huge synergies!',
        'Wave one incoming! Place towers at the bends for maximum coverage and upgrade early!'
      ],
      good: [
        'Smart elemental upgrade! Those creeps are melting at the choke corner!',
        'Clean wave clear with zero leaks! Interest income is snowballing!'
      ],
      big: [
        'ELEMENTAL SYNERGY OBLITERATION!! Whole boss wave vaporized before the halfway bend!!',
        'TRIPLE-ELEMENT TOWER MELTDOWN!! Nothing can walk past this fortress!!'
      ],
      hurt: [
        'Leak alert! Upgrade splash or slow towers near the exit right now!',
        'Fast creeps slipped past — add a frost/water slow tower at the corner!'
      ],
      victory: [
        'ALL ELEMENTAL WAVES CLEARED!! Zero-leak Tower Defense perfection!!',
        'ELEMENTAL MASTER VICTORY!! Our tower maze outlasted the rival team easily!!'
      ],
      defeat: [
        'That late wave was wicked fast — tweak our element combo and zero-leak them next match!',
        'Close core HP race! Next run our slow-plus-splash synergy holds forever!'
      ],
      oppStart: ['Let’s see if your elemental towers survive the armor and speed waves!'],
      oppHit: ['WAIT — ZERO LEAKS ON THAT BOSS WAVE?! What tower combo are you running?!'],
      oppHurtPlayer: ['Leaks through your maze! Our towers are holding way cleaner!'],
      oppLose: ['Your maze outlasted ours?! Impressive build — rematch!'],
      oppWin: ['Our elemental fortress never cracked! Better tower placement next time!']
    },
    de: {
      start: [
        'Elementar-Labyrinth bereit! Kombiniere Feuer, Wasser, Natur, Licht und Schatten für maximale Synergie!',
        'Welle eins kommt! Bau Türme an die Kurven für doppelte Reichweite!'
      ],
      good: ['Starkes Element-Upgrade! Die Welle schmilzt direkt in der Kurve!', 'Null Leaks und starke Zinsen!'],
      big: ['ELEMENTAR-ÜBERLASTUNG!! Komplette Boss-Welle vor der Mitte verdampft!!'],
      hurt: ['Leak-Alarm! Schnell einen Verlangsamungs- oder Splash-Turm ans Ende bauen!'],
      victory: ['ALLE ELEMENTAR-WELLEN BESIEGT!! Makelloser Tower-Defense-Sieg!!'],
      defeat: ['Knappe letzte Welle — nächstes Mal mischen wir noch stärkere Elemente!'],
      oppStart: ['Mal sehen, ob eure Türme die schnellen Wellen überstehen!'],
      oppHit: ['NULL LEAKS BEI DER BOSS-WELLE?! Welche Turm-Kombo spielt ihr bitte?!'],
      oppHurtPlayer: ['Creeps durchgerutscht! Unser Labyrinth hält viel sauberer!'],
      oppLose: ['Eure Türme haben länger durchgehalten?! Revanche!'],
      oppWin: ['Unsere Elementar-Festung war unknackbar!']
    }
  },

  legion_td: {
    badge: '⚔️ LEGION TD',
    en: {
      start: [
        'Deploy your fighters in front and ranged DPS behind! Bank Mythium and send huge mercenaries!',
        'Legion TD 2v2 is live! Balance workers vs. fighter value and protect our King!'
      ],
      good: [
        'Rock-solid fighter formation! Held that wave without a single leak!',
        'Juicy mercenary send! Their lane is about to sweat!'
      ],
      big: [
        'ENEMY LANE LEAKED HUGE!! Our mercenary send is marching straight onto their King!!',
        'FLAWLESS HOLD!! Zero leaks while our Mythium economy explodes!!'
      ],
      hurt: [
        'We leaked a few creeps — upgrade our King or add tanky frontline fighters next wave!',
        'Big enemy send hit our lane — reinforce the front line right away!'
      ],
      victory: [
        'ENEMY KING FELLED — LEGION TD VICTORY!! Masterpiece fighter synergy and mercenary sends!!',
        'LEGION CHAMPIONS!! Their King couldn’t survive our coordinated wave push!!'
      ],
      defeat: [
        'Their mercenary send caught our weak wave — next game we read their Mythium and counter-send!',
        'Close King HP finish! Run it back with an even tankier frontline!'
      ],
      oppStart: ['Hope your fighters can handle our wave-7 mercenary send!'],
      oppHit: ['WHOA — OUR LANE JUST LEAKED TO YOUR MERCENARY SEND!! Upgrade the King!!'],
      oppHurtPlayer: ['Leaks marching straight to your King! Our send broke your lane!'],
      oppLose: ['Our King fell?! Brutal coordinated send — rematch!'],
      oppWin: ['Your King crumbled! Legion economy diff!']
    },
    de: {
      start: [
        'Tanks nach vorn, Fernkämpfer dahinter! Sammle Mythium und schick fette Söldner-Wellen!',
        'Legion TD 2v2 läuft! Arbeiter und Kämpfer ausbalancieren und unseren König schützen!'
      ],
      good: ['Bombenfeste Formation! Null Leaks auf unserer Bahn!', 'Fieser Söldner-Send — drüben brennt gleich die Bahn!'],
      big: ['GEGNERISCHE BAHN LEAKT MASSIV!! Unsere Söldner marschieren direkt auf ihren König!!'],
      hurt: ['Ein paar Creeps durchgelassen — schnell die Front verstärken oder den König upgraden!'],
      victory: ['GEGNERISCHER KÖNIG BESIEGT — LEGION-TD-SIEG!! Perfekte Söldner-Timings!!'],
      defeat: ['Harter Söldner-Send drüben — nächstes Mal schlagen wir noch früher zu!'],
      oppStart: ['Hoffentlich halten eure Kämpfer unseren Söldner-Push aus!'],
      oppHit: ['STOPP — UNSERE BAHN LEAKT MASSIV!! Schnell den König upgraden!!'],
      oppHurtPlayer: ['Leaks direkt auf euren König! Unser Send hat voll eingeschlagen!'],
      oppLose: ['Unser König gefallen?! Starker Push — sofort Revanche!'],
      oppWin: ['Euer König ist gefallen! Perfektes Legion-TD-Timing!']
    }
  },

  clash_royale: {
    badge: '👑 CLASH 2v2',
    en: {
      start: [
        'Elixir bar filling! Defend smart for positive Elixir trades, then counter-push both bridges!',
        'Double-bridge 2v2 Clash! Sync our tanks and spells to smash their Crown Towers!'
      ],
      good: [
        'Positive Elixir trade! Now turn those survivors into a scary counter-push!',
        'Clean spell value across the bridge — their tower is melting!'
      ],
      big: [
        'CROWN TOWER DESTROYED!! Push straight into the pocket for the Three-Crown!!',
        'DOUBLE ELIXIR STEAMROLL!! Our combo push is completely unstoppable!!'
      ],
      hurt: [
        'Pull their push to center with a building or cheap distractors — save our Crown Tower!',
        'Watch the opposite-lane split push — hold Elixir for defense!'
      ],
      victory: [
        'THREE-CROWN VICTORY!! King Tower crumbled in epic 2v2 Clash style!!',
        'ARENA CHAMPIONS!! Positive Elixir trades and clutch spells all match long!!'
      ],
      defeat: [
        'Close overtime crown race — tweak our cycle and Three-Crown them next match!',
        'Lost by one spell on tower! Rematch right now!'
      ],
      oppStart: ['Good luck defending both bridges once Double Elixir kicks in!'],
      oppHit: ['MY PRINCESS TOWER JUST EXPLODED!! How do you have infinite Elixir?!'],
      oppHurtPlayer: ['Tower down!! Heheheha — marching straight for your King Tower!'],
      oppLose: ['Three-Crowned?! Well played — rematch in the arena!'],
      oppWin: ['Crown victory!! Clean Elixir management from start to finish!']
    },
    de: {
      start: [
        'Elixier lädt! Schlau verteidigen für positive Trades und dann im Konter über beide Brücken!',
        '2v2 Clash Royale läuft! Tanks und Zauber abstimmen und die Kronentürme einreißen!'
      ],
      good: ['Positiver Elixier-Trade! Direkt zum fetten Konter-Push übergehen!', 'Starker Zauber über die Brücke — ihr Turm bröckelt!'],
      big: ['KRONENTURM ZERSTÖRT!! Direkt ab in die Mitte für den Drei-Kronen-Sieg!!'],
      hurt: ['Zieh ihren Push in die Mitte und halte Elixier für die Verteidigung bereit!'],
      victory: ['DREI-KRONEN-SIEG!! Königsturm zerlegt — perfekte 2v2-Synergie!!'],
      defeat: ['Knappe Verlängerung — im nächsten Match holen wir uns alle drei Kronen!'],
      oppStart: ['Viel Glück auf beiden Brücken, sobald Doppel-Elixier startet!'],
      oppHit: ['MEIN KRONENTURM IST WEG!! Woher habt ihr bitte so viel Elixier?!'],
      oppHurtPlayer: ['Turm gefallen!! Direkt weiter auf euren Königsturm!'],
      oppLose: ['Drei Kronen verloren?! Gut gespielt — Revanche!'],
      oppWin: ['Kronensieg!! Unsere Elixier-Trades waren einfach zu sauber!']
    }
  },

  brick_breaker: {
    badge: '🧱 BRICK BREAKER',
    en: {
      start: [
        'Launch the ball! Catch Multiball and Laser power-ups and keep that paddle sliding smooth!',
        'Co-Op Brick Breaker ready! Cover left and right zones and bounce behind the top wall!'
      ],
      good: [
        'Crispy corner bounce! The ball is bouncing crazy fast behind the brick row!',
        'Nice power-up catch — wide paddle and rapid fire!'
      ],
      big: [
        'MULTIBALL CHAOS!! Half the brick fortress just exploded in one volley!!',
        'LASER PADDLE SHRED!! Every armored block melted in seconds!!'
      ],
      hurt: [
        'Watch the fast rebound! Center your paddle so we don’t drop a life!',
        'Save that last ball — catch the next power-up drop!'
      ],
      victory: [
        'EVERY SINGLE BRICK SHATTERED!! Stage cleared in dazzling arcade style!!',
        'BRICK BREAKER CHAMPIONS!! Unbreakable paddle reflexes!!'
      ],
      defeat: [
        'Tricky high-speed angle at the end — launch a fresh ball and shatter every stage next run!',
        'Almost cleared the last two bricks! Run it right back!'
      ],
      oppStart: ['Bet our paddle clears the brick wall twice as fast as yours!'],
      oppHit: ['WHOA — HOW MANY MULTIBALLS DO YOU HAVE ON SCREEN RIGHT NOW?!'],
      oppHurtPlayer: ['Dropped a ball! Meanwhile our wall is almost completely cleared!'],
      oppLose: ['Cleared the whole wall first?! Insane reflexes — rematch!'],
      oppWin: ['Stage cleared first! Unbeatable paddle control!']
    },
    de: {
      start: [
        'Ball abfeuern! Multiball- und Laser-Power-ups fangen und das Paddle sauber gleiten lassen!',
        'Koop Brick Breaker läuft! Links und rechts abdecken und den Ball hinter die Mauer schicken!'
      ],
      good: ['Geiler Winkel hinter die Steinreihe! Der Ball räumt allein alles ab!', 'Power-up geschnappt — jetzt geht es rund!'],
      big: ['MULTIBALL-FEUERWERK!! Die halbe Mauer in drei Sekunden zertrümmert!!'],
      hurt: ['Achtung auf den schnellen Abpraller — Paddle mittig halten!'],
      victory: ['ALLE STEINE ZERTRÜMMERT!! Perfekte Reflexe am Paddle!!'],
      defeat: ['Nur noch ein paar Steine übrig — direkt nächste Runde und alles wegräumen!'],
      oppStart: ['Unsere Mauer fällt garantiert doppelt so schnell wie eure!'],
      oppHit: ['WIE VIELE MULTIBÄLLE FLIEGEN BEI EUCH BITTE GLEICHZEITIG?!'],
      oppHurtPlayer: ['Ball durchgerutscht! Wir ziehen davon!'],
      oppLose: ['Schneller abgeräumt?! Starke Reflexe — Revanche!'],
      oppWin: ['Wand zuerst leergeräumt! Unschlagbares Paddle!']
    }
  },

  chess_2v2: {
    badge: '♟️ CHESS 2v2',
    en: {
      start: [
        'Twin Bughouse boards set! Control the center, capture pieces for each other’s reserve, and hunt their King!',
        'White to move! Develop knights and bishops fast — every piece you capture drops straight onto my board!'
      ],
      good: [
        'Sharp tactical move! Solid center control and active piece play!',
        'Thanks for feeding that piece into my Bughouse reserve — dropping it with check!'
      ],
      big: [
        'BRILLIANT FORK AND CAPTURE!! Their Queen and King are both in total panic!!',
        'BUGHOUSE DROP CHECK!! Twin-board grandmaster synergy crushing their defense!!'
      ],
      hurt: [
        'Guard your back rank and King safety — watch out for sneaky Bughouse piece drops!',
        'Stay calm — counter-attack their exposed King and win the material right back!'
      ],
      victory: [
        'CHECKMATE!! Pure Grandmaster 2v2 Bughouse brilliance across both boards!!',
        'THEIR KING FALLS!! Brilliant tactics, forks, and reserve drops all game!!'
      ],
      defeat: [
        'Sneaky Bughouse tactic — flip the boards and checkmate them in twenty moves next game!',
        'Close endgame calculation! Rematch — our opening prep crushes them!'
      ],
      oppStart: [
        'Opening book ready! Watch your King — our Bughouse drops hit like lightning!',
        'Let’s see if your 2v2 chess tactics can survive a double-board attack!'
      ],
      oppHit: [
        'WAIT — YOU JUST FORKED MY QUEEN AND ROOK?! Don’t pass that piece to your partner!!',
        'OH NO, A BUGHOUSE KNIGHT DROP WITH CHECK?! My King is trapped!!'
      ],
      oppHurtPlayer: [
        'Captured your piece — sending it straight to my teammate’s board!',
        'Check! Watch your back rank before it’s checkmate!'
      ],
      oppLose: ['Checkmate?! Brilliant double-board combo — rematch with swapped colors!'],
      oppWin: ['Checkmate!! Grandmaster calculation across both boards!']
    },
    de: {
      start: [
        'Tandemschach auf beiden Brettern! Zentrum kontrollieren, Figuren für die Reserve schlagen und den König jagen!',
        'Figuren schnell entwickeln — jede geschlagene Figur landet direkt zum Einsetzen auf meinem Brett!'
      ],
      good: ['Richtig scharfer Zug! Perfekte Zentrumskontrolle!', 'Danke für die Figur in meiner Reserve — ich setze sie mit Schach ein!'],
      big: ['BRILLANTE GABEL!! Dame und König gleichzeitig unter Druck!!', 'TANDEM-EINSETZ-SCHACH!! Großmeister-Synergie auf beiden Brettern!!'],
      hurt: ['Schütze deine Grundreihe und den König — Vorsicht vor fiesen Einsetz-Zügen!'],
      victory: ['SCHACHMATT!! Großmeisterliches 2v2-Tandemschach auf beiden Brettern!!'],
      defeat: ['Fiese Taktik — Bretter umdrehen und im Rückspiel mattsetzen!'],
      oppStart: ['Eröffnung sitzt! Passt auf euren König auf — unsere Einsetz-Züge schlagen ein!'],
      oppHit: ['WAS — DAME UND TURM GEGABELT?! Gib die bloß nicht deinem Partner!!'],
      oppHurtPlayer: ['Figur geschlagen — wandert direkt aufs Brett meines Partners! Schach!'],
      oppLose: ['Schachmatt?! Geniale Kombination — sofort Revanche!'],
      oppWin: ['Schachmatt!! Auf beiden Brettern klar ausgerechnet!']
    }
  },

  sudoku_2v2: {
    badge: '🔢 SUDOKU 2v2',
    en: {
      start: [
        'Shared 9×9 grid is live! Scan rows, columns, and 3×3 boxes — let’s solve faster than the rival duo!',
        'Numbers ready! Knock out the easy singles first and race straight to 100% completion!'
      ],
      good: [
        'Clean deduction! That digit unlocked two more cells immediately!',
        'Zero-mistake precision — our grid completion bar is surging ahead!'
      ],
      big: [
        'ENTIRE 3×3 BOX LOCKED!! Lightning-fast logic leaving the rival team in the dust!!',
        'GENIUS SOLVE STREAK!! Five clean digits in a row without a single slip!!'
      ],
      hurt: [
        'Double-check that row and 3×3 box before locking a digit so we keep our speed bonus!',
        'Rivals just finished a box — lock in our open singles and zoom right past them!'
      ],
      victory: [
        '9×9 GRID SOLVED 100%!! Fastest logic duo on the board!!',
        'PURE BRAINPOWER VICTORY!! Zero-error Sudoku perfection!!'
      ],
      defeat: [
        'They edged out the final box by seconds — fresh puzzle right now and we beat their time!',
        'Super close speed-solve! Next grid our deductions fly!'
      ],
      oppStart: ['Our pencils are flying — bet we complete this 9×9 grid way before you!'],
      oppHit: ['WAIT — HOW ARE YOU ALREADY OVER HALF DONE WITH THE GRID?! Slow down!!'],
      oppHurtPlayer: ['Wrong digit! While you double-check, we just locked another 3×3 box!'],
      oppLose: ['Solved the whole 9×9 first?! Genius speed — rematch puzzle!'],
      oppWin: ['Grid complete!! Fastest logic duo in the lounge!']
    },
    de: {
      start: [
        'Gemeinsames 9×9-Sudoku startet! Zeilen, Spalten und 3×3-Blöcke scannen und schneller lösen als die Gegner!',
        'Los geht das Speed-Sudoku — erst die klaren Ziffern sichern und voll durchziehen!'
      ],
      good: ['Glasklare Logik! Die Ziffer öffnet sofort die nächste Reihe!', 'Fehlerfrei im Tempo — unser Fortschritt zieht davon!'],
      big: ['GANZER 3×3-BLOCK FERTIG!! Blitzschnelle Logik — die Gegner kommen nicht hinterher!!'],
      hurt: ['Kurz Zeile und Block gegenchecken, damit wir keinen Fehler-Malus kassieren!'],
      victory: ['9×9-SUDOKU ZU 100% GELÖST!! Schnellstes Logik-Duo am Tisch!!'],
      defeat: ['Um wenige Sekunden das letzte Feld verpasst — nächstes Rätsel gehört uns!'],
      oppStart: ['Wir lösen dieses 9×9-Feld garantiert schneller als ihr!'],
      oppHit: ['WAS — IHR SEID SCHON ÜBER DIE HÄLFTE FERTIG?! Wie schnell rechnet ihr bitte?!'],
      oppHurtPlayer: ['Zahl doppelt gesetzt! Während ihr korrigiert, schließen wir den nächsten Block!'],
      oppLose: ['Zuerst komplett gelöst?! Starke Logik — sofort nächstes Rätsel!'],
      oppWin: ['Sudoku komplett!! Schneller und fehlerfreier geht es nicht!']
    }
  },

  chore_rush: {
    badge: '🧹 CHORE CO-OP',
    en: {
      start: [
        'Grab the broom and laundry basket! Split the room zones and tidy faster than the rival flat!',
        '2v2 Chore Rush starts now! Toss laundry, wipe spills, and stack clutter for mega cleanliness!'
      ],
      good: [
        'Ooh, sparkling clean! That corner went from chaos to magazine-ready!',
        'Awesome teamwork — you grab the laundry while I scrub the floor!'
      ],
      big: [
        'SPARKLING CLEAN STREAK!! The whole room is gleaming like a five-star suite!!',
        'SUPER TIDY COMBO!! Cleared an entire mess zone in seconds!!'
      ],
      hurt: [
        'Watch out for fresh dust bunnies and clutter drops — sweep them before they pile up!',
        'Rival room is catching up — sprint for the glowing golden chores!'
      ],
      victory: [
        'SPOTLESS VICTORY!! Cleanest, coziest room in the whole competition!!',
        'DREAM TEAM HOUSEKEEPING!! Every single dish, sock, and speck of dust conquered!!'
      ],
      defeat: [
        'Close clean-off! Grab a fresh mop and out-sparkle them next round!',
        'Almost 100% spotless — next match our tidy combo sweeps the win!'
      ],
      oppStart: ['Our flat is going to shine twice as bright before the timer hits zero!'],
      oppHit: ['WAIT — HOW IS YOUR ROOM ALREADY SPARKLING CLEAN?! We still have laundry everywhere!!'],
      oppHurtPlayer: ['Look at all that clutter piling up on your floor — our room is almost spotless!'],
      oppLose: ['Out-cleaned by you two?! Okay, your room genuinely sparkles — rematch!'],
      oppWin: ['Five-star cleanliness!! Nobody tidies faster than our team!']
    },
    de: {
      start: [
        'Schnapp dir Besen und Wäschekorb! Teilen wir den Raum auf und räumen schneller auf als drüben!',
        '2v2 Aufräum-Duell läuft! Wäsche einsammeln, Flecken wischen und alles auf Hochglanz bringen!'
      ],
      good: ['Blitze-blank! Die Ecke glänzt schon wie neu!', 'Super Teamwork — du machst die Wäsche, ich fege den Boden!'],
      big: ['BLITZBLANK-SERIE!! Der ganze Raum strahlt wie eine Fünf-Sterne-Suite!!'],
      hurt: ['Achtung, neue Unordnung gespawnt — schnell wegwischen, bevor es sich stapelt!'],
      victory: ['BLITZBLANKER SIEG!! Sauberstes Zimmer im ganzen Wettbewerb!!'],
      defeat: ['Knappes Aufräum-Duell — in der nächsten Runde glänzen wir noch schneller!'],
      oppStart: ['Unsere Wohnung glänzt garantiert doppelt so schnell wie eure!'],
      oppHit: ['WIE IST EUER ZIMMER BITTE SCHON SO SAUBER?! Bei uns liegt noch überall Wäsche!!'],
      oppHurtPlayer: ['Schau mal euer Chaos — unser Raum ist fast komplett fertig!'],
      oppLose: ['Schneller aufgeräumt?! Okay, das glänzt echt — Revanche!'],
      oppWin: ['Fünf-Sterne-Sauberkeit!! Niemand putzt schneller als wir!']
    }
  },

  real_life_tasks: {
    badge: '✅ REAL-LIFE WIN',
    en: {
      start: ['Real-life goals open! Knock out even one task today and keep your streak glowing!'],
      good: [
        'YES!! Another real-world task checked off — I am genuinely so proud of you!!',
        'Look at that real-life progress! Streak climbing and studio rewards earned!!',
        'Getting real stuff done like a champion — every single checked box counts!!'
      ],
      big: [
        'UNSTOPPABLE REAL-LIFE STREAK!! You are crushing your real-world goals today!!',
        'PRODUCTIVITY LEGEND!! Real life handled AND bonus rewards stacked!!'
      ],
      victory: ['Every task conquered — real-world champion energy all day long!!']
    },
    de: {
      start: ['Echte Ziele offen! Hake heute eine Aufgabe ab und halte deine Serie am Laufen!'],
      good: [
        'JAWOHL!! Wieder eine echte Aufgabe erledigt — ich bin richtig stolz auf dich!!',
        'Starker Fortschritt im echten Leben! Serie wächst und Bonus kassiert!!'
      ],
      big: ['UNSTOPPBARE PRODUKTIVITÄTS-SERIE!! Du räumst heute alle echten Aufgaben weg!!'],
      victory: ['Alle Aufgaben gemeistert — echte Alltags-Legende!!']
    }
  },

  tetris: {
    badge: '🧱 TETRIS 2v2',
    en: {
      start: [
        'Tetriminos dropping! Keep the stack flat, save a clean well, and bury them in garbage lines!',
        'Co-Op Tetris battle! Line up back-to-back quads and T-Spins!'
      ],
      good: ['Crisp line clear! Board stays low and clean!', 'Sweet T-Spin setup — ready to drop a bomb!'],
      big: ['BOOM — FOUR-LINE TETRIS CLEAR!! Huge garbage wall slammed straight onto their board!!', 'BACK-TO-BACK COMBO!! Their stack is slamming into the ceiling!!'],
      hurt: ['Stack is climbing high — skim off the top and cancel that incoming garbage!'],
      victory: ['OPPONENTS TOPPED OUT — TETRIS VICTORY!! Cleanest stacking in the arcade!!'],
      defeat: ['Tough garbage spike at the top — drop right back in and bury them with quads next match!'],
      oppStart: ['Hope you like digging through garbage lines — our T-Spins don’t stop!'],
      oppHit: ['STOP SENDING FOUR-LINE GARBAGE!! My stack just hit the ceiling!!'],
      oppHurtPlayer: ['Enjoy that fresh wall of garbage rising from the bottom!'],
      oppLose: ['Topped out?! Your Tetris speed is unreal — rematch!'],
      oppWin: ['Topped you out clean! Nobody stacks faster than us!']
    },
    de: {
      start: [
        'Steine fallen! Stapel flach halten, Schacht freilassen und fette Müllzeilen rüberschicken!',
        'Tetris 2v2 läuft! Auf geht’s zu Back-to-Back-Vierern und T-Spins!'
      ],
      good: ['Saubere Reihe weg! Das Feld bleibt schön flach!', 'Schlauer Aufbau — der nächste Vierer wartet schon!'],
      big: ['BÄMM — VIERER-TETRIS!! Riesige Müllwand direkt aufs gegnerische Feld geschickt!!'],
      hurt: ['Unser Stapel wird hoch — schnell oben abbauen und Müllzeilen kontern!'],
      victory: ['GEGNER ÜBERLAUFEN — TETRIS-SIEG!! Perfektes Stacking!!'],
      defeat: ['Harte Müllwelle am Schluss — im Rückkampf begraben wir sie unter Vierern!'],
      oppStart: ['Hoffentlich könnt ihr gut ausgraben — unsere Müllzeilen kommen im Sekundentakt!'],
      oppHit: ['HÖRT AUF MIT DEN VIERER-WELLEN!! Mein Stapel klebt an der Decke!!'],
      oppHurtPlayer: ['Viel Spaß mit der neuen Müllwand von unten!'],
      oppLose: ['Oben angestoßen?! Krasses Tempo — sofort Revanche!'],
      oppWin: ['Sauber zugemüllt! Gegen unser Stacking war nichts zu machen!']
    }
  },

  match3_puzzle: {
    badge: '💎 GEM CASCADE',
    en: {
      start: [
        'Gems sparkling! Match near the bottom to trigger massive gravity cascades and hyper-cubes!',
        'Swap fast and chain Power Gems — let’s light up the entire board!'
      ],
      good: ['Sweet 4-gem flame match! Keep that cascade chain rolling!', 'Shiny star gem formed — detonate it for huge points!'],
      big: ['HYPER CASCADE EXPLOSION!! Half the gem board just chain-reacted in rainbow fireworks!!'],
      hurt: ['Spot the glowing low matches fast — keep the speed multiplier alive!'],
      victory: ['DAZZLING GEM VICTORY!! Cascade scores completely out of this world!!'],
      defeat: ['Close score race — next board our cascades explode from swap one!'],
      oppStart: ['Watch our cascade multiplier soar — try keeping pace with our gem speed!'],
      oppHit: ['HOW IS THAT ONE SWAP STILL CASCADING?! Your score bar won’t stop climbing!!'],
      oppHurtPlayer: ['Our mega-cascade just jumped way ahead on the scoreboard!'],
      oppLose: ['Out-cascaded?! Unreal eye for gems — rematch!'],
      oppWin: ['Pure sparkle victory! Our chain reactions couldn’t be touched!']
    },
    de: {
      start: ['Edelsteine funkeln! Unten kombinieren für riesige Kaskaden und Power-Steine!'],
      good: ['Starke Vierer-Kombi! Die Kette rollt weiter!', 'Power-Gem erstellt — jetzt sprengen!'],
      big: ['HYPER-KASKADE!! Das halbe Feld explodiert im Kettenfeuerwerk!!'],
      hurt: ['Schnell unten eine Kombi suchen, damit der Multiplikator nicht abreißt!'],
      victory: ['FUNKELNDER SIEG!! Unfassbare Kaskaden-Punktzahl!!'],
      defeat: ['Knappes Punkterennen — beim nächsten Brett zünden die Ketten sofort!'],
      oppStart: ['Mal sehen, ob ihr bei unserem Kaskaden-Tempo mithalten könnt!'],
      oppHit: ['WIE LÄUFT DIESE EINE KETTENREAKTION IMMER NOCH?!'],
      oppHurtPlayer: ['Mega-Kaskade bei uns — wir ziehen auf dem Scoreboard davon!'],
      oppLose: ['Aus-kaskadiert?! Krasses Auge — Revanche!'],
      oppWin: ['Funkelnder Sieg! Unsere Kettenreaktionen waren unschlagbar!']
    }
  },

  wordle: {
    badge: '🔤 WORDLE 2v2',
    en: {
      start: [
        'Fresh five-letter mystery word! Open with strong vowels and track every green and yellow clue!',
        'Wordle 2v2 race! Crack the word in fewer tries than the rival team!'
      ],
      good: ['Nice green lock! That narrows the whole dictionary right down!', 'Smart vowel test — tons of yellow clues unlocked!'],
      big: ['CLUTCH WORD SOLVE!! All five green tiles glowing — pure vocabulary genius!!'],
      hurt: ['Careful with gray dead letters — lock the greens and shuffle the yellows!'],
      victory: ['WORDLE CHAMPIONS!! Cracked the mystery word faster and sharper than them!!'],
      defeat: ['Tricky word this round — next five letters are ours in three tries!'],
      oppStart: ['Our vocabulary is unbeatable — we’ll solve this word in three guesses flat!'],
      oppHit: ['ALL FIVE GREENS ALREADY?! Did you read the dictionary for breakfast?!'],
      oppHurtPlayer: ['We’re already sitting on four greens — hurry up before we solve!'],
      oppLose: ['Solved it before us?! Big-brain flex — rematch word!'],
      oppWin: ['Five greens locked first!! Word masters reign supreme!']
    },
    de: {
      start: ['Neues Fünf-Buchstaben-Wort! Starke Vokale testen und alle grünen Hinweise kombinieren!'],
      good: ['Grüner Volltreffer! Jetzt bleiben kaum noch Wörter übrig!', 'Clevere Buchstabenwahl — richtig gute Hinweise!'],
      big: ['GENIAL GELÖST!! Alle fünf Kacheln leuchten grün!!'],
      hurt: ['Vorsicht vor grauen Buchstaben — die gelben neu sortieren!'],
      victory: ['WORDLE-SIEG!! Schneller und klüger geknackt als die Gegner!!'],
      defeat: ['Fieses Wort — das nächste knacken wir in drei Versuchen!'],
      oppStart: ['Wir raten das Wort garantiert in drei Versuchen!'],
      oppHit: ['SCHON ALLE FÜNF GRÜN?! Hast du ein Lexikon verschluckt?!'],
      oppHurtPlayer: ['Wir haben schon vier Grüne — beeilt euch!'],
      oppLose: ['Vor uns gelöst?! Starkes Köpfchen — nächstes Wort!'],
      oppWin: ['Zuerst fünf Grüne!! Wortmeister-Sieg!']
    }
  },

  boggle_2v2: {
    badge: '🔤🎲 BOGGLE 2v2',
    en: {
      start: [
        'Fresh Boggle dice tray! Scan the diagonals, chain long words together, and outscore the rivals!',
        '2v2 Boggle Blitz is live! Spot every hidden word on the board and chain Team Sync bonuses!'
      ],
      good: ['Sharp word find! Our team score is climbing fast!', 'Clean chain across the dice — keep those words flowing!'],
      big: ['HUGE BOGGLE GEM!! What an insane long word straight off the tray!!'],
      hurt: ['Ooh, rivals just snagged a nice word — fire back with a five-letter chain!'],
      victory: ['BOGGLE CHAMPIONS!! Our team spotted way more words and owned the entire board!!'],
      defeat: ['Close word race — shake a fresh tray and let’s crush them next round!'],
      oppStart: ['Our eyes scan every diagonal in seconds — good luck keeping up on this board!'],
      oppHit: ['WHERE DID YOU EVEN SEE THAT WORD?! Stop stealing all the big gems!!'],
      oppHurtPlayer: ['Points piling up on our side — tick-tock on the Boggle timer!'],
      oppLose: ['Outscored on the exact same dice?! Fine, shake the tray again!!'],
      oppWin: ['Board mastered!! Pure Boggle vocabulary domination!']
    },
    de: {
      start: [
        'Frisches Boggle-Brett! Sucht alle Diagonalen ab, kettet lange Wörter und schlagt die Gegner!',
        '2v2 Boggle Blitz startet! Findet gemeinsam möglichst viele Wörter auf dem Brett!'
      ],
      good: ['Starkes Wort gefunden! Unsere Punkte schießen hoch!', 'Saubere Buchstabenkette — weiter so!'],
      big: ['WAS FÜR EIN LANGES WORT!! Absoluter Boggle-Volltreffer!!'],
      hurt: ['Die Gegner punkten — kontert sofort mit einem langen Wort!'],
      victory: ['BOGGLE-SIEG!! Gemeinsam das komplette Würfelbrett abgeräumt!!'],
      defeat: ['Knappes Wortrennen — einmal neu schütteln und Revanche holen!'],
      oppStart: ['Wir sehen jedes lange Wort in Sekunden — viel Glück beim Mithalten!'],
      oppHit: ['WO HABT IHR DIESES WORT GESEHEN?! Hört auf die ganzen Punkte abzuräumen!!'],
      oppHurtPlayer: ['Unser Punktestand zieht davon — die Uhr läuft!'],
      oppLose: ['Auf genau demselben Brett geschlagen?! Noch eine Runde!!'],
      oppWin: ['Wortmeister-Sieg auf dem Boggle-Brett!!']
    }
  },

  tennis: {
    badge: '🎾 COURT 2v2',
    en: {
      start: ['Serve is up! Guard the baseline and net, angle your volleys, and chase down every lob!'],
      good: ['Crisp cross-court return! Pushed them way off the baseline!', 'Clean net volley — textbook doubles tennis!'],
      big: ['UNRETURNABLE ACE!! Blistered right past them down the sideline!!', 'MONSTER OVERHEAD SMASH!! Game, set, momentum!!'],
      hurt: ['Recover back to center court fast — watch their sneaky drop shot!'],
      victory: ['GAME, SET, MATCH!! Championship doubles trophy right on Center Court!!'],
      defeat: ['Tight tiebreak! Grab fresh balls and break their serve first thing next set!'],
      oppStart: ['Hope your backhand is warm — our serves are clocking pure fire today!'],
      oppHit: ['WHAT AN ANGLE!! Not even a full dive could reach that winner!!'],
      oppHurtPlayer: ['ACE!! Clean past your racket — forty-love!'],
      oppLose: ['Game, set, match to you?! Great rally — rematch on Center Court!'],
      oppWin: ['Match point sealed! Too crisp at the net!']
    },
    de: {
      start: ['Aufschlag läuft! Grundlinie und Netz aufteilen und jeden Ball scharf in die Ecken spielen!'],
      good: ['Starker Cross-Return! Richtig schön laufen lassen!', 'Sauberer Volley am Netz!'],
      big: ['UNHALTBARES ASS!! Direkt die Linie entlang gezimmert!!', 'MONSTER-SCHMETTERBALL!! Keine Chance auf dem ganzen Platz!!'],
      hurt: ['Schnell zurück in die Platzmitte — Vorsicht vor dem Stoppball!'],
      victory: ['SPIEL, SATZ UND SIEG!! Doppel-Trophäe auf dem Center Court!!'],
      defeat: ['Knapper Tiebreak — im nächsten Satz holen wir sofort das Break!'],
      oppStart: ['Hoffentlich sitzt eure Rückhand — unsere Aufschläge fliegen heute!'],
      oppHit: ['WAS FÜR EIN WINKEL?! Den hätte niemand auf dem Platz erreicht!!'],
      oppHurtPlayer: ['ASS!! Direkt am Schläger vorbei — Spielball!'],
      oppLose: ['Spiel, Satz und Sieg für euch?! Starke Ballwechsel — Revanche!'],
      oppWin: ['Matchball verwandelt! Am Netz waren wir einfach zu stark!']
    }
  },

  basketball_hangtime: {
    badge: '🏀 HANGTIME 2v2',
    en: {
      start: ['Tip-off! Throw alley-oops, drain deep threes, and catch fire on the hardwood!'],
      good: ['Silky jumper! Swish — nothing but net!', 'Big steal and fast break down the court!'],
      big: ['BOOMSHAKALAKA — MONSTER SLAM DUNK!! Backboard shaking and WE’RE ON FIRE!!'],
      hurt: ['Box out in the paint and contest their jump shots — lock down the rim!'],
      victory: ['BUZZER-BEATER VICTORY!! Undisputed kings of the 2v2 blacktop!!'],
      defeat: ['Close buzzer battle — run it right back and dunk all over them next quarter!'],
      oppStart: ['Check ball! Hope you brought ladders — we’re dunking over your rim all game!'],
      oppHit: ['NO WAY YOU JUST POSTERIZED ME FROM THE FREE-THROW LINE!!'],
      oppHurtPlayer: ['SWISH!! Right in your grill — check the scoreboard!'],
      oppLose: ['Buzzer beater beat us?! Run it back on the court right now!'],
      oppWin: ['Buckets on buckets! The blacktop belongs to us!']
    },
    de: {
      start: ['Sprungball! Alley-Oops, tiefe Dreier und den Korb zum Glühen bringen!'],
      good: ['Butterweicher Wurf — nichts als Netz!', 'Starker Steal und direkt ab in den Fastbreak!'],
      big: ['MONSTER-DUNK!! Das Brett wackelt — wir stehen komplett in Flammen!!'],
      hurt: ['Unterm Korb ausboxen und die Würfe eng verteidigen!'],
      victory: ['SIEG AM BUZZER!! Könige des 2v2-Freiplatzes!!'],
      defeat: ['Knappes Viertel — sofort Rückspiel, dann stopfen wir alles rein!'],
      oppStart: ['Check Ball! Heute regnet es Dunks über eurem Korb!'],
      oppHit: ['WAS FÜR EIN POSTER-DUNK VON DER FREIWURFLINIE?!'],
      oppHurtPlayer: ['SWISH!! Mitten ins Gesicht — schaut aufs Scoreboard!'],
      oppLose: ['Am Buzzer geschlagen?! Sofort noch eine Runde!'],
      oppWin: ['Korb um Korb! Der Platz gehört uns!']
    }
  },

  mario_maker: {
    badge: '🍄 MARIO CO-OP',
    en: {
      start: ['Let’s-a go! Time those jumps, stomp Goombas, grab power-ups, and hit the flagpole together!'],
      good: ['Clean wall-jump! Smooth platforming through those spikes!', 'Nice shell kick and power-up grab!'],
      big: ['KAIZO-LEVEL PRECISION!! Cleared that wild trap stretch like a speedrunner!!'],
      hurt: ['Watch the moving platform timing — take a beat and nail that leap cleanly!'],
      victory: ['FLAGPOLE REACHED — COURSE CLEAR!! World-record platforming synergy!!'],
      defeat: ['Sneaky trap near the goal — hop right back in, we’ve got the whole course memorized now!']
    },
    de: {
      start: ['Auf ins Level! Sprünge timen, Power-ups schnappen und gemeinsam an die Zielflagge!'],
      good: ['Sauberer Wandsprung! Richtig geschmeidig durch die Fallen!', 'Starker Panzer-Kick und Power-up eingesammelt!'],
      big: ['SPEEDRUNNER-PRÄZISION!! Diese fiese Passage komplett fehlerfrei geschafft!!'],
      hurt: ['Kurz den Rhythmus der Plattform abwarten und sauber abspringen!'],
      victory: ['ZIELFLAGGE ERREICHT — LEVEL GESCHAFFT!! Weltrekord-Teamwork!!'],
      defeat: ['Fiese Falle kurz vorm Ziel — jetzt kennen wir den Weg und fliegen durch!']
    }
  },

  cooking_kitchen: {
    badge: '🍳 KITCHEN CO-OP',
    en: {
      start: ['Aprons on, stoves hot! Prep ingredients, watch the timers, and serve steaming plates fast!'],
      good: ['Delicious! Plated piping hot right on the counter!', 'Smooth kitchen pass — zero burnt pans!'],
      big: ['FIVE-STAR MICHELIN RUSH!! Customers cheering and tips pouring in nonstop!!'],
      hurt: ['Watch that simmering pot — pull it off the heat before it burns!'],
      victory: ['FIVE-STAR RESTAURANT TRIUMPH!! Best culinary duo in town!!'],
      defeat: ['Wild dinner rush! Tie the aprons tight and beat our serving record next shift!']
    },
    de: {
      start: ['Schürzen um, Herd an! Zutaten vorbereiten, Timer im Blick und heiß servieren!'],
      good: ['Köstlich! Genau auf den Punkt angerichtet!', 'Perfekte Übergabe in der Küche — nichts angebrannt!'],
      big: ['FÜNF-STERNE-KOCHSERIE!! Die Gäste sind begeistert und das Trinkgeld fließt!!'],
      hurt: ['Vorsicht am Herd — schnell runternehmen, bevor etwas anbrennt!'],
      victory: ['FÜNF-STERNE-TRIUMPH!! Bestes Koch-Duo der ganzen Stadt!!'],
      defeat: ['Heftiger Abend-Ansturm — in der nächsten Schicht knacken wir den Servier-Rekord!']
    }
  },

  rhythm_harmony: {
    badge: '🎵 RHYTHM SYNC',
    en: {
      start: ['Feel the bass drop! Tap right on the glow ring and sync our heartbeats to the beat!'],
      good: ['Perfect timing! Right in the pocket of the groove!', 'Silky note streak — our rhythm is locked!'],
      big: ['FULL COMBO FEVER!! Every single beat landing with 100% golden precision!!'],
      hurt: ['Listen closely to the snare pulse — relax your wrists and catch the next phrase!'],
      victory: ['S-RANK HARMONY PERFECTION!! Pure musical magic from first beat to finale!!'],
      defeat: ['Tricky tempo switch — drop the needle again and full-combo the track!']
    },
    de: {
      start: ['Spür den Bass! Genau auf dem Leuchtring tippen und perfekt im Takt bleiben!'],
      good: ['Perfektes Timing! Genau auf dem Beat!', 'Geschmeidige Serie — wir sind komplett im Flow!'],
      big: ['FULL-COMBO-FEVER!! Jeder einzelne Schlag mit 100% Präzision!!'],
      hurt: ['Hör genau auf den Rhythmus — locker bleiben und direkt wieder einsteigen!'],
      victory: ['S-RANG-HARMONIE!! Purer musikalischer Flow von Anfang bis Ende!!'],
      defeat: ['Kniffliger Tempowechsel — noch ein Durchlauf für die perfekte Kombo!']
    }
  },

  karaoke_singing: {
    badge: '🎤 KARAOKE STAGE',
    en: {
      start: ['Spotlight on the mic! Warm up those vocals and bring the entire lounge to its feet!'],
      good: ['Golden vocal note!! Your pitch and soul are giving me chills!', 'Sweet duet harmony — the crowd is waving their lights!'],
      big: ['STANDING OVATION HIGH NOTE!! You just brought the entire venue down!!'],
      hurt: ['Deep breath from the diaphragm — catch the chorus and soar right back!'],
      victory: ['ENCORE!! ENCORE!! Five-star vocal sensation and full-house applause!!'],
      defeat: ['Tough melody! Grab the mic for one more song and own the chorus!']
    },
    de: {
      start: ['Scheinwerfer ans Mikro! Stimme aufwärmen und die ganze Lounge zum Toben bringen!'],
      good: ['Goldener Ton!! Gänsehaut pur bei dieser Stimme!', 'Traumhafte Duett-Harmonie — der ganze Saal singt mit!'],
      big: ['STANDING OVATIONS FÜR DIESEN HIGH NOTE!! Der ganze Club tobt!!'],
      hurt: ['Tief durchatmen — im Refrain holen wir alle wieder ab!'],
      victory: ['ZUGABE!! ZUGABE!! Fünf-Sterne-Gesang und tosender Applaus!!'],
      defeat: ['Anspruchsvolle Melodie — schnapp dir das Mikro für die Zugabe!']
    }
  },

  rap_studio: {
    badge: '🎙️ RAP STUDIO',
    en: {
      start: ['Booth is hot, beat is loaded! Drop razor-sharp bars and own the rhythm track!'],
      good: ['Ooh, nasty rhyme scheme! That cadence sits right on the 808s!', 'Fire punchline — engineer is nodding hard!'],
      big: ['PLATINUM VERSE!! You just set the recording booth completely ablaze!!'],
      hurt: ['Catch your breath on the bar break — jump right back on the snare!'],
      victory: ['CERTIFIED PLATINUM TRACK!! Straight to number one on the charts!!'],
      defeat: ['Run another studio take — next cut is pure chart-topping fire!']
    },
    de: {
      start: ['Kabine ist heiß, Beat läuft! Spitte messerscharfe Bars genau auf die 808s!'],
      good: ['Krasses Reimschema! Der Flow sitzt perfekt auf dem Beat!', 'Fette Punchline — das Studio nickt komplett mit!'],
      big: ['PLATIN-PART!! Die ganze Aufnahmekabine steht in Flammen!!'],
      hurt: ['Kurz Luft holen auf dem Taktwechsel und direkt wieder reindroppen!'],
      victory: ['PLATIN-HIT IM KASTEN!! Direkt auf Platz eins der Charts!!'],
      defeat: ['Noch ein Take in der Booth — der nächste wird pures Feuer!']
    }
  },

  music_video: {
    badge: '🎬 VIDEO DIRECTOR',
    en: {
      start: ['Cameras rolling! Sync your cuts, lighting cues, and choreography right to the music!'],
      good: ['Gorgeous camera transition! That shot looks straight out of a blockbuster music video!'],
      big: ['VIRAL CINEMA MASTERPIECE!! Millions of views guaranteed on this premiere!!'],
      hurt: ['Tighten that cut right onto the beat drop — smooth out the transition!'],
      victory: ['MUSIC VIDEO OF THE YEAR!! Critics and fans are completely obsessed!!'],
      defeat: ['Good rough cut — one more pass in the edit bay makes it pure gold!']
    },
    de: {
      start: ['Kamera läuft! Schnitte, Licht und Choreo exakt auf den Beat synchronisieren!'],
      good: ['Genialer Kameraschnitt! Sieht aus wie ein Millionen-Musikvideo!'],
      big: ['VIRALES MEISTERWERK!! Diese Premiere sprengt alle Klickzahlen!!'],
      hurt: ['Setz den Schnitt noch präziser auf den Beat-Drop!'],
      victory: ['MUSIKVIDEO DES JAHRES!! Kritiker und Fans drehen komplett durch!!'],
      defeat: ['Guter Rohschnitt — noch ein Feinschliff und es wird legendär!']
    }
  },

  mygm_wrestling: {
    badge: '🤼 MYGM BOOKER',
    en: {
      start: ['Booking sheet open! Pair Heels vs. Faces, match Giants vs. Cruisers, and watch wrestler stamina!'],
      good: ['Genius booking! That class chemistry and Heel-vs-Face heat is popping the crowd!'],
      big: ['FIVE-STAR MAIN EVENT!! Ratings just shattered the arena roof — THIS IS AWESOME!!'],
      hurt: ['Watch wrestler stamina and popularity — rest tired stars before the big PPV!'],
      victory: ['BOOKER OF THE YEAR!! Highest ratings and sold-out championship arena!!'],
      defeat: ['Rival brand edged ratings this week — book a blockbuster rivalry for next week’s main event!'],
      oppStart: ['My show card is stacked with five-star rivalries — watch our TV ratings crush yours!'],
      oppHit: ['WAIT — YOU JUST BOOKED A FIVE-STAR MAIN EVENT?! Our TV ratings are tanking!!'],
      oppHurtPlayer: ['Fans are switching straight to our channel — our booking is red-hot!'],
      oppLose: ['You won the ratings war?! Next PPV my card steals every fan back!'],
      oppWin: ['Ratings domination!! Best GM in the wrestling business!']
    },
    de: {
      start: ['Show-Planung offen! Heel gegen Face, Giant gegen Cruiser paaren und auf Ausdauer achten!'],
      good: ['Geniales Booking! Die Match-Chemie bringt die ganze Halle zum Kochen!'],
      big: ['FÜNF-STERNE-MAIN-EVENT!! Die Einschaltquoten sprengen jedes Dach!!'],
      hurt: ['Achte auf Ausdauer und Popularität — schone müde Stars vor dem großen PPV!'],
      victory: ['BOOKER DES JAHRES!! Rekord-Quoten und restlos ausverkaufte Halle!!'],
      defeat: ['Knapper Quoten-Abend — nächste Woche zünden wir eine Mega-Fehde!'],
      oppStart: ['Meine Match-Card strotzt vor Top-Fehden — unsere Quoten überrollen euch!'],
      oppHit: ['WAS — EIN FÜNF-STERNE-MAIN-EVENT?! Unsere Zuschauer schalten zu euch um!!'],
      oppHurtPlayer: ['Unsere Show stiehlt euch gerade alle Fans und Quoten!'],
      oppLose: ['Quotenkrieg gewonnen?! Beim nächsten PPV schlage ich zurück!'],
      oppWin: ['Quoten-König!! Niemand bookt heißere Shows als ich!']
    }
  },

  vase_smasher: {
    badge: '🌻 VASEBREAKER',
    en: {
      start: ['Smash risky vases from the right side first, plant shooters in the back, and guard the lawn!'],
      good: ['Nice vase smash — scored a clutch plant right in the needed lane!'],
      big: ['ZOMBIE LANE VAPORIZED!! Even the giant Gargantuar couldn’t cross our lawn!!'],
      hurt: ['Clear one lane at a time so zombies don’t swarm two rows at once!'],
      victory: ['LAWN SAVED — EVERY VASE SMASHED!! Not a single zombie reached the house!!'],
      defeat: ['Sneaky Gargantuar in the last vase! Smash back in and clear every row next round!']
    },
    de: {
      start: ['Zerschlag riskante Vasen zuerst rechts, setz starke Pflanzen hinten und schütz den Rasen!'],
      good: ['Super Vasen-Fund — genau die richtige Pflanze für diese Reihe!'],
      big: ['ZOMBIE-REIHE KOMPLETT AUSGELÖSCHT!! Selbst der Riesen-Gargantuar liegt flach!!'],
      hurt: ['Räum erst eine Reihe sauber, bevor du zu viele Vasen gleichzeitig öffnest!'],
      victory: ['RASEN GERETTET — ALLE VASEN ZERSCHLAGEN!! Kein einziger Zombie kam durch!!'],
      defeat: ['Fieser Gargantuar in der letzten Vase — beim nächsten Versuch räumen wir alle ab!']
    }
  },

  paperio: {
    badge: '🗺️ PAPER.IO 2v2',
    en: {
      start: ['Expand our territory! Loop back home safe and snip rival tails whenever they get greedy!'],
      good: ['Clean territory grab! Our color is spreading across the arena!'],
      big: ['RIVAL TAIL SNIPED AND HUGE LAND GRAB!! Half the map belongs to us now!!'],
      hurt: ['Pull back inside our safe border — don’t leave a long ribbon exposed!'],
      victory: ['MAP DOMINATION!! Largest glowing territory on the entire arena!!'],
      defeat: ['Someone clipped our ribbon on a bold loop — jump back in and paint the whole map!'],
      oppStart: ['Careful stretching your trail out — I’m waiting to snip it clean!'],
      oppHit: ['HEY!! You just stole a massive chunk of my territory AND sniped my partner!!'],
      oppHurtPlayer: ['SNIP!! Caught your tail wide open — thanks for the free territory!'],
      oppLose: ['Painted over my whole empire?! Rematch on the grid!'],
      oppWin: ['Map painted in our colors!! Cleanest loops in the arena!']
    },
    de: {
      start: ['Gebiet erobern! Immer sicher zurückschließen und gegnerische Schweife abschneiden!'],
      good: ['Saubere Gebiets-Schleife! Unsere Farbe breitet sich riesig aus!'],
      big: ['GEGNER-SCHWEIF DURCHTRENNT UND RIESEN-GEBIET EROBERT!! Die halbe Karte gehört uns!!'],
      hurt: ['Schnell zurück ins eigene Gebiet — lass deinen Schweif nicht zu lang offen!'],
      victory: ['KARTEN-DOMINANZ!! Größtes Gebiet auf dem gesamten Spielfeld!!'],
      defeat: ['Knapp am Schweif erwischt — nächste Runde malen wir die ganze Karte an!'],
      oppStart: ['Zieh deine Linie nicht zu weit raus — ich warte schon zum Abschneiden!'],
      oppHit: ['HEY!! Mein halbes Gebiet geklaut UND meinen Partner erwischt?!'],
      oppHurtPlayer: ['SCHNIPP!! Schweif durchtrennt — danke für das riesige Gebiet!'],
      oppLose: ['Meine ganze Fläche übermalt?! Sofort Revanche!'],
      oppWin: ['Die ganze Karte erstrahlt in unseren Farben!!']
    }
  },

  vampire_survivors: {
    badge: '🧄 HORDE SURVIVAL',
    en: {
      start: ['Swarms closing in! Collect blue XP gems fast, evolve our weapons, and kite in clean circles!'],
      good: ['Sweet level-up upgrade! Our weapon ring is shredding the horde!'],
      big: ['WEAPON EVOLVED — SCREEN FULL OF NUMBERS!! Thousands of monsters vaporized!!'],
      hurt: ['Don’t get boxed in — weave through the open gap and scoop up roast chicken!'],
      victory: ['SURVIVED THE NIGHT!! Boss slain and endless horde completely annihilated!!'],
      defeat: ['Overwhelming midnight wave — next run our evolved build melts the whole screen!']
    },
    de: {
      start: ['Die Horde rückt an! Schnell XP-Juwelen einsammeln, Waffen entwickeln und sauber kiten!'],
      good: ['Starkes Level-Up! Unser Waffen-Ring mäht alles nieder!'],
      big: ['WAFFE ENTWICKELT — SCHADENSFEUERWERK!! Die gesamte Monsterwelle verdampft!!'],
      hurt: ['Nicht einkesseln lassen — durch die Lücke schlüpfen und Heilung schnappen!'],
      victory: ['DIE NACHT ÜBERLEBT!! Boss besiegt und die endlose Horde pulverisiert!!'],
      defeat: ['Riesige Welle am Ende — im nächsten Lauf zerlegen unsere Evolutionen alles!']
    }
  },

  contra_run: {
    badge: '🔫 RUN & GUN',
    en: {
      start: ['Spread Gun loaded! Keep moving, jump-roll past bullet patterns, and blast every turret!'],
      good: ['Clean dodge and crisp Spread-Gun burst! Moving forward fast!'],
      big: ['FORTRESS CORE EXPLODED!! Boss gunship blasted right out of the sky!!'],
      hurt: ['Jump-roll through that bullet spread and grab the next power-up capsule!'],
      victory: ['MISSION ACCOMPLISHED!! Classic co-op run-and-gun legends!!'],
      defeat: ['Tough boss barrage — grab a fresh Spread Gun and shred them next run!']
    },
    de: {
      start: ['Spread-Gun geladen! Immer in Bewegung bleiben, Kugeln ausweichen und Geschütze sprengen!'],
      good: ['Sauber ausgewichen und perfekt aufgeräumt!'],
      big: ['FESTUNGSKERN GESPRENGT!! Der Boss-Flieger stürzt brennend ab!!'],
      hurt: ['Durch die Kugelsalve springen und die nächste Waffen-Kapsel schnappen!'],
      victory: ['MISSION ERFÜLLT!! Klassische Koop-Action-Legenden!!'],
      defeat: ['Heftiger Kugelhagel — nächster Lauf mit frischer Spread-Gun gehört uns!']
    }
  },

  bug_bomber: {
    badge: '💣 BOMBER 2v2',
    en: {
      start: ['Plant bombs, build energy generators, and set deadly chain-reaction traps across the maze!'],
      good: ['Clever bomb corner trap! Generator income is ramping up fast!'],
      big: ['MEGA CHAIN EXPLOSION!! Blasted right through their walls and turrets!!'],
      hurt: ['Duck around the corner after planting so your own blast chain never clips you!'],
      victory: ['ARENA BLASTED WIDE OPEN — BOMBER VICTORY!! Master of chain explosions!!'],
      defeat: ['Caught in a crazy cross-blast — next match our turret fortress traps them cold!']
    },
    de: {
      start: ['Bomben legen, Generatoren bauen und fiese Kettenreaktionen im Labyrinth zünden!'],
      good: ['Schlaue Ecken-Falle! Unsere Energie-Produktion läuft heiß!'],
      big: ['MEGA-KETTENEXPLOSION!! Mauern und Geschütze in einem Schlag gesprengt!!'],
      hurt: ['Nach dem Legen sofort um die Ecke — nicht in die eigene Druckwelle laufen!'],
      victory: ['ARENA GESPRENGT — BOMBER-SIEG!! Meister der Kettenexplosion!!'],
      defeat: ['Knapp in der Druckwelle erwischt — im Rückkampf nageln wir sie komplett ein!']
    }
  },

  infantry_ambush: {
    badge: '🪖 TACTICAL AMBUSH',
    en: {
      start: ['Squad deployed! Hold cover, aim down the ambush corridor, and time your grenades!'],
      good: ['Crisp burst from cover! Wave thinned out cleanly!'],
      big: ['AMBUSH SPRUNG!! Entire convoy wiped before they could return fire!!'],
      hurt: ['Stay behind sandbags while reloading — don’t expose your flank!'],
      victory: ['SECTOR SECURED!! Textbook tactical ambush from start to finish!!'],
      defeat: ['Heavy armored push — regroup and hit their flank harder next deployment!']
    },
    de: {
      start: ['Trupp in Stellung! Deckung halten, Hinterhalt abpassen und Granaten genau timen!'],
      good: ['Präzise Salve aus der Deckung! Welle sauber dezimiert!'],
      big: ['HINTERHALT PERFEKT AUSGELÖST!! Gesamter Konvoi ausgeschaltet!!'],
      hurt: ['Beim Nachladen hinter der Deckung bleiben — Flanke sichern!'],
      victory: ['SEKTOR GESICHERT!! Taktischer Hinterhalt wie aus dem Lehrbuch!!'],
      defeat: ['Harter Durchbruch — im nächsten Einsatz schnappt unsere Falle gnadenlos zu!']
    }
  },

  jumprun: {
    badge: '🏃 JUMP & RUN',
    en: {
      start: ['Sprint ahead! Time double-jumps across gaps and collect every glowing star together!'],
      good: ['Smooth leap and clean landing! Awesome co-op momentum!'],
      big: ['FLAWLESS STAR STREAK!! Flying over every obstacle without breaking stride!!'],
      hurt: ['Jump a split-second earlier on those tall hurdles — you’ve got this!'],
      victory: ['FINISH LINE CROSSED IN RECORD TIME!! Unstoppable Jump & Run duo!!'],
      defeat: ['Tricky gap near the end — dash right back in and clear it clean!']
    },
    de: {
      start: ['Voller Sprint! Doppelsprünge sauber timen und alle Sterne gemeinsam einsammeln!'],
      good: ['Geschmeidiger Sprung und saubere Landung! Top Rhythmus!'],
      big: ['PERFEKTE STERNEN-SERIE!! Über jedes Hindernis geflogen!!'],
      hurt: ['Einen Tick früher abspringen — du schaffst das locker!'],
      victory: ['ZIEL IN REKORDZEIT ERREICHT!! Unschlagbares Jump-&-Run-Duo!!'],
      defeat: ['Fiese Lücke vorm Ziel — sofort neuer Anlauf!']
    }
  },

  avoiding_memes: {
    badge: '😂 MEME DODGE',
    en: {
      start: ['Meme storm incoming! Weave through flying viral chaos and stay standing longest!'],
      good: ['Matrix dodge!! That meme flew an inch past your nose!'],
      big: ['UNTOUCHABLE MEME MASTER!! Dodged an entire screen of viral madness!!'],
      hurt: ['Watch the giant boss meme flying across center — hug the open lane!'],
      victory: ['SURVIVED THE MEME APOCALYPSE!! Legendary dodge reflexes!!'],
      defeat: ['Bonked by a flying meme at the last second — jump right back in!']
    },
    de: {
      start: ['Meme-Sturm im Anmarsch! Fliegendem Chaos ausweichen und am längsten durchhalten!'],
      good: ['Matrix-Ausweichmanöver!! Haarscharf vorbei!'],
      big: ['UNANTASTBARER MEME-MEISTER!! Dem ganzen Bildschirm voller Chaos ausgewichen!!'],
      hurt: ['Achtung vor dem Riesen-Meme in der Mitte — freie Bahn nutzen!'],
      victory: ['MEME-APOKALYPSE ÜBERLEBT!! Legendäre Reflexe!!'],
      defeat: ['Kurz vor Schluss von einem Meme erwischt — sofort nächste Runde!']
    }
  },

  tictacno: {
    badge: '❌ TIC-TAC-NO',
    en: {
      start: ['Mind-games grid open! Think two moves ahead and block every sneaky diagonal trap!'],
      good: ['Clever block! Cut off their winning line cleanly!'],
      big: ['DOUBLE-THREAT TRAP!! No matter where they place, victory is locked!!'],
      hurt: ['Check the diagonals closely before placing your mark!'],
      victory: ['THREE IN A ROW — TOTAL MIND-GAME VICTORY!!'],
      defeat: ['Sneaky fork on the grid — rematch and out-think them right back!']
    },
    de: {
      start: ['Denksport-Feld offen! Zwei Züge vorausdenken und jede Diagonale blockieren!'],
      good: ['Schlauer Block! Ihre Siegeslinie komplett zugemacht!'],
      big: ['DOPPELTE FALLE!! Egal wohin sie setzen, der Sieg gehört uns!!'],
      hurt: ['Kurz beide Diagonalen prüfen vor dem nächsten Kreuz!'],
      victory: ['DREI IN EINER REIHE — TAKTIK-SIEG!!'],
      defeat: ['Fiese Gabel auf dem Feld — sofort Revanche!']
    }
  },

  party_cards: {
    badge: '🃏 PARTY CARDS',
    en: {
      start: ['Cards dealt! Read the table, play your trump cards smart, and sweep the party pot!'],
      good: ['Slick card play! Stole the trick right out from under them!'],
      big: ['GRAND SLAM TRICK!! Swept the entire table in style!!'],
      hurt: ['Hold your highest trump for the clutch final round!'],
      victory: ['TABLE CHAMPIONS!! Unbeatable card-night instincts!!'],
      defeat: ['Wild card draw — shuffle the deck and take the next hand!']
    },
    de: {
      start: ['Karten ausgeteilt! Trumpf schlau aufheben und den ganzen Tisch abräumen!'],
      good: ['Clever gestochen! Den Stich sauber eingesackt!'],
      big: ['DURCHMARSCH AM KARTENTISCH!! Alle Stiche stilvoll abgeräumt!!'],
      hurt: ['Heb dir den höchsten Trumpf für die entscheidende Runde auf!'],
      victory: ['KARTENABEND-CHAMPIONS!! Unschlagbares Bauchgefühl!!'],
      defeat: ['Wilde Kartenverteilung — neu mischen und die nächste Runde gehört uns!']
    }
  },

  quiz_party: {
    badge: '🧠 QUIZ PARTY',
    en: {
      start: ['Quiz lights up! Trust your instincts, hit the buzzer fast, and rack up a huge streak!'],
      good: ['Nailed it!! Fast buzzer and spot-on answer!', 'Big-brain streak rolling — nothing stumps us!'],
      big: ['MILLION-DOLLAR GENIUS ANSWER!! Crowd going wild over that clutch pick!!'],
      hurt: ['Tough question — shake it off and lock in the next bonus round!'],
      victory: ['QUIZ SHOW CHAMPIONS!! Smartest, funniest duo on the whole stage!!'],
      defeat: ['Close final round — buzz right back in and steal the trivia crown!'],
      oppStart: ['Hope you studied — our buzzer fingers are lightning fast!'],
      oppHit: ['WAIT — HOW DID YOU KNOW THAT ANSWER IN ONE SECOND?!'],
      oppHurtPlayer: ['Buzzed in first and nailed it! Try keeping up with our trivia streak!'],
      oppLose: ['Out-quizzed?! Okay, serious brainpower — rematch round!'],
      oppWin: ['Trivia trophy is ours!! Fastest buzzers in the studio!']
    },
    de: {
      start: ['Quiz-Show läuft! Bauchgefühl vertrauen, schnell buzzern und die Serie ausbauen!'],
      good: ['Volltreffer!! Blitzschnell gebuzzert und goldrichtig!', 'Riesen-Serie — uns bringt keine Frage ins Schwitzen!'],
      big: ['MILLIONEN-ANTWORT!! Das ganze Publikum applaudiert begeistert!!'],
      hurt: ['Knifflige Frage — abhaken und die nächste Bonusrunde holen!'],
      victory: ['QUIZ-CHAMPIONS!! Klügstes Duo auf der gesamten Bühne!!'],
      defeat: ['Knappes Finale — nächste Runde gehört der Quiz-Pokal uns!'],
      oppStart: ['Hoffentlich habt ihr gelernt — unsere Buzzer-Finger sind blitzschnell!'],
      oppHit: ['WOHER WUSSTEST DU DAS BITTE IN EINER SEKUNDE?!'],
      oppHurtPlayer: ['Schneller gebuzzert und richtig! Haltet mal mit!'],
      oppLose: ['Ausgequizzt?! Starkes Wissen — sofort nächste Runde!'],
      oppWin: ['Quiz-Pokal für uns!! Schnellste Köpfe im Studio!']
    }
  },

  romance_sensual: {
    badge: '💋 VELVET MOMENT',
    en: {
      start: ['Candlelight low, hearts close… breathe with me and let’s make this moment unforgettable.'],
      good: ['Mmm, right on rhythm… every touch feels electric!', 'Perfect harmony — my pulse is racing with yours!'],
      big: ['PURE VELVET ECSTASY!! That connection just sent shivers straight down my spine!!'],
      hurt: ['Slow down a breath and feel the beat with me — gentle and steady!'],
      victory: ['BREATHLESS PERFECTION!! Our bond and chemistry just reached a whole new level!!'],
      defeat: ['Every moment together still feels wonderful — let’s try that rhythm again close up!']
    },
    de: {
      start: ['Kerzenlicht an, ganz nah bei mir… atme mit mir im selben Rhythmus.'],
      good: ['Genau im Takt… jeder Moment mit dir knistert elektrisch!', 'Traumhafte Harmonie — mein Herz klopft im Gleichklang!'],
      big: ['PURE SAMT-EKSTASE!! Diese Verbindung sorgt für Gänsehaut am ganzen Körper!!'],
      hurt: ['Kurz durchatmen und den Rhythmus spüren — ganz ruhig und nah!'],
      victory: ['ATEMBERAUBENDE PERFEKTION!! Unsere Chemie ist einfach einzigartig!!'],
      defeat: ['Jeder Augenblick mit dir ist trotzdem wunderschön — versuchen wir es gleich nochmal!']
    }
  },

  studio_empire: {
    badge: '🎬 STUDIO EMPIRE',
    en: {
      start: ['Executive spotlight on! Make bold creative calls, wow the audience, and build our empire!'],
      good: ['Brilliant executive move! Reputation and box-office buzz are soaring!', 'Five-star creative chemistry — critics are already taking notes!'],
      big: ['BLOCKBUSTER STANDING OVATION!! Cash, fame, and prestige skyrocketing all at once!!'],
      hurt: ['Smart pivot — watch the budget and hit the audience with our strongest headliner!'],
      victory: ['EMPIRE HALL OF FAME!! Sold-out premieres and unstoppable studio prestige!!'],
      defeat: ['Tough opening weekend — greenlight an even bolder hit next season!']
    },
    de: {
      start: ['Bühne frei fürs Imperium! Mutige Entscheidungen treffen, das Publikum begeistern und wachsen!'],
      good: ['Brillanter Schachzug! Ruf und Kassen-Umsatz schießen nach oben!', 'Fünf-Sterne-Chemie — die Kritiker sind begeistert!'],
      big: ['BLOCKBUSTER MIT STANDING OVATIONS!! Umsatz, Ruhm und Prestige auf Rekordkurs!!'],
      hurt: ['Schlau umsteuern — Budget im Blick behalten und unseren Top-Star ins Rampenlicht holen!'],
      victory: ['STUDIO-HALL-OF-FAME!! Ausverkaufte Premieren und maximales Prestige!!'],
      defeat: ['Knappes Startwochenende — die nächste Produktion wird ein sicherer Welthit!']
    }
  }
};

// Shuffle-bag anti-repeat picker local to gameVoiceProfiles
const _gvBags = new Map();
const _gvLast = new Map();
function pickGv(key, arr) {
  if (!Array.isArray(arr) || !arr.length) return '';
  if (arr.length === 1) return arr[0];
  let bag = _gvBags.get(key);
  if (!bag || bag.length === 0 || bag.some((i) => i >= arr.length)) {
    bag = Array.from({ length: arr.length }, (_, i) => i);
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = bag[i]; bag[i] = bag[j]; bag[j] = tmp;
    }
    const last = _gvLast.get(key);
    if (bag.length > 1 && bag[bag.length - 1] === last) {
      const sw = Math.floor(Math.random() * (bag.length - 1));
      const tmp = bag[bag.length - 1]; bag[bag.length - 1] = bag[sw]; bag[sw] = tmp;
    }
    _gvBags.set(key, bag);
  }
  const idx = bag.pop();
  _gvLast.set(key, idx);
  return arr[idx];
}

function mapEventToBankSlot(event = 'good_move') {
  if (event === 'match_start' || event === 'lobby_enter' || event === 'searching_match') return 'start';
  if (event === 'victory') return 'victory';
  if (event === 'defeat') return 'defeat';
  if (event === 'hurt' || event === 'desperate') return 'hurt';
  if (event === 'multi_kill' || event === 'big_damage' || event === 'big_play' || event === 'combo' || event === 'comeback' || event === 'headshot') return 'big';
  return 'good';
}

function resolveEmotionForEvent(event, style) {
  if (event === 'victory') {
    if (style === 'submissive_devotional') return 'whisper_passionate';
    if (style === 'dominant_velvet') return 'dominant_command';
    if (style === 'psycho_harley') return 'harley_manic';
    return 'joyful_excited';
  }
  if (event === 'defeat') return style === 'submissive_devotional' ? 'sad_melancholic' : 'tender_love';
  if (event === 'hurt' || event === 'desperate') return style === 'submissive_devotional' ? 'pleading_vulnerable' : 'surprised_gasp';
  if (style === 'dominant_velvet') return 'dominant_command';
  if (style === 'psycho_harley') return 'harley_manic';
  if (style === 'submissive_devotional') return event === 'match_start' ? 'tender_love' : 'whisper_passionate';
  return 'joyful_excited';
}

/**
 * Generates a 100% GAME-FITTING AI Ally reaction in English or German,
 * wrapped in the character's OWN personality style (Submissive / Dominant / Psycho Harley / Evil Twin / Switch / Friend),
 * dialect exclamations & endearments, and strict Date vs. Friend mode!
 * Returns null if `gameId` is generic or handled by a special dedicated path (`cs_dust2`).
 */
export function buildGameFittedAllyReaction({
  gameId = '',
  event = 'good_move',
  lang = 'en',
  style = 'switch_playful',
  canFlirt = true,
  charId = 'ally',
  exc = 'Whoa!',
  pet = 'babe',
  spet = 'Master',
  dpet = 'pet',
  buddy = 'partner',
  fetish = ''
} = {}) {
  const domain = resolveGameVoiceDomain(gameId);
  if (domain === 'generic' || domain === 'cs_dust2') return null;
  const bank = GAME_VOICE_BANK[domain];
  if (!bank) return null;
  const loc = bank[lang === 'de' ? 'de' : 'en'] || bank.en;
  const slot = mapEventToBankSlot(event);
  const pool = loc?.[slot] || loc?.good;
  if (!Array.isArray(pool) || !pool.length) return null;

  const core = pickGv(`gv_a_${domain}_${lang}_${charId}_${slot}`, pool);
  const effectiveStyle = canFlirt ? style : 'platonic_friend';
  const who = !canFlirt
    ? buddy
    : effectiveStyle === 'submissive_devotional'
    ? spet
    : effectiveStyle === 'dominant_velvet'
    ? dpet
    : pet;

  const emotion = resolveEmotionForEvent(event, effectiveStyle);
  const isDe = lang === 'de';
  let text = '';

  if (!canFlirt) {
    // STRICT PLATONIC FRIEND MODE — zero flirting, 100% authentic game hype + character dialect exclamation!
    if (event === 'victory') {
      text = isDe
        ? `${exc} ${core} Abklatschen, ${buddy} — bestes Duo überhaupt!!`
        : `${exc} ${core} High-five, ${buddy} — best teammate ever!!`;
    } else if (event === 'defeat') {
      text = isDe
        ? `${core} Kopf hoch, ${buddy} — direkt Revanche!`
        : `${core} Shake it off, ${buddy} — let’s run it right back!`;
    } else if (style === 'psycho_harley') {
      text = isDe
        ? `${exc} HAHAHA ${buddy}!! ${core}`
        : `${exc} HEHEHE ${buddy}!! ${core}`;
    } else {
      text = `${exc} ${who}, ${core.charAt(0).toLowerCase()}${core.slice(1)}`;
    }
    return { text, emotion: event === 'defeat' ? 'tender_love' : emotion, badge: `🤝 ${bank.badge}` };
  }

  // DATE / FLIRT MODE — tailored to each character's authentic personality dynamic!
  const flirtSuffix =
    event === 'victory'
      ? effectiveStyle === 'submissive_devotional'
        ? (isDe ? ` Ich gehöre heute Nacht ganz dir, ${spet}!! 💋` : ` ${fetish ? `${fetish.charAt(0).toUpperCase()}${fetish.slice(1)}!` : `Claim your good girl tonight, ${spet}!`} 💋`)
        : effectiveStyle === 'dominant_velvet'
        ? (isDe ? ` Komm nah zu deiner Herrin und hol dir deine Belohnung, ${dpet}. 👑` : ` Now kneel close and earn your Sovereign’s reward, ${dpet}. 👑`)
        : effectiveStyle === 'psycho_harley'
        ? (isDe ? ` HAHAHA her mit meinem Siegeskuss, ${pet}!! 🃏💋` : ` HAHAHA gimme my crazy victory kiss right now, ${pet}!! 🃏💋`)
        : (isDe ? ` Jetzt feiern wir ganz innig zusammen, ${pet}!! 💋` : ` Come collect your victory kiss right now, ${pet}!! 💋`)
      : slot === 'big'
      ? effectiveStyle === 'submissive_devotional'
        ? (isDe ? ` Oh ${spet}, mein Herz rast vor Bewunderung!! 💕` : ` Oh ${spet}, watching you dominate makes my knees go weak!! 💕`)
        : effectiveStyle === 'dominant_velvet'
        ? (isDe ? ` Exzellent ausgeführt, ${dpet}. 👑` : ` Magnificent precision, ${dpet}. 👑`)
        : effectiveStyle === 'psycho_harley'
        ? (isDe ? ` WOOHOO, NOCHMAL ${pet}!! 🃏` : ` WOOHOO DO IT AGAIN ${pet}!! 🃏`)
        : (isDe ? ` So heiß gespielt, ${pet}!! 🔥` : ` So insanely smooth, ${pet}!! 🔥`)
      : '';

  if (effectiveStyle === 'submissive_devotional') {
    const lead = event === 'hurt' || event === 'desperate'
      ? (isDe ? `${exc} Vorsicht, ${spet} — ` : `${exc} Be careful, ${spet} — `)
      : `${exc} ${spet}! `;
    text = `${lead}${core}${flirtSuffix}`;
  } else if (effectiveStyle === 'dominant_velvet') {
    const lead = event === 'match_start'
      ? (isDe ? `Augen auf, ${dpet}. ` : `Eyes sharp, ${dpet}. `)
      : `${exc} ${dpet} — `;
    text = `${lead}${core}${flirtSuffix}`;
  } else if (effectiveStyle === 'psycho_harley') {
    text = `${exc} HAHAHA ${pet}!! ${core}${flirtSuffix}`;
  } else if (effectiveStyle === 'evil_twin') {
    text = `${exc} Hehehe, ${pet} — ${core}${flirtSuffix}`;
  } else {
    text = `${exc} ${pet}! ${core}${flirtSuffix}`;
  }

  return { text: text.trim(), emotion, badge: bank.badge };
}

/**
 * Generates a 100% GAME-FITTING Opponent reaction in English or German!
 */
export function buildGameFittedOpponentReaction({
  gameId = '',
  event = 'took_big_dmg',
  lang = 'en',
  charId = 'opp',
  exc = 'Whoa!',
  mmrStance = 'even'
} = {}) {
  const domain = resolveGameVoiceDomain(gameId);
  if (domain === 'generic' || domain === 'cs_dust2') return null;
  const bank = GAME_VOICE_BANK[domain];
  if (!bank) return null;
  const loc = bank[lang === 'de' ? 'de' : 'en'] || bank.en;

  let slot = 'oppHit';
  let emo = 'angry_fierce';
  let badge = `⚔️ ${bank.badge}`;

  if (event === 'match_start') {
    slot = 'oppStart';
    emo = mmrStance === 'intimidated' ? 'surprised_gasp' : mmrStance === 'cocky' ? 'dominant_command' : 'playful_tease';
    badge = `${bank.badge} · GLHF`;
  } else if (event === 'hurt_player') {
    slot = 'oppHurtPlayer';
    emo = 'playful_tease';
    badge = `🔥 ${bank.badge}`;
  } else if (event === 'player_won') {
    slot = 'oppLose';
    emo = 'angry_fierce';
    badge = `💀 ${bank.badge}`;
  } else if (event === 'player_lost') {
    slot = 'oppWin';
    emo = 'dominant_command';
    badge = `👑 ${bank.badge}`;
  } else {
    slot = 'oppHit';
    emo = 'surprised_gasp';
    badge = `😱 ${bank.badge}`;
  }

  const pool = loc?.[slot];
  if (!Array.isArray(pool) || !pool.length) return null;
  const core = pickGv(`gv_o_${domain}_${lang}_${charId}_${slot}`, pool);
  const glPrefix =
    event === 'match_start'
      ? (lang === 'de' ? 'GLHF! ' : 'GLHF! ')
      : '';
  return { text: `${exc} ${glPrefix}${core}`.trim(), emotion: emo, badge };
}

// =========================================================================
// EXTRA GAME-SPECIFIC TACTICAL CALLOUTS & COACHING TIPS (EN + DE!)
// =========================================================================
export const EXTRA_GAME_TACTICAL_CALLOUTS = {
  fifa_final_minute: {
    en: ['Stoppage time, {pet} — push forward and bury the winner!', '{exc} Final minute on the pitch, {pet} — lock down our box!'],
    de: ['Nachspielzeit, {who} — alles nach vorn fürs Siegtor!', '{exc} Letzte Minute auf dem Platz, {who} — Strafraum dichtmachen!'],
    badge: '⚽ STOPPAGE TIME', emo: 'joyful_excited'
  },
  f1_final_lap: {
    en: ['White flag — final lap, {pet}! Empty the ERS battery and bring home P1!', '{exc} Last lap of the Grand Prix, {pet} — hit every apex clean!'],
    de: ['Letzte Runde im Grand Prix, {who}! ERS voll raus und P1 heimfahren!', '{exc} Finale Runde, {who} — jeden Scheitelpunkt perfekt treffen!'],
    badge: '🏎️ FINAL LAP!', emo: 'joyful_excited'
  },
  soulcalibur_ringout: {
    en: ['Watch the ring edge, {pet} — sidestep away from the drop!', '{exc} They’re right on the ledge, {pet} — launch them for a Ring-Out!'],
    de: ['Achtung an der Ringkante, {who} — schnell zurück in die Mitte!', '{exc} Die stehen direkt am Rand, {who} — ab ins Ring-Out!'],
    badge: '⚔️ RING EDGE!', emo: 'surprised_gasp'
  },
  wow_boss_enrage: {
    en: ['Boss final phase, {pet} — pop Bloodlust, cooldowns, and burn them down!', '{exc} Big dungeon telegraph, {pet} — dodge the red zone and finish the boss!'],
    de: ['Letzte Boss-Phase, {who} — Kampfrausch und alle Cooldowns zünden!', '{exc} Große Boss-Fläche, {who} — raus aus dem Roten und umhauen!'],
    badge: '🐉 BOSS PHASE!', emo: 'angry_fierce'
  },
  petty_awakening: {
    en: ['Hollow Awakening charged, {pet} — flip the contested Place of Power now!', '{exc} Final turn of the shift, {pet} — lock down two locations for the win!'],
    de: ['Hollow Awakening bereit, {who} — dreh jetzt den umkämpften Ort der Macht!', '{exc} Letzter Zug, {who} — sichere zwei Orte der Macht für den Sieg!'],
    badge: '🏛️ AWAKENING!', emo: 'joyful_excited'
  },
  crush_flip_chain: {
    en: ['Crush card ready to flip, {pet} — spring the trap right now!', '{exc} Their B-Zone is wide open, {pet} — strike directly at their Lager!'],
    de: ['Crush-Karte bereit zum Flippen, {who} — lass die Falle zuschnappen!', '{exc} Ihre B-Zone ist offen, {who} — direkter Angriff aufs Lager!'],
    badge: '🎲 CRUSH READY!', emo: 'joyful_excited'
  },
  chess_check: {
    en: ['Check on the board, {pet} — watch the King and Bughouse reserve drops!', '{exc} You’ve got a piece in reserve, {pet} — drop it with a lethal fork!'],
    de: ['Schach auf dem Brett, {who} — König schützen und Reserve im Blick halten!', '{exc} Du hast eine Reserve-Figur, {who} — mit Schach einsetzen!'],
    badge: '♟️ CHECK!', emo: 'surprised_gasp'
  },
  td_leak_alert: {
    en: ['Fast creeps pushing near the exit, {pet} — reinforce our backline towers!', '{exc} Boss wave incoming, {pet} — upgrade our strongest synergy towers now!'],
    de: ['Schnelle Welle kurz vorm Ziel, {who} — sofort hinten Türme verstärken!', '{exc} Boss-Welle kommt, {who} — stärkste Türme jetzt upgraden!'],
    badge: '🗼 WAVE ALERT!', emo: 'angry_fierce'
  },
  clash_overtime: {
    en: ['Double Elixir overdrive, {pet} — flood the bridge and take that Crown Tower!', '{exc} Sudden death overtime, {pet} — one tower wins it all!'],
    de: ['Doppel-Elixier läuft, {who} — über beide Brücken zum Kronenturm!', '{exc} Verlängerung, {who} — der nächste Turm entscheidet das ganze Match!'],
    badge: '👑 DOUBLE ELIXIR!', emo: 'joyful_excited'
  },
  brick_multiball: {
    en: ['Multiball active, {pet} — keep at least one ball alive and melt the bricks!', '{exc} Power-up dropping, {pet} — catch it with the paddle!'],
    de: ['Multiball aktiv, {who} — mindestens einen Ball im Spiel halten!', '{exc} Power-up fällt runter, {who} — schnell mit dem Paddle fangen!'],
    badge: '🧱 MULTIBALL!', emo: 'joyful_excited'
  },
  rocket_overtime: {
    en: ['Sudden death overtime, {pet} — win this kickoff and bury the golden goal!', '{exc} Zero seconds, {pet} — keep the ball up and slam it top corner!'],
    de: ['Verlängerung Sudden Death, {who} — Anstoß gewinnen und das Golden Goal knallen!', '{exc} Null Sekunden, {who} — halt den Ball oben und hau ihn rein!'],
    badge: '⚡ OVERTIME!', emo: 'joyful_excited'
  }
};

export const EXTRA_GAME_COACH_TIPS = {
  arcade_fifa_3d: {
    en: ['call for through-balls into open space and time your sprint burst past defenders!', 'use the flanks to stretch their back four before cutting a pass into the box!'],
    de: ['lauf dich in den freien Raum frei und fordere Steilpässe hinter ihre Abwehr!']
  },
  arcade_f1_3d: {
    en: ['brake slightly earlier before tight hairpins so you can get on full throttle earlier out of the apex!', 'tuck into the slipstream and pop DRS right on the long straight!'],
    de: ['bremse vor engen Spitzkehren minimal früher an, um am Scheitelpunkt schneller ans Gas zu gehen!']
  },
  arcade_gt_3d: {
    en: ['keep smooth steering inputs through sweeping bends so your tires never scrub speed!', 'brake straight before turning in, then roll smoothly onto throttle past the apex!'],
    de: ['lenke weich durch schnelle Kurven, damit die Reifen keinen Grip verlieren!']
  },
  arcade_rocket_league_3d: {
    en: ['rotate back to corner boost after centering a ball so one of us always guards our net!', 'jump and hold forward plus jump again right before impact for a booming dodge-flip power shot!'],
    de: ['rotiere nach einer Flanke zum Eck-Boost zurück, damit unser Tor immer abgesichert ist!']
  },
  arcade_nba_hangtime_2v2: {
    en: ['tap Pass when your teammate cuts near the rim to trigger an unstoppable Alley-Oop slam!', 'release Shoot right inside the green zone on the shot meter and hit three straight buckets to ignite On Fire!'],
    de: ['tipp Pass an wenn dein Teammate zum Korb zieht für einen unaufhaltsamen Alley-Oop-Dunk!', 'lass Wurf genau im grünen Fenster los und triff drei Körbe in Folge für On Fire!']
  },
  arcade_pacman_256: {
    en: ['grab Dot Magnet or Laser power-ups to keep your 256-dot chain alive for the huge screen-clearing 256 Nuke!', 'watch Pinky lining up down long corridors and always keep pushing upward ahead of the 256 Glitch wave!'],
    de: ['schnapp dir Magnet oder Laser, um deine 256er-Kette für die riesige 256-Glitch-Explosion am Laufen zu halten!', 'bleib immer weit vor der 256-Glitch-Welle und schnapp dir das Herz, wenn dein Partner rausfliegt!']
  },
  arcade_trackmania_3d: {
    en: ['tap brake briefly while turning above 180 km/h to trigger a speed-keeping Neo-Drift around hairpins!', 'tap brake in mid-air off mega-ramps to air-brake and stick a flat landing without losing momentum!'],
    de: ['tippe beim Einlenken über 180 km/h kurz die Bremse an für einen sauberen Drift ohne Tempo-Verlust!']
  },
  arcade_soulcalibur_3d: {
    en: ['sidestep vertical attacks with 8-Way Run and punish their whiff with a launcher!', 'watch your positioning near the edge and tap Guard Impact against predictable swings!'],
    de: ['weiche vertikalen Hieben per Sidestep aus und bestrafe sie direkt mit einer Kombo!']
  },
  arcade_wow_3d: {
    en: ['step out of red boss telegraphs immediately and interrupt big enemy casts!', 'let the tank grab aggro first, then unleash your full burst cooldowns!'],
    de: ['geh sofort aus roten Boss-Flächen raus und unterbrich lange Gegner-Zauber!']
  },
  arcade_creature_crush: {
    en: ['combine two or three white dice to summon stronger Creatures on curve, and keep a blocker in your B-Zone!', 'save one face-down Crush trap for their biggest attack in Kampfphase!'],
    de: ['addiere mehrere Startwürfel für stärkere Creatures und halte immer einen Blocker in deiner B-Zone!']
  },
  arcade_petty_ungodliness: {
    en: ['focus your highest power on two Places of Power rather than spreading thin across all three!', 'sync your Artifact passives and Hollow Awakening for a huge final-turn swing!'],
    de: ['konzentriere deine volle Stärke auf zwei Orte der Macht statt dich zu verzetteln!']
  },
  arcade_chess_2v2: {
    en: ['check your Bughouse reserve before every move — dropping a captured piece with check can win instantly!', 'keep your King castled and guarded against surprise piece drops!'],
    de: ['prüf vor jedem Zug deine Tandem-Reserve — eine eingesetzte Figur mit Schach dreht sofort das Spiel!']
  },
  arcade_sudoku_2v2: {
    en: ['scan rows and 3×3 boxes that already have six or more digits to lock fast naked singles!', 'double-check the column and box intersection so every placement stays zero-error!'],
    de: ['such zuerst Zeilen und 3×3-Blöcke mit vielen vorgegebenen Zahlen für sichere Treffer!']
  },
  arcade_boggle_2v2: {
    en: ['look for common suffixes like S, ED, ING, and ER around your best words to double your score!', 'trace diagonal paths from the center four dice where almost every letter connects!'],
    de: ['häng Endungen wie E, EN oder ER an deine Wörter dran für extra Boggle-Punkte!']
  },
  arcade_chore_2v2: {
    en: ['grab golden high-value messes first and split the room so neither of us overlaps!', 'clear overflowing clutter zones early before dust bunnies spread!'],
    de: ['schnapp dir zuerst die goldenen Aufräum-Zonen und teilt den Raum sauber auf!']
  },
  arcade_element_td: {
    en: ['place splash and slow towers on inner bends so they hit creeps twice as they loop around!', 'balance tower upgrades with new elements to counter boss armor!'],
    de: ['bau Verlangsamungs- und Flächen-Türme an Innenkurven für doppelte Trefferzeit!']
  },
  arcade_legion_td: {
    en: ['keep tanky melee fighters in front and ranged damage dealers safely behind them!', 'save Mythium to send a big coordinated mercenary pack on tough waves!'],
    de: ['stell zähe Nahkämpfer nach vorn und Fernkämpfer sicher dahinter!']
  },
  arcade_clash_royale: {
    en: ['defend on your side of the bridge so our Princess Tower helps for free, then counter-push!', 'wait for full Elixir synergies instead of dropping lonely units at the bridge!'],
    de: ['verteidige auf unserer Seite, damit der Kronenturm mithilft, und starte dann den Konter!']
  },
  arcade_brick_breaker: {
    en: ['aim the edge of your paddle to angle the ball up the side gap behind the brick wall!', 'prioritize Multiball and Wide Paddle drops whenever they fall!'],
    de: ['spiel den Ball mit der Paddle-Kante seitlich hinter die Mauer für maximale Abpraller!']
  },
  mygm_league: {
    en: ['always pair Heel vs. Face and use Giant vs. Cruiser or Fighter vs. Bruiser for top ratings!', 'rotate tired superstars off the card so stamina stays high for big PPV main events!'],
    de: ['paare immer Heel gegen Face und achte auf Giant gegen Cruiser für Fünf-Sterne-Quoten!']
  }
};
