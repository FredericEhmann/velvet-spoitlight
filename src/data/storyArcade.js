// Velvet & Spotlight — 🕹️ Story-Wrapped Co-Op Arcade Games Catalog
// Wraps Co-Op Tetris ("Backstage Set-Stack"), Co-Op Tennis ("Penthouse Sunset Doubles"),
// and Co-Op Bejeweled ("Gala Vault Jewels") directly into your studio's story, romance & rivalry!

export const STORY_ARCADE_GAMES = [
  {
    id: 'arcade_tetris',
    icon: '🧱',
    name: 'Backstage Set-Stack (Co-Op Tetris)',
    short: 'Backstage Tetris',
    chapterTag: 'ACT I · 30 MINUTES TO CURTAIN',
    venue: 'Grand Backstage Freight Bay',
    tagline: 'Opening-night props, velvet risers & lighting trusses are pouring off the truck — stack interlocking rows cleanly with your Co-Op partner before the curtain goes up!',
    coopTwist: 'TRUE 2-PIECE CO-OP: Player 1 (Gold Piece · A/D/W/S) & Player 2 (Crimson Piece · Arrows / Pad 2) drop simultaneously onto the SAME 12×18 shared stage!',
    controlsHint: 'P1: A/D Move · W Rotate · S Drop · SPACE Slam | P2: ←/→ Move · ↑ Rotate · ↓ Drop | Touch Pads & Xbox Controllers Ready!',
    palette: ['#1a0822', '#351240', '#f0b85b', '#e04265'],
    storyIntro(first, stakes) {
      return stakes === 'romance'
        ? `${first} tosses you a backstage headset with a wicked grin as velvet set crates roll in: "Whoever clears the final spotlight row gets to pick tonight's midnight after-party—don't drop a chandelier!"`
        : `The stage manager yells "20 minutes to doors!" ${first} ties back their hair beside the rigging console: "Forget the union crew—you take left stage, I'll cover right. Let's build a five-star set!"`;
    },
    cheers: [
      '"BOOM—clean velvet line locked! Look at that stage gleam!"',
      '"Whoa, seamless Co-Op fit right under the spotlight truss!"',
      '"Keep that rhythm—critics are already filing into Row A!"',
      '"Double-row stage magic! You move like a master architect!"'
    ],
    insight: 'Real-World Event Staging: Clean load-in choreography and clear left/right stage lanes turn chaotic backstage rushes into effortless showtime.'
  },
  {
    id: 'arcade_tennis',
    icon: '🎾',
    name: 'Penthouse Sunset Doubles (Co-Op Tennis)',
    short: 'Velvet Tennis',
    chapterTag: 'SUNDAY ROOFTOP · RIVAL CHALLENGE',
    venue: 'The Velvet Sky Club Rooftop Court',
    tagline: 'A rival Broadway producer challenged you & your partner to a sunset rooftop doubles match — rally, angle smashes & defend the skyline court together!',
    coopTwist: 'CO-OP DOUBLES: Player 1 guards the Gold Net Zone (W/S · Pad 1) while Player 2 (or Smart AI Partner!) locks down the Rose Baseline (↑/↓ · Pad 2)!',
    controlsHint: 'P1: W/S or Drag Left · SPACE Power Smash | P2: ↑/↓ or Pad 2 / Drag Right | Solo Mode: Smart AI Partner dynamically covers Baseline!',
    palette: ['#121d2b', '#1e3548', '#38d399', '#ffd996'],
    storyIntro(first, stakes) {
      return stakes === 'romance'
        ? `Golden hour lights up the skyline court as ${first} spins a graphite racket playfully: "Rivals think they own this club. Win this doubles set with me and champagne on the terrace is on me tonight!"`
        : `Two rival studio moguls smirk across the rooftop net. ${first} taps your shoulder calmly: "First to 5 points takes the press buzz and their VIP sponsor lead. Watch the net—I've got the deep baseline!"`;
    },
    cheers: [
      '"ACE!! Right down the golden sideline—look at their faces!"',
      '"What a rally!! Our doubles timing is literally telepathic!"',
      '"SMASH! That velvet spin nearly took the net off!"',
      '"Match heat rising—stay poised, we\'ve got this skyline court!"'
    ],
    insight: 'Real-World Doubles & Partnership: Trusting your partner\'s zone—instead of chasing every ball yourself—is the secret to effortless high-speed teamwork.'
  },
  {
    id: 'arcade_jewels',
    icon: '💎',
    name: 'Gala Vault Match (Co-Op Bejeweled)',
    short: 'Velvet Jewels',
    chapterTag: 'RED CARPET · STARLIGHT VAULT',
    venue: 'Starlight Awards Dressing Lounge',
    tagline: 'The designer jewelry vault spilled before the Red Carpet! Swap & cascade matching rubies, spotlight gold & crowns together on an 8×8 board to craft a showstopping look!',
    coopTwist: 'CO-OP CASCADE SYNERGY: Swap gems via Tap/Click, WASD+Space (P1 Gold Cursor), or Arrows+Enter (P2 Rose Cursor) — alternating swaps ignite +30% Co-Op Cascade Multipliers!',
    controlsHint: 'Click/Tap two adjacent gems to swap (or Drag!) · P1: WASD+Space · P2: Arrows+Enter · Match 4+ for Row-Clearing Spotlight Bombs!',
    palette: ['#240922', '#44123c', '#ff7eb6', '#ffd996'],
    storyIntro(first, stakes) {
      return stakes === 'romance'
        ? `${first} laughs beside the velvet vanity as rubies and pearls shimmer across satin: "Ten minutes till photographers! Help me match this showcase necklace—every chain combo earns you a closer glance!"`
        : `Red-carpet stylists are panicking over the mixed-up Starlight Vault! ${first} locks eyes with you: "Match three, four, five in a row—if we hit the Gold Couture target, every fashion magazine will put our studio on the cover!"`;
    },
    cheers: [
      '"SPARKLING CASCADE!! Look at those rubies chaining together!"',
      '"Four-of-a-kind Spotlight Bomb! Pure red-carpet couture!"',
      '"Unbelievable eye—the stylists are literally speechless!"',
      '"Golden chain reaction!! This look is winning Best Dressed tonight!"'
    ],
    insight: 'Real-World Creative Flow: Spotting bottom-row patterns first triggers effortless chain reactions—both in puzzle craft and studio production.'
  }
];

export const ARCADE_STAKES = [
  {
    id: 'romance',
    icon: '💋',
    label: 'Flirty Date-Night Bet',
    desc: 'Focuses story rewards on +Chemistry, +Trust, +Morale & Velvet Grace!'
  },
  {
    id: 'prestige',
    icon: '🏆',
    label: 'High-Stakes Studio Prestige',
    desc: 'Focuses story rewards on +Studio Cash, +Reputation, +Event/Host XP & Press Buzz!'
  }
];

export function getStoryArcadeById(id) {
  return STORY_ARCADE_GAMES.find((g) => g.id === id) || STORY_ARCADE_GAMES[0];
}
