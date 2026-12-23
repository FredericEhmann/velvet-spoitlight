// Velvet & Spotlight — Ongoing Personal Story Chapters, Threesome / Triad & Group Dates,
// Studio Group Meetings, and Touring Band Meetups & Coaching Data
// Tasteful, mature, consent-first romance & real-world music/performance craft.

// =========================================================================
// 1. UNIVERSAL OPEN-ROLE FIT EVALUATOR (ANYONE CAN PLAY ANY ROLE!)
// =========================================================================
export function getUniversalRoleFit(charDef, rosterObj, roleType = 'general') {
  const s = rosterObj?.stats || charDef?.stats || { vocals: 70, acting: 70, stagePresence: 70, dance: 70, reliability: 70 };
  let score = 70;
  let statHint = '';

  if (roleType === 'vocalist' || roleType === 'singer') {
    score = s.vocals * 0.65 + s.stagePresence * 0.35;
    statHint = `Vocals ${s.vocals}`;
  } else if (roleType === 'dancer' || roleType === 'wrestler' || roleType === 'stunt') {
    score = s.dance * 0.5 + s.stagePresence * 0.35 + s.acting * 0.15;
    statHint = `Movement ${s.dance} · Pres ${s.stagePresence}`;
  } else if (roleType === 'actor' || roleType === 'voice') {
    score = s.acting * 0.65 + s.stagePresence * 0.25 + s.vocals * 0.1;
    statHint = `Acting ${s.acting}`;
  } else if (roleType === 'host' || roleType === 'afterdark') {
    score = s.stagePresence * 0.6 + s.acting * 0.25 + s.reliability * 0.15;
    statHint = `Presence ${s.stagePresence}`;
  } else {
    score = (s.vocals + s.acting + s.stagePresence + s.dance) / 4;
    statHint = `Avg ${Math.round(score)}`;
  }

  if (score >= 82) return { tier: 'natural', tag: '★ Natural Fit', score: Math.round(score), statHint };
  if (score >= 70) return { tier: 'solid', tag: '✦ Solid Fit', score: Math.round(score), statHint };
  return { tier: 'awkward', tag: '😬 Wildcard / Might Suck!', score: Math.round(score), statHint };
}

export function getWildcardComedyNote(charName, roleLabel) {
  const lines = [
    `${charName} bravely stepped way outside their comfort zone as ${roleLabel}—a few hilariously awkward moments drew stunned laughs, yet they picked up real cross-training grit (+2 skill)!`,
    `Critics wrote: "Casting ${charName} as ${roleLabel} was pure chaos—terrible form, 10/10 fearless commitment!" (+2 cross-training growth!)`,
    `${charName} tripped twice trying to pull off ${roleLabel}, grinned through the blush, and swore they'll nail it next week (+2 skill)!`
  ];
  return lines[charName.length % lines.length];
}

