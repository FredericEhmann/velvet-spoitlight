// Velvet & Spotlight — Global Cast Expansion Wave 2 (Argentina, Sweden, Spain, Egypt)

export const GLOBAL_EXPANSION_2 = [
  {
    id: 'valentina',
    name: 'Valentina Reyes',
    gender: 'female',
    age: 28,
    origin: 'Buenos Aires, Argentina',
    continent: 'South America',
    flag: '🇦🇷',
    role: 'Tango Vocalist & Dramatic Lead',
    archetype: 'The Midnight Tango Flame',
    portrait: 'assets/images/valentina.jpg',
    accent: '#e63956',
    tagline: 'Buenos Aires fire in scarlet satin—lives for breathless eye contact, sharp tango tension, and total devotion.',
    bio: 'Raised in San Telmo milongas before electrifying European cabaret stages, Valentina fuses smoky tango phrasing with ferocious dramatic acting. Every glance feels like a dare—and beneath the blaze is a fiercely loyal heart.',
    stats: { vocals: 88, acting: 90, stagePresence: 94, dance: 92, reliability: 83 },
    fee: 760,
    idealGenres: ['cabaret-romance', 'noir-jazz', 'rock-opera'],
    personality: {
      traits: ['Passionate', 'Razor-Direct', 'Fearless', 'Fiercely Devoted'],
      attachment: 'Ardent & All-In',
      workStyle: 'High-Voltage Emotional Precision',
      stressTrigger: 'Lukewarm hesitation or dishonest games'
    },
    dynamics: {
      powerDynamic: 'Switch (Fiery Tango Push-and-Pull)',
      intensityStyle: 'Teasing Edge (Soft Sadist) & Breathless Surrender',
      kinkTags: ['Switch', 'Primal-Tango Tension', 'Teasing Sadist', 'Ardent Aftercare'],
      deeperDesire: 'Valentina experiences intimacy like a midnight Argentine tango—sharp eye contact, teasing control one breath and yielding fiercely into strong hands the next, demanding 100% presence.',
      aftercareNeed: 'Warm embraces, candid laughter, red wine or water, and staying tangled close after the storm.',
      boundaries: 'Zero lukewarm half-truths or disrespect—intensity always stands on fierce mutual consent.',
      compatibilityGuide: 'Sparks instantly with bold nerve, rhythmic presence, and unafraid passion.'
    },
    synergies: {
      chemistryWith: ['rafael', 'mateo', 'camille', 'julian'],
      tensionWith: ['freya']
    },
    dateScenarios: [
      {
        stage: 0,
        title: 'Scarlet Satin & Bandoneon',
        location: 'Candlelit Velvet Cabaret Booth',
        prompt: 'Valentina slides into the ruby banquette, scarlet silk catching the candlelight as her dark eyes lock onto yours with zero hesitation. "In Buenos Aires, you can tell everything about a person in three steps of tango," she murmurs, lips curving into a slow dare. "Tell me, director—when the music gets dangerously close, do you step back, or do you pull me tighter?"',
        choices: [
          {
            label: 'Hold her gaze with bold heat: "Never step back, Valentina—if you bring Buenos Aires fire onto my floor, I\'m pulling you straight in."',
            style: 'Fearless Tension',
            effects: { chemistry: 17, trust: 13, eqXp: 16 },
            reply: 'Her eyes flash with thrilled delight, leaning close enough to warm the air between you. "Dios mío... finally someone with actual pulse in this city. Dance with me."',
            insight: 'Real-World Insight: Passionate personalities respond immediately to calm, grounded boldness rather than nervous hesitation.'
          },
          {
            label: 'Admire her artistry sincerely: "The stillness before your final tango note tonight stopped every breath in the house—unforgettable craft."',
            style: 'Deep Appreciation',
            effects: { chemistry: 13, trust: 16, eqXp: 16 },
            reply: 'Her fiery smirk melts into luminous warmth. "You caught the *silencio* before the drop? Nobody catches that. You just won my whole evening."',
            insight: 'Real-World Insight: Recognizing the exact nuance an artist poured their soul into creates instant emotional trust.'
          },
          {
            label: 'Play it overly cautious: "Let\'s keep things cool and low-key tonight."',
            style: 'Lukewarm',
            effects: { chemistry: -8, trust: -5, eqXp: 6 },
            reply: 'She takes a slow sip of Malbec, amused yet cool. "Low-key is for dentist waiting rooms, darling."',
            insight: 'Real-World Insight: Matching emotional energy—or stating your style with warmth—keeps chemistry honest.'
          }
        ]
      },
      {
        stage: 1,
        title: 'Push, Pull & Surrender',
        location: 'Midnight Rooftop Terrace',
        prompt: 'Valentina steps right into your space beneath the rose-gold terrace lights, candid and electric. "I want no polite masks between us," she whispers fiercely. "Sometimes I want to tease you breathless, pin your focus, hold every bit of the edge. Other nights, I want you to claim the lead so completely my knees go weak. Tell me straight: can you dance both sides of that fire?"',
        choices: [
          {
            label: 'Answer with crisp consent & heat: "Both sides—with crystal-clear limits and total trust. Let\'s set our boundaries right now, then set the night on fire."',
            style: 'Consent-First Switch Spark',
            effects: { chemistry: 19, trust: 18, eqXp: 23, revealDynamic: true },
            reply: 'Her breath catches as she curls her fingers gently into your lapel, beaming wickedly. "Clear limits and fearless fire? You\'re dangerously irresistible."',
            insight: 'Real-World Insight: High-intensity Switch dynamics feel exhilarating and safe when both partners explicitly agree on limits and who leads tonight.'
          },
          {
            label: 'Be playfully decisive: "I love your edge—and tonight, let *me* lead the tango while you surrender to the beat."',
            style: 'Confident Dominant Lead',
            effects: { chemistry: 17, trust: 15, eqXp: 19, revealDynamic: true },
            reply: 'A thrilled shiver crosses her smile. "Bold call... let\'s see if you can hold me there."',
            insight: 'Real-World Insight: Naming the dynamic clearly for tonight removes guesswork and amplifies tension.'
          },
          {
            label: 'Say awkwardly: "That sounds exhausting, can\'t we just watch a movie?"',
            style: 'Dismissive',
            effects: { chemistry: -11, trust: -10, eqXp: 6 },
            reply: 'She steps back gracefully, grabbing her wrap. "Enjoy your movie, darling."',
            insight: 'Real-World Insight: Respecting different romantic temperaments kindly is always better than belittling passion.'
          }
        ]
      },
      {
        stage: 2,
        title: 'Velvet After the Blaze',
        location: 'Valentina\'s Candlelit Salon, 2:30 AM',
        prompt: 'After a dazzling, breathless night of tango push-and-pull, Valentina rests her bare feet beside you on the velvet sofa, hair loose and eyes wonderfully soft. "Come close, mi amor," she murmurs quietly. "No teasing now—just stay right here with me."',
        choices: [
          {
            label: 'Wrap her tightly in your arms: "Nowhere else I want to be. You were pure magic tonight—breathe with me."',
            style: 'Ardent Aftercare',
            effects: { chemistry: 18, trust: 20, eqXp: 22 },
            reply: 'She exhales happily against your chest, kissing your collarbone slowly. "Fire and sanctuary in the same person... I\'m hopelessly yours."',
            insight: 'Real-World Insight: Fiery partners often crave the deepest, quietest tenderness once the high-adrenaline wave settles.'
          },
          {
            label: 'Bring warm water & playfully trace her palm: "Check-in time—how\'s your heart landing, queen?"',
            style: 'Attentive Care',
            effects: { chemistry: 16, trust: 19, eqXp: 21 },
            reply: 'She laughs softly, eyes shining. "Full, dizzy, and ridiculously happy."',
            insight: 'Real-World Insight: Simple hydration and gentle check-ins prevent post-intensity drop.'
          },
          {
            label: 'Get up immediately to organize tomorrow\'s casting emails.',
            style: 'Abrupt',
            effects: { chemistry: -9, trust: -11, eqXp: 5 },
            reply: 'Her warmth cools behind quiet pride. "Go handle your inbox, then."',
            insight: 'Real-World Insight: Protecting post-intimacy stillness preserves emotional closeness.'
          }
        ]
      }
    ]
  },

  {
    id: 'freya',
    name: 'Freya Lindqvist',
    gender: 'female',
    age: 30,
    origin: 'Stockholm, Sweden',
    continent: 'Europe',
    flag: '🇸🇪',
    role: 'Nordic Synth-Noir Producer & Ethereal Soprano',
    archetype: 'The Velvet Ice Queen',
    portrait: 'assets/images/freya.jpg',
    accent: '#7cc6fe',
    tagline: 'Stockholm poise in champagne silk—cool precision on stage, intoxicating control behind closed doors.',
    bio: 'Built an acclaimed electronic-theater collective in Stockholm before bringing her hypnotic synth-noir arrangements to Broadway. Freya speaks softly, misses nothing, and radiates a serene authority that makes crowded rooms fall silent.',
    stats: { vocals: 87, acting: 83, stagePresence: 91, dance: 79, reliability: 93 },
    fee: 790,
    idealGenres: ['scifi-pop', 'noir-jazz', 'cabaret-romance'],
    personality: {
      traits: ['Serene', 'Hyper-Perceptive', 'Exact', 'Secretly Warm'],
      attachment: 'Selective & Deeply Steadfast',
      workStyle: 'Minimalist Nordic Perfection',
      stressTrigger: 'Loud chaos, sloppy preparation, or pushy arrogance'
    },
    dynamics: {
      powerDynamic: 'Dominant (Cool Tactician / Gentle Strictness)',
      intensityStyle: 'Calm Authority, Sensory Anticipation & Earned Praise',
      kinkTags: ['Dominant', 'Cool Tactician', 'Praise & Structure', 'Serene Aftercare'],
      deeperDesire: 'Freya never raises her voice—she loves serene, unmistakable dominance: guiding a partner with quiet commands, exquisite sensory pacing, and melting them completely with soft, rare praise.',
      aftercareNeed: 'Quiet elegance—warm blankets, herbal tea, honest whispers, and unhurried presence.',
      boundaries: 'Values clarity, punctuality, and radical honesty; zero tolerance for mind games.',
      compatibilityGuide: 'Mesmerized by composure, attentiveness, and partners who bloom under calm, poised command.'
    },
    synergies: {
      chemistryWith: ['viktor', 'minjae', 'camille', 'nadia'],
      tensionWith: ['valentina']
    },
    dateScenarios: [
      {
        stage: 0,
        title: 'Champagne Silk & Midnight Snow',
        location: 'Twilight Rooftop Glass Lounge',
        prompt: 'Freya lets her black velvet blazer slip gracefully off one shoulder, ice-blue eyes studying you with serene, devastating curiosity over chilled champagne. "People mistake Nordic calm for coldness," she says softly, voice like warm satin. "In truth, I simply notice everything before I choose. Tell me—do you enjoy being watched that closely?"',
        choices: [
          {
            label: 'Meet her gaze softly: "When it\'s *your* eyes watching me, Freya? Honestly, it makes my pulse race."',
            style: 'Honest & Yielding',
            effects: { chemistry: 17, trust: 14, eqXp: 16 },
            reply: 'A slow, captivating smile touches her lips. "Candor without bluster... oh, you just became far more interesting."',
            insight: 'Real-World Insight: Calm, unforced honesty is magnetic to observant, dominant personalities.'
          },
          {
            label: 'Admire her soundscape craft: "Your synth-noir vocal layering tonight felt like northern lights in a dark theater—pure genius."',
            style: 'Artistic Resonance',
            effects: { chemistry: 13, trust: 17, eqXp: 16 },
            reply: 'Her cool poise warms visibly. "You heard the sub-harmonic shimmer beneath the soprano? Come sit beside me—I want to talk music all night."',
            insight: 'Real-World Insight: Deep intellectual and creative resonance unlocks reserved partners effortlessly.'
          },
          {
            label: 'Try loud bragging about your studio\'s cash flow.',
            style: 'Brash',
            effects: { chemistry: -9, trust: -10, eqXp: 6 },
            reply: 'She blinks once with serene amusement. "Volume rarely impresses in Stockholm. Goodnight."',
            insight: 'Real-World Insight: Quiet confidence speaks louder than boasting.'
          }
        ]
      },
      {
        stage: 1,
        title: 'Quiet Command',
        location: 'Private Velvet Terrace Table',
        prompt: 'Freya leans slightly closer, voice lowered to a mesmerizing hush. "I prefer complete clarity," she murmurs, fingers resting lightly beside yours. "I am dominant—not loud, not chaotic, simply certain. I love setting quiet rules, teasing your patience slowly, guiding every breath, and rewarding your trust with all my warmth. Does stepping into my stillness tempt you?"',
        choices: [
          {
            label: 'Yield with clear consent: "Completely. Tell me your expectations and let\'s map our boundaries—I\'d love to trust your lead."',
            style: 'Consent-First Surrender',
            effects: { chemistry: 19, trust: 19, eqXp: 23, revealDynamic: true },
            reply: 'Her ice-blue eyes shine with unmistakable heat as she gently lifts your chin. "So poised, so clear, and so willing... you are going to love how well I guide you."',
            insight: 'Real-World Insight: Soft/serene dominance proves power exchange doesn\'t need shouting—quiet certainty and explicit consent can be electrifying.'
          },
          {
            label: 'Suggest curious pacing: "I\'m deeply intrigued by your calm command—let\'s explore slowly and check in as we go."',
            style: 'Thoughtful & Paced',
            effects: { chemistry: 15, trust: 18, eqXp: 20, revealDynamic: true },
            reply: 'She smiles warmly, lacing her fingers neatly with yours. "Patience is an art form. Step by step, darling."',
            insight: 'Real-World Insight: Moving at the speed of genuine trust makes new dynamics deeply rewarding.'
          },
          {
            label: 'Laugh it off awkwardly and change the subject.',
            style: 'Avoidant',
            effects: { chemistry: -8, trust: -7, eqXp: 6 },
            reply: 'She sets her flute down cleanly. "No harm done—clarity saves us both guesswork."',
            insight: 'Real-World Insight: Even when declining, clear kind communication preserves mutual respect.'
          }
        ]
      },
      {
        stage: 2,
        title: 'Northern Warmth',
        location: 'Freya\'s Minimalist Candlelit Loft',
        prompt: 'After an unforgettable evening of serene command and slow-burn anticipation, Freya wraps a soft wool throw around you both and pours steaming elderflower tea, resting her forehead gently against yours. "Tell me quietly—how are you feeling right now, sweetheart?"',
        choices: [
          {
            label: 'Whisper warmly: "Completely calm, breathless, and totally adored. Your warmth underneath the cool poise is magic."',
            style: 'Tender Aftercare',
            effects: { chemistry: 18, trust: 20, eqXp: 22 },
            reply: 'She kisses your temple softly, smiling with radiant tenderness. "Only for the one who trusted me completely."',
            insight: 'Real-World Insight: Quiet aftercare aligns naturally with serene dynamics—restoring calm while deepening attachment.'
          },
          {
            label: 'Ask gently how she is feeling after holding the space all evening.',
            style: 'Mutual Care',
            effects: { chemistry: 16, trust: 20, eqXp: 24 },
            reply: 'She looks genuinely moved, curling closer into your arms. "Steadier and happier than I\'ve felt all year. Thank you for asking."',
            insight: 'Real-World Insight: Caring for the partner who led the evening cements deep emotional equality.'
          },
          {
            label: 'Rush out the door citing an early morning meeting.',
            style: 'Abrupt',
            effects: { chemistry: -8, trust: -10, eqXp: 5 },
            reply: 'She hands you your coat with polite Nordic distance. "Sleep well."',
            insight: 'Real-World Insight: Always leave space for a soft landing after intimacy.'
          }
        ]
      }
    ]
  },

  {
    id: 'mateo',
    name: 'Mateo Castellano',
    gender: 'male',
    age: 32,
    origin: 'Madrid, Spain',
    continent: 'Europe',
    flag: '🇪🇸',
    role: 'Flamenco-Fusion Tenor, Guitarist & Choreographer',
    archetype: 'The Velvet Matador',
    portrait: 'assets/images/mateo.jpg',
    accent: '#d63031',
    tagline: 'Madrid heat in burgundy silk—devoted, smoldering, and turns every glance into high theater.',
    bio: 'Trained in Madrid flamenco tablas before blending Spanish guitar fire with grand theatrical choreography. Mateo is fiercely romantic, protective, and brings hypnotic intensity to every stage he touches.',
    stats: { vocals: 85, acting: 84, stagePresence: 92, dance: 91, reliability: 84 },
    fee: 730,
    idealGenres: ['cabaret-romance', 'classic-broadway', 'noir-jazz'],
    personality: {
      traits: ['Smoldering', 'Devoted', 'Protective', 'Dramatic Humor'],
      attachment: 'Fiercely Romantic',
      workStyle: 'Passionate Rhythmic Precision',
      stressTrigger: 'Cowardly disrespect or soulless choreography'
    },
    dynamics: {
      powerDynamic: 'Dominant (Passionate Sensual / Worship & Edge)',
      intensityStyle: 'Slow-Burn Worship, Protective Grip & Fiery Anticipation',
      kinkTags: ['Sensual Dominant', 'Protective', 'Worship & Praise', 'Fiery Romance'],
      deeperDesire: 'Mateo loves taking passionate, unhurried charge—orchestrating candlelight, teasing anticipation, holding his partner close with protective certainty, and praising them until they glow.',
      aftercareNeed: 'Lingering kisses, soft Spanish guitar, warm laughter, and knowing his devotion is felt.',
      boundaries: 'Treats respect and consent as sacred honor—never pushes past a partner\'s genuine yes.',
      compatibilityGuide: 'Magnetic with warmth, courage, and partners who adore passionate romantic dominance.'
    },
    synergies: {
      chemistryWith: ['valentina', 'elena', 'priya', 'damien'],
      tensionWith: ['julian']
    },
    dateScenarios: [
      {
        stage: 0,
        title: 'Burgundy Silk & Midnight Guitar',
        location: 'Candlelit Velvet Theater Lounge',
        prompt: 'Mateo leans forward in burgundy silk, warm dark eyes holding yours with smoldering Spanish charm over Rioja wine. "In Madrid, we never rush dinner—and we never rush desire," he murmurs with a slow half-smile. "You\'ve been running this whole studio with incredible grace. Tell me, cariño—who takes care of *you* after midnight?"',
        choices: [
          {
            label: 'Smile softly and lean in: "Nobody—until you just offered, Mateo. Show me how Madrid does after-midnight."',
            style: 'Warm Invitation',
            effects: { chemistry: 17, trust: 14, eqXp: 16 },
            reply: 'His dark eyes ignite with delighted warmth as he raises his glass to yours. "Con mucho gusto, cariño. Tonight you don\'t lift a finger."',
            insight: 'Real-World Insight: Warmly welcoming generous romantic energy lets passionate dominants shine.'
          },
          {
            label: 'Praise his flamenco-fusion staging: "That footwork cadence during the ballad nearly brought the balcony down—pure genius."',
            style: 'Craft Admiration',
            effects: { chemistry: 13, trust: 16, eqXp: 16 },
            reply: 'He laughs warmly, clearly touched. "You felt the *duende*—the soul behind the steps! Now I definitely owe you a private serenade."',
            insight: 'Real-World Insight: Appreciating the heart behind someone\'s art creates deep trust.'
          },
          {
            label: 'Brush it off stiffly: "I don\'t need taking care of, I\'m fine."',
            style: 'Guarded',
            effects: { chemistry: -6, trust: -4, eqXp: 6 },
            reply: 'He nods graciously, stepping back with polite warmth. "Independent spirit—I respect that. Let\'s toast to the show then."',
            insight: 'Real-World Insight: Letting someone treat you occasionally isn\'t losing independence—it invites reciprocity.'
          }
        ]
      },
      {
        stage: 1,
        title: 'Duende & Devotion',
        location: 'Midnight Rooftop Terrace',
        prompt: 'Mateo slips his velvet coat warmly around your shoulders, speaking low and utterly sincere. "I won\'t pretend to be cool or detached," he says, gaze intense. "When I want someone, I love taking the lead completely—teasing you slowly, holding you close with protective fire, worshiping every reaction with total consent. Does surrendering to that kind of devotion make your pulse jump?"',
        choices: [
          {
            label: 'Answer openly: "Makes my heart race. Let\'s share our boundaries clearly—and then I want to feel every bit of your fire."',
            style: 'Consent-First Romance',
            effects: { chemistry: 19, trust: 18, eqXp: 22, revealDynamic: true },
            reply: 'He kisses the back of your hand slowly, eyes gleaming with pure devotion. "Honor, clarity, and fire—everything I dream of."',
            insight: 'Real-World Insight: Romantic dominance paired with explicit consent makes partners feel simultaneously thrilled and deeply cherished.'
          },
          {
            label: 'Tease playfully: "It does—so long as you know I might tease you right back before I surrender."',
            style: 'Playful Spark',
            effects: { chemistry: 16, trust: 15, eqXp: 18, revealDynamic: true },
            reply: 'A low, delighted laugh escapes him. "A little fire before surrender? Even better, cariño."',
            insight: 'Real-World Insight: Playful banter adds delicious anticipation to romantic dynamics.'
          },
          {
            label: 'Call it overly dramatic.',
            style: 'Cold',
            effects: { chemistry: -10, trust: -10, eqXp: 6 },
            reply: 'His smile fades into quiet dignity. "Passion isn\'t drama—it\'s living fully."',
            insight: 'Real-World Insight: Never mock someone\'s romantic earnestness.'
          }
        ]
      },
      {
        stage: 2,
        title: 'Velvet Dawn in Madrid Style',
        location: 'Mateo\'s Warm Candlelit Balcony',
        prompt: 'After a breathtaking, devoted evening together, Mateo holds you close beneath a soft blanket, humming a low Spanish lullaby against your hair. "Tell me how you feel right now, cariño," he whispers tenderly.',
        choices: [
          {
            label: 'Nestle closer: "Completely spoiled, safe, and dizzy—I never want tonight to end."',
            style: 'Tender Aftercare',
            effects: { chemistry: 18, trust: 19, eqXp: 21 },
            reply: 'He kisses your forehead softly, smiling with deep joy. "Then we stay right here till sunrise."',
            insight: 'Real-World Insight: Expressing how cared-for you feel rewards attentive partners deeply.'
          },
          {
            label: 'Smile softly: "Incredible—and thank you for being so attentive all night. How\'s your heart?"',
            style: 'Reciprocal Love',
            effects: { chemistry: 17, trust: 20, eqXp: 23 },
            reply: '"Full to overflowing, mi vida. You make everything luminous."',
            insight: 'Real-World Insight: Mutual check-ins turn fiery romance into lifelong security.'
          },
          {
            label: 'Start listing casting schedules immediately.',
            style: 'Distracted',
            effects: { chemistry: -8, trust: -9, eqXp: 5 },
            reply: 'He sighs softly with a gentle smile. "Work can wait ten minutes, no?"',
            insight: 'Real-World Insight: Protect intimate decompression from work chatter.'
          }
        ]
      }
    ]
  },

  {
    id: 'zayn',
    name: 'Zayn Haddad',
    gender: 'male',
    age: 29,
    origin: 'Cairo, Egypt',
    continent: 'Africa',
    flag: '🇪🇬',
    role: 'Oud-Jazz Virtuoso, Smooth Baritone & Producer',
    archetype: 'The Cairo Velvet Prince',
    portrait: 'assets/images/zayn.jpg',
    accent: '#e8a838',
    tagline: 'Cairo midnight glamour—hypnotic oud melodies, magnetic amber eyes, and effortless luxury.',
    bio: 'Grew up performing late-night rooftop jazz along the Nile before fusing Arabic oud melodies with modern theatrical scores. Zayn has an encyclopedic ear for atmosphere, effortless charm, and a deeply generous heart.',
    stats: { vocals: 85, acting: 82, stagePresence: 91, dance: 77, reliability: 89 },
    fee: 740,
    idealGenres: ['noir-jazz', 'cabaret-romance', 'classic-broadway'],
    personality: {
      traits: ['Magnetic', 'Generous', 'Velvet-Smooth', 'Deeply Observant'],
      attachment: 'Warm & Attentive',
      workStyle: 'Sensory Atmosphere & Musical Mastery',
      stressTrigger: 'Tacky rushing or disrespectful hospitality'
    },
    dynamics: {
      powerDynamic: 'Switch (Sensual Dominant / Devotional Romantic)',
      intensityStyle: 'Opulent Sensory Tension, Worship & Sweet Surrender',
      kinkTags: ['Switch', 'Sensual Dominant', 'Sensory / Atmosphere', 'Devotional'],
      deeperDesire: 'Zayn treats romance like a gilded Cairo midnight—sometimes orchestrating slow-burn sensual dominance with candlelight and hypnotic focus, other times melting completely when a partner takes bold affectionate charge.',
      aftercareNeed: 'Spiced mint tea, lingering warm touch, laughter, and genuine emotional candor.',
      boundaries: 'Values grace, mutual generosity, and crystal-clear enthusiastic consent.',
      compatibilityGuide: 'Irresistible with warmth, curiosity, and partners who savor luxury atmosphere and real depth.'
    },
    synergies: {
      chemistryWith: ['nadia', 'amara', 'elena', 'priya'],
      tensionWith: []
    },
    dateScenarios: [
      {
        stage: 0,
        title: 'Amber Lanterns & Nile Jazz',
        location: 'Midnight Rooftop Lounge',
        prompt: 'Zayn lounges effortlessly in obsidian satin beneath warm amber lanterns, amber-brown eyes sparkling as he pours fragrant cardamom-infused espresso. "In Cairo, the night doesn\'t even truly begin until midnight," he says smoothly, voice a rich velvet baritone. "You built a room with real soul here—tell me, what keeps your own heart beating fast?"',
        choices: [
          {
            label: 'Smile with warm intrigue: "Great music, electric atmosphere—and sitting across from someone whose eyes don\'t miss a single detail."',
            style: 'Magnetic Tension',
            effects: { chemistry: 17, trust: 14, eqXp: 16 },
            reply: 'A slow, dazzling smile breaks across his sculpted face. "Careful, habibi—say things like that under lantern light and I\'ll never want to end the night."',
            insight: 'Real-World Insight: Matching sensory, atmospheric charm with playful warmth sparks instant chemistry.'
          },
          {
            label: 'Celebrate his oud-jazz fusion: "Blending Arabic oud improvisation into noir jazz gave our lounge chills—I want a whole musical built on that sound."',
            style: 'Creative Vision',
            effects: { chemistry: 13, trust: 17, eqXp: 17 },
            reply: 'His eyes light up with genuine excitement. "You heard the *maqam* tension right inside the jazz chords! We are going to create something historic."',
            insight: 'Real-World Insight: Honoring an artist\'s musical heritage builds instant deep respect.'
          },
          {
            label: 'Say dismissively: "Mostly just profit margins and fast turnarounds."',
            style: 'Transactional',
            effects: { chemistry: -8, trust: -7, eqXp: 6 },
            reply: 'He laughs politely, leaning back. "Ah—spreadsheet romance. Charming."',
            insight: 'Real-World Insight: Lead with humanity on a date, not balance sheets.'
          }
        ]
      },
      {
        stage: 1,
        title: 'Lantern Light & Candor',
        location: 'Private Velvet Banquette',
        prompt: 'Zayn leans in close enough to catch warm oud wood and cedar cologne, smiling with disarming candor. "I love crafting unforgettable tension," he murmurs softly. "Some nights I want to take unhurried sensual charge—spoiling you, guiding every second until you\'re breathless. Other nights, if you claim the lead with confidence, I\'ll melt right into your hands. Which side of me tempts you first?"',
        choices: [
          {
            label: 'Embrace the Switch magic: "Both sides—let\'s agree on our boundaries, let you spoil me tonight, and watch me flip the script next week."',
            style: 'Consent-First Switch',
            effects: { chemistry: 19, trust: 18, eqXp: 23, revealDynamic: true },
            reply: 'His warm laugh rumbles softly as he lifts your fingers to his lips. "Clear boundaries and a delicious promise for next week? You are pure perfection."',
            insight: 'Real-World Insight: Playful Switch agreements keep anticipation glowing week after week.'
          },
          {
            label: 'Choose with warm poise: "Start by taking sensual charge tonight, Zayn—I love how attentive you are."',
            style: 'Warm Surrender',
            effects: { chemistry: 17, trust: 16, eqXp: 19, revealDynamic: true },
            reply: 'His amber eyes glow with delighted focus. "Consider yourself completely taken care of."',
            insight: 'Real-World Insight: Expressing clear desire makes partners feel deeply confident and appreciated.'
          },
          {
            label: 'Brush it off awkwardly.',
            style: 'Guarded',
            effects: { chemistry: -8, trust: -6, eqXp: 6 },
            reply: 'He smiles gracefully and eases back. "No rush at all—we have all the time in the world."',
            insight: 'Real-World Insight: Honest pacing builds far more trust than awkward deflection.'
          }
        ]
      },
      {
        stage: 2,
        title: 'Mint Tea Before Sunrise',
        location: 'Zayn\'s Skyline Terrace, 2:45 AM',
        prompt: 'Fresh mint tea steams gently on the dark marble table as the city skyline hushes. Zayn tucks an arm warmly around you, smiling with soft, unguarded affection. "Still glowing, habibi? Tell me what you need right now."',
        choices: [
          {
            label: 'Lean against him happily: "Right here—warm tea, your voice, and zero rush. Tonight was unforgettable."',
            style: 'Warm Aftercare',
            effects: { chemistry: 18, trust: 19, eqXp: 21 },
            reply: 'He kisses your cheek lingeringly, holding you close. "Best night under any skyline."',
            insight: 'Real-World Insight: Simple sensory comfort and presence create lasting afterglow.'
          },
          {
            label: 'Smile softly: "Glowing—and thank you for making every detail feel so thoughtful and safe."',
            style: 'Deep Gratitude',
            effects: { chemistry: 17, trust: 20, eqXp: 22 },
            reply: 'His warm grin widens with unmistakable pride and affection. "You deserve nothing less."',
            insight: 'Real-World Insight: Recognizing thoughtfulness encourages even deeper care.'
          },
          {
            label: 'Start checking your phone right away.',
            style: 'Distracted',
            effects: { chemistry: -7, trust: -9, eqXp: 5 },
            reply: 'He smiles politely and sips his tea quietly. "Duty calls, I suppose."',
            insight: 'Real-World Insight: Staying unplugged for ten extra minutes preserves the magic.'
          }
        ]
      }
    ]
  }
];
