// Velvet & Spotlight — 💑 Couple's Quality-Time, Loving Compromise & Mood Matcher Data
// Built so couples can genuinely enjoy playing together EVEN WHEN they disagree or
// want totally different things — turning differences into creative hybrids, fair turns & laughs!

export const COUPLE_DILEMMAS = [
  {
    id: 'friday_gala_vibe',
    icon: '🥂',
    title: 'Tonight\'s Studio Theme: Glamour vs. Cozy vs. Wild?',
    prompt: 'Friday night at your shared lounge! You two have totally different instincts for tonight\'s vibe — pick honestly what YOU feel like!',
    options: [
      { id: 'glam', icon: '✨', label: 'Black-Tie Red Carpet Gala', short: 'High Glamour', tone: 'ambitious' },
      { id: 'cozy', icon: '🕯️', label: 'Intimate Candlelight Acoustic Night', short: 'Cozy Intimacy', tone: 'warm' },
      { id: 'wild', icon: '🔥', label: 'High-Energy Arcade, Karaoke & Chaos!', short: 'Playful Energy', tone: 'bold' }
    ],
    goldenBlend: {
      title: '✦ Velvet Two-Room Lounge Experience!',
      desc: 'Instead of choosing only one mood, you open BOTH spaces: acoustic candlelight & cocktails in the Velvet Parlor, plus roaring spotlight energy on the Main Stage! Guests rave that your venue has something magical for every mood.',
      cash: 680,
      rep: 6,
      coupleBond: 10,
      insight: 'Real-Life Couple Magic: Many "either/or" arguments turn into joyful "both/and" wins when you ask: "How can we honor the core heart of BOTH wishes?"'
    }
  },
  {
    id: 'budget_priority',
    icon: '💰',
    title: 'Studio Windfall: Invest Safe vs. Spoil the Cast vs. Big Gamble?',
    prompt: 'Your agency just cleared an unexpected $2,000 bonus! Where should your shared studio put that energy?',
    options: [
      { id: 'safe', icon: '🛡️', label: 'Upgrade Acoustics & Save Reserve', short: 'Smart Safety', tone: 'steady' },
      { id: 'care', icon: '💛', label: 'Throw a Gratitude Spa & Dinner for Cast', short: 'Heart & Care', tone: 'warm' },
      { id: 'bold', icon: '🚀', label: 'Fund a Daring New Musical / Spire Run!', short: 'Bold Ambition', tone: 'bold' }
    ],
    goldenBlend: {
      title: '✦ The 50 / 30 / 20 Power-Couple Allocation!',
      desc: 'You blend steady security with bold dreams — keeping a safety cushion while backing the exciting spark AND buying warm champagne for the crew. Both of you feel heard and excited!',
      cash: 740,
      rep: 5,
      coupleBond: 11,
      insight: 'Real-Life Money Harmony: Opposite instincts (one cautious planner, one bold dreamer) actually make couples STRONGER when neither dismisses the other\'s superpower.'
    }
  },
  {
    id: 'moral_crossroads_couple',
    icon: '⚖️',
    title: 'Shady VIP Offer: Clean Conscience vs. Fast Cash?',
    prompt: 'A wealthy backstage fixer offers triple payout to bump an indie singer off tonight\'s bill. One of you might smell easy money — the other protects your peace of mind.',
    options: [
      { id: 'clean', icon: '🕊️', label: 'Refuse Politely & Protect the Indie Artist', short: 'Pure Conscience', tone: 'clean' },
      { id: 'cash', icon: '🕶️', label: 'Take the Triple Payout & Use It Later', short: 'Shady Profit', tone: 'bold' },
      { id: 'clever', icon: '🎭', label: 'Negotiate: Keep the Indie Star AND Sell VIP Front Row!', short: 'Clever Middle', tone: 'clever' }
    ],
    goldenBlend: {
      title: '✦ Velvet Diplomacy — Zero Guilt, Full VIP Profit!',
      desc: 'Listening to both your practical drive AND your moral compass, you negotiate a genius third route: the indie singer keeps their spotlight AND the VIP pays premium for an exclusive private encore box!',
      cash: 820,
      rep: 7,
      coupleBond: 11,
      conscienceDelta: 8,
      insight: 'Real-Life Values Alignment: Listening to your partner\'s gut warning often saves you from regret — while honoring their ambition unlocks clever win-win deals.'
    }
  },
  {
    id: 'evening_pace',
    icon: '🛋️',
    title: 'After-Hours Pace: Unwind Quietly vs. Keep Playing?',
    prompt: 'The shows are wrapped! What sounds best for the rest of tonight together?',
    options: [
      { id: 'cuddle', icon: '🥂', label: 'Soft Blankets, Warm Tea & Quiet Talk', short: 'Gentle Sanctuary', tone: 'warm' },
      { id: 'arcade', icon: '🕹️', label: 'Playful Co-Op Tennis / Jewels Match!', short: 'Playful Competition', tone: 'playful' },
      { id: 'velvet', icon: '🎀', label: 'Candlelight Sensory / Everyday D/s Scene', short: 'Sensual Spark', tone: 'sensual' }
    ],
    goldenBlend: {
      title: '✦ Two-Chapter Evening — Play First, Soft Landing After!',
      desc: 'You set a joyful 15-minute playful spark first, then transition seamlessly into warm blankets, tea, and unhurried closeness. Nobody feels rushed and nobody feels bored!',
      cash: 420,
      rep: 4,
      coupleBond: 12,
      insight: 'Real-Life Energy Mismatch: When one partner wants cozy rest and the other wants stimulation, sequencing ("15 min playful, then cozy cuddle") makes BOTH feel treasured.'
    }
  },
  {
    id: 'casting_philosophy',
    icon: '🎬',
    title: 'Headline Casting: Star Power vs. Heartfelt Underdog?',
    prompt: 'One spot left on the Broadway poster! Do you cast the established box-office diva, the loyal rising underdog, or a daring duet?',
    options: [
      { id: 'star', icon: '👑', label: 'Cast the Proven Box-Office Headliner', short: 'Guaranteed Hit', tone: 'ambitious' },
      { id: 'underdog', icon: '🌱', label: 'Give the Hungry Rising Artist Their Break', short: 'Heart & Growth', tone: 'warm' },
      { id: 'duet', icon: '🎶', label: 'Re-Write Act II as a Showstopping Duet!', short: 'Creative Remix', tone: 'clever' }
    ],
    goldenBlend: {
      title: '✦ Mentor-and-Star Co-Headline Sensation!',
      desc: 'You pair the dazzling headliner with the rising underdog in a breathtaking duet — critics call it the boldest, most heartwarming casting coup of the season!',
      cash: 760,
      rep: 8,
      coupleBond: 10,
      insight: 'Real-Life Teamwork: When two people disagree on a choice, debate the IDEA together rather than debating each other — the remix is often better than either first draft.'
    }
  },
  {
    id: 'weekend_escape',
    icon: '🌃',
    title: 'Sunday Off: City Rooftop vs. Stay In Bed vs. Adventure?',
    prompt: 'Rare free Sunday! Where do you want to spend your afternoon together?',
    options: [
      { id: 'bed', icon: '☕', label: 'Lazy Breakfast in Bed & Zero Plans', short: 'Slow Morning', tone: 'warm' },
      { id: 'rooftop', icon: '🎾', label: 'Sky Club Rooftop Tennis & Brunch', short: 'Sunny Active', tone: 'playful' },
      { id: 'city', icon: '🛍️', label: 'Dress Up, Fine Bistro & Night Walk', short: 'City Glamour', tone: 'sensual' }
    ],
    goldenBlend: {
      title: '✦ Slow Morning + Golden-Hour Mini-Escape!',
      desc: 'No alarm until 10 AM (coffee in bed!), followed by a relaxed sunset outing with zero rush. Both your recharge battery AND your adventure spark end the day at 100%!',
      cash: 520,
      rep: 5,
      coupleBond: 12,
      insight: 'Real-Life Sunday Peace: Protecting a "no-rush morning" before doing an afternoon outing is one of the highest-happiness habits happy couples swear by.'
    }
  },
  {
    id: 'game_challenge_level',
    icon: '🥋',
    title: 'How Intense Should Tonight\'s Play Session Feel?',
    prompt: 'Sometimes one partner wants to push for Grandmaster 100% records while the other just wants to laugh and relax!',
    options: [
      { id: 'chill', icon: '🌿', label: 'Relaxed Story & Auto-Sim Vibe', short: 'Stress-Free Flow', tone: 'warm' },
      { id: 'balanced', icon: '✨', label: 'Fun Adaptive Co-Op Together', short: 'Sweet Spot', tone: 'clever' },
      { id: 'tryhard', icon: '🔥', label: 'High-Skill Pro / Grandmaster Challenge!', short: 'Competitive Heat', tone: 'bold' }
    ],
    goldenBlend: {
      title: '✦ Asymmetric Skill Harmony Active!',
      desc: 'Velvet & Spotlight automatically calibrates asymmetric Co-Op pacing AND lets each partner pick their own Live vs. Auto-Sim comfort — one partner can chase Grandmaster records while the other enjoys relaxed story choices right beside them!',
      cash: 500,
      rep: 5,
      coupleBond: 12,
      insight: 'Real-Life Gaming Together: You NEVER have to have the same skill level or intensity mood to have a blast together — cheering each other\'s style is half the fun!'
    }
  },
  {
    id: 'playful_dynamic_tone',
    icon: '👑',
    title: 'Everyday Dynamic Tonight: Who Takes the Wheel?',
    prompt: 'Tonight\'s little harmless game: who wants to take calm charge, who wants to switch off their brain, or should you trade back and forth?',
    options: [
      { id: 'p1_lead', icon: '👑', label: 'Player 1 Takes Calm Effortless Lead', short: 'P1 Leads', tone: 'lead' },
      { id: 'p2_lead', icon: '💎', label: 'Player 2 Calls Every Shot Tonight', short: 'P2 Leads', tone: 'yield' },
      { id: 'switch', icon: '⚖️', label: 'Playful Switch — Trade Control Every Scene!', short: 'Playful Switch', tone: 'switch' }
    ],
    goldenBlend: {
      title: '✦ Velvet Switch Choreography — Both Get Spoiled!',
      desc: 'One partner takes calm command of dinner & atmosphere; the other commands the music, games & aftercare — so BOTH of you feel cherished, relieved of stress, and delightfully surprised!',
      cash: 480,
      rep: 5,
      coupleBond: 13,
      insight: 'Real-Life D/s Flexibility: Even when two people both want to lead (or both want to relax!), splitting who leads WHICH part of the night creates effortless joy.'
    }
  }
];

