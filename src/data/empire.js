// Velvet & Spotlight — Empire Expansion Data
// 100% Copyright-Safe Homages & Real-World Craft:
// 1. MyGM Pro-Wrestling Showbooker ("Velvet Ring Championship" vs rival "Titan Apex Pro")
// 2. TV Casting Shows & Tasteful After-Dark Glamour Productions
// 3. Indie Game Maker Studio ("Velvet Interactive")
// 4. Multi-Sport & Esports Club Manager ("StarForge II", "TavernStone", "Nexus Rift", "Tactical Breach", Football FC, Basketball)
// 5. Realistic Pre-Show / Pre-Match Domain Knowledge Quiz Banks

// =========================================================================
// 1. MYGM PRO-WRESTLING SHOWBOOKER DATA
// =========================================================================
export const WRESTLING_BRAND_STYLES = [
  { id: 'drama', name: 'Velvet Soap-Opera Drama', desc: 'Promos & Rivalries generate +20% extra heat.', bonus: 'promo' },
  { id: 'spectacle', name: 'High-Glamour Spectacle', desc: 'Title matches & Pyro upgrades pay +18% more ticket revenue.', bonus: 'money' },
  { id: 'technical', name: 'Pure Technical Clinic', desc: 'Match star ratings get +0.4★ base quality floor.', bonus: 'rating' },
  { id: 'afterdark', name: 'After-Dark Hardcore', desc: 'Gimmick stipulations (Cage, Ladder, Brawl) get +25% crowd pop.', bonus: 'gimmick' }
];

// WWE 2K26-Style MyGM 5 Wrestling Classes:
//   • 🏔️ Giant  ⚔️ ⚡ Cruiser  = PERFECT (+1.15★) — David vs. Goliath spectacle!
//   • 🥊 Fighter ⚔️ 💥 Bruiser = PERFECT (+1.15★) — Technical striker vs. raw brawler war!
//   • 🌟 Specialist ⚔️ ANYTHING = GREAT (+0.95★)  — Universal ring general elevates EVERY class!
export const WRESTLING_STYLES = {
  giant:      { id: 'giant',      label: 'Giant',      icon: '🏔️', bestAgainst: ['cruiser', 'specialist'] },
  cruiser:    { id: 'cruiser',    label: 'Cruiser',    icon: '⚡',  bestAgainst: ['giant', 'specialist'] },
  fighter:    { id: 'fighter',    label: 'Fighter',    icon: '🥊',  bestAgainst: ['bruiser', 'specialist'] },
  bruiser:    { id: 'bruiser',    label: 'Bruiser',    icon: '💥',  bestAgainst: ['fighter', 'specialist'] },
  specialist: { id: 'specialist', label: 'Specialist', icon: '🌟',  bestAgainst: ['giant', 'cruiser', 'fighter', 'bruiser', 'specialist'] }
};

export function getCastWrestlingStyle(charDef) {
  if (!charDef) return 'specialist';
  const s = charDef.stats || {};
  const dyn = `${charDef.dynamics?.powerDynamic || ''} ${charDef.role || ''} ${charDef.archetype || ''}`.toLowerCase();
  // Deterministic spread across all 5 WWE 2K26 classes so every roster has Giants, Cruisers, Fighters, Bruisers & Specialists!
  let h = 0;
  const idStr = String(charDef.id || 'star');
  for (let i = 0; i < idStr.length; i++) h = (h * 31 + idStr.charCodeAt(i)) >>> 0;
  if (/titan|giant|queen|empress|tank|paladin|thanos|doom|valkyr|amazon|wrestler/.test(dyn)) return 'giant';
  if (/rogue|dancer|acrobat|cosplay|cruiser|fly|speed|ninja|cat|spider/.test(dyn) || (s.dance || 0) >= 88) return 'cruiser';
  if (/brawl|bruiser|metal|goth|punk|orc|warrior|barbar|berserk|harley|psycho/.test(dyn)) return 'bruiser';
  if (/fight|martial|agent|widow|soldier|knight|captain|commander|boxer/.test(dyn)) return 'fighter';
  if (/specialist|showrunner|director|mage|druid|priest|doctor|strange|watcher|master/.test(dyn)) return 'specialist';
  const buckets = ['giant', 'cruiser', 'fighter', 'bruiser', 'specialist'];
  return buckets[h % buckets.length];
}

export function getStyleMatchupBonus(styleA, styleB) {
  const a = WRESTLING_STYLES[styleA] ? styleA : 'specialist';
  const b = WRESTLING_STYLES[styleB] ? styleB : 'specialist';
  if ((a === 'giant' && b === 'cruiser') || (a === 'cruiser' && b === 'giant')) {
    return {
      bonus: 1.15,
      tier: 'perfect',
      label: '🔥 PERFECT CLASS MATCH (+1.15★): Giant vs. Cruiser!',
      reason: 'David vs. Goliath magic — Cruiser high-flying counters Giant power slams for electric crowd pops!'
    };
  }
  if ((a === 'fighter' && b === 'bruiser') || (a === 'bruiser' && b === 'fighter')) {
    return {
      bonus: 1.15,
      tier: 'perfect',
      label: '🔥 PERFECT CLASS MATCH (+1.15★): Fighter vs. Bruiser!',
      reason: 'Hard-hitting slugfest — technical Fighter strikes clash explosively with unstoppable Bruiser power!'
    };
  }
  if (a === 'specialist' || b === 'specialist') {
    return {
      bonus: 0.95,
      tier: 'good',
      label: '✨ UNIVERSAL SYNERGY (+0.95★): Specialist works vs. ANYTHING!',
      reason: 'Specialists adapt to every opponent style seamlessly — guaranteed crisp ring chemistry!'
    };
  }
  if (a === b) {
    return {
      bonus: -0.45,
      tier: 'warn',
      label: `⚠️ MIRROR CLASH (-0.45★): ${WRESTLING_STYLES[a].label} vs. ${WRESTLING_STYLES[b].label}`,
      reason: 'Too similar! Pair Giant↔Cruiser, Fighter↔Bruiser, or use a Specialist instead.'
    };
  }
  return {
    bonus: -0.25,
    tier: 'warn',
    label: `⚠️ AWKWARD CLASS PAIRING (-0.25★): ${WRESTLING_STYLES[a].label} vs. ${WRESTLING_STYLES[b].label}`,
    reason: 'Off-meta style clash! For 5★ classics, book Giant vs Cruiser, Fighter vs Bruiser, or Specialist vs Anyone.'
  };
}

export const WRESTLING_TITLES = [
  {
    id: 'world-crown',
    name: 'Velvet World Championship',
    tier: 'Main Event Belt',
    cost: 1200,
    prestige: 88,
    ratingBonus: 0.65,
    revBonus: 420,
    desc: 'The gold centerpiece of your league. Defending it turns any Main Event into a must-watch blockbuster.'
  },
  {
    id: 'spotlight-crown',
    name: 'Intercontinental Spotlight Title',
    tier: 'Workhorse Belt',
    cost: 850,
    prestige: 76,
    ratingBonus: 0.45,
    revBonus: 260,
    desc: 'Built for technical show-stealers and rising stars climbing toward Main Event status.'
  },
  {
    id: 'afterdark-belt',
    name: 'After-Dark Chaos Championship',
    tier: 'Hardcore & Stunt Belt',
    cost: 950,
    prestige: 79,
    ratingBonus: 0.5,
    revBonus: 310,
    desc: 'Defended in cages, ladders, and midnight velvet brawls — huge ratings pop with edgy crowds.'
  },
  {
    id: 'duet-belts',
    name: 'Twin Spotlight Tag Titles',
    tier: 'Showcase Division',
    cost: 1050,
    prestige: 82,
    ratingBonus: 0.55,
    revBonus: 340,
    desc: 'Elevates chemistry pairings and multi-star storylines across your roster.'
  }
];

