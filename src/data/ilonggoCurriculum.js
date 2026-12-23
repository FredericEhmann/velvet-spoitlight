// Velvet & Spotlight — 🦉🌺 AUTHENTIC ILONGGO / HILIGAYNON BEGINNER CURRICULUM
// Carefully verified everyday Hiligaynon (Iloilo — "City of Love") for absolute beginners!
// Includes syllable phonetics, German (DE) + English (EN) translations, literal word-by-word breakdowns,
// warm cultural tips, and Word-Bank sentence tokens for Duolingo-style interactive lessons.

export const ILONGGO_UNITS = [
  {
    id: 'unit_1_greetings',
    order: 1,
    icon: '🌅',
    titleDe: 'Einheit 1 · Begrüßung & Basics',
    titleEn: 'Unit 1 · Greetings & Basics',
    subtitleDe: 'Starte freundlich auf Ilonggo — guten Morgen, Danke, Ja & Nein!',
    subtitleEn: 'Start warmly in Ilonggo — good morning, thanks, yes & no!',
    themeCol: '#22c55e',
    themeBg: 'linear-gradient(135deg, rgba(22, 163, 74, 0.34), rgba(16, 48, 36, 0.92))',
    lessons: [
      {
        id: 'u1_l1',
        titleDe: 'Hallo & Tageszeiten',
        titleEn: 'Hellos & Times of Day',
        icon: '☀️',
        wordIds: ['maayong_aga', 'maayong_hapon', 'maayong_gabi', 'kamusta_ka']
      },
      {
        id: 'u1_l2',
        titleDe: 'Ja, Nein & Danke!',
        titleEn: 'Yes, No & Thank You!',
        icon: '🙏',
        wordIds: ['huo', 'indi', 'maayo_man', 'salamat_gid']
      },
      {
        id: 'u1_l3',
        titleDe: 'Höflich & Herzlich',
        titleEn: 'Polite & Warm',
        icon: '🌺',
        wordIds: ['wala_kaso', 'halong_ka', 'palihog', 'maayong_udto']
      }
    ]
  },
  {
    id: 'unit_2_couple',
    order: 2,
    icon: '💖',
    titleDe: 'Einheit 2 · Für deine Frau (Lambing)',
    titleEn: 'Unit 2 · Sweet Couple Phrases',
    subtitleDe: 'Süße Kosenamen, Komplimente & „Ich liebe dich“ auf echtem Ilonggo!',
    subtitleEn: 'Sweet pet names, compliments & "I love you" in real Ilonggo!',
    themeCol: '#ec4899',
    themeBg: 'linear-gradient(135deg, rgba(236, 72, 153, 0.34), rgba(54, 16, 42, 0.92))',
    lessons: [
      {
        id: 'u2_l1',
        titleDe: 'Kosenamen & Liebe',
        titleEn: 'Pet Names & Love',
        icon: '💘',
        wordIds: ['langga', 'asawa_ko', 'bana_ko', 'palangga_ta_ka']
      },
      {
        id: 'u2_l2',
        titleDe: 'Komplimente & Vermissen',
        titleEn: 'Compliments & Missing You',
        icon: '✨',
        wordIds: ['gwapa_ka_gid', 'gwapo_ka_gid', 'namiss_ta_ka_gid', 'kasadya_gid']
      },
      {
        id: 'u2_l3',
        titleDe: 'Süße Sätze im Alltag',
        titleEn: 'Sweet Everyday Sentences',
        icon: '🌙',
        wordIds: ['palangga_ta_ka_gid', 'maayong_tulog_langga', 'ari_lang_ko_di', 'pasensya_na_langga']
      }
    ]
  },
  {
    id: 'unit_3_food',
    order: 3,
    icon: '🍲',
    titleDe: 'Einheit 3 · Essen & Iloilo Merienda',
    titleEn: 'Unit 3 · Food & Iloilo Merienda',
    subtitleDe: 'Iloilo ist die Stadt der Genießer: Batchoy, Kaffee & „Namit gid!“',
    subtitleEn: 'Iloilo is a UNESCO City of Gastronomy: Batchoy, coffee & "Namit gid!"',
    themeCol: '#f59e0b',
    themeBg: 'linear-gradient(135deg, rgba(245, 158, 11, 0.34), rgba(54, 30, 12, 0.92))',
    lessons: [
      {
        id: 'u3_l1',
        titleDe: 'Hunger & Lecker!',
        titleEn: 'Hungry & Delicious!',
        icon: '😋',
        wordIds: ['kaon_na_ta', 'namit_gid', 'gutom_na_ko', 'busog_na_ko']
      },
      {
        id: 'u3_l2',
        titleDe: 'Am Esstisch',
        titleEn: 'At the Table',
        icon: '🍚',
        wordIds: ['tubig', 'kan_on', 'kape', 'tinapay']
      },
      {
        id: 'u3_l3',
        titleDe: 'Heiß, Kalt & Batchoy',
        titleEn: 'Hot, Cold & Batchoy',
        icon: '☕',
        wordIds: ['sud_an', 'init', 'tugnaw', 'namit_gid_ang_kape']
      }
    ]
  },
  {
    id: 'unit_4_daily',
    order: 4,
    icon: '🗣️',
    titleDe: 'Einheit 4 · Alltag & W-Fragen',
    titleEn: 'Unit 4 · Daily Life & Questions',
    subtitleDe: 'Wo bist du? Was ist das? Wann & wie viel? Sofort im Alltag nutzbar!',
    subtitleEn: 'Where are you? What is this? When & how much? Ready for daily chats!',
    themeCol: '#38bdf8',
    themeBg: 'linear-gradient(135deg, rgba(56, 189, 248, 0.32), rgba(14, 34, 58, 0.92))',
    lessons: [
      {
        id: 'u4_l1',
        titleDe: 'Wichtige Fragen',
        titleEn: 'Essential Questions',
        icon: '❓',
        wordIds: ['diin_ka', 'ano_ini', 'sin_o_ina', 'ngaa']
      },
      {
        id: 'u4_l2',
        titleDe: 'Zeit & Einkaufen',
        titleEn: 'Time & Shopping',
        icon: '⏰',
        wordIds: ['san_o', 'subong', 'karon', 'tagpila_ini']
      },
      {
        id: 'u4_l3',
        titleDe: 'Zuhause & Unterwegs',
        titleEn: 'Home & Out About',
        icon: '🏠',
        wordIds: ['balay', 'ospital', 'lakat_na_ta', 'hulat_anay']
      }
    ]
  },
  {
    id: 'unit_5_numbers',
    order: 5,
    icon: '🔢',
    titleDe: 'Einheit 5 · Pronomen & Zahlen 1–10',
    titleEn: 'Unit 5 · Pronouns & Numbers 1–10',
    subtitleDe: 'Ich, Du, Wir — und flüssig von 1 bis 10 auf Hiligaynon zählen!',
    subtitleEn: 'I, You, We — and counting smoothly from 1 to 10 in Hiligaynon!',
    themeCol: '#a855f7',
    themeBg: 'linear-gradient(135deg, rgba(168, 85, 247, 0.34), rgba(38, 16, 62, 0.92))',
    lessons: [
      {
        id: 'u5_l1',
        titleDe: 'Ich, Du & Wir',
        titleEn: 'Me, You & Us',
        icon: '🤝',
        wordIds: ['ako', 'ikaw', 'kita', 'sila']
      },
      {
        id: 'u5_l2',
        titleDe: 'Zahlen 1 bis 5',
        titleEn: 'Numbers 1 to 5',
        icon: '🖐️',
        wordIds: ['isa', 'duha', 'tatlo', 'apat', 'lima']
      },
      {
        id: 'u5_l3',
        titleDe: 'Zahlen 6 bis 10',
        titleEn: 'Numbers 6 to 10',
        icon: '🔟',
        wordIds: ['anom', 'pito', 'walo', 'siyam', 'pulo']
      }
    ]
  },
  {
    id: 'unit_6_family_care',
    order: 6,
    icon: '🩺',
    titleDe: 'Einheit 6 · Familie, Pflege & Herz',
    titleEn: 'Unit 6 · Family, Care & Heart',
    subtitleDe: 'Für Familie, Schwiegereltern & deine liebevolle Krankenschwester!',
    subtitleEn: 'For family, in-laws & your caring Filipina nurse!',
    themeCol: '#14b8a6',
    themeBg: 'linear-gradient(135deg, rgba(20, 184, 166, 0.34), rgba(12, 42, 46, 0.92))',
    lessons: [
      {
        id: 'u6_l1',
        titleDe: 'Familie & Herz',
        titleEn: 'Family & Heart',
        icon: '👨‍👩‍👧',
        wordIds: ['nanay', 'tatay', 'pamilya', 'tagipusuon']
      },
      {
        id: 'u6_l2',
        titleDe: 'Ausruhen & Pflege',
        titleEn: 'Rest & Nurse Care',
        icon: '💊',
        wordIds: ['pahuway_anay', 'inom_bulong', 'masakit_ang_ulo_ko', 'dali_lang']
      },
      {
        id: 'u6_l3',
        titleDe: 'Tiefe Dankbarkeit',
        titleEn: 'Deep Gratitude & Strength',
        icon: '🌟',
        wordIds: ['kaya_mo_ina', 'salamat_sa_pag_atipan', 'kaayo_sang_imo_tagipusuon', 'gahigugma_ako_sa_imo']
      }
    ]
  }
];

