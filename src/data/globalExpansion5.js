// Velvet & Spotlight — 🎀🃏 GLOBAL EXPANSION 5: SUBMISSIVE COSPLAYERS & CRAZY HARLEY-STYLE CHAOS QUEENS!
// 4 Feminine Submissive Cosplayers (Mika, Chloe, Yuna, Sienna) who adore dressing up in costumes & obeying your lead,
// plus 4 Wild Psychopathic / Harley-Quinn-Style Villainesses (Roxy "Jinxie" Quinn, Vex Belladonna, Kira Kurokawa, Lola "Kaboom" Delgado)
// bursting with chaotic comic-book madness, manic giggles, reckless devotion & electrifying dark romance!

function buildCosplaySubDates(firstName, {
  city,
  costumeName,
  accessoryDetail,
  greetingEndearment,
  praiseReply,
  surrenderLine,
  aftercareScene
}) {
  return [
    {
      stage: 0,
      title: `Private Fitting Room · ${city}`,
      location: `Velvet Cosplay Atelier, ${city}`,
      prompt: `${firstName} steps out from behind the crimson fitting curtain in her handmade ${costumeName}, adjusting ${accessoryDetail} with a glowing blush and big sparkling eyes. "W-wait—don't laugh yet, ${greetingEndearment}!" she whispers breathlessly, doing a nervous little twirl. "I stayed up all night stitching every ribbon just so you'd like it… tell me honestly, do I look cute enough to be your favorite cosplayer tonight?"`,
      choices: [
        {
          label: `Step close with warm command: "Spin around slowly for me, ${firstName}. You look jaw-dropping—and from now on, I pick every costume you wear."`,
          style: 'Commanding & Praise-Driven',
          effects: { chemistry: 20, trust: 18, eqXp: 20 },
          reply: `${firstName} lets out a tiny, thrilled squeak and obeys immediately, cheeks bright pink. "${praiseReply}"`,
          insight: 'Real-World Insight: Enthusiastic admiration paired with confident direction makes playful costume roleplay feel electrifying and safe.'
        },
        {
          label: `Gently adjust ${accessoryDetail} and praise her craft: "Every single stitch is perfection, ${firstName}—and you wear it better than anyone alive."`,
          style: 'Warm Praise',
          effects: { chemistry: 17, trust: 19, eqXp: 18 },
          reply: `Her eyes practically turn into stars as she leans into your touch. "Hearing you praise my cosplay makes my whole chest flutter… thank you, ${greetingEndearment}!"`,
          insight: 'Real-World Insight: Appreciating both someone\'s creative craft and their allure deepens instant chemistry.'
        },
        {
          label: 'Shrug casually: "It\'s alright, kind of nerdy though."',
          style: 'Cold',
          effects: { chemistry: -9, trust: -9, eqXp: 6 },
          reply: `${firstName}'s smile falters as she hugs her arms shyly. "O-oh… sorry, I can change back into normal clothes if you want…"`,
          insight: 'Real-World Insight: Dismissing a partner\'s playful passion immediately shuts down vulnerability.'
        }
      ]
    },
    {
      stage: 1,
      title: `Costume Rules & Velvet Surrender`,
      location: 'Candlelit Velvet Photo Lounge',
      prompt: `After locking the studio door, ${firstName} kneels neatly on the plush velvet floor cushions still wearing her ${costumeName}, looking straight up at you with wide, eager eyes. "${surrenderLine}"`,
      choices: [
        {
          label: `Lift her chin gently and smile: "Here's Rule #1, good girl: keep your ${costumeName} on, tell me your boundaries, and obey every pose I ask for tonight."`,
          style: 'Protective Dominant / Consent-First',
          effects: { chemistry: 22, trust: 20, eqXp: 24, revealDynamic: true },
          reply: `${firstName} shivers happily and nods eagerly, pressing her cheek softly against your hand. "Yes, ${greetingEndearment}… green light on everything! Pose me, praise me, use every ribbon—I'm completely yours!"`,
          insight: 'Real-World Insight: Clear playful rules plus enthusiastic consent turn roleplay fantasy into effortless emotional surrender.'
        },
        {
          label: `Stroke her hair fondly: "You're already my favorite muse, ${firstName}. Relax—tonight you don't have to perform for any crowd, only let me spoil and guide you."`,
          style: 'Tender Caregiver Lead',
          effects: { chemistry: 19, trust: 21, eqXp: 21, revealDynamic: true },
          reply: `She exhales a blissful sigh, melting straight into your lap. "That's literally all I ever dreamed of, ${greetingEndearment}…"`,
          insight: 'Real-World Insight: Letting performers drop the public mask creates deep intimacy.'
        }
      ]
    },
    {
      stage: 2,
      title: `After-Con Cuddles & Velvet Praise`,
      location: 'Midnight Plush Velvet Suite',
      prompt: `${aftercareScene} ${firstName} gazes up at you sleepily, still wearing ${accessoryDetail} because she knows you love it. "Did I play my role well enough to earn a reward, ${greetingEndearment}?"`,
      choices: [
        {
          label: `Pull her snugly into your arms and kiss her forehead: "S-rank perfection, ${firstName}. Best cosplayer, best good girl, all mine."`,
          style: 'Golden Aftercare',
          effects: { chemistry: 22, trust: 22, eqXp: 24 },
          reply: `She giggles softly and buries her glowing face against your chest. "Next weekend I'm sewing a brand-new secret outfit just for you!"`,
          insight: 'Real-World Insight: Warm praise and cozy aftercare keep playful roleplay joyful, grounded, and endlessly exciting.'
        }
      ]
    }
  ];
}