export const WRESTLING_UPGRADES = [
  {
    id: 'stage-rig',
    name: 'LED Titantron & Entrance Ramp',
    icon: '🏟️',
    maxLevel: 4,
    baseCost: 750,
    effect: '+0.25★ production polish & +140 fans/show per level'
  },
  {
    id: 'pyro-fx',
    name: 'Pyro, Lasers & Velvet Haze FX',
    icon: '🎆',
    maxLevel: 4,
    baseCost: 650,
    effect: '+12% ticket revenue & entrance hype per level'
  },
  {
    id: 'broadcast-crew',
    name: '4K Broadcast & Commentary Desk',
    icon: '📡',
    maxLevel: 4,
    baseCost: 850,
    effect: '+18% TV/Streaming ratings share vs rival promotion per level'
  },
  {
    id: 'med-bay',
    name: 'Sports Medicine & Recovery Suite',
    icon: '🩺',
    maxLevel: 4,
    baseCost: 700,
    effect: '-22% match stamina drain & injury risk per level'
  },
  {
    id: 'merch-ppv',
    name: 'Global Merch & PPV Network',
    icon: '💰',
    maxLevel: 4,
    baseCost: 900,
    effect: '+$240 passive merch & PPV payout every show per level'
  }
];

export const WRESTLING_STIPULATIONS = [
  { id: 'singles', name: 'Standard Showcase Match', cost: 0, ratingBonus: 0, fatigue: 12, desc: 'Clean athletic storytelling, low injury risk.' },
  { id: 'falls-anywhere', name: 'Backstage Velvet Brawl', cost: 280, ratingBonus: 0.4, fatigue: 18, desc: 'Spills through the VIP lounge & rafters — electric crowd heat.' },
  { id: 'ladder', name: 'Spotlight Ladder Match', cost: 480, ratingBonus: 0.7, fatigue: 24, desc: 'High-altitude stunt drama — huge 5★ potential, high stamina cost.' },
  { id: 'cage', name: 'Crimson Steel Cage', cost: 620, ratingBonus: 0.85, fatigue: 26, desc: 'No escape, rivalry blowoff perfection, massive PPV draw.' }
];

export const WRESTLING_PROMOS = [
  { id: 'callout', name: '🎤 Rivalry Call-Out', heatGain: 1, hype: 14, desc: 'Ignites or escalates a Face vs. Heel feud by +1 Level immediately.' },
  { id: 'turn', name: '🎭 Shocking Heel/Face Turn', heatGain: 1, hype: 20, desc: 'Flips the speaker\'s alignment live on mic for a massive viral pop!' },
  { id: 'title-challenge', name: '🏆 Championship Gauntlet Promo', heatGain: 1, hype: 18, desc: 'Raises title match stakes and boosts PPV ticket demand.' },
  { id: 'crowd-pop', name: '❤️ Charity & Crowd Love Promo', heatGain: 0, hype: 16, desc: 'Heals fan loyalty, boosts speaker morale, and wins casual viewers.' },
  { id: 'ambush', name: '🔥 Backstage Ambush Segment', heatGain: 2, hype: 22, desc: 'High-drama brawl that skyrockets rivalry heat (+2 Levels, minor fatigue).' }
];

// =========================================================================
// 2. CASTING SHOWS & TASTEFUL AFTER-DARK GLAMOUR SHOWS
// =========================================================================
export const SHOW_FORMATS = [
  {
    id: 'idol-casting',
    name: 'Starlight Casting Idol (TV Audition Show)',
    badge: '🎬 Broadcast Casting',
    quizTopic: 'casting_tv',
    cost: 420,
    basePayout: 1180,
    repGain: 6,
    desc: 'High-stakes televised talent search with golden buzzers, celebrity critiques, and real chemistry tests.'
  },
  {
    id: 'afterdark-casting',
    name: 'Midnight Velvet Casting Room (After-Dark Adult Glamour)',
    badge: '💋 After-Dark Casting',
    quizTopic: 'after_dark',
    cost: 560,
    basePayout: 1680,
    repGain: 7,
    desc: 'Tasteful, consent-first adult glamour & boudoir casting production: chemistry reads, intimacy coordination, lighting & contract craft.'
  },
  {
    id: 'velvet-cabaret',
    name: 'Velvet After-Hours Live Showcase (Sensual Variety Show)',
    badge: '🔥 Late-Night Adult Revue',
    quizTopic: 'after_dark',
    cost: 740,
    basePayout: 2240,
    repGain: 9,
    desc: 'Luxury midnight burlesque, sensual live staging, VIP bottle service, and boundary-respecting adult entertainment.'
  },
  {
    id: 'reality-mansion',
    name: 'Spotlight House (Unscripted Reality Casting)',
    badge: '📺 Streaming Reality',
    quizTopic: 'casting_tv',
    cost: 500,
    basePayout: 1450,
    repGain: 6,
    desc: 'Confessional booth drama, alliances, and casting dynamics built for binge-worthy streaming ratings.'
  }
];

// =========================================================================
// 3. INDIE GAME MAKER STUDIO
// =========================================================================
export const GAME_GENRES = [
  {
    id: 'rts-sim',
    name: 'Galactic Sci-Fi RTS',
    ideal: { gameplay: 42, story: 16, graphics: 24, audio: 18 },
    hint: 'Tight controls, unit balance & crisp responsiveness matter most.'
  },
  {
    id: 'card-battler',
    name: 'Arcane Collectible Card Battler',
    ideal: { gameplay: 40, story: 15, graphics: 23, audio: 22 },
    hint: 'Snappy card juice, sound effects & deep deck balance sell millions.'
  },
  {
    id: 'dating-vn',
    name: 'Mature Romance & Life Sim',
    ideal: { gameplay: 20, story: 38, graphics: 24, audio: 18 },
    hint: 'Unforgettable writing, expressive portraits & voice acting rule.'
  },
  {
    id: 'wrestling-gm',
    name: 'Pro-Wrestling GM & Booker Sim',
    ideal: { gameplay: 38, story: 28, graphics: 18, audio: 16 },
    hint: 'Addictive booking loops + wild rivalry storylines keep players hooked.'
  },
  {
    id: 'rhythm-stage',
    name: 'Stage Idol Rhythm & Musical',
    ideal: { gameplay: 30, story: 16, graphics: 22, audio: 32 },
    hint: 'Audio precision and stage spectacle are everything.'
  },
  {
    id: 'street-crossover',
    name: '🥊 3v3 Street-Brawler Crossover Fighter (Hadouken & Tag!)',
    ideal: { gameplay: 44, story: 10, graphics: 26, audio: 20 },
    hint: 'Frame-perfect rollback netcode, crisp combo cancels & hype announcer audio rule the arcade!'
  },
  {
    id: 'cozy-nurse-sim',
    name: '🩺 Cozy Hospital & Nursing Sanctuary Sim',
    ideal: { gameplay: 30, story: 34, graphics: 20, audio: 16 },
    hint: 'Warm patient stories, realistic triage choices & stress-relieving atmosphere win hearts!'
  }
];