// =========================================================================
// 2. ONGOING PERSONAL STORY CHAPTERS (WORKS FOR EVERY SINGLE CHARACTER!)
// =========================================================================
export function buildPersonalStoryChapter(charDef, charBond, rosterObj, actorName) {
  const chNum = (charBond.storyChapter || 0) + 1;
  const first = charDef.name.split(' ')[0];
  const role = charDef.role || 'Artist';
  const origin = charDef.origin || 'the city';
  const dyn = charDef.dynamics?.powerDynamic || 'magnetic presence';
  const trait = charDef.personality?.traits?.[0] || 'passionate';

  const templates = [
    {
      chapter: 1,
      title: `Chapter 1: Behind the Curtain — ${first}'s Next Breakthrough`,
      location: `${origin} Memory · Private Studio Loft`,
      prompt: `*${charDef.name} closes the rehearsal door and leans back against the piano, exhaling slowly.* "Everyone claps when I walk onstage as a ${role}, ${actorName}. Nobody asks what I actually want to become next." *Their eyes hold yours with ${trait.toLowerCase()} focus.* "If you were steering my next big chapter—where would you push me?"`,
      choices: [
        {
          style: '🎤 Elevate Their Signature Craft (+4 Vocals/Presence)',
          label: `"Let's double down on what makes you untouchable—a headline showcase built 100% around your voice and aura."`,
          reply: `*${first}'s posture lifts with unmistakable fire.* "Yes. No shrinking to fit someone else's template. Give me the spotlight and watch me burn the roof down."`,
          effects: { trust: 12, chemistry: 10, fame: 8, statBoost: { vocals: 4, stagePresence: 3 }, morale: 12 }
        },
        {
          style: '🎭 Reinvent & Cross-Train (+5 Acting & Dance)',
          label: `"Let's shock the industry—cross-train your acting & movement so you can own musicals, film, AND wild new roles."`,
          reply: `*A mischievous grin spreads across ${first}'s face.* "You want to turn me into a total triple threat? Bold move, boss. I'm in—push me hard."`,
          effects: { trust: 11, chemistry: 9, fame: 6, statBoost: { acting: 5, dance: 4 }, morale: 10 }
        },
        {
          style: '💋 Deepen Our Personal Connection (+16 Chem, +12 Trust)',
          label: `"Before the next contract, step closer—I want tonight to be about you and me, with zero industry armor."`,
          reply: `*${first} steps right into your space, voice dropping to a velvety whisper.* "You always know how to strip away the noise, ${actorName}. Lock the door."`,
          effects: { trust: 12, chemistry: 16, revealDynamic: true, morale: 14 }
        }
      ]
    },
    {
      chapter: 2,
      title: `Chapter 2: The Crossroads Offer`,
      location: 'Midnight Rooftop Terrace',
      prompt: `*${charDef.name} slides an embossed envelope across the table.* "A rival agency from outside ${origin} just offered me a flashy buyout contract. Big money... zero soul." *They watch your face closely.* "Give me one real reason to build our legacy right here instead."`,
      choices: [
        {
          style: '👑 Co-Star & Creative Partner (+10 Fame, +14 Trust)',
          label: `"They want a product; I'm building an empire WITH you. Stay and you get top billing plus creative say over your art."`,
          reply: `*${first} tears the rival envelope neatly in half with a slow, dazzling smile.* "That's the exact answer I hoped you'd give. Nowhere else feels alive like your stage."`,
          effects: { trust: 14, chemistry: 11, fame: 10, statBoost: { reliability: 4, stagePresence: 3 }, morale: 15 }
        },
        {
          style: '🔥 Lean Into Their Intimate Dynamic (+18 Chem, +10 Trust)',
          label: `"Because nobody else understands your ${dyn.split('(')[0].trim().toLowerCase()} side—and neither of us is done exploring what we started."`,
          reply: `*${first}'s breath catches softly before their fingers trace your wrist.* "God, you play unfair... Fine. Tell the rival agency I'm thoroughly spoken for."`,
          effects: { trust: 10, chemistry: 18, revealDynamic: true, fame: 5, morale: 14 }
        },
        {
          style: '💰 Negotiate Better Terms Together (+$450 Sponsor Deal, +12 Trust)',
          label: `"Let's use their offer as leverage to land a bigger prestige brand sponsorship for BOTH of us right here."`,
          reply: `*${first} laughs admiringly.* "Spoken like a true shark in velvet. Let's sign the sponsorship and pop the good champagne."`,
          effects: { trust: 12, chemistry: 8, cash: 450, fame: 7, morale: 10 }
        }
      ]
    },
    {
      chapter: 3,
      title: `Chapter 3: Velvet Spotlight Premiere Night`,
      location: 'VIP Green Room — 1:30 AM',
      prompt: `*Flowers crowd the dressing table after a thunderous standing ovation. ${charDef.name} catches your reflection in the vanity lights, still glowing with adrenaline.* "We pulled it off, ${actorName}. Tonight felt like the start of something permanent." *They turn toward you, eyes shining.* "How do we celebrate our milestone?"`,
      choices: [
        {
          style: '🌹 Private Velvet Celebration (+18 Chem, +15 Trust)',
          label: `"Send the press home, dim the footlights, and let me celebrate every inch of your triumph in private."`,
          reply: `*${first} clicks the latch shut and pulls you close.* "Finally. All night onstage I kept thinking about the moment it was just us."`,
          effects: { trust: 15, chemistry: 18, morale: 16, statBoost: { stagePresence: 4 } }
        },
        {
          style: '🎸 Launch a Side Project Together (+12 Fame, +5 Skill)',
          label: `"While the buzz is white-hot, let's record a signature EP or star you in our next blockbuster production!"`,
          reply: `*${first} raises a coupe glass, eyes sparkling with ambition.* "To conquering every stage, screen, and headline together!"`,
          effects: { trust: 12, chemistry: 10, fame: 12, statBoost: { vocals: 4, acting: 4 }, cash: 380, morale: 12 }
        }
      ]
    },
    {
      chapter: 4,
      title: `Chapter 4+: Unwritten Encore with ${first}`,
      location: 'Candlelit After-Hours Penthouse',
      prompt: `*City lights shimmer past the floor-to-ceiling glass as ${charDef.name} pours two glasses of aged amber.* "Chapter ${chNum} already, ${actorName}... Most connections burn out after the first applause. Ours only keeps getting richer." *They tilt their chin playfully.* "What's our mood tonight?"`,
      choices: [
        {
          style: '🔥 High-Heat Sensual Night (+16 Chem, +12 Trust)',
          label: `"Slow burn, velvet shadows, and zero holding back—let's honor that electric dynamic between us."`,
          reply: `*${first}'s smile turns deliciously intense.* "Say less. Come over here and show me what you've learned."`,
          effects: { trust: 12, chemistry: 16, morale: 14, fatigue: -10 }
        },
        {
          style: '🌟 Masterclass Skill Breakthrough (+4 Random Core Stats, +8 Fame)',
          label: `"Let's workshop a bold new artistic persona together so you dominate even more roles across the empire."`,
          reply: `*${first} nods excitedly, sketching notes between laughs.* "Every week with you levels me up—let's shock the critics again!"`,
          effects: { trust: 11, chemistry: 8, fame: 8, statBoost: { vocals: 3, acting: 3, dance: 3, stagePresence: 3 }, morale: 10 }
        },
        {
          style: '🤝 Soulful Confidant Night (+18 Trust, Full Fatigue Recovery)',
          label: `"No hustle, no spotlights—just music, honest stories, and recharging together until sunrise."`,
          reply: `*${first} curls comfortably beside you, letting out a blissful sigh.* "Being completely myself with you is my favorite luxury in the world."`,
          effects: { trust: 18, chemistry: 9, morale: 18, fatigue: -25 }
        }
      ]
    }
  ];

  const chosen = templates[Math.min(chNum - 1, templates.length - 1)];
  return { ...chosen, chapterNumber: chNum };
}

