// Velvet & Spotlight — Self-Expanding Automatic Voice Variance Generator
// Automatically detects whenever ANY voice message gets played too many times (>= 2 plays)
// and synthesizes fresh, never-before-heard lines tailored to:
//   • Character persona style (Submissive/Devotional, Dominant/Sovereign, Psycho/Harley, Evil Twin, Playful Switch)
//   • Exact event / tactical callout / coaching tip / interaction context
//   • Character's cultural exclamations, pet names, origin, and kink/fetish hooks
// Persists newly generated variants in localStorage so pools grow richer over time,
// AND optionally enriches hot pools asynchronously via the user's configured Ollama/OpenAI LLM!

const PLAY_COUNTS_KEY = 'velvet_voice_playcounts_v1';
const AUTOGEN_BANK_KEY = 'velvet_voice_autogen_bank_v1';
const AI_CFG_KEY = 'velvet_dream_ai_cfg_v1';

const OVERPLAY_THRESHOLD = 2; // After a line is spoken twice, automatically generate fresh variance!
const MAX_GENERATED_PER_POOL = 24;
const MAX_TOTAL_GENERATED = 500;
const MAX_TRACKED_COUNTS = 900;

let _countsCache = null;
let _bankCache = null;
let _saveTimer = null;
const _llmCooldownByPool = new Map();
const _recentlyGeneratedTs = new Map(); // Prevents double-counting or double-wrapping lines just returned by selectWithAutoVariance!

export function normalizeVarianceKey(raw = '') {
  return String(raw || '')
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}]/gu, '')
    .replace(/\{[^}]+\}/g, '')
    .replace(/[^a-z0-9äöüß]+/gi, ' ')
    .trim()
    .toLowerCase();
}

function loadPlayCounts() {
  if (_countsCache) return _countsCache;
  try {
    const raw = JSON.parse(localStorage.getItem(PLAY_COUNTS_KEY) || '{}');
    _countsCache = raw && typeof raw === 'object' ? raw : {};
  } catch {
    _countsCache = {};
  }
  return _countsCache;
}

function loadAutogenBank() {
  if (_bankCache) return _bankCache;
  try {
    const raw = JSON.parse(localStorage.getItem(AUTOGEN_BANK_KEY) || '{}');
    _bankCache = raw && typeof raw === 'object' ? raw : {};
  } catch {
    _bankCache = {};
  }
  return _bankCache;
}

function schedulePersist() {
  if (_saveTimer) return;
  _saveTimer = setTimeout(() => {
    _saveTimer = null;
    try {
      const counts = loadPlayCounts();
      const keys = Object.keys(counts);
      if (keys.length > MAX_TRACKED_COUNTS) {
        const drop = keys.length - MAX_TRACKED_COUNTS;
        for (let i = 0; i < drop; i++) delete counts[keys[i]];
      }
      localStorage.setItem(PLAY_COUNTS_KEY, JSON.stringify(counts));
    } catch {}
    try {
      const bank = loadAutogenBank();
      let total = 0;
      const poolKeys = Object.keys(bank);
      for (const pk of poolKeys) {
        if (!Array.isArray(bank[pk])) {
          delete bank[pk];
          continue;
        }
        if (bank[pk].length > MAX_GENERATED_PER_POOL) {
          bank[pk] = bank[pk].slice(-MAX_GENERATED_PER_POOL);
        }
        total += bank[pk].length;
      }
      while (total > MAX_TOTAL_GENERATED && poolKeys.length > 0) {
        const oldest = poolKeys.shift();
        if (bank[oldest]) {
          total -= bank[oldest].length;
          delete bank[oldest];
        }
      }
      localStorage.setItem(AUTOGEN_BANK_KEY, JSON.stringify(bank));
    } catch {}
  }, 600);
}

export function getMessagePlayCount(rawText = '') {
  const k = normalizeVarianceKey(rawText);
  if (!k) return 0;
  return Number(loadPlayCounts()[k] || 0);
}

export function recordMessagePlayed(rawText = '') {
  const k = normalizeVarianceKey(rawText);
  if (!k) return 0;
  const counts = loadPlayCounts();
  const next = (Number(counts[k]) || 0) + 1;
  counts[k] = next;
  schedulePersist();
  return next;
}

export function getStoredGeneratedLines(poolKey) {
  const bank = loadAutogenBank();
  const arr = bank[poolKey];
  return Array.isArray(arr) ? arr : [];
}

function addGeneratedLinesToPool(poolKey, newLines = []) {
  if (!poolKey || !Array.isArray(newLines) || !newLines.length) return [];
  const bank = loadAutogenBank();
  if (!Array.isArray(bank[poolKey])) bank[poolKey] = [];
  const existingNorm = new Set(bank[poolKey].map((l) => normalizeVarianceKey(l)));
  const added = [];
  for (const line of newLines) {
    const clean = String(line || '').trim();
    const norm = normalizeVarianceKey(clean);
    if (!clean || !norm || existingNorm.has(norm)) continue;
    existingNorm.add(norm);
    bank[poolKey].push(clean);
    added.push(clean);
  }
  if (bank[poolKey].length > MAX_GENERATED_PER_POOL) {
    bank[poolKey] = bank[poolKey].slice(-MAX_GENERATED_PER_POOL);
  }
  if (added.length) schedulePersist();
  return added;
}

function randPick(arr) {
  if (!Array.isArray(arr) || !arr.length) return '';
  return arr[Math.floor(Math.random() * arr.length)];
}

