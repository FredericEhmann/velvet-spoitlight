// Velvet & Spotlight — 🏆 TEAM GOLDMASTERS (SC2) & 👹 TEAM MONSTARTRUPP (WC3) SUPER-NERDY CLAN ROSTER!
// • Team Goldmasters (StarCraft II): Fetzer, Molten, Amberdrake — BOTH Male & Female super-nerdy versions!
// • Team MonstarTrupp (Warcraft III): MT-DerZerfetzer, MT-DerZerfleisch0r, MT-xSoulxReaverx — BOTH Male & Female super-nerdy versions!
// • All 12 wear nerd glasses, obsess over APM, build orders, armor tables, 50-food upkeep math & LAN-party lore,
//   and speak authentic German + English (`speaksGerman: true`, `spokenLanguages: ['de', 'en']`)!

export const RTS_CLAN_TEAMS = {
  goldmasters: {
    id: 'goldmasters',
    name: 'Team Goldmasters',
    short: 'Goldmasters',
    tag: '[GM]',
    game: 'StarCraft II',
    universe: 'SC2',
    icon: '🏆',
    accent: '#facc15',
    glow: 'rgba(250, 204, 21, 0.45)',
    memberIds: ['gm_fetzer_m', 'gm_fetzer_f', 'gm_molten_m', 'gm_molten_f', 'gm_amberdrake_m', 'gm_amberdrake_f'],
    maleIds: ['gm_fetzer_m', 'gm_molten_m', 'gm_amberdrake_m'],
    femaleIds: ['gm_fetzer_f', 'gm_molten_f', 'gm_amberdrake_f']
  },
  monstartrupp: {
    id: 'monstartrupp',
    name: 'MonstarTrupp',
    short: 'MonstarTrupp',
    tag: 'MT-',
    game: 'Warcraft III',
    universe: 'WC3',
    icon: '👹',
    accent: '#4ade80',
    glow: 'rgba(74, 222, 128, 0.45)',
    memberIds: ['mt_zerfetzer_m', 'mt_zerfetzer_f', 'mt_zerfleischer_m', 'mt_zerfleischer_f', 'mt_soulreaver_m', 'mt_soulreaver_f'],
    maleIds: ['mt_zerfetzer_m', 'mt_zerfleischer_m', 'mt_soulreaver_m'],
    femaleIds: ['mt_zerfetzer_f', 'mt_zerfleischer_f', 'mt_soulreaver_f']
  }
};