// =========================================================================
// 3. THREESOME / TRIAD DATES, HAREM SALONS & GROUP STUDIO MEETINGS
// =========================================================================
export const THREESOME_SCENARIOS = [
  {
    id: 'velvet-penthouse',
    title: 'Candlelit Penthouse Triad Evening',
    location: 'Private Velvet Penthouse Suite · Midnight',
    buildPrompt: (leadName, partnerLabel, guestNames) =>
      `*Warm amber candlelight dances across plush crimson velvet as champagne bubbles softly. ${leadName} sets down their glass, glancing playfully between ${partnerLabel} and ${guestNames}.* "You know what I love about this room? Zero awkwardness, total honesty, and enough electric chemistry to blow the city grid." *They smile slowly.* "Tell me how we're setting the vibe tonight—who's taking the lead first?"`,
    choices: [
      {
        style: '💋 Mutual Attunement & Sensual Pace (Consent-First Heat)',
        label: '"Check in with smiles, set our shared rhythm slow and breathless, and make sure everyone feels desired and seen."',
        buildReply: (leadName, guestNames) =>
          `*${leadName} shivers delightfully as ${guestNames} leans in close.* "God, that kind of effortless confidence and awareness is intoxicating... Come closer, both of you."`,
        effects: { chemistry: 18, trust: 15, coupleBond: 10, morale: 14 }
      },
      {
        style: '👑 Playful Velvet Power-Exchange (Dominant / Submissive Spark)',
        label: '"Take confident, affectionate command of the room—guiding eye contact, whispered dares, and breathless anticipation."',
        buildReply: (leadName, guestNames) =>
          `*A thrilled hush falls over the penthouse before ${leadName} grins wickedly at ${guestNames}.* "Oh, we're playing THAT game tonight? I love when someone holds the reins this smoothly."`,
        effects: { chemistry: 22, trust: 12, coupleBond: 9, morale: 12 }
      },
      {
        style: '🥂 Flirty Champagne Games & Aftercare Warmth',
        label: '"Start with wicked Truth-or-Velvet dares over champagne, turning laughter straight into lingering closeness."',
        buildReply: (leadName, guestNames) =>
          `*Laughter dissolves into smoky whispered tension as ${leadName} and ${guestNames} clink glasses.* "Best night of the whole season—and we're just getting started."`,
        effects: { chemistry: 16, trust: 17, coupleBond: 12, morale: 16 }
      }
    ]
  },
  {
    id: 'rooftop-spa',
    title: 'Midnight Rooftop Jacuzzi & Starlight Triad',
    location: 'Skyline Terrace Spa · 1:00 AM',
    buildPrompt: (leadName, partnerLabel, guestNames) =>
      `*Steam curls off the heated rooftop pool under the neon skyline. ${leadName} leans against the marble edge beside ${partnerLabel}, smiling over at ${guestNames}.* "No managers, no paparazzi, just warm water and three people who clearly have unfinished business." *Their voice drops silkily.* "Who's bold enough to break the ice?"`,
    choices: [
      {
        style: '🔥 Turn Up the Tension',
        label: '"Pull everyone into the warm spotlight of the terrace—shared whispers, lingering touches, and fearless chemistry."',
        buildReply: (leadName, guestNames) =>
          `*${leadName} bites their lip with a gleaming smile as ${guestNames} glides closer through the mist.* "Now THAT'S how you spend a night off."`,
        effects: { chemistry: 21, trust: 13, coupleBond: 11, morale: 15 }
      },
      {
        style: '💫 Deep Triad Harmony & Trust',
        label: '"Celebrate what each person brings to the trio—making sure nobody ever feels like a third wheel."',
        buildReply: (leadName, guestNames) =>
          `*Both ${leadName} and ${guestNames} beam with genuine warmth and attraction.* "Feeling equally wanted by both of you? Honestly unbeatable."`,
        effects: { chemistry: 17, trust: 19, coupleBond: 14, morale: 16 }
      }
    ]
  }
];

