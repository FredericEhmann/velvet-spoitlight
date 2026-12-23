// Velvet & Spotlight — Global Cast Expansion Wave 3
// 6 New Female Artists: Colombia, Brazil, South Africa, Senegal, China & Thailand

export const GLOBAL_EXPANSION_3 = [
  {
    id: 'camila',
    name: 'Camila Mendoza',
    gender: 'female',
    age: 27,
    origin: 'Medellín, Colombia',
    continent: 'South America',
    flag: '🇨🇴',
    role: 'Salsa-Pop Diva & Show Choreographer',
    archetype: 'The Emerald Firecracker',
    portrait: 'assets/images/camila.jpg',
    accent: '#2ecc71',
    tagline: 'Medellín sunshine in emerald silk—electric footwork, teasing wit, and a heart that burns bright.',
    bio: 'Grew up dancing salsa in Medellín hill clubs before arranging Latin-pop fusion choruses for touring arenas. Camila lights up every rehearsal room with fearless humor and razor-sharp rhythm—and expects you to match her spark.',
    stats: { vocals: 88, acting: 81, stagePresence: 94, dance: 95, reliability: 84 },
    fee: 740,
    idealGenres: ['cabaret-romance', 'scifi-pop', 'classic-broadway'],
    personality: {
      traits: ['Electric', 'Playfully Teasing', 'Fiercely Loyal', 'Unstoppable Rhythm'],
      attachment: 'Warm & Expressive',
      workStyle: 'High-Voltage Musicality',
      stressTrigger: 'Stiff pretentiousness or dull routines'
    },
    dynamics: {
      powerDynamic: 'Switch (Playful Tease / Sensual Surrender)',
      intensityStyle: 'Flirty Rhythm, Bold Banter & Swept-Off-Her-Feet Command',
      kinkTags: ['Switch', 'Bratty Tease', 'Sensory / Dance', 'Affectionate Aftercare'],
      deeperDesire: 'Camila loves electric back-and-forth—teasing you breathless with wicked Medellín charm until you catch her waist with unmistakable command and make her melt completely.',
      aftercareNeed: 'Warm laughter, lingering closeness, sweet coffee or fresh fruit, and genuine affection.',
      boundaries: 'Zero jealousy games or condescending control—playful tension only thrives on total respect.',
      compatibilityGuide: 'Sparks instantly with confidence, playful humor, and fearless rhythm.'
    },
    synergies: {
      chemistryWith: ['valentina', 'rafael', 'isabela', 'mateo'],
      tensionWith: []
    },
    dateScenarios: [
      {
        stage: 0,
        title: 'Emerald Silk & Salsa Sparks',
        location: 'Candlelit Rooftop Lounge',
        prompt: 'Camila leans across the marble table in draped emerald satin, hazel eyes sparkling with delicious mischief. "Okay, director—confession time," she laughs warmly. "Every time I walk past your casting desk, you try so hard to look serious. Tell me honestly: can you actually keep up with a Medellín girl on the dance floor, or are you all talk?"',
        choices: [
          {
            label: 'Grin boldly and stand up: "Stop teasing and give me your hand, Camila—let\'s see who runs out of breath first."',
            style: 'Playful Challenge',
            effects: { chemistry: 17, trust: 13, eqXp: 16 },
            reply: 'Her face lights up with pure thrilled delight as she slips her fingers into yours. "Ooh, *now* you\'re talking, mi amor! Hold on tight!"',
            insight: 'Real-World Insight: Meeting playful banter with warm action builds chemistry ten times faster than explaining yourself.'
          },
          {
            label: 'Admire her artistry sincerely: "Watching you arrange three vocal harmonies while leading a full salsa turn tonight blew me away—you\'re pure lightning."',
            style: 'Genuine Praise',
            effects: { chemistry: 13, trust: 16, eqXp: 16 },
            reply: 'Her teasing grin softens into genuine warmth. "You caught the harmony switch mid-spin? Ay, nobody ever notices the arrangement work—thank you."',
            insight: 'Real-World Insight: Specific praise for behind-the-scenes skill wins instant deep trust.'
          },
          {
            label: 'Say stiffly: "I prefer to stay seated and keep evenings calm."',
            style: 'Stiff',
            effects: { chemistry: -7, trust: -4, eqXp: 6 },
            reply: 'She giggles softly and sips her drink. "Ay, so serious! We\'ll loosen you up one of these nights."',
            insight: 'Real-World Insight: Even if dancing isn\'t your forte, playful openness keeps momentum alive.'
          }
        ]
      },
      {
        stage: 1,
        title: 'Catch Me If You Can',
        location: 'Velvet Rooftop Alcove, Midnight',
        prompt: 'Camila leans back against the crimson banquette, catching her breath after laughing with you, eyes turning sudden and sultry. "Can I tell you a secret?" she murmurs with a crooked smirk. "I love being a total tease—pushing your buttons, setting the pace—just to see if you\'ve got the nerve to take charge, pull me close, and make me surrender. Or flip it when *I* want the crown. Sound like trouble?"',
        choices: [
          {
            label: 'Match her spark with clear consent: "The absolute best kind of trouble. Let\'s agree on our green lights and limits—then watch me catch you."',
            style: 'Consent-First Brat Tamer / Switch',
            effects: { chemistry: 19, trust: 18, eqXp: 22, revealDynamic: true },
            reply: 'Her hazel eyes widen with pure heat, fingers catching your wrist playfully. "Clear boundaries *and* that look in your eyes? Ay, I\'m in deep trouble."',
            insight: 'Real-World Insight: "Bratty" teasing is really an invitation for confident, playful leadership anchored in rock-solid consent.'
          },
          {
            label: 'Embrace the Switch rhythm: "Only if we trade crowns—I love your bold teasing just as much as watching you melt."',
            style: 'Playful Switch',
            effects: { chemistry: 17, trust: 16, eqXp: 19, revealDynamic: true },
            reply: 'She laughs delightedly, leaning in to kiss your jaw. "A true duet—my absolute favorite."',
            insight: 'Real-World Insight: Reciprocal Switch dynamics keep sparks fresh and unpredictable.'
          },
          {
            label: 'Tell her teasing is childish.',
            style: 'Dismissive',
            effects: { chemistry: -11, trust: -12, eqXp: 6 },
            reply: 'Her radiant smile fades immediately. "Joy isn\'t childish, darling. Goodnight."',
            insight: 'Real-World Insight: Never shame playful energy in a romantic partner.'
          }
        ]
      },
      {
        stage: 2,
        title: 'Colombian Coffee & Afterglow',
        location: 'Camila\'s Warm Terrace Loft, 2 AM',
        prompt: 'After a dizzying, laughter-filled night of teasing sparks and sweet surrender, Camila brews rich Medellín coffee in an oversized silk robe, resting her chin happily on your shoulder. "Hey... tell me I wasn\'t dreaming tonight," she whispers softly.',
        choices: [
          {
            label: 'Hold her tight and praise her warmly: "Every second was real—you\'re radiant, hilarious, and completely intoxicating. Stay right here."',
            style: 'Warm Aftercare',
            effects: { chemistry: 18, trust: 19, eqXp: 21 },
            reply: 'She sighs happily, kissing your cheek twice. "Best night of my whole year."',
            insight: 'Real-World Insight: Playful, high-energy partners love affectionate reassurance once the excitement settles.'
          },
          {
            label: 'Laugh softly: "Not dreaming—and next week we\'re rematching on that rooftop dance floor."',
            style: 'Joyful Romance',
            effects: { chemistry: 17, trust: 16, eqXp: 17 },
            reply: 'She grins brilliantly against your neck. "Bring your best footwork, mi amor!"',
            insight: 'Real-World Insight: Shared anticipation builds long-term spark.'
          },
          {
            label: 'Check your phone and mention rehearsal call times.',
            style: 'Detached',
            effects: { chemistry: -8, trust: -9, eqXp: 5 },
            reply: 'She steps back politely to pour her cup alone. "Right—back to schedules."',
            insight: 'Real-World Insight: Stay present in quiet moments after closeness.'
          }
        ]
      }
    ]
  },

  {
    id: 'isabela',
    name: 'Isabela Costa',
    gender: 'female',
    age: 29,
    origin: 'Salvador da Bahia, Brazil',
    continent: 'South America',
    flag: '🇧🇷',
    role: 'Afro-Brazilian Samba-Jazz Vocalist & Costume Designer',
    archetype: 'The Golden Sunburst',
    portrait: 'assets/images/isabela.jpg',
    accent: '#f5b041',
    tagline: 'Bahia sunlight in liquid-champagne satin—unhurried sensuality, lush voice, and pure artistry.',
    bio: 'Raised amidst the drumming squares and textile ateliers of Salvador da Bahia, Isabela sings velvety samba-jazz and sketches breathtaking theatrical gowns by candlelight. She believes true luxury is never rushed.',
    stats: { vocals: 89, acting: 82, stagePresence: 92, dance: 91, reliability: 87 },
    fee: 750,
    idealGenres: ['cabaret-romance', 'noir-jazz', 'classic-broadway'],
    personality: {
      traits: ['Sensual', 'Artistically Bold', 'Warmly Grounded', 'Unhurried'],
      attachment: 'Devoted & Tactile',
      workStyle: 'Sensory Craft & Visual Storytelling',
      stressTrigger: 'Rushed, soulless assembly-line productions'
    },
    dynamics: {
      powerDynamic: 'Submissive (Sensory / Worship & Guided Surrender)',
      intensityStyle: 'Unhurried Silk, Vocal Praise & Tender Confidence',
      kinkTags: ['Submissive', 'Sensory / Silk & Music', 'Praise-Driven', 'Warm Aftercare'],
      deeperDesire: 'Isabela experiences desire through every sense—warm lighting, slow music, silk, and a deeply steady partner who takes unhurried charge while praising every detail of her until she completely melts.',
      aftercareNeed: 'Unhurried skin-to-skin warmth, soft acoustic samba, water, and sincere tender words.',
      boundaries: 'Never responds to harshness or impatience—her surrender opens exclusively for gentleness paired with strength.',
      compatibilityGuide: 'Blooms effortlessly with attentive pacing, rich appreciation, and warm confident leadership.'
    },
    synergies: {
      chemistryWith: ['rafael', 'amara', 'camila', 'damien'],
      tensionWith: []
    },
    dateScenarios: [
      {
        stage: 0,
        title: 'Liquid Gold & Bahia Breeze',
        location: 'Candlelit Rooftop Cocktail Terrace',
        prompt: 'Candlelight shimmers across Isabela\'s liquid-champagne satin gown as she tilts her head, curls catching warm gold pins. "Everyone in this city runs like they\'re late for their own life," she murmurs in a velvety contralto, warm brown eyes lingering on yours. "With you, the music slows down. Tell me—do you know how to savor a moment, or are you already thinking about tomorrow?"',
        choices: [
          {
            label: 'Slow everything down deliberately: "Tomorrow doesn\'t exist tonight, Isabela. Right now, my entire focus is right here on you."',
            style: 'Sensual Presence',
            effects: { chemistry: 17, trust: 14, eqXp: 16 },
            reply: 'A slow, radiant smile curves her lips as she leans softly closer. "Mmm... that voice, that stillness. Stay exactly like that."',
            insight: 'Real-World Insight: Unhurried presence is one of the rarest and most seductive qualities in modern dating.'
          },
          {
            label: 'Admire her dual artistry: "The satin draping you designed for Act II moved like water under the spotlights—and your samba-jazz phrasing gave me chills."',
            style: 'Specific Praise',
            effects: { chemistry: 14, trust: 17, eqXp: 17 },
            reply: 'Her eyes glow with pure delight. "You noticed how the bias-cut caught the footlights? Oh, you have an artist\'s soul."',
            insight: 'Real-World Insight: Praising the craft someone pours love into opens immediate emotional warmth.'
          },
          {
            label: 'Check your watch and joke about your packed morning.',
            style: 'Rushed',
            effects: { chemistry: -8, trust: -6, eqXp: 6 },
            reply: 'She smiles gently, pulling back slightly. "Then let\'s not keep you from your calendar, meu anjo."',
            insight: 'Real-World Insight: Bringing rush into a slow-burn moment snaps romantic tension instantly.'
          }
        ]
      },
      {
        stage: 1,
        title: 'Silk & Reverence',
        location: 'Private Velvet Terrace Banquette',
        prompt: 'Isabela traces a slow circle along the crystal stem of her glass, looking up with luminous candor. "When I trust someone completely, I don\'t want to hold the compass," she whispers warmly. "I love letting you take calm, sensual charge—setting the atmosphere, whispering praise, guiding me slowly until my whole world turns to golden warmth. Does leading me like that tempt you?"',
        choices: [
          {
            label: 'Respond with tender command & consent: "More than you know. Tell me every boundary and every favorite sensory detail—and let me spoil you completely."',
            style: 'Consent-First Sensual Dom',
            effects: { chemistry: 19, trust: 19, eqXp: 23, revealDynamic: true },
            reply: 'Her breath softens as she slips her warm hand into yours, eyes shining. "Asking my limits and promising patience? You just stole my whole heart."',
            insight: 'Real-World Insight: Sensory, praise-driven submission blossoms when paired with explicit boundaries and unhurried attentiveness.'
          },
          {
            label: 'Reassure tenderly: "I love taking care of every detail so you can simply breathe, feel adored, and let go."',
            style: 'Warm Devotion',
            effects: { chemistry: 16, trust: 18, eqXp: 19, revealDynamic: true },
            reply: 'She rests her forehead lightly against yours, smiling softly. "I\'ve been waiting for someone with your calm heart."',
            insight: 'Real-World Insight: Calm steadiness makes sensual partners feel truly cherished.'
          },
          {
            label: 'Say awkwardly: "I\'m not really into all that slow romantic stuff."',
            style: 'Blunt / Mismatch',
            effects: { chemistry: -10, trust: -8, eqXp: 6 },
            reply: 'She nods gracefully with quiet warmth. "Better to know our rhythms honestly early on."',
            insight: 'Real-World Insight: Honesty is good, though framing incompatibility gently preserves warmth.'
          }
        ]
      },
      {
        stage: 2,
        title: 'Golden Afterglow',
        location: 'Isabela\'s Candlelit Atelier Loft',
        prompt: 'Soft acoustic Bahia guitar plays from a corner speaker while silk sketches hang nearby. Isabela curls warmly against your side, smiling dreamily. "Tell me how you\'re feeling, meu bem... I\'m still floating."',
        choices: [
          {
            label: 'Hold her close and whisper praise: "Completely enchanted—you are pure gold, Isabela. Let\'s stay tangled up right here."',
            style: 'Lush Aftercare',
            effects: { chemistry: 19, trust: 19, eqXp: 21 },
            reply: 'She closes her eyes with a soft, glowing sigh against your chest. "Pure heaven."',
            insight: 'Real-World Insight: Unhurried cuddling and tender words anchor sensory intimacy into deep trust.'
          },
          {
            label: 'Bring cool passionfruit water and kiss her knuckles gently: "Hydrate first, goddess—then tell me your favorite moment tonight."',
            style: 'Attentive Care',
            effects: { chemistry: 17, trust: 20, eqXp: 22 },
            reply: 'She laughs warmly, glowing. "Thoughtful, bossy, and sweet—I\'m utterly yours."',
            insight: 'Real-World Insight: Practical care + gentle reflection is unforgettable aftercare.'
          },
          {
            label: 'Stand up immediately to leave.',
            style: 'Abrupt',
            effects: { chemistry: -9, trust: -10, eqXp: 5 },
            reply: 'She wraps her shawl quietly around her shoulders. "Goodnight, then."',
            insight: 'Real-World Insight: Never cut aftercare short with tactile, sensory partners.'
          }
        ]
      }
    ]
  },

  {
    id: 'zuri',
    name: 'Zuri Ndlovu',
    gender: 'female',
    age: 29,
    origin: 'Cape Town, South Africa',
    continent: 'Africa',
    flag: '🇿🇦',
    role: 'Deep-House & Neo-Soul Headliner, Lighting Artist',
    archetype: 'The Velvet Eclipse',
    portrait: 'assets/images/zuri.jpg',
    accent: '#a55eea',
    tagline: 'Cape Town midnight magnetism—hypnotic neo-soul vocals, cool velvet authority, and razor wit.',
    bio: 'Rose from Cape Town\'s electric deep-house rooftops to headline international jazz-electronic festivals. Zuri designs her own moody stage lighting, speaks with cool poise, and commands any theater with half a glance.',
    stats: { vocals: 91, acting: 83, stagePresence: 93, dance: 87, reliability: 89 },
    fee: 780,
    idealGenres: ['scifi-pop', 'noir-jazz', 'cabaret-romance'],
    personality: {
      traits: ['Hypnotic', 'Cool-Witted', 'Visionary', 'Secretly Playful'],
      attachment: 'Selective & Fiercely Loyal',
      workStyle: 'Atmospheric Sonic & Visual Precision',
      stressTrigger: 'Chaotic amateur lighting or pushy disrespect'
    },
    dynamics: {
      powerDynamic: 'Dominant (Sensual Tactician / Soft Sadist-Tease)',
      intensityStyle: 'Hypnotic Patience, Teasing Edge & Commanding Warmth',
      kinkTags: ['Dominant', 'Sensual Tactician', 'Teasing Sadist', 'Warm Aftercare'],
      deeperDesire: 'Zuri loves the intoxicating power of patience—holding eye contact until your breath catches, teasing composure with crisp velvet authority, and rewarding genuine trust with dazzling, grounding warmth.',
      aftercareNeed: 'Quiet rooftop air, warm rooibos tea, unhurried touch, and candid closeness.',
      boundaries: 'Absolute respect for consent, communication, and her artistic autonomy.',
      compatibilityGuide: 'Drawn to sharp composure, brave vulnerability, and partners who thrill under cool sensual command.'
    },
    synergies: {
      chemistryWith: ['amara', 'freya', 'nadia', 'zayn'],
      tensionWith: []
    },
    dateScenarios: [
      {
        stage: 0,
        title: 'Midnight Plum & Deep Bass',
        location: 'Moody Velvet Theater Mezzanine',
        prompt: 'Zuri lounges in midnight-plum velvet with effortless grace, gold choker gleaming under magenta rim light. "You dimmed the lobby spots right as the sub-bass hit," she remarks, almond eyes narrowing with cool delight. "Good eye. Tell me—when a woman knows exactly what she wants, does that make you nervous, or does it turn you on?"',
        choices: [
          {
            label: 'Hold her gaze smoothly: "Honestly, Zuri? Watching you walk in and own the whole atmosphere is the hottest thing in this building."',
            style: 'Confident Admiration',
            effects: { chemistry: 17, trust: 14, eqXp: 16 },
            reply: 'A slow, devastatingly alluring smile curves her lips. "Honest and steady—no flinching. Come sit closer to me."',
            insight: 'Real-World Insight: Calm appreciation without insecurity instantly draws in commanding dominant personalities.'
          },
          {
            label: 'Talk lighting & neo-soul craft: "Your Cape Town deep-house groove over live horns was hypnotic—let\'s build a whole visual show around your sound."',
            style: 'Creative Visionary',
            effects: { chemistry: 13, trust: 17, eqXp: 17 },
            reply: 'Her cool poise lights up with genuine spark. "Someone who hears the architecture of a groove *and* sees the lighting? Now I\'m fascinated."',
            insight: 'Real-World Insight: Respecting an artist\'s technical mastery builds deep respect.'
          },
          {
            label: 'Act smug: "Well, let\'s see who really runs the room by midnight."',
            style: 'Arrogant',
            effects: { chemistry: -8, trust: -9, eqXp: 6 },
            reply: 'She laughs softly like velvet thunder. "Cute bravado—call me when you have composure to match it."',
            insight: 'Real-World Insight: Cheap posturing never lands with genuinely confident leaders.'
          }
        ]
      },
      {
        stage: 1,
        title: 'The Art of Waiting',
        location: 'Private Rooftop Velvet Booth',
        prompt: 'Zuri trails one fingertip lightly along the marble table toward yours, stopping an inch away with wicked precision. "I enjoy holding the tension," she murmurs low and smooth. "I\'m dominant—I love setting crisp rules, teasing you right to the edge of patience, watching your composure melt on my command, always within explicit boundaries we build together. Does my edge draw you in?"',
        choices: [
          {
            label: 'Meet her candor eagerly: "Completely. Let\'s draw our boundaries clearly right now—I\'d love to see how well you test my patience."',
            style: 'Consent-First Surrender',
            effects: { chemistry: 19, trust: 19, eqXp: 23, revealDynamic: true },
            reply: 'Her dark eyes gleam with pure intoxicating pleasure as she bridges that last inch to catch your hand. "Fearless, clear, and responsive... oh, I am going to adore guiding you."',
            insight: 'Real-World Insight: Discussing limits calmly before play elevates teasing/edge dynamics into deeply consensual art.'
          },
          {
            label: 'Offer honest curiosity: "It genuinely intrigues me—let\'s start with lighter teasing and build trust step by step."',
            style: 'Smart Pacing',
            effects: { chemistry: 15, trust: 18, eqXp: 20, revealDynamic: true },
            reply: 'She smiles warmly, visibly impressed. "Measured pacing is the hallmark of real maturity. I\'ll lead us cleanly."',
            insight: 'Real-World Insight: Real dominants love honest pacing over empty bravado.'
          },
          {
            label: 'Say awkwardly: "Just do whatever, I don\'t care about rules."',
            style: 'Careless',
            effects: { chemistry: -9, trust: -13, eqXp: 6 },
            reply: 'She pulls her hand back smoothly. "No. Careful rules are what make intensity luxurious instead of reckless."',
            insight: 'Real-World Insight: Thoughtful limits protect both partners and make trust possible.'
          }
        ]
      },
      {
        stage: 2,
        title: 'Rooibos & Midnight Calm',
        location: 'Zuri\'s Skyline Loft',
        prompt: 'After an electric evening of velvet teasing and crisp command, Zuri drops every trace of cool mystery, wrapping her arm warmly around you while handing you steaming vanilla rooibos tea. "Color check, darling—how\'s your head after tonight?"',
        choices: [
          {
            label: 'Lean into her warmth: "Bright green—heart racing, mind quiet, totally safe. You\'re extraordinary, Zuri."',
            style: 'Warm Vulnerability',
            effects: { chemistry: 18, trust: 20, eqXp: 22 },
            reply: 'She kisses your temple softly, smiling with unmistakable tenderness. "Good. Always right here to catch you."',
            insight: 'Real-World Insight: Check-ins and warm aftercare turn sharp play into profound emotional safety.'
          },
          {
            label: 'Care back for her: "Green—and thank you for reading every micro-cue so closely. How are *you* feeling?"',
            style: 'Mutual Care',
            effects: { chemistry: 17, trust: 20, eqXp: 24 },
            reply: 'She laughs softly, genuinely touched. "Happy, grounded, and lucky to have you in my arms."',
            insight: 'Real-World Insight: Checking in on your dominant partner deepens true mutual partnership.'
          },
          {
            label: 'Shrug it off and talk business right away.',
            style: 'Detached',
            effects: { chemistry: -8, trust: -10, eqXp: 5 },
            reply: 'Her warmth tucks neatly back behind cool politeness. "Right. Tomorrow\'s lighting cues, then."',
            insight: 'Real-World Insight: Never rush past aftercare.'
          }
        ]
      }
    ]
  }
];

