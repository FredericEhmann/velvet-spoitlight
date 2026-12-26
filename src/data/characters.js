// Velvet & Spotlight — Realistic Cast, Personalities, Intimate Dynamics & Dating Scenes
// Tasteful, mature, consent-first adult relationship simulation paired with real theatrical careers.

import { INTERNATIONAL_CHARACTERS } from './internationalCharacters.js';
import { GLOBAL_EXPANSION_2 } from './globalExpansion2.js';
import { GLOBAL_EXPANSION_3 } from './globalExpansion3.js';
import { GLOBAL_EXPANSION_4 } from './globalExpansion4.js';
import { GLOBAL_EXPANSION_5 } from './globalExpansion5.js';
import { GLOBAL_EXPANSION_6 } from './globalExpansion6.js';
import { GLOBAL_EXPANSION_7 } from './globalExpansion7.js';
import { GLOBAL_EXPANSION_8 } from './globalExpansion8.js';
import { GLOBAL_EXPANSION_9 } from './globalExpansion9.js';
import { GLOBAL_EXPANSION_10 } from './globalExpansion10.js';
import { DACH_EXPANSION_CHARACTERS } from './dachExpansion.js';
import { SUBCULTURE_AND_MULTIVERSE_CHARACTERS } from './subculturesAndMultiverse.js';
import { WORLD_NATIONS_SUBMISSIVE_CHARACTERS } from './worldNationsSubmissive.js';
import { RTS_CLAN_CHARACTERS } from './rtsClansCast.js';
import { WOW_ASCENSION_CHARACTERS } from './wowAscensionCast.js';

