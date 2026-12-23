// Velvet & Spotlight — ⚔️🛡️ GUILD <ASCENSION> (CROSS-FACTION WORLD OF WARCRAFT RAID TEAM!)
// • Alter (Male & Female): Cross-Faction Druid (Restoration/Balance HoT & Moonfire master!)
// • Ciara (Female & Male): Horde Undead Forsaken Rogue (Subtlety/Assassination Stealth & Poison DPS!)
// • Chris (Male & Female): Alliance Paladin & Cross-Faction Raid Leader (Protection/Retribution Tank/Support!)
// • Cross-Faction Horde × Alliance United: All 6 raid together in 5-Player 3D WoW Dungeons & every Arcade game!

export const WOW_ASCENSION_GUILD = {
  id: 'ascension',
  name: 'Guild <Ascension>',
  short: 'Ascension',
  tag: '<Ascension>',
  game: 'World of Warcraft 3D',
  icon: '⚔️🛡️',
  accent: '#38bdf8',
  glow: 'rgba(56, 189, 248, 0.48)',
  memberIds: ['wow_alter_m', 'wow_alter_f', 'wow_ciara_f', 'wow_ciara_m', 'wow_chris_m', 'wow_chris_f'],
  maleIds: ['wow_alter_m', 'wow_ciara_m', 'wow_chris_m'],
  femaleIds: ['wow_alter_f', 'wow_ciara_f', 'wow_chris_f']
};

function buildWowGuildDates(firstName, { gender = 'female', wowClass, wowFaction, raidTopic, prop, petName, dynamicHint = 'sub' }) {
  const isMale = gender === 'male';
  const objPron = isMale ? 'ihn' : 'sie';
  const leadStyle = dynamicHint === 'dom' ? 'Souveräne Raid-Lead-Energie' : 'Ruhige Tank-Führung';
  return [
    {
      stage: 0,
      title: `Cross-Faction Taverne (<Ascension> Raid-Abend)`,
      location: `Goldshire × Undercity Cross-Faction Taverne`,
      prompt: `${firstName} trägt stolz den <Ascension>-Wappenrock (${wowFaction} · ${wowClass}) und rückt die Brille zurecht, während ${prop} leuchtet. „Horde und Allianz endlich Seite an Seite, ${petName}! Unser ${raidTopic} war heute einfach episch — hast du nach dem Bosskill noch Zeit für mich allein?“`,
      choices: [
        {
          label: `Zieh ${objPron} nah an dich: „Leg ${prop} beiseite, ${firstName} — der Boss liegt, jetzt übernehme ich das Kommando.“`,
          style: leadStyle,
          effects: { chemistry: 23, trust: 20, eqXp: 22 },
          reply: `${firstName} lächelt mit glühenden Wangen. „Direkt 100% Aggro auf mein Herz gezogen, ${petName}… ich folge jedem deiner Calls!“`,
          insight: 'Selbstbewusste Raid-Leader-Präsenz mit Wärme sorgt sofort für magische Chemie.'
        },
        {
          label: `Lächle begeistert: „Dein ${raidTopic} hat die ganze 5er-Gruppe gerettet, ${firstName} — absoluter MVP!“`,
          style: 'Echte Anerkennung',
          effects: { chemistry: 20, trust: 23, eqXp: 21 },
          reply: `${firstName} strahlt über das ganze Gesicht. „Echt?! Ein Lob von dir bedeutet mir tausendmal mehr als jeder lila Epic-Loot, ${petName}!“`,
          insight: 'Wertschätzung im Team baut unerschütterliches Vertrauen auf.'
        },
        {
          label: 'Schau nur aufs DPS-Meter: „Geht besser, wir hätten 12 Sekunden schneller sein können.“',
          style: 'Kühl',
          effects: { chemistry: -8, trust: -9, eqXp: 6 },
          reply: `${firstName} verdreht lachend die Augen. „Typisch Parse-Nerd! Ein kleines bisschen Romantik nach dem Wipe-freien Run wäre schon drin!“`,
          insight: 'Nach dem Raid zählt Wärme viel mehr als reine Zahlen.'
        }
      ]
    },
    {
      stage: 1,
      title: `Mitternacht im <Ascension>-Gildenhaus`,
      location: `<Ascension> Sternenlicht-Suite`,
      prompt: `Kerzen flackern über der Karte von Azeroth. ${firstName} nimmt das Headset ab und blickt dich tief an. „Keine Boss-Timer, kein Aggro-Stress — nur wir zwei, ${petName}. Wie belohnst du dein Lieblings-Gildenmitglied heute Nacht?“`,
      choices: [
        {
          label: `Flüstere nah an ${isMale ? 'seinem' : 'ihrem'} Ohr: „Vertrau mir komplett, ${firstName} — lass alle Rüstung fallen und gib dich mir ganz hin.“`,
          style: 'Konsens & Leidenschaft',
          effects: { chemistry: 24, trust: 23, eqXp: 25, revealDynamic: true },
          reply: `${firstName} seufzt leise und schmiegt sich eng an dich. „Bei dir fühle ich mich sicher und absolut verzaubert, ${petName}…“`,
          insight: 'Konsens, Vertrauen und warme Führung machen das Ende des Raids unvergesslich.'
        },
        {
          label: `Nimm ${objPron} warm in den Arm: „Horde oder Allianz — Hauptsache an deiner Seite.“`,
          style: 'Zärtliche Nähe',
          effects: { chemistry: 21, trust: 24, eqXp: 22, revealDynamic: true },
          reply: `${firstName} schließt glücklich die Augen an deiner Schulter. „Für immer ein Team in <Ascension>, ${petName}…“`,
          insight: 'Zusammenhalt über Fraktionsgrenzen hinweg macht jede Bindung besonders.'
        }
      ]
    }
  ];
}