export const GROUP_MEETING_SCENARIOS = [
  {
    id: 'creative-summit',
    title: 'All-Hands Velvet Lounge Creative Summit',
    location: 'Main Lounge VIP Table',
    buildPrompt: (namesList, leadName) =>
      `*${namesList} gather around the velvet booth with espressos, lyric notebooks, and playful banter. ${leadName} taps the table.* "Alright boss—we've got serious firepower in this room. What's the big move for our studio family this week?"`,
    choices: [
      {
        style: '🎭 Cross-Role Workshop (+2 Stats to Everyone Attending!)',
        label: '"Run a wild role-swap improv session so everyone picks up new skills and laughs off stage pressure!"',
        buildReply: (namesList) =>
          `*The whole table erupts in laughter and electric creative sparks as ${namesList} trade singing, acting, and promo riffs!*`,
        effects: { trust: 10, morale: 14, fatigue: -8, allStatBump: 2, rep: 3 }
      },
      {
        style: '🥂 Champagne Team Bonding & Drama Reset (+16 Morale, -18 Fatigue)',
        label: '"Forget deadlines tonight—toast every win, smooth over backstage egos, and let the cast truly unwind together."',
        buildReply: (namesList) =>
          `*Glasses clink around the booth as ${namesList} relax visibly.* "Best leadership in the business—we've got your back on every stage!"`,
        effects: { trust: 14, morale: 18, fatigue: -18, rep: 2 }
      },
      {
        style: '🔥 Pitch a Viral Crossover Showcase (+$550 Sponsor Buzz, +5 Rep)',
        label: '"Film a spontaneous backstage jam & promo clip with everyone right here to set social feeds on fire!"',
        buildReply: (namesList) =>
          `*Within an hour the backstage clip of ${namesList} goes mega-viral—brands immediately wire promo cash!*`,
        effects: { trust: 9, morale: 11, cash: 550, rep: 5 }
      }
    ]
  }
];

