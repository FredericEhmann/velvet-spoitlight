// Velvet & Spotlight — International Cast Expansion (Africa, South America, South Asia, East Asia, Oceania, Eastern Europe)

export const INTERNATIONAL_CHARACTERS = [
  {
    id: 'amara',
    name: 'Amara Okafor',
    gender: 'female',
    age: 28,
    origin: 'Lagos, Nigeria',
    continent: 'Africa',
    flag: '🇳🇬',
    role: 'Afro-Soul Powerhouse & Percussionist',
    archetype: 'The Radiant Empress',
    portrait: 'assets/images/amara.jpg',
    accent: '#f0a830',
    tagline: 'Lagos warmth and thunderous soul—commands every beat and expects you to bring your whole heart.',
    bio: 'Cut her teeth headlining packed live-band jazz clubs on Victoria Island before crossing the Atlantic to fuse Afro-soul rhythms with modern Broadway theater. Amara is luminous, razor-sharp, and allergic to lukewarm effort—both on stage and in love.',
    stats: { vocals: 92, acting: 78, stagePresence: 93, dance: 88, reliability: 86 },
    fee: 760,
    idealGenres: ['cabaret-romance', 'classic-broadway', 'rock-opera'],
    personality: {
      traits: ['Radiant', 'Commanding', 'Witty', 'Fiercely Proud of Craft'],
      attachment: 'Warm & High-Standard',
      workStyle: 'Rhythmic Live-Band Excellence',
      stressTrigger: 'Condescending exoticism or lazy preparation'
    },
    dynamics: {
      powerDynamic: 'Dominant (Warm Empress / Playful Tease)',
      intensityStyle: 'Rhythmic Anticipation, Praise & Confident Command',
      kinkTags: ['Dominant', 'Worship & Devotion', 'Playful Sadist / Tease', 'Warm Aftercare'],
      deeperDesire: 'Amara loves orchestrating intensity like a slow percussion groove—taking warm, unmistakable command, teasing her partner until their pulse races, and showering genuine devotion with deep protective warmth.',
      aftercareNeed: 'Unhurried laughter, warm touch, good food, and knowing her partner truly sees her brilliance.',
      boundaries: 'Zero stereotyping, zero half-truths. Demands enthusiastic consent and deep mutual respect.',
      compatibilityGuide: 'Sparks fiercely with partners who bring real confidence, rhythm, and either poised surrender or playful heat.'
    },
    synergies: {
      chemistryWith: ['marcus', 'rafael', 'elena', 'talia'],
      tensionWith: ['viktor']
    },
    dateScenarios: [
      {
        stage: 0,
        title: 'Gold & Percussion at Midnight',
        location: 'Candlelit Velvet Rooftop',
        prompt: 'Amara laughs richly as warm string lights catch the gold cuffs in her braids. "In Lagos, if your voice doesn\'t make the whole street stop walking, you go back to rehearsal," she says, eyes dancing over her cocktail. "Tell me, director—when someone takes over your whole room like I do, do you get intimidated, or do you lean closer?"',
        choices: [
          {
            label: 'Lean in with warm admiration: "Intimidated? Not a chance—watching you command a room makes me want to hand you the reins."',
            style: 'Devoted & Confident',
            effects: { chemistry: 16, trust: 13, eqXp: 16 },
            reply: 'Her radiant smile turns wickedly pleased. "Oh, *now* we\'re talking! Someone with real nerve—let\'s see how well you keep up with my rhythm."',
            insight: 'Real-World Insight: Confident dominant women are drawn to partners who celebrate their presence openly rather than trying to shrink it.'
          },
          {
            label: 'Celebrate her craft specifically: "Your rhythmic phrasing tonight fused Afro-soul into theater like nothing I\'ve heard—I want the whole city hearing that."',
            style: 'Genuine Respect',
            effects: { chemistry: 12, trust: 16, eqXp: 16 },
            reply: 'Her eyes soften with real warmth. "You actually listened to the percussion pocket, not just the high notes. That means everything to me."',
            insight: 'Real-World Insight: Appreciating an artist\'s real cultural craft—not surface clichés—builds immediate, lasting respect.'
          },
          {
            label: 'Say clumsily: "Well, I\'m the boss here, so nobody takes over my room."',
            style: 'Fragile Ego',
            effects: { chemistry: -10, trust: -10, eqXp: 6 },
            reply: 'Amara laughs coolly and picks up her purse. "Small egos bore me faster than flat notes. Goodnight, darling."',
            insight: 'Real-World Insight: Insecure territoriality kills chemistry instantly.'
          }
        ]
      },
      {
        stage: 1,
        title: 'The Empress\'s Cadence',
        location: 'Private Velvet Booth, Late Night',
        prompt: 'Amara rests her chin lightly on her hand, warm brown eyes intense and disarmingly candid. "I don\'t do timid romance," she murmurs smoothly. "I like setting the pace—teasing you slowly until you\'re breathless, holding the lead, watching you melt when you earn my praise. Tell me honestly: does surrendering to my rhythm thrill you?"',
        choices: [
          {
            label: 'Answer warmly and clearly: "Completely. Let\'s talk through our green lights and limits so I can let go into your rhythm with total trust."',
            style: 'Consent-First Surrender',
            effects: { chemistry: 18, trust: 18, eqXp: 22, revealDynamic: true },
            reply: 'She reaches across to trace your jaw gently, smiling like sunlit gold. "Honest, brave, and smart about boundaries. You\'re going to be *very* well taken care of."',
            insight: 'Real-World Insight: Clear consent transforms warm dominance into an unforgettable sanctuary of trust and play.'
          },
          {
            label: 'Offer playful switch energy: "It thrills me—though fair warning, I love trading the beat back and forth sometimes too."',
            style: 'Playful Switch',
            effects: { chemistry: 15, trust: 15, eqXp: 18, revealDynamic: true },
            reply: 'She lets out a delighted laugh. "Oh, a duet instead of a solo? Let\'s test our timing, darling."',
            insight: 'Real-World Insight: Naming your own desires early creates joyful, creative chemistry.'
          },
          {
            label: 'Act uncomfortable and brush past the question.',
            style: 'Avoidant',
            effects: { chemistry: -8, trust: -6, eqXp: 6 },
            reply: 'She leans back gracefully. "No pressure—honesty just saves us both time."',
            insight: 'Real-World Insight: Direct kindness ("I prefer an egalitarian dynamic") always lands better than awkward dodging.'
          }
        ]
      },
      {
        stage: 2,
        title: 'Warmth After the Storm',
        location: 'Amara\'s Sunlit-Style Music Loft, 2 AM',
        prompt: 'After a breathless evening where her warm command and playful teasing left your heart pounding, Amara wraps a soft woven throw around your shoulders and hands you spiced hibiscus tea. "Come here, sweetheart," she murmurs tenderly. "No performance now—tell me how you\'re feeling."',
        choices: [
          {
            label: 'Melt into her warmth: "Safe, adored, and completely dizzy. Thank you for holding the whole night so beautifully."',
            style: 'Heartfelt Aftercare',
            effects: { chemistry: 18, trust: 19, eqXp: 22 },
            reply: 'She kisses your forehead slowly, smiling against your hair. "Always. Anyone who trusts me like that gets my fiercest care."',
            insight: 'Real-World Insight: Warm, tactile aftercare reinforces safety and deepens devotion after intense connection.'
          },
          {
            label: 'Check in on her too: "Incredible—and how are *you* landing after carrying the energy tonight?"',
            style: 'Reciprocal Care',
            effects: { chemistry: 16, trust: 20, eqXp: 24 },
            reply: 'Her eyes shine with genuine affection. "You always remember to take care of the queen too. Stay right here with me."',
            insight: 'Real-World Insight: Checking in on a dominant partner\'s emotional bandwidth builds extraordinary mutual love.'
          },
          {
            label: 'Jump straight up to check tomorrow\'s schedule.',
            style: 'Detached',
            effects: { chemistry: -8, trust: -10, eqXp: 5 },
            reply: 'She sets her mug down quietly. "All right, workaholic. Text me when you remember how to breathe."',
            insight: 'Real-World Insight: Savoring the quiet landing protects emotional closeness.'
          }
        ]
      }
    ]
  },

  {
    id: 'rafael',
    name: 'Rafael Silva',
    gender: 'male',
    age: 30,
    origin: 'Rio de Janeiro, Brazil',
    continent: 'South America',
    flag: '🇧🇷',
    role: 'Bossa-Jazz Crooner & Capoeira Dancer',
    archetype: 'The Midnight Carnival Flame',
    portrait: 'assets/images/rafael.jpg',
    accent: '#2ecc71',
    tagline: 'Rio heat, effortless grace, and a smile that turns every quiet hallway into a slow dance.',
    bio: 'Grew up playing acoustic bossa nova in Lapa clubs and training capoeira on sunlit beaches before touring South America and Europe as a magnetic theatrical dancer. Rafael lives through touch, music, and unhurried presence.',
    stats: { vocals: 83, acting: 76, stagePresence: 90, dance: 93, reliability: 79 },
    fee: 640,
    idealGenres: ['cabaret-romance', 'scifi-pop', 'noir-jazz'],
    personality: {
      traits: ['Sensual', 'Joyful', 'Passionate', 'Deeply Present'],
      attachment: 'Affectionate & Expressive',
      workStyle: 'Fluid Physical Improvisation',
      stressTrigger: 'Cold, robotic micromanagement or joyless rooms'
    },
    dynamics: {
      powerDynamic: 'Switch (Primal-Sensual / Devotional Sub)',
      intensityStyle: 'Close Physical Heat, Rhythm & Tender Surrender',
      kinkTags: ['Switch', 'Primal-Romantic', 'Sensory / Touch', 'Devotional'],
      deeperDesire: 'Rafael thrives on full-hearted physical chemistry—sometimes pulling you close with playful primal heat, other times melting completely into your hands when you take the lead with confidence.',
      aftercareNeed: 'Lingering skin-to-skin warmth, soft acoustic music, and unhurried conversation.',
      boundaries: 'Zero cold mind games—believes passion should always feel joyful, consensual, and alive.',
      compatibilityGuide: 'Electric with warmth, playfulness, and partners who aren\'t afraid to dance close.'
    },
    synergies: {
      chemistryWith: ['amara', 'priya', 'damien', 'marcus'],
      tensionWith: ['nadia']
    },
    dateScenarios: [
      {
        stage: 0,
        title: 'Bossa Nova on the Terrace',
        location: 'Candlelit Rooftop Lounge',
        prompt: 'Rafael leans against the glass railing with his emerald silk collar open to the night breeze, grinning warmly as he hands you a passionfruit caipirinha. "You work way too hard, meu bem," he teases softly. "In Rio we have a rule: if you forget how to feel the music in your chest, what\'s the point of the spotlight? Come dance one slow song with me?"',
        choices: [
          {
            label: 'Step straight into his arms: "Show me Rio\'s rhythm, Rafael—I promise I\'m a fast learner."',
            style: 'Warm & Sensual',
            effects: { chemistry: 16, trust: 13, eqXp: 16 },
            reply: 'His warm laugh rumbles softly as his hand settles cleanly at your waist. "Oh, you\'re already a natural—stay right here."',
            insight: 'Real-World Insight: Embracing playfulness and physical presence lowers stress and sparks instant chemistry.'
          },
          {
            label: 'Take the lead playfully: "Only if I get to lead this first verse—let\'s see if a capoeira dancer knows how to follow."',
            style: 'Playful Dominant Spark',
            effects: { chemistry: 17, trust: 12, eqXp: 16 },
            reply: 'His dark eyes widen with thrilled delight. "Mmm, bold! Lead me anywhere you want, meu bem."',
            insight: 'Real-World Insight: Playful role-reversal tests chemistry immediately with Switch personalities.'
          },
          {
            label: 'Decline stiffly: "I don\'t mix drinks and dancing during a work week."',
            style: 'Rigid',
            effects: { chemistry: -7, trust: -4, eqXp: 6 },
            reply: 'He smiles easily, stepping back respectfully. "All right, boss—coffee next time then."',
            insight: 'Real-World Insight: Setting boundaries is always fine—adding warmth ("I\'m wiped tonight, raincheck this Friday?") keeps the spark alive.'
          }
        ]
      },
      {
        stage: 1,
        title: 'Heat & Rhythm',
        location: 'Private Velvet Banquette, Midnight',
        prompt: 'Rafael traces the edge of your wrist gently, voice dropping into a warm husky cadence. "I love honesty between two people," he says candidly. "Sometimes I want to pull you close, breathless and primal, leading every heartbeat. Other nights, I want you to push me back into the velvet and tell me exactly what you want from me. Do you like trading fire like that?"',
        choices: [
          {
            label: 'Match his candor: "Trading who holds the fire—with total trust and clear check-ins—sounds intoxicating."',
            style: 'Passionate Switch Alignment',
            effects: { chemistry: 18, trust: 17, eqXp: 21, revealDynamic: true },
            reply: 'He lifts your fingers to his lips with dazzling warmth. "Then we\'re going to make some serious music together."',
            insight: 'Real-World Insight: Mutually enthusiastic Switch dynamics combine the excitement of pursuit with the relief of surrender.'
          },
          {
            label: 'State your preference warmly: "I love your heat—and honestly I love taking charge when you melt like that."',
            style: 'Clear & Enthusiastic',
            effects: { chemistry: 16, trust: 16, eqXp: 19, revealDynamic: true },
            reply: 'A slow, thrilled flush warms his neck. "Say that again like you mean it and I\'m completely yours."',
            insight: 'Real-World Insight: Clear preference communication makes partners feel desired rather than left guessing.'
          },
          {
            label: 'Tease skeptically: "Sounds like you can\'t make up your mind."',
            style: 'Dismissive',
            effects: { chemistry: -10, trust: -11, eqXp: 6 },
            reply: 'His smile dims a little. "Knowing both sides of passion isn\'t confusion—it\'s freedom."',
            insight: 'Real-World Insight: Being a Switch isn\'t indecision; it\'s versatility and responsiveness.'
          }
        ]
      },
      {
        stage: 2,
        title: 'Quiet Guitar at 3 AM',
        location: 'Rafael\'s Candlelit Balcony',
        prompt: 'After an electric, breathless night together, Rafael strums soft bossa chords unplugged beside you, smiling gently. "Hey... your heart still racing, or are we floating?" he whispers warmly.',
        choices: [
          {
            label: 'Rest against his shoulder: "Floating—keep playing softly and stay right here."',
            style: 'Tender Aftercare',
            effects: { chemistry: 18, trust: 19, eqXp: 20 },
            reply: 'He sets the guitar down just to wrap both arms around you. "Nowhere else in the world I\'d rather be."',
            insight: 'Real-World Insight: Unhurried post-intimacy closeness anchors passionate bonds into lasting trust.'
          },
          {
            label: 'Laugh softly: "Half floating, half plotting our next rooftop encore."',
            style: 'Joyful Romance',
            effects: { chemistry: 16, trust: 16, eqXp: 17 },
            reply: 'He laughs warmly, kissing your temple. "Always ready for an encore with you."',
            insight: 'Real-World Insight: Blending tenderness with shared anticipation keeps passion fresh.'
          },
          {
            label: 'Grab your coat right away without lingering.',
            style: 'Rushed',
            effects: { chemistry: -7, trust: -9, eqXp: 5 },
            reply: 'He walks you to the door politely, warmth muted. "Get home safe, okay?"',
            insight: 'Real-World Insight: Never rush past aftercare with affectionate partners.'
          }
        ]
      }
    ]
  },

  {
    id: 'priya',
    name: 'Priya Sharma',
    gender: 'female',
    age: 27,
    origin: 'Mumbai, India',
    continent: 'South Asia',
    flag: '🇮🇳',
    role: 'Playback Vocalist & Fusion Choreographer',
    archetype: 'The Golden Filigree Star',
    portrait: 'assets/images/priya.jpg',
    accent: '#e84393',
    tagline: 'Classical Mumbai brilliance meets daring modern stagecraft—luminous, expressive, and fiercely ambitious.',
    bio: 'Trained from age six in Hindustani classical vocals and Mumbai film choreography before moving abroad to headline international musicals. Priya dazzles every audition room while privately balancing huge family expectations and a craving to choose her own story.',
    stats: { vocals: 90, acting: 84, stagePresence: 91, dance: 92, reliability: 85 },
    fee: 740,
    idealGenres: ['classic-broadway', 'cabaret-romance', 'scifi-pop'],
    personality: {
      traits: ['Expressive', 'Ambitious', 'Warmly Intuitive', 'Carries High Expectations'],
      attachment: 'Devoted & Romantic',
      workStyle: 'Graceful Precision & Emotional Story',
      stressTrigger: 'Feeling boxed into a tiny stereotype or taken for granted'
    },
    dynamics: {
      powerDynamic: 'Submissive (Devotional / Guided Romance)',
      intensityStyle: 'Sensory Romance, Praise & Tender Authority',
      kinkTags: ['Submissive', 'Praise-Driven', 'Sensory / Silk & Fragrance', 'Devotional'],
      deeperDesire: 'Priya spends every waking hour exceeding everyone else\'s expectations. With a deeply trustworthy partner, she aches to surrender to calm, protective authority—melts under poetic praise, sensory attention, and being completely cherished.',
      aftercareNeed: 'Warm chai or gentle conversation, soft praise, and feeling completely chosen.',
      boundaries: 'Never tolerates disrespect toward her heritage or career independence—her submission is a gift, never compliance.',
      compatibilityGuide: 'Blooms under attentive leadership, genuine admiration, and rich romantic presence.'
    },
    synergies: {
      chemistryWith: ['rafael', 'minjae', 'damien', 'leo'],
      tensionWith: []
    },
    dateScenarios: [
      {
        stage: 0,
        title: 'Cardamom & Chandelier Gold',
        location: 'Luxury Rooftop Cocktail Terrace',
        prompt: 'Priya\'s antique-gold jhumkas catch the candlelight as she looks out over the glittering skyline. "Everyone back in Mumbai thinks theater here is effortless glamour," she laughs softly, kohl-lined eyes bright and sharp. "You\'ve actually seen how much sweat goes into one three-minute dance break. Tell me—what made you look twice at me?"',
        choices: [
          {
            label: 'Praise her artistry deeply: "Your storytelling in movement—every turn of your wrists carried a whole love story before you even sang."',
            style: 'Attentive Praise',
            effects: { chemistry: 15, trust: 16, eqXp: 17 },
            reply: 'Her eyes glow with unmistakable delight, a soft flush warming her cheeks. "You noticed the mudras and phrasing... nobody ever notices the subtleties. You\'re dangerously perceptive."',
            insight: 'Real-World Insight: Specific cultural and artistic appreciation tells a partner they are truly seen, not merely admired from afar.'
          },
          {
            label: 'Speak with warm, steady confidence: "Your fire, Priya. And tonight, I want you off the clock—let me take care of the whole evening."',
            style: 'Protective Confidence',
            effects: { chemistry: 16, trust: 13, eqXp: 15 },
            reply: 'She smiles softly, visibly exhaling tension from her shoulders. "You taking care of everything for once? I might get addicted to that."',
            insight: 'Real-World Insight: Confident hospitality relieves mental load and immediately attracts praise-driven, high-achieving partners.'
          },
          {
            label: 'Say generically: "Honestly, you just look super exotic on a poster."',
            style: 'Clumsy / Red Flag',
            effects: { chemistry: -12, trust: -14, eqXp: 6 },
            reply: 'Her warm smile cools instantly. "I\'m a classically trained artist, not a poster prop. Goodnight."',
            insight: 'Real-World Insight: Never reduce an international partner or artist to "exotic"—celebrate their specific talent and individuality.'
          }
        ]
      },
      {
        stage: 1,
        title: 'Silk & Honesty',
        location: 'Quiet Rooftop Alcove, Midnight',
        prompt: 'Priya laces her fingers lightly around her glass, speaking with brave candor. "People see me shining on stage and think I always want to be untouchable," she whispers softly. "Truth? With someone I completely trust, I love letting go—having you guide me, whisper praise in my ear, set the pace with gentle authority. Is wanting that kind of tender surrender okay?"',
        choices: [
          {
            label: 'Affirm with deep warmth: "More than okay—it\'s breathtaking. Tell me your boundaries first, and I\'ll hold that trust like gold."',
            style: 'Consent-First Protective Dom',
            effects: { chemistry: 18, trust: 19, eqXp: 22, revealDynamic: true },
            reply: 'She reaches across and rests her palm warmly over yours, eyes shining. "Asking my boundaries and looking at me like that? My heart is completely yours tonight."',
            insight: 'Real-World Insight: Protecting a partner\'s agency and boundaries makes devotional surrender feel empowering rather than diminishing.'
          },
          {
            label: 'Respond tenderly: "Of course it is—you give the whole world perfection all day. With me, you only ever have to feel cherished."',
            style: 'Deeply Romantic',
            effects: { chemistry: 16, trust: 17, eqXp: 19, revealDynamic: true },
            reply: 'She smiles radiantly, leaning in to kiss your cheek. "I\'ve never felt this safe with anyone in this city."',
            insight: 'Real-World Insight: Emotional safety is the soil where deepest romance grows.'
          },
          {
            label: 'Joke awkwardly: "Wait, aren\'t modern stars supposed to be super independent?"',
            style: 'Invalidating',
            effects: { chemistry: -10, trust: -12, eqXp: 6 },
            reply: 'She pulls her hand back quietly. "Being independent in my career doesn\'t mean I can\'t crave tenderness in private."',
            insight: 'Real-World Insight: Career strength and private submission coexist in millions of healthy adults—never shame the contrast.'
          }
        ]
      },
      {
        stage: 2,
        title: 'Midnight Masala Chai',
        location: 'Priya\'s Warm Apartment Balcony',
        prompt: 'After an intoxicating, sensory evening together, Priya curls up beside you under warm string lights with two cups of cardamom chai, smiling softly. "Tell me honestly—did I make you proud tonight?" she murmurs playfully yet sincerely.',
        choices: [
          {
            label: 'Give heartfelt praise & closeness: "You completely stole my breath, Priya. Come here—let me hold you while the city sleeps."',
            style: 'Warm Praise Aftercare',
            effects: { chemistry: 18, trust: 19, eqXp: 21 },
            reply: 'She tucks happily against your shoulder, sighing in pure contentment. "Best feeling in the world."',
            insight: 'Real-World Insight: Verbal reassurance paired with calm physical closeness is gold-standard aftercare for praise-driven partners.'
          },
          {
            label: 'Celebrate her dream: "Every single second—on stage and right here. You\'re unstoppable."',
            style: 'Uplifting Devotion',
            effects: { chemistry: 16, trust: 17, eqXp: 18 },
            reply: 'She laughs warmly, squeezing your hand. "With you beside me, I really believe it."',
            insight: 'Real-World Insight: Remembering to affirm both their heart and their ambition builds enduring partnership.'
          },
          {
            label: 'Look at your phone and talk about ticket numbers.',
            style: 'Detached',
            effects: { chemistry: -8, trust: -10, eqXp: 5 },
            reply: 'She sets her teacup down quietly. "Right. Tomorrow\'s rehearsal."',
            insight: 'Real-World Insight: Stay emotionally present after moments of deep closeness.'
          }
        ]
      }
    ]
  },

  {
    id: 'minjae',
    name: 'Min-Jae Park',
    gender: 'male',
    age: 29,
    origin: 'Seoul, South Korea',
    continent: 'East Asia',
    flag: '🇰🇷',
    role: 'Former K-Pop Main Vocalist & Musical Lead',
    archetype: 'The Unmasked Idol',
    portrait: 'assets/images/minjae.jpg',
    accent: '#6c8cff',
    tagline: 'Flawless Seoul stage discipline on camera—craving raw honesty and real edge behind closed doors.',
    bio: 'Spent seven relentless years as the main vocalist of a chart-topping Seoul boy group before walking away from idol contracts to chase raw live theater. Impeccably styled and razor-sharp, Min-Jae is finally discovering who he is when nobody is filming.',
    stats: { vocals: 89, acting: 81, stagePresence: 94, dance: 95, reliability: 91 },
    fee: 820,
    idealGenres: ['scifi-pop', 'rock-opera', 'classic-broadway'],
    personality: {
      traits: ['Disciplined', 'Dryly Sarcastic', 'Perfectionist', 'Hungry for Real Freedom'],
      attachment: 'Guarded Until Deeply Trusted',
      workStyle: 'Razor-Sharp Choreography & Vocal Control',
      stressTrigger: 'Fake PR smiles or being treated like a manufactured product'
    },
    dynamics: {
      powerDynamic: 'Submissive / Bratty Switch (Cathartic Masochist)',
      intensityStyle: 'Sharp Honesty, Consensual Edge & Unmasking Relief',
      kinkTags: ['Submissive / Switch', 'Masochistic / Cathartic', 'Bratty Wit', 'Private Sanctuary'],
      deeperDesire: 'After a decade of being polished, smiling, and untouchable for cameras, Min-Jae craves intense, raw emotional and sensory contrast with someone fearless—dropping the porcelain mask through sharp consensual tension and total private safety.',
      aftercareNeed: 'Complete privacy, unhurried quiet closeness, zero cameras, and genuine unscripted affection.',
      boundaries: 'Absolute confidentiality and zero exploitation of his fame. Consent must be crystal-clear.',
      compatibilityGuide: 'Captivated by calm nerve, dry humor, and partners who see the real man beneath the idol sheen.'
    },
    synergies: {
      chemistryWith: ['sora', 'priya', 'camille', 'elena'],
      tensionWith: ['damien']
    },
    dateScenarios: [
      {
        stage: 0,
        title: 'No Cameras Allowed',
        location: 'Private Corner Rooftop Booth',
        prompt: 'Min-Jae slips off his stage blazer and lets out a dry, unexpectedly genuine laugh as the waiter leaves. "Wait—you didn\'t ask for a selfie or mention my old agency once in twenty minutes," he says, dark eyes narrowing with amused intrigue. "Are you actually immune to idol PR, or are you just playing hard to get?"',
        choices: [
          {
            label: 'Match his dry wit: "Your old agency is boring, Min-Jae. I\'m much more interested in the guy who just rolled his eyes at them."',
            style: 'Sharp Authenticity',
            effects: { chemistry: 16, trust: 15, eqXp: 17 },
            reply: 'His polished mask cracks into a genuinely dazzling, unguarded smile. "Oh, *dangerously* good answer. Pour me another drink—I actually want to stay now."',
            insight: 'Real-World Insight: Public figures crave being seen as flawed, funny humans rather than resumes.'
          },
          {
            label: 'Take calm playful charge: "Rule one at my table: no PR smiles, no posing. Tell me what you actually want tonight."',
            style: 'Confident Command',
            effects: { chemistry: 17, trust: 13, eqXp: 16 },
            reply: 'His breath catches half a beat, eyes brightening with intense focus. "Giving me rules already? Funny—for the first time in years, I actually like the sound of that."',
            insight: 'Real-World Insight: Clear, grounded direction creates instant relief for people exhausted by performing perfection.'
          },
          {
            label: 'Gush over his old boy-group hits nonstop.',
            style: 'Fanboying / Misread',
            effects: { chemistry: -8, trust: -9, eqXp: 6 },
            reply: 'His polite camera-ready smile snaps straight back on. "Thank you, I appreciate the support." The real conversation ends instantly.',
            insight: 'Real-World Insight: Treating a date like a celebrity trophy puts up walls immediately.'
          }
        ]
      },
      {
        stage: 1,
        title: 'Breaking the Porcelain',
        location: 'Dimly Lit Penthouse Balcony',
        prompt: 'Min-Jae leans his elbows on the railing, voice quiet and startlingly real. "For seven years I wasn\'t even allowed to look tired," he says softly, glancing sideways at you. "Maybe it sounds dark, but when I\'m finally alone with someone I trust... I don\'t want polite and gentle. I want real intensity—sharp teasing, testing my edge, cathartic sting that reminds me I\'m actually alive and human. Too intense for you?"',
        choices: [
          {
            label: 'Meet him with calm steel and care: "Not too intense at all. Real intensity with crystal-clear boundaries and total privacy is liberating—let\'s map our limits together."',
            style: 'Consent-First Dominant / Edge',
            effects: { chemistry: 19, trust: 19, eqXp: 24, revealDynamic: true },
            reply: 'He exhales slowly, stepping close enough that you feel his warmth. "You didn\'t flinch once... and you respected my boundaries before anything else. You have no idea what you\'re doing to me."',
            insight: 'Real-World Insight: Consensual masochistic/cathartic dynamics often serve as deep stress-release for hyper-controlled perfectionists—when anchored in explicit limits and privacy.'
          },
          {
            label: 'Be warmly honest about your pace: "I care about the real you—let\'s start with sharp playful tension and explore carefully at a pace that feels great for both of us."',
            style: 'Paced & Honest',
            effects: { chemistry: 15, trust: 18, eqXp: 20, revealDynamic: true },
            reply: 'He smiles genuinely, resting his hand lightly over yours. "Honest pacing beats fake bravado every time. I trust you."',
            insight: 'Real-World Insight: Honest boundary alignment builds far stronger intimacy than pretending to enjoy something you aren\'t ready for.'
          },
          {
            label: 'Tell him he should just be grateful for his fame.',
            style: 'Dismissive',
            effects: { chemistry: -13, trust: -15, eqXp: 6 },
            reply: 'He stands smoothly and buttons his blazer. "Right. Forget I dropped the mask."',
            insight: 'Real-World Insight: Minimizing someone\'s private pressure destroys vulnerability.'
          }
        ]
      },
      {
        stage: 2,
        title: 'Off the Record',
        location: 'Min-Jae\'s Quiet Studio Loft, 2 AM',
        prompt: 'With the intensity fading into warm silence and Seoul lo-fi playing softly on vinyl, Min-Jae sits barefoot beside you in a plain black tee, hair tousled, finally looking completely at peace. "First time in years my brain is totally quiet," he murmurs softly. "Stay a little longer?"',
        choices: [
          {
            label: 'Pull him close warmly: "As long as you want, Min-Jae. No cameras, no roles—just us."',
            style: 'Sanctuary Aftercare',
            effects: { chemistry: 18, trust: 20, eqXp: 22 },
            reply: 'He closes his eyes against your shoulder with a soft, rare laugh. "Think I\'m finally home."',
            insight: 'Real-World Insight: Creating a judgment-free sanctuary after intense catharsis is the heart of healthy aftercare.'
          },
          {
            label: 'Tease affectionately: "Stay? Sure—right after I make you actual hot soup, rockstar."',
            style: 'Playful Care',
            effects: { chemistry: 16, trust: 17, eqXp: 18 },
            reply: 'He grins warmly. "Bossy even in the kitchen—I\'m hopelessly hooked."',
            insight: 'Real-World Insight: Warm domestic care grounds high-intensity relationships.'
          },
          {
            label: 'Ask if you can post a teaser photo of you two for studio buzz.',
            style: 'Boundary Violation',
            effects: { chemistry: -14, trust: -18, eqXp: 5 },
            reply: 'His expression freezes instantly. "I told you—zero cameras in private. Please leave."',
            insight: 'Real-World Insight: Never cross a partner\'s explicitly stated privacy boundary.'
          }
        ]
      }
    ]
  },

  {
    id: 'talia',
    name: 'Talia Moana',
    gender: 'female',
    age: 31,
    origin: 'Auckland, New Zealand',
    continent: 'Oceania',
    flag: '🇳🇿',
    role: 'Rock-Opera Contralto & Stunt Choreographer',
    archetype: 'The Ocean Storm',
    portrait: 'assets/images/talia.jpg',
    accent: '#20c997',
    tagline: 'Pacific thunder in a contralto belt—fearless, physically commanding, and fiercely protective.',
    bio: 'A former Auckland stunt performer and touring rock-opera powerhouse who can sing a soaring chorus while executing wire-rig choreography. Talia laughs loud, calls out phonies on sight, and treats loyalty as sacred.',
    stats: { vocals: 86, acting: 82, stagePresence: 89, dance: 87, reliability: 90 },
    fee: 700,
    idealGenres: ['rock-opera', 'scifi-pop', 'classic-broadway'],
    personality: {
      traits: ['Fearless', 'Warmly Blunt', 'Physically Commanding', 'Fiercely Protective'],
      attachment: 'Loyal & Grounded',
      workStyle: 'High-Stakes Action & Vocal Grit',
      stressTrigger: 'Bullies punching down on rookies or cowardly dishonesty'
    },
    dynamics: {
      powerDynamic: 'Dominant (Primal Protector / Strong Hold)',
      intensityStyle: 'Playful Physical Wrestling, Bold Edge & Rock-Solid Care',
      kinkTags: ['Dominant', 'Primal Protector', 'Physical Intensity', 'Fierce Aftercare'],
      deeperDesire: 'Talia radiates warm, unstoppable physical dominance—loves pinning a partner playfully, testing their composure with electric primal strength, and holding them completely safe afterward.',
      aftercareNeed: 'Big laughs, cold water, warm arms, and honest unguarded closeness.',
      boundaries: 'Never tolerates real harm or disrespect. Strength is always for thrill and protection, never cruelty.',
      compatibilityGuide: 'Thrives with courage, humor, and partners who love bold physical chemistry and protective dominance.'
    },
    synergies: {
      chemistryWith: ['amara', 'sora', 'marcus', 'leo'],
      tensionWith: []
    },
    dateScenarios: [
      {
        stage: 0,
        title: 'Storm & Velvet',
        location: 'Rooftop Lounge Rail, Windy Night',
        prompt: 'Talia leans effortlessly against the rail, wind catching her dark waves, grinning with bold Oceania warmth. "Most producers look terrified when a woman can lift half the lighting truss *and* out-sing the tenor," she laughs richly. "You didn\'t blink once in rehearsal. Tell me—what\'s your deal?"',
        choices: [
          {
            label: 'Grin right back: "Honestly? Watching someone that fearless and strong command the room is ridiculously attractive."',
            style: 'Bold Admiration',
            effects: { chemistry: 16, trust: 14, eqXp: 16 },
            reply: 'Her warm laugh rings out, dark eyes flashing with heat. "Ha! Straight to the point—I like you already. Come sit closer."',
            insight: 'Real-World Insight: Direct, unapologetic warmth resonates immediately with bold, grounded personalities.'
          },
          {
            label: 'Respect her safety craft: "You spotted a loose rigging strap before tech did and saved a rookie\'s ankle—that\'s real leadership."',
            style: 'Deep Respect',
            effects: { chemistry: 13, trust: 17, eqXp: 16 },
            reply: 'She clinks her glass solidly to yours. "Backstage safety is sacred. Good to know we\'ve got the same code."',
            insight: 'Real-World Insight: Recognizing someone\'s protective values builds rapid deep trust.'
          },
          {
            label: 'Say awkwardly: "Yeah, you\'re pretty intense for a singer."',
            style: 'Backhanded',
            effects: { chemistry: -8, trust: -8, eqXp: 6 },
            reply: 'She arches an eyebrow, grinning wryly. "If you think *that\'s* intense, you wouldn\'t last five minutes in Auckland."',
            insight: 'Real-World Insight: Never frame someone\'s strength as "too much."'
          }
        ]
      },
      {
        stage: 1,
        title: 'Tide & Grip',
        location: 'Private Velvet Booth, Late Night',
        prompt: 'Talia leans forward, warm eyes gleaming with playful primal confidence. "Let\'s be real—I\'m not a delicate date," she chuckles low. "I like taking charge physically—holding you close so you feel every ounce of my strength, teasing your composure, pushing playful edges with crystal-clear consent, then wrapping you up safe afterward. Does that light a fire in you?"',
        choices: [
          {
            label: 'Meet her heat eagerly: "Lights a wildfire. Let\'s agree on our safeword and boundaries—then show me what you\'ve got."',
            style: 'Enthusiastic Consent',
            effects: { chemistry: 19, trust: 18, eqXp: 22, revealDynamic: true },
            reply: 'A thrilled, wolfish grin spreads across her face as she reaches for your hand. "Brave, clear, and zero hesitation. Tonight just got unforgettable."',
            insight: 'Real-World Insight: Primal/physical dominance thrives on enthusiastic consent and clear safewords—making strength feel thrilling and completely safe.'
          },
          {
            label: 'Match with playful banter: "Only if you can handle me fighting back a little before I give in."',
            style: 'Playful Primal Resistance',
            effects: { chemistry: 17, trust: 15, eqXp: 19, revealDynamic: true },
            reply: 'She laughs aloud, eyes sparkling. "Oh, playful resistance? You just spoke my favorite language."',
            insight: 'Real-World Insight: Consensual "primal play" (playful chase/wrestle energy) requires mutual trust and clear green/yellow/red check-ins.'
          },
          {
            label: 'Back off awkwardly without explaining your own boundary.',
            style: 'Closed Off',
            effects: { chemistry: -7, trust: -5, eqXp: 6 },
            reply: 'She immediately eases back with respect. "All good—just say the word anytime something\'s not your speed."',
            insight: 'Real-World Insight: Clear communication ("I love your energy, I prefer gentler pacing") keeps respect intact.'
          }
        ]
      },
      {
        stage: 2,
        title: 'Calm Harbor',
        location: 'Talia\'s Cozy Loft, Dawn',
        prompt: 'After an exhilarating night of playful physical intensity, Talia hands you cold water and pulls you securely against her chest under a warm blanket, grinning gently. "Still standing, champ? Tell me how your head and heart feel."',
        choices: [
          {
            label: 'Laugh breathlessly: "Barely standing—and I\'ve never felt safer or more alive. Stay right here."',
            style: 'Warm Connection',
            effects: { chemistry: 18, trust: 19, eqXp: 21 },
            reply: 'She hugs you tight, kissing your crown warmly. "Always got you—in the storm and in the harbor."',
            insight: 'Real-World Insight: Protective aftercare turns exhilarating physical play into unshakable emotional devotion.'
          },
          {
            label: 'Return the care: "Amazing—and thank you for checking in the whole time. You\'re the real deal, Talia."',
            style: 'Mutual Appreciation',
            effects: { chemistry: 16, trust: 20, eqXp: 22 },
            reply: 'Her fierce grin softens into pure affection. "Right back at you, sweetheart."',
            insight: 'Real-World Insight: Thanking a partner for attentive consent reinforces the best habits in both of you.'
          },
          {
            label: 'Brush off the check-in and reach for your phone.',
            style: 'Detached',
            effects: { chemistry: -7, trust: -9, eqXp: 5 },
            reply: 'She lets go gently, a flicker of disappointment passing her eyes. "Alright—catch you at call time."',
            insight: 'Real-World Insight: Presence during decompression matters just as much as excitement during the peak.'
          }
        ]
      }
    ]
  },

  {
    id: 'viktor',
    name: 'Viktor Kowalski',
    gender: 'male',
    age: 34,
    origin: 'Warsaw, Poland',
    continent: 'Europe',
    flag: '🇵🇱',
    role: 'Avant-Garde Cellist, Noir Composer & Baritone',
    archetype: 'The Velvet Shadow',
    portrait: 'assets/images/viktor.jpg',
    accent: '#9b82f3',
    tagline: 'Warsaw dark-romantic precision—poetic, exacting, and devastatingly tender beneath the frost.',
    bio: 'A conservatory-trained cellist and theatrical composer from Warsaw who scores brooding noir dramas and sings haunting baritone solos. Viktor speaks sparingly, notices every micro-expression, and treats art and desire as high ritual.',
    stats: { vocals: 82, acting: 89, stagePresence: 87, dance: 62, reliability: 88 },
    fee: 750,
    idealGenres: ['noir-jazz', 'rock-opera', 'classic-broadway'],
    personality: {
      traits: ['Poetic', 'Exacting', 'Dry-Witted', 'Fiercely Devoted Once Won'],
      attachment: 'Slow-Burn & Intense',
      workStyle: 'Atmospheric Perfection',
      stressTrigger: 'Shallow kitsch or broken promises'
    },
    dynamics: {
      powerDynamic: 'Dominant (Strict Aesthetic / Sensual Sadist)',
      intensityStyle: 'Dark-Romantic Ritual, Sharp Edge & Reverent Devotion',
      kinkTags: ['Dominant', 'Sensual Sadist', 'Slow-Burn Ritual', 'Reverent Aftercare'],
      deeperDesire: 'Viktor experiences attraction like a minor-key cello concerto—slow deliberate build, exquisite consensual edge and teasing discipline, followed by hushed, reverent devotion once his partner surrenders.',
      aftercareNeed: 'Quiet elegance—warm tea, gentle touch, poetic honesty, and stillness.',
      boundaries: 'Absolute word-is-bond integrity. Despises sloppiness with consent or careless cruelty.',
      compatibilityGuide: 'Mesmerized by poise, intellectual candor, and partners who appreciate dark-romantic depth.'
    },
    synergies: {
      chemistryWith: ['camille', 'julian', 'nadia', 'elena'],
      tensionWith: ['amara']
    },
    dateScenarios: [
      {
        stage: 0,
        title: 'Minor Key Over Candlelight',
        location: 'Twilight Mezzanine Salon',
        prompt: 'Viktor studies you with pale, unblinking ice-blue eyes over black espresso and candlelight. "In Warsaw, we do not smile at strangers unless we mean it," he says smoothly, a faint poetic dryness in his baritone. "So when I tell you your staging instincts are rare—believe me. Tell me: are you drawn to bright applause, or to the shadows between notes?"',
        choices: [
          {
            label: 'Answer with dark-romantic poise: "The shadows between notes—that\'s where the real truth and tension live."',
            style: 'Kindred Depth',
            effects: { chemistry: 16, trust: 15, eqXp: 17 },
            reply: 'A rare, slow smile touches his aristocratic features. "Ah... a kindred mind in a loud city. Stay for a second cup—I want to hear everything."',
            insight: 'Real-World Insight: Meeting reserved European or introspective personalities with quiet depth unlocks warmth far faster than loud small talk.'
          },
          {
            label: 'Hold his intense gaze playfully: "I like bright lights on stage—and intriguing shadows across my dinner table."',
            style: 'Confident Tension',
            effects: { chemistry: 16, trust: 12, eqXp: 15 },
            reply: 'His eyes darken with amused appreciation. "Careful, director. Shadows have a habit of pulling you closer."',
            insight: 'Real-World Insight: Poised flirtation without rushing builds magnetic slow-burn chemistry.'
          },
          {
            label: 'Tell him he needs to lighten up and smile more.',
            style: 'Clumsy',
            effects: { chemistry: -9, trust: -10, eqXp: 6 },
            reply: 'He inclines his head frostily. "Forced smiles are for toothpaste commercials. Good evening."',
            insight: 'Real-World Insight: Never tell a reserved person to "smile more"—respect their natural cadence.'
          }
        ]
      },
      {
        stage: 1,
        title: 'Velvet Discipline',
        location: 'Candlelit Rooftop Alcove',
        prompt: 'Viktor rests his silver-ringed fingers near yours, voice low and razor-honest. "I will not waste your time with half-measures," he murmurs. "In private, I am strictly dominant—drawn to dark-romantic ritual, deliberate teasing, even sharp consensual edge—always bound by ironclad consent and deep reverence afterward. Tell me straight: does that draw you in?"',
        choices: [
          {
            label: 'Meet his precision cleanly: "Your honesty draws me in completely. Let\'s negotiate our limits with the same care you give a score."',
            style: 'Consent-First Alignment',
            effects: { chemistry: 19, trust: 18, eqXp: 23, revealDynamic: true },
            reply: 'He lifts your hand and kisses your knuckles with hushed intensity. "Exquisite clarity. Come—let us write our rules together."',
            insight: 'Real-World Insight: Strict aesthetic dominants prize precision and consent negotiation above everything—clarity is what unlocks trust.'
          },
          {
            label: 'Negotiate your own comfort zone: "I love the dark romance and teasing, though I prefer lighter sensory edge—can we craft our dynamic there?"',
            style: 'Authentic Boundary Setting',
            effects: { chemistry: 15, trust: 19, eqXp: 22, revealDynamic: true },
            reply: 'He nods with unmistakable respect. "Knowing your exact line is elegance itself. Within your boundaries, I will make every second unforgettable."',
            insight: 'Real-World Insight: Ethical dominants immediately celebrate clear limits because they turn imagination into safe reality.'
          },
          {
            label: 'Laugh nervously and change the topic to ticket revenue.',
            style: 'Avoidant',
            effects: { chemistry: -8, trust: -6, eqXp: 6 },
            reply: 'He settles back smoothly. "Understood. Back to business, then."',
            insight: 'Real-World Insight: Honest pacing beats abrupt avoidance.'
          }
        ]
      },
      {
        stage: 2,
        title: 'Reverent Silence',
        location: 'Viktor\'s Candlelit Music Room',
        prompt: 'After a breathtaking, razor-sharp evening of velvet discipline, Viktor drapes his black cashmere coat around you and kneels gently beside the sofa to hand you warm chamomile tea, ice-blue eyes remarkably soft. "Tell me truthfully how you feel right now," he whispers.',
        choices: [
          {
            label: 'Touch his cheek softly: "Completely undone—and completely safe. Your tenderness after the edge is unforgettable."',
            style: 'Deep Trust & Aftercare',
            effects: { chemistry: 18, trust: 20, eqXp: 22 },
            reply: 'He closes his eyes briefly into your palm, exhaling softly. "The sharper the concerto, the gentler the coda. Always."',
            insight: 'Real-World Insight: Contrast between strict intensity and reverent aftercare creates profound emotional bonding.'
          },
          {
            label: 'Check in on him warmly: "Glowing—and thank you for how deeply present you were. How are you feeling, Viktor?"',
            style: 'Reciprocal Warmth',
            effects: { chemistry: 16, trust: 20, eqXp: 24 },
            reply: 'A genuinely moved smile breaks across his face. "Better than I have in years. Stay till morning."',
            insight: 'Real-World Insight: Mutual aftercare reminds both partners they are cherished equals outside the scene.'
          },
          {
            label: 'Say flippantly: "All good, let\'s not get mushy."',
            style: 'Cold',
            effects: { chemistry: -9, trust: -11, eqXp: 5 },
            reply: 'The European frost slips quietly back into place. "As you wish."',
            insight: 'Real-World Insight: Never dismiss tenderness right after intense vulnerability.'
          }
        ]
      }
    ]
  }
];
