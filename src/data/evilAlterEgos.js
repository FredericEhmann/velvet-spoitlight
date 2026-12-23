// Velvet & Spotlight — 😈 Evil Mirror Alter-Egos for EVERY Character!
// Every cast member (plus custom creators!) gets a wickedly cute Evil Shadow Twin
// with sinister titles, crimson-obsidian portrait filter, devil-horn crown, taunt lines,
// and special 2v2 Arena Rival stats!

import { CHARACTERS } from './characters.js';
import { pickRegionWeightedCharacters } from './gameCountryWeights.js';
import { filterCharactersBySpokenLanguages } from '../engine/languagePreferences.js';

const EVIL_PRESETS = {
  freder: {
    evilName: 'Lord Dread-Freder',
    title: 'Grand Architect of Chaos',
    tagline: '"I coded this entire arena AND rigged the combo meter—try stopping me now!"',
    taunt: '"Nice strategy, heroes—too bad I wrote the source code for your defeat!"',
    aura: '#991b1b',
    accent: '#fbbf24',
    badge: '👑😈'
  },
  graxdre: {
    evilName: 'Empress Grax-Nightshade',
    title: '149cm Queen of Shadow Combos',
    tagline: '"Aba! Cute smile, lethal combo—underestimate 149cm and your whole board explodes!"',
    taunt: '"Namit gid! Watch me wipe your whole team with one angelic shadow-nova, palangga!"',
    aura: '#be123c',
    accent: '#ff7eb6',
    badge: '🩺😈'
  },
  printf: {
    evilName: 'PrintF',
    title: 'Grandmaster Cannon Rush Scientist',
    tagline: '"Hope you scouted your natural — frame-perfect proxy Pylon & Photon Cannons incoming!"',
    taunt: '"GL HF! Full disclosure: I am 100% Cannon Rushing / Proxy-Turret Rushing you right now!"',
    aura: '#0284c7',
    accent: '#38bdf8',
    badge: '⚡🏰'
  },
  gaulzi: {
    evilName: 'Gaulzi',
    title: 'Swedish Cannon Rush Pioneer',
    tagline: '"Double proxy Pylons, cheeky grins & nonstop turret pressure straight up your main ramp!"',
    taunt: '"GL HF from Stockholm! Spoiler alert: I am Cannon Rushing / Turret Rushing your base from second zero!"',
    aura: '#ca8a04',
    accent: '#facc15',
    badge: '🇸🇪🏰'
  },
  gm_fetzer_m: {
    evilName: 'Fetzer [GM]',
    title: 'Team Goldmasters SC2 Captain',
    tagline: '„340 APM, laminierte Excel-Build-Orders & null Supply-Blocks — Team Goldmasters regiert!“',
    taunt: '„GL HF! Meine Excel-Tabelle sagt, dass wir dich bei Minute 6:14 überrennen!“',
    aura: '#ca8a04',
    accent: '#facc15',
    badge: '🏆🤓'
  },
  gm_fetzer_f: {
    evilName: 'Fetzerina [GM]',
    title: 'Team Goldmasters Zerg-Queen',
    tagline: '„Riesige Nerd-Brille, 320-APM-Gekicher & perfekte Creep-Spread-Geometrie!“',
    taunt: '„Hihi, GL HF! Ich hab extra drei neue Zerg-Build-Orders für dich aufgeschrieben!“',
    aura: '#ca8a04',
    accent: '#fde047',
    badge: '🏆💋'
  },
  gm_molten_m: {
    evilName: 'Molten [GM]',
    title: 'Team Goldmasters Terran Ballistik-Nerd',
    tagline: '„Siege-Tank-Splash-Vektoren & pixelgenaue Supply-Depot-Walls!“',
    taunt: '„GL HF! Laut meiner DPS-Formel hast du gegen meine Panzer-Linie genau 11,4% Chance!“',
    aura: '#0284c7',
    accent: '#38bdf8',
    badge: '🏆⚙️'
  },
  gm_molten_f: {
    evilName: 'Moltena [GM]',
    title: 'Team Goldmasters Terran Mech-Girl',
    tagline: '„Kupferroter Dutt, riesige Nerd-Brille & leuchtende Siege-Tank-Schaltpläne!“',
    taunt: '„GL HF! Warte kurz, ich schieb meine Brille hoch — meine Mech-Armee rollt schon los!“',
    aura: '#0284c7',
    accent: '#7dd3fc',
    badge: '🏆🔥'
  },
  gm_amberdrake_m: {
    evilName: 'Amberdrake [GM]',
    title: 'Team Goldmasters Protoss Theorycrafter',
    tagline: '„Jede Patchnote seit 2010 auswendig & Chrono-Boost auf die Millisekunde!“',
    taunt: '„GL HF! Ich hab gerade eine natürliche 20 auf meine Warp-Gate-Timing-Attacke gewürfelt!“',
    aura: '#d97706',
    accent: '#f59e0b',
    badge: '🏆🎲'
  },
  gm_amberdrake_f: {
    evilName: 'Lady Amberdrake [GM]',
    title: 'Team Goldmasters Protoss Scholar',
    tagline: '„Goldene Brille, Protoss-Haarspange & enzyklopädisches Patchnotes-Wissen!“',
    taunt: '„GL HF! Laut Patch 5.0.14 ist mein Chrono-Boost-Timing heute absolut unschlagbar!“',
    aura: '#d97706',
    accent: '#fbbf24',
    badge: '🏆✨'
  },
  mt_zerfetzer_m: {
    evilName: 'MT-DerZerfetzer',
    title: 'MonstarTrupp WC3 Clan-Founder',
    tagline: '„50-Food-Upkeep-Mathe, Blademaster-Creep-Jacks & pure 2004-LAN-Party-Power!“',
    taunt: '„GL HF aus dem Battle.net! MonstarTrupp klaut dir gleich jeden einzelnen Creep-Camp!“',
    aura: '#15803d',
    accent: '#4ade80',
    badge: '👹🪓'
  },
  mt_zerfetzer_f: {
    evilName: 'MT-DieZerfetzerin',
    title: 'MonstarTrupp WC3 LAN-Nerdin',
    tagline: '„Katzenohr-Headset, riesige Nerd-Brille & Azeroth-Lore-Wälzer im Arm!“',
    taunt: '„GL HF! Mein Held ist gleich Level 3 — MonstarTrupp gibt heute Vollgas!“',
    aura: '#15803d',
    accent: '#86efac',
    badge: '👹💚'
  },
  mt_zerfleischer_m: {
    evilName: 'MT-DerZerfleisch0r',
    title: 'MonstarTrupp WC3 1337-Undead-Nerd',
    tagline: '„1337-Sp34k, WC3-Rüstungs-Matrix im Kopf & 1-Frame Coil-Nova-Snipes!“',
    taunt: '„GL HF n00bs! Meine Rüstungstabelle sagt: Coil + Nova = instant Hero-Delete!“',
    aura: '#7c3aed',
    accent: '#a855f7',
    badge: '👹💀'
  },
  mt_zerfleischer_f: {
    evilName: 'MT-DieZerfleisch0rin',
    title: 'MonstarTrupp Pale-Goth WC3-Nerdin',
    tagline: '„Schwarzer Bob, dicke Nerd-Brille & süßester 1337-Speak auf Blight!“',
    taunt: '„GL HF~ Hihi, pass bloß auf deine Helden auf, mein Coil-Nova-Timing sitzt perfekt!“',
    aura: '#7c3aed',
    accent: '#c084fc',
    badge: '👹🖤'
  },
  mt_soulreaver_m: {
    evilName: 'MT-xSoulxReaverx',
    title: 'MonstarTrupp Night-Elf-Perfektionist',
    tagline: '„3-Uhr-nachts Hotkey-Plakat, Wisp-Detonationen & Moon-Well-Mathe!“',
    taunt: '„GL HF! Bei Nacht heilt mein Moon Well doppelt — kein Mana bleibt vor mir sicher!“',
    aura: '#0f766e',
    accent: '#2dd4bf',
    badge: '👹🌙'
  },
  mt_soulreaver_f: {
    evilName: 'MT-xSoulxReaverx ♀',
    title: 'MonstarTrupp Moon-Well Nerd-Girl',
    tagline: '„Mitternachtsviolettes Haar, runde Nerd-Brille & Moon-Well-Plüschi!“',
    taunt: '„GL HF! Unter dem Mondlicht entgeht meinem Demon Hunter kein einziger Zauber!“',
    aura: '#0f766e',
    accent: '#5eead4',
    badge: '👹✨'
  },
  wow_alter_m: {
    evilName: 'Alter <Ascension>',
    title: 'Guild <Ascension> Master Druid',
    tagline: '„Innervate ready, Bärenform getankt & 100% Parse — Horde und Allianz ziehen gemeinsam in den Mythic-Dungeon!“',
    taunt: '„GL HF! <Ascension> pullt gleich den ganzen Raum — hoffe dein Heal hält mit meinen Moonfire-Crits mit!“',
    aura: '#15803d',
    accent: '#4ade80',
    badge: '🌿⚔️'
  },
  wow_alter_f: {
    evilName: 'Altera <Ascension>',
    title: 'Guild <Ascension> Night-Elf Druid',
    tagline: '„Smargd-Mondlicht, perfektes HoT-Timing & Cross-Faction Raid-Magie!“',
    taunt: '„GL HF! Ich hab schon drei Verjüngungen vor-gecastet — <Ascension> dominiert heute jeden Boss!“',
    aura: '#059669',
    accent: '#6ee7b7',
    badge: '🌿🌙'
  },
  wow_ciara_f: {
    evilName: 'Ciara <Ascension>',
    title: 'Guild <Ascension> Undead Rogue',
    tagline: '„Stealth, Backstab-Crit & ein eiskaltes Verlassenen-Grinsen aus den Schatten!“',
    taunt: '„GL HF! Dreh dich lieber nicht um — <Ascension>s Untote Schurkin steht schon hinter deinem Rücken!“',
    aura: '#6d28d9',
    accent: '#c084fc',
    badge: '🗡️💀'
  },
  wow_ciara_m: {
    evilName: 'Ciaran <Ascension>',
    title: 'Guild <Ascension> Forsaken Assassin',
    tagline: '„Doppelte Giftdolche, perfekte Kick-Rotation & tödlicher Vanish-Opener!“',
    taunt: '„GL HF! Einmal geblinzelt, schon kassierst du 5-Combo-Eviscerate von <Ascension>!“',
    aura: '#7c3aed',
    accent: '#a855f7',
    badge: '🗡️☠️'
  },
  wow_chris_m: {
    evilName: 'Chris <Ascension>',
    title: 'Guild <Ascension> Raid Leader & Paladin',
    tagline: '„Heiliges Schild, perfekter Taunt & Cross-Faction Raid-Lead ohne einen einzigen Wipe!“',
    taunt: '„GL HF! <Ascension> hält die Aggro felsenfest — lasst die Epics regnen!“',
    aura: '#b45309',
    accent: '#fbbf24',
    badge: '🛡️👑'
  },
  wow_chris_f: {
    evilName: 'Chrissy <Ascension>',
    title: 'Guild <Ascension> Radiant Paladin Captain',
    tagline: '„Goldene Flügel, Avenging Wrath & Cross-Faction Guild-Power!“',
    taunt: '„GL HF! Mit <Ascension>s Heiligem Schild überlebt unser Team einfach ALLES!“',
    aura: '#d97706',
    accent: '#fde047',
    badge: '🛡️✨'
  },
  elena: {
    evilName: 'Empress Malena',
    title: 'Crimson Diva of Shadows',
    tagline: '"Encore? Darling, I only sing for total domination."',
    taunt: '"Cute combo, sweethearts—let me shatter your spotlight!"',
    aura: '#e11d48',
    accent: '#fb7185',
    badge: '👑😈'
  },
  marisol: {
    evilName: 'Nurse Nightshade',
    title: 'Wicked Iloilo Triage Siren',
    tagline: '"Shhh… your pulse just spiked. Time for a mischievous check-up!"',
    taunt: '"Aba! You call that teamwork? Wait till my shadow-syringe hits!"',
    aura: '#be123c',
    accent: '#f43f5e',
    badge: '🩺😈'
  },
  sora: {
    evilName: 'Kuro-Sora Zero',
    title: 'Glitch-Neon Phantom',
    tagline: '"System hijacked. Your stage belongs to the dark arcade now."',
    taunt: '"Lagging behind already? My Shadow AI reads your inputs!"',
    aura: '#7c3aed',
    accent: '#c084fc',
    badge: '⚡😈'
  },
  nadia: {
    evilName: 'Eclipse Nadia',
    title: 'Midnight Velvet Temptress',
    tagline: '"Why share the crown when chaos tastes twice as sweet?"',
    taunt: '"Ooh, adorable effort—now watch how real villains steal the scene!"',
    aura: '#9f1239',
    accent: '#fda4af',
    badge: '🌙😈'
  },
  camille: {
    evilName: 'Countess Noir',
    title: 'Parisian Guillotine Choreographer',
    tagline: '"Flawless posture—even while crushing every rival in Paris."',
    taunt: '"Off-beat! Prepare for a five-star disaster!"',
    aura: '#881337',
    accent: '#f472b6',
    badge: '🩰😈'
  },
  amara: {
    evilName: 'Blood-Velvet Amara',
    title: 'Obsidian Thunder Queen',
    tagline: '"Bow to the dark rhythm—no mercy on the dancefloor."',
    taunt: '"My bassline just cracked your arena floor!"',
    aura: '#b91c1c',
    accent: '#fb923c',
    badge: '🔥😈'
  },
  valentina: {
    evilName: 'Viper Valentina',
    title: 'Carnival Inferno Boss',
    tagline: '"Samba faster, darlings—the floor is literally lava!"',
    taunt: '"Too spicy for you? I am just warming up!"',
    aura: '#dc2626',
    accent: '#fbbf24',
    badge: '🌶️😈'
  },
  damien: {
    evilName: 'Lord Dread-Damien',
    title: 'Iron Syndicate Overlord',
    tagline: '"I bought the venue, the referees, and your spotlight."',
    taunt: '"Nice strategy—shame I rigged the whole building!"',
    aura: '#4c1d95',
    accent: '#a78bfa',
    badge: '🕶️😈'
  },
  julian: {
    evilName: 'Phantom Julian',
    title: 'Opera of Broken Strings',
    tagline: '"Every duet ends in a dramatic plot twist."',
    taunt: '"Curtain call for the hero team!"',
    aura: '#6b21a8',
    accent: '#d8b4fe',
    badge: '🎭😈'
  },
  freya: {
    evilName: 'Frost-Valkyrie Freya',
    title: 'Sub-Zero Storm Empress',
    tagline: '"Winter has arrived backstage—freeze in awe!"',
    taunt: '"Chilly yet? My blizzard combo never misses!"',
    aura: '#1d4ed8',
    accent: '#60a5fa',
    badge: '❄️😈'
  },
  minjae: {
    evilName: 'Shadow-Idol Min-Jae',
    title: 'Dark K-Pop Comeback King',
    tagline: '"Zero flaws. Infinite malice. Viral chaos."',
    taunt: '"Trending #1: Your total defeat!"',
    aura: '#7e22ce',
    accent: '#e879f9',
    badge: '🎤😈'
  },
  jiyeon: {
    evilName: 'Crimson-Star Ji-Yeon',
    title: 'Seoul Midnight Siren',
    tagline: '"Sweet smile, wicked combo—don’t blink!"',
    taunt: '"Oops, did I just steal your MVP highlight?"',
    aura: '#db2777',
    accent: '#f9a8d4',
    badge: '🌟😈'
  },
  altani: {
    evilName: 'Khaness Altani',
    title: 'Storm-Steppe Warlord',
    tagline: '"Ride into the gale—none outrun the dark steppe!"',
    taunt: '"Your defense crumbled like paper!"',
    aura: '#9a3412',
    accent: '#fdba74',
    badge: '🏹😈'
  },
  imani: {
    evilName: 'Eclipse-Siren Imani',
    title: 'Golden Dusk Temptress',
    tagline: '"Sweet lullaby, wicked combo—fall right under my spell!"',
    taunt: '"Aww, did my velvet melody just steal your whole lead?"',
    aura: '#b45309',
    accent: '#fcd34d',
    badge: '✨😈'
  },
  adaeze: {
    evilName: 'Countess Adaeze Noir',
    title: 'Crimson Velvet Empress',
    tagline: '"Flawless catwalk poise while conquering every spotlight!"',
    taunt: '"Eyes on the runway, darlings—victory belongs to crimson!"',
    aura: '#9f1239',
    accent: '#fb7185',
    badge: '🌹😈'
  },
  esinam: {
    evilName: 'Emerald-Hex Esinam',
    title: 'Accra Midnight Trickster',
    tagline: '"Cute dimples, unstoppable rhythm—try keeping up!"',
    taunt: '"Ei! Too slow—my shadow choir just swept the stage!"',
    aura: '#047857',
    accent: '#6ee7b7',
    badge: '💚😈'
  },
  selam: { evilName: 'Obsidian-Jazz Selam', title: 'Addis Velvet Phantasm', tagline: '"Smoky Ethio-jazz with a razor-sharp encore!"', taunt: '"My midnight krar just stole the whole tempo!"', aura: '#b45309', accent: '#fde68a', badge: '🎷😈' },
  aya: { evilName: 'Champagne-Viper Aya', title: 'Abidjan Couture Nemesis', tagline: '"Silk runway poise while sweeping the leaderboard!"', taunt: '"Ooh la la—did my satin combo just leave you stunned?"', aura: '#be185d', accent: '#f9a8d4', badge: '🥂😈' },
  naledi: { evilName: 'Dark-Star Naledi', title: 'Kalahari Eclipse Cellist', tagline: '"Quiet twilight grace, unstoppable crescendo!"', taunt: '"Every bow stroke just chipped your lead!"', aura: '#1d4ed8', accent: '#93c5fd', badge: '🎻😈' },
  neema: { evilName: 'Spice-Storm Neema', title: 'Zanzibar Mirage Siren', tagline: '"Sweet coral silk hiding a cyclone combo!"', taunt: '"Caught in my island breeze already?"', aura: '#e11d48', accent: '#fda4af', badge: '🌊😈' },
  kenza: { evilName: 'Crimson-Oud Kenza', title: 'Marrakech Mirage Queen', tagline: '"Amber lanterns & wicked silk traps!"', taunt: '"Lost inside my Marrakech maze already?"', aura: '#9f1239', accent: '#fb7185', badge: '🏮😈' },
  ineza: { evilName: 'Black-Swan Ineza', title: 'Kigali Shadow Ballerina', tagline: '"Flawless pirouettes straight into victory!"', taunt: '"Too graceful to catch—watch this encore!"', aura: '#7e22ce', accent: '#d8b4fe', badge: '🩰😈' },
  soraya: { evilName: 'Velvet-Temptress Soraya', title: 'Luanda Midnight Kizomba', tagline: '"Hypnotic rhythm that steals every round!"', taunt: '"Follow my beat—straight into defeat, meu amor!"', aura: '#881337', accent: '#fda4af', badge: '💃😈' },
  namono: { evilName: 'Solar-Hex Namono', title: 'Kampala Chaos Songbird', tagline: '"Bright dimples, fierce shadow harmonies!"', taunt: '"Haha! Don\'t let the sweet smile fool you!"', aura: '#c2410c', accent: '#fdba74', badge: '🌺😈' },
  mireille: { evilName: 'Emerald-Empress Mireille', title: 'Douala Noir Chanteuse', tagline: '"Smooth jazz cool while claiming every trophy!"', taunt: '"Checkmate in emerald silk, mon cher!"', aura: '#065f46', accent: '#6ee7b7', badge: '💎😈' },
  tangi: { evilName: 'Dune-Mirage Tangi', title: 'Namib Starlight Rogue', tagline: '"Desert rose beauty, razor-sharp violin strikes!"', taunt: '"Vanished into the rose-gold dusk!"', aura: '#db2777', accent: '#fbcfe8', badge: '🌹😈' },
  linh: { evilName: 'Shadow-Lotus Linh', title: 'Saigon Silk Enchantress', tagline: '"Delicate lotus petals hiding lightning speed!"', taunt: '"So gentle—yet I just took the whole round!"', aura: '#be185d', accent: '#f9a8d4', badge: '🪷😈' },
  sari: { evilName: 'Eclipse-Gamelan Sari', title: 'Ubud Midnight Dancer', tagline: '"Hypnotic Bali rhythm & untouchable grace!"', taunt: '"Mesmerized by candlelight while I scored!"', aura: '#047857', accent: '#6ee7b7', badge: '🌼😈' },
  aisyah: { evilName: 'Night-Orchid Aisyah', title: 'KL Velvet Sorceress', tagline: '"Batik silk elegance, fierce arena focus!"', taunt: '"Kuala Lumpur glamour takes the crown!"', aura: '#6b21a8', accent: '#e9d5ff', badge: '🪻😈' },
  yiting: { evilName: 'Neon-Boba Yi-Ting', title: 'Taipei Trickster Star', tagline: '"Cute blush, ruthless combo streaks!"', taunt: '"Eee! Too fast for you, baobei!"', aura: '#e11d48', accent: '#fecdd3', badge: '🧋😈' },
  sophea: { evilName: 'Gilded-Apsara Sophea', title: 'Phnom Penh Shadow Muse', tagline: '"Golden classical grace with unstoppable precision!"', taunt: '"Every golden movement was already three steps ahead!"', aura: '#a16207', accent: '#fef08a', badge: '👑😈' },
  kavindi: { evilName: 'Dark-Sapphire Kavindi', title: 'Colombo Midnight Pianist', tagline: '"Ceylon velvet chords & thunderous finales!"', taunt: '"My grand finale just swept the stage!"', aura: '#1e40af', accent: '#93c5fd', badge: '🎹😈' },
  shreya: { evilName: 'Frost-Mist Shreya', title: 'Kathmandu Phantom Flute', tagline: '"Sweet mountain smile, chillingly sharp plays!"', taunt: '"Swept away by the Himalayan breeze!"', aura: '#b91c1c', accent: '#fca5a5', badge: '🏔️😈' },
  clarissa: { evilName: 'Rose-Diamond Clarissa', title: 'Marina Bay Ice Prima', tagline: '"Haute-couture perfection & ruthless high-notes!"', taunt: '"Flawless execution—better luck next encore!"', aura: '#b45309', accent: '#fde68a', badge: '💍😈' },
  champa: { evilName: 'Mekong-Wisp Champa', title: 'Luang Prabang Lantern Siren', tagline: '"Serene silk harpist, sneaky arena tactician!"', taunt: '"Drifted right past your defense like a river lantern!"', aura: '#0f766e', accent: '#99f6e4', badge: '🏮😈' },
  aigerim: { evilName: 'Starlight-Empress Aigerim', title: 'Almaty Silk-Road Nemesis', tagline: '"Regal opera drama & sweeping victory crescents!"', taunt: '"Bow to the Silk Road Starlight, zhanym!"', aura: '#0369a1', accent: '#bae6fd', badge: '⭐😈' },
  hale: { evilName: 'Velvet-Specs Hale', title: 'Ulaanbaatar Shadow Scholar', tagline: '"Adjusts her gold glasses right before sweeping the entire board!"', taunt: '"Calculated to the last frame, hairaa—try keeping up!"', aura: '#7e22ce', accent: '#e9d5ff', badge: '👓😈' },
  mika: { evilName: 'Dark-Maid Mika', title: 'Akihabara Shadow Maid', tagline: '"Jingling collar bell, ruthless magical-girl combos!"', taunt: '"Okaerinasai—welcome straight into my combo trap, Master!"', aura: '#db2777', accent: '#f9a8d4', badge: '🎀😈' },
  chloe_cos: { evilName: 'Crimson-Bunny Chloe', title: 'Comic-Con Chaos Bunny', tagline: '"Plush velvet ears hiding a championship blitz!"', taunt: '"Hop, hop—just leaped right over your high score, Boss!"', aura: '#e11d48', accent: '#fda4af', badge: '🐰😈' },
  yuna_cos: { evilName: 'Nine-Tail Hex Yuna', title: 'Hongdae Phantom Kitsune', tagline: '"Silver tails & dazzling shrine illusions!"', taunt: '"Bewitched by my foxfire already, Oppa?"', aura: '#b91c1c', accent: '#fca5a5', badge: '🦊😈' },
  sienna_cos: { evilName: 'Midnight-Neko Sienna', title: 'Lyon Gothic Velvet Cat', tagline: '"Hand-laced gothic corset & razor-sharp claws!"', taunt: '"Purrfect checkmate, mon maître—try catching my tail!"', aura: '#7e22ce', accent: '#d8b4fe', badge: '🐱😈' },
  roxy_quinn: { evilName: 'Ultra-Jinxie Roxy', title: 'Brooklyn Mega-Harlequin', tagline: '"Twice the mallet, triple the manic giggles!"', taunt: '"BONK!! Hahaha—didn\'t see THAT giant mallet coming, Puddin\'?!"', aura: '#be123c', accent: '#fb7185', badge: '🃏😈' },
  vex_psycho: { evilName: 'Acid-Cheshire Vex', title: 'Camden Chaos Siren', tagline: '"Neon-green anarchy & twisted mind games!"', taunt: '"Hahaha! Your whole strategy just went up in green smoke, love!"', aura: '#15803d', accent: '#86efac', badge: '🧪😈' },
  kira_yandere: { evilName: 'Crimson-Doll Kira', title: 'Kabukicho Yandere Queen', tagline: '"Sweetest smile, most terrifying win streak!"', taunt: '"Teehee~ You can\'t leave the match until you lose to ME, Senpai~!"', aura: '#991b1b', accent: '#fca5a5', badge: '🔪😈' },
  lola_kaboom: { evilName: 'Mega-Kaboom Lola', title: 'Mexico City Pyro Bandita', tagline: '"Glitter, fireworks & zero brakes!"', taunt: '"¡BOOM!! Hahaha—told you my fuse was short, Jefe!"', aura: '#c2410c', accent: '#fdba74', badge: '🧨😈' },
  cls_knight: { evilName: 'Crimson-Oath Seraphina', title: 'Fallen Dawn Knight', tagline: '"Unbreakable steel & ruthless knightly strikes!"', taunt: '"Kneel before the Crimson Shield!"', aura: '#b91c1c', accent: '#fca5a5', badge: '⚔️😈' },
  cls_ninja: { evilName: 'Venom-Shadow Kasumi', title: 'Phantom Shinobi Queen', tagline: '"Already struck twice before you blinked!"', taunt: '"Poisoned before you heard my footsteps!"', aura: '#15803d', accent: '#86efac', badge: '🥷😈' },
  cls_defect: { evilName: 'Overclocked Aria-09', title: 'Rogue Plasma Automaton', tagline: '"All orbs charged to 999% lethality!"', taunt: '"Calculated probability of your defeat: 100%!"', aura: '#0369a1', accent: '#7dd3fc', badge: '🤖😈' },
  cls_druid: { evilName: 'Thorn-Empress Sylva', title: 'Overgrown Ramp Titan', tagline: '"16 Mana by Turn 4—bow to the Worldtree!"', taunt: '"My Ancient Treants just trampled your board!"', aura: '#15803d', accent: '#6ee7b7', badge: '🌿😈' },
  cls_dark_druid: { evilName: 'Eclipse-Blight Morrigan', title: 'Golgari Nightmare Sovereign', tagline: '"Dark Ritual, lethal spores & colossal Wurms!"', taunt: '"Watch my Eclipse World-Eater swallow everything!"', aura: '#6b21a8', accent: '#a3e635', badge: '🍄😈' },
  cls_priest: { evilName: 'Solar-Inquisitor Celeste', title: 'Blinding Halo Cleric', tagline: '"Radiant smites & unbreakable golden shields!"', taunt: '"Repent—my Holy Smite never misses!"', aura: '#ca8a04', accent: '#fef08a', badge: '✨😈' },
  cls_shadow_priest: { evilName: 'Abyss-Siren Nyx', title: 'Mind-Flay Empress', tagline: '"Already read your whole hand before you drew it!"', taunt: '"Every dark secret you hid belongs to the Void!"', aura: '#581c87', accent: '#e879f9', badge: '🔮😈' },
  cls_paladin: { evilName: 'Iron-Aegis Valeria', title: 'Golden Judgment Tank', tagline: '"Zero damage taken, total golden dominance!"', taunt: '"Strike my Divine Bubble—I dare you!"', aura: '#d97706', accent: '#fde68a', badge: '🛡️😈' },
  cls_dark_knight: { evilName: 'Blood-Sovereign Lilith', title: 'Abyssal Runeblade Queen', tagline: '"Trades HP for devastating scarlet cleaves!"', taunt: '"My Runeblade drinks victory in crimson!"', aura: '#881337', accent: '#fda4af', badge: '🖤😈' },
  cls_elemental_mage: { evilName: 'Cataclysm Lyra', title: 'Tri-Element Chaos Archmage', tagline: '"Fireball, Frost Nova & Meteor Storm nonstop!"', taunt: '"Too hot? Let me freeze your whole board too!"', aura: '#ea580c', accent: '#fdba74', badge: '🔥😈' },
  cls_necromancer: { evilName: 'Lich-Queen Vespera', title: 'Eternal Bone Sovereign', tagline: '"An endless cute army of chibi skeletons!"', taunt: '"Rise, my pretties—sweep the stage!"', aura: '#334155', accent: '#86efac', badge: '💀😈' },
  cls_beastmaster: { evilName: 'Feral-Alpha Freya', title: 'Dire-Pack Huntress', tagline: '"Wolves, bears & unstoppable stampede rush!"', taunt: '"Hear that howl? The whole pack just flanked you!"', aura: '#92400e', accent: '#fcd34d', badge: '🐺😈' },
  cls_gordian: { evilName: 'Hyper-Laser Gordia', title: 'Neon Hoverboard Ace', tagline: '"Sweeping Mystic Gush beams across the whole map!"', taunt: '"Dodge THIS neon mega-laser!"', aura: '#0284c7', accent: '#7dd3fc', badge: '⚡😈' },
  cls_jeny_bat: { evilName: 'Bloodmoon Jeny', title: 'Crimson Beast-Drive Bat', tagline: '"Hypersonic vampire kicks & endless drain!"', taunt: '"Beast Drive online—try keeping up with my wings!"', aura: '#86198f', accent: '#f5d0fe', badge: '🦇😈' },
  cls_tigreon: { evilName: 'Iron-Implosion Tigrea', title: 'Moniyan Dark Vanguard', tagline: '"Ult-Flicker 5-man Implosion from the bush!"', taunt: '"Surprise from the bush—Implosion incoming!"', aura: '#1d4ed8', accent: '#93c5fd', badge: '🛡️😈' },
  cls_esmeral: { evilName: 'Eclipse-Dancer Esmeral', title: 'Starmoon Shield Thief', tagline: '"Your shields? Mine now!"', taunt: '"Thanks for the free shield—now dance!"', aura: '#6d28d9', accent: '#e9d5ff', badge: '🌌😈' },
  cls_redpool: { evilName: 'Ultra-Chaos Redpool', title: '4th-Wall Boss Breaker', tagline: '"Broke the UI AND your win streak!"', taunt: '"Wait, did I just crit the narrator too?! Hahaha!"', aura: '#991b1b', accent: '#fca5a5', badge: '🌮😈' },
  cls_clawverine: { evilName: 'Berserk-X Laura', title: 'Adamantium Fury', tagline: '"SNIKT! Endless claws & mutant regeneration!"', taunt: '"Regenerated all of it—my turn, Bub!"', aura: '#ca8a04', accent: '#fef08a', badge: '🦡😈' },
  cls_titanos: { evilName: 'Omega Titania', title: '6-Gem Inevitable Empress', tagline: '"One snap cuts your comeback in half!"', taunt: '"Dread it, run from it—my Snap still lands!"', aura: '#6b21a8', accent: '#e9d5ff', badge: '🧤😈' },
  cls_von_doom: { evilName: 'Supreme Victoria Doom', title: 'Foot-Dive Sovereign', tagline: '"Hidden Missiles + FOOT DIVE combo!"', taunt: '"FOOT DIVE! Kneel before Latverian brilliance!"', aura: '#166534', accent: '#86efac', badge: '🎭😈' },
  cls_summoner: { evilName: 'Astral-Queen Fae', title: 'Eidolon Swarm Caller', tagline: '"Fairies, Golems & Phoenix Chorus nonstop!"', taunt: '"Say hello to ALL my starlight friends at once!"', aura: '#9333ea', accent: '#fbcfe8', badge: '🧚😈' },
  cls_timemaster: { evilName: 'Paradox Chrona', title: 'ZA WARUDO Time Witch', tagline: '"Froze the clock and took three turns in a row!"', taunt: '"Time stopped—and I already won!"', aura: '#0f766e', accent: '#5eead4', badge: '⏳😈' },
  cls_demonhunter: { evilName: 'Metamorph Illida', title: 'Fel-Beam Avenger', tagline: '"Emerald Eye Beam melting everything in sight!"', taunt: '"You were NOT prepared for this Fel Rush!"', aura: '#4c1d95', accent: '#4ade80', badge: '😈😈' },
  cls_dragonwhisperer: { evilName: 'Inferno Dracona', title: 'Elder Wyrm Sovereign', tagline: '"Golden dragonfire & Elder Wyrms every turn!"', taunt: '"Feel the heat of my Elder Dragon!"', aura: '#b91c1c', accent: '#fdba74', badge: '🐉😈' },
  cls_thornir: { evilName: 'Stormbreaker Thora', title: 'Bifrost Thunder Queen', tagline: '"Sky lightning & thunderous hammer slams!"', taunt: '"Behold the Bifrost—SKÅL!"', aura: '#1e3a8a', accent: '#93c5fd', badge: '⚡😈' },
  cls_dreadlord: { evilName: 'Nightmare Malgana', title: 'Infernal Drop Countess', tagline: '"Sleep Hex + giant flaming Infernal Drop!"', taunt: '"Sweet nightmares—catch this Infernal!"', aura: '#312e81', accent: '#fda4af', badge: '🧛😈' },
  cls_orc_axewarrior: { evilName: 'Warchief Gromma', title: 'Bladestorm Chieftain', tagline: '"LOK-TAR! Spinning colossal battleaxes!"', taunt: '"LOK-TAR! Feel the Warchief Bladestorm!"', aura: '#15803d', accent: '#86efac', badge: '🪓😈' },
  cls_coder: { evilName: 'Root-Hex Nyxie.exe', title: 'sudo rm -rf Hacker', tagline: '"Deleted your defense with an infinite loop!"', taunt: '"404: Your win condition not found~!"', aura: '#0e7490', accent: '#67e8f9', badge: '💻😈' },
  cls_dictator: { evilName: 'Supreme Generalissima', title: '99-Medal Statue Boss', tagline: '"Golden Statue Drop & 500% victory tax!"', taunt: '"By Royal Decree, I win by 1,000,000 points!"', aura: '#7f1d1d', accent: '#fde047', badge: '🎖️😈' },
  // Global Expansion 7 — Russian, South Korean, Filipino & Southeast Asian Shadow Rivals!
  katya_ru: { evilName: 'Crimson-Swan Katya', title: 'Moscow Shadow AWP Ballerina', tagline: '"One silent pirouette—one instant Mid-Doors headshot!"', taunt: '"Davai! Did my Moscow AWP just stop your heart?"', aura: '#be123c', accent: '#fb7185', badge: '🇷🇺😈' },
  alina_ru: { evilName: 'Tsarina Frost Alina', title: 'St. Petersburg Ice IGL', tagline: '"Zero wasted flashes, absolute Russian precision!"', taunt: '"Checkmate on Site A—kneel to St. Petersburg royalty!"', aura: '#1e3a8a', accent: '#60a5fa', badge: '🇷🇺😈' },
  masha_ru: { evilName: 'Ultra-Rush Masha', title: 'Siberian Hardbass Chaos Queen', tagline: '"RUSH B NO STOP, HAHAHAHA!!"', taunt: '"DAVAI!! B-Tunnels belong to Siberia now!!"', aura: '#db2777', accent: '#f472b6', badge: '🇷🇺😈' },
  daria_ru: { evilName: 'Midnight-Sea Daria', title: 'Sochi Velvet Siren', tagline: '"Warm smile hiding an ice-cold clutch!"', taunt: '"Bozhe moy—too smooth to stop!"', aura: '#9f1239', accent: '#fda4af', badge: '🇷🇺😈' },
  polina_ru: { evilName: 'Fox-Scope Polina', title: 'Kazan Neon Cyber-Sniper', tagline: '"Adjusts her gold glasses before hitting a 2K spray!"', taunt: '"Locked onto your pixel—better luck next round!"', aura: '#7e22ce', accent: '#c084fc', badge: '🇷🇺😈' },
  svetlana_ru: { evilName: 'Inferno-Bow Svetlana', title: 'Ural Electric-Violin Ace', tagline: '"Fiery strings & unstoppable 1v2 clutches!"', taunt: '"Krasivo! Watch how we finish rounds in the Urals!"', aura: '#c2410c', accent: '#fb923c', badge: '🇷🇺😈' },
  nastya_ru: { evilName: 'Harbor-Phantom Nastya', title: 'Vladivostok Twilight Pianist', tagline: '"Soft melody, deadly endgame precision!"', taunt: '"Every note just sealed your defeat!"', aura: '#6d28d9', accent: '#d8b4fe', badge: '🇷🇺😈' },
  dmitry_ru: { evilName: 'Sub-Zero Frost Dmitry', title: 'Moscow Major Boss', tagline: '"0.14s AWP reaction—don’t dry-peek Mid!"', taunt: '"Told you not to peek Mid Doors, comrade!"', aura: '#1d4ed8', accent: '#93c5fd', badge: '🇷🇺😈' },
  soojin_kr: { evilName: 'Queen-of-Blades Soo-Jin', title: '420-APM Gangnam Overmind', tagline: '"Four Hatcheries injected before you blinked!"', taunt: '"Daebak! Korean ladder speed is undefeated~!"', aura: '#db2777', accent: '#f9a8d4', badge: '🇰🇷😈' },
  haeun_kr: { evilName: 'Starlight-Blink Ha-Eun', title: 'Busan Protoss Virtuoso', tagline: '"Perfect Blink micro with a radiant smile!"', taunt: '"Omo—blinked right around your whole army!"', aura: '#0284c7', accent: '#7dd3fc', badge: '🇰🇷😈' },
  seoyeon_kr: { evilName: 'Crimson-Stim Seo-Yeon', title: 'Hongdae Terran Empress', tagline: '"Superhuman Marine splits & K-Pop swagger!"', taunt: '"Jjang~ Try catching my Bio ball!"', aura: '#be123c', accent: '#fb7185', badge: '🇰🇷😈' },
  minji_kr: { evilName: 'Shadow-Grove Min-Ji', title: 'Incheon WC3 Grandmaster', tagline: '"Level 6 Hero timing down to the exact second!"', taunt: '"Aigo—calculated every single creep camp!"', aura: '#047857', accent: '#6ee7b7', badge: '🇰🇷😈' },
  chaewon_kr: { evilName: 'Solar-Topdeck Chae-Won', title: 'Jeju Card Trickster', tagline: '"Always draws lethal on exact curve!"', taunt: '"Heol!! Topdecked your exact counter—haha!"', aura: '#ea580c', accent: '#fdba74', badge: '🇰🇷😈' },
  eunbi_kr: { evilName: 'Dark-Idol Eun-Bi', title: 'Daegu Ribbon Mirage', tagline: '"Cute satin pigtails, ruthless comeback!"', taunt: '"Waaah—my idol encore just swept you!"', aura: '#ec4899', accent: '#fbcfe8', badge: '🇰🇷😈' },
  jisu_kr: { evilName: 'Emerald-Macro Ji-Su', title: 'Suwon 4-Base Sovereign', tagline: '"Smooth midnight R&B and infinite economy!"', taunt: '"Four bases saturating—too late to stop me!"', aura: '#065f46', accent: '#6ee7b7', badge: '🇰🇷😈' },
  taehyun_kr: { evilName: 'FlashStar-Zero Tae-Hyun', title: '500-APM Seoul Final Boss', tagline: '"Peak Korean GSL execution!"', taunt: '"GG—welcome to the Korean server!"', aura: '#a16207', accent: '#fde047', badge: '🇰🇷😈' },
  bea_ph: { evilName: 'Mythic-Nova Bea', title: 'Cebu Savage Mage Queen', tagline: '"One combo—instant SAVAGE in Mobile Legends!"', taunt: '"Grabe! Queen City of the South takes the crown!"', aura: '#db2777', accent: '#f9a8d4', badge: '🇵🇭😈' },
  tala_ph: { evilName: 'Scarlet-Blade Tala', title: 'Davao Backline Assassin', tagline: '"In, triple-kill, out before you react!"', taunt: '"Astig! Davao speed never misses!"', aura: '#be123c', accent: '#fda4af', badge: '🇵🇭😈' },
  claire_ph: { evilName: 'Sweet-Hex Claire', title: 'Bacolod Smiling Tactician', tagline: '"Sweetest Ilongga smile, sneakiest victory!"', taunt: '"Aba! Namit gid—got your turret already!"', aura: '#ca8a04', accent: '#fef08a', badge: '🇵🇭😈' },
  kaye_ph: { evilName: 'Neon-Specs Kaye', title: 'Manila BGC Glitch Streamer', tagline: '"Chat clipped your defeat in 4K!"', taunt: '"OMG grabe—clipped and shipped straight to highlights!"', aura: '#7e22ce', accent: '#e9d5ff', badge: '🇵🇭😈' },
  bianca_ph: { evilName: 'Emerald-Crown Bianca', title: 'Makati Runway Sovereign', tagline: '"Couture elegance & absolute arena control!"', taunt: '"Bow to Makati royalty—flawless sweep!"', aura: '#065f46', accent: '#6ee7b7', badge: '🇵🇭😈' },
  joy_ph: { evilName: 'Mist-Siren Joy', title: 'Baguio Highland Guardian', tagline: '"Calm pine breeze, unkillable sustain!"', taunt: '"Ay sus—you couldn’t break through my heals!"', aura: '#047857', accent: '#a7f3d0', badge: '🇵🇭😈' },
  danica_ph: { evilName: 'Tidal-Storm Danica', title: 'Palawan Marksman Queen', tagline: '"Untouchable lagoon kiting!"', taunt: '"Ang galing—couldn’t even catch my wave!"', aura: '#0284c7', accent: '#67e8f9', badge: '🇵🇭😈' },
  marco_ph: { evilName: 'Lord-Steal Marco', title: 'MPL Manila Clutch Boss', tagline: '"Retribution stolen at 1 HP—LABAN LANG!"', taunt: '"GRABE SOLID!! Just stole your Lord!"', aura: '#b45309', accent: '#fcd34d', badge: '🇵🇭😈' },
  nadya_id: { evilName: 'MPL-Shadow Nadya', title: 'Jakarta Rose-Gold Empress', tagline: '"MPL Indonesia teamfight perfection!"', taunt: '"Wah, mantap banget! Full team wipe!"', aura: '#be123c', accent: '#fda4af', badge: '🇮🇩😈' },
  citra_id: { evilName: 'Batik-Viper Citra', title: 'Bandung Jungle Phantom', tagline: '"Your purple buff belongs to Bandung now!"', taunt: '"Mantap! Invaded your whole jungle!"', aura: '#c2410c', accent: '#fdba74', badge: '🇮🇩😈' },
  farah_my: { evilName: 'Orchid-Mirage Farah', title: 'Penang Silk Enchantress', tagline: '"Graceful combos sweeping the whole lane!"', taunt: '"Terbaik! Penang precision wins again!"', aura: '#6b21a8', accent: '#d8b4fe', badge: '🇲🇾😈' },
  mai_vn: { evilName: 'Lotus-Specs Mai', title: 'Hanoi Velvet Tactician', tagline: '"Quiet poise behind oval gold frames!"', taunt: '"Tuyệt vời! Every move was already foreseen!"', aura: '#be185d', accent: '#fbcfe8', badge: '🇻🇳😈' },
  ploy_th: { evilName: 'Lantern-Flame Ploy', title: 'Chiang Mai Golden Dancer', tagline: '"Dazzling sky-lantern combos!"', taunt: '"Sood yod! Lit up the whole arena!"', aura: '#b45309', accent: '#fde047', badge: '🇹🇭😈' },
  hsu_mm: { evilName: 'Golden-Spire Hsu', title: 'Yangon Late-Game Carry', tagline: '"Wait till 12 minutes—then nobody stops Yangon!"', taunt: '"Full build online—watch your turrets crumble!"', aura: '#a16207', accent: '#fef08a', badge: '🇲🇲😈' },
  chloe_sg: { evilName: 'Skyline-Ace Rachel', title: 'Marina Bay Grandmaster', tagline: '"Calculated Singapore precision—shiok lah!"', taunt: '"Wah, shiok lah! Cleanest win of the night!"', aura: '#0369a1', accent: '#7dd3fc', badge: '🇸🇬😈' },
  dara_kh: { evilName: 'Angkor-Star Dara', title: 'Siem Reap Emerald Marksman', tagline: '"Golden classical grace & razor-sharp aim!"', taunt: '"Swept every lane from Siem Reap!"', aura: '#047857', accent: '#6ee7b7', badge: '🇰🇭😈' },
  // Global Expansion 8 — MOBA, SC2/WC3 RTS, MTG & Hearthstone Shadow Rivals!
  mlbb_balmog_f: { evilName: 'Blood-Cyclone Brynja', title: 'Crimson Axe Berserker', tagline: '"Spinning straight through every tower!"', taunt: '"Lethal Axe incoming—nowhere to run!"', aura: '#b91c1c', accent: '#fca5a5', badge: '🪓😈' },
  mlbb_estelle_f: { evilName: 'Eclipse-Moon Estelle', title: 'Immortal Glade Healer', tagline: '"Try burning through triple Moon Bless!"', taunt: '"Full HP again—nice try!"', aura: '#047857', accent: '#6ee7b7', badge: '🌙😈' },
  mlbb_raphaela_f: { evilName: 'Fallen-Halo Raphaela', title: 'Blinding Dawn Seraphim', tagline: '"Holy Baptism stunning your whole duo!"', taunt: '"Frozen in golden light!"', aura: '#ca8a04', accent: '#fef08a', badge: '🪽😈' },
  mlbb_odetta_f: { evilName: 'Black-Swan Odetta', title: 'Shattered Aria Princess', tagline: '"One Swan Song clears the whole map!"', taunt: '"Dance inside my final crescendo!"', aura: '#1d4ed8', accent: '#93c5fd', badge: '🦢😈' },
  mlbb_zhaskor_f: { evilName: 'Omega-Spawn Zhasara', title: 'Kastiya Void Empress', tagline: '"Mega Nightmaric Spawn locking down mid!"', taunt: '"My Void Spawn just vaporized your tower!"', aura: '#6b21a8', accent: '#d8b4fe', badge: '👁️😈' },
  mlbb_pharsia_f: { evilName: 'Scarlet-Strike Pharsia', title: 'Sky Bombardment Queen', tagline: '"Four meteors from two screens away!"', taunt: '"Look up—Air Strike locked right on you!"', aura: '#9f1239', accent: '#fda4af', badge: '🦅😈' },
  mlbb_valen_f: { evilName: 'Cyclone-Fury Valeria', title: 'Dune Tempest Empress', tagline: '"Launched airborne into a turquoise wipe!"', taunt: '"Swept off your feet by my Windstorm!"', aura: '#0f766e', accent: '#5eead4', badge: '🌪️😈' },
  mlbb_fanny_f: { evilName: 'Zero-Wall Freya', title: '6-Cable Savage Assassin', tagline: '"Already zipped across the map twice!"', taunt: '"Blink and you miss my cables—SAVAGE!"', aura: '#0369a1', accent: '#7dd3fc', badge: '⚡😈' },
  mlbb_layla_f: { evilName: 'Hyper-Laser Lyra', title: 'Full-Build Eruditio Carry', tagline: '"Crit melting you from across the river!"', taunt: '"Malefic Bomb locked—goodnight!"', aura: '#be185d', accent: '#f9a8d4', badge: '🔫😈' },
  mlbb_kagura_f: { evilName: 'Phantom-Umbrella Kazuki', title: 'Yin-Yang Combo Master', tagline: '"Flicker-Umbrella pull straight into wipe!"', taunt: '"Caught beneath my Seimei Umbrella!"', aura: '#3730a3', accent: '#a5b4fc', badge: '☂️😈' },
  mlbb_balmog_m: { evilName: 'Dread-Axe Balmog', title: 'Bloody Cyclone Juggernaut', tagline: '"Nonstop spinning battleaxe mayhem!"', taunt: '"HAHA! Taste my Lethal Axe!"', aura: '#991b1b', accent: '#fca5a5', badge: '🪓😈' },
  mlbb_tigreon_m: { evilName: 'Obsidian-Shield Tigreon', title: 'Bush-Camp Implosion Tank', tagline: '"Ult-Flicker from the bush every single time!"', taunt: '"Five-man Implosion—nowhere to run!"', aura: '#1e3a8a', accent: '#93c5fd', badge: '🛡️😈' },
  mlbb_valen_m: { evilName: 'Gale-Sovereign Valen', title: 'Desert Hurricane Mage', tagline: '"Chain knock-ups straight out of the lane!"', taunt: '"Lost inside the hurricane already?"', aura: '#115e59', accent: '#5eead4', badge: '🌪️😈' },
  mlbb_zhaskor_m: { evilName: 'Void-Overlord Zhaskor', title: 'Kastiya Swarm King', tagline: '"Double psychic death-rays nonstop!"', taunt: '"Kneel before the Swarm of Kastiya!"', aura: '#581c87', accent: '#d8b4fe', badge: '👁️😈' },
  rts_zerg_f: { evilName: 'Primal-Queen Kerrisa', title: 'Char Swarm Empress', tagline: '"200/200 Zergling-Baneling flood on Creep!"', taunt: '"The Swarm consumes every base on this map!"', aura: '#6b21a8', accent: '#d8b4fe', badge: '🪳😈' },
  rts_terran_f: { evilName: 'Ghost-Nuke Nova-Lyn', title: 'Dominion Covert Sniper', tagline: '"Nuclear launch detected on your mineral line!"', taunt: '"Check for the red dot—too late!"', aura: '#0369a1', accent: '#7dd3fc', badge: '🚀😈' },
  rts_protoss_f: { evilName: 'Void-Executor Selendria', title: 'Golden Armada Matriarch', tagline: '"Chrono-Boosted Colossi & triple Psi Storm!"', taunt: '"En Taro Adun—witness Psionic Storm!"', aura: '#a16207', accent: '#fef08a', badge: '⚡😈' },
  rts_human_f: { evilName: 'Frost-Archmage Jaina-Lise', title: 'Dalaran Blizzard Queen', tagline: '"Water Elementals & endless Blizzard rain!"', taunt: '"Frozen solid before your army arrives!"', aura: '#1d4ed8', accent: '#93c5fd', badge: '🏰😈' },
  rts_orc_f: { evilName: 'Windwalk-Fury Garona', title: 'Horde Blademistress', tagline: '"Critical Strike Bladestorm straight out of stealth!"', taunt: '"LOK-TAR! Feel my Horde steel!"', aura: '#15803d', accent: '#86efac', badge: '🪓😈' },
  rts_nightelf_f: { evilName: 'Bloodmoon Tyrandelle', title: 'Starfall High Priestess', tagline: '"Endless Starfall raining from the night sky!"', taunt: '"Elune’s wrath clears the whole battlefield!"', aura: '#5b21b6', accent: '#c4b5fd', badge: '🌙😈' },
  rts_undead_f: { evilName: 'Banshee-Empress Sylvaris', title: 'Icecrown Scourge Queen', tagline: '"Black Arrow & skies dark with Frost Wyrms!"', taunt: '"Every expansion belongs to our Blight!"', aura: '#581c87', accent: '#e9d5ff', badge: '💀😈' },
  rts_terran_m: { evilName: 'Yamato-Marshal Jim', title: 'Hyperion Battlecruiser Boss', tagline: '"Battlecruiser operational—firing Yamato!"', taunt: '"Stimpack Marines rolling straight through!"', aura: '#0c4a6e', accent: '#7dd3fc', badge: '🚀😈' },
  rts_protoss_m: { evilName: 'Solar-Hierarch Artanir', title: 'Spear of Adun Commander', tagline: '"Orbital Strikes & unstoppable Zealot Charge!"', taunt: '"My life for Aiur—your base falls now!"', aura: '#854d0e', accent: '#fde047', badge: '⚡😈' },
  rts_orc_m: { evilName: 'Thunder-Warchief Thrallok', title: 'Chain-Lightning Shaman', tagline: '"Bloodlust Tauren & Feral Spirits charging!"', taunt: '"For the Horde—taste Chain Lightning!"', aura: '#14532d', accent: '#86efac', badge: '⚡😈' },
  rts_undead_m: { evilName: 'Lich-Prince Arthion', title: 'Frostmourne Death Knight', tagline: '"Death Coil bursts & unstoppable Unholy Aura!"', taunt: '"Frostmourne hungers—yield the field!"', aura: '#0e7490', accent: '#67e8f9', badge: '❄️😈' },
  mtg_green_ramp_f: { evilName: 'Titan-Bloom Sylva', title: 'Turn-4 Worldspine Ramp', tagline: '"14/14 Trample Wurm hitting before Turn 5!"', taunt: '"Ten Forests untapped—Craterhoof for lethal!"', aura: '#15803d', accent: '#86efac', badge: '🌲😈' },
  mtg_golgari_f: { evilName: 'Blight-Queen Vraskana', title: 'Golgari World-Eater Ramp', tagline: '"Dark Ritual + Overgrown Tomb unstoppable value!"', taunt: '"Putrefy your blocker, Eclipse World-Eater to face!"', aura: '#3f6212', accent: '#bef264', badge: '🍄😈' },
  mtg_selesnya_f: { evilName: 'Radiant-Swarm Emmara', title: 'Temple Garden Conclave', tagline: '"Infinite Angels, Titans & endless Lifelink!"', taunt: '"Too many tokens to even block!"', aura: '#4d7c0f', accent: '#d9f99d', badge: '🌸😈' },
  mtg_gruul_f: { evilName: 'Volcanic-Stomp Domria', title: 'Gruul Haste Behemoth', tagline: '"Haste Hydras & Shivan Dragons slamming early!"', taunt: '"Zero counterspells—PURE TRAMPLE SMASH!"', aura: '#c2410c', accent: '#fdba74', badge: '🌋😈' },
  mtg_simic_f: { evilName: 'Kraken-Surge Kiora', title: 'Simic Infinite Draw', tagline: '"Drawing half the deck while dropping Krakens!"', taunt: '"Ramp + Draw + Kraken—completely fair Magic!"', aura: '#0e7490', accent: '#67e8f9', badge: '🌊😈' },
  mtg_white_f: { evilName: 'Wrath-Angel Avacyn', title: 'Mono-White Board Lock', tagline: '"Indestructible Angels & Swords to Petals!"', taunt: '"Exiled your ace—Baneslayer swings for game!"', aura: '#a16207', accent: '#fef08a', badge: '☀️😈' },
  mtg_blue_f: { evilName: 'Two-Islands Tamiyo', title: 'Mono-Blue Counter Lock', tagline: '"Two untapped Islands—does that resolve?"', taunt: '"Unsummon, Frost Tide, Velvet Sphinx—my turn!"', aura: '#0369a1', accent: '#7dd3fc', badge: '💧😈' },
  mtg_black_f: { evilName: 'Veil-Sovereign Lilianne', title: 'Mono-Black Dark Ritual', tagline: '"Turn-1 Abyssal Demon & ruthless Doom Blades!"', taunt: '"Greatness at any cost—especially yours!"', aura: '#581c87', accent: '#d8b4fe', badge: '💀😈' },
  mtg_red_f: { evilName: 'Inferno-Bolt Chandria', title: 'Mono-Red Burn Blitz', tagline: '"Triple Lightning Bolt straight to face!"', taunt: '"Bolt, Bolt, Fireball—GG on Turn 4!"', aura: '#b91c1c', accent: '#fca5a5', badge: '🔥😈' },
  mtg_izzet_f: { evilName: 'Storm-Count Saheeli', title: 'Izzet Spellslinger Ace', tagline: '"Chaining 8 spells in one explosive turn!"', taunt: '"Storm count ten—catch this Fireball!"', aura: '#6d28d9', accent: '#e9d5ff', badge: '⚡😈' },
  mtg_dimir_f: { evilName: 'Nightmare-Spy Lazara', title: 'Dimir Shadow Control', tagline: '"Stole your best card and erased the rest!"', taunt: '"You never even saw the Dimir counter coming!"', aura: '#312e81', accent: '#a5b4fc', badge: '🌙😈' },
  mtg_boros_f: { evilName: 'Double-Combat Aurelia', title: 'Boros Blitz Warleader', tagline: '"Two combat phases before you blink!"', taunt: '"First Strike Angels sweeping straight through!"', aura: '#be123c', accent: '#fda4af', badge: '⚔️😈' },
  mtg_rakdos_f: { evilName: 'Carnival-Hex Judith', title: 'Rakdos Blood Showstopper', tagline: '"Ruthless speed & wicked stage pyrotechnics!"', taunt: '"What a blood-pumping encore—curtains for you!"', aura: '#9f1239', accent: '#fb7185', badge: '🩸😈' },
  mtg_azorius_f: { evilName: 'Gavel-Lock Lavinia', title: 'Azorius Verdict Arbiter', tagline: '"Wrath of Velvet resetting your entire plan!"', taunt: '"Your whole board is officially overruled!"', aura: '#1e40af', accent: '#93c5fd', badge: '🏛️😈' },
  mtg_orzhov_f: { evilName: 'Tithe-Empress Teysa', title: 'Orzhov Soul Taxation', tagline: '"Draining every point of life in silk couture!"', taunt: '"Pay the Syndicate tax—double Soul Drain!"', aura: '#334155', accent: '#e2e8f0', badge: '🕯️😈' },
  mtg_blue_m: { evilName: 'Mind-Erase Jacen', title: 'Telepath Control Master', tagline: '"Brainstorming straight to your defeat!"', taunt: '"Already read your whole hand—denied!"', aura: '#1d4ed8', accent: '#93c5fd', badge: '💧😈' },
  mtg_black_m: { evilName: 'Crimson-Lord Sorin', title: 'Ancient Vampire Planeswalker', tagline: '"Lifelink Nighthawks draining you dry!"', taunt: '"Centuries of mastery—effortless victory!"', aura: '#881337', accent: '#fda4af', badge: '🦇😈' },
  mtg_gruul_m: { evilName: 'Apex-Wurm Garruk', title: 'Primal Titan Summoner', tagline: '"Colossal Wurms trampling every blocker!"', taunt: '"BIGGER BEASTS ALWAYS WIN!"', aura: '#14532d', accent: '#86efac', badge: '🦖😈' },
  hs_ramp_druid_f: { evilName: '16-Mana Lunara', title: 'Ultimate Infestation Druid', tagline: '"Dropping 10-cost Titans on Turn 4!"', taunt: '"Ultimate Infestation—5 dmg, 6 Armor, Draw 3!"', aura: '#15803d', accent: '#86efac', badge: '🌿😈' },
  hs_control_warrior_f: { evilName: '100-Armor Valkyra', title: 'Fatigue Fortress Warrior', tagline: '"Good luck cracking through 80 Team Armor!"', taunt: '"Armor Up! You’ll fatigue before I lose 1 HP!"', aura: '#991b1b', accent: '#fca5a5', badge: '🛡️😈' },
  hs_tempo_mage_f: { evilName: 'Pyroblast Kaelith', title: 'Freeze-Burn Tempo Mage', tagline: '"Frozen solid then blasted with Fireballs!"', taunt: '"Frostbolt, Fireball, Flamestrike—GG!"', aura: '#0284c7', accent: '#7dd3fc', badge: '🔥😈' },
  hs_miracle_rogue_f: { evilName: '0-Mana Valeera', title: 'Shadowstep Miracle Rogue', tagline: '"Playing 10 cards in one dizzying turn!"', taunt: '"Watch your back—exact lethal from hand!"', aura: '#9f1239', accent: '#fda4af', badge: '🗡️😈' },
  hs_handlock_warlock_f: { evilName: 'Giant-Tap Nemsy', title: 'Double-Giant Handlock', tagline: '"10 cards in hand and two Giants on Turn 4!"', taunt: '"Heehee—Life Tap straight into lethal!"', aura: '#6b21a8', accent: '#d8b4fe', badge: '🔮😈' },
  hs_beast_hunter_f: { evilName: 'Krush-Face Alleria', title: 'Hyper-Face Beast Hunter', tagline: '"King Krush charging straight to Face!"', taunt: '"Me go Face—7/7 Dino lethal!"', aura: '#166534', accent: '#86efac', badge: '🐺😈' },
  hs_overload_shaman_f: { evilName: 'Bloodlust Morgala', title: 'Windfury Storm Shaman', tagline: '"Double Windfury + Bloodlust wipe!"', taunt: '"The elements will destroy your board!"', aura: '#0369a1', accent: '#7dd3fc', badge: '⚡😈' },
  hs_divine_paladin_f: { evilName: 'Sun-Kings Liadrin', title: 'Divine-Shield Buff Paladin', tagline: '"Blessing of Kings on every Recruit!"', taunt: '"Good luck popping all these Divine Shields!"', aura: '#a16207', accent: '#fef08a', badge: '🌟😈' },
  hs_control_priest_f: { evilName: 'Shadow-Nova Whitemane', title: 'High Inquisitor Priest', tagline: '"Infinite heals AND Psychic Scream!"', taunt: '"Arise, my champions—full HP again!"', aura: '#be185d', accent: '#f9a8d4', badge: '✨😈' },
  hs_plague_dk_f: { evilName: 'Rune-Plague Frostina', title: 'Acherus Frost Knightess', tagline: '"Obliterating boards with Lifesteal frost!"', taunt: '"Frozen solid—Soul Siphon for the win!"', aura: '#0e7490', accent: '#67e8f9', badge: '❄️😈' },
  hs_outcast_dh_f: { evilName: 'Fel-Rush Aranna', title: 'Outcast Blitz Huntress', tagline: '"Zero-cost Outcast bursts nonstop!"', taunt: '"Eye Beam Lifesteal—you were NOT prepared!"', aura: '#047857', accent: '#6ee7b7', badge: '😈😈' },
  hs_control_warrior_m: { evilName: 'Gorehowl Garrosh', title: 'Iron Armor Warlord', tagline: '"VICTORY OR DEATH—crushing every board!"', taunt: '"My Armor laughs at your puny combo!"', aura: '#7f1d1d', accent: '#fca5a5', badge: '🛡️😈' },
  hs_handlock_warlock_m: { evilName: 'Soul-Tap Guldan', title: 'Abyssal Handlock Lord', tagline: '"Your soul shall suffer—double Giant!"', taunt: '"Fearless Life Taps crush timid decks!"', aura: '#4c1d95', accent: '#d8b4fe', badge: '💀😈' },
  hs_ramp_druid_m: { evilName: 'Wild-Titan Malfurion', title: '16-Mana Archdruid', tagline: '"Nature rises against your entire board!"', taunt: '"Colossal Treants and Wurms every turn!"', aura: '#14532d', accent: '#86efac', badge: '🌳😈' },
  hs_outcast_dh_m: { evilName: 'Metamorph Illidron', title: 'Black Temple Demon Hunter', tagline: '"YOU ARE NOT PREPARED—7/5 Charge Lifesteal!"', taunt: '"Feel the hatred of ten thousand turns!"', aura: '#065f46', accent: '#6ee7b7', badge: '😈😈' }
};

