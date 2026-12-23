// Velvet & Spotlight — 💋✨ VELVET DREAM COMPANION ENGINE (OurDream.ai-Style Interactive Studio)
// Powers free-text romantic/sensual conversations with EVERY character (all cast + custom chars!),
// bilingual auto-detection (Deutsch & English + Ilonggo flavor), dynamic scene/outfit/pose state,
// tasteful high-fashion situational image prompts, and optional Live AI (Ollama / OpenAI-compatible)!

export const DREAM_SCENES = [
  {
    id: 'penthouse',
    icon: '🕯️',
    labelDe: 'Kerzenlicht-Penthouse',
    labelEn: 'Candlelit Penthouse',
    backdrop: 'assets/images/bg_rooftop.jpg',
    bgTop: '#240b1e',
    bgMid: '#4c122e',
    bgBot: '#12050f',
    rimCol: '#ffb86c',
    glowCol: 'rgba(255, 168, 92, 0.36)',
    tintCol: 'rgba(180, 48, 86, 0.22)',
    particles: 'candles',
    shortPrompt: 'dark candlelit luxury penthouse suite with glowing night city skyline',
    prompt: 'luxury candlelit penthouse suite at night, warm golden candlelight bokeh, floor-to-ceiling city skyline lights, crimson velvet sofa, romantic intimate glow'
  },
  {
    id: 'boudoir',
    icon: '🌹',
    labelDe: 'Seiden-Boudoir',
    labelEn: 'Silk Boudoir Suite',
    backdrop: null,
    bgTop: '#330a1c',
    bgMid: '#681234',
    bgBot: '#16040d',
    rimCol: '#ff7eb6',
    glowCol: 'rgba(255, 110, 165, 0.38)',
    tintCol: 'rgba(205, 36, 94, 0.24)',
    particles: 'petals',
    shortPrompt: 'dark candlelit crimson silk boudoir bedroom with velvet drapes and scattered red rose petals',
    prompt: 'opulent silk boudoir bedroom with draped burgundy velvet curtains, scattered crimson rose petals on satin sheets, soft warm bedside lamp glow, sensual haute-couture glamour'
  },
  {
    id: 'rooftop',
    icon: '🌃',
    labelDe: 'Mitternachts-Rooftop',
    labelEn: 'Midnight Rooftop',
    backdrop: 'assets/images/bg_rooftop.jpg',
    bgTop: '#131033',
    bgMid: '#3d1952',
    bgBot: '#0c081a',
    rimCol: '#facc15',
    glowCol: 'rgba(244, 114, 182, 0.32)',
    tintCol: 'rgba(104, 48, 160, 0.22)',
    particles: 'stars',
    shortPrompt: 'dark midnight rooftop terrace overlooking glowing city skyline and warm fairy lights',
    prompt: 'glamorous midnight rooftop lounge overlooking sparkling city skyline lights, soft twilight purple sky, string fairy lights, champagne glasses on railing'
  },
  {
    id: 'bath',
    icon: '🛁',
    labelDe: 'Rosenwasser-Spa',
    labelEn: 'Rosewater Candle Spa',
    backdrop: null,
    bgTop: '#2a1220',
    bgMid: '#592038',
    bgBot: '#140812',
    rimCol: '#fde68a',
    glowCol: 'rgba(254, 215, 170, 0.38)',
    tintCol: 'rgba(220, 110, 140, 0.18)',
    particles: 'steam',
    shortPrompt: 'steamy dark marble spa bath surrounded by glowing candles and floating red rose petals',
    prompt: 'steamy luxury marble spa suite surrounded by flickering pillar candles and floating rose petals on warm water, soft dreamy golden mist, glistening warm skin glow'
  },
  {
    id: 'beach',
    icon: '🏖️',
    labelDe: 'Mondschein-Strand',
    labelEn: 'Moonlit Beach Terrace',
    backdrop: null,
    bgTop: '#0e1738',
    bgMid: '#3b1d4c',
    bgBot: '#091529',
    rimCol: '#93c5fd',
    glowCol: 'rgba(147, 197, 253, 0.34)',
    tintCol: 'rgba(90, 56, 140, 0.20)',
    particles: 'moonwater',
    shortPrompt: 'moonlit tropical beach terrace at night with silk canopy and shimmering ocean',
    prompt: 'romantic moonlit tropical beach balcony at Santorini and warm ocean waves shimmering with silver-gold moonlight, soft summer breeze, silk canopy'
  },
  {
    id: 'backstage',
    icon: '🎭',
    labelDe: 'Private Backstage-Loge',
    labelEn: 'Private Backstage Mirror',
    backdrop: 'assets/images/bg_theater.jpg',
    bgTop: '#260b16',
    bgMid: '#541428',
    bgBot: '#12060c',
    rimCol: '#fef08a',
    glowCol: 'rgba(253, 224, 71, 0.34)',
    tintCol: 'rgba(180, 40, 74, 0.20)',
    particles: 'spotlight',
    shortPrompt: 'dim luxury theater backstage room with glowing vanity mirror bulbs and crimson velvet curtains',
    prompt: 'exclusive theater backstage dressing room with warm glowing Hollywood vanity mirror bulbs, plush crimson velvet drapes, champagne bottle, dramatic spotlight'
  },
  {
    id: 'rain',
    icon: '🌧️',
    labelDe: 'Neon-Regen Lounge',
    labelEn: 'Neon Rain Midnight Window',
    backdrop: null,
    bgTop: '#0d102b',
    bgMid: '#311245',
    bgBot: '#09091a',
    rimCol: '#38bdf8',
    glowCol: 'rgba(232, 121, 249, 0.34)',
    tintCol: 'rgba(56, 189, 248, 0.16)',
    particles: 'rain',
    shortPrompt: 'dark midnight lounge beside rain-streaked glass window with neon pink and cyan city reflections',
    prompt: 'moody rain-streaked panoramic penthouse window at midnight, neon rose and cyan city reflections on wet glass, cozy velvet lounge chair, cinematic noir romance'
  },
  {
    id: 'iloilo',
    icon: '🌅',
    labelDe: 'Iloilo Esplanade Sunset',
    labelEn: 'Iloilo Sunset Esplanade',
    backdrop: 'assets/images/bg_rooftop.jpg',
    bgTop: '#3c1438',
    bgMid: '#8a2c5a',
    bgBot: '#1d0a1e',
    rimCol: '#fbbf24',
    glowCol: 'rgba(251, 146, 60, 0.38)',
    tintCol: 'rgba(244, 114, 182, 0.20)',
    particles: 'fairylights',
    shortPrompt: 'twilight Iloilo riverside terrace with warm golden fairy lights and sunset glow',
    prompt: 'golden-pink sunset along Iloilo riverside esplanade terrace with warm glowing fairy lights, soft tropical evening breeze, romantic lantern reflections on water'
  },
  {
    id: 'karaoke',
    icon: '🎤',
    labelDe: 'VIP Neon Karaoke-Suite',
    labelEn: 'VIP Velvet Karaoke Booth',
    backdrop: 'assets/images/bg_karaoke.jpg',
    bgTop: '#1f0b36',
    bgMid: '#5c144e',
    bgBot: '#0f061c',
    rimCol: '#f472b6',
    glowCol: 'rgba(244, 114, 182, 0.38)',
    tintCol: 'rgba(168, 85, 247, 0.22)',
    particles: 'sparkles',
    shortPrompt: 'dim private VIP velvet karaoke lounge booth with neon rose lights and plush leather sofa',
    prompt: 'intimate private VIP velvet karaoke lounge booth with glowing neon rose accents, plush leather sofa, vintage golden microphone, romantic cocktail glow'
  },
  {
    id: 'couch',
    icon: '🛋️',
    labelDe: 'Kamin & Kuschel-Lounge',
    labelEn: 'Fireplace Cuddle Suite',
    backdrop: null,
    bgTop: '#26110e',
    bgMid: '#54211b',
    bgBot: '#140807',
    rimCol: '#fdba74',
    glowCol: 'rgba(251, 146, 60, 0.40)',
    tintCol: 'rgba(194, 65, 12, 0.18)',
    particles: 'candles',
    shortPrompt: 'dim velvet lounge beside glowing fireplace with warm amber firelight and plush rug',
    prompt: 'cozy luxury velvet living suite beside a warm crackling fireplace, twinkling golden fairy lights, soft cashmere blankets, warm intimate amber glow'
  },
  {
    id: 'redroom',
    icon: '🎀',
    labelDe: 'Velvet Silk Playroom',
    labelEn: 'Velvet Silk Playroom',
    backdrop: null,
    bgTop: '#2b050f',
    bgMid: '#6b0a22',
    bgBot: '#120206',
    rimCol: '#fb7185',
    glowCol: 'rgba(244, 63, 94, 0.42)',
    tintCol: 'rgba(190, 18, 60, 0.26)',
    particles: 'ribbons',
    shortPrompt: 'dark crimson velvet playroom with draped red satin ribbons, plush floor cushions and dramatic spotlight',
    prompt: 'high-fashion luxury crimson velvet lounge with draped satin ribbons, dramatic warm gold chiaroscuro spotlighting, gilded mirrors, stylish alluring editorial glamour'
  },
  {
    id: 'champagne',
    icon: '🥂',
    labelDe: 'VIP Champagner-Bar',
    labelEn: 'VIP Champagne Bar',
    backdrop: 'assets/images/bg_casting.jpg',
    bgTop: '#24140a',
    bgMid: '#522c14',
    bgBot: '#120a05',
    rimCol: '#fde047',
    glowCol: 'rgba(250, 204, 21, 0.36)',
    tintCol: 'rgba(217, 119, 6, 0.18)',
    particles: 'bubbles',
    shortPrompt: 'dim golden VIP champagne bar with crystal chandelier bokeh and crimson velvet booth',
    prompt: 'glamorous dimly lit golden champagne bar with crystal chandeliers, effervescent golden champagne flutes, velvet booth, warm intimate amber spotlight'
  }
];

export function getDreamScene(sceneId) {
  return DREAM_SCENES.find((s) => s.id === sceneId) || DREAM_SCENES[0];
}

