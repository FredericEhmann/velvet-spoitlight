// Velvet & Spotlight — Interactive Same-Screen 2-Player Couch Co-Op Scenarios
// Both players (P1 Left / Pad 1 / Keys 1-3 & P2 Right / Pad 2 / Keys J-K-L or 7-9)
// choose simultaneously on ONE shared screen to trigger live Co-Op Synergy Combos!

export const COUCH_COOP_SCENES = [
  {
    id: 'velvet-gala-pitch',
    badge: '🥂 LIVE SAME-SCREEN CO-OP · VIP GALA',
    title: 'The Midnight Investor Showdown',
    bg: 'assets/images/bg_rooftop.jpg',
    setup:
      'Two powerhouse Broadway & luxury-club backers corner you both on the candlelit rooftop terrace. They want to see if your studio truly runs like a dream-team duo before signing a $1,200 sponsorship check.',
    p1Prompt: 'Your opening move as Co-Founder #1:',
    p2Prompt: 'Your partner move as Co-Founder #2:',
    p1Choices: [
      { id: 'bold', style: 'Commanding Lead', label: 'Take center stage and pitch a bold 5-star premiere guarantee.' },
      { id: 'charm', style: 'Velvet Charm', label: 'Pour vintage champagne and read their unspoken ambitions first.' },
      { id: 'spark', style: 'Playful Heat', label: 'Tease the investors with an impromptu backstage duet preview.' }
    ],
    p2Choices: [
      { id: 'bold', style: 'Power Closer', label: 'Slide the contract across the marble table with ironclad numbers.' },
      { id: 'charm', style: 'Warm Attunement', label: 'Compliment their past hits and lock in effortless trust.' },
      { id: 'spark', style: 'Spotlight Showstopper', label: 'Step close to your partner and steal every camera flash in the room.' }
    ],
    resolve(p1Pick, p2Pick, p1Name, p2Name) {
      if (p1Pick.id === p2Pick.id) {
        return {
          comboTitle: '✦ PERFECT MIRROR SYNC!',
          narrative: `${p1Name} & ${p2Name} moved like one mind — zero hesitation, identical rhythm. The investors grin and sign on the spot!`,
          cash: 750,
          rep: 4,
          coupleBond: 9,
          grace: 5,
          morale: 6,
          insight: 'Same-Screen Co-Op Tip: Matching your partner\'s energy creates instant executive authority.'
        };
      }
      if ((p1Pick.id === 'bold' && p2Pick.id === 'charm') || (p1Pick.id === 'charm' && p2Pick.id === 'bold')) {
        return {
          comboTitle: '👑 VELVET GOOD-COP / POWER-CLOSER!',
          narrative: `${p1Name} set the tone while ${p2Name} balanced it with silky precision. The backers call you the sharpest duo in town!`,
          cash: 920,
          rep: 5,
          coupleBond: 10,
          grace: 6,
          morale: 7,
          insight: 'Real-World Partnership: Complementary styles (warmth + structure) close bigger deals than solo bravado.'
        };
      }
      return {
        comboTitle: '🔥 ELECTRIC CONTRAST SPARK!',
        narrative: `${p1Name} brought the heat while ${p2Name} electrified the room — champagne glasses rise across the terrace!`,
        cash: 820,
        rep: 4,
        coupleBond: 11,
        grace: 4,
        morale: 8,
        insight: 'Playful chemistry between co-founders turns ordinary business nights into legendary press moments.'
      };
    }
  },
  {
    id: 'after-hours-duet',
    badge: '🎤 LIVE SAME-SCREEN CO-OP · KARAOKE STAGE',
    title: 'After-Hours Encore Duet',
    bg: 'assets/images/bg_karaoke.jpg',
    setup:
      '1:30 AM at The Crimson Mic. The band drops a slow, smoky jazz bassline and the whole crowd chants for BOTH co-founders to take the dual spotlights together!',
    p1Prompt: 'How do you open the first verse?',
    p2Prompt: 'How do you answer on the chorus?',
    p1Choices: [
      { id: 'velvet', style: 'Slow-Burn Croon', label: 'Dim the spotlights, lean into the mic, and sing directly to your partner.' },
      { id: 'fire', style: 'Crowd Igniter', label: 'Clap the rhythm high and pull the front tables onto their feet!' },
      { id: 'tease', style: 'Flirty Banter', label: 'Trade a wicked improvised verse teasing your partner\'s stage ego.' }
    ],
    p2Choices: [
      { id: 'velvet', style: 'Silky Harmony', label: 'Step shoulder-to-shoulder and melt into a breathless close harmony.' },
      { id: 'fire', style: 'Showstopping Belt', label: 'Hit the soaring high note as golden confetti lights flash!' },
      { id: 'tease', style: 'Playful Counter', label: 'Steal their mic stand with a smirk and bring the house down!' }
    ],
    resolve(p1Pick, p2Pick, p1Name, p2Name) {
      if (p1Pick.id === 'velvet' && p2Pick.id === 'velvet') {
        return {
          comboTitle: '💋 HYPNOTIC VELVET DUET!',
          narrative: `You could hear a pin drop as ${p1Name} & ${p2Name} sang millimeters apart — then the entire lounge erupted!`,
          cash: 680,
          rep: 4,
          coupleBond: 13,
          grace: 5,
          morale: 9,
          insight: 'Intimate pacing on stage builds deeper emotional pull than sheer volume.'
        };
      }
      if (p1Pick.id === 'tease' && p2Pick.id === 'tease') {
        return {
          comboTitle: '⚡ UNSTOPPABLE BANTER CHEMISTRY!',
          narrative: `${p1Name} & ${p2Name} traded razor-sharp verses until the whole cast was laughing and cheering from the VIP booths!`,
          cash: 740,
          rep: 5,
          coupleBond: 12,
          grace: 5,
          morale: 10,
          insight: 'Playful mutual teasing signals deep comfort and radiates magnetic charisma.'
        };
      }
      return {
        comboTitle: '🌟 STANDING OVATION ENCORE!',
        narrative: `${p1Name} built the tension and ${p2Name} blew the roof off the chorus — tips flood the bar!`,
        cash: 790,
        rep: 5,
        coupleBond: 10,
        grace: 5,
        morale: 8,
        insight: 'Contrast between a sultry setup and an explosive payoff creates classic live show dynamics.'
      };
    }
  },
  {
    id: 'backstage-cast-crisis',
    badge: '🎭 LIVE SAME-SCREEN CO-OP · BACKSTAGE OPS',
    title: 'Ten Minutes to Curtain Call',
    bg: 'assets/images/bg_theater.jpg',
    setup:
      'Ten minutes before a sold-out show, the lighting rig flickers AND two star egos clash in the green room. You split up to save the night together!',
    p1Prompt: 'P1 handles the green room:',
    p2Prompt: 'P2 handles the stage & crowd:',
    p1Choices: [
      { id: 'calm', style: 'Grounded Leadership', label: 'Give both stars calm, specific praise and unite them around the duet.' },
      { id: 'firm', style: 'Decisive Command', label: 'Set crisp professional boundaries and call a 2-minute focus huddle.' },
      { id: 'warm', style: 'Heartfelt Care', label: 'Check fatigue, pour warm tea, and turn nerves into shared laughs.' }
    ],
    p2Choices: [
      { id: 'calm', style: 'Acoustic Interlude', label: 'Turn the dimmer glitch into a candlelit acoustic prelude for VIPs.' },
      { id: 'firm', style: 'Tech Mastermind', label: 'Reroute the spotlight console live so the curtain opens on the dot.' },
      { id: 'warm', style: 'Champagne Host', label: 'Charm the audience personally with backstage stories while cues lock.' }
    ],
    resolve(p1Pick, p2Pick, p1Name, p2Name) {
      const topCare = p1Pick.id === 'warm' || p1Pick.id === 'calm';
      return {
        comboTitle: topCare ? '✨ FLAWLESS DOUBLE-TEAM SAVE!' : '👑 BOSS-TIER CRISIS COMMAND!',
        narrative: `${p1Name} calmed the cast in record time while ${p2Name} turned a tech scare into theater magic — critics never even noticed a glitch!`,
        cash: 860,
        rep: 6,
        coupleBond: 10,
        grace: topCare ? 7 : 5,
        morale: 11,
        insight: 'Divide-and-conquer co-leadership prevents burnout and doubles what one manager can handle under pressure.'
      };
    }
  },
  {
    id: 'private-penthouse-aftercare',
    badge: '💋 LIVE SAME-SCREEN CO-OP · PRIVATE LOUNGE',
    title: 'Midnight Velvet After-Party',
    bg: 'assets/images/bg_rooftop.jpg',
    setup:
      'The marquee lights switch off. Just the two of you remain in the private penthouse suite overlooking the glittering city — deciding how to celebrate your empire together tonight.',
    p1Prompt: 'P1 sets the mood:',
    p2Prompt: 'P2 responds to the moment:',
    p1Choices: [
      { id: 'lead', style: 'Confident & Guiding', label: 'Take their hand decisively: "Tonight you don\'t plan a thing—let me spoil you."' },
      { id: 'tender', style: 'Deep Warmth', label: 'Pull them close by the skyline window and share what you admire most about them.' },
      { id: 'tease', style: 'Playful Spark', label: 'Lock the velvet doors with a wicked grin: "Winner of our next bet picks the rules."' }
    ],
    p2Choices: [
      { id: 'lead', style: 'Bold Takeover', label: 'Spin the tables smoothly: "Bold talk—let\'s see how well you follow MY lead tonight."' },
      { id: 'tender', style: 'Warm Surrender', label: 'Melt into their arms, exhaling every ounce of the week\'s tension.' },
      { id: 'tease', style: 'Electric Dare', label: 'Clink champagne glasses: "Challenge accepted—and raise the stakes!"' }
    ],
    resolve(p1Pick, p2Pick, p1Name, p2Name) {
      return {
        comboTitle:
          p1Pick.id === 'lead' && p2Pick.id === 'tender'
            ? '💋 VELVET SURRENDER & CARE!'
            : p1Pick.id === 'tease' || p2Pick.id === 'tease'
            ? '🔥 HIGH-VOLTAGE COUCH SPARK!'
            : '👑 UNBREAKABLE POWER COUPLE!',
        narrative: `${p1Name} & ${p2Name} turned a quiet midnight rooftop into pure magic — waking up recharged, closer than ever, and ready to own next week!`,
        cash: 450,
        rep: 3,
        coupleBond: 14,
        grace: 6,
        morale: 12,
        insight: 'Protecting playful, affectionate decompression time keeps both your partnership and creative drive thriving.'
      };
    }
  }
];