// =========================================================================
// 4. BAND MEETUPS & LIVE BAND COACHING STUDIO
// =========================================================================
export const BAND_ROSTER = [
  {
    id: 'velvet-echoes',
    name: 'The Velvet Echoes',
    genre: 'Smoky Noir Jazz & Cabaret Soul',
    icon: '🎷',
    vibe: 'Four conservatory dropouts with hypnotic brass and aching midnight vocals—brilliant musicians, shy on big stages.',
    membersLabel: 'Maya (Sax), Devon (Upright Bass), Clara (Keys), Nico (Drums)',
    hireCost: 0,
    gigPayout: 1150,
    skills: { vocals: 74, groove: 78, stagecraft: 52, chemistry: 68 }
  },
  {
    id: 'neon-valkyries',
    name: 'Neon Valkyries',
    genre: 'High-Voltage Synth-Rock & Glam Pop',
    icon: '⚡',
    vibe: 'Explosive riffs and arena attitude, but their lead singer and guitarist argue over every solo.',
    membersLabel: 'Roxy (Lead Vox), Kai (Synth/Guitar), Zara (Bass), Lex (Drums)',
    hireCost: 450,
    gigPayout: 1480,
    skills: { vocals: 76, groove: 66, stagecraft: 84, chemistry: 46 }
  },
  {
    id: 'midnight-monsoon',
    name: 'Midnight Monsoon',
    genre: 'Global Funk, Afrobeat & R&B Collective',
    icon: '🥁',
    vibe: 'Infectious polyrhythms that get any venue dancing in 10 seconds—just need sharper vocal harmonies and soundcheck discipline.',
    membersLabel: 'Tunde (Percussion), Aaliyah (Vox), Mateo (Guitar), Jin (Keys)',
    hireCost: 550,
    gigPayout: 1620,
    skills: { vocals: 62, groove: 86, stagecraft: 76, chemistry: 74 }
  },
  {
    id: 'crimson-static',
    name: 'Crimson Static',
    genre: 'Arena Rock & Theatrical Metal Anthems',
    icon: '🎸',
    vibe: 'Wall-of-sound guitars built for MyGM Wrestling entrances and packed arenas—needs stamina pacing & crowd connection.',
    membersLabel: 'Vex (Vocals), Axel (Lead Guitar), Freya-K (Bass), Marco (Drums)',
    hireCost: 700,
    gigPayout: 1850,
    skills: { vocals: 72, groove: 70, stagecraft: 80, chemistry: 58 }
  },
  {
    id: 'cast-supergroup',
    name: 'Studio Cast Supergroup',
    genre: 'Your Custom All-Star Band (Any 4 Cast Members!)',
    icon: '🌟',
    vibe: 'Put ANY 4 people from your cast on Lead Vocals, Guitar/Keys, Bass/Rhythm & Drums/Hype—even total wildcards who might hilariously struggle at first!',
    membersLabel: 'Custom 4-Member Studio Lineup',
    hireCost: 0,
    gigPayout: 1750,
    isSupergroup: true,
    skills: { vocals: 65, groove: 65, stagecraft: 70, chemistry: 65 }
  }
];

export const BAND_COACHING_DRILLS = [
  {
    id: 'vocals',
    label: '🎤 Vocal Harmonies & Breath Control',
    cost: 160,
    desc: 'Tightens chorus harmonies, mic technique, and vocal endurance.'
  },
  {
    id: 'groove',
    label: '🥁 Pocket Groove & Soundcheck Mix',
    cost: 160,
    desc: 'Locks drums, bass, and monitor levels so the room vibrates cleanly.'
  },
  {
    id: 'stagecraft',
    label: '🔥 Stage Presence & Crowd Transitions',
    cost: 180,
    desc: 'Eliminates awkward dead air between songs and builds encore heat.'
  },
  {
    id: 'chemistry',
    label: '🤝 Band Meetup & Ego Mediation',
    cost: 140,
    desc: 'Coffee/drinks meetup to align egos, split solos fairly, and ignite band unity.'
  }
];