export const ILONGGO_WORDS = {
  // === UNIT 1: GREETINGS & BASICS ===
  maayong_aga: {
    id: 'maayong_aga',
    unitId: 'unit_1_greetings',
    hil: 'Maayong aga',
    ttsText: 'Ma-ayong aga',
    phonetic: 'mah-AH-yong AH-gah',
    de: 'Guten Morgen',
    en: 'Good morning',
    literal: 'Maayo (gut/good) + -ng + aga (Morgen/morning)',
    tipDe: '„Maayo“ heißt „gut“ — im Ilonggo hängst du einfach „-ng“ an und kombinierst es mit der Tageszeit!',
    tipEn: '"Maayo" means "good" — link it with "-ng" to any time of day!',
    tokens: ['Maayong', 'aga'],
    distractors: ['gab-i', 'hapon', 'salamat', 'tubig'],
    speakWithWife: true
  },
  maayong_hapon: {
    id: 'maayong_hapon',
    unitId: 'unit_1_greetings',
    hil: 'Maayong hapon',
    ttsText: 'Ma-ayong hapon',
    phonetic: 'mah-AH-yong HAH-pon',
    de: 'Guten Nachmittag',
    en: 'Good afternoon',
    literal: 'Maayo (gut) + -ng + hapon (Nachmittag)',
    tipDe: 'Benutzt man ab ca. 13 Uhr bis zum Sonnenuntergang — super höflich für Familie & Freunde!',
    tipEn: 'Used from ~1 PM until sunset — warm and polite with family & friends!',
    tokens: ['Maayong', 'hapon'],
    distractors: ['aga', 'udto', 'balay', 'kape']
  },
  maayong_gabi: {
    id: 'maayong_gabi',
    unitId: 'unit_1_greetings',
    hil: 'Maayong gab-i',
    ttsText: 'Ma-ayong gab-i',
    phonetic: 'mah-AH-yong GAHB-ee',
    de: 'Guten Abend',
    en: 'Good evening',
    literal: 'Maayo (gut) + -ng + gab-i (Abend/Nacht)',
    tipDe: 'Der Bindestrich in „gab-i“ bedeutet eine winzige Pause (Glottisschlag): „gahb — ee“!',
    tipEn: 'The hyphen in "gab-i" marks a tiny pause (glottal stop): "gahb — ee"!',
    tokens: ['Maayong', 'gab-i'],
    distractors: ['aga', 'hapon', 'huo', 'indi'],
    speakWithWife: true
  },
  kamusta_ka: {
    id: 'kamusta_ka',
    unitId: 'unit_1_greetings',
    hil: 'Kamusta ka?',
    phonetic: 'kah-MOOS-tah kah?',
    de: 'Wie geht es dir?',
    en: 'How are you?',
    literal: 'Kamusta (wie geht’s, vom span. cómo está) + ka (du)',
    tipDe: 'Durch die spanische Geschichte in Iloilo klingt „Kamusta“ vertraut wie „¿Cómo está?“!',
    tipEn: 'From Iloilo’s Spanish heritage, "Kamusta" comes straight from "¿Cómo está?"!',
    tokens: ['Kamusta', 'ka?'],
    distractors: ['ako', 'diin', 'salamat', 'man'],
    speakWithWife: true
  },
  huo: {
    id: 'huo',
    unitId: 'unit_1_greetings',
    hil: 'Huo',
    ttsText: 'Hu-oo',
    phonetic: 'hu-OOH',
    de: 'Ja',
    en: 'Yes',
    literal: 'Huo (hu · o) = Ja (echtes Ilonggo!)',
    tipDe: 'Wichtiger Unterschied! Tagalog sagt „Oo“, aber Ilonggo sagt „Huo“ — das „u“ und das „o“ werden KOMPLETT getrennt gesprochen (nie verschmolzen!), mit einem klaren, längeren „ooh“ am Ende: hu · ooh!',
    tipEn: 'Big Ilonggo rule! Unlike English/German, "u" and "o" in "Huo" are completely separated — never blended — with a clean, slightly longer "ooh" at the end: hu · ooh!',
    tokens: ['Huo'],
    distractors: ['Indi', 'Aga', 'Kaso']
  },
  indi: {
    id: 'indi',
    unitId: 'unit_1_greetings',
    hil: 'Indî',
    ttsText: 'In-dee!',
    phonetic: 'in-DEE',
    de: 'Nein / Nicht',
    en: 'No / Not',
    literal: 'Indî (Indi) = Nein / Nicht (echtes Ilonggo — große Betonung auf DEE!)',
    tipDe: 'Echter Iloilo-Tipp: Im Schrift-Ilonggo oft „Indî“ (im Chat „Indi“) geschrieben — das Dach (î) zeigt die STARKE Betonung auf dem „DEE“ mit kurzem Stopp am Ende: in-DEE! (statt Tagalog „Hindi“).',
    tipEn: 'Real Iloilo tip: Formally spelled "Indî" (texted as "Indi") — the circumflex (î) marks the BIG emphasis on "DEE" with a crisp stop at the end: in-DEE! (instead of Tagalog "Hindi").',
    tokens: ['Indî'],
    distractors: ['Huo', 'Gid', 'Man']
  },
  maayo_man: {
    id: 'maayo_man',
    unitId: 'unit_1_greetings',
    hil: 'Maayo man',
    ttsText: 'Ma-ayo man',
    phonetic: 'mah-AH-yoh mahn',
    de: 'Mir geht es gut',
    en: 'I am good / Doing well',
    literal: 'Maayo (gut) + man (auch / eigentlich)',
    tipDe: 'Die perfekte Antwort auf „Kamusta ka?“ — das sanfte „man“ macht den Satz sofort natürlich!',
    tipEn: 'The natural reply to "Kamusta ka?" — adding "man" makes it sound genuinely local!',
    tokens: ['Maayo', 'man'],
    distractors: ['gid', 'ka', 'indi', 'aga']
  },
  salamat_gid: {
    id: 'salamat_gid',
    unitId: 'unit_1_greetings',
    hil: 'Salamat gid',
    phonetic: 'sah-LAH-maht gid',
    de: 'Vielen herzlichen Dank',
    en: 'Thank you very much',
    literal: 'Salamat (Danke) + gid (sehr / wirklich)',
    tipDe: '„Gid“ ist DAS Lieblingswort von Iloilo! Es heißt „wirklich / total / sehr“ und passt fast überall hin!',
    tipEn: '"Gid" is Iloilo’s signature word! It means "really / very / truly" and boosts any phrase!',
    tokens: ['Salamat', 'gid'],
    distractors: ['kaso', 'man', 'palihog', 'wala'],
    speakWithWife: true
  },
  wala_kaso: {
    id: 'wala_kaso',
    unitId: 'unit_1_greetings',
    hil: 'Wala kaso',
    phonetic: 'wah-LAH KAH-soh',
    de: 'Kein Problem / Gern geschehen',
    en: 'No problem / You’re welcome',
    literal: 'Wala (kein/nichts) + kaso (Problem/Fall)',
    tipDe: 'Locker, freundlich und typisch Ilonggo — die entspannte Antwort auf „Salamat gid“!',
    tipEn: 'Warm, relaxed, and super Ilonggo — the go-to reply to "Salamat gid"!',
    tokens: ['Wala', 'kaso'],
    distractors: ['Salamat', 'gid', 'huo', 'halong']
  },
  halong_ka: {
    id: 'halong_ka',
    unitId: 'unit_1_greetings',
    hil: 'Halong ka',
    phonetic: 'HAH-long kah',
    de: 'Pass auf dich auf',
    en: 'Take care',
    literal: 'Halong (vorsichtig sein / aufpassen) + ka (du)',
    tipDe: 'Perfekt, wenn deine Frau zur Schicht ins Krankenhaus fährt: „Halong ka, langga!“',
    tipEn: 'Sweetest thing to say when your wife heads to her nursing shift: "Halong ka, langga!"',
    tokens: ['Halong', 'ka'],
    distractors: ['ako', 'gid', 'tulog', 'kaon'],
    speakWithWife: true
  },
  palihog: {
    id: 'palihog',
    unitId: 'unit_1_greetings',
    hil: 'Palihog',
    phonetic: 'pah-LEE-hog',
    de: 'Bitte',
    en: 'Please',
    literal: 'Palihog = Bitte (höfliche Bitte)',
    tipDe: 'Ein magisches Höflichkeitswort — z. B. „Tubig, palihog!“ (Wasser, bitte!).',
    tipEn: 'A golden polite word — e.g. "Tubig, palihog!" (Water, please!).',
    tokens: ['Palihog'],
    distractors: ['Salamat', 'Halong', 'Wala']
  },
  maayong_udto: {
    id: 'maayong_udto',
    unitId: 'unit_1_greetings',
    hil: 'Maayong udto',
    ttsText: 'Ma-ayong udto',
    phonetic: 'mah-AH-yong OOD-toh',
    de: 'Guten Mittag',
    en: 'Good noon',
    literal: 'Maayo (gut) + -ng + udto (Mittag)',
    tipDe: 'Auf den Philippinen gibt es einen eigenen Gruß speziell für die Mittagszeit (11:30–13:00)!',
    tipEn: 'In the Philippines, noon gets its own special warm greeting (11:30 AM–1:00 PM)!',
    tokens: ['Maayong', 'udto'],
    distractors: ['aga', 'gab-i', 'hapon', 'tulog']
  },

  // === UNIT 2: SWEET COUPLE & WIFE PHRASES ===
  langga: {
    id: 'langga',
    unitId: 'unit_2_couple',
    hil: 'Langga',
    phonetic: 'LAHNG-gah',
    de: 'Schatz / Liebling',
    en: 'Sweetheart / Darling / Love',
    literal: 'Kurzform von „Palangga“ (Geliebte/r)',
    tipDe: 'Der süßeste Ilonggo-Kosename überhaupt! Kurz, weich und voller Wärme für deine Frau.',
    tipEn: 'The sweetest Ilonggo pet name in existence — short for "Palangga" (beloved)!',
    tokens: ['Langga'],
    distractors: ['Asawa', 'Bana', 'Gwapa'],
    speakWithWife: true
  },
  asawa_ko: {
    id: 'asawa_ko',
    unitId: 'unit_2_couple',
    hil: 'Asawa ko',
    phonetic: 'ah-SAH-wah koh',
    de: 'Meine Ehefrau',
    en: 'My wife',
    literal: 'Asawa (Ehefrau) + ko (mein/e)',
    tipDe: 'Das Besitzwort „ko“ (mein) kommt im Ilonggo einfach HINTER das Nomen!',
    tipEn: 'Notice how "ko" (my) comes right AFTER the noun in Ilonggo!',
    tokens: ['Asawa', 'ko'],
    distractors: ['Bana', 'ka', 'gid', 'ikaw']
  },
  bana_ko: {
    id: 'bana_ko',
    unitId: 'unit_2_couple',
    hil: 'Bana ko',
    phonetic: 'BAH-nah koh',
    de: 'Mein Ehemann',
    en: 'My husband',
    literal: 'Bana (Ehemann) + ko (mein)',
    tipDe: 'Auf Tagalog sind beide „Asawa“, aber Ilonggo unterscheidet liebevoll: „Asawa“ (Frau) & „Bana“ (Mann)!',
    tipEn: 'Ilonggo specifically distinguishes "Asawa" (wife) and "Bana" (husband)!',
    tokens: ['Bana', 'ko'],
    distractors: ['Asawa', 'ka', 'kita', 'man']
  },
  palangga_ta_ka: {
    id: 'palangga_ta_ka',
    unitId: 'unit_2_couple',
    hil: 'Palangga ta ka',
    phonetic: 'pah-LAHNG-gah tah kah',
    de: 'Ich liebe dich',
    en: 'I love you',
    literal: 'Palangga (geliebt) + ta (von mir) + ka (du)',
    tipDe: 'DER ikonischste Satz in ganz Iloilo! Sag „Palangga ta ka“ und jedes Ilonggo-Herz schmilzt sofort.',
    tipEn: 'THE most iconic phrase in all of Iloilo! Say "Palangga ta ka" and watch her melt.',
    tokens: ['Palangga', 'ta', 'ka'],
    distractors: ['ko', 'indi', 'man', 'salamat'],
    speakWithWife: true
  },
  gwapa_ka_gid: {
    id: 'gwapa_ka_gid',
    unitId: 'unit_2_couple',
    hil: 'Gwapa ka gid',
    phonetic: 'GWAH-pah kah gid',
    de: 'Du bist so wunderschön',
    en: 'You are so beautiful',
    literal: 'Gwapa (schön, weibl.) + ka (du) + gid (sehr/wirklich)',
    tipDe: 'Eines der besten Komplimente! „Gwapa“ = schön (für Frauen), und „gid“ macht es extra herzlich.',
    tipEn: 'Instant smile guaranteed! "Gwapa" = beautiful (for women), boosted by "gid"!',
    tokens: ['Gwapa', 'ka', 'gid'],
    distractors: ['Gwapo', 'ko', 'man', 'namit'],
    speakWithWife: true
  },
  gwapo_ka_gid: {
    id: 'gwapo_ka_gid',
    unitId: 'unit_2_couple',
    hil: 'Gwapo ka gid',
    phonetic: 'GWAH-poh kah gid',
    de: 'Du bist so gutaussehend',
    en: 'You are so handsome',
    literal: 'Gwapo (gutaussehend, männl.) + ka (du) + gid (sehr)',
    tipDe: 'Mit „-o“ am Ende für Männer („Gwapo“), mit „-a“ für Frauen („Gwapa“) — genau wie im Spanischen!',
    tipEn: 'Ends in "-o" for men ("Gwapo") and "-a" for women ("Gwapa") — just like Spanish!',
    tokens: ['Gwapo', 'ka', 'gid'],
    distractors: ['Gwapa', 'ako', 'wala', 'init']
  },
  namiss_ta_ka_gid: {
    id: 'namiss_ta_ka_gid',
    unitId: 'unit_2_couple',
    hil: 'Namiss ta ka gid',
    phonetic: 'nah-MISS tah kah gid',
    de: 'Ich vermisse dich so sehr',
    en: 'I miss you so much',
    literal: 'Na-miss (vermisst) + ta (ich) + ka (dich) + gid (sehr)',
    tipDe: 'Modernes, echtes Alltags-Ilonggo! Die Vorsilbe „Na-“ verbindet sich spielend mit „miss“.',
    tipEn: 'Natural everyday modern Ilonggo! The prefix "Na-" blends effortlessly with "miss".',
    tokens: ['Namiss', 'ta', 'ka', 'gid'],
    distractors: ['Palangga', 'ko', 'indi', 'diin'],
    speakWithWife: true
  },
  kasadya_gid: {
    id: 'kasadya_gid',
    unitId: 'unit_2_couple',
    hil: 'Kasadya gid',
    phonetic: 'kah-SAHD-yah gid',
    de: 'Das macht so viel Spaß / So schön!',
    en: 'So fun / So joyful!',
    literal: 'Ka-sadya (Freude / fröhlich) + gid (sehr)',
    tipDe: '„Sadya“ heißt fröhlich/lustig — perfekt nach einem lustigen Spieleabend zusammen!',
    tipEn: '"Sadya" means joyful/fun — great right after a fun co-op game night together!',
    tokens: ['Kasadya', 'gid'],
    distractors: ['Namit', 'Maayo', 'Tugnaw', 'ka']
  },
  palangga_ta_ka_gid: {
    id: 'palangga_ta_ka_gid',
    unitId: 'unit_2_couple',
    hil: 'Palangga ta ka gid',
    phonetic: 'pah-LAHNG-gah tah kah gid',
    de: 'Ich liebe dich so sehr',
    en: 'I love you so much',
    literal: 'Palangga (geliebt) + ta (von mir) + ka (du) + gid (so sehr)',
    tipDe: 'Level-Up von „Palangga ta ka“: einfach „gid“ ans Ende hängen für volle Gefühlspower!',
    tipEn: 'Upgrade "Palangga ta ka" by adding "gid" at the end for maximum heart!',
    tokens: ['Palangga', 'ta', 'ka', 'gid'],
    distractors: ['ko', 'man', 'halong', 'aga'],
    speakWithWife: true
  },
  maayong_tulog_langga: {
    id: 'maayong_tulog_langga',
    unitId: 'unit_2_couple',
    hil: 'Maayong tulog, langga',
    ttsText: 'Ma-ayong tulog, langga',
    phonetic: 'mah-AH-yong TOO-log, LAHNG-gah',
    de: 'Schlaf gut, Schatz',
    en: 'Sleep well, sweetheart',
    literal: 'Maayong (gut) + tulog (Schlaf) + langga (Schatz)',
    tipDe: 'Das perfekte Gute-Nacht-Ritual! „Tulog“ heißt Schlaf/schlafen.',
    tipEn: 'The coziest bedtime phrase! "Tulog" means sleep.',
    tokens: ['Maayong', 'tulog,', 'langga'],
    distractors: ['aga', 'kaon', 'tubig', 'gid'],
    speakWithWife: true
  },
  ari_lang_ko_di: {
    id: 'ari_lang_ko_di',
    unitId: 'unit_2_couple',
    hil: 'Ari lang ko di',
    phonetic: 'AH-ree lahng koh dee',
    de: 'Ich bin genau hier für dich',
    en: 'I am right here',
    literal: 'Ari (hier) + lang (nur/einfach) + ko (ich) + di (da/hier)',
    tipDe: 'Ein unglaublich tröstlicher Satz nach einer anstrengenden Schicht.',
    tipEn: 'A deeply comforting phrase to say after a long, tiring shift.',
    tokens: ['Ari', 'lang', 'ko', 'di'],
    distractors: ['ka', 'diin', 'wala', 'gid']
  },
  pasensya_na_langga: {
    id: 'pasensya_na_langga',
    unitId: 'unit_2_couple',
    hil: 'Pasensya na, langga',
    phonetic: 'pah-SEN-syah nah, LAHNG-gah',
    de: 'Es tut mir leid, Schatz',
    en: 'I’m sorry, sweetheart',
    literal: 'Pasensya (Geduld / Entschuldigung) + na (schon/bitte) + langga',
    tipDe: 'Wenn man mal verschiedener Meinung war — sanft, aufrichtig und sofort versöhnlich.',
    tipEn: 'Warm, gentle, and disarming whenever you want to apologize sincerely.',
    tokens: ['Pasensya', 'na,', 'langga'],
    distractors: ['Salamat', 'Halong', 'ka', 'gid']
  },

  // === UNIT 3: FOOD & ILOILO MERIENDA ===
  kaon_na_ta: {
    id: 'kaon_na_ta',
    unitId: 'unit_3_food',
    hil: 'Kaon na ta!',
    ttsText: 'Ka-on na ta!',
    phonetic: 'KAH-on nah tah!',
    de: 'Lass uns essen!',
    en: 'Let’s eat!',
    literal: 'Kaon (essen) + na (jetzt/schon) + ta (wir)',
    tipDe: 'In der philippinischen Kultur ist „Kaon na ta!“ die herzlichste Einladung überhaupt!',
    tipEn: 'In Filipino culture, "Kaon na ta!" is the ultimate expression of love & hospitality!',
    tokens: ['Kaon', 'na', 'ta!'],
    distractors: ['Lakat', 'ko', 'gid', 'tulog'],
    speakWithWife: true
  },
  namit_gid: {
    id: 'namit_gid',
    unitId: 'unit_3_food',
    hil: 'Namit gid!',
    phonetic: 'NAH-mit gid!',
    de: 'So lecker! / Köstlich!',
    en: 'So delicious!',
    literal: 'Namit (lecker — echtes Ilonggo!) + gid (sehr)',
    tipDe: 'Sag das, wenn deine Frau kocht! Tagalog sagt „Masarap“, aber Ilonggo sagt voller Stolz „Namit gid!“',
    tipEn: 'Say this whenever she cooks! Tagalog says "Masarap", while Ilonggo proudly says "Namit gid!"',
    tokens: ['Namit', 'gid!'],
    distractors: ['Init', 'Gutom', 'Maayo', 'ka'],
    speakWithWife: true
  },
  gutom_na_ko: {
    id: 'gutom_na_ko',
    unitId: 'unit_3_food',
    hil: 'Gutom na ko',
    phonetic: 'GOO-tom nah koh',
    de: 'Ich habe jetzt Hunger',
    en: 'I’m hungry now',
    literal: 'Gutom (hungrig) + na (jetzt/schon) + ko (ich)',
    tipDe: '„Na“ steht im Ilonggo oft für „jetzt / schon“ — super nützlich in vielen Sätzen!',
    tipEn: '"Na" means "already / now" — one of the handiest mini-words in Ilonggo!',
    tokens: ['Gutom', 'na', 'ko'],
    distractors: ['Busog', 'ka', 'ta', 'tubig']
  },
  busog_na_ko: {
    id: 'busog_na_ko',
    unitId: 'unit_3_food',
    hil: 'Busog na ko',
    phonetic: 'BOO-sog nah koh',
    de: 'Ich bin satt',
    en: 'I’m full now',
    literal: 'Busog (satt) + na (schon) + ko (ich)',
    tipDe: 'Das Gegenteil von „Gutom“ (hungrig) — nach einer großen Schüssel La Paz Batchoy!',
    tipEn: 'The happy opposite of "Gutom" — right after a steaming bowl of La Paz Batchoy!',
    tokens: ['Busog', 'na', 'ko'],
    distractors: ['Gutom', 'Namit', 'ka', 'kape']
  },
  tubig: {
    id: 'tubig',
    unitId: 'unit_3_food',
    hil: 'Tubig',
    phonetic: 'TOO-big',
    de: 'Wasser',
    en: 'Water',
    literal: 'Tubig = Wasser',
    tipDe: 'Kombinier es direkt mit Einheit 1: „Tubig, palihog“ = „Wasser, bitte“!',
    tipEn: 'Combine it with Unit 1 right away: "Tubig, palihog" = "Water, please"!',
    tokens: ['Tubig'],
    distractors: ['Kape', 'Kan-on', 'Tinapay']
  },
  kan_on: {
    id: 'kan_on',
    unitId: 'unit_3_food',
    hil: 'Kan-on',
    phonetic: 'KAHN-on',
    de: 'Gekochter Reis',
    en: 'Cooked rice',
    literal: 'Kan-on = gekochter Reis (mit kleinem Glottisschlag!)',
    tipDe: 'Keine philippinische Mahlzeit ohne „Kan-on“! Sprich es mit kurzer Pause: „KAHN — on“.',
    tipEn: 'No Filipino meal is complete without "Kan-on"! Notice the gentle stop: "KAHN — on".',
    tokens: ['Kan-on'],
    distractors: ['Tubig', 'Sud-an', 'Tinapay']
  },
  kape: {
    id: 'kape',
    unitId: 'unit_3_food',
    hil: 'Kape',
    phonetic: 'kah-PEH',
    de: 'Kaffee',
    en: 'Coffee',
    literal: 'Kape = Kaffee',
    tipDe: 'Leicht zu merken! „Init nga kape“ = heißer Kaffee, „Tugnaw nga kape“ = Eiskaffee!',
    tipEn: 'Super easy to remember! "Init nga kape" = hot coffee, "Tugnaw nga kape" = iced coffee!',
    tokens: ['Kape'],
    distractors: ['Tubig', 'Kan-on', 'Init']
  },
  tinapay: {
    id: 'tinapay',
    unitId: 'unit_3_food',
    hil: 'Tinapay',
    phonetic: 'tee-NAH-pie',
    de: 'Brot / Brötchen',
    en: 'Bread',
    literal: 'Tinapay = Brot (z. B. warmes Pandesal!)',
    tipDe: 'Frisches Pandesal zum Frühstück mit Kaffee — ein klassischer Iloilo-Morgen!',
    tipEn: 'Warm Pandesal bread with morning coffee — a classic Iloilo breakfast!',
    tokens: ['Tinapay'],
    distractors: ['Kan-on', 'Sud-an', 'Kape']
  },
  sud_an: {
    id: 'sud_an',
    unitId: 'unit_3_food',
    hil: 'Sud-an',
    phonetic: 'SOOD-ahn',
    de: 'Hauptgericht (zum Reis)',
    en: 'Main dish / Viand (eaten with rice)',
    literal: 'Sud-an = Beilage/Hauptgericht zum Reis',
    tipDe: 'Tagalog nennt es „Ulam“, aber in Iloilo fragt man: „Ano ang sud-an?“ (Was gibt’s zum Reis?)',
    tipEn: 'Tagalog calls it "Ulam", while Iloilo lovingly asks: "Ano ang sud-an?" (What’s the dish?)',
    tokens: ['Sud-an'],
    distractors: ['Kan-on', 'Tubig', 'Tinapay']
  },
  init: {
    id: 'init',
    unitId: 'unit_3_food',
    hil: 'Init',
    phonetic: 'EE-nit',
    de: 'Heiß / Warm',
    en: 'Hot / Warm',
    literal: 'Init = heiß (Wetter oder Essen)',
    tipDe: '„Mainit“ / „Init gid!“ = „Es ist echt heiß!“ — passt für Sommer in Iloilo und heißen Batchoy.',
    tipEn: '"Init gid!" = "It’s really hot!" — works for Iloilo sunshine or piping-hot Batchoy.',
    tokens: ['Init'],
    distractors: ['Tugnaw', 'Namit', 'Busog']
  },
  tugnaw: {
    id: 'tugnaw',
    unitId: 'unit_3_food',
    hil: 'Tugnaw',
    phonetic: 'TOOG-now',
    de: 'Kalt / Kühl',
    en: 'Cold / Chilly',
    literal: 'Tugnaw = kalt (echtes Ilonggo!)',
    tipDe: 'Für den deutschen Winter perfekt: „Tugnaw gid subong!“ (Heute ist es echt kalt!)',
    tipEn: 'Essential for German winters: "Tugnaw gid subong!" (It’s really cold today!)',
    tokens: ['Tugnaw'],
    distractors: ['Init', 'Gutom', 'Kape']
  },
  namit_gid_ang_kape: {
    id: 'namit_gid_ang_kape',
    unitId: 'unit_3_food',
    hil: 'Namit gid ang kape',
    phonetic: 'NAH-mit gid ahng kah-PEH',
    de: 'Der Kaffee ist so lecker',
    en: 'The coffee is so delicious',
    literal: 'Namit (lecker) + gid (sehr) + ang (der/die/das) + kape (Kaffee)',
    tipDe: '„Ang“ ist der Artikel („der/die/das“) — super einfach, es gibt nur ein Wort für alle Geschlechter!',
    tipEn: '"Ang" means "the" — super beginner-friendly because there’s only one word for all nouns!',
    tokens: ['Namit', 'gid', 'ang', 'kape'],
    distractors: ['tubig', 'init', 'ka', 'balay']
  },

  // === UNIT 4: DAILY ESSENTIALS & QUESTIONS ===
  diin_ka: {
    id: 'diin_ka',
    unitId: 'unit_4_daily',
    hil: 'Diin ka?',
    ttsText: 'Di-in ka?',
    phonetic: 'DEE-in kah?',
    de: 'Wo bist du?',
    en: 'Where are you?',
    literal: 'Diin (wo — echtes Ilonggo!) + ka (du)',
    tipDe: '„Diin“ = Wo! Eine der häufigsten WhatsApp-Nachrichten im Alltag: „Diin ka, langga?“',
    tipEn: '"Diin" = Where! One of the most useful daily texts: "Diin ka, langga?"',
    tokens: ['Diin', 'ka?'],
    distractors: ['Ano', 'Sin-o', 'ako', 'karon']
  },
  ano_ini: {
    id: 'ano_ini',
    unitId: 'unit_4_daily',
    hil: 'Ano ini?',
    phonetic: 'ah-NOH ee-NEE?',
    de: 'Was ist das (hier)?',
    en: 'What is this?',
    literal: 'Ano (was) + ini (dieses hier)',
    tipDe: 'Super praktisch zum Weiterlernen: zeig auf etwas und frag deine Frau einfach „Ano ini?“!',
    tipEn: 'Best beginner cheat code: point at anything and ask your wife "Ano ini?"!',
    tokens: ['Ano', 'ini?'],
    distractors: ['Diin', 'ina?', 'Ngaa?', 'ka?'],
    speakWithWife: true
  },
  sin_o_ina: {
    id: 'sin_o_ina',
    unitId: 'unit_4_daily',
    hil: 'Sin-o ina?',
    phonetic: 'SIN-oh ee-NAH?',
    de: 'Wer ist das (dort)?',
    en: 'Who is that?',
    literal: 'Sin-o (wer) + ina (das/der dort)',
    tipDe: 'Merke das Paar: „ini“ = das hier (nah), „ina“ = das dort (etwas weiter weg)!',
    tipEn: 'Handy pair: "ini" = this (near you), "ina" = that (a bit further away)!',
    tokens: ['Sin-o', 'ina?'],
    distractors: ['Ano', 'Diin', 'ini?', 'San-o?']
  },
  ngaa: {
    id: 'ngaa',
    unitId: 'unit_4_daily',
    hil: 'Ngaa?',
    ttsText: 'Nga-a?',
    phonetic: 'ngah-AH?',
    de: 'Warum?',
    en: 'Why?',
    literal: 'Ngaa = Warum (typisches Ilonggo!)',
    tipDe: 'Beginnt mit dem weichen „ng“-Laut (wie am Ende von „singen“) + langem „aa“!',
    tipEn: 'Starts with the soft "ng" sound (like the end of "sing") + "aa"!',
    tokens: ['Ngaa?'],
    distractors: ['Diin?', 'San-o?', 'Ano?']
  },
  san_o: {
    id: 'san_o',
    unitId: 'unit_4_daily',
    hil: 'San-o?',
    phonetic: 'SAHN-oh?',
    de: 'Wann?',
    en: 'When?',
    literal: 'San-o = Wann (echtes Ilonggo!)',
    tipDe: 'Noch eine typische Ilonggo-Pause: „SAHN — oh?“ (Tagalog wäre „Kailan“).',
    tipEn: 'Another crisp Ilonggo glottal stop: "SAHN — oh?" (Tagalog uses "Kailan").',
    tokens: ['San-o?'],
    distractors: ['Sin-o?', 'Ngaa?', 'Subong']
  },
  subong: {
    id: 'subong',
    unitId: 'unit_4_daily',
    hil: 'Subong',
    phonetic: 'SOO-bong',
    de: 'Jetzt / Heute',
    en: 'Now / Today',
    literal: 'Subong = jetzt / heute (echtes Ilonggo!)',
    tipDe: 'Ein extrem wichtiges Alltagswort in Iloilo! Z. B. „Subong na!“ = „Jetzt sofort!“',
    tipEn: 'Super common in Iloilo! E.g. "Subong na!" = "Right now!"',
    tokens: ['Subong'],
    distractors: ['Karon', 'San-o', 'Anay']
  },
  karon: {
    id: 'karon',
    unitId: 'unit_4_daily',
    hil: 'Karon',
    phonetic: 'kah-ROHN',
    de: 'Später / Bald',
    en: 'Later / Soon',
    literal: 'Karon = später (am selben Tag)',
    tipDe: 'Witziger Fun-Fact: Auf Cebuano heißt „karon“ „jetzt“, aber auf Ilonggo heißt „karon“ „später“!',
    tipEn: 'Fun dialect fact: In Cebuano "karon" means "now", but in Ilonggo "karon" means "later"!',
    tokens: ['Karon'],
    distractors: ['Subong', 'Hulat', 'Balay']
  },
  tagpila_ini: {
    id: 'tagpila_ini',
    unitId: 'unit_4_daily',
    hil: 'Tagpila ini?',
    phonetic: 'tahg-PEE-lah ee-NEE?',
    de: 'Wie viel kostet das?',
    en: 'How much is this?',
    literal: 'Tagpila (wie viel kostet) + ini (dieses)',
    tipDe: 'Unverzichtbar auf jedem Markt oder Nachtmarkt in Iloilo!',
    tipEn: 'Essential for every Iloilo night market and street-food stall!',
    tokens: ['Tagpila', 'ini?'],
    distractors: ['Ano', 'Diin', 'ina?', 'karon']
  },
  balay: {
    id: 'balay',
    unitId: 'unit_4_daily',
    hil: 'Balay',
    phonetic: 'bah-LIE',
    de: 'Haus / Zuhause',
    en: 'House / Home',
    literal: 'Balay = Haus / Zuhause',
    tipDe: '„Sa balay“ = „Zuhause / im Haus“ — warm und leicht zu merken!',
    tipEn: '"Sa balay" = "At home" — cozy and super easy to remember!',
    tokens: ['Balay'],
    distractors: ['Ospital', 'Tubig', 'Karon']
  },
  ospital: {
    id: 'ospital',
    unitId: 'unit_4_daily',
    hil: 'Ospital',
    phonetic: 'ohs-pee-TAHL',
    de: 'Krankenhaus',
    en: 'Hospital',
    literal: 'Ospital = Krankenhaus',
    tipDe: '„Sa ospital“ = „Im Krankenhaus“ — ein kleiner Gruß an deine fleißige Krankenschwester!',
    tipEn: '"Sa ospital" = "At the hospital" — a sweet nod to your hardworking nurse wife!',
    tokens: ['Ospital'],
    distractors: ['Balay', 'Pamilya', 'Bulong']
  },
  lakat_na_ta: {
    id: 'lakat_na_ta',
    unitId: 'unit_4_daily',
    hil: 'Lakat na ta',
    phonetic: 'LAH-kaht nah tah',
    de: 'Lass uns gehen / Los geht’s!',
    en: 'Let’s go!',
    literal: 'Lakat (gehen/laufen) + na (jetzt) + ta (wir)',
    tipDe: 'Schau das Muster! „Kaon na ta“ (Lass uns essen) & „Lakat na ta“ (Lass uns gehen) — gleiches Muster!',
    tipEn: 'Spot the pattern! "Kaon na ta" (Let’s eat) & "Lakat na ta" (Let’s go) — same easy formula!',
    tokens: ['Lakat', 'na', 'ta'],
    distractors: ['Kaon', 'ko', 'anay', 'diin'],
    speakWithWife: true
  },
  hulat_anay: {
    id: 'hulat_anay',
    unitId: 'unit_4_daily',
    hil: 'Hulat anay',
    phonetic: 'HOO-laht ah-NIE',
    de: 'Warte kurz / Einen Moment',
    en: 'Wait a moment',
    literal: 'Hulat (warten) + anay (erst mal / kurz)',
    tipDe: '„Anay“ macht jede Bitte weicher und höflicher („erst mal / kurz“) — echtes Ilonggo-Gold!',
    tipEn: '"Anay" softens any request ("first / for a moment") — pure Ilonggo charm!',
    tokens: ['Hulat', 'anay'],
    distractors: ['Lakat', 'na', 'karon', 'subong']
  },

  // === UNIT 5: PRONOUNS & NUMBERS 1-10 ===
  ako: {
    id: 'ako',
    unitId: 'unit_5_numbers',
    hil: 'Ako',
    phonetic: 'ah-KOH',
    de: 'Ich',
    en: 'I / Me',
    literal: 'Ako = Ich (Kurzform im Satz oft „ko“)',
    tipDe: 'Am Satzanfang sagst du „Ako“, mitten im Satz meist kurz „ko“ (z. B. „Gutom na ko“)!',
    tipEn: 'Use "Ako" for emphasis, and short "ko" inside phrases (like "Gutom na ko")!',
    tokens: ['Ako'],
    distractors: ['Ikaw', 'Kita', 'Sila']
  },
  ikaw: {
    id: 'ikaw',
    unitId: 'unit_5_numbers',
    hil: 'Ikaw',
    phonetic: 'ee-KOW',
    de: 'Du',
    en: 'You',
    literal: 'Ikaw = Du (Kurzform im Satz „ka“)',
    tipDe: 'Genau wie bei „Ako/ko“: „Ikaw“ ist die volle Form, „ka“ die kurze Form („Kamusta ka?“)!',
    tipEn: 'Just like "Ako/ko": "Ikaw" is full "you", and "ka" is the short form ("Kamusta ka?")!',
    tokens: ['Ikaw'],
    distractors: ['Ako', 'Kita', 'Sila']
  },
  kita: {
    id: 'kita',
    unitId: 'unit_5_numbers',
    hil: 'Kita',
    phonetic: 'kee-TAH',
    de: 'Wir (du und ich zusammen)',
    en: 'We (inclusive: you & me!)',
    literal: 'Kita = Wir beide / wir alle (Kurzform „ta“)',
    tipDe: 'Schönes Detail: „Kita“ schließt immer die angesprochene Person mit ein — perfekt für Paare!',
    tipEn: 'Sweet detail: "Kita" (short "ta") always includes the person you’re talking to!',
    tokens: ['Kita'],
    distractors: ['Ako', 'Ikaw', 'Sila']
  },
  sila: {
    id: 'sila',
    unitId: 'unit_5_numbers',
    hil: 'Sila',
    phonetic: 'see-LAH',
    de: 'Sie (Mehrzahl)',
    en: 'They',
    literal: 'Sila = Sie (Plural)',
    tipDe: '„Diin sila?“ = „Wo sind sie?“ — du kannst jetzt schon eigene Sätze bauen!',
    tipEn: '"Diin sila?" = "Where are they?" — you can already combine words into real sentences!',
    tokens: ['Sila'],
    distractors: ['Kita', 'Ako', 'Ikaw']
  },
  isa: {
    id: 'isa',
    unitId: 'unit_5_numbers',
    hil: 'Isa',
    phonetic: 'ee-SAH',
    de: 'Eins (1)',
    en: 'One (1)',
    literal: 'Isa = 1',
    tipDe: 'Eins auf Hiligaynon: „Isa“ (z. B. „Isa ka kape“ = ein Kaffee)!',
    tipEn: 'One in Hiligaynon: "Isa" (e.g. "Isa ka kape" = one coffee)!',
    tokens: ['Isa'],
    distractors: ['Duha', 'Tatlo', 'Lima']
  },
  duha: {
    id: 'duha',
    unitId: 'unit_5_numbers',
    hil: 'Duha',
    phonetic: 'doo-HAH',
    de: 'Zwei (2)',
    en: 'Two (2)',
    literal: 'Duha = 2',
    tipDe: '„Duha ka tawo“ = zwei Personen — perfekt für eure 2-Spieler-Co-Op-Abende!',
    tipEn: '"Duha" = two — the official number of your 2-player co-op team!',
    tokens: ['Duha'],
    distractors: ['Isa', 'Tatlo', 'Apat']
  },
  tatlo: {
    id: 'tatlo',
    unitId: 'unit_5_numbers',
    hil: 'Tatlo',
    phonetic: 'taht-LOH',
    de: 'Drei (3)',
    en: 'Three (3)',
    literal: 'Tatlo = 3',
    tipDe: 'Isa (1), Duha (2), Tatlo (3) — klingt fast wie ein fröhlicher Rhythmus!',
    tipEn: 'Isa (1), Duha (2), Tatlo (3) — rolls right off the tongue!',
    tokens: ['Tatlo'],
    distractors: ['Duha', 'Apat', 'Pito']
  },
  apat: {
    id: 'apat',
    unitId: 'unit_5_numbers',
    hil: 'Apat',
    phonetic: 'AH-paht',
    de: 'Vier (4)',
    en: 'Four (4)',
    literal: 'Apat = 4',
    tipDe: 'Kurz und knackig: „Apat“ = 4!',
    tipEn: 'Short and crisp: "Apat" = 4!',
    tokens: ['Apat'],
    distractors: ['Tatlo', 'Lima', 'Anom']
  },
  lima: {
    id: 'lima',
    unitId: 'unit_5_numbers',
    hil: 'Lima',
    phonetic: 'lee-MAH',
    de: 'Fünf (5)',
    en: 'Five (5)',
    literal: 'Lima = 5',
    tipDe: 'Fun-Fact: In vielen Südsee- & philippinischen Sprachen ist „Lima“ 5 (ursprünglich „eine Hand“)!',
    tipEn: 'Fun fact: Across Austronesian languages, "Lima" (5) comes from the ancient word for "hand"!',
    tokens: ['Lima'],
    distractors: ['Apat', 'Anom', 'Walo']
  },
  anom: {
    id: 'anom',
    unitId: 'unit_5_numbers',
    hil: 'Anom',
    phonetic: 'ah-NOHM',
    de: 'Sechs (6)',
    en: 'Six (6)',
    literal: 'Anom = 6 (echtes Ilonggo!)',
    tipDe: 'Tagalog sagt „Anim“, Hiligaynon sagt weich „Anom“!',
    tipEn: 'Tagalog says "Anim", while Hiligaynon smoothly says "Anom"!',
    tokens: ['Anom'],
    distractors: ['Lima', 'Pito', 'Siyam']
  },
  pito: {
    id: 'pito',
    unitId: 'unit_5_numbers',
    hil: 'Pito',
    phonetic: 'pee-TOH',
    de: 'Sieben (7)',
    en: 'Seven (7)',
    literal: 'Pito = 7',
    tipDe: 'Glückszahl 7 = „Pito“!',
    tipEn: 'Lucky number 7 = "Pito"!',
    tokens: ['Pito'],
    distractors: ['Anom', 'Walo', 'Tatlo']
  },
  walo: {
    id: 'walo',
    unitId: 'unit_5_numbers',
    hil: 'Walo',
    phonetic: 'wah-LOH',
    de: 'Acht (8)',
    en: 'Eight (8)',
    literal: 'Walo = 8',
    tipDe: 'Pito (7), Walo (8) — merk dir die Reim-Endung auf „-o“!',
    tipEn: 'Pito (7), Walo (8) — both end with an easy "-o"!',
    tokens: ['Walo'],
    distractors: ['Pito', 'Siyam', 'Pulo']
  },
  siyam: {
    id: 'siyam',
    unitId: 'unit_5_numbers',
    hil: 'Siyam',
    phonetic: 'SYAHM',
    de: 'Neun (9)',
    en: 'Nine (9)',
    literal: 'Siyam = 9',
    tipDe: 'Fast bei Zehn: „Siyam“ = 9!',
    tipEn: 'Almost at ten: "Siyam" = 9!',
    tokens: ['Siyam'],
    distractors: ['Walo', 'Pulo', 'Anom']
  },
  pulo: {
    id: 'pulo',
    unitId: 'unit_5_numbers',
    hil: 'Pulo',
    phonetic: 'poo-LOH',
    de: 'Zehn (10)',
    en: 'Ten (10)',
    literal: 'Pulo / Napulo = 10',
    tipDe: 'Geschafft! Du kannst jetzt von 1 bis 10 auf Ilonggo zählen: Isa, Duha, Tatlo, Apat, Lima, Anom, Pito, Walo, Siyam, Pulo!',
    tipEn: 'Awesome! You can now count 1–10 in Ilonggo: Isa, Duha, Tatlo, Apat, Lima, Anom, Pito, Walo, Siyam, Pulo!',
    tokens: ['Pulo'],
    distractors: ['Siyam', 'Walo', 'Lima']
  },

  // === UNIT 6: FAMILY, NURSE CARE & HEART ===
  nanay: {
    id: 'nanay',
    unitId: 'unit_6_family_care',
    hil: 'Nanay',
    phonetic: 'NAH-nie',
    de: 'Mama / Mutter',
    en: 'Mom / Mother',
    literal: 'Nanay = Mama / Mutter',
    tipDe: 'Ein sehr liebevolles, respektvolles Wort für Mama oder Schwiegermama.',
    tipEn: 'A warm, affectionate word for Mom or Mother-in-law.',
    tokens: ['Nanay'],
    distractors: ['Tatay', 'Asawa', 'Pamilya']
  },
  tatay: {
    id: 'tatay',
    unitId: 'unit_6_family_care',
    hil: 'Tatay',
    phonetic: 'TAH-tie',
    de: 'Papa / Vater',
    en: 'Dad / Father',
    literal: 'Tatay = Papa / Vater',
    tipDe: 'Nanay & Tatay — Mama & Papa! Reimt sich sofort ins Gedächtnis.',
    tipEn: 'Nanay & Tatay — Mom & Dad! Rhymes straight into memory.',
    tokens: ['Tatay'],
    distractors: ['Nanay', 'Bana', 'Balay']
  },
  pamilya: {
    id: 'pamilya',
    unitId: 'unit_6_family_care',
    hil: 'Pamilya',
    phonetic: 'pah-MEEL-yah',
    de: 'Familie',
    en: 'Family',
    literal: 'Pamilya = Familie',
    tipDe: '„Pamilya“ steht in Iloilo ganz oben im Herzen! „Palangga ko ang pamilya ko.“',
    tipEn: '"Pamilya" is at the very heart of Iloilo life!',
    tokens: ['Pamilya'],
    distractors: ['Balay', 'Ospital', 'Tagipusuon']
  },
  tagipusuon: {
    id: 'tagipusuon',
    unitId: 'unit_6_family_care',
    hil: 'Tagipusuon',
    ttsText: 'Tagipusu-on',
    phonetic: 'tah-gee-poo-SOO-on',
    de: 'Herz',
    en: 'Heart',
    literal: 'Tagipusuon = Herz (wunderschönes echtes Hiligaynon!)',
    tipDe: 'Eines der poetischsten Wörter der Welt! Auf Tagalog „Puso“, auf echtem Hiligaynon „Tagipusuon“ 💖',
    tipEn: 'One of the most poetic words in the world! Tagalog is "Puso", true Hiligaynon is "Tagipusuon" 💖',
    tokens: ['Tagipusuon'],
    distractors: ['Pamilya', 'Palangga', 'Pahuway']
  },
  pahuway_anay: {
    id: 'pahuway_anay',
    unitId: 'unit_6_family_care',
    hil: 'Pahuway anay',
    phonetic: 'pah-HOO-wie ah-NIE',
    de: 'Ruh dich erst mal aus',
    en: 'Rest for a bit',
    literal: 'Pahuway (ausruhen) + anay (erst mal / kurz)',
    tipDe: 'Goldwert, wenn deine Frau müde nach Hause kommt: „Pahuway anay, langga!“',
    tipEn: 'Pure gold when your wife comes home tired from a shift: "Pahuway anay, langga!"',
    tokens: ['Pahuway', 'anay'],
    distractors: ['Hulat', 'Lakat', 'ka', 'gid'],
    speakWithWife: true
  },
  inom_bulong: {
    id: 'inom_bulong',
    unitId: 'unit_6_family_care',
    hil: 'Inom bulong',
    phonetic: 'ee-NOHM boo-LONG',
    de: 'Nimm Medizin',
    en: 'Take medicine',
    literal: 'Inom (trinken / einnehmen) + bulong (Medizin)',
    tipDe: '„Inom“ heißt trinken (z. B. „Inom tubig“ = trink Wasser) und „Bulong“ heißt Medizin!',
    tipEn: '"Inom" means drink/take (e.g. "Inom tubig" = drink water) and "Bulong" means medicine!',
    tokens: ['Inom', 'bulong'],
    distractors: ['tubig', 'kape', 'kaon', 'anay']
  },
  masakit_ang_ulo_ko: {
    id: 'masakit_ang_ulo_ko',
    unitId: 'unit_6_family_care',
    hil: 'Masakit ang ulo ko',
    phonetic: 'mah-sah-KIT ahng OO-loh koh',
    de: 'Mein Kopf tut weh',
    en: 'My head hurts',
    literal: 'Masakit (schmerzt) + ang (der) + ulo (Kopf) + ko (mein)',
    tipDe: '„Ulo“ = Kopf, „Masakit“ = tut weh. Ein echter Klassiker für Gespräche mit deiner Krankenschwester!',
    tipEn: '"Ulo" = head, "Masakit" = hurts. Instant nurse-wife superpower phrase!',
    tokens: ['Masakit', 'ang', 'ulo', 'ko'],
    distractors: ['ka', 'bulong', 'namit', 'balay']
  },
  dali_lang: {
    id: 'dali_lang',
    unitId: 'unit_6_family_care',
    hil: 'Dali lang',
    phonetic: 'DAH-lee lahng',
    de: 'Nur kurz / Gleich da',
    en: 'Just a second / Quick',
    literal: 'Dali (schnell/kurz) + lang (nur)',
    tipDe: 'Wenn du kurz was holst oder gleich rüberkommst: „Dali lang, langga!“',
    tipEn: 'Whenever you’re just a second away: "Dali lang, langga!"',
    tokens: ['Dali', 'lang'],
    distractors: ['Hulat', 'anay', 'gid', 'subong']
  },
  kaya_mo_ina: {
    id: 'kaya_mo_ina',
    unitId: 'unit_6_family_care',
    hil: 'Kaya mo ina!',
    phonetic: 'KAH-yah moh ee-NAH!',
    de: 'Du schaffst das!',
    en: 'You can do it!',
    literal: 'Kaya (schaffen/können) + mo (du) + ina (das)',
    tipDe: 'Pure Motivation auf Ilonggo! Perfekt vor schweren Tagen oder beim Co-Op Zocken!',
    tipEn: 'Pure Ilonggo encouragement — great before tough shifts or boss fights!',
    tokens: ['Kaya', 'mo', 'ina!'],
    distractors: ['ko', 'ini', 'gid', 'indi'],
    speakWithWife: true
  },
  salamat_sa_pag_atipan: {
    id: 'salamat_sa_pag_atipan',
    unitId: 'unit_6_family_care',
    hil: 'Salamat sa pag-atipan',
    phonetic: 'sah-LAH-maht sah pahg-ah-tee-PAHN',
    de: 'Danke für deine Fürsorge',
    en: 'Thank you for taking care of me',
    literal: 'Salamat (Danke) + sa (für) + pag-atipan (Fürsorge/Pflege)',
    tipDe: '„Pag-atipan“ bedeutet liebevolle Pflege & Fürsorge — ein wunderschönes Dankeschön an eine Krankenschwester!',
    tipEn: '"Pag-atipan" means loving care & nurturing — the most heartfelt thank-you to a nurse!',
    tokens: ['Salamat', 'sa', 'pag-atipan'],
    distractors: ['gid', 'ang', 'pahuway', 'ko'],
    speakWithWife: true
  },
  kaayo_sang_imo_tagipusuon: {
    id: 'kaayo_sang_imo_tagipusuon',
    unitId: 'unit_6_family_care',
    hil: 'Kaayo sang imo tagipusuon',
    ttsText: 'Ka-ayo sang imo tagipusu-on',
    phonetic: 'kah-AH-yoh sahng EE-moh tah-gee-poo-SOO-on',
    de: 'Dein Herz ist so gut',
    en: 'Your heart is so kind',
    literal: 'Kaayo (Güte) + sang (von) + imo (dein) + tagipusuon (Herz)',
    tipDe: 'Ein tiefes, echtes Hiligaynon-Kompliment — damit beeindruckst du die ganze Familie in Iloilo!',
    tipEn: 'A deeply touching Hiligaynon compliment that will wow her entire Iloilo family!',
    tokens: ['Kaayo', 'sang', 'imo', 'tagipusuon'],
    distractors: ['ko', 'palangga', 'gwapa', 'man'],
    speakWithWife: true
  },
  gahigugma_ako_sa_imo: {
    id: 'gahigugma_ako_sa_imo',
    unitId: 'unit_6_family_care',
    hil: 'Gahigugma ako sa imo',
    phonetic: 'gah-hee-GOOG-mah ah-KOH sah EE-moh',
    de: 'Ich liebe dich von ganzem Herzen',
    en: 'I truly love you',
    literal: 'Ga-higugma (lieben) + ako (ich) + sa imo (dich)',
    tipDe: 'Die tiefe, romantisch-poetische Form von „Ich liebe dich“ auf Hiligaynon — der krönende Abschluss!',
    tipEn: 'The deep, poetic Hiligaynon way to say "I truly love you" — the ultimate beginner graduation phrase!',
    tokens: ['Gahigugma', 'ako', 'sa', 'imo'],
    distractors: ['ka', 'ta', 'gid', 'palangga'],
    speakWithWife: true
  }
};

