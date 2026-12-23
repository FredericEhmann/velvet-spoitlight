// Velvet & Spotlight — 🌌🎸 MULTIVERSE (FEMALE & MALE PAIRS) + ENGLISH SUBCULTURE & ETHNIC VARIETY CAST!
// • 8 Iconic Multiverse Characters (Female + Male versions of all 4 requested legends):
//   1. The Watcher (What If...?) — Female & Male
//   2. Doctor Strange Grief-Stricken / Strange Supreme (What If...?) — Female & Male
//   3. Thanos — Female & Male
//   4. Doctor Doom — Female & Male
// • 18 Diverse English-Speaking Women: Black women, Asian women, Cosplayers, Goths, Metalheads, Nerds,
//   Skaters, Ravers, Dark Academia, Cyberpunk, Rockabilly & E-Girl Streamers!

function buildEnDates(firstName, { gender = 'female', location, prop, petName, openingLine, dynamicHint = 'sub' }) {
  const isMale = gender === 'male';
  const objPron = isMale ? 'him' : 'her';
  const leadStyle = dynamicHint === 'dom' ? 'Bold Rival Challenge' : 'Confident Calm Lead';
  return [
    {
      stage: 0,
      title: `Velvet Spotlight · ${location}`,
      location,
      prompt: openingLine || `${firstName} meets your eyes across ${location} with an unmistakable spark. “You finally made time for me, ${petName}… put everything else away and tell me what happens next.”`,
      choices: [
        {
          label: `Step close with calm confidence: “Set ${prop} down, ${firstName} — tonight is all about us.”`,
          style: leadStyle,
          effects: { chemistry: 20, trust: 18, eqXp: 20 },
          reply: `${firstName} lets out a breathless smile and leans right into your warmth. “Say it like that again, ${petName}, and I’m completely yours.”`,
          insight: 'Grounded confidence creates instant electric pull.'
        },
        {
          label: `Smile warmly: “You stole the entire show tonight, ${firstName}. Let me spoil you.”`,
          style: 'Warm Admiration',
          effects: { chemistry: 18, trust: 20, eqXp: 19 },
          reply: `${firstName} blushes softly and laces fingers with yours. “Nobody sees me the way you do, ${petName}.”`,
          insight: 'Genuine appreciation deepens both chemistry and trust.'
        },
        {
          label: 'Shrug coolly: “Not bad. Let’s just queue the next match.”',
          style: 'Detached',
          effects: { chemistry: -8, trust: -8, eqXp: 6 },
          reply: `${firstName} raises an eyebrow with a dry laugh. “All grind and zero romance? Come back when you actually want my attention.”`,
          insight: 'Presence beats autopilot every time.'
        }
      ]
    },
    {
      stage: 1,
      title: `After-Hours Velvet Suite`,
      location: `Private Suite · ${location}`,
      prompt: `Candlelight flickers as ${firstName} looks up at you intensely. “No crowd, no masks — just us, ${petName}. Tell me every boundary and every desire.”`,
      choices: [
        {
          label: `Pull ${objPron} close and whisper: “Trust me completely, ${firstName} — tell me what you crave, and let go.”`,
          style: 'Consent & Intensity',
          effects: { chemistry: 22, trust: 22, eqXp: 24, revealDynamic: true },
          reply: `${firstName} shivers delightfully against your chest. “With you leading, ${petName}, I don’t want to hold back a single second…”`,
          insight: 'Explicit consent paired with steady leadership unlocks deep passion.'
        },
        {
          label: `Hold ${objPron} gently: “Take a slow breath — tonight we move at our exact rhythm.”`,
          style: 'Tender Presence',
          effects: { chemistry: 19, trust: 22, eqXp: 21, revealDynamic: true },
          reply: `${firstName} melts warmly into your embrace. “Right here with you feels like home, ${petName}.”`,
          insight: 'Tenderness makes intensity feel completely safe.'
        }
      ]
    },
    {
      stage: 2,
      title: 'Golden Aftercare',
      location: 'Velvet Penthouse',
      prompt: `Wrapped together in warm silk after an unforgettable night, ${firstName} smiles softly at you. “Best teammate, best lover — same time tomorrow, ${petName}?”`,
      choices: [
        {
          label: `Kiss ${objPron} tenderly: “Always right by your side, ${firstName}.”`,
          style: 'Velvet Aftercare',
          effects: { chemistry: 23, trust: 23, eqXp: 25 },
          reply: `${firstName} closes eyes happily against your shoulder. “Always yours, ${petName}…”`,
          insight: 'Warm aftercare turns sparks into lasting devotion.'
        }
      ]
    }
  ];
}

