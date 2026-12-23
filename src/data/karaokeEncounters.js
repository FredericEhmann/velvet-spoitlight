// Velvet & Spotlight — Voiced Karaoke Lounge Social Encounters (Meet, Bond, Flirt, Scout!)

export const KARAOKE_ENCOUNTERS = {
  elena: {
    favSongId: 'velvet-fever',
    barVibe: 'Sipping a dark espresso martini in the corner velvet booth, quietly tapping tempo on the marble.',
    introQuote: '"You actually know how to balance a vocal monitor," Elena says, sliding up to your host booth after her smoky jazz set, eyes warm under the ruby lights. "Half the hosts in this city drown singers in echo. Tell me—did you plan that spotlight cue just for me?"',
    choices: {
      craft: {
        label: '🎤 Talk vocal phrasing & offer to collaborate on a live cabaret showcase.',
        reply: '"You heard that phrasing shift in the bridge? Okay—you definitely have a real ear. Keep my number close."',
        effects: { trust: 10, chemistry: 3, morale: 8, statBoost: 'vocals', eqXp: 12 }
      },
      flirt: {
        label: '🥂 Lean in smoothly: "When someone owns a room like you just did, Elena, they get the best spotlight in the house."',
        reply: 'A slow, pleased smile curves her lips. "Smooth—and surprisingly steady. Buy me one more espresso martini after closing?"',
        effects: { trust: 6, chemistry: 12, morale: 8, eqXp: 14 }
      },
      friend: {
        label: '🤝 Laugh warmly: "Just good hosting! Grab a seat by the mixer anytime you want a chill night off-duty."',
        reply: '"Honestly, a zero-drama booth with good music sounds like heaven. Count me as a regular."',
        effects: { trust: 12, chemistry: 0, morale: 10, eqXp: 12 }
      }
    }
  },

  julian: {
    favSongId: 'crimson-ballad',
    barVibe: 'Observing the crowd from the bar rail with dry amusement, nursing a neat scotch.',
    introQuote: 'Julian sets the chrome mic down with effortless command, his smoky baritone still lingering over the hushed lounge. "Impressive room," he tells you, eyes sharp and approving. "You didn\'t lose control of the tempo once. Most karaoke hosts are glorified jukeboxes—you actually direct a crowd."',
    choices: {
      craft: {
        label: '🎤 Match his directness: "And you turned a 3-minute karaoke ballad into Broadway theater. Come read for my next cast."',
        reply: 'A crisp, amused nod. "Sharp eye and zero wasted words. Send me the sides—I\'m intrigued."',
        effects: { trust: 11, chemistry: 3, morale: 8, statBoost: 'acting', eqXp: 12 }
      },
      flirt: {
        label: '🥂 Hold his gaze calmly: "Careful, Julian—compliment my hosting like that and I might ask for a private encore."',
        reply: 'His steel-gray eyes glint with genuine intrigue. "Bold. Let\'s see if you hold your nerve over a drink after last call."',
        effects: { trust: 7, chemistry: 12, morale: 8, eqXp: 14 }
      },
      friend: {
        label: '🤝 Raise a glass: "Directing a rowdy midnight bar is basically rehearsal prep. Stick around—we\'ll trade war stories."',
        reply: 'He lets out a low, genuine laugh. "Fair point. Pour two more and tell me your worst opening-night disaster."',
        effects: { trust: 12, chemistry: 0, morale: 10, eqXp: 12 }
      }
    }
  },

  sora: {
    favSongId: 'rebel-anthem',
    barVibe: 'Drumming impatiently on a cocktail table in her leather moto jacket, eyeing the songbook.',
    introQuote: 'Sora jumps off the tiny stage still buzzing with adrenaline after shredding the rock anthem, grinning wide. "WHOA—your PA actually has real low-end!" she laughs, leaning over your booth. "I thought this place was all polite velvet ballads. You\'re way cooler than you look!"',
    choices: {
      craft: {
        label: '🎤 Grin back: "That vocal belt nearly blew my tweeter—let\'s put that voltage onto a real stage."',
        reply: '"Haha, YES! Book me somewhere loud and weird and I\'m totally in!"',
        effects: { trust: 10, chemistry: 4, morale: 10, statBoost: 'vocals', eqXp: 12 }
      },
      flirt: {
        label: '🥂 Tease right back: "Careful—keep singing like that in my lounge and I\'ll make you duet with me at midnight."',
        reply: 'Her smirk turns electric. "Oh, is that a challenge, host? Pick the track—I dare you to keep up!"',
        effects: { trust: 6, chemistry: 13, morale: 10, eqXp: 14 }
      },
      friend: {
        label: '🤝 Fist-bump over the mixer: "Anytime you want to test raw hooks on a live crowd, my mic is yours."',
        reply: '"Seriously?! Best karaoke host in the city—next round of spicy fries is on me!"',
        effects: { trust: 12, chemistry: 0, morale: 12, eqXp: 12 }
      }
    }
  },

  damien: {
    favSongId: 'golden-duet',
    barVibe: 'Charming three tables at once near the velvet rail while eyeing the stage lights.',
    introQuote: 'Damien takes a theatrical bow as the lounge erupts, then glides smoothly to your host console with a dazzling smile. "Magnifique, mon cœur! You lit that chorus like a Parisian cabaret," he says warmly. "Tell me—do you always turn ordinary Tuesdays into magic?"',
    choices: {
      craft: {
        label: '🎤 Praise his crowd work: "You had every booth eating out of your hand before verse two. Let\'s talk headline events."',
        reply: '"Ah, you recognize real showmanship! Give me a real spotlight and we\'ll sell out the block."',
        effects: { trust: 10, chemistry: 4, morale: 10, statBoost: 'stagePresence', eqXp: 12 }
      },
      flirt: {
        label: '🥂 Smile warmly: "Only when someone steals the whole spotlight—care to steal a booth with me after the next set?"',
        reply: 'His dark eyes sparkle with delighted heat. "Try and stop me. Save the velvet corner for us."',
        effects: { trust: 6, chemistry: 13, morale: 10, eqXp: 14 }
      },
      friend: {
        label: '🤝 Laugh easily: "With a wingman like you hyping the room, hosting is effortless—come hang out behind the desk!"',
        reply: '"Haha, deal! You queue the bangers and I\'ll keep the crowd cheering all night!"',
        effects: { trust: 12, chemistry: 0, morale: 12, eqXp: 12 }
      }
    }
  },

  nadia: {
    favSongId: 'velvet-fever',
    barVibe: 'Seated in the VIP ruby booth reviewing notes—yet humming along to every classic hook.',
    introQuote: 'Nadia steps down from the spotlight without a hair out of place, having just stunned the bar with a scorching mezzo belt. "Not bad at all," she remarks, dark eyes measuring you approvingly. "Clean rotation, zero dead air, strong bar margins. You run a tight room."',
    choices: {
      craft: {
        label: '🎤 Speak her language: "High standards build loyal rooms—and a voice like yours belongs on my mainstage roster."',
        reply: 'She smiles sharply, clearly impressed. "Direct, observant, and ambitious. Let\'s talk over espresso soon."',
        effects: { trust: 11, chemistry: 3, morale: 8, statBoost: 'reliability', eqXp: 14 }
      },
      flirt: {
        label: '🥂 Match her poise: "Hearing approval from you is thrilling, Nadia—let me pour you something worthy of that encore."',
        reply: 'One manicured brow arches with wicked amusement. "Charming composure. Keep that up and you\'ll earn a private table."',
        effects: { trust: 7, chemistry: 12, morale: 8, eqXp: 14 }
      },
      friend: {
        label: '🤝 Toast as peers: "Appreciate a pro noticing the logistics! Anytime you want to unwind off the clock, VIP booth is yours."',
        reply: '"Now that is smart hospitality. I\'ll gladly take you up on it."',
        effects: { trust: 12, chemistry: 0, morale: 10, eqXp: 12 }
      }
    }
  },

  leo: {
    favSongId: 'golden-duet',
    barVibe: 'Wiping glasses near the bar edge, nervously holding a karaoke slip until midnight.',
    introQuote: 'The room is still buzzing from Leo\'s velvety, effortless tenor. He walks back to your booth rubbing the back of his neck with a disarming grin. "Whoa... thanks for dropping the reverb just right on that high note," he says sincerely. "I almost chickened out before you called my name."',
    choices: {
      craft: {
        label: '🎤 Encourage him warmly: "You silenced a crowded lounge, Leo. You\'ve got a Broadway voice—let me help you showcase it."',
        reply: 'His eyes light up with genuine disbelief and gratitude. "Seriously? Man, nobody\'s ever believed in my voice like that. I\'m in!"',
        effects: { trust: 12, chemistry: 4, morale: 12, statBoost: 'stagePresence', eqXp: 14 }
      },
      flirt: {
        label: '🥂 Smile softly: "Glad you didn\'t chicken out—that voice gave me chills. Sing another one just for me later?"',
        reply: 'A warm blush hits his cheeks and his grin melts wide. "For you? Anytime you want, honestly."',
        effects: { trust: 8, chemistry: 12, morale: 10, eqXp: 14 }
      },
      friend: {
        label: '🤝 Clap his shoulder: "Anytime nerves hit, just look over at the booth—I\'ve got your back on every set, buddy."',
        reply: '"Best host in town, hands down. Let me make you a fresh espresso after closing!"',
        effects: { trust: 13, chemistry: 0, morale: 12, eqXp: 12 }
      }
    }
  },

  camille: {
    favSongId: 'crimson-ballad',
    barVibe: 'Draped in midnight velvet near the candlelit side stage, watching singers like a film director.',
    introQuote: 'Camille turns a simple karaoke track into hypnotic noir cinema, then strolls unhurriedly to your booth, crimson lips curving. "Delicious acoustics," she murmurs, green eyes glittering. "A karaoke lounge is the most honest theater in the city—everyone reveals who they truly are at a microphone."',
    choices: {
      craft: {
        label: '🎤 Engage her artistry: "You didn\'t even need a script to mesmerize the room. Come headline an original production with me."',
        reply: '"Ooh, an agent who craves real shadow and truth? Consider me wonderfully tempted."',
        effects: { trust: 10, chemistry: 4, morale: 8, statBoost: 'acting', eqXp: 12 }
      },
      flirt: {
        label: '🥂 Play along smoothly: "And what did you just reveal at my mic, Camille?"',
        reply: 'She leans just close enough to make the air hum. "Come find me on the rooftop terrace and find out, darling."',
        effects: { trust: 6, chemistry: 13, morale: 8, eqXp: 14 }
      },
      friend: {
        label: '🤝 Laugh warmly: "True—you see more human drama at midnight karaoke than at half the festivals. Pull up a chair!"',
        reply: '"Gladly. Let\'s critique the next heartbreak ballad like snobby Parisian directors."',
        effects: { trust: 12, chemistry: 0, morale: 10, eqXp: 12 }
      }
    }
  },

  marcus: {
    favSongId: 'neon-heartbreak',
    barVibe: 'Bobbing to the bassline by the bar, cheering on shy first-timers louder than anyone else.',
    introQuote: 'Marcus wraps up an infectious, groove-heavy performance that had half the booths dancing, chuckling smoothly as he hands back the mic. "Yo, this lounge has real soul!" he beams. "You actually protect nervous singers and keep the rhythm moving. Respect."',
    choices: {
      craft: {
        label: '🎤 Talk shop enthusiastically: "You got the whole floor moving in thirty seconds—I need a choreographer with your command!"',
        reply: 'He grins wide, tapping the booth. "Say less! Bring me a cast with heart and we\'ll raise the roof."',
        effects: { trust: 11, chemistry: 3, morale: 10, statBoost: 'dance', eqXp: 12 }
      },
      flirt: {
        label: '🥂 Smile with playful heat: "Smooth voice, smoother footwork—save a slow groove for me when the crowd thins out?"',
        reply: 'His warm bass laugh rumbles softly. "Oh, I\'ve already got the perfect vinyl queued in my head."',
        effects: { trust: 7, chemistry: 12, morale: 10, eqXp: 14 }
      },
      friend: {
        label: '🤝 Bump fists: "Love having someone who hypes the rookies! First drink\'s always on the house for you, Marcus."',
        reply: '"Haha, careful—keep treating me like family and I\'ll be here every Friday night!"',
        effects: { trust: 13, chemistry: 0, morale: 12, eqXp: 12 }
      }
    }
  },

  amara: {
    favSongId: 'velvet-fever',
    barVibe: 'Radiant in burnt-gold silk near the stage apron, tapping Afro-soul polyrhythms on her glass.',
    introQuote: 'Amara hands back the microphone after bringing the entire lounge to its feet with a thunderous soul run. "Aha! Now THAT is how you mix a vocal monitor!" she beams, sliding up to your booth. "You kept the whole room pulsing—who taught you to read a crowd like a Lagos bandleader?"',
    choices: {
      craft: {
        label: '🎤 Praise her powerhouse belt: "You nearly lifted the roof off my lounge, Amara—come headline my mainstage roster!"',
        reply: '"A smart agent who spots real fire on sight! Send the contract details—let\'s make noise."',
        effects: { trust: 11, chemistry: 4, morale: 10, statBoost: 'vocals', eqXp: 13 }
      },
      flirt: {
        label: '🥂 Match her radiant warmth: "Only learned by watching queens like you own the room—stay for a drink after closing?"',
        reply: 'Her laugh rings like warm gold. "Oh, bold and charming! Pour something spiced and let\'s talk."',
        effects: { trust: 7, chemistry: 13, morale: 10, eqXp: 14 }
      },
      friend: {
        label: '🤝 Grin wide: "Anytime you want to jam live with a killer crowd, my mic and percussion monitor are yours!"',
        reply: '"Deal! I\'m bringing my bandmates next Friday—we\'re turning your bar into Lagos!"',
        effects: { trust: 13, chemistry: 0, morale: 12, eqXp: 12 }
      }
    }
  },

  rafael: {
    favSongId: 'golden-duet',
    barVibe: 'Smiling warmly near the candlelit bar in emerald silk, swaying effortlessly to every song.',
    introQuote: 'Rafael steps down from the tiny karaoke stage after turning a classic duet into pure Rio magic, grinning warmly as he leans on your host desk. "Opa! You lit that bridge with warm amber right on my guitar riff," he laughs. "You\'ve got rhythm in your bones, host!"',
    choices: {
      craft: {
        label: '🎤 Talk showcraft: "Half the lounge was swaying before verse two—imagine what you\'d do in a full musical production!"',
        reply: '"Say the word and I\'ll bring Rio heat straight onto your stage!"',
        effects: { trust: 10, chemistry: 4, morale: 10, statBoost: 'dance', eqXp: 12 }
      },
      flirt: {
        label: '🥂 Smile playfully: "That voice was dangerously smooth, Rafael—owe me a slow dance after last call?"',
        reply: 'His dark eyes flash with delighted heat. "You don\'t even have to ask twice, meu bem."',
        effects: { trust: 6, chemistry: 13, morale: 10, eqXp: 14 }
      },
      friend: {
        label: '🤝 Laugh warmly: "Best vibe-setter in the whole lounge! Come hang by the console anytime you want free espresso."',
        reply: '"Free espresso and great tunes? You just made a permanent regular!"',
        effects: { trust: 13, chemistry: 0, morale: 12, eqXp: 12 }
      }
    }
  },

  priya: {
    favSongId: 'golden-duet',
    barVibe: 'Glowing in royal-magenta velvet at a side booth, humming classical runs softly between songs.',
    introQuote: 'Priya steps off stage after weaving a breathtaking classical vocal ornament into the finale that left the whole room cheering. "Oh, thank you for keeping the room so warm and hushed on the bridge!" she smiles radiantly at your booth. "I rarely feel that safe letting loose on a karaoke mic."',
    choices: {
      craft: {
        label: '🎤 Celebrate her voice: "That classical vocal run stopped time, Priya. I want you leading my next musical cast."',
        reply: 'Her eyes light up with pure joy. "You really heard the fusion potential? Let\'s definitely talk!"',
        effects: { trust: 11, chemistry: 4, morale: 10, statBoost: 'vocals', eqXp: 13 }
      },
      flirt: {
        label: '🥂 Speak warmly: "With a voice and presence like yours, Priya, the whole room couldn\'t look away—especially me."',
        reply: 'A soft, glowing blush warms her cheeks. "Careful—keep praising me like that and I won\'t leave your booth all night."',
        effects: { trust: 7, chemistry: 13, morale: 10, eqXp: 14 }
      },
      friend: {
        label: '🤝 Offer warm hospitality: "Protecting singers is rule one here! Grab a chair anytime you want a zero-stress night out."',
        reply: '"Best host in the city—I\'ll bring cardamom tea next time we hang out!"',
        effects: { trust: 13, chemistry: 0, morale: 12, eqXp: 12 }
      }
    }
  },

  minjae: {
    favSongId: 'neon-heartbreak',
    barVibe: 'Tucked quietly under a dark cap in the corner booth, watching the synth-pop tracklist with a dry smirk.',
    introQuote: 'Min-Jae slips off stage after casually delivering arena-grade synth-pop vocals that made half the bar drop their drinks. He leans calmly against your console, amused. "Not a single phone camera shoved in my face while I sang," he murmurs. "You actually keep a classy room."',
    choices: {
      craft: {
        label: '🎤 Respect his craft: "Zero cameras, pure live vocals—if you\'re ready for raw mainstage theater, my casting studio is open."',
        reply: 'His sharp eyes glint with real interest. "Live theater with zero idol gimmicks? Send me a time."',
        effects: { trust: 12, chemistry: 3, morale: 10, statBoost: 'stagePresence', eqXp: 13 }
      },
      flirt: {
        label: '🥂 Match his dry charm: "You walked into my lounge incognito and still stole the whole night, Min-Jae. Drink after closing?"',
        reply: 'A genuine, wicked smirk breaks through his cool poise. "Caught red-handed. Keep the private booth open."',
        effects: { trust: 7, chemistry: 13, morale: 10, eqXp: 14 }
      },
      friend: {
        label: '🤝 Keep it chill: "Strict no-paparazzi vibe in here—pull up a stool anytime you just want to sing in peace."',
        reply: 'He visibly relaxes, nodding warmly. "Appreciate that more than you know. I\'ll be back."',
        effects: { trust: 13, chemistry: 0, morale: 12, eqXp: 12 }
      }
    }
  },

  talia: {
    favSongId: 'rebel-anthem',
    barVibe: 'Leaning comfortably by the stage rail in sleek black velvet, cheering loudly for nervous singers.',
    introQuote: 'Talia roars through the rock anthem with electrifying Pacific thunder, grinning wide as she claps your booth counter. "Chur! That sound system actually punches!" she laughs warmly. "Love how you hyped up the shy kid before me—good hosts are rare as gold."',
    choices: {
      craft: {
        label: '🎤 Pitch boldly: "That contralto belt plus your stage command? Come anchor my next rock-opera cast, Talia!"',
        reply: '"A rock opera with real bite? Hell yes—let\'s talk dates!"',
        effects: { trust: 11, chemistry: 4, morale: 10, statBoost: 'vocals', eqXp: 13 }
      },
      flirt: {
        label: '🥂 Match her bold energy: "You nearly blew the speakers out and looked incredible doing it—buy you a drink off the clock?"',
        reply: 'Her fierce warm grin widens with spark. "Like your nerve, boss. Pour two!"',
        effects: { trust: 7, chemistry: 13, morale: 10, eqXp: 14 }
      },
      friend: {
        label: '🤝 Bump fists: "Love having someone who cheers on the underdogs! First round\'s always on me, Talia."',
        reply: '"Legend! You\'ve got a loyal regular right here."',
        effects: { trust: 13, chemistry: 0, morale: 12, eqXp: 12 }
      }
    }
  },

  viktor: {
    favSongId: 'crimson-ballad',
    barVibe: 'Seated alone in dramatic shadow near the rear mezzanine, nursing black espresso with razor focus.',
    introQuote: 'Viktor sets the microphone cleanly into its cradle after delivering a chilling, velvet-dark baritone ballad that hushed every table. "Unexpected," he observes smoothly at your booth, ice-blue eyes measuring you. "You dimmed the room lights right before the final refrain. Someone here understands dramatic shadow."',
    choices: {
      craft: {
        label: '🎤 Speak with crisp respect: "Your baritone turned a lounge song into high noir. Come score and star in my next production."',
        reply: 'He inclines his head with rare approval. "A producer with taste. Send me the concept."',
        effects: { trust: 11, chemistry: 3, morale: 8, statBoost: 'acting', eqXp: 13 }
      },
      flirt: {
        label: '🥂 Hold his intense gaze: "Dramatic shadow suits you, Viktor—care to stay for a quiet nightcap once the crowd clears?"',
        reply: 'A slow, enigmatic smile touches his mouth. "Intriguing invitation. I accept."',
        effects: { trust: 7, chemistry: 13, morale: 8, eqXp: 14 }
      },
      friend: {
        label: '🤝 Nod appreciatively: "Atmosphere is half the art—anytime you want a candlelit corner to unwind, it\'s yours."',
        reply: '"Civilized hospitality. I shall return."',
        effects: { trust: 12, chemistry: 0, morale: 10, eqXp: 12 }
      }
    }
  },

  valentina: {
    favSongId: 'crimson-ballad',
    barVibe: 'Dazzling in scarlet satin near the candlelight, watching the stage like a Buenos Aires cabaret star.',
    introQuote: 'Valentina sets the microphone down after turning a slow ballad into a smoldering tango drama that left every table breathless. "Ay, what a sound system!" she laughs, leaning smoothly over your booth. "You kept the whole room hooked on every silence—impressive host."',
    choices: {
      craft: {
        label: '🎤 Praise her firepower: "You turned a three-minute karaoke song into opening night in Buenos Aires—join my roster!"',
        reply: '"A casting agent with actual fire in their eyes? Send me the details, darling."',
        effects: { trust: 11, chemistry: 4, morale: 10, statBoost: 'stagePresence', eqXp: 13 }
      },
      flirt: {
        label: '🥂 Hold her dark gaze boldly: "Half the lounge forgot how to breathe during your chorus, Valentina—myself included."',
        reply: 'Her crimson lips curve into a slow, electric smile. "Bold confession. Buy me a Malbec after closing and say that again."',
        effects: { trust: 7, chemistry: 13, morale: 10, eqXp: 14 }
      },
      friend: {
        label: '🤝 Raise a glass: "Anytime you want a fiery crowd and great acoustics, my stage is yours!"',
        reply: '"Deal! Expect me here every weekend, amigo!"',
        effects: { trust: 13, chemistry: 0, morale: 12, eqXp: 12 }
      }
    }
  },

  freya: {
    favSongId: 'neon-heartbreak',
    barVibe: 'Poised in champagne silk at the velvet mezzanine rail, listening to the mix with crisp Stockholm precision.',
    introQuote: 'Freya glides back to your host console after floating an ethereal synth-pop soprano across the hushed lounge. "Remarkably clean EQ," she observes with a serene, knowing smile. "Zero feedback, warm velvet highs—clearly you take pride in your craft."',
    choices: {
      craft: {
        label: '🎤 Talk soundcraft: "Your vocal texture turned synth-pop into pure cinema, Freya—come produce and star with my studio."',
        reply: 'Her ice-blue eyes glint with genuine interest. "Rare to meet someone who hears nuance. Let us talk soon."',
        effects: { trust: 12, chemistry: 3, morale: 10, statBoost: 'vocals', eqXp: 13 }
      },
      flirt: {
        label: '🥂 Smile warmly: "Hearing a compliment from you feels like winning an award, Freya—stay for a chilled champagne?"',
        reply: 'A subtle, captivating smile warms her lips. "Poised and charming. Pour two flutes."',
        effects: { trust: 7, chemistry: 13, morale: 10, eqXp: 14 }
      },
      friend: {
        label: '🤝 Welcome her warmly: "Audio nerds stick together—pull up a stool by the mixer anytime you want to unwind."',
        reply: '"A calm booth and great sound? Count me in."',
        effects: { trust: 13, chemistry: 0, morale: 12, eqXp: 12 }
      }
    }
  },

  mateo: {
    favSongId: 'golden-duet',
    barVibe: 'Radiating warm Madrid charm near the velvet bar in burgundy silk, clapping rhythm for every singer.',
    introQuote: 'Mateo takes a playful bow as the booths erupt in cheers after his passionate tenor duet, grinning warmly as he strolls over to your booth. "¡Bravo, host! You kept the whole room glowing like midnight in Madrid!"',
    choices: {
      craft: {
        label: '🎤 Pitch boldly: "Your voice and rhythm had the whole bar clapping in sync—I need you headlining my musical stage!"',
        reply: '"¡Con mucho gusto! Show me a bold script and I\'ll bring pure Spanish fire."',
        effects: { trust: 11, chemistry: 4, morale: 10, statBoost: 'dance', eqXp: 13 }
      },
      flirt: {
        label: '🥂 Smile with warm spark: "That voice was dangerously seductive, Mateo—owe me a private encore after closing?"',
        reply: 'His dark eyes smolder with delighted warmth. "For you, cariño? Anytime you ask."',
        effects: { trust: 7, chemistry: 13, morale: 10, eqXp: 14 }
      },
      friend: {
        label: '🤝 Clap his shoulder: "Best crowd-hype guy in the building! First drink\'s always on the house for you, Mateo."',
        reply: '"Haha, careful—keep treating me like royalty and I\'ll never leave!"',
        effects: { trust: 13, chemistry: 0, morale: 12, eqXp: 12 }
      }
    }
  },

  zayn: {
    favSongId: 'velvet-fever',
    barVibe: 'Relaxed in obsidian satin beneath warm amber booth lighting, soaking in the lounge atmosphere.',
    introQuote: 'Zayn returns the chrome microphone after delivering a hypnotic, velvety baritone jazz set that made the whole lounge lean in. "Exquisite hospitality," he tells you smoothly, amber eyes warm with approval. "From the warm footlights to the smooth rotation—you run this lounge like Cairo\'s finest."',
    choices: {
      craft: {
        label: '🎤 Talk vision: "Your smooth baritone and natural command belong on a flagship stage—let\'s collaborate!"',
        reply: '"A sharp eye and grand ambition—I would love to build something iconic together."',
        effects: { trust: 12, chemistry: 3, morale: 10, statBoost: 'stagePresence', eqXp: 13 }
      },
      flirt: {
        label: '🥂 Lean in smoothly: "High praise from Cairo\'s finest—care to join me on the rooftop once the crowd clears?"',
        reply: 'A slow, magnetic smile lights his face. "An invitation I couldn\'t possibly refuse."',
        effects: { trust: 7, chemistry: 13, morale: 10, eqXp: 14 }
      },
      friend: {
        label: '🤝 Toast easily: "Atmosphere is everything—come hang by the host booth anytime you want mint tea and great music!"',
        reply: '"Mint tea and velvet jazz? You just won a loyal friend."',
        effects: { trust: 13, chemistry: 0, morale: 12, eqXp: 12 }
      }
    }
  },

  camila: {
    favSongId: 'golden-duet',
    barVibe: 'Glowing in emerald satin near the front booth, dancing lightly in her seat to every upbeat track.',
    introQuote: 'Camila bounces off stage after turning a classic duet into an infectious Medellín dance party, laughing brightly as she leans on your host booth. "Ay, what a crowd! You dropped the lighting cue right on my chorus spin—who are you?!"',
    choices: {
      craft: {
        label: '🎤 Praise her firepower: "You had the entire bar on its feet in thirty seconds, Camila—come join my roster!"',
        reply: '"A casting agent who spots real rhythm on sight? Sign me up for a chat!"',
        effects: { trust: 11, chemistry: 4, morale: 10, statBoost: 'dance', eqXp: 13 }
      },
      flirt: {
        label: '🥂 Grin with playful spark: "Just a host who couldn\'t take their eyes off your spotlight—dance with me after closing?"',
        reply: 'Her hazel eyes sparkle wickedly. "Ooh, bold! Save me the last song, mi amor."',
        effects: { trust: 7, chemistry: 13, morale: 10, eqXp: 14 }
      },
      friend: {
        label: '🤝 Laugh warmly: "With your energy in the room, hosting is easy—first round is always on the booth!"',
        reply: '"Free drinks and loud music? You just got a permanent Friday regular!"',
        effects: { trust: 13, chemistry: 0, morale: 12, eqXp: 12 }
      }
    }
  },

  isabela: {
    favSongId: 'velvet-fever',
    barVibe: 'Shimmering in champagne satin at a candlelit side table, sketching gown ideas on a cocktail napkin.',
    introQuote: 'Isabela sets the chrome mic down after floating a velvety Bahia samba-jazz rendition across the hushed lounge. "Such warm acoustics," she smiles softly at your booth. "You let the silence breathe before the applause—rare sensitivity."',
    choices: {
      craft: {
        label: '🎤 Celebrate her craft: "That smoky phrasing hushed the whole bar, Isabela—I want your voice and visual eye in my studio!"',
        reply: '"Someone who values both sound and beauty? Let\'s definitely talk over espresso."',
        effects: { trust: 11, chemistry: 4, morale: 10, statBoost: 'vocals', eqXp: 13 }
      },
      flirt: {
        label: '🥂 Speak softly: "When someone turns a lounge song into liquid gold, you don\'t rush the moment—stay for a rooftop drink?"',
        reply: 'A slow, glowing smile curves her lips. "Mmm... unhurried and charming. I\'d love that."',
        effects: { trust: 7, chemistry: 13, morale: 10, eqXp: 14 }
      },
      friend: {
        label: '🤝 Welcome her warmly: "Candlelit booth is always reserved whenever you want to sketch and unwind!"',
        reply: '"What a lovely sanctuary—thank you, my friend!"',
        effects: { trust: 13, chemistry: 0, morale: 12, eqXp: 12 }
      }
    }
  },

  zuri: {
    favSongId: 'neon-heartbreak',
    barVibe: 'Poised in midnight-plum velvet near the lighting rig, nodding calmly to the sub-bass.',
    introQuote: 'Zuri returns from the spotlight after flipping a synth-pop hit into hypnotic Cape Town neo-soul that made every booth lean forward. "Clean sub-bass, sharp room control," she observes smoothly at your console. "You know how to build tension."',
    choices: {
      craft: {
        label: '🎤 Talk vision: "Your vocal authority and lighting instincts belong on a flagship stage—let\'s work together, Zuri!"',
        reply: '"Ambition backed by real ear? Send me your next showcase date."',
        effects: { trust: 12, chemistry: 3, morale: 10, statBoost: 'vocals', eqXp: 13 }
      },
      flirt: {
        label: '🥂 Hold her hypnotic gaze: "Building tension is easy when you\'re the one holding the microphone—drink after last call?"',
        reply: 'Her almond eyes gleam with cool, wicked pleasure. "Smooth nerve. Meet me at the velvet corner."',
        effects: { trust: 7, chemistry: 13, morale: 10, eqXp: 14 }
      },
      friend: {
        label: '🤝 Raise a glass: "Fellow sound & light perfectionist! Pull up a chair by the console anytime."',
        reply: '"Respect—always happy to trade lighting tricks over rooibos."',
        effects: { trust: 13, chemistry: 0, morale: 12, eqXp: 12 }
      }
    }
  },

  amina: {
    favSongId: 'crimson-ballad',
    barVibe: 'Draped in sapphire silk near the side stage, eyes fixed intently on every singer\'s honesty.',
    introQuote: 'Amina steps down from the mic after pouring raw Dakar storytelling into a haunting ballad that left the bar dead silent before erupting. "You didn\'t rush the outro," she says warmly at your booth, eyes bright. "You actually let a song land."',
    choices: {
      craft: {
        label: '🎤 Praise her raw truth: "You turned karaoke into pure avant-garde theater, Amina—come write and star with my studio!"',
        reply: '"A stage that wants raw truth over safe polish? Yes—let\'s talk!"',
        effects: { trust: 11, chemistry: 4, morale: 10, statBoost: 'acting', eqXp: 13 }
      },
      flirt: {
        label: '🥂 Speak candidly: "Watching someone that fearless on a stage is intoxicating—stay and talk with me after closing?"',
        reply: 'A thrilled, magnetic smile lights her eyes. "Direct and real. Pour two glasses."',
        effects: { trust: 7, chemistry: 13, morale: 10, eqXp: 14 }
      },
      friend: {
        label: '🤝 Smile warmly: "Truth on the mic always gets protected here—come jam with us anytime!"',
        reply: '"My kind of room—see you next week, friend!"',
        effects: { trust: 13, chemistry: 0, morale: 12, eqXp: 12 }
      }
    }
  },

  meiling: {
    favSongId: 'crimson-ballad',
    barVibe: 'Immaculate in crimson-and-black embroidered silk at the VIP banquette, observing the room like a grand director.',
    introQuote: 'Mei-Ling places the microphone delicately back in its stand after delivering an operatic noir ballad that held every guest spellbound. "Impeccable pacing," she remarks smoothly at your booth, phoenix eyes gleaming. "Not a single wasted cue all evening."',
    choices: {
      craft: {
        label: '🎤 Speak with crisp respect: "Your vocal precision silenced the entire room in four bars, Mei-Ling—join my headline roster!"',
        reply: '"Discerning taste and bold ambition. Arrange a formal meeting—I am intrigued."',
        effects: { trust: 12, chemistry: 3, morale: 10, statBoost: 'vocals', eqXp: 14 }
      },
      flirt: {
        label: '🥂 Meet her poise smoothly: "Earning approval from you is thrilling, Mei-Ling—may I pour you jasmine tea or champagne after closing?"',
        reply: 'A slow, wickedly pleased half-smile touches her crimson lips. "Such poise. Champagne, chilled—private booth."',
        effects: { trust: 7, chemistry: 13, morale: 10, eqXp: 14 }
      },
      friend: {
        label: '🤝 Offer gracious hospitality: "Precision honors the singers—our quiet VIP table is yours whenever you want an elegant escape."',
        reply: '"Gracious manners are rare in nightlife. I shall return."',
        effects: { trust: 13, chemistry: 0, morale: 12, eqXp: 12 }
      }
    }
  },

  kanya: {
    favSongId: 'neon-heartbreak',
    barVibe: 'Dazzling in amethyst satin near the neon bar, grinning playfully as she picks the highest-energy track.',
    introQuote: 'Kanya leaps gracefully off stage after turning an electro-pop banger into pure Bangkok rooftop electricity, grinning wickedly at your booth. "Okay, admit it—your lights and my vocals just broke the heat meter!"',
    choices: {
      craft: {
        label: '🎤 Grin back: "That vocal stamina and showmanship belong on a grand stage—come join my studio roster, Kanya!"',
        reply: '"High-energy pop and big stage rigs? YES—let\'s make magic!"',
        effects: { trust: 11, chemistry: 4, morale: 10, statBoost: 'dance', eqXp: 13 }
      },
      flirt: {
        label: '🥂 Tease right back: "Heat meter is officially shattered—stick around after closing and let\'s see if we can top it."',
        reply: 'Her smoky eyes sparkle with playful heat. "Ooh, challenge accepted, boss!"',
        effects: { trust: 7, chemistry: 13, morale: 10, eqXp: 14 }
      },
      friend: {
        label: '🤝 High-five across the mixer: "Best midnight hype artist in town—come take over my mic anytime!"',
        reply: '"Haha, deal! Midnight snacks are on me next round!"',
        effects: { trust: 13, chemistry: 0, morale: 12, eqXp: 12 }
      }
    }
  },

  marisol: {
    favSongId: 'golden-duet',
    barVibe: 'Smiling warmly near the karaoke songbook, effortlessly ready to blow the roof off any power ballad.',
    introQuote: 'Marisol steps off the tiny stage after delivering an earth-shaking soprano belt that brought the entire lounge screaming to its feet! "WOO! Your mic eq is *so* clean!" she beams, sliding up to your booth. "That felt like a Friday night in Manila!"',
    choices: {
      craft: {
        label: '🎤 Celebrate her jaw-dropping vocals: "That belt belongs on Broadway, Marisol—please let me put you on my roster!"',
        reply: '"Ay, seriously?! A manager who actually appreciates a real Manila belt—let\'s talk!"',
        effects: { trust: 12, chemistry: 4, morale: 12, statBoost: 'vocals', eqXp: 14 }
      },
      flirt: {
        label: '🥂 Smile warmly: "You just stole every breath in the lounge, Marisol—especially mine. Stay for a drink after closing?"',
        reply: 'A radiant blush warms her smile. "Smooth talker! Save the velvet booth for us."',
        effects: { trust: 8, chemistry: 13, morale: 10, eqXp: 14 }
      },
      friend: {
        label: '🤝 Laugh warmly: "Karaoke royalty deserves VIP mic privileges—first round is always on the booth!"',
        reply: '"Best karaoke host in the city—I\'m bringing my whole barkada next week!"',
        effects: { trust: 14, chemistry: 0, morale: 12, eqXp: 12 }
      }
    }
  },

  altani: {
    favSongId: 'rebel-anthem',
    barVibe: 'Poised in dark sculpted silk by the rear rail, watching the stage with regal Ulaanbaatar calm.',
    introQuote: 'Altani hands back the chrome microphone after transforming a rock anthem with soaring Mongolian vocal overtones that sent chills down every spine in the bar. "Impressive room," she observes smoothly at your booth, dark eyes gleaming. "You held the silence after the final chord instead of rushing to speak."',
    choices: {
      craft: {
        label: '🎤 Speak with deep respect: "Your voice turned a karaoke room into a symphony hall, Altani—come headline my stage."',
        reply: '"A producer who understands grandeur and silence. Send me your proposal."',
        effects: { trust: 12, chemistry: 3, morale: 10, statBoost: 'vocals', eqXp: 14 }
      },
      flirt: {
        label: '🥂 Hold her regal gaze steadily: "After hearing thunder like that, speaking too soon would be a crime—join me for a nightcap?"',
        reply: 'A slow, commanding half-smile curves her lips. "Bold poise. Pour something warm and meet me on the terrace."',
        effects: { trust: 7, chemistry: 13, morale: 10, eqXp: 14 }
      },
      friend: {
        label: '🤝 Nod respectfully: "Real artistry deserves real room to breathe—this booth always welcomes you."',
        reply: '"Honor in hospitality. I will gladly return."',
        effects: { trust: 13, chemistry: 0, morale: 12, eqXp: 12 }
      }
    }
  },

  jiyeon: {
    favSongId: 'neon-heartbreak',
    barVibe: 'Dazzling in sleek midnight silk at a candlelit corner booth, humming smooth Seoul R&B riffs.',
    introQuote: 'Ji-Yeon steps off the velvet stage after effortlessly weaving silky R&B runs through an electro-pop track that left the entire bar cheering! "Okay, serious respect," she grins at your host booth. "Seoul *noraebang* rooms are sacred—and your sound mix actually makes singers feel like arena stars!"',
    choices: {
      craft: {
        label: '🎤 Praise her mastery: "That vocal agility and effortless stage command belong on my flagship roster, Ji-Yeon!"',
        reply: '"A casting agent who respects real live artistry and keeps cameras away? Let\'s definitely talk!"',
        effects: { trust: 12, chemistry: 4, morale: 10, statBoost: 'stagePresence', eqXp: 14 }
      },
      flirt: {
        label: '🥂 Smile with warm spark: "High praise from a Seoul noraebang legend—stay for a chilled cocktail after closing?"',
        reply: 'Her dark eyes twinkle with delighted mischief. "Smooth *and* brave. Save the quiet corner booth for us."',
        effects: { trust: 7, chemistry: 13, morale: 10, eqXp: 14 }
      },
      friend: {
        label: '🤝 Grin warmly: "Strict zero-paparazzi zone here—my mic and private booth are yours anytime you want to unwind!"',
        reply: '"Best host in the entire city—I\'ll be back every weekend!"',
        effects: { trust: 14, chemistry: 0, morale: 12, eqXp: 12 }
      }
    }
  }
};
