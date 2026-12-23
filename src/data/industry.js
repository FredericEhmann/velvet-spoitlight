// Velvet & Spotlight — Industry Data: Venues, Karaoke, Casting Briefs, Events, Musicals & Real-World Playbook

export const VENUE_TIERS = [
  {
    id: 'dive-lounge',
    name: 'The Crimson Mic Lounge',
    subtitle: 'Intimate 60-seat velvet karaoke & cabaret bar',
    capacity: 60,
    weeklyOverhead: 450,
    unlockCost: 0,
    ticketMultiplier: 1.0,
    reputationReq: 0,
    bg: 'assets/images/bg_karaoke.jpg',
    perk: 'Great for scouting raw vocal talent & building a loyal nightlife crowd.'
  },
  {
    id: 'velvet-loft',
    name: 'Velvet & Glass Casting Loft',
    subtitle: '140-seat showcase venue & boutique casting agency',
    capacity: 140,
    weeklyOverhead: 950,
    unlockCost: 3500,
    ticketMultiplier: 1.45,
    reputationReq: 25,
    bg: 'assets/images/bg_casting.jpg',
    perk: '+25% casting commissions and VIP showcase bookings.'
  },
  {
    id: 'starlight-theater',
    name: 'The Grand Starlight Theater',
    subtitle: '420-seat Art Deco musical theater & gala hall',
    capacity: 420,
    weeklyOverhead: 2200,
    unlockCost: 11000,
    ticketMultiplier: 2.3,
    reputationReq: 60,
    bg: 'assets/images/bg_theater.jpg',
    perk: 'Full-scale Broadway-caliber musicals, critic coverage, and awards prestige.'
  }
];

export const KARAOKE_SONGS = [
  { id: 'velvet-fever', title: 'Midnight Velvet Fever', genre: 'Sultry Jazz', energy: 65, difficulty: 60, crowdMood: 'intimate', notes: [220, 261.6, 329.6, 392, 349.2, 329.6] },
  { id: 'neon-heartbreak', title: 'Neon Heartbreak Hotel', genre: 'Synth-Pop', energy: 85, difficulty: 72, crowdMood: 'electric', notes: [293.7, 349.2, 440, 523.3, 440, 392] },
  { id: 'crimson-ballad', title: 'Last Train to Montmartre', genre: 'Cabaret Ballad', energy: 55, difficulty: 78, crowdMood: 'romantic', notes: [196, 246.9, 293.7, 370, 329.6, 293.7] },
  { id: 'rebel-anthem', title: 'Shatter the Footlights', genre: 'Rock Anthem', energy: 95, difficulty: 82, crowdMood: 'hype', notes: [329.6, 392, 493.9, 587.3, 523.3, 493.9] },
  { id: 'golden-duet', title: 'Two Shadows on Broadway', genre: 'Classic Duet', energy: 75, difficulty: 70, crowdMood: 'romantic', notes: [261.6, 329.6, 392, 523.3, 493.9, 440] },
  { id: 'gospel-grace', title: 'Amazing Grace (Gospel Choir Arrangement)', genre: 'Gospel Soul', energy: 80, difficulty: 74, crowdMood: 'uplifting', notes: [261.6, 349.2, 440, 392, 440, 523.3] },
  { id: 'joyful-praise', title: 'Joyful Praise Anthem (Sunday Choir)', genre: 'Gospel Choir', energy: 92, difficulty: 78, crowdMood: 'joyful', notes: [293.7, 370, 440, 587.3, 493.9, 440] },
  { id: 'opm-silver-hair', title: 'Even When Our Hair Turns Silver (OPM Ballad)', genre: 'Filipino OPM Power Ballad', energy: 78, difficulty: 80, crowdMood: 'romantic', notes: [246.9, 329.6, 392, 493.9, 587.3, 523.3] }
];