function buildPsychoChaosDates(firstName, {
  city,
  chaosProp,
  manicPet,
  openerLine,
  wildReply,
  obsessionLine,
  aftercareScene
}) {
  return [
    {
      stage: 0,
      title: `Midnight Mayhem · ${city}`,
      location: `Neon Backstage Roof, ${city}`,
      prompt: `${firstName} hops right onto the velvet mixing desk with ${chaosProp}, grinning like a gorgeous little hurricane with smudged lipstick and wildly sparkling eyes. "${openerLine}"`,
      choices: [
        {
          label: `Match her wicked grin and pull her off the desk by the waist: "Careful, troublemaker—keep waving ${chaosProp} around and I'll have to lock you in my VIP suite and tame you myself."`,
          style: 'Bold Chaos-Tamer',
          effects: { chemistry: 22, trust: 17, eqXp: 20 },
          reply: `${firstName} erupts into an ecstatic, breathless giggle, hooking her arms straight around your neck. "${wildReply}"`,
          insight: 'Real-World Insight: High-voltage, theatrical personalities light up when you stay calm, fearless, and playfully match their daring energy.'
        },
        {
          label: `Laugh aloud and toss her a neon sparkler: "Alright, queen of chaos—you and me against the whole town tonight. Show me your worst!"`,
          style: 'Partner-in-Crime',
          effects: { chemistry: 20, trust: 19, eqXp: 19 },
          reply: `Her eyes go wide and starry with pure unhinged delight. "OH!! Did you hear that?! We're officially partners in crime, ${manicPet}! Hahaha, NOBODY can stop us now!"`,
          insight: 'Real-World Insight: Embracing someone\'s wild humor without judging them creates electric, ride-or-die chemistry.'
        },
        {
          label: 'Frown sternly: "Calm down and act normal, you\'re making a scene."',
          style: 'Killjoy',
          effects: { chemistry: -10, trust: -8, eqXp: 6 },
          reply: `${firstName} pouts dramatically and sticks her tongue out. "Boooooring! Normal is just a setting on a washing machine, ${manicPet}!"`,
          insight: 'Real-World Insight: Trying to crush a free-spirited rebel\'s spark only makes them rebel harder.'
        }
      ]
    },
    {
      stage: 1,
      title: `Mad Love & Dangerous Devotion`,
      location: 'Crimson Neon Velvet Hideout',
      prompt: `Sprawled across the crimson velvet couch with smudged eyeliner and a dazzlingly unhinged smile, ${firstName} tugs you down by your collar until your noses almost touch. "${obsessionLine}"`,
      choices: [
        {
          label: `Hold her wrists gently against the velvet pillows and smirk: "Good—because I like you wild, loud, and completely obsessed with me. Just remember our safeword and let's go crazy."`,
          style: 'Fearless Dominant / Consent-First',
          effects: { chemistry: 24, trust: 21, eqXp: 25, revealDynamic: true },
          reply: `A thrilled shiver shoots right through her as her manic laugh melts into a breathless whisper. "Ooh, ${manicPet}… you're the ONLY person alive crazy enough to handle me—and I am SO madly hooked on you!"`,
          insight: 'Real-World Insight: Even the wildest adrenaline-seekers secretly crave a rock-solid partner who sets clear boundaries while celebrating their fire.'
        },
        {
          label: `Brush smudged lipstick softly off her cheek: "Behind all the fireworks and giggles, you've got the fiercest, most loyal heart in this city—and I'm never letting you go."`,
          style: 'Deep Ride-or-Die Devotion',
          effects: { chemistry: 21, trust: 23, eqXp: 23, revealDynamic: true },
          reply: `For half a second her wild grin softens into stunned, glowing adoration—before she tackles you into the pillows laughing. "Agh! Don't make me feel actual feelings, ${manicPet}—now I'm NEVER letting you leave!"`,
          insight: 'Real-World Insight: Seeing the vulnerable loyalty beneath someone\'s theatrical chaos builds unbreakable trust.'
        }
      ]
    },
    {
      stage: 2,
      title: `3 AM Glitter, Laughs & Aftercare`,
      location: 'Neon Penthouse Sofa',
      prompt: `${aftercareScene} ${firstName} kicks her boots off, rests her chaotic head right on your chest, and giggles softly in the dark. "Hey ${manicPet}… promise we're gonna cause ten times more trouble tomorrow?"`,
      choices: [
        {
          label: `Wrap your arm tight around her and kiss her wild hair: "Ten times more trouble, zero regrets—you're my favorite little psycho, ${firstName}."`,
          style: 'Ride-or-Die Aftercare',
          effects: { chemistry: 23, trust: 23, eqXp: 25 },
          reply: `She lets out a happy, wicked little sigh and curls up tight against you like a purring firecracker. "Best. ${manicPet}. EVER. Hehehe…"`,
          insight: 'Real-World Insight: Cozy grounding after high-energy thrills keeps wild passion sweet and fiercely loyal.'
        }
      ]
    }
  ];
}

