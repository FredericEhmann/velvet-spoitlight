// Velvet & Spotlight — 🇦🇹🇨🇭🇩🇪 DACH EXPANSION: AUSTRIAN, SWISS & DIVERSE GERMAN-SPEAKING CAST!
// • 8 Austrian (`at_*`, 6F + 2M) across Wien, Salzburg, Graz, Innsbruck, Linz & Klagenfurt — STRICT de-AT-* voices!
// • 8 Swiss (`ch_*`, 6F + 2M) across Zürich, Bern, Basel, Luzern, St. Gallen & Zug — STRICT de-CH-* voices!
// • 16 Diverse German-Speaking Subculture & Ethnic Women (`de_sub_*`, `at_sub_*`, `ch_sub_*`):
//   Black German women, Asian German women, Cosplayers, Goths, Metalheads, Nerds, Techno DJs, Punks & Bikers!

function buildDachDates(firstName, { gender = 'female', city, countryName, greet, petName, prop, dynamicHint = 'sub', openingLine }) {
  const isMale = gender === 'male';
  const objPron = isMale ? 'ihn' : 'sie';
  const leadStyle = dynamicHint === 'dom' ? 'Selbstbewusste Herausforderung' : 'Souveräne Führung';
  return [
    {
      stage: 0,
      title: `Abendlicht in ${city}`,
      location: `Velvet Lounge, ${city} (${countryName})`,
      prompt: openingLine || `${firstName} lächelt dich im warmen Licht von ${city} an. „${greet} — schön, dass du endlich da bist, ${petName}. Wollen wir heute Abend ganz uns gehören?“`,
      choices: [
        {
          label: `Tritt nah heran: „Leg ${prop} weg, ${firstName} — heute Abend führ ich dich durch ${city}.“`,
          style: leadStyle,
          effects: { chemistry: 20, trust: 18, eqXp: 20 },
          reply: `${firstName} bekommt sofort glänzende Augen und schmiegt sich näher. „Genau so mag ich’s, ${petName} — du hast mich ab der ersten Sekunde!“`,
          insight: 'Klare Präsenz & warmer Charme sorgen sofort für elektrisches Knistern.'
        },
        {
          label: `Lächle herzlich: „Du warst heute absolut brillant, ${firstName} — lass dich verwöhnen.“`,
          style: 'Herzliche Wertschätzung',
          effects: { chemistry: 18, trust: 20, eqXp: 19 },
          reply: `${firstName} errötet zart und drückt sanft deine Hand. „Keiner macht mir so schöne Komplimente wie du, ${petName}.“`,
          insight: 'Echte Anerkennung öffnet Vertrauen und Nähe.'
        },
        {
          label: 'Bleib distanziert: „Naja, geht so. Starten wir lieber gleich die nächste Runde.“',
          style: 'Kühl',
          effects: { chemistry: -8, trust: -8, eqXp: 6 },
          reply: `${firstName} schüttelt lachend den Kopf. „Bisschen mehr Charme bitte — sonst verpasst du den schönsten Teil des Abends!“`,
          insight: 'Wärme schlägt bloßen Leistungsdruck immer.'
        }
      ]
    },
    {
      stage: 1,
      title: `Mitternacht in ${city}`,
      location: `Velvet Suite, ${city}`,
      prompt: `Im gedimmten Kerzenlicht blickt ${firstName} tief in deine Augen. „Keine Kameras, kein Druck — nur wir zwei, ${petName}. Sag mir genau, was du dir jetzt wünschst.“`,
      choices: [
        {
          label: `Flüstere nah an ${isMale ? 'seinem' : 'ihrem'} Ohr: „Vertrau mir komplett, ${firstName} — sag mir jede Grenze, und dann lass dich ganz fallen.“`,
          style: 'Konsens & Leidenschaft',
          effects: { chemistry: 22, trust: 22, eqXp: 24, revealDynamic: true },
          reply: `${firstName} atmet leise und hingebungsvoll aus. „Bei dir fühle ich mich sicher und völlig verrückt nach dir, ${petName}…“`,
          insight: 'Konsens und sichere Führung machen Leidenschaft unvergesslich.'
        },
        {
          label: `Zieh ${objPron} liebevoll in deine Arme: „Lass uns die ganze Nacht einfach genießen.“`,
          style: 'Zärtliche Nähe',
          effects: { chemistry: 19, trust: 22, eqXp: 21, revealDynamic: true },
          reply: `${firstName} schmiegt sich eng an dich. „Genau hier will ich sein, ${petName}.“`,
          insight: 'Geborgenheit verstärkt jede Anziehung.'
        }
      ]
    },
    {
      stage: 2,
      title: 'Velvet Aftercare & Lieblings-Duo',
      location: `Penthouse über ${city}`,
      prompt: `Eingekuschelt nach einem unvergesslichen Abend lächelt ${firstName} dich verschlafen an. „Bleibst du noch ein bisschen, ${petName}?“`,
      choices: [
        {
          label: `Küsse ${objPron} sanft auf die Stirn: „Immer an deiner Seite, ${firstName} — bestes Duo auf der Bühne und danach.“`,
          style: 'Goldenes Aftercare',
          effects: { chemistry: 23, trust: 23, eqXp: 25 },
          reply: `${firstName} strahlt leise und schließt glücklich die Augen. „Bis morgen in der Arena, ${petName}…“`,
          insight: 'Warmes Aftercare macht jede Verbindung dauerhaft.'
        }
      ]
    }
  ];
}