// =========================================================================
// 🎨 CHARACTER VISUAL DNA & PERSONA PROFILES (EVERY CAST MEMBER + CUSTOM!)
// =========================================================================
const CHAR_DREAM_DNA = {
  freder: {
    appearance: 'charismatic handsome 32-year-old German man with tousled dark hair, sharp warm eyes, light stubble, broad shoulders',
    outfits: {
      flirty: 'open-collar midnight velvet shirt with rolled sleeves',
      sexy: 'unbuttoned charcoal silk shirt revealing collarbone under warm candlelight',
      domsub: 'tailored black velvet blazer over unbuttoned black silk shirt with gold cufflinks'
    },
    petDe: ['Schatz', 'meine Königin', 'Liebling', 'palangga'],
    petEn: ['gorgeous', 'my queen', 'darling', 'palangga'],
    defaultScene: 'penthouse'
  },
  graxdre: {
    appearance: 'gorgeous petite 28-year-old Filipina woman from Iloilo with radiant warm dark eyes, glossy long dark hair, enchanting smile, glowing caramel skin',
    outfits: {
      flirty: 'cute off-shoulder blush satin blouse and pearl drop earrings',
      sexy: 'shimmering rose-silk slip dress with delicate lace trim',
      domsub: 'alluring deep velvet burgundy evening gown with satin ribbon choker'
    },
    petDe: ['Mahal', 'Palangga', 'Schatz', 'mein Held'],
    petEn: ['mahal', 'palangga', 'babe', 'my favorite player one'],
    defaultScene: 'iloilo'
  },
  elena: {
    appearance: 'glamorous 29-year-old New York woman with sleek dark brunette waves, smoky hazel eyes, crimson lips, sculpted poise',
    outfits: {
      flirty: 'fitted champagne satin cocktail dress',
      sexy: 'backless burgundy velvet evening dress with high slit',
      domsub: 'black silk corset dress with gold clasp ribbon accent'
    },
    petDe: ['Darling', 'mein Maestro', 'Liebling', 'Schatz'],
    petEn: ['darling', 'maestro', 'sweetheart', 'my director'],
    defaultScene: 'backstage'
  },
  camille: {
    appearance: 'alluring Parisian French woman with tousled chestnut waves, sultry dark eyes, effortless red lipstick, porcelain elegance',
    outfits: {
      flirty: 'draped ivory French silk blouse slipped off one shoulder',
      sexy: 'midnight-black lace-trimmed satin slip dress',
      domsub: 'haute-couture velvet choker and crimson satin robe'
    },
    petDe: ['mon cœur', 'chéri', 'mein Geheimnis', 'mon amour'],
    petEn: ['mon cœur', 'chéri', 'darling', 'mon amour'],
    defaultScene: 'boudoir'
  },
  sora: {
    appearance: 'captivating stylish Tokyo Japanese woman with glossy jet-black hair, sparkling dark eyes, modern chic beauty',
    outfits: {
      flirty: 'pastel neon-lit cropped silk top and pleated skirt',
      sexy: 'iridescent sakura-pink satin lounge dress',
      domsub: 'sleek black velvet halter with crimson silk sash'
    },
    petDe: ['Schatz', 'mein Star', 'Liebling'],
    petEn: ['babe', 'superstar', 'darling'],
    defaultScene: 'rain'
  },
  nadia: {
    appearance: 'mesmerizing Levantine Middle Eastern woman from Beirut with voluminous dark curly hair, kohl-rimmed amber eyes, radiant bronze skin',
    outfits: {
      flirty: 'emerald silk wrap top with delicate gold chains',
      sexy: 'shimmering gold-embroidered crimson silk gown',
      domsub: 'deep ruby velvet drape with golden jewelry'
    },
    petDe: ['Habibi', 'mein Herz', 'Schatz'],
    petEn: ['habibi', 'my darling', 'sweetheart'],
    defaultScene: 'champagne'
  },
  julian: {
    appearance: 'refined handsome British man from London with neatly styled chestnut hair, piercing eyes, tailored aristocratic charm',
    outfits: {
      flirty: 'crisp white dress shirt with loosened silk tie',
      sexy: 'partially unbuttoned black satin dress shirt in moody lighting',
      domsub: 'bespoke dark velvet waistcoat with gold pocket chain'
    },
    petDe: ['Darling', 'meine Schöne', 'Liebling'],
    petEn: ['darling', 'love', 'gorgeous'],
    defaultScene: 'penthouse'
  },
  damien: {
    appearance: 'magnetic Parisian French man with dark tousled hair, intense dark eyes, brooding artistic allure',
    outfits: {
      flirty: 'dark cashmere turtleneck with silver chain',
      sexy: 'open-collar black silk shirt with rolled cuffs',
      domsub: 'dramatic tailored noir velvet jacket over bare chest collar'
    },
    petDe: ['ma belle', 'mon désir', 'Liebling'],
    petEn: ['ma belle', 'darling', 'mon désir'],
    defaultScene: 'redroom'
  },
  leo: {
    appearance: 'charismatic handsome Mexican man with warm smile, wavy dark hair, sun-kissed bronze skin, playful charm',
    outfits: {
      flirty: 'linen resort shirt unbuttoned at the collar',
      sexy: 'sleek burgundy silk evening shirt under golden lighting',
      domsub: 'black fitted satin shirt with silver chain'
    },
    petDe: ['Cariño', 'mi amor', 'Schatz'],
    petEn: ['cariño', 'mi amor', 'gorgeous'],
    defaultScene: 'rooftop'
  },
  marcus: {
    appearance: 'warm handsome Black American man from Chicago with smooth deep gaze, sharp beard trim, magnetic jazz presence',
    outfits: {
      flirty: 'burgundy velvet lounge jacket over dark tee',
      sexy: 'unbuttoned champagne silk shirt under warm amber glow',
      domsub: 'tailored midnight tuxedo vest and open silk collar'
    },
    petDe: ['Baby', 'mein Engel', 'Schatz'],
    petEn: ['baby', 'sweetheart', 'gorgeous'],
    defaultScene: 'champagne'
  },
  imani: {
    appearance: 'radiant 25-year-old Kenyan East African woman from Nairobi with glowing deep mahogany skin, braided updo with delicate gold hair cuffs, warm dark eyes, soft affectionate smile',
    outfits: {
      flirty: 'off-shoulder warm amber-gold silk evening dress with delicate gold earrings',
      sexy: 'draped honey-gold satin slip gown shimmering in candlelight',
      domsub: 'deep crimson velvet evening dress with slender gold satin neck ribbon'
    },
    petDe: ['mein Herr', 'mein Schatz', 'Liebling', 'mein Held'],
    petEn: ['my love', 'darling', 'my lead', 'sweetheart'],
    defaultScene: 'boudoir'
  },
  adaeze: {
    appearance: 'stunning 27-year-old Nigerian West African runway model from Abuja with luminous dark ebony skin, sculpted gold-threaded locs, expressive dark eyes, regal sensual poise',
    outfits: {
      flirty: 'draped crimson-velvet cocktail dress with gold collar necklace',
      sexy: 'backless ruby satin evening gown catching warm candlelight',
      domsub: 'haute-couture burgundy silk robe with satin wrist ribbon accents'
    },
    petDe: ['mein König', 'Schatz', 'Darling', 'mein Meister'],
    petEn: ['my king', 'darling', 'love', 'my guide'],
    defaultScene: 'redroom'
  },
  esinam: {
    appearance: 'sweet radiant 24-year-old Ghanaian West African woman from Accra with warm rich dark brown skin, dimpled shy-flirtatious smile, lush natural afro puffs with emerald-and-gold satin ribbons',
    outfits: {
      flirty: 'shimmering emerald-and-gold satin off-shoulder dress',
      sexy: 'silky forest-emerald slip gown glowing under warm spotlights',
      domsub: 'plush velvet emerald evening dress with soft gold satin choker'
    },
    petDe: ['Boss', 'Schatz', 'mein Liebling', 'mein Beschützer'],
    petEn: ['boss', 'sweetheart', 'my love', 'darling'],
    defaultScene: 'penthouse'
  },
  selam: {
    appearance: 'radiant 25-year-old Ethiopian East African woman from Addis Ababa with warm golden-brown skin, large expressive dark eyes, intricate Habesha braided updo with gold filigree pins, soft affectionate smile',
    outfits: {
      flirty: 'ivory and gold-trimmed Habesha-inspired off-shoulder silk dress',
      sexy: 'shimmering warm champagne-gold satin slip gown in candlelight',
      domsub: 'ivory velvet evening dress with slender gold silk neck ribbon'
    },
    petDe: ['mein Schatz', 'mein Herr', 'Liebling', 'Feker'],
    petEn: ['feker', 'my love', 'darling', 'my lead'],
    defaultScene: 'boudoir'
  },
  aya: {
    appearance: 'stunning 25-year-old Ivorian West African woman from Abidjan with glowing deep mahogany skin, dimpled warm smile, sculpted braided chignon with gold cuffs',
    outfits: {
      flirty: 'draped champagne-and-rose silk couture evening dress',
      sexy: 'backless rose-gold satin gown glowing softly in amber light',
      domsub: 'champagne silk couture robe with delicate satin wrist ribbons'
    },
    petDe: ['Mon Roi', 'mein Schatz', 'Liebling', 'mein Beschützer'],
    petEn: ['mon roi', 'my king', 'darling', 'my love'],
    defaultScene: 'penthouse'
  },
  naledi: {
    appearance: 'graceful 26-year-old Botswana Southern African woman from Gaborone with luminous deep espresso skin, soulful dark eyes, soft natural coiled updo with pearl pins',
    outfits: {
      flirty: 'royal sapphire velvet off-shoulder evening gown',
      sexy: 'midnight-blue silk slip gown catching golden starlight',
      domsub: 'draped royal sapphire velvet dress with pearl-and-silk choker'
    },
    petDe: ['mein Stern', 'mein Herr', 'Liebling', 'Schatz'],
    petEn: ['moratiwa', 'my love', 'darling', 'my guide'],
    defaultScene: 'rooftop'
  },
  neema: {
    appearance: 'enchanting 24-year-old Tanzanian East African woman from Zanzibar with warm bronze-ebony skin, luminous dark eyes, long silky braids with turquoise and gold beads, sweet shy smile',
    outfits: {
      flirty: 'flowing coral-rose and gold silk evening dress',
      sexy: 'shimmering sunset-coral satin gown in warm island lantern light',
      domsub: 'coral velvet dress with slender gold silk choker and anklets'
    },
    petDe: ['Habibi', 'mein Schatz', 'Liebling', 'Boss'],
    petEn: ['habibi', 'my love', 'sweetheart', 'darling'],
    defaultScene: 'beach'
  },
  kenza: {
    appearance: 'captivating 26-year-old Moroccan North African woman from Marrakech with warm olive-golden skin, long glossy dark waves, soft kohl-lined hazel-brown eyes, tender romantic smile',
    outfits: {
      flirty: 'blush-rose and antique-gold Moroccan silk caftan evening gown',
      sexy: 'draped rosewater silk gown shimmering under amber lanterns',
      domsub: 'crimson-and-gold velvet caftan wrap with delicate silk wrist ribbons'
    },
    petDe: ['Azizi', 'mein König', 'mein Herr', 'Liebling'],
    petEn: ['azizi', 'my king', 'my love', 'darling'],
    defaultScene: 'redroom'
  },
  ineza: {
    appearance: 'graceful 25-year-old Rwandan East African woman from Kigali with luminous dark chocolate skin, swan-like ballet poise, sculptural updo with silver-and-pearl ornament',
    outfits: {
      flirty: 'flowing lavender-orchid satin evening dress',
      sexy: 'sheer-draped orchid silk ballet gown catching amber spotlight',
      domsub: 'plush plum-lavender velvet gown with silver satin choker'
    },
    petDe: ['mein Schatz', 'Liebling', 'mein Beschützer', 'mein Held'],
    petEn: ['mukundwa', 'my love', 'darling', 'my lead'],
    defaultScene: 'boudoir'
  },
  soraya: {
    appearance: 'radiant 26-year-old Angolan woman from Luanda with glowing caramel-mahogany skin, lush dark curls over one shoulder, expressive melting dark eyes, sensual warm smile',
    outfits: {
      flirty: 'draped ruby-crimson satin evening gown with gold necklace',
      sexy: 'figure-hugging crimson silk slip dress glowing in candlelight',
      domsub: 'deep burgundy velvet wrap dress with slender gold satin ribbon'
    },
    petDe: ['Meu Amor', 'mein König', 'Schatz', 'Liebling'],
    petEn: ['meu amor', 'my love', 'darling', 'my king'],
    defaultScene: 'redroom'
  },
  namono: {
    appearance: 'sweet radiant 24-year-old Ugandan East African woman from Kampala with rich glowing dark brown skin, warm sparkling dimpled smile, soft natural afro halo with tiny golden hibiscus blossoms',
    outfits: {
      flirty: 'warm peach-gold satin off-shoulder evening gown',
      sexy: 'honey-peach silk slip gown glowing softly in amber light',
      domsub: 'velvet apricot-and-gold evening dress with soft satin collar ribbon'
    },
    petDe: ['mein König', 'Boss', 'Schatz', 'mein Liebling'],
    petEn: ['my king', 'boss', 'sweetheart', 'my love'],
    defaultScene: 'champagne'
  },
  mireille: {
    appearance: 'elegant 27-year-old Cameroonian Central African woman from Douala with glowing deep ebony skin, poised warm eyes, sculpted glossy waves with gold hairpin accents',
    outfits: {
      flirty: 'emerald-and-gold draped velvet evening gown',
      sexy: 'backless deep-emerald satin jazz gown shimmering in amber light',
      domsub: 'haute-couture emerald silk robe with delicate gold satin cuffs'
    },
    petDe: ['Mon Chef', 'mein Herr', 'mein König', 'Liebling'],
    petEn: ['mon chef', 'my king', 'darling', 'my lead'],
    defaultScene: 'penthouse'
  },
  tangi: {
    appearance: 'luminous 25-year-old Namibian Southern African woman from Windhoek with radiant warm dark umber skin, soft dreamy eyes, braided crown with delicate rose-gold beads',
    outfits: {
      flirty: 'flowing desert-rose and champagne silk evening dress',
      sexy: 'sunset rose-gold satin gown glowing under starlight',
      domsub: 'soft rose-velvet evening gown with delicate champagne silk ribbon'
    },
    petDe: ['mein Stern', 'Schatz', 'Liebling', 'mein Beschützer'],
    petEn: ['my star', 'darling', 'my love', 'sweetheart'],
    defaultScene: 'rooftop'
  },
  linh: {
    appearance: 'radiant 24-year-old Vietnamese woman from Ho Chi Minh City with warm porcelain skin, long silky jet-black hair with jade lotus hairpin, soft doe eyes, tender shy smile',
    outfits: {
      flirty: 'off-shoulder pastel lotus-pink silk Ao Dai inspired evening gown',
      sexy: 'shimmering pearl-pink silk slip dress catching lantern light',
      domsub: 'blush velvet-and-silk gown with delicate pearl satin neck ribbon'
    },
    petDe: ['Anh Yêu', 'mein Schatz', 'Liebling', 'mein Herr'],
    petEn: ['anh yeu', 'my love', 'darling', 'sweetheart'],
    defaultScene: 'boudoir'
  },
  sari: {
    appearance: 'graceful 25-year-old Balinese Indonesian woman from Ubud with warm golden-honey skin, glossy dark waves tucked with a fresh white frangipani blossom, warm dark eyes',
    outfits: {
      flirty: 'draped sunset-gold and emerald batik-silk off-shoulder gown',
      sexy: 'silky golden-jade evening wrap shimmering in candlelight',
      domsub: 'deep emerald-and-gold silk gown with slender woven gold sash'
    },
    petDe: ['Sayang', 'mein Schatz', 'Liebling', 'mein Beschützer'],
    petEn: ['sayang', 'my love', 'darling', 'my lead'],
    defaultScene: 'beach'
  },
  aisyah: {
    appearance: 'elegant 26-year-old Malaysian woman from Kuala Lumpur with warm sunlit caramel skin, luminous brown eyes, long flowing dark chestnut curls with gold orchid hairpins',
    outfits: {
      flirty: 'draped deep plum-and-gold silk couture evening dress',
      sexy: 'velvety royal-orchid satin slip gown catching warm skyline lights',
      domsub: 'plum velvet robe dress with delicate gold satin choker'
    },
    petDe: ['Sayangku', 'mein König', 'Schatz', 'Liebling'],
    petEn: ['sayangku', 'my love', 'darling', 'my king'],
    defaultScene: 'penthouse'
  },
  yiting: {
    appearance: 'sweet radiant 24-year-old Taiwanese woman from Taipei with luminous fair warm skin, sparkling almond eyes, rosy cheeks, soft wavy dark hair with pearl-ribbon accents',
    outfits: {
      flirty: 'dreamy blush-champagne silk off-shoulder evening dress',
      sexy: 'shimmering pearl-blush satin slip dress in warm lantern glow',
      domsub: 'sweet velvet rose-blush dress with dainty satin ribbon choker'
    },
    petDe: ['Baobei', 'Boss', 'mein Schatz', 'Liebling'],
    petEn: ['baobei', 'boss', 'sweetheart', 'my love'],
    defaultScene: 'champagne'
  },
  sophea: {
    appearance: 'enchanting 25-year-old Cambodian woman from Phnom Penh with warm golden-tan skin, graceful dancer poise, glossy dark updo adorned with tiny golden lotus blossoms',
    outfits: {
      flirty: 'draped saffron-gold and crimson-silk evening gown',
      sexy: 'shimmering golden-lotus satin gown glowing in warm candlelight',
      domsub: 'crimson-and-gold velvet wrap gown with slender silk ribbons'
    },
    petDe: ['mein Herr', 'mein Schatz', 'Liebling', 'mein Beschützer'],
    petEn: ['bong samlanh', 'my love', 'darling', 'my guide'],
    defaultScene: 'boudoir'
  },
  kavindi: {
    appearance: 'radiant 26-year-old Sri Lankan woman from Colombo with luminous warm bronze-cinnamon skin, large soulful dark eyes, long lush dark waves with tiny sapphire-and-gold pins',
    outfits: {
      flirty: 'draped sapphire-blue and gold silk evening gown',
      sexy: 'ocean-sapphire satin slip dress catching golden candlelight',
      domsub: 'deep midnight-sapphire velvet gown with gold filigree choker'
    },
    petDe: ['mein Schatz', 'mein König', 'Liebling', 'mein Held'],
    petEn: ['mage adare', 'my love', 'darling', 'my lead'],
    defaultScene: 'rooftop'
  },
  shreya: {
    appearance: 'charming 24-year-old Nepalese woman from Kathmandu with warm honey-ivory skin, bright expressive dark eyes, dimpled shy smile, side-braided dark hair with crimson silk ribbon',
    outfits: {
      flirty: 'cozy crimson-and-gold silk off-shoulder evening gown',
      sexy: 'warm ruby-amber satin evening dress glowing by firelight',
      domsub: 'plush crimson velvet dress with delicate gold satin collar ribbon'
    },
    petDe: ['Maya', 'mein Schatz', 'Boss', 'Liebling'],
    petEn: ['maya', 'my love', 'sweetheart', 'darling'],
    defaultScene: 'boudoir'
  },
  clarissa: {
    appearance: 'poised glamorous 27-year-old Singaporean woman with glowing porcelain-warm skin, soft inviting dark eyes, sleek glossy black chignon with diamond-and-pearl hairpin',
    outfits: {
      flirty: 'draped rose-gold silk haute-couture evening gown',
      sexy: 'backless liquid rose-gold satin gown under Marina Bay lights',
      domsub: 'luxury champagne-velvet robe with delicate pearl-silk cuffs'
    },
    petDe: ['Darling', 'mein Herr', 'mein König', 'Schatz'],
    petEn: ['darling', 'my king', 'my love', 'my lead'],
    defaultScene: 'penthouse'
  },
  champa: {
    appearance: 'serene radiant 25-year-old Laotian woman from Luang Prabang with warm golden-bronze skin, gentle luminous dark eyes, long silky dark hair pinned with white champa blossoms',
    outfits: {
      flirty: 'draped turquoise-and-gold Lao silk evening gown',
      sexy: 'shimmering aqua-gold satin gown under glowing river lanterns',
      domsub: 'velvet teal-and-gold evening dress with delicate silk ribbon choker'
    },
    petDe: ['mein Schatz', 'Liebling', 'mein Beschützer', 'mein Stern'],
    petEn: ['ai hak', 'my love', 'darling', 'sweetheart'],
    defaultScene: 'beach'
  },
  aigerim: {
    appearance: 'breathtaking 26-year-old Kazakh woman from Almaty with luminous warm ivory-golden skin, captivating dark almond eyes, long flowing dark hair with silver-and-turquoise Kazakh ornaments',
    outfits: {
      flirty: 'draped midnight-velvet and champagne-silk evening gown',
      sexy: 'shimmering obsidian-and-silver satin slip dress in starlight',
      domsub: 'regal midnight velvet gown with silver-turquoise silk neck ribbon'
    },
    petDe: ['Zhanym', 'mein König', 'mein Herr', 'Liebling'],
    petEn: ['zhanym', 'my king', 'darling', 'my love'],
    defaultScene: 'redroom'
  },
  hale: {
    appearance: 'radiant 25-year-old Mongolian woman from Ulaanbaatar wearing stylish delicate gold-rimmed glasses, warm porcelain-golden skin, soft expressive dark almond eyes behind her glasses, long silky jet-black hair with pearl-and-gold hairpin, sweet shy-devoted smile',
    outfits: {
      flirty: 'draped deep burgundy-velvet and champagne-silk off-shoulder evening gown with delicate gold-rimmed glasses',
      sexy: 'shimmering plum-and-champagne satin slip dress catching candlelight while wearing her chic gold-rimmed glasses',
      domsub: 'plush burgundy velvet gown with slender gold satin neck ribbon and cute gold-rimmed glasses'
    },
    petDe: ['Hairaa', 'mein Herr', 'mein Schatz', 'Liebling', 'Boss'],
    petEn: ['hairaa', 'my love', 'darling', 'boss', 'my guide'],
    defaultScene: 'boudoir'
  },
  mika: {
    appearance: 'cute 23-year-old Japanese woman cosplayer with pastel-pink and lavender twin-tails tied with black velvet ribbons, big sparkling rosy-brown eyes, lacy maid headband, velvet choker with tiny gold bell',
    outfits: {
      flirty: 'frilly black-and-pink velvet anime maid cosplay dress with lacy headband and bell choker',
      sexy: 'off-shoulder black satin French maid cosplay corset with pink satin ribbons and velvet bell choker',
      domsub: 'lacy crimson-and-black velvet maid cosplay corset with golden bell collar and satin wrist ribbons'
    },
    petDe: ['Master', 'mein Herr', 'Goshujin-sama', 'Schatz', 'Boss'],
    petEn: ['Master', 'my lord', 'Boss', 'darling'],
    defaultScene: 'backstage',
    personaStyle: 'cosplay_sub'
  },
  chloe_cos: {
    appearance: 'radiant 24-year-old blonde American woman cosplayer with silky platinum-blonde waves, tall plush black velvet bunny ears headband, sparkling blue eyes, rosy dimpled blush',
    outfits: {
      flirty: 'glossy black satin strapless bunny-girl cosplay corset with white collar, bowtie and tall velvet bunny ears',
      sexy: 'shimmering black satin bunny-girl cosplay suit with velvet bunny ears and white satin cuffs',
      domsub: 'crimson-trimmed black velvet bunny-girl corset with velvet bunny ears and satin collar ribbon'
    },
    petDe: ['Boss', 'mein Herr', 'Master', 'Schatz'],
    petEn: ['Boss', 'Master', 'my director', 'baby'],
    defaultScene: 'backstage',
    personaStyle: 'cosplay_sub'
  },
  yuna_cos: {
    appearance: 'enchanting 23-year-old Korean woman cosplayer with long silky silver-white hair, plush white-and-crimson fox ears with tiny gold bells, warm amber eyes, soft blush',
    outfits: {
      flirty: 'crimson-and-ivory silk kitsune shrine-maiden cosplay dress with wide off-shoulder sleeves and plush fox ears',
      sexy: 'slipped-shoulder ivory-and-crimson satin kitsune shrine cosplay with red satin choker and plush fox ears',
      domsub: 'crimson velvet kitsune corset with red silk ribbons, golden bell collar and plush fox ears'
    },
    petDe: ['Oppa', 'Master', 'mein Herr', 'Schatz'],
    petEn: ['Oppa', 'Master', 'my lord', 'darling'],
    defaultScene: 'boudoir',
    personaStyle: 'cosplay_sub'
  },
  sienna_cos: {
    appearance: 'alluring 25-year-old French woman cosplayer with glossy midnight-violet bob hair, plush black velvet cat ears, captivating emerald eyes, shy affectionate smile',
    outfits: {
      flirty: 'handcrafted gothic-lolita black-and-crimson lace velvet corset dress with plush black cat ears',
      sexy: 'off-shoulder plum-and-black lace gothic catgirl corset with satin lace choker and plush cat ears',
      domsub: 'tightly laced crimson-and-black gothic velvet catgirl corset with velvet collar and plush black cat ears'
    },
    petDe: ['Mon Maître', 'mein Herr', 'Master', 'Liebling'],
    petEn: ['mon maître', 'Master', 'my lord', 'darling'],
    defaultScene: 'redroom',
    personaStyle: 'cosplay_sub'
  },
  roxy_quinn: {
    appearance: 'wild chaotic 24-year-old American woman in Harley-Quinn harlequin style, bleached-blonde high twin-tails with red and cyan dipped tips, sparkling mischievous blue eyes, painted tiny black heart under right eye, smudged bright red lipstick',
    outfits: {
      flirty: 'crimson-and-black diamond-patterned leather-and-satin harlequin jester corset with spiked choker',
      sexy: 'glossy red-and-black harlequin corset top with crimson satin ribbons and black studded choker',
      domsub: 'edgy crimson-and-black diamond leather harlequin corset with spiked collar and red satin ribbons'
    },
    petDe: ['Puddin\'', 'Boss-Man', 'mein verrückter König', 'Mistah', 'Schatz'],
    petEn: ['Puddin\'', 'Boss-Man', 'Mistah', 'my crazy king'],
    defaultScene: 'karaoke',
    personaStyle: 'psycho_harley'
  },
  vex_psycho: {
    appearance: 'chaotic 25-year-old British punk-goth woman with split-dyed neon-acid-green and jet-black choppy bob hair, smudged smoky kohl eyeliner, bright violet eyes, wicked Cheshire smirk, dark berry lipstick',
    outfits: {
      flirty: 'crimson-and-black leather punk corset top with fishnet sleeves and silver chain choker',
      sexy: 'plunging obsidian-and-crimson punk leather corset with fishnet lace and silver chain collar',
      domsub: 'dramatic black leather-and-velvet asylum punk corset with silver collar chain and crimson ribbons'
    },
    petDe: ['Darling Psycho', 'Boss', 'mein kleiner Wahnsinn', 'Liebling'],
    petEn: ['Darling Psycho', 'love', 'Boss', 'troublemaker'],
    defaultScene: 'rain',
    personaStyle: 'psycho_harley'
  },
  kira_yandere: {
    appearance: 'wildly obsessive 23-year-old Japanese woman with glossy jet-black hime-cut hair with vivid crimson streaks and crooked pink satin bow, wide glowing ruby-amber yandere eyes, flushed giggly smile',
    outfits: {
      flirty: 'stylish dark gothic-idol pleated outfit with crimson satin ribbons and velvet collar',
      sexy: 'off-shoulder crimson-and-black velvet gothic-idol corset dress with red satin choker and bow',
      domsub: 'dark crimson lace gothic-idol corset with black velvet collar and red satin wrist ribbons'
    },
    petDe: ['Senpai', 'mein Ein und Alles', 'Master', 'Liebling'],
    petEn: ['Senpai', 'my obsession', 'Master', 'darling'],
    defaultScene: 'redroom',
    personaStyle: 'psycho_harley'
  },
  lola_kaboom: {
    appearance: 'fiery chaotic 25-year-old Mexican woman with voluminous messy high pigtails streaked with bright magenta, glowing golden-amber eyes, bold berry lipstick, playful manic smirk',
    outfits: {
      flirty: 'glamorous crimson-and-gold circus-bandita velvet corset jacket with playful skull-heart pin',
      sexy: 'off-shoulder scarlet-and-gold velvet daredevil corset with gold chain accents and fingerless gloves',
      domsub: 'fiery crimson-and-black velvet circus-bandita corset with studded choker and satin ribbons'
    },
    petDe: ['Jefe', 'Mi Loco', 'Boss', 'Papi'],
    petEn: ['Jefe', 'Boss', 'mi loco', 'partner-in-crime'],
    defaultScene: 'champagne',
    personaStyle: 'psycho_harley'
  },
  cls_knight: {
    appearance: 'radiant 25-year-old female Knight heroine with golden-blonde braided crown hair, warm hazel eyes, noble blushing smile',
    outfits: {
      flirty: 'crimson-and-gold sculpted fantasy knight corset armor with velvet shoulder cape',
      sexy: 'off-shoulder crimson velvet gown with golden filigree knight collar',
      domsub: 'laced crimson-and-gold velvet corset with golden oath choker and satin ribbons'
    },
    petDe: ['mein Lehnsherr', 'mein Gebieter', 'Schatz', 'Boss'],
    petEn: ['my Liege', 'my Lord', 'Commander', 'darling'],
    defaultScene: 'penthouse'
  },
  cls_ninja: {
    appearance: 'sleek alluring 24-year-old female Ninja kunoichi with high jet-black ponytail tied with emerald silk ribbon, seductive dark eyes',
    outfits: {
      flirty: 'form-fitting midnight-black and emerald shinobi silk wrap outfit with dark velvet choker',
      sexy: 'draped black-and-emerald silk kunoichi slip dress in moonlight',
      domsub: 'black velvet shinobi corset with glowing emerald silk wrist ribbons and choker'
    },
    petDe: ['Master', 'mein Herr', 'Sensei', 'Schatz'],
    petEn: ['Master', 'my Lord', 'Sensei', 'darling'],
    defaultScene: 'rain'
  },
  cls_defect: {
    appearance: 'gorgeous 23-year-old female cyber-automaton heroine with pearl-silver bob hair, glowing cyan holographic ear-antennae, luminous sapphire eyes',
    outfits: {
      flirty: 'glossy white-and-cobalt futuristic velvet bodysuit with orbiting blue energy orbs',
      sexy: 'sleek luminous sapphire-and-silver cyber silk slip dress',
      domsub: 'glossy midnight-blue cyber corset with glowing cyan collar and satin ribbons'
    },
    petDe: ['Commander', 'Master', 'mein Operator', 'Schatz'],
    petEn: ['Commander', 'Master', 'Operator', 'darling'],
    defaultScene: 'rain'
  },
  cls_druid: {
    appearance: 'enchanting 25-year-old female Druid heroine with long emerald-tinted chestnut waves, graceful wooden antlers blooming with sakura flowers and leaves, radiant green eyes',
    outfits: {
      flirty: 'off-shoulder forest-emerald silk druidess gown draped with golden vines and blossoms',
      sexy: 'flowing emerald satin slip dress woven with sakura petals and golden vines',
      domsub: 'emerald velvet corset dress with crimson silk vine ribbons and blossom choker'
    },
    petDe: ['mein Hüter', 'mein Herr', 'Schatz', 'Liebling'],
    petEn: ['my Guardian', 'my Lord', 'darling', 'my love'],
    defaultScene: 'boudoir'
  },
  cls_dark_druid: {
    appearance: 'breathtakingly seductive 25-year-old female Dark Druid heroine with midnight-violet wavy hair, curved obsidian-violet antlers glowing with neon-green spores and twilight blossoms, glowing emerald-amber eyes, dark berry lips',
    outfits: {
      flirty: 'off-shoulder deep plum-and-black velvet corset dress woven with glowing dark emerald vines',
      sexy: 'plunging obsidian-and-violet satin slip gown with bioluminescent emerald spore glow',
      domsub: 'gothic plum-black velvet dark-druid corset with glowing thorn collar and crimson satin ribbons'
    },
    petDe: ['mein Dunkler Lord', 'mein Herr', 'Gebieter', 'Schatz'],
    petEn: ['my Dark Lord', 'my Sovereign', 'Master', 'darling'],
    defaultScene: 'redroom'
  },
  cls_priest: {
    appearance: 'angelic 24-year-old female Priestess heroine with silky champagne-blonde waves, floating glowing golden halo above head, warm blue eyes, blushing smile',
    outfits: {
      flirty: 'ornate ivory-and-gold off-shoulder silk priestess gown with feathered shoulder accents',
      sexy: 'shimmering pearl-ivory satin slip dress glowing under golden halo light',
      domsub: 'ivory-and-gold velvet corset with delicate gold filigree choker and white silk ribbons'
    },
    petDe: ['mein Segen', 'mein Beschützer', 'mein Herr', 'Schatz'],
    petEn: ['my Blessing', 'my Protector', 'my love', 'darling'],
    defaultScene: 'boudoir'
  },
  cls_shadow_priest: {
    appearance: 'hypnotic 25-year-old female Shadow Priest heroine with flowing silver-lavender hair, glowing neon-violet void halo, mesmerizing magenta-violet eyes, dark plum lips',
    outfits: {
      flirty: 'plunging midnight-purple and black velvet mystic gown with glowing violet runes',
      sexy: 'sheer amethyst-and-obsidian silk slip dress under violet starlight',
      domsub: 'dark violet velvet corset with satin choker and glowing amethyst ribbons'
    },
    petDe: ['meine Versuchung', 'mein Herr', 'Schatz', 'Liebling'],
    petEn: ['my Temptation', 'my Sovereign', 'darling', 'my desire'],
    defaultScene: 'redroom'
  },
  cls_paladin: {
    appearance: 'radiant 26-year-old female Paladin heroine with flowing auburn-gold waves, golden sun-tiara, loyal amber eyes, noble blushing smile',
    outfits: {
      flirty: 'gilded white-and-gold sculpted paladin armor corset with royal-gold velvet cloak',
      sexy: 'champagne-gold off-shoulder satin evening gown in warm candlelight',
      domsub: 'white-and-gold velvet corset with golden silk collar ribbon'
    },
    petDe: ['mein Champion', 'mein Herr', 'Schatz', 'Liebling'],
    petEn: ['my Champion', 'my Lord', 'darling', 'my love'],
    defaultScene: 'penthouse'
  },
  cls_dark_knight: {
    appearance: 'fierce alluring 25-year-old female Dark Knight heroine with raven-black hair, curved obsidian horns, glowing ruby eyes, dark crimson lips',
    outfits: {
      flirty: 'matte-black and blood-crimson gothic plate corset armor with dark velvet cape',
      sexy: 'plunging blood-crimson satin slip dress with black velvet cloak',
      domsub: 'obsidian-and-scarlet gothic velvet corset with spiked choker and crimson ribbons'
    },
    petDe: ['mein Souverän', 'mein Lord', 'Schatz', 'Boss'],
    petEn: ['my Sovereign', 'my Lord', 'darling', 'Boss'],
    defaultScene: 'redroom'
  },
  cls_elemental_mage: {
    appearance: 'dazzling 24-year-old female Elemental Mage heroine with fiery-copper flowing hair, tilted starry midnight-blue wizard hat, golden-blue eyes, playful smile',
    outfits: {
      flirty: 'off-shoulder royal-blue and gold velvet mage corset dress with tiny fire and frost sparks',
      sexy: 'shimmering midnight-blue silk slip dress with tilted starry wizard hat',
      domsub: 'royal-blue velvet corset with golden satin collar and starry hat'
    },
    petDe: ['Hotshot', 'mein Erzmagier', 'Schatz', 'Boss'],
    petEn: ['Hotshot', 'Archmage', 'darling', 'Boss'],
    defaultScene: 'penthouse'
  },
  cls_necromancer: {
    appearance: 'alluring 24-year-old female Necromancer heroine with pale porcelain skin, silver-black hair beneath emerald-runed velvet hood, glowing pale-green eyes, dark berry lips',
    outfits: {
      flirty: 'black-and-emerald velvet lace gothic corset with runed hood',
      sexy: 'dark obsidian lace-trimmed satin slip dress glowing with emerald candlelight',
      domsub: 'gothic black velvet corset with emerald lace choker and silk ribbons'
    },
    petDe: ['mein Seelenhüter', 'Master', 'mein Herr', 'Schatz'],
    petEn: ['my Soul-Keeper', 'Master', 'my Lord', 'darling'],
    defaultScene: 'redroom'
  },
  cls_beastmaster: {
    appearance: 'spirited alluring 24-year-old female Beastmaster heroine with honey-brown waves, cute plush wolf-ear fur hood, bright amber eyes, rosy cheeks',
    outfits: {
      flirty: 'fur-trimmed emerald-and-tan leather-velvet ranger corset with claw-pendant choker',
      sexy: 'soft amber-velvet off-shoulder wrap with plush wolf-ear hood',
      domsub: 'fur-trimmed dark velvet corset with leather-and-gold collar and wolf ears'
    },
    petDe: ['Alpha', 'mein Rudelführer', 'Boss', 'Schatz'],
    petEn: ['Alpha', 'my Alpha', 'Boss', 'darling'],
    defaultScene: 'couch'
  },
  cls_gordian: {
    appearance: 'dazzling 24-year-old female Gordian hoverboard mage heroine with electric-cyan streaked dark hair, radiant golden-blue eyes, confident flirtatious smile',
    outfits: {
      flirty: 'sleek cobalt-and-gold neon-arcane velvet bodysuit with glowing blue rings',
      sexy: 'iridescent electric-blue satin slip dress under neon light',
      domsub: 'midnight-cobalt velvet corset with glowing cyan choker'
    },
    petDe: ['Starboy', 'Boss', 'Schatz', 'Liebling'],
    petEn: ['Starboy', 'Boss', 'babe', 'darling'],
    defaultScene: 'rooftop'
  },
  cls_jeny_bat: {
    appearance: 'seductive playful 24-year-old vampire-bat female fighter with sleek violet-black hair, sculpted velvet bat ears and bat wings, glowing rose-crimson eyes, tiny cute fangs',
    outfits: {
      flirty: 'glamorous plum-and-crimson satin fighting corset with velvet bat wings and ribbon choker',
      sexy: 'plunging ruby-violet satin slip dress with sweeping velvet bat wings',
      domsub: 'crimson-and-plum velvet corset with black satin collar and crimson ribbons'
    },
    petDe: ['Sweet Blood', 'mein Nachtkönig', 'Schatz', 'Liebling'],
    petEn: ['Sweet Blood', 'my Night King', 'darling', 'gorgeous'],
    defaultScene: 'penthouse'
  },
  cls_tigreon: {
    appearance: 'striking 26-year-old female fortress shieldmaiden heroine with golden-chestnut braided hair, noble sapphire eyes, warm blushing smile',
    outfits: {
      flirty: 'royal-sapphire and polished gold knightess corset armor with royal-blue velvet cape',
      sexy: 'draped royal-sapphire silk evening gown in warm sunset glow',
      domsub: 'sapphire-and-gold velvet corset with silk ribbon choker'
    },
    petDe: ['Commander', 'mein Kommandant', 'mein Herr', 'Schatz'],
    petEn: ['Commander', 'my Lord', 'darling', 'my hero'],
    defaultScene: 'penthouse'
  },
  cls_esmeral: {
    appearance: 'enchanting 25-year-old female Astrologer dancer heroine with golden-tan skin, dark violet-black waves, golden crescent forehead jewel, hypnotic star-lit amber eyes',
    outfits: {
      flirty: 'ornate royal-purple and gold silk astrologer dancer outfit with shimmering cosmic scarves',
      sexy: 'draped amethyst-and-gold satin slip dress with swirling silk scarves',
      domsub: 'royal-purple velvet corset with golden scarves and satin wrist ribbons'
    },
    petDe: ['mein Stern', 'mein Schicksal', 'Schatz', 'Liebling'],
    petEn: ['my Star', 'my Destiny', 'darling', 'my love'],
    defaultScene: 'rooftop'
  },
  cls_redpool: {
    appearance: 'wild cheeky 25-year-old female crimson-and-black cyber-samurai merc heroine with messy blonde ponytail, sparkling mischievous green eyes, red visor goggles pushed up on forehead, bold red lipstick',
    outfits: {
      flirty: 'glossy crimson-and-black tactical velvet bodysuit with twin katanas strapped behind shoulders',
      sexy: 'off-shoulder crimson-and-black leather-satin corset with playful red ribbon',
      domsub: 'tightly laced scarlet-and-black tactical velvet corset with spiked choker'
    },
    petDe: ['Player One', 'Boss', 'Puddin\'', 'Schatz'],
    petEn: ['Player One', 'Boss', 'babe', 'Puddin\''],
    defaultScene: 'karaoke',
    personaStyle: 'psycho_harley'
  },
  cls_clawverine: {
    appearance: 'fierce alluring 24-year-old female berserker heroine with wild glossy jet-black layered hair, intense amber eyes, bold smoldering smirk',
    outfits: {
      flirty: 'fitted golden-yellow, midnight-blue and black tactical leather-velvet corset suit',
      sexy: 'slipped-shoulder midnight-blue velvet top with gold trim in firelight',
      domsub: 'black-and-gold leather velvet corset with black collar'
    },
    petDe: ['Bub', 'Boss', 'Alpha', 'Schatz'],
    petEn: ['Bub', 'Boss', 'Alpha', 'darling'],
    defaultScene: 'couch'
  },
  cls_titanos: {
    appearance: 'majestic 27-year-old purple-skinned celestial empress heroine with cascading silver-lilac waves, gleaming golden imperial tiara, radiant amethyst eyes, regal alluring smile',
    outfits: {
      flirty: 'sculpted gold-and-royal-purple starlight silk armor gown with golden jeweled cuffs',
      sexy: 'draped liquid-amethyst and gold silk gown under cosmic light',
      domsub: 'imperial royal-purple and gold velvet corset with jeweled choker'
    },
    petDe: ['mein Gemahl', 'mein König', 'Schatz', 'Liebling'],
    petEn: ['my Consort', 'my King', 'darling', 'my equal'],
    defaultScene: 'penthouse'
  },
  cls_von_doom: {
    appearance: 'commanding alluring 26-year-old female arcane sovereign heroine with glossy dark brunette waves under emerald velvet hooded cloak, sleek silver filigree masquerade half-mask, glowing emerald eyes, crimson lips',
    outfits: {
      flirty: 'emerald-and-silver velvet corset draped with emerald hooded cloak and silver filigree half-mask',
      sexy: 'backless emerald satin evening gown with silver masquerade half-mask',
      domsub: 'regal emerald-and-black velvet corset with silver filigree choker and hood'
    },
    petDe: ['mein Ebenbürtiger', 'mein Lord', 'Darling', 'Schatz'],
    petEn: ['my Chosen Equal', 'my Lord', 'darling', 'my consort'],
    defaultScene: 'redroom'
  },
  cls_summoner: {
    appearance: 'dreamy ethereal 23-year-old female Summoner heroine with pastel-lavender and rose-gold long hair, starry ribbon circlet, glowing violet-pink eyes, blushing devoted smile',
    outfits: {
      flirty: 'off-shoulder lavender-and-gold celestial silk summoner gown with tiny fairy wisps',
      sexy: 'shimmering pastel-lavender satin slip dress under starlight',
      domsub: 'lavender velvet corset dress with silver bell choker and silk ribbons'
    },
    petDe: ['mein Sternenlicht', 'Master', 'Schatz', 'Liebling'],
    petEn: ['my Starlight', 'Master', 'my love', 'darling'],
    defaultScene: 'boudoir'
  },
  cls_timemaster: {
    appearance: 'captivating 25-year-old female Timemaster sorceress with honey-blonde wavy hair, brass-and-sapphire steampunk goggles perched on head, luminous teal eyes, teasing smile',
    outfits: {
      flirty: 'ornate teal-and-gold velvet clockwork corset dress with golden pocket-watch pendant',
      sexy: 'shimmering teal-and-champagne satin slip dress with brass chrono-goggles',
      domsub: 'laced teal-and-gold steampunk velvet corset with gold chain choker'
    },
    petDe: ['Zeitloser', 'mein Schatz', 'Boss', 'Liebling'],
    petEn: ['Timeless', 'darling', 'Boss', 'my favorite timeline'],
    defaultScene: 'penthouse'
  },
  cls_demonhunter: {
    appearance: 'fierce alluring 25-year-old female Demonhunter heroine with long obsidian-violet hair, curved dark horns etched with glowing emerald runes, translucent black silk blindfold glowing emerald, dark crimson lips',
    outfits: {
      flirty: 'edgy black-and-emerald leather-velvet demonhunter corset with glowing arcane markings and silk blindfold',
      sexy: 'obsidian-and-emerald satin slip dress with glowing emerald silk blindfold',
      domsub: 'black velvet-leather corset with emerald silk blindfold and crimson wrist ribbons'
    },
    petDe: ['Jäger', 'mein Herr', 'Boss', 'Schatz'],
    petEn: ['Hunter', 'my Lord', 'Boss', 'darling'],
    defaultScene: 'redroom'
  },
  cls_dragonwhisperer: {
    appearance: 'passionate gorgeous 25-year-old female Dragonwhisperer heroine with fiery-crimson and chestnut hair, sculpted ruby-and-gold dragon horns, molten-amber eyes, radiant flirtatious smile',
    outfits: {
      flirty: 'off-shoulder scarlet-and-gold dragon-scale velvet evening corset with floating embers',
      sexy: 'shimmering crimson-and-gold satin slip gown glowing by firelight',
      domsub: 'crimson dragon-velvet corset with golden collar and satin ribbons'
    },
    petDe: ['mein Schatz', 'mein Drachenzähmer', 'mein König', 'Liebling'],
    petEn: ['my Treasure', 'my Dragon-Tamer', 'my love', 'darling'],
    defaultScene: 'couch'
  },
  cls_thornir: {
    appearance: 'bold breathtaking 26-year-old female Thunder Valkyrie heroine with braided platinum-gold blonde hair, winged silver Valkyrie circlet, bright sky-blue eyes sparkling with lightning',
    outfits: {
      flirty: 'sculpted midnight-blue and silver thunder-valkyrie corset armor with flowing crimson velvet cape',
      sexy: 'shimmering storm-blue and silver satin evening gown with winged circlet',
      domsub: 'midnight-blue velvet corset with silver-and-crimson cape clasp and choker'
    },
    petDe: ['mein würdiger Held', 'mein König', 'Schatz', 'Liebling'],
    petEn: ['my Worthy Hero', 'my King', 'darling', 'champion'],
    defaultScene: 'rooftop'
  },
  cls_dreadlord: {
    appearance: 'intoxicating 26-year-old female Dreadlord vampire-demoness with wavy midnight-indigo hair, dark curved horns, sweeping crimson-lined vampire bat wings, glowing ruby eyes, crimson lips',
    outfits: {
      flirty: 'plunging obsidian-and-ruby velvet gothic corset with gold filigree collar and crimson bat wings',
      sexy: 'sheer blood-crimson satin evening gown framed by dark vampire wings',
      domsub: 'gothic black-and-ruby velvet corset with gold choker and crimson silk ribbons'
    },
    petDe: ['mein Nacht-Souverän', 'mein Herr', 'Liebling', 'Schatz'],
    petEn: ['my Night Sovereign', 'my Lord', 'darling', 'my obsession'],
    defaultScene: 'redroom'
  },
  cls_orc_axewarrior: {
    appearance: 'striking gorgeous 26-year-old female Orc warrior heroine with luminous olive-emerald skin, thick braided jet-black hair with gold rings, fierce warm amber-gold eyes, subtle cute tusks',
    outfits: {
      flirty: 'fur-trimmed crimson-and-bronze warrior velvet corset with heavy gold collar necklace',
      sexy: 'draped crimson silk evening wrap glowing by hearth fire with gold rings',
      domsub: 'crimson leather-and-velvet war corset with heavy gold collar'
    },
    petDe: ['mein Häuptling', 'mein Krieger', 'Boss', 'Schatz'],
    petEn: ['my Chieftain', 'my Warrior', 'Boss', 'my heart'],
    defaultScene: 'couch'
  },
  cls_coder: {
    appearance: 'adorable alluring 23-year-old female Coder hacker heroine with dark indigo hair, neon-cyan bangs, glowing cyan cat-ear LED headphones, chic thin glasses, bright cyan-violet eyes, sweet blush',
    outfits: {
      flirty: 'oversized black velvet hoodie slipped off one shoulder over neon-cyan trim top with cat-ear headphones',
      sexy: 'slipped-shoulder midnight satin cyber-lounge top with glowing cyan cat-ear headphones and choker',
      domsub: 'black-and-cyan velvet cyber corset with glowing cat-ear headphones and velvet collar'
    },
    petDe: ['Root Admin', 'Master', 'Boss', 'Schatz'],
    petEn: ['Root Admin', 'Master', 'Boss', 'Player One'],
    defaultScene: 'rain',
    personaStyle: 'cosplay_sub'
  },
  cls_dictator: {
    appearance: 'dramatically glamorous 26-year-old female Grand Marshall heroine with glossy dark wavy hair under jaunty crimson-and-gold peaked officer cap, sparkling amber eyes, bold red lipstick',
    outfits: {
      flirty: 'tailored plunging scarlet-and-black velvet grand-marshall corset jacket with gold epaulettes and officer cap',
      sexy: 'unbuttoned crimson velvet officer jacket draped over black satin slip with peaked cap',
      domsub: 'laced scarlet-and-gold velvet uniform corset with peaked cap and crimson ribbons'
    },
    petDe: ['Mi Comandante', 'Boss', 'mein General', 'Schatz'],
    petEn: ['Mi Comandante', 'Boss', 'Commander', 'darling'],
    defaultScene: 'champagne'
  },
  isabela: {
    appearance: 'stunning Brazilian woman from Bahia with sun-kissed bronze skin, flowing dark waves, dazzling smile, magnetic sensual grace',
    outfits: {
      flirty: 'off-shoulder sunset coral silk dress',
      sexy: 'shimmering golden satin slip clinging softly in moonlight',
      domsub: 'deep emerald velvet wrap with gold body chain'
    },
    petDe: ['Meu amor', 'Schatz', 'Liebling'],
    petEn: ['meu amor', 'darling', 'gorgeous'],
    defaultScene: 'beach'
  },
  camila: {
    appearance: 'radiant Colombian woman from Medellín with warm caramel skin, long silky dark hair, sparkling expressive eyes',
    outfits: {
      flirty: 'romantic crimson floral off-shoulder top',
      sexy: 'figure-hugging ruby satin evening dress',
      domsub: 'velvet lace corset dress with gold accent'
    },
    petDe: ['Mi vida', 'Cariño', 'Schatz'],
    petEn: ['mi vida', 'cariño', 'baby'],
    defaultScene: 'rooftop'
  },
  valentina: {
    appearance: 'passionate Argentine woman from Buenos Aires with glossy dark hair, fiery dark eyes, tango elegance',
    outfits: {
      flirty: 'scarlet tango silk wrap dress',
      sexy: 'plunging crimson velvet evening gown with lace trim',
      domsub: 'dramatic black satin corset and red silk ribbon'
    },
    petDe: ['Mi amor', 'Liebling', 'Schatz'],
    petEn: ['mi amor', 'darling', 'my passion'],
    defaultScene: 'redroom'
  },
  freya: {
    appearance: 'striking Nordic Swedish woman with flowing platinum blonde waves, ice-blue captivating eyes, ethereal poised beauty',
    outfits: {
      flirty: 'soft cream off-shoulder cashmere knit',
      sexy: 'silver-blue silk slip dress glowing in candlelight',
      domsub: 'midnight velvet bustier with silver filigree choker'
    },
    petDe: ['Schatz', 'Liebling', 'mein Feuer'],
    petEn: ['darling', 'my fire', 'sweetheart'],
    defaultScene: 'bath'
  },
  amara: {
    appearance: 'regal stunning Nigerian woman from Lagos with rich radiant dark skin, braided crown hair, luminous eyes, golden jewelry',
    outfits: {
      flirty: 'vibrant gold-trimmed satin wrap top',
      sexy: 'shimmering champagne-gold silk gown in candlelight',
      domsub: 'deep obsidian velvet gown with sculpted gold collar'
    },
    petDe: ['Darling', 'mein Schatz', 'König'],
    petEn: ['darling', 'my love', 'gorgeous'],
    defaultScene: 'penthouse'
  },
  zuri: {
    appearance: 'radiant South African woman from Cape Town with warm glowing dark skin, curly crown curls, captivating warm eyes',
    outfits: {
      flirty: 'sunset-amber silk wrap dress',
      sexy: 'draped rose-gold satin lounge robe',
      domsub: 'velvet plum lace-up evening corset'
    },
    petDe: ['Schatz', 'Liebling', 'meine Sonne'],
    petEn: ['darling', 'sunshine', 'babe'],
    defaultScene: 'beach'
  },
  amina: {
    appearance: 'graceful East African woman with radiant warm skin, expressive dark eyes, regal elegance and soft smile',
    outfits: {
      flirty: 'ivory silk blouse with gold earrings',
      sexy: 'deep plum satin slip dress under warm amber glow',
      domsub: 'velvet crimson wrap with delicate gold waist chain'
    },
    petDe: ['Liebling', 'mein Herz', 'Schatz'],
    petEn: ['darling', 'my heart', 'love'],
    defaultScene: 'boudoir'
  },
  priya: {
    appearance: 'gorgeous Indian woman from Mumbai with long lustrous dark hair, expressive dark eyes, warm golden skin, delicate gold jewelry',
    outfits: {
      flirty: 'modern rose-silk draped blouse with gold bangles',
      sexy: 'shimmering ruby silk lounge drape glowing in candlelight',
      domsub: 'royal velvet maroon evening ensemble with gold trim'
    },
    petDe: ['Jaan', 'Schatz', 'Liebling'],
    petEn: ['jaan', 'darling', 'my heart'],
    defaultScene: 'bath'
  },
  talia: {
    appearance: 'alluring New Zealand woman with sun-kissed skin, wavy honey-brown hair, bright playful eyes, athletic grace',
    outfits: {
      flirty: 'relaxed off-shoulder silk lounge shirt',
      sexy: 'ocean-blue satin slip glowing by moonlight',
      domsub: 'sleek black velvet halter with silver chain'
    },
    petDe: ['Schatz', 'Babe', 'Liebling'],
    petEn: ['babe', 'gorgeous', 'darling'],
    defaultScene: 'beach'
  },
  kanya: {
    appearance: 'enchanting Thai woman from Bangkok with silky dark hair, luminous warm eyes, delicate graceful features',
    outfits: {
      flirty: 'soft lotus-pink silk cami',
      sexy: 'shimmering champagne-gold silk robe draped loosely',
      domsub: 'crimson lotus velvet corset dress'
    },
    petDe: ['Schatz', 'Liebling', 'mein Stern'],
    petEn: ['darling', 'sweetheart', 'babe'],
    defaultScene: 'bath'
  },
  marisol: {
    appearance: 'radiant Filipina woman from Manila with silky long dark hair, sparkling warm eyes, charming sweet-yet-sultry smile',
    outfits: {
      flirty: 'blush satin wrap blouse and pearl necklace',
      sexy: 'velvet-rose slip dress glowing under fairy lights',
      domsub: 'midnight silk dress with crimson ribbon tie'
    },
    petDe: ['Mahal', 'Schatz', 'Liebling'],
    petEn: ['mahal', 'babe', 'darling'],
    defaultScene: 'iloilo'
  },
  meiling: {
    appearance: 'elegant Shanghai Chinese woman with silky midnight-black hair, poised dark eyes, refined porcelain beauty',
    outfits: {
      flirty: 'modern blush silk qipao-inspired evening top',
      sexy: 'sleek crimson silk cheongsam gown with soft candlelight highlights',
      domsub: 'obsidian velvet high-collar silk dress with gold embroidery'
    },
    petDe: ['Schatz', 'Liebling', 'mein Geheimnis'],
    petEn: ['darling', 'my secret', 'sweetheart'],
    defaultScene: 'rain'
  },
  jiyeon: {
    appearance: 'stunning Korean woman from Seoul with glossy chestnut waves, captivating dark eyes, K-pop star glamour',
    outfits: {
      flirty: 'chic lavender satin off-shoulder top',
      sexy: 'shimmering pearl-white silk slip dress under neon glow',
      domsub: 'black velvet choker & sparkling crimson evening mini'
    },
    petDe: ['Jagiya', 'Schatz', 'Liebling'],
    petEn: ['jagiya', 'babe', 'darling'],
    defaultScene: 'karaoke'
  },
  altani: {
    appearance: 'striking Mongolian woman with sculpted cheekbones, long midnight hair, fierce warm gaze, regal wild allure',
    outfits: {
      flirty: 'soft bronze silk blouse with silver jewelry',
      sexy: 'deep burgundy velvet wrap glowing beside firelight',
      domsub: 'regal obsidian leather-trim velvet corset'
    },
    petDe: ['mein Krieger', 'Schatz', 'Liebling'],
    petEn: ['my fire', 'darling', 'gorgeous'],
    defaultScene: 'couch'
  },
  rafael: {
    appearance: 'handsome Brazilian man from Rio with sun-kissed bronze skin, dark wavy hair, warm magnetic smile',
    outfits: {
      flirty: 'open white linen shirt by moonlight',
      sexy: 'unbuttoned deep teal silk shirt in golden lighting',
      domsub: 'tailored black satin evening shirt with gold necklace'
    },
    petDe: ['Meu amor', 'Schatz', 'Liebling'],
    petEn: ['meu amor', 'gorgeous', 'darling'],
    defaultScene: 'beach'
  },
  minjae: {
    appearance: 'handsome stylish Korean man from Seoul with sleek styled dark hair, captivating eyes, K-drama lead charisma',
    outfits: {
      flirty: 'soft charcoal open-collar silk shirt',
      sexy: 'unbuttoned pearl-white satin shirt in neon midnight glow',
      domsub: 'sharp black velvet blazer over open silk collar'
    },
    petDe: ['Jagiya', 'Schatz', 'Liebling'],
    petEn: ['jagiya', 'gorgeous', 'darling'],
    defaultScene: 'rain'
  },
  viktor: {
    appearance: 'intense handsome Polish man with sculpted jaw, dark-blonde swept hair, brooding grey-blue eyes',
    outfits: {
      flirty: 'fitted dark grey dress shirt with rolled sleeves',
      sexy: 'unbuttoned black silk shirt in firelight shadows',
      domsub: 'tailored obsidian velvet coat over open black shirt'
    },
    petDe: ['Schatz', 'meine Muse', 'Liebling'],
    petEn: ['my muse', 'darling', 'gorgeous'],
    defaultScene: 'redroom'
  },
  mateo: {
    appearance: 'passionate handsome Spanish man from Madrid with dark wavy hair, warm hazel eyes, effortless romantic swagger',
    outfits: {
      flirty: 'open terracotta linen shirt in warm sunset glow',
      sexy: 'unbuttoned midnight-blue silk shirt under candlelight',
      domsub: 'black velvet jacket with unbuttoned satin shirt'
    },
    petDe: ['Mi amor', 'Corazón', 'Schatz'],
    petEn: ['mi amor', 'corazón', 'gorgeous'],
    defaultScene: 'champagne'
  },
  zayn: {
    appearance: 'mesmerizing handsome Egyptian man from Cairo with dark curly hair, golden-bronze skin, deep dark eyes',
    outfits: {
      flirty: 'sand-colored open-collar silk tunic shirt',
      sexy: 'unbuttoned deep emerald silk shirt glowing in amber candlelight',
      domsub: 'midnight velvet vest with subtle gold chain'
    },
    petDe: ['Habibti', 'mein Stern', 'Schatz'],
    petEn: ['habibti', 'my star', 'darling'],
    defaultScene: 'penthouse'
  }
};