export const KARAOKE_SITUATIONS = [
  {
    id: 'vip-skip',
    title: 'VIP Table Demands to Jump the Queue',
    desc: 'A high-spending regular flashes a $150 tip to skip ahead of three waiting first-time singers.',
    choices: [
      {
        label: 'Hold rotation fairness firmly—offer the VIP a spotlight duet in 2 songs instead',
        effects: { cash: 180, rep: 5, crowd: 18, hostXp: 18 },
        result: 'The room cheers your fairness, the first-timer crushes their ballad, and the VIP loves the spotlight duet anyway!',
        lessonId: 'karaoke-rotation'
      },
      {
        label: 'Take the $150 and bump them straight to the mic',
        effects: { cash: 260, rep: -4, crowd: -16, hostXp: 8 },
        result: 'Quick cash, but three tables groan and close their tabs early—never burn rotation trust.',
        lessonId: 'karaoke-rotation'
      },
      {
        label: 'Invite one of your cast regulars up for a surprise mashup with the VIP',
        effects: { cash: 220, rep: 6, crowd: 22, hostXp: 20 },
        result: 'Pure nightlife magic! The room stays electric and bar sales soar.',
        lessonId: 'karaoke-pacing'
      }
    ]
  },
  {
    id: 'shy-gem',
    title: 'Nervous First-Timer Freezes at the Mic',
    desc: 'A quiet singer grips the stand with shaking hands as the intro plays, half the room talking over them.',
    choices: [
      {
        label: 'Drop the house lights, hush the room warmly, and harmonize the first chorus with them',
        effects: { cash: 150, rep: 7, crowd: 24, hostXp: 22 },
        result: 'Their voice blooms into pure gold! The lounge erupts in applause and stays packed till 2 AM.',
        lessonId: 'karaoke-safety'
      },
      {
        label: 'Crack a teasing joke over the PA to loosen them up',
        effects: { cash: 90, rep: -3, crowd: -10, hostXp: 8 },
        result: 'They force a smile and rush off stage. A host protects singers—never punches down.',
        lessonId: 'karaoke-safety'
      },
      {
        label: 'Boost the monitor reverb and adjust key down a half-step cleanly on the mixer',
        effects: { cash: 170, rep: 5, crowd: 16, hostXp: 18 },
        result: 'Smart technical hosting! They lock right into pitch and glow with confidence.',
        lessonId: 'karaoke-sound'
      }
    ]
  },
  {
    id: 'dead-room',
    title: '11:30 PM Energy Dip',
    desc: 'Three slow break-up ballads in a row have drained the room—people are checking phones and reaching for coats.',
    choices: [
      {
        label: 'Run a high-energy cast duet + crowd singalong chorus to reset the room tempo',
        effects: { cash: 240, rep: 6, crowd: 25, hostXp: 20 },
        result: 'Hands go up, drinks get re-ordered, and the midnight wave surges back to life!',
        lessonId: 'karaoke-pacing'
      },
      {
        label: 'Let the next slow song play—stick blindly to submission order',
        effects: { cash: 80, rep: -2, crowd: -14, hostXp: 7 },
        result: 'Half the lounge clears out before midnight. Good hosts curate energy waves, not just lists.',
        lessonId: 'karaoke-pacing'
      },
      {
        label: 'Announce a spontaneous "Velvet Duet Roulette" with a free round for bold pairs',
        effects: { cash: 210, rep: 7, crowd: 22, hostXp: 22 },
        result: 'Flirty, electric energy sweeps the booths—three new regulars ask when you host next.',
        lessonId: 'karaoke-pacing'
      }
    ]
  }
];

export const CASTING_BRIEFS = [
  {
    id: 'noir-commercial',
    title: 'Maison Noir Luxury Fragrance Film',
    client: 'Atelier Valois',
    type: 'Commercial & Stage Promo',
    payout: 950,
    repReward: 6,
    rolesNeeded: 1,
    weights: { stagePresence: 0.45, acting: 0.35, reliability: 0.2 },
    minScore: 76,
    desc: 'Needs hypnotic camera presence, poised seduction, and razor-sharp emotional stillness.'
  },
  {
    id: 'jazz-residency',
    title: 'Blue Velvet Supper Club Residency',
    client: 'Hotel Bellagio Downtown',
    type: 'Live Vocal Residency',
    payout: 1150,
    repReward: 8,
    rolesNeeded: 1,
    weights: { vocals: 0.5, stagePresence: 0.3, reliability: 0.2 },
    minScore: 78,
    desc: 'Four smoky midnight sets for high-rolling dinner guests. Vocal control and aura are everything.'
  },
  {
    id: 'duet-showcase',
    title: 'Lovers & Rivals: Off-Broadway Chemistry Read',
    client: 'Mercer Street Playhouse',
    type: 'Two-Hander Stage Showcase',
    payout: 1650,
    repReward: 11,
    rolesNeeded: 2,
    weights: { acting: 0.35, vocals: 0.3, stagePresence: 0.25, dance: 0.1 },
    minScore: 77,
    desc: 'A sizzling dramatic duet. Solo talent isn\'t enough—backstage chemistry between your two actors makes or breaks the booking!'
  },
  {
    id: 'synth-tour',
    title: 'Neon Horizon Music Video & Live Opening',
    client: 'Pulse Records',
    type: 'Concert & Choreography',
    payout: 1400,
    repReward: 9,
    rolesNeeded: 2,
    weights: { vocals: 0.35, dance: 0.35, stagePresence: 0.3 },
    minScore: 75,
    desc: 'High-voltage choreography and fearless vocals under strobing magenta stage rigs.'
  },
  {
    id: 'gala-revival',
    title: 'Golden Age Broadway Charity Revival',
    client: 'Metropolitan Arts Guild',
    type: 'Prestige Stage Gala',
    payout: 2100,
    repReward: 14,
    rolesNeeded: 2,
    weights: { vocals: 0.3, acting: 0.3, dance: 0.2, reliability: 0.2 },
    minScore: 81,
    desc: 'Critics and major Broadway backers sit in row three. Flawless execution and zero drama required.'
  }
];