export const GAME_PLATFORMS = [
  { id: 'pc', name: 'PC / Steam Deck', cost: 450, mult: 1.0, desc: 'Strategy, sim & indie paradise.' },
  { id: 'mobile', name: 'Mobile (iOS / Android)', cost: 380, mult: 1.05, desc: 'Huge reach, loves snappy sessions & card/rhythm loops.' },
  { id: 'console', name: 'Living-Room Console', cost: 680, mult: 1.25, desc: 'Higher dev cost, strong couch co-op & spectacle sales.' },
  { id: 'crossplay', name: 'All-Device Crossplay', cost: 980, mult: 1.55, desc: 'Maximum audience across PC, Mobile & Console!' }
];

// =========================================================================
// 4. SPORTS & ESPORTS CLUB MANAGER (WITH DISTINCT SKILLSETS!)
// =========================================================================
export const CLUB_DISCIPLINES = [
  {
    id: 'starforge2',
    name: 'StarForge II — Galactic RTS Pro Team',
    category: 'Esports · Real-Time Strategy',
    icon: '🚀',
    quizTopic: 'rts',
    foundCost: 900,
    entryFee: 250,
    prizeBase: 1450,
    referenceTag: 'Classic 3-Faction Sci-Fi RTS Homage (Terran / Swarm / Psionic)',
    rivals: ['Seoul Swarm Syndicate', 'Valkyrie Terran Corp', 'Golden Armada Pro'],
    skills: [
      { id: 'macro', label: 'Macro Economy & Production', desc: 'Worker saturation, expanding on time, never floating resources.' },
      { id: 'micro', label: 'Unit Micro & Splits', desc: 'Splitting against splash damage, drop harassment & focus fire.' },
      { id: 'builds', label: 'Scouting & Build Orders', desc: 'Reading early cheese, crisp timing attacks & tech switches.' },
      { id: 'mental', label: 'Bo5 Stamina & Tilt Control', desc: 'Staying ice-cold after losing Game 1 to a proxy rush.' }
    ]
  },
  {
    id: 'tavernstone',
    name: 'TavernStone — Arcane Card Masters',
    category: 'Esports · Collectible Card Strategy',
    icon: '🃏',
    quizTopic: 'cards',
    foundCost: 750,
    entryFee: 200,
    prizeBase: 1250,
    referenceTag: 'Competitive Digital CCG Homage (Mana Curve, Conquest Bo5)',
    rivals: ['Innkeeper Legends', 'Turn-4 Lethal Club', 'Grandmaster Mill Guild'],
    skills: [
      { id: 'deckbuilding', label: 'Deckbuilding & Meta Read', desc: 'Teching counter cards and crafting balanced 30-card lineups.' },
      { id: 'tempo', label: 'Mulligan & Tempo Control', desc: 'Winning board early and knowing when to trade vs go face.' },
      { id: 'math', label: 'Lethal & Probability Math', desc: 'Playing to your outs and calculating exact multi-turn lethal.' },
      { id: 'bans', label: 'Tournament Conquest Bans', desc: 'Targeting the opponent\'s weakest matchup in Best-of-5 lineups.' }
    ]
  },
  {
    id: 'nexusrift',
    name: 'Nexus Rift — 5v5 Arena MOBA',
    category: 'Esports · 5v5 Team Strategy',
    icon: '⚔️',
    quizTopic: 'moba_fps',
    foundCost: 1100,
    entryFee: 320,
    prizeBase: 1750,
    referenceTag: '5v5 Lane & Objective MOBA League',
    rivals: ['Crimson Baron Five', 'Elder Drake Dynasty', 'Mid-Gap Esports'],
    skills: [
      { id: 'draft', label: 'Pick/Ban Draft Mastery', desc: 'Building cohesive teamfight or split-push comps.' },
      { id: 'laning', label: 'Wave Control & CS', desc: 'Freezing lanes, slow pushes & jungle tracking.' },
      { id: 'vision', label: 'Map Vision & Objectives', desc: 'Setting deep wards 60 seconds before Dragon/Baron spawns.' },
      { id: 'teamfight', label: '5v5 Teamfight Comms', desc: 'Clean target focus and peeling for carries under pressure.' }
    ]
  },
  {
    id: 'tacticalbreach',
    name: 'Tactical Breach — 5v5 Competitive FPS',
    category: 'Esports · Tactical Shooter',
    icon: '🎯',
    quizTopic: 'moba_fps',
    foundCost: 1000,
    entryFee: 280,
    prizeBase: 1620,
    referenceTag: 'Round-Based Economy Tactical FPS',
    rivals: ['A-Site Phantoms', 'Eco-Round Bandits', 'Clutch Kings Five'],
    skills: [
      { id: 'aim', label: 'Crosshair & Aim Mechanics', desc: 'Head-level pre-aim and crisp spray control.' },
      { id: 'utility', label: 'Smokes, Flashes & Executes', desc: 'Coordinated site takes that deny defender sightlines.' },
      { id: 'economy', label: 'Round Economy Calls', desc: 'Knowing when to eco, force-buy, or save rifles.' },
      { id: 'trades', label: 'Trade Fragging & Clutch IQ', desc: 'Spacing pairs so no entry player dies for free.' }
    ]
  },
  {
    id: 'footballfc',
    name: 'Velvet United FC — Pro Football Club',
    category: 'Traditional Sport · Football / Soccer',
    icon: '⚽',
    quizTopic: 'sports',
    foundCost: 1350,
    entryFee: 380,
    prizeBase: 2150,
    referenceTag: 'European League Football Club Management',
    rivals: ['Metro Athletic FC', 'Royal Harbor City', 'Ironbridge Rovers'],
    skills: [
      { id: 'tactics', label: 'Formation & Pressing Traps', desc: 'Coordinated high press, transition shape & xG creation.' },
      { id: 'fitness', label: 'Squad Fitness & Rotation', desc: 'Preventing hamstring burnout during congested fixture weeks.' },
      { id: 'setpieces', label: 'Set Pieces & Finishing', desc: 'Near-post corners and clinical box movement.' },
      { id: 'dressingroom', label: 'Locker Room Unity', desc: 'Keeping star egos aligned when rotating the starting XI.' }
    ]
  },
  {
    id: 'metrohoops',
    name: 'Spotlight Hoops — Pro Basketball Club',
    category: 'Traditional Sport · Basketball',
    icon: '🏀',
    quizTopic: 'sports',
    foundCost: 1200,
    entryFee: 340,
    prizeBase: 1950,
    referenceTag: 'Pro Arena Basketball Franchise',
    rivals: ['Downtown Skyline', 'Harbor Rim Breakers', 'Gold Coast Clutch'],
    skills: [
      { id: 'spacing', label: 'Floor Spacing & Shooting', desc: 'Stretching defenses with 3-point gravity and drive-and-kick.' },
      { id: 'pnr', label: 'Pick-and-Roll Execution', desc: 'Reading drop coverage, switches & short-roll passes.' },
      { id: 'defense', label: 'Defensive Rotations', desc: 'Help-side rim protection and closing out shooters.' },
      { id: 'clutch', label: 'Late-Clock ATO Plays', desc: 'Drawing up crisp After-Timeout buckets in the final 2 minutes.' }
    ]
  }
];