export function getAllIlonggoLessons() {
  const out = [];
  for (const unit of ILONGGO_UNITS) {
    for (const lesson of unit.lessons) {
      out.push({ ...lesson, unit });
    }
  }
  return out;
}

export function getIlonggoLessonById(lessonId) {
  for (const unit of ILONGGO_UNITS) {
    for (const lesson of unit.lessons) {
      if (lesson.id === lessonId) return { ...lesson, unit };
    }
  }
  const u0 = ILONGGO_UNITS[0];
  return { ...u0.lessons[0], unit: u0 };
}

// =========================================================================
// 🔤 BEGINNER SOUND, PARTICLE & GRAMMAR CHEAT-SHEET (FOR INTERACTIVE GUIDE!)
// =========================================================================
export const ILONGGO_GRAMMAR_KEYS = [
  {
    id: 'vowels',
    icon: '🎵',
    color: '#38bdf8',
    titleDe: '1. Kristallklare Vokale (Super leicht für Deutsche!)',
    titleEn: '1. Pure Crisp Vowels (Always Pronounced the Same!)',
    descDe: 'Wie im Deutschen werden a, e, i, o, u im Ilonggo immer klar und sauber ausgesprochen — kein englisches Nuscheln!',
    descEn: 'Every vowel a, e, i, o, u always keeps one clean, pure sound — super predictable to read!',
    examples: [
      { hil: 'Maayong aga', noteDe: 'a = „ah“, o = „oh“', noteEn: 'a = "ah", o = "oh"' },
      { hil: 'Tubig', noteDe: 'u = „uh“, i = „ih“', noteEn: 'u = "oo", i = "ee"' },
      { hil: 'Kape', noteDe: 'e = „eh“', noteEn: 'e = "eh"' }
    ]
  },
  {
    id: 'vowel_split',
    icon: '✂️',
    color: '#f472b6',
    titleDe: '2. Zwei Vokale nebeneinander = IMMER KOMPLETT TRENNEN!',
    titleEn: '2. Two Vowels Together = ALWAYS Separate Completely!',
    descDe: 'DER größte Trick für Deutsche & Engländer: Im Philippinischen verschmelzen zwei Vokale NIEMALS zu einem Laut (wie „aa“ oder „ie“). Jeder Vokal ist eine eigene, klar getrennte Silbe mit winziger Pause dazwischen!',
    descEn: 'THE #1 secret for German & English speakers: In Filipino / Ilonggo, two adjacent vowels NEVER blend into one sound — pronounce EACH vowel completely separately with a crisp micro-break!',
    examples: [
      { hil: 'Huo', tts: 'Hu-oo', noteDe: 'hu · ooh (NICHT „hwo“ — klares, längeres „o“!)', noteEn: 'hu · ooh (NEVER "hwo" — clean longer "ooh"!)' },
      { hil: 'Maayong aga', tts: 'Ma-ayong aga', noteDe: 'ma · a · yong (zwei getrennte „a“, nie „mayong“!)', noteEn: 'ma · a · yong (two separate "a"s, never "mayong"!)' },
      { hil: 'Kaon na ta!', tts: 'Ka-on na ta!', noteDe: 'ka · on (klares „a“ + klares „o“, nie „kaun“!)', noteEn: 'ka · on (separate "a" + "o", never "kown"!)' },
      { hil: 'Diin ka?', tts: 'Di-in ka?', noteDe: 'di · in (zwei getrennte „i“, nie deutsches „dien“!)', noteEn: 'di · in (two distinct "i"s, never blended!)' },
      { hil: 'Ngaa?', tts: 'Nga-a?', noteDe: 'nga · a (zwei komplett getrennte „a“!)', noteEn: 'nga · a (two completely distinct "a"s!)' },
      { hil: 'Tagipusuon', tts: 'Tagipusu-on', noteDe: 'ta·gi·pu·su · on (getrenntes „u · o“, nie „swon“!)', noteEn: 'ta·gi·pu·su · on (separate "u · o", never "swon"!)' }
    ]
  },
  {
    id: 'glottal',
    icon: '⏸️',
    color: '#f59e0b',
    titleDe: '3. Der Bindestrich „-“ = Winzige Sprechpause',
    titleEn: '3. The Hyphen "-" = Tiny Glottal Stop Pause',
    descDe: 'Siehst du einen Bindestrich mitten im Wort (gab-i, kan-on, sin-o), mach einfach eine winzige Pause wie in „be-achten“!',
    descEn: 'When you see a hyphen inside a word (gab-i, kan-on, sin-o), insert a crisp micro-pause like "uh-oh"!',
    examples: [
      { hil: 'Maayong gab-i', tts: 'Ma-ayong gab-i', noteDe: 'gahb · ee (Abend)', noteEn: 'gahb · ee (evening)' },
      { hil: 'Kan-on', tts: 'Kan-on', noteDe: 'kahn · on (Reis)', noteEn: 'kahn · on (cooked rice)' },
      { hil: 'Sin-o ina?', tts: 'Sin-o ina?', noteDe: 'sin · oh (Wer?)', noteEn: 'sin · oh (Who?)' },
      { hil: 'Sud-an', tts: 'Sud-an', noteDe: 'sood · ahn (Hauptgericht)', noteEn: 'sood · ahn (main dish)' }
    ]
  },
  {
    id: 'particles',
    icon: '✨',
    color: '#ec4899',
    titleDe: '4. Die 5 Magischen Ilonggo-Partikel (Sofort natürlich klingen!)',
    titleEn: '4. The 5 Magic Ilonggo Particles (Sound Instantly Natural!)',
    descDe: 'Diese kurzen Zauberwörter geben Ilonggo seinen berühmten weichen, liebevollen („malambing“) Klang:',
    descEn: 'These tiny magic particles give Iloilo Hiligaynon its famous soft, affectionate ("malambing") melody:',
    examples: [
      { hil: 'Salamat gid', noteDe: 'gid = wirklich / total / sehr!', noteEn: 'gid = really / very / truly!' },
      { hil: 'Kaon na ta!', tts: 'Ka-on na ta!', noteDe: 'na = jetzt / schon', noteEn: 'na = now / already' },
      { hil: 'Pahuway anay', noteDe: 'anay = erst mal / bitte kurz', noteEn: 'anay = first / gently for a bit' },
      { hil: 'Maayo man', tts: 'Ma-ayo man', noteDe: 'man = auch / freundlich-weich', noteEn: 'man = also / warm softener' },
      { hil: 'Ari lang ko di', noteDe: 'lang = nur / einfach', noteEn: 'lang = just / only' }
    ]
  },
  {
    id: 'vs_tagalog',
    icon: '🌺',
    color: '#22c55e',
    titleDe: '5. Echtes Ilonggo vs. Tagalog (Beeindrucke ganz Iloilo!)',
    titleEn: '5. Authentic Ilonggo vs. Tagalog (Impress All of Iloilo!)',
    descDe: 'Mit diesen echten Hiligaynon-Wörtern merkt deine Frau sofort, dass du IHRE Muttersprache lernst:',
    descEn: 'Using these true Hiligaynon words instead of Tagalog will make her Iloilo heart beam:',
    examples: [
      { hil: 'Huo / Indî', tts: 'Hu-oo, In-dee!', noteDe: 'statt Tagalog „Oo / Hindi“ (Ja/Nein — hu · ooh / in-DEE!)', noteEn: 'instead of Tagalog "Oo / Hindi" (Yes/No — hu · ooh / in-DEE!)' },
      { hil: 'Namit gid!', noteDe: 'statt „Masarap“ (Lecker!)', noteEn: 'instead of "Masarap" (Delicious!)' },
      { hil: 'Palangga ta ka', noteDe: 'statt „Mahal kita“ (Ich liebe dich)', noteEn: 'instead of "Mahal kita" (I love you)' },
      { hil: 'Tagipusuon', tts: 'Tagipusu-on', noteDe: 'statt „Puso“ (Herz 💖)', noteEn: 'instead of "Puso" (Heart 💖)' }
    ]
  }
];