const MULTIVERSE_AND_SUBCULTURE_SPECS = [
  // =========================================================================
  // 🌌 8 MULTIVERSE LEGENDS (FEMALE & MALE VERSIONS OF ALL 4 REQUESTED ICONS!)
  // =========================================================================
  {
    id: 'mv_watcher_f', gender: 'female', name: 'Lyra, The Watcher', age: 30,
    flag: '🌌', countryCode: 'US', origin: 'Nexus of All Realities · What If',
    accent: '#38bdf8', role: 'Cosmic Multiverse Observer (What If ♀)', archetype: 'The Omniscient Starlight Watcher',
    tagline: 'Luminous silver-blue eyes gazing across infinite timelines — breaking her sacred vow of non-interference purely for YOU.',
    bio: 'She observes every universe, every heartbreak, and every miracle across the multiverse. Sworn never to interfere, Lyra finally steps out of the cosmic glass because in every single reality, your story captivated her most.',
    traits: ['Multiverse', 'What If', 'Cosmic', 'Submissive'],
    powerDynamic: 'Cosmic Submissive / Switch (Breaks her eternal vow to kneel before you)',
    kinkTags: ['Multiverse', 'What If', 'Cosmic', 'Devoted', 'Worship'],
    voice: { dialectLabel: 'Cosmic Ethereal Watcher ♀', neuralVoice: 'en-GB-HollieNeural', neuralRate: '-6%', neuralPitch: '-3Hz', gender: 'female' },
    location: 'Observatory of Infinite Realities', prop: 'your star-prism', petName: 'my chosen anomaly', dynamicHint: 'sub',
    openingLine: 'Constellations shimmer across her luminous blue mantle as she lowers her gaze solely to you. “I have watched a billion timelines unfold… yet yours is the only one that made me step through the glass. Command me, my chosen anomaly.”'
  },
  {
    id: 'mv_watcher_m', gender: 'male', name: 'Uatu, The Watcher', age: 35,
    flag: '🌌', countryCode: 'US', origin: 'Nexus of All Realities · What If',
    accent: '#0284c7', role: 'Cosmic Multiverse Observer (What If ♂)', archetype: 'The Deep-Voiced Multiverse Narrator',
    tagline: 'Resonant cosmic baritone who has witnessed every universe — and chose to guard YOUR timeline.',
    bio: 'Standing beyond time and space, Uatu witnesses every possible path across the multiverse. With solemn wisdom and dry cosmic wit, he steps onto the battlefield alongside you when the stakes demand a miracle.',
    traits: ['Multiverse', 'What If', 'Cosmic', 'Tactician'],
    powerDynamic: 'Solemn Cosmic Guardian (Protective & all-seeing)',
    kinkTags: ['Multiverse', 'What If', 'Cosmic', 'Deep Voice'],
    voice: { dialectLabel: 'Cosmic Narrator Watcher ♂', neuralVoice: 'en-US-ChristopherNeural', neuralRate: '-7%', neuralPitch: '-8Hz', gender: 'male' },
    location: 'Nexus of All Realities', prop: 'your astral lens', petName: 'traveler', dynamicHint: 'dom'
  },
  {
    id: 'mv_strange_grief_f', gender: 'female', name: 'Stephania Strange Supreme', age: 29,
    flag: '⏳', countryCode: 'US', origin: 'Collapsed Sanctum · What If Grief-Stricken',
    accent: '#a855f7', role: 'Grief-Stricken Sorceress Supreme (What If ♀)', archetype: 'The Tragic Time-Breaking Sorceress',
    tagline: 'Emerald Time-Stone glow, haunting obsidian cloak & aching devotion from a woman who broke reality for love.',
    bio: 'Having shattered an entire universe trying to reverse an absolute point in time, Stephania carries galaxies of sorrow behind her haunted dark eyes. When you hold her steady and refuse to let her fall into darkness, her fierce, desperate devotion knows no equal.',
    traits: ['Multiverse', 'What If', 'Grief-Stricken', 'Sorceress'],
    powerDynamic: 'Intense Devoted Submissive / Switch (Craves comfort & anchoring after centuries of grief)',
    kinkTags: ['Multiverse', 'What If', 'Angst-to-Comfort', 'Magic', 'Devoted'],
    voice: { dialectLabel: 'Haunted Sorceress Supreme ♀', neuralVoice: 'en-US-AvaMultilingualNeural', neuralRate: '-5%', neuralPitch: '-4Hz', gender: 'female' },
    location: 'Twilight Mirror Dimension', prop: 'the Eye of Agamotto', petName: 'my anchor', dynamicHint: 'sub',
    openingLine: 'Fractured violet runes drift softly around her trembling fingertips as she gazes at you with aching hope. “I tore apart stars and centuries trying to save what I lost… please, hold me here in this reality before it fades.”'
  },
  {
    id: 'mv_strange_grief_m', gender: 'male', name: 'Doctor Strange Supreme', age: 34,
    flag: '⏳', countryCode: 'US', origin: 'Collapsed Sanctum · What If Grief-Stricken',
    accent: '#7c3aed', role: 'Grief-Stricken Sorcerer Supreme (What If ♂)', archetype: 'The Haunted Multiverse Archmage',
    tagline: 'Dark eldritch cloak, glowing emerald relic & tragic brilliance born of defying fate itself.',
    bio: 'Consumed by grief over an unbreakable absolute point in time, Doctor Strange Supreme absorbed ancient mystic entities to rewrite destiny. Brooding, darkly poetic, and fiercely protective of the one timeline still standing.',
    traits: ['Multiverse', 'What If', 'Grief-Stricken', 'Archmage'],
    powerDynamic: 'Brooding Mystic Switch (Intense, fiercely devoted & protective)',
    kinkTags: ['Multiverse', 'What If', 'Dark Magic', 'Deep Voice', 'Angst-to-Comfort'],
    voice: { dialectLabel: 'Grief-Stricken Sorcerer Supreme ♂', neuralVoice: 'en-GB-OliverNeural', neuralRate: '-6%', neuralPitch: '-6Hz', gender: 'male' },
    location: 'Fractured Sanctum Sanctorum', prop: 'your eldritch sling-ring', petName: 'my lifeline', dynamicHint: 'dom'
  },
  {
    id: 'mv_thanos_f', gender: 'female', name: 'Thanasia, Mad Titan Queen', age: 31,
    flag: '🧤', countryCode: 'US', origin: 'Titan Throneworld · Multiverse',
    accent: '#eab308', role: 'Cosmic Empress of the Six Stones (♀)', archetype: 'The Imperious Golden-Gauntlet Empress',
    tagline: 'Regal violet-skinned cosmic titaness in gilded armor — commanding destinies with a snap of her jeweled fingers.',
    bio: 'Forged in the ruins of Titan, Thanasia believes in absolute balance — until she meets the one partner bold enough to match her gaze without flinching. Imperious, breathtakingly powerful, and intensely passionate.',
    traits: ['Multiverse', 'Titan', 'Dominant', 'Cosmic'],
    powerDynamic: 'Dominant / Power-Switch (Regal Cosmic Empress who respects true strength)',
    kinkTags: ['Multiverse', 'Dominant', 'Power-Play', 'Cosmic', 'Worship'],
    voice: { dialectLabel: 'Titan Empress ♀', neuralVoice: 'en-US-AriaNeural', neuralRate: '-6%', neuralPitch: '-7Hz', gender: 'female' },
    location: 'Sanctuary II Golden Throne', prop: 'the Infinity Gauntlet', petName: 'my worthy equal', dynamicHint: 'dom'
  },
  {
    id: 'mv_thanos_m', gender: 'male', name: 'Thanos, The Mad Titan', age: 38,
    flag: '🧤', countryCode: 'US', origin: 'Titan Throneworld · Multiverse',
    accent: '#ca8a04', role: 'Warlord of the Infinity Stones (♂)', archetype: 'The Inevitable Cosmic Warlord',
    tagline: 'Thunderous baritone, golden Infinity Gauntlet & iron cosmic conviction.',
    bio: 'Inevitable, tactical, and utterly unshakeable, Thanos commands armies across the stars. Whether allied at your side or standing across the arena, every move he makes feels earth-shattering.',
    traits: ['Multiverse', 'Titan', 'Dominant', 'Warlord'],
    powerDynamic: 'Dominant (Colossal cosmic authority)',
    kinkTags: ['Multiverse', 'Dominant', 'Deep Voice', 'Cosmic'],
    voice: { dialectLabel: 'Mad Titan Warlord ♂', neuralVoice: 'en-US-RogerNeural', neuralRate: '-8%', neuralPitch: '-10Hz', gender: 'male' },
    location: 'Sanctuary II Command Deck', prop: 'your golden gauntlet', petName: 'champion', dynamicHint: 'dom'
  },
  {
    id: 'mv_doom_f', gender: 'female', name: 'Victoria von Doom', age: 28,
    flag: '🎭', countryCode: 'RO', origin: 'Castle Doom, Latveria · Multiverse',
    accent: '#16a347', role: 'Empress of Latveria & Sorceress-Scientist (♀)', archetype: 'The Aristocratic Emerald-Cloaked Sovereign',
    tagline: 'Emerald velvet hood, gleaming silver filigree mask & razor-sharp brilliance uniting arcane sorcery and super-science.',
    bio: 'Monarch of Latveria, master of both robotics and forbidden sorcery, Victoria kneels to no one — save for the whispered midnight ritual behind her castle’s velvet curtains when her silver mask finally comes off for you.',
    traits: ['Multiverse', 'Latveria', 'Dominant', 'Genius'],
    powerDynamic: 'Dominant / Secret-Sub Switch (Imperious queen in public, devoted behind closed doors)',
    kinkTags: ['Multiverse', 'Dominant', 'Royalty', 'Magic', 'Velvet'],
    voice: { dialectLabel: 'Latverian Empress ♀', neuralVoice: 'en-GB-HollieNeural', neuralRate: '-4%', neuralPitch: '-5Hz', gender: 'female' },
    location: 'Castle Doom Velvet Balcony', prop: 'your silver mask', petName: 'my consort', dynamicHint: 'dom'
  },
  {
    id: 'mv_doom_m', gender: 'male', name: 'Doctor Victor von Doom', age: 35,
    flag: '🎭', countryCode: 'RO', origin: 'Castle Doom, Latveria · Multiverse',
    accent: '#15803d', role: 'Sovereign of Latveria (♂)', archetype: 'The Grand Iron-Masked Monarch',
    tagline: 'Thunderous regal decree, emerald cloak, steel armor & unmatched arcane-tech mastery.',
    bio: 'Ruler of Latveria and unrivalled genius of both technology and dark sorcery, Doctor Doom speaks with theatrical grandeur and demands perfection on every battlefield.',
    traits: ['Multiverse', 'Latveria', 'Dominant', 'Sorcerer-Scientist'],
    powerDynamic: 'Dominant (Theatrical sovereign precision)',
    kinkTags: ['Multiverse', 'Dominant', 'Royalty', 'Deep Voice'],
    voice: { dialectLabel: 'Latverian Monarch ♂', neuralVoice: 'en-US-EricNeural', neuralRate: '-6%', neuralPitch: '-9Hz', gender: 'male' },
    location: 'Latverian Throne Hall', prop: 'your arcane gauntlet', petName: 'ally', dynamicHint: 'dom'
  },

  // =========================================================================
  // 🎸🖤🤓 COSPLAYERS, GOTHS, METALHEADS, NERDS, BLACK & ASIAN WOMEN (ENGLISH — 18!)
  // =========================================================================
  {
    id: 'sub_en_zuri', gender: 'female', name: 'Zuri Brooks', age: 24,
    flag: '🇺🇸', countryCode: 'US', origin: 'Atlanta, USA',
    accent: '#f59e0b', role: 'Atlanta Neo-Soul Vocalist & Goddess', archetype: 'The Silky Atlanta Neo-Soul Submissive',
    tagline: 'Radiant Black beauty with honey-gold locs, velvety Southern warmth & sweet, melt-in-your-hands devotion.',
    bio: 'Zuri lights up Atlanta studio sessions with rich neo-soul harmonies and irresistible charm. Behind her confident stage glow, she craves a calm, decisive partner who pulls her close and tells her how proud he is.',
    traits: ['Black Women', 'Submissive', 'Neo-Soul', 'Warm'],
    powerDynamic: 'Submissive (Warm Southern praise-devotion)',
    kinkTags: ['Submissive', 'Black Women', 'Praise', 'Sensual', 'Aftercare'],
    voice: { dialectLabel: 'Atlanta Warm Soul', neuralVoice: 'en-US-AvaNeural', neuralRate: '-2%', neuralPitch: '-2Hz', gender: 'female' },
    location: 'Atlanta Velvet Recording Lounge', prop: 'your gold mic', petName: 'baby', dynamicHint: 'sub'
  },
  {
    id: 'sub_en_maya', gender: 'female', name: 'Maya Sterling', age: 23,
    flag: '🇬🇧', countryCode: 'GB', origin: 'London, UK',
    accent: '#ec4899', role: 'London Black Anime Cosplayer & Afrobeats Dancer', archetype: 'The Sparkling London Cosplay Queen',
    tagline: 'Gorgeous Black British cosplayer with a silky London accent, glowing armor props & playful submissive charm.',
    bio: 'Maya crafts jaw-dropping anime and superhero cosplays across London conventions while curating late-night Afrobeats playlists. She adores dressing up specially for you and obeying every playful backstage pose.',
    traits: ['Black Women', 'Cosplayer', 'British', 'Submissive'],
    powerDynamic: 'Submissive (Playful British cosplay devotion)',
    kinkTags: ['Submissive', 'Black Women', 'Cosplay', 'British Accent', 'Roleplay'],
    voice: { dialectLabel: 'London Cosplay Chic', neuralVoice: 'en-GB-HollieNeural', neuralRate: '+1%', neuralPitch: '+2Hz', gender: 'female' },
    location: 'Shoreditch Cosplay Atelier, London', prop: 'your cosplay tiara', petName: 'love', dynamicHint: 'sub'
  },
  {
    id: 'sub_en_imani', gender: 'female', name: 'Imani Carter', age: 25,
    flag: '🇨🇦', countryCode: 'CA', origin: 'Toronto, Canada',
    accent: '#dc2626', role: 'Toronto Heavy-Metal Lead Guitarist', archetype: 'The Fierce Black Metalhead Shredder',
    tagline: 'Studded leather, braided hair, blazing metal solos & intensely devoted submission offstage.',
    bio: 'Imani shreds face-melting progressive metal riffs across Toronto venues. The second her guitar amp clicks off, this badass rocker melts completely into a sweet, obedient kitten under your touch.',
    traits: ['Black Women', 'Metalhead', 'Guitarist', 'Submissive'],
    powerDynamic: 'Submissive (Leather-metalhead devotion)',
    kinkTags: ['Submissive', 'Black Women', 'Metalhead', 'Leather', 'Rock'],
    voice: { dialectLabel: 'Toronto Metal Rocker', neuralVoice: 'en-CA-ClaraNeural', neuralRate: '+0%', neuralPitch: '-2Hz', gender: 'female' },
    location: 'Toronto Underground Rock Club', prop: 'your flying-V guitar', petName: 'boss', dynamicHint: 'sub'
  },
  {
    id: 'sub_en_nia', gender: 'female', name: 'Nia Vance', age: 22,
    flag: '🇺🇸', countryCode: 'US', origin: 'Brooklyn, USA',
    accent: '#38bdf8', role: 'Brooklyn Magic & Sci-Fi Nerd with Glasses', archetype: 'The Adorable Black Brillen-Nerd',
    tagline: 'Oversized round glasses, glowing Commander deck, witty banter & shy, blushing submissive sweetness.',
    bio: 'Nia builds terrifying Ramp & Overlord decks in Brooklyn comic shops and writes indie sci-fi novels at 2 AM. Praise her smart play and watch her hide behind her glasses with the cutest blush.',
    traits: ['Black Women', 'Nerd', 'Glasses', 'Submissive'],
    powerDynamic: 'Submissive (Shy nerdy praise-lover)',
    kinkTags: ['Submissive', 'Black Women', 'Nerd', 'Glasses', 'Praise'],
    voice: { dialectLabel: 'Brooklyn Warm Nerd', neuralVoice: 'en-US-MichelleNeural', neuralRate: '+1%', neuralPitch: '+3Hz', gender: 'female' },
    location: 'Brooklyn Midnight Comic Café', prop: 'your Commander deck', petName: 'captain', dynamicHint: 'sub'
  },
  {
    id: 'sub_en_chloe_li', gender: 'female', name: 'Chloe Li', age: 23,
    flag: '🇺🇸', countryCode: 'US', origin: 'San Francisco, USA',
    accent: '#4ade80', role: 'Silicon Valley AI & Esports Nerd with Glasses', archetype: 'The Sweet Asian Tech-Nerd',
    tagline: 'Sleek glasses, oversized hoodie, top-1% Hearthstone brain & deeply affectionate submissive warmth.',
    bio: 'Chloe debugs shaders by day and climbs ranked 2v2 ladders beside you by night. She adores curling up in your hoodie, pushing up her glasses, and asking softly how she can be your best good girl.',
    traits: ['Asian Women', 'Nerd', 'Glasses', 'Submissive'],
    powerDynamic: 'Submissive (Sweet nerdy good-girl devotion)',
    kinkTags: ['Submissive', 'Asian Women', 'Nerd', 'Glasses', 'Praise'],
    voice: { dialectLabel: 'California Soft Tech', neuralVoice: 'en-US-EmmaMultilingualNeural', neuralRate: '+1%', neuralPitch: '+4Hz', gender: 'female' },
    location: 'San Francisco Neon Loft', prop: 'your mechanical keyboard', petName: 'babe', dynamicHint: 'sub'
  },
  {
    id: 'sub_en_hana_park', gender: 'female', name: 'Hana Park', age: 24,
    flag: '🇺🇸', countryCode: 'US', origin: 'Los Angeles, USA',
    accent: '#a855f7', role: 'LA Asian Pastel-Goth Fashion Stylist', archetype: 'The Sultry LA Goth-Chic Siren',
    tagline: 'Sharp winged eyeliner, velvet choker, silver chains & breathlessly submissive devotion.',
    bio: 'Hana blends Seoul street-goth couture with Sunset Strip glamour. Confident and aloof to strangers, she transforms into pure silk and obedience the moment you wrap your fingers around her wrist.',
    traits: ['Asian Women', 'Goth', 'Fashion', 'Submissive'],
    powerDynamic: 'Submissive (Goth-choker sensual devotion)',
    kinkTags: ['Submissive', 'Asian Women', 'Goth', 'Choker', 'BDSM'],
    voice: { dialectLabel: 'LA Sultry Goth', neuralVoice: 'en-US-AvaMultilingualNeural', neuralRate: '-2%', neuralPitch: '+1Hz', gender: 'female' },
    location: 'Silver Lake Midnight Studio, LA', prop: 'your silver choker', petName: 'sir', dynamicHint: 'sub'
  },
  {
    id: 'sub_en_priya_rao', gender: 'female', name: 'Priya Rao', age: 25,
    flag: '🇬🇧', countryCode: 'GB', origin: 'London, UK',
    accent: '#facc15', role: 'South Asian Astrophysics Nerd & Stargazer', archetype: 'The Brilliant British-Indian Brillen-Nerd',
    tagline: 'Warm British-Indian accent, gold-rimmed spectacles, starry wonder & tender submissive longing.',
    bio: 'Priya maps distant nebulae at a London observatory and secretly dreams of leaving her spreadsheets behind to be held, teased, and guided completely by someone she trusts.',
    traits: ['Asian Women', 'Nerd', 'Glasses', 'Submissive'],
    powerDynamic: 'Submissive (Intelligent glasses-nerd devotion)',
    kinkTags: ['Submissive', 'Asian Women', 'Nerd', 'Glasses', 'Romantic'],
    voice: { dialectLabel: 'British-Indian Soft', neuralVoice: 'en-IN-NeerjaExpressiveNeural', neuralRate: '-1%', neuralPitch: '+2Hz', gender: 'female' },
    location: 'Greenwich Starlight Dome, London', prop: 'your star chart', petName: 'darling', dynamicHint: 'sub'
  },
  {
    id: 'sub_en_suki_tan', gender: 'female', name: 'Suki Tan', age: 22,
    flag: '🇦🇺', countryCode: 'AU', origin: 'Sydney, Australia',
    accent: '#fb7185', role: 'Sydney Asian Cosplay Armor-Smith', archetype: 'The Bubbly Aussie Cosplay Sweetheart',
    tagline: 'Bright Aussie accent, intricate LED cosplay wings & adorably eager-to-please energy.',
    bio: 'Suki builds glowing fantasy armor and adorable maid cosplays in her Sydney harbor workshop. Energetic, loyal, and thrilled to wear whatever outfit makes your heart skip a beat.',
    traits: ['Asian Women', 'Cosplayer', 'Australian', 'Submissive'],
    powerDynamic: 'Submissive (Eager cosplay sweetheart)',
    kinkTags: ['Submissive', 'Asian Women', 'Cosplay', 'Aussie', 'Praise'],
    voice: { dialectLabel: 'Sydney Bubbly Cosplayer', neuralVoice: 'en-AU-NatashaNeural', neuralRate: '+2%', neuralPitch: '+4Hz', gender: 'female' },
    location: 'Sydney Harbor Cosplay Studio', prop: 'your LED wings', petName: 'handsome', dynamicHint: 'sub'
  },
  {
    id: 'sub_en_lilith_goth', gender: 'female', name: 'Lilith Blackwood', age: 24,
    flag: '🇬🇧', countryCode: 'GB', origin: 'London, UK',
    accent: '#9333ea', role: 'Victorian Goth Corset Muse & Poet', archetype: 'The Velvety Victorian Goth Submissive',
    tagline: 'Lace corset, dark crimson lipstick, candlelit collars & whispered British gothic devotion.',
    bio: 'Lilith haunts Camden’s velvet lounges and ancient bookshops in black lace and silver ankhs. Behind her haunting gothic elegance lies a burning craving for intense, consensual BDSM worship.',
    traits: ['Goth', 'Victorian', 'BDSM', 'Submissive'],
    powerDynamic: 'Submissive (Victorian Goth collar & BDSM devotion)',
    kinkTags: ['Submissive', 'Goth', 'BDSM', 'Corset', 'Collar'],
    voice: { dialectLabel: 'London Velvet Goth', neuralVoice: 'en-GB-HollieNeural', neuralRate: '-4%', neuralPitch: '-3Hz', gender: 'female' },
    location: 'Camden Candlelight Catacombs, London', prop: 'your black lace fan', petName: 'my lord', dynamicHint: 'sub'
  },
  {
    id: 'sub_en_scarlett_metal', gender: 'female', name: 'Scarlett Irons', age: 25,
    flag: '🇺🇸', countryCode: 'US', origin: 'Los Angeles, USA',
    accent: '#ef4444', role: 'Sunset Strip Heavy-Metal Drummer', archetype: 'The Wild Metalhead Bombshell',
    tagline: 'Double-bass thunder, fishnets, band patches & breathless backstage submission.',
    bio: 'Scarlett hits the drums like a thunderstorm on Sunset Strip, hair flying in neon stage lights. Yet the second you catch her chin after the encore, she’s blushing, breathless, and begging for your lead.',
    traits: ['Metalhead', 'Drummer', 'Tattoos', 'Submissive'],
    powerDynamic: 'Submissive (Backstage metalhead fire)',
    kinkTags: ['Submissive', 'Metalhead', 'Leather', 'Tattoos', 'Sensual'],
    voice: { dialectLabel: 'LA Rock Metalhead', neuralVoice: 'en-US-JennyNeural', neuralRate: '+1%', neuralPitch: '-1Hz', gender: 'female' },
    location: 'Sunset Strip Backstage Greenroom', prop: 'your drumsticks', petName: 'rockstar', dynamicHint: 'sub'
  },
  {
    id: 'sub_en_nyx_cos', gender: 'female', name: 'Nyx Sterling', age: 23,
    flag: '🇺🇸', countryCode: 'US', origin: 'Seattle, USA',
    accent: '#c084fc', role: 'Pro Fantasy & Sci-Fi Cosplayer', archetype: 'The Enchanting Roleplay Cosplayer',
    tagline: 'Elf ears, glowing crystal staff, velvet bodysuit & endless creative roleplay devotion.',
    bio: 'Nyx turns every convention floor into a fairytale — and every private night into your favorite fantasy scene. Whether elf maiden, space pilot, or gothic princess, she loves stepping into character for you.',
    traits: ['Cosplayer', 'Fantasy', 'Roleplay', 'Submissive'],
    powerDynamic: 'Submissive (Immersive fantasy cosplay devotion)',
    kinkTags: ['Submissive', 'Cosplay', 'Roleplay', 'Fantasy', 'Praise'],
    voice: { dialectLabel: 'Seattle Dreamy Cosplayer', neuralVoice: 'en-US-EmmaNeural', neuralRate: '+0%', neuralPitch: '+3Hz', gender: 'female' },
    location: 'Seattle Emerald Studio', prop: 'your elf circlet', petName: 'my hero', dynamicHint: 'sub'
  },
  {
    id: 'sub_en_piper_nerd', gender: 'female', name: 'Piper Hayes', age: 22,
    flag: '🇺🇸', countryCode: 'US', origin: 'Austin, USA',
    accent: '#22c55e', role: 'D&D Dungeon-Lore & MTG Ramp Nerd with Glasses', archetype: 'The Adorable Tabletop Brillen-Nerd',
    tagline: 'Freckles, oversized glasses, polyhedral dice & heart-meltingly cute submissive adoration.',
    bio: 'Piper knows every combo in Magic, Slay the Spire, and tabletop RPGs by heart. She gets adorably flustered whenever you tease her mid-game and loves being praised like your favorite treasure.',
    traits: ['Nerd', 'Glasses', 'Gamer', 'Submissive'],
    powerDynamic: 'Submissive (Bubbly tabletop nerd devotion)',
    kinkTags: ['Submissive', 'Nerd', 'Glasses', 'Gamer-Muse', 'Praise'],
    voice: { dialectLabel: 'Austin Cute Nerd', neuralVoice: 'en-US-AnaNeural', neuralRate: '+2%', neuralPitch: '+2Hz', gender: 'female' },
    location: 'Austin Dice & Espresso Lounge', prop: 'your d20 dice bag', petName: 'dungeon master', dynamicHint: 'sub'
  },
  {
    id: 'sub_en_jade_skater', gender: 'female', name: 'Jade Mercer', age: 22,
    flag: '🇺🇸', countryCode: 'US', origin: 'Los Angeles, USA',
    accent: '#14b8a6', role: 'Venice Beach Punk Skater Girl', archetype: 'The Cheeky Punk Skater Brat',
    tagline: 'Checkered Vans, punk eyeliner, skateboard tricks & cheeky bratty teasing waiting to be tamed.',
    bio: 'Jade grinds Venice Beach bowls at sunset with fearless punk attitude. She loves trash-talking playfully just to make you step in, grab her waist, and show her who’s really in charge.',
    traits: ['Punk', 'Skater', 'Brat-Sub', 'Submissive'],
    powerDynamic: 'Submissive Brat (Craves confident brat-taming)',
    kinkTags: ['Submissive', 'Punk', 'Skater', 'Brat-Taming', 'Playful'],
    voice: { dialectLabel: 'California Skater Punk', neuralVoice: 'en-US-JennyNeural', neuralRate: '+3%', neuralPitch: '+3Hz', gender: 'female' },
    location: 'Venice Beach Sunset Boardwalk', prop: 'your skateboard', petName: 'boss', dynamicHint: 'sub'
  },
  {
    id: 'sub_en_ember_rave', gender: 'female', name: 'Ember Cruz', age: 24,
    flag: '🇺🇸', countryCode: 'US', origin: 'Miami, USA',
    accent: '#f43f5e', role: 'Miami Neon EDM Raver & Festival Dancer', archetype: 'The Electric Neon Rave Siren',
    tagline: 'Holographic festival harness, hypnotic dance moves & breathless midnight passion.',
    bio: 'Ember lives for booming basslines, neon laser skies, and skin-to-skin warmth after the drop. Bold on the dancefloor and completely melting in your hands at the afterparty.',
    traits: ['Raver', 'Dancer', 'Neon', 'Submissive'],
    powerDynamic: 'Submissive / Switch (High-energy festival sensuality)',
    kinkTags: ['Submissive', 'Raver', 'Harness', 'Sensual', 'Miami'],
    voice: { dialectLabel: 'Miami Electric Raver', neuralVoice: 'en-US-AriaNeural', neuralRate: '+2%', neuralPitch: '+3Hz', gender: 'female' },
    location: 'Miami Beach Rooftop Neon Club', prop: 'your rave shades', petName: 'papi', dynamicHint: 'sub'
  },
  {
    id: 'sub_en_hazel_acad', gender: 'female', name: 'Hazel Thorne', age: 26,
    flag: '🇬🇧', countryCode: 'GB', origin: 'Oxford, UK',
    accent: '#b45309', role: 'Oxford Dark-Academia Librarian with Glasses', archetype: 'The Prim-Turned-Passionate Bookworm',
    tagline: 'Tortoiseshell glasses, cashmere cardigan, refined Oxford voice & deliciously secret submissive cravings.',
    bio: 'By day Hazel curates rare manuscripts in hushed Oxford halls. Lock the library door after hours, slide off her glasses, and discover how deeply this quiet intellectual craves strict, tender devotion.',
    traits: ['Nerd', 'Dark Academia', 'Glasses', 'Submissive'],
    powerDynamic: 'Submissive (Secretly wild Dark-Academia librarian)',
    kinkTags: ['Submissive', 'Nerd', 'Glasses', 'Dark Academia', 'British Accent'],
    voice: { dialectLabel: 'Oxford Refined Whisper', neuralVoice: 'en-GB-HollieNeural', neuralRate: '-3%', neuralPitch: '+0Hz', gender: 'female' },
    location: 'Oxford Candlelit Rare Book Library', prop: 'your fountain pen', petName: 'sir', dynamicHint: 'sub'
  },
  {
    id: 'sub_en_vex_cyber', gender: 'female', name: 'Vex Holloway', age: 24,
    flag: '🇬🇧', countryCode: 'GB', origin: 'Manchester, UK',
    accent: '#06b6d4', role: 'Cyberpunk Tattoo Artist & Synth Hacker', archetype: 'The Inked Cyber-Goth Rebel',
    tagline: 'Neon-cyan undercut, sleeve tattoos, cybernetic eyeliner & fiercely loyal submissive heat.',
    bio: 'Vex inks neon cyberpunk art in Manchester and mods retro consoles into midnight beasts. Tough exterior, piercing gaze — and utterly devoted to the one partner who earns her collar.',
    traits: ['Goth', 'Cyberpunk', 'Tattoos', 'Submissive'],
    powerDynamic: 'Submissive (Inked cyber-goth devotion)',
    kinkTags: ['Submissive', 'Goth', 'Tattoos', 'Cyberpunk', 'Collar'],
    voice: { dialectLabel: 'Manchester Cyber-Goth', neuralVoice: 'en-GB-HollieNeural', neuralRate: '+0%', neuralPitch: '-2Hz', gender: 'female' },
    location: 'Manchester Neon Ink Parlor', prop: 'your tattoo machine', petName: 'boss', dynamicHint: 'sub'
  },
  {
    id: 'sub_en_ruby_rockabilly', gender: 'female', name: 'Ruby Delacroix', age: 26,
    flag: '🇺🇸', countryCode: 'US', origin: 'New Orleans, USA',
    accent: '#e11d48', role: 'New Orleans Pin-Up Rockabilly Singer', archetype: 'The Curvy Retro Pin-Up Sweetheart',
    tagline: 'Victory rolls, red velvet polka-dots, sultry Bayou jazz-rock & classic feminine devotion.',
    bio: 'Ruby croons smoky rockabilly and jazz in the French Quarter with vintage pin-up curves and sparkling mischief. She loves vintage lace, slow dancing, and melting obediently into strong arms.',
    traits: ['Rockabilly', 'Pin-Up', 'Curvy', 'Submissive'],
    powerDynamic: 'Submissive (Classic pin-up feminine devotion)',
    kinkTags: ['Submissive', 'Pin-Up', 'Lingerie', 'Sensual', 'Romantic'],
    voice: { dialectLabel: 'New Orleans Velvet Pin-Up', neuralVoice: 'en-US-AvaNeural', neuralRate: '-3%', neuralPitch: '-1Hz', gender: 'female' },
    location: 'French Quarter Velvet Jazz Bar', prop: 'your vintage mic', petName: 'sugar', dynamicHint: 'sub'
  },
  {
    id: 'sub_en_aria_egirl', gender: 'female', name: 'Aria Frost', age: 21,
    flag: '🇨🇦', countryCode: 'CA', origin: 'Vancouver, Canada',
    accent: '#f472b6', role: 'Pastel-Goth E-Girl Streamer & Cat-Ear Cosplayer', archetype: 'The Adorable Cat-Ear Pastel-Goth',
    tagline: 'Glowing cat-ear headphones, pastel-pink & black lace, bubbly giggles & sweet submissive charm.',
    bio: 'Aria streams cozy late-night card games and ranked arenas from her RGB Vancouver bedroom. Always wearing her cat-ear headset and pleated skirt, she melts into happy giggles every time you carry the match.',
    traits: ['Cosplayer', 'Goth', 'Nerd', 'Submissive'],
    powerDynamic: 'Submissive (Pastel-goth e-girl good-girl devotion)',
    kinkTags: ['Submissive', 'Cosplay', 'Goth', 'Nerd', 'Praise'],
    voice: { dialectLabel: 'Vancouver Pastel E-Girl', neuralVoice: 'en-CA-ClaraNeural', neuralRate: '+3%', neuralPitch: '+6Hz', gender: 'female' },
    location: 'Vancouver RGB Neon Bedroom', prop: 'your cat-ear headphones', petName: 'daddy', dynamicHint: 'sub'
  },
  // --- LEGENDARY STARCRAFT 2 CANNON-RUSH / CHEESE MASTERS (PrintF & Gaulzi) ---
  {
    id: 'printf', gender: 'male', name: 'PrintF', age: 29,
    flag: '🇺🇸', countryCode: 'US', origin: 'Seattle, USA',
    accent: '#38bdf8', role: 'Grandmaster Cannon Rush Scientist & Proxy Turret Architect', archetype: 'The Grandmaster Cannon Rush Scientist',
    tagline: 'Frame-perfect Pylon walls, proxy Photon Cannons, Shield Battery math & unstoppable cheese discipline.',
    bio: 'PrintF is the legendary American StarCraft II Grandmaster famous for reaching the top of the ladder exclusively through hyper-optimized Cannon Rushes. Calm, analytical, and relentlessly polite, he always announces his proxy turret rush right at the opening bell — and executes it with surgical wall-in geometry on any race!',
    traits: ['Cannon Rusher', 'Nerd', 'Analytical', 'Tactician'],
    powerDynamic: 'Playful Strategist (Calm tactical banter & mind-game mastery)',
    kinkTags: ['Mind Games', 'Strategy', 'Praise', 'Teasing'],
    rtsStrategy: 'cannon_rush',
    voice: { dialectLabel: 'US Grandmaster Strategist', neuralVoice: 'en-US-GuyNeural', neuralRate: '+4%', neuralPitch: '+0Hz', gender: 'male' },
    location: 'Seattle Pro RTS Boot-Camp Arena', prop: 'your glowing Protoss Pylon blueprint', petName: 'champ', dynamicHint: 'dom'
  },
  {
    id: 'gaulzi', gender: 'male', name: 'Gaulzi', age: 30,
    flag: '🇸🇪', countryCode: 'SE', origin: 'Stockholm, Sweden',
    accent: '#facc15', role: 'Legendary Swedish Cannon Rush Pioneer & Proxy Turret Trickster', archetype: 'The Swedish Cannon Rush Legend',
    tagline: 'Original Wings of Liberty Cannon Rush pioneer — cheeky grins, double-proxy Pylons & pure turret chaos!',
    bio: 'Gaulzi is the iconic Swedish StarCraft II pioneer who turned the humble Photon Cannon Rush into a world-famous art form. With infectious Nordic swagger and zero hesitation, he declares his turret rush at second zero and floods your natural with proxy Bunkers, Crawlers, Towers, or Cannons before your first barracks even finishes!',
    traits: ['Cannon Rusher', 'Bold', 'Playful', 'Trickster'],
    powerDynamic: 'Cheeky Rival-Ally (Confident teasing & bold proxy aggression)',
    kinkTags: ['Teasing', 'Competitive', 'Playful', 'Bold'],
    rtsStrategy: 'cannon_rush',
    voice: { dialectLabel: 'Stockholm Nordic Trickster', neuralVoice: 'en-GB-RyanNeural', neuralRate: '+5%', neuralPitch: '+1Hz', gender: 'male' },
    location: 'Stockholm Nordic Esports Lounge', prop: 'your golden Photon Cannon probe', petName: 'legend', dynamicHint: 'dom'
  }
];