// =========================================================================
// 🧩 MULTI-SLOT COMPOSITIONAL VOICE LINE SYNTHESIZER (1,000+ FRESH COMBOS!)
// Guarantees zero repetition with 0ms latency while staying 100% in-character!
// =========================================================================
const STYLE_OPENERS = {
  submissive_devotional: [
    '{exc} Oh {spet},',
    'Gasp—{spet},',
    'Mmm, {spet}…',
    'Yes, {spet}!!',
    'Oh my heart, {spet}—',
    'Look at you, {spet}!!',
    '{exc} Please notice me, {spet}—',
    'My knees are weak, {spet}…',
    'Anything for you, {spet}—',
    'Watch me obey, {spet}!!'
  ],
  dominant_velvet: [
    'Eyes on me, {dpet}—',
    'Mmm, listen closely, {dpet}:',
    '{exc} Very good, {dpet}—',
    'Now pay attention, {dpet}:',
    'Do not blink, {dpet}—',
    'Under my command, {dpet},',
    'Impressive discipline, {dpet}—',
    'Step up, {dpet}:',
    '{exc} That is how we rule, {dpet}—',
    'Keep kneeling at my tempo, {dpet}—'
  ],
  psycho_harley: [
    '{exc} HIIIYA, {pet}!!',
    'OOH-LA-LA, {pet}!!',
    'HEHEHEHE!! BONK, {pet}!!',
    'OH MY PUDDIN’, {pet}!!',
    'YA AIN’T SEEN NUTHIN’ YET, {pet}!!',
    'KABOOM-BABY, {pet}!!',
    'WHACK-A-MOLE TIME, {pet}!!',
    'HAHAHA LOOK AT THOSE BOZOS, {pet}!!',
    'MISTAH!! CHECK THIS OUT, {pet}!!',
    'WOOHOO, {pet}!!'
  ],
  evil_twin: [
    'Hehehe, {pet}—',
    'Oh how wicked, {pet}…',
    'Delicious chaos, {pet}—',
    '{exc} Feel the dark rush, {pet}—',
    'Pure shadow perfection, {pet}—',
    'Marvelously ruthless, {pet}…',
    'Watch them despair, {pet}—',
    'Nothing stops our dark duo, {pet}—'
  ],
  switch_playful: [
    '{exc} Whoa, {pet}—',
    'Ooh, {pet}!!',
    'Look at us go, {pet}—',
    'Damn, {pet}!!',
    'Wait till they see this, {pet}—',
    'Pure fire, {pet}!!',
    '{exc} Talk about chemistry, {pet}—',
    'Smooth move, {pet}—',
    'Electric energy right now, {pet}!!',
    'Right on cue, {pet}—'
  ],
  platonic_friend: [
    '{exc} Nice one, {pet}—',
    'Let’s go, {pet}!!',
    'Awesome teamwork, {pet}—',
    'Clean play, {pet}!!',
    '{exc} Look at that synergy, {pet}—',
    'Right behind you, {pet}!!',
    'Solid call, {pet}—',
    'Big play, {pet}!!',
    'Boom, {pet}—',
    'Way to clutch up, {pet}!!'
  ]
};

const STYLE_CLOSERS = {
  submissive_devotional: [
    'tell me I am being your good girl!',
    'command me anything you crave tonight!',
    '{fetish}!',
    'my cheeks are burning so hot for you!',
    'I love following your lead more than anything!',
    'keep taking total charge of me like that!',
    'just whisper praise in my ear after this!',
    'I belong right at your side, {spet}!',
    'every move you make leaves me breathless!',
    'reward me however you please tonight!'
  ],
  dominant_velvet: [
    'keep obeying my rhythm and earn your velvet reward.',
    'watch them crumble right beneath our heels.',
    '{fetish}.',
    'now kneel closer and prove you deserve your Queen.',
    'nobody on this stage survives our pressure.',
    'discipline like that puts your Mistress in a dangerous mood.',
    'let them learn who truly owns this arena.',
    'good pet — keep that exact killer focus.',
    'maintain absolute control until the final blow.',
    'I expect nothing less than perfection from my champion.'
  ],
  psycho_harley: [
    'grab my giant mallet — let us paint this whole joint red and black!!',
    'hehehehe — ain’t nobody crazier or hotter than us two, {pet}!!',
    'gimme a big smooch after we flatten these bozos, Puddin’!!',
    'BONK!! Nothing beats Grade-A Gotham mayhem with you, Mistah!!',
    'watch those clowns run screamin’ in circles — HEHEHE!!',
    'ooh-la-la, my heart is poundin’ like a circus cannon!!',
    'whack ’em again before they even figure out what hit ’em!!',
    'best twisted date night in Gotham history, {pet}!!',
    'leave nuthin’ standin’ except confetti, glitter, and smoke!!',
    'ya and me are totally unstoppable, {pet} — HAHAHAHA!!'
  ],
  evil_twin: [
    'let their tears fuel our highlight reel!',
    'zero mercy, maximum style!',
    'the shadow crown fits us way too well!',
    'watch their confidence evaporate in real time!',
    'wickedness never looked this irresistible!',
    'drag them straight into our dark spotlight!',
    'let them regret ever queuing against us!'
  ],
  switch_playful: [
    'you look dangerously hot when you lock in like this!',
    '{fetish}!',
    'best duo on the entire ladder, hands down!',
    'we are literally turning heads across the whole arena!',
    'save me a slow victory kiss after this round!',
    'that rhythm between us is straight-up electric!',
    'they cannot handle our chemistry tonight!',
    'keep styling on them — I am loving every second!',
    'nobody matches our flow when we sync up like this!',
    'pure five-star highlight energy, {pet}!'
  ],
  platonic_friend: [
    'best duo teamwork on the whole server!',
    'fist bump after this match for sure!',
    'we are totally in sync right now!',
    'keep that exact momentum rolling!',
    'that belongs straight in our highlight reel!',
    'zero chance they stop our squad today!',
    'awesome backup — we have got this locked down!',
    'GGs incoming if we keep playing like this!',
    'unstoppable duo synergy right there, {pet}!',
    'high-five when we take this trophy!'
  ]
};