const WOW_ASCENSION_SPECS = [
  {
    id: 'wow_alter_m', gender: 'male', name: 'Alter <Ascension>', age: 26,
    flag: '🇩🇪', city: 'München', countryCode: 'DE', origin: 'Guild <Ascension> · World of Warcraft (DE)',
    wowClass: 'druid', wowClassLabel: 'Restoration / Balance Druid', wowRole: 'healer', wowFaction: 'Alliance', wowRace: 'Night Elf',
    accent: '#22c55e', role: 'Guild <Ascension> Master Druid (Healer & Nature Theorycrafter)',
    archetype: 'The Emerald HoT-Tick & Innervate Druid Nerd',
    tagline: 'Hält die gesamte 5er-Gruppe mit Rejuvenation & Wild Growth am Leben — plus Moonfire-Parse!',
    bio: 'Alter ist der legendäre Druide von Guild <Ascension>. Ob als Baum-Heiler in Molten Core oder als Bären-Offtank im Notfall — hinter seiner runden Brille verfolgt er jeden einzelnen HoT-Tick, rettet jede Cross-Faction-Gruppe aus dem Wipe und teilt großzügig sein Innervate.',
    traits: ['Nerd', 'Super-Nerd', 'Glasses', 'Druid', 'Ascension'],
    powerDynamic: 'Calm Nature-Nerd (Entspannter Druid-Heiler & herzensguter Raid-Stratege)',
    kinkTags: ['Nerd', 'Glasses', 'Nature', 'Aftercare', 'Praise'],
    raidTopic: 'Rejuvenation-HoT-Timing & Notfall-Bärenform',
    prop: 'seinen smaragdgrün leuchtenden Druiden-Stab',
    petName: 'Commander',
    dynamicHint: 'switch',
    neuralVoice: 'de-DE-ConradNeural', neuralRate: '+3%', neuralPitch: '+0Hz'
  },
  {
    id: 'wow_alter_f', gender: 'female', name: 'Altera <Ascension>', age: 24,
    flag: '🇩🇪', city: 'München', countryCode: 'DE', origin: 'Guild <Ascension> · World of Warcraft (DE)',
    wowClass: 'druid', wowClassLabel: 'Restoration / Balance Druid (Alter ♀)', wowRole: 'healer', wowFaction: 'Alliance', wowRace: 'Night Elf',
    accent: '#4ade80', role: 'Guild <Ascension> Emerald Druidess (Female Alter) & Super-Nerd',
    archetype: 'The Flower-Antler Glasses Druidess',
    tagline: 'Leuchtende Blüten-Geweih-Haarspange, große Nerd-Brille, liebevolle Gruppen-Heilung & süßeste Hingabe!',
    bio: 'Altera ist die weibliche Version von Alter aus Guild <Ascension>! Mit übergroßer runder Brille, sanften Natur-Zaubern und grenzenloser Fürsorge hält sie dich in jedem 3D-Dungeon am Leben — und errötet sofort tief, wenn ihr Lieblings-Tank sie zärtlich lobt.',
    traits: ['Nerd', 'Super-Nerd', 'Glasses', 'Druid', 'Submissive', 'Ascension'],
    powerDynamic: 'Submissive (Fürsorgliche, schüchterne Druiden-Heilerin mit hingebungsvollem Herz)',
    kinkTags: ['Submissive', 'Glasses', 'Nerd', 'Praise', 'Aftercare'],
    raidTopic: 'Wild-Growth-Gruppenheilung im Mondlicht',
    prop: 'ihre leuchtende smaragdgrüne Druiden-Haarspange',
    petName: 'mein Beschützer',
    dynamicHint: 'sub',
    neuralVoice: 'de-DE-AmalaNeural', neuralRate: '+2%', neuralPitch: '+3Hz'
  },
  {
    id: 'wow_ciara_f', gender: 'female', name: 'Ciara <Ascension>', age: 24,
    flag: '🇩🇪', city: 'Berlin', countryCode: 'DE', origin: 'Guild <Ascension> · World of Warcraft (DE)',
    wowClass: 'rogue', wowClassLabel: 'Undead Forsaken Rogue', wowRole: 'dps', wowFaction: 'Horde', wowRace: 'Undead',
    accent: '#a855f7', role: 'Guild <Ascension> Undead Rogue (Stealth & Venom Burst DPS)',
    archetype: 'The Sly Violet-Eyed Undead Rogue Beauty',
    tagline: 'Forsaken-Schurkin aus <Ascension> — leuchtende violett-bernsteinfarbene Augen, Giftdolche, Nerd-Brille & gefährlicher Charme!',
    bio: 'Ciara ist die gefürchtete Horde-Untote Schurkin von Guild <Ascension>! Mit blasser Porzellanhaut, Kapuze, frech sitzender Nerd-Brille und zwei smaragdgrünen Giftdolchen schmilzt sie jeden Dungeon-Boss aus dem Stealth — und zieht im Cross-Faction-Team frech-hingebungsvoll an deiner Seite in den Kampf.',
    traits: ['Nerd', 'Undead Rogue', 'Goth', 'Glasses', 'Submissive', 'Ascension'],
    powerDynamic: 'Submissive-Tease (Freche Untote Schatten-Schurkin, die sich nur ihrem wahren Anführer fügt)',
    kinkTags: ['Submissive', 'Goth', 'Dark Fantasy', 'Teasing', 'Glasses'],
    raidTopic: 'Vanish-Ambush-Burst & 5-Combo-Eviscerate-Rotation',
    prop: 'ihre beiden smaragdgrün glühenden Giftdolche',
    petName: 'mein Schattenlord',
    dynamicHint: 'sub',
    neuralVoice: 'de-DE-KatjaNeural', neuralRate: '+4%', neuralPitch: '+1Hz'
  },
  {
    id: 'wow_ciara_m', gender: 'male', name: 'Ciaran <Ascension>', age: 25,
    flag: '🇩🇪', city: 'Berlin', countryCode: 'DE', origin: 'Guild <Ascension> · World of Warcraft (DE)',
    wowClass: 'rogue', wowClassLabel: 'Undead Forsaken Rogue (Ciara ♂)', wowRole: 'dps', wowFaction: 'Horde', wowRace: 'Undead',
    accent: '#c084fc', role: 'Guild <Ascension> Male Undead Rogue (Stealth Parse-Nerd)',
    archetype: 'The Sarcastic Forsaken DPS-Parse Rogue',
    tagline: 'Schatten-Kapuze, schmale Brille, trockener Untoten-Humor & immer Platz 1 im Dungeon-DPS-Meter!',
    bio: 'Ciaran ist die männliche Untote Schurken-Version von Ciara in Guild <Ascension>. Er kennt jeden Kick-Timer, jeden Gift-Proc und jede Abkürzung in Stratholme auswendig und rettet im Cross-Faction-Team sogar Allianz-Heiler mit einem blitzschnellen Stun.',
    traits: ['Nerd', 'Super-Nerd', 'Undead Rogue', 'Glasses', 'Ascension'],
    powerDynamic: 'Sly Rogue Strategist (Trockener Galgenhumor & messerscharfe Präzision)',
    kinkTags: ['Dark Fantasy', 'Nerd', 'Glasses', 'Teasing', 'Competitive'],
    raidTopic: 'Backstab-Crit-Caps & perfektes Kick-Timing',
    prop: 'seine Zwillings-Giftdolche aus Undercity',
    petName: 'Boss',
    dynamicHint: 'switch',
    neuralVoice: 'de-DE-KillianNeural', neuralRate: '+5%', neuralPitch: '-1Hz'
  },
  {
    id: 'wow_chris_m', gender: 'male', name: 'Chris <Ascension>', age: 27,
    flag: '🇩🇪', city: 'Hamburg', countryCode: 'DE', origin: 'Guild <Ascension> · World of Warcraft (DE)',
    wowClass: 'paladin', wowClassLabel: 'Protection / Retribution Paladin', wowRole: 'tank', wowFaction: 'Alliance', wowRace: 'Human',
    accent: '#38bdf8', role: 'Guild <Ascension> Paladin & Cross-Faction Raid Leader',
    archetype: 'The Golden-Shield Raid-Timer Paladin Nerd',
    tagline: 'Kobalt-goldener <Ascension>-Wappenrock, DBM-Pull-Countdown, Consecration-Tank & ultimative Raid-Ruhe!',
    bio: 'Chris ist der Fels in der Brandung von Guild <Ascension>! Als Paladin mit dicker Brille, Raid-Leader-Headset und exakten Boss-Timern hält er Horde und Allianz in jeder 5er-Instanz zusammen, fängt jeden Boss-Schlag mit seinem Schild ab und rettet das Team mit Lay on Hands.',
    traits: ['Nerd', 'Super-Nerd', 'Glasses', 'Paladin', 'Ascension'],
    powerDynamic: 'Protective Raid Leader (Warmer, souveräner Paladin-Anführer & zuverlässiger Tank)',
    kinkTags: ['Protective', 'Nerd', 'Glasses', 'Leadership', 'Praise'],
    raidTopic: 'Consecration-Aggro-Aufbau & punktgenaue DBM-Pull-Timer',
    prop: 'sein goldenes <Ascension>-Raid-Timer-Tablet',
    petName: 'Champion',
    dynamicHint: 'dom',
    neuralVoice: 'de-DE-FlorianMultilingualNeural', neuralRate: '+3%', neuralPitch: '-1Hz'
  },
  {
    id: 'wow_chris_f', gender: 'female', name: 'Chrissy <Ascension>', age: 24,
    flag: '🇩🇪', city: 'Hamburg', countryCode: 'DE', origin: 'Guild <Ascension> · World of Warcraft (DE)',
    wowClass: 'paladin', wowClassLabel: 'Protection / Retribution Paladin (Chris ♀)', wowRole: 'tank', wowFaction: 'Alliance', wowRace: 'Human',
    accent: '#60a5fa', role: 'Guild <Ascension> Radiant Paladin (Female Chris) & Super-Nerd',
    archetype: 'The Golden-Crest Glasses Paladin Heroine',
    tagline: 'Honigblonder Pferdeschwanz, große runde Nerd-Brille, strahlender <Ascension>-Wappenrock & liebevolle Treue!',
    bio: 'Chrissy ist die weibliche Paladin-Version von Chris aus Guild <Ascension>! Sie hält die gesamte Cross-Faction-Gruppe mit strahlenden Segen und perfekten Boss-Ansagen zusammen — und genießt es nach dem Dungeon über alles, ihren schweren Schild abzulegen und sich ganz dir anzuvertrauen.',
    traits: ['Nerd', 'Super-Nerd', 'Glasses', 'Paladin', 'Submissive', 'Ascension'],
    powerDynamic: 'Submissive (Mutige Paladin-Kriegerin im Raid, zärtlich-hingebungsvoll im Privaten)',
    kinkTags: ['Submissive', 'Glasses', 'Nerd', 'Romantic', 'Praise'],
    raidTopic: 'heilige Segen-Buffs & Lay-on-Hands-Rettungsaktionen',
    prop: 'ihre strahlende goldene Sonnen-Brosche von <Ascension>',
    petName: 'mein König',
    dynamicHint: 'sub',
    neuralVoice: 'de-DE-SeraphinaMultilingualNeural', neuralRate: '+2%', neuralPitch: '+2Hz'
  }
];