const EVIL_PREFIXES = ['Shadow', 'Dark', 'Crimson', 'Nightmare', 'Chaos', 'Dread', 'Obsidian', 'Venom'];
const EVIL_TITLES = [
  'Mirror-Verse Nemesis',
  'Velvet Syndicate Boss',
  'Backstage Saboteur',
  'Neon Chaos Twin',
  'Midnight Stage Villain'
];
const EVIL_TAUNTS = [
  '"Aww, how cute—now watch the Evil Mirror team take over!"',
  '"Your MMR just climbed? Perfect—I love a worthy fight!"',
  '"No mercy in the 2v2 Arena, darlings—bring your A-game!"',
  '"Mirror, mirror on the stage… WE are the wickedest duo!"'
];

export function getEvilAlterEgo(charOrId) {
  const charDef =
    typeof charOrId === 'string'
      ? CHARACTERS.find((c) => c.id === charOrId) || { id: charOrId, name: charOrId, portrait: 'assets/images/elena.jpg', role: 'Star' }
      : charOrId || CHARACTERS[0];

  const first = (charDef.name || 'Star').split(' ')[0];
  const hash = Math.abs(String(charDef.id || first).split('').reduce((a, ch) => a * 31 + ch.charCodeAt(0), 17));
  const preset = EVIL_PRESETS[charDef.id];

  if (preset) {
    return {
      ...charDef,
      id: `evil_${charDef.id}`,
      baseId: charDef.id,
      isEvil: true,
      name: preset.evilName,
      short: preset.evilName.split(' ')[0],
      evilTitle: preset.title,
      tagline: preset.tagline,
      taunt: preset.taunt,
      aura: preset.aura,
      accent: preset.accent,
      badge: preset.badge
    };
  }

  const pref = EVIL_PREFIXES[hash % EVIL_PREFIXES.length];
  const isGerman = Boolean(charDef.speaksGerman || String(charDef.id || '').startsWith('de_'));
  const deTaunts = [
    '„Schau genau hin — mein dunkles Spiegelbild spielt doppelt so gnadenlos!“',
    '„Kein Erbarmen heute Nacht — zeig, ob du mich aufhalten kannst!“',
    '„Süßer Versuch… doch der Schatten regiert diese Bühne!“'
  ];
  return {
    ...charDef,
    id: `evil_${charDef.id}`,
    baseId: charDef.id,
    isEvil: true,
    name: `${pref} ${first}`,
    short: `${pref} ${first}`.slice(0, 12),
    evilTitle: isGerman ? 'Schatten-Spiegelbild' : EVIL_TITLES[hash % EVIL_TITLES.length],
    tagline: isGerman
      ? `„Das dunkle Spiegelbild von ${first} — doppelt so wild, null Regeln!“`
      : `"The dark reflection of ${first}—twice the sass, zero rules!"`,
    taunt: isGerman ? deTaunts[hash % deTaunts.length] : EVIL_TAUNTS[hash % EVIL_TAUNTS.length],
    aura: hash % 2 === 0 ? '#be123c' : '#7c3aed',
    accent: hash % 2 === 0 ? '#fb7185' : '#c084fc',
    badge: '😈'
  };
}