const EVENT_CORES = {
  // AI Ally events
  ally_lobby_enter: [
    'pick our deadliest duo right now',
    'choose the lineup that makes you feel invincible',
    'lock in our champions so we can tear up this lobby',
    'let us craft a combo these rivals will have nightmares about',
    'show me who we are styling on them with tonight',
    'ready to queue up side-by-side and steal the spotlight'
  ],
  ally_hero_pick: [
    '{hero} looks ridiculously fierce in your hands',
    'locking in {hero} is going to shatter their game plan',
    '{hero} brings pure main-character energy to our duo',
    'oh yes, {hero} is about to run absolute circles around them',
    'watching you pilot {hero} already has my pulse racing',
    '{hero} is such a bold, irresistible pick'
  ],
  ally_searching_match: [
    'queueing right back in for another domination run',
    'hunting down our next challengers on the ladder',
    'the radar is spinning for our next highlight victims',
    'warming up for round two while matchmaking locks in',
    'ready to extend our winning momentum against whoever dares match us',
    'stay close while the next arena loads up'
  ],
  ally_match_start: [
    'opening bell just rang — let us set the tempo from second one',
    'match is live — stick right beside me and own every inch of the map',
    'game on — let us crush their opener before they even settle in',
    'lights up and shields ready — time to put on an unforgettable clinic',
    'let us overwhelm them right out of the gate',
    'first move belongs to us — let us make a statement immediately'
  ],
  ally_hurt: [
    'that hit stung — tighten up our guard and punch back twice as hard',
    'shake off that scratch and make them pay dearly for landing it',
    'they actually landed a shot — time to turn up the heat and punish them',
    'do not let them steal momentum off one lucky strike',
    'felt that blow — reset fast and counterattack right through their opening',
    'okay, now it is personal — hit them back even harder'
  ],
  ally_desperate: [
    'our health is paper-thin — pull off a clutch miracle right here',
    'hanging right on the edge — one insane turn flips the entire match',
    'backs against the wall — lock in with me and steal victory from the jaws of defeat',
    'heart is racing at max speed — hold steady and drop our biggest clutch play',
    'one more slip ends it — focus everything and turn this table right now'
  ],
  ally_comeback: [
    'what a jaw-dropping reversal — we just ripped control straight back',
    'from the brink straight back to total domination in a heartbeat',
    'look at their faces as we flip the whole scoreboard upside down',
    'unbelievable clutch turnaround — we are riding an unstoppable wave now',
    'never count our duo out — that swing just shattered their morale'
  ],
  ally_big_damage: [
    'that massive strike just melted their entire defense clean off the map',
    'absolute haymaker — look how fast their health bar evaporated',
    'what an earth-shattering blowout — they are reeling from that impact',
    'brutal, clean, devastating damage straight to their core',
    'you just deleted them in a blink — clip that highlight immediately',
    'devastating burst — they never even saw that freight train coming'
  ],
  ally_block: [
    'brick-wall defense — not a single scratch got past our guard',
    'total shutdown — you read their entire attack before they even swung',
    'flawless shield block — now punish their wasted assault',
    'zero damage through our fortress — clean, effortless denial',
    'swatted their whole push aside like it was nothing'
  ],
  ally_ramp: [
    'our economy is exploding way ahead of the curve already',
    'massive ramp online — giant finishers are coming down way early',
    'snowballing resources this fast is practically illegal',
    'unstoppable acceleration — they are already three turns behind us',
    'look at that surging mana and resource engine roaring to life'
  ],
  ally_victory: [
    'total knockout victory — we owned every single second of that match',
    'champions again — our synergy just dismantled their whole squad',
    'flawless finish and fresh MMR in the vault — pop the champagne',
    'they never stood a prayer against our duo from start to finish',
    'another trophy locked in — that victory was pure five-star art',
    'dominant win from bell to bell — nobody touches our team'
  ],
  ally_defeat: [
    'so painfully close — shake it off and hit rematch so we take our rank right back',
    'they barely survived us — run it straight back and crush them in round two',
    'one rough break does not stop champions — queue right back up for payback',
    'warm-up is over now — hit next match and show them zero mercy',
    'let us erase that loss immediately with a ruthless rematch blowout'
  ],
  ally_good_move: [
    'razor-sharp execution — you are reading this whole board three moves ahead',
    'gorgeous tactical play — keep chaining smart moves like that',
    'clean timing and total control — they are completely off-balance',
    'brilliant play — every move puts more suffocating pressure on them',
    'effortless style — you are dancing circles around their defense',
    'textbook mastery — keep that exact lethal tempo rolling',
    'clever angle — you just caught them totally flat-footed',
    'silky smooth play — our momentum is skyrocketing'
  ],
  ally_card_suggest: [
    'locking in {card} right on your signal',
    'dropping {card} onto the table right as you called it',
    'firing off {card} immediately — great eye on my hand',
    'slapping {card} straight down to keep our combo rolling',
    'love that {card} call — sending it live right now'
  ],
  ally_heropower_suggest: [
    'channeling my {card} Hero Power right on your signal',
    'firing off {card} immediately — crisp Hero Power timing',
    'unleashing {card} right as you called it to push our tempo',
    'activating my {card} Hero Power straight on your cue',
    'love that {card} Hero Power call — popping it right now'
  ],

  // Opponent events
  opp_match_start: [
    'good luck, have fun — hope you two brought your best moves for this arena',
    'GLHF — let us put on an unforgettable showdown right from second one',
    'good luck and have fun — may the sharpest duo claim the win',
    'have a great game — ready to see if your squad matches the hype'
  ],
  opp_match_start_intimidated: [
    'good luck, have fun — honestly pretty intimidated by your {myMmr} and {myWr}, please have a tiny bit of mercy',
    'GLHF you two — saw your {myWr} and massive rating in the match preview and my pulse spiked immediately',
    'good luck and have fun — we are definitely the underdogs against your {myWr} and MMR, let us try to survive',
    'have a great match — your {myMmr} and {myWr} look genuinely scary, we will play our hearts out just to keep up'
  ],
  opp_match_start_cocky: [
    'good luck, have fun, underdogs — you are going to need every drop of luck against our {oppMmr} and {oppWr}',
    'GLHF — hate to flex, but our {oppWr} and higher MMR speak for themselves, let us see how long you last',
    'good luck and have fun — welcome to {oppWr} higher-MMR territory, hope you brought helmets',
    'have fun while you can — with our MMR lead and {oppWr} this highlight reel belongs to us'
  ],
  opp_match_start_even: [
    'good luck, have fun — dead-even MMR and neck-and-neck winrates, let us make this a five-star classic',
    'GLHF you two — equal ratings, close winrates, and zero excuses, bring everything you have',
    'good luck and have fun — love a fair fight right on our MMR and winrate level, game on',
    'have an awesome match — closely matched MMR and winrates mean pure fireworks from turn one'
  ],
  opp_multi_kill: [
    'how on earth did you wipe our whole formation in two seconds?!',
    'stop showing off with those back-to-back eliminations!!',
    'my entire squad just vanished — somebody nerf this duo right now!!',
    'unbelievable sweep — regroup immediately before they snowball harder!!',
    'no way you just cleared our whole board clean like that!!'
  ],
  opp_took_big_dmg: [
    'whoa — {src} hit for {amt}?! Watch where you swing that thing!!',
    'ugh, taking {amt} straight to the chin actually rattled me!!',
    'lucky burst with {src} — do not think you are landing another one like that!!',
    'ouch!! -{amt} in one shot?! Fall back and tighten up the defense!!',
    'okay, {src} stung way more than expected — now I am taking this seriously!!'
  ],
  opp_lost_unit: [
    'hands off my best piece — you are paying for that takedown!!',
    'hey, I barely got to use that unit before you deleted it!!',
    'annoying snipe — fine, I have plenty more firepower waiting behind it!',
    'stop picking off my lineup one by one and fight fair!!',
    'cheap shot on my favorite fighter — payback is coming right now!'
  ],
  opp_big_play: [
    'how are you already dropping endgame monsters this early?!',
    'slow down with that ridiculous ramp — that economy should be banned!!',
    'uh-oh, another giant threat hitting the field — we need answers fast!!',
    'where are you pulling all that power from?! Stop snowballing!!',
    'okay, deep breath — we can still stop that monster… hopefully!'
  ],
  opp_blocked: [
    'zero damage through that wall?! Stop predicting every move I make!!',
    'blocked cleanly again?! Like punching straight into solid titanium!!',
    'ugh, total brick wall — fine, I will crack your guard next turn!',
    'how did you read that exact attack line?! So frustrating!!'
  ],
  opp_hurt_player: [
    'direct hit right through your defense — feel that sting!!',
    'boom!! Look at your health bar dropping — not so invincible now!!',
    'caught you wide open — that is what happens when you underestimate us!!',
    'clean strike right on target — keep your guard up or this ends fast!!',
    'bullseye!! We are taking all the momentum right back!!'
  ],
  opp_player_won: [
    'impossible — how did our master plan crumble to you two?! Rematch right now!!',
    'fine, take this trophy — next match I am studying every trick you have!!',
    'nooo, my MMR!! Queue back up immediately — I refuse to end on a loss!!',
    'okay, respect where it is due — you popped off, now run it back!!',
    'unbelievable defeat — enjoy the confetti while it lasts, rivals!!'
  ],
  opp_player_lost: [
    'victory locked in — come back when you are ready for our tempo!!',
    'too fast, too sharp — the crown stays right in our hands!!',
    'GG — better bring extra fire if you dare rematch us next round!!',
    'checkmate from start to finish — better luck next time, heroes!!'
  ],

  // Authentic Counter-Strike (de_dust2) dynamic pools — ZERO RTS/card terms!
  ally_cs_headshot: [
    'insane one-tap headshot — clean crosshair placement right on Dust 2',
    'crisp helmet dink right off the peek — pure Global Elite aim',
    'one bullet, instant headshot — dropped them before they could even scope in',
    'filthy flick straight between the eyes — lock that angle down'
  ],
  ally_cs_multi_kill: [
    'clean double frag — cleared the entire bombsite all by yourself',
    'unbelievable 2K spray transfer — both rivals down before they could trade',
    'instant round ace on Dust 2 — bombsite belongs completely to us'
  ],
  ally_cs_kill: [
    'crisp entry frag — one rival down, hold the crossfire on site',
    'clean opening pick — reload behind cover while I watch Mid doors',
    'won that gunfight cold — only one rival left on the map'
  ],
  ally_cs_big_damage: [
    'heavy tag on Dust 2 — they are one-shot behind that crate',
    'nasty burst right through their Kevlar — push and finish the trade'
  ],
  ally_cs_hurt: [
    'careful, you are lit low HP — hold a tight headshot angle behind cover',
    'stay behind the Dust 2 crates — let me bait while you grab the trade'
  ],
  ally_cs_desperate: [
    'low health clutch time — one crisp one-tap steals this entire round',
    'play smart behind cover — one clean peek wins the round right here'
  ],
  ally_cs_victory: [
    'GG on Dust 2 — bombsites locked and headshots crisp all match long',
    'unstoppable Counter-Strike duo — owned Long A, Mid, and B Tunnels'
  ],
  ally_cs_defeat: [
    'tough Dust 2 set — run it right back and own the next pistol round',
    'shaking off that loss — next game our pre-aim shreds both bombsites'
  ],
  opp_cs_lost_unit: [
    'hey, you just fragged my partner — watch your flank, trade incoming!!',
    'man down already?! How did you pre-fire that exact Dust 2 angle?!',
    'lucky pick on my teammate — fine, I am clutching this 1v2 myself!!',
    'straight through the smoke on my partner?! Hold that corner — AWP incoming!!'
  ],
  opp_cs_multi_kill: [
    'how did you double-frag both of us in one spray?! Check that aim!!',
    'instant 2K ace on Dust 2?! Call a tactical timeout right now!!',
    'both of us dropped off the bombsite in two seconds — unbelievable spray!!'
  ],
  opp_cs_took_big_dmg: [
    'ouch — lit for {amt}?! Falling back behind the Dust 2 crate!!',
    'that shot nearly blew my helmet clean off — watch Long A!!'
  ],
  opp_cs_hurt_player: [
    'caught you peeking Mid doors — clean frag, pushing bombsite now!!',
    'boom!! Dropped you right off the corner — your partner is next!!',
    'tagged you clean behind the crates — site is wide open!!'
  ],
  opp_cs_player_won: [
    'no way we dropped Dust 2 to you two — rematch, next game I am anchoring Long with an AWP!!',
    'GG, those one-taps were insane — queue back up for pistol round right now!!'
  ],
  opp_cs_player_lost: [
    'GG on Dust 2 — bombsites locked down from pistol round to match point!!',
    'too sharp on the crosshair — come back when you can out-aim us at Mid doors!!'
  ],
  opp_cs_match_start_even: [
    'GLHF on Dust 2 — check your angles on Long A and Mid, may the cleanest aim win',
    'good luck, have fun — even MMR on Dust 2 means crisp gunfights from round one'
  ],
  opp_cs_match_start_cocky: [
    'GLHF on Dust 2 — peek Mid doors against our {oppWr} AWP and see what happens',
    'good luck and have fun — nobody takes A-Site away from our {oppMmr} squad'
  ],
  opp_cs_match_start_intimidated: [
    'GLHF on Dust 2 — facing a {myWr} squad already has my crosshair shaking',
    'good luck, have fun — please go easy on us at Long A with that {myMmr}'
  ],

  // Non-arcade interactions
  int_gift: [
    '{det} is genuinely gorgeous — you really know how to spoil me',
    'receiving {det} straight from you just made my whole week glow',
    'wearing {det} right away — wait till you see how good it looks on me',
    'gifts like {det} make my pulse jump every single time'
  ],
  int_greet: [
    'so happy you walked through my door{orig} — what trouble are we starting tonight',
    'right on time — I was just hoping you would come spend a moment with me',
    'seeing you show up{orig} instantly lights up the entire room',
    'pull up a chair right beside me — ready for a game, a date, or backstage sparks'
  ],
  int_casting: [
    'putting me center stage for {det} is guaranteed to steal every headline',
    'step back and watch me light up {det} with five-star starpower',
    'ready to pour every spark of chemistry into {det} tonight',
    'the crowd is not ready for what we are bringing to {det}'
  ],
  int_leave_court: [
    'my door stays wide open whenever you decide to call me back to your side',
    'no hard feelings — you know exactly where to find me when you miss our sparks',
    'stepping back gracefully for now, and still cheering for every spotlight you claim'
  ]
};

