// Velvet & Spotlight — ⚖️ Legal vs. Illegal Operations & Good/Bad Conscience Future Ripples
// Supports assigning 1 to 8 Cast Members per operation and schedules real delayed
// future consequences 1–3 weeks ahead that reshape cash, trust, reputation & legal scrutiny!

export const CONSCIENCE_OPERATIONS = [
  // === 🌿 LEGAL & GOOD-FOR-CONSCIENCE OPERATIONS ===
  {
    id: 'youth_charity_gala',
    legality: 'legal',
    icon: '🎻',
    name: 'Youth Arts Charity Benefit Night',
    short: 'Charity Gala',
    maxCrew: 8,
    minCrew: 1,
    upfrontCost: 350,
    baseCash: 220,
    conscienceDelta: 14,
    heatDelta: -10,
    civicDelta: 12,
    underworldDelta: 0,
    repDelta: 6,
    trustDelta: 6,
    moraleDelta: 10,
    desc: 'Host a gleaming benefit showcase with up to 8 stars — modest immediate margin, huge peace of mind, cools Legal Heat & plants a major Civic Sponsorship in the future!',
    futureDelayWeeks: 1,
    futureRippleId: 'charity_sponsorship'
  },
  {
    id: 'fair_union_showcase',
    legality: 'legal',
    icon: '📜',
    name: 'Fair-Pay Artist Union Showcase',
    short: 'Fair-Pay Showcase',
    maxCrew: 6,
    minCrew: 1,
    upfrontCost: 280,
    baseCash: 420,
    conscienceDelta: 12,
    heatDelta: -8,
    civicDelta: 10,
    underworldDelta: 0,
    repDelta: 5,
    trustDelta: 9,
    moraleDelta: 12,
    desc: 'Guarantee transparent profit-sharing & safe backstage hours for up to 6 performers. Your crew glows with loyalty and industry word-of-mouth skyrockets!',
    futureDelayWeeks: 1,
    futureRippleId: 'loyalty_wave'
  },
  {
    id: 'eco_venue_audit',
    legality: 'legal',
    icon: '🌱',
    name: 'Clean Licensing & Eco-Acoustic Audit',
    short: 'Clean Audit',
    maxCrew: 4,
    minCrew: 1,
    upfrontCost: 400,
    baseCash: 180,
    conscienceDelta: 10,
    heatDelta: -18,
    civicDelta: 14,
    underworldDelta: -4,
    repDelta: 4,
    trustDelta: 4,
    moraleDelta: 5,
    desc: 'Open your books voluntarily to municipal safety & green-sound inspectors. Slashes Legal Heat dramatically and unlocks a future Municipal Arts Grant!',
    futureDelayWeeks: 2,
    futureRippleId: 'civic_grant'
  },
  {
    id: 'community_masterclass',
    legality: 'legal',
    icon: '🎓',
    name: 'Free Neighborhood Stage & Music Clinic',
    short: 'Free Workshop',
    maxCrew: 8,
    minCrew: 1,
    upfrontCost: 150,
    baseCash: 90,
    conscienceDelta: 16,
    heatDelta: -9,
    civicDelta: 15,
    underworldDelta: 0,
    repDelta: 7,
    trustDelta: 7,
    moraleDelta: 11,
    desc: 'Send up to 8 artists to mentor local teens & aspiring singers for free. Enormous Conscience boost + inspires a breakout future talent surge!',
    futureDelayWeeks: 1,
    futureRippleId: 'protege_breakout'
  },

  // === 🕶️ ILLEGAL / SHADY / BAD-FOR-CONSCIENCE OPERATIONS ===
  {
    id: 'vip_ticket_scalping',
    legality: 'illegal',
    icon: '💼',
    name: 'Back-Room Ticket Scalping & Rigged VIP Auction',
    short: 'VIP Scalping',
    maxCrew: 4,
    minCrew: 1,
    upfrontCost: 0,
    baseCash: 2150,
    conscienceDelta: -14,
    heatDelta: 18,
    civicDelta: -10,
    underworldDelta: 12,
    repDelta: 0,
    trustDelta: -4,
    moraleDelta: -3,
    desc: 'Hold back front-row seats and auction them secretly at 400% markup. Huge instant cash — weighs on your conscience and risks a future Ticket Fraud Audit!',
    futureDelayWeeks: 1,
    futureRippleId: 'ticket_fraud_audit'
  },
  {
    id: 'rival_scandal_leak',
    legality: 'illegal',
    icon: '🕵️',
    name: 'Leaked Tabloid Smear Against Rival Studio',
    short: 'Tabloid Smear',
    maxCrew: 3,
    minCrew: 1,
    upfrontCost: 180,
    baseCash: 1650,
    conscienceDelta: -18,
    heatDelta: 16,
    civicDelta: -12,
    underworldDelta: 14,
    repDelta: 4,
    trustDelta: -6,
    moraleDelta: -5,
    desc: 'Feed fabricated backstage gossip to tabloids to steal a rival\'s sponsor deal. Fast cash & short-term buzz — triggers dangerous whistleblower retaliation later!',
    futureDelayWeeks: 1,
    futureRippleId: 'whistleblower_backlash'
  },
  {
    id: 'midnight_underground_club',
    legality: 'illegal',
    icon: '🎲',
    name: 'Unlicensed Midnight High-Stakes Backroom Club',
    short: 'Underground Club',
    maxCrew: 8,
    minCrew: 1,
    upfrontCost: 250,
    baseCash: 3250,
    conscienceDelta: -20,
    heatDelta: 25,
    civicDelta: -14,
    underworldDelta: 22,
    repDelta: 2,
    trustDelta: -5,
    moraleDelta: -4,
    desc: 'Run a secret after-hours high-roller lounge with up to 8 stars & zero permits. Massive cash windfall — draws intense Police & Syndicate scrutiny in the future!',
    futureDelayWeeks: 1,
    futureRippleId: 'police_sting_threat'
  },
  {
    id: 'offshore_tax_shell',
    legality: 'illegal',
    icon: '📄',
    name: 'Creative Offshore Shell & Ghost Invoices',
    short: 'Offshore Ledger',
    maxCrew: 2,
    minCrew: 1,
    upfrontCost: 0,
    baseCash: 2650,
    conscienceDelta: -16,
    heatDelta: 22,
    civicDelta: -12,
    underworldDelta: 16,
    repDelta: 0,
    trustDelta: -3,
    moraleDelta: -2,
    desc: 'Siphon event fees through phantom shell contractors for massive immediate liquidity. Risks a brutal Forensic Tax Freeze if left uncleaned!',
    futureDelayWeeks: 2,
    futureRippleId: 'forensic_tax_freeze'
  }
];