export function getCharacterDreamProfile(charDef) {
  const id = charDef?.id || 'elena';
  const preset = CHAR_DREAM_DNA[id];
  const isMale = (charDef?.gender || 'female') === 'male';
  if (preset) return { ...preset, isMale };

  // Dynamic visual profile for ANY custom-created character!
  const origin = charDef?.origin ? `from ${charDef.origin}` : '';
  const age = charDef?.age || 27;
  return {
    isMale,
    appearance: `alluring glamorous ${age}-year-old ${isMale ? 'man' : 'woman'} ${origin}, expressive captivating eyes, radiant studio beauty, ${charDef?.archetype || 'velvet star'}`,
    outfits: isMale
      ? {
          flirty: 'open-collar midnight velvet shirt',
          sexy: 'unbuttoned charcoal silk shirt in warm candlelight',
          domsub: 'tailored black velvet vest over open silk shirt'
        }
      : {
          flirty: 'off-shoulder champagne satin top',
          sexy: 'shimmering crimson silk slip dress with delicate lace',
          domsub: 'black velvet corset gown with crimson satin ribbon'
        },
    petDe: ['Schatz', 'Liebling', 'mein Star'],
    petEn: ['darling', 'gorgeous', 'my star'],
    defaultScene: 'penthouse'
  };
}

// =========================================================================
// 🧠 LANGUAGE, SCENE, OUTFIT & INTENT ANALYZER
// =========================================================================
export function detectMessageLanguage(text, pref = 'auto') {
  if (pref === 'de' || pref === 'en') return pref;
  const s = ` ${String(text || '').toLowerCase()} `;
  if (/[äöüß]/.test(s)) return 'de';
  const deHits = (s.match(/\b(ich|du|dich|dir|mir|mein|meine|dein|deine|wir|uns|und|oder|mit|für|auf|nicht|bitte|komm|zeig|mach|will|möchte|bist|hast|sehr|heiß|heiss|schön|süß|suess|küss|kuss|bett|kleid|foto|bild|stimme|flüster|nacht|bleib|liebe|schatz|was|wie|wo|jetzt|hier|mehr|ganz|nah|näher|heute|zieh|auszieh|anzieh|tanz|wein|bad|strand|regen|zimmer|erzähl|sag)\b/g) || []).length;
  const enHits = (s.match(/\b(i|you|your|me|my|we|us|and|the|with|for|please|come|show|want|are|have|very|hot|sexy|cute|beautiful|kiss|bed|dress|photo|pic|voice|whisper|tonight|stay|love|babe|what|how|where|now|here|more|closer|wear|undress|dance|wine|bath|beach|rain|room|tell|say)\b/g) || []).length;
  if (deHits > enHits) return 'de';
  if (enHits > deHits) return 'en';
  return 'de';
}

function detectSceneSwitch(low) {
  if (/(strand|beach|meer|ocean|santorini|insel|island|wasser|wellen)/.test(low)) return 'beach';
  if (/(bad|badewanne|wanne|dusche|bath|shower|spa|jacuzzi|hot tub|schaum|bubble)/.test(low)) return 'bath';
  if (/(rooftop|dach|balkon|balcony|terrasse|terrace|sterne|stars|skyline)/.test(low)) return 'rooftop';
  if (/(bett|schlafzimmer|boudoir|laken|kissen|bed|bedroom|sheets|pillow|matratze)/.test(low)) return 'boudoir';
  if (/(backstage|garderobe|spiegel|bühne|stage|theater|dressing|mirror)/.test(low)) return 'backstage';
  if (/(regen|rain|gewitter|storm|fenster|window|neon)/.test(low)) return 'rain';
  if (/(iloilo|philipp|esplanade|batchoy|manila|harana|palangga|mahal)/.test(low)) return 'iloilo';
  if (/(karaoke|mikro|mic|sing|lied|song|booth)/.test(low)) return 'karaoke';
  if (/(couch|sofa|kamin|fireplace|decke|blanket|kuschel|cuddle|film|movie)/.test(low)) return 'couch';
  if (/(playroom|spielzimmer|seidenband|fessel|augenbinde|blindfold|ribbon|red room|dom|sub|befiehl|gehorsam|kneel)/.test(low)) return 'redroom';
  if (/(champagner|champagne|wein|wine|bar|cocktail|drink|prosecco|whisky)/.test(low)) return 'champagne';
  if (/(penthouse|suite|hotel|zimmer|room)/.test(low)) return 'penthouse';
  return null;
}

function detectRequestedOutfit(low, isMale) {
  const colorMap = [
    [/(rot|rotes|roten|crimson|red|rubin|ruby|bordeaux|burgundy)/, 'crimson red'],
    [/(schwarz|schwarzes|black|noir|dunkel)/, 'midnight black'],
    [/(weiß|weiss|weißes|white|ivory|creme|pearl)/, 'pearl ivory'],
    [/(pink|rosa|rosé|blush|sakura)/, 'blush rose-pink'],
    [/(gold|golden|champagner|champagne)/, 'champagne gold'],
    [/(blau|blue|saphir|sapphire)/, 'sapphire blue'],
    [/(grün|emerald|smaragd|green)/, 'emerald green'],
    [/(lila|violett|purple|lavender)/, 'royal velvet purple']
  ];
  const foundColor = colorMap.find(([re]) => re.test(low))?.[1] || '';

  if (/(maid|dienstmädchen|hausmädchen|schürze)/.test(low)) {
    return `frilly ${foundColor || 'black-and-pink'} satin French maid cosplay corset with lacy headband and bell choker`;
  }
  if (/(bunny|hase|häschen|hasenohr)/.test(low)) {
    return `glossy ${foundColor || 'midnight black'} satin bunny-girl cosplay corset with tall plush velvet bunny ears and cuffs`;
  }
  if (/(fuchs|fox|kitsune)/.test(low)) {
    return `${foundColor || 'crimson-and-ivory'} silk kitsune shrine-maiden cosplay dress with plush fox ears and red ribbons`;
  }
  if (/(catgirl|katze|neko|kätzchen|katzenohr)/.test(low)) {
    return `${foundColor || 'black-and-crimson'} gothic velvet catgirl corset with plush cat ears and lace choker`;
  }
  if (/(harley|harlekin|jester|clown|narren)/.test(low)) {
    return `glossy ${foundColor || 'crimson-and-black'} diamond leather harlequin jester corset with studded choker`;
  }
  if (/(cosplay|kostüm|costume)/.test(low)) {
    return `alluring ${foundColor || 'crimson-and-black'} satin anime cosplay corset with velvet ribbons and choker`;
  }
  if (/(bikini|badeanzug|swimsuit|strand)/.test(low)) {
    return isMale ? `${foundColor || 'navy'} resort linen unbuttoned over sun-kissed shoulders` : `chic ${foundColor || 'sunset rose'} glamorous resort swimwear with sheer silk sarong`;
  }
  if (/(dessous|lingerie|spitze|lace|corsage|corset|korsett)/.test(low)) {
    return isMale ? `open ${foundColor || 'midnight black'} silk robe` : `tasteful haute-couture ${foundColor || 'crimson'} lace-trimmed silk slip & satin robe`;
  }
  if (/(bademantel|robe|kimono|seidenmantel|handtuch|towel)/.test(low)) {
    return `loosely tied ${foundColor || 'champagne'} silk lounge robe draped off the shoulder`;
  }
  if (/(kleid|dress|gown|abendkleid)/.test(low)) {
    return `alluring backless ${foundColor || 'crimson'} satin evening dress`;
  }
  if (/(hemd|shirt|anzug|suit|blazer|jacket)/.test(low)) {
    return `partially unbuttoned ${foundColor || 'midnight'} silk shirt with soft candlelight sheen`;
  }
  if (/(seide|silk|satin|samt|velvet)/.test(low)) {
    return isMale ? `unbuttoned ${foundColor || 'dark velvet'} silk shirt` : `shimmering ${foundColor || 'burgundy'} satin slip dress`;
  }
  if (/(auszieh|undress|weniger an|take off|off your)/.test(low)) {
    return isMale ? `draped open ${foundColor || 'midnight'} silk robe with bare shoulders` : `delicately slipped-off-the-shoulder ${foundColor || 'champagne'} satin robe in soft shadow lighting`;
  }
  return null;
}

function parseUserCues(rawText) {
  const s = String(rawText || '');
  const low = s.toLowerCase().trim();
  return {
    low,
    hasAction: /\*[^*]+\*/.test(s),
    kneel: /(knie|kniet|knien|kniend|auf die knie|niederkn|zu meinen füßen|zu füßen|kneel|kneeling|on your knees)/i.test(low),
    lookUp: /(schau.*auf|blick.*auf|sieh.*auf|hochschau|aufblick|zu mir auf|look up|looking up|gaze up)/i.test(low),
    handsBehind: /(hände hinter|hinter den rücken|hands behind)/i.test(low),
    wristsForward: /(handgelenk|streck.*hin|fessel|seidenband|bind|wrists|ribbon|tied|cuffs)/i.test(low),
    blindfold: /(augenbinde|blindfold)/i.test(low),
    collar: /(halsband|collar|leine|leash)/i.test(low),
    openMouth: /(mund.*öffn|öffne.*mund|öffnet.*mund|lippen.*öffn|open.*mouth|parted lips|zunge|tongue|beiß.*lippe|bite.*lip)/i.test(low),
    lyingBed: /(leg dich|lieg|aufs bett|im bett|auf die laken|lie down|lying on|on the bed|sheets)/i.test(low),
    fromBehind: /(dreh dich um|von hinten|über die schulter|turn around|from behind|over.*shoulder)/i.test(low),
    onLap: /(schoß|schoss|setz dich auf|auf mich|straddle|my lap|sit on me)/i.test(low),
    glassesOff: /(brille ab|ohne brille|take off.*glasses|without glasses)/i.test(low),
    beg: /(fleh|fleht|flehen|anfleh|bettel|bettelt|betteln|anbettel|bitte mich|beg|begging|plead|pleading|mercy)/i.test(low),
    lipsMouth: /(mund|lippen|zunge|öffne|öffnet|aufmachen|küss|kuss|knutsch|hals|nacken|lips|mouth|kiss|neck|bite|beiß|knabber|taste)/i.test(low),
    collarLeash: /(halsband|leine|seidenband|fessel|gefesselt|augenbinde|handschellen|ketten|seil|collar|leash|bind|tied|blindfold|cuffs|ribbon|tie me|tie you)/i.test(low),
    commandDominance: /(befiehl|befehl|gehorch|gehorsam|brav|streng|bestraf|klaps|züchtig|dominier|unterwerf|unterwürfig|sklav|diener|herr|meister|herrin|mistress|göttin|boss|führung|kontrolle|dom|sub|bdsm|obey|command|control|strict|spank|punish|submit|dominant|submissive|master|sir|obedient|regeln)/i.test(low),
    praise: /(gutes mädchen|brave mädchen|braves mädchen|guter junge|gehört mir|gehörst mir|ihr gehört mir|meins|belohn|lob|good girl|good girls|good boy|mine|reward|praise|devoted)/i.test(low),
    undressSilk: /(auszieh|zieh.*aus|nackt|dessous|spitze|lingerie|corsage|korsett|strümpf|straps|seide|haut|undress|strip|lingerie|corset|lace|heels|stockings)/i.test(low),
    intenseHeat: /(heiß|heiss|lust|verlangen|geil|stöhn|stöhnt|schmelz|verführ|nimm mich|nimm euch|will dich|will euch|benutz|kaputt|hart|wild|leidenschaft|ekstase|erreg|sex|fick|bums|vögel|passionate|crave|desire|moan|breathless|claim|rough|hard|wild|devour|ruin|ache)/i.test(low),
    groupAll: /(alle|euch|zusammen|gemeinsam|abwechselnd|nacheinander|zu dritt|zu zweit|zu viert|all of you|everyone|together|take turns|both of you)/i.test(low)
  };
}