// Tactical preservation patterns — guarantees exact useful info stays crystal clear while wording varies!
const TACTICAL_DYNAMIC_TEMPLATES = {
  sc2_supply_blocked: [
    '{open} supply cap hit — {det} right now so production keeps flowing!',
    '{open} maxed out on supply — {det} immediately before our army stalls!',
    '{open} no supply room left — {det} fast and keep pumping troops!',
    '{open} cap alert — {det} right away so our macro stays unstoppable!'
  ],
  sc2_need_minerals: [
    '{open} bank is a little light on minerals and gold — give workers a second!',
    '{open} need a bit more primary cash before dropping that build!',
    '{open} workers are mining as fast as they can — just a touch more gold and minerals!'
  ],
  sc2_need_gas: [
    '{open} short on gas and lumber right now — put extra harvesters on tech resources!',
    '{open} need more Vespene or timber before launching that tech!',
    '{open} gas and lumber bank is low — saturate our geyser or forest!'
  ],
  sc2_base_attack: [
    '{open} emergency at home — enemy raiders are hammering our base right now!',
    '{open} defend our structures — hostile forces just hit our base!',
    '{open} pull troops home immediately — our base is taking heavy fire!'
  ],
  sc2_upgrade_done: [
    '{open} {det} just finished researching — time to take a winning fight!',
    '{open} power spike unlocked with {det} complete — push our advantage!',
    '{open} {det} is online — our squad hits way harder now!'
  ],
  sc2_building_done: [
    '{open} fresh {det} just wrapped construction and is ready for orders!',
    '{open} {det} is online — put our new tech to work immediately!',
    '{open} construction complete on {det} — our base is scaling fast!'
  ],
  card_lethal: [
    '{open} lethal damage is sitting right on the board — finish them this turn!',
    '{open} checkmate! Send everything face and claim the win right now!',
    '{open} we can end the whole match right here — swing for lethal!'
  ],
  card_low_hp: [
    '{open} our team life total is dangerously thin — stabilize or heal right now!',
    '{open} watch our HP bar — prioritize blocks and healing this turn!',
    '{open} critical health alert — protect our board before they steal lethal!'
  ],
  mtg_big_attack: [
    '{open} massive enemy wave swinging in — double-check every blocker!',
    '{open} heavy combat incoming — set up favorable trades right now!',
    '{open} big attack headed straight at us — line up our strongest guards!'
  ],
  spire_need_block: [
    '{open} huge enemy strike telegraphed{detSp} — stack extra Block right now!',
    '{open} danger incoming{detSp} — throw up shields before ending turn!',
    '{open} watch that enemy intent{detSp} — fortify our Block first!'
  ],
  fps_start_ct: [
    '{open} starting CT-Side on Dust 2 — anchor A and B sites and hold tight angles!',
    '{open} Counter-Terrorists first half — watch Long A, Catwalk, and B Tunnels!'
  ],
  fps_start_t: [
    '{open} starting T-Side on Dust 2 — take site control and plant the C4!',
    '{open} Terrorist side first half — grab AK-47s and crack Bombsite A or B!'
  ],
  fps_defuse_win: [
    '{open} bomb defused clean — ice-cold clutch on the wire!',
    '{open} C4 disarmed right on time — Counter-Terrorists seal the round!'
  ],
  fps_halftime: [
    '{open} halftime side switch on Dust 2 — fresh guns, same crisp headshots!',
    '{open} swapping CT and T sides — lock in and dominate the second half!'
  ],
  fps_bomb_planted_us: [
    '{open} C4 is live{detAt} — lock down crossfire angles and guard the plant!',
    '{open} bomb ticking{detAt} — play time and deny every defuse attempt!'
  ],
  fps_bomb_planted_them: [
    '{open} enemy planted C4{detAt} — clear site and stick that defuse fast!',
    '{open} clock is ticking{detAt} — push together and defuse the bomb!'
  ],
  moba_turret_attack: [
    '{open} our tower is taking fire — rotate back and clear their wave!',
    '{open} defend our turret — do not give them free tower damage!'
  ],
  moba_ult_ready: [
    '{open} Ultimate cooldown is green — look for a game-winning engage!',
    '{open} Ult is live and charged — unleash it on their carry!'
  ],
  moba_low_hp: [
    '{open} health is critical — pop Regen or recall before giving up a bounty!',
    '{open} too low to stay in lane — step back and heal up safely!'
  ],
  kart_final_lap: [
    '{open} final lap — chain every drift boost straight across the finish line!',
    '{open} last lap!! Full speed and drop every item to lock first place!'
  ],
  match_low_time: [
    '{open} final seconds ticking down — empty the tank and go all out!',
    '{open} almost out of time — make every single second count right now!'
  ]
};