export const FUTURE_RIPPLE_TEMPLATES = {
  charity_sponsorship: {
    id: 'charity_sponsorship',
    polarity: 'good',
    icon: '🌟',
    title: 'Future Blessing: Philanthropic Gala Sponsorship!',
    desc: 'Word of your Youth Arts Charity Benefit reached the City Cultural Endowment! A clean corporate foundation wants to reward your integrity right now.',
    choices: [
      {
        label: '✨ Accept the Cultural Endowment Grant (+$1,650 Cash, +8 Rep, +6 Conscience)',
        effects: { cash: 1650, rep: 8, conscience: 6, heat: -6, moraleAll: 8 }
      },
      {
        label: '💛 Share half the grant directly with your signed artists (+$850 Cash, +12 Trust All, +10 Conscience)',
        effects: { cash: 850, rep: 6, conscience: 10, trustAll: 12, moraleAll: 14, heat: -8 }
      }
    ]
  },
  loyalty_wave: {
    id: 'loyalty_wave',
    polarity: 'good',
    icon: '🤝',
    title: 'Future Blessing: Artists Rally Behind Your Clean Reputation!',
    desc: 'Because you backed fair transparent artist pay, top performers across the city are praising your agency publicly — driving ticket surges and devoted cast morale!',
    choices: [
      {
        label: '🎉 Host a gratitude toast & bank the surge (+$1,350 Cash, +9 Rep, +10 Morale All)',
        effects: { cash: 1350, rep: 9, conscience: 5, moraleAll: 10, trustAll: 6 }
      },
      {
        label: '🌟 Reinvest into studio acoustics & reputation (+$650 Cash, +14 Rep, -10 Heat)',
        effects: { cash: 650, rep: 14, conscience: 8, heat: -10, moraleAll: 8 }
      }
    ]
  },
  civic_grant: {
    id: 'civic_grant',
    polarity: 'good',
    icon: '🌱',
    title: 'Future Blessing: Municipal Gold-Standard Venue Award!',
    desc: 'Your voluntary eco-acoustic & safety audit passed with spotless marks! City Hall awards your studio a tax-free Arts Innovation Grant and drops all regulatory scrutiny.',
    choices: [
      {
        label: '🏆 Claim the Clean Venue Award (+$1,800 Cash, +10 Civic Rep, Heat → 0!)',
        effects: { cash: 1800, rep: 8, conscience: 6, civic: 10, resetHeat: true }
      }
    ]
  },
  protege_breakout: {
    id: 'protege_breakout',
    polarity: 'good',
    icon: '🎤',
    title: 'Future Blessing: Viral Student Tribute Video!',
    desc: 'A clip from your free neighborhood music workshop went viral overnight — 4 million views praising your studio\'s heart and mentorship!',
    choices: [
      {
        label: '✨ Ride the heartfelt buzz cleanly (+$1,450 Ticket Surge, +11 Rep, +8 Conscience)',
        effects: { cash: 1450, rep: 11, conscience: 8, moraleAll: 10 }
      }
    ]
  },
  clean_ally: {
    id: 'clean_ally',
    polarity: 'good',
    icon: '🕊️',
    title: 'Spire Karma Echo: The Grateful Rookie Singer Returns!',
    desc: 'Remember the rookie artist whose stolen tour deposit you returned inside the Velvet Spire? She just sold out an indie showcase and referred wealthy clean patrons straight to your lounge!',
    choices: [
      {
        label: '🥂 Welcome her VIP patrons warmly (+$1,500 Cash, +9 Rep, +6 Conscience)',
        effects: { cash: 1500, rep: 9, conscience: 6, heat: -6 }
      }
    ]
  },
  indie_gratitude: {
    id: 'indie_gratitude',
    polarity: 'good',
    icon: '🎭',
    title: 'Spire Karma Echo: Indie Troupe\'s Standing Tribute!',
    desc: 'The indie theater troupe you refused to sabotage dedicated their opening night to your integrity—earning glowing press across the theater district!',
    choices: [
      {
        label: '✨ Accept their praise humbly (+$1,250 Cash, +10 Rep, +8 Conscience, +8 Trust All)',
        effects: { cash: 1250, rep: 10, conscience: 8, trustAll: 8 }
      }
    ]
  },

  // === 🚨 FUTURE CONSEQUENCES OF ILLEGAL / GUILTY CHOICES ===
  ticket_fraud_audit: {
    id: 'ticket_fraud_audit',
    polarity: 'bad',
    icon: '🚨',
    title: 'Future Consequence: VIP Ticket Scalping Investigation!',
    desc: 'An angry patron leaked receipts from your rigged back-room ticket auction to the Consumer Protection Bureau. Your phone is ringing off the hook!',
    choices: [
      {
        label: '⚖️ Refund affected guests & pay fine cleanly (-$1,400 Cash, -18 Heat, +8 Conscience)',
        effects: { cash: -1400, heat: -18, conscience: 8, rep: -2 }
      },
      {
        label: '🕶️ Hire an underworld fixer to bury the paperwork (-$750 Cash, +12 Heat, -10 Conscience, +6 Underworld)',
        effects: { cash: -750, heat: 12, conscience: -10, underworld: 6, rep: -5 }
      },
      {
        label: '😬 Stonewall the press & take the public scandal (-12 Rep, -8 Trust All, +8 Heat)',
        effects: { rep: -12, trustAll: -8, moraleAll: -8, heat: 8, conscience: -6 }
      }
    ]
  },
  whistleblower_backlash: {
    id: 'whistleblower_backlash',
    polarity: 'bad',
    icon: '📰',
    title: 'Future Consequence: Whistleblower Exposes Your Tabloid Smear!',
    desc: 'A junior publicist traced the leaked smear campaign back to your agency! Several principled artists on your roster look deeply disappointed.',
    choices: [
      {
        label: '🕊️ Issue an honest public apology & donate restitution (-$1,100 Cash, -14 Heat, +10 Conscience, -4 Rep)',
        effects: { cash: -1100, heat: -14, conscience: 10, rep: -4, trustAll: 2 }
      },
      {
        label: '🕶️ Double down with counter-spin & hush money (-$650 Cash, -10 Conscience, +14 Heat, -7 Trust All)',
        effects: { cash: -650, conscience: -10, heat: 14, trustAll: -7, moraleAll: -7, underworld: 8 }
      }
    ]
  },
  police_sting_threat: {
    id: 'police_sting_threat',
    polarity: 'bad',
    icon: '🚔',
    title: 'Future Consequence: Midnight Licensing Raid & Syndicate Pressure!',
    desc: 'Undercover inspectors spotted your unlicensed high-stakes backroom club AND the local shadow syndicate wants a steep cut to keep witnesses quiet!',
    choices: [
      {
        label: '⚖️ Shut down the backroom & pay municipal settlement (-$2,200 Cash, -24 Heat, +10 Conscience)',
        effects: { cash: -2200, heat: -24, conscience: 10, rep: -4 }
      },
      {
        label: '🕶️ Pay the Shadow Syndicate to relocate & hide evidence (-$1,100 Cash, +16 Heat, -12 Conscience, +14 Underworld)',
        effects: { cash: -1100, heat: 16, conscience: -12, underworld: 14, rep: -6, moraleAll: -6 }
      },
      {
        label: '🔥 Fight the citation in court & risk Reputation (-$1,500 Cash, -10 Rep, -10 Heat)',
        effects: { cash: -1500, rep: -10, heat: -10, conscience: -4 }
      }
    ]
  },
  forensic_tax_freeze: {
    id: 'forensic_tax_freeze',
    polarity: 'bad',
    icon: '🔒',
    title: 'Future Consequence: Forensic Auditors Freeze Account Pending Review!',
    desc: 'The ghost offshore invoices tripped a federal compliance alarm. You must settle the back taxes or escalate into deeper illegal evasion.',
    choices: [
      {
        label: '⚖️ Disclose & settle back taxes transparently (-$2,100 Cash, -26 Heat, +12 Conscience)',
        effects: { cash: -2100, heat: -26, conscience: 12, civic: 6 }
      },
      {
        label: '🕶️ Reroute through darker shell brokers (-$800 Cash, +18 Heat, -14 Conscience, +12 Underworld)',
        effects: { cash: -800, heat: 18, conscience: -14, underworld: 12, rep: -6 }
      }
    ]
  },
  syndicate_trace: {
    id: 'syndicate_trace',
    polarity: 'bad',
    icon: '💼',
    title: 'Spire Shadow Echo: Syndicate Collector Knocks at Your Lounge!',
    desc: 'Remember that unmarked briefcase you pocketed in the Velvet Spire? A velvet-gloved Syndicate envoy just arrived at your bar demanding their cut with interest!',
    choices: [
      {
        label: '💸 Pay them off quietly (-$1,200 Cash, -12 Heat, +4 Conscience)',
        effects: { cash: -1200, heat: -12, conscience: 4 }
      },
      {
        label: '🕶️ Cut a shady side deal to host their VIPs (+$400 Cash, +18 Heat, -12 Conscience, +12 Underworld)',
        effects: { cash: 400, heat: 18, conscience: -12, underworld: 12, trustAll: -5 }
      }
    ]
  },
  sabotage_rumor: {
    id: 'sabotage_rumor',
    polarity: 'bad',
    icon: '🎭',
    title: 'Spire Shadow Echo: Backstage Sabotage Rumors Surface!',
    desc: 'Stagehands found out about the sabotaged soundboard from your Spire run. Your stars are whispering nervously in the green room.',
    choices: [
      {
        label: '🕊️ Own your mistake & compensate the indie troupe (-$950 Cash, +10 Conscience, -12 Heat)',
        effects: { cash: -950, conscience: 10, heat: -12, trustAll: 4 }
      },
      {
        label: '😬 Deny everything coldly (-10 Rep, -8 Trust All, -6 Conscience)',
        effects: { rep: -10, trustAll: -8, moraleAll: -8, conscience: -6, heat: 6 }
      }
    ]
  },
  syndicate_debt: {
    id: 'syndicate_debt',
    polarity: 'bad',
    icon: '🩸',
    title: 'Spire Shadow Echo: The Forbidden Pact Demands Its Toll!',
    desc: 'Your dark Spire Blood Contract has come due — guilty insomnia weighs on morale while investigators circle closer.',
    choices: [
      {
        label: '⚖️ Break the pact via charity restitution (-$1,500 Cash, +14 Conscience, -18 Heat)',
        effects: { cash: -1500, conscience: 14, heat: -18, moraleAll: 6 }
      },
      {
        label: '🩸 Honor the dark pact for Underworld Power (+15 Underworld, -10 Conscience, +12 Heat, -10 Morale All)',
        effects: { underworld: 15, conscience: -10, heat: 12, moraleAll: -10 }
      }
    ]
  }
};

export function getOperationDef(opId) {
  return CONSCIENCE_OPERATIONS.find((o) => o.id === opId) || CONSCIENCE_OPERATIONS[0];
}