export function getEvilRivalDuo(arg1 = '', arg2 = '') {
  // Support BOTH getEvilRivalDuo(gameId, excludeId) AND legacy getEvilRivalDuo(excludeId)!
  const s1 = String(arg1 || '').trim();
  const s2 = String(arg2 || '').trim();
  const looksLikeGameId = Boolean(s2) || /^(arcade_|fetzer_|velvet_|spire|dust2|moba|zerg|magic|hearthstone|cs2|rts|pvz|wordle)/i.test(s1);
  const gameId = looksLikeGameId ? s1 : '';
  const rawExclude = looksLikeGameId ? s2 : s1;
  const baseExclude = rawExclude.replace(/^evil_/, '');
  const excluded = [rawExclude, baseExclude, 'freder'].filter(Boolean);

  // Strictly respect user's Spoken Languages filter + research-backed per-game country weighting!
  const allowedChars = filterCharactersBySpokenLanguages(CHARACTERS);
  const picked = pickRegionWeightedCharacters(allowedChars, gameId, {
    count: 2,
    excludeIds: excluded,
    preferRealCountryCast: true
  });
  let c1 = picked[0] || allowedChars.find((c) => !excluded.includes(c.id)) || allowedChars[0] || CHARACTERS[0];
  let c2 = picked[1] || allowedChars.find((c) => !excluded.includes(c.id) && c.id !== c1.id) || allowedChars[1] || c1;

  // In StarCraft 2 × Warcraft 3 RTS (arcade_zerg_2v2), give legendary Cannon Rushers PrintF & Gaulzi
  // PLUS iconic German RTS clans Team Goldmasters (SC2) & MonstarTrupp (WC3) a featured encounter rate!
  if (/zerg|rts/i.test(gameId)) {
    const rushPool = allowedChars.filter((c) => (c.id === 'printf' || c.id === 'gaulzi') && !excluded.includes(c.id));
    const gmPool = allowedChars.filter((c) => c.rtsClan === 'goldmasters' && !excluded.includes(c.id));
    const mtPool = allowedChars.filter((c) => c.rtsClan === 'monstartrupp' && !excluded.includes(c.id));
    const alreadySpecial =
      c1?.id === 'printf' || c1?.id === 'gaulzi' || c2?.id === 'printf' || c2?.id === 'gaulzi' ||
      Boolean(c1?.rtsClan) || Boolean(c2?.rtsClan);
    if (!alreadySpecial) {
      const roll = Math.random();
      if (roll < 0.12 && rushPool.length >= 2) {
        c1 = rushPool[0];
        c2 = rushPool[1];
      } else if (roll < 0.28 && rushPool.length > 0) {
        const chosenRusher = rushPool[Math.floor(Math.random() * rushPool.length)];
        if (Math.random() < 0.5) c1 = chosenRusher;
        else c2 = chosenRusher;
        if (c1.id === c2.id) c2 = allowedChars.find((c) => !excluded.includes(c.id) && c.id !== c1.id) || c2;
      } else if (roll < 0.44 && gmPool.length >= 2) {
        const shuf = [...gmPool].sort(() => Math.random() - 0.5);
        c1 = shuf[0];
        c2 = shuf.find((x) => x.id !== c1.id) || shuf[1];
      } else if (roll < 0.60 && mtPool.length >= 2) {
        const shuf = [...mtPool].sort(() => Math.random() - 0.5);
        c1 = shuf[0];
        c2 = shuf.find((x) => x.id !== c1.id) || shuf[1];
      }
    }
  }

  const toVoicedRival = (charDef) => {
    const preset = EVIL_PRESETS[charDef.id];
    const first = String(charDef.name || 'Rival').split(' ')[0];
    return {
      ...charDef,
      id: charDef.id,
      baseId: charDef.id,
      voiceCharId: charDef.id,
      isRival: true,
      isEvil: false,
      name: charDef.name,
      short: first,
      evilName: preset?.evilName || `Rival ${first}`,
      evilTitle: preset?.title || charDef.role || 'Arena Challenger',
      tagline: preset?.tagline || charDef.tagline || `"Ready for a real showdown?"`,
      taunt: preset?.taunt || EVIL_TAUNTS[0],
      aura: preset?.aura || charDef.accent || '#be123c',
      accent: preset?.accent || charDef.accent || '#fb7185',
      badge: charDef.flag || preset?.badge || '⚔️'
    };
  };

  return [toVoicedRival(c1), toVoicedRival(c2)];
}

export function ensureEvilMirrorState(state) {
  if (!state.evilMirror || typeof state.evilMirror !== 'object') {
    state.evilMirror = {
      enabledIds: {}, // charId -> true when user toggled Evil Mirror form in Cast!
      globalMirrorView: false,
      defeatedEvilCount: 0
    };
  }
  return state.evilMirror;
}

export function isCharInEvilMode(state, charId) {
  const em = ensureEvilMirrorState(state);
  return Boolean(em.globalMirrorView || em.enabledIds?.[charId]);
}

export function toggleCharEvilMode(state, charId) {
  const em = ensureEvilMirrorState(state);
  em.enabledIds[charId] = !em.enabledIds[charId];
  return Boolean(em.enabledIds[charId]);
}

export function toggleGlobalEvilMirror(state) {
  const em = ensureEvilMirrorState(state);
  em.globalMirrorView = !em.globalMirrorView;
  return em.globalMirrorView;
}