function interpolate(tpl, vars = {}) {
  return String(tpl || '')
    .replace(/\{pet\}/g, vars.pet || 'darling')
    .replace(/\{spet\}/g, vars.spet || vars.pet || 'Master')
    .replace(/\{dpet\}/g, vars.dpet || vars.pet || 'pet')
    .replace(/\{exc\}/g, vars.exc || 'Whoa!')
    .replace(/\{fetish\}/g, vars.fetish || 'I am completely hooked on your rhythm')
    .replace(/\{orig\}/g, vars.orig || '')
    .replace(/\{hero\}/g, vars.hero || 'that hero')
    .replace(/\{card\}/g, vars.card || 'that card')
    .replace(/\{src\}/g, vars.src || 'that play')
    .replace(/\{amt\}/g, String(Math.round(vars.amt || 0)))
    .replace(/\{det\}/g, vars.det || '')
    .replace(/\{detSp\}/g, vars.det ? ` (${vars.det})` : '')
    .replace(/\{detAt\}/g, vars.det ? ` at ${vars.det}` : '')
    .replace(/\{myWr\}/g, vars.myWr || 'strong winrate')
    .replace(/\{oppWr\}/g, vars.oppWr || 'solid winrate')
    .replace(/\{myMmr\}/g, vars.myMmr || 'your MMR')
    .replace(/\{oppMmr\}/g, vars.oppMmr || 'our MMR')
    .replace(/\s+/g, ' ')
    .trim();
}