export const EVENT_TEMPLATES = [
  {
    id: 'velvet-cabaret',
    name: 'Midnight Velvet Cabaret Showcase',
    budgetOptions: [
      { label: 'Scrappy Indie ($400)', cost: 400, qualityBonus: 0 },
      { label: 'Polished Lounge ($900)', cost: 900, qualityBonus: 14 },
      { label: 'Opulent VIP Gala ($1,700)', cost: 1700, qualityBonus: 26 }
    ],
    baseTicket: 38,
    crisis: {
      title: 'Soundboard Ground-Loop Hum 15 Minutes Before Doors!',
      choices: [
        { label: 'Swap to backup DI box, isolate power circuit, and open doors with acoustic jazz intro', bonus: 16, cost: 120, lessonId: 'event-contingency', outcome: 'Guests think the candlelit acoustic intro was intentional genius while tech finishes the fix!' },
        { label: 'Delay doors 30 minutes with no announcement while troubleshooting', bonus: -18, cost: 0, lessonId: 'event-comms', outcome: 'The queue grows restless outside and early social posts complain about poor organization.' },
        { label: 'Offer complimentary welcome prosecco in the lobby while resetting the mixer cleanly', bonus: 12, cost: 240, lessonId: 'event-comms', outcome: 'Hospitality turns a delay into VIP luxury—mood stays sky-high!' }
      ]
    }
  },
  {
    id: 'red-carpet-gala',
    name: 'Spotlight & Champagne Press Gala',
    budgetOptions: [
      { label: 'Boutique Press ($600)', cost: 600, qualityBonus: 4 },
      { label: 'Red Carpet Standard ($1,300)', cost: 1300, qualityBonus: 18 },
      { label: 'Starlight Extravaganza ($2,400)', cost: 2400, qualityBonus: 30 }
    ],
    baseTicket: 62,
    crisis: {
      title: 'Lead Photographer & Lighting Director Clash Over Cue Times',
      choices: [
        { label: 'Run a 3-minute unified cue sheet huddle so press gets dedicated hero-light windows', bonus: 18, cost: 0, lessonId: 'event-run-of-show', outcome: 'Crisp run-of-show leadership! Both teams nail stunning shots without stepping on performers.' },
        { label: 'Tell them to figure it out themselves—you need to greet sponsors', bonus: -14, cost: 0, lessonId: 'event-run-of-show', outcome: 'Flashes blind performers mid-chorus and lighting cues lag behind.' },
        { label: 'Bring in an assistant stage manager to shadow lighting cues all night', bonus: 14, cost: 200, lessonId: 'event-iron-triangle', outcome: 'Delegation saves the pacing and frees you to work the VIP donors.' }
      ]
    }
  },
  {
    id: 'masquerade-ball',
    name: 'Velvet Masquerade & Live Duets Night',
    budgetOptions: [
      { label: 'Candlelight Soirée ($550)', cost: 550, qualityBonus: 5 },
      { label: 'Masked Elegance ($1,150)', cost: 1150, qualityBonus: 17 },
      { label: 'Grand Decadence ($2,100)', cost: 2100, qualityBonus: 28 }
    ],
    baseTicket: 54,
    crisis: {
      title: 'Bar Queue Bottlenecks Right Before the Headliner Set',
      choices: [
        { label: 'Switch to two signature pre-batched cocktails + open a fast-pour champagne station', bonus: 19, cost: 180, lessonId: 'event-bottlenecks', outcome: 'Bar throughput doubles, revenue spikes, and every seat is full before the spotlight hits!' },
        { label: 'Push the headliner back 20 minutes while bartenders muddle custom orders', bonus: -10, cost: 0, lessonId: 'event-bottlenecks', outcome: 'Momentum drags and early attendees lose steam.' },
        { label: 'Send a roaming acoustic duet into the lounge to entertain guests in line', bonus: 15, cost: 100, lessonId: 'event-experience', outcome: 'Turning wait time into live theater delights guests and sparks viral clips!' }
      ]
    }
  },
  {
    id: 'charity-hospital-gala',
    name: '🏥 Charity Hospital & Nurses\' Wellness Benefit Gala',
    budgetOptions: [
      { label: 'Community Benefit ($450)', cost: 450, qualityBonus: 10 },
      { label: 'Hospital Choir Gala ($1,050)', cost: 1050, qualityBonus: 22 },
      { label: 'Grand Healing Symphony ($1,950)', cost: 1950, qualityBonus: 34 }
    ],
    baseTicket: 58,
    crisis: {
      title: 'Lead Gospel Soloist Feels Lightheaded Backstage Before the Charity Auction!',
      choices: [
        { label: 'Seat her safely, check airway/breathing & hydration, give warm calamansi-honey water, and slide the acoustic choir tribute forward 5 minutes', bonus: 22, cost: 80, lessonId: 'event-nurse-care', outcome: 'Calm clinical compassion saves both her health and the gala—the hospital board gives your studio a standing ovation and extra community funding!' },
        { label: 'Hand her double espresso and tell her to push through the high notes anyway', bonus: -18, cost: 0, lessonId: 'event-nurse-care', outcome: 'Caffeine worsens her dizziness and chills the crowd—never gamble with human health for a cue sheet.' },
        { label: 'Have an understudy harmonize the bridge while letting her rest seated for the final triumphant chorus', bonus: 17, cost: 120, lessonId: 'event-contingency', outcome: 'Graceful teamwork turns a scare into the most moving moment of the evening!' }
      ]
    }
  }
];