// =========================================================================
// 🧩 COLOR-CODED GRAMMAR TOKEN CLASSIFIER, SYLLABLE PARSER & SCENE MAPPER!
// =========================================================================
const PRONOUN_GLOSS = {
  ako: { de: 'ich', en: 'I' },
  ko: { de: 'ich/mein', en: 'I/my' },
  ikaw: { de: 'du', en: 'you' },
  ka: { de: 'du', en: 'you' },
  ta: { de: 'ich/wir', en: 'I/we' },
  kita: { de: 'wir', en: 'we' },
  sila: { de: 'sie', en: 'they' },
  mo: { de: 'du', en: 'you' },
  imo: { de: 'dein/dir', en: 'your/you' }
};

const PARTICLE_GLOSS = {
  gid: { de: 'sehr!', en: 'very!' },
  na: { de: 'jetzt/schon', en: 'now/already' },
  man: { de: 'auch/sanft', en: 'also/warm' },
  anay: { de: 'erst mal', en: 'first/gently' },
  lang: { de: 'nur/einfach', en: 'just/only' },
  di: { de: 'hier', en: 'here' }
};

const CONNECTOR_GLOSS = {
  ang: { de: 'der/die/das', en: 'the' },
  sa: { de: 'in/für/zu', en: 'to/for/at' },
  sang: { de: 'von', en: 'of' },
  nga: { de: 'verbindet', en: 'linker' }
};