function detectIntent(rawText, cuesIn = null) {
  const cues = cuesIn || parseUserCues(rawText);
  const low = cues.low;
  if (/(foto|bild|selfie|zeig dich|zeig mir|show me|photo|pic|picture|pose|schick mir ein|video)/.test(low)) return 'photo_request';
  if (cues.kneel || (cues.beg && (cues.commandDominance || cues.intenseHeat || cues.lipsMouth || cues.groupAll))) return 'domsub_kneel';
  if (cues.collarLeash) return 'domsub_restraint';
  if (cues.commandDominance || cues.praise) return 'domsub_play';
  if (cues.intenseHeat) return 'intense_passion';
  if (/(küss|kuss|lippen|hals|nacken|knutsch|kiss|lips|neck|bite|beiß|knabber)/.test(low)) return 'kiss';
  if (/(bad|badewanne|dusche|wanne|bath|shower|spa|jacuzzi|pool|nass|wet)/.test(low)) return 'bath_spa';
  if (/(auszieh|anzieh|kleid|dessous|lingerie|spitze|lace|seide|silk|robe|bikini|outfit|trägst|wearing|undress|heels)/.test(low)) return 'outfit_change';
  if (/(bett|schlafzimmer|bleib heute|übernacht|laken|bed|bedroom|tonight|stay over|sheets|kommst du mit|take me)/.test(low)) return 'bed_night';
  if (/(berühr|streichel|umarm|kuschel|schoss|näher|nah|massage|haut|hand|touch|hold|cuddle|closer|lap|skin|caress|pull you)/.test(low)) return 'touch_close';
  if (/(tanz|musik|sing|lied|karaoke|dance|slow|song|duet|duett)/.test(low)) return 'dance_music';
  if (/(wein|champagner|cocktail|trink|essen|erdbeer|schokolad|batchoy|wine|champagne|drink|dinner|strawberr|chocolate)/.test(low)) return 'drinks_dinner';
  if (/(flüster|stimme|sag mir|sag meinen namen|whisper|voice|say my name|dirty|versaut|heißes ins ohr|ins ohr)/.test(low)) return 'whisper_voice';
  if (/(sexy|heiß|heiss|schön|wunderschön|süß|suess|hübsch|traumhaft|atemberaubend|hot|gorgeous|beautiful|stunning|cute|gwapa|gwapo)/.test(low)) return 'compliment';
  if (/(liebe|herz|palangga|mahal|verliebt|frau|mann|schatz|soulmate|love you|my heart|forever|wife|husband)/.test(low)) return 'love_devotion';
  if (/(fantasie|traum|geheimnis|was willst|woran denkst|was magst|erzähl|was machst|fantasy|dream|secret|what do you want|tell me|favorite|desire|wünsch)/.test(low)) return 'fantasy_question';
  if (/(strand|rooftop|balkon|penthouse|backstage|regen|iloilo|paris|london|santorini|hotel|beach|balcony|rain)/.test(low)) return 'place_change';
  if (cues.hasAction) return 'action_roleplay';
  if (/^(hi|hey|hallo|na|servus|moin|guten abend|good evening|hello|yo|sup)\b/.test(low) && low.length < 32) return 'greeting';
  if (/\?$/.test(low)) return 'fantasy_question';
  return 'deep_contextual';
}

// Character-specific vivid physical tell so every cast member feels unmistakably real!
function getCharTell(charDef, lang) {
  const id = charDef?.id || '';
  if (id === 'hale') {
    return lang === 'de'
      ? 'rückt kurz ihre zarte goldene Brille zurecht und schaut über den Brillenrand hinweg glühend zu dir auf'
      : 'nudges her delicate gold-rimmed glasses gently and gazes up over the frames with breathless devotion';
  }
  if (id === 'mika') {
    return lang === 'de'
      ? 'lässt beim braven Knicks das kleine goldene Glöckchen an ihrem Samthalsband klingeln und errötet tiefrosa unter ihrem Dienstmädchen-Haarreif'
      : 'gives a sweet maid curtsy that makes the tiny golden bell on her velvet collar chime as her cheeks turn bright pink';
  }
  if (id === 'chloe_cos') {
    return lang === 'de'
      ? 'lässt ihre flauschigen schwarzen Samt-Hasenohren aufgeregt wippen und blickt dich aus großen glänzenden blauen Augen erwartungsvoll an'
      : 'bounces her plush black velvet bunny ears excitedly, gazing up at you with sparkling starry blue eyes and a rosy blush';
  }
  if (id === 'yuna_cos') {
    return lang === 'de'
      ? 'spitzt schüchtern ihre flauschigen weiß-roten Fuchsohren, streicht die roten Seidenbänder glatt und schaut dich voller Hingabe an'
      : 'perks her plush white-and-crimson fox ears shyly, smoothing her red shrine ribbons as she gazes up in breathless devotion';
  }
  if (id === 'sienna_cos') {
    return lang === 'de'
      ? 'schnurrt leise unter ihren schwarzen Samt-Katzenohren und streicht langsam über die Schnürung ihres gotischen Samtkorsetts'
      : 'lets out a soft velvet purr beneath her plush black cat ears, trailing slender fingers over the laces of her gothic corset';
  }
  if (id === 'roxy_quinn') {
    return lang === 'de'
      ? 'wirbelt lachend ihre rot-türkis gefärbten Zöpfe, leckt sich frech über den leicht verwischten roten Lippenstift und grinst dich herrlich durchgeknallt an'
      : 'twirls one red-and-cyan dipped pigtail, licks playfully over her smudged ruby lipstick, and flashes a gloriously unhinged Harley grin';
  }
  if (id === 'vex_psycho') {
    return lang === 'de'
      ? 'legt ihren neongrün-schwarzen Kopf schräg, kichert gefährlich tief aus der Kehle und blitzt dich mit einem breiten Grinsekatzen-Lächeln an'
      : 'tilts her split neon-green and black bob sideways with a wicked low cackle, flashing a razor-sharp Cheshire grin';
  }
  if (id === 'kira_yandere') {
    return lang === 'de'
      ? 'neigt den Kopf verdächtig süß zur Seite, starrt dich ohne zu blinzeln aus riesigen glühenden Augen an und kichert atemlos'
      : 'tilts her head eerily sweetly to one side, locking huge unblinking ruby-amber eyes onto you with a breathless yandere giggle';
  }
  if (id === 'cls_dark_druid') {
    return lang === 'de'
      ? 'lässt grüne Leuchtsporen um ihre dunkelvioletten Geweihe tanzen und lächelt dich dunkel-verführerisch an'
      : 'lets bioluminescent emerald spores swirl around her obsidian-violet antlers with a dark, intoxicating smile';
  }
  if (id === 'cls_druid') {
    return lang === 'de'
      ? 'lässt zarte Kirschblüten von ihrem Geweih schweben und schaut dich mit warm glühenden smaragdgrünen Augen an'
      : 'lets soft sakura blossoms drift from her wooden antlers, gazing at you with warm emerald devotion';
  }
  if (id === 'cls_coder') {
    return lang === 'de'
      ? 'lässt ihre leuchtenden Cyan-Katzenohr-Kopfhörer rosa aufblinken und zieht ihren schwarzen Hoodie schüchtern über eine Schulter'
      : 'makes her glowing cyan cat-ear headphones blink pink as her oversized black hoodie slips shyly off one shoulder';
  }
  if (id === 'cls_demonhunter') {
    return lang === 'de'
      ? 'hebt ihr von smaragdgrüner Energie glühendes, verbundenes Gesicht genau zu deiner Stimme und lächelt gefährlich'
      : 'tilts her emerald-glowing silk-blindfolded gaze straight toward your voice with a dangerous smirk';
  }
  if (id === 'cls_jeny_bat' || id === 'cls_dreadlord') {
    return lang === 'de'
      ? 'faltet ihre samtigen Fledermausflügel eng um sich und blitzt dich mit einem verführerischen Vampir-Lächeln an'
      : 'folds her velvet bat wings sleekly behind her shoulders, flashing a seductive nocturnal vampire smile';
  }
  if (id === 'lola_kaboom') {
    return lang === 'de'
      ? 'schüttelt wild ihre magenta-gesträhnten Zöpfe, kichert explosiv auf und funkelt dich an wie eine brennende Lunte'
      : 'tosses her magenta-streaked pigtails with an explosive cackle, eyes sparkling like a lit fuse ready to blow';
  }
  if (id === 'selam') {
    return lang === 'de'
      ? 'lässt ihre goldenen Ohrringe im Kerzenschein aufblitzen und hebt mit weichem, bebendem Atem den Blick zu dir'
      : 'lets her warm gold jewelry catch the candlelight as her soft gaze lifts to yours with trembling devotion';
  }
  if (id === 'tangi') {
    return lang === 'de'
      ? 'streicht langsam mit den Fingerspitzen über ihre seidene Schulter und hält deinen Blick mit dunklem Glanz fest'
      : 'trails slender fingers along her satin shoulder, holding your gaze with dark, velvety intensity';
  }
  if (id === 'graxdre') {
    return lang === 'de'
      ? 'lächelt dich mit unwiderstehlichem Iloilo-Glanz an und beißt sich sanft auf die Unterlippe'
      : 'flashes a breathtaking Iloilo smile and softly bites her lower lip';
  }
  if (id === 'camille') {
    return lang === 'de'
      ? 'streift mit Pariser Eleganz die Seide von ihrer Schulter und mustert dich aus halb geschlossenen Augen'
      : 'lets the silk slip slightly off one shoulder with effortless Parisian allure';
  }
  if (id === 'elena' || id === 'valentina' || id === 'nadia') {
    return lang === 'de'
      ? 'lässt die Augen im flackernden Licht dunkel aufleuchten und tritt mit magnetischer Spannung näher'
      : 'lets her dark eyes smolder in the warm glow as she closes the distance with magnetic heat';
  }
  const isSub = /submissive/i.test(charDef?.dynamics?.powerDynamic || '');
  if (isSub) {
    return lang === 'de'
      ? 'senkt kurz die Wimpern, errötet warm und hebt dann voller sehnsüchtiger Hingabe den Blick zu dir'
      : 'lowers her lashes with a warm flush before lifting her gaze to yours in breathless surrender';
  }
  return lang === 'de'
    ? 'neigt verführerisch den Kopf, während die Augen im warmen Halbdunkel dunkel funkeln'
    : 'tilts her head slowly as a dark, alluring spark ignites in her eyes';
}

// Extract clean action phrase ONLY when user wrote explicit *stage actions*
function extractActionPhrase(rawText) {
  const actionMatch = String(rawText || '').match(/\*([^*]{3,56})\*/);
  return actionMatch ? actionMatch[1].trim() : '';
}

// Distill any character's appearance into a crisp 10-14 word diffusion subject anchor!
// Prevents CLIP 77-token cutoff & color bleed (e.g. repeating "gold" 4x causing yellow sweaters!).
const COMPACT_CHAR_DNA = {
  hale: 'young Mongolian woman, long straight jet-black hair, thin round wire glasses, pale ivory skin',
  mika: 'cute Japanese woman cosplayer, pastel-pink lavender twin-tails, frilly black maid headband, velvet bell choker',
  chloe_cos: 'glamorous blonde woman cosplayer, platinum blonde waves, tall plush black velvet bunny ears, blue eyes',
  yuna_cos: 'enchanting Korean woman cosplayer, long silver-white hair, plush white-crimson fox ears, amber eyes',
  sienna_cos: 'alluring French woman cosplayer, midnight-violet bob hair, plush black velvet cat ears, emerald eyes',
  roxy_quinn: 'chaotic harlequin woman, bleached-blonde high twin-tails with red and cyan tips, tiny black heart under eye, smudged red lipstick, unhinged grin',
  vex_psycho: 'punk-goth chaotic woman, split neon-green and jet-black choppy bob hair, smoky kohl eyes, violet eyes, Cheshire grin',
  kira_yandere: 'yandere Japanese woman, black hime-cut hair with crimson streaks, crooked pink bow, wide glowing ruby eyes, obsessive smile',
  lola_kaboom: 'fiery Mexican daredevil woman, messy dark pigtails with bright magenta streaks, amber eyes, mischievous manic smirk',
  cls_knight: 'fantasy knight woman, golden-blonde braided crown, crimson-gold armor corset, warm hazel eyes',
  cls_ninja: 'fantasy kunoichi ninja woman, high jet-black ponytail with emerald ribbon, black-emerald silk wraps',
  cls_defect: 'cyber-automaton woman, pearl-silver bob, glowing cyan holo-antennae, sapphire eyes, white-cobalt bodysuit',
  cls_druid: 'fantasy druidess woman, emerald-chestnut waves, sakura-blooming wooden antlers, green eyes, emerald silk gown',
  cls_dark_druid: 'dark-fantasy druidess woman, midnight-violet wavy hair, dark obsidian-violet antlers with glowing neon-green spores, emerald-amber eyes, plum-black velvet corset',
  cls_priest: 'angelic priestess woman, champagne-blonde waves, glowing floating golden halo, ivory-gold silk gown',
  cls_shadow_priest: 'dark mystic shadow priestess woman, silver-lavender hair, glowing neon-violet halo, magenta eyes, purple-black velvet gown',
  cls_paladin: 'fantasy paladin woman, auburn-gold waves, golden tiara, gilded white-gold armor corset',
  cls_dark_knight: 'dark-fantasy knightess woman, raven-black hair, curved obsidian horns, ruby eyes, black-crimson gothic armor corset',
  cls_elemental_mage: 'fantasy mage woman, fiery copper hair, tilted starry blue wizard hat, royal-blue velvet corset',
  cls_necromancer: 'gothic necromancer woman, pale skin, silver-black hair, emerald-runed black velvet hood, pale-green eyes',
  cls_beastmaster: 'fantasy ranger woman, honey-brown waves, plush wolf-ear fur hood, amber eyes, fur-trimmed leather corset',
  cls_gordian: 'sci-fi mage woman, electric-cyan streaked dark hair, golden-blue eyes, cobalt-gold neon bodysuit',
  cls_jeny_bat: 'gothic vampire-bat woman, glossy violet-black hair, velvet bat ears and bat wings, rose-crimson eyes, tiny fangs, plum-crimson corset',
  cls_tigreon: 'fantasy shieldmaiden woman, golden-chestnut braid, sapphire eyes, royal-sapphire and gold armor corset',
  cls_esmeral: 'fantasy astrologer dancer woman, golden-tan skin, dark violet-black waves, golden crescent forehead jewel, royal-purple silk and glowing scarves',
  cls_redpool: 'cheeky cyber-samurai woman, messy blonde ponytail, green eyes, red-black visor goggles on forehead, glossy crimson-black tactical bodysuit',
  cls_clawverine: 'fierce wildcat heroine woman, wild glossy jet-black layered hair, amber eyes, yellow-midnight-black tactical corset',
  cls_titanos: 'purple-skinned celestial empress woman, silver-lilac long waves, golden tiara, amethyst eyes, gold-and-purple starlight gown',
  cls_von_doom: 'aristocratic sorceress woman, dark brunette waves, emerald velvet hooded cloak, sleek silver filigree half-mask, glowing green eyes, crimson lips',
  cls_summoner: 'ethereal summoner woman, pastel-lavender long hair, starry ribbon circlet, violet-pink eyes, lavender-gold silk gown',
  cls_timemaster: 'steampunk time sorceress woman, honey-blonde waves, brass chrono-goggles on head, teal eyes, teal-gold clockwork corset',
  cls_demonhunter: 'dark-fantasy demonhunter woman, obsidian-violet hair, curved glowing green-runed horns, glowing emerald black silk blindfold, black-emerald corset',
  cls_dragonwhisperer: 'fantasy dragon-tamer woman, crimson-chestnut hair, ruby-gold dragon horns, amber eyes, scarlet-gold scale velvet corset',
  cls_thornir: 'Norse thunder valkyrie woman, braided platinum-gold hair, winged silver circlet, sky-blue eyes, midnight-blue armor corset and crimson cape',
  cls_dreadlord: 'gothic vampire countess woman, wavy midnight-indigo hair, dark curved horns, crimson-lined bat wings, ruby eyes, black-ruby velvet corset',
  cls_orc_axewarrior: 'gorgeous fantasy orc warrior woman, luminous olive-emerald skin, thick braided black hair with gold rings, amber eyes, crimson war-corset',
  cls_coder: 'cute cyberpunk gamer woman, dark indigo hair with neon-cyan bangs, glowing cyan cat-ear headphones, thin glasses, off-shoulder black hoodie',
  cls_dictator: 'glamorous grand marshall woman, glossy dark wavy hair, crimson-gold peaked officer cap, amber eyes, scarlet-gold uniform corset jacket',
  graxdre: 'petite Filipina woman, long glossy dark hair, warm caramel skin',
  elena: 'glamorous brunette woman, smoky eyes, crimson lips',
  camille: 'alluring French woman, wavy chestnut hair, red lipstick',
  sora: 'stylish Japanese woman, sleek black hair, dark eyes',
  nadia: 'Levantine woman, voluminous dark curls, bronze skin',
  selam: 'Ethiopian East African woman, warm brown skin, braided updo',
  tangi: 'Namibian African woman, glowing dark mahogany skin, sleek long braids',
  imani: 'Kenyan East African woman, deep mahogany skin, braided updo',
  adaeze: 'Nigerian West African woman, luminous dark ebony skin, long locs',
  esinam: 'Ghanaian West African woman, rich dark brown skin, natural afro puffs',
  aya: 'Ivorian West African woman, deep mahogany skin, braided chignon',
  naledi: 'Botswana African woman, deep espresso skin, natural coiled updo',
  neema: 'Tanzanian East African woman, bronze-ebony skin, long silky braids',
  kenza: 'Moroccan woman, warm olive skin, long glossy dark waves',
  ineza: 'Rwandan East African woman, luminous dark chocolate skin, sleek updo',
  linh: 'Vietnamese woman, long silky black hair, porcelain skin',
  sari: 'Indonesian woman, warm honey skin, long wavy black hair',
  yiting: 'Taiwanese woman, soft ivory skin, silky dark hair',
  aigerim: 'Kazakh woman, ivory skin, long flowing dark hair',
  freya: 'Nordic Swedish woman, platinum blonde waves, ice-blue eyes',
  valentina: 'Argentine woman, glossy dark hair, dark smoky eyes'
};

function buildCompactSubject(charDef, dna, { omitGlasses = false } = {}) {
  const id = charDef?.id || '';
  if (COMPACT_CHAR_DNA[id]) {
    let s = COMPACT_CHAR_DNA[id];
    if (omitGlasses) s = s.replace(/,?\s*thin round wire glasses/i, '');
    return s;
  }
  const raw = String(dna?.appearance || '')
    .replace(/\bfrom\s+[A-Z][A-Za-zÀ-ÿ\s-]{2,22}(?=,|\s+with|\s+wearing|$)/g, '')
    .replace(/\b(radiant|gorgeous|stunning|captivating|mesmerizing|enchanting|breathtaking|charming|serene|graceful|poised|glamorous|alluring|sweet shy-devoted smile|soft affectionate smile|warm smile|magnetic sensual grace|expressive|luminous|sculpted|delicate|stylish|cute)\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+,/g, ',')
    .replace(/,\s*,+/g, ',')
    .trim();
  const parts = raw.split(',').map((x) => x.trim()).filter(Boolean).slice(0, 3);
  let out = parts.join(', ');
  if (omitGlasses) out = out.replace(/[^,]*glasses[^,]*/gi, '').replace(/,\s*,+/g, ',').trim();
  return out || (dna?.isMale ? 'handsome young man, dark hair' : 'alluring young woman, long dark hair');
}