export const MUSICAL_GENRES = [
  {
    id: 'noir-jazz',
    name: 'Velvet Noir Jazz',
    mood: 'Smoky, seductive, morally gray intrigue under rain-slicked neon.',
    weights: { vocals: 0.35, acting: 0.35, stagePresence: 0.25, dance: 0.05 },
    colors: ['#d94862', '#f0b85b', '#241428'],
    baseTempo: 88,
    scale: [220, 261.6, 293.7, 311.1, 329.6, 392, 440],
    suggestedTitles: ['Shadow & Satin', 'Last Call in Crimson', 'The Alibi Quartet']
  },
  {
    id: 'cabaret-romance',
    name: 'Midnight Cabaret Romance',
    mood: 'Opulent feathers, champagne tension, stolen glances, and aching duets.',
    weights: { vocals: 0.3, acting: 0.2, stagePresence: 0.3, dance: 0.2 },
    colors: ['#e04f7b', '#ffd180', '#2b0f1e'],
    baseTempo: 102,
    scale: [261.6, 293.7, 329.6, 392, 440, 493.9, 523.3],
    suggestedTitles: ['Velvet Confessions', 'Encore After Midnight', 'Boulevard of Desire']
  },
  {
    id: 'rock-opera',
    name: 'Electric Rock Opera',
    mood: 'Defiant, cathartic, soaring vocal belts and blistering dramatic stakes.',
    weights: { vocals: 0.4, acting: 0.25, stagePresence: 0.25, dance: 0.1 },
    colors: ['#c84bff', '#ff4d6d', '#160d2b'],
    baseTempo: 124,
    scale: [196, 233.1, 261.6, 293.7, 349.2, 392, 466.2],
    suggestedTitles: ['Voltage & Vows', 'Crown of Static', 'Burn the Curtain']
  },
  {
    id: 'scifi-pop',
    name: 'Neon Synth-Pop Odyssey',
    mood: 'Futuristic glamour, hypnotic choreography, and dazzling light-rig spectacle.',
    weights: { vocals: 0.25, acting: 0.15, stagePresence: 0.25, dance: 0.35 },
    colors: ['#38e4ff', '#d946ef', '#0f1630'],
    baseTempo: 118,
    scale: [293.7, 329.6, 392, 440, 523.3, 587.3, 659.3],
    suggestedTitles: ['Starlight Protocol', 'Hologram Heartbeat', 'Mirage 2099']
  },
  {
    id: 'classic-broadway',
    name: 'Grand Classic Broadway',
    mood: 'Sweeping brass, showstopping ensemble dance numbers, and timeless heart.',
    weights: { vocals: 0.3, acting: 0.25, stagePresence: 0.2, dance: 0.25 },
    colors: ['#f5b942', '#e03e52', '#1d1522'],
    baseTempo: 112,
    scale: [261.6, 293.7, 329.6, 349.2, 392, 440, 493.9, 523.3],
    suggestedTitles: ['Gilded Marquee', 'Act Two Awakening', 'The Starlight Revival']
  },
  {
    id: 'gospel-choir',
    name: '🙌 Gospel Soul Choir Musical',
    mood: 'Rafters-shaking four-part gospel harmonies, tender grace, healing stories, and standing-ovation joy.',
    weights: { vocals: 0.45, stagePresence: 0.25, acting: 0.2, dance: 0.1 },
    colors: ['#f7d06b', '#38d399', '#1e1634'],
    baseTempo: 106,
    scale: [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3],
    suggestedTitles: ['Songs of Grace & Healing', 'Choir of Light', 'Sunday Morning Encore']
  }
];