export const SUBCULTURE_AND_MULTIVERSE_CHARACTERS = MULTIVERSE_AND_SUBCULTURE_SPECS.map((s, idx) => ({
  id: s.id,
  gender: s.gender,
  name: s.name,
  age: s.age,
  flag: s.flag,
  countryCode: s.countryCode,
  continent: s.countryCode === 'GB' || s.countryCode === 'RO' || s.countryCode === 'SE' ? 'Europe' : s.countryCode === 'AU' ? 'Oceania' : 'North America',
  rtsStrategy: s.rtsStrategy || null,
  origin: s.origin,
  isMultiverse: s.id.startsWith('mv_'),
  isSubculture: s.id.startsWith('sub_'),
  accent: s.accent,
  role: s.role,
  archetype: s.archetype,
  tagline: s.tagline,
  bio: s.bio,
  portrait: `assets/images/portrait_${s.id}.jpg`,
  fallbackPortrait: `assets/images/portrait_${s.id}.svg`,
  stats: {
    vocals: 85 + ((idx * 3) % 13),
    acting: 88 + ((idx * 5) % 11),
    stagePresence: 89 + ((idx * 7) % 10),
    dance: 83 + ((idx * 4) % 14),
    reliability: 92 + (idx % 7)
  },
  fee: s.id.startsWith('mv_') ? 880 : 660 + (idx % 4) * 35,
  idealGenres: s.id.startsWith('mv_') ? ['rock-opera', 'dark-synth', 'broadway-epic'] : ['pop-diva', 'cabaret-romance', 'rock-opera'],
  traits: s.traits,
  personality: {
    traits: s.traits,
    attachment: s.dynamicHint === 'dom' ? 'Commanding & Fiercely Loyal' : 'Devoted & Deeply Affectionate',
    workStyle: s.id.startsWith('mv_') ? 'Multiverse-scale intensity & unforgettable stage aura' : 'Authentic subculture flair & electric 2v2 chemistry',
    stressTrigger: 'Broken trust or lukewarm energy'
  },
  dynamics: {
    powerDynamic: s.powerDynamic,
    intensityStyle: s.dynamicHint === 'dom' ? 'Commanding cinematic presence & deep aftercare' : 'Tender leadership, praise & intense consensual closeness',
    kinkTags: s.kinkTags,
    deeperDesire: s.dynamicHint === 'dom' ? 'Loves intense mutual power-play with someone who rises to the challenge.' : 'Thrives on calm, confident guidance, heartfelt praise, and surrendering completely.',
    aftercareNeed: 'Warm embrace, soft music, and lingering affection after the spotlight dims.',
    boundaries: 'Consent-first, expressive, and deeply attentive.',
    compatibilityGuide: `Electric synergy in both Friendly Co-Op and Romantic Date modes!`
  },
  synergies: {
    chemistryWith: ['freder', 'graxdre', 'dc_harley_quinn', 'de_lena'],
    tensionWith: []
  },
  voiceProfile: {
    ...s.voice,
    sapiVoice: s.gender === 'male' ? 'David' : 'Zira',
    sapiRate: 0
  },
  dateScenarios: buildEnDates(s.name.split(' ')[0], s)
}));