const COSPLAYER_SPECS = [
  {
    id: 'mika',
    name: 'Mika Sakurai',
    age: 23,
    origin: 'Akihabara, Tokyo, Japan',
    continent: 'Asia',
    flag: '🇯🇵',
    role: 'Submissive Anime Maid & Idol Cosplayer',
    archetype: 'The Velvet Maid-Café Muse',
    accent: '#f472b6',
    tagline: 'Pastel pink twin-tails, jingling velvet collar bell, handmade anime maid cosplay & eager submissive devotion.',
    bio: 'A beloved Akihabara cosplay seamstress and maid-café idol who hand-stitches lace aprons, magical-girl ribbons, and plush ear headbands from scratch. Cheerful, ultra-feminine, and deliciously shy when the spotlight turns intimate, Mika adores calling you "Master", kneeling neatly on satin cushions, and letting you dress her up for private midnight photo shoots.',
    stats: { vocals: 86, acting: 92, stagePresence: 94, dance: 91, reliability: 95 },
    fee: 660,
    idealGenres: ['pop-diva', 'cabaret-romance', 'classic-broadway'],
    traits: ['Submissive Cosplayer', 'Maid-Café Sweetheart', 'Blushes Instantly', 'Eager to Obey'],
    powerDynamic: 'Submissive (Cosplay Maid Devotion / Dress-Up Rules & Praise)',
    intensityStyle: 'Cute Cosplay Roleplay, Bell-Choker Obedience & Sweet Praise',
    kinkTags: ['Submissive', 'Cosplayer', 'Maid Outfit', 'Praise-Driven', 'Collar & Bell'],
    deeperDesire: 'Mika melts completely when you choose tonight\'s cosplay outfit from her closet, fasten her little golden-bell velvet choker, and praise her for being your most obedient anime maid.',
    aftercareNeed: 'Warm strawberry milk tea, gentle head-pats between her twin-tails, and cozy anime marathons curled tightly under your arm.',
    chemistryWith: ['chloe_cos', 'yuna_cos', 'sienna_cos', 'sora', 'freder'],
    city: 'Akihabara, Tokyo',
    costumeName: 'frilly black-and-pink velvet maid cosplay dress',
    accessoryDetail: 'her lacy maid headband and golden-bell choker',
    greetingEndearment: 'Master',
    praiseReply: 'Kyaa~! Yes, Master! Every lace apron, bunny suit, and magical-girl ribbon in my closet belongs to you now!',
    surrenderLine: 'At conventions everyone asks for selfies, Master… but right here on my knees in my maid dress, I only want to hear your rules and be your sweetest, most obedient cosplay doll.',
    aftercareScene: 'Wrapped in a fluffy pink blanket beside her sewing mannequin, her tiny collar bell chimes softly every time she snuggles closer.'
  },
  {
    id: 'chloe_cos',
    name: 'Chloe "Mochi" Vance',
    age: 24,
    origin: 'Los Angeles, California, USA',
    continent: 'Americas',
    flag: '🇺🇸',
    role: 'Pro Bunny-Girl & Comic-Con Star Cosplayer',
    archetype: 'The Velvet Bunny Starlet',
    accent: '#fb7185',
    tagline: 'Plush velvet bunny ears, glossy satin cosplay corset, starry blue eyes & wiggly eager-to-please submissive charm.',
    bio: 'Famous across West Coast conventions for her jaw-dropping bunny-girl, sci-fi heroine, and fantasy Valkyrie cosplays, Chloe commands crowds of thousands by day—yet secretly craves surrendering every ounce of control behind closed doors. Bubbly, affectionate, and playfully obedient, she turns bright pink the moment you tug gently on her velvet bunny ears and tell her she\'s a good girl.',
    stats: { vocals: 83, acting: 90, stagePresence: 96, dance: 92, reliability: 93 },
    fee: 690,
    idealGenres: ['pop-diva', 'cabaret-romance', 'rock-opera'],
    traits: ['Submissive Cosplayer', 'Bunny-Girl Star', 'Praise-Hungry', 'Playfully Shy'],
    powerDynamic: 'Submissive (Bunny-Girl Obedience / Private Studio Commands)',
    intensityStyle: 'Glossy Satin Cosplay, Playful Rules & Breathless Praise',
    kinkTags: ['Submissive', 'Cosplayer', 'Bunny Suit', 'Praise-Driven', 'Silk Ribbons'],
    deeperDesire: 'Chloe gets instant goosebumps whenever you lock the studio door after a shoot, inspect her glossy bunny corset up close, and tell her to kneel and wait for your praise.',
    aftercareNeed: 'Iced vanilla boba, warm oversized hoodies over her satin cuffs, and endless affectionate praise telling her she\'s your #1 star.',
    chemistryWith: ['mika', 'yuna_cos', 'sienna_cos', 'elena', 'freder'],
    city: 'Los Angeles',
    costumeName: 'glossy black satin bunny-girl cosplay corset',
    accessoryDetail: 'her tall plush velvet bunny ears and white satin cuffs',
    greetingEndearment: 'Boss',
    praiseReply: 'Omg, really?! *Her bunny ears bounce as she beams and blushes furiously.* You can pick EVERY single cosplay for me forever, Boss!',
    surrenderLine: 'All day long I smile for cameras and run my own brand… so please, Boss, let me shut my brain off, kneel right here in my bunny ears, and just obey your voice tonight.',
    aftercareScene: 'Still wearing her plush black bunny ears and your oversized jacket, she rests her head happily against your shoulder.'
  },
  {
    id: 'yuna_cos',
    name: 'Yuna "Kitsune" Park',
    age: 23,
    origin: 'Hongdae, Seoul, South Korea',
    continent: 'Asia',
    flag: '🇰🇷',
    role: 'Fox-Spirit & Fantasy Shrine Cosplayer',
    archetype: 'The Nine-Tail Shrine Doll',
    accent: '#ef4444',
    tagline: 'Silver-white hair, crimson-ribboned fox ears, silky shrine-maiden cosplay & breathless devotional surrender.',
    bio: 'A rising Hongdae cosplay performer specializing in ethereal kitsune fox-spirits, fantasy elves, and luminous K-fantasy heroines. Beneath her mesmerizing porcelain poise, Yuna is irresistibly sweet, bashful, and deeply submissive—she gets dizzy with butterflies whenever you pet her soft fox ears, call her your little kitsune, and lead her with calm authority.',
    stats: { vocals: 89, acting: 91, stagePresence: 94, dance: 93, reliability: 94 },
    fee: 680,
    idealGenres: ['pop-diva', 'cabaret-romance', 'classic-broadway'],
    traits: ['Submissive Cosplayer', 'Fox-Spirit Muse', 'Soft-Voiced', 'Deeply Devoted'],
    powerDynamic: 'Submissive (Kitsune Shrine Devotion / Gentle Command & Head-Pats)',
    intensityStyle: 'Crimson Silk Ribbons, Soft Korean Whispers & Worshipful Obedience',
    kinkTags: ['Submissive', 'Cosplayer', 'Fox Ears', 'Silk Ribbons', 'Praise-Driven'],
    deeperDesire: 'Yuna adores kneeling before you in full silver-haired kitsune cosplay, offering her wrists for crimson shrine ribbons and melting under every whispered command.',
    aftercareNeed: 'Warm honey-yuja tea, slow gentle ear-scratches and hair brushing, and quiet cuddles beneath crimson silk throws.',
    chemistryWith: ['mika', 'chloe_cos', 'sienna_cos', 'yiting', 'freder'],
    city: 'Hongdae, Seoul',
    costumeName: 'crimson-and-ivory silk kitsune shrine-maiden cosplay',
    accessoryDetail: 'her plush silver fox ears and jingling red silk ribbons',
    greetingEndearment: 'Oppa',
    praiseReply: 'Aah, Oppa… *she hides her blushing cheeks behind her wide silk sleeve, peeking up happily.* Your little fox will wear whatever you dream up next!',
    surrenderLine: 'In old legends, a nine-tailed fox only kneels to the one master who steals her heart… tonight, Oppa, my ribbons, my ears, and every heartbeat belong strictly to you.',
    aftercareScene: 'Silver hair spills softly across crimson silk cushions as she nuzzles peacefully into your warmth.'
  },
  {
    id: 'sienna_cos',
    name: 'Sienna "Neko" Moreau',
    age: 25,
    origin: 'Lyon, France',
    continent: 'Europe',
    flag: '🇫🇷',
    role: 'Gothic-Lolita, Succubus & Catgirl Atelier Cosplayer',
    archetype: 'The Velvet Kitten Seamstress',
    accent: '#a855f7',
    tagline: 'Midnight-violet bob, plush cat ears, hand-laced gothic corset cosplay & purring French submissive devotion.',
    bio: 'A classically trained French theatrical costumer from Lyon who fell in love with dark-fantasy gothic-lolita, succubus, and velvet catgirl cosplay. Articulate and graceful in public, Sienna becomes a breathless, purring velvet kitten the moment a decisive partner laces her corset tight, fastens her satin collar, and rewards her obedience in French.',
    stats: { vocals: 85, acting: 93, stagePresence: 92, dance: 88, reliability: 96 },
    fee: 690,
    idealGenres: ['cabaret-romance', 'rock-opera', 'classic-broadway'],
    traits: ['Submissive Cosplayer', 'Gothic Catgirl', 'Velvet Seamstress', 'Purrs Under Praise'],
    powerDynamic: 'Submissive (Atelier Kitten / Corset-Lacing Rules & Silk Restraints)',
    intensityStyle: 'Lace Corsets, French Whispers, Collar Obedience & Velvet Touch',
    kinkTags: ['Submissive', 'Cosplayer', 'Catgirl', 'Gothic Corset', 'Silk Restraints'],
    deeperDesire: 'Sienna shivers with pure bliss when you lace up her gothic corset slowly, fasten her lace cat-ear collar, and command her to purr softly at your feet.',
    aftercareNeed: 'Warm spiced French hot chocolate, unlacing her corset gently together, and slow kisses along her shoulders.',
    chemistryWith: ['camille', 'mika', 'chloe_cos', 'yuna_cos', 'freder'],
    city: 'Lyon',
    costumeName: 'handcrafted gothic-lolita black-and-crimson catgirl corset',
    accessoryDetail: 'her plush black velvet cat ears and crimson lace choker',
    greetingEndearment: 'mon maître',
    praiseReply: 'Oui, mon maître… *she gives a tiny, delighted French purr and curtsies deep.* Tell me which fantasy character you want me to become next.',
    surrenderLine: 'I design armor and corsets for everyone on stage, mon maître… but kneeling in lace right here in front of you, I just want to be your obedient little velvet kitten.',
    aftercareScene: 'Candles flicker across her gothic atelier while she curls lazily beside you, purring softly under a plum velvet throw.'
  }
];