// =========================================================================
// 5. REALISTIC TOPIC KNOWLEDGE QUIZ BANKS (CREW PREP BRIEFINGS!)
// Each question tests real craft; knowing your topic = massive boost,
// bluffing cluelessly = realistic hilarious/painful fallout + real-world lesson!
// =========================================================================
export const TOPIC_QUIZ_BANKS = {
  rts: [
    {
      id: 'rts-1',
      speaker: 'StarForge II Captain',
      q: 'Our Swarm player keeps missing worker & larval production cycles during frontline fights, floating 1,800 unspent minerals at minute 7. What is ACTUALLY losing us the mid-game?',
      options: [
        { label: 'Unspent resources = missing army units — fix macro cycles before fancy micro.', ok: true },
        { label: 'Saving 1,800 minerals for interest rate bonuses is smart economic play.', ok: false },
        { label: 'Stop building workers at 18 so supply stays open for heroes.', ok: false },
        { label: 'Sell our natural expansion to buy higher mouse DPI.', ok: false }
      ],
      lesson: 'In competitive RTS (like StarCraft II), floating unspent resources while missing production cycles is the #1 killer — "more stuff beats less stuff."'
    },
    {
      id: 'rts-2',
      speaker: 'RTS Head Analyst',
      q: 'Our early scout enters the opponent\'s main base at 1:45 and sees ZERO barracks/gateways inside their walls and a second gas taken early. What should we immediately suspect?',
      options: [
        { label: 'Hidden proxy buildings or fast stealth/air cheese nearby — scout the map and prepare defense!', ok: true },
        { label: 'They forgot how to play — skip defense and take 3 greedy bases with zero units.', ok: false },
        { label: 'They are playing a pure peaceful diplomacy build.', ok: false },
        { label: 'Immediately surrender because missing buildings means they hacked.', ok: false }
      ],
      lesson: 'In RTS scouting, what is MISSING from an opponent\'s base is just as important as what is there — missing core production screams proxy rush or fast tech cheese!'
    },
    {
      id: 'rts-3',
      speaker: 'Terran/Bio Specialist',
      q: 'The opponent\'s Mech player is turtling hard on 3 bases behind Siege Artillery and anti-air turrets. How do you realistically break a turtle without throwing your army away?',
      options: [
        { label: 'Deny their 4th base, expand across the whole map, starve their resources, and use mobility/air-siege tech.', ok: true },
        { label: 'A-move all ground infantry straight up a narrow ramp into sieged splash artillery.', ok: false },
        { label: 'Stay on 2 bases yourself and wait 40 minutes doing nothing.', ok: false },
        { label: 'Delete your workers to make room for pure melee scouts.', ok: false }
      ],
      lesson: 'Classic RTS maxim: "When your opponent attacks, defend; when they defend/turtle, expand!" Map control and starving their next expansion breaks turtles cleanly.'
    },
    {
      id: 'rts-4',
      speaker: 'Swarm Macro Coach',
      q: 'Why do pro Swarm players obsess over spreading organic creep tumors across the map?',
      options: [
        { label: 'Free map vision plus huge movement speed bonus for flanking and defending drops.', ok: true },
        { label: 'It automatically destroys enemy buildings on contact.', ok: false },
        { label: 'It earns double gold per minute like a city builder.', ok: false },
        { label: 'Purely cosmetic so the broadcast looks cooler.', ok: false }
      ],
      lesson: 'Creep provides map-wide vision (spotting push timings early) and mobility speed so Swarm armies can surround opponents in open space.'
    },
    {
      id: 'rts-5',
      speaker: 'Psionic Strategist',
      q: 'Our opponent is massing clumped-up ranged infantry that shred single-target units. What unit role swings the fight?',
      options: [
        { label: 'Area-of-effect splash damage (Storms / Artillery / Rolling Bombs) combined with a sturdy frontline.', ok: true },
        { label: 'Build zero splash and trickle units in one-by-one.', ok: false },
        { label: 'Stop researching weapon/armor upgrades because they barely matter.', ok: false },
        { label: 'Keep all units parked inside our main mineral line.', ok: false }
      ],
      lesson: 'Army composition counters matter enormously: clumped high-DPS infantry melt against AoE splash damage unless the opponent splits them impeccably.'
    },
    {
      id: 'rts-6',
      speaker: 'Performance Psychologist',
      q: 'Our ace player just lost Game 1 of a Best-of-5 to an unexpected 3-minute cannon/bunker rush. What is your coaching call between maps?',
      options: [
        { label: 'Reset breathing, laugh off the cheese, and lock in a clean standard scouting check for Map 2.', ok: true },
        { label: 'Yell at them in the booth and demand they revenge-cheese blindly on Map 2.', ok: false },
        { label: 'Tell them to disable the minimap so they stop getting distracted.', ok: false },
        { label: 'Change their hotkeys mid-series to confuse the opponent.', ok: false }
      ],
      lesson: 'Emotional tilt loses more Best-of-5 esports series than mechanics. Resetting cleanly after early cheese stops a 1-map fluke from becoming a 0-3 sweep.'
    }
  ],

  cards: [
    {
      id: 'card-1',
      speaker: 'TavernStone Captain',
      q: 'We\'re piloting a fast Aggro deck against a heavy Control deck that runs a massive board-wipe spell on Turn 5. What\'s the winning Turn-4 play?',
      options: [
        { label: 'Keep enough pressure on board to force the wipe, while holding reload/burn in hand instead of overcommitting.', ok: true },
        { label: 'Dump every single minion from our hand onto the board right before Turn 5.', ok: false },
        { label: 'Skip Turns 1 through 4 so they have nothing to clear.', ok: false },
        { label: 'Use our direct burn spells on their harmless 1/1 token.', ok: false }
      ],
      lesson: 'Playing around key board-clear mana turns separates ladder regulars from champions: apply lethal pressure without emptying your reload into an obvious wipe.'
    },
    {
      id: 'card-2',
      speaker: 'Tournament Analyst',
      q: 'In a Best-of-5 Conquest tournament (bring 4 decks, ban 1, must win with all 3 remaining), our opponent brought 3 fast Aggro decks and 1 Control deck. Our lineup is 3 greedy Combo decks. Who should we ban or target?',
      options: [
        { label: 'Ban their fastest lethal Aggro counter and tune our plays to farm their slower deck if possible.', ok: true },
        { label: 'Ban their weakest deck so we have to face all 3 of our worst matchups.', ok: false },
        { label: 'Concede Game 1 immediately to hide our card backs.', ok: false },
        { label: 'Swap out all cheap cards for 10-mana dragons so our curve looks intimidating.', ok: false }
      ],
      lesson: 'In Conquest format, you either ban your lineup\'s single worst counter OR build a lineup specifically to "target" and defeat one vulnerable deck in their lineup.'
    },
    {
      id: 'card-3',
      speaker: 'Deckbuilding Coach',
      q: 'Why does mastering the opening Mulligan (choosing which starting cards to keep or redraw) raise win-rate more than adding one flashy legendary finisher?',
      options: [
        { label: 'You play your opening 3 turns in 100% of games — curving out smoothly prevents getting snowballed.', ok: true },
        { label: 'Redrawing cards gives you bonus mana crystals on Turn 1.', ok: false },
        { label: 'You should always keep 8-mana cards in your opening hand so you don\'t forget them.', ok: false },
        { label: 'The mulligan is purely random and has zero strategic impact.', ok: false }
      ],
      lesson: 'Every single game has Turns 1–3, whereas many games end before Turn 10. Disciplined matchup-specific mulligans are the highest-EV skill in digital card games.'
    },
    {
      id: 'card-4',
      speaker: 'Tempo Specialist',
      q: 'We\'re behind on board and our deck has zero healing left, while the opponent is at 9 HP. How do we "play to our outs"?',
      options: [
        { label: 'Stop making passive value trades that guarantee a slow loss — set up a 2-turn lethal line and force them to have answers.', ok: true },
        { label: 'Trade every minion defensively forever until we run out of cards and die anyway.', ok: false },
        { label: 'Wait until we draw every card in our deck before attacking face.', ok: false },
        { label: 'Spend all mana emoting to intimidate the opponent.', ok: false }
      ],
      lesson: 'Recognizing "Who\'s the Beatdown?" and playing to your outs — switching from safe value to aggressive win conditions when behind — steals unwinnable games.'
    },
    {
      id: 'card-5',
      speaker: 'Meta Scout',
      q: 'What does "Tempo vs. Card Advantage (Value)" actually mean in a card match?',
      options: [
        { label: 'Tempo = board pressure & mana efficiency right now; Value = squeezing more total cards/resources over a long game.', ok: true },
        { label: 'Tempo is how fast you click the End Turn button.', ok: false },
        { label: 'Card Advantage means having the most expensive holographic skins.', ok: false },
        { label: 'They are the exact same stat under two names.', ok: false }
      ],
      lesson: 'Knowing whether a matchup is decided by early board Tempo or late-game Card Value dictates every single trade, draw spell, and removal choice.'
    }
  ],

  mygm: [
    {
      id: 'gm-1',
      speaker: 'Head Wrestling Booker',
      q: 'Our top Hero (Face) and top Villain (Heel) are locked in a hot Level-3 rivalry, but both are down to 35% stamina two weeks before the PPV blowoff. What\'s the smart MyGM booking move?',
      options: [
        { label: 'Book a fiery mic Promo or Call-Out segment to keep rivalry heat climbing while letting their bodies recover!', ok: true },
        { label: 'Throw them both into an exhausting 30-minute Steel Cage match tonight anyway.', ok: false },
        { label: 'Cancel the rivalry and put them in a friendly tag team with zero explanation.', ok: false },
        { label: 'Fine them both for being tired.', ok: false }
      ],
      lesson: 'In pro-wrestling booking (and MyGM!), promos keep feuds red-hot at ZERO stamina cost so your stars arrive healthy for a 5★ PPV blowoff.'
    },
    {
      id: 'gm-2',
      speaker: 'Show Producer',
      q: 'Why do experienced wrestling bookers put a crisp, high-energy High-Flyer vs. Powerhouse match as the Opening Match?',
      options: [
        { label: 'A hot opener wakes up the arena, sets the show\'s pacing, and creates classic size-vs-speed class synergy.', ok: true },
        { label: 'Because nobody watches the Main Event anymore.', ok: false },
        { label: 'To exhaust the crowd completely before the titles come out.', ok: false },
        { label: 'Putting two slow mirror-style brawlers first guarantees higher ratings.', ok: false }
      ],
      lesson: 'A great card is a roller coaster: hot Opener to ignite the arena, compelling Mid-Card / Promo to build drama, and an unforgettable Championship Main Event.'
    },
    {
      id: 'gm-3',
      speaker: 'Rivalry Writer',
      q: 'Why does a classic Face (Hero) vs. Heel (Villain) match almost always outdraw a Face vs. Face match with casual fans?',
      options: [
        { label: 'Clear emotional stakes: fans know who to cheer for and who they are dying to see get humbled.', ok: true },
        { label: 'Heels are legally allowed to bring extra ring ropes.', ok: false },
        { label: 'Faces aren\'t allowed to win Championship belts.', ok: false },
        { label: 'Villains cost less electricity for entrance lighting.', ok: false }
      ],
      lesson: 'Clear alignment contrast gives the crowd an emotional hook immediately — and makes a surprise Heel Turn promo land like lightning!'
    },
    {
      id: 'gm-4',
      speaker: 'Broadcast Director',
      q: 'Rival promotion Titan Apex Pro just stole TV share with a surprise title change. How do we counter-program next week without blowing our entire budget?',
      options: [
        { label: 'Build a Level-3+ grudge match with a Championship on the line, complementary styles, and upgraded broadcast production.', ok: true },
        { label: 'Spend every last dollar on pyro for a zero-rivalry squash match.', ok: false },
        { label: 'Book four identical mirror matches in a row.', ok: false },
        { label: 'Drop all promos and leave half the card blank.', ok: false }
      ],
      lesson: 'Ratings wars are won by consistent card architecture: build feuds cheaply on weekly TV, upgrade broadcast/arena assets, and cash in big on Title Blowoffs.'
    },
    {
      id: 'gm-5',
      speaker: 'Locker Room Veteran',
      q: 'What makes a Championship Title actually feel prestigious and draw big money?',
      options: [
        { label: 'Defending it in meaningful, high-rated Main Events against credible challengers built up through wins & promos.', ok: true },
        { label: 'Hot-potatoing the belt to a new random winner every 3 days.', ok: false },
        { label: 'Never defending it on camera for a whole year.', ok: false },
        { label: 'Giving every single person on the roster their own identical belt.', ok: false }
      ],
      lesson: 'Title prestige comes from scarcity and great defenses — when challengers earn their shot through promos and feuds, the Championship Main Event prints money.'
    }
  ],

  casting_tv: [
    {
      id: 'cast-1',
      speaker: 'Executive Showrunner',
      q: 'Two auditioning singers have awesome individual voices, but we\'re casting a duet showcase. What separates a true Casting Director from an amateur?',
      options: [
        { label: 'Running a live chemistry read together to see how they listen, react, and elevate each other in real time.', ok: true },
        { label: 'Only reading their follower counts and never putting them in the same room.', ok: false },
        { label: 'Hiring whoever shouts the loudest during the warmup.', ok: false },
        { label: 'Picking outfits first and worrying about vocals later.', ok: false }
      ],
      lesson: 'On-screen chemistry cannot be guessed from headshots alone — live chemistry reads reveal who truly sparks together.'
    },
    {
      id: 'cast-2',
      speaker: 'Reality TV Story Producer',
      q: 'Our casting show\'s audition episode feels flat in the edit even though the talent is strong. What brings viewers emotionally inside the room?',
      options: [
        { label: 'Clear personal stakes: show WHY this audition matters to the artist right before they hit the stage.', ok: true },
        { label: 'Cut all backstage stories and play 45 minutes of judges eating lunch.', ok: false },
        { label: 'Use zero audience reaction shots and mute the room acoustics.', ok: false },
        { label: 'Hide the results until next season.', ok: false }
      ],
      lesson: 'Audiences fall in love with stakes and transformation — 30 seconds of honest backstage vulnerability doubles the emotional punch of a performance.'
    },
    {
      id: 'cast-3',
      speaker: 'Audio & Lighting Director',
      q: 'An amateur casting show puts contestants under harsh green fluorescent lights with a distant camera mic. Why does the episode instantly feel cheap?',
      options: [
        { label: 'Crisp audio and flattering three-point key/rim lighting create 80% of "prestige TV" polish.', ok: true },
        { label: 'Viewers prefer echoing audio because it feels indie.', ok: false },
        { label: 'Lighting doesn\'t matter if the logo is shiny.', ok: false },
        { label: 'Harsh overhead shadows always make portraits look glamorous.', ok: false }
      ],
      lesson: 'Broadcast polish comes down to clean vocal mics and warm three-point lighting with subtle separation backlight — viewers judge quality in 3 seconds.'
    },
    {
      id: 'cast-4',
      speaker: 'Talent Agent',
      q: 'A breakout finalist freezes mid-audition from nerves. How does a boss host handle it live on set?',
      options: [
        { label: 'Slow the room down, offer water and a calm reset beat, and let them restart with dignity — often creating the clip of the night.', ok: true },
        { label: 'Mock them brutally on camera so other talent refuses to sign with you.', ok: false },
        { label: 'Cut the power and escort them out immediately.', ok: false },
        { label: 'Pretend nothing happened and score them 0/10.', ok: false }
      ],
      lesson: 'Psychological safety gets extraordinary takes out of performers and earns a reputation that attracts A-list talent to your agency.'
    }
  ],

  after_dark: [
    {
      id: 'ad-1',
      speaker: 'Intimacy Coordinator',
      q: 'Before cameras roll on a sensual After-Dark casting showcase or boudoir revue, what MUST happen on set with every single performer?',
      options: [
        { label: 'Verified age/ID compliance, signed written boundaries & consent choreography, closed set, and an immediate pause word.', ok: true },
        { label: 'Skip paperwork and improvise surprise boundaries live once cameras start rolling.', ok: false },
        { label: 'Invite 40 random tourists backstage to watch rehearsals.', ok: false },
        { label: 'Wait until after filming to ask what performers were comfortable with.', ok: false }
      ],
      lesson: 'Top-tier adult glamour & intimacy productions are built on airtight legal compliance, closed sets, crystal-clear consent, and real intimacy coordination.'
    },
    {
      id: 'ad-2',
      speaker: 'Director of Photography',
      q: 'We want our Midnight Velvet After-Dark showcase to look hypnotic, luxurious, and sensual instead of harsh and tacky. What lighting & pacing wins?',
      options: [
        { label: 'Warm amber/crimson key lights, soft diffusion, silhouette shadows, and unhurried anticipation.', ok: true },
        { label: 'Blinding hospital-white floodlights straight into the face at maximum brightness.', ok: false },
        { label: 'Rapid strobe cuts every 0.3 seconds so nobody can focus.', ok: false },
        { label: 'Zero music and shaky handheld phone zoom.', ok: false }
      ],
      lesson: 'True sensuality in cinema and live cabaret lives in shadow, warm color contrast, music tempo, and anticipation — mystery is far sexier than harsh floodlights.'
    },
    {
      id: 'ad-3',
      speaker: 'VIP Lounge Producer',
      q: 'A VIP guest at our After-Dark Velvet Revue crosses a verbal boundary with one of our headline performers. What is your immediate Boss move?',
      options: [
        { label: 'Back your performer 100%, have security discreetly enforce house rules or remove the guest, and check in with your star.', ok: true },
        { label: 'Tell the performer to ignore it because the guest bought expensive champagne.', ok: false },
        { label: 'Turn it into a shouting match over the club PA microphone.', ok: false },
        { label: 'Blame the performer for being charismatic.', ok: false }
      ],
      lesson: 'Elite velvet lounges and adult agencies protect their talent fiercely — when performers know you enforce boundaries without hesitation, loyalty and performances soar.'
    },
    {
      id: 'ad-4',
      speaker: 'Casting Agent',
      q: 'When running an After-Dark casting audition for high-chemistry leads, what actually creates magnetic screen presence?',
      options: [
        { label: 'Eye contact, grounded confidence, rhythmic banter, and genuine mutual trust between scene partners.', ok: true },
        { label: 'Forcing awkward scripted clichés with zero warm-up conversation.', ok: false },
        { label: 'Rushing performers straight onto stage 30 seconds after arriving.', ok: false },
        { label: 'Ignoring their personal energy and dynamic completely.', ok: false }
      ],
      lesson: 'Magnetic allure is rooted in comfort, eye contact, and trust — great casting directors create a relaxed room where real chemistry shines naturally.'
    }
  ],

  gamemaker: [
    {
      id: 'dev-1',
      speaker: 'Lead Gameplay Engineer',
      q: 'Playtesters say our game\'s controls feel "floaty and dull" even though the core math is solid. What actually fixes Game Feel ("Juice")?',
      options: [
        { label: 'Crisp input response, snappy audio feedback, subtle hit-stop/screen punch, and clear visual cues on every action.', ok: true },
        { label: 'Add 60 pages of text lore tutorials before letting them press a button.', ok: false },
        { label: 'Add an artificial 400ms delay to every button press for realism.', ok: false },
        { label: 'Make the menu font three times smaller.', ok: false }
      ],
      lesson: 'Great game feel comes from immediate input response paired with crisp audio, micro-animations, and unmistakable feedback.'
    },
    {
      id: 'dev-2',
      speaker: 'Executive Producer',
      q: 'We\'re 3 weeks from launch and marketing demands we bolt on an untested 64-player online Battle Royale mode. What\'s the smart studio call?',
      options: [
        { label: 'Cut the scope creep, polish the core loop & bug-fix relentlessly, and save big new modes for a post-launch update.', ok: true },
        { label: 'Say yes, crunch the team 90 hours a week, and ship broken servers on Day 1.', ok: false },
        { label: 'Delete the single-player mode completely to fit it in.', ok: false },
        { label: 'Ship without QA testing and hope nobody notices crashes.', ok: false }
      ],
      lesson: 'Scope discipline makes legendary indie games — a tightly polished core game earns Overwhelmingly Positive reviews, while bloated rushed launches tank.'
    },
    {
      id: 'dev-3',
      speaker: 'UX & Multi-Device Lead',
      q: 'We\'re releasing cross-platform on PC, Phone, and Console TV. What UX mistake ruins multi-device games immediately?',
      options: [
        { label: 'Tiny unclickable buttons on phones, missing controller focus navigation on TV, and cluttered HUD text.', ok: true },
        { label: 'Supporting touch, keyboard, and gamepad seamlessly.', ok: false },
        { label: 'Scaling font size up so players can read from the couch.', ok: false },
        { label: 'Giving clear button prompts for each control scheme.', ok: false }
      ],
      lesson: 'Every platform has a viewing distance and input rhythm: thumb zones for phones, instant hover/shortcuts for PC, and clean D-Pad focus for TV controllers.'
    },
    {
      id: 'dev-4',
      speaker: 'Monetization Designer',
      q: 'Players love our competitive strategy game. Which business model builds long-term fan trust and word-of-mouth?',
      options: [
        { label: 'Fair upfront price or pure cosmetic skins/expansions — never selling pay-to-win power over rivals.', ok: true },
        { label: 'Charge $5 every time a player wants to reload their weapon or heal stamina.', ok: false },
        { label: 'Put unskippable 60-second pop-up ads in the middle of boss fights.', ok: false },
        { label: 'Hide the save-game button behind a monthly VIP subscription.', ok: false }
      ],
      lesson: 'Respecting players\' time and competitive fairness creates lifelong fans and organic word-of-mouth that no ad budget can buy.'
    }
  ],

  moba_fps: [
    {
      id: 'mf-1',
      speaker: 'MOBA / FPS Head Coach',
      q: 'In a 5v5 Tactical FPS, our team just lost the pistol round cleanly and has low cash while the enemy has full rifles & armor. What\'s the disciplined economy call?',
      options: [
        { label: 'Coordinate an Eco / Save round together so all 5 players can full-buy rifles & full utility next round.', ok: true },
        { label: 'Have 2 players force-buy SMGs alone while 3 players save with pistols.', ok: false },
        { label: 'Never buy smokes or flashes — only buy sniper rifles with zero armor.', ok: false },
        { label: 'Run straight down middle alone one by one every 10 seconds.', ok: false }
      ],
      lesson: 'Synchronized team economy wins tactical shooters: buying together ensures your squad fights on equal gear and full utility instead of bleeding 4 rounds in a row.'
    },
    {
      id: 'mf-2',
      speaker: 'MOBA Strategist',
      q: 'A major Map Objective (Dragon / Baron) spawns in 50 seconds. What should our Support & Jungler do RIGHT NOW?',
      options: [
        { label: 'Push mid wave for priority, clear enemy wards, and establish deep river vision BEFORE the enemy arrives.', ok: true },
        { label: 'Recall to base at 0:05 and face-check the dark river bush blindly.', ok: false },
        { label: 'Chase an enemy tank across the opposite side of the map for 30 seconds.', ok: false },
        { label: 'Sell all wards to buy slightly faster boots.', ok: false }
      ],
      lesson: 'Objectives in 5v5 MOBAs are won 45–60 seconds BEFORE they spawn through lane priority and vision control.'
    },
    {
      id: 'mf-3',
      speaker: 'In-Game Leader (IGL)',
      q: 'What does "Trade Fragging" mean when executing onto a bomb site in a 5v5 shooter?',
      options: [
        { label: 'Moving in tight pairs so if the entry player falls, the second player immediately eliminates the defender.', ok: true },
        { label: 'Swapping guns with the enemy team in the middle of the map.', ok: false },
        { label: 'Waiting in spawn until all four teammates die first.', ok: false },
        { label: 'Aiming strictly at the floor to avoid flashbangs.', ok: false }
      ],
      lesson: 'Good spacing turns 1v1 duels into 2v1 trades — attackers open bomb sites by making every defender kill immediately punishable.'
    },
    {
      id: 'mf-4',
      speaker: 'Draft Analyst',
      q: 'In 5v5 MOBA Pick/Ban phase, our opponent drafted 4 melee dive champions with low range. What wins the draft?',
      options: [
        { label: 'Disengage, crowd-control peel, and AoE counter-engage that punishes them every time they clump in.', ok: true },
        { label: 'Pick 5 squishy immobile marksmen with zero crowd control.', ok: false },
        { label: 'Ban our own captain\'s best champion by mistake.', ok: false },
        { label: 'Ignore synergies and pick champions purely alphabetically.', ok: false }
      ],
      lesson: 'Great drafts think in win-conditions and counter-synergies — punishing predictable enemy compositions before the match even loads.'
    }
  ],

  sports: [
    {
      id: 'sp-1',
      speaker: 'First-Team Tactical Coach',
      q: 'We have 3 high-intensity matches in 7 days and our star winger is in the red fatigue zone before a weekend derby. What\'s the pro sports call?',
      options: [
        { label: 'Rotate smartly mid-week or cap their minutes at 60 so they peak explosively without a 6-week hamstring tear.', ok: true },
        { label: 'Play them all 270 minutes plus extra sprint drills at midnight.', ok: false },
        { label: 'Bench the goalkeeper instead to save team stamina.', ok: false },
        { label: 'Skip warm-ups so the squad saves energy.', ok: false }
      ],
      lesson: 'Modern sports science proves smart squad rotation prevents soft-tissue injuries and keeps pressing intensity high in crunch fixtures.'
    },
    {
      id: 'sp-2',
      speaker: 'Basketball Offensive Coordinator',
      q: 'The opponent is packing 4 defenders inside the paint to shut down our driving star. What tactical adjustment opens the floor?',
      options: [
        { label: 'Sub in 3-point shooters for floor spacing and run drive-and-kick / Pick-and-Pop actions to punish the crowded paint.', ok: true },
        { label: 'Crowd all 5 of our players inside the paint too.', ok: false },
        { label: 'Forbid passing and shoot contested fadeaways from half-court.', ok: false },
        { label: 'Stop playing defense to conserve energy for dunks.', ok: false }
      ],
      lesson: 'Spacing is the oxygen of modern basketball — threatening the 3-point arc stretches defenders out and opens clean lanes to the rim.'
    },
    {
      id: 'sp-3',
      speaker: 'Analytics Director',
      q: 'Our football club took 24 shots from 35 yards out and lost 1-0 to a team that took 4 shots inside the six-yard box. What does xG (Expected Goals) tell us?',
      options: [
        { label: 'Shot QUALITY beats shot volume — we need patience, cutbacks, and better chance creation inside the box.', ok: true },
        { label: 'We should shoot from 45 yards out next match to reach 40 shots.', ok: false },
        { label: 'Our goalkeeper should take free kicks from our own half.', ok: false },
        { label: 'Stats are meaningless; keep doing the exact same thing.', ok: false }
      ],
      lesson: 'High-percentage chances inside the box convert far more reliably than speculative long shots — xG diagnoses chance quality vs lucky finishing.'
    },
    {
      id: 'sp-4',
      speaker: 'Club Captain',
      q: 'We\'re leading by 1 point / 1 goal with 90 seconds left against a desperate opponent. What separates championship squads?',
      options: [
        { label: 'Calm game management: protect possession, execute rehearsed late-clock sets, and eliminate careless fouls/turnovers.', ok: true },
        { label: 'Panic and throw reckless full-court passes immediately.', ok: false },
        { label: 'Celebrate with the fans before the final whistle blows.', ok: false },
        { label: 'Leave the opponent\'s best shooter wide open in the corner.', ok: false }
      ],
      lesson: 'Championship teams drill end-game execution so composure, possession protection, and clock management become automatic under roaring crowds.'
    }
  ],
  bonus_general: [
    {
      id: 'bg-1',
      speaker: 'Production Director',
      q: 'Your live TV broadcast loses its main stage camera 2 minutes before going on air. What keeps viewers completely hooked?',
      options: [
        { label: 'Cut smoothly to the roaming handheld cam + close-up audience reactions while tech swaps the backup feed silently.', ok: true },
        { label: 'Show a blank error screen and tell everyone to refresh.', ok: false },
        { label: 'Cancel the entire premiere and blame the interns on live audio.', ok: false },
        { label: 'Turn off all stage lighting so nobody notices.', ok: false }
      ],
      lesson: 'Great live television hides technical chaos behind intentional camera pacing and confident host banter.'
    },
    {
      id: 'bg-2',
      speaker: 'Wrestling Head Booker',
      q: 'A surprise returning legend enters to massive cheers (like a gong hitting or an iconic eyebrow raise). When should they deliver their big promo?',
      options: [
        { label: 'Let the crowd soak in the entrance pop for 20 seconds, then drop a crisp, memorable challenge that sets up the PPV main event.', ok: true },
        { label: 'Whisper a 14-minute legal contract reading before the music finishes.', ok: false },
        { label: 'Walk straight back backstage without saying a word or looking at anyone.', ok: false },
        { label: 'Interrupt the lights by unplugging the entire arena PA system.', ok: false }
      ],
      lesson: 'Great booking lets iconic crowd reactions breathe — silence and timing multiply star power.'
    },
    {
      id: 'bg-3',
      speaker: 'Lead Gameplay Programmer',
      q: 'Players on Xbox say your arcade tennis paddle feels choppy and Bejeweled won\'t respond to the analog stick. What fixes game feel immediately?',
      options: [
        { label: 'Poll continuous 60fps analog stick axes with smooth velocity interpolation, DAS/ARR cursor repeat, and crisp impact hitstop!', ok: true },
        { label: 'Force players to type pixel coordinates into a text box.', ok: false },
        { label: 'Cap the game at 10 frames per second so it looks "cinematic".', ok: false },
        { label: 'Remove all controller input entirely.', ok: false }
      ],
      lesson: 'Console game feel lives in 60fps continuous input polling, responsive curves, visual feedback, and juicy micro-animations!'
    },
    {
      id: 'bg-4',
      speaker: 'Backstage Head Nurse',
      q: 'Halfway through a marathon charity musical rehearsal, a dancer complains of dizziness and dry mouth under hot stage lamps. What is the smart leader\'s call?',
      options: [
        { label: 'Pause immediately, seat her safely, assess airway/breathing & vitals, hydrate steadily, and cool her down before deciding next steps.', ok: true },
        { label: 'Turn the stage spotlights brighter to test her endurance.', ok: false },
        { label: 'Hand her two energy drinks and ask for three backflips.', ok: false },
        { label: 'Ignore her until intermission.', ok: false }
      ],
      lesson: 'Real backstage leadership protects performers\' health first — calm clinical judgment saves both people and shows.'
    },
    {
      id: 'bg-5',
      speaker: 'Comedy Showrunner',
      q: 'Why do timeless sitcoms (like Friends, Modern Family, Brooklyn 99 & Scrubs) stay rewatchable decades later?',
      options: [
        { label: 'Distinct, lovable character chemistry where every joke grows naturally out of how those characters truly care about each other.', ok: true },
        { label: 'Explaining every single punchline with a 5-minute slide deck.', ok: false },
        { label: 'Replacing the cast with random strangers every 3 minutes.', ok: false },
        { label: 'Making sure nobody ever smiles or jokes.', ok: false }
      ],
      lesson: 'Heart + character contrast turns good jokes into unforgettable comfort television.'
    },
    {
      id: 'bg-6',
      speaker: 'Fighting Game Designer',
      q: 'What makes a 3v3 crossover fighting game (like Marvel vs. Capcom) feel electrifying to play online with friends?',
      options: [
        { label: 'Rollback netcode for zero-lag inputs, snappy assist tag combos, and clear visual hit-sparks!', ok: true },
        { label: 'Making every punch take 4 full seconds of loading screen.', ok: false },
        { label: 'Hiding both fighters\' health bars randomly.', ok: false },
        { label: 'Removing jump and block buttons.', ok: false }
      ],
      lesson: 'Crisp rollback netcode and expressive assist combos define legendary arcade fighters.'
    },
    {
      id: 'bg-7',
      speaker: 'Musical Vocal Coach',
      q: 'Before belting a huge showstopper like an emerald-spotlight soprano finale or Manila OPM ballad, what protects the singer\'s voice?',
      options: [
        { label: 'Warm hydration (like calamansi-honey water), gentle straw-humming warmups, and relaxed diaphragmatic breath support.', ok: true },
        { label: 'Screaming at maximum volume for 20 minutes with zero water.', ok: false },
        { label: 'Drinking ice-cold soda right before stepping on stage.', ok: false },
        { label: 'Using numbing throat spray so you can\'t feel vocal strain.', ok: false }
      ],
      lesson: 'Sustainable powerhouse vocals come from hydration, warmups, and support — never forcing swollen cords.'
    },
    {
      id: 'bg-8',
      speaker: 'Film Executive Producer',
      q: 'After a beloved cinematic climax, how do you avoid "Phase 4/5 fatigue" with your studio\'s next movie slate?',
      options: [
        { label: 'Lock tight, heartfelt scripts BEFORE filming, keep practical stakes personal, and never force viewers to watch 6 homework spin-offs!', ok: true },
        { label: 'Rush $300M of unfinished CGI into theaters with no ending written.', ok: false },
        { label: 'Make every serious emotional moment immediately undercut by a cringe joke.', ok: false },
        { label: 'Tease 12 post-credit villains you never plan to use.', ok: false }
      ],
      lesson: 'Audiences never get tired of great characters and real emotional stakes — they only get tired of rushed assembly-line homework!'
    }
  ]
};