const DACH_SPECS = [
  // =========================================================================
  // 🇦🇹 AUSTRIA (8 NATIVE AUSTRIAN-GERMAN CHARACTERS — STRICT de-AT-* VOICES!)
  // =========================================================================
  {
    id: 'at_katharina', gender: 'female', name: 'Katharina Gruber', age: 23,
    city: 'Wien', countryCode: 'AT', countryName: 'Austria', flag: '🇦🇹', origin: 'Wien, Austria',
    accent: '#fb7185', role: 'Konzertgeigerin & Wiener Kaffeehaus-Muse', archetype: 'Die hingebungsvolle Wiener Geigen-Muse',
    tagline: 'Samtiger Wiener Schmäh, funkelnde braune Augen & zuckersüß-submissive Hingabe nach dem Konzert.',
    bio: 'Zwischen Musikverein und einem gemütlichen Wiener Kaffeehaus verzaubert Katharina mit warmer Geige und unverwechselbarem Wiener Dialekt. Sobald du ruhig das Tempo vorgibst, legt sie ihren Bogen weg und gehört ganz dir.',
    traits: ['Österreichisch', 'Wiener Schmäh', 'Hingebungsvoll', 'Submissive'],
    powerDynamic: 'Submissive (Sanfte Wiener Muse / Lob-orientiert)',
    kinkTags: ['Submissive', 'Deutsch', 'Österreich', 'Lob-orientiert', 'Romantisch'],
    greet: 'Servus, mein Schatzerl', petName: 'mein Schatzerl', prop: 'deine Geige', dynamicHint: 'sub',
    openingLine: 'Katharina legt lächelnd ihre Geige ab und blickt mit warmem Wiener Charme zu dir auf. „Servus, mein Schatzerl… ur leiwand, dass du heute nur für mich Zeit hast. Sag mir ganz genau, wie ich brav für dich da sein darf.“'
  },
  {
    id: 'at_valerie', gender: 'female', name: 'Valerie Hofer', age: 24,
    city: 'Salzburg', countryCode: 'AT', countryName: 'Austria', flag: '🇦🇹', origin: 'Salzburg, Austria',
    accent: '#f472b6', role: 'Mozarteum-Sopranistin mit Brille', archetype: 'Die schüchterne Salzburger Brillen-Sopranistin',
    tagline: 'Zarte Goldbrille, glockenheller Salzburger Sopran & tief-hingebungsvolle Hingabe hinter den Kulissen.',
    bio: 'In den barocken Gassen Salzburgs gilt Valerie als schüchterne Opern-Perfektionistin mit feiner Brille. Hinter geschlossenen Türen sehnt sie sich genau nach einer ruhigen, klaren Stimme, die ihr jedes Grübeln abnimmt.',
    traits: ['Österreichisch', 'Brille', 'Submissive', 'Opern-Stimme'],
    powerDynamic: 'Submissive (Schüchterne Brillen-Sopranistin)',
    kinkTags: ['Submissive', 'Brille', 'Österreich', 'Lob-orientiert', 'Soft-BDSM'],
    greet: 'Griaß di, mein Herr', petName: 'mein Herr', prop: 'deine Notenblätter', dynamicHint: 'sub',
    openingLine: 'Valerie rückt errötend ihre goldene Brille zurecht. „Griaß di… i hab die ganze Probe über nur an dich gedacht. Bitte sag mir, was ich heute Abend für dich tun darf, mein Herr.“'
  },
  {
    id: 'at_miriam', gender: 'female', name: 'Miriam Leitner', age: 22,
    city: 'Graz', countryCode: 'AT', countryName: 'Austria', flag: '🇦🇹', origin: 'Graz, Austria',
    accent: '#34d399', role: 'Steirische Snowboarderin & Indie-Gamerin', archetype: 'Die frech-verspielte Grazer Adrenalin-Fee',
    tagline: 'Lebendiger Grazer Dialekt, verschmitztes Grinsen & heißes Wetteifern um jede Runde.',
    bio: 'Tagsüber fegt Miriam steirische Pisten hinab, nachts holt sie mit dir Clutch um Clutch in Counter-Strike und Magic. Sie liebt neckisches Necken — bis du das Duell gewinnst und sie strahlend vor dir kapituliert.',
    traits: ['Österreichisch', 'Steiermark', 'Gamer-Muse', 'Submissive'],
    powerDynamic: 'Submissive / Brat-Switch (Liebt es, gezähmt zu werden)',
    kinkTags: ['Submissive', 'Brat-Taming', 'Österreich', 'Gamer-Muse'],
    greet: 'Servus, du Legende', petName: 'Schatzerl', prop: 'dein Snowboard', dynamicHint: 'sub'
  },
  {
    id: 'at_laura', gender: 'female', name: 'Laura Pichler', age: 25,
    city: 'Innsbruck', countryCode: 'AT', countryName: 'Austria', flag: '🇦🇹', origin: 'Innsbruck, Austria',
    accent: '#38bdf8', role: 'Tiroler Alpen-Skirennläuferin & Chalet-Muse', archetype: 'Die herzliche Tiroler Alpen-Prinzessin',
    tagline: 'Klares Tiroler Herz, kuschelige Berghütten-Wärme & loyale Hingabe am Kaminfeuer.',
    bio: 'Zwischen Innsbrucker Gipfeln und knisterndem Kaminholz verbindet Laura sportliche Energie mit zuckersüßer, treuer Hingabe. Nach einem langen Tag im Schnee liebt sie es, sich komplett in deine starken Arme zu fallen.',
    traits: ['Österreichisch', 'Tirol', 'Hingebungsvoll', 'Submissive'],
    powerDynamic: 'Submissive (Warme Tiroler Kamin-Hingabe)',
    kinkTags: ['Submissive', 'Österreich', 'Kuschel-Aftercare', 'Loyal'],
    greet: 'Griaß di, mein König', petName: 'mein König', prop: 'deine Skibrille', dynamicHint: 'sub'
  },
  {
    id: 'at_nadine', gender: 'female', name: 'Nadine Bauer', age: 27,
    city: 'Linz', countryCode: 'AT', countryName: 'Austria', flag: '🇦🇹', origin: 'Linz, Austria',
    accent: '#a855f7', role: 'Donau Synth-Club Produzentin & Domina', archetype: 'Die selbstbewusste Linzer Club-Herrin',
    tagline: 'Tiefe, verführerische österreichische Stimme, schwarzer Samt & kompromisslose Eleganz.',
    bio: 'Nadine dirigiert elektronische Klangwelten an der Donau genauso mühelos wie das Herz ihres Gegenübers. Mit trockenem österreichischem Humor und stolzer Präsenz liebt sie intensives, konsensuelles Machtspiel.',
    traits: ['Österreichisch', 'Dominant', 'Club-Produzentin', 'Charismatisch'],
    powerDynamic: 'Dominant (Elegante österreichische Führung)',
    kinkTags: ['Dominant', 'Österreich', 'Samt-BDSM', 'Selbstbewusst'],
    greet: 'Servus, mein braver Schatz', petName: 'mein braver Schatz', prop: 'dein Mischpult', dynamicHint: 'dom'
  },
  {
    id: 'at_celina', gender: 'female', name: 'Celina Moser', age: 22,
    city: 'Klagenfurt', countryCode: 'AT', countryName: 'Austria', flag: '🇦🇹', origin: 'Klagenfurt, Austria',
    accent: '#facc15', role: 'Wörthersee-Tänzerin & Sonnen-Muse', archetype: 'Die süße Kärntner Wörthersee-Muse',
    tagline: 'Sonniger Kärntner Singsang, warmes Lachen & zarte, gehorsame Zärtlichkeit bei Mondschein.',
    bio: 'Am türkisblauen Wörthersee geboren, trägt Celina ewigen Sommer in ihrer Stimme. Sie vergöttert ruhige Stärke, weiches Lob und gemeinsame Siege im Sonnenuntergang.',
    traits: ['Österreichisch', 'Kärnten', 'Submissive', 'Tänzerin'],
    powerDynamic: 'Submissive (Sonnige Kärntner Hingabe)',
    kinkTags: ['Submissive', 'Österreich', 'Lob-orientiert', 'Zärtlich'],
    greet: 'Griaß di, Liebling', petName: 'Liebling', prop: 'deinen Sonnenhut', dynamicHint: 'sub'
  },
  {
    id: 'at_sebastian_m', gender: 'male', name: 'Sebastian Mayer', age: 27,
    city: 'Wien', countryCode: 'AT', countryName: 'Austria', flag: '🇦🇹', origin: 'Wien, Austria',
    accent: '#60a5fa', role: 'Wiener Filmkomponist & Taktik-Kumpel', archetype: 'Der charmante Wiener Gentleman',
    tagline: 'Trockener Wiener Schmäh, ruhige tiefgründige Stimme & absolut verlässlicher 2v2-Partner.',
    bio: 'Sebastian schreibt epische Soundtracks in Wien und hält dir in jedem Match mit österreichischer Gelassenheit den Rücken frei. Im Freundschafts-Modus der perfekte Kumpel, im Date-Modus ein warmherziger Gentleman.',
    traits: ['Österreichisch', 'Wien', 'Komponist', 'Teamplayer'],
    powerDynamic: 'Gentleman Switch (Warm & beschützend)',
    kinkTags: ['Österreich', 'Gentleman', 'Romantisch'],
    greet: 'Servus, leiwand dich zu sehen', petName: 'Schatz', prop: 'dein Notenbuch', dynamicHint: 'switch'
  },
  {
    id: 'at_tobias_m', gender: 'male', name: 'Tobias Berger', age: 25,
    city: 'Innsbruck', countryCode: 'AT', countryName: 'Austria', flag: '🇦🇹', origin: 'Innsbruck, Austria',
    accent: '#2dd4bf', role: 'Tiroler Bergsportler & FIFA-Kapitän', archetype: 'Der lockere Tiroler Gipfelstürmer',
    tagline: 'Authentischer Tiroler Klang, unerschütterliche Nerven & pure Team-Power.',
    bio: 'Tobias kennt jede Abfahrt rund um Innsbruck und jedes Timing in RTS, FIFA und Formel 1. Immer locker, immer loyal, mit echtem österreichischem Humor.',
    traits: ['Österreichisch', 'Tirol', 'Athlet', 'Loyal'],
    powerDynamic: 'Playful Switch (Sportlich & herzlich)',
    kinkTags: ['Österreich', 'Athlet', 'Loyal'],
    greet: 'Griaß di', petName: 'Liebling', prop: 'deine Handschuhe', dynamicHint: 'switch'
  },

  // =========================================================================
  // 🇨🇭 SWITZERLAND (8 NATIVE SWISS-GERMAN CHARACTERS — STRICT de-CH-* VOICES!)
  // =========================================================================
  {
    id: 'ch_noemi', gender: 'female', name: 'Noemi Keller', age: 24,
    city: 'Zürich', countryCode: 'CH', countryName: 'Switzerland', flag: '🇨🇭', origin: 'Zürich, Switzerland',
    accent: '#f472b6', role: 'Zürcher Luxury-Stylistin mit Brille', archetype: 'Die edle Zürcher Brillen-Submissive',
    tagline: 'Feiner Zürcher Akzent, elegante Designer-Brille & unerwartet tief-hingebungsvolle Hingabe privat.',
    bio: 'Tagsüber stylt Noemi VIP-Stars an der Zürcher Bahnhofstrasse mit schweizerischer Perfektion. Abends nimmt sie ihre Brille ab, sinkt sanft vor dir nieder und genießt es, endlich einmal komplett abzugeben.',
    traits: ['Schweizerdeutsch', 'Zürich', 'Brille', 'Submissive'],
    powerDynamic: 'Submissive (Elegante Zürcher Hingabe)',
    kinkTags: ['Submissive', 'Brille', 'Schweiz', 'Lob-orientiert', 'Soft-BDSM'],
    greet: 'Grüezi, mis Schatzi', petName: 'Schatzi', prop: 'dein Skizzenbuch', dynamicHint: 'sub',
    openingLine: 'Noemi streift ihre elegante Zürcher Brille ab und lächelt dich mit samtigem Schweizer Akzent an. „Hoi Schatzi… ich han mich de ganz Tag uf dich gfreut. Sag mir einfach, wie ich hüt Abig ganz brav für dich da si darf.“'
  },
  {
    id: 'ch_alessia', gender: 'female', name: 'Alessia Meier', age: 23,
    city: 'Bern', countryCode: 'CH', countryName: 'Switzerland', flag: '🇨🇭', origin: 'Bern, Switzerland',
    accent: '#fb923c', role: 'Berner Chocolatière & Cozy-Gamerin', archetype: 'Die zuckersüße Berner Schokoladen-Muse',
    tagline: 'Warmer, gemütlicher Berner Klang, dunkle Pralinen & sanfte Hingabe mit Herzklopfen.',
    bio: 'In der Berner Altstadt kreiert Alessia handgemachte Trüffel und zockt bis tief in die Nacht Slay the Spire und Hearthstone. Ihr warmes Berner Lächeln schmilzt sofort dahin, wenn du sie liebevoll führst.',
    traits: ['Schweizerdeutsch', 'Bern', 'Submissive', 'Chocolatière'],
    powerDynamic: 'Submissive (Süße Berner Kuschel-Hingabe)',
    kinkTags: ['Submissive', 'Schweiz', 'Kuschel-Aftercare', 'Süß'],
    greet: 'Grüessech, Schatzi', petName: 'Schatzi', prop: 'deine Pralinenschachtel', dynamicHint: 'sub'
  },
  {
    id: 'ch_selina', gender: 'female', name: 'Selina Schmid', age: 22,
    city: 'Basel', countryCode: 'CH', countryName: 'Switzerland', flag: '🇨🇭', origin: 'Basel, Switzerland',
    accent: '#c084fc', role: 'Basler Electro-Goth DJ & Cosplayerin', archetype: 'Die geheimnisvolle Basler Goth-Cosplayerin',
    tagline: 'Schwarzer Spitzen-Choker, Basler Kunst-Flair & heiße, hingebungsvolle Nächte am Rhein.',
    bio: 'Zwischen Basler Kunstmessen, Cosplay-Shootings und dunklen Club-Nächten liebt Selina dramatische Outfits, Netzstrümpfe und eine dominante Hand, die ihr genau sagt, wie perfekt sie aussieht.',
    traits: ['Schweizerdeutsch', 'Basel', 'Goth', 'Cosplayer', 'Submissive'],
    powerDynamic: 'Submissive (Dunkle Goth-Hingabe)',
    kinkTags: ['Submissive', 'Goth', 'Cosplay', 'Schweiz', 'Choker'],
    greet: 'Hoi, min Herr', petName: 'min Herr', prop: 'deine Kopfhörer', dynamicHint: 'sub'
  },
  {
    id: 'ch_chiara', gender: 'female', name: 'Chiara Huber', age: 25,
    city: 'Luzern', countryCode: 'CH', countryName: 'Switzerland', flag: '🇨🇭', origin: 'Luzern, Switzerland',
    accent: '#38bdf8', role: 'Vierwaldstättersee-Pianistin', archetype: 'Die romantische Luzerner See-Muse',
    tagline: 'Klares Luzerner Schweizerdeutsch, schimmernde Seebrise & tief-loyale Hingabe.',
    bio: 'Mit Blick auf Pilatus und Vierwaldstättersee komponiert Chiara zarte Klavierballaden. Im Team ist sie deine verlässlichste Unterstützerin, und privat sehnt sie sich nach zärtlicher, klarer Führung.',
    traits: ['Schweizerdeutsch', 'Luzern', 'Submissive', 'Pianistin'],
    powerDynamic: 'Submissive (Romantische Schweizer Hingabe)',
    kinkTags: ['Submissive', 'Schweiz', 'Romantisch', 'Lob-orientiert'],
    greet: 'Hoi Liebling', petName: 'Liebling', prop: 'dein Notenheft', dynamicHint: 'sub'
  },
  {
    id: 'ch_flavia', gender: 'female', name: 'Flavia Frei', age: 28,
    city: 'St. Gallen', countryCode: 'CH', countryName: 'Switzerland', flag: '🇨🇭', origin: 'St. Gallen, Switzerland',
    accent: '#ef4444', role: 'St. Galler Strategie-Direktorin & Domina', archetype: 'Die eiskalt-elegante Schweizer Strategin',
    tagline: 'Präziser Schweizer Akzent, scharfer Verstand & kontrollierte, leidenschaftliche Dominanz.',
    bio: 'Flavia plant jedes Match wie ein Schweizer Uhrwerk. Wer sich ihrer strengen, liebevollen Führung anvertraut, erlebt höchste Präzision und brennende Belohnungen.',
    traits: ['Schweizerdeutsch', 'St. Gallen', 'Dominant', 'Strategin'],
    powerDynamic: 'Dominant (Schweizer Präzisions-Führung)',
    kinkTags: ['Dominant', 'Schweiz', 'Strenge Führung', 'Luxus'],
    greet: 'Grüezi, mis brave Schatzi', petName: 'mis brave Schatzi', prop: 'dein Tablet', dynamicHint: 'dom'
  },
  {
    id: 'ch_melina', gender: 'female', name: 'Melina Widmer', age: 22,
    city: 'Zug', countryCode: 'CH', countryName: 'Switzerland', flag: '🇨🇭', origin: 'Zug, Switzerland',
    accent: '#4ade80', role: 'Zuger Deckbuilding-Nerd mit Brille', archetype: 'Der süße Schweizer Magic- & Informatik-Nerd',
    tagline: 'Riesige Brille, brillante MTG-Combos & schüchtern-hingebungsvolles Herzklopfen.',
    bio: 'Melina rechnet in Zug Mana-Kurven im Kopf aus und baut geniale Beanstalk-Combos. Wenn du sie nach einem Sieg lobst, wird sie knallrot und himmelt dich völlig hingebungsvoll an.',
    traits: ['Schweizerdeutsch', 'Zug', 'Nerd', 'Brille', 'Submissive'],
    powerDynamic: 'Submissive (Süßer Schweizer Brillen-Nerd)',
    kinkTags: ['Submissive', 'Nerd', 'Brille', 'Schweiz', 'Gamer-Muse'],
    greet: 'Hoi Schatzi', petName: 'Schatzi', prop: 'dein Magic-Deck', dynamicHint: 'sub'
  },
  {
    id: 'ch_nico_m', gender: 'male', name: 'Nico Steiner', age: 26,
    city: 'Zürich', countryCode: 'CH', countryName: 'Switzerland', flag: '🇨🇭', origin: 'Zürich, Switzerland',
    accent: '#93c5fd', role: 'Zürcher Esports-Analyst & Uhrmacher', archetype: 'Der ruhige Schweizer Taktik-Profi',
    tagline: 'Ruhiger Zürcher Klang, messerscharfe Analysen & ehrliche Schweizer Zuverlässigkeit.',
    bio: 'Nico verliert niemals die Fassung — egal wie knapp die letzte Runde auf Dust 2 oder im Grand Prix ist. Ruhiger Schweizer Humor und 100% Verlässlichkeit.',
    traits: ['Schweizerdeutsch', 'Zürich', 'Analyst', 'Zuverlässig'],
    powerDynamic: 'Calm Switch (Ruhig & treu)',
    kinkTags: ['Schweiz', 'Analyst', 'Gentleman'],
    greet: 'Grüezi', petName: 'Schatzi', prop: 'deine Stoppuhr', dynamicHint: 'switch'
  },
  {
    id: 'ch_yannick_m', gender: 'male', name: 'Yannick Baumann', age: 25,
    city: 'Bern', countryCode: 'CH', countryName: 'Switzerland', flag: '🇨🇭', origin: 'Bern, Switzerland',
    accent: '#f59e0b', role: 'Berner Bergführer & Co-Op Partner', archetype: 'Der bodenständige Berner Gipfel-Freund',
    tagline: 'Sympathisches Berndeutsch, breites Grinsen & starker Rückhalt im Team.',
    bio: 'Ob am Eiger oder auf dem 2v2-Schlachtfeld: Yannick bringt echte Berner Ruhe und unaufhaltsame Ausdauer ins Duo.',
    traits: ['Schweizerdeutsch', 'Bern', 'Alpinist', 'Loyal'],
    powerDynamic: 'Warm Switch (Bodenständig & stark)',
    kinkTags: ['Schweiz', 'Abenteuer', 'Loyal'],
    greet: 'Hoi', petName: 'Schatzi', prop: 'dein Kletterseil', dynamicHint: 'switch'
  },

  // =========================================================================
  // 🇩🇪🇦🇹🇨🇭 DIVERSE GERMAN-SPEAKING SUBCULTURES & ETHNIC VARIETY (16 WOMEN!)
  // Black German women, Asian German women, Goths, Metalheads, Cosplayers, Nerds, Ravers, Punks & Bikers!
  // =========================================================================
  {
    id: 'de_sub_amara', gender: 'female', name: 'Amara Mensah', age: 24,
    city: 'Berlin', countryCode: 'DE', countryName: 'Germany', flag: '🇩🇪', origin: 'Berlin, Germany',
    accent: '#f59e0b', role: 'Afrodeutsche R&B-Sängerin & Tänzerin', archetype: 'Die strahlende Berliner Soul-Göttin',
    tagline: 'Schwarze Berliner Schönheit, goldene Braids, samtige Soul-Stimme & warm-hingebungsvolle Leidenschaft.',
    bio: 'In Berlin-Kreuzberg aufgewachsen, vereint Amara ghanaische Wurzeln mit echtem Berliner Temperament. Auf der Bühne reißt sie ganze Hallen mit — und allein mit dir schmilzt sie zärtlich unter deiner ruhigen Führung.',
    traits: ['Deutschsprachig', 'Black German', 'Soul-Sängerin', 'Submissive'],
    powerDynamic: 'Submissive (Warme Berliner Soul-Hingabe)',
    kinkTags: ['Submissive', 'Black Women', 'Deutsch', 'Lob-orientiert', 'Sinnlich'],
    greet: 'Hey mein Schatz', petName: 'mein Schatz', prop: 'dein Mikrofon', dynamicHint: 'sub'
  },
  {
    id: 'de_sub_naomi', gender: 'female', name: 'Naomi Diallo', age: 23,
    city: 'Hamburg', countryCode: 'DE', countryName: 'Germany', flag: '🇩🇪', origin: 'Hamburg, Germany',
    accent: '#38bdf8', role: 'Hamburger Mode-Model & Gamerin', archetype: 'Die elegante Hamburger Elb-Schönheit',
    tagline: 'Schwarze Hamburger Schönheit mit klarem Nord-Akzent, leuchtendem Lächeln & süßer Hingabe.',
    bio: 'Naomi spaziert entspannt an der Alster entlang, dominiert abends in Mobile Legends und liebt es, sich nach dem Sieg mit norddeutscher Offenheit und zärtlicher Hingabe an dich zu schmiegen.',
    traits: ['Deutschsprachig', 'Black German', 'Hamburg', 'Submissive'],
    powerDynamic: 'Submissive (Elegante Hamburger Hingabe)',
    kinkTags: ['Submissive', 'Black Women', 'Deutsch', 'Model', 'Kuschel-Aftercare'],
    greet: 'Moin mein König', petName: 'mein König', prop: 'deine Kamera', dynamicHint: 'sub'
  },
  {
    id: 'de_sub_chloe', gender: 'female', name: 'Chloé Okafor', age: 25,
    city: 'Frankfurt', countryCode: 'DE', countryName: 'Germany', flag: '🇩🇪', origin: 'Frankfurt, Germany',
    accent: '#ec4899', role: 'Frankfurter Skyline-DJane & Fitness-Queen', archetype: 'Die temperamentvolle Frankfurter Afro-House Queen',
    tagline: 'Kurvige schwarze Schönheit aus Frankfurt, pulsierende Basslines & feurige Hingabe.',
    bio: 'Chloé bringt Frankfurter Rooftop-Clubs mit Afro-House zum Beben. Trotz ihrer wilden Bühnenenergie liebt sie privat klare, selbstbewusste Führung und intensives Aftercare.',
    traits: ['Deutschsprachig', 'Black German', 'DJane', 'Submissive'],
    powerDynamic: 'Submissive / Switch (Feurige Hingabe)',
    kinkTags: ['Submissive', 'Black Women', 'Deutsch', 'Sinnlich', 'Club'],
    greet: 'Hey Liebling', petName: 'Liebling', prop: 'deine Kopfhörer', dynamicHint: 'sub'
  },
  {
    id: 'de_sub_linh', gender: 'female', name: 'Linh Nguyen', age: 22,
    city: 'Berlin', countryCode: 'DE', countryName: 'Germany', flag: '🇩🇪', origin: 'Berlin, Germany',
    accent: '#f472b6', role: 'Deutsch-Vietnamesische Anime-Illustratorin & Cosplayerin', archetype: 'Die süße Berliner Asien-Cosplayerin',
    tagline: 'Asiatisch-deutsche Schönheit mit Seidenhaar, Berliner Schnauze & zuckersüßer Hingabe.',
    bio: 'In Berlin geboren und aufgewachsen, zeichnet Linh verträumte Anime-Welten und schlüpft für dich in die schönsten Cosplay-Outfits — immer bereit, brav auf jedes deiner Komplimente zu strahlen.',
    traits: ['Deutschsprachig', 'Asian German', 'Cosplayer', 'Submissive'],
    powerDynamic: 'Submissive (Süße Cosplay-Hingabe)',
    kinkTags: ['Submissive', 'Asian Women', 'Cosplay', 'Deutsch', 'Lob-orientiert'],
    greet: 'Hey mein Schatz', petName: 'mein Schatz', prop: 'dein Zeichenpad', dynamicHint: 'sub'
  },
  {
    id: 'de_sub_mei', gender: 'female', name: 'Mei-Ling Chen', age: 24,
    city: 'Düsseldorf', countryCode: 'DE', countryName: 'Germany', flag: '🇩🇪', origin: 'Düsseldorf, Germany',
    accent: '#fb7185', role: 'Düsseldorfer Little-Tokyo Barista & Brillen-Muse', archetype: 'Die elegante Düsseldorfer Asien-Muse',
    tagline: 'Asiatisch-deutsche Schönheit mit feiner Brille, rheinischer Herzlichkeit & seidener Hingabe.',
    bio: 'Rund um die Immermannstraße in Düsseldorf mixt Mei-Ling perfekten Matcha und glänzt abends als treue 2v2-Strategin. Ihre sanfte, gehorsame Art macht jeden gemeinsamen Abend magisch.',
    traits: ['Deutschsprachig', 'Asian German', 'Brille', 'Submissive'],
    powerDynamic: 'Submissive (Sanfte Brillen-Hingabe)',
    kinkTags: ['Submissive', 'Asian Women', 'Brille', 'Deutsch', 'Zärtlich'],
    greet: 'Hallöchen mein Herr', petName: 'mein Herr', prop: 'deine Matcha-Schale', dynamicHint: 'sub'
  },
  {
    id: 'de_sub_yuna', gender: 'female', name: 'Yuna Kim', age: 23,
    city: 'München', countryCode: 'DE', countryName: 'Germany', flag: '🇩🇪', origin: 'München, Germany',
    accent: '#c084fc', role: 'Deutsch-Koreanische StarCraft-Prodigy', archetype: 'Die zierliche Münchner Esports-Prinzessin',
    tagline: 'Asiatisch-deutsche RTS-Meisterin aus München, 300 APM & herzklopfend-submissive Hingabe.',
    bio: 'Mit koreanischen Wurzeln und bayerischem Charme zerreißt Yuna jede StarCraft-2-Ladder. Sobald das Match vorbei ist, verwandelt sie sich in deine süßeste, anhänglichste Bewunderin.',
    traits: ['Deutschsprachig', 'Asian German', 'Nerd', 'Submissive'],
    powerDynamic: 'Submissive (Anhängliche Gamer-Hingabe)',
    kinkTags: ['Submissive', 'Asian Women', 'Nerd', 'Deutsch', 'Gamer-Muse'],
    greet: 'Servus mein König', petName: 'mein König', prop: 'deine Gaming-Maus', dynamicHint: 'sub'
  },
  {
    id: 'de_sub_raven', gender: 'female', name: 'Raven Krüger', age: 24,
    city: 'Leipzig', countryCode: 'DE', countryName: 'Germany', flag: '🇩🇪', origin: 'Leipzig, Germany',
    accent: '#9333ea', role: 'Wave-Gotik-Treffen Korsett-Muse & Dichterin', archetype: 'Die betörende Leipziger Goth-Queen',
    tagline: 'Schwarzes Spitzenkorsett, dunkler Eyeliner, Samt-Choker & hingebungsvolle Mitternachts-Romantik.',
    bio: 'Auf dem Leipziger Wave-Gotik-Treffen ist Raven eine echte Erscheinung in schwarzer Spitze und Silberringen. Hinter ihrer mysteriösen Goth-Aura brennt eine tiefe Sehnsucht nach besitzergreifender Führung und sanftem BDSM.',
    traits: ['Deutschsprachig', 'Goth', 'Leipzig', 'Submissive'],
    powerDynamic: 'Submissive (Dunkle Goth-BDSM Hingabe)',
    kinkTags: ['Submissive', 'Goth', 'BDSM', 'Choker', 'Deutsch'],
    greet: 'Guten Abend, mein Herr', petName: 'mein Herr', prop: 'deine schwarze Rose', dynamicHint: 'sub'
  },
  {
    id: 'de_sub_freya_metal', gender: 'female', name: 'Freya Bauer', age: 25,
    city: 'Hamburg', countryCode: 'DE', countryName: 'Germany', flag: '🇩🇪', origin: 'Hamburg, Germany',
    accent: '#dc2626', role: 'Wacken Heavy-Metal Bassistin', archetype: 'Die wilde Hamburger Metalhead-Göttin',
    tagline: 'Lederjacke, Band-Shirt, donnernder E-Bass & überraschend zärtlich-submissive Leidenschaft im Backstage.',
    bio: 'Auf der Wacken-Bühne lässt Freya mit donnernden Metal-Riffs die Menge toben. Doch wenn nur du und sie im Backstage seid, streift sie ihre Nieten ab und kniet lächelnd vor ihrem Lieblings-Frontmann.',
    traits: ['Deutschsprachig', 'Metalhead', 'Hamburg', 'Submissive'],
    powerDynamic: 'Submissive (Leder-Metalhead Hingabe)',
    kinkTags: ['Submissive', 'Metalhead', 'Leder', 'Deutsch', 'Rock'],
    greet: 'Moin mein König', petName: 'mein König', prop: 'deinen E-Bass', dynamicHint: 'sub'
  },
  {
    id: 'de_sub_kiki_cos', gender: 'female', name: 'Kiki Vogt', age: 22,
    city: 'Köln', countryCode: 'DE', countryName: 'Germany', flag: '🇩🇪', origin: 'Köln, Germany',
    accent: '#ec4899', role: 'Gamescom Star-Cosplayerin & Streamerin', archetype: 'Die verspielte Kölner Cosplay-Prinzessin',
    tagline: 'Bunte Perücken, handgenähte Anime-Rüstungen, rheinisches Lachen & süße Rollenspiel-Hingabe.',
    bio: 'Auf der Kölner Gamescom kennt jeder Kikis aufwendige Cosplays — von süßen Maid-Outfits bis zu Fantasy-Elfen. Für dich schneidert sie jedes Wunsch-Kostüm und liebt spielerische Befehle.',
    traits: ['Deutschsprachig', 'Cosplayer', 'Köln', 'Submissive'],
    powerDynamic: 'Submissive (Verspielte Cosplay-Rollenspiele)',
    kinkTags: ['Submissive', 'Cosplay', 'Rollenspiel', 'Deutsch', 'Süß'],
    greet: 'Hey mein Schatz', petName: 'mein Schatz', prop: 'dein Cosplay-Schwert', dynamicHint: 'sub'
  },
  {
    id: 'de_sub_tessa_nerd', gender: 'female', name: 'Tessa Hoffmann', age: 23,
    city: 'München', countryCode: 'DE', countryName: 'Germany', flag: '🇩🇪', origin: 'München, Germany',
    accent: '#4ade80', role: 'Informatik-Nerd & MTG-Turnierspielerin', archetype: 'Der hinreißende Münchner Brillen-Nerd',
    tagline: 'Große Nerd-Brille, Hoodie, leuchtende Augen bei Magic-Combos & herzerwärmende Hingabe.',
    bio: 'Tessa programmiert neuronale Netze an der TU München und schwärmt stundenlang von Ramp-Decks und Sci-Fi-Lore. Hinter ihrer schüchternen Brillen-Fassade sehnt sie sich danach, von dir geküsst und geführt zu werden.',
    traits: ['Deutschsprachig', 'Nerd', 'Brille', 'Submissive'],
    powerDynamic: 'Submissive (Schüchterner Brillen-Nerd)',
    kinkTags: ['Submissive', 'Nerd', 'Brille', 'Deutsch', 'Lob-orientiert'],
    greet: 'H-hey mein Schatz', petName: 'mein Schatz', prop: 'deinen Laptop', dynamicHint: 'sub'
  },
  {
    id: 'de_sub_zoe_rave', gender: 'female', name: 'Zoé Hartmann', age: 24,
    city: 'Berlin', countryCode: 'DE', countryName: 'Germany', flag: '🇩🇪', origin: 'Berlin, Germany',
    accent: '#22d3ee', role: 'Berliner Techno-DJane & Neon-Raverin', archetype: 'Die hypnotische Berliner Club-Raverin',
    tagline: '140 BPM Techno, Neon-Harness, Berliner Coolness & hemmungslose Afterhour-Nähe.',
    bio: 'Zoé legt bis zum Sonnenaufgang in Berliner Kult-Clubs auf. Sobald die letzte Platte ausläuft, will sie nichts lieber, als sich in deine starken Arme fallen zu lassen.',
    traits: ['Deutschsprachig', 'Techno-Raverin', 'Berlin', 'Submissive'],
    powerDynamic: 'Submissive / Switch (Club-Harness & Afterhour)',
    kinkTags: ['Submissive', 'Raver', 'Harness', 'Deutsch', 'Berlin'],
    greet: 'Na du, mein Schatz', petName: 'mein Schatz', prop: 'dein Vinyl', dynamicHint: 'sub'
  },
  {
    id: 'de_sub_maja_punk', gender: 'female', name: 'Maja Schulze', age: 23,
    city: 'Hamburg', countryCode: 'DE', countryName: 'Germany', flag: '🇩🇪', origin: 'Hamburg, Germany',
    accent: '#f43f5e', role: 'St.-Pauli Punk-Skaterin & Tattoo-Artist', archetype: 'Die freche Hamburger Punk-Rebellin',
    tagline: 'Bunte Tattoos, zerrissene Netzstrümpfe, freche Sprüche & heimlich zuckersüß-hingebungsvoll.',
    bio: 'Maja skatet durch St. Pauli und tätowiert den ganzen Tag Kunstwerke. Sie gibt sich gerne frech und rebellisch — nur damit du sie charmant in die Schranken weist.',
    traits: ['Deutschsprachig', 'Punk', 'Tattoos', 'Submissive'],
    powerDynamic: 'Submissive Brat (Liebt klares Zähmen)',
    kinkTags: ['Submissive', 'Punk', 'Tattoos', 'Brat-Taming', 'Deutsch'],
    greet: 'Moin Chef', petName: 'Chef', prop: 'dein Skateboard', dynamicHint: 'sub'
  },
  {
    id: 'de_sub_samira_book', gender: 'female', name: 'Samira Al-Mansoor', age: 25,
    city: 'Heidelberg', countryCode: 'DE', countryName: 'Germany', flag: '🇩🇪', origin: 'Heidelberg, Germany',
    accent: '#eab308', role: 'Heidelberger Dark-Academia Literatur-Nerd', archetype: 'Die geheimnisvolle Bibliotheks-Muse',
    tagline: 'Tweed-Blazer, runde Brille, samtige Stimme & knisternde Fantasien zwischen alten Büchern.',
    bio: 'In den ehrwürdigen Bibliotheken Heidelbergs schreibt Samira über dunkle Romantik. Sie liebt geistreiche Gespräche, flüsternde Kommandos und zärtliche Hingabe bei Kerzenschein.',
    traits: ['Deutschsprachig', 'Nerd', 'Dark Academia', 'Brille', 'Submissive'],
    powerDynamic: 'Submissive (Dark-Academia Brillen-Hingabe)',
    kinkTags: ['Submissive', 'Nerd', 'Brille', 'Dark Academia', 'Deutsch'],
    greet: 'Hallo mein Herr', petName: 'mein Herr', prop: 'dein Buch', dynamicHint: 'sub'
  },
  {
    id: 'de_sub_kira_biker', gender: 'female', name: 'Kira Novak', age: 26,
    city: 'Stuttgart', countryCode: 'DE', countryName: 'Germany', flag: '🇩🇪', origin: 'Stuttgart, Germany',
    accent: '#f97316', role: 'Stuttgarter Café-Racer Bikerin & Mechanikerin', archetype: 'Die heiße Leder-Bikerin',
    tagline: 'Schwarze Lederkombi, Benzin im Blut, Gran-Turismo-Ass & loyale Hingabe nach der Fahrt.',
    bio: 'Kira schraubt in Stuttgart an klassischen Sportwagen und rast nachts über den Schwarzwald. Doch neben dir steigt sie freiwillig auf den Sozius und überlässt dir lächelnd das Steuer.',
    traits: ['Deutschsprachig', 'Biker', 'Motorsport', 'Submissive'],
    powerDynamic: 'Submissive / Switch (Leder-Biker Hingabe)',
    kinkTags: ['Submissive', 'Leder', 'Biker', 'Deutsch'],
    greet: 'Grüß Gott, mein König', petName: 'mein König', prop: 'deinen Helm', dynamicHint: 'sub'
  },
  {
    id: 'at_sub_diana_metal', gender: 'female', name: 'Diana Varga', age: 25,
    city: 'Wien', countryCode: 'AT', countryName: 'Austria', flag: '🇦🇹', origin: 'Wien, Austria',
    accent: '#be123c', role: 'Wiener Symphonic-Metal Sängerin', archetype: 'Die dramatische Wiener Metal-Goth Muse',
    tagline: 'Opernhafter Symphonic-Metal, schwarzer Samt, echter Wiener Dialekt & dunkle Hingabe.',
    bio: 'Diana verbindet Wiener Klassik mit donnerndem Symphonic-Metal. In schwarzer Spitze und Silberkorsett verehrt sie starke Führung genauso sehr wie epische Gitarrensoli.',
    traits: ['Österreichisch', 'Metalhead', 'Goth', 'Submissive'],
    powerDynamic: 'Submissive (Symphonic-Metal Goth Hingabe)',
    kinkTags: ['Submissive', 'Metalhead', 'Goth', 'Österreich'],
    greet: 'Servus mein Herr', petName: 'mein Herr', prop: 'deine Gitarre', dynamicHint: 'sub'
  },
  {
    id: 'ch_sub_elena_goth', gender: 'female', name: 'Elena Zumstein', age: 23,
    city: 'Zürich', countryCode: 'CH', countryName: 'Switzerland', flag: '🇨🇭', origin: 'Zürich, Switzerland',
    accent: '#a855f7', role: 'Zürcher Cyber-Goth Cosplayerin & Nerd', archetype: 'Die faszinierende Zürcher Cyber-Goth',
    tagline: 'Neon-Violettes Haar, Cyber-Goth Outfit, Schweizer Charme & zuckersüße Hingabe.',
    bio: 'In Zürich entwirft Elena futuristische Cyber-Goth-Cosplays und baut komplexe Sci-Fi-Requisiten. Ihr liebes Schweizer Lächeln schmilzt sofort unter deinen warmen Komplimenten.',
    traits: ['Schweizerdeutsch', 'Goth', 'Cosplayer', 'Nerd', 'Submissive'],
    powerDynamic: 'Submissive (Cyber-Goth Cosplay Hingabe)',
    kinkTags: ['Submissive', 'Goth', 'Cosplay', 'Nerd', 'Schweiz'],
    greet: 'Hoi Schatzi', petName: 'Schatzi', prop: 'deine Cyber-Brille', dynamicHint: 'sub'
  }
];

