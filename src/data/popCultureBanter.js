// Velvet & Spotlight — ✨ Cute, Fun, Sexy & Funny Pop-Culture + Iloilo/Ilonggo Banter Engine
// Loving, zero-copyright-infringing parodies & Easter eggs for minigames, transitions & showbiz life!

import { isGraceWholesomeMode } from '../engine/comfortProfile.js';

export const CUTE_FUNNY_QUIPS = [
  // 🇵🇭 Iloilo & Ilonggo Love + Humor
  {
    vibe: 'cute',
    tag: '🇵🇭 Iloilo Love',
    icon: '🍜',
    text: 'Palangga, nail this combo and we are celebrating with piping-hot La Paz Batchoy & Pancit Molo on the Iloilo Esplanade! Namit gid!'
  },
  {
    vibe: 'funny',
    tag: '🇵🇭 Sweet Ilonggo',
    icon: '🥁',
    text: 'Only in Iloilo can someone roast your missed beat in the sweetest, most loving sing-song Ilonggo accent imaginable — "Ay sus gid, palangga, try again bala!"'
  },
  {
    vibe: 'cute',
    tag: '🇵🇭 Dinagyang Beat',
    icon: '🥭',
    text: 'Hala Bira! Channel that Dinagyang festival drum energy and sweet Guimaras mango sunshine — you got this, love!'
  },
  // 📺 Friends, Modern Family, HIMYM, 2 Broke Girls, B99, Scrubs, BBT/Young Sheldon, Simpsons
  {
    vibe: 'funny',
    tag: '🛋️ Sitcom Classic',
    icon: '☕',
    text: 'PIVOT!! PIVOT!! PIVOT!! Moving your combo score up the leaderboard—and no, we are NOT "on a break" from winning tonight!'
  },
  {
    vibe: 'funny',
    tag: '🏡 Mockumentary',
    icon: '🪜',
    text: '*Looks straight into the invisible documentary camera* — "Gotta fix that step!" …Now watch us nail this stage cue like true showbiz royalty!'
  },
  {
    vibe: 'sexy',
    tag: '🧁 Diner Queens',
    icon: '💋',
    text: 'Sassy, dazzling, and hustling from $42 in the tip jar to a velvet cupcake empire at 2 AM — keep that cheeky grin shining!'
  },
  {
    vibe: 'sexy',
    tag: '☂️ Yellow Umbrella',
    icon: '✨',
    text: 'Suit up, darling—this round is about to be LEGEN… wait for it… DARY! (Bonus romance points if you hold hands under the yellow umbrella!)'
  },
  {
    vibe: 'funny',
    tag: '🚔 Precinct 99',
    icon: '🚨',
    text: 'NOICE! TOIT! COOL COOL COOL COOL COOL! Treat this minigame like the annual Halloween Precinct Heist—zero doubt, 100% style!'
  },
  {
    vibe: 'cute',
    tag: '🩺 Ward Comedy',
    icon: '🦅',
    text: 'EAAAGLE!! Lift your partner up in victory—everyone knows the nurses actually run the entire hospital AND the entire stage!'
  },
  {
    vibe: 'funny',
    tag: '🔬 Prodigy Physics',
    icon: '🎀',
    text: 'Bazinga! A bow-tie Texas boy-genius just calculated your exact pitch harmonics while insisting "That\'s my spot!" on the velvet sofa.'
  },
  {
    vibe: 'funny',
    tag: '🍩 Yellow Sofa',
    icon: '💛',
    text: 'D\'oh! Don\'t blink—hit the golden ring and reward yourself later with "Mmm… glowing velvet donuts…"'
  },
  // 🎬 Lion King, Wicked, Encanto, Frozen, Stitch & Fairy-Tale Magic
  {
    vibe: 'cute',
    tag: '🦁 Savanna Stage',
    icon: '🌅',
    text: 'Hold that highscore up to the sunrise like a tiny lion cub on Pride Rock! Hakuna Matata—zero shift stress for the rest of the night!'
  },
  {
    vibe: 'sexy',
    tag: '💚 Emerald Musical',
    icon: '🧙‍♀️',
    text: 'Cue the dramatic flying harness and emerald spotlight—time to DEFY GRAVITY and make every critic realize how Popular you truly are!'
  },
  {
    vibe: 'cute',
    tag: '🦋 Magical Casita',
    icon: '🚪',
    text: 'Every room in this studio has a magical glowing door… except we STILL don\'t talk about the backstage sound guy who tripped on the mic cable!'
  },
  {
    vibe: 'cute',
    tag: '❄️ Ice Belter',
    icon: '👑',
    text: 'Let It Goooo! Belt it like an ice-castle queen—the cold never bothered you anyway (well, except 3 AM hospital air conditioning!).'
  },
  {
    vibe: 'cute',
    tag: '🛸 Blue Alien Ohana',
    icon: '🌺',
    text: 'Ohana means family—and family means nobody gets left behind in Co-Op! Unleash adorable chaotic blue-gremlin energy!'
  },
  // 🦸 Marvel, Dr. Strange What If, Thanos Post-Infinity-War Roast, Street Fighter & MvC
  {
    vibe: 'funny',
    tag: '🧤 Multiverse Roast',
    icon: '🟣',
    text: 'A Purple Titan tried to snap half our budget—still a way better plot than how the Superhero Multiverse completely fumbled Phases 4 & 5 after Infinity War!'
  },
  {
    vibe: 'cute',
    tag: '⏳ What-If Devotion',
    icon: '🕯️',
    text: 'Even a multiverse sorcerer who broke reality trying to save the wife he lost would tell you: cherish the brilliant woman laughing right beside you tonight!'
  },
  {
    vibe: 'funny',
    tag: '🥊 Fighting Arcade',
    icon: '🔥',
    text: 'HADOUKEN!! SHORYUKEN!! Tag in your Co-Op partner for a 3v3 Hyper Viper Assist — "Wanna take you for a ride!"'
  },
  // 🤼 Wrestling Legends (Undertaker, Rey Mysterio, John Cena, The Rock)
  {
    vibe: 'funny',
    tag: '🔔 Deadman Entrance',
    icon: '🌫️',
    text: '*GONG!* Lights cut pitch black, purple fog fills the theater… and it takes 8 dramatic minutes just to walk up to the karaoke mic!'
  },
  {
    vibe: 'funny',
    tag: '🎭 Booyaka 619',
    icon: '⚡',
    text: 'BOOYAKA 619! Spin cleanly around the stage ropes like a high-flying luchador legend and stick that landing!'
  },
  {
    vibe: 'funny',
    tag: '👋 Invisible Champ',
    icon: '🎺',
    text: 'You Can\'t See Me! Wait—why is there a floating microphone winning S-Rank all by itself on stage?!'
  },
  {
    vibe: 'sexy',
    tag: '🤨 People\'s Eyebrow',
    icon: '🔥',
    text: '*Raises one iconic eyebrow* — IF YA SMELL… what the Velvet Kitchen (and Iloilo batchoy pot) is cookin\' tonight!!'
  },
  // 🇩🇪 German Quiz & Game Shows + Travel
  {
    vibe: 'funny',
    tag: '🧠 Quiz Chair DE',
    icon: '💡',
    text: 'Blue spotlights dim, dramatic synth hums—do you use your 50:50 Joker, or Phone-a-Friend straight to your ultra-smart nurse wife?'
  },
  {
    vibe: 'cute',
    tag: '👧⚔️ Klein vs. Groß',
    icon: '🏆',
    text: 'Top, die Wette gilt! A fearless 9-year-old prodigy just challenged our headline star to beat this high score blindfolded!'
  },
  {
    vibe: 'sexy',
    tag: '✈️ Dream Getaway',
    icon: '🏝️',
    text: 'Ace this round and book the next romantic getaway: London West End rain, Orlando coasters, Santorini sunset domes, Germany, or Iloilo!'
  }
];

let lastQuipIdx = -1;

export function pickRandomCuteQuip({ avoidLast = true } = {}) {
  const grace = isGraceWholesomeMode();
  const pool = grace ? CUTE_FUNNY_QUIPS.filter((q) => q.vibe !== 'sexy') : CUTE_FUNNY_QUIPS;
  if (!pool.length) return CUTE_FUNNY_QUIPS[0];
  let idx = Math.floor(Math.random() * pool.length);
  if (avoidLast && pool.length > 1 && idx === lastQuipIdx) {
    idx = (idx + 1) % pool.length;
  }
  lastQuipIdx = idx;
  return pool[idx];
}