const SCENE_MAP = {
  maayong_aga: { kind: 'sunrise', emoji: '🌅', colA: '#f59e0b', colB: '#ec4899' },
  maayong_hapon: { kind: 'afternoon', emoji: '🌤️', colA: '#fb923c', colB: '#38bdf8' },
  maayong_udto: { kind: 'sun_high', emoji: '☀️', colA: '#facc15', colB: '#f97316' },
  maayong_gabi: { kind: 'moon', emoji: '🌙', colA: '#6366f1', colB: '#ec4899' },
  kamusta_ka: { kind: 'wave', emoji: '👋', colA: '#22c55e', colB: '#38bdf8' },
  huo: { kind: 'yes', emoji: '✅', colA: '#22c55e', colB: '#10b981' },
  indi: { kind: 'no', emoji: '🙅', colA: '#f43f5e', colB: '#fb7185' },
  maayo_man: { kind: 'smile', emoji: '😊', colA: '#34d399', colB: '#facc15' },
  salamat_gid: { kind: 'thanks', emoji: '🙏', colA: '#f59e0b', colB: '#22c55e' },
  wala_kaso: { kind: 'smile', emoji: '🫶', colA: '#38bdf8', colB: '#34d399' },
  halong_ka: { kind: 'care', emoji: '🛡️', colA: '#14b8a6', colB: '#38bdf8' },
  palihog: { kind: 'thanks', emoji: '🌸', colA: '#f472b6', colB: '#facc15' },
  langga: { kind: 'love', emoji: '💖', colA: '#ec4899', colB: '#f43f5e' },
  asawa_ko: { kind: 'couple', emoji: '👰', colA: '#ec4899', colB: '#f59e0b' },
  bana_ko: { kind: 'couple', emoji: '🤵', colA: '#38bdf8', colB: '#ec4899' },
  palangga_ta_ka: { kind: 'love', emoji: '💘', colA: '#f43f5e', colB: '#f59e0b' },
  palangga_ta_ka_gid: { kind: 'love', emoji: '💝', colA: '#ec4899', colB: '#facc15' },
  gwapa_ka_gid: { kind: 'sparkle', emoji: '👑', colA: '#f472b6', colB: '#fde047' },
  gwapo_ka_gid: { kind: 'sparkle', emoji: '🌟', colA: '#38bdf8', colB: '#facc15' },
  namiss_ta_ka_gid: { kind: 'love', emoji: '🥺', colA: '#c084fc', colB: '#ec4899' },
  kasadya_gid: { kind: 'sparkle', emoji: '🎉', colA: '#facc15', colB: '#ec4899' },
  maayong_tulog_langga: { kind: 'moon', emoji: '😴', colA: '#6366f1', colB: '#a855f7' },
  ari_lang_ko_di: { kind: 'couple', emoji: '🤗', colA: '#ec4899', colB: '#14b8a6' },
  pasensya_na_langga: { kind: 'care', emoji: '💐', colA: '#f472b6', colB: '#38bdf8' },
  kaon_na_ta: { kind: 'food', emoji: '🍲', colA: '#f59e0b', colB: '#ef4444' },
  namit_gid: { kind: 'food', emoji: '😋', colA: '#f59e0b', colB: '#22c55e' },
  gutom_na_ko: { kind: 'food', emoji: '🍽️', colA: '#fb923c', colB: '#f43f5e' },
  busog_na_ko: { kind: 'smile', emoji: '😌', colA: '#22c55e', colB: '#facc15' },
  tubig: { kind: 'cold', emoji: '💧', colA: '#38bdf8', colB: '#0284c7' },
  kan_on: { kind: 'food', emoji: '🍚', colA: '#fbbf24', colB: '#fb923c' },
  kape: { kind: 'coffee', emoji: '☕', colA: '#b45309', colB: '#f59e0b' },
  tinapay: { kind: 'food', emoji: '🥖', colA: '#f59e0b', colB: '#d97706' },
  sud_an: { kind: 'food', emoji: '🍛', colA: '#ef4444', colB: '#f59e0b' },
  init: { kind: 'hot', emoji: '🔥', colA: '#ef4444', colB: '#facc15' },
  tugnaw: { kind: 'cold', emoji: '❄️', colA: '#38bdf8', colB: '#818cf8' },
  namit_gid_ang_kape: { kind: 'coffee', emoji: '☕', colA: '#d97706', colB: '#fde047' },
  diin_ka: { kind: 'question', emoji: '📍', colA: '#38bdf8', colB: '#ec4899' },
  ano_ini: { kind: 'question', emoji: '❓', colA: '#38bdf8', colB: '#facc15' },
  sin_o_ina: { kind: 'question', emoji: '🕵️', colA: '#818cf8', colB: '#38bdf8' },
  ngaa: { kind: 'question', emoji: '🤔', colA: '#a855f7', colB: '#38bdf8' },
  san_o: { kind: 'clock', emoji: '📅', colA: '#38bdf8', colB: '#22c55e' },
  subong: { kind: 'clock', emoji: '⚡', colA: '#facc15', colB: '#38bdf8' },
  karon: { kind: 'clock', emoji: '⏳', colA: '#818cf8', colB: '#38bdf8' },
  tagpila_ini: { kind: 'shop', emoji: '🏷️', colA: '#f59e0b', colB: '#22c55e' },
  balay: { kind: 'home', emoji: '🏠', colA: '#22c55e', colB: '#f59e0b' },
  ospital: { kind: 'hospital', emoji: '🏥', colA: '#14b8a6', colB: '#ec4899' },
  lakat_na_ta: { kind: 'walk', emoji: '🚶', colA: '#22c55e', colB: '#38bdf8' },
  hulat_anay: { kind: 'clock', emoji: '✋', colA: '#f59e0b', colB: '#38bdf8' },
  ako: { kind: 'wave', emoji: '🙋', colA: '#a855f7', colB: '#38bdf8' },
  ikaw: { kind: 'wave', emoji: '👉', colA: '#38bdf8', colB: '#ec4899' },
  kita: { kind: 'couple', emoji: '💑', colA: '#ec4899', colB: '#a855f7' },
  sila: { kind: 'family', emoji: '👥', colA: '#818cf8', colB: '#22c55e' },
  isa: { kind: 'number', emoji: '1️⃣', colA: '#a855f7', colB: '#facc15' },
  duha: { kind: 'number', emoji: '2️⃣', colA: '#a855f7', colB: '#38bdf8' },
  tatlo: { kind: 'number', emoji: '3️⃣', colA: '#a855f7', colB: '#22c55e' },
  apat: { kind: 'number', emoji: '4️⃣', colA: '#a855f7', colB: '#f59e0b' },
  lima: { kind: 'number', emoji: '5️⃣', colA: '#a855f7', colB: '#ec4899' },
  anom: { kind: 'number', emoji: '6️⃣', colA: '#818cf8', colB: '#facc15' },
  pito: { kind: 'number', emoji: '7️⃣', colA: '#818cf8', colB: '#22c55e' },
  walo: { kind: 'number', emoji: '8️⃣', colA: '#818cf8', colB: '#38bdf8' },
  siyam: { kind: 'number', emoji: '9️⃣', colA: '#818cf8', colB: '#f59e0b' },
  pulo: { kind: 'number', emoji: '🔟', colA: '#818cf8', colB: '#ec4899' },
  nanay: { kind: 'family', emoji: '👩', colA: '#ec4899', colB: '#14b8a6' },
  tatay: { kind: 'family', emoji: '👨', colA: '#38bdf8', colB: '#14b8a6' },
  pamilya: { kind: 'family', emoji: '👨‍👩‍👧', colA: '#14b8a6', colB: '#facc15' },
  tagipusuon: { kind: 'love', emoji: '❤️', colA: '#f43f5e', colB: '#facc15' },
  pahuway_anay: { kind: 'moon', emoji: '🛋️', colA: '#14b8a6', colB: '#818cf8' },
  inom_bulong: { kind: 'hospital', emoji: '💊', colA: '#14b8a6', colB: '#38bdf8' },
  masakit_ang_ulo_ko: { kind: 'hospital', emoji: '🤕', colA: '#f43f5e', colB: '#14b8a6' },
  dali_lang: { kind: 'clock', emoji: '⚡', colA: '#facc15', colB: '#14b8a6' },
  kaya_mo_ina: { kind: 'sparkle', emoji: '💪', colA: '#22c55e', colB: '#facc15' },
  salamat_sa_pag_atipan: { kind: 'hospital', emoji: '🩺', colA: '#14b8a6', colB: '#ec4899' },
  kaayo_sang_imo_tagipusuon: { kind: 'love', emoji: '💖', colA: '#ec4899', colB: '#fde047' },
  gahigugma_ako_sa_imo: { kind: 'love', emoji: '💍', colA: '#f43f5e', colB: '#fde047' }
};