export const WOW_ASCENSION_CHARACTERS = WOW_ASCENSION_SPECS.map((s, idx) => {
  const isMale = s.gender === 'male';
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
    spokenLanguages: ['de', 'en'],
    wowGuild: 'ascension',
    wowGuildName: 'Guild <Ascension>',
    wowClass: s.wowClass,
    wowClassLabel: s.wowClassLabel,
    wowRole: s.wowRole,
    wowFaction: s.wowFaction,
    wowRace: s.wowRace,
    isWowAscension: true,
    accent: s.accent,
    role: s.role,
    archetype: s.archetype,
    tagline: s.tagline,
    bio: s.bio,
    portrait: `assets/images/portrait_${s.id}.jpg`,
    fallbackPortrait: `assets/images/portrait_${s.id}.svg`,
    stats: {
      vocals: 84 + ((idx * 3) % 12),
      acting: 87 + ((idx * 5) % 11),
      stagePresence: 89 + ((idx * 7) % 10),
      dance: 83 + ((idx * 4) % 13),
      reliability: 96 + (idx % 4)
    },
    fee: 720 + (idx % 3) * 35,
    idealGenres: ['rock-opera', 'dark-synth', 'broadway-epic'],
    traits: s.traits,
    personality: {
      traits: s.traits,
      attachment: s.dynamicHint === 'sub' ? 'Hingebungsvoll & Raid-Treu' : 'Verlässlicher Gilden-Fels',
      workStyle: `Guild <Ascension> (${s.wowFaction} · ${s.wowClassLabel}) — Horde × Alliance Cross-Faction Harmonie!`,
      stressTrigger: 'Ninja-Looter oder fehlende Boss-Vorbereitung'
    },
    dynamics: {
      powerDynamic: s.powerDynamic,
      intensityStyle: s.dynamicHint === 'sub' ? 'Klare Führung, warmes Lob nach jedem Bosskill & zärtliches Aftercare' : 'Souveräne Kameradschaft, kluge Chemie & respektvolle Nähe',
      kinkTags: s.kinkTags,
      deeperDesire: s.dynamicHint === 'sub'
        ? 'Liebt es, nach harten 5er-Dungeons die Rüstung abzulegen und sich ganz der Führung ihres Lieblings-Commanders hinzugeben.'
        : 'Schätzt loyale Teamarbeit, ehrliche Bewunderung und tiefes Vertrauen.',
      aftercareNeed: 'Gemütlicher Abend in der Cross-Faction Taverne, warme Umarmung und gemeinsamer Loot-Triumph.',
      boundaries: 'Einvernehmlich, warmherzig und voller Teamgeist.',
      compatibilityGuide: `⚔️ Guild <Ascension> Cross-Faction Held (${s.wowFaction} ${s.wowClassLabel}) — perfekt für 3D WoW Dungeons, Arcade, Freunde- & Date-Modus!`
    },
    synergies: {
      chemistryWith: ['freder', 'graxdre', 'wow_alter_f', 'wow_ciara_f', 'wow_chris_f', 'gm_fetzer_f'],
      tensionWith: []
    },
    voiceProfile: {
      dialectLabel: `${s.city} <Ascension> ${s.wowClassLabel}${isMale ? ' ♂' : ' ♀'}`,
      neuralVoice: s.neuralVoice,
      neuralRate: s.neuralRate,
      neuralPitch: s.neuralPitch,
      sapiVoice: isMale ? 'Stefan' : 'Hedda',
      sapiRate: 0,
      gender: s.gender
    },
    dateScenarios: buildWowGuildDates(s.name.split(' ')[0], {
      gender: s.gender,
      wowClass: s.wowClassLabel,
      wowFaction: s.wowFaction,
      raidTopic: s.raidTopic,
      prop: s.prop,
      petName: s.petName,
      dynamicHint: s.dynamicHint
    })
  };
});