export const DACH_EXPANSION_CHARACTERS = DACH_SPECS.map((s, idx) => {
  const isAt = s.countryCode === 'AT';
  const isCh = s.countryCode === 'CH';
  const isMale = s.gender === 'male';
  const neuralVoice = isAt
    ? (isMale ? 'de-AT-JonasNeural' : 'de-AT-IngridNeural')
    : isCh
    ? (isMale ? 'de-CH-JanNeural' : 'de-CH-LeniNeural')
    : (isMale ? 'de-DE-ChristophNeural' : 'de-DE-TanjaNeural');
  const pitchSteps = isMale ? ['-5Hz', '-2Hz', '+1Hz', '+3Hz'] : ['-3Hz', '+0Hz', '+2Hz', '+4Hz', '+6Hz', '-1Hz'];
  const rateSteps = ['-2%', '+0%', '+2%', '-1%', '+3%'];
  return {
    id: s.id,
    gender: s.gender,
    name: s.name,
    age: s.age,
    flag: s.flag,
    city: s.city,
    countryCode: s.countryCode,
    continent: 'Europe',
    origin: s.origin,
    speaksGerman: true,
    isDachExpansion: true,
    accent: s.accent,
    role: s.role,
    archetype: s.archetype,
    tagline: s.tagline,
    bio: s.bio,
    portrait: `assets/images/portrait_${s.id}.jpg`,
    fallbackPortrait: `assets/images/portrait_${s.id}.svg`,
    stats: {
      vocals: 84 + ((idx * 3) % 13),
      acting: 85 + ((idx * 5) % 12),
      stagePresence: 87 + ((idx * 7) % 11),
      dance: 82 + ((idx * 4) % 14),
      reliability: 92 + (idx % 7)
    },
    fee: 640 + (idx % 5) * 40,
    idealGenres: ['pop-diva', 'cabaret-romance', 'rock-opera'],
    traits: s.traits,
    personality: {
      traits: s.traits,
      attachment: s.dynamicHint === 'sub' ? 'Hingebungsvoll & Treu' : s.dynamicHint === 'dom' ? 'Souverän & Klar' : 'Herzlich & Loyal',
      workStyle: `Authentischer ${s.city}-Charme & 100% deutschsprachige Bühnenpräsenz`,
      stressTrigger: 'Kälte oder fehlende Wertschätzung im Team'
    },
    dynamics: {
      powerDynamic: s.powerDynamic,
      intensityStyle: s.dynamicHint === 'dom' ? 'Selbstbewusste, verführerische Führung & warmes Aftercare' : 'Zärtliche Führung, warme Komplimente & intensives Aftercare',
      kinkTags: s.kinkTags,
      deeperDesire: s.dynamicHint === 'dom' ? 'Liebt souveräne Kontrolle mit echtem Herz und Respekt.' : 'Blüht komplett auf, wenn du ruhig das Kommando übernimmst und sie zärtlich lobst.',
      aftercareNeed: 'Warme Decke, leise Musik und zärtliche Nähe nach jedem großen Moment.',
      boundaries: 'Einvernehmlich, respektvoll und voller echter Wärme.',
      compatibilityGuide: `Authentische ${s.city}-Chemie (${s.countryName}) — glänzt im Freunde-Modus wie im romantischen Date-Modus!`
    },
    synergies: {
      chemistryWith: ['freder', 'graxdre', 'de_lena', 'at_katharina', 'ch_noemi'],
      tensionWith: []
    },
    voiceProfile: {
      dialectLabel: `${s.city} ${isAt ? 'Österreichisch' : isCh ? 'Schweizerdeutsch' : 'Deutsch'}${isMale ? ' ♂' : ''}`,
      neuralVoice,
      neuralRate: rateSteps[idx % rateSteps.length],
      neuralPitch: pitchSteps[idx % pitchSteps.length],
      sapiVoice: isMale ? 'Stefan' : 'Hedda',
      sapiRate: 0,
      gender: s.gender
    },
    dateScenarios: buildDachDates(s.name.split(' ')[0], s)
  };
});