export function parsePhoneticSyllables(phoneticStr) {
  const raw = String(phoneticStr || '').replace(/[?!.,]/g, '').trim();
  if (!raw) return [];
  const words = raw.split(/\s+/);
  const out = [];
  words.forEach((wd, wi) => {
    if (wi > 0) out.push({ gap: true });
    wd.split('-').forEach((syl) => {
      if (!syl) return;
      const letters = syl.replace(/[^A-Za-z]/g, '');
      const isStressed = letters.length > 0 && letters === letters.toUpperCase();
      out.push({ text: syl, stress: isStressed });
    });
  });
  return out;
}

export function findAdjacentVowelSplits(hilStr) {
  const words = String(hilStr || '').replace(/[?!.,]/g, '').split(/\s+/).filter(Boolean);
  const splits = [];
  for (const w of words) {
    const m = w.match(/^([^aeiouAEIOU]*[aeiouAEIOU])([aeiouAEIOU].*)$/);
    if (m) {
      splits.push({ word: w, before: m[1], after: m[2] });
      continue;
    }
    const idx = w.search(/[aeiouAEIOU][aeiouAEIOU]/);
    if (idx >= 0) {
      splits.push({ word: w, before: w.slice(0, idx + 1), after: w.slice(idx + 1) });
    }
  }
  return splits;
}