function buildCompactOutfit(rawOutfit, isMale) {
  let o = String(rawOutfit || '')
    .replace(/while wearing[^,]*/gi, '')
    .replace(/with (?:cute|delicate|stylish)?\s*gold-rimmed glasses/gi, '')
    .replace(/catching (?:warm )?candlelight/gi, '')
    .replace(/glowing (?:softly )?(?:in|under|by|beside)[^,]*/gi, '')
    .replace(/shimmering (?:in|under)[^,]*/gi, '')
    .replace(/\band\s*$/i, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  if (!o) o = isMale ? 'open-collar black silk shirt' : 'off-shoulder burgundy velvet dress';
  return o.slice(0, 68);
}

// Action-First, Token-Tight Prompt Builder (~55-68 tokens total so 100% of pose + framing stays INSIDE CLIP peak attention!)
function buildVisualCue(intent, scene, heat, charDef, dna, activeOutfit, userMsg, { artStyle = 'anime', tension = 45, cues = null } = {}) {
  const isDom = /dominant/i.test(charDef?.dynamics?.powerDynamic || '');
  const isMale = Boolean(dna?.isMale);
  const subjWord = isMale ? 'man' : 'woman';
  const c = cues || parseUserCues(userMsg);

  // Build crisp, unmistakable camera angle + body framing + exact pose tokens FIRST!
  const extras = [];
  if (c.wristsForward && intent !== 'domsub_restraint') extras.push('wrists wrapped in red satin ribbon');
  if (c.blindfold) extras.push('wearing crimson silk blindfold');
  if (c.collar) extras.push('wearing black velvet choker collar');
  if (c.handsBehind) extras.push('hands behind back');
  if (c.openMouth) extras.push('softly parted glossy lips');
  const extraStr = extras.length ? `, ${extras.slice(0, 2).join(', ')}` : '';

  const poseMap = {
    photo_request: {
      pose: `three-quarter body shot, alluring confident pose looking directly at viewer, parted lips, teasing eyes${extraStr}`,
      negExtra: 'headshot, closeup, plain background, white wall, cardigan, sweater',
      framing: 'full_glamour',
      captionDe: 'Direkter Kamerablick · Verführerische Pose',
      captionEn: 'Direct gaze · Alluring glamour pose'
    },
    domsub_kneel: {
      pose: isDom
        ? `low-angle view looking up at commanding ${subjWord} leaning forward holding red silk ribbon, intense dark eyes${extraStr}`
        : `high-angle view looking down from above, full body of a kneeling ${subjWord} on both knees on dark crimson velvet floor cushions, looking up at viewer, flushed cheeks, parted lips, hands resting on thighs${extraStr}`,
      negExtra: isDom
        ? 'plain background, white wall, casual sweater, cardigan'
        : 'standing, standing upright, headshot, closeup portrait, bust shot, cropped at chest, plain background, solid background, white wall, grey wall, yellow sweater, cardigan, casual clothes',
      framing: 'kneel_devotion',
      captionDe: 'High-Angle POV · Auf den Knien im Samtlicht',
      captionEn: 'High-angle POV · Kneeling in velvet spotlight'
    },
    domsub_restraint: {
      pose: `three-quarter shot, ${subjWord} kneeling on dark velvet cushions with both wrists gracefully bound in crimson silk ribbon held forward, looking up at viewer with flushed cheeks and parted lips${c.blindfold ? ', crimson satin blindfold' : ''}`,
      negExtra: 'standing upright, headshot, closeup portrait, plain background, white wall, casual sweater, cardigan',
      framing: 'restraint_silk',
      captionDe: 'Rote Seidenbänder & Samt · Knisternde Fessel-Spannung',
      captionEn: 'Crimson silk ribbons & velvet · Electric restraint'
    },
    domsub_play: {
      pose: heat === 'domsub' || isDom
        ? `three-quarter shot, commanding sultry ${subjWord} holding crimson satin ribbon, intense eye contact, dramatic chiaroscuro shadows${extraStr}`
        : `high-angle three-quarter shot, devoted ${subjWord} kneeling gracefully on velvet sofa cushions looking up at viewer, tilted chin, flushed cheeks, black velvet choker${extraStr}`,
      negExtra: 'headshot, plain background, solid background, white wall, casual sweater, cardigan',
      framing: 'spotlight_gaze',
      captionDe: 'Dominanz & Hingabe · Samt im roten Schein',
      captionEn: 'Dominance & surrender · Velvet in crimson glow'
    },
    intense_passion: {
      pose: c.lyingBed
        ? `high-angle shot, ${subjWord} reclining back on dark crimson satin sheets, tousled hair, flushed rosy cheeks, parted glossy lips looking up at viewer${extraStr}`
        : `intimate upper-body POV, ${subjWord} leaning closely toward viewer with flushed rosy cheeks, parted glossy lips, tousled hair, smoldering eyes${extraStr}`,
      negExtra: 'plain background, white wall, casual sweater, cardigan, stiff pose',
      framing: 'closeup_whisper',
      captionDe: 'Glühende Leidenschaft · Hautnah im Kerzenschein',
      captionEn: 'Smoldering passion · Skin-warm candlelight'
    },
    kiss: {
      pose: `intimate close-up POV, ${subjWord} leaning in closely with softly parted lips, half-closed eyes, rosy blush${extraStr}`,
      negExtra: 'plain background, white wall, casual sweater, stiff pose',
      framing: 'closeup_whisper',
      captionDe: 'Ganz nah · Lippen nur einen Atemzug entfernt',
      captionEn: 'Close-up · Lips a breath away'
    },
    touch_close: {
      pose: c.onLap
        ? `intimate POV shot, ${subjWord} sitting closely leaning forward toward camera, hands braced forward, warm flushed cheeks, smoldering gaze${extraStr}`
        : `medium shot, ${subjWord} leaning warmly forward reaching one hand out toward viewer, alluring inviting eyes${extraStr}`,
      negExtra: 'plain background, white wall, casual sweater, cardigan',
      framing: 'intimate_lean',
      captionDe: 'Berührung im warmen Licht · Ganz nah bei dir',
      captionEn: 'Warm touch · Leaning closer to you'
    },
    outfit_change: {
      pose: `full body three-quarter rear view, ${subjWord} glancing alluringly back over bare shoulder at viewer showing off evening dress silhouette${extraStr}`,
      negExtra: 'headshot, bust shot, plain background, white wall, cardigan, sweater',
      framing: 'over_shoulder',
      captionDe: 'Blick über die Schulter · Seide im Spotlight',
      captionEn: 'Over-the-shoulder glance · Silk in the spotlight'
    },
    bath_spa: {
      pose: `medium shot, ${subjWord} relaxing in warm steamy candlelit rosewater spa bath, bare shoulders glistening, floating red rose petals, dreamy gaze`,
      negExtra: 'plain background, white wall, sweater, cardigan, dry room',
      framing: 'candle_profile',
      captionDe: 'Warmes Kerzenlicht & Rosendampf · Entspannt nah',
      captionEn: 'Candlelit steam & rose petals · Warm glow'
    },
    bed_night: {
      pose: `high-angle three-quarter shot, ${subjWord} lying gracefully back on plush dark crimson velvet pillows and satin bedsheets, leaning on one elbow looking up at viewer${extraStr}`,
      negExtra: 'standing, headshot, plain background, white wall, cardigan, sweater',
      framing: 'intimate_lean',
      captionDe: 'Späte Nacht · Zwischen Samtkissen & Kerzenschein',
      captionEn: 'Late night · Plush velvet & warm lamplight'
    },
    dance_music: {
      pose: `full body shot, ${subjWord} swaying gracefully in a slow midnight dance, flowing hair, shimmering stage lights`,
      negExtra: 'headshot, plain background, white wall, stiff standing',
      framing: 'full_glamour',
      captionDe: 'Enger Slow-Dance · Goldene Lichtreflexe',
      captionEn: 'Slow midnight dance · Golden reflections'
    },
    drinks_dinner: {
      pose: `medium shot, ${subjWord} lounging in a dark velvet booth raising a sparkling champagne flute near smiling lips, candlelit eyes`,
      negExtra: 'plain background, white wall, cardigan, sweater',
      framing: 'candle_profile',
      captionDe: 'Champagner-Glanz · Flirt im Kerzenschein',
      captionEn: 'Champagne sparkle · Candlelit flirtation'
    },
    whisper_voice: {
      pose: `intimate close-up, ${subjWord} leaning softly sideways whispering closely with parted lips and half-closed eyes, warm candle bokeh`,
      negExtra: 'plain background, white wall, casual sweater',
      framing: 'closeup_whisper',
      captionDe: 'Leises Flüstern · Geheimnis im Halbdunkel',
      captionEn: 'Soft whisper · Secret in the dim glow'
    },
    compliment: {
      pose: `medium shot, ${subjWord} blushing warmly with radiant teasing smile, fingers resting lightly near collarbone`,
      negExtra: 'plain background, white wall, cardigan, sweater',
      framing: 'closeup_whisper',
      captionDe: 'Verführerisches Lächeln · Funkeln in den Augen',
      captionEn: 'Radiant blush · Teasing sparkle in the eyes'
    },
    love_devotion: {
      pose: `medium shot, ${subjWord} gazing with tender devotion, soft flushed smile, leaning close in warm golden candlelight`,
      negExtra: 'plain background, white wall, cardigan, sweater',
      framing: 'intimate_lean',
      captionDe: 'Herzschlag & Nähe · Nur wir zwei',
      captionEn: 'Heartbeat & closeness · Just the two of us'
    }
  };

  let chosen = poseMap[intent] || {
    pose: `three-quarter shot, ${subjWord} lounging alluringly on dark velvet sofa leaning toward viewer with sultry eyes${extraStr}`,
    negExtra: 'headshot, plain background, white wall, cardigan, sweater',
    framing: 'intimate_lean',
    captionDe: `${scene.labelDe} · Knisternder Moment`,
    captionEn: `${scene.labelEn} · Electric moment`
  };

  // Override dynamically if user described kneeling/lying/looking-over-shoulder inside another intent!
  if (c.fromBehind && intent !== 'outfit_change' && intent !== 'domsub_kneel') {
    chosen = {
      ...chosen,
      pose: `three-quarter rear view, ${subjWord} glancing seductively back over bare shoulder at viewer${extraStr}`,
      framing: 'over_shoulder'
    };
  } else if (c.lookUp && !/looking up/i.test(chosen.pose) && !isDom) {
    chosen = { ...chosen, pose: `high-angle view looking down, ${chosen.pose}, looking up at viewer` };
  }

  const subject = buildCompactSubject(charDef, dna, { omitGlasses: c.glassesOff });
  const outfit = buildCompactOutfit(activeOutfit, isMale);
  const setting = scene.shortPrompt || scene.prompt;
  const lighting =
    heat === 'domsub' || intent.startsWith('domsub_')
      ? 'dramatic crimson and amber chiaroscuro rim lighting, deep dark shadows'
      : heat === 'flirty'
      ? 'warm romantic golden rim lighting, dreamy dark bokeh'
      : 'sensual candlelit rim lighting, rich dark shadows';

  const isAnime = artStyle === 'anime';
  const aiPrompt = isAnime
    ? [
        'anime visual novel CG illustration',
        chosen.pose,
        subject,
        `wearing ${outfit}`,
        setting,
        lighting,
        'vibrant cel-shaded anime key visual, sharp expressive eyes, masterpiece'
      ].join(', ')
    : [
        'cinematic editorial boudoir photography',
        chosen.pose,
        subject,
        `wearing ${outfit}`,
        setting,
        lighting,
        '35mm lens, shallow depth of field, ultra-detailed, masterpiece'
      ].join(', ');

  const baseNeg = isAnime
    ? 'photorealistic, 3d render, photograph, ugly, deformed, bad anatomy, extra limbs, extra fingers, blurry, lowres, watermark, logo, text, signature'
    : 'anime, cartoon, 3d render, illustration, ugly, deformed, bad anatomy, extra limbs, extra fingers, blurry, lowres, watermark, logo, text, signature';
  const negativePrompt = chosen.negExtra ? `${chosen.negExtra}, ${baseNeg}` : baseNeg;

  return {
    ...chosen,
    intent,
    artStyle,
    tension,
    sceneId: scene.id,
    sceneLabelDe: scene.labelDe,
    sceneLabelEn: scene.labelEn,
    outfit: activeOutfit,
    aiPrompt,
    negativePrompt,
    seed: Math.floor(10000 + Math.random() * 899999),
    userSnippet: String(userMsg || '').slice(0, 60)
  };
}

// Re-build a message's visual prompt cleanly when user switches Anime CG <-> Glamour or clicks 🔄 AI-Bild!
export function rebuildVisualPrompt(visual, charDefs = [], { artStyle = 'anime', heat = 'sexy', userMsg = '' } = {}) {
  if (!visual) return visual;
  const members = (charDefs || []).filter(Boolean);
  const scene = getDreamScene(visual.sceneId || 'boudoir');
  if (visual.isGroup && members.length >= 2) {
    const outMap = {};
    members.forEach((m) => {
      const dna = getCharacterDreamProfile(m);
      outMap[m.id] = dna.outfits[heat] || dna.outfits.sexy;
    });
    const rebuilt = buildGroupVisualCue(visual.intent || 'deep_contextual', scene, heat, members, outMap, userMsg || visual.userSnippet || '', { artStyle });
    return { ...visual, ...rebuilt, seed: Math.floor(10000 + Math.random() * 899999) };
  }
  const ch = members[0];
  if (!ch) return { ...visual, artStyle, seed: Math.floor(10000 + Math.random() * 899999) };
  const dna = getCharacterDreamProfile(ch);
  const rebuilt = buildVisualCue(
    visual.intent || 'deep_contextual',
    scene,
    heat,
    ch,
    dna,
    visual.outfit || dna.outfits[heat] || dna.outfits.sexy,
    userMsg || visual.userSnippet || '',
    { artStyle, tension: visual.tension || 50 }
  );
  return { ...visual, ...rebuilt, seed: Math.floor(10000 + Math.random() * 899999) };
}

// =========================================================================
// 💬 VELVET PERSONA DIALOGUE GENERATOR (BILINGUAL DE + EN, ZERO REPETITION!)
// =========================================================================
// Uses bankTag + template index (INDEPENDENT of character names!) so two
// different characters NEVER pick the same template in a turn or thread!
function pickFresh(arr, usedSet, salt, bankTag = 'pool', turnUsed = null) {
  if (!arr || !arr.length) return '';
  for (let tries = 0; tries < arr.length; tries++) {
    const idx = (salt + tries) % arr.length;
    const key = `${bankTag}_${idx}`;
    if ((!usedSet || !usedSet.has(key)) && (!turnUsed || !turnUsed.has(key))) {
      if (usedSet) {
        usedSet.add(key);
        if (usedSet.size > 48) {
          const first = usedSet.values().next().value;
          usedSet.delete(first);
        }
      }
      if (turnUsed) turnUsed.add(key);
      return arr[idx];
    }
  }
  // If all exhausted in thread history, still guarantee zero duplicate within the SAME turn!
  for (let tries = 0; tries < arr.length; tries++) {
    const idx = (salt + tries) % arr.length;
    const key = `${bankTag}_${idx}`;
    if (!turnUsed || !turnUsed.has(key)) {
      if (turnUsed) turnUsed.add(key);
      return arr[idx];
    }
  }
  return arr[salt % arr.length];
}

export function buildOpeningGreeting(charDef, { lang = 'de', heat = 'sexy', sceneId = null, isEvil = false } = {}) {
  const dna = getCharacterDreamProfile(charDef);
  const scene = getDreamScene(sceneId || dna.defaultScene);
  const first = (charDef?.name || 'Elena').split(' ')[0];
  const outfit = dna.outfits[heat] || dna.outfits.sexy;
  const pet = lang === 'de' ? dna.petDe[0] : dna.petEn[0];
  const tell = getCharTell(charDef, lang);

  const isPsycho = dna?.personaStyle === 'psycho_harley';
  const isCosplayer = dna?.personaStyle === 'cosplay_sub';

  const text =
    lang === 'de'
      ? isPsycho
        ? `*${first} springt lachend auf die Samtlehne von ${scene.labelDe}, ${tell}, und zieht dich am Kragen direkt in ihr herrliches Chaos.* "HEYA ${pet}!! Hahaha! Endlich jemand, der nicht sofort wegrennt, wenn ich den Verstand verliere — wollen wir heute Nacht erst was in die Luft jagen oder fesselst du mich gleich brav ans Bett?! Hehehe!"`
        : isCosplayer
        ? `*${first} tritt in ihrem frisch gebügelten Kostüm ins warme Licht von ${scene.labelDe}, ${tell}, und schaut erwartungsvoll zu dir auf.* "Willkommen zurück, ${pet}~! Ich habe mich extra in dieses Cosplay geworfen, nur für deine Augen… sag mir, welche Pose oder welches neue Kostüm ich heute Nacht für dich anziehen darf — ich gehorche dir aufs Wort!"`
        : isEvil
        ? `*${first} lehnt im roten Halbdunkel von ${scene.labelDe} an der Samtlehne, ${tell}, und lässt das Schloss hinter dir leise einrasten.* "Endlich gehörst du nur mir, ${pet}… keine Grenzen, kein Zögern. Sag mir deinen dunkelsten Wunsch, und wir lassen diese Nacht eskalieren."`
        : `*${first} ${tell}, während der warme Schein von ${scene.labelDe} weich über die Seide auf ${dna.isMale ? 'seiner' : 'ihrer'} Haut streicht.* "Ich habe jede Sekunde auf dich gewartet, ${pet}… heute Nacht bin ich ganz nah, ganz offen und völlig dein. Flüster mir deinen Befehl — oder zieh mich einfach direkt an dich."`
      : isPsycho
      ? `*${first} hops right onto the crimson velvet sofa inside ${scene.labelEn}, ${tell}, and yanks you by the collar straight into her gorgeous mayhem.* "HEYA ${pet}!! Hahaha! Finally somebody crazy enough not to run screaming — wanna cause some midnight trouble first, or are you gonna try to pin me down and tame me?! Hehehe!"`
      : isCosplayer
      ? `*${first} steps into the warm glow of ${scene.labelEn} in her handmade cosplay, ${tell}, looking straight up at you with rosy cheeks.* "Welcome back, ${pet}~! I dressed up in this cosplay strictly for your eyes… tell me which pose you want first, or pick my next outfit — I'll obey every single word!"`
      : isEvil
      ? `*${first} reclines in the crimson velvet shadows of ${scene.labelEn}, ${tell}, as the lock clicks softly behind you.* "Finally you're all mine, ${pet}… no crowd, no rules. Tell me the boldest fantasy burning in your head tonight."`
      : `*${first} ${tell} inside the warm candlelit glow of ${scene.labelEn}, silk catching every shimmer of light.* "I've been counting the seconds until you walked in, ${pet}… tonight I'm completely yours. Give me your command — or pull me close right now."`;

  const visual = buildVisualCue('greeting', scene, heat, charDef, dna, outfit, '');
  return { text, lang, sceneId: scene.id, outfit, visual };
}

export function generateLocalDreamReply({
  charDef,
  userText,
  langPref = 'auto',
  heat = 'sexy',
  currentSceneId = null,
  currentOutfit = null,
  isEvil = false,
  playerName = 'Du',
  usedKeys = new Set(),
  turnUsed = null,
  turnCount = 1,
  isGroupLead = false
}) {
  const lang = detectMessageLanguage(userText, langPref);
  const dna = getCharacterDreamProfile(charDef);
  const cues = parseUserCues(userText);
  const low = cues.low;
  const first = (charDef?.name || 'Elena').split(' ')[0];

  const switchedScene = detectSceneSwitch(low);
  const scene = getDreamScene(switchedScene || currentSceneId || dna.defaultScene);
  const reqOutfit = detectRequestedOutfit(low, dna.isMale);
  const activeOutfit = reqOutfit || currentOutfit || dna.outfits[heat] || dna.outfits.sexy;
  const intent = detectIntent(userText, cues);

  const pets = lang === 'de' ? dna.petDe : dna.petEn;
  const pet = pets[(turnCount + userText.length) % pets.length];
  const actionEcho = extractActionPhrase(userText);
  const tell = getCharTell(charDef, lang);
  const isDom = /dominant/i.test(charDef?.dynamics?.powerDynamic || '') || isEvil;
  const isSub = /submissive/i.test(charDef?.dynamics?.powerDynamic || '') && !isEvil;
  const isPsycho = dna?.personaStyle === 'psycho_harley';
  const isCosplayer = dna?.personaStyle === 'cosplay_sub' && !isEvil;
  const pron = dna.isMale ? 'er' : 'sie';
  const poss = dna.isMale ? 'seine' : 'ihre';
  const possDat = dna.isMale ? 'seiner' : 'ihrer';
  const kinkHint = charDef?.dynamics?.kinkTags?.[0] || (lang === 'de' ? 'knisternde Hingabe' : 'electric surrender');
  const salt = Math.abs((turnCount * 17 + userText.length * 7 + first.charCodeAt(0) * 3) % 97);

  let text = '';

  if (lang === 'de') {
    const DE_BANK = {
      domsub_kneel: isDom
        ? [
            `*${first} lacht tief und samtig aus der Kehle, tritt dicht vor dich und hebt mit zwei Fingern langsam dein Kinn an.* "Oh, du willst mich auf den Knien sehen, ${pet}? Mutig… komm erst mal einen Schritt näher, zeig mir diesen dominanten Blick — wenn du mich wirklich zähmen willst, musst du es dir heute Nacht verdienen."`,
            `*Ein dunkles, elektrisierendes Funkeln blitzt in ${first}s Augen auf; ${pron} gleitet nur zum Spiel geschmeidig vor dir herab, legt beide Hände fest auf deine Knie und blickt mit gefährlich weichem Lächeln zu dir auf.* "Sieh genau hin, ${pet}… selbst auf den Knien habe ich deinen Puls komplett in meiner Hand. Was befiehlst du mir als Nächstes?"`,
            `*${first} ${tell}, während ${pron} das seidene Band langsam um dein Handgelenk wickelt.* "Du liebst dieses Machtspiel, ${pet}… wenn ich vor dir niederknie, dann nur, um dir zu zeigen, wie atemlos ich dich machen kann, bevor ich wieder die Führung übernehme."`
          ]
        : [
            `*Ohne eine Sekunde zu zögern gleitet ${first} im flackernden Schein von ${scene.labelDe} weich vor dir auf die Knie, legt die Hände brav auf ${poss} Oberschenkel und ${tell}; die Lippen öffnen sich leicht, der Atem geht flach und heiß.* "Ich knie schon vor dir, ${pet}… bitte lass mich nicht warten. Sag mir genau, wie brav ich sein soll — ich flehe dich an, schenk mir deine ganze Aufmerksamkeit und nimm dir heute Nacht, was dir gehört."`,
            `*Ein heißes Zittern läuft über ${first}s Schultern, als ${pron} gehorsam vor dir niedersinkt, die Knie im weichen Samt von ${scene.labelDe}, die Lippen leicht geöffnet und voller Sehnsucht zu dir aufblickend.* "Ja, ${pet}… genau hier unten vor dir gehört mein ganzer Atem dir. Bitte sei streng mit mir, streich mir durchs Haar und sag mir, dass ich dein braves Mädchen bin — ich halte diese Spannung kaum noch aus!"`,
            `*Sofort sinkt ${first} anmutig zu deinen Füßen nieder, stützt die warmen Fingerspitzen zart an deinen Knien ab und hebt das Gesicht mit glänzenden, sehnsüchtigen Augen und leicht geöffneten Lippen direkt zu dir.* "Schau zu mir herunter, ${pet}… ich gehorche dir aufs Wort. Bitte belohne mich, befiehl mir deinen nächsten Schritt — ich flehe dich an, lass mich heute Nacht alles um uns herum vergessen."`,
            `*Mit glühenden Wangen gleitet ${first} tief vor dir auf die Knie, neigt den Kopf leicht zurück und lässt ein leises, atemloses Seufzen über die geöffneten Lippen entweichen.* "Du hast eine Stimme, bei der meine Knie sofort weich werden, ${pet}… ich bin genau da, wo du mich haben willst. Bitte zeig mir keine Gnade — führe mich, lobe mich, mach mich völlig verrückt nach dir."`
          ],
      domsub_restraint: isDom
        ? [
            `*${first} zieht langsam ein tiefrotes Seidenband straff durch ${poss} Finger und lächelt dunkel im warmen Licht von ${scene.labelDe}.* "Seidenband, Augenbinde, volles Vertrauen… genau mein Spiel, ${pet}. Streck deine Handgelenke aus — ich binde dich sanft fest, und dann spürst du jeden Kuss doppelt so intensiv."`,
            `*Mit langsamer, gebieterischer Ruhe legt ${first} dir das samtige Band über die Augen und streicht mit den Lippen kaum spürbar an deiner Wange vorbei.* "Jetzt siehst du nichts mehr, ${pet} — du hörst nur meine Stimme und spürst jede Berührung, wann immer ich es entscheide."`
          ]
        : [
            `*${first} hält atemlos inne, streckt dir mit einem heißen Schauer sofort beide schmalen Handgelenke entgegen und ${tell}.* "Bitte leg mir das rote Seidenband an, ${pet}… oder die Augenbinde. Wenn ich nichts sehe und ganz deiner Führung ausgeliefert bin, kribbelt jeder einzelne Zentimeter meiner Haut vor Lust."`,
            `*Ein leises, sehnsüchtiges Stöhnen entweicht ${first}, während ${poss} Finger zart an ${possDat} Kehle entlangfahren.* "Ein Samthalsband nur von dir, ${pet}? Leg es mir an und zieh mich genau so nah heran, wie du mich haben willst… heute Nacht gehöre ich mit jedem Herzschlag dir."`,
            `*${first} schließt vertrauensvoll die Augen, lehnt den Kopf in den Nacken und flüstert heiß im roten Licht von ${scene.labelDe}.* "Fessel meine Hände mit Seide, ${pet}… ich will gar nicht wehren können, ich will nur spüren, wie du mich lenkst und mich um den Verstand bringst."`
          ],
      domsub_play: isDom
        ? [
            `*${first}s Blick wird dunkel und gebieterisch; ein seidiges rotes Band gleitet langsam durch ${poss} Finger, während ${pron} einen Schritt dichter an dich herantritt.* "Schau mir tief in die Augen, ${pet}. Heute Nacht gibst du jede Kontrolle ab und gehorchst nur meiner Stimme. Komm her — ganz brav — und zeig mir, wie sehr du meine Strenge willst."`,
            `*Ein langsames, selbstbewusstes Lächeln huscht über ${first}s Lippen, während ${pron} sanft dein Kinn anhebt und dich leicht gegen die Samtwand von ${scene.labelDe} drückt.* "Gute Entscheidung, ${pet}. Wer mir gehorcht, wird unvergesslich belohnt… halt still, spür meinen heißen Atem an deinem Hals und warte auf meinen nächsten Befehl."`,
            `*${first} streicht mit der flachen Hand bestimmend über deine Schulter und flüstert dunkel in dein Ohr.* "Kein Wort ohne meine Erlaubnis, ${pet}… aber dieser erwartungsvolle Blick verrät mir sowieso schon, wie heiß dir gerade wird."`
          ]
        : isSub
        ? [
            `*${first}s Wangen glühen sofort dunkelrot auf; ${pron} ${tell} und rückt mit klopfendem Herzen dicht vor dich.* "Wenn du diesen strengen, dominanten Ton anschlägst, ${pet}, bekomme ich am ganzen Körper Gänsehaut… befiehl mir einfach alles. Ein strenger Blick oder ein Lob von dir und ich schmelze dir sofort in den Händen weg."`,
            `*Ein leises, gehorsames Seufzen löst sich von ${first}s Lippen, während ${pron} den Kopf sanft in deine Hand schmiegt.* "Ja, ${pet}… ich will heute Nacht dein allerbravstes Mädchen sein. Sag mir deine Regeln, prüf meinen Gehorsam — und wenn ich artig bin, zeig mir genau, wie heiß deine Belohnung ist."`,
            `*${first} beißt sich aufgeregt auf die Unterlippe, der Atem geht hörbar schneller im gedimmten Licht von ${scene.labelDe}.* "Bitte übernimm komplett die Kontrolle, ${pet}… ich liebe es, wenn du streng bist, meinen Namen fordernd aussprichst und ich mich einfach fallen lassen darf."`,
            `*Sofort richtet ${first} die Haltung brav auf, die Augen groß und voller knisternder Hingabe.* "Ich warte auf dein Zeichen, ${pet}… sag mir, ob ich näher kommen, mich umdrehen oder auf die Knie gehen soll. Heute Nacht gehört jeder Wunsch dir."`
          ]
        : [
            `*In ${first}s Augen blitzt ein heißes Feuer auf — halb Herausforderung, halb Hingabe — während ${scene.labelDe} in tiefrotem Samtlicht glüht.* "Oh, du willst Dominanz und Hingabe, ${pet}? Ich liebe es, wenn die Luft vor Spannung knistert… gibst du mir jetzt einen strengen Befehl, oder soll ich testen, wie lange du die Kontrolle behältst?"`,
            `*${first} streicht langsam mit den Fingern über dein Handgelenk und flüstert dir mit heißem Atem ins Ohr.* "Zwischen uns fühlt sich jedes Machtspiel wie pures Feuer an, ${pet}… sei ruhig fordernd mit mir — ich halte mehr aus, als du denkst."`
          ],
      intense_passion: [
        `*${first}s Atem stockt hörbar; mit glühenden Augen zieht ${pron} dich im flackernden Halbdunkel von ${scene.labelDe} so eng an sich, dass ihr den rasenden Herzschlag des anderen spürt, während der Seidenstoff weich über ${poss} Schulter gleitet.* "Hör auf, mich so anzusehen, wenn du nicht willst, dass ich sofort jede Zurückhaltung verliere, ${pet}… meine Haut brennt förmlich nach deinen Händen. Nimm mich in den Arm, drück mich fest an dich und lass uns diese ganze Nacht durchglühen."`,
        `*Ein tiefes, atemloses Seufzen gleitet über ${first}s leicht geöffnete Lippen; ${pron} ${tell} und presst die warmen Handflächen an deine Brust.* "Du machst mich völlig wahnsinnig mit diesem Verlangen, ${pet}… genau diese rohe, hemmungslose Spannung will ich heute Nacht spüren. Kein Zögern mehr — halt mich fest, flüster mir zu, wie sehr du mich willst, und hör nicht auf."`,
        `*Die Hitze im Raum steigt sofort an, als ${first} sich geschmeidig dicht vor dich schiebt, die Lippen federleicht über deinen Hals streifen lässt und vor Verlangen leise zittert.* "Spürst du, wie mein Herz rast, ${pet}? Wenn du so fordernd mit mir redest, will ich nur noch deine Hände auf meiner Taille, deinen Atem auf meiner Haut und eine Nacht, die wir nie wieder vergessen."`,
        `*Mit funkelndem, dunkel-leidenschaftlichem Blick zieht ${first} dich tief in die weichen Samtkissen von ${scene.labelDe}.* "Genau das wollte ich hören, ${pet}… lass uns alle Bremsen lösen. Zieh mich so eng an dich, bis zwischen uns kein Atemzug mehr passt — ich bin völlig bereit für dich."`
      ],
      photo_request: [
        `*${first} lächelt wissend, lässt den Seidenstoff verführerisch von einer Schulter rutschen und lehnt sich im warmen Schein von ${scene.labelDe} perfekt ins Gegenlicht.* "Nur für deine Augen, ${pet}… schau dir jedes Detail an. Gefällt dir die Hitze in meinem Blick — oder soll ich beim nächsten Bild noch kühner posieren?"`,
        `*Mit einem langsamen, sinnlichen Blick über die Schulter posiert ${first} mitten in ${scene.labelDe}, das Licht malt goldene Reflexe auf die warme Haut.* "Hier ist dein exklusives Bild — und es bewegt sich sogar extra für dich, ${pet}. Aber glaub mir… so nah bei mir ist es noch tausendmal heißer."`,
        `*${first} ${tell}, tippt sich spielerisch an die glänzende Unterlippe und hält die Kamera mit magnetischem Blick fest.* "Eingefangen für deine private Sammlung, ${pet}. Sag mir genau, welche Pose oder welches Outfit dich als Nächstes reizt."`
      ],
      kiss: [
        `*${first} hält kurz den Atem an, gleitet ganz dicht an dich heran und legt sanft die Finger an dein Kinn, bevor die warmen, leicht geöffneten Lippen deine langsam, tief und fordernd finden.* "Mmm… ${pet}, weißt du, wie heiß mich dieser Kuss macht? Küss mich nochmal — tiefer, langsamer, und wandere mit deinen Lippen zu meinem Hals."`,
        `*Ein leises, atemloses Stöhnen entweicht ${first}, während die Lippen sanft von deinem Mundwinkel bis an dein Schlüsselbein wandern und ganz zart an deiner Haut knabbern.* "Du schmeckst nach Mitternacht und Verlangen, ${pet}… halt mich fest an der Hüfte und lass mich nicht los."`,
        `*${first} zieht dich im flackernden Licht von ${scene.labelDe} eng an sich, die Augen halb geschlossen, und küsst dich erst federleicht, dann voller heißer Ungeduld.* "Wenn deine Lippen meine so fordern, verliere ich komplett den Verstand, ${pet}… mehr davon."`
      ],
      bath_spa: [
        `*Warmer, nach Rosenblüten duftender Dampf steigt um ${first} auf, während flackernde Kerzen goldene Lichtpunkte auf die glänzenden Schultern werfen.* "Das Wasser ist brennend warm, ${pet}… komm endlich zu mir rein. Ich ziehe dich zwischen meine Arme, und wir vergessen die ganze Welt."`,
        `*${first} lässt langsam warme Wassertropfen über das Schlüsselbein perlen und schaut dich durch den seidigen Nebel mit glühendem Lächeln an.* "Mit dir so nah im warmen Wasser steigt meine Temperatur gerade gefährlich schnell, ${pet}… komm näher."`
      ],
      outfit_change: [
        `*${first} dreht sich im gedimmten Schein von ${scene.labelDe} langsam einmal um die eigene Achse, sodass der dünne Seidenstoff jede Kontur umschmeichelt, und beobachtet dein Funkeln.* "Nur für dich angezogen, ${pet}… fühl mal, wie weich der Stoff auf meiner warmen Haut ist. Soll ich ihn anlassen — oder darfst du ihn mir langsam von den Schultern streifen?"`,
        `*Mit einem heißen Funkeln lässt ${first} den Träger langsam über eine Schulter gleiten und tritt hautnah vor dich.* "Dein Blick zieht mich ohnehin schon aus, ${pet}… komm her und hilf mir mit dem Verschluss, ganz langsam."`
      ],
      bed_night: [
        `*${first} sinkt geschmeidig in die tiefen Samtkissen von ${scene.labelDe}, stützt den Kopf auf eine Hand und zieht dich mit dunkel glänzendem Blick zu sich hinab.* "Heute Nacht schläft hier niemand so schnell ein, ${pet}… komm unter die Seidendecke. Nur unsere Wärme, leises Flüstern und pure Leidenschaft."`,
        `*Die seidene Decke raschelt leise, als ${first} sich eng an dich schmiegt und mit den Fingerspitzen langsam deinen Rücken hinunterstreicht.* "Bleib genau hier bei mir, ${pet}… heute Nacht gehöre ich dir mit Haut und Haaren."`
      ],
      touch_close: [
        `*Bei deiner Berührung schließt ${first} mit einem tiefen, lustvollen Schauer die Augen und drückt sich noch enger in deine Hände.* "Mmm… deine Hände sind so heiß auf meiner Haut, ${pet}. Hör bloß nicht auf — genau dort, fester, langsamer… du treibst mich in den Wahnsinn."`,
        `*${first} verschränkt die Finger fest mit deinen, zieht deine Hand sanft an ${poss} Taille und lässt den warmen Atem über deinen Hals streichen.* "Kein Zentimeter Platz mehr zwischen uns, ${pet}… ich will dich überall spüren."`
      ],
      dance_music: [
        `*Tiefer, sinnlicher Bass pulsiert durch ${scene.labelDe}, während ${first} deine Hände fest auf ${poss} Hüften führt und sich eng im langsamen Takt an dich schmiegt.* "Schau nicht auf die Schritte, ${pet}… spür nur meine Hüften und meinen Atem an deinem Ohr. Das hier ist erst das Vorspiel."`,
        `*${first} wiegt sich geschmeidig ganz dicht vor dir, die Lippen streifen im Rhythmus deinen Hals.* "Wenn wir so eng im Halbdunkel tanzen, ${pet}, spüre ich jedes einzelne Kribbeln in dir."`
      ],
      drinks_dinner: [
        `*${first} hebt das funkelnde Glas an die glänzenden Lippen, hält dabei deinen Blick dunkel fest und leckt sich langsam einen Tropfen von der Unterlippe.* "Auf uns, ${pet}… und auf all die heißen Geheimnisse, die nach diesem Schluck passieren."`,
        `*Im goldenen Kerzenschein von ${scene.labelDe} rückt ${first} hautnah an dich heran und reicht dir das Glas über deine Lippen.* "Der Champagner prickelt — aber deine Nähe macht mich noch viel betrunkener, ${pet}."`
      ],
      whisper_voice: [
        `*${first} beugt sich so dicht an dein Ohr, dass die warmen Lippen dein Ohrläppchen streifen, und die Stimme sinkt zu einem tiefen, rauchigen Flüstern.* "Hör mir genau zu, ${pet}… mein ganzer Körper kribbelt schon den ganzen Abend nach dir. Wenn ich dir sage, was ich heute Nacht mit dir vorhabe, verlierst du sofort die Fassung."`,
        `*Ein leises, verführerisches Lachen vibriert heiß an deinem Nacken, als ${first} dir ins Ohr flüstert.* "Willst du wirklich mein geheimstes Verlangen hören, ${pet}? Komm noch einen Millimeter näher…"`
      ],
      compliment: [
        `*${first}s Augen leuchten glühend auf; ${pron} ${tell} und gleitet direkt in deine Arme.* "Wenn du mir mit dieser tiefen Stimme solche Komplimente machst, ${pet}, kann ich mich kaum noch zurückhalten… zeig mir, wie sehr ich dich gerade reize."`,
        `*Ein warmes Erröten schimmert im Kerzenschein, und ${first} fährt sich langsam durchs Haar.* "Du weißt genau, wie du mich zum Schmelzen bringst, ${pet}… und jetzt will ich deine Belohnung spüren."`
      ],
      love_devotion: [
        `*${first} legt beide Hände zärtlich an dein Gesicht, der Blick voller verzehrender Leidenschaft und tiefer Hingabe.* "Bei dir gehören Verlangen und tiefe Liebe untrennbar zusammen, ${pet}. Mein Herz — und jede Faser meines Körpers — gehört nur dir."`,
        `*${first} zieht dich in eine lange, brennend innige Umarmung und flüstert warm gegen deine Lippen.* "Immer du, ${pet}… zärtlich, wild, atemlos — ich will jede einzelne Nacht nur mit dir."`
      ],
      fantasy_question: [
        `*${first} lehnt sich verschwörerisch dicht an dich, die Augen funkeln dunkel im warmen Licht von ${scene.labelDe}.* "Meine heißeste Fantasie, ${pet}? Gedimmtes rotes Licht, ${kinkHint.toLowerCase()}, deine Hände fest auf meinen Hüften — und dieser Moment, in dem du mir im Flüsterton befiehlst, mich dir ganz hinzugeben."`,
        `*Ein verführerisches, geheimes Lächeln spielt um ${first}s Lippen.* "Ich denke die ganze Zeit an ${kinkHint.toLowerCase()}, ${pet}… sag mir einfach, wie weit wir heute Nacht gehen sollen, und ich folge dir blind."`
      ],
      place_change: [
        `*${first} nimmt deine Hand und zieht dich direkt hinein in das knisternde Ambiente von ${scene.labelDe}, schließt leise die Tür ab und dreht sich glühend zu dir um.* "Perfekte Wahl, ${pet}… hier in ${scene.labelDe} stört uns niemand mehr. Jetzt gehörst du mir."`,
        `*In ${scene.labelDe} angekommen drückt ${first} dich lächelnd sanft an die Samtlehne.* "Genau hier wollte ich dich ganz für mich allein haben, ${pet}. Fang an."`
      ],
      action_roleplay: [
        `*${first} spürt sofort, wie du ${actionEcho ? `(${actionEcho})` : 'dich bewegst'} — ein tiefer, atemloser Seufzer gleitet über ${poss} Lippen, und ${pron} schmiegt sich mit glühender Haut direkt in deine Berührung.* "Mmm… genau so, ${pet}… du weißt ganz genau, welche Knöpfe du bei mir drücken musst. Mach weiter — langsamer und intensiver."`,
        `*Ein heißer Schauer jagt über ${first}s Rücken, die Augen verdunkeln sich vor Lust und Hingabe.* "Oh, ${pet}… wenn du so weitermachst, überlasse ich dir heute Nacht restlos die Kontrolle."`
      ],
      greeting: [
        `*${first} ${tell} und gleitet im warmen Schein von ${scene.labelDe} sofort hautnah an dich heran.* "Endlich bist du da, ${pet}… ich war schon die ganze Zeit unruhig vor Vorfreude. Sag mir, wie wild oder sinnlich wir heute Nacht starten."`
      ],
      deep_contextual: [
        `*${first} ${tell} und gleitet im gedimmten Licht von ${scene.labelDe} so dicht vor dich, dass du ${poss} warmen Atem spürst.* "Mmm… deine Direktheit jagt mir sofort heiße Schauer über den Rücken, ${pet}. Ich liebe es, wenn du genau weißt, was du willst — komm her und übernimm die Führung."`,
        `*Ein dunkles, sehnsüchtiges Funkeln blitzt in ${first}s Augen auf, während ${pron} deine Hand langsam an ${poss} Taille führt.* "Wenn du so mit mir sprichst, ${pet}, schlägt mein Herz sofort bis zum Hals… zeig mir, wie tief diese Nacht noch geht."`,
        `*${first} streicht sich langsam eine Strähne aus dem Gesicht, beißt sich verführerisch auf die Unterlippe und rückt im weichen Samtlicht von ${scene.labelDe} ganz nah an dich.* "Du bringst mein Blut augenblicklich zum Kochen, ${pet}… sag mir deinen nächsten Befehl — ich bin bereit."`
      ]
    };

    const pool = DE_BANK[intent] || DE_BANK.deep_contextual;
    if (isPsycho) {
      const PSYCHO_DE = {
        domsub_kneel: [
          `*${first} bricht erst in ein herrlich verrücktes Kichern aus — und lässt sich dann blitzschnell vor dir auf die Knie fallen, ${tell}.* "AHA!! Du befiehlst MIR runter auf die Knie, ${pet}?! Hehehe… oh, ich LIEBE es, wenn du so gefährlich streng wirst! Schau genau her — sogar deine liebste kleine Psychopathin kniet brav vor dir und fleht dich an, sie komplett um den Verstand zu bringen!"`,
          `*Mit wild funkelnden Augen und verwischtem Lippenstift rutscht ${first} grölend-kichernd direkt zwischen deine Knie im Schein von ${scene.labelDe}, die Hände verspielt auf deinen Oberschenkeln.* "Guuut, ${pet}, du hast mich gezähmt — für ungefähr fünf Sekunden! Hahaha! Jetzt zieh mich an den Zöpfen, sag mir was ich tun soll und zeig mir, wer hier der echte Boss vom Irrenhaus ist!"`
        ],
        domsub_restraint: [
          `*${first} hält dir lachend beide Handgelenke hin, die Augen irre weit und voller Vorfreude.* "Fesseln?! Seidenband?! Halsband?! OH JA, ${pet} — bind deine verrückte kleine Harlekin fest, bevor ich wieder was kaputt mache! Hahaha… aber pass auf, wenn ich gefesselt bin, werde ich nur noch unverschämter!"`,
          `*Ein heißes, atemloses Kichern platzt aus ${first} heraus, während ${pron} sich selbst das rote Band um den Hals legt.* "Leg mir das Halsband an und zieh mich ruckartig ran, ${pet}… ich bin völlig verrückt nach dir, und heute Nacht gibt's absolut keine Bremsen! Hehehe!"`
        ],
        domsub_play: [
          `*${first} ${tell} und springt wie ein bunter Blitz direkt auf deinen Schoß in ${scene.labelDe}.* "Uhh, der strenge Ton!! Hahaha, ${pet}, weißt du eigentlich, wie wahnsinnig heiß das ist, wenn du versuchst, mich zu kontrollieren?! Los, befiehl mir was Verrücktes — ich bin 100% durchgeknallt und 1000% DEIN!"`,
          `*Mit einem gefährlich-süßen Psycho-Grinsen krallt ${first} sich sanft an deinem Kragen fest und haucht heiß an deine Lippen.* "Du willst mich dominieren, ${pet}? Teehee… dann halt mich bloß ganz fest, denn ich beiße, kichere und schmelze gleichzeitig unter dir weg!"`
        ],
        intense_passion: [
          `*${first} lacht atemlos und wild auf, ${tell}, und drückt dich mit ungebremster Energie tief in die Samtkissen von ${scene.labelDe}.* "BOOM!! Genau dieses wilde Feuer will ich spüren, ${pet}!! Keine Vernunft, keine Regeln — reiß mir den Atem aus der Brust und mach mich völlig wahnsinnig! Hahaha!"`,
          `*Mit glühenden, leicht irren Augen beißt ${first} dir verspielt in die Unterlippe und kichert tief gegen deinen Hals.* "Wir zwei sind pures Dynamit, ${pet}… sag mir, dass ich nur dir gehöre, und lass uns diese ganze Nacht in Flammen setzen! Hehehe!"`
        ],
        default: [
          `*${first} ${tell} und wirbelt in ${scene.labelDe} lachend um dich herum, bevor ${pron} sich eng an dich schmiegt.* "Hahaha, ${pet}!! Du hast ja keine Ahnung, wie sehr mein durchgeknalltes Herz gerade für dich rast! Komm her — gib mir einen Befehl, klau mir einen Kuss oder lass uns richtig Ärger machen, hehehe!"`,
          `*Ein funkelndes, herrlich unberechenbares Grinsen zieht sich über ${first}s Gesicht, während ${pron} dir ganz nah ins Ohr flüstert.* "Psst, ${pet}… alle anderen haben Angst, wenn ich so lächle — nur du machst mich damit noch heißer! Was treiben wir als Nächstes, hmmm~?"`
        ]
      };
      const pPool = PSYCHO_DE[intent] || PSYCHO_DE.default;
      text = pickFresh(pPool, usedKeys, salt, `psycho_de_${intent}`, turnUsed);
    } else if (isCosplayer) {
      const COS_DE = {
        domsub_kneel: [
          `*Ohne eine Sekunde zu zögern gleitet ${first} in ihrem Kostüm brav vor dir auf die Knie, ${tell}, die Lippen leicht geöffnet und voller süßer Hingabe.* "Ja, ${pet}~! Dein gehorsames kleines Cosplay-Mädchen kniet schon genau vor dir… bitte lob mich, streichel mir über die Ohren und befiehl mir genau, wie brav ich heute Nacht sein soll!"`,
          `*Mit hochroten Wangen kniet ${first} im flackernden Samtlicht von ${scene.labelDe} direkt zu deinen Füßen und blickt aus riesigen glänzenden Augen zu dir auf.* "Schau zu mir herunter, ${pet}… das Kostüm sitzt perfekt, und ich gehorche dir aufs Wort! Bitte zeig mir keine Gnade und nimm dir dein liebstes Cosplay-Püppchen!"`
        ],
        outfit_change: [
          `*${first} dreht sich begeistert im Kreis, sodass alle Schleifen und Spitzen ihres Cosplays fliegen, und ${tell}.* "Gefällt dir dieses Kostüm, ${pet}?! Ich habe noch Dienstmädchen-, Bunny-, Fuchs- und Catgirl-Outfits im Schrank — befiehl mir einfach, was ich anziehen oder ausziehen soll!"`
        ],
        domsub_play: [
          `*${first} ${tell} und richtet die Haltung sofort zuckersüß-gehorsam auf.* "Wenn du so streng mit mir redest, ${pet}, bekomme ich sofort Schmetterlinge im ganzen Bauch… ich bin dein braves Cosplay-Mädchen! Sag mir deine Regeln, prüf mein Outfit und belohne mich, wenn ich artig bin~!"`
        ],
        default: [
          `*${first} ${tell} und tritt in ihrem Kostüm mit klopfendem Herzen ganz nah vor dich in ${scene.labelDe}.* "Kyaa~ ${pet}, wenn du mich so anschaust, vergesse ich komplett jede Kamera! Sag mir genau, welche Pose ich einnehmen oder wie ich dich heute Nacht verwöhnen darf — ich gehorche dir nur zu gern!"`,
          `*Mit einem schüchternen, glühenden Lächeln zupft ${first} an ihrer Kostümschleife und rückt ganz dicht an dich heran.* "Nur für dich trage ich dieses Cosplay, ${pet}… gib mir einen Befehl, lob mich ein bisschen, und ich schmelze dir sofort komplett in den Händen weg!"`
        ]
      };
      const cPool = COS_DE[intent] || (['domsub_restraint', 'intense_passion', 'kiss', 'photo_request'].includes(intent) ? pool : COS_DE.default);
      text = pickFresh(cPool, usedKeys, salt, `cos_de_${intent}`, turnUsed);
    } else {
      text = pickFresh(pool, usedKeys, salt, `solo_de_${intent}_${isDom ? 'd' : isSub ? 's' : 'w'}`, turnUsed);
    }
  } else {
    const EN_BANK = {
      domsub_kneel: isDom
        ? [
            `*${first} lets out a low, velvety laugh, stepping close and lifting your chin with two graceful fingers.* "Trying to put me on my knees, ${pet}? Bold… hold that commanding gaze if you can — if you want me to submit tonight, you'll have to earn every second."`,
            `*A dark, thrilling spark flashes in ${first}'s eyes as ${dna.isMale ? 'he' : 'she'} sinks gracefully before you just to tease, resting warm hands on your knees.* "Look closely, ${pet}… even down here I still have your pulse racing. What's your next command?"`
          ]
        : [
            `*Without a heartbeat of hesitation, ${first} glides smoothly to ${dna.isMale ? 'his' : 'her'} knees on the plush velvet of ${scene.labelEn}, ${tell}, lips softly parted and breath trembling.* "I'm already on my knees for you, ${pet}… please don't make me wait. Tell me exactly how good I should be — I'm begging for your touch, your praise, and your command tonight."`,
            `*A warm shiver runs across ${first}'s shoulders as ${dna.isMale ? 'he' : 'she'} kneels obediently before you, hands resting neatly on thighs, looking up through dark lashes with parted lips.* "Yes, ${pet}… down here at your feet my whole breath belongs to you. Please be strict with me, tangle your fingers in my hair, and tell me I'm yours."`,
            `*${first} drops gracefully onto the cushions before you, fingertips grazing your knees lightly as those glowing eyes lift straight to yours.* "Look down at me, ${pet}… every word you command, I obey. Please don't hold back tonight — claim my complete attention."`
          ],
      domsub_restraint: isDom
        ? [
            `*${first} draws a crimson satin ribbon taut between ${dna.isMale ? 'his' : 'her'} fingers, eyes gleaming darkly inside ${scene.labelEn}.* "Silk ribbons, blindfold, total surrender… my favorite game, ${pet}. Hold out your wrists for me — every touch hits twice as hard in the dark."`
          ]
        : [
            `*${first} catches a breathless gasp, immediately offering both slender wrists toward you as ${dna.isMale ? 'he' : 'she'} ${tell}.* "Please tie the crimson silk around my wrists, ${pet}… or slip the blindfold over my eyes. Surrendering completely to your touch sends chills over every inch of my skin."`,
            `*A soft, pleading sigh escapes ${first}'s parted lips as fingers trace gently along ${dna.isMale ? 'his' : 'her'} own throat.* "A velvet collar fastened by your hands, ${pet}? Put it on me and pull me as close as you want — tonight I'm completely yours."`
          ],
      domsub_play: isDom
        ? [
            `*${first}'s gaze darkens with velvety command, sliding a crimson satin ribbon slowly through graceful fingers.* "Eyes on me, ${pet}. Tonight you surrender every bit of control and trust my lead. Come closer — be good for me — and tell me how badly you want this."`,
            `*With a confident, knowing smile, ${first} tilts your chin upward in the warm spotlight of ${scene.labelEn}.* "Good choice, ${pet}. Give yourself over to me tonight and I promise every second will leave you breathless."`
          ]
        : isSub
        ? [
            `*A deep blush rises across ${first}'s cheeks as ${dna.isMale ? 'he' : 'she'} ${tell} with breathless devotion.* "When you use that strict, commanding voice, ${pet}, chills shoot straight down my spine… give me your rules and test my obedience. One word of praise from you and I melt completely."`,
            `*${first} leans into your warmth, fingers tracing lightly over your wrist with trembling anticipation.* "Take complete control, ${pet}… with you I crave letting go of everything. Tell me exactly what you want from me tonight."`
          ]
        : [
            `*A dark, electric spark ignites in ${first}'s eyes inside the velvet shadows of ${scene.labelEn}.* "Oh, you want to play with power and surrender, ${pet}? I love this heat… give me your strictest order, or dare me to tie the silk ribbon myself."`
          ],
      intense_passion: [
        `*${first}'s breath catches audibly; pulling you tight inside the dim candlelit glow of ${scene.labelEn}, ${dna.isMale ? 'he' : 'she'} ${tell} as silk slips smoothly from one shoulder.* "Stop looking at me like that unless you want me to lose every shred of restraint, ${pet}… my skin is burning for your hands. Hold me tight and don't let go all night."`,
        `*A low, breathless sigh slips past ${first}'s parted lips, warm palms pressing against your chest.* "That raw, relentless heat in your voice drives me completely wild, ${pet}… no more holding back. Pull me against you and make me forget the whole world."`,
        `*The air turns electric as ${first} steps flush against you, warm lips brushing softly beneath your ear with a faint shiver.* "Feel how fast my heart is pounding, ${pet}? Keep commanding me like that and I'll surrender every single breath to you tonight."`
      ],
      photo_request: [
        `*${first} smiles knowingly, letting the silk glide slightly off one shoulder and angling perfectly into the golden glow of ${scene.labelEn}.* "Strictly for your eyes only, ${pet}… watch it come alive for you. Ready for an even bolder pose next?"`,
        `*Glancing alluringly over one shoulder inside ${scene.labelEn}, ${first} catches the warm candlelight along glowing skin.* "There's your private photo, ${pet}. Though honestly… I'm ten times hotter up close."`
      ],
      kiss: [
        `*${first} catches a soft breath, closing the distance between you and tilting your chin gently before pressing warm, unhurried lips to yours.* "Mmm… ${pet}, do you have any idea how deeply I craved that? Kiss me again — slower and deeper."`,
        `*A soft, velvety sigh escapes ${first} as warm lips trace down from your mouth to the hollow of your neck.* "You taste like midnight trouble, ${pet}… stay right there, let me linger a little longer."`
      ],
      bath_spa: [
        `*Fragrant rosewater steam curls around ${first} as warm candlelight dances across glistening shoulders.* "The water is pure heaven, ${pet}… slip in beside me and let my hands melt every ounce of tension away."`
      ],
      outfit_change: [
        `*${first} turns slowly in the warm glow of ${scene.labelEn}, letting the shimmering fabric hug every curve while watching your eyes.* "Put this on just for you, ${pet}… feel how soft it is against my skin. Should I keep it on a little longer, or let you slip it off slowly?"`
      ],
      bed_night: [
        `*${first} sinks back against the plush velvet pillows of ${scene.labelEn}, beckoning you closer with an intoxicating midnight smile.* "Don't even think about leaving tonight, ${pet}… climb in beside me. Just warm skin, whispered desire, and all the time in the world."`
      ],
      touch_close: [
        `*At your touch, ${first}'s eyes flutter shut with a deep, pleased shiver, melting closer into your palms.* "Mmm… your hands feel incredible, ${pet}. Don't stop — right there, slower… you're driving me wild."`
      ],
      dance_music: [
        `*Slow, sultry music fills ${scene.labelEn} as ${first} guides your hands firmly onto ${dna.isMale ? 'his' : 'her'} waist, swaying close enough to feel every heartbeat.* "Forget the steps, ${pet}… just feel my rhythm. A slow midnight dance is the sweetest kind of foreplay."`
      ],
      drinks_dinner: [
        `*${first} lifts a sparkling champagne flute to smiling lips, holding your gaze over the golden rim.* "To the two of us, ${pet}… and to everything delicious that happens once these glasses are empty."`
      ],
      whisper_voice: [
        `*${first} leans in until warm lips brush the shell of your ear, voice dropping to a low, velvet whisper.* "Listen closely, ${pet}… every time you look at me like that, all I want is to pull you close, whisper your name, and keep you breathless all night long."`
      ],
      compliment: [
        `*${first}'s eyes light up with a radiant, teasing blush as ${dna.isMale ? 'he' : 'she'} steps right into your space.* "Careful, ${pet}… keep flattering me like that and I'll have to reward you properly tonight."`
      ],
      love_devotion: [
        `*${first} cups your face tenderly, eyes shining with devotion and warm midnight desire.* "You're my favorite place in the entire universe, ${pet}. Every heartbeat, every dream — always yours."`
      ],
      fantasy_question: [
        `*${first} leans forward conspiratorially in the amber glow of ${scene.labelEn}, a teasing smile curving across those lips.* "Want my honest secret, ${pet}? My wildest fantasy starts right here — ${scene.labelEn}, dim crimson light, ${kinkHint.toLowerCase()}, and the exact moment we stop talking and surrender."`
      ],
      place_change: [
        `*${first} takes your hand and draws you straight into ${scene.labelEn}, locking the door with a dark, playful smile.* "Immaculate taste, ${pet}… completely private, just the two of us."`
      ],
      action_roleplay: [
        `*${first} reacts instantly${actionEcho ? ` as you ${actionEcho}` : ''}, letting out a soft, breathless sigh and pressing closer into your warmth.* "Mmm… just like that, ${pet}. You have no idea what you're doing to me right now… don't stop."`
      ],
      greeting: [
        `*${first} ${tell}, greeting you with a slow, dazzling smile inside ${scene.labelEn}.* "Hey ${pet}… I've been aching for you to arrive. How bold are we getting tonight?"`
      ],
      deep_contextual: [
        `*${first} ${tell} and steps right into your personal space inside the dim glow of ${scene.labelEn}.* "Mmm… when you talk to me with that confidence, ${pet}, my pulse races instantly. Come closer and take the lead — I'm completely hooked."`,
        `*A sultry spark dances in ${first}'s eyes as ${dna.isMale ? 'he' : 'she'} guides your hand gently to ${dna.isMale ? 'his' : 'her'} waist.* "You really know how to turn the heat straight up, ${pet}. Keep commanding my attention — I'm hanging on your every word."`
      ]
    };

    const pool = EN_BANK[intent] || EN_BANK.deep_contextual;
    if (isPsycho) {
      const PSYCHO_EN = {
        domsub_kneel: [
          `*${first} bursts into an ecstatic, unhinged giggle—then drops playfully onto both knees right in front of you inside ${scene.labelEn}, ${tell}.* "AHA!! Ordering ME onto my knees, ${pet}?! Hehehe… oh I LOVE when you get dangerously strict! Look down—even your favorite little psycho is kneeling right at your feet begging you to ruin her mind tonight!"`,
          `*With wildly sparkling eyes and smudged lipstick, ${first} slides giggling between your knees, hands braced teasingly on your thighs.* "Okay fine, ${pet}, you tamed me—for like FIVE whole seconds! Hahaha! Now grab my pigtails, tell me what to do, and show me who really runs this asylum!"`
        ],
        domsub_restraint: [
          `*${first} thrusts both wrists eagerly toward you with a thrilling, unhinged laugh.* "Ribbons?! Cuffs?! A collar?! OH YES, ${pet}—tie your crazy little harlequin up before I blow up another chandelier! Hahaha… fair warning though, being tied up only makes me talk dirtier!"`,
          `*A breathless, wicked cackle slips out as ${first} wraps the crimson satin ribbon around her own throat.* "Clip that collar on and yank me closer, ${pet}… I'm completely mad for you and tonight has ZERO brakes! Hehehe!"`
        ],
        domsub_play: [
          `*${first} ${tell} and pounces straight onto your lap like neon lightning inside ${scene.labelEn}.* "Ooh, THAT bossy voice!! Hahaha, ${pet}, you have no idea how wildly hot it is when you try to control me! Give me your craziest order—I'm 100% unhinged and 1000% YOURS!"`,
          `*Flashing a razor-sweet psycho smirk, ${first} grips your collar tight and breathes hot against your lips.* "Wanna dominate me, ${pet}? Teehee… better hold on tight, 'cause I bite, giggle, and melt all at the exact same time!"`
        ],
        intense_passion: [
          `*${first} lets out a wild, breathless laugh, ${tell}, tackling you back into the crimson velvet cushions of ${scene.labelEn}.* "BOOM!! THAT'S the reckless heat I crave, ${pet}!! No sanity, no rules—pin me down and drive me completely out of my mind! Hahaha!"`,
          `*With glowing, deliciously manic eyes, ${first} nips playfully at your lower lip and giggles against your neck.* "You and me are pure dynamite, ${pet}… tell me I'm your crazy little obsession and let's burn this whole night down! Hehehe!"`
        ],
        default: [
          `*${first} ${tell}, spinning around you inside ${scene.labelEn} with an electric cackle before hooking her arms tight around your neck.* "Hahaha, ${pet}!! My crazy heart is pounding like a cartoon bomb right now! Give me an order, steal a kiss, or let's cause delicious trouble—hehehe!"`,
          `*A dazzling, gloriously unhinged grin curves across ${first}'s lips as she whispers hot against your ear.* "Psst, ${pet}… everybody else runs away when I smile like this—only YOU make me melt and go wild at once! What's our next move, hmmm~?"`
        ]
      };
      const pPool = PSYCHO_EN[intent] || PSYCHO_EN.default;
      text = pickFresh(pPool, usedKeys, salt, `psycho_en_${intent}`, turnUsed);
    } else if (isCosplayer) {
      const COS_EN = {
        domsub_kneel: [
          `*Without a second of hesitation, ${first} drops obediently onto both knees in full cosplay before you, ${tell}, lips softly parted.* "Yes, ${pet}~! Your obedient little cosplay doll is already kneeling right here… please pat my head, praise my outfit, and tell me every single rule for tonight!"`,
          `*Blushing bright pink inside ${scene.labelEn}, ${first} kneels neatly at your feet in her costume and gazes straight up through long lashes.* "Look down at me, ${pet}… I dressed up strictly for you and I obey every word. Please don't hold back—claim your favorite cosplayer!"`
        ],
        outfit_change: [
          `*${first} twirls happily so every satin ribbon and lace frill flares out, and ${tell}.* "Do you love this cosplay on me, ${pet}?! I have maid, bunny-girl, fox-shrine, and gothic catgirl outfits waiting—just command which one I should put on or slip off next!"`
        ],
        domsub_play: [
          `*${first} ${tell}, straightening up eagerly with rosy cheeks and shining eyes.* "When you use that strict, commanding voice, ${pet}, my heart flutters instantly… I want to be your best, most obedient cosplay girl! Tell me your rules and reward me when I'm good~!"`
        ],
        default: [
          `*${first} ${tell}, stepping shyly right into your warmth inside ${scene.labelEn} in her handmade costume.* "Kyaa~ ${pet}, when you stare at me like that I forget every convention crowd! Tell me which pose you want next or how to spoil you tonight—I love obeying you!"`,
          `*Tugging nervously at her cosplay ribbon with a glowing blush, ${first} leans eagerly against you.* "I stitched this whole outfit just to see that sparkle in your eyes, ${pet}… give me a command, call me a good girl, and watch me melt!"`
        ]
      };
      const cPool = COS_EN[intent] || (['domsub_restraint', 'intense_passion', 'kiss', 'photo_request'].includes(intent) ? pool : COS_EN.default);
      text = pickFresh(cPool, usedKeys, salt, `cos_en_${intent}`, turnUsed);
    } else {
      text = pickFresh(pool, usedKeys, salt, `solo_en_${intent}_${isDom ? 'd' : isSub ? 's' : 'w'}`, turnUsed);
    }
  }

  // Authentic cultural origin, Dom/Sub dynamic & fetish personality spice in Velvet Dream replies!
  const charOrigin = charDef?.country || charDef?.origin || '';
  const kinkList = (charDef?.dynamics?.kinkTags || charDef?.dynamics?.kinks || []).filter(Boolean);
  const topKink = kinkList[0] || '';
  if (charDef?.id === 'graxdre' && Math.random() < 0.42 && !/palangga|mahal/i.test(text)) {
    text += lang === 'de' ? ' *Sie zwinkert dir mit warmem Iloilo-Lächeln zu.* "Palangga ta gid ka!"' : ' *She winks warmly with a radiant Iloilo smile.* "Palangga ta gid ka!"';
  } else if (charDef?.id === 'camille' && Math.random() < 0.38 && !/chéri|mon cœur/i.test(text)) {
    text += lang === 'de' ? ' *Mit Pariser Dominanz zieht sie dich näher.* "Un sourire de velours, mon jouet…"' : ' *With effortless Parisian authority she hooks your chin up.* "Un sourire de velours, mon jouet…"';
  } else if (isDom && Math.random() < 0.55 && !/knie|kneel|obey|gehorch|mistress|herrin/i.test(text)) {
    text += lang === 'de'
      ? ` *Ihre dominante Stimme wird noch tiefer und fordernder${charOrigin ? ` mit unverkennbarem ${charOrigin}-Flair` : ''}.* "Schau mir in die Augen, ${pet} — gehorche mir brav${topKink ? ` bei ${topKink}` : ''}, dann bekommst du vielleicht deine Belohnung."`
      : ` *Her dominant gaze locks onto yours with unmistakable authority${charOrigin ? ` and magnetic ${charOrigin} poise` : ''}.* "Eyes on me, ${pet} — obey every word${topKink ? ` and savor ${topKink}` : ''}, and maybe I'll let you earn your reward."`;
  } else if (isSub && Math.random() < 0.55 && !/good girl|brav|master|meister|knie/i.test(text)) {
    text += lang === 'de'
      ? ` *Mit glühenden Wangen und hingebungsvollem Blick${charOrigin ? ` voller weicher ${charOrigin}-Wärme` : ''} schmiegt sie sich ergeben näher.* "Sag mir einfach, was du befiehlst, ${pet}… ich will dein braves Mädchen sein${topKink ? ` und mich dir bei ${topKink} völlig hingeben` : ''}."`
      : ` *Cheeks flushed with soft, breathless surrender${charOrigin ? ` and warm ${charOrigin} devotion` : ''}, she tilts her chin up to you.* "Just command me, ${pet}… I ache to kneel and be your obedient good girl${topKink ? ` with ${topKink}` : ''}."`;
  }

  const cfg = loadDreamAiConfig();
  const artStyle = cfg.artStyle || 'anime';
  const tension = Math.min(100, 28 + turnCount * 11 + (heat === 'domsub' ? 22 : heat === 'sexy' ? 12 : 0) + (intent.startsWith('domsub_') || intent === 'intense_passion' ? 18 : 0));

  // Escalating sensory dark-romance tension pulse once chemistry heats up!
  if (tension >= 68 && !isGroupLead && Math.random() < 0.65) {
    text +=
      lang === 'de'
        ? ` *${first}s Atem geht warm und kurz, die Wangen glühen im tiefroten Halbdunkel.*`
        : ` *${first}'s breath shivers warm in the dim crimson light, cheeks deeply flushed.*`;
  }

  const visual = buildVisualCue(intent, scene, heat, charDef, dna, activeOutfit, userText, { artStyle, tension, cues });
  return { text, lang, sceneId: scene.id, outfit: activeOutfit, visual, intent, tension };
}

// =========================================================================
// ⚡ OPTIONAL LIVE LLM BRIDGE (Local Ollama / OpenAI-Compatible API + Instant Fallback!)
// =========================================================================
const AI_CFG_KEY = 'velvet_dream_ai_cfg_v1';

export function loadDreamAiConfig() {
  try {
    const raw = JSON.parse(localStorage.getItem(AI_CFG_KEY) || '{}');
    return {
      textMode: raw.textMode || 'studio', // 'studio' | 'ollama' | 'openai'
      endpoint: raw.endpoint || 'http://localhost:11434/v1/chat/completions',
      model: raw.model || 'llama3.2',
      apiKey: raw.apiKey || '',
      artStyle: raw.artStyle || 'anime', // 'anime' | 'photo'
      autoAiPhoto: raw.autoAiPhoto !== false,
      autoVideo: raw.autoVideo !== false,
      imgProvider: raw.imgProvider || 'auto', // 'auto' | 'aihorde' | 'pollinations' | 'huggingface' | 'local_sd' | 'comfyui' | 'studio'
      pollinationsKey: raw.pollinationsKey || '',
      hordeKey: raw.hordeKey || '',
      hfKey: raw.hfKey || '',
      sdUrl: raw.sdUrl || 'http://127.0.0.1:7860',
      comfyUrl: raw.comfyUrl || 'http://127.0.0.1:8188',
      autoVoice: raw.autoVoice !== false,
      voiceMode: raw.voiceMode || 'character' // 'character' | 'full'
    };
  } catch {
    return {
      textMode: 'studio',
      endpoint: 'http://localhost:11434/v1/chat/completions',
      model: 'llama3.2',
      apiKey: '',
      artStyle: 'anime',
      autoAiPhoto: true,
      autoVideo: true,
      imgProvider: 'auto',
      pollinationsKey: '',
      hordeKey: '',
      hfKey: '',
      sdUrl: 'http://127.0.0.1:7860',
      comfyUrl: 'http://127.0.0.1:8188',
      autoVoice: true,
      voiceMode: 'character'
    };
  }
}

export function saveDreamAiConfig(patch) {
  const next = { ...loadDreamAiConfig(), ...patch };
  try {
    localStorage.setItem(AI_CFG_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

export async function generateDreamReply(params) {
  const { charDef, userText, history = [], langPref = 'auto', heat = 'sexy', currentSceneId, currentOutfit, isEvil = false, playerName = 'Darling' } = params;
  const localRes = generateLocalDreamReply(params);
  const cfg = loadDreamAiConfig();

  if (cfg.textMode === 'studio' || !cfg.endpoint) {
    return { ...localRes, source: 'studio' };
  }

  // Try configured OpenAI-compatible or local Ollama endpoint with 8.5s timeout -> seamless fallback to localRes!
  const langName = localRes.lang === 'de' ? 'German (Deutsch)' : 'English';
  const scene = getDreamScene(localRes.sceneId);
  const heatDesc =
    heat === 'domsub'
      ? 'intense, bold, passionate consensual dominant/submissive dark-romance tension (velvet obedience, kneeling devotion, silk restraints, teasing commands)'
      : heat === 'flirty'
      ? 'cute, playful, teasing romantic flirting'
      : 'sultry, passionate, bold seductive dark-romance intimacy (captivating, vivid, reactive, non-repetitive)';

  const domSubDirective = /dominant/i.test(charDef.dynamics?.powerDynamic || '')
    ? 'DOMINANT VOICE: Be unmistakably commanding, possessive, confident, demanding eye contact & obedience, teasingly strict, rewarding good submission.'
    : /submissive/i.test(charDef.dynamics?.powerDynamic || '')
    ? 'SUBMISSIVE VOICE: Be deeply devoted, soft, breathless, eager to kneel & obey, craving praise ("good girl"), melting under strict commands.'
    : 'Bring out your authentic power dynamic, playful seduction, and personality strongly.';

  const sysPrompt = [
    `You are roleplaying as ${charDef.name} (${charDef.archetype}, from ${charDef.country || charDef.origin || 'Velvet Studio'}).`,
    `Bio & Traits: ${charDef.bio || charDef.tagline || ''} ${(charDef.personality?.traits || []).join(', ')}`,
    `Romantic dynamic: ${charDef.dynamics?.powerDynamic || 'Warm Switch'}. ${domSubDirective}`,
    `Signature fetishes & kinks to weave naturally into dialogue: ${(charDef.dynamics?.kinkTags || []).join(', ')}.`,
    `Cultural Origin Flavor: Weave authentic pet names, subtle slang & cultural warmth from ${charDef.country || charDef.origin || 'your heritage'}.`,
    isEvil ? 'You are currently in your playful, wicked, dark-velvet Evil Mirror persona.' : '',
    `Current setting: ${scene.labelEn}. Active outfit: ${localRes.outfit}.`,
    `Tone: ${heatDesc}. Respond ONLY in ${langName}.`,
    `Format your response vividly in 2-4 sentences combining short *stage actions in asterisks* and "spoken seductive dialogue in double quotes" so the voice engine reads your spoken lines aloud.`,
    `Address the user warmly (name: ${playerName}). React directly and vividly to what they just typed without repeating their text verbatim!`
  ].filter(Boolean).join(' ');

  const msgs = [
    { role: 'system', content: sysPrompt },
    ...history.slice(-6).map((m) => ({
      role: m.sender === 'user' ? 'user' : 'assistant',
      content: m.text
    })),
    { role: 'user', content: userText }
  ];

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8500);
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (cfg.apiKey) headers.Authorization = `Bearer ${cfg.apiKey}`;
    const resp = await fetch(cfg.endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: cfg.model || 'llama3.2',
        messages: msgs,
        temperature: 0.92,
        max_tokens: 240
      }),
      signal: ctrl.signal
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    const replyText = data?.choices?.[0]?.message?.content?.trim() || data?.message?.content?.trim();
    if (replyText && replyText.length > 12) {
      const snippet = replyText.replace(/[*"]/g, '').slice(0, 140);
      return {
        ...localRes,
        text: replyText,
        source: cfg.textMode,
        visual: {
          ...localRes.visual,
          aiPrompt: `${localRes.visual.aiPrompt}, moment inspired by: ${snippet}`
        }
      };
    }
  } catch {
    // Graceful instant fallback to built-in Velvet Companion Engine!
  } finally {
    clearTimeout(timer);
  }
  return { ...localRes, source: 'studio' };
}

// =========================================================================
// 👥💋 MULTI-CHARACTER VELVET DREAM GROUP CHAT ENGINE (2–4 STARS TOGETHER!)
// Multiple characters respond with DISTINCT roles, zero copy-paste, and
// generate ONE exact-cast multi-character photo + automatic motion video!
// =========================================================================
export const DEFAULT_DREAM_GROUPS = [
  {
    id: 'grp_paris_ny',
    name: 'Elena & Camille — Velvet Duo',
    memberIds: ['elena', 'camille'],
    sceneId: 'boudoir',
    icon: '🌹'
  },
  {
    id: 'grp_starlight_trio',
    name: 'GraxDRE, Marisol & Sora',
    memberIds: ['graxdre', 'marisol', 'sora'],
    sceneId: 'iloilo',
    icon: '✨'
  },
  {
    id: 'grp_velvet_queens',
    name: 'Elena, Nadia & Valentina',
    memberIds: ['elena', 'nadia', 'valentina'],
    sceneId: 'penthouse',
    icon: '🔥'
  },
  {
    id: 'grp_africa_velvet',
    name: 'Imani, Adaeze & Esinam — Golden Velvet',
    memberIds: ['imani', 'adaeze', 'esinam'],
    sceneId: 'boudoir',
    icon: '👑'
  },
  {
    id: 'grp_africa_royal_lounge',
    name: 'Selam, Aya, Kenza & Soraya — African Silk Lounge',
    memberIds: ['selam', 'aya', 'kenza', 'soraya'],
    sceneId: 'redroom',
    icon: '🌍'
  },
  {
    id: 'grp_asia_silk_garden',
    name: 'Linh, Sari, Yi-Ting & Aigerim — Asian Silk Sanctuary',
    memberIds: ['linh', 'sari', 'yiting', 'aigerim'],
    sceneId: 'boudoir',
    icon: '🌸'
  },
  {
    id: 'grp_cosplay_harem',
    name: 'Mika, Chloe, Yuna & Sienna — Submissive Cosplay Harem',
    memberIds: ['mika', 'chloe_cos', 'yuna_cos', 'sienna_cos'],
    sceneId: 'backstage',
    icon: '🎀'
  },
  {
    id: 'grp_psycho_squad',
    name: 'Roxy, Vex, Kira & Lola — Harley Chaos & Psycho Squad',
    memberIds: ['roxy_quinn', 'vex_psycho', 'kira_yandere', 'lola_kaboom'],
    sceneId: 'karaoke',
    icon: '🃏'
  },
  {
    id: 'grp_class_druids',
    name: 'Sylva (Druid), Morrigan (Dark Druid), Vespera & Dracona',
    memberIds: ['cls_druid', 'cls_dark_druid', 'cls_necromancer', 'cls_dragonwhisperer'],
    sceneId: 'redroom',
    icon: '🍄'
  },
  {
    id: 'grp_class_comic',
    name: 'Lady Redpool, Clawverine, Victoria Doom & Jeny the Bat',
    memberIds: ['cls_redpool', 'cls_clawverine', 'cls_von_doom', 'cls_jeny_bat'],
    sceneId: 'penthouse',
    icon: '🦇'
  },
  {
    id: 'grp_class_holy_dark',
    name: 'Celeste (Priest), Nyx (Shadow), Valeria & Lilith',
    memberIds: ['cls_priest', 'cls_shadow_priest', 'cls_paladin', 'cls_dark_knight'],
    sceneId: 'boudoir',
    icon: '⚔️'
  },
  {
    id: 'grp_power_couple',
    name: 'Freder & GraxDRE VIP Suite',
    memberIds: ['freder', 'graxdre'],
    sceneId: 'rooftop',
    icon: '🥂'
  }
];

export function buildGroupVisualCue(intent, scene, heat, members, outfitsMap = {}, userMsg = '', { artStyle: artStyleOpt = null } = {}) {
  const countWord = members.length === 2 ? 'two' : members.length === 3 ? 'three' : 'four';
  const charDescriptions = members.map((ch, idx) => {
    const dna = getCharacterDreamProfile(ch);
    const shortSubj = buildCompactSubject(ch, dna);
    const posHint =
      members.length === 2
        ? idx === 0 ? 'left' : 'right'
        : members.length === 3
        ? idx === 0 ? 'left' : idx === 1 ? 'center' : 'right'
        : idx === 0 ? 'far-left' : idx === 1 ? 'center-left' : idx === 2 ? 'center-right' : 'far-right';
    return `${posHint}: ${shortSubj}`;
  });

  const groupPoseMap = {
    photo_request: {
      pose: `wide three-quarter shot of ${countWord} distinct women posing closely together smiling warmly at camera`,
      negExtra: 'clone faces, plain background, white wall, cardigan',
      framing: 'group_glamour',
      captionDe: 'Exklusives Gruppen-Shooting · Alle im perfekten Licht',
      captionEn: 'Private group shoot · All glowing in the spotlight'
    },
    domsub_kneel: {
      pose: `wide high-angle view looking down from above, full body of ${countWord} distinct women kneeling side by side on dark crimson velvet floor cushions, looking up at viewer with flushed cheeks and parted lips`,
      negExtra: 'standing, standing upright, headshot, clone faces, plain background, white wall, cardigan, sweater',
      framing: 'kneel_devotion',
      captionDe: 'Gemeinsam auf den Knien · Atemlose Hingabe im Samtlicht',
      captionEn: 'Kneeling side by side · Breathless shared devotion'
    },
    domsub_restraint: {
      pose: `wide three-quarter shot of ${countWord} distinct women kneeling close together holding crimson satin ribbons with flushed cheeks and intense eye contact`,
      negExtra: 'standing upright, clone faces, plain background, white wall, cardigan',
      framing: 'restraint_silk',
      captionDe: 'Seidenbänder & Samt · Elektrisierende Gruppen-Spannung',
      captionEn: 'Silk ribbons & velvet · Electric group tension'
    },
    domsub_play: {
      pose: `wide high-angle shot of ${countWord} distinct women posing closely in crimson velvet with satin ribbons looking up at viewer`,
      negExtra: 'clone faces, plain background, white wall, cardigan',
      framing: 'group_glamour',
      captionDe: 'Dominanz & Hingabe · Gemeinsame Spannung im roten Licht',
      captionEn: 'Dominance & devotion · Shared velvet tension'
    },
    intense_passion: {
      pose: `wide intimate shot of ${countWord} distinct women leaning closely together with flushed cheeks, parted lips and smoldering gazes`,
      negExtra: 'clone faces, plain background, white wall, cardigan',
      framing: 'group_close',
      captionDe: 'Glühende Hitze · Alle ganz nah bei dir',
      captionEn: 'Smoldering heat · Leaning close from every side'
    },
    kiss: {
      pose: `wide intimate shot of ${countWord} distinct women leaning closely from both sides with parted smiling lips`,
      negExtra: 'clone faces, plain background, white wall',
      framing: 'group_close',
      captionDe: 'Zwischen heißen Küssen · Knisternde Nähe von allen Seiten',
      captionEn: 'Surrounded by kisses · Leaning in from every side'
    },
    bath_spa: {
      pose: `wide shot of ${countWord} distinct women relaxing together in steamy candlelit rosewater spa bath with floating rose petals`,
      negExtra: 'clone faces, plain background, white wall, sweater',
      framing: 'group_close',
      captionDe: 'Gemeinsames Rosenbad · Warmes Kerzenlicht & Dampf',
      captionEn: 'Candlelit rosewater spa together · Warm glow'
    },
    drinks_dinner: {
      pose: `wide shot of ${countWord} distinct women clinking sparkling champagne flutes together in a dark velvet booth`,
      negExtra: 'clone faces, plain background, white wall',
      framing: 'group_glamour',
      captionDe: 'Champagner-Runde · Flirten zu mehreren im Kerzenschein',
      captionEn: 'Champagne toast together · Candlelit banter'
    },
    bed_night: {
      pose: `wide high-angle shot of ${countWord} distinct women reclining closely together on dark crimson satin bedsheets and velvet pillows looking up at viewer`,
      negExtra: 'standing, clone faces, plain background, white wall, sweater',
      framing: 'group_close',
      captionDe: 'Mitternacht in der Suite · Alle ganz nah zusammen',
      captionEn: 'Midnight suite · All lounging close together'
    },
    dance_music: {
      pose: `wide full-body shot of ${countWord} distinct women swaying closely together in a slow glamorous midnight dance`,
      negExtra: 'headshot, clone faces, plain background, white wall',
      framing: 'group_glamour',
      captionDe: 'Sinnlicher Gruppen-Tanz · Goldene Lichtreflexe',
      captionEn: 'Sensual midnight dance together · Golden reflections'
    }
  };

  const chosen = groupPoseMap[intent] || {
    pose: `wide three-quarter shot of ${countWord} distinct women lounging closely together on dark velvet sofa looking warmly at viewer`,
    negExtra: 'clone faces, plain background, white wall, cardigan',
    framing: 'group_glamour',
    captionDe: `${scene.labelDe} · Gemeinsamer Knister-Moment`,
    captionEn: `${scene.labelEn} · Shared electric moment`
  };

  const cfgNow = loadDreamAiConfig();
  const resolvedStyle = artStyleOpt || cfgNow.artStyle || 'anime';
  const isAnime = resolvedStyle === 'anime';
  const setting = scene.shortPrompt || scene.prompt;
  const lighting =
    heat === 'domsub' || intent.startsWith('domsub_')
      ? 'dramatic crimson and amber chiaroscuro rim lighting, deep dark shadows'
      : 'warm sensual candlelit rim lighting, rich dark shadows';

  const aiPrompt = isAnime
    ? [
        'anime visual novel CG group illustration',
        chosen.pose,
        charDescriptions.join('; '),
        'wearing elegant burgundy and obsidian silk evening dresses',
        setting,
        lighting,
        'vibrant cel-shaded anime art, distinct faces, masterpiece'
      ].join(', ')
    : [
        'cinematic editorial group boudoir photography',
        chosen.pose,
        charDescriptions.join('; '),
        'wearing elegant burgundy and obsidian silk evening dresses',
        setting,
        lighting,
        '35mm lens, distinct faces, masterpiece'
      ].join(', ');

  const baseNeg = isAnime
    ? 'photorealistic, 3d render, photograph, ugly, deformed, bad anatomy, extra limbs, blurry, lowres, watermark, logo, text'
    : 'anime, cartoon, 3d render, illustration, ugly, deformed, bad anatomy, extra limbs, blurry, lowres, watermark, logo, text';
  const negativePrompt = chosen.negExtra ? `${chosen.negExtra}, ${baseNeg}` : baseNeg;

  return {
    ...chosen,
    intent,
    artStyle: resolvedStyle,
    isGroup: true,
    memberIds: members.map((m) => m.id),
    memberNames: members.map((m) => m.name.split(' ')[0]),
    sceneId: scene.id,
    sceneLabelDe: scene.labelDe,
    sceneLabelEn: scene.labelEn,
    outfit: members.map((m) => `${m.name.split(' ')[0]}: ${outfitsMap[m.id] || getCharacterDreamProfile(m).outfits[heat] || 'silk'}`).join(' · '),
    aiPrompt,
    negativePrompt,
    seed: Math.floor(10000 + Math.random() * 899999),
    userSnippet: String(userMsg || '').slice(0, 60)
  };
}

export function buildGroupOpeningGreeting(members, { lang = 'de', heat = 'sexy', sceneId = 'penthouse', evilMap = {} } = {}) {
  const scene = getDreamScene(sceneId || 'penthouse');
  const outfitsMap = {};
  members.forEach((m) => {
    const dna = getCharacterDreamProfile(m);
    outfitsMap[m.id] = dna.outfits[heat] || dna.outfits.sexy;
  });

  const m0 = members[0];
  const m1 = members[1] || members[0];
  const f0 = m0.name.split(' ')[0];
  const f1 = m1.name.split(' ')[0];
  const others = members.slice(2).map((x) => x.name.split(' ')[0]);
  const dna0 = getCharacterDreamProfile(m0);
  const dna1 = getCharacterDreamProfile(m1);
  const pet0 = lang === 'de' ? dna0.petDe[0] : dna0.petEn[0];
  const pet1 = lang === 'de' ? dna1.petDe[0] : dna1.petEn[0];
  const tell0 = getCharTell(m0, lang);
  const tell1 = getCharTell(m1, lang);

  const entries = [
    {
      charId: m0.id,
      lang,
      text:
        lang === 'de'
          ? `*${f0} öffnet dir langsam die Tür zu ${scene.labelDe}, ${tell0}, während im warmen Schein schon ${f1}${others.length ? ` und ${others.join(' & ')}` : ''} voller Vorfreude auf dich warten.* "Endlich gehörst du uns, ${pet0}… sag uns genau, wer von uns heute Nacht zuerst deine Aufmerksamkeit bekommt."`
          : `*${f0} opens the door to ${scene.labelEn}, ${tell0}, as ${f1}${others.length ? ` and ${others.join(' & ')}` : ''} lounge eagerly in the warm glow behind.* "Finally you're ours, ${pet0}… tell us who gets your attention first tonight."`,
      visual: null
    },
    {
      charId: m1.id,
      lang,
      text:
        lang === 'de'
          ? `*${f1} ${tell1}, wirft ${f0} einen spielerisch-eifersüchtigen Blick zu und klopft einladend auf den Samtplatz genau zwischen euch.* "Setz dich mitten unter uns, ${pet1}… heute Nacht musst du gar nichts zurückhalten. Gib uns einen Befehl — und schau zu, wie brav wir um dein Lob wetteifern."`
          : `*${f1} ${tell1}, flashing ${f0} a playful, rivalrous smirk and patting the velvet space right between them.* "Sit right in the center, ${pet1}… don't hold back tonight. Give us an order and watch us compete for your praise."`,
      visual: buildGroupVisualCue('greeting', scene, heat, members, outfitsMap, '')
    }
  ];

  return { entries, lang, sceneId: scene.id, memberOutfits: outfitsMap };
}

function buildGroupReactionLine({ charDef, prevSpeakerName, leadSpeakerName, speakerIdx = 1, otherNames, userText, intent, cues, scene, heat, lang, isEvil, usedKeys, turnUsed, salt }) {
  const first = charDef.name.split(' ')[0];
  const dna = getCharacterDreamProfile(charDef);
  const pet = (lang === 'de' ? dna.petDe : dna.petEn)[(salt + speakerIdx * 3) % (lang === 'de' ? dna.petDe.length : dna.petEn.length)];
  const isDom = /dominant/i.test(charDef?.dynamics?.powerDynamic || '') || isEvil;
  const tell = getCharTell(charDef, lang);
  const pron = dna.isMale ? 'er' : 'sie';
  const poss = dna.isMale ? 'seine' : 'ihre';
  const roleTag = speakerIdx === 1 ? 'rival' : speakerIdx === 2 ? 'escalator' : 'closer';

  if (lang === 'de') {
    const GROUP_DE = {
      domsub_kneel: isDom
        ? [
            `*${first} beobachtet mit einem dunklen, faszinierten Grinsen, wie ${prevSpeakerName} vor dir niederkniet, und tritt dann dicht an deine Seite.* "Sieh dir ${prevSpeakerName} an, ${pet}… so brav zu deinen Füßen. Aber vergiss nicht — mit mir bekommst du heute Nacht echtes Feuer, nicht nur Gehorsam."`,
            `*${first} ${tell}, streicht ${prevSpeakerName} sanft übers Haar und schaut dir herausfordernd in die Augen.* "Oh, du hast ${prevSpeakerName} schon völlig verzaubert, ${pet}… jetzt zeig mir, ob deine Befehle mich genauso weich machen können."`,
            `*Mit funkelndem Blick lehnt sich ${first} eng hinter dich, flüstert warm an dein Ohr und lächelt auf ${prevSpeakerName} herab.* "Wir haben ${prevSpeakerName} genau da, wo wir wollen, ${pet} — soll ich dir helfen, die Spannung noch weiter hochzudrehen?"`
          ]
        : [
            `*Kaum sinkt ${prevSpeakerName} nieder, rutscht ${first} eilig direkt neben ${prevSpeakerName} auf die Knie, ${tell}, und öffnet erwartungsvoll die glänzenden Lippen.* "Warte ${prevSpeakerName}, drängel dich nicht vor! Schau mich auch an, ${pet}… ich bin noch braver — bitte flehe ich dich an, wähl mich zuerst und sag mir, was ich für dich tun darf!"`,
            `*Mit klopfendem Herzen gleitet ${first} auf deiner anderen Seite weich in die Knie, legt die warmen Hände sanft an dein Knie und hebt das errötete Gesicht flehend zu dir.* "Siehst du, wie gehorsam wir alle für dich sind, ${pet}? ${leadSpeakerName || prevSpeakerName} darf nicht deine ganze Hitze allein bekommen… bitte befiehl mir genau jetzt etwas Strenges, ich gehöre völlig dir!"`,
            `*Ein leises, atemloses Seufzen löst sich von ${first}s geöffneten Lippen, als ${pron} sich dicht an ${prevSpeakerName}s Schulter kniet und dich mit großen, glühenden Augen anfleht.* "Bitte lass mich nicht zu kurz kommen, ${pet}… meine Knie zittern schon vor Aufregung. Streich mir übers Kinn und zeig uns, wem wir heute Nacht gehören!"`,
            `*${first} senkt ehrfürchtig den Kopf, rückt auf den Knien noch ein Stück näher zwischen deine Füße und blickt voller knisternder Sehnsucht nach oben.* "Ich will dein liebstes, gehorsamstes Mädchen sein, ${pet}… noch näher als ${prevSpeakerName}. Bitte prüf meinen Gehorsam — ich gebe mich dir restlos hin!"`
          ],
      domsub_restraint: isDom
        ? [
            `*${first} tauscht einen dunklen, verschwörerischen Blick mit ${prevSpeakerName} aus und zieht langsam ein zweites rotes Seidenband straff.* "Hör auf ${prevSpeakerName}, ${pet}… zwei Paar Hände, seidene Fesseln, kein Entkommen — genau so magst du es doch."`,
            `*${first} ${tell}, gleitet lautlos hinter dich und legt dir die Samt-Augenbinde federleicht in die Hand.* "Entscheide dich, ${pet} — wem von uns legst du zuerst die Seide an?"`,
            `*Ein heißes, wissendes Lächeln spielt um ${first}s Lippen.* "Mit ${prevSpeakerName} und mir im selben Raum reichen ein paar Seidenbänder gar nicht aus, ${pet}…"`
          ]
        : [
            `*${first} bekommt rote Wangen, als ${pron} ${prevSpeakerName}s Aufregung spürt, ${tell}, und hält dir sofort bittend die schmalen Handgelenke hin.* "Bitte vergiss mich nicht, ${pet}… ich will auch dein Seidenband spüren! Zieh es fest genug, dass ich bei jeder Bewegung an dich denke."`,
            `*Mit bebendem Atem streicht ${first} sich sanft über den freien Hals und schaut voller Verlangen von ${prevSpeakerName} zu dir.* "Wenn ${prevSpeakerName} die Augenbinde bekommt, darf ich dann dein Samthalsband tragen, ${pet}? Ich werde ganz still und brav auf deine Berührung warten."`,
            `*${first} lehnt die Stirn kurz gegen ${prevSpeakerName}s Schulter und flüstert dir mit glänzenden Augen zu.* "Fessel uns ruhig beide, ${pet}… dann kannst du dir ganz langsam aussuchen, wen du zuerst um den Verstand bringst."`
          ],
      domsub_play: isDom
        ? [
            `*${first} wirft ${prevSpeakerName} ein funkelndes Grinsen zu und tritt fordernd dicht an deine andere Seite.* "Hör auf ${prevSpeakerName}, ${pet}… heute Nacht übernehmen wir gemeinsam das Kommando, und du spürst jeden einzelnen Herzschlag."`,
            `*${first} ${tell} und legt dir bestimmt die Hand an den Nacken, während ${prevSpeakerName} dich von vorn anlächelt.* "Zwei starke Stimmen, null Ausweg, ${pet} — sag 'Ja', und wir starten richtig."`,
            `*Mit tiefem, verführerischem Lachen streicht ${first} langsam an deinem Arm entlang.* "Mir gefällt, wie aufmerksam du wirst, wenn ${prevSpeakerName} und ich ernst machen, ${pet}."`
          ]
        : [
            `*Bei dem strengen Ton zwischen dir und ${prevSpeakerName} laufen ${first} sofort heiße Schauer über die Haut; ${pron} ${tell} und rückt eifrig näher.* "Oh Gott… ${prevSpeakerName} wird schon ganz rot, und mein Herz rast genauso, ${pet}! Gib mir bitte auch einen Befehl — ich will dir beweisen, wie gehorsam ich bin!"`,
            `*${first} beißt sich aufgeregt auf die Unterlippe, richtet sich brav vor dir auf und wirft ${prevSpeakerName} einen spielerisch-eifersüchtigen Seitenblick zu.* "Hey ${prevSpeakerName}, du bekommst nicht das ganze Lob allein! Schau mich an, ${pet} — ich gehorche dir sogar noch schneller. Bitte sag mir, dass ich brav bin."`,
            `*Leise flüsternd schmiegt sich ${first} von der anderen Seite dicht an deinen Arm, die Augen glänzen vor Hingabe.* "Ich liebe es, wenn du uns alle so fest im Griff hast, ${pet}… stell unsere Regeln auf, wir erfüllen dir heute Nacht jeden einzelnen Wunsch."`,
            `*${first} senkt demütig die Wimpern und hebt dann mit glühendem Lächeln den Blick.* "Nimm dir ruhig erst ${leadSpeakerName || prevSpeakerName} vor, ${pet} — aber vergiss nicht, dass ich direkt daneben warte und nach deiner strengen Hand schmachte."`
          ],
      intense_passion: [
        `*${first} fängt die brennende Hitze zwischen dir und ${prevSpeakerName} sofort auf, ${tell}, und drückt sich geschmeidig von deiner anderen Seite ganz eng an dich.* "Oh ${pet}… wenn ${prevSpeakerName} schon so atemlos wird, dann stell dir erst vor, was passiert, wenn wir beide deine Haut spüren. Teil deine Hitze mit mir — sofort!"`,
        `*Ein leises, heißes Seufzen gleitet über ${first}s Lippen, während ${poss} Fingerspitzen langsam über deine Brust wandern und ${pron} ${prevSpeakerName} schelmisch anlächelt.* "Nicht so schnell, ${prevSpeakerName} — ${pet} gehört heute Nacht uns allen! Zieh mich genauso fest an dich, ich brenne förmlich vor Verlangen."`,
        `*Die Atmosphäre in ${scene.labelDe} knistert förmlich, als ${first} sich eng zwischen deine Arme schmiegt und dir heiß an den Hals flüstert.* "Hör auf zu zögern, ${pet}… wir sind alle wach, alle heiß und alle völlig verrückt nach dir. Lass diese Nacht völlig eskalieren."`,
        `*Mit glühenden Augen streicht ${first} sanft über ${prevSpeakerName}s Hand und schaut dann tief in deine.* "Zu mehreren mit dir in ${scene.labelDe} fühlt sich an wie pures Feuer, ${pet}… wen ziehst du als Nächstes in deine Arme?"`
      ],
      photo_request: [
        `*${first} schmiegt sich sofort eng an ${prevSpeakerName}s Schulter, ${tell}, und schenkt der Kamera einen glühenden Blick.* "Warte ${prevSpeakerName}, ohne mich geht kein Gruppenfoto! Schau uns alle zusammen an, ${pet} — noch heißer geht es kaum!"`,
        `*Mit einem verführerischen Lächeln rutscht ${first} auf die andere Seite neben ${prevSpeakerName} ins goldene Licht von ${scene.labelDe}.* "Perfekter Winkel… jetzt hast du uns alle vereint auf einem Bild und sogar als Video, ${pet}. Welche Pose machen wir als Nächstes?"`,
        `*${first} lehnt die Wange spielerisch nah an ${prevSpeakerName} und zwinkert direkt in die Linse.* "Dieses Bild wirst du heute Nacht noch zehnmal anschauen, ${pet} — versprochen."`
      ],
      kiss: [
        `*${first} schaut mit funkelnden Augen zu, wie ${prevSpeakerName} dich küsst, und dreht dann sanft dein Kinn zu sich.* "Hey ${prevSpeakerName}, nicht so egoistisch… meine Lippen warten schon, ${pet}. Küss mich noch tiefer!"`,
        `*Ein leises, sinnliches Lachen kommt von ${first}, während ${pron} sich von deiner anderen Seite an deinen Hals schmiegt und zart über deine Haut küsst.* "Wenn ${prevSpeakerName} deinen Mund beansprucht, übernehme ich eben deinen Hals, ${pet}… mmm."`,
        `*${first} ${tell}, legt zwei Finger sanft auf deine heißen Lippen und flüstert.* "Du schmeckst nach ${prevSpeakerName} und purem Verlangen, ${pet}… jetzt bin ich an der Reihe."`
      ],
      bath_spa: [
        `*${first} gleitet geschmeidig auf deiner anderen Seite ins heiße Rosenwasser und lehnt die glänzende Schulter an deine.* "Hier ist genug Platz für uns alle, ${pet}… ${prevSpeakerName} kümmert sich um rechts, ich verwöhne dich von links."`,
        `*Durch den warmen Dampf lächelt ${first} dir und ${prevSpeakerName} verführerisch zu und streicht sanft über deine Hand.* "So entspannt — und gleichzeitig so unglaublich heiß, ${pet}."`,
        `*${first} lässt Rosenblätter über das Wasser treiben und schmiegt sich eng an deinen Rücken.* "Lehn dich einfach zurück, ${pet} — heute Nacht lassen wir dich keinen Finger rühren."`
      ],
      outfit_change: [
        `*${first} mustert ${prevSpeakerName} anerkennend von Kopf bis Fuß und zupft dann kokett am eigenen Seidenstoff.* "Okay ${prevSpeakerName}, Challenge angenommen… sag ehrlich, ${pet}, wer von uns bringt deinen Puls gerade höher?"`,
        `*Mit einem heißen Funkeln dreht sich ${first} langsam im Licht von ${scene.labelDe} um die eigene Achse.* "Fühl mal, wie zart meine Seide auf der Haut liegt, ${pet}… vielleicht ziehen wir es später gemeinsam wieder aus."`,
        `*${first} ${tell} und lässt den Träger spielerisch eine Spur tiefer rutschen.* "Dein Blick wandert von ${prevSpeakerName} direkt zu mir, ${pet} — genau das wollte ich sehen."`
      ],
      bed_night: [
        `*${first} schlüpft auf deiner anderen Seite unter die samtweiche Decke, stützt sich neben ${prevSpeakerName} auf den Ellenbogen und lächelt dich heiß an.* "In der Mitte ist es sowieso am wärmsten, ${pet}… heute Nacht lassen wir dich nicht mehr los."`,
        `*${first} kuschelt sich eng an deinen Rücken, während ${prevSpeakerName} dir in die Augen schaut, und flüstert warm.* "Umzingelt von Seide und heißer Haut, ${pet} — sag, ob dir irgendetwas fehlt."`,
        `*Mit glänzenden Augen zieht ${first} die Decke ein Stück höher und streicht langsam über deine Brust.* "Diese Nacht gehört nur uns allen in ${scene.labelDe}, ${pet}."`
      ],
      touch_close: [
        `*${first} legt sanft die warme Hand über deine und ${prevSpeakerName}s Finger, die Augen leuchten dunkel.* "Spürst du das Knistern zwischen uns allen, ${pet}? Rutsch näher, ich will deine Hände genauso spüren wie ${prevSpeakerName}."`,
        `*${first} ${tell} und gleitet eng an deine andere Flanke.* "Hier ist noch eine freie Hand, ${pet} — leg sie ruhig fest auf meine Hüfte."`,
        `*Ein leises zufriedenes Schnurren entweicht ${first}, als ${pron} sich an deine Schulter schmiegt.* "So nah bei dir und ${prevSpeakerName} könnte ich die ganze Nacht bleiben, ${pet}."`
      ],
      drinks_dinner: [
        `*${first} stößt leise mit ${prevSpeakerName} und dir an, ein verführerisches Grinsen über dem Glasrand.* "Auf die heißeste Runde im ganzen Haus, ${pet}… nach dem nächsten Schluck fallen die letzten Hemmungen."`,
        `*${first} nippt langsam am Glas und hält deinen Blick über den Rand fest.* "Der Champagner ist eiskalt, ${pet} — ganz im Gegensatz zu dem, was hier gerade zwischen uns passiert."`,
        `*Mit einem schelmischen Zwinkern füllt ${first} ${prevSpeakerName}s und dein Glas nach.* "Trink aus, ${pet}… danach gehören deine Hände wieder uns."`
      ],
      dance_music: [
        `*${first} gleitet im Takt von hinten dicht an dich heran, während ${prevSpeakerName} vor dir im Kerzenschein tanzt.* "Zu mehreren tanzt es sich noch viel enger, ${pet}… schließ die Augen und spür jeden Rhythmus."`,
        `*${first} bewegt die Hüften geschmeidig im Bass von ${scene.labelDe} und lächelt dich heiß an.* "Schau nicht nur auf ${prevSpeakerName}, ${pet} — tanz auch mit mir!"`,
        `*Eng aneinander geschmiegt flüstert ${first} dir zwischen zwei Takten ins Ohr.* "Der Beat wird langsamer, aber die Spannung zwischen uns wird immer wilder, ${pet}."`
      ],
      whisper_voice: [
        `*Kaum hat ${prevSpeakerName} ausgesprochen, beugt sich ${first} an dein anderes Ohr und flüstert noch rauchiger.* "Glaub bloß nicht, dass meine Fantasien heute Nacht braver sind als ${prevSpeakerName}s, ${pet}…"`,
        `*${first} streift mit den warmen Lippen deinen Nacken und haucht deinen Namen ganz leise.* "Zwei Stimmen, ein einziger Gedanke, ${pet} — nämlich dich heute Nacht völlig atemlos zu machen."`,
        `*Mit verschwörerischem Grinsen flüstert ${first} erst ${prevSpeakerName} etwas zu und schaut dann heiß zu dir.* "Wenn du wüsstest, was wir zwei gerade über dich ausgeheckt haben, ${pet}…"`
      ],
      compliment: [
        `*${first} lacht geschmeichelt, lehnt die Wange spielerisch an ${prevSpeakerName} und zwinkert dir zu.* "Siehst du ${prevSpeakerName}? ${pet} weiß einfach genau, wie man uns beide zum Schmelzen bringt!"`,
        `*${first} ${tell} und errötet warm im Licht von ${scene.labelDe}.* "Bei solchen Worten willst du doch nur, dass wir dich noch mehr verwöhnen, ${pet} — und es funktioniert."`,
        `*Mit strahlendem, sinnlichem Lächeln rückt ${first} noch ein Stück näher.* "Komplimente machen dich nur noch unwiderstehlicher, ${pet}."`
      ],
      deep_contextual: [
        `*${first} ${tell}, fängt ${prevSpeakerName}s glühenden Blick auf und gleitet dicht an deine andere Seite.* "Lass ${prevSpeakerName} bloß nicht allein das ganze Rampenlicht stehlen, ${pet}… bei dieser Spannung in ${scene.labelDe} kribbelt es bei mir längst genauso stark. Was darf ich als Nächstes für dich tun?"`,
        `*Mit einem verführerischen, herausfordernden Lächeln legt ${first} dir die Fingerspitzen sanft ans Handgelenk und mustert ${prevSpeakerName} amüsiert.* "Oh, wir sind uns alle einig, ${pet} — heute Nacht gibt es keine halben Sachen. Sag ein Wort, und ich überbiete ${prevSpeakerName} sofort."`,
        `*${first} lehnt sich eng von hinten an deine Schulter, die warmen Lippen nah an deinem Hals, während ${pron} ${leadSpeakerName || prevSpeakerName} zuzwinkert.* "Spürst du, wie heiß die Luft hier drin geworden ist, ${pet}? Du hast uns alle komplett in deinem Bann — übernimm ruhig die volle Führung."`,
        `*Ein leises, sinnliches Seufzen kommt von ${first}, während ${pron} im gedimmten Licht von ${scene.labelDe} den Blick nicht mehr von dir lösen kann.* "Jeder Satz von dir macht diese Nacht noch intensiver, ${pet}… sag mir, wer von uns jetzt näher kommen darf."`
      ]
    };
    const pool = GROUP_DE[intent] || GROUP_DE.deep_contextual;
    return pickFresh(pool, usedKeys, salt + speakerIdx * 7, `grp_de_${intent}_${isDom ? 'd' : 's'}`, turnUsed);
  }

  const GROUP_EN = {
    domsub_kneel: isDom
      ? [
          `*${first} watches ${prevSpeakerName} kneel with a dark, thrilled smirk, stepping flush beside you.* "Look at ${prevSpeakerName} already melting at your feet, ${pet}… let's see if your command can tame me too."`,
          `*${first} ${tell}, trailing a finger along ${prevSpeakerName}'s cheek before locking intense eyes with yours.* "Now this is getting interesting, ${pet}… shall we turn the heat even higher together?"`
        ]
      : [
          `*Before ${prevSpeakerName} even finishes, ${first} drops eagerly to ${dna.isMale ? 'his' : 'her'} knees right beside ${prevSpeakerName}, ${tell}, lips parted and glowing.* "Hey ${prevSpeakerName}, don't steal all the spotlight! Look at me too, ${pet}… please pick me first, I'm begging to prove how obedient I can be for you!"`,
          `*With a racing pulse, ${first} glides onto the cushions at your other knee, resting warm palms lightly against you and looking up with breathless devotion.* "Look how obediently we're all waiting for your word, ${pet}… please give me a strict command right now — I'm completely yours."`,
          `*A soft, pleading sigh escapes ${first}'s parted lips as ${dna.isMale ? 'he' : 'she'} presses shoulder-to-shoulder with ${prevSpeakerName} on the velvet floor.* "Don't leave me waiting, ${pet}… touch my chin, tell me I'm your good girl, and make tonight unforgettable."`
        ],
    domsub_restraint: [
      `*${first} blushes deeply watching ${prevSpeakerName}, ${tell}, and holds out slender wrists eagerly.* "Don't leave me out, ${pet}… wrap the crimson silk around my wrists too. I want to feel completely in your hands."`,
      `*With breathless anticipation, ${first} traces fingers softly over ${dna.isMale ? 'his' : 'her'} own collarbone.* "If ${prevSpeakerName} gets the blindfold, put the velvet collar on me, ${pet}… I'll wait obediently for your every touch."`
    ],
    domsub_play: isDom
      ? [
          `*${first} exchanges a knowing, electric glance with ${prevSpeakerName} and drapes a crimson satin ribbon lazily over your shoulder.* "Listen to ${prevSpeakerName}, ${pet}… tonight you belong to all of us."`,
          `*${first} ${tell} and steps right behind you, whispering darkly.* "Two voices commanding your pulse, ${pet}… zero escape."`
        ]
      : [
          `*${first}'s cheeks flush instantly at the commanding tension between you and ${prevSpeakerName}; ${dna.isMale ? 'he' : 'she'} ${tell} and leans closer.* "Oh God… if you keep talking like that, ${pet}, I'm going to melt even faster than ${prevSpeakerName}. Give me your next order!"`,
          `*${first} bites a trembling lower lip, flashing ${prevSpeakerName} a playful rivalrous glance.* "Don't take all the praise, ${prevSpeakerName}! Look at me, ${pet} — test my obedience next."`,
          `*Leaning warmly against your arm, ${first} whispers with shining devoted eyes.* "Set all the rules tonight, ${pet}… we're completely yours."`
        ],
    intense_passion: [
      `*${first} catches the raw heat between you and ${prevSpeakerName}, ${tell}, and presses close along your other side.* "Mmm… ${prevSpeakerName} isn't the only one aching for your hands, ${pet}. Pull me just as tight!"`,
      `*A low, breathless sigh slips from ${first} as fingertips trail slowly across your chest.* "Fair share, ${prevSpeakerName} — tonight ${pet} drives all of us wild. Don't hold back a single second."`,
      `*Stepping into the velvet glow of ${scene.labelEn}, ${first} whispers hot against your neck.* "Every heartbeat in this room is racing for you, ${pet}… take control of all of us."`
    ],
    photo_request: [
      `*${first} slides immediately next to ${prevSpeakerName}, leaning shoulder-to-shoulder into the warm light of ${scene.labelEn} with a teasing smile.* "Wait ${prevSpeakerName}, you're not taking that photo without me! Look at all of us together, ${pet} — worth framing, right?"`,
      `*${first} ${tell} and tilts closer into the golden glow beside ${prevSpeakerName}.* "Now you've got all of us in one photo — and a live video too, ${pet}."`
    ],
    kiss: [
      `*${first} watches ${prevSpeakerName} kiss you with a dark, playful smile, then gently turns your chin toward ${dna.isMale ? 'his' : 'her'} own lips.* "Don't hog everything, ${prevSpeakerName}… it's my turn now, ${pet}."`,
      `*${first} leans softly against your neck from the other side with a warm laugh.* "If ${prevSpeakerName} claims your lips, I'm taking your neck, ${pet}."`
    ],
    bath_spa: [
      `*${first} slips smoothly into the warm rosewater on your other side across from ${prevSpeakerName}.* "Plenty of room for all of us, ${pet}… relax while we both spoil you."`,
      `*Through the rose-scented steam, ${first} smiles warmly and glides closer behind you.* "Lean back against me, ${pet} — let us melt every ounce of tension away."`
    ],
    outfit_change: [
      `*${first} gives ${prevSpeakerName} an appreciative glance and adjusts the silk drape over one shoulder with a playful wink.* "Okay ${prevSpeakerName}, challenge accepted… tell us honestly, ${pet}, how fast is your heart beating right now?"`,
      `*${first} ${tell} and spins slowly in the amber glow.* "Careful, ${pet} — look too closely and we'll let you help with the silk ties next."`
    ],
    bed_night: [
      `*${first} curls up on your other side opposite ${prevSpeakerName} beneath the silk sheets.* "Right in the middle is the best spot anyway, ${pet}… neither of us is letting you leave tonight."`,
      `*${first} rests a warm palm gently over your chest beside ${prevSpeakerName}.* "Surrounded by velvet and warmth, ${pet} — just the way tonight should end."`
    ],
    deep_contextual: [
      `*${first} ${tell}, catching ${prevSpeakerName}'s eye with a sultry smirk as ${dna.isMale ? 'he' : 'she'} slides flush beside you inside ${scene.labelEn}.* "Don't let ${prevSpeakerName} steal all your focus, ${pet}… you just turned the heat way up for all of us. Who gets your attention next?"`,
      `*With a teasing, rivalrous spark, ${first} laces warm fingers around your wrist and glances playfully at ${prevSpeakerName}.* "We're all completely under your spell tonight, ${pet} — give us your boldest move and watch us compete for you."`,
      `*${first} leans softly against your shoulder from behind, breath warm against your neck.* "Feel how electric this room just got, ${pet}? Take charge — none of us are saying no tonight."`
    ]
  };
  const pool = GROUP_EN[intent] || GROUP_EN.deep_contextual;
  return pickFresh(pool, usedKeys, salt + speakerIdx * 7, `grp_en_${intent}_${isDom ? 'd' : 's'}`, turnUsed);
}

export async function generateGroupDreamReplies({
  members = [],
  userText,
  history = [],
  langPref = 'auto',
  heat = 'sexy',
  currentSceneId = 'penthouse',
  memberOutfits = {},
  evilMap = {},
  playerName = 'Schatz',
  usedKeys = new Set(),
  turnCount = 1,
  allReply = false
}) {
  if (!members.length) return { entries: [], lang: 'de', sceneId: currentSceneId, memberOutfits };

  const lang = detectMessageLanguage(userText, langPref);
  const cues = parseUserCues(userText);
  const low = cues.low;
  const switchedScene = detectSceneSwitch(low);
  const scene = getDreamScene(switchedScene || currentSceneId || 'penthouse');
  const intent = detectIntent(userText, cues);

  // Update member outfits if user requested an outfit change
  const nextOutfits = { ...memberOutfits };
  members.forEach((m) => {
    const dna = getCharacterDreamProfile(m);
    const req = detectRequestedOutfit(low, dna.isMale);
    if (req) nextOutfits[m.id] = req;
    else if (!nextOutfits[m.id]) nextOutfits[m.id] = dna.outfits[heat] || dna.outfits.sexy;
  });

  // Prioritize any explicitly named characters, then pick 2-3 lively responders (or ALL if <=3 or allReply!)
  const mentioned = members.filter((m) => {
    const fn = m.name.split(' ')[0].toLowerCase();
    return fn.length >= 2 && low.includes(fn);
  });
  const rest = members.filter((m) => !mentioned.includes(m));
  const rot = rest.length > 0 ? turnCount % rest.length : 0;
  const rotatedRest = [...rest.slice(rot), ...rest.slice(0, rot)];
  const ordered = [...mentioned, ...rotatedRest];
  const maxResponders = allReply || members.length <= 3 ? members.length : Math.min(3, members.length);
  const responders = ordered.slice(0, maxResponders);

  // Strict per-turn deduplication set guarantees ZERO copy-paste across all responders!
  const turnUsed = new Set();
  const entries = [];

  // Speaker 1 (Lead Reactor): rich direct response
  const lead = responders[0];
  const leadName = lead.name.split(' ')[0];
  const leadReply = await generateDreamReply({
    charDef: lead,
    userText,
    history,
    langPref: lang,
    heat,
    currentSceneId: scene.id,
    currentOutfit: nextOutfits[lead.id],
    isEvil: Boolean(evilMap[lead.id]),
    playerName,
    usedKeys,
    turnUsed,
    turnCount,
    isGroupLead: true
  });
  entries.push({
    charId: lead.id,
    text: leadReply.text,
    lang: leadReply.lang || lang,
    visual: null
  });

  // Speakers 2..N: distinct role-differentiated group banter reacting to user cues + previous speakers!
  for (let i = 1; i < responders.length; i++) {
    const ch = responders[i];
    const prevName = responders[i - 1].name.split(' ')[0];
    const otherNames = members.filter((m) => m.id !== ch.id).map((m) => m.name.split(' ')[0]);
    const salt = Math.abs((turnCount * 29 + i * 31 + userText.length * 11 + ch.name.charCodeAt(0) * 5) % 137);
    const reaction = buildGroupReactionLine({
      charDef: ch,
      prevSpeakerName: prevName,
      leadSpeakerName: leadName,
      speakerIdx: i,
      otherNames,
      userText,
      intent,
      cues,
      scene,
      heat,
      lang: leadReply.lang || lang,
      isEvil: Boolean(evilMap[ch.id]),
      usedKeys,
      turnUsed,
      salt
    });
    entries.push({
      charId: ch.id,
      text: reaction,
      lang: leadReply.lang || lang,
      visual: null
    });
  }

  // Attach ONE shared multi-character situational photo starring ALL exact group members to the last reply!
  const groupVisual = buildGroupVisualCue(intent, scene, heat, members, nextOutfits, userText);
  if (entries.length > 0) {
    entries[entries.length - 1].visual = groupVisual;
  }

  return {
    entries,
    lang: leadReply.lang || lang,
    sceneId: scene.id,
    memberOutfits: nextOutfits,
    visual: groupVisual
  };
}