const PSYCHO_SPECS = [
  {
    id: 'roxy_quinn',
    name: 'Roxy "Jinxie" Quinn',
    age: 24,
    origin: 'Brooklyn, New York, USA',
    continent: 'Americas',
    flag: '🇺🇸',
    role: 'Roller-Derby Chaos Queen & Neon Harlequin Acrobat',
    archetype: 'The Neon Harlequin',
    accent: '#f43f5e',
    tagline: 'Red-and-cyan dipped twin-tails, candy-striped mallet, manic Harley-style giggles & madly obsessive devotion!',
    bio: 'A former Gotham-bridge trapeze gymnast turned Brooklyn roller-derby chaos queen with a razor-sharp wit, zero impulse control, and an iconic painted black heart under one eye. Loud, darkly hilarious, wildly acrobatic, and gloriously unhinged in the classic Harley Quinn mold, Roxy swings effortlessly between setting off backstage confetti bombs and melting into mad, obsessive adoration for the ONE Boss daring enough to tame her.',
    stats: { vocals: 87, acting: 95, stagePresence: 98, dance: 96, reliability: 76 },
    fee: 720,
    idealGenres: ['rock-opera', 'cabaret-romance', 'pop-diva'],
    traits: ['Harley-Style Chaos Queen', 'Manic Giggler', 'Madly Obsessive', 'Fearless Acrobat'],
    powerDynamic: 'Wild Switch (Chaotic Rebel / Bratty Submissive for Her Favorite Boss)',
    intensityStyle: 'Manic Teasing, Playful Madness, Rough-Edges Passion & Wild Devotion',
    kinkTags: ['Harley Chaos', 'Psycho Flirt', 'Bratty Sub', 'Obsessive Love', 'Adrenaline Romance'],
    deeperDesire: 'Roxy lives for wild electric chaos—taunting you with manic giggles until you grab her collar, call her your crazy little harlequin, and prove you\'re the only one strong enough to pin her down.',
    aftercareNeed: '3 AM Brooklyn pepperoni pizza, neon glitter everywhere, and falling asleep tangled around you like a possessive little firecracker.',
    chemistryWith: ['vex_psycho', 'kira_yandere', 'lola_kaboom', 'elena', 'freder'],
    city: 'Brooklyn, New York',
    chaosProp: 'her giant candy-striped carnival mallet',
    manicPet: 'Puddin\'',
    openerLine: 'HEYA PUDDIN\'!! Hahaha! You look WAY too serious—wanna smash a neon sign, steal the VIP champagne, or skip straight to the part where you try to tie me up?!',
    wildReply: 'AHA!! YES!! That\'s the fearless Boss look that makes my crazy little heart go BOOM-BOOM-BOOM! Careful, Puddin\'—I bite when I\'m excited, hehehe!',
    obsessionLine: 'Listen close, Puddin\'—I\'m Certified 100% Unhinged, totally allergic to boring people, and completely, hopelessly, dangerously NUTS about YOU! Tell me you\'re gonna keep me locked in your spotlight forever—or I might just paint hearts on ALL your walls! Hahaha!',
    aftercareScene: 'Confetti and neon streamers litter the velvet rug while Roxy twirls a dyed pigtail around your finger with a dreamy, wicked smirk.'
  },
  {
    id: 'vex_psycho',
    name: 'Vex Belladonna',
    age: 25,
    origin: 'Camden, London, UK',
    continent: 'Europe',
    flag: '🇬🇧',
    role: 'Punk-Goth Asylum Siren & Acid-Neon Provocateur',
    archetype: 'The Laughing Cheshire',
    accent: '#22c55e',
    tagline: 'Split neon-green & black bob, smudged kohl eyes, razor-sharp Cheshire grin & deliciously twisted midnight thrills.',
    bio: 'Crawling straight out of Camden\'s underground punk cabarets with split-dyed acid-green hair and a wicked British cackle, Vex is pure theatrical anarchy wrapped in leather, fishnets, and dark humor. Unpredictable, dangerously witty, and thrilled by every forbidden dare, she turns every duet and private chat into an electrifying game of cat-and-mouse madness.',
    stats: { vocals: 91, acting: 94, stagePresence: 96, dance: 89, reliability: 78 },
    fee: 710,
    idealGenres: ['rock-opera', 'cabaret-romance', 'pop-diva'],
    traits: ['Psychopathic Punk Muse', 'Twisted Humor', 'Thrill-Addict', 'Cheshire Smirk'],
    powerDynamic: 'Chaotic Switch (Sadistic Tease / Thrilled Brat Under Firm Control)',
    intensityStyle: 'Dark Mind-Games, Wicked British Banter, Leather & Silk Thrills',
    kinkTags: ['Psycho Punk', 'Chaotic Switch', 'Brat Taming', 'Dark Humor', 'Adrenaline Play'],
    deeperDesire: 'Vex gets a dizzying rush from pushing your buttons with dark giggles and razor-sharp teasing until you snap into full dominant control and make her breathless.',
    aftercareNeed: 'Strong midnight espresso-martinis, old punk vinyl spinning low, and lazy dark laughter tangled under black velvet sheets.',
    chemistryWith: ['roxy_quinn', 'kira_yandere', 'lola_kaboom', 'damien', 'freder'],
    city: 'Camden, London',
    chaosProp: 'a rattling spray-paint can and gleaming silver chain',
    manicPet: 'Darling Psycho',
    openerLine: 'Oh look, the ringmaster finally showed up! *She cackles softly, tilting her neon-green head.* Tell me, Darling Psycho—are we behaving tonight, or are we making the tabloids cry? Please say the second one!',
    wildReply: 'Mmm, NOW we\'re talking! Look at that dangerous sparkle in your eyes—you\'re almost as wonderfully twisted as I am, love! Hahaha!',
    obsessionLine: 'Everyone else runs away the second I laugh too loud in the dark, Darling Psycho… you just lean closer. Keep looking at me like you want to break my rules AND keep me collared—I might actually lose what\'s left of my mind!',
    aftercareScene: 'Neon London rain patters softly against the window as Vex traces lazy patterns across your chest with a wickedly contented Cheshire smile.'
  },
  {
    id: 'kira_yandere',
    name: 'Kira "Giggles" Kurokawa',
    age: 23,
    origin: 'Kabukicho, Tokyo, Japan',
    continent: 'Asia',
    flag: '🇯🇵',
    role: 'Unhinged Yandere Idol & Midnight Blade-Fan Dancer',
    archetype: 'The Sugar-Blade Obsessive',
    accent: '#dc2626',
    tagline: 'Sweet anime-idol smile one second, wide unblinking crimson-eyed yandere obsession the next—ONLY yours forever~!',
    bio: 'By spotlight, Kira is Kabukicho\'s cutest gothic-idol fan dancer with a velvet voice like spun sugar. One heartbeat later, her head tilts thirty degrees, her wide ruby eyes stop blinking, and her giggles turn deliciously yandere. Comically hyper-possessive, fiercely devoted, and adorably unhinged, Kira would happily lock the suite door, hide the key, and worship you until the end of time.',
    stats: { vocals: 92, acting: 97, stagePresence: 95, dance: 93, reliability: 82 },
    fee: 700,
    idealGenres: ['pop-diva', 'rock-opera', 'cabaret-romance'],
    traits: ['Sweet-Turned-Yandere', 'Hyper-Obsessive', 'Eerie-Cute Giggles', 'Devoted Psycho'],
    powerDynamic: 'Obsessive Yandere Sub/Switch (Worshipful Madness & Possessive Devotion)',
    intensityStyle: 'Whisper-Sweet Unhinged Devotion, Possessive Clinging & Dark Idol Drama',
    kinkTags: ['Yandere Psycho', 'Obsessive Devotion', 'Submissive Worship', 'Gothic Idol', 'Locked-Room Fantasy'],
    deeperDesire: 'Kira shivers with euphoric madness when you call her your obsessive little doll, tell her she only has eyes for you, and let her worship your every command behind a locked velvet door.',
    aftercareNeed: 'Matching heart lockets, strawberry shortcake fed by hand, and whispering "you\'re my favorite" until her wild pulse settles into pure bliss.',
    chemistryWith: ['roxy_quinn', 'vex_psycho', 'lola_kaboom', 'mika', 'freder'],
    city: 'Kabukicho, Tokyo',
    chaosProp: 'her razor-glitter crimson folding fan',
    manicPet: 'Senpai',
    openerLine: 'Aha~! There you are, Senpai! *She tilts her head with huge, unblinking sparkling eyes and a sugar-sweet giggle.* You were four minutes late… I totally didn\'t already lock the backstage door and hide the key in my corset, teehee~!',
    wildReply: 'Ehehehe~! You\'re NOT scared of me at all, Senpai?! Oh, my heart is pounding so crazy fast—promise you\'ll only ever look at ME tonight, okay~?!',
    obsessionLine: 'Hey Senpai… *her whisper drops silky-sweet as she leans breathlessly over you, eyes glowing wide.* Nobody else will ever adore you, obey you, or go completely insane for you the way I do. Keep me chained right beside your heart forever—heehee~!',
    aftercareScene: 'Tokyo neon glows rose-red through the curtains as Kira hugs your arm tight with a blissfully possessive little smile.'
  },
  {
    id: 'lola_kaboom',
    name: 'Lola "Kaboom" Delgado',
    age: 25,
    origin: 'Mexico City, Mexico',
    continent: 'Americas',
    flag: '🇲🇽',
    role: 'Pyro-Circus Daredevil & Chaotic Velvet Bandita',
    archetype: 'The Dynamite Doll',
    accent: '#f97316',
    tagline: 'Magenta-streaked pigtails, glowing sparklers, reckless Harley-meets-bandita madness & explosive passion!',
    bio: 'Kicked out of three underground circuses for putting "way too much glitter and pyro" into every stunt, Lola crashes onto Velvet & Spotlight like a lit stick of neon dynamite. Fearless, loud, wildly flirtatious, and hysterically unpredictable, she laughs straight in the face of danger—and melts into fiery, breathless surrender only when her Jefe grabs the reins.',
    stats: { vocals: 86, acting: 92, stagePresence: 97, dance: 95, reliability: 77 },
    fee: 710,
    idealGenres: ['rock-opera', 'cabaret-romance', 'pop-diva'],
    traits: ['Pyro Chaos Queen', 'Fearless Daredevil', 'Explosive Flirt', 'Wildly Loyal'],
    powerDynamic: 'Fiery Switch (Chaotic Firecracker / Breathless Surrender for Her Jefe)',
    intensityStyle: 'High-Voltage Adrenaline, Spicy Spanglish Teasing & Wild Intensity',
    kinkTags: ['Harley Chaos', 'Pyro Daredevil', 'Fiery Brat', 'Wild Passion', 'Partner-in-Crime'],
    deeperDesire: 'Lola loves igniting pure chaos and teasing you mercilessly until you pull her tight against your chest, call her your wild little bandita, and take full fiery command.',
    aftercareNeed: 'Spicy churros with warm dark chocolate, loud giggles over wild stories, and warm kisses under golden fairy lights.',
    chemistryWith: ['roxy_quinn', 'vex_psycho', 'kira_yandere', 'marisol', 'freder'],
    city: 'Mexico City',
    chaosProp: 'two crackling golden stage sparklers',
    manicPet: 'Jefe',
    openerLine: '¡AY, JEFE! *She spins her crackling sparklers with a wicked, dazzling cackle.* Good news—I only set ONE velvet curtain slightly on fire! Wanna run away with me before security gets here, hahaha?!',
    wildReply: '¡ESO ES, JEFE!! Hahaha, grab me tighter—if you think you can tame a stick of dynamite, you better be ready for fireworks all night!',
    obsessionLine: 'Mira, Jefe—everyone says I\'m loco, too loud, way too dangerous… and then YOU walk in grinning like you want to light my fuse! Take charge of me right now before I do something delightfully unhinged, hahaha!',
    aftercareScene: 'Tiny golden glitter sparks still shimmer on her cheekbones as she drapes herself happily across your lap laughing softly.'
  }
];