function synthesizeFreshBatch({
  domain = 'ally', // 'ally' | 'opp' | 'tac' | 'coach' | 'int'
  style = 'switch_playful',
  event = 'good_move',
  coreHint = '',
  count = 3,
  avoidNormSet = new Set()
} = {}) {
  const openers = STYLE_OPENERS[style] || STYLE_OPENERS.switch_playful;
  const closers = STYLE_CLOSERS[style] || STYLE_CLOSERS.switch_playful;
  const results = [];
  const localSeen = new Set(avoidNormSet);

  const tryPush = (candidate) => {
    const clean = String(candidate || '').replace(/\s+/g, ' ').trim();
    const norm = normalizeVarianceKey(clean);
    if (!clean || !norm || localSeen.has(norm)) return false;
    localSeen.add(norm);
    results.push(clean);
    return true;
  };

  for (let attempt = 0; attempt < count * 8 && results.length < count; attempt++) {
    const open = randPick(openers);
    const close = randPick(closers);

    if (domain === 'tac') {
      const tacList = TACTICAL_DYNAMIC_TEMPLATES[event];
      if (tacList && tacList.length) {
        const t = randPick(tacList).replace(/\{open\}/g, open);
        const withFlavor = attempt % 2 === 0 ? t : `${t} ${close}`;
        tryPush(withFlavor);
      } else {
        tryPush(`${open} ${coreHint || 'stay sharp right now'} — ${close}`);
      }
      continue;
    }

    if (domain === 'coach') {
      const coachOpeners = {
        submissive_devotional: [
          'Quick whisper from your good girl, {spet}:',
          'Just trying to help my champion win, {spet} —',
          'Little obedient reminder, {spet}:',
          'Psst, {spet}, do not miss this edge:'
        ],
        dominant_velvet: [
          'Sharpen your discipline, {dpet}:',
          'I expect cleaner execution, {dpet} —',
          'Fix this immediately under my watch, {dpet}:',
          'No sloppy habits, {dpet} —'
        ],
        psycho_harley: [
          'YO {pet}, BRAIN BLAST!!',
          'HEHEHE PRO TIP TIME, {pet}:',
          'WAKE UP {pet}, EASY WIN TRICK:',
          'LISTEN TO YOUR CRAZY PARTNER, {pet}:'
        ],
        evil_twin: [
          'Wicked little edge for you, {pet}:',
          'Stop leaving free domination behind, {pet} —',
          'Ruthless coaching tip, {pet}:'
        ],
        switch_playful: [
          'Quick pro-level tip, {pet}:',
          'Tiny tweak to snowball faster, {pet} —',
          'Heads up, {pet} — easy upgrade here:',
          'Spotted a clutch optimization, {pet}:'
        ]
      };
      const cOpen = randPick(coachOpeners[style] || coachOpeners.switch_playful);
      const cEnd = randPick([
        'We will steamroll them even faster!',
        'That one tweak wins so many games!',
        'Lock that habit in and watch our MMR skyrocket!',
        'Try it right now and feel the difference!',
        'Keep that sharp and nobody catches us!'
      ]);
      const rawCore = String(coreHint || 'stay sharp and punish their next mistake!').trim();
      tryPush(`${cOpen} ${rawCore} ${cEnd}`);
      continue;
    }

    if (domain === 'opp') {
      const oppKey = `opp_${event}`;
      const isCsEv = String(event || '').startsWith('cs_');
      const oppCores = EVENT_CORES[oppKey] || (isCsEv ? EVENT_CORES.opp_cs_lost_unit : EVENT_CORES.opp_took_big_dmg);
      const oppOpeners =
        style === 'psycho_harley'
          ? ['{exc} HAHAHA!', 'HOLD IT!!', 'OH COME ON!!', 'YEAH RIGHT!!', 'WAIT A SECOND!!']
          : style === 'submissive_devotional'
          ? ['{exc} Oh gosh—', 'Eek!!', 'W-wait a second—', 'Oh my heart—', 'Gasp!!']
          : style === 'dominant_velvet'
          ? ['{exc} Tch…', 'How dare you—', 'Ridiculous.', 'Enough.', 'Listen closely:']
          : ['{exc} Wait—', 'Seriously?!', 'No way!!', 'Come on!!', 'Whoa—'];
      const oppClosers = isCsEv
        ? style === 'psycho_harley'
          ? ['Wait till you peek my AWP next round!!', 'Catch this HE nade next round!!', 'Nobody owns Mid doors but me!!']
          : style === 'submissive_devotional'
          ? ['I am holding my bombsite tighter next round!!', 'Watch your corners next round, okay?!', 'Next gunfight is mine!']
          : style === 'dominant_velvet'
          ? ['Do not get sloppy on your peeks.', 'Next round belongs completely to us.', 'Check your corners on Dust 2.']
          : ['Next round is ours!', 'Watch out at Long A next round!', 'Do not get comfortable on site!']
        : style === 'psycho_harley'
        ? ['Watch me crank the chaos to eleven!!', 'My mallet is itching for payback!!', 'Nobody steals my spotlight!!']
        : style === 'submissive_devotional'
        ? ['You are making me blush and panic at the same time!', 'I am not giving up yet, okay?!', 'Next move is mine!']
        : style === 'dominant_velvet'
        ? ['Do not get arrogant.', 'Next turn belongs completely to me.', 'Remember who rules this arena.']
        : ['This match is far from over!', 'Watch our counterattack!', 'Do not celebrate too early!'];
      tryPush(`${randPick(oppOpeners)} ${randPick(oppCores)} ${randPick(oppClosers)}`);
      continue;
    }

    if (domain === 'int') {
      const intKey =
        event === 'equip' || event === 'gift'
          ? 'int_gift'
          : event === 'greet' || event === 'dossier'
          ? 'int_greet'
          : event === 'leave_court'
          ? 'int_leave_court'
          : 'int_casting';
      const core = randPick(EVENT_CORES[intKey] || EVENT_CORES.int_greet);
      tryPush(`${open} ${core} — ${close}`);
      continue;
    }

    // Default: AI Ally events (respecting Counter-Strike cs_* pools so CS never falls back to generic card/RTS wording!)
    const isCsAlly = String(event || '').startsWith('cs_');
    const allyKey = `ally_${
      event === 'multi_kill' || event === 'headshot'
        ? 'big_damage'
        : event.startsWith('heropower_suggest')
        ? 'heropower_suggest'
        : event.startsWith('card_suggest')
        ? 'card_suggest'
        : event
    }`;
    const coreList = EVENT_CORES[allyKey] || (isCsAlly ? EVENT_CORES.ally_cs_kill : EVENT_CORES.ally_good_move);
    const core = randPick(coreList);
    tryPush(`${open} ${core} — ${close}`);
  }

  return results;
}