// Pre-written & ready to activate as soon as painted portraits are generated (zero SVG placeholders!)
export const GLOBAL_EXPANSION_3_WAITING_ART = [
  {
    id: 'amina',
    name: 'Amina Diallo',
    gender: 'female',
    age: 26,
    origin: 'Dakar, Senegal',
    continent: 'Africa',
    flag: '🇸🇳',
    role: 'Kora-Fusion Songwriter & Contemporary Dancer',
    archetype: 'The Silk Tempest',
    portrait: 'assets/images/amina.jpg',
    accent: '#4b7bec',
    tagline: 'Dakar poetry in sapphire silk—fiercely bold on stage, craving vivid truth over polite noise.',
    bio: 'Grew up among griot storytellers and contemporary dance collectives in Dakar before turning heads across Paris and New York with hypnotic kora-fusion theater. Amina is wildly creative, fearless, and hates superficial small talk.',
    stats: { vocals: 87, acting: 85, stagePresence: 91, dance: 93, reliability: 83 },
    fee: 690,
    idealGenres: ['noir-jazz', 'rock-opera', 'scifi-pop'],
    personality: {
      traits: ['Poetic', 'Fearlessly Candid', 'Restlessly Creative', 'Soulful'],
      attachment: 'Deep & Unfiltered',
      workStyle: 'Raw Avant-Garde Storytelling',
      stressTrigger: 'Fake smiles or watered-down commercial scripts'
    },
    dynamics: {
      powerDynamic: 'Switch (Cathartic Masochistic Edge / Bold Tease)',
      intensityStyle: 'Vivid Contrast, Honest Sparring & Deep Soulful Release',
      kinkTags: ['Switch', 'Masochistic / Cathartic', 'Honest Sparring', 'Soulful Aftercare'],
      deeperDesire: 'Amina\'s creative mind never stops spinning—consensual intensity, sharp contrast, and bold sparring with a fearless partner quiet every anxious thought and bring pure catharsis, whether she\'s surrendering or holding the edge.',
      aftercareNeed: 'Quiet poetry, warm hands, deep listening, and genuine unmasked tenderness.',
      boundaries: 'Zero fake flattery or careless disrespect—demands authentic presence and clear verbal consent.',
      compatibilityGuide: 'Electric with fearless curiosity, depth, and partners unafraid of real intensity.'
    },
    synergies: {
      chemistryWith: ['sora', 'camille', 'amara', 'zuri'],
      tensionWith: []
    },
    dateScenarios: [
      {
        stage: 0,
        title: 'Sapphire Silk & Griot Fire',
        location: 'Dimly Lit Velvet Jazz Lounge',
        prompt: 'Amina brushes her long sleek braids back over one bare shoulder, gold shimmer catching her eyes as she studies you candidly. "Most people in nightlife talk for an hour and say nothing," she says smoothly, a sharp knowing smile playing on her lips. "You actually listen. Tell me something real—what scares you, or what sets you on fire?"',
        choices: [
          {
            label: 'Answer with raw honesty: "Playing life safe scares me. Building bold art—and sitting across from someone as fearless as you—sets me on fire."',
            style: 'Unfiltered Depth',
            effects: { chemistry: 17, trust: 15, eqXp: 17 },
            reply: 'Her dark eyes widen with sudden radiant delight. "Aha! An actual beating heart in this city! Pull your chair closer—don\'t waste another second on small talk."',
            insight: 'Real-World Insight: Answering deep questions with real vulnerability unlocks immediate trust with introspective creatives.'
          },
          {
            label: 'Celebrate her Dakar kora-fusion dance: "When you blended West African kora rhythms with contemporary shadow choreography tonight, the whole room stopped breathing."',
            style: 'Artistic Resonance',
            effects: { chemistry: 14, trust: 17, eqXp: 17 },
            reply: 'Her gaze softens wonderfully. "You felt the griot story inside the movement... few outsiders ever catch that. Thank you."',
            insight: 'Real-World Insight: Seeing the storytelling roots behind someone\'s craft creates instant bond.'
          },
          {
            label: 'Give a slick rehearsed networking pitch.',
            style: 'Fake / Corporate',
            effects: { chemistry: -9, trust: -10, eqXp: 6 },
            reply: 'She laughs wryly and sets down her glass. "Save the elevator pitch for investors, darling."',
            insight: 'Real-World Insight: Polished clichés kill spark with people who crave authenticity.'
          }
        ]
      },
      {
        stage: 1,
        title: 'Contrast & Catharsis',
        location: 'Midnight Rooftop Terrace',
        prompt: 'Amina leans against the balustrade, breeze stirring her sapphire silk, eyes fiercely honest. "Can I be completely unfiltered?" she asks quietly. "My mind runs wild with music and movement twenty hours a day. In private, I crave vivid contrast—sharp consensual tension, pushing my endurance to quiet the noise, or flipping the dynamic to tease *you* right to the edge—always with crystal-clear consent and soft landing afterward. Does that thrill you?"',
        choices: [
          {
            label: 'Meet her honestly: "It thrills me—intensity as catharsis makes complete sense. Let\'s talk through our limits and safewords so you feel totally free with me."',
            style: 'Consent-First Cathartic Alignment',
            effects: { chemistry: 19, trust: 19, eqXp: 24, revealDynamic: true },
            reply: 'She exhales a long, startled laugh and reaches for your hand, eyes luminous. "Not a flicker of judgment—just clarity and fire. You are rare."',
            insight: 'Real-World Insight: Understanding consensual cathartic/masochistic intensity without judgment creates rare psychological safety.'
          },
          {
            label: 'Share your own edge cleanly: "I love your candor and sparring energy—let\'s start with lighter contrast and discover our shared sweet spot honestly."',
            style: 'Authentic Negotiation',
            effects: { chemistry: 15, trust: 19, eqXp: 21, revealDynamic: true },
            reply: 'She smiles with fierce respect. "Honest self-knowledge is so sexy. Let\'s find our sweet spot together."',
            insight: 'Real-World Insight: Authentic negotiation builds stronger chemistry than over-promising.'
          },
          {
            label: 'Look uncomfortable and suggest she just meditate instead.',
            style: 'Dismissive',
            effects: { chemistry: -11, trust: -13, eqXp: 6 },
            reply: 'Her poetic warmth retreats instantly. "Right. Forget I trusted you with the truth."',
            insight: 'Real-World Insight: Never minimize a partner\'s honest disclosure.'
          }
        ]
      },
      {
        stage: 2,
        title: 'Quiet After the Tempest',
        location: 'Amina\'s Studio Loft, Rain Outside',
        prompt: 'Soft kora melodies drift from a vinyl speaker after a breathless, cathartic evening. Amina curls serenely beside you, fingers laced with yours, whispering softly: "My mind is completely still... thank you for holding the storm with me."',
        choices: [
          {
            label: 'Hold her warmly: "Anytime, Amina—storm and stillness alike. Drink some water and rest right here."',
            style: 'Soulful Aftercare',
            effects: { chemistry: 18, trust: 20, eqXp: 22 },
            reply: 'She smiles peacefully against your shoulder. "Never letting go of you."',
            insight: 'Real-World Insight: Gentle grounding after intense emotional release deepens lifelong trust.'
          },
          {
            label: 'Whisper playfully: "Same fearless honesty next week—your turn to hold the spark?"',
            style: 'Playful Switch',
            effects: { chemistry: 17, trust: 16, eqXp: 18 },
            reply: 'She laughs softly, kissing your cheek. "Oh, count on it."',
            insight: 'Real-World Insight: Keeping playful curiosity alive sustains passion.'
          },
          {
            label: 'Pull away early to check your phone.',
            style: 'Detached',
            effects: { chemistry: -8, trust: -10, eqXp: 5 },
            reply: 'She quietly lets go of your hand. "Goodnight, then."',
            insight: 'Real-World Insight: Presence during landing is sacred.'
          }
        ]
      }
    ]
  },

  {
    id: 'meiling',
    name: 'Mei-Ling Zhou',
    gender: 'female',
    age: 29,
    origin: 'Shanghai, China',
    continent: 'East Asia',
    flag: '🇨🇳',
    role: 'Classical-Noir Soprano & Stage Illusionist',
    archetype: 'The Crimson Silk Empress',
    portrait: 'assets/images/meiling.jpg',
    accent: '#d6304c',
    tagline: 'Shanghai silk-and-steel glamour—silences a theater with a whisper and misses nothing.',
    bio: 'Trained at Shanghai\'s premier opera conservatory before reinventing luxury cabaret with silk-fan stage illusions and haunting noir soprano solos. Mei-Ling is razor-brilliant, devastatingly poised, and secretly adores a partner who rises to her exacting elegance.',
    stats: { vocals: 90, acting: 92, stagePresence: 94, dance: 88, reliability: 91 },
    fee: 810,
    idealGenres: ['noir-jazz', 'cabaret-romance', 'classic-broadway'],
    personality: {
      traits: ['Exacting', 'Enigmatic', 'Razor-Smart', 'Fiercely Generous When Earned'],
      attachment: 'High-Trust & Devoted',
      workStyle: 'Flawless Theatrical Illusion',
      stressTrigger: 'Sloppy manners, impatience, or empty flattery'
    },
    dynamics: {
      powerDynamic: 'Dominant (Strict Silk & Steel / Teasing Sadist)',
      intensityStyle: 'Exquisite Discipline, Sharp Teasing & Lavish Devotion',
      kinkTags: ['Dominant', 'Silk & Steel', 'Teasing Sadist', 'Reverent Aftercare'],
      deeperDesire: 'Mei-Ling treats dominance like imperial calligraphy—every gesture deliberate, testing your composure with razor-poised teasing and strict focus, then rewarding true surrender with lavish, hushed tenderness.',
      aftercareNeed: 'Warm jasmine tea, silk quietude, heartfelt affirmation, and serene closeness.',
      boundaries: 'Zero sloppiness, zero dishonesty. Consensual elegance and mutual dignity are absolute.',
      compatibilityGuide: 'Captivated by grace under pressure, intelligent honesty, and poised devotion.'
    },
    synergies: {
      chemistryWith: ['freya', 'camille', 'nadia', 'viktor'],
      tensionWith: ['sora']
    },
    dateScenarios: [
      {
        stage: 0,
        title: 'Crimson Silk & Jasmine Steam',
        location: 'Candlelit Velvet Cabaret Salon',
        prompt: 'Mei-Ling adjusts an antique crimson-and-gold hairpin with unhurried poise, dark phoenix eyes studying you over fragrant jasmine tea and candlelight. "Most people rush to impress me and trip over their own words," she murmurs, lips curving into a razor-poised half-smile. "You sat quietly and actually observed. Tell me—do you enjoy discipline, or do you merely admire it from afar?"',
        choices: [
          {
            label: 'Answer with poised devotion: "Watching your precision tonight made me want to step much closer—give me your sharpest standard, Mei-Ling."',
            style: 'Poised Surrender',
            effects: { chemistry: 17, trust: 15, eqXp: 17 },
            reply: 'Her dark eyes flash with unmistakable wicked pleasure. "Oh, exquisite composure... keep speaking to me like that and you shall have my undivided attention."',
            insight: 'Real-World Insight: Poised, respectful confidence paired with openness captivates strict dominant personalities.'
          },
          {
            label: 'Praise her silk-fan illusion craft: "Timing that soprano high note right as the crimson silk vanished under the amber spot was pure Shanghai theater magic."',
            style: 'Discerning Eye',
            effects: { chemistry: 14, trust: 17, eqXp: 17 },
            reply: 'A rare, genuinely charmed smile warms her features. "Not one critic caught the hand-cue on that note—you did. Pour us another cup."',
            insight: 'Real-World Insight: Discerning, specific praise beats generic compliments every single time.'
          },
          {
            label: 'Joke flippantly: "Relax, it\'s just a date, not boot camp."',
            style: 'Flippant',
            effects: { chemistry: -9, trust: -10, eqXp: 6 },
            reply: 'Her smile turns glacial and effortless. "How terribly ordinary. Good evening."',
            insight: 'Real-World Insight: Mocking someone\'s elegance or intensity closes the door immediately.'
          }
        ]
      },
      {
        stage: 1,
        title: 'Imperial Elegance',
        location: 'Private Velvet Balcony, Midnight',
        prompt: 'Mei-Ling lifts your chin lightly with two cool, graceful fingers, voice dropping into velvety steel. "I dislike guessing games," she says smoothly. "I am strictly dominant—I delight in exquisite control, teasing you until your pulse betrays you, holding crisp expectations, and rewarding earned surrender with every ounce of my warmth. Tell me plainly: do you wish to kneel in silk and steel?"',
        choices: [
          {
            label: 'Meet her eyes cleanly: "Yes—let\'s negotiate our limits and safewords with complete clarity first, then I\'m yours to guide."',
            style: 'Consent-First Devotion',
            effects: { chemistry: 19, trust: 19, eqXp: 24, revealDynamic: true },
            reply: 'Her poise blooms into breathtaking heat as her thumb traces your cheek softly. "Clarity, courage, and grace... you are a rare treasure."',
            insight: 'Real-World Insight: Ethical strict dominance rests entirely on crystal-clear consent and mutual dignity.'
          },
          {
            label: 'State your comfort zone smoothly: "Your elegance and sharp teasing fascinate me—let\'s explore step by step within clear gentle-to-medium limits."',
            style: 'Poised Negotiation',
            effects: { chemistry: 15, trust: 19, eqXp: 21, revealDynamic: true },
            reply: 'She inclines her head with deep approval. "Knowing your own edge with grace is true mastery. Step by step, darling."',
            insight: 'Real-World Insight: Stating clear boundaries smoothly commands immediate respect.'
          },
          {
            label: 'Stammer and change the topic awkwardly.',
            style: 'Avoidant',
            effects: { chemistry: -8, trust: -6, eqXp: 6 },
            reply: 'She withdraws her fingers smoothly. "Take your time—clarity can wait."',
            insight: 'Real-World Insight: Honest communication beats awkward dodging.'
          }
        ]
      },
      {
        stage: 2,
        title: 'Silk & Jasmine Aftercare',
        location: 'Mei-Ling\'s Candlelit Suite',
        prompt: 'After an unforgettable evening where her crisp command and velvet teasing left you breathless, Mei-Ling pours warm jasmine tea and pulls a silk throw carefully around your shoulders, phoenix eyes remarkably gentle. "No formality now, darling. Tell me honestly how you feel."',
        choices: [
          {
            label: 'Rest warmly against her: "Completely breathless, treasured, and safe. Your tenderness behind the steel is breathtaking."',
            style: 'Deep Aftercare',
            effects: { chemistry: 19, trust: 20, eqXp: 22 },
            reply: 'She kisses your brow lingeringly, smiling softly. "You trusted me completely—you will always have my fiercest devotion."',
            insight: 'Real-World Insight: Lavish tenderness after strict play builds profound emotional security.'
          },
          {
            label: 'Check in on her warmly: "Glowing—and how are *you* feeling after orchestrating such a magical evening?"',
            style: 'Reciprocal Care',
            effects: { chemistry: 17, trust: 20, eqXp: 24 },
            reply: 'A rare, luminous blush touches her cheeks. "Deeply cherished. Stay with me tonight."',
            insight: 'Real-World Insight: Remembering your dominant partner\'s emotional landing creates true equality.'
          },
          {
            label: 'Check your phone messages right away.',
            style: 'Detached',
            effects: { chemistry: -9, trust: -11, eqXp: 5 },
            reply: 'She sets the teapot down smoothly. "Your carriage awaits whenever you\'re ready."',
            insight: 'Real-World Insight: Stay fully present during decompression.'
          }
        ]
      }
    ]
  },

  {
    id: 'kanya',
    name: 'Kanya Rattanakul',
    gender: 'female',
    age: 27,
    origin: 'Bangkok, Thailand',
    continent: 'Southeast Asia',
    flag: '🇹🇭',
    role: 'Electro-Pop Vocalist & Aerial Silk Artist',
    archetype: 'The Neon Orchid',
    portrait: 'assets/images/kanya.jpg',
    accent: '#c56cf0',
    tagline: 'Bangkok rooftop electricity in amethyst satin—fearless aerialist, wicked smirk, and pure thrill.',
    bio: 'Headlined Bangkok\'s famed sky-bar cabarets spinning high above crowds on violet aerial silks while singing glossy electro-pop live. Kanya is adventurous, wickedly playful, and secretly melts for a grounded partner strong enough to catch her.',
    stats: { vocals: 86, acting: 80, stagePresence: 93, dance: 95, reliability: 85 },
    fee: 730,
    idealGenres: ['scifi-pop', 'cabaret-romance', 'rock-opera'],
    personality: {
      traits: ['Adventurous', 'Wickedly Playful', 'Fearless', 'Secretly Affectionate'],
      attachment: 'Playful & Devoted',
      workStyle: 'High-Altitude Visual Spectacle',
      stressTrigger: 'Boring routine or overly controlling jealousy'
    },
    dynamics: {
      powerDynamic: 'Submissive (Bratty / Primal-Sensual & Glamour Thrill)',
      intensityStyle: 'Playful Defiance, Nightlife Glamour & Grounded Catching',
      kinkTags: ['Submissive', 'Bratty Playful', 'Glamour / Exhibitionist-Lite', 'Sweet Aftercare'],
      deeperDesire: 'Kanya spends her nights flying thirty feet above crowds—in romance she loves playful defiance and glamorous stolen glances across neon lounges, aching for a steady, decisive partner who sees right through her smirk and pulls her safely into their arms.',
      aftercareNeed: 'Warm cuddles, late-night Thai street-style snacks, soft praise, and playful giggles.',
      boundaries: 'Zero public disrespect or crossing others\' consent—all glamour thrills stay classy and consensual.',
      compatibilityGuide: 'Sparks wildly with calm amused confidence, playful banter, and warm protective dominance.'
    },
    synergies: {
      chemistryWith: ['sora', 'minjae', 'damien', 'priya'],
      tensionWith: []
    },
    dateScenarios: [
      {
        stage: 0,
        title: 'Neon Orchid Over the Skyline',
        location: 'Glamorous Midnight Rooftop Lounge',
        prompt: 'Kanya leans back in amethyst satin against the glittering skyline, smoky eyes twinkling with wicked Bangkok charm. "Admit it, boss," she teases, tapping your champagne flute with hers. "When I dropped ten feet on those violet silks mid-chorus tonight, your heart totally stopped! Are you brave enough for high-altitude company?"',
        choices: [
          {
            label: 'Smile with calm amused command: "My heart definitely jumped—mostly wondering how fast I\'d catch you if you jumped into my arms instead."',
            style: 'Confident Brat Tamer',
            effects: { chemistry: 17, trust: 14, eqXp: 16 },
            reply: 'Her wicked smirk breaks into a delighted, flushed grin. "Ooh, smooth *and* confident! Careful—I might actually test your grip tonight."',
            insight: 'Real-World Insight: Calm, playful steadiness disarms teasing "bratty" armor in seconds.'
          },
          {
            label: 'Praise her vocal breath control: "Singing clean electro-pop riffs upside-down on aerial silks takes crazy athletic mastery—you\'re unreal, Kanya."',
            style: 'Specific Admiration',
            effects: { chemistry: 14, trust: 17, eqXp: 17 },
            reply: 'She beams warmly, clearly touched. "Most people only look at the sparkle—you actually saw the breath training! Best date already."',
            insight: 'Real-World Insight: Noticing the discipline behind effortless glamour earns immediate trust.'
          },
          {
            label: 'Lecture her: "Honestly, aerial drops look too risky for my insurance budget."',
            style: 'Buzzkill',
            effects: { chemistry: -9, trust: -6, eqXp: 6 },
            reply: 'She laughs wryly and rolls her eyes. "Insurance talk on a midnight rooftop? Bold seduction strategy, boss."',
            insight: 'Real-World Insight: Keep risk-management spreadsheets out of romantic dates.'
          }
        ]
      },
      {
        stage: 1,
        title: 'Silk & Freefall',
        location: 'Private Neon Rooftop Banquette',
        prompt: 'Kanya tucks her legs up on the velvet bench, her playful teasing softening into genuine candid heat. "Wanna know why I tease you nonstop?" she whispers with a shy-wicked grin. "I spend my whole life gripping tight on silks so I never fall. With you... I actually *want* to let go—play a little bratty, share secret electric glances across a glamorous room, and let you take confident charge so I can completely freefall. Can you catch me?"',
        choices: [
          {
            label: 'Take calm command with clear consent: "Every single time. Tell me your exact limits and comfort lines first—then let go, Kanya, I\'ve got you."',
            style: 'Consent-First Protective Dom',
            effects: { chemistry: 19, trust: 19, eqXp: 23, revealDynamic: true },
            reply: 'Her smoky eyes shine with sudden breathless warmth as she slides right into your side. "Asking my limits *and* saying you\'ve got me like that? Oh... I am completely hooked."',
            insight: 'Real-World Insight: Trustworthy boundaries are the safety harness that lets adventurous submissive partners truly let go.'
          },
          {
            label: 'Match her glamorous spark: "I love your playful spark—let\'s keep the stolen glances classy and consensual, and watch how well I handle your teasing."',
            style: 'Playful & Grounded',
            effects: { chemistry: 17, trust: 17, eqXp: 20, revealDynamic: true },
            reply: 'She grins mischievously, lacing her fingers with yours. "Classy, consensual, and dangerously fun—perfect match!"',
            insight: 'Real-World Insight: Tasteful shared glamour tension respects everyone around you while keeping romance electric.'
          },
          {
            label: 'Tease dismissively: "Sounds like a lot of high-maintenance drama."',
            style: 'Dismissive',
            effects: { chemistry: -11, trust: -12, eqXp: 6 },
            reply: 'Her bright eyes dim immediately. "Guess I picked the wrong person to trust with a freefall."',
            insight: 'Real-World Insight: Never belittle a partner when they explain how they build trust.'
          }
        ]
      },
      {
        stage: 2,
        title: 'Mango Sticky Rice at 2 AM',
        location: 'Kanya\'s Cozy Neon-Lit Loft',
        prompt: 'After a thrilling, breathless night where she melted completely out of her teasing bravado, Kanya curls happily in your oversized shirt sharing midnight mango sticky rice, smiling softly. "Okay, fine... you totally caught me," she giggles softly. "Hold me a little longer?"',
        choices: [
          {
            label: 'Wrap her warmly and praise her: "Always catching you, orchid. You were breathtaking tonight—come right here."',
            style: 'Sweet Aftercare',
            effects: { chemistry: 19, trust: 19, eqXp: 21 },
            reply: 'She melts right into your chest with a happy sigh. "Best landing of my entire life."',
            insight: 'Real-World Insight: Sweet affection and comfort food make playful submissive partners feel deeply treasured.'
          },
          {
            label: 'Tease gently: "Only if you share the last bite of mango—and tell me how your heart\'s feeling."',
            style: 'Playful Care',
            effects: { chemistry: 17, trust: 18, eqXp: 19 },
            reply: 'She feeds you the last bite, grinning warmly. "Full, cozy, and totally crazy about you."',
            insight: 'Real-World Insight: Blending warmth, humor, and emotional check-ins keeps aftercare effortless.'
          },
          {
            label: 'Start critiquing tomorrow\'s aerial lighting cues.',
            style: 'Work-Brained',
            effects: { chemistry: -8, trust: -9, eqXp: 5 },
            reply: 'She pouts softly and sets the bowl aside. "Way to break the spell, boss."',
            insight: 'Real-World Insight: Keep romantic afterglow work-free.'
          }
        ]
      }
    ]
  },

  {
    id: 'marisol',
    name: 'Marisol Santos',
    gender: 'female',
    age: 27,
    origin: 'Manila, Philippines',
    continent: 'Southeast Asia',
    flag: '🇵🇭',
    role: 'Power-Ballad Diva & West End-Trained Musical Lead',
    archetype: 'The Manila Velvet Belter',
    portrait: 'assets/images/marisol.jpg',
    accent: '#ff6b81',
    tagline: 'Manila vocal royalty—hits rafters-shaking high notes effortlessly, laughs bright, and loves with her whole soul.',
    bio: 'Grew up singing soprano harmonies in her Manila neighborhood gospel choir and late-night karaoke parlors—inspired by her family\'s hardworking nurses—before stunning West End musical theater auditions with her crystal-clear powerhouse belt. Marisol is endlessly warm, whip-smart, and gives 110% to everyone around her.',
    stats: { vocals: 95, acting: 84, stagePresence: 92, dance: 86, reliability: 91 },
    fee: 770,
    idealGenres: ['gospel-choir', 'classic-broadway', 'cabaret-romance', 'rock-opera'],
    personality: {
      traits: ['Luminous', 'Warmly Witty', 'Vocal Powerhouse', 'Deeply Devoted'],
      attachment: 'Affectionate & Loyal',
      workStyle: 'Effortless Showstopping Precision',
      stressTrigger: 'Cold elitism or feeling taken for granted after giving her all'
    },
    dynamics: {
      powerDynamic: 'Submissive (Devotional / Praise & Guided Romance)',
      intensityStyle: 'Sincere Praise, Tender Authority & Warm Surrender',
      kinkTags: ['Submissive', 'Praise-Driven', 'Devotional', 'Warm Aftercare'],
      deeperDesire: 'Marisol spends every rehearsal and family call being everyone\'s rock and sunshine. With a deeply steady, confident partner, she aches to be swept up, guided with tender certainty, and praised until she blushes head to toe.',
      aftercareNeed: 'Lingering hugs, midnight comfort food, honest verbal praise, and unhurried sweetness.',
      boundaries: 'Never mistakes kindness for weakness—demands fierce loyalty, respect, and enthusiastic consent.',
      compatibilityGuide: 'Glows brilliantly with confident leadership, humor, and sincere, specific devotion.'
    },
    synergies: {
      chemistryWith: ['leo', 'kanya', 'priya', 'camila'],
      tensionWith: []
    },
    dateScenarios: [
      {
        stage: 0,
        title: 'Manila Magic After Encore',
        location: 'Candlelit Rooftop Lounge',
        prompt: 'Marisol kicks off her stage heels with a bright, contagious laugh, warm brown eyes sparkling under the string lights. "In Manila, karaoke isn\'t a hobby—it\'s a blood sport!" she jokes warmly, leaning across the marble table. "Seeing how you run that lounge? You\'d survive back home, easy. Tell me honestly—what made you want *me* at this table tonight?"',
        choices: [
          {
            label: 'Speak with warm, unmistakable certainty: "Your voice stopped my heart in measure two, Marisol—and tonight I want you off-duty while I spoil you completely."',
            style: 'Confident & Praise-Driven',
            effects: { chemistry: 17, trust: 15, eqXp: 17 },
            reply: 'A radiant flush warms her cheeks and her smile melts wide. "Ay, nako... smooth *and* sincere? Careful, you\'re making my heart do backflips."',
            insight: 'Real-World Insight: Warm, direct admiration paired with thoughtful leadership immediately melts high-giving personalities.'
          },
          {
            label: 'Praise her vocal artistry specifically: "The breath support on your sustained final belt tonight was pure Broadway royalty—effortless and devastating."',
            style: 'Deep Craft Respect',
            effects: { chemistry: 14, trust: 17, eqXp: 16 },
            reply: 'Her eyes shine with genuine delight. "You actually noticed the breath transition into head-mix? Nobody catches that! Best dinner date already."',
            insight: 'Real-World Insight: Specific technical appreciation proves you truly listen.'
          },
          {
            label: 'Joke flippantly: "Well, I needed someone who can guarantee karaoke tip revenue."',
            style: 'Transactional',
            effects: { chemistry: -9, trust: -10, eqXp: 6 },
            reply: 'Her warm grin cools politely. "Good to know I\'m a revenue line item, boss."',
            insight: 'Real-World Insight: Never joke about treating a romantic date like a business asset.'
          }
        ]
      },
      {
        stage: 1,
        title: 'Behind the Sunshine',
        location: 'Private Velvet Rooftop Banquette',
        prompt: 'Marisol tucks a strand of glossy dark hair behind her ear, suddenly candid and soft beneath the candlelight. "Everyone thinks I\'m always strong and cheerful," she murmurs warmly. "Truth? When I really trust someone, I love letting go completely—letting you take the lead, tell me what you want, whisper praise in my ear so I don\'t have to carry everything myself. Is wanting that too soft?"',
        choices: [
          {
            label: 'Cherish her openly: "Not soft at all—it\'s gorgeous. Tell me your boundaries and limits first, then let me hold the reins and treasure every bit of you."',
            style: 'Consent-First Protective Dom',
            effects: { chemistry: 19, trust: 19, eqXp: 23, revealDynamic: true },
            reply: 'She slips her hand warmly into yours, eyes luminous with relief and heat. "Asking my limits *and* looking at me like I\'m priceless? I\'m completely yours."',
            insight: 'Real-World Insight: Caring, consent-first leadership turns devotional surrender into deep emotional restoration.'
          },
          {
            label: 'Reassure tenderly: "You pour your whole heart into everyone else all week—with me, you always get to be the one held and adored."',
            style: 'Warm Devotion',
            effects: { chemistry: 16, trust: 18, eqXp: 19, revealDynamic: true },
            reply: 'She leans in to press a lingering kiss to your cheek, glowing. "I\'ve never felt this seen in my life."',
            insight: 'Real-World Insight: Emotional reciprocity makes generous partners feel safe to receive.'
          },
          {
            label: 'Brush it off awkwardly: "Yeah, you should probably stay tough in theater."',
            style: 'Invalidating',
            effects: { chemistry: -11, trust: -13, eqXp: 6 },
            reply: 'She withdraws her hand quietly. "Right. Forget I opened up."',
            insight: 'Real-World Insight: Never tell a partner to harden their warmth.'
          }
        ]
      },
      {
        stage: 2,
        title: 'Midnight Tapsilog & Velvet Hugs',
        location: 'Marisol\'s Cozy Apartment, 2 AM',
        prompt: 'After a tender, intoxicating evening together, Marisol curls snugly beside you wrapped in a soft blanket, laughing softly over warm late-night garlic rice. "Tell me honestly—am I still your favorite diva tonight?" she whispers playfully.',
        choices: [
          {
            label: 'Pull her close and praise her sincerely: "My favorite voice, my favorite laugh, and completely breathtaking tonight. Come right here."',
            style: 'Sweet Praise Aftercare',
            effects: { chemistry: 19, trust: 20, eqXp: 21 },
            reply: 'She melts happily against your chest, sighing in pure joy. "Best encore I\'ve ever had."',
            insight: 'Real-World Insight: Warm praise and physical closeness cement deep emotional security.'
          },
          {
            label: 'Kiss her forehead gently: "Always—and thank you for trusting me with your heart tonight."',
            style: 'Heartfelt Gratitude',
            effects: { chemistry: 17, trust: 20, eqXp: 22 },
            reply: 'She squeezes you tight, beaming warmly. "Always with you."',
            insight: 'Real-World Insight: Naming gratitude for a partner\'s trust deepens devotion.'
          },
          {
            label: 'Stand up right away to review tomorrow\'s auditions.',
            style: 'Rushed',
            effects: { chemistry: -8, trust: -10, eqXp: 5 },
            reply: 'Her radiant smile dims slightly. "Okay... get home safe, ha?"',
            insight: 'Real-World Insight: Always give warm landings unhurried time.'
          }
        ]
      }
    ]
  },

  {
    id: 'altani',
    name: 'Altani Batbayar',
    gender: 'female',
    age: 29,
    origin: 'Ulaanbaatar, Mongolia',
    continent: 'East Asia',
    flag: '🇲🇳',
    role: 'Mongolian Folk-Rock Vocalist & Morin Khuur Virtuoso',
    archetype: 'The Steppe Sovereign',
    portrait: 'assets/images/altani.jpg',
    accent: '#d4a34a',
    tagline: 'Open-sky grandeur from Ulaanbaatar—commanding stillness, haunting overtones, and fearless fire.',
    bio: 'Conservatory-trained in Ulaanbaatar on the horsehead fiddle (morin khuur) and dramatic Mongolian long-song vocals before fusing steppe thunder with contemporary rock opera. Altani carries regal calm, dry poetic wit, and an unmistakable commanding aura.',
    stats: { vocals: 91, acting: 88, stagePresence: 94, dance: 82, reliability: 90 },
    fee: 800,
    idealGenres: ['rock-opera', 'noir-jazz', 'classic-broadway'],
    personality: {
      traits: ['Regal', 'Fearlessly Direct', 'Poetic', 'Fiercely Protective'],
      attachment: 'Selective & Unbreakable',
      workStyle: 'Grand Atmospheric Storytelling',
      stressTrigger: 'Cowardly dishonesty or trivial vanity'
    },
    dynamics: {
      powerDynamic: 'Dominant (Primal Sovereign / Strict & Protective)',
      intensityStyle: 'Commanding Stillness, Bold Edge & Fierce Shelter',
      kinkTags: ['Dominant', 'Primal Sovereign', 'Teasing Edge', 'Protective Aftercare'],
      deeperDesire: 'Altani commands desire like the Mongolian steppe—vast, unhurried, and impossible to ignore. She loves testing a partner\'s nerve with poised authority and sharp consensual edge, then sheltering them completely in fierce, steady warmth.',
      aftercareNeed: 'Hot salted milk tea or quiet warmth, steady touch, honest stillness, and mutual reverence.',
      boundaries: 'Honor, truth, and clear consent are sacred—zero games, zero half-measures.',
      compatibilityGuide: 'Drawn to real spine, unmasked honesty, and partners who thrill under regal, primal dominance.'
    },
    synergies: {
      chemistryWith: ['talia', 'viktor', 'meiling', 'nadia'],
      tensionWith: []
    },
    dateScenarios: [
      {
        stage: 0,
        title: 'Horizon & Velvet Thunder',
        location: 'Windy Midnight Rooftop Terrace',
        prompt: 'Altani stands tall against the night breeze in sculpted obsidian and antique-gold silk, dark eyes measuring you with serene, magnetic intensity. "On the steppe, you can see a storm coming from fifty miles away," she says smoothly, a dry regal smile curving her lips. "In this city, everyone hides behind noise. You stood still and met my eyes the whole rehearsal. Are you brave—or merely curious?"',
        choices: [
          {
            label: 'Hold her commanding gaze warmly: "Both, Altani. Watching your power on stage tonight made me want to stand right inside your storm."',
            style: 'Brave Devotion',
            effects: { chemistry: 17, trust: 15, eqXp: 17 },
            reply: 'Her dark eyes gleam with fierce, unmistakable approval. "Rare words—and spoken without trembling. Sit beside me; the night is ours."',
            insight: 'Real-World Insight: Regal dominant personalities prize calm courage and directness above empty flattery.'
          },
          {
            label: 'Celebrate her artistry deeply: "Fusing traditional morin khuur swells and Mongolian long-song into rock opera gave the whole auditorium goosebumps."',
            style: 'Profound Craft Respect',
            effects: { chemistry: 14, trust: 17, eqXp: 17 },
            reply: 'A warm, genuine smile softens her noble features. "You heard the *urtiin duu* breath echoing the steppe horizon... few people listen that deeply."',
            insight: 'Real-World Insight: Respecting the depth of an artist\'s cultural craft builds rapid, lasting trust.'
          },
          {
            label: 'Joke awkwardly: "Haha, I just like intense dramatic types."',
            style: 'Shallow',
            effects: { chemistry: -9, trust: -10, eqXp: 6 },
            reply: 'She inclines her head coolly. "I am not a novelty, director. Good evening."',
            insight: 'Real-World Insight: Treat every person as a full individual, never a trope.'
          }
        ]
      },
      {
        stage: 1,
        title: 'Law of the Open Sky',
        location: 'Private Velvet Terrace Alcove',
        prompt: 'Altani rests a steady, warm hand lightly over yours on the marble table, voice resonant and crystal-clear. "I do not play timid games," she tells you smoothly. "I am dominant by nature—I enjoy holding command, testing your poise with sharp consensual tension, claiming your full focus, and keeping you fiercely safe under my wing afterward. Tell me straight: do you want to step into my command?"',
        choices: [
          {
            label: 'Answer with clear consent and heat: "Yes—let\'s speak our exact boundaries and safewords plainly first, then I\'m ready to trust your command."',
            style: 'Consent-First Surrender',
            effects: { chemistry: 19, trust: 19, eqXp: 24, revealDynamic: true },
            reply: 'A rare, breathtaking smile lights her dark eyes as her fingers tighten warmly around yours. "Honor, clarity, and fearless surrender... you are worthy of my fire."',
            insight: 'Real-World Insight: Treating consent negotiation with dignity and honor deepens primal/regal power dynamics immeasurably.'
          },
          {
            label: 'Offer honest pacing: "Your presence pulls me in completely—let\'s start with lighter edge and deepen our trust step by step."',
            style: 'Honest & Grounded',
            effects: { chemistry: 15, trust: 19, eqXp: 21, revealDynamic: true },
            reply: 'She nods with deep respect. "Truthful pacing is strength, never weakness. I will guide us steadily."',
            insight: 'Real-World Insight: Honest self-awareness earns deep respect from strong leaders.'
          },
          {
            label: 'Bluff carelessly: "No limits needed, just go wild."',
            style: 'Reckless',
            effects: { chemistry: -10, trust: -14, eqXp: 6 },
            reply: 'Her gaze hardens instantly. "Recklessness is not courage. We do not play without clear honor and limits."',
            insight: 'Real-World Insight: Ethical dominants insist on real boundaries before any intense play.'
          }
        ]
      },
      {
        stage: 2,
        title: 'Hearth & Shelter',
        location: 'Altani\'s Warm Timber & Velvet Loft',
        prompt: 'After a breathtaking, razor-intense evening under her command, Altani wraps a thick cashmere blanket around you and pours steaming spiced milk tea, pulling you securely against her side. "Speak plainly, sweetheart—how does your spirit feel right now?"',
        choices: [
          {
            label: 'Lean gratefully into her shelter: "Calm, exhilarated, and completely protected. You hold both fire and shelter like nobody else."',
            style: 'Grounded Aftercare',
            effects: { chemistry: 19, trust: 20, eqXp: 22 },
            reply: 'She kisses your temple firmly and holds you closer. "Always my shelter, always my treasure."',
            insight: 'Real-World Insight: Protective warmth after bold dominance cements unbreakable trust.'
          },
          {
            label: 'Check in on her with equal care: "Amazing—and how is *your* spirit landing tonight, Altani?"',
            style: 'Mutual Reverence',
            effects: { chemistry: 17, trust: 20, eqXp: 24 },
            reply: 'Her regal poise melts into rare, luminous affection. "Peaceful—and deeply grateful for you."',
            insight: 'Real-World Insight: Checking in on your dominant partner honors the emotional energy they poured into guiding you.'
          },
          {
            label: 'Brush off the warmth and check your watch.',
            style: 'Cold',
            effects: { chemistry: -9, trust: -11, eqXp: 5 },
            reply: 'She sets her teacup down calmly. "Go rest, then. We speak tomorrow."',
            insight: 'Real-World Insight: Never rush away from tender post-scene stillness.'
          }
        ]
      }
    ]
  },

  {
    id: 'jiyeon',
    name: 'Ji-Yeon Han',
    gender: 'female',
    age: 28,
    origin: 'Seoul, South Korea',
    continent: 'East Asia',
    flag: '🇰🇷',
    role: 'R&B-Pop Siren & Former Girl-Group Main Dancer',
    archetype: 'The Seoul Velvet Siren',
    portrait: 'assets/images/jiyeon.jpg',
    accent: '#ff7eb6',
    tagline: 'Seoul spotlight glamour—razor-sharp choreography, velvety R&B runs, and a wickedly honest heart.',
    bio: 'Headlined sold-out Asian arenas for six years as a Seoul girl-group main dancer and R&B vocalist before breaking free from strict agency contracts to star in live musical theater. Impeccably styled, whip-smart, and fiercely protective of her autonomy, Ji-Yeon shines brightest when she drops the idol mask.',
    stats: { vocals: 90, acting: 85, stagePresence: 95, dance: 96, reliability: 90 },
    fee: 820,
    idealGenres: ['scifi-pop', 'cabaret-romance', 'noir-jazz'],
    personality: {
      traits: ['Magnetic', 'Whip-Smart', 'Impeccably Poised', 'Secretly Playful'],
      attachment: 'Selective & Deeply Warm Once Won',
      workStyle: 'Arena-Grade Precision & Velvet Groove',
      stressTrigger: 'Controlling agencies, gossip leaks, or being treated like a doll'
    },
    dynamics: {
      powerDynamic: 'Switch (Sleek Tease / Breathless Surrender)',
      intensityStyle: 'Velvet Anticipation, Sharp Banter & Private Trust',
      kinkTags: ['Switch', 'Playful Tease', 'Praise & Devotion', 'Private Aftercare'],
      deeperDesire: 'After years of being styled and scripted by executives, Ji-Yeon craves real electric choice—teasing you breathless with cool Seoul sophistication one night, then melting into total, unmasked surrender when you claim the lead with calm confidence and absolute privacy.',
      aftercareNeed: 'Zero cameras, warm hoodies, late-night ramyeon or tea, gentle praise, and unhurried holding.',
      boundaries: 'Absolute confidentiality and zero exploitation of her fame; consent and mutual respect are non-negotiable.',
      compatibilityGuide: 'Captivated by calm nerve, dry humor, discretion, and partners who see the fearless woman beneath the glamour.'
    },
    synergies: {
      chemistryWith: ['minjae', 'sora', 'kanya', 'meiling'],
      tensionWith: []
    },
    dateScenarios: [
      {
        stage: 0,
        title: 'Midnight Soju & No Paparazzi',
        location: 'Private Velvet Rooftop Booth',
        prompt: 'Ji-Yeon slips off her designer heels under the dark marble table, silky dark hair catching rose-gold candlelight as she gives you an amused, razor-sharp look. "Wait—let me check my notes," she teases smoothly over chilled peach-soju cocktails. "Not one selfie request, not one question about my old girl group, and you actually gave me a *real* choreography note in rehearsal. Who are you, really?"',
        choices: [
          {
            label: 'Match her sleek charm: "Someone who\'s way more interested in the brilliant woman across from me than tabloid trivia—keep talking, Ji-Yeon."',
            style: 'Sharp Authenticity',
            effects: { chemistry: 17, trust: 15, eqXp: 17 },
            reply: 'Her idol poise cracks into a genuinely dazzling, wickedly pleased smile. "Ooh, *dangerously* smooth—and you actually mean it. Pour us another round."',
            insight: 'Real-World Insight: High-profile partners melt immediately when you engage their real mind instead of their public image.'
          },
          {
            label: 'Admire her R&B stagecraft: "That silky vocal riff right out of a double heel-turn tonight was pure artistry—you belong on Broadway\'s biggest marquee."',
            style: 'Specific Craft Praise',
            effects: { chemistry: 14, trust: 17, eqXp: 16 },
            reply: 'Her dark eyes glow with unmistakable pride. "You heard the R&B modulation mid-turn? Most directors only stare at the sparkles. Thank you."',
            insight: 'Real-World Insight: Recognizing hidden technical skill shows deep, sincere respect.'
          },
          {
            label: 'Ask her to teach you a viral girl-group dance trend for social media.',
            style: 'Clumsy / Misread',
            effects: { chemistry: -9, trust: -10, eqXp: 6 },
            reply: 'Her camera-ready smile snaps politely back on. "My agency PR team handles trend clips. Enjoy your drink."',
            insight: 'Real-World Insight: Never reduce someone who broke out of typecasting back into their old box.'
          }
        ]
      },
      {
        stage: 1,
        title: 'Behind the Spotlight Glass',
        location: 'Dimly Lit Penthouse Terrace',
        prompt: 'Ji-Yeon leans lightly against the glass rail overlooking the glittering skyline, voice dropping into warm, electric candor. "For six years every smile I gave was choreographed," she murmurs softly, glancing up through dark lashes. "Behind closed doors, I want real choice and real heat—sometimes holding the silk and teasing you until you lose your composure, sometimes dropping every ounce of control so *you* guide me completely. Tell me honestly: can you handle both sides of me?"',
        choices: [
          {
            label: 'Answer with crisp consent & heat: "Both sides—with total privacy, crystal-clear boundaries, and zero holding back. Let\'s draw our map together right now."',
            style: 'Consent-First Switch Alignment',
            effects: { chemistry: 19, trust: 19, eqXp: 24, revealDynamic: true },
            reply: 'Her breath catches slightly as she reaches over to trace your wrist with warm fingertips. "Total privacy, clear limits, and zero hesitation... you just ruined everyone else in Seoul for me."',
            insight: 'Real-World Insight: Privacy and explicit boundary negotiation create the sanctuary where guarded partners feel completely free.'
          },
          {
            label: 'Take warm, decisive charm: "I love your teasing spark—and tonight, let me carry the lead so you can finally exhale and melt."',
            style: 'Confident Protective Lead',
            effects: { chemistry: 18, trust: 16, eqXp: 20, revealDynamic: true },
            reply: 'A thrilled flush warms her cheeks as she steps closer. "Bold move... let\'s see how well you take care of me."',
            insight: 'Real-World Insight: Offering calm leadership relieves pressure for perfectionists who perform all day.'
          },
          {
            label: 'Joke dismissively: "Sounds complicated—just pick one role."',
            style: 'Dismissive',
            effects: { chemistry: -11, trust: -12, eqXp: 6 },
            reply: 'She steps back gracefully, smoothing her dress. "Simplicity is easy to find elsewhere. Goodnight."',
            insight: 'Real-World Insight: Switch versatility is a strength, never a flaw.'
          }
        ]
      },
      {
        stage: 2,
        title: 'Ramyeon & Velvet Silence',
        location: 'Ji-Yeon\'s Quiet Private Loft, 2 AM',
        prompt: 'After an unforgettable, breathless night of unmasked heat, Ji-Yeon sits cross-legged beside you in an oversized cream sweater, hair messy and glowing, sharing steaming midnight ramyeon. "Zero cameras, zero managers, just you," she whispers with a soft, genuine laugh. "Tell me how you\'re feeling right now?"',
        choices: [
          {
            label: 'Pull her close and praise her tenderly: "Completely captivated—you\'re breathtaking on stage, Ji-Yeon, and even better right here in a sweater."',
            style: 'Sanctuary Aftercare',
            effects: { chemistry: 19, trust: 20, eqXp: 22 },
            reply: 'She tucks warmly against your chest, smiling brightly. "Okay, yeah... I\'m seriously falling for you."',
            insight: 'Real-World Insight: Loving someone\'s relaxed, unpolished off-stage self builds unshakable emotional safety.'
          },
          {
            label: 'Clink chopsticks playfully: "Happy, dizzy, and ready for our rematch next week—your turn to set the rules?"',
            style: 'Playful Switch Care',
            effects: { chemistry: 17, trust: 18, eqXp: 19 },
            reply: 'Her dark eyes glint mischievously. "Oh, I\'m already planning next week\'s choreography."',
            insight: 'Real-World Insight: Blending cozy comfort with playful anticipation sustains chemistry.'
          },
          {
            label: 'Ask if she can post a quick photo from your evening to boost studio buzz.',
            style: 'Boundary Violation',
            effects: { chemistry: -14, trust: -18, eqXp: 5 },
            reply: 'Her warm expression freezes instantly. "No cameras in private—I meant every word. Goodnight."',
            insight: 'Real-World Insight: Honoring a partner\'s explicit privacy boundary is sacred.'
          }
        ]
      }
    ]
  },

  {
    id: 'imani',
    name: 'Imani Wanjiku',
    gender: 'female',
    age: 25,
    origin: 'Nairobi, Kenya',
    continent: 'Africa',
    flag: '🇰🇪',
    role: 'Afro-Soul Ballad Vocalist & Acoustic Harpist',
    archetype: 'The Velvet Sunbeam',
    portrait: 'assets/images/imani.jpg',
    accent: '#f59e0b',
    tagline: 'Golden Nairobi warmth, honeyed Afro-soul vocals, and breathless devotion when you take the lead.',
    bio: 'Trained in Nairobi choral halls and acoustic jazz clubs, Imani melts rooms the moment she steps up to a vintage mic. Warm, attentive, and deeply romantic, she loves pouring her whole heart into someone strong and steady who guides her with gentle confidence and sincere praise.',
    stats: { vocals: 93, acting: 82, stagePresence: 87, dance: 84, reliability: 95 },
    fee: 640,
    idealGenres: ['cabaret-romance', 'gospel-choir', 'classic-broadway'],
    personality: {
      traits: ['Warm-Hearted', 'Attentive', 'Deeply Devoted', 'Blushes Under Praise'],
      attachment: 'Tender & Devoted',
      workStyle: 'Graceful Perfectionist',
      stressTrigger: 'Cold silence or feeling ignored after opening up'
    },
    dynamics: {
      powerDynamic: 'Submissive (Devotional / Praise & Guided Romance)',
      intensityStyle: 'Warm Command, Attentive Obedience & Heartfelt Praise',
      kinkTags: ['Submissive', 'Devotional', 'Praise-Driven', 'Silk & Candlelight'],
      deeperDesire: 'Imani blooms completely when you set a calm, confident rhythm—telling her exactly how close to sit, guiding every glance, and rewarding her devotion with warm praise that leaves her blushing and radiant.',
      aftercareNeed: 'Unhurried cuddles, warm spiced Kenyan chai, soft hair-stroking, and hearing how cherished she is.',
      boundaries: 'Thrives on warm leadership and clear consent; never responds well to harsh disrespect or humiliation.',
      compatibilityGuide: 'Pure velvet magic with calm authority, protective warmth, and sincere verbal praise.'
    },
    synergies: {
      chemistryWith: ['adaeze', 'esinam', 'amara', 'marisol', 'freder'],
      tensionWith: []
    },
    dateScenarios: [
      {
        stage: 0,
        title: 'Golden Acoustic Soundcheck',
        location: 'Candlelit Velvet Stage, Nairobi Dusk',
        prompt: 'Imani finishes a hauntingly sweet Afro-soul riff and looks up at you from the stool with luminous, warm eyes, smoothing her amber-gold silk dress nervously. "Be completely honest with me, director," she murmurs softly. "Did I hold that bridge right—or do you want to tell me exactly how you want me to sing it for you?"',
        choices: [
          {
            label: 'Step closer with warm authority: "Your voice gave me chills, Imani. Come one step closer to the mic—sing the chorus softly, just for me."',
            style: 'Warm Guiding Lead',
            effects: { chemistry: 18, trust: 17, eqXp: 18 },
            reply: 'A gorgeous blush warms her cheeks as she nods eagerly and steps right into your space. "Yes… just for you. Listen closely."',
            insight: 'Real-World Insight: Devotional submissive partners light up when praise and clear gentle direction arrive together.'
          },
          {
            label: 'Praise her craft deeply: "That tone was pure liquid gold, Imani—you silenced the entire theater without even raising your voice."',
            style: 'Heartfelt Praise',
            effects: { chemistry: 15, trust: 18, eqXp: 16 },
            reply: 'Her smile breaks wide and sunlit, fingers curling shyly around the mic stand. "Hearing you say that makes my whole heart flutter."',
            insight: 'Real-World Insight: Specific praise builds deep confidence and romantic trust.'
          },
          {
            label: 'Shrug casually: "It was fine, just keep practicing."',
            style: 'Cold',
            effects: { chemistry: -7, trust: -8, eqXp: 6 },
            reply: 'Her glow dims a fraction as she bows her head politely. "Of course… I\'ll work harder."',
            insight: 'Real-World Insight: Warm, praise-driven partners wilt under indifferent feedback.'
          }
        ]
      },
      {
        stage: 1,
        title: 'Surrender in Amber Light',
        location: 'Private Penthouse Alcove',
        prompt: 'Over honey-spiced Kenyan tea, Imani folds her hands neatly in her lap and meets your gaze with disarming honesty. "All week I take care of everyone else\'s harmonies," she whispers softly. "When I\'m alone with someone I trust… I don\'t want to make a single decision. I want to listen to your voice, follow your lead, and make you smile. Do you like taking charge like that?"',
        choices: [
          {
            label: 'Lift her chin gently: "I love taking care of you, Imani. Tell me your boundaries and green lights—then let me lead every breath tonight."',
            style: 'Protective Dominant / Consent-First',
            effects: { chemistry: 20, trust: 20, eqXp: 23, revealDynamic: true },
            reply: 'Her breath catches softly, eyes shining with total warmth and excitement. "Hearing you say that… I already feel my whole body relaxing into your hands."',
            insight: 'Real-World Insight: Clear consent paired with calm, protective leadership unlocks the deepest sense of freedom for devotional submissives.'
          },
          {
            label: 'Reassure her tenderly: "We\'ll go at your exact pace—I\'ll always keep you safe, praised, and cherished while I guide you."',
            style: 'Soft Caregiver Lead',
            effects: { chemistry: 18, trust: 20, eqXp: 21, revealDynamic: true },
            reply: 'She leans her cheek warmly against your palm. "That\'s all I\'ve ever dreamed of hearing."',
            insight: 'Real-World Insight: Emotional safety is the true foundation of surrender.'
          },
          {
            label: 'Laugh it off: "Come on, I want you to call the shots instead."',
            style: 'Mismatched',
            effects: { chemistry: -6, trust: -5, eqXp: 6 },
            reply: 'She smiles politely, pulling back slightly. "I can do that on stage, sure… I just hoped tonight might feel different."',
            insight: 'Real-World Insight: Listening to what a partner actually craves avoids accidental disconnect.'
          }
        ]
      },
      {
        stage: 2,
        title: 'Chai & Midnight Praise',
        location: 'Velvet Suite Balcony, Starlight',
        prompt: 'Wrapped in a plush cream throw after an unhurried, deeply romantic night under your gentle command, Imani rests her head happily on your chest, humming a soft Swahili lullaby. "Was I good for you tonight?" she asks in a shy, glowing whisper.',
        choices: [
          {
            label: 'Kiss her forehead and hold her close: "You were extraordinary, Imani—so sweet, so attentive, and completely breathtaking. Rest right here in my arms."',
            style: 'Golden Aftercare',
            effects: { chemistry: 20, trust: 20, eqXp: 24 },
            reply: 'She melts completely against you with a radiant sigh. "Asante, my love… I never want to leave this spot."',
            insight: 'Real-World Insight: Verbal praise during aftercare leaves devotional partners feeling deeply grounded and treasured.'
          }
        ]
      }
    ]
  },

  {
    id: 'adaeze',
    name: 'Adaeze Nwosu',
    gender: 'female',
    age: 27,
    origin: 'Abuja, Nigeria',
    continent: 'Africa',
    flag: '🇳🇬',
    role: 'High-Fashion Runway Muse & Contemporary Dancer',
    archetype: 'The Silk & Gold Devotee',
    portrait: 'assets/images/adaeze.jpg',
    accent: '#e11d48',
    tagline: 'Statue-like runway elegance in crimson velvet—who secretly craves shedding every crown in your arms.',
    bio: 'Commands catwalks from Lagos and Abuja to Milan with effortless aristocratic grace. Everyone assumes Adaeze wants to rule the room, yet behind closed doors she longs for a steady, commanding partner who ties a silk blindfold, takes full responsibility for the evening, and lets her surrender completely into sensation.',
    stats: { vocals: 79, acting: 88, stagePresence: 96, dance: 94, reliability: 91 },
    fee: 720,
    idealGenres: ['noir-jazz', 'cabaret-romance', 'scifi-pop'],
    personality: {
      traits: ['Regal Poise', 'Deeply Sensual', 'Eager to Yield', 'Loyal & Attentive'],
      attachment: 'Passionate & Trust-Anchored',
      workStyle: 'Sculpted Runway Discipline',
      stressTrigger: 'Indecisive partners or being forced to stay "in charge" off-stage'
    },
    dynamics: {
      powerDynamic: 'Submissive (Sensory / Silk Bondage & Guided Surrender)',
      intensityStyle: 'Silk Ribbons, Sensory Teasing & Confident Command',
      kinkTags: ['Submissive', 'Sensory / Blindfold', 'Silk Ribbons', 'Service & Devotion'],
      deeperDesire: 'Adaeze spends all day holding flawless poise for cameras—her deepest thrill is slipping into crimson silk, letting you take unmistakable command of her wrists and pace, and losing herself in warm sensory devotion.',
      aftercareNeed: 'Warm towel, slow gentle shoulder rub, champagne or hibiscus tea, and quiet possessive closeness.',
      boundaries: 'Values poise, elegance, and explicit safewords—intensity should always feel luxurious and deeply respectful.',
      compatibilityGuide: 'Electrifying with decisive confidence, sensory creativity, and unhurried luxury aftercare.'
    },
    synergies: {
      chemistryWith: ['imani', 'esinam', 'amara', 'camille', 'elena'],
      tensionWith: []
    },
    dateScenarios: [
      {
        stage: 0,
        title: 'Crimson Velvet After the Runway',
        location: 'Backstage VIP Dressing Suite',
        prompt: 'The flashbulbs finally fade. Adaeze slips off her gilded runway shawl, exhaling softly as she turns toward you in draped crimson velvet, dark eyes warm and expectant. "Everyone out there treats me like a marble statue," she murmurs, stepping gracefully into reach. "Tell me honestly—are you intimidated by me too, or do you know how to tell a runway queen exactly what to do?"',
        choices: [
          {
            label: 'Hold her gaze calmly and gesture beside you: "Not intimidated for a second, Adaeze. Drop the runway mask, sit right here beside me, and let me pour your drink."',
            style: 'Decisive Luxury Lead',
            effects: { chemistry: 19, trust: 17, eqXp: 19 },
            reply: 'A slow, thrilled shiver passes over her shoulders as she obeys instantly, smiling darkly up at you. "Mmm… finally, someone who doesn\'t hesitate."',
            insight: 'Real-World Insight: High-achieving, outwardly regal partners often experience instant relief when met with calm, unshakeable confidence.'
          },
          {
            label: 'Compliment her grace: "You owned every camera tonight—and yet you look even more breathtaking now that the show is over."',
            style: 'Warm Admiration',
            effects: { chemistry: 15, trust: 16, eqXp: 16 },
            reply: 'Her poised smile softens warmly. "Flattery—and still, I like the way your eyes stay right on me."',
            insight: 'Real-World Insight: Seeing the real person behind a glamorous persona builds genuine warmth.'
          },
          {
            label: 'Stammer nervously: "Uh, whatever you want is totally fine with me!"',
            style: 'Indecisive',
            effects: { chemistry: -6, trust: -4, eqXp: 6 },
            reply: 'She gives a polite, amused chuckle. "So much for taking a break from deciding everything."',
            insight: 'Real-World Insight: When a submissive partner invites leadership, offering a clear, warm choice feels far better than deferring everything.'
          }
        ]
      },
      {
        stage: 1,
        title: 'Silk Ribbon & Quiet Trust',
        location: 'Candlelit Velvet Penthouse',
        prompt: 'Adaeze trails a burgundy satin ribbon thoughtfully across her palm, eyes half-lidded and magnetic in the amber lamplight. "When I trust someone completely," she confesses softly, "I love closing my eyes under silk, letting my hands be held gently, and feeling only your voice and your touch deciding what happens next. Can you hold that much trust?"',
        choices: [
          {
            label: 'Take the satin ribbon smoothly: "Let\'s pick our safeword and check every boundary first—then close your eyes and let me take complete care of you."',
            style: 'Consent-First Sensory Dom',
            effects: { chemistry: 20, trust: 20, eqXp: 24, revealDynamic: true },
            reply: 'She places both wrists softly into your hands, eyes shining with breathless devotion. "You have no idea how long I\'ve waited to hear those exact words."',
            insight: 'Real-World Insight: Sensual bondage and sensory surrender become unforgettable art when paired with meticulous safety and calm leadership.'
          },
          {
            label: 'Start gently with sensory warmth: "Yes—let\'s start with silk over your eyes and slow teasing so you feel every heartbeat."',
            style: 'Paced Sensory Guide',
            effects: { chemistry: 18, trust: 18, eqXp: 20, revealDynamic: true },
            reply: 'Her lips curve into an intoxicating smile as she tilts her head back. "Lead the way, darling."',
            insight: 'Real-World Insight: Thoughtful pacing intensifies anticipation and trust.'
          }
        ]
      },
      {
        stage: 2,
        title: 'Hibiscus Tea & Afterglow',
        location: 'Adaeze\'s Silk Suite, Midnight',
        prompt: 'The satin ribbon lies loosely beside two glasses of chilled hibiscus zobo. Adaeze curls snugly against your side, bare shoulders gleaming in soft lamplight, radiating serene bliss. "Thank you for letting me let go completely," she whispers against your collarbone.',
        choices: [
          {
            label: 'Wrap your arm securely around her: "You trusted me with everything tonight, Adaeze—my absolute privilege to guard your peace and spoil you."',
            style: 'Protective Aftercare',
            effects: { chemistry: 20, trust: 20, eqXp: 22 },
            reply: 'She kisses your jaw tenderly and closes her eyes with a contented sigh. "Always yours."',
            insight: 'Real-World Insight: Honoring the gift of surrender during aftercare turns intense scenes into unbreakable devotion.'
          }
        ]
      }
    ]
  },

  {
    id: 'esinam',
    name: 'Esinam Mensah',
    gender: 'female',
    age: 24,
    origin: 'Accra, Ghana',
    continent: 'Africa',
    flag: '🇬🇭',
    role: 'Gospel-Jazz Choir Soloist & Warm Choreographer',
    archetype: 'The Sweet-Tempered Siren',
    portrait: 'assets/images/esinam.jpg',
    accent: '#10b981',
    tagline: 'Radiant Accra charm, dimpled blushes, and irresistible sweetness when she puts herself happily in your hands.',
    bio: 'Raised on Accra gospel choirs and late-night highlife jazz, Esinam brings infectious laughter and glowing warmth to every rehearsal. Slightly shy when flirting one-on-one, she adores playful rules, sweet teasing, and melting enthusiastically whenever you praise her obedience with a confident smile.',
    stats: { vocals: 91, acting: 80, stagePresence: 86, dance: 90, reliability: 94 },
    fee: 590,
    idealGenres: ['gospel-choir', 'cabaret-romance', 'classic-broadway'],
    personality: {
      traits: ['Bubbly & Sweet', 'Shy Blush', 'Eager to Please', 'Joyfully Devoted'],
      attachment: 'Affectionate & Eager',
      workStyle: 'Bright Team Harmonizer',
      stressTrigger: 'Harsh criticism or sudden emotional coldness'
    },
    dynamics: {
      powerDynamic: 'Submissive (Playful-Shy / Praise & Sweet Obedience)',
      intensityStyle: 'Sweet Teasing, Cozy Rules & Enthusiastic Surrender',
      kinkTags: ['Submissive', 'Praise-Driven', 'Shy-Flirty', 'Cozy Devotion'],
      deeperDesire: 'Esinam gets butterflies instantly when you give her cute, clear little rules—like keeping her eyes on you while blushing or waiting patiently for your kiss—and melts completely when rewarded with affectionate praise.',
      aftercareNeed: 'Tight warm hugs, playful giggles, sweet late-night snacks, and cozy forehead kisses.',
      boundaries: 'Loves warmth, laughter, and affection inside every dynamic—zero harshness or cold distance.',
      compatibilityGuide: 'Unbelievable spark with warm playful teasing, clear affectionate structure, and lots of praise.'
    },
    synergies: {
      chemistryWith: ['imani', 'adaeze', 'graxdre', 'marisol', 'leo'],
      tensionWith: []
    },
    dateScenarios: [
      {
        stage: 0,
        title: 'Emerald Satin & Sweet Nerves',
        location: 'Velvet Jazz Lounge, Accra Night',
        prompt: 'Esinam catches you watching her backstage and hides a dimpled grin behind her satin ribbon cuff, cheeks glowing warm. "Ei! You caught me practicing my bow," she giggles softly, stepping closer with bright, shy eyes. "Don\'t just stand there looking so handsome and bossy… tell me where you want me to sit tonight!"',
        choices: [
          {
            label: 'Smile warmly and pat the velvet seat right next to you: "Right here beside me, Esinam—no hiding that gorgeous smile tonight."',
            style: 'Affectionate Command',
            effects: { chemistry: 18, trust: 17, eqXp: 18 },
            reply: 'She beams and slips right into your side immediately, tucking her hand lightly around your arm. "Yes, boss… mmm, I like when you don\'t leave me guessing."',
            insight: 'Real-World Insight: Playful, warm decisiveness instantly melts shyness into joyful connection.'
          },
          {
            label: 'Praise her choir solo: "Your gospel harmony tonight lifted the whole roof, Esinam—everyone backstage was talking about you!"',
            style: 'Sweet Praise',
            effects: { chemistry: 15, trust: 18, eqXp: 16 },
            reply: 'Her dimples deepen happily. "Aww, stop—you\'re going to make me blush all evening!"',
            insight: 'Real-World Insight: Celebrating joy and talent builds instant emotional comfort.'
          }
        ]
      },
      {
        stage: 1,
        title: 'Sweet Rules & Butterflies',
        location: 'Candlelit Rooftop Corner',
        prompt: 'Esinam swirls her mango spritz shyly, peeking up through long lashes. "Can I admit something a little daring?" she whispers with a sweet laugh. "I love being your good girl—following little playful rules you set for me, letting you guide every kiss, and hearing you tell me how well I did. Is that too cheesy, or do you kinda love it?"',
        choices: [
          {
            label: 'Smile warmly and brush her cheek: "I completely love it, Esinam. First rule: always tell me your boundaries openly—second rule: stay right here while I spoil you."',
            style: 'Sweet Guiding Dom',
            effects: { chemistry: 20, trust: 20, eqXp: 23, revealDynamic: true },
            reply: 'She lets out a happy, breathless little gasp and leans right into your hand. "Best two rules I\'ve ever heard… yes, please!"',
            insight: 'Real-World Insight: Playful, praise-rich submission thrives on affectionate structure and joyful consent.'
          }
        ]
      },
      {
        stage: 2,
        title: 'Midnight Duet & Cuddles',
        location: 'Cozy Velvet Lounge Sofa',
        prompt: 'Curled happily against your shoulder after an evening of sweet teasing, cozy rules, and warm laughter, Esinam kisses your cheek softly. "Tonight felt like pure sunshine and velvet, medaase… can we stay like this a little longer?"',
        choices: [
          {
            label: 'Hold her tight and praise her warmly: "As long as you want, my sweet star—you made tonight pure magic."',
            style: 'Cozy Aftercare',
            effects: { chemistry: 20, trust: 20, eqXp: 22 },
            reply: 'She giggles softly and snuggles even closer. "Good girl duty complete!"',
            insight: 'Real-World Insight: Playful warmth during aftercare leaves affectionate partners glowing for days.'
          }
        ]
      }
    ]
  }
];