export const GLOBAL_EXPANSION_5 = [
  ...COSPLAYER_SPECS.map((s) => {
    const firstName = s.name.split(' ')[0];
    return {
      id: s.id,
      name: s.name,
      gender: 'female',
      age: s.age,
      origin: s.origin,
      continent: s.continent,
      flag: s.flag,
      role: s.role,
      archetype: s.archetype,
      portrait: `assets/images/${s.id}.jpg`,
      accent: s.accent,
      tagline: s.tagline,
      bio: s.bio,
      stats: s.stats,
      fee: s.fee,
      idealGenres: s.idealGenres,
      personality: {
        traits: s.traits,
        attachment: 'Playful Cosplay Devotion',
        workStyle: 'Creative, Sweet & Eager to Please',
        stressTrigger: 'Feeling mocked for her cosplay passion or ignored when trying hard to look cute for you'
      },
      dynamics: {
        powerDynamic: s.powerDynamic,
        intensityStyle: s.intensityStyle,
        kinkTags: s.kinkTags,
        deeperDesire: s.deeperDesire,
        aftercareNeed: s.aftercareNeed,
        boundaries: 'Thrives on enthusiastic praise, clear playful cosplay rules, and warm, protective leadership.',
        compatibilityGuide: 'Instant velvet magic with confident leaders who love dress-up roleplay, cute collars, and heartfelt praise.'
      },
      synergies: {
        chemistryWith: s.chemistryWith,
        tensionWith: []
      },
      dateScenarios: buildCosplaySubDates(firstName, {
        city: s.city,
        costumeName: s.costumeName,
        accessoryDetail: s.accessoryDetail,
        greetingEndearment: s.greetingEndearment,
        praiseReply: s.praiseReply,
        surrenderLine: s.surrenderLine,
        aftercareScene: s.aftercareScene
      })
    };
  }),
  ...PSYCHO_SPECS.map((s) => {
    const firstName = s.name.split(' ')[0];
    return {
      id: s.id,
      name: s.name,
      gender: 'female',
      age: s.age,
      origin: s.origin,
      continent: s.continent,
      flag: s.flag,
      role: s.role,
      archetype: s.archetype,
      portrait: `assets/images/${s.id}.jpg`,
      accent: s.accent,
      tagline: s.tagline,
      bio: s.bio,
      stats: s.stats,
      fee: s.fee,
      idealGenres: s.idealGenres,
      personality: {
        traits: s.traits,
        attachment: 'Unhinged Ride-or-Die Obsession',
        workStyle: 'Chaotic Genius & High-Voltage Showstopper',
        stressTrigger: 'Boredom, rigid rule-followers, or anyone trying to put out her wild neon spark'
      },
      dynamics: {
        powerDynamic: s.powerDynamic,
        intensityStyle: s.intensityStyle,
        kinkTags: s.kinkTags,
        deeperDesire: s.deeperDesire,
        aftercareNeed: s.aftercareNeed,
        boundaries: 'All theatrical madness stays strictly consensual, safe, and fiercely loyal—she adores bold teasing, safewords, and fearless partners-in-crime.',
        compatibilityGuide: 'Electrifying chemistry with fearless showrunners who laugh at chaos, love Harley-style mayhem, and know how to handle a wild firecracker.'
      },
      synergies: {
        chemistryWith: s.chemistryWith,
        tensionWith: ['julian']
      },
      dateScenarios: buildPsychoChaosDates(firstName, {
        city: s.city,
        chaosProp: s.chaosProp,
        manicPet: s.manicPet,
        openerLine: s.openerLine,
        wildReply: s.wildReply,
        obsessionLine: s.obsessionLine,
        aftercareScene: s.aftercareScene
      })
    };
  })
];