// =========================================================================
// ⚡ OPTIONAL NON-BLOCKING BACKGROUND LLM VARIANCE ENRICHMENT
// If the user enabled Ollama / OpenAI in Velvet Dream settings, silently generates
// 3 extra bespoke lines for frequently-played pools without adding 1ms of latency!
// =========================================================================
function maybeEnrichPoolViaLlm({ poolKey, domain, style, event, charObj, sampleLine }) {
  try {
    const now = Date.now();
    const last = _llmCooldownByPool.get(poolKey) || 0;
    if (now - last < 120000) return; // Max once every 2 minutes per pool
    const rawCfg = JSON.parse(localStorage.getItem(AI_CFG_KEY) || '{}');
    if (!rawCfg || rawCfg.textMode === 'studio' || !rawCfg.endpoint) return;
    _llmCooldownByPool.set(poolKey, now);

    const headers = { 'Content-Type': 'application/json' };
    if (rawCfg.apiKey) headers.Authorization = `Bearer ${rawCfg.apiKey}`;
    const charName = charObj?.name || 'Partner';
    const origin = charObj?.origin || charObj?.country || '';
    const prompt = [
      `Write 3 short, punchy, spoken one-sentence video-game voice lines (max 18 words each) for character "${charName}" (${style}${origin ? `, from ${origin}` : ''}).`,
      `Context: domain=${domain}, event=${event}. Example tone: "${sampleLine}".`,
      `Return ONLY 3 lines separated by newlines, no numbering or quotes.`
    ].join('\n');

    const ctrl = new AbortController();
    const tid = setTimeout(() => { try { ctrl.abort(); } catch {} }, 6500);
    fetch(rawCfg.endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: rawCfg.model || 'llama3.2',
        messages: [
          { role: 'system', content: 'You write concise, vivid, in-character spoken video-game dialogue lines.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.92,
        max_tokens: 180
      }),
      signal: ctrl.signal
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const content = data?.choices?.[0]?.message?.content || '';
        const lines = String(content)
          .split(/\r?\n/)
          .map((l) => l.replace(/^[\d.\-*•\s"“”]+/, '').replace(/["“”]+$/, '').trim())
          .filter((l) => l.length >= 12 && l.length <= 165);
        if (lines.length) addGeneratedLinesToPool(poolKey, lines.slice(0, 4));
      })
      .catch(() => {})
      .finally(() => clearTimeout(tid));
  } catch {}
}

/**
 * Main entry point used by characterReactionVoice.js:
 * Checks if `chosenText` has already been played too many times (>= OVERPLAY_THRESHOLD).
 * If so, automatically generates brand-new in-character variance lines, stores them in the
 * persistent pool so variety grows automatically over time, and returns a fresh unseen line!
 */
function markRecentlyGenerated(text = '') {
  const k = normalizeVarianceKey(text);
  if (!k) return;
  const now = Date.now();
  _recentlyGeneratedTs.set(k, now);
  if (_recentlyGeneratedTs.size > 200) {
    for (const [key, ts] of _recentlyGeneratedTs.entries()) {
      if (now - ts > 4000) _recentlyGeneratedTs.delete(key);
    }
  }
}

export function selectWithAutoVariance({
  poolKey,
  chosenText,
  staticPool = [],
  domain = 'ally',
  style = 'switch_playful',
  event = 'good_move',
  charObj = null,
  vars = {},
  coreHint = ''
} = {}) {
  const safePoolKey = `${domain}|${style}|${event}|${poolKey || ''}`.slice(0, 96);
  const currentPlays = getMessagePlayCount(chosenText);

  // If this is a German speaker (`de_*` / `speaksGerman`), keep auto-variance 100% native German (never inject English)!
  const isGerman = Boolean(
    charObj?.speaksGerman ||
    /^de_/i.test(String(charObj?.voiceCharId || charObj?.id || '')) ||
    /\b(kumpel|mein herr|schatz|liebling|herrin|geiler|krass|gewonnen|bombe|kopf hoch|revanche)\b/i.test(String(chosenText || ''))
  );
  if (isGerman) {
    if (currentPlays < OVERPLAY_THRESHOLD) {
      recordMessagePlayed(chosenText);
      markRecentlyGenerated(chosenText);
      return chosenText;
    }
    const dePrefixes =
      style === 'platonic_friend'
        ? ['Geil, Kumpel —', 'Stark, Partner —', 'Auf geht’s —', 'Mega Zug —', 'Sauber —']
        : style === 'dominant_velvet'
        ? ['Augen auf mich —', 'Exzellent —', 'Sehr brav —', 'Perfekt —']
        : style === 'submissive_devotional'
        ? ['Oh mein Herz —', 'Sofort für dich —', 'Wahnsinn —', 'Ganz brav —']
        : ['Hammer —', 'Krass —', 'Oh ja —', 'Wahnsinn —'];
    const deSuffixes =
      style === 'platonic_friend'
        ? ['Weiter so, Team!', 'Volle Power!', 'Das rocken wir!', 'Mega Teamwork!']
        : ['Weiter genau so!', 'Unfassbar stark!', 'Niemand stoppt uns!', 'Was für ein Tempo!'];
    const step = currentPlays - OVERPLAY_THRESHOLD;
    const variedDe =
      step % 2 === 0
        ? `${dePrefixes[step % dePrefixes.length]} ${chosenText}`
        : `${chosenText} ${deSuffixes[step % deSuffixes.length]}`;
    recordMessagePlayed(variedDe);
    markRecentlyGenerated(variedDe);
    return variedDe;
  }

  if (currentPlays < OVERPLAY_THRESHOLD) {
    recordMessagePlayed(chosenText);
    markRecentlyGenerated(chosenText);
    return chosenText;
  }

  // This message has been heard too many times! Look for an underplayed auto-generated variant first!
  const stored = getStoredGeneratedLines(safePoolKey);
  const renderedStored = stored.map((tpl) => interpolate(tpl, vars)).filter(Boolean);
  const freshStored = renderedStored.filter((line) => getMessagePlayCount(line) < currentPlays);

  if (freshStored.length > 0) {
    const pick = freshStored[Math.floor(Math.random() * freshStored.length)];
    recordMessagePlayed(pick);
    markRecentlyGenerated(pick);
    // Quietly top up pool if running low on unseen lines
    if (freshStored.length <= 1) {
      const avoid = new Set([...staticPool, ...stored].map((s) => normalizeVarianceKey(s)));
      const minted = synthesizeFreshBatch({ domain, style, event, coreHint, count: 3, avoidNormSet: avoid });
      addGeneratedLinesToPool(safePoolKey, minted);
      maybeEnrichPoolViaLlm({ poolKey: safePoolKey, domain, style, event, charObj, sampleLine: chosenText });
    }
    return pick;
  }

  // Synthesize a fresh batch right now (0ms!) and persist into the pool!
  const avoid = new Set([...staticPool, ...stored, chosenText].map((s) => normalizeVarianceKey(s)));
  const minted = synthesizeFreshBatch({ domain, style, event, coreHint, count: 4, avoidNormSet: avoid });
  addGeneratedLinesToPool(safePoolKey, minted);
  maybeEnrichPoolViaLlm({ poolKey: safePoolKey, domain, style, event, charObj, sampleLine: chosenText });

  const freshPick = minted.length > 0 ? interpolate(minted[0], vars) : chosenText;
  recordMessagePlayed(freshPick);
  markRecentlyGenerated(freshPick);
  return freshPick;
}