const CREW_QUIZ_SEEN_KEY = 'velvet_seen_crew_q_v1';

export function pickQuizQuestions(topic, count = 3, seenIds = []) {
  const topicBank = TOPIC_QUIZ_BANKS[topic] || TOPIC_QUIZ_BANKS.mygm;
  const fullBank = [...topicBank, ...(TOPIC_QUIZ_BANKS.bonus_general || [])];

  let storedSeen = [];
  try {
    const raw = localStorage.getItem(CREW_QUIZ_SEEN_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed[topic])) storedSeen = parsed[topic];
    }
  } catch {}

  const allSeen = new Set([...seenIds, ...storedSeen]);
  let unseen = fullBank.filter((q) => !allSeen.has(q.id));
  let pool;
  if (unseen.length >= count) {
    pool = [...unseen];
  } else {
    // Exhausted full deck — serve remaining unseen first, then start a clean fresh shuffled cycle!
    const recycled = fullBank.filter((q) => allSeen.has(q.id));
    for (let i = recycled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [recycled[i], recycled[j]] = [recycled[j], recycled[i]];
    }
    pool = [...unseen, ...recycled];
    storedSeen = [];
  }

  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const chosen = pool.slice(0, Math.min(count, pool.length));
  try {
    const raw = localStorage.getItem(CREW_QUIZ_SEEN_KEY);
    const map = raw ? JSON.parse(raw) : {};
    map[topic] = [...new Set([...storedSeen, ...chosen.map((q) => q.id)])];
    localStorage.setItem(CREW_QUIZ_SEEN_KEY, JSON.stringify(map));
  } catch {}

  return chosen.map((q) => {
    const opts = [...q.options];
    for (let i = opts.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [opts[i], opts[j]] = [opts[j], opts[i]];
    }
    return { ...q, options: opts };
  });
}
