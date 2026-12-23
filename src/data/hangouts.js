// Velvet & Spotlight — Platonic Friendship, Mentorship & Creative Ally Hangout Scenarios
// Real adult friendships: creative collaboration, backstage support, wingman banter & honest life talk.

export const HANGOUT_SCENARIOS = {
  elena: [
    {
      stage: 0,
      title: 'Post-Rehearsal Tea & Vocal Craft',
      location: 'Empty Jazz Lounge Bar',
      prompt: 'Elena kicks off her rehearsal heels and pours two mugs of ginger-honey tea. "Finally, someone who actually respects a call sheet," she says with a relaxed laugh. "Seriously though—do you ever feel like if you drop one ball in this industry, the whole ceiling comes down?"',
      choices: [
        {
          label: 'Share the weight as peers: "All the time. That\'s why having a real partner-in-crime backstage matters—you don\'t have to carry every rehearsal solo."',
          style: 'Trusted Ally',
          effects: { trust: 16, morale: 14, fatigue: -10, statBoost: 'reliability', skillKey: 'eq', skillXp: 16 },
          reply: 'She clinks her mug against yours warmly. "Deal. You keep the chaos off my floor, and I\'ll make sure your leads never miss a harmony."',
          insight: 'Real-World Friendship Insight: High performers rarely ask for help until burnout hits. Offering concrete partnership turns professional respect into lasting friendship.'
        },
        {
          label: 'Ask her to teach you a choreographer\'s secret for spotting nervous talent in auditions.',
          style: 'Craft Exchange',
          effects: { trust: 13, morale: 10, fatigue: -5, statBoost: 'stagePresence', skillKey: 'talentEye', skillXp: 20 },
          reply: 'Her eyes light up. "Watch their shoulders before they sing—not their mouth. Tension in the collarbone tells you everything before note one."',
          insight: 'Real-World Casting Tip: Body language in the 5 seconds before an audition starts predicts stage composure under live pressure.'
        },
        {
          label: 'Tell her she just needs to relax and stop being such a perfectionist.',
          style: 'Dismissive',
          effects: { trust: -4, morale: -4, fatigue: 0, skillKey: 'eq', skillXp: 6 },
          reply: 'She raises an eyebrow dryly. "If I stopped caring about details, half our cues would miss. Pass the honey."',
          insight: 'Real-World Insight: Telling a perfectionist to "just relax" feels dismissive. Validate their standards while helping them share the workload.'
        }
      ]
    },
    {
      stage: 1,
      title: 'Confidants After Midnight',
      location: 'Backstage Green Room Couch',
      prompt: 'Elena stretches out on the green room sofa with two takeout boxes, totally off-duty. "You\'ve become my favorite person to decompress with," she admits candidly. "Zero drama, zero ego. Honestly, I can even tell you my weird personal quirks without you making it strange."',
      choices: [
        {
          label: 'Laugh warmly: "Best friends are supposed to be the no-judgment zone. Tell me what actually helps you switch off after show weeks."',
          style: 'Close Confidant',
          effects: { trust: 18, morale: 16, fatigue: -14, statBoost: 'vocals', skillKey: 'eq', skillXp: 20, revealDynamic: true },
          reply: 'She grins easily. "Fair enough—honestly, because I run everything at work, in my private life I\'m totally submissive with partners I trust. Feels wild saying it out loud to a friend, and somehow super freeing."',
          insight: 'Real-World Insight: Deep platonic friendships thrive on radical non-judgment. Being a safe confidant builds loyalty money can never buy.'
        },
        {
          label: 'Toast to the dream: "Next season we\'re putting your choreography on the biggest marquee in town—first round is on me."',
          style: 'Hype Partner',
          effects: { trust: 15, morale: 15, fatigue: -10, statBoost: 'dance', skillKey: 'musicalDir', skillXp: 18 },
          reply: '"Now that\'s a pact I\'ll sign in ink. Cheers to taking over Broadway together!"',
          insight: 'Real-World Insight: Celebrating a friend\'s ambition loudly makes them feel seen and fuels creative endurance.'
        },
        {
          label: 'Spend the whole dinner complaining about venue overhead costs.',
          style: 'All-Stress',
          effects: { trust: 2, morale: -5, fatigue: 4, skillKey: 'eventOps', skillXp: 8 },
          reply: 'She listens politely, though she looks tired again. "Let\'s leave spreadsheets for Monday, yeah?"',
          insight: 'Real-World Insight: Protect hangouts with friends from turning into unpaid staff meetings.'
        }
      ]
    }
  ],

  julian: [
    {
      stage: 0,
      title: 'Single Malt & Script Dissection',
      location: 'Backstage Study Table',
      prompt: 'Julian slides a neat tumbler across the mahogany table and opens a dog-eared script. "Good—you actually showed up on time," he says, dry humor softening his intense gaze. "Most producers just throw money at spectacle. Want to talk about how real dramatic tension actually works on stage?"',
      choices: [
        {
          label: 'Dive right in: "Yes—teach me how you command an audience in the quiet moments before a big line."',
          style: 'Mentor & Ally',
          effects: { trust: 16, morale: 12, fatigue: -6, statBoost: 'acting', skillKey: 'musicalDir', skillXp: 22 },
          reply: 'A rare, genuine grin crosses his face. "Silence is louder than shouting. Hold a two-second beat before the reveal and the whole room leans forward. You\'ve got sharp instincts."',
          insight: 'Real-World Directing Craft: Pauses and stillness create far more theatrical tension than rushing lines or cranking up volume.'
        },
        {
          label: 'Check on the man behind the method: "Sure, after you tell me how you\'re holding up—you\'ve been carrying heavy scenes lately."',
          style: 'Real Brotherhood / Friend',
          effects: { trust: 18, morale: 14, fatigue: -12, statBoost: 'reliability', skillKey: 'eq', skillXp: 18 },
          reply: 'He pauses, clearly appreciating the question. "Honestly? Tired. Most people treat me like a statue. Good to have a friend who asks straight up."',
          insight: 'Real-World Friendship Insight: Intense, stoic friends rarely volunteer when they\'re drained—a simple direct check-in means the world.'
        },
        {
          label: 'Joke lightly: "Come on Julian, audiences just want flashy lights and loud choruses."',
          style: 'Skeptical',
          effects: { trust: -5, morale: -4, fatigue: 0, skillKey: 'musicalDir', skillXp: 6 },
          reply: 'He closes the script smoothly. "Spectacle fades in ten minutes. Truth stays for ten years."',
          insight: 'Real-World Insight: Respecting an artist\'s core craft philosophy is essential to keeping veteran talent loyal.'
        }
      ]
    },
    {
      stage: 1,
      title: 'Backstage Brotherhood & Real Talk',
      location: 'Quiet Corner Booth, Midnight',
      prompt: 'Over late-night espresso, Julian leans back with rare ease. "You know why I stick around your studio?" he says plainly. "You don\'t play political games, and you back your cast when things get ugly. That kind of loyalty is rare in theater."',
      choices: [
        {
          label: 'Own the bond: "Same goes for you, Julian. Whenever we hit a tough show, having you in my corner changes everything."',
          style: 'Loyal Ally',
          effects: { trust: 18, morale: 16, fatigue: -12, statBoost: 'stagePresence', skillKey: 'eq', skillXp: 20, revealDynamic: true },
          reply: 'He nods firmly, tapping his glass to yours. "Anytime. And if you ever need a brutally honest wingman or a second pair of eyes on a casting call, I\'m one text away."',
          insight: 'Real-World Insight: Mutual respect between equals creates rock-solid backstage stability when production pressure spikes.'
        },
        {
          label: 'Ask his honest read on cast chemistry and how to keep egos balanced in rehearsals.',
          style: 'Leadership Craft',
          effects: { trust: 15, morale: 12, fatigue: -8, statBoost: 'acting', skillKey: 'talentEye', skillXp: 22 },
          reply: '"Praise in public, give sharp notes in private. Never embarrass an actor in front of the ensemble—that\'s rule one."',
          insight: 'Real-World Management Rule: Praise publicly, coach privately. Protecting an artist\'s dignity builds ferocious backstage trust.'
        },
        {
          label: 'Ask him to take a pay cut next season as a favor.',
          style: 'Transactional',
          effects: { trust: -10, morale: -8, fatigue: 0, skillKey: 'eventOps', skillXp: 5 },
          reply: 'His eyes cool immediately. "Friendship never means underpaying craft. Keep business clean."',
          insight: 'Real-World Ethics: Never exploit friendship to undercut fair compensation—it poisons both business and trust.'
        }
      ]
    }
  ],

  sora: [
    {
      stage: 0,
      title: '2 AM Synth-Lab & Ramen Jam',
      location: 'Underground Rehearsal Room',
      prompt: 'Sora tosses you a pair of drumsticks and cracks open two steaming cups of spicy ramen beside her synth rig. "No business suits allowed in here!" she grins. "Listen to this bassline I wrote at 1 AM—tell me honestly if it slaps or if I\'ve lost my mind."',
      choices: [
        {
          label: 'Hype the hook & jam along: "That bridge is pure voltage, Sora! Let\'s build a whole rock-opera chorus around that riff."',
          style: 'Creative Partner',
          effects: { trust: 16, morale: 16, fatigue: -10, statBoost: 'vocals', skillKey: 'musicalDir', skillXp: 20 },
          reply: 'She fist-bumps you hard, beaming. "YES! Finally somebody who gets raw energy instead of trying to sand off all the edges!"',
          insight: 'Real-World Creative Management: Giving rebellious artists an unstructured sandbox to experiment unlocks their absolute best work.'
        },
        {
          label: 'Give honest constructive friend-feedback: "The verse is killer—pull the chorus back two bars so the drop hits twice as hard."',
          style: 'Sharp Collaborator',
          effects: { trust: 15, morale: 12, fatigue: -6, statBoost: 'stagePresence', skillKey: 'crowdHost', skillXp: 18 },
          reply: 'She tests it on the synth and laughs aloud. "Whoa—okay, annoying that you\'re right, that hits WAY harder!"',
          insight: 'Real-World Insight: Specific, actionable creative notes earn respect far faster than vague flattery.'
        },
        {
          label: 'Tell her to scrap the synths and stick to safe acoustic ballads.',
          style: 'Tone-Deaf',
          effects: { trust: -8, morale: -10, fatigue: 0, skillKey: 'musicalDir', skillXp: 5 },
          reply: 'She groans and slings her headphones back on. "Ugh, you sound like a label exec. Eat your ramen."',
          insight: 'Real-World Insight: Trying to force an artist into a genre they despise kills morale and authenticity.'
        }
      ]
    },
    {
      stage: 1,
      title: 'Rooftop Vent Session & Wingman Pact',
      location: 'Alley Fire Escape, Midnight',
      prompt: 'Sora kicks her boots against the iron steps, grinning sideways at you. "Not gonna lie, having a best friend in this crazy theater scene who doesn\'t try to hit on me or boss me around is elite. Spill—who in this town is actually worth trusting?"',
      choices: [
        {
          label: 'Trade real talk & protect her pace: "You\'ve always got a straight shooter in me, Sora—just promise you\'ll actually sleep before burnout hits."',
          style: 'Ride-or-Die Friend',
          effects: { trust: 18, morale: 16, fatigue: -16, statBoost: 'reliability', skillKey: 'eq', skillXp: 20, revealDynamic: true },
          reply: 'She laughs and bumps your shoulder. "Deal, boss—only if you let me play wingman for you at the next gala. I spot red flags from three rooms away."',
          insight: 'Real-World Insight: True friends watch out for your burnout and your blind spots without trying to control you.'
        },
        {
          label: 'Plan an underground karaoke takeover night together to scout new indie voices.',
          style: 'Partners in Chaos',
          effects: { trust: 16, morale: 15, fatigue: -8, statBoost: 'dance', skillKey: 'crowdHost', skillXp: 22 },
          reply: '"Oh, I am SO in! We\'re turning midnight karaoke into the coolest ticket in the city!"',
          insight: 'Real-World Event Tip: Co-hosting with an energetic community artist brings built-in organic crowd buzz.'
        },
        {
          label: 'Gossip harshly about other members of your cast.',
          style: 'Toxic Backstage',
          effects: { trust: -6, morale: -6, fatigue: 0, skillKey: 'eq', skillXp: 5 },
          reply: 'She winces slightly. "Whoa—easy. If you talk about them like that behind closed doors, how do I know you don\'t roast me too?"',
          insight: 'Real-World Leadership Rule: Gossiping about teammates destroys psychological safety for everyone in the room.'
        }
      ]
    }
  ],

  damien: [
    {
      stage: 0,
      title: 'Stage Lights, Espresso & Wingman Banter',
      location: 'Empty Theater Lighting Booth',
      prompt: 'Damien grins from the lighting console, sweeping a warm amber spotlight across the empty stage. "Ah, mon ami! Come see this—most managers ignore lighting until tech week, and it ruins half the magic. Want the Parisian crash course in making every performer look like a million bucks?"',
      choices: [
        {
          label: 'Learn his craft: "Show me everything—how do you angle spots to make a small venue feel like Broadway?"',
          style: 'Visual Collaborator',
          effects: { trust: 16, morale: 14, fatigue: -8, statBoost: 'stagePresence', skillKey: 'eventOps', skillXp: 22 },
          reply: 'He beams, sliding two faders up smoothly. "Warm amber from 45 degrees plus crimson backlight—instant cinema! And hey, next gala I\'ll introduce you to two big donors as my favorite director."',
          insight: 'Real-World Event Production: Lighting accounts for over half of perceived production value—45-degree warm key light + contrasting rim light elevates any stage on a budget.'
        },
        {
          label: 'Swap hilarious nightlife stories & laugh off the week\'s stress together.',
          style: 'Easygoing Friendship',
          effects: { trust: 15, morale: 16, fatigue: -14, statBoost: 'dance', skillKey: 'crowdHost', skillXp: 16 },
          reply: 'Damien laughs until he has to wipe his eyes. "Mon dieu, I needed a laugh like that! Best wingman in the city, right here."',
          insight: 'Real-World Insight: Unstructured laughter is one of the fastest ways to reset cast stress during intense seasons.'
        },
        {
          label: 'Brush it off: "Lighting is just flipping switches, Damien."',
          style: 'Dismissive',
          effects: { trust: -6, morale: -6, fatigue: 0, skillKey: 'eventOps', skillXp: 5 },
          reply: 'He clicks the console off with theatrical heartbreak. "Ah, my soul! One day you will repent for insulting the spotlight."',
          insight: 'Real-World Insight: Technical artists take deep pride in invisible craft—respecting crew raises every show\'s quality.'
        }
      ]
    },
    {
      stage: 1,
      title: 'Champagne & Unmasked Candor',
      location: 'Rooftop Balcony Rail',
      prompt: 'Damien leans on the railing in a plain jacket—zero showman act tonight. "Thank you for never treating me like just a pretty face for posters," he says sincerely. "Having a real friend who actually listens when the spotlight turns off? Worth more than every standing ovation."',
      choices: [
        {
          label: 'Affirm the friendship: "You\'re family backstage, Damien—the talent is wild, sure, but your heart is why everyone loves working with you."',
          style: 'Genuine Confidant',
          effects: { trust: 18, morale: 18, fatigue: -14, statBoost: 'vocals', skillKey: 'eq', skillXp: 20, revealDynamic: true },
          reply: 'He claps your shoulder warmly, eyes bright. "To real friends in a glittering town—and to crushing opening night together!"',
          insight: 'Real-World Insight: Seeing charismatic friends for their kindness rather than just their charm builds lifelong trust.'
        },
        {
          label: 'Ask him to be your co-host & crowd hype partner for your next big event.',
          style: 'Dream Team',
          effects: { trust: 15, morale: 14, fatigue: -6, statBoost: 'reliability', skillKey: 'eventOps', skillXp: 20 },
          reply: '"Say no more! You run the cues, I\'ll charm the VIP tables—we\'ll be unstoppable."',
          insight: 'Real-World Event Ops: Pairing an operations-focused lead with a charismatic front-of-house host doubles guest satisfaction.'
        },
        {
          label: 'Check your messages halfway through his story.',
          style: 'Distracted',
          effects: { trust: -6, morale: -5, fatigue: 0, skillKey: 'eq', skillXp: 5 },
          reply: 'He smiles politely and shifts back into breezy small talk. "Go handle your inbox, I\'ll catch you tomorrow."',
          insight: 'Real-World Insight: Putting your phone away for 20 minutes communicates more respect than a thousand compliments.'
        }
      ]
    }
  ],

  nadia: [
    {
      stage: 0,
      title: 'Boardroom Strategy Over Espresso',
      location: 'VIP Theater Box',
      prompt: 'Nadia sets two crisp double espressos on the velvet ledge and opens a leather portfolio. "No flirting, no fluff—just pure industry craft," she says with an approving glint. "You have sharp instincts, so let\'s sharpen your business edge. Where do most young managers bleed cash?"',
      choices: [
        {
          label: 'Answer sharply: "Over-spending on vanity staging before building audience buzz and repeat regulars."',
          style: 'Sharp Protege / Peer',
          effects: { trust: 17, morale: 14, fatigue: -6, statBoost: 'reliability', skillKey: 'eventOps', skillXp: 24 },
          reply: 'Nadia smiles with genuine admiration. "Exactly right. Distribution and recurring hospitality pay the rent—then you swing big on Broadway spectacle. You\'re a fast study."',
          insight: 'Real-World Business Lesson: Cash flow from steady weekly events (karaoke, casting commissions) funds ambitious creative risks like original musicals.'
        },
        {
          label: 'Ask for her crisis-PR playbook when a live event or press review goes sideways.',
          style: 'Mentorship',
          effects: { trust: 16, morale: 12, fatigue: -6, statBoost: 'acting', skillKey: 'talentEye', skillXp: 20 },
          reply: '"Own the facts fast, fix the guest experience visibly, and never argue with critics online. Grace under fire turns skeptics into fans."',
          insight: 'Real-World PR Rule: Fast transparency plus visible hospitality repairs reputation faster than excuses.'
        },
        {
          label: 'Shrug casually: "I mostly just wing the numbers and hope ticket sales cover it."',
          style: 'Unprepared',
          effects: { trust: -7, morale: -5, fatigue: 0, skillKey: 'eventOps', skillXp: 6 },
          reply: 'She sighs and taps her pen once. "Hope is not a budget strategy. Sit down—we\'re fixing that today."',
          insight: 'Real-World Insight: Knowing your break-even ticket count before booking a venue prevents painful losses.'
        }
      ]
    },
    {
      stage: 1,
      title: 'Allies at the Top',
      location: 'Skyline Study Lounge',
      prompt: 'Nadia pours sparkling water with lime and laughs softly—unusually relaxed. "Everyone either fears me or tries to flatter me," she remarks. "You just show up, do the work, and talk to me like a real human being. I value our friendship more than you realize."',
      choices: [
        {
          label: 'Match her candor: "You raised my whole standard, Nadia. Proud to have you as a mentor, friend, and powerhouse on my stage."',
          style: 'Deep Mutual Respect',
          effects: { trust: 19, morale: 16, fatigue: -12, statBoost: 'vocals', skillKey: 'eq', skillXp: 22, revealDynamic: true },
          reply: 'She raises her glass with unmistakable warmth. "To building an empire the right way—with people we genuinely respect."',
          insight: 'Real-World Insight: Peer-level mentors flourish when you combine gratitude with independent competence.'
        },
        {
          label: 'Brainstorm a prestige charity gala together to unlock Starlight Theater buzz.',
          style: 'Strategic Alliance',
          effects: { trust: 15, morale: 14, fatigue: -6, statBoost: 'stagePresence', skillKey: 'eventOps', skillXp: 22 },
          reply: '"Smart move—aligning with arts patrons builds reputation twice as fast. Let\'s sketch the guest list."',
          insight: 'Real-World Networking: Value-driven collaborations expand your reputation faster than solo self-promotion.'
        },
        {
          label: 'Push her to gossip about rival producers.',
          style: 'Petty',
          effects: { trust: -5, morale: -4, fatigue: 0, skillKey: 'eq', skillXp: 5 },
          reply: 'She shakes her head smoothly. "Small minds discuss rivals; builders discuss the next curtain up."',
          insight: 'Real-World Insight: Focusing on your own craft beats obsessing over competitors.'
        }
      ]
    }
  ],

  leo: [
    {
      stage: 0,
      title: 'Late-Night Acoustic Jam & Audition Prep',
      location: 'Family Café After Closing',
      prompt: 'Leo strums a warm acoustic chord while fresh espresso hisses behind the counter. "Seriously, thanks for hanging out after shift," he smiles warmly. "My hands still shake the second a casting director holds up a clipboard. How do you walk into a room without letting nerves wreck you?"',
      choices: [
        {
          label: 'Coach him like a great friend: "Stop trying to impress the clipboard—pick one friendly face and sing like it\'s midnight at the lounge."',
          style: 'Supportive Buddy',
          effects: { trust: 18, morale: 18, fatigue: -12, statBoost: 'stagePresence', skillKey: 'crowdHost', skillXp: 20 },
          reply: 'His shoulders drop immediately, grinning wide. "Sing to one person, not the room... man, why didn\'t anyone ever explain it like that? Let\'s run a practice verse!"',
          insight: 'Real-World Performance Psychology: Focusing on serving one listener shifts your brain out of self-conscious performance anxiety.'
        },
        {
          label: 'Run mock audition Q&A with him over cinnamon churros until he\'s laughing off the jitters.',
          style: 'Hands-On Practice',
          effects: { trust: 16, morale: 14, fatigue: -8, statBoost: 'acting', skillKey: 'talentEye', skillXp: 20 },
          reply: 'He nails the third take effortlessly and laughs. "Okay, I actually feel ready now—best coach and best friend ever!"',
          insight: 'Real-World Skill Building: Low-stakes rehearsal under friendly conditions rewires stage fright far better than lectures.'
        },
        {
          label: 'Tell him nerves just mean he isn\'t cut out for big theaters yet.',
          style: 'Discouraging',
          effects: { trust: -10, morale: -12, fatigue: 0, skillKey: 'eq', skillXp: 5 },
          reply: 'He sets the guitar down quietly. "Yeah... maybe you\'re right."',
          insight: 'Real-World Insight: Even seasoned Broadway stars feel adrenaline—nerves mean you care, never that you don\'t belong.'
        }
      ]
    },
    {
      stage: 1,
      title: 'Best Friends & Big Dreams',
      location: 'Velvet Karaoke Booth, Quiet Hour',
      prompt: 'Leo slides a fresh cafecito across the booth, beaming. "My mom keeps asking about the awesome manager who believed in me when I was just singing behind the bar," he laughs. "Whatever happens next, I\'ve always got your back, friend."',
      choices: [
        {
          label: 'Return the loyalty: "You earned every bit of this, Leo. And whenever life gets loud, we\'ve always got a booth and a mic waiting."',
          style: 'True Friendship',
          effects: { trust: 19, morale: 18, fatigue: -14, statBoost: 'vocals', skillKey: 'eq', skillXp: 20, revealDynamic: true },
          reply: 'He grins from ear to ear, bumping fists. "Ride or die—now grab the second mic, we\'re doing a ridiculous 80s power ballad!"',
          insight: 'Real-World Insight: Investing in people before they\'re famous creates the most loyal friendships of your entire career.'
        },
        {
          label: 'Help him map out a sustainable schedule so he can support his family café without burning out.',
          style: 'Practical Care',
          effects: { trust: 17, morale: 16, fatigue: -16, statBoost: 'reliability', skillKey: 'eventOps', skillXp: 18 },
          reply: '"Whoa, seeing it laid out on paper actually makes me breathe easier. Thank you so much for looking out for me."',
          insight: 'Real-World Management: Understanding an artist\'s real-life financial and family obligations builds rock-solid reliability.'
        },
        {
          label: 'Remind him he owes you loyalty now that he\'s getting gigs.',
          style: 'Guilt-Tripping',
          effects: { trust: -9, morale: -8, fatigue: 0, skillKey: 'eq', skillXp: 5 },
          reply: 'His smile fades into quiet awkwardness. "I didn\'t think we were keeping score..."',
          insight: 'Real-World Insight: Real generosity has no strings attached—keeping score destroys trust immediately.'
        }
      ]
    }
  ],

  camille: [
    {
      stage: 0,
      title: 'Midnight Noir Cinema & Visual Aesthetics',
      location: 'Backstage Screening Loft',
      prompt: 'Camille pauses a classic black-and-white Parisian film on the wall projector, swirling red tea in a vintage coupe. "Look at that silhouette," she says with cool enthusiasm. "Most people think drama needs twenty props. Give me one shadow, one truth, and an audience forgets to breathe. What makes a show unforgettable to you?"',
      choices: [
        {
          label: 'Engage deeply as fellow artists: "Contrast—putting raw vulnerability right next to bold spectacle so the audience actually feels the shift."',
          style: 'Kindred Creative',
          effects: { trust: 17, morale: 14, fatigue: -8, statBoost: 'acting', skillKey: 'musicalDir', skillXp: 22 },
          reply: 'Her green eyes light up with genuine delight. "Magnifique! Contrast is everything—velvet against steel, silence against brass. We must stage something daring together."',
          insight: 'Real-World Artistic Craft: Contrast—loud vs. whisper, light vs. shadow, tension vs. release—is what makes audiences remember a show years later.'
        },
        {
          label: 'Ask how she builds fearless stage presence without ever breaking character.',
          style: 'Craft Curiosity',
          effects: { trust: 15, morale: 12, fatigue: -8, statBoost: 'stagePresence', skillKey: 'talentEye', skillXp: 20 },
          reply: '"Never ask the audience to like you. Ask them to watch you. The moment you stop begging for approval, you own the room."',
          insight: 'Real-World Stage Presence: Confidence comes from offering an experience, not seeking validation.'
        },
        {
          label: 'Say classic cinema feels pretentious and slow.',
          style: 'Dismissive',
          effects: { trust: -7, morale: -5, fatigue: 0, skillKey: 'musicalDir', skillXp: 5 },
          reply: 'She laughs lightly and unpauses the film. "Patience is an acquired luxury, darling."',
          insight: 'Real-World Insight: Curious disagreement ("I prefer faster pacing—what draws you to slow burn?") invites dialogue; dismissal shuts it down.'
        }
      ]
    },
    {
      stage: 1,
      title: 'No Masks Between Friends',
      location: 'Rainy Parisian-Style Bistro Corner',
      prompt: 'Camille rests her chin on her hand, amused and refreshingly candid. "You know what I adore about being platonic friends with you?" she says smoothly. "Zero awkward agendas—just fearless conversation, sharp art, and total honesty."',
      choices: [
        {
          label: 'Toast warmly: "Zero pretense, maximum creativity—honestly, having a friend who tells the unvarnished truth is a superpower."',
          style: 'Fearless Confidants',
          effects: { trust: 18, morale: 16, fatigue: -12, statBoost: 'dance', skillKey: 'eq', skillXp: 22, revealDynamic: true },
          reply: 'She smiles warmly, clinking cups. "Always. And if you ever want brutal honesty on a musical script—or a date outfit—I am your sharpest critic."',
          insight: 'Real-World Insight: Platonic friendships with radically honest people keep you grounded and elevate your taste.'
        },
        {
          label: 'Workshop an avant-garde Act II lighting & costume concept together.',
          style: 'Artistic Lab',
          effects: { trust: 15, morale: 14, fatigue: -6, statBoost: 'stagePresence', skillKey: 'musicalDir', skillXp: 22 },
          reply: '"Yes! Picture emerald footlights cutting through haze—critics will write essays about it!"',
          insight: 'Real-World Production: Involving actors early in visual concept design boosts their buy-in and performance depth.'
        },
        {
          label: 'Ask her to tone down her boldness so conservative sponsors feel safer.',
          style: 'Censoring',
          effects: { trust: -9, morale: -10, fatigue: 0, skillKey: 'eventOps', skillXp: 5 },
          reply: 'She arches a sharp brow. "Safe art puts sponsors to sleep anyway. Find bolder backers."',
          insight: 'Real-World Insight: Protecting an artist\'s distinctive edge is what differentiates a memorable theater from generic filler.'
        }
      ]
    }
  ],

  marcus: [
    {
      stage: 0,
      title: 'Studio Groove & Veteran Backstage Wisdom',
      location: 'Dusk Rehearsal Studio',
      prompt: 'Marcus tosses you a cold bottle of water and wipes sweat off his brow with a wide, easy grin. "Good week, boss—you kept the wheels on when three schedules collided," he says in his smooth bass-baritone. "Got twenty minutes? I\'ll show you how we used to rescue chaotic tour casts before opening night."',
      choices: [
        {
          label: 'Soak up the wisdom: "Always. What\'s your secret to keeping clashing personalities working like a real ensemble?"',
          style: 'Leadership Craft',
          effects: { trust: 17, morale: 15, fatigue: -10, statBoost: 'dance', skillKey: 'eq', skillXp: 22 },
          reply: 'Marcus chuckles warmly. "Give everyone a clear lane where they shine, then put them in a shared warm-up circle before curtain. Hard to stay petty when you\'re breathing on the same beat."',
          insight: 'Real-World Team Leadership: Shared pre-event rituals and crystal-clear role ownership prevent 90% of backstage ego clashes.'
        },
        {
          label: 'Just unwind as friends: "Forget work for twenty minutes—put on some classic soul and let\'s catch up on real life."',
          style: 'Chill Brotherhood / Friend',
          effects: { trust: 16, morale: 18, fatigue: -15, statBoost: 'reliability', skillKey: 'eq', skillXp: 16 },
          reply: 'He laughs aloud and drops the needle on a vinyl groove. "Music to my ears! Man, it\'s refreshing having a friend who knows how to clock out."',
          insight: 'Real-World Insight: Quality friendship doesn\'t always need an agenda—just relaxed presence.'
        },
        {
          label: 'Push him to add two extra choreography drills tonight.',
          style: 'Overworking',
          effects: { trust: -6, morale: -8, fatigue: 8, skillKey: 'musicalDir', skillXp: 6 },
          reply: 'He shakes his head gently. "Careful—tired ankles tear before opening night. Rest is part of training."',
          insight: 'Real-World Production: Physical recovery is part of rehearsal discipline, not laziness.'
        }
      ]
    },
    {
      stage: 1,
      title: 'Anchors in the Storm',
      location: 'Neighborhood Diner Booth, Late Night',
      prompt: 'Over pancakes and coffee after a marathon tech week, Marcus grins steadily across the booth. "Been in this business twelve years," he says warmly. "Most managers burn bright for one season and vanish. You actually care about the people on your roster—that\'s why we\'re all riding with you."',
      choices: [
        {
          label: 'Appreciate him deeply: "Couldn\'t do half of this without you anchoring the room, Marcus. Best ally and friend in the business."',
          style: 'Rock-Solid Bond',
          effects: { trust: 19, morale: 18, fatigue: -14, statBoost: 'vocals', skillKey: 'eq', skillXp: 22, revealDynamic: true },
          reply: 'He raises his coffee mug with a beaming smile. "Right back at you. Here\'s to ten more seasons—and zero twisted ankles!"',
          insight: 'Real-World Insight: Expressing specific appreciation to your steady "anchor" teammates prevents quiet burnout and cements loyalty.'
        },
        {
          label: 'Ask his honest advice on navigating dating while managing a creative studio.',
          style: 'Candid Friend Advice',
          effects: { trust: 16, morale: 14, fatigue: -10, statBoost: 'acting', skillKey: 'eq', skillXp: 24 },
          reply: '"Golden rule? Keep casting calls strictly fair, communicate boundaries early, and never confuse stage chemistry with real-life compatibility. Simple, honest, clean."',
          insight: 'Real-World Ethics & Dating: Separating professional fairness from personal romance protects everyone\'s dignity and trust.'
        },
        {
          label: 'Brag that it\'s mostly your own genius driving the studio\'s rise.',
          style: 'Ego Trip',
          effects: { trust: -8, morale: -7, fatigue: 0, skillKey: 'eq', skillXp: 5 },
          reply: 'Marcus chuckles wryly, shaking his head. "Stay humble, chief—nobody builds Broadway solo."',
          insight: 'Real-World Leadership: Credit your team generously; humility keeps great collaborators by your side.'
        }
      ]
    }
  ],

  amara: [
    {
      stage: 0,
      title: 'Lagos Rhythm Lab & Jollof Night',
      location: 'Backstage Percussion Studio',
      prompt: 'Amara sets a warm dish of smoky jollof rice beside her djembe and grins broadly. "In Lagos, music and food are never separated—eat first, then we talk polyrhythms!" she laughs. "Want to learn how to layer live percussion under a Broadway chorus so the whole auditorium feels it in their ribs?"',
      choices: [
        {
          label: 'Dive into the groove: "Teach me the pocket—I want our next musical to hit harder than anything in town."',
          style: 'Creative Partner',
          effects: { trust: 17, morale: 16, fatigue: -10, statBoost: 'vocals', skillKey: 'musicalDir', skillXp: 22 },
          reply: '"YES! Hear how the off-beat lifts the chorus? That\'s pure soul—we\'re going to shake the chandelier on opening night!"',
          insight: 'Real-World Production: Cross-cultural rhythm fusion gives original musicals an unmistakable sonic signature.'
        },
        {
          label: 'Toast to her journey from Lagos to Broadway and trade favorite live-music memories.',
          style: 'Warm Friendship',
          effects: { trust: 16, morale: 16, fatigue: -14, statBoost: 'stagePresence', skillKey: 'eq', skillXp: 18 },
          reply: 'She laughs warmly, clinking glasses. "Honestly, having a friend here who celebrates where I come from feels like home."',
          insight: 'Real-World Insight: Genuine curiosity about a friend\'s roots creates instant belonging.'
        },
        {
          label: 'Ask if she can tone down the percussion so it sounds more traditional.',
          style: 'Tone-Deaf',
          effects: { trust: -8, morale: -8, fatigue: 0, skillKey: 'musicalDir', skillXp: 5 },
          reply: 'She raises a sharp brow. "Never water down what makes an artist unforgettable."',
          insight: 'Real-World Insight: Great producers amplify an artist\'s originality rather than sanding it flat.'
        }
      ]
    },
    {
      stage: 1,
      title: 'Allies of the Groove',
      location: 'Velvet Lounge Corner Booth',
      prompt: 'Amara leans back comfortably, totally off-duty. "You\'ve got rare instincts, my friend—you treat global artists like headliners, not side acts. Whatever stage we conquer next, I\'m riding with your studio."',
      choices: [
        {
          label: 'Celebrate the alliance: "You\'re the heartbeat of our mainstage, Amara—here\'s to bringing the whole world to Broadway!"',
          style: 'Ride-or-Die Ally',
          effects: { trust: 19, morale: 18, fatigue: -14, statBoost: 'dance', skillKey: 'eq', skillXp: 22, revealDynamic: true },
          reply: '"To shaking up every theater in this city—together!"',
          insight: 'Real-World Insight: Authentic mutual advocacy turns creative partnerships into lifelong friendships.'
        },
        {
          label: 'Plan a global fusion showcase night with her co-curating the guest lineup.',
          style: 'Co-Producer',
          effects: { trust: 16, morale: 15, fatigue: -6, statBoost: 'reliability', skillKey: 'eventOps', skillXp: 22 },
          reply: '"Oh, I already have three unbelievable musicians in mind—this is going to sell out in an hour!"',
          insight: 'Real-World Event Strategy: Letting trusted artists co-curate events unlocks whole new audiences.'
        },
        {
          label: 'Turn the hangout into a rigid contract review.',
          style: 'Too Corporate',
          effects: { trust: -4, morale: -5, fatigue: 4, skillKey: 'eventOps', skillXp: 6 },
          reply: '"Save the fine print for office hours, friend—we\'re off the clock!"',
          insight: 'Real-World Insight: Keep off-duty friendship distinct from contract talk.'
        }
      ]
    }
  ],

  rafael: [
    {
      stage: 0,
      title: 'Capoeira Footwork & Sunset Espresso',
      location: 'Rehearsal Dance Floor',
      prompt: 'Rafael lands a silky capoeira spin and laughs, tossing you a towel. "Relax those shoulders, my friend! Half of stage presence is just gravity and joy. Want me to show you how Rio street dancers own a spotlight without breaking a sweat?"',
      choices: [
        {
          label: 'Jump onto the floor and laugh through the rhythm drills together.',
          style: 'Joyful Buddy',
          effects: { trust: 17, morale: 18, fatigue: -14, statBoost: 'dance', skillKey: 'crowdHost', skillXp: 18 },
          reply: 'He cheers loudly when you catch the beat. "Ayyy! Look at that flow—best boss and best buddy in town!"',
          insight: 'Real-World Insight: Shared physical play resets stress faster than almost anything else.'
        },
        {
          label: 'Pick his brain on choreographing seamless stage transitions for musical ensembles.',
          style: 'Stagecraft',
          effects: { trust: 15, morale: 14, fatigue: -8, statBoost: 'stagePresence', skillKey: 'musicalDir', skillXp: 22 },
          reply: '"Never freeze between songs—let the movement carry the breath from one scene straight into the next!"',
          insight: 'Real-World Directing Tip: Continuous physical transition keeps audience energy from dipping between musical numbers.'
        },
        {
          label: 'Skip the floor and scroll through venue invoices.',
          style: 'Distracted',
          effects: { trust: -5, morale: -5, fatigue: 0, skillKey: 'eventOps', skillXp: 6 },
          reply: 'He chuckles warmly. "Alright, accountant—next time leave the tablet in the office!"',
          insight: 'Real-World Insight: Being fully present is the simplest gift you can give a friend.'
        }
      ]
    },
    {
      stage: 1,
      title: 'Rio Stories & Wingman Laughs',
      location: 'Rooftop Terrace Bench',
      prompt: 'Rafael strums warm bossa chords under the city stars. "Moving away from Rio was tough at first," he admits with a bright smile. "Having a true friend like you in my corner makes this wild city feel warm."',
      choices: [
        {
          label: 'Return the warmth: "You brought pure sunlight into our lounge, Rafael—always got your back, brother."',
          style: 'True Brotherhood / Friend',
          effects: { trust: 19, morale: 18, fatigue: -15, statBoost: 'vocals', skillKey: 'eq', skillXp: 22, revealDynamic: true },
          reply: 'He claps your shoulder warmly, grinning wide. "Family for life—now tell me who we\'re impressing at Friday\'s gala!"',
          insight: 'Real-World Insight: Expats and touring artists thrive when they find genuine chosen family.'
        },
        {
          label: 'Ask him to co-host a Brazilian Bossa & Karaoke Sunset Event next month.',
          style: 'Creative Partner',
          effects: { trust: 16, morale: 16, fatigue: -6, statBoost: 'reliability', skillKey: 'eventOps', skillXp: 22 },
          reply: '"Bossa, caipirinhas, and midnight duets? We\'re going to pack the whole street!"',
          insight: 'Real-World Event Tip: Culturally authentic themed nights create unforgettable word of mouth.'
        },
        {
          label: 'Tell him to stop improvising so much on stage.',
          style: 'Rigid',
          effects: { trust: -7, morale: -7, fatigue: 0, skillKey: 'musicalDir', skillXp: 5 },
          reply: 'He shrugs lightly. "Take away the spark and you just have robots in nice shoes."',
          insight: 'Real-World Insight: Leave controlled space for performer improvisation.'
        }
      ]
    }
  ],

  priya: [
    {
      stage: 0,
      title: 'Chai, Classical Ragas & Stage Storytelling',
      location: 'Cozy Lounge Corner Table',
      prompt: 'Priya pours fragrant spiced chai and smiles brightly. "I love how curious you are about music from everywhere," she says warmly. "Want to hear how Indian classical vocal ornaments can turn a Broadway ballad into pure goosebumps?"',
      choices: [
        {
          label: 'Listen eagerly and workshop a vocal arrangement for your next musical together.',
          style: 'Artistic Collaborator',
          effects: { trust: 17, morale: 16, fatigue: -10, statBoost: 'vocals', skillKey: 'musicalDir', skillXp: 22 },
          reply: 'She sings a silky four-note run that gives you chills, beaming. "YES! Imagine that right over a live string section—pure magic!"',
          insight: 'Real-World Production: Blending classical vocal traditions with modern theater creates showstopping signature moments.'
        },
        {
          label: 'Ask how she balances her family\'s expectations back in Mumbai with chasing her own bold dreams.',
          style: 'Empathetic Confidant',
          effects: { trust: 18, morale: 16, fatigue: -12, statBoost: 'acting', skillKey: 'eq', skillXp: 20 },
          reply: 'She exhales warmly, touched. "Thank you for actually asking. It\'s heavy sometimes—having a friend who understands makes it ten times lighter."',
          insight: 'Real-World Friendship Insight: Listening without rushing to "fix" makes friends feel deeply understood.'
        },
        {
          label: 'Say she should just ignore her family completely.',
          style: 'Insensitive',
          effects: { trust: -7, morale: -7, fatigue: 0, skillKey: 'eq', skillXp: 5 },
          reply: 'She shakes her head softly. "Family love isn\'t that simple—I want to honor them *and* build my own voice."',
          insight: 'Real-World Cultural EQ: Respect the nuance of cross-cultural family ties.'
        }
      ]
    },
    {
      stage: 1,
      title: 'Dreaming Big Without Limits',
      location: 'Theater Mezzanine, Dusk',
      prompt: 'Priya gazes at the grand empty stage with shining eyes. "You never once tried to put me in a tiny box," she tells you warmly. "Best creative ally—and best friend—I could have hoped to meet abroad."',
      choices: [
        {
          label: 'Cheer her on: "You\'re headlining the Grand Starlight marquee soon, Priya—and I\'m front row cheering loudest!"',
          style: 'Fierce Champion',
          effects: { trust: 19, morale: 18, fatigue: -14, statBoost: 'dance', skillKey: 'eq', skillXp: 22, revealDynamic: true },
          reply: 'She laughs radiantly, squeezing your arm. "Deal—and I\'m saving your favorite seat on opening night!"',
          insight: 'Real-World Insight: Unconditional belief from a trusted friend fuels fearless artistic leaps.'
        },
        {
          label: 'Invite her to help design choreography workshops for newer cast members.',
          style: 'Leadership Partner',
          effects: { trust: 16, morale: 15, fatigue: -6, statBoost: 'stagePresence', skillKey: 'talentEye', skillXp: 20 },
          reply: '"I would *love* that! Helping young performers find precision and grace is my favorite thing."',
          insight: 'Real-World Management: Empowering rising stars to mentor others multiplies studio excellence.'
        },
        {
          label: 'Complain about rehearsal costs.',
          style: 'Mood-Killer',
          effects: { trust: -4, morale: -5, fatigue: 0, skillKey: 'eventOps', skillXp: 6 },
          reply: 'She smiles politely. "Let\'s talk budgets tomorrow morning."',
          insight: 'Real-World Insight: Match the emotional tone of the moment.'
        }
      ]
    }
  ],

  minjae: [
    {
      stage: 0,
      title: 'Midnight Korean BBQ & Zero PR',
      location: 'Private Back-Room Grill Table',
      prompt: 'Min-Jae flips sizzling brisket cleanly and smirks with dry relief. "No managers watching my calories, no cameras, no forced fan-service," he says, raising a cold glass. "Honestly, just grabbing dinner with a normal human friend feels revolutionary. How do you stay sane running a theater?"',
      choices: [
        {
          label: 'Laugh honestly: "Good food, great friends, and refusing to turn artists into machines—eat up, Min-Jae."',
          style: 'Real Friend',
          effects: { trust: 18, morale: 18, fatigue: -14, statBoost: 'reliability', skillKey: 'eq', skillXp: 20 },
          reply: 'He laughs genuinely—not the polished camera laugh—and clinks glasses. "Finally an agency that treats performers like people. Respect."',
          insight: 'Real-World Management: Humane work culture attracts top-tier global stars who are burned out by exploitative systems.'
        },
        {
          label: 'Geek out over K-pop stagecraft, wireless ear-monitors, and razor-sharp dance formations.',
          style: 'Craft Exchange',
          effects: { trust: 16, morale: 14, fatigue: -8, statBoost: 'dance', skillKey: 'eventOps', skillXp: 22 },
          reply: 'His eyes light up immediately. "Oh, let me sketch our lighting-to-footwork cue timing on a napkin—your next synth-pop show is about to look insane!"',
          insight: 'Real-World Production: K-pop staging discipline (synchronized lighting + camera/sightline blocking) elevates live musicals dramatically.'
        },
        {
          label: 'Ask him to sign autographs for your investors right now.',
          style: 'Exploitative',
          effects: { trust: -11, morale: -10, fatigue: 4, skillKey: 'eq', skillXp: 5 },
          reply: 'His expression shuts down coldly. "I thought we were off the clock. Goodnight."',
          insight: 'Real-World Insight: Never turn a friend\'s private meal into an unpaid promo stunt.'
        }
      ]
    },
    {
      stage: 1,
      title: 'Unscripted Confidants',
      location: 'Quiet Rehearsal Loft',
      prompt: 'Min-Jae leans against the studio mirror in a hoodie, completely relaxed. "You\'re one of maybe two people in this whole industry I trust with my real unfiltered thoughts," he says quietly. "Thanks for never making it weird."',
      choices: [
        {
          label: 'Keep it solid: "Vault is locked forever, Min-Jae. You\'ve always got a safe space and a real friend here."',
          style: 'Trusted Confidant',
          effects: { trust: 19, morale: 18, fatigue: -15, statBoost: 'vocals', skillKey: 'eq', skillXp: 22, revealDynamic: true },
          reply: 'He nods with rare warmth, grinning sideways. "Solid. Now come help me pick a ridiculous karaoke song nobody expects me to sing."',
          insight: 'Real-World Insight: Discretion and trustworthiness are the rarest currencies in entertainment.'
        },
        {
          label: 'Collaborate on a bold new musical arrangement that lets him showcase raw acting beyond pop perfection.',
          style: 'Career Architect',
          effects: { trust: 17, morale: 16, fatigue: -6, statBoost: 'acting', skillKey: 'musicalDir', skillXp: 22 },
          reply: '"A gritty, raw dramatic role? That\'s literally why I left Seoul. Let\'s build it!"',
          insight: 'Real-World Casting: Helping stars break out of typecasting earns deep loyalty.'
        },
        {
          label: 'Tell him he should play it safe with glossy pop tracks.',
          style: 'Typecasting',
          effects: { trust: -7, morale: -6, fatigue: 0, skillKey: 'talentEye', skillXp: 5 },
          reply: 'He sighs dryly. "If I wanted safe, I\'d still be lip-syncing on TV."',
          insight: 'Real-World Insight: Listen to where an artist wants to grow next.'
        }
      ]
    }
  ],

  talia: [
    {
      stage: 0,
      title: 'Rigging Safety & Late-Night Flat Whites',
      location: 'Stage Wing & Tech Catwalk',
      prompt: 'Talia checks a stage harness knot effortlessly and hands you a fresh flat white. "Kia ora, boss! Back in Auckland we had a saying: take care of the crew and the show takes care of itself. Want the crash course on safe stunt choreography that makes audiences gasp?"',
      choices: [
        {
          label: 'Learn eagerly: "Yes! Show me how to stage jaw-dropping action without ever risking an artist\'s safety."',
          style: 'Pro Producer',
          effects: { trust: 17, morale: 16, fatigue: -10, statBoost: 'dance', skillKey: 'eventOps', skillXp: 22 },
          reply: 'She grins proudly. "Rule one: angles create illusion, never reckless leaps. You\'re already smarter than half the directors I\'ve toured with!"',
          insight: 'Real-World Stage Production: Smart sightlines and lighting sell dramatic spectacle safely.'
        },
        {
          label: 'Kick back and swap hilarious tour disasters over coffee.',
          style: 'Fast Friends',
          effects: { trust: 16, morale: 18, fatigue: -14, statBoost: 'reliability', skillKey: 'eq', skillXp: 18 },
          reply: 'Her booming laugh echoes across the empty theater. "Oh mate, I haven\'t laughed this hard in months!"',
          insight: 'Real-World Insight: Shared humor dissolves stress and builds immediate camaraderie.'
        },
        {
          label: 'Say safety checks slow down rehearsal schedules.',
          style: 'Reckless',
          effects: { trust: -11, morale: -10, fatigue: 0, skillKey: 'eventOps', skillXp: 5 },
          reply: 'Her warm grin vanishes instantly. "An injury ends a career. Never cut safety corners on my stage."',
          insight: 'Real-World Ethics: Crew and performer safety is always non-negotiable.'
        }
      ]
    },
    {
      stage: 1,
      title: 'Backstage Protectors',
      location: 'Quiet Lounge Bar, Midnight',
      prompt: 'Talia raises a pint glass with a fierce, warm grin. "You look out for rookies, pay fair, and never fold under pressure. You\'re proper family now—anyone messes with your theater, they go through me first."',
      choices: [
        {
          label: 'Clink glasses hard: "Best ally in two hemispheres, Talia—honored to share every stage with you!"',
          style: 'Fierce Loyalty',
          effects: { trust: 19, morale: 18, fatigue: -15, statBoost: 'vocals', skillKey: 'eq', skillXp: 22, revealDynamic: true },
          reply: '"Right back at you, legend! Let\'s make this season unforgettable!"',
          insight: 'Real-World Insight: Standing up for your team builds fiercely loyal champions.'
        },
        {
          label: 'Ask her to lead your cast warm-up & vocal stamina drills before Opening Nights.',
          style: 'Team Captain',
          effects: { trust: 16, morale: 16, fatigue: -10, statBoost: 'stagePresence', skillKey: 'musicalDir', skillXp: 20 },
          reply: '"Count on it—zero pulled muscles and powerhouse belts from act one to encore!"',
          insight: 'Real-World Theater Ops: Structured warm-ups drastically reduce show-week fatigue and vocal strain.'
        },
        {
          label: 'Shrug off her loyalty casually.',
          style: 'Cold',
          effects: { trust: -6, morale: -5, fatigue: 0, skillKey: 'eq', skillXp: 5 },
          reply: 'She nods quietly and takes a sip. "Right—catch you at tech."',
          insight: 'Real-World Insight: Acknowledge heartfelt loyalty warmly.'
        }
      ]
    }
  ],

  viktor: [
    {
      stage: 0,
      title: 'Cello Harmonics & Noir Scoring',
      location: 'Candlelit Orchestra Pit',
      prompt: 'Viktor draws a haunting minor chord across his cello, letting the resonance fade into the dark auditorium before glancing up. "Sit," he says with dry Warsaw politeness. "Most producers hear melody and ignore silence. If you want our noir musicals to win awards, listen closely to the cello line."',
      choices: [
        {
          label: 'Listen with genuine focus: "That dissonance right before the vocal enters makes the whole scene ache—teach me how you score tension."',
          style: 'Kindred Craft',
          effects: { trust: 18, morale: 15, fatigue: -8, statBoost: 'acting', skillKey: 'musicalDir', skillXp: 24 },
          reply: 'A rare, genuinely pleased smile touches his lips. "You actually hear subtext. Rare. Come—I\'ll show you how to score an entire act like cinema."',
          insight: 'Real-World Musical Direction: Underscoring dialogue with subtle harmonic tension makes audiences feel emotion before a single lyric is sung.'
        },
        {
          label: 'Pour two strong black teas and talk favorite European films & novels off the clock.',
          style: 'Intellectual Friend',
          effects: { trust: 16, morale: 16, fatigue: -12, statBoost: 'reliability', skillKey: 'eq', skillXp: 18 },
          reply: 'He relaxes visibly into his chair. "Intelligent conversation without empty noise—perhaps this city has hope after all."',
          insight: 'Real-World Insight: Introspective friends bond deeply over unhurried, substantive conversation.'
        },
        {
          label: 'Tell him his cello score is too moody and needs upbeat pop claps.',
          style: 'Clashing Taste',
          effects: { trust: -9, morale: -8, fatigue: 0, skillKey: 'musicalDir', skillXp: 5 },
          reply: 'He packs his bow smoothly. "If you want shopping-mall jingles, hire an algorithm."',
          insight: 'Real-World Insight: Match composers to the emotional genre they excel at.'
        }
      ]
    },
    {
      stage: 1,
      title: 'Word Is Bond',
      location: 'Twilight Mezzanine Balcony',
      prompt: 'Viktor offers a crisp nod of unmistakable respect over espresso. "In Warsaw, friendship is slow to earn and permanent once given," he says plainly. "You keep your word, you defend bold art—consider me a permanent ally of your house."',
      choices: [
        {
          label: 'Honor it sincerely: "Your integrity and artistry elevated everything we build, Viktor. Proud to call you my friend."',
          style: 'Deep Respect',
          effects: { trust: 19, morale: 18, fatigue: -14, statBoost: 'vocals', skillKey: 'eq', skillXp: 22, revealDynamic: true },
          reply: 'He raises his cup with genuine warmth. "Na zdrowie—to fearless art and unbreakable trust."',
          insight: 'Real-World Insight: Keeping small promises consistently builds lifelong trust with high-integrity collaborators.'
        },
        {
          label: 'Commission him to mentor your ensemble on dark-romantic dramatic pacing.',
          style: 'Artistic Partner',
          effects: { trust: 16, morale: 15, fatigue: -6, statBoost: 'stagePresence', skillKey: 'talentEye', skillXp: 22 },
          reply: '"Gladly. I will have them commanding silence like Warsaw repertory veterans."',
          insight: 'Real-World Production: Cross-pollinating theatrical traditions makes every cast sharper.'
        },
        {
          label: 'Rush the conversation to take a sales call.',
          style: 'Rushed',
          effects: { trust: -6, morale: -5, fatigue: 0, skillKey: 'eq', skillXp: 5 },
          reply: 'He inclines his head coolly. "Another time, then."',
          insight: 'Real-World Insight: Give meaningful moments unhurried attention.'
        }
      ]
    }
  ],

  valentina: [
    {
      stage: 0,
      title: 'Milonga Footwork & Late-Night Malbec',
      location: 'Empty Cabaret Floor',
      prompt: 'Valentina kicks her heels effortlessly across the hardwood and laughs, holding out two glasses of Malbec. "Finally, an evening with zero producers telling me to smile smaller!" she says warmly. "Want the Buenos Aires secret to making an audience forget to blink during a dramatic solo?"',
      choices: [
        {
          label: 'Learn eagerly: "Show me—how do you build that razor-sharp Buenos Aires stillness right before a vocal climax?"',
          style: 'Artistic Partner',
          effects: { trust: 17, morale: 16, fatigue: -10, statBoost: 'acting', skillKey: 'musicalDir', skillXp: 22 },
          reply: 'Her dark eyes gleam. "Plant your weight low, drop your voice half a notch, and wait one beat longer than feels safe. Works on every stage on Earth!"',
          insight: 'Real-World Stagecraft: Grounding posture and delaying a dramatic cue by one beat amplifies audience tension.'
        },
        {
          label: 'Laugh off the week\'s chaos together and swap favorite backstage horror stories.',
          style: 'Fierce Friend',
          effects: { trust: 16, morale: 18, fatigue: -14, statBoost: 'stagePresence', skillKey: 'eq', skillXp: 18 },
          reply: '"Haha, okay—your soundboard story beats my broken tango heel in Madrid! Best friend in this whole theater."',
          insight: 'Real-World Insight: Shared humor turns high-intensity creatives into loyal friends.'
        },
        {
          label: 'Ask her to tone down her dramatic flair for safe suburban audiences.',
          style: 'Tone-Deaf',
          effects: { trust: -8, morale: -8, fatigue: 0, skillKey: 'musicalDir', skillXp: 5 },
          reply: 'She smirks coolly. "Safe theater puts people to sleep, amigo."',
          insight: 'Real-World Insight: Bold artistry is what sells repeat tickets.'
        }
      ]
    },
    {
      stage: 1,
      title: 'Tango Allies Forever',
      location: 'Candlelit Velvet Booth',
      prompt: 'Valentina raises her glass with unmistakable warmth. "In this business, people promise the moon and vanish on opening night. You actually show up, fight for your cast, and keep it real. You\'ve got a friend for life."',
      choices: [
        {
          label: 'Clink glasses warmly: "From Buenos Aires to Broadway, Valentina—always proud to have you in our house!"',
          style: 'Ride-or-Die Friend',
          effects: { trust: 19, morale: 18, fatigue: -14, statBoost: 'dance', skillKey: 'eq', skillXp: 22, revealDynamic: true },
          reply: '"Salud! Next season we\'re tearing the roof off the Starlight Theater together!"',
          insight: 'Real-World Insight: Consistent follow-through earns fierce international loyalty.'
        },
        {
          label: 'Co-design a fiery Buenos Aires Cabaret Showcase event with her as artistic co-lead.',
          style: 'Co-Producer',
          effects: { trust: 16, morale: 16, fatigue: -6, statBoost: 'vocals', skillKey: 'eventOps', skillXp: 22 },
          reply: '"Live bandoneon, candlelit tables, and killer duets? Sold out before we even print flyers!"',
          insight: 'Real-World Event Strategy: Distinct cultural concepts stand out effortlessly in crowded nightlife markets.'
        },
        {
          label: 'Start complaining about minor bar inventory costs.',
          style: 'Buzzkill',
          effects: { trust: -4, morale: -5, fatigue: 0, skillKey: 'eventOps', skillXp: 6 },
          reply: 'She laughs wryly. "Leave the napkins to accounting tonight, please."',
          insight: 'Real-World Insight: Protect friendships from mundane work stress.'
        }
      ]
    }
  ],

  freya: [
    {
      stage: 0,
      title: 'Stockholm Synth-Noir Sound Lab',
      location: 'Twilight Audio Suite',
      prompt: 'Freya adjusts an analog synthesizer filter until a shimmering Nordic pad fills the room, offering you black coffee with a serene smile. "Good—you appreciate quiet precision," she says softly. "Want to hear how minimalist sound design makes a modest theater feel like an IMAX dream?"',
      choices: [
        {
          label: 'Dive into the soundcraft: "Yes—teach me how you layer sub-bass and silence so every vocal lyric shimmers."',
          style: 'Sound Visionary',
          effects: { trust: 18, morale: 15, fatigue: -8, statBoost: 'vocals', skillKey: 'musicalDir', skillXp: 24 },
          reply: 'Her ice-blue eyes brighten warmly. "Carve space at 300 Hz for the human voice, let the sub-bass breathe beneath—instant goosebumps. You have a remarkable ear."',
          insight: 'Real-World Audio Craft: Carving frequency space around the human voice makes live vocals sound crystal-clear without harsh volume.'
        },
        {
          label: 'Enjoy quiet fika—pastries, coffee, and candid off-duty conversation.',
          style: 'Calm Confidant',
          effects: { trust: 17, morale: 16, fatigue: -14, statBoost: 'reliability', skillKey: 'eq', skillXp: 18 },
          reply: 'She exhales comfortably. "Proper fika with a friend who doesn\'t fill every silence with noise—rare and lovely."',
          insight: 'Real-World Cultural EQ: Comfortable silence is a sign of deep trust in Nordic friendships.'
        },
        {
          label: 'Say minimalist sound feels empty and needs loud horns everywhere.',
          style: 'Clashing',
          effects: { trust: -7, morale: -6, fatigue: 0, skillKey: 'musicalDir', skillXp: 5 },
          reply: 'She smiles politely. "Noise is easy; atmosphere requires discipline."',
          insight: 'Real-World Insight: Restraint is often what separates luxury production from clutter.'
        }
      ]
    },
    {
      stage: 1,
      title: 'Serene Alliance',
      location: 'Glass Rooftop Corner',
      prompt: 'Freya clinks her porcelain cup lightly to yours. "I choose my circle carefully," she tells you with rare warmth. "Your clarity, fairness, and taste make this studio feel like home. Count on me whenever you build something bold."',
      choices: [
        {
          label: 'Honor her trust: "You brought pure brilliance into our house, Freya—thrilled to call you my friend and collaborator."',
          style: 'Deep Respect',
          effects: { trust: 19, morale: 18, fatigue: -14, statBoost: 'stagePresence', skillKey: 'eq', skillXp: 22, revealDynamic: true },
          reply: '"Skål—to calm minds and unforgettable stages."',
          insight: 'Real-World Insight: Quiet consistency builds unbreakable loyalty with exacting partners.'
        },
        {
          label: 'Invite her to overhaul your venue acoustics and live event lighting presets.',
          style: 'Tech Partner',
          effects: { trust: 16, morale: 15, fatigue: -6, statBoost: 'acting', skillKey: 'eventOps', skillXp: 22 },
          reply: '"Already sketching the cue palette—your audiences are going to feel the upgrade on note one."',
          insight: 'Real-World Venue Ops: Investing in acoustics and lighting presets pays dividends on every single show.'
        },
        {
          label: 'Push her to rush her next musical arrangement in half the time.',
          style: 'Pressuring',
          effects: { trust: -8, morale: -7, fatigue: 6, skillKey: 'eventOps', skillXp: 5 },
          reply: 'Her expression cools cleanly. "Rushed craft is sloppy craft. Respect the timeline."',
          insight: 'Real-World Management: Protecting creative timelines preserves quality and trust.'
        }
      ]
    }
  ],

  mateo: [
    {
      stage: 0,
      title: 'Spanish Guitar & Tapas After Tech Week',
      location: 'Cozy Lounge Back Booth',
      prompt: 'Mateo sets down a warm plate of patatas bravas and strums a crisp flamenco flourish, grinning warmly. "Amigo, you survived tech week with your sanity intact—that deserves Rioja and music!" he laughs. "Want to see how flamenco rhythm cues keep an ensemble locked tighter than a metronome?"',
      choices: [
        {
          label: 'Clap the compás rhythm together and learn his rehearsal tricks.',
          style: 'Rhythm Ally',
          effects: { trust: 17, morale: 16, fatigue: -12, statBoost: 'dance', skillKey: 'musicalDir', skillXp: 22 },
          reply: 'He beams proudly as you lock into the twelve-beat cadence. "¡Olé! Wait till we use that warm-up circle with the whole cast!"',
          insight: 'Real-World Directing: Shared rhythmic warm-ups synchronize an entire cast before stepping onstage.'
        },
        {
          label: 'Just relax over tapas, swap travel stories, and enjoy a true friend night.',
          style: 'Brotherhood / Friend',
          effects: { trust: 17, morale: 18, fatigue: -15, statBoost: 'vocals', skillKey: 'eq', skillXp: 18 },
          reply: '"Haha, this is living! Good food, real friendship—nothing better in Madrid or here."',
          insight: 'Real-World Insight: Celebrating small milestones together keeps team morale sky-high.'
        },
        {
          label: 'Spend dinner criticizing another cast member\'s footwork.',
          style: 'Negative',
          effects: { trust: -7, morale: -7, fatigue: 0, skillKey: 'eq', skillXp: 5 },
          reply: 'He shakes his head gently. "Coach them in the studio, amigo—never roast them at the dinner table."',
          insight: 'Real-World Leadership: Loyalty behind closed doors defines great team culture.'
        }
      ]
    },
    {
      stage: 1,
      title: 'Honor & Brotherhood',
      location: 'Theater Mezzanine Rail',
      prompt: 'Mateo claps a steady hand on your shoulder, grinning sincerely. "You treat artists with real honor—fair contracts, bold shows, and genuine heart. Anytime you need someone to anchor a production or back you up, I\'m right there."',
      choices: [
        {
          label: 'Toast warmly: "Honor goes both ways, Mateo—you bring pure fire and heart to everything we stage!"',
          style: 'Loyal Ally',
          effects: { trust: 19, morale: 18, fatigue: -14, statBoost: 'stagePresence', skillKey: 'eq', skillXp: 22, revealDynamic: true },
          reply: '"¡Salud, my friend! Here\'s to standing ovations for years to come!"',
          insight: 'Real-World Insight: Mutual honor builds a creative circle that lasts across seasons.'
        },
        {
          label: 'Brainstorm a grand Spanish-fusion choreography centerpiece for your next Broadway musical.',
          style: 'Creative Vision',
          effects: { trust: 16, morale: 16, fatigue: -6, statBoost: 'reliability', skillKey: 'musicalDir', skillXp: 22 },
          reply: '"Guitars, brass, and thirty heels hitting in unison? Critics will lose their minds!"',
          insight: 'Real-World Production: Signature visual-musical centerpieces become the moments audiences tell friends about.'
        },
        {
          label: 'Ask him to cover an extra unpaid shift.',
          style: 'Unfair',
          effects: { trust: -9, morale: -8, fatigue: 4, skillKey: 'eventOps', skillXp: 5 },
          reply: 'His smile turns firm. "Never confuse friendship with free labor, amigo."',
          insight: 'Real-World Ethics: Always pay friends fairly.'
        }
      ]
    }
  ],

  zayn: [
    {
      stage: 0,
      title: 'Cairo Hospitality & Event Mastery',
      location: 'Lantern-Lit Rooftop Table',
      prompt: 'Zayn pours fragrant mint tea from high above the glass without spilling a drop, smiling smoothly. "Hospitality is an art form in Cairo," he says warmly. "Lighting, scent, welcome pacing—when guests feel treasured in the first ninety seconds, they remember your venue forever. Want my VIP gala checklist?"',
      choices: [
        {
          label: 'Take notes eagerly: "Teach me the 90-second luxury welcome—let\'s elevate every event we produce!"',
          style: 'Hospitality Partner',
          effects: { trust: 18, morale: 15, fatigue: -10, statBoost: 'reliability', skillKey: 'eventOps', skillXp: 24 },
          reply: 'He grins with genuine pleasure. "Warm lighting at the entry, zero clipboard bottleneck, live acoustic oud or jazz already breathing—instant enchantment."',
          insight: 'Real-World Event Management: The first 90 seconds of arrival set a guest\'s emotional verdict for the entire evening.'
        },
        {
          label: 'Jam together casually while he plays hypnotic oud-jazz improvisations.',
          style: 'Relaxed Friend',
          effects: { trust: 16, morale: 18, fatigue: -14, statBoost: 'vocals', skillKey: 'crowdHost', skillXp: 18 },
          reply: 'He laughs warmly as the melody flows effortlessly. "Now this is how musicians unwind—best lounge in town, hands down."',
          insight: 'Real-World Insight: Creative play without pressure recharges both artists and managers.'
        },
        {
          label: 'Say luxury hospitality is overpriced fluff.',
          style: 'Cynical',
          effects: { trust: -7, morale: -6, fatigue: 0, skillKey: 'eventOps', skillXp: 5 },
          reply: 'He arches an amused brow. "Details are the difference between a $20 cover and a $200 gala."',
          insight: 'Real-World Insight: Perceived value lives in thoughtful guest experience.'
        }
      ]
    },
    {
      stage: 1,
      title: 'Midnight Producers & Real Friends',
      location: 'Velvet Lounge Corner',
      prompt: 'Zayn raises his teacup with warm Cairo grace. "I\'ve worked with promoters from Cairo to London," he tells you sincerely. "Rarely do I meet someone who balances sharp business sense with such real kindness. Proud to call you my friend."',
      choices: [
        {
          label: 'Return the toast: "You turned our events into pure gold, Zayn—grateful to have you in my inner circle!"',
          style: 'Trusted Confidant',
          effects: { trust: 19, morale: 18, fatigue: -14, statBoost: 'stagePresence', skillKey: 'eq', skillXp: 22, revealDynamic: true },
          reply: '"Always, my friend—next gala, we\'re setting a new standard for the whole city!"',
          insight: 'Real-World Insight: Genuine warmth paired with business competence attracts world-class collaborators.'
        },
        {
          label: 'Ask him to co-produce an International Midnight Jazz & Oud Festival at your venue.',
          style: 'Global Vision',
          effects: { trust: 17, morale: 16, fatigue: -6, statBoost: 'acting', skillKey: 'eventOps', skillXp: 22 },
          reply: '"Now you\'re speaking my language! Press and patrons will be talking about it all year."',
          insight: 'Real-World Event Strategy: Signature flagship festivals turn a venue into a cultural landmark.'
        },
        {
          label: 'Cut the night short to obsess over minor seating charts.',
          style: 'Over-Anxious',
          effects: { trust: -4, morale: -4, fatigue: 2, skillKey: 'eventOps', skillXp: 6 },
          reply: 'He chuckles warmly. "Breathe, my friend—seating charts can wait till sunrise."',
          insight: 'Real-World Insight: Knowing when to stop optimizing protects your energy and friendships.'
        }
      ]
    }
  ],

  camila: [
    {
      stage: 0,
      title: 'Medellín Salsa Footwork & Coffee',
      location: 'Rehearsal Dance Studio',
      prompt: 'Camila drops a blazing salsa track on the studio speaker and laughs brightly. "Come on, boss—five minutes off your clipboard! Let me teach you how Colombian dancers make a crowded floor move like one heartbeat!"',
      choices: [
        {
          label: 'Jump right in and learn her three-count hip-turn choreography cues.',
          style: 'Joyful Partner',
          effects: { trust: 17, morale: 18, fatigue: -12, statBoost: 'dance', skillKey: 'musicalDir', skillXp: 22 },
          reply: '"AYY! Look at that timing! Put that turn in Act II and the audience is going to jump out of their seats!"',
          insight: 'Real-World Directing: High-energy ensemble dance breaks reset audience attention cleanly mid-show.'
        },
        {
          label: 'Sip fresh Colombian coffee together and swap favorite live-music stories.',
          style: 'Warm Buddy',
          effects: { trust: 16, morale: 16, fatigue: -14, statBoost: 'vocals', skillKey: 'eq', skillXp: 18 },
          reply: '"Best coffee break in the city—you actually know how to laugh off a crazy week!"',
          insight: 'Real-World Insight: Relaxed laughter prevents creative team fatigue.'
        },
        {
          label: 'Tell her salsa turns look too flashy for Broadway.',
          style: 'Rigid',
          effects: { trust: -8, morale: -8, fatigue: 0, skillKey: 'musicalDir', skillXp: 5 },
          reply: 'She laughs wryly. "Tell that to every standing ovation we got last month!"',
          insight: 'Real-World Insight: Bold cultural rhythms invigorate modern theater.'
        }
      ]
    },
    {
      stage: 1,
      title: 'Partners in Rhythm',
      location: 'Rooftop Terrace Booth',
      prompt: 'Camila bumps your shoulder with bright warmth. "Zero fake drama, huge ambition, and endless laughter—honestly, you\'re my favorite ally in this whole town, friend!"',
      choices: [
        {
          label: 'Toast warmly: "From Medellín to mainstage headlines—always proud to have you in our corner, Camila!"',
          style: 'Ride-or-Die Friend',
          effects: { trust: 19, morale: 18, fatigue: -14, statBoost: 'stagePresence', skillKey: 'eq', skillXp: 22, revealDynamic: true },
          reply: '"¡Salud! We\'re going to make every theater in town dance!"',
          insight: 'Real-World Insight: Celebrating friends loudly deepens lifelong loyalty.'
        },
        {
          label: 'Co-plan a Latin Rhythms & Karaoke Gala to pack the house next month.',
          style: 'Event Partner',
          effects: { trust: 16, morale: 16, fatigue: -6, statBoost: 'reliability', skillKey: 'eventOps', skillXp: 22 },
          reply: '"Live brass, salsa karaoke, and packed booths? Let\'s lock the date!"',
          insight: 'Real-World Event Strategy: High-joy themed nights drive huge repeat bar revenue.'
        },
        {
          label: 'Turn dinner into a budget lecture.',
          style: 'Dry',
          effects: { trust: -4, morale: -5, fatigue: 0, skillKey: 'eventOps', skillXp: 6 },
          reply: '"Save the receipts for Monday morning, boss!"',
          insight: 'Real-World Insight: Keep friendship hangouts fun.'
        }
      ]
    }
  ],

  isabela: [
    {
      stage: 0,
      title: 'Silk Draping & Bahia Acoustics',
      location: 'Backstage Costume Atelier',
      prompt: 'Isabela pins champagne silk gracefully on a dress form while warm samba plays softly. "Lighting and fabric speak the same language," she smiles warmly. "Want to see how one satin color shift changes an entire musical act\'s mood?"',
      choices: [
        {
          label: 'Collaborate eagerly on your next musical\'s visual color palette.',
          style: 'Creative Visionary',
          effects: { trust: 17, morale: 16, fatigue: -10, statBoost: 'stagePresence', skillKey: 'musicalDir', skillXp: 22 },
          reply: '"Liquid gold under amber footlights for Act I, crimson velvet for Act II—oh, you have marvelous taste!"',
          insight: 'Real-World Theater Craft: Coordinating costume fabric with stage lighting multiplies perceived budget.'
        },
        {
          label: 'Sit back over passionfruit juice and hear stories of Salvador da Bahia\'s music nights.',
          style: 'Warm Confidant',
          effects: { trust: 17, morale: 18, fatigue: -14, statBoost: 'vocals', skillKey: 'eq', skillXp: 18 },
          reply: '"Talking about home with someone who really listens feels like warm sunlight."',
          insight: 'Real-World Insight: Deep listening makes friends feel truly valued.'
        },
        {
          label: 'Say cheap off-the-rack costumes are fine.',
          style: 'Dismissive',
          effects: { trust: -8, morale: -7, fatigue: 0, skillKey: 'eventOps', skillXp: 5 },
          reply: 'She smiles gently. "Audiences feel quality even from row twenty."',
          insight: 'Real-World Insight: Visual craft elevates audience perception.'
        }
      ]
    },
    {
      stage: 1,
      title: 'Golden Creative Allies',
      location: 'Candlelit Lounge Table',
      prompt: 'Isabela clinks her glass softly against yours. "Thank you for never rushing my art—having a friend who honors beauty and patience is rare."',
      choices: [
        {
          label: 'Affirm warmly: "Your voice and your atelier turned our venue into art, Isabela—grateful for you always."',
          style: 'Deep Friendship',
          effects: { trust: 19, morale: 18, fatigue: -15, statBoost: 'acting', skillKey: 'eq', skillXp: 22, revealDynamic: true },
          reply: '"Obrigada, my dear friend—to many more golden curtains together!"',
          insight: 'Real-World Insight: Sincere gratitude fuels lasting artistic bonds.'
        },
        {
          label: 'Ask her to lead visual direction for your next VIP Red-Carpet Gala.',
          style: 'Artistic Lead',
          effects: { trust: 16, morale: 15, fatigue: -6, statBoost: 'dance', skillKey: 'eventOps', skillXp: 22 },
          reply: '"Candlelit gold draping and live Bahia jazz—your press photos will be iconic!"',
          insight: 'Real-World Events: Cohesive aesthetic direction turns guests into organic social promoters.'
        },
        {
          label: 'Rush her to finish three gowns overnight.',
          style: 'Overworking',
          effects: { trust: -8, morale: -9, fatigue: 6, skillKey: 'eventOps', skillXp: 5 },
          reply: 'She shakes her head calmly. "Good silk—and good artists—cannot be rushed."',
          insight: 'Real-World Management: Realistic lead times protect quality and trust.'
        }
      ]
    }
  ],

  zuri: [
    {
      stage: 0,
      title: 'Cape Town Grooves & Spotlight Design',
      location: 'Theater Lighting Console',
      prompt: 'Zuri programs a sweeping plum-and-gold beam across the stage and offers a cool smile. "Most venues waste half their lighting rig," she says smoothly. "Got twenty minutes? I\'ll show you how Cape Town club designers sync light cues to bass drops."',
      choices: [
        {
          label: 'Learn her lighting architecture for your next musical and live gala.',
          style: 'Tech & Art Ally',
          effects: { trust: 18, morale: 15, fatigue: -8, statBoost: 'stagePresence', skillKey: 'eventOps', skillXp: 24 },
          reply: '"Hit amber rim-light right on the vocal entrance, then drop to deep plum on the bridge—instant chills. Sharp student!"',
          insight: 'Real-World Production: Syncing lighting dynamics to musical phrasing turns any room into an immersive world.'
        },
        {
          label: 'Grab warm rooibos tea and trade candid stories about building a creative life abroad.',
          style: 'Trusted Friend',
          effects: { trust: 17, morale: 16, fatigue: -14, statBoost: 'vocals', skillKey: 'eq', skillXp: 18 },
          reply: 'Her cool poise melts into a warm laugh. "Good tea and real honesty—you\'re solid people."',
          insight: 'Real-World Insight: Grounded warmth wins over cool, discerning friends.'
        },
        {
          label: 'Say automatic rainbow strobes are easier.',
          style: 'Amateur',
          effects: { trust: -8, morale: -7, fatigue: 0, skillKey: 'eventOps', skillXp: 5 },
          reply: 'She arches one immaculate brow. "Rainbow strobes belong at middle-school discos."',
          insight: 'Real-World Insight: Restraint and intention define luxury lighting.'
        }
      ]
    },
    {
      stage: 1,
      title: 'Visionaries Together',
      location: 'Skyline Lounge Corner',
      prompt: 'Zuri raises her glass with rare, unmistakable warmth. "You back bold ideas and never flinch when the stakes rise. Proud to call you a true friend and partner in this city."',
      choices: [
        {
          label: 'Toast warmly: "Cape Town brilliance meets our mainstage—so proud to build this house alongside you, Zuri!"',
          style: 'Deep Alliance',
          effects: { trust: 19, morale: 18, fatigue: -14, statBoost: 'reliability', skillKey: 'eq', skillXp: 22, revealDynamic: true },
          reply: '"To owning every spotlight we step into—together!"',
          insight: 'Real-World Insight: Mutual respect between ambitious peers creates powerhouse teams.'
        },
        {
          label: 'Invite her to co-produce a Midnight Deep-House & Neo-Soul Showcase.',
          style: 'Co-Producer',
          effects: { trust: 16, morale: 16, fatigue: -6, statBoost: 'dance', skillKey: 'eventOps', skillXp: 22 },
          reply: '"Packed floor, plush lighting, live soul vocals—consider it sold out."',
          insight: 'Real-World Events: Genre-blending showcases expand your venue\'s demographic.'
        },
        {
          label: 'Check emails during her toast.',
          style: 'Distracted',
          effects: { trust: -7, morale: -6, fatigue: 0, skillKey: 'eq', skillXp: 5 },
          reply: 'She sets her glass down coolly. "Catch you at tech check."',
          insight: 'Real-World Insight: Give meaningful friendships undivided presence.'
        }
      ]
    }
  ],

  amina: [
    {
      stage: 0,
      title: 'Dakar Kora Rhythms & Storytelling',
      location: 'Quiet Rehearsal Loft',
      prompt: 'Amina sits cross-legged beside her kora harp, plucking cascading golden notes. "In Senegal, a griot doesn\'t just entertain—we tell the truth people are scared to say aloud," she smiles intently. "Want to build a fearless musical scene together from scratch?"',
      choices: [
        {
          label: 'Workshop a bold narrative arc with her and learn her storytelling rhythm.',
          style: 'Artistic Kindred',
          effects: { trust: 18, morale: 16, fatigue: -10, statBoost: 'acting', skillKey: 'musicalDir', skillXp: 24 },
          reply: 'Her eyes light up brilliantly. "YES! Put that silent beat right after the betrayal lyric—audiences will feel it in their bones!"',
          insight: 'Real-World Musical Writing: Emotional truth beats clever gimmicks every single time.'
        },
        {
          label: 'Share ginger hibiscus juice and talk poetry, film, and life honestly off the clock.',
          style: 'Soulful Friend',
          effects: { trust: 17, morale: 18, fatigue: -14, statBoost: 'vocals', skillKey: 'eq', skillXp: 18 },
          reply: '"Refreshing to have a friend who talks about real things instead of shallow gossip."',
          insight: 'Real-World Insight: Deep conversations turn acquaintances into lifelong confidants.'
        },
        {
          label: 'Tell her audiences prefer mindless fluff over real stories.',
          style: 'Cynical',
          effects: { trust: -9, morale: -8, fatigue: 0, skillKey: 'musicalDir', skillXp: 5 },
          reply: 'She shakes her head sharply. "Never underestimate an audience\'s hunger for truth."',
          insight: 'Real-World Insight: Great art respects the audience\'s intelligence.'
        }
      ]
    },
    {
      stage: 1,
      title: 'Fearless Confidants',
      location: 'Candlelit Velvet Booth',
      prompt: 'Amina grins candidly across the table. "You never once tried to shrink my voice or my weirdness. You\'re genuine chosen family in this wild town."',
      choices: [
        {
          label: 'Honor it warmly: "Never shrink for anyone, Amina—your fire makes every show we touch unforgettable!"',
          style: 'True Confidant',
          effects: { trust: 19, morale: 18, fatigue: -14, statBoost: 'dance', skillKey: 'eq', skillXp: 22, revealDynamic: true },
          reply: '"Always got your back, friend—let\'s shake up Broadway together!"',
          insight: 'Real-World Insight: Encouraging friends to stay unapologetically themselves earns rare devotion.'
        },
        {
          label: 'Ask her to lead an acoustic storytelling open-mic night to discover raw songwriters.',
          style: 'Scout Partner',
          effects: { trust: 16, morale: 16, fatigue: -6, statBoost: 'stagePresence', skillKey: 'talentEye', skillXp: 22 },
          reply: '"Oh, I love that! Raw truth on a single mic—we\'ll discover gems nobody else sees."',
          insight: 'Real-World Scouting: Hosting songwriter nights attracts original talent organically.'
        },
        {
          label: 'Push her to write a generic pop jingle.',
          style: 'Mismatch',
          effects: { trust: -7, morale: -7, fatigue: 0, skillKey: 'talentEye', skillXp: 5 },
          reply: '"Pass—save the soda jingles for somebody else."',
          insight: 'Real-World Insight: Align projects with an artist\'s core identity.'
        }
      ]
    }
  ],

  meiling: [
    {
      stage: 0,
      title: 'Jasmine Tea & Theatrical Illusion Craft',
      location: 'Candlelit Green Room',
      prompt: 'Mei-Ling snaps a crimson silk fan open with hypnotic grace and pours fragrant jasmine tea. "Precision is kindness to the audience," she observes smoothly. "Would you like to see how Shanghai opera blocking commands a 500-seat hall without a single wasted step?"',
      choices: [
        {
          label: 'Study her blocking precision and misdirection cues intently.',
          style: 'Dedicated Student / Peer',
          effects: { trust: 18, morale: 15, fatigue: -8, statBoost: 'acting', skillKey: 'musicalDir', skillXp: 24 },
          reply: 'A genuinely pleased smile warms her poised face. "Angle the shoulders 30 degrees before the reveal—the whole balcony watches your fingertips. Impressive focus."',
          insight: 'Real-World Directing: Clean geometric stage blocking focuses audience attention instantly.'
        },
        {
          label: 'Enjoy quiet tea and dry, razor-sharp conversation about classic cinema and theater.',
          style: 'Refined Friend',
          effects: { trust: 17, morale: 16, fatigue: -14, statBoost: 'vocals', skillKey: 'eq', skillXp: 18 },
          reply: '"Rare to share tea with someone who appreciates wit without noise. Delightful."',
          insight: 'Real-World Insight: Matching a friend\'s calm elegance creates effortless rapport.'
        },
        {
          label: 'Say stage blocking can just be improvised on opening night.',
          style: 'Sloppy',
          effects: { trust: -10, morale: -8, fatigue: 0, skillKey: 'musicalDir', skillXp: 5 },
          reply: 'Her phoenix eyes cool instantly. "Sloppiness is an insult to everyone who bought a ticket."',
          insight: 'Real-World Theater Craft: Crisp blocking frees actors to feel emotion safely.'
        }
      ]
    },
    {
      stage: 1,
      title: 'Silk & Honor',
      location: 'Private Velvet Mezzanine',
      prompt: 'Mei-Ling inclines her head with unmistakable respect and warmth. "High standards often make one lonely," she remarks softly. "Having a peer and true friend who values excellence as deeply as I do is a rare gift."',
      choices: [
        {
          label: 'Toast sincerely: "You raised the bar of our entire theater, Mei-Ling—honored to call you my friend."',
          style: 'Trusted Equal',
          effects: { trust: 19, morale: 18, fatigue: -14, statBoost: 'stagePresence', skillKey: 'eq', skillXp: 22, revealDynamic: true },
          reply: '"Ganbei—to exquisite art and unbreakable friendship."',
          insight: 'Real-World Insight: Peer-level respect dissolves isolation for perfectionists.'
        },
        {
          label: 'Invite her to coach your cast\'s vocal poise and dramatic presence before premieres.',
          style: 'Master Coach',
          effects: { trust: 16, morale: 16, fatigue: -6, statBoost: 'reliability', skillKey: 'talentEye', skillXp: 22 },
          reply: '"Gladly—by Friday, every soloist will command the stage like royalty."',
          insight: 'Real-World Leadership: Enlisting veteran stars as coaches elevates the whole roster.'
        },
        {
          label: 'Ask her to cut corners on rehearsal prep.',
          style: 'Careless',
          effects: { trust: -8, morale: -7, fatigue: 0, skillKey: 'eventOps', skillXp: 5 },
          reply: '"Never. My name stays attached only to excellence."',
          insight: 'Real-World Insight: Protect an artist\'s standards.'
        }
      ]
    }
  ],

  kanya: [
    {
      stage: 0,
      title: 'Aerial Silk Conditioning & Bangkok Street Snacks',
      location: 'High-Ceiling Rehearsal Studio',
      prompt: 'Kanya drops smoothly down a violet aerial silk, lands barefoot with a playful bow, and opens a box of spicy pad kra pao. "Rule one of Bangkok nightlife," she grins. "Never skip late-night food after training! Wanna see how we rig spectacle drops that make VIP crowds lose their minds?"',
      choices: [
        {
          label: 'Dig into the food and map out safe, jaw-dropping aerial cues for your next gala.',
          style: 'Adventure Partner',
          effects: { trust: 17, morale: 18, fatigue: -12, statBoost: 'dance', skillKey: 'eventOps', skillXp: 22 },
          reply: '"YES! Picture purple spotlights catching the silk spin right on the chorus drop—every phone in the room will be filming!"',
          insight: 'Real-World Event Production: Designing one signature "camera moment" sparks organic viral press.'
        },
        {
          label: 'Hang out laughing over spicy snacks and trading wildest nightlife stories.',
          style: 'Fun Bestie',
          effects: { trust: 17, morale: 18, fatigue: -15, statBoost: 'stagePresence', skillKey: 'crowdHost', skillXp: 18 },
          reply: '"Haha, okay you\'re officially my favorite person to grab 1 AM snacks with!"',
          insight: 'Real-World Insight: Shared playful downtime builds tight friendships fast.'
        },
        {
          label: 'Say aerial acts are too flashy.',
          style: 'Stuffy',
          effects: { trust: -8, morale: -7, fatigue: 0, skillKey: 'eventOps', skillXp: 5 },
          reply: 'She smirks playfully. "Live a little, boss—audiences love a little magic in the air!"',
          insight: 'Real-World Insight: Balance grounded craft with unforgettable visual wonder.'
        }
      ]
    },
    {
      stage: 1,
      title: 'Sky-High Allies',
      location: 'Neon Rooftop Rail',
      prompt: 'Kanya grins warmly, leaning her elbows on the glass railing beside you. "Moving halfway across the world from Bangkok was scary—until I landed at your lounge. Best crew and best friend ever!"',
      choices: [
        {
          label: 'Cheer warmly: "You brought pure neon magic straight to our roof, Kanya—always got your back!"',
          style: 'Ride-or-Die Buddy',
          effects: { trust: 19, morale: 18, fatigue: -15, statBoost: 'vocals', skillKey: 'eq', skillXp: 22, revealDynamic: true },
          reply: '"Aww, don\'t make me tear up in waterproof liner—best boss and bestie in the world!"',
          insight: 'Real-World Insight: Making international talent feel genuinely at home earns lifelong loyalty.'
        },
        {
          label: 'Plan a Bangkok Sky-Bar Electro-Karaoke Night together.',
          style: 'Nightlife Duo',
          effects: { trust: 16, morale: 16, fatigue: -6, statBoost: 'reliability', skillKey: 'crowdHost', skillXp: 22 },
          reply: '"Neon cocktails, synth bangers, and surprise silk encores? We\'re breaking every lounge record!"',
          insight: 'Real-World Hosting: Co-creating signature theme nights elevates regular karaoke into an event.'
        },
        {
          label: 'Tell her to stay grounded and stop joking around.',
          style: 'Cold',
          effects: { trust: -7, morale: -6, fatigue: 0, skillKey: 'eq', skillXp: 5 },
          reply: 'She shrugs lightly. "Alright, serious captain—see you at soundcheck."',
          insight: 'Real-World Insight: Appreciate each friend\'s natural sparkle.'
        }
      ]
    }
  ],

  marisol: [
    {
      stage: 0,
      title: 'Manila Karaoke Duet Bootcamp & Halo-Halo',
      location: 'Empty Velvet Karaoke Stage',
      prompt: 'Marisol grabs two microphones and laughs brightly, kicking off her shoes on stage. "Okay, host—today the student becomes the teacher!" she grins. "Want the authentic Manila secret to hitting monster Broadway high notes without ever wrecking your vocal cords?"',
      choices: [
        {
          label: 'Run vocal breath drills with her and sing a ridiculous power-ballad duet together!',
          style: 'Joyful Duet Buddy',
          effects: { trust: 18, morale: 18, fatigue: -12, statBoost: 'vocals', skillKey: 'crowdHost', skillXp: 22 },
          reply: '"WOOHOO! Hear how clean that high note landed?! Best karaoke partner in two hemispheres!"',
          insight: 'Real-World Vocal Craft: Low diaphragmatic breath support keeps voices rich and effortless through multi-night runs.'
        },
        {
          label: 'Share sweet desserts and talk warmly about her family and journey from Manila.',
          style: 'Heartfelt Friend',
          effects: { trust: 18, morale: 18, fatigue: -15, statBoost: 'reliability', skillKey: 'eq', skillXp: 18 },
          reply: 'She smiles radiantly. "You actually remember everyone\'s names—talking with you feels like coming home!"',
          insight: 'Real-World Insight: Remembering the people and stories a friend loves builds instant chosen-family closeness.'
        },
        {
          label: 'Tell her big power ballads are outdated.',
          style: 'Dismissive',
          effects: { trust: -8, morale: -8, fatigue: 0, skillKey: 'crowdHost', skillXp: 5 },
          reply: 'She laughs wryly. "Tell that to every standing ovation in Manila and London!"',
          insight: 'Real-World Insight: Emotional vocal power never goes out of style.'
        }
      ]
    },
    {
      stage: 1,
      title: 'Barkada Forever',
      location: 'Cozy Lounge Corner Booth',
      prompt: 'Marisol raises her glass with glowing warmth. "Back home we call your ride-or-die crew your *barkada*—and honestly, you\'re officially family now. Whatever dream you chase next, I\'m singing right behind you!"',
      choices: [
        {
          label: 'Toast happily: "Honored to be part of your barkada, Marisol—to conquering Broadway together!"',
          style: 'True Family',
          effects: { trust: 19, morale: 19, fatigue: -15, statBoost: 'stagePresence', skillKey: 'eq', skillXp: 22, revealDynamic: true },
          reply: '"Mabuhay! Best crew, best friend, best theater in the city!"',
          insight: 'Real-World Insight: Deep chosen-family loyalty transforms a workplace into a thriving creative home.'
        },
        {
          label: 'Co-host a Manila Power-Ballad Karaoke Night to pack every booth in the lounge.',
          style: 'Event Partner',
          effects: { trust: 17, morale: 16, fatigue: -6, statBoost: 'acting', skillKey: 'eventOps', skillXp: 22 },
          reply: '"Oh, the line is going to wrap around the whole block—let\'s do it!"',
          insight: 'Real-World Events: Showcasing authentic community music traditions draws passionate, loyal crowds.'
        },
        {
          label: 'Ask her to handle unpaid extra rehearsals.',
          style: 'Unfair',
          effects: { trust: -9, morale: -8, fatigue: 4, skillKey: 'eventOps', skillXp: 5 },
          reply: 'Her warm smile turns firm. "I love helping friends—just never take my time for granted, okay?"',
          insight: 'Real-World Ethics: Respect generous friends\' boundaries proactively.'
        }
      ]
    }
  ],

  altani: [
    {
      stage: 0,
      title: 'Morin Khuur Resonance & Steppe Tea',
      location: 'Twilight Acoustic Theater Stage',
      prompt: 'Altani draws her horsehead-fiddle bow across twin strings, filling the auditorium with haunting, galloping resonance before pouring steaming milk tea. "Sit," she says with regal dry warmth. "Want to hear how Mongolian acoustic overtones make an entire theater feel infinite without a single digital plugin?"',
      choices: [
        {
          label: 'Listen intently and explore weaving live steppe instruments into your next rock opera.',
          style: 'Bold Collaborator',
          effects: { trust: 18, morale: 16, fatigue: -10, statBoost: 'vocals', skillKey: 'musicalDir', skillXp: 24 },
          reply: 'Her dark eyes brighten with genuine respect. "An acoustic morin khuur ripping beneath electric guitars? Critics will remember that sound for twenty years."',
          insight: 'Real-World Musical Direction: Blending ancient acoustic timbres with modern theater creates breathtaking sonic identity.'
        },
        {
          label: 'Enjoy quiet tea and swap candid stories of travel, resilience, and bold dreams.',
          style: 'Steadfast Friend',
          effects: { trust: 18, morale: 16, fatigue: -14, statBoost: 'reliability', skillKey: 'eq', skillXp: 18 },
          reply: '"Quiet tea with an honest soul—rare medicine in a frantic city."',
          insight: 'Real-World Insight: Calm, unhurried candor earns deep respect from regal, independent friends.'
        },
        {
          label: 'Suggest swapping her horsehead fiddle for a generic synth preset.',
          style: 'Tone-Deaf',
          effects: { trust: -10, morale: -9, fatigue: 0, skillKey: 'musicalDir', skillXp: 5 },
          reply: 'She packs her bow cleanly. "A synthetic imitation has no soul. Find a keyboard player."',
          insight: 'Real-World Insight: Never replace authentic live virtuosity with bland shortcuts.'
        }
      ]
    },
    {
      stage: 1,
      title: 'Oath of the Open Sky',
      location: 'Rooftop Horizon Rail',
      prompt: 'Altani raises her cup with calm, unmistakable honor. "In Mongolia, true friendship is measured when winter hits, not on easy summer days. You stood steady for every artist in this house—you have my loyalty always."',
      choices: [
        {
          label: 'Meet her honor squarely: "Your artistry and strength made our theater legendary, Altani—proud to stand beside you always."',
          style: 'Unbreakable Ally',
          effects: { trust: 20, morale: 18, fatigue: -14, statBoost: 'stagePresence', skillKey: 'eq', skillXp: 24, revealDynamic: true },
          reply: 'She nods firmly with warm pride. "To bold horizons—together."',
          insight: 'Real-World Insight: Showing up during hard weeks creates unshakable lifelong alliances.'
        },
        {
          label: 'Invite her to co-direct a grand World Fusion Rock Opera for the Starlight Theater.',
          style: 'Visionary Partner',
          effects: { trust: 17, morale: 16, fatigue: -6, statBoost: 'acting', skillKey: 'musicalDir', skillXp: 24 },
          reply: '"Now that is a canvas worthy of the steppe. Let us begin."',
          insight: 'Real-World Production: Giving visionary artists co-creative ownership unlocks historic performances.'
        },
        {
          label: 'Cut the toast short to answer a routine phone buzz.',
          style: 'Disrespectful',
          effects: { trust: -7, morale: -6, fatigue: 0, skillKey: 'eq', skillXp: 5 },
          reply: 'She lowers her cup calmly. "Attend to your screen, then."',
          insight: 'Real-World Insight: Honor meaningful friendships with full attention.'
        }
      ]
    }
  ],

  jiyeon: [
    {
      stage: 0,
      title: 'Seoul Dance-Line Lab & Late-Night Snacks',
      location: 'Mirrored Rehearsal Studio',
      prompt: 'Ji-Yeon ties her hair up effortlessly, tosses you a cold barley tea, and grins with dry humor. "Alright, boss—no press, no stylists! Want the Seoul arena secret to making a three-person musical number look like twenty dancers on stage?"',
      choices: [
        {
          label: 'Learn eagerly: "Yes! Show me how diagonal formations and sharp synchronized stops create massive stage scale!"',
          style: 'Stagecraft Ally',
          effects: { trust: 18, morale: 16, fatigue: -10, statBoost: 'dance', skillKey: 'musicalDir', skillXp: 24 },
          reply: 'Her eyes light up immediately. "Hit the diagonal cut on beat four, freeze half a second, then sweep the spotlight—instant arena chills! You learn fast!"',
          insight: 'Real-World Choreography: Crisp unison freezes and diagonal sightlines make small ensembles look grand.'
        },
        {
          label: 'Sit on the studio floor over midnight tteokbokki and laugh off the week\'s craziness together.',
          style: 'Real Friend',
          effects: { trust: 18, morale: 18, fatigue: -15, statBoost: 'reliability', skillKey: 'eq', skillXp: 18 },
          reply: 'She laughs genuinely, completely unguarded. "Spicy snacks on a wooden floor with a real friend—way better than every VIP afterparty in Gangnam!"',
          insight: 'Real-World Insight: Low-key, genuine downtime melts celebrity isolation immediately.'
        },
        {
          label: 'Ask her to film a promotional dance challenge for your studio right now.',
          style: 'Exploitative',
          effects: { trust: -10, morale: -9, fatigue: 4, skillKey: 'eventOps', skillXp: 5 },
          reply: 'Her relaxed smile vanishes into polite frost. "Off the clock means off camera, friend."',
          insight: 'Real-World Ethics: Never ambush friends with unpaid promo requests.'
        }
      ]
    },
    {
      stage: 1,
      title: 'Off the Record Besties',
      location: 'Quiet Private Rooftop Corner',
      prompt: 'Ji-Yeon clinks her glass lightly against yours with real affection. "You have no idea how rare it is to find a friend in entertainment who never leaks a word, pays fair, and treats you like a real person. I\'ve always got your back."',
      choices: [
        {
          label: 'Keep the vault locked: "Always a safe house and a true friend here, Ji-Yeon—proud to build the next chapter with you!"',
          style: 'Ride-or-Die Confidant',
          effects: { trust: 20, morale: 18, fatigue: -15, statBoost: 'vocals', skillKey: 'eq', skillXp: 24, revealDynamic: true },
          reply: '"Best ally I\'ve found on two continents—now let\'s go crush our next opening night!"',
          insight: 'Real-World Insight: Unwavering discretion and loyalty forge lifelong creative friendships.'
        },
        {
          label: 'Invite her to co-choreograph your studio\'s signature Synth-Pop Odyssey premiere.',
          style: 'Creative Lead',
          effects: { trust: 17, morale: 16, fatigue: -6, statBoost: 'stagePresence', skillKey: 'musicalDir', skillXp: 22 },
          reply: '"Full creative control over the dance breaks? Already sketching formations—critics aren\'t ready!"',
          insight: 'Real-World Management: Giving multi-talented performers real creative leadership unlocks their highest brilliance.'
        },
        {
          label: 'Gossip about rival agencies.',
          style: 'Shallow',
          effects: { trust: -6, morale: -5, fatigue: 0, skillKey: 'eq', skillXp: 5 },
          reply: 'She waves a hand smoothly. "I escaped agency drama once—let\'s talk art instead."',
          insight: 'Real-World Insight: Keep friendships focused on growth, not industry gossip.'
        }
      ]
    }
  ]
};