export const STAGING_DIRECTIONS = [
  { id: 'minimalist', name: 'Intimate Spotlight Noir', cost: 450, visualBonus: 8, chemistryBonus: 10, desc: 'Minimal props, razor-sharp shadows—puts raw actor chemistry front and center.' },
  { id: 'lush-velvet', name: 'Lush Velvet & Chandeliers', cost: 1100, visualBonus: 18, chemistryBonus: 6, desc: 'Rich crimson drapery, tiered platforms, and romantic warm footlights.' },
  { id: 'kinetic-rig', name: 'Kinetic LED & Pyrotechnic Rig', cost: 2000, visualBonus: 28, chemistryBonus: 4, desc: 'Jaw-dropping spectacle, sweeping beams, and massive social media buzz.' }
];

export const PLAYBOOK_LESSONS = {
  'karaoke-rotation': {
    category: 'Karaoke Hosting',
    title: 'Rotation Fairness Is Sacred',
    summary: 'Experienced karaoke hosts never sell queue-jumps openly. Perceived unfairness empties a room faster than bad acoustics—instead, reward VIPs with hype, spotlights, or collaborative duets without stealing turns.'
  },
  'karaoke-pacing': {
    category: 'Karaoke Hosting',
    title: 'Curate the Room\'s Emotional Wave',
    summary: 'Three slow ballads in a row put a bar to sleep; nonstop screaming fatigues ears. Great hosts alternate tempo, drop energetic host/duet resets during dips, and keep drink-buying momentum alive.'
  },
  'karaoke-safety': {
    category: 'Karaoke Hosting',
    title: 'Psychological Safety Creates Magic',
    summary: 'Never mock a nervous singer on the mic. When a host protects beginners warmly—adjusting levels, harmonizing quietly, and celebrating courage—even shy regulars become fearless performers.'
  },
  'karaoke-sound': {
    category: 'Karaoke Hosting',
    title: 'Mix for Confidence, Not Volume',
    summary: 'A touch of warm reverb, gentle key transposition (-1 or -2 semitones), and clear vocal monitors make average singers sound studio-ready without blasting the room into distortion.'
  },
  'casting-chemistry': {
    category: 'Casting Craft',
    title: 'Chemistry Reads Beat Solo Resumes',
    summary: 'Two brilliant soloists with clashing egos or zero listening chemistry will flatten a duet. Always test how actors react to each other\'s silences, not just how loudly they deliver lines.'
  },
  'casting-burnout': {
    category: 'Casting & Management',
    title: 'Protect Talent from Burnout Curves',
    summary: 'Overbooking a star week after week tanks vocal stamina, reliability, and backstage morale. Real agents schedule recovery weeks and rotate leads so careers last decades, not months.'
  },
  'event-contingency': {
    category: 'Event Management',
    title: 'Always Carry a Plan B Transition',
    summary: 'Technical gremlins happen at every live event. Pros design seamless Plan B transitions (acoustic openers, pre-lit lobby moments) so audiences never see backstage panic.'
  },
  'event-comms': {
    category: 'Event Management',
    title: 'Hospitality Cures Delays',
    summary: 'Unexplained waiting feels twice as long. Transparent updates paired with small hospitality gestures (welcome drinks, ambient music) protect guest goodwill during setbacks.'
  },
  'event-run-of-show': {
    category: 'Event Management',
    title: 'One Unified Run-of-Show',
    summary: 'When lighting, audio, press, and talent each work off separate assumptions, cues collide. A single shared cue sheet and a 3-minute pre-doors huddle align every department.'
  },
  'event-iron-triangle': {
    category: 'Event Management',
    title: 'The Event Iron Triangle: Scope, Budget, Time',
    summary: 'You cannot expand scope without adjusting either budget or timeline—otherwise quality and crew sanity collapse. Delegating key roles early buys back your decision-making bandwidth.'
  },
  'event-bottlenecks': {
    category: 'Event Management',
    title: 'Eliminate Queue Bottlenecks',
    summary: 'Slow bar service steals both revenue and audience presence. Offering 2–3 pre-batched signature cocktails doubles service speed and keeps guests in their seats for curtain up.'
  },
  'event-experience': {
    category: 'Event Management',
    title: 'Turn Dead Time Into Entertainment',
    summary: 'Queues and intermissions are prime memory moments. Ambient performers or interactive touches transform friction points into the highlights people post about.'
  },
  'musical-rehearsal': {
    category: 'Musical Production',
    title: 'Rehearsal Balance: Polish vs. Fatigue',
    summary: 'Under-rehearsed musicals miss cues and feel sloppy; over-rehearsed casts lose vocal freshness before Opening Night. Aim for 75–90% readiness while keeping cast fatigue under 65%.'
  },
  'musical-genre-fit': {
    category: 'Musical Production',
    title: 'Cast to the Material\'s True Weight',
    summary: 'A Noir Jazz piece lives on acting nuance and presence; a Synth-Pop spectacle demands dance precision; a Rock Opera needs vocal endurance. Match cast strengths to the show\'s genre.'
  },
  'eq-consent': {
    category: 'Relationships & Dynamics',
    title: 'Negotiation & Consent Elevate Chemistry',
    summary: 'In any adult relationship—especially Dominant/Submissive, Switch, or high-intensity dynamics—explicitly discussing desires, limits, and safewords doesn\'t ruin mystery; it creates the trust that makes real surrender possible.'
  },
  'eq-aftercare': {
    category: 'Relationships & Dynamics',
    title: 'Aftercare Matters for Both Partners',
    summary: 'High-intensity emotional or power-dynamic experiences flood the nervous system with adrenaline and endorphins. Grounding afterward—warmth, hydration, reassurance, and checking in on both sub and dom—prevents emotional drop and builds lasting love.'
  },
  'eq-psychology': {
    category: 'Relationships & Dynamics',
    title: 'Understanding Real-Life Dynamic Traits',
    summary: 'Preferences like submission, dominance, praise, teasing, or cathartic intensity aren\'t cartoonish stereotypes—they reflect how real adults decompress, experience contrast, express devotion, and seek trust.'
  },
  'eq-poly-harem': {
    category: 'Relationships & Dynamics',
    title: 'Ethical Non-Monogamy, Transparency & Compersion',
    summary: 'Consensual multi-partner relationships only flourish when built on 100% honesty, intentional 1-on-1 time, and zero secrecy. Celebrating each partner\'s individuality replaces jealousy with compersion—genuine joy in seeing loved ones thrive.'
  },
  'event-nurse-care': {
    category: 'Backstage Wellness & Leadership',
    title: 'Calm Triage & Compassion Protect Both People and Shows',
    summary: 'Real clinical thinking—stabilizing breathing, prioritizing safety over schedule pressure, hydrating properly, and knowing when to rest—keeps artists healthy and inspires deep audience respect.'
  },
  'karaoke-gospel-opm': {
    category: 'Karaoke & Vocal Craft',
    title: 'Gospel Harmony & OPM Power Ballads Lift Every Room',
    summary: 'Whether belting a Manila OPM classic or lifting a Sunday Gospel chorus, singing from genuine gratitude and breath-supported joy creates chills that flashy gimmicks can never imitate.'
  }
};