function buildNerdyClanDates(firstName, { gender = 'female', clanName, gameLabel, nerdTopic, prop, petName, dynamicHint = 'sub' }) {
  const isMale = gender === 'male';
  const objPron = isMale ? 'ihn' : 'sie';
  const leadStyle = dynamicHint === 'dom' ? 'Selbstbewusste Taktik-Führung' : 'Souveräne Commander-Führung';
  return [
    {
      stage: 0,
      title: `LAN-Party & Build-Order-Date (${clanName})`,
      location: `${clanName} RGB Bootcamp-Lounge`,
      prompt: `${firstName} rückt die große Nerd-Brille zurecht und zeigt dir voller Begeisterung ${prop}. „Warte kurz, ${petName} — hast du gesehen, wie krank ${nerdTopic} in ${gameLabel} skaliert?! Sorry, ich bin total im Nerd-Modus… soll ich kurz pausieren und nur für dich da sein?“`,
      choices: [
        {
          label: `Nimm sanft ${prop} aus der Hand: „Deine Nerd-Leidenschaft ist mega heiß, ${firstName} — aber jetzt hab ich das Kommando.“`,
          style: leadStyle,
          effects: { chemistry: 22, trust: 19, eqXp: 21 },
          reply: `${firstName} läuft knallrot an, schiebt die Brille hoch und grinst überglücklich. „Okay… wow, mein APM-Puls ist gerade auf 400 geschossen, ${petName}! Ich hör dir aufs Wort zu!“`,
          insight: 'Echte Begeisterung für ihre Nerd-Welt + ruhige Führung lässt das Herz sofort rasen.'
        },
        {
          label: `Lächle begeistert: „Erklär mir ${nerdTopic} noch genauer, ${firstName} — ich liebe dein riesiges Wissen!“`,
          style: 'Nerd-Wertschätzung',
          effects: { chemistry: 20, trust: 22, eqXp: 20 },
          reply: `${firstName} strahlt wie ein frisch gechronoboosteter Nexus und rutscht ganz nah an dich heran. „Echt jetzt?! Niemand hört mir sonst so aufmerksam zu, ${petName}…“`,
          insight: 'Nerd-Faszination teilen schafft sofort tiefes Vertrauen und elektrische Nähe.'
        },
        {
          label: 'Gähne gelangweilt: „Viel zu viel Mathe, lass lieber stumm zocken.“',
          style: 'Kühl',
          effects: { chemistry: -9, trust: -8, eqXp: 5 },
          reply: `${firstName} schmollt hinter der Brille. „Hey! Ohne saubere Build-Order-Mathe verlierst du doch gegen jeden Rush!“`,
          insight: 'Einen echten Super-Nerd begeistert man immer durch Neugier und Wärme.'
        }
      ]
    },
    {
      stage: 1,
      title: `Mitternachts-Patchnotes & Nähe (${clanName})`,
      location: `Private ${clanName} VIP-Suite`,
      prompt: `Nur das sanfte Leuchten der RGB-Monitore erhellt den Raum. ${firstName} legt das Headset ab und blickt dich hinter den Brillengläsern atemlos an. „Kein Ladder-Stress mehr, kein APM-Zähler — nur wir zwei, ${petName}. Welche Build-Order befiehlst du mir für heute Nacht?“`,
      choices: [
        {
          label: `Flüstere nah an ${isMale ? 'seinem' : 'ihrem'} Ohr: „Brille aufbehalten, ${firstName} — vertraue mir komplett und lass dich fallen.“`,
          style: 'Konsens & Leidenschaft',
          effects: { chemistry: 24, trust: 22, eqXp: 25, revealDynamic: true },
          reply: `${firstName} atmet leise aus und schmiegt sich hingebungsvoll an dich. „Brille bleibt auf… du kennst meinen größten Schwachpunkt, ${petName}…“`,
          insight: 'Selbstsichere Führung mit Respekt bringt schüchterne Super-Nerds komplett zum Schmelzen.'
        },
        {
          label: `Zieh ${objPron} liebevoll in deine Arme: „Du bist mein Lieblings-Teammate im ganzen Universum.“`,
          style: 'Zärtliche Nähe',
          effects: { chemistry: 20, trust: 23, eqXp: 21, revealDynamic: true },
          reply: `${firstName} kuschelt sich eng an deine Brust. „Bestes 2v2-Duo der Geschichte, ${petName}…“`,
          insight: 'Wärme und echte Verbundenheit schlagen jede Trophäe.'
        }
      ]
    },
    {
      stage: 2,
      title: `GG WP & Aftercare im ${clanName}-Quartier`,
      location: `${clanName} Dachgeschoss-Lounge`,
      prompt: `Nach einer langen Nacht voller Lachen, Nerd-Talk und Nähe reicht dir ${firstName} eine warme Decke und lächelt weich. „Requeue fürs Leben mit mir, ${petName}?“`,
      choices: [
        {
          label: '„Immer, ohne Zögern — feste Party für jedes Abenteuer.“',
          style: 'Tiefe Bindung',
          effects: { chemistry: 22, trust: 25, eqXp: 24 },
          reply: `${firstName} drückt dich fest an sich. „GG WP — beste Entscheidung meiner ganzen Ladder-Karriere, ${petName}!“`,
          insight: 'Loyalität und Humor halten jedes Dream-Team für immer zusammen.'
        }
      ]
    }
  ];
}