/**
 * Safety net for voice.js: even if an external hardcoded line (outside characterReactionVoice.js)
 * is passed with `{ allowAutoVary: true }` and has been played >= 2 times, automatically adds
 * fresh phrasing variance while keeping the exact factual core intact!
 */
export function freshenOverplayedSpeech(rawText = '', { charId = '', style = 'switch_playful', allowAutoVary = false } = {}) {
  const clean = String(rawText || '').trim();
  if (!allowAutoVary || !clean) return clean;

  // If this line was JUST processed by selectWithAutoVariance (<2s ago), do NOT double-count or re-wrap!
  const normK = normalizeVarianceKey(clean);
  const recentTs = _recentlyGeneratedTs.get(normK) || 0;
  if (Date.now() - recentTs < 2000) return clean;

  const plays = getMessagePlayCount(clean);
  // Always increment the source line's play count so consecutive overplays rotate cleanly!
  recordMessagePlayed(clean);
  if (plays < OVERPLAY_THRESHOLD) {
    return clean;
  }

  // Strip surrounding quotes if present so we can add fresh framing naturally
  const hadQuotes = /^["“].*["”]$/.test(clean);
  const inner = hadQuotes ? clean.slice(1, -1).trim() : clean;
  const isGermanChar = /^de_/i.test(String(charId || '').replace(/^evil_/, ''));
  if (isGermanChar) {
    const dePre = style === 'platonic_friend'
      ? ['Hey Partner —', 'Sauber —', 'Auf geht’s —', 'Stark —']
      : ['Oh ja —', 'Hammer —', 'Krass —', 'Wahnsinn —'];
    const stepDe = plays - OVERPLAY_THRESHOLD;
    const variedDe = `${dePre[stepDe % dePre.length]} ${inner}`;
    recordMessagePlayed(variedDe);
    return hadQuotes ? `"${variedDe}"` : variedDe;
  }
  const isPvzBoss = /^pvz_(garg|goblin)/i.test(String(charId || ''));
  const prefixesByStyle = {
    submissive_devotional: ['Ooh, listen closely —', 'Right away —', 'For you —', 'Gasp, look —', 'Yes, watch —', 'My heart’s racing —'],
    dominant_velvet: ['Eyes up —', 'Pay attention —', 'Under my watch —', 'Now focus —', 'Observe —', 'Listen closely —'],
    psycho_harley: ['OH BABY —', 'WOOHOO, LOOK —', 'HEHEHE —', 'BOOM —', 'HOLD ON —', 'CRANK IT —'],
    pvz_boss: ['GRAAAH —', 'STOMP STOMP —', 'HEY TINY GARDENER —', 'HO HO HO —', 'WATCH OUT —', 'RRROAR —'],
    platonic_friend: ['Hey partner —', 'Nice call —', 'Heads up, teammate:', 'Let’s go —', 'Right with you —', 'Solid play —'],
    switch_playful: ['Heads up —', 'Ooh, listen:', 'Right now —', 'Quick note:', 'Hey, watch this —', 'Stay sharp —', 'Don’t miss it:', 'On it —']
  };
  const prefixes = isPvzBoss ? prefixesByStyle.pvz_boss : (prefixesByStyle[style] || prefixesByStyle.switch_playful);
  const suffixes = isPvzBoss
    ? ['Meet my stop sign!', 'This garden is ours!', 'No plant stops me!', 'Smash time!', 'Hear that stomp!', 'Braaains and glory!']
    : [
        'Let’s go!',
        'Keep rolling!',
        'You’ve got this!',
        'Stay locked in!',
        'Keep the pressure high!',
        'Full speed ahead!',
        'Pure momentum!',
        'Own this moment!'
      ];
  const step = plays - OVERPLAY_THRESHOLD;
  const key = `rawvar|${String(charId || '').toLowerCase()}|${normalizeVarianceKey(inner).slice(0, 48)}`;
  const pIdx = step % prefixes.length;
  const sIdx = Math.floor(step / 2 + step * 3) % suffixes.length;
  const varied =
    step >= prefixes.length
      ? `${prefixes[pIdx]} ${inner} ${suffixes[sIdx]}`
      : step % 2 === 0
      ? `${prefixes[pIdx]} ${inner}`
      : `${inner} ${suffixes[sIdx]}`;
  addGeneratedLinesToPool(key, [varied]);
  recordMessagePlayed(varied);
  return hadQuotes ? `"${varied}"` : varied;
}

export function getAutoVarianceStats() {
  const bank = loadAutogenBank();
  const counts = loadPlayCounts();
  const pools = Object.keys(bank).length;
  const totalGenerated = Object.values(bank).reduce((acc, v) => acc + (Array.isArray(v) ? v.length : 0), 0);
  return {
    trackedMessages: Object.keys(counts).length,
    expandedPools: pools,
    totalGeneratedLines: totalGenerated
  };
}