export const COUPLE_MOOD_CATALOG = [
  {
    id: 'cozy_everyday',
    icon: '☕',
    label: 'Cozy Everyday & Harmless D/s',
    desc: 'Warm coffee lead, dinner charm, cozy sanctuary',
    launchAttr: 'data-open-everyday-hub="elena"',
    launchLabel: '☕ Launch Everyday Moments'
  },
  {
    id: 'arcade_fun',
    icon: '🕹️',
    label: 'Co-Op Tetris, Tennis & Jewels',
    desc: 'Playful couch Co-Op laughs & teamwork',
    launchAttr: 'data-open-arcade-hub',
    launchLabel: '🕹️ Launch Story Arcade'
  },
  {
    id: 'tactical_spire',
    icon: '🃏',
    label: 'Velvet Spire Deckbuilder (1–8P)',
    desc: 'Slay-the-Spire-2 tactical runs & AI companions',
    launchAttr: 'data-open-spire-hub',
    launchLabel: '🃏 Launch Velvet Spire'
  },
  {
    id: 'spicy_kink',
    icon: '🎀',
    label: 'Sensual Kink Playground (12 Kinks)',
    desc: 'Shibari, candlelight, praise, brat-taming & aftercare',
    launchAttr: 'data-open-kink-playground="elena"',
    launchLabel: '✨ Launch Kink Playground'
  },
  {
    id: 'karma_drama',
    icon: '⚖️',
    label: 'Legal vs. Illegal Drama & Karma',
    desc: 'Charity galas, shadow ops & future plot twists',
    launchAttr: 'data-open-conscience-hub',
    launchLabel: '⚖️ Open Karma & Ops'
  },
  {
    id: 'music_stage',
    icon: '🎤',
    label: 'Karaoke, Casting & Broadway Shows',
    desc: 'Host shows, date stars & direct musicals',
    launchAttr: 'data-nav="karaoke" data-close-modal',
    launchLabel: '🎤 Go to Karaoke Lounge'
  },
  {
    id: 'skill_dojo',
    icon: '🥋',
    label: 'High-Skill Mastery & Leaderboards',
    desc: 'Beat Personal Bests, Pro/GM Trials & MMR climb',
    launchAttr: 'data-open-mastery-dojo',
    launchLabel: '🥋 Open Mastery Dojo'
  },
  {
    id: 'relaxed_story',
    icon: '💑',
    label: 'Same-Screen Couple Story Scene',
    desc: 'Relaxed interactive choices side-by-side',
    launchAttr: 'data-start-coop-scene',
    launchLabel: '💑 Start 2P Story Scene'
  }
];

export function getDilemmaById(id) {
  return COUPLE_DILEMMAS.find((d) => d.id === id) || COUPLE_DILEMMAS[0];
}

export function getMoodById(id) {
  return COUPLE_MOOD_CATALOG.find((m) => m.id === id) || COUPLE_MOOD_CATALOG[0];
}