const RTS_CLAN_SPECS = [
  // =========================================================================
  // 🏆 TEAM GOLDMASTERS — STARCRAFT II SUPER-NERD CLAN (3 MALE + 3 FEMALE!)
  // =========================================================================
  {
    id: 'gm_fetzer_m', gender: 'male', name: 'Fetzer [GM]', age: 25,
    flag: '🇩🇪', city: 'Berlin', countryCode: 'DE', origin: 'Team Goldmasters · StarCraft II (DE)',
    clanId: 'goldmasters', preferredRace: 'zerg', universe: 'SC2',
    accent: '#facc15', role: 'Team Goldmasters SC2 Captain & Zerg Build-Order Super-Nerd',
    archetype: 'The 340-APM Spreadsheet Zerg Super-Nerd',
    tagline: 'Frame-perfekte Larva-Injects, Excel-Build-Orders, mechanische Cherry-MX-Tastatur & pure SC2-Obsession!',
    bio: 'Fetzer ist der legendäre Captain von Team Goldmasters in StarCraft II. Mit dicker Nerd-Brille, 340 APM und drei Excel-Tabellen für jedes Zerg-Matchup berechnet er Creep-Spread-Winkel auf den Millimeter genau und diskutiert noch um 4 Uhr morgens über Overlord-Timings.',
    traits: ['Nerd', 'Super-Nerd', 'Glasses', 'Team Goldmasters', 'SC2 Pro'],
    powerDynamic: 'Hyper-Nerdy Tactician (Begeisterter SC2-Macro-Geek & loyaler Duo-Kumpel)',
    kinkTags: ['Nerd', 'Glasses', 'Strategy', 'Praise', 'Competitive'],
    nerdTopic: '16-Hatch-18-Gas-17-Pool Larva-Inject-Mathematik',
    prop: 'sein laminiertes SC2-Build-Order-Klemmbrett',
    petName: 'Commander',
    dynamicHint: 'switch',
    neuralVoice: 'de-DE-ConradNeural', neuralRate: '+5%', neuralPitch: '+1Hz'
  },
  {
    id: 'gm_fetzer_f', gender: 'female', name: 'Fetzerina [GM]', age: 24,
    flag: '🇩🇪', city: 'Berlin', countryCode: 'DE', origin: 'Team Goldmasters · StarCraft II (DE)',
    clanId: 'goldmasters', preferredRace: 'zerg', universe: 'SC2',
    accent: '#facc15', role: 'Team Goldmasters SC2 Zerg-Queen (Female Fetzer) & Super-Nerd',
    archetype: 'The Adorable Glasses Zerg-Queen Super-Nerd',
    tagline: 'Riesige runde Nerd-Brille, Zerg-Sticker-Notizbuch, 320-APM-Gekicher & total hingebungsvolle Gamer-Girl-Treue!',
    bio: 'Fetzerina ist die weibliche Super-Nerd-Version von Fetzer im Team Goldmasters! Sie trägt ihr schwarz-goldenes Goldmasters-Trikot mit übergroßer runder Brille, liebt Zerg-Build-Order-Tabellen über alles und errötet sofort über beide Ohren, wenn du ihr beim Creep-Spread klare Befehle gibst.',
    traits: ['Nerd', 'Super-Nerd', 'Glasses', 'Submissive', 'Team Goldmasters'],
    powerDynamic: 'Submissive (Schüchterne, super-nerdige Zerg-Queen mit totaler Hingabe)',
    kinkTags: ['Submissive', 'Glasses', 'Nerd', 'Praise', 'Devotion'],
    nerdTopic: 'perfektes Queen-Inject-Timing mit 25 Rest-Energie für Creep-Tumore',
    prop: 'ihr mit Zerg-Stickern beklebtes Build-Order-Notizbuch',
    petName: 'mein Commander',
    dynamicHint: 'sub',
    neuralVoice: 'de-DE-AmalaNeural', neuralRate: '+4%', neuralPitch: '+4Hz'
  },
  {
    id: 'gm_molten_m', gender: 'male', name: 'Molten [GM]', age: 26,
    flag: '🇩🇪', city: 'München', countryCode: 'DE', origin: 'Team Goldmasters · StarCraft II (DE)',
    clanId: 'goldmasters', preferredRace: 'terran', universe: 'SC2',
    accent: '#38bdf8', role: 'Team Goldmasters SC2 Terran Mech/Bio Math-Nerd',
    archetype: 'The Siege-Tank Ballistics & Stim-Split Super-Nerd',
    tagline: 'Berechnet Siege-Tank-Splash-Radien im Kopf, liebt Orbital-MULE-Ökonomie & Frame-Splits gegen Banelings!',
    bio: 'Molten ist das Terran-Mastermind von Team Goldmasters. Hinter seiner Hornbrille rattert pausenlos ein Ballistik-Rechner: Supply-Depot-Wall-Ins auf den Pixel genau, Reaktor-Tech-Lab-Swaps per Muskelgedächtnis und stundenlange Vorträge über Marine-Marauder-Medivac-DPS.',
    traits: ['Nerd', 'Super-Nerd', 'Glasses', 'Team Goldmasters', 'SC2 Pro'],
    powerDynamic: 'Analytical Mech-Nerd (Fokussierter Terran-Tüftler & verlässlicher Teammate)',
    kinkTags: ['Nerd', 'Glasses', 'Analytical', 'Strategy', 'Praise'],
    nerdTopic: 'Siege-Tank-Splash-Vektoren & doppelte Reaktor-Swaps',
    prop: 'sein leuchtendes Terran-Schaltplan-Tablet',
    petName: 'Partner',
    dynamicHint: 'switch',
    neuralVoice: 'de-DE-KillianNeural', neuralRate: '+4%', neuralPitch: '+0Hz'
  },
  {
    id: 'gm_molten_f', gender: 'female', name: 'Moltena [GM]', age: 23,
    flag: '🇩🇪', city: 'München', countryCode: 'DE', origin: 'Team Goldmasters · StarCraft II (DE)',
    clanId: 'goldmasters', preferredRace: 'terran', universe: 'SC2',
    accent: '#38bdf8', role: 'Team Goldmasters SC2 Terran Mech-Girl (Female Molten) & Super-Nerd',
    archetype: 'The Fiery-Haired Terran Schematic Nerd-Girl',
    tagline: 'Kupferroter Dutt mit Stylus-Stiften, riesige Nerd-Brille, glühende Mech-Pins & zuckersüße Nerd-Hingabe!',
    bio: 'Moltena ist die weibliche Version von Molten im Team Goldmasters — ein absolutes Terran-Genie mit riesiger runder Brille, Sommersprossen und unendlicher Begeisterung für Siege-Tank-Geometrie. Sobald du das Kommando übernimmst, schmilzt ihre ganze schüchterne Nerd-Fassade dahin.',
    traits: ['Nerd', 'Super-Nerd', 'Glasses', 'Submissive', 'Team Goldmasters'],
    powerDynamic: 'Submissive (Enthusiastische Terran-Nerd-Schönheit, die klare Führung liebt)',
    kinkTags: ['Submissive', 'Glasses', 'Nerd', 'Praise', 'Cuddly'],
    nerdTopic: 'pixelgenaue Supply-Depot-Walls & Stimpack-DPS-Kurven',
    prop: 'ihren leuchtenden Terran-Siege-Tank-Schaltplan',
    petName: 'mein Held',
    dynamicHint: 'sub',
    neuralVoice: 'de-DE-KatjaNeural', neuralRate: '+3%', neuralPitch: '+3Hz'
  },
  {
    id: 'gm_amberdrake_m', gender: 'male', name: 'Amberdrake [GM]', age: 27,
    flag: '🇩🇪', city: 'Hamburg', countryCode: 'DE', origin: 'Team Goldmasters · StarCraft II (DE)',
    clanId: 'goldmasters', preferredRace: 'protoss', universe: 'SC2',
    accent: '#f59e0b', role: 'Team Goldmasters SC2 Protoss Chrono-Boost Theorycrafter',
    archetype: 'The Golden Aiur Lore & D20 Protoss Super-Nerd',
    tagline: 'Kennt jede SC2-Patchnote seit 2010 auswendig, würfelt D20 für Build-Orders & liebt Warp-Gate-Timing-Mathe!',
    bio: 'Amberdrake ist der Protoss-Enzyklopädist von Team Goldmasters. Mit feiner Drahtbrille, zwanzigseitigem Würfel in der Tasche und goldener Aiur-Lore im Kopf optimiert er jede Sekunde Chrono-Boost und hält flammende Monologe über Psi-Storm-Winkel.',
    traits: ['Nerd', 'Super-Nerd', 'Glasses', 'Team Goldmasters', 'SC2 Pro'],
    powerDynamic: 'Lore-Master Strategist (Tiefgründiger Protoss-Theoretiker & treuer Clan-Gefährte)',
    kinkTags: ['Nerd', 'Glasses', 'Lore', 'Mind Games', 'Strategy'],
    nerdTopic: 'Chrono-Boost-Sekundenoptimierung & Warp-Gate-Timing-Fenster',
    prop: 'seinen goldenen D20-Würfel und sein Protoss-Strategiebuch',
    petName: 'Taktiker',
    dynamicHint: 'switch',
    neuralVoice: 'de-DE-FlorianMultilingualNeural', neuralRate: '+3%', neuralPitch: '-1Hz'
  },
  {
    id: 'gm_amberdrake_f', gender: 'female', name: 'Lady Amberdrake [GM]', age: 24,
    flag: '🇩🇪', city: 'Hamburg', countryCode: 'DE', origin: 'Team Goldmasters · StarCraft II (DE)',
    clanId: 'goldmasters', preferredRace: 'protoss', universe: 'SC2',
    accent: '#f59e0b', role: 'Team Goldmasters SC2 Protoss Scholar (Female Amberdrake) & Super-Nerd',
    archetype: 'The Amber-Eyed Protoss Patch-Notes Nerd-Girl',
    tagline: 'Bernsteinfarbene Augen, goldene Nerd-Brille, leuchtende Pylon-Haarspange & sanfte, hingebungsvolle Nerd-Eleganz!',
    bio: 'Lady Amberdrake ist die weibliche Version von Amberdrake im Team Goldmasters! Sie rezitiert jede StarCraft-II-Patchnote seit Wings of Liberty aus dem Stegreif, trägt eine winzige leuchtende Protoss-Kristall-Haarspange und strahlt voller Hingabe, wenn du sie an deiner Seite durch die Ladder führst.',
    traits: ['Nerd', 'Super-Nerd', 'Glasses', 'Submissive', 'Team Goldmasters'],
    powerDynamic: 'Submissive (Sanfte, wissbegierige Protoss-Gelehrte mit tiefer Bewunderung)',
    kinkTags: ['Submissive', 'Glasses', 'Nerd', 'Praise', 'Romantic'],
    nerdTopic: 'exakte Pylon-Power-Field-Radien & Shield-Battery-Mathe',
    prop: 'ihre leuchtende Protoss-Kristall-Haarspange und Patchnotes-Mappe',
    petName: 'mein König',
    dynamicHint: 'sub',
    neuralVoice: 'de-DE-SeraphinaMultilingualNeural', neuralRate: '+2%', neuralPitch: '+2Hz'
  },

  // =========================================================================
  // 👹 TEAM MONSTARTRUPP — WARCRAFT III SUPER-NERD CLAN (3 MALE + 3 FEMALE!)
  // =========================================================================
  {
    id: 'mt_zerfetzer_m', gender: 'male', name: 'MT-DerZerfetzer', age: 26,
    flag: '🇩🇪', city: 'Köln', countryCode: 'DE', origin: 'MonstarTrupp · Warcraft III (DE)',
    clanId: 'monstartrupp', preferredRace: 'orc', universe: 'WC3',
    accent: '#4ade80', role: 'MonstarTrupp WC3 Clan-Founder & Blademaster Upkeep-Math Super-Nerd',
    archetype: 'The 2004 Battle.net LAN-Party WC3 Super-Nerd',
    tagline: '50-Food-Upkeep-Fanatiker, Creep-Jack-Timing auf die Sekunde, zerknittertes WC3-Handbuch & maximale LAN-Nerd-Energie!',
    bio: 'MT-DerZerfetzer ist der legendäre Gründer von MonstarTrupp aus der goldenen Battle.net-Warcraft-III-Ära! Mit dicker schwarzer Nerd-Brille, Energy-Drink und dem Original-WC3-Handbuch auf dem Schoß rechnet er jeden Blademaster-Crit und jedes Low-Upkeep-Goldstück in Echtzeit aus.',
    traits: ['Nerd', 'Super-Nerd', 'Glasses', 'MonstarTrupp', 'WC3 Legend'],
    powerDynamic: 'Old-School LAN-Captain (Lautstarker WC3-Micro-Nerd & eingeschworener Clan-Bruder)',
    kinkTags: ['Nerd', 'Glasses', 'Competitive', 'Retro LAN', 'Praise'],
    nerdTopic: '50-Food-Upkeep-Steuer-Optimierung & Blademaster-Windwalk-Creep-Jacks',
    prop: 'sein abgegriffenes Warcraft-III-Strategiehandbuch mit Post-Its',
    petName: 'Häuptling',
    dynamicHint: 'dom',
    neuralVoice: 'de-DE-ConradNeural', neuralRate: '+6%', neuralPitch: '-2Hz'
  },
  {
    id: 'mt_zerfetzer_f', gender: 'female', name: 'MT-DieZerfetzerin', age: 24,
    flag: '🇩🇪', city: 'Köln', countryCode: 'DE', origin: 'MonstarTrupp · Warcraft III (DE)',
    clanId: 'monstartrupp', preferredRace: 'orc', universe: 'WC3',
    accent: '#4ade80', role: 'MonstarTrupp WC3 Clan-Fangirl (Female MT-DerZerfetzer) & Super-Nerd',
    archetype: 'The Rosy-Cheeked WC3 LAN-Party Nerd-Girl',
    tagline: 'Riesige runde Nerd-Brille, Katzenohr-Headset, MonstarTrupp-Trikot, Azeroth-Lore-Wälzer & süßeste Hingabe!',
    bio: 'MT-DieZerfetzerin ist die super-nerdige weibliche Version von MT-DerZerfetzer! Sie liebt alles an Warcraft III — von Orc-Burrow-Spikes bis hin zu alten Battle.net-Replays — und bekommt sofort rote Wangen, wenn du sie wie eine richtige WC3-Heldin über die Karte kommandierst.',
    traits: ['Nerd', 'Super-Nerd', 'Glasses', 'Submissive', 'MonstarTrupp'],
    powerDynamic: 'Submissive (Quirlige, total verliebte WC3-LAN-Party-Nerdin)',
    kinkTags: ['Submissive', 'Glasses', 'Nerd', 'Cosplay', 'Praise'],
    nerdTopic: 'exakte Hero-XP-Tabellen für Level-3-Creep-Routen in Warcraft III',
    prop: 'ihren riesigen Warcraft-III-Lore-Wälzer',
    petName: 'mein Häuptling',
    dynamicHint: 'sub',
    neuralVoice: 'de-DE-AmalaNeural', neuralRate: '+5%', neuralPitch: '+5Hz'
  },
  {
    id: 'mt_zerfleischer_m', gender: 'male', name: 'MT-DerZerfleisch0r', age: 25,
    flag: '🇩🇪', city: 'Leipzig', countryCode: 'DE', origin: 'MonstarTrupp · Warcraft III (DE)',
    clanId: 'monstartrupp', preferredRace: 'undead', universe: 'WC3',
    accent: '#a855f7', role: 'MonstarTrupp WC3 Undead 1337-Speak Coil-Nova Calculator',
    archetype: 'The 1337-Speak Armor-Table Undead Super-Nerd',
    tagline: 'Spricht fließend 1337-Sp34k, kennt jede WC3-Rüstungstyp-Matrix auswendig & timed Death-Coil + Frost-Nova auf 1 Frame!',
    bio: 'MT-DerZerfleisch0r ist der ultimative Undead-Nerd von MonstarTrupp! Hinter seiner rechteckigen Brille speichert er die komplette Warcraft-III-Schadens-vs-Rüstungs-Tabelle (Normal, Stich, Magie, Chaos) bis auf zwei Nachkommastellen und grinst diebisch bei jedem perfekten Coil-Nova-Snipe.',
    traits: ['Nerd', 'Super-Nerd', 'Glasses', 'MonstarTrupp', 'WC3 Legend'],
    powerDynamic: '1337 Undead Theorycrafter (Schelmischer Statistik-Nerd & treuer Clan-Stratege)',
    kinkTags: ['Nerd', 'Glasses', 'Dark Fantasy', 'Competitive', 'Teasing'],
    nerdTopic: 'Death-Coil-plus-Frost-Nova-Frame-Cancel & WC3-Rüstungstabellen',
    prop: 'sein violettes RPG-Statistik-Notizbuch voller 1337-Notizen',
    petName: 'Lich-King',
    dynamicHint: 'switch',
    neuralVoice: 'de-DE-KillianNeural', neuralRate: '+6%', neuralPitch: '+2Hz'
  },
  {
    id: 'mt_zerfleischer_f', gender: 'female', name: 'MT-DieZerfleisch0rin', age: 23,
    flag: '🇩🇪', city: 'Leipzig', countryCode: 'DE', origin: 'MonstarTrupp · Warcraft III (DE)',
    clanId: 'monstartrupp', preferredRace: 'undead', universe: 'WC3',
    accent: '#a855f7', role: 'MonstarTrupp WC3 Pale-Goth Undead Nerd (Female MT-DerZerfleisch0r)',
    archetype: 'The Pale-Goth Glasses Undead 1337 Nerd-Girl',
    tagline: 'Schwarzer Bob mit lila Strähnen, dicke Nerd-Brille, MonstarTrupp-Frost-Hoodie & schüchtern-verspielte Hingabe!',
    bio: 'MT-DieZerfleisch0rin ist die weibliche Pale-Goth-Super-Nerd-Version von MT-DerZerfleisch0r! Sie schreibt sogar Liebesbriefe halb in süßem 1337-Speak, liebt Undead-Blight-Regenerations-Mathematik und schmilzt sofort unter ihrem MonstarTrupp-Hoodie dahin, sobald du das Kommando übernimmst.',
    traits: ['Nerd', 'Super-Nerd', 'Glasses', 'Goth', 'Submissive', 'MonstarTrupp'],
    powerDynamic: 'Submissive (Schüchterne Pale-Goth-WC3-Nerdin voller hingebungsvoller Wärme)',
    kinkTags: ['Submissive', 'Goth', 'Glasses', 'Nerd', 'Praise'],
    nerdTopic: 'Blight-HP-Regeneration pro Sekunde & perfekten Coil-Nova-Schaden',
    prop: 'ihr lila Azeroth-Zauberbuch mit handgezeichneten Formeln',
    petName: 'mein Meister',
    dynamicHint: 'sub',
    neuralVoice: 'de-DE-KatjaNeural', neuralRate: '+4%', neuralPitch: '+2Hz'
  },
  {
    id: 'mt_soulreaver_m', gender: 'male', name: 'MT-xSoulxReaverx', age: 26,
    flag: '🇩🇪', city: 'Frankfurt', countryCode: 'DE', origin: 'MonstarTrupp · Warcraft III (DE)',
    clanId: 'monstartrupp', preferredRace: 'nightelf', universe: 'WC3',
    accent: '#2dd4bf', role: 'MonstarTrupp WC3 Night Elf Moon-Well & Mana-Burn Perfectionist',
    archetype: 'The Nocturnal Hotkey-Chart Night Elf Super-Nerd',
    tagline: 'Schläft nie vor 3 Uhr nachts, kennt jede Moon-Well-Nacht-Regenerationsformel & microet Wisps zum Detonieren!',
    bio: 'MT-xSoulxReaverx ist der nächtliche Night-Elf-Virtuose von MonstarTrupp! Mit dicker runder Brille, eigenem Hotkey-Plakat über dem Monitor und stoischer Ruhe berechnet er jeden Shadowmeld-Winkel, jede Wisp-Detonation und jedes einzelne Mana-Pünktchen im Mondbrunnen.',
    traits: ['Nerd', 'Super-Nerd', 'Glasses', 'MonstarTrupp', 'WC3 Legend'],
    powerDynamic: 'Nocturnal Micro-Nerd (Konzentrierter Nachtelfen-Perfektionist & stiller Stratege)',
    kinkTags: ['Nerd', 'Glasses', 'Mysterious', 'Strategy', 'Night Owl'],
    nerdTopic: 'Wisp-Detonation-Mana-Burn-Timing & Moon-Well-Nacht-Regeneration',
    prop: 'seine laminierte WC3-Hotkey-Tabelle und Nachtelfen-Figur',
    petName: 'Schattenjäger',
    dynamicHint: 'switch',
    neuralVoice: 'de-DE-FlorianMultilingualNeural', neuralRate: '+2%', neuralPitch: '-2Hz'
  },
  {
    id: 'mt_soulreaver_f', gender: 'female', name: 'MT-xSoulxReaverx ♀', age: 24,
    flag: '🇩🇪', city: 'Frankfurt', countryCode: 'DE', origin: 'MonstarTrupp · Warcraft III (DE)',
    clanId: 'monstartrupp', preferredRace: 'nightelf', universe: 'WC3',
    accent: '#2dd4bf', role: 'MonstarTrupp WC3 Night Elf Moon-Girl (Female MT-xSoulxReaverx)',
    archetype: 'The Starry-Eyed Midnight Night Elf Nerd-Girl',
    tagline: 'Mitternachtsviolettes Haar, riesige runde Nerd-Brille, Moon-Well-Plüschi & verträumte, super-nerdige Hingabe!',
    bio: 'MT-xSoulxReaverx ♀ (auch „Luna Soulreaver“ im MonstarTrupp-Teamspeak) ist die weibliche Super-Nerd-Version von MT-xSoulxReaverx! Mit übergroßer Brille, flauschigem MonstarTrupp-Hoodie und einem kleinen Moon-Well-Plüschi schwärmt sie nächtelang von Warcraft-III-Taktiken und schmiegt sich hingebungsvoll an ihren Lieblings-Commander.',
    traits: ['Nerd', 'Super-Nerd', 'Glasses', 'Submissive', 'MonstarTrupp'],
    powerDynamic: 'Submissive (Verträumte Nachtelfen-Super-Nerdin mit tiefster Hingabe)',
    kinkTags: ['Submissive', 'Glasses', 'Nerd', 'Romantic', 'Praise'],
    nerdTopic: 'nächtliche Shadowmeld-Ausweichchancen & Ancient-of-War-Creeping',
    prop: 'ihr leuchtendes Moon-Well-Plüschi und WC3-Notizheft',
    petName: 'mein Herr',
    dynamicHint: 'sub',
    neuralVoice: 'de-DE-SeraphinaMultilingualNeural', neuralRate: '+1%', neuralPitch: '+3Hz'
  }
];