export function getWordLearningMeta(word) {
  if (!word) return { scene: { kind: 'sparkle', emoji: '🌺', colA: '#22c55e', colB: '#facc15' }, syllables: [], grammarChips: [], fillBlank: null, vowelSplits: [] };
  const scene = SCENE_MAP[word.id] || { kind: 'sparkle', emoji: '🌺', colA: '#22c55e', colB: '#facc15' };
  const syllables = parsePhoneticSyllables(word.phonetic);
  const vowelSplits = findAdjacentVowelSplits(word.hil);

  const tokens = Array.isArray(word.tokens) ? word.tokens : word.hil.split(/\s+/);
  const grammarChips = tokens.map((tok) => {
    const clean = tok.toLowerCase().replace(/[?!.,]/g, '');
    if (PRONOUN_GLOSS[clean]) {
      return { text: tok, role: 'pronoun', badge: '🔵', glossDe: PRONOUN_GLOSS[clean].de, glossEn: PRONOUN_GLOSS[clean].en };
    }
    if (PARTICLE_GLOSS[clean]) {
      return { text: tok, role: 'particle', badge: '💖', glossDe: PARTICLE_GLOSS[clean].de, glossEn: PARTICLE_GLOSS[clean].en };
    }
    if (CONNECTOR_GLOSS[clean]) {
      return { text: tok, role: 'connector', badge: '🟢', glossDe: CONNECTOR_GLOSS[clean].de, glossEn: CONNECTOR_GLOSS[clean].en };
    }
    return { text: tok, role: 'core', badge: '🟡', glossDe: '', glossEn: '' };
  });

  // Build optimal Fill-in-the-Blank challenge for multi-word sentences (preferring pronouns/particles/key words!)
  let fillBlank = null;
  if (tokens.length >= 2) {
    let blankIdx = tokens.findIndex((tok) => {
      const c = tok.toLowerCase().replace(/[?!.,]/g, '');
      return Boolean(PARTICLE_GLOSS[c] || PRONOUN_GLOSS[c] || CONNECTOR_GLOSS[c]);
    });
    if (blankIdx < 0) blankIdx = tokens.length - 1;
    const answerTok = tokens[blankIdx];
    const cleanAns = answerTok.toLowerCase().replace(/[?!.,]/g, '');
    const pool = [...(word.distractors || []), 'gid', 'ka', 'ko', 'ta', 'na', 'anay', 'ang', 'man', 'lang'];
    const dists = [];
    for (const d of pool) {
      const cd = String(d).toLowerCase().replace(/[?!.,]/g, '');
      if (cd && cd !== cleanAns && !dists.some((x) => x.toLowerCase().replace(/[?!.,]/g, '') === cd)) {
        dists.push(d);
      }
      if (dists.length >= 3) break;
    }
    fillBlank = {
      blankIdx,
      answer: answerTok,
      before: tokens.slice(0, blankIdx).join(' '),
      after: tokens.slice(blankIdx + 1).join(' '),
      choices: [answerTok, ...dists]
    };
  }

  return { scene, syllables, grammarChips, fillBlank, vowelSplits };
}