const CORE_CHARACTERS = [
  {
    id: 'freder',
    name: 'Freder Seric',
    gender: 'male',
    age: 32,
    origin: 'Germany / Global Stage',
    continent: 'Europe',
    flag: '🇩🇪',
    role: 'Executive Showrunner, Karaoke Boss & Co-Op Tactician',
    archetype: 'The Devoted Showman-Architect',
    portrait: 'assets/images/freder.jpg',
    accent: '#f0b85b',
    tagline: 'Builds whole spotlight universes, hosts legendary karaoke nights, and secretly lives to make GraxDRE smile.',
    bio: 'A razor-sharp German creative visionary, computer-science builder, karaoke showman, and retro-arcade strategist raised on 90s Amiga Bug Bomber, StarCraft 2, Marvel vs. Capcom 2, and dramatic WWE main events. Behind the confident boss energy is a deeply devoted partner who crafts entire worlds just to hear his wife say "that is so cute!"',
    stats: { vocals: 86, acting: 88, stagePresence: 94, dance: 82, reliability: 92 },
    fee: 0,
    idealGenres: ['rock-opera', 'cabaret-romance', 'gospel-choir', 'classic-broadway'],
    personality: {
      traits: ['Charismatic Builder', 'Playfully Competitive', 'Fiercely Devoted', 'Pop-Culture Tactician'],
      attachment: 'All-In Protective Devotion',
      workStyle: 'Creative Mastermind & High-Energy Host',
      stressTrigger: 'Clunky game controls, broken promises, or seeing the people he loves unappreciated'
    },
    dynamics: {
      powerDynamic: 'Switch (Protective Lead & Playful Teammate)',
      intensityStyle: 'Warm Command, Playful Banter & Deep Devotion',
      kinkTags: ['Protective Lead', 'Playful Tease', 'Praise-Driven', 'Warm Aftercare'],
      deeperDesire: 'Loves taking confident, steady lead when setting up unforgettable nights—and melts completely when laughing side-by-side in cozy couch Co-Op with the woman who owns his heart.',
      aftercareNeed: 'Close cuddles, honest laughs, shared late-night snacks, and knowing his partner feels safe and cherished.',
      boundaries: 'Always leads with consent, loyalty, humor, and genuine care.',
      compatibilityGuide: 'Unstoppable chemistry with GraxDRE and anyone who loves witty pop-culture banter, bold shows, and heartfelt loyalty.'
    },
    synergies: {
      chemistryWith: ['graxdre', 'elena', 'leo', 'sora'],
      tensionWith: ['damien']
    },
    dateScenarios: [
      {
        stage: 0,
        title: 'Midnight Xbox Co-Op Showdown',
        location: 'Velvet Living Room, Glowing TV',
        prompt: 'Freder hands you the second controller with a wickedly proud grin, two cups of warm calamansi-honey tea already waiting on the table. "Alright—I upgraded the graphics, fixed the analog stick, and scaled the Evil AI to our MMR. Ready to carry me in 2v2 Bug Bomber or are we settling this in Puyo-Tetris?"',
        choices: [
          {
            label: 'Smile warmly: "Ooh, look how cute the animations are! Let’s team up 2v2 and crush the Evil AI together!"',
            style: 'Warm Co-Op Synergy',
            effects: { chemistry: 18, trust: 16, eqXp: 18 },
            reply: 'Freder’s whole face lights up—half showman, half completely smitten. "You called it cute?! That’s literally S-rank victory before Round 1 even starts. Let’s go, team!"',
            insight: 'Real-World Insight: Celebrating the effort your partner pours into shared hobbies turns everyday couch time into core memories.'
          },
          {
            label: 'Tease playfully: "Careful, Showrunner—last time you talked trash, I hit you with a 5-chain Tetris combo."',
            style: 'Playful Rivalry',
            effects: { chemistry: 15, trust: 14, eqXp: 15 },
            reply: 'He laughs out loud, pulling you playfully against his shoulder. "Okay, fair—149cm of pure tactical menace. Teach me your ways, champ."',
            insight: 'Real-World Insight: Lighthearted teasing paired with affection keeps competitive games joyful instead of tense.'
          },
          {
            label: 'Suggest a cozy detour: "One quick match, then let’s sing a dramatic karaoke duet like we’re on Broadway!"',
            style: 'Romantic Showman',
            effects: { chemistry: 16, trust: 15, eqXp: 16 },
            reply: 'Freder grabs the studio mic immediately with a theatrical bow. "Say less—spotlights on, Maestro!"',
            insight: 'Real-World Insight: Blending each partner’s favorite vibe creates effortless harmony.'
          }
        ]
      },
      {
        stage: 1,
        title: 'The Architect Behind the Curtain',
        location: 'Starlit Rooftop Studio',
        prompt: 'Between booking shows and coding new ideas, Freder leans on the balcony railing looking out at the lights. "You know why I keep building bigger stages and wilder games?" he says quietly, glancing over with warm eyes. "It’s never just about the trophy. It’s about having someone I love right next to me enjoying every second of it."',
        choices: [
          {
            label: 'Hold his hand tight: "I see how hard you work for us, Freder. Rest right here with me for a minute."',
            style: 'Deep Appreciation',
            effects: { chemistry: 18, trust: 20, eqXp: 22, revealDynamic: true },
            reply: 'He exhales softly, kissing the top of your hand and wrapping an arm snugly around you. "Hearing that from you recharges my stamina faster than any power-up."',
            insight: 'Real-World Insight: Builders and protectors rarely ask for rest—inviting them to pause and feel appreciated lands deeply.'
          },
          {
            label: 'Match his bold dream: "Then let’s keep building our empire—London, Orlando, Santorini, Iloilo, all of it together!"',
            style: 'Power Couple',
            effects: { chemistry: 16, trust: 17, eqXp: 18, revealDynamic: true },
            reply: 'Freder beams, eyes sparkling. "Husband and wife against the whole world—and the whole multiverse."',
            insight: 'Real-World Insight: Shared future dreaming bonds couples through joy and purpose.'
          }
        ]
      },
      {
        stage: 2,
        title: 'Encore & Cozy Aftercare',
        location: 'Private Velvet Suite',
        prompt: 'After a wild opening night of roaring crowds, wrestling promos, and electric duets, the theater finally goes quiet. Freder tosses his velvet blazer over the chair, opens his arms, and grins softly. "Show’s over, superstar. Come here—no schedules, no stress, just us."',
        choices: [
          {
            label: 'Tuck right into his arms: "Best boss, best teammate, best home I could ever ask for."',
            style: 'Cherished Aftercare',
            effects: { chemistry: 20, trust: 20, eqXp: 24 },
            reply: 'He pulls you close with a quiet, happy laugh, resting his chin gently on your head. "Always yours—every week, every level, every lifetime."',
            insight: 'Real-World Insight: Stepping out of high-energy performance mode into unhurried closeness keeps passion grounded in peace.'
          }
        ]
      }
    ]
  },

  {
    id: 'graxdre',
    name: 'GraxDRE',
    gender: 'female',
    age: 28,
    origin: 'Iloilo, Philippines',
    continent: 'Southeast Asia',
    flag: '🇵🇭',
    speaksGerman: true,
    spokenLanguages: ['de', 'tl', 'hil', 'en'],
    role: 'Radiant Gospel Vocalist, Nurse Heroine & Co-Op Queen',
    archetype: 'The 149cm Iloilo Songbird',
    portrait: 'assets/images/graxdre.jpg',
    accent: '#ff7eb6',
    tagline: '149cm of pure Iloilo brilliance—fluent in German, Tagalog, Ilonggo & English, angelic gospel belter, compassionate nurse, and unstoppable Xbox Co-Op queen.',
    bio: 'Born and raised with warm Ilonggo grace in Iloilo, Philippines, GraxDRE speaks effortless Ilonggo, Tagalog, English, and German—pairing a razor-sharp clinical nurse’s mind with a voice that can lift an entire gospel choir straight to heaven. She lights up over genuinely adorable details ("that is so cute!"), adores Wicked, Encanto, Lion King, Friends & hot La Paz Batchoy—and quietly wrecks Evil AI squads on the couch.',
    stats: { vocals: 97, acting: 89, stagePresence: 94, dance: 91, reliability: 96 },
    fee: 0,
    idealGenres: ['gospel-choir', 'classic-broadway', 'cabaret-romance', 'noir-jazz'],
    personality: {
      traits: ['Brilliant Nurse Mind', 'Radiant Gospel Grace', 'Cute & Warmly Witty', 'Fierce Co-Op Queen'],
      attachment: 'Deeply Loving & Faithfully Devoted',
      workStyle: 'Compassionate Precision & Joyful Spark',
      stressTrigger: 'Feeling rushed after a long shift, clunky unpolished menus, or heartless cynicism'
    },
    dynamics: {
      powerDynamic: 'Warm Switch (Cherished Heart & Playful Spark)',
      intensityStyle: 'Tender Adoration, Specific Praise & Cozy Romance',
      kinkTags: ['Cherished Devotion', 'Praise-Driven', 'Cozy Cuddles', 'Warm Aftercare'],
      deeperDesire: 'After spending long shifts caring brilliantly for everyone else, she blossoms when her partner pampers her with genuine thoughtfulness, cute surprises, heartfelt words, and warm unhurried closeness.',
      aftercareNeed: 'Warm tea or Batchoy, soft forehead kisses, sincere gratitude for her caring heart, and playful laughter.',
      boundaries: 'Values grace, dignity, emotional honesty, and cozy affection above cheap drama.',
      compatibilityGuide: 'Soulmate-tier synergy with Freder Seric! Loves cute kawaii polish, gospel/OPM karaoke duets, Filipino food dates, and teamwork.'
    },
    synergies: {
      chemistryWith: ['freder', 'marisol', 'elena', 'sora'],
      tensionWith: ['viktor']
    },
    dateScenarios: [
      {
        stage: 0,
        title: 'Post-Shift Iloilo Merienda & Gospel Hum',
        location: 'Cozy Fairy-Lit Café Lounge',
        prompt: 'GraxDRE kicks off her comfy shoes after a marathon clinical shift, her dark eyes brightening the moment she spots steaming La Paz Batchoy, warm pandesal, and calamansi-honey tea waiting on the table. "Aba—namit gid!" she laughs softly, smiling up at you. "You even put fairy lights on the table… okay, admit it, are you trying to melt my heart right now?"',
        choices: [
          {
            label: 'Smile softly: "Every single day, palangga. Sit back—you took care of everyone today, now it’s my turn to spoil you."',
            style: 'Devoted Care & Praise',
            effects: { chemistry: 19, trust: 18, eqXp: 20 },
            reply: 'Her cheeks glow rose-warm and she squeezes your hand gently. "You always know exactly how to make my tired heart feel so light. Palangga ta gid ka!"',
            insight: 'Real-World Insight: Caregivers and nurses pour out empathy all day—receiving effortless, thoughtful care restores their spirit instantly.'
          },
          {
            label: 'Offer a duet challenge: "Wait till you see the cute kawaii karaoke stage I made—one gospel chorus together after soup?"',
            style: 'Cute & Musical',
            effects: { chemistry: 17, trust: 16, eqXp: 18 },
            reply: 'She peeks at the screen and gasps with the brightest grin: "Aww, that is SO cute!! Look at the little winged notes! Okay, grab the other mic!"',
            insight: 'Real-World Insight: Tailoring shared moments to what genuinely delights your partner creates instant spark.'
          },
          {
            label: 'Joke tenderly: "Plus I bought Halo-Halo with extra ube—bribery level 100 so you’ll carry me in Vase Smasher!"',
            style: 'Funny & Sweet',
            effects: { chemistry: 16, trust: 15, eqXp: 16 },
            reply: 'GraxDRE giggles, tapping your nose playfully. "Bribery accepted—and yes, I will definitely save your lawn from the Cone-Hat zombies!"',
            insight: 'Real-World Insight: Playful inside jokes and favorite comfort foods turn ordinary evenings into miniature vacations.'
          }
        ]
      },
      {
        stage: 1,
        title: 'The 149cm Co-Op Champion',
        location: 'Starlight Rooftop Arcade',
        prompt: 'With pink fairy lights twinkling overhead, GraxDRE leans forward with her controller, effortlessly chaining faceted heart gems in 2v2 Bejeweled while Evil AI scrambles to keep up. She glances sideways with a triumphant, adorable smirk. "Did you see that cascade?! Don’t underestimate 149cm of Iloilo strategy, mahal!"',
        choices: [
          {
            label: 'Cheer like a total fan: "MVP!! Unstoppable Queen! Come here for your championship forehead kiss!"',
            style: 'Adoring Hype-Partner',
            effects: { chemistry: 18, trust: 19, eqXp: 20, revealDynamic: true },
            reply: 'She beams, leaning right into the kiss before giggling softly. "Keep cheering like that and we’re hitting Grandmaster MMR tonight!"',
            insight: 'Real-World Insight: Celebrating your partner’s wins enthusiastically makes couch Co-Op feel truly bonding.'
          },
          {
            label: 'Sync hearts warmly: "Best teammate in every game and every chapter of life—let’s take a slow starlight breather too."',
            style: 'Tender Balance',
            effects: { chemistry: 17, trust: 20, eqXp: 22, revealDynamic: true },
            reply: 'She rests her head gently on your shoulder, humming a soft harmony. "With you beside me, even the busiest week feels peaceful."',
            insight: 'Real-World Insight: Balancing exciting play with quiet emotional presence nurtures deep long-term intimacy.'
          }
        ]
      },
      {
        stage: 2,
        title: 'Starlight Esplanade Promise',
        location: 'Lantern-Lit Waterfront Terrace',
        prompt: 'Golden reflections shimmer on the water like the Iloilo Esplanade at sunset. GraxDRE looks up at you with sparkling, deeply trusting eyes, humming the sweetest chorus from her favorite gospel melody. "No matter where we go—Germany, London, Orlando, Santorini, or home—you make me feel so seen and so loved."',
        choices: [
          {
            label: 'Hold her close: "Palangga ta gid ka, GraxDRE. Every song, every game, every dream—always with you."',
            style: 'Soulmate Devotion',
            effects: { chemistry: 22, trust: 22, eqXp: 25 },
            reply: 'Her smile is pure starlight as she wraps both arms around you. "Forever my favorite player one."',
            insight: 'Real-World Insight: Speaking your partner’s love language—and even a few cherished words from their home dialect—deepens lifelong connection.'
          }
        ]
      }
    ]
  },

  {
    id: 'elena',
    name: 'Elena Vance',
    gender: 'female',
    age: 29,
    origin: 'New York, USA',
    continent: 'North America',
    flag: '🇺🇸',
    role: 'Jazz Vocalist & Cabaret Choreographer',
    archetype: 'The Velvet Perfectionist',
    portrait: 'assets/images/elena.jpg',
    accent: '#d94862',
    tagline: 'Commands every room she enters—secretly aching for someone strong enough to let her rest.',
    bio: 'A former conservatory dancer who pivoted to late-night jazz after a knee injury ended her ballet run. Elena runs rehearsals like clockwork and never misses a cue, which intimidates half the industry. Behind the poised burgundy satin is someone exhausted from always carrying the room alone.',
    stats: { vocals: 86, acting: 74, stagePresence: 91, dance: 78, reliability: 87 },
    fee: 650,
    idealGenres: ['noir-jazz', 'cabaret-romance'],
    personality: {
      traits: ['Composed', 'Perfectionist', 'Sharp-Witted', 'Secretly Overburdened'],
      attachment: 'Guardedly Devoted',
      workStyle: 'Methodical & Punctual',
      stressTrigger: 'Chaotic, unprepared leadership or feeling micromanaged without competence'
    },
    dynamics: {
      powerDynamic: 'Submissive (Guided Surrender)',
      intensityStyle: 'Praise-Driven & Structured Calm',
      kinkTags: ['Submissive', 'Praise-Driven', 'Structure & Guidance', 'Warm Aftercare'],
      deeperDesire: 'Because she makes a hundred high-stakes decisions a day, private surrender with someone deeply steady and decisive feels like taking off heavy armor. She melts under calm direction and specific, earned praise.',
      aftercareNeed: 'Quiet physical closeness, affirmation that she did well, and zero pressure to "perform" afterward.',
      boundaries: 'Never mistakes condescension for dominance. Demands real competence and explicit respect outside the dynamic.',
      compatibilityGuide: 'Thrives with calm, confident leadership, clear plans, and sincere praise. Pulls away from indecisiveness or cheap arrogance.'
    },
    synergies: {
      chemistryWith: ['julian', 'marcus', 'damien'],
      tensionWith: ['sora']
    },
    dateScenarios: [
      {
        stage: 0,
        title: 'After-Hours Espresso & Velvet',
        location: 'Empty Jazz Lounge, 1:15 AM',
        prompt: 'The last patrons have left. Elena slides her heels off under the velvet booth, rolling tension out of her shoulders. "Everyone thinks hosting and staging is glamorous," she says, hazel eyes studying you over a coupe glass. "Tell me honestly—when things go sideways on show night, do you panic or do you take the wheel?"',
        choices: [
          {
            label: 'Take calm command: "Sit back, Elena. Tonight you are off-duty—I handle the wheel."',
            style: 'Dominant / Grounding',
            effects: { chemistry: 14, trust: 10, eqXp: 15 },
            reply: 'Something visibly softens in her jaw. A slow, startled smile curves her lips. "Careful," she murmurs, leaning a fraction closer. "Say that like you mean it and I might actually let you."',
            insight: 'Real-World Insight: High-responsibility professionals often crave partners who carry mental load effortlessly. Confident warmth signals safety far better than boasting.'
          },
          {
            label: 'Offer warm praise: "You carried that whole second set tonight. Your control is hypnotic."',
            style: 'Praise / Attentive',
            effects: { chemistry: 11, trust: 12, eqXp: 12 },
            reply: 'Her cheeks flush faintly beneath the amber booth light. "Most people only notice when I miss a note. You actually watched the phrasing... thank you."',
            insight: 'Real-World Insight: Specific praise ("your phrasing in the second set") lands ten times deeper than generic flattery ("you\'re hot"), because it proves genuine attention.'
          },
          {
            label: 'Play it cocky: "I never panic—I just tell everyone to shut up and follow me."',
            style: 'Brash / Misread',
            effects: { chemistry: -4, trust: -8, eqXp: 8 },
            reply: 'Her expression cools instantly, the poised wall snapping back up. "Command isn\'t volume, darling. Remember that before you direct my stage."',
            insight: 'Real-World Insight: True leadership (and healthy dominance) relies on composure and consent, never bluster. Aggression without attunement triggers defensiveness.'
          }
        ]
      },
      {
        stage: 1,
        title: 'The Quiet Confession',
        location: 'Midnight Rooftop Terrace',
        prompt: 'City lights glitter below the railing. Elena traces the rim of her glass, unusually candid. "Can I tell you something I never admit to castmates? I hate always being the one in charge. Sometimes I just want someone I trust to set the tone, tell me what they want, and let me stop calculating." She looks up, testing how you handle vulnerability.',
        choices: [
          {
            label: 'Honor it with clarity: "I love that side of you. Tell me your boundaries first—then let me take care of the rest."',
            style: 'Consent-First Dominant',
            effects: { chemistry: 16, trust: 16, eqXp: 20, revealDynamic: true },
            reply: 'Her breath catches slightly, and she reaches across the marble table to interlace her fingers with yours. "Ask my boundaries first, then take charge? You have no idea how rare—and how dangerously attractive—that is."',
            insight: 'Real-World Insight: Explicit boundary check-ins don\'t kill romance or tension—they create the psychological safety that lets deeper surrender and intimacy actually happen.'
          },
          {
            label: 'Validate gently: "You never have to be armor-plated around me. We can take turns holding the weight."',
            style: 'Warm Egalitarian',
            effects: { chemistry: 10, trust: 15, eqXp: 15, revealDynamic: true },
            reply: 'She smiles softly, resting her forehead lightly against your shoulder. "Just knowing I don\'t have to hold the ceiling up tonight feels like a miracle."',
            insight: 'Real-World Insight: Even when someone leans submissive, emotional reciprocity and unconditional warmth build lasting trust.'
          },
          {
            label: 'Tease dismissively: "Wait, the ice queen wants to be bossed around? That\'s hilarious."',
            style: 'Insensitive',
            effects: { chemistry: -12, trust: -16, eqXp: 6 },
            reply: 'She withdraws her hand and stands smoothly, grabbing her wrap. "I thought you were sharper than that. Goodnight."',
            insight: 'Real-World Insight: Never mock a partner\'s vulnerable disclosure about their desires. Shame shuts down intimacy immediately.'
          }
        ]
      },
      {
        stage: 2,
        title: 'Velvet Aftercare',
        location: 'Private Dressing Suite, Post-Show',
        prompt: 'After an electric, tension-filled evening where you set the pace and watched her melt completely out of her perfectionist shell, the room falls quiet. Elena sits wrapped in your jacket, eyes bright but softly raw. "Stay with me for a minute?" she whispers, watching to see who you are when the intensity fades.',
        choices: [
          {
            label: 'Ground her with aftercare: Pour warm tea, hold her close, and tell her specifically how captivating she was.',
            style: 'Attentive Aftercare',
            effects: { chemistry: 18, trust: 18, eqXp: 22 },
            reply: 'She exhales a long, trembling breath and tucks into your side. "You never drop me after the curtain falls. I think I\'m genuinely falling for you."',
            insight: 'Real-World Insight: Aftercare—decompression, warmth, hydration, and reassurance—is essential after high-intensity emotional or power-dynamic experiences. It prevents "sub drop" and cements deep trust.'
          },
          {
            label: 'Keep the playful spark light: "Stay right here—five minutes of quiet, then I\'m ordering your favorite late-night dumplings."',
            style: 'Tender & Playful',
            effects: { chemistry: 14, trust: 14, eqXp: 16 },
            reply: 'She laughs softly, kissing your jaw. "Bossy and thoughtful. Dangerous combination."',
            insight: 'Real-World Insight: Blending gentle structure with practical care makes partners feel cherished long after the dramatic moment ends.'
          },
          {
            label: 'Check your phone right away to review tomorrow\'s call sheet.',
            style: 'Detached',
            effects: { chemistry: -10, trust: -12, eqXp: 5 },
            reply: 'Elena quietly slips off your jacket and folds it neatly on the chair. "Right. Back to business." The warmth vanishes from the room.',
            insight: 'Real-World Insight: Abrupt emotional withdrawal right after vulnerability feels like rejection. Always transition gently back to everyday mode.'
          }
        ]
      }
    ]
  },

  {
    id: 'julian',
    name: 'Julian Mercer',
    gender: 'male',
    age: 33,
    origin: 'London, UK',
    continent: 'Europe',
    flag: '🇬🇧',
    role: 'Baritone Stage Actor & Method Director',
    archetype: 'The Velvet Tactician',
    portrait: 'assets/images/julian.jpg',
    accent: '#8a6fdf',
    tagline: 'Magnetic, exacting, and unnervingly observant—he reads subtext before you speak.',
    bio: 'An acclaimed off-Broadway antagonist whose smoky baritone can silence a restless theater in two bars. Julian is fiercely protective of actors who respect the craft and icy toward phonies. He lives for dramatic tension, crisp precision, and people who can hold eye contact.',
    stats: { vocals: 79, acting: 93, stagePresence: 88, dance: 56, reliability: 82 },
    fee: 720,
    idealGenres: ['noir-jazz', 'classic-broadway', 'rock-opera'],
    personality: {
      traits: ['Commanding', 'Perceptive', 'Dry-Witted', 'Fiercely Loyal'],
      attachment: 'Slow-Burn & Protective',
      workStyle: 'Intense Method Focus',
      stressTrigger: 'Sloppy half-measures or people hiding behind polite lies'
    },
    dynamics: {
      powerDynamic: 'Dominant (Calm Tactician)',
      intensityStyle: 'Consensual Edge & Teasing Tension (Soft Sadist)',
      kinkTags: ['Dominant', 'Tactician', 'Playful Sadist / Edge', 'Grounding Aftercare'],
      deeperDesire: 'Julian is drawn to the electricity of controlled tension—teasing a partner right to the edge of their composure, testing their focus consensually, and watching them bloom when they trust his steady hand.',
      aftercareNeed: 'Honest feedback on what felt thrilling vs. too sharp; loves taking care of his partner afterward with quiet devotion.',
      boundaries: 'Strict about safewords, check-ins, and zero real cruelty. Despises manipulation outside clear mutual agreement.',
      compatibilityGuide: 'Admires courage, candor, and either poised surrender or sharp banter. Respects someone who states their limits plainly.'
    },
    synergies: {
      chemistryWith: ['elena', 'camille', 'nadia'],
      tensionWith: ['damien']
    },
    dateScenarios: [
      {
        stage: 0,
        title: 'Notes Over Single Malt',
        location: 'Backstage Green Room',
        prompt: 'Julian leans against the mahogany table, sleeves rolled neatly, swirling amber scotch. His steel-gray gaze locks onto yours for a beat longer than polite conversation allows. "You have an eye for talent," he murmurs, voice a low resonant rumble. "Most managers flinch when I push back in rehearsal. You didn\'t. Are you fearless, or do you just enjoy the tension?"',
        choices: [
          {
            label: 'Hold his gaze smoothly: "Maybe I enjoy seeing what you do when I don\'t flinch."',
            style: 'Confident Tension',
            effects: { chemistry: 15, trust: 11, eqXp: 15 },
            reply: 'A razor-thin, genuinely delighted smile touches his mouth. "Well played. Now you have my undivided attention."',
            insight: 'Real-World Insight: Comfortable eye contact and calm poise signal emotional regulation—a magnet for dominant, observant personalities.'
          },
          {
            label: 'Yield playfully: "Honestly? Your focus is intimidating—and I kind of like letting you set the pace."',
            style: 'Honest Submissive Spark',
            effects: { chemistry: 14, trust: 13, eqXp: 14 },
            reply: 'His eyes darken with warm intrigue as he steps just into your personal space. "Candor suits you. Keep being that honest with me."',
            insight: 'Real-World Insight: Naming attraction openly without losing self-respect invites healthy dominant energy to step forward.'
          },
          {
            label: 'Deflect stiffly: "I\'m just trying to keep the rehearsal schedule on track, Julian."',
            style: 'All-Business',
            effects: { chemistry: -3, trust: 5, eqXp: 8 },
            reply: 'He inclines his head respectfully, stepping back. "Fair enough. Professionalism first."',
            insight: 'Real-World Insight: Setting a purely professional boundary is always valid—it preserves work trust even if it cools romantic momentum.'
          }
        ]
      },
      {
        stage: 1,
        title: 'The Edge of Composure',
        location: 'Rooftop Lounge Corner Booth',
        prompt: 'The city hums beneath the terrace. Julian sets his glass down and speaks with disarming directness. "I\'m not interested in lukewarm romance. I like intensity—setting rules, teasing you until your pulse races, testing how much delicious tension you can hold—only ever as far as you genuinely want. Tell me straight: does that thrill you, or is it too sharp?"',
        choices: [
          {
            label: 'Negotiate openly: "It thrills me—provided we talk through our limits and safewords clearly first."',
            style: 'Mature Consent & Alignment',
            effects: { chemistry: 18, trust: 17, eqXp: 22, revealDynamic: true },
            reply: 'He exhales with genuine admiration, resting a warm hand gently along your wrist. "You speak my language fluently. Let\'s draw the map together, line by line."',
            insight: 'Real-World Insight: Healthy kink/power dynamics treat negotiation as foreplay, not bureaucracy. Discussing green/yellow/red limits upfront builds immense trust.'
          },
          {
            label: 'Flip the chessboard: "Sounds thrilling—so long as you know I might push back and test your composure too."',
            style: 'Switch / Banter',
            effects: { chemistry: 15, trust: 13, eqXp: 16, revealDynamic: true },
            reply: 'A low laugh escapes him. "A worthy sparring partner. I\'ll hold you to that."',
            insight: 'Real-World Insight: Honest mismatch or switch negotiation early prevents silent resentment later—compatibility is co-created.'
          },
          {
            label: 'Bluff carelessly: "I have no limits, do whatever you want."',
            style: 'Reckless / Red Flag',
            effects: { chemistry: -8, trust: -14, eqXp: 10 },
            reply: 'Julian frowns, instantly cooling the moment. "No. Anyone who claims they have zero boundaries hasn\'t thought about them—and I don\'t play without a real map."',
            insight: 'Real-World Insight: Experienced, ethical dominants view "I have no limits" as a warning sign. Knowing and voicing your boundaries protects both partners.'
          }
        ]
      },
      {
        stage: 2,
        title: 'Behind the Curtain',
        location: 'Julian\'s Dimly Lit Rehearsal Loft',
        prompt: 'After a breathtaking, consensual evening of sharp banter and controlled intensity, Julian checks in immediately—his hand steady at the back of your neck, voice stripped of theater, soft and deeply present. "Color check. How\'s your head? Tell me what you need right now."',
        choices: [
          {
            label: 'Answer honestly: "Green. My heart is still racing—stay close and talk me down slowly."',
            style: 'Clear Communication',
            effects: { chemistry: 18, trust: 18, eqXp: 20 },
            reply: 'He pulls a cashmere throw around you both, kissing your temple with surprising tenderness. "Right here. Nowhere else I\'d rather be."',
            insight: 'Real-World Insight: Traffic-light check-ins (Green / Yellow / Red) work in everyday relationships too—they let partners gauge emotional bandwidth quickly without guessing.'
          },
          {
            label: 'Offer care back: "Green—and thank you for how attentive you were. How are you feeling?"',
            style: 'Mutual Care (Top-Drop Awareness)',
            effects: { chemistry: 16, trust: 20, eqXp: 24 },
            reply: 'Julian blinks, visibly touched—almost caught off guard. "Nobody usually asks the dominant how they\'re landing. Thank you... truly."',
            insight: 'Real-World Insight: Dominants experience adrenaline drop ("top drop") too. Checking in on the partner who held the container creates rare, profound mutual intimacy.'
          },
          {
            label: 'Brush it off: "Relax, it\'s not that deep. Let\'s just go."',
            style: 'Avoidant',
            effects: { chemistry: -9, trust: -12, eqXp: 6 },
            reply: 'His warmth retreats behind polished politeness. "Right. Let me call you a car."',
            insight: 'Real-World Insight: Dismissing a partner\'s emotional check-in undermines the safety required for intense dynamics.'
          }
        ]
      }
    ]
  },

  {
    id: 'sora',
    name: 'Sora Takahashi',
    gender: 'female',
    age: 26,
    origin: 'Tokyo, Japan',
    continent: 'East Asia',
    flag: '🇯🇵',
    role: 'Indie Rock Frontwoman & Synth-Pop Composer',
    archetype: 'The Electric Rebel',
    portrait: 'assets/images/sora.jpg',
    accent: '#c84bff',
    tagline: 'Fierce vocals, barbed wit, and a heart that craves real fire over polite small talk.',
    bio: 'Raised between Tokyo synth-clubs and downtown punk basements, Sora writes blistering hooks and refuses to water herself down for corporate producers. She picks playful fights to test if you\'re real—and works herself past exhaustion when inspired.',
    stats: { vocals: 89, acting: 69, stagePresence: 85, dance: 75, reliability: 68 },
    fee: 520,
    idealGenres: ['rock-opera', 'scifi-pop'],
    personality: {
      traits: ['Rebellious', 'Quick-Witted', 'Fiercely Creative', 'Prone to Burnout'],
      attachment: 'Feisty & Testing (Deeply Loyal Once Won)',
      workStyle: 'Midnight Creative Bursts',
      stressTrigger: 'Boring corporate scripts or fake politeness'
    },
    dynamics: {
      powerDynamic: 'Switch (Bratty Sub / Playful Dom)',
      intensityStyle: 'Cathartic Intensity (Masochistic Edge) & Verbal Sparring',
      kinkTags: ['Switch', 'Bratty Sparring', 'Masochistic / Cathartic', 'High-Stakes Tension'],
      deeperDesire: 'Sora feels most alive in vivid sensory and emotional contrast—verbal sparring with someone who won\'t back down, testing her endurance in consensual high-intensity dynamics (a cathartic masochistic streak), or flipping the script to tease you breathless.',
      aftercareNeed: 'Direct, unvarnished affection, messy laughter, late-night ramen, and zero condescension.',
      boundaries: 'Hates fake authority, guilt-tripping, or being told to "tone herself down."',
      compatibilityGuide: 'Matches best with witty pushback, steady nerve, and unapologetic authenticity.'
    },
    synergies: {
      chemistryWith: ['leo', 'damien', 'camille'],
      tensionWith: ['elena', 'nadia']
    },
    dateScenarios: [
      {
        stage: 0,
        title: 'Soundcheck Sparring',
        location: 'Neon Alley Outside the Lounge',
        prompt: 'Sora leans against the brick wall under a magenta neon sign, leather jacket slung over one shoulder, grinning like trouble. "So, big-shot casting agent," she teases, stepping right into your space. "You gonna try to package me into some safe, shiny pop ballad, or can you actually handle a little chaos?"',
        choices: [
          {
            label: 'Match her banter: "Keep talking like that and I\'ll put you on first—let\'s see if your voice backs up your mouth."',
            style: 'Playful Challenge / Brat Tamer',
            effects: { chemistry: 16, trust: 11, eqXp: 15 },
            reply: 'Her grin turns electric, eyes sparkling. "Oh, *now* we\'re talking. Finally someone with a spine in this town."',
            insight: 'Real-World Insight: "Bratty" playfulness is often a test of steadiness and humor. Matching it playfully without losing your temper builds instant spark.'
          },
          {
            label: 'See beneath the armor: "I don\'t want to tame your sound—I want to build a stage big enough for it."',
            style: 'Sincere Creative Respect',
            effects: { chemistry: 12, trust: 15, eqXp: 16 },
            reply: 'Her teasing posture drops for a second, revealing genuine surprise. "...Okay. That might be the hottest thing a manager has ever said to me."',
            insight: 'Real-World Insight: Rebellious creatives resist control, not partnership. Framing collaboration around expanding their freedom earns fierce loyalty.'
          },
          {
            label: 'Lecture her: "If you want real gigs, you need to stop acting difficult and follow my lead."',
            style: 'Rigid / Controlling',
            effects: { chemistry: -10, trust: -12, eqXp: 6 },
            reply: 'She rolls her eyes and pushes off the wall. "Ugh, another suit. Call me when you grow a pulse."',
            insight: 'Real-World Insight: Confusing rigidity with authority alienates independent talent—both in casting and in dating.'
          }
        ]
      },
      {
        stage: 1,
        title: 'Static & Catharsis',
        location: 'Rooftop Fire Escape, Midnight',
        prompt: 'Sora taps a restless rhythm on her knee, looking out at the electric skyline. "Weird question—don\'t make it weird," she mutters with a crooked smirk. "My brain runs at 200 BPM all day. The only time it actually goes quiet is intense contrast—sparring hard, feeling a real sting of tension, pushing my edge with someone I trust... or pushing *them*. Does that sound crazy?"',
        choices: [
          {
            label: 'Embrace it calmly: "Not crazy at all—it\'s catharsis. Intensity quiets the noise when it\'s with the right person."',
            style: 'Psychologically Grounded',
            effects: { chemistry: 17, trust: 18, eqXp: 22, revealDynamic: true },
            reply: 'She stares at you for three quiet seconds, then bumps her shoulder warmly into yours. "Damn. You actually get it. Most people either freak out or treat it like a cliché."',
            insight: 'Real-World Insight: Research in psychology shows consensual intense/masochistic dynamics often induce "subspace" or transient hypofrontality—quieting anxious overthinking through focused physical/emotional presence.'
          },
          {
            label: 'Lean into the Switch spark: "Not crazy. And honestly, I love the idea of trading who holds the edge."',
            style: 'Playful Switch Energy',
            effects: { chemistry: 16, trust: 14, eqXp: 18, revealDynamic: true },
            reply: 'A wicked, delighted laugh breaks across her face. "Oh, you are *definitely* trouble. Let\'s set ground rules over ramen."',
            insight: 'Real-World Insight: Switch dynamics thrive on explicit negotiation—clarifying who is leading tonight keeps spontaneity exciting rather than confusing.'
          },
          {
            label: 'Dismiss it awkwardly: "Yeah, that sounds a little intense for me, maybe try yoga?"',
            style: 'Dismissive',
            effects: { chemistry: -11, trust: -13, eqXp: 7 },
            reply: 'She forces a brittle laugh and zips her jacket. "Right. Yoga. Forget I said anything."',
            insight: 'Real-World Insight: If a partner\'s kink isn\'t for you, decline with warmth and respect ("That\'s outside my comfort zone, though I appreciate you telling me") rather than minimizing them.'
          }
        ]
      },
      {
        stage: 2,
        title: 'Neon Afterglow',
        location: '24-Hour Noodle Bar, 2:30 AM',
        prompt: 'After a breathless, consensual night of high-voltage teasing and cathartic intensity, Sora sits across from you in an oversized hoodie, hair messy, eyes unusually soft and unguarded as steam rises between you. "Hey... don\'t look at me like that," she mutters with a shy grin. "I\'m not used to feeling this calm."',
        choices: [
          {
            label: 'Stay real and warm: Slide her extra chili oil, smile gently, and tell her she\'s brilliant—edge and all.',
            style: 'Grounded Aftercare',
            effects: { chemistry: 17, trust: 18, eqXp: 20 },
            reply: 'She grins softly, kicking your shin lightly under the booth. "Careful. Keep showing up like this and I\'ll write a whole rock opera about you."',
            insight: 'Real-World Insight: Aftercare doesn\'t always look like candlelight—for some people it looks like comfort food, humor, and feeling completely accepted without judgment.'
          },
          {
            label: 'Check in directly: "Hey—scale of one to ten, how\'s your head after tonight? Need quiet or need to talk?"',
            style: 'Attentive Check-In',
            effects: { chemistry: 15, trust: 19, eqXp: 22 },
            reply: '"Solid nine. Loud heart, quiet brain—best feeling in the world. Thanks for actually asking."',
            insight: 'Real-World Insight: Offering a simple choice ("quiet or talk?") reduces decision fatigue after intense emotional highs.'
          },
          {
            label: 'Tease her nonstop without reading her softer mood.',
            style: 'Misread Aftercare',
            effects: { chemistry: -6, trust: -9, eqXp: 6 },
            reply: 'She sighs and rubs her temples. "Hey, pause the banter for five minutes, okay? I\'m a little raw right now."',
            insight: 'Real-World Insight: Knowing when to shift gears from playful edge to genuine tenderness is the hallmark of high emotional intelligence.'
          }
        ]
      }
    ]
  },

  {
    id: 'damien',
    name: 'Damien Croix',
    gender: 'male',
    age: 31,
    origin: 'Paris, France',
    continent: 'Europe',
    flag: '🇫🇷',
    role: 'Acrobatic Tenor & Cabaret Charmer',
    archetype: 'The Velvet Showman',
    portrait: 'assets/images/damien.jpg',
    accent: '#e6a84c',
    tagline: 'Pure Parisian stage glamour—turns a glance across a crowded room into a private secret.',
    bio: 'A former European nouveau-cirque vocalist who knows how to seduce three hundred strangers with one spotlight cue. Damien is endlessly warm and theatrical, though he quietly wonders if anyone wants the man behind the champagne sparkle.',
    stats: { vocals: 81, acting: 77, stagePresence: 92, dance: 89, reliability: 76 },
    fee: 680,
    idealGenres: ['cabaret-romance', 'scifi-pop', 'classic-broadway'],
    personality: {
      traits: ['Magnetic', 'Sensual', 'Generous', 'Secretly Craves Being Truly Seen'],
      attachment: 'Affectionate & Expressive',
      workStyle: 'High-Energy Theatrical Flair',
      stressTrigger: 'Feeling treated like a disposable pretty prop'
    },
    dynamics: {
      powerDynamic: 'Dominant (Pleasure / Sensual Dom)',
      intensityStyle: 'Anticipation, Worship & Exhibitionist Glamour',
      kinkTags: ['Sensual Dominant', 'Pleasure-Focused', 'Voyeur / Glamour Tension', 'Romantic'],
      deeperDesire: 'Damien adores crafting slow-burn anticipation—dressing up, stealing charged glances across a glamorous room, then guiding his partner with unhurried, devoted sensual focus until they feel completely worshiped.',
      aftercareNeed: 'Being seen as real, flawed, and loved without needing to put on a dazzling show.',
      boundaries: 'Zero public disrespect or crossing bystanders\' consent—glamour tension is strictly consensual and tasteful.',
      compatibilityGuide: 'Glows when you savor atmosphere, appreciate his craft, and see past his charming mask.'
    },
    synergies: {
      chemistryWith: ['elena', 'sora', 'marcus'],
      tensionWith: ['julian']
    },
    dateScenarios: [
      {
        stage: 0,
        title: 'Champagne & Spotlight',
        location: 'Velvet Mezzanine Overlooking the Gala',
        prompt: 'Damien leans on the brass balustrade, silk collar relaxed, watching the gala shimmer below. He hands you a flute of champagne, fingers lingering warmly. "Look at this room, mon cœur," he murmurs. "Everyone performing, pretending they aren\'t watching each other. Tell me—do you prefer staying invisible in the wings, or feeling all eyes on you?"',
        choices: [
          {
            label: 'Match his theatricality: "I like the wings—except when *your* eyes are on me across the room."',
            style: 'Sensual Tension',
            effects: { chemistry: 16, trust: 11, eqXp: 15 },
            reply: 'His dark eyes flare with pure delight. "Ah... dangerous answer. Now I won\'t be able to look anywhere else all night."',
            insight: 'Real-World Insight: Sensual anticipation thrives on shared private meaning inside a public space—building chemistry long before you\'re alone.'
          },
          {
            label: 'Look past the showman: "You light up every room you enter, Damien—but who gets to take care of *you* after the gala?"',
            style: 'Deeply Perceptive',
            effects: { chemistry: 13, trust: 16, eqXp: 18 },
            reply: 'His practiced showman smile softens into something wonderfully real. "Mon dieu... nobody asks that. Stay with me after the lights dim, yes?"',
            insight: 'Real-World Insight: Charismatic extroverts are often lonely because everyone expects them to entertain. Asking how *they* feel creates instant emotional depth.'
          },
          {
            label: 'Act cynical: "Honestly, gala glamour is all fake anyway."',
            style: 'Cynical',
            effects: { chemistry: -7, trust: -8, eqXp: 6 },
            reply: 'He shrugs lightly, a flicker of disappointment passing his eyes. "Beauty isn\'t fake just because it\'s curated."',
            insight: 'Real-World Insight: Dismissing what someone loves—whether theater, aesthetics, or romance—closes doors unnecessarily.'
          }
        ]
      },
      {
        stage: 1,
        title: 'The Art of Anticipation',
        location: 'Candlelit Rooftop Banquette',
        prompt: 'Damien drapes his velvet coat over your shoulders against the breeze, his tone hushed and candid. "People assume being dominant means being cold or harsh," he says softly. "For me, it\'s the opposite. I love taking the lead so I can spoil you—building delicious tension across a crowded premiere, guiding your pace, focusing entirely on your pleasure. Does slow-burn devotion tempt you?"',
        choices: [
          {
            label: 'Lean in warmly: "A sensual dominant who turns patience into an art form? You have my complete attention."',
            style: 'Enthusiastic Resonance',
            effects: { chemistry: 18, trust: 15, eqXp: 20, revealDynamic: true },
            reply: 'He lifts your hand and presses a slow, lingering kiss to your knuckles, eyes gleaming. "Then let me plan an evening you won\'t forget."',
            insight: 'Real-World Insight: Dominance isn\'t one-dimensional—"pleasure dominance" focuses on taking charge purely to orchestrate a partner\'s comfort, anticipation, and delight.'
          },
          {
            label: 'Share your boundary clearly: "I love the glamour and closeness, as long as we keep anything private strictly between us."',
            style: 'Clear & Tasteful Boundary',
            effects: { chemistry: 14, trust: 17, eqXp: 19, revealDynamic: true },
            reply: 'He nods immediately, expression full of warmth. "Always. The secret glance belongs only to us—respecting everyone\'s comfort is non-negotiable."',
            insight: 'Real-World Insight: Consensual exhibitionist-lite tension (glances, secret anticipation) always respects bystanders and explicit partner boundaries.'
          },
          {
            label: 'Brush it off: "Sounds like a lot of drama for a date."',
            style: 'Cold',
            effects: { chemistry: -10, trust: -10, eqXp: 5 },
            reply: 'He pours himself a sip of wine with polite distance. "Perhaps I misread the rhythm between us."',
            insight: 'Real-World Insight: Romantic compatibility includes pacing—if one person loves theatrical slow burn and the other hates it, honest kindness beats mockery.'
          }
        ]
      },
      {
        stage: 2,
        title: 'When the Curtain Drops',
        location: 'Quiet Balcony, Pre-Dawn',
        prompt: 'The champagne is gone and the skyline turns pale indigo. Damien sits barefoot beside you, completely unguarded, laughing quietly at a missed cue from earlier in the week. "You didn\'t just applaud the showman," he whispers. "You actually stayed for me."',
        choices: [
          {
            label: 'Reassure him sincerely: "The spotlight is gorgeous, Damien, but this quiet version of you is my favorite."',
            style: 'Heartfelt Affirmation',
            effects: { chemistry: 17, trust: 19, eqXp: 20 },
            reply: 'He pulls you gently into his arms, resting his chin on your hair. "I\'ve toured twelve cities and never felt this home."',
            insight: 'Real-World Insight: Performers often fear being loved only at peak charisma. Loving their unpolished off-stage self builds unshakable trust.'
          },
          {
            label: 'Share a playful vow: "Next gala, you steal the stage—and I\'ll steal you the moment the encore ends."',
            style: 'Playful & Romantic',
            effects: { chemistry: 16, trust: 15, eqXp: 16 },
            reply: 'He grins, kissing your cheek. "A standing reservation, mon cœur."',
            insight: 'Real-World Insight: Keeping playful rituals alive sustains spark even as relationships mature.'
          },
          {
            label: 'Start pitching him three commercial gigs right then.',
            style: 'Transactional',
            effects: { chemistry: -8, trust: -10, eqXp: 5 },
            reply: 'He exhales softly and pulls his knees up. "Let\'s talk contracts in the office, yeah?"',
            insight: 'Real-World Insight: Separating business negotiations from intimate personal moments protects both your career and your relationship.'
          }
        ]
      }
    ]
  },

  {
    id: 'nadia',
    name: 'Nadia Al-Mansoor',
    gender: 'female',
    age: 34,
    origin: 'Dubai & Beirut',
    continent: 'Middle East',
    flag: '🇦🇪',
    role: 'Theatrical Producer & Dramatic Mezzo',
    archetype: 'The Velvet Sovereign',
    portrait: 'assets/images/nadia.jpg',
    accent: '#2ec486',
    tagline: 'Razor-sharp in emerald velvet—expects excellence, rewards devotion, and misses nothing.',
    bio: 'Once a high-powered crisis PR executive, Nadia walked away from boardrooms to build bold theater. She has a scorching mezzo-soprano, encyclopedic industry instincts, and zero patience for wasted time—yet she fiercely champions people who rise to her standard.',
    stats: { vocals: 83, acting: 86, stagePresence: 87, dance: 65, reliability: 94 },
    fee: 780,
    idealGenres: ['classic-broadway', 'noir-jazz', 'cabaret-romance'],
    personality: {
      traits: ['Commanding', 'Decisive', 'Strategic', 'Fiercely Generous Mentor'],
      attachment: 'Selective & High-Trust',
      workStyle: 'Executive Precision',
      stressTrigger: 'Excuses, flakiness, or fragile egos'
    },
    dynamics: {
      powerDynamic: 'Dominant (Strict / Sadistic-Teasing)',
      intensityStyle: 'High Standards, Sharp Teasing & Earned Devotion',
      kinkTags: ['Dominant', 'Strict Authority', 'Teasing Sadist', 'Earned Praise'],
      deeperDesire: 'Nadia revels in crisp authority—setting clear expectations, playfully testing her partner\'s composure with sharp wit and teasing tension, and rewarding genuine devotion with fierce, intoxicating warmth.',
      aftercareNeed: 'Respectful honesty and quiet mutual admiration; she loves pampering a partner who trusted her lead.',
      boundaries: 'Never tolerates dishonesty or blurred professional ethics—work contracts stay fair and transparent.',
      compatibilityGuide: 'Loves poise, follow-through, and partners who either surrender gracefully to her command or debate her as equals.'
    },
    synergies: {
      chemistryWith: ['julian', 'marcus', 'camille'],
      tensionWith: ['sora']
    },
    dateScenarios: [
      {
        stage: 0,
        title: 'Private Box Negotiation',
        location: 'Empty VIP Theater Box',
        prompt: 'Nadia sits with effortless poise in the velvet box, emerald blazer immaculate, watching you cross the aisle. "Three minutes early," she notes with an approving tilt of her chin. "Rare in this industry. Tell me, when I give you a tough note on a show—or on *us*—do you get defensive, or do you rise to it?"',
        choices: [
          {
            label: 'Answer with poised surrender: "Give me your sharpest note, Nadia. I\'m here to earn your approval."',
            style: 'Devoted / Submissive',
            effects: { chemistry: 16, trust: 13, eqXp: 16 },
            reply: 'Her dark eyes gleam with wicked pleasure. "Oh, how refreshing. Keep that composure and we are going to get along *very* well."',
            insight: 'Real-World Insight: Welcoming direct feedback without ego is rare—both professionally and romantically, it signals confidence rather than weakness.'
          },
          {
            label: 'Meet her eye as a peer: "If your note makes the show better, I\'ll take it instantly. If I disagree, I\'ll prove why."',
            style: 'Sharp Equal',
            effects: { chemistry: 13, trust: 16, eqXp: 16 },
            reply: 'She lets out a warm, genuine laugh. "Spine and judgment. Exactly why I took this meeting."',
            insight: 'Real-World Insight: Strong leaders respect principled pushback backed by evidence far more than empty yes-men.'
          },
          {
            label: 'Get prickly: "I\'m the manager here, Nadia—I give the notes."',
            style: 'Insecure Ego',
            effects: { chemistry: -10, trust: -11, eqXp: 6 },
            reply: 'Her smile turns arctic. "Insecure managers rarely last two seasons. Good luck."',
            insight: 'Real-World Insight: Real authority never needs to announce its title; defensiveness instantly signals insecurity.'
          }
        ]
      },
      {
        stage: 1,
        title: 'Emerald & Steel',
        location: 'Rooftop Lounge Private Table',
        prompt: 'Over spiced espresso martinis, Nadia sets her elbows on the marble, eyes intense and mesmerizing. "Let\'s skip the guessing game. I\'m dominant—unapologetically so. I enjoy holding the reins, teasing you until you blush, demanding focus, and watching you melt when you earn my praise. Be honest: do you want to kneel in that spotlight, or trade sparks?"',
        choices: [
          {
            label: 'Be candidly drawn in: "I want to step into your spotlight—tell me your expectations, and let\'s agree on our boundaries."',
            style: 'Consent-First Submissive',
            effects: { chemistry: 18, trust: 17, eqXp: 22, revealDynamic: true },
            reply: 'She reaches across to tip your chin gently up, smile dazzling and warm. "Direct, brave, and smart about boundaries. You just became my favorite distraction."',
            insight: 'Real-World Insight: Clear consent and shared expectations turn power exchange from guesswork into thrilling art.'
          },
          {
            label: 'Express playful curiosity: "I\'m intrigued—especially by the teasing. Let\'s start slow and see where our chemistry lands."',
            style: 'Curious & Paced',
            effects: { chemistry: 14, trust: 16, eqXp: 18, revealDynamic: true },
            reply: 'She nods appreciatively. "Smart pacing beats rushing every time. I\'ll guide us step by step."',
            insight: 'Real-World Insight: You never have to commit to an entire dynamic overnight—curious, paced exploration is healthy and wise.'
          },
          {
            label: 'Panic and change the subject to ticket pricing.',
            style: 'Avoidant',
            effects: { chemistry: -7, trust: -5, eqXp: 7 },
            reply: 'Nadia arches one immaculate brow and leans back. "Point taken. Let\'s review Q3 margins, then."',
            insight: 'Real-World Insight: Saying "I need a minute to think about that" preserves honesty much better than abruptly dodging.'
          }
        ]
      },
      {
        stage: 2,
        title: 'The Queen\'s Warmth',
        location: 'Nadia\'s Skyline Study',
        prompt: 'After an unforgettable evening where her sharp teasing and crisp command left your pulse soaring, Nadia surprises you by dropping the regal formality entirely—handing you warm cardamom tea and wrapping her arm softly around your waist. "Tell me how you\'re feeling, darling. No bravado."',
        choices: [
          {
            label: 'Lean into her care: "Safe, exhilarated, and completely undone. Thank you for taking such good care of me."',
            style: 'Warm Vulnerability',
            effects: { chemistry: 18, trust: 19, eqXp: 21 },
            reply: 'She kisses your temple softly, smiling with unmistakable tenderness. "Good. Anyone who trusts me with that side of themselves gets my fiercest devotion in return."',
            insight: 'Real-World Insight: In healthy strict/dominant dynamics, firm structure is always balanced by deep protective care.'
          },
          {
            label: 'Admire her openly: "You balance razor-sharp edge with genuine kindness better than anyone I\'ve met."',
            style: 'Thoughtful Appreciation',
            effects: { chemistry: 16, trust: 17, eqXp: 18 },
            reply: 'A rare, radiant blush warms her cheeks. "Flattery—and yet completely true. Stay tonight?"',
            insight: 'Real-World Insight: Acknowledging the care a dominant puts into reading cues makes them feel deeply appreciated.'
          },
          {
            label: 'Pretend you weren\'t affected at all.',
            style: 'Guarded',
            effects: { chemistry: -6, trust: -9, eqXp: 6 },
            reply: 'She eyes you knowingly. "Don\'t perform stoicism for me, sweetheart. I saw your hands shaking—honesty is sexier than armor."',
            insight: 'Real-World Insight: Vulnerability isn\'t weakness; pretending not to feel blocks genuine connection.'
          }
        ]
      }
    ]
  },

  {
    id: 'leo',
    name: 'Leo Morales',
    gender: 'male',
    age: 27,
    origin: 'Mexico City, Mexico',
    continent: 'North America',
    flag: '🇲🇽',
    role: 'Soulful Karaoke Regular & Acoustic Tenor',
    archetype: 'The Unpolished Diamond',
    portrait: 'assets/images/leo.jpg',
    accent: '#ff8a4c',
    tagline: 'A velvet voice discovered at karaoke night—warm heart, real grit, and disarming devotion.',
    bio: 'Works bartending shifts to help keep his family\'s neighborhood café afloat, only singing when the karaoke room hits midnight. Leo has a jaw-dropping natural tenor that makes noisy bars go dead silent, though formal auditions still rattle his nerves.',
    stats: { vocals: 88, acting: 71, stagePresence: 72, dance: 68, reliability: 90 },
    fee: 420,
    idealGenres: ['cabaret-romance', 'rock-opera', 'classic-broadway'],
    personality: {
      traits: ['Warm', 'Devoted', 'Humorous', 'Stage-Fright Under Formal Scrutiny'],
      attachment: 'Secure & Affectionate',
      workStyle: 'Humble & Hardworking',
      stressTrigger: 'Cold, elitist judgment or feeling like a charity case'
    },
    dynamics: {
      powerDynamic: 'Submissive (Devotional / Romantic)',
      intensityStyle: 'Praise, Tenderness & Attentive Surrender',
      kinkTags: ['Submissive', 'Devotional', 'Praise-Driven', 'Soft & Sensual'],
      deeperDesire: 'Leo thrives on heartfelt devotion—making the person he loves feel adored, melting when you guide him with warm confidence, and glowing under sincere praise that reminds him he belongs in the spotlight.',
      aftercareNeed: 'Lingering touch, honest affection, and knowing he\'s valued as a partner, not just a protégé.',
      boundaries: 'Never wants work mentorship leveraged unfairly in romance—values clear, equal respect.',
      compatibilityGuide: 'Blooms under encouragement, warm leadership, and genuine emotional presence.'
    },
    synergies: {
      chemistryWith: ['sora', 'marcus', 'elena'],
      tensionWith: []
    },
    dateScenarios: [
      {
        stage: 0,
        title: 'Last Song on the Mic',
        location: 'Velvet Karaoke Stage, Closing Time',
        prompt: 'The house lights are low and chairs are stacked. Leo wipes down the vintage mic stand, grinning shyly as he catches you watching. "Still can\'t believe you put me on a real casting roster," he says, voice warm and husky. "Be honest—am I out of my depth with all these pros?"',
        choices: [
          {
            label: 'Reassure with warm conviction: "You silenced a crowded bar with four bars of music, Leo. Trust my eye—you belong on that stage."',
            style: 'Encouraging Mentor / Praise',
            effects: { chemistry: 15, trust: 16, eqXp: 16 },
            reply: 'His smile breaks wide and luminous, shoulders relaxing. "When you look at me like that, I actually believe it. Sing a duet with me before we lock up?"',
            insight: 'Real-World Insight: Imposter syndrome hits self-taught talent hardest. Pointing to concrete evidence ("you silenced a crowded bar") beats vague reassurance.'
          },
          {
            label: 'Tease warmly: "Only if you keep underestimating yourself. Come here—let me tell you what I heard tonight."',
            style: 'Confident & Affectionate',
            effects: { chemistry: 16, trust: 12, eqXp: 14 },
            reply: 'He steps closer eagerly, eyes bright and soft. "Yeah? I\'m all ears—tell me everything."',
            insight: 'Real-World Insight: Warm, affectionate confidence immediately puts praise-driven partners at ease.'
          },
          {
            label: 'Be blunt: "Your acting is rough, yeah, so you\'ll have to work twice as hard."',
            style: 'Harsh',
            effects: { chemistry: -7, trust: -6, eqXp: 7 },
            reply: 'He nods slowly, dimming a bit. "Right. Got it. I\'ll practice harder."',
            insight: 'Real-World Insight: Constructive feedback works best paired with belief in the person\'s strengths ("Your voice is electric; let\'s build your acting to match it").'
          }
        ]
      },
      {
        stage: 1,
        title: 'Heart on the Sleeve',
        location: 'Rooftop Lounge, Warm String Lights',
        prompt: 'Leo laces his fingers lightly near yours on the marble table, smiling with disarming candor. "I\'m terrible at playing cool," he admits softly. "When I\'m really into someone, I just want to take care of them, listen to what they want, and let them lead me where they want me. Is being that devoted... too soft for this town?"',
        choices: [
          {
            label: 'Cherish it: "Devotion isn\'t soft—it takes huge courage. And I love guiding someone who trusts me that deeply."',
            style: 'Warm Dominant / Affirming',
            effects: { chemistry: 18, trust: 18, eqXp: 21, revealDynamic: true },
            reply: 'His eyes shine with genuine relief and heat as he leans in to kiss your cheek. "God, you make it so easy to fall for you."',
            insight: 'Real-World Insight: Devotional submission is rooted in generosity and strength, not weakness. Affirming it explicitly deepens intimacy dramatically.'
          },
          {
            label: 'Protect ethics first: "It\'s beautiful—and let\'s make sure our dating stays separate from casting decisions so you always feel totally free."',
            style: 'Ethical & Grounded',
            effects: { chemistry: 14, trust: 20, eqXp: 22, revealDynamic: true },
            reply: 'He squeezes your hand gratefully. "The fact that you even thought to protect that... makes me trust you ten times more."',
            insight: 'Real-World Insight: Navigating power imbalances in creative industries requires transparency so consent is always 100% free of career pressure.'
          },
          {
            label: 'Say flippantly: "Yeah, you should probably toughen up a little."',
            style: 'Invalidating',
            effects: { chemistry: -12, trust: -14, eqXp: 6 },
            reply: 'He pulls his hand back quietly. "Guess I misjudged who I could be honest with."',
            insight: 'Real-World Insight: Never ask a partner to harden their warmth to fit a stereotype.'
          }
        ]
      },
      {
        stage: 2,
        title: 'Velvet Encore',
        location: 'Leo\'s Family Café After Midnight',
        prompt: 'He brews fresh espresso and cinnamon churros just for you after an intimate, tender evening together, resting his head gently against your shoulder. "You always know how to make me feel seen—both on stage and right here."',
        choices: [
          {
            label: 'Praise him tenderly: "You gave me everything tonight, Leo. Let me hold you for a while."',
            style: 'Sweet Aftercare',
            effects: { chemistry: 18, trust: 18, eqXp: 20 },
            reply: 'He sighs happily, closing his eyes in your arms. "Best encore of my life."',
            insight: 'Real-World Insight: Simple, unhurried physical affection and verbal gratitude are gold-standard aftercare for devotional partners.'
          },
          {
            label: 'Dream forward together: "Next season, your name is going on the marquee—and tonight is just ours."',
            style: 'Romantic & Inspiring',
            effects: { chemistry: 16, trust: 16, eqXp: 17 },
            reply: 'He grins against your shoulder. "With you in my corner, I\'m not scared of any stage."',
            insight: 'Real-World Insight: Shared future vision reinforces emotional security.'
          },
          {
            label: 'Leave abruptly because it\'s getting late.',
            style: 'Rushed',
            effects: { chemistry: -6, trust: -8, eqXp: 5 },
            reply: 'He masks his hurt with a polite smile. "Sure, get home safe."',
            insight: 'Real-World Insight: Even when tired, a warm two-minute goodbye beats an abrupt exit.'
          }
        ]
      }
    ]
  },

  {
    id: 'camille',
    name: 'Camille Laurent',
    gender: 'female',
    age: 30,
    origin: 'Paris, France',
    continent: 'Europe',
    flag: '🇫🇷',
    role: 'Avant-Garde Actress & Noir Stage Artist',
    archetype: 'The Velvet & Steel Muse',
    portrait: 'assets/images/camille.jpg',
    accent: '#e04f7b',
    tagline: 'Parisian noir glamour with razor-sharp honesty—fascinated by contrast, shadow, and truth.',
    bio: 'Trained in Parisian physical theater and late-night velvet burlesque, Camille steals every scene without raising her voice. Unapologetically candid about art and desire, she treats chemistry like high-stakes chess.',
    stats: { vocals: 75, acting: 91, stagePresence: 94, dance: 84, reliability: 79 },
    fee: 740,
    idealGenres: ['noir-jazz', 'cabaret-romance', 'scifi-pop'],
    personality: {
      traits: ['Enigmatic', 'Fearlessly Honest', 'Sensual', 'Artistically Bold'],
      attachment: 'Intense & Transparent',
      workStyle: 'High-Concept Transformation',
      stressTrigger: 'Timid censorship or dishonesty about desires'
    },
    dynamics: {
      powerDynamic: 'Switch (Velvet & Steel Contrast)',
      intensityStyle: 'Psychological Chess, Sensual Sadism & Deep Masochistic Surrender',
      kinkTags: ['Switch', 'Sensual Sadist', 'Intense Masochist', 'Radical Consent'],
      deeperDesire: 'Camille is captivated by edge and contrast—sometimes holding the silk ribbon and teasing you mercilessly, other times surrendering to intense, cathartic sharpness. Her non-negotiable foundation is crystal-clear verbal negotiation.',
      aftercareNeed: 'Quiet elegance—soft touch, velvet silence, wine or water, and honest reflection on what shifted between you.',
      boundaries: 'Zero guesswork, zero dishonesty. Believes intense play requires the highest standard of care and communication.',
      compatibilityGuide: 'Electric with fearless candor, curiosity, and poised emotional maturity.'
    },
    synergies: {
      chemistryWith: ['julian', 'nadia', 'sora'],
      tensionWith: []
    },
    dateScenarios: [
      {
        stage: 0,
        title: 'Dressing Room Mirror',
        location: 'Backstage Vanity Suite',
        prompt: 'Camille slowly peels off one satin opera glove, watching your reflection in the warm vanity bulbs with cat-like green eyes. "People pretend theater isn\'t about seduction," she purrs softly. "Power, surrender, anticipation—it\'s all on stage. Tell me, director: do you prefer holding the spotlight, or stepping into its heat?"',
        choices: [
          {
            label: 'Answer with intrigue: "Depends on my scene partner. With you, I\'d want to explore both sides of the glass."',
            style: 'Switch / Poised',
            effects: { chemistry: 17, trust: 13, eqXp: 16 },
            reply: 'A slow, intoxicating smile curves her crimson lips. "Mon dieu, an honest mind. Now the evening gets interesting."',
            insight: 'Real-World Insight: Embracing nuance rather than rigid scripts immediately resonates with creative, switch-oriented partners.'
          },
          {
            label: 'Claim the room gently: "I love watching you command an audience—and wondering what makes *you* lose composure."',
            style: 'Confident Dominant Spark',
            effects: { chemistry: 15, trust: 12, eqXp: 15 },
            reply: 'Her green eyes widen a fraction, delight flickering behind her cool poise. "Careful asking questions you might have to answer yourself."',
            insight: 'Real-World Insight: Confident curiosity creates thrilling tension without crossing any boundary.'
          },
          {
            label: 'Act scandalized: "Whoa, let\'s keep things strictly PG around the theater."',
            style: 'Stiff',
            effects: { chemistry: -8, trust: 2, eqXp: 6 },
            reply: 'She laughs softly like wind chimes. "How quaint. We\'ll stick to blocking notes, then."',
            insight: 'Real-World Insight: Respecting your own comfort zone is always fine—just state it smoothly without judging the other person.'
          }
        ]
      },
      {
        stage: 1,
        title: 'Velvet & Steel',
        location: 'Midnight Rooftop Alcove',
        prompt: 'Camille rests her chin on her hand, candid and luminous in the candlelight. "I don\'t hide who I am," she says smoothly. "I like sharp edges—sometimes teasing someone until they beg for mercy, sometimes surrendering to intense catharsis myself. Pain and pleasure, velvet and steel—only ever with total consent and total tenderness afterward. Does honesty like that scare you?"',
        choices: [
          {
            label: 'Meet her candor directly: "Not at all. Radical honesty and real tenderness make intensity extraordinary—let\'s map our limits carefully."',
            style: 'Fearless & Consent-First',
            effects: { chemistry: 19, trust: 18, eqXp: 24, revealDynamic: true },
            reply: 'She reaches over, tracing the back of your hand lightly, eyes warm and fiercely alive. "Rarely do I meet someone who understands that the sharpest play requires the gentlest heart."',
            insight: 'Real-World Insight: Ethical S&M dynamics (SSC / RACK—Safe, Sane, Consensual / Risk-Aware Consensual Kink) rely on meticulous communication, self-awareness, and deep empathy.'
          },
          {
            label: 'Be honest about your edge: "I\'m drawn to you, though I prefer lighter teasing over heavy intensity—can we meet in the velvet middle?"',
            style: 'Authentic Boundary Negotiation',
            effects: { chemistry: 14, trust: 19, eqXp: 22, revealDynamic: true },
            reply: 'She smiles with genuine respect, clinking her glass to yours. "I adore someone who knows their own boundary and states it cleanly. The velvet middle with you sounds divine."',
            insight: 'Real-World Insight: Real compatibility isn\'t about saying yes to everything—honestly naming your own boundary earns massive respect and finds the thrilling overlap.'
          },
          {
            label: 'Judge her: "Isn\'t liking both sides kind of unhealthy?"',
            style: 'Judgmental',
            effects: { chemistry: -14, trust: -16, eqXp: 6 },
            reply: 'Her warmth vanishes behind Parisian frost. "Ignorance dressed up as concern is terribly dull. Goodnight."',
            insight: 'Real-World Insight: Consensual kink and switch preferences are well-documented, healthy expressions of adult sexuality and psychology when grounded in consent and care.'
          }
        ]
      },
      {
        stage: 2,
        title: 'Silk Silence',
        location: 'Camille\'s Loft, Rain on Tall Windows',
        prompt: 'Rain streaks the twilight glass. The dramatic electricity of the night settles into hush. Camille rests her cheek against your chest, breathing steady, her velvet-and-steel armor completely set aside. "Listen to the rain with me," she murmurs softly. "No masks tonight."',
        choices: [
          {
            label: 'Hold the stillness: Brush hair softly from her face, offer water, and share what moved you most tonight.',
            style: 'Intimate Aftercare',
            effects: { chemistry: 18, trust: 19, eqXp: 21 },
            reply: 'She closes her eyes with a quiet, radiant smile. "This silence with you... is louder than any applause."',
            insight: 'Real-World Insight: Shared reflection after intense intimacy deepens emotional resonance and helps both partners process the experience.'
          },
          {
            label: 'Whisper playfully: "Same chess match next week—my turn to pick the opening move?"',
            style: 'Playful Switch Spark',
            effects: { chemistry: 16, trust: 15, eqXp: 16 },
            reply: 'She laughs softly against your collarbone. "I\'ll be counting the hours."',
            insight: 'Real-World Insight: Anticipation for the next chapter keeps chemistry magnetic.'
          },
          {
            label: 'Check your watch and mention your early morning call.',
            style: 'Abrupt',
            effects: { chemistry: -8, trust: -10, eqXp: 5 },
            reply: 'She sits up smoothly, slipping her robe back on. "Of course. Sleep well."',
            insight: 'Real-World Insight: Never rush the landing after high emotional openness.'
          }
        ]
      }
    ]
  },

  {
    id: 'marcus',
    name: 'Marcus Reid',
    gender: 'male',
    age: 35,
    origin: 'Chicago, USA',
    continent: 'North America',
    flag: '🇺🇸',
    role: 'Veteran Choreographer & Smooth Bass-Baritone',
    archetype: 'The Golden Anchor',
    portrait: 'assets/images/marcus.jpg',
    accent: '#f0b85b',
    tagline: 'Effortless rhythm, steady warmth, and a slow-burning magnetism that anchors every room.',
    bio: 'With three national tours under his belt, Marcus can rescue a collapsing dress rehearsal in twenty minutes flat. Warm, grounded, and quietly sensual, he brings out the best in every cast—and loves someone who dances right into life with him.',
    stats: { vocals: 77, acting: 79, stagePresence: 84, dance: 95, reliability: 92 },
    fee: 690,
    idealGenres: ['classic-broadway', 'cabaret-romance', 'rock-opera'],
    personality: {
      traits: ['Steady', 'Charismatic', 'Passionate', 'Emotionally Mature'],
      attachment: 'Secure & Deeply Present',
      workStyle: 'Collaborative & Unshakeable',
      stressTrigger: 'Petty backstage cruelty or managers exploiting young talent'
    },
    dynamics: {
      powerDynamic: 'Egalitarian / Soft Switch (Primal-Romantic)',
      intensityStyle: 'Physical Chemistry, Rhythm & Mutual Passion',
      kinkTags: ['Egalitarian / Soft Switch', 'Primal-Romantic', 'Sensory / Dance', 'Deep Candor'],
      deeperDesire: 'Marcus loves full-bodied, reciprocal chemistry—reading micro-movements like a dance, trading lead and follow fluidly, and building passionate primal tension anchored in total laughter and emotional honesty.',
      aftercareNeed: 'Slow music, honest conversation, and staying tangled up together without rushing.',
      boundaries: 'Zero mind games or cruelty—believes real heat comes from generous, enthusiastic reciprocity.',
      compatibilityGuide: 'Effortless match for warmth, humor, physical presence, and authentic partnership.'
    },
    synergies: {
      chemistryWith: ['elena', 'damien', 'nadia', 'leo'],
      tensionWith: []
    },
    dateScenarios: [
      {
        stage: 0,
        title: 'Two-Step in an Empty Studio',
        location: 'Dusk Rehearsal Studio',
        prompt: 'Golden dusk pours across the hardwood floor. Marcus queues a slow soul groove on the studio speaker and extends a warm, steady hand. "You\'ve been running logistics nonstop all week," he says, voice a smooth bass-baritone. "Give me three minutes off the clock. Do you want to lead, or follow?"',
        choices: [
          {
            label: 'Take his hand with a grin: "Start by leading me—then don\'t be surprised if I steal the lead halfway through."',
            style: 'Fluid / Mutual Spark',
            effects: { chemistry: 16, trust: 15, eqXp: 16 },
            reply: 'His warm laugh rumbles against your ear as he spins you smoothly into his chest. "Now that\'s my kind of choreography."',
            insight: 'Real-World Insight: Great partnership—like great partner dancing—is about responsive attunement, feeling when to lead and when to yield.'
          },
          {
            label: 'Exhale and lean in: "Honestly? Lead me. My brain needs a break from calling every shot."',
            style: 'Relaxed Trust',
            effects: { chemistry: 14, trust: 14, eqXp: 14 },
            reply: 'His hand settles securely at the small of your back, guiding you effortlessly across the sunlit floor. "Got you. Just breathe."',
            insight: 'Real-World Insight: Letting a grounded partner carry the rhythm for a few minutes restores nervous-system calm.'
          },
          {
            label: 'Decline stiffly: "I don\'t really dance, I\'ll just watch from the desk."',
            style: 'Guarded',
            effects: { chemistry: -4, trust: 3, eqXp: 7 },
            reply: 'He smiles easily, turning the music down. "Fair enough—coffee instead, then."',
            insight: 'Real-World Insight: Low-stakes playfulness builds chemistry fast; letting go of perfectionism opens connection.'
          }
        ]
      },
      {
        stage: 1,
        title: 'Rhythm & Heat',
        location: 'Rooftop Lounge, Late Evening',
        prompt: 'Marcus leans close enough that you catch cedarwood and warm amber cologne. "I\'ve dated people who wanted strict scripts," he says softly, eyes full of playful heat. "Me? I love live chemistry—reading your breath, getting a little primal and breathless when the spark hits, trading who pulls who closer. Pure presence, zero pretense."',
        choices: [
          {
            label: 'Match his warmth: "Live, unscripted chemistry where we both bring everything? That sounds intoxicating."',
            style: 'Passionate Reciprocity',
            effects: { chemistry: 18, trust: 17, eqXp: 20, revealDynamic: true },
            reply: 'His gaze darkens warmly as his thumb traces your knuckles. "Wait till you see what happens when we stop rehearsing."',
            insight: 'Real-World Insight: Not every alluring dynamic requires strict labels—attuned, playful reciprocity ("primal-romantic" energy) thrives on body language and enthusiastic consent.'
          },
          {
            label: 'Be curious: "I love that—and I appreciate how grounded you are even when things get intense."',
            style: 'Thoughtful Appreciation',
            effects: { chemistry: 15, trust: 18, eqXp: 19, revealDynamic: true },
            reply: 'He smiles deeply, pulling your chair an inch closer. "Safety is what lets the fire burn bright."',
            insight: 'Real-World Insight: Emotional security doesn\'t dampen passion—it removes fear so passion can go deeper.'
          },
          {
            label: 'Tease skeptically: "Sounds a little too wholesome for theater nightlife."',
            style: 'Dismissive',
            effects: { chemistry: -8, trust: -9, eqXp: 6 },
            reply: 'Marcus chuckles wryly. "Trust me, nothing about me is boring—just honest."',
            insight: 'Real-World Insight: Never confuse emotional maturity with a lack of passion.'
          }
        ]
      },
      {
        stage: 2,
        title: 'Slow Vinyl',
        location: 'Marcus\'s Warm Apartment Balcony',
        prompt: 'A vinyl record crackles softly indoors while Marcus hands you a glass of water and pulls a blanket around your shoulders, grinning softly. "Best night I\'ve had in years. How\'s your heart?"',
        choices: [
          {
            label: 'Rest against him: "Full, happy, and completely steady. You\'re the real deal, Marcus."',
            style: 'Heartfelt Connection',
            effects: { chemistry: 18, trust: 19, eqXp: 20 },
            reply: 'He kisses your forehead, then your lips, unhurried and warm. "Right back at you."',
            insight: 'Real-World Insight: Naming gratitude and emotional safety reinforces secure attachment for both partners.'
          },
          {
            label: 'Laugh softly: "Exhausted from trying to keep up with a choreographer—and ready for round two next weekend."',
            style: 'Playful & Warm',
            effects: { chemistry: 16, trust: 16, eqXp: 16 },
            reply: 'He laughs aloud, hugging you tight. "Put it on the calendar."',
            insight: 'Real-World Insight: Shared humor is one of the strongest predictors of long-term relationship satisfaction.'
          },
          {
            label: 'Pivot straight to complaining about a rival agency.',
            style: 'Distracted',
            effects: { chemistry: -5, trust: -6, eqXp: 6 },
            reply: 'He listens patiently, though the romantic hush fades. "We\'ll crush them Monday. Try to unplug tonight, okay?"',
            insight: 'Real-World Insight: Protecting romantic time from work stress keeps both work and love healthier.'
          }
        ]
      }
    ]
  }
];

export const CHARACTERS = [
  ...CORE_CHARACTERS,
  ...INTERNATIONAL_CHARACTERS,
  ...GLOBAL_EXPANSION_2,
  ...GLOBAL_EXPANSION_3,
  ...GLOBAL_EXPANSION_4,
  ...GLOBAL_EXPANSION_5,
  ...GLOBAL_EXPANSION_6,
  ...GLOBAL_EXPANSION_7,
  ...GLOBAL_EXPANSION_8,
  ...GLOBAL_EXPANSION_9,
  ...GLOBAL_EXPANSION_10,
  ...DACH_EXPANSION_CHARACTERS,
  ...SUBCULTURE_AND_MULTIVERSE_CHARACTERS,
  ...WORLD_NATIONS_SUBMISSIVE_CHARACTERS,
  ...RTS_CLAN_CHARACTERS,
  ...WOW_ASCENSION_CHARACTERS
];