export const RTS_CLAN_CHARACTERS = RTS_CLAN_SPECS.map((s, idx) => {
  const isMale = s.gender === 'male';
  const clan = RTS_CLAN_TEAMS[s.clanId];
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
    rtsClan: s.clanId,
    rtsClanName: clan.name,
    rtsPreferredRace: s.preferredRace,
    rtsUniverse: s.universe,
    isRtsClanLegend: true,
    accent: s.accent,
    role: s.role,
    archetype: s.archetype,
    tagline: s.tagline,
    bio: s.bio,
    portrait: `assets/images/portrait_${s.id}.jpg`,
    fallbackPortrait: `assets/images/portrait_${s.id}.svg`,
    stats: {
      vocals: 82 + ((idx * 3) % 14),
      acting: 86 + ((idx * 5) % 12),
      stagePresence: 88 + ((idx * 7) % 11),
      dance: 80 + ((idx * 4) % 15),
      reliability: 95 + (idx % 5)
    },
    fee: 690 + (idx % 4) * 35,
    idealGenres: ['dark-synth', 'rock-opera', 'pop-diva'],
    traits: s.traits,
    personality: {
      traits: s.traits,
      attachment: s.dynamicHint === 'sub' ? 'Hingebungsvoll & Super-Nerdy Treu' : 'Loyaler Clan-Stratege',
      workStyle: `${clan.icon} ${clan.name} (${clan.game}) — 300+ APM Theorie-Mathe & LAN-Party-Teamgeist`,
      stressTrigger: 'Supply-Block oder vergessene Build-Order-Timings'
    },
    dynamics: {
      powerDynamic: s.powerDynamic,
      intensityStyle: s.dynamicHint === 'sub' ? 'Zärtliche Commander-Führung, viel Lob & Nerd-Kuscheln nach dem Sieg' : 'Kluge Rivalen-Chemie, Nerd-Humor & warmes Aftercare',
      kinkTags: s.kinkTags,
      deeperDesire: s.dynamicHint === 'sub'
        ? 'Blüht hinter der großen Nerd-Brille komplett auf, wenn du ruhig das Kommando übernimmst und sie zärtlich lobst.'
        : 'Liebt hitzige Build-Order-Debatten und echte Wertschätzung für die eigene Nerd-Leidenschaft.',
      aftercareNeed: 'Gemeinsame Replay-Analyse unter einer warmen Decke mit Snacks und Zärtlichkeit.',
      boundaries: 'Einvernehmlich, herzlich und voller echter Gamer-Wärme.',
      compatibilityGuide: `${clan.icon} ${clan.name} (${clan.game}) Super-Nerd — glänzt im RTS, in jedem Arcade-Spiel, im Freunde-Modus & im Date-Modus!`
    },
    synergies: {
      chemistryWith: ['freder', 'graxdre', 'printf', 'gaulzi', 'gm_fetzer_f', 'mt_zerfetzer_f'],
      tensionWith: []
    },
    voiceProfile: {
      dialectLabel: `${s.city} ${clan.short} Super-Nerd${isMale ? ' ♂' : ' ♀'}`,
      neuralVoice: s.neuralVoice,
      neuralRate: s.neuralRate,
      neuralPitch: s.neuralPitch,
      sapiVoice: isMale ? 'Stefan' : 'Hedda',
      sapiRate: 0,
      gender: s.gender
    },
    dateScenarios: buildNerdyClanDates(s.name.split(' ')[0], {
      gender: s.gender,
      clanName: clan.name,
      gameLabel: clan.game,
      nerdTopic: s.nerdTopic,
      prop: s.prop,
      petName: s.petName,
      dynamicHint: s.dynamicHint
    })
  };
});
