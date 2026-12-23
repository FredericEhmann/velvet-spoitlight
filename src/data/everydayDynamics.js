// Velvet & Spotlight — 8 Harmless Everyday Micro-Dynamics (Alltag-Dominanz, Sanfte Hingabe & Switch-Momente)
// Completely wholesome, realistic, everyday situations where subtle leadership,
// decision-relief, attentive service, playful micro-rules & calm poise create
// deep comfort, attraction, and real-world emotional intelligence!

export const EVERYDAY_DYNAMICS = [
  {
    id: 'morning_coffee',
    icon: '☕',
    name: 'Morning Espresso & Breakfast Protocol',
    short: 'Morning Coffee',
    setting: 'Sunlit Kitchen · 8:15 AM',
    vibeTag: 'Calm Lead · Devoted Service · Decision Relief',
    tagline: 'Turn an ordinary chaotic morning into a calm, effortless ritual—taking over breakfast or savoring being looked after.',
    animDesc: 'Rising golden espresso steam ribbons & warm morning sunbeams',
    soundDesc: 'Porcelain cup clink + gentle espresso steam shimmer + sunlit acoustic chord',
    palette: ['#22140d', '#3e2315', '#e8a85c', '#ffe4b5'],
    insight: 'Real-Life Everyday D/s: Remembering someone\'s exact coffee order and quietly taking morning logistics off their plate is one of the highest-trust, lowest-pressure forms of everyday leadership and care.',
    buildBeats(first, role) {
      if (role === 'submissive') {
        return [
          {
            act: 'Moment 1 · Quiet Morning Takeover',
            prompt: `You reach groggily for the kettle, half-scrolling messages. ${first} gently lifts the phone from your fingers, sets it face-down, and gestures to the sunlit barstool. "Sit right there. You're not lifting a finger this morning—coffee is on me."`,
            options: [
              { label: 'Exhale a grateful smile, fold your hands on the counter, and let them run the morning.', pts: 100, best: true, reply: `"Look at your shoulders dropping already. Good—just watch me work and enjoy your coffee."`, tip: 'Letting someone competent take over a small routine melts decision fatigue instantly.' },
              { label: 'Tease softly: "Are you always this bossy before nine?" while smiling warmly as you sit.', pts: 88, best: false, reply: `"Only when you look like you need five peaceful minutes. Now sip."`, tip: 'Light playful banter makes harmless everyday dominance feel warm and joyful.' },
              { label: 'Grab your phone back immediately: "No, I have twelve emails to answer right now."', pts: 45, best: false, reply: `"Fair enough—though next time give me five minutes to spoil you, okay?"`, tip: 'Even 3 uninterrupted minutes of presence makes a routine morning feel luxurious.' }
            ]
          },
          {
            act: 'Moment 2 · The Exact Order',
            prompt: `${first} slides a steaming porcelain cup across the counter—exact roast, exact milk swirl, plus a warm croissant without needing to ask. "Drink it while it's hot. Tell me if I nailed it."`,
            options: [
              { label: 'Take a slow sip, meet their eyes warmly: "Literally perfection—thank you for knowing me so well."', pts: 100, best: true, reply: `"Remembering the little things is half the fun of taking care of you."`, tip: 'Specific gratitude rewards thoughtful leadership and makes them love doing it again.' },
              { label: 'Smile and steal a bite of their pastry too with a cheeky grin.', pts: 86, best: false, reply: `"Oh, bold move—good thing I toasted an extra half knowing you'd do that."`, tip: 'Playful ease keeps everyday dynamics charming and relaxed.' },
              { label: 'Nod distractedly without tasting it yet.', pts: 48, best: false, reply: `"Hey—taste it before it goes cold! I even did the cinnamon dust."`, tip: 'Noticing small daily gestures turns habits into lasting romance.' }
            ]
          },
          {
            act: 'Moment 3 · Sending You Out Glowing',
            prompt: `Before you head out the door, ${first} straightens your collar with unhurried calm and hands you your keys. "Deep breath. Own the room today—text me at lunch."`,
            options: [
              { label: 'Lean in for a warm kiss: "Yes, boss—lunch text promised. You just made my whole day."', pts: 100, best: true, reply: `"That's what I like to hear. Go dazzle everyone."`, tip: 'Harmless everyday rituals anchor a quiet thread of warmth across busy workdays.' },
              { label: 'Salute playfully with a wide grin and head out energized.', pts: 88, best: false, reply: `"Ha! Don't forget lunch—I'll be checking!"`, tip: 'Humor + warmth keeps daily micro-dynamics completely effortless.' },
              { label: 'Rush past saying "Maybe, if I have time!"', pts: 50, best: false, reply: `"No stress—just remember to breathe today."`, tip: 'Small promises kept build extraordinary everyday reliability.' }
            ]
          }
        ];
      }
      if (role === 'switch') {
        return [
          {
            act: 'Moment 1 · Kitchen Negotiation',
            prompt: `Both of you reach for the espresso machine at the exact same second. ${first} raises an eyebrow with an amused morning smirk: "So—who's calling the shots for breakfast today?"`,
            options: [
              { label: 'Smile smoothly: "I make the espresso and claim the playlist; you pick the pastries and command the first toast."', pts: 100, best: true, reply: `"Ooh, balanced executive division—I adore how seamlessly we trade the wheel."`, tip: 'Great Switch dynamics make shared everyday tasks feel like playful choreography.' },
              { label: 'Step gently ahead: "Sit down for two minutes while I pour—then you can boss me around all afternoon."', pts: 92, best: false, reply: `"Deal! Don't forget you promised me the afternoon."`, tip: 'Trading lead turns turns ordinary days into a delicious game.' },
              { label: 'Shrug: "Doesn\'t matter, let\'s just grab anything."', pts: 52, best: false, reply: `"Aw, come on—put a tiny bit of flair into our morning!"`, tip: 'Even small playful choices spark joy in everyday life.' }
            ]
          },
          {
            act: 'Moment 2 · Taste-Test Protocol',
            prompt: `The espresso crema is velvety gold. ${first} holds out a warm spoon of cinnamon foam toward you with playful ceremony.`,
            options: [
              { label: 'Accept the taste with calm eye contact, then hold the next spoon up for them: "Approved—your turn."', pts: 100, best: true, reply: `"Mmm… smooth. Look at us turning Tuesday morning into a five-star cafe."`, tip: 'Reciprocal micro-attention creates instant closeness in under 30 seconds.' },
              { label: 'Give them a teasing 9.5/10 rating and demand one more sip to confirm.', pts: 88, best: false, reply: `"Tough critic! Good thing I love earning that final half-point."`, tip: 'Light teasing keeps energy lively without any pressure.' },
              { label: 'Wave it off: "I\'m fine, let\'s hurry."', pts: 46, best: false, reply: `"Two seconds of sweetness won't make us late, promise!"`, tip: 'Pausing for tiny moments is what separates rushing from living.' }
            ]
          },
          {
            act: 'Moment 3 · Choosing the Day\'s Vibe',
            prompt: `Keys jingle by the doorway. ${first} grins: "One harmless rule for today—who sets it?"`,
            options: [
              { label: '"Rule for both of us: no working through lunch—whoever forgets owes the other dinner choice tonight."', pts: 100, best: true, reply: `"Smartest, sexiest ground rule ever. Consider it locked."`, tip: 'Playful healthy micro-rules turn self-care into flirty teamwork.' },
              { label: '"You set the lunch rule; I pick tonight\'s lounge album."', pts: 90, best: false, reply: `"Love it—already plotting my favorite vinyl."`, tip: 'Clear turn-taking lets both partners feel cherished and influential.' },
              { label: '"No rules, just survive the day."', pts: 54, best: false, reply: `"Let's aim a little higher than survival—we've got this."`, tip: 'Playful intention elevates even packed schedules.' }
            ]
          }
        ];
      }
      // Dominant / Calm Lead (default)
      return [
        {
          act: 'Moment 1 · Effortless Morning Lead',
          prompt: `${first} looks frazzled over studio schedules before even having coffee. You spot the tension in their shoulders immediately.`,
          options: [
            { label: 'Gently close their tablet, pull out a chair & say calmly: "Sit down. Five minutes off-duty—I\'m making your exact espresso."', pts: 100, best: true, reply: `"Oh… thank god. You have no idea how nice it feels to just say 'yes' and breathe."`, tip: 'Calm, caring leadership in daily life relieves mental load—zero ego, pure confidence.' },
            { label: 'Pour their cup silently and slide it beside their elbow with a quiet smile.', pts: 86, best: false, reply: `"You're a lifesaver—and you even remembered oat milk."`, tip: 'Quiet attentiveness is always appreciated; adding a warm cue deepens the dynamic.' },
            { label: 'Ask five rapid questions: "Want coffee? Tea? Toast? Eggs? What time are we leaving?"', pts: 44, best: false, reply: `"Whoa—my brain isn't awake enough for five decisions yet!"`, tip: 'When someone is overwhelmed, offering one calm, thoughtful choice beats a quiz.' }
          ]
        },
        {
          act: 'Moment 2 · Attentive Pace',
          prompt: `${first} takes their first slow sip, visibly melting into the sunlight, and looks up at you appreciatively.`,
          options: [
            { label: 'Rest a warm hand briefly on their shoulder: "Finish the whole cup before checking a single message—I\'ve got the cab timing."', pts: 100, best: true, reply: `"Mmm… yes, darling. When you hold the reins calmly like that, my whole mind goes peaceful."`, tip: 'Holding small logistical boundaries ("I\'ve got the cab timing") makes everyday dominance feel safe and magnetic.' },
            { label: 'Grin warmly: "Better? Take your time—I\'ll pack our studio notes."', pts: 88, best: false, reply: `"Ten times better. Honestly, you run the best morning lounge in town."`, tip: 'Thoughtful preparation makes calm authority feel effortless.' },
            { label: 'Tap your watch impatiently: "Okay, drink up, we\'re behind."', pts: 40, best: false, reply: `"Hey—you just told me to relax two seconds ago!"`, tip: 'Real calm authority stays unhurried; impatience breaks the spell.' }
          ]
        },
        {
          act: 'Moment 3 · The Doorway Ritual',
          prompt: `Coat on, ready for the city—${first} pauses by the door, looking brighter and completely grounded.`,
          options: [
            { label: 'Adjust their scarf neatly, meet their eyes: "Look how composed you are now. Text me when you arrive safely."', pts: 100, best: true, reply: `"Will do—already looking forward to tonight. Thank you for starting my day right."`, tip: 'A tiny affectionate check-in ("Text me when you arrive") is classic, harmless everyday care-dominance.' },
            { label: 'Hold the door open with a confident wink: "After you, star."', pts: 88, best: false, reply: `"Always such classic charm—see you at rehearsal!"`, tip: 'Chivalry and composure never go out of style.' },
            { label: 'Walk straight out ahead without glancing back.', pts: 42, best: false, reply: `"Wait up—don't leave me behind!"`, tip: 'Leading means noticing your partner\'s pace, never walking away from them.' }
          ]
        }
      ];
    }
  },
  {
    id: 'restaurant_lead',
    icon: '🍽️',
    name: 'Restaurant Table & Tasting-Menu Command',
    short: 'Dinner Lead',
    setting: 'Candlelit Bistro · 8:00 PM',
    vibeTag: 'Subtle Public Poise · Confident Ordering · Effortless Charm',
    tagline: 'Master the timeless art of guiding a dinner evening—choosing the booth, reading preferences, and ordering with effortless flair.',
    animDesc: 'Warm amber candle bokeh & shimmering crystal wine-glass refraction',
    soundDesc: 'Crystal wine clink + warm velvet bistro piano chord',
    palette: ['#240c16', '#421426', '#f0b85b', '#ff9eb5'],
    insight: 'Real-Life Social Elegance: Ordering for a partner ONLY feels magnetic when you already know their tastes & allergies—attentive competence is what turns confidence into romance.',
    buildBeats(first, role) {
      if (role === 'submissive') {
        return [
          {
            act: 'Moment 1 · Guided to the Corner Booth',
            prompt: `${first} murmurs smoothly to the host, guides you with a light, steady hand at the small of your back to a velvet corner booth, and gestures to the cushioned seat. "Sit on the plush side—you've got the best view of the room."`,
            options: [
              { label: 'Slide gracefully into the booth, eyes sparkling: "I love when you handle the room like that."', pts: 100, best: true, reply: `"Good—tonight all you have to do is lean back and let me spoil you."`, tip: 'Appreciating thoughtful public poise makes both people glow with confidence.' },
              { label: 'Tease softly: "Corner booth with candlelight—planning to impress me?"', pts: 88, best: false, reply: `"Always. Especially tonight."`, tip: 'Playful warmth keeps public dinner energy deliciously flirty.' },
              { label: 'Fidget and say "Actually let\'s swap seats twice so I\'m near the draft."', pts: 48, best: false, reply: `"Of course, sit wherever you're comfiest—I just wanted you cozy."`, tip: 'Honesty about comfort is always good; receiving care gracefully feels great too.' }
            ]
          },
          {
            act: 'Moment 2 · Put Down the Menu',
            prompt: `You glance at three pages of specials. ${first} reaches gently across the linen, folds your menu shut with a calm smile: "May I order for both of us tonight? I already remember you adore truffle pasta and hate cilantro."`,
            options: [
              { label: 'Rest your chin on your hand with a thrilled smile: "Yes—surprise me completely. You clearly paid attention."', pts: 100, best: true, reply: `"You have no idea how attractive it is when you trust me with the details."`, tip: 'Harmless public surrender ("order for me") feels effortless because they checked your tastes first!' },
              { label: '"Only if you promise we split the dark-chocolate lava cake afterward."', pts: 90, best: false, reply: `"Already factored into my master plan, darling."`, tip: 'Stating a fun desire within a dynamic makes it even more tailored.' },
              { label: 'Pull the menu back suspiciously: "No, I have to inspect every single dish myself."', pts: 52, best: false, reply: `"Haha, totally fair—take your time and tell me what catches your eye."`, tip: 'Consent means you can ALWAYS keep the menu—and relaxing into trust is a fun choice whenever you want!' }
            ]
          },
          {
            act: 'Moment 3 · Quiet Toast Under the Table',
            prompt: `Two glasses of chilled sparkling rosé arrive. ${first} raises a glass, voice dropping low enough just for you: "To leaving work at the door—eyes on me."`,
            options: [
              { label: 'Clink glasses slowly, holding unbroken warm eye contact: "Eyes only on you all evening."', pts: 100, best: true, reply: `"Best table in the entire city—and it isn't even close."`, tip: 'Unhurried eye contact turns a quiet restaurant table into a private world for two.' },
              { label: 'Smile warmly and tap their foot lightly under the tablecloth.', pts: 88, best: false, reply: `"Oh, subtle secret signal—I like your style."`, tip: 'Harmless private signals in public create thrilling everyday chemistry.' },
              { label: 'Glance around the restaurant checking who walked in.', pts: 45, best: false, reply: `"Hey—nobody over there is half as interesting as our dessert."`, tip: 'Presence is the #1 luxury you can give someone across a dinner table.' }
            ]
          }
        ];
      }
      if (role === 'switch') {
        return [
          {
            act: 'Moment 1 · Two Connoisseurs',
            prompt: `The sommelier hands over the tasting list. ${first} leans in with a playful grin: "I pick the appetizers and wine, you command the mains and dessert—deal?"`,
            options: [
              { label: 'Lock eyes smoothly: "Deal—and whoever\'s pick gets the bigger gasp wins bragging rights on the walk home."', pts: 100, best: true, reply: `"Oh, I love friendly culinary rivalry—prepare to be dazzled."`, tip: 'Playful micro-competitions make Switch dates electric and memorable.' },
              { label: '"Even better—let\'s pick each other\'s main course in secret and reveal when the plates land!"', pts: 92, best: false, reply: `"Brilliant! Let's see how well we actually read each other's cravings."`, tip: 'Creative everyday twists turn ordinary dinners into stories you laugh about for months.' },
              { label: '"Just order the same safe pasta we always get."', pts: 50, best: false, reply: `"Safe is tasty, though a tiny plot twist keeps dinner sparkling!"`, tip: 'A dash of curiosity keeps dinners fresh.' }
            ]
          },
          {
            act: 'Moment 2 · Sharing Bites',
            prompt: `The plates arrive gleaming under candlelight. ${first} lifts a perfect forkful across the table: "Taste mine first—verdict?"`,
            options: [
              { label: 'Taste slowly, smile wickedly, then offer yours back: "Dangerous—now try mine and admit it\'s a tie."', pts: 100, best: true, reply: `"Okay… heavenly tie. We make an unstoppable team."`, tip: 'Attentive sharing builds warm tactile closeness even in a public bistro.' },
              { label: '"Nine out of ten—extra point if you feed me the corner truffle bite."', pts: 90, best: false, reply: `"Bold negotiator—sold!"`, tip: 'Lighthearted boldness is irresistibly charming.' },
              { label: 'Eat quickly from your own plate without swapping.', pts: 46, best: false, reply: `"Hey, you're missing the best sauce on the menu!"`, tip: 'Shared sensory moments make meals intimate.' }
            ]
          },
          {
            act: 'Moment 3 · Handling the Check',
            prompt: `Espresso arrives alongside the leather bill folder. Both hands reach for it at once!`,
            options: [
              { label: 'Smile smoothly: "Dinner is on me tonight—you get to command where we go for our midnight gelato stroll."', pts: 100, best: true, reply: `"Smooth, generous, AND handing me the compass for round two? Perfection."`, tip: 'Generous poise paired with passing the baton is peak Switch elegance.' },
              { label: 'Tap their hand playfully: "Rock-paper-scissors for the check—winner picks dessert."', pts: 88, best: false, reply: `"Haha, high-stakes bistro diplomacy—I'm in!"`, tip: 'Playfulness removes awkwardness around everyday etiquette.' },
              { label: 'Debate the check awkwardly for five minutes.', pts: 44, best: false, reply: `"Let's just split it smoothly so we don't miss the moonlight walk!"`, tip: 'Decisive warmth always feels classier than hesitation.' }
            ]
          }
        ];
      }
      // Dominant / Calm Lead
      return [
        {
          act: 'Moment 1 · Holding the Room',
          prompt: `You walk into a bustling candlelit bistro. ${first} has had a non-stop day and looks subtly relieved not to be the organizer tonight.`,
          options: [
            { label: 'Handle the host smoothly, guide them with a gentle hand at their back to the quiet corner booth & pull out their chair.', pts: 100, best: true, reply: `"Mmm… effortless. Thank you for picking the quiet corner—my shoulders just dropped two inches."`, tip: 'Confident hospitality in public is completely harmless, ultra-classy everyday dominance.' },
            { label: 'Point toward a booth warmly: "That corner spot looks nice—want to sit there?"', pts: 84, best: false, reply: `"Ooh yes, cozy lighting—good eye!"`, tip: 'Warm suggestion works well; taking gentle initiative feels even more grounding when they\'re tired.' },
            { label: 'Stand by the door looking unsure: "Uh, wherever you want to sit is fine."', pts: 46, best: false, reply: `"No worries, I'll ask the host for a table!"`, tip: 'Taking the small first step relieves your partner from always being the planner.' }
          ]
        },
        {
          act: 'Moment 2 · Confident, Attentive Ordering',
          prompt: `${first} stares blankly at a dense menu, laughing softly: "Honestly, everything looks good and my brain is fried."`,
          options: [
            { label: 'Close their menu gently with a warm smile: "Any cravings or no-gos tonight? Good—leave it to me, just relax with your wine."', pts: 100, best: true, reply: `"Asking my preferences first, then handling the rest? God, that's smooth—I'm completely in your hands."`, tip: 'The secret to sexy everyday leadership: check boundaries/preferences in 5 seconds, then execute decisively!' },
            { label: 'Recommend two standout dishes: "Try the saffron risotto or seared bass—both are incredible here."', pts: 86, best: false, reply: `"Narrowing it to two instantly saved me—let's do the risotto!"`, tip: 'Curating 2 great choices eliminates decision fatigue cleanly.' },
            { label: 'Order the spiciest dish without asking if they even like spice.', pts: 38, best: false, reply: `"Wait—check with me first! I love when you lead, as long as you remember my palate."`, tip: 'Real dominance is attentive—never blind guessing.' }
          ]
        },
        {
          act: 'Moment 3 · Unhurried Closing',
          prompt: `Dessert plates cleared, warm glow lingering between you both as the evening winds down.`,
          options: [
            { label: 'Settle the check quietly before they notice, hold their coat for them & whisper: "Take my arm—slow stroll home."', pts: 100, best: true, reply: `"From first chair to final coat… you made an ordinary Tuesday feel like cinema."`, tip: 'Effortless finishing touches turn everyday poise into unforgettable warmth.' },
            { label: 'Smile warmly: "Ready for a walk? Let\'s grab coats and enjoy the night air."', pts: 86, best: false, reply: `"Best evening all week—lead the way!"`, tip: 'Calm warmth keeps the glow alive long after dinner.' },
            { label: 'Check work notifications on your phone while waiting for the check.', pts: 40, best: false, reply: `"Hey—stay in our little bubble for five more minutes!"`, tip: 'Protecting uninterrupted time together is the ultimate modern luxury.' }
          ]
        }
      ];
    }
  },
  {
    id: 'city_stroll',
    icon: '🌃',
    name: 'City Stroll, Coat & Protective Lead',
    short: 'City Lead',
    setting: 'Theater District Promenade · 10:20 PM',
    vibeTag: 'Protective Sidewalk Lead · Guiding Hand · Quiet Security',
    tagline: 'Navigate crowded theater streets with effortless protective awareness—street-side walking, warm coat, and guiding hand.',
    animDesc: 'Shimmering twilight avenue lanterns & warm golden path ribbons',
    soundDesc: 'Gentle twilight city breeze + soft velvet stride + warm twilight chime',
    palette: ['#0f1024', '#1f1d42', '#7da6ff', '#ffd996'],
    insight: 'Real-Life Protective Dynamics: Quiet situational awareness—switching smoothly to the street side, offering your coat, steering through crowds—communicates safety without saying a word.',
    buildBeats(first, role) {
      if (role === 'submissive') {
        return [
          {
            act: 'Moment 1 · Quiet Sidewalk Switch',
            prompt: `As traffic hums past the curb, ${first} effortlessly steps around behind you to take the street side, sliding a warm hand gently around yours.`,
            options: [
              { label: 'Squeeze their fingers warmly, matching their stride: "I always notice when you switch to the street side—it makes me melt."', pts: 100, best: true, reply: `"Pure instinct when I'm walking with you—stay right beside me."`, tip: 'Acknowledging silent protective habits makes your partner feel genuinely valued.' },
              { label: 'Tuck your arm snugly into theirs and lean against their shoulder as you stroll.', pts: 90, best: false, reply: `"Mmm, perfect fit—we could walk ten blocks like this."`, tip: 'Physical ease signals deep trust.' },
              { label: 'Step back onto the curb side playfully without noticing.', pts: 54, best: false, reply: `"Haha, you're keeping me on my toes—come back over here!"`, tip: 'Light awareness keeps the shared rhythm flowing.' }
            ]
          },
          {
            act: 'Moment 2 · Navigating the Theater Rush',
            prompt: `A theater crowd spills onto the avenue. ${first} rests a calm, steady palm at the small of your back, guiding you cleanly through a golden gap.`,
            options: [
              { label: 'Relax completely into the gentle direction of their hand, moving effortlessly in sync.', pts: 100, best: true, reply: `"Like dancing through Midtown—not even a single bumped shoulder."`, tip: 'Following a clear, gentle guiding hand feels just like partner dancing!' },
              { label: 'Glance back with a playful grin: "Expert crowd navigator—where are you taking me next?"', pts: 88, best: false, reply: `"Secret rooftop view two minutes ahead—trust the detour."`, tip: 'Curiosity and trust turn simple walks into mini-adventures.' },
              { label: 'Dart off solo into the crowd.', pts: 44, best: false, reply: `"Whoa—wait up, let's stick together!"`, tip: 'Moving in sync keeps the magic alive.' }
            ]
          },
          {
            act: 'Moment 3 · Cool Night Breeze',
            prompt: `A crisp breeze sweeps down the block. ${first} drapes their warm jacket smoothly around your shoulders before you even shiver.`,
            options: [
              { label: 'Pull the warm lapels close with a glowing smile: "Smells like you and feels like home—thank you."', pts: 100, best: true, reply: `"Keep it all the way home—looks better on you anyway."`, tip: 'Receiving thoughtful warmth graciously completes the circle of everyday care.' },
              { label: 'Smile warmly: "Only if we stay close enough that you don\'t freeze either."', pts: 92, best: false, reply: `"Best condition I've ever heard—come right here."`, tip: 'Mutual care makes even classic protective dynamics deeply reciprocal.' },
              { label: '"No, I\'m totally fine!" while visibly shivering.', pts: 48, best: false, reply: `"Your hands are freezing—let me take care of you for five blocks!"`, tip: 'Letting someone warm you up is a gift to them, too.' }
            ]
          }
        ];
      }
      // Lead / Switch unified adaptive beats
      return [
        {
          act: 'Moment 1 · Sidewalk Awareness',
          prompt: `Evening cabs whiz past the theater curb as you step onto the promenade with ${first}.`,
          options: [
            { label: 'Switch effortlessly to the street side and offer your arm with quiet, unhurried poise.', pts: 100, best: true, reply: `"So smooth I almost missed it… thank you. Being next to you feels effortlessly safe."`, tip: 'Silent, unshowy situational care is one of the sexiest everyday micro-behaviors.' },
            { label: 'Check the crosswalk cleanly and link fingers with a warm grin.', pts: 88, best: false, reply: `"Love strolling through the city lights with you."`, tip: 'Warm connection makes every block feel unhurried.' },
            { label: 'Walk fast looking down at maps on your phone.', pts: 42, best: false, reply: `"Slow down a beat—look up at the marquee lights with me!"`, tip: 'Eye contact and shared pace beat staring at GPS.' }
          ]
        },
        {
          act: 'Moment 2 · Guiding Through the Crowd',
          prompt: `A lively opera crowd floods the sidewalk ahead—${first} pauses slightly in heels/dress shoes.`,
          options: [
            { label: 'Place a light, reassuring hand at the small of their back and guide them calmly along the clear storefront lane.', pts: 100, best: true, reply: `"Mmm—steady hand, clear path, zero fuss. You really do navigate everything with grace."`, tip: 'A gentle guiding touch—never pushing or grabbing—creates instant calm elegance.' },
            { label: 'Spot a quieter side street with fairy lights: "Come with me—I know a gorgeous shortcut."', pts: 92, best: false, reply: `"Ooh, fairy lights and quiet cobblestones? Lead on!"`, tip: 'Curating little moments of beauty is unforgettable everyday leadership.' },
            { label: 'Squeeze straight through the busiest center of the crowd.', pts: 44, best: false, reply: `"Oof, tight squeeze—let's take the quieter edge next block!"`, tip: 'Thoughtful pacing always considers your partner\'s comfort.' }
          ]
        },
        {
          act: 'Moment 3 · Midnight Breeze',
          prompt: `The night air cools sharply two blocks from home; ${first} rubs their arms slightly.`,
          options: [
            { label: 'Slip your warm jacket gently around their shoulders, smoothing the collar: "Keep this on—I\'ll walk you straight to your door."', pts: 100, best: true, reply: `"Warm coat, steady arm, walked right to the door… you're pure gold."`, tip: 'Classic protective attentiveness never loses its magic.' },
            { label: 'Draw them close beside you under the streetlights, sharing warmth step for step.', pts: 90, best: false, reply: `"Right here is ten times warmer than any coat."`, tip: 'Shared closeness melts chill away instantly.' },
            { label: 'Say "Yeah, it sure got cold!" and zip your own coat higher.', pts: 40, best: false, reply: `"Haha, noted—I'm walking briskly then!"`, tip: 'Noticing small comfort needs shows real presence.' }
          ]
        }
      ];
    }
  },
  {
    id: 'wardrobe_ritual',
    icon: '👔',
    name: 'Wardrobe, Collar & Necklace Styling Ritual',
    short: 'Styling Ritual',
    setting: 'Dressing Mirror · 6:45 PM',
    vibeTag: 'Poised Protocol · Tactile Attention · Admiring Praise',
    tagline: 'Turn getting dressed for a gala into an intimate, harmless micro-ritual—choosing the outfit, clasping the necklace, admiring the silhouette.',
    animDesc: 'Warm vanity mirror bulbs & gliding golden satin shimmer trails',
    soundDesc: 'Delicate jewelry clasp chime + soft satin rustle + warm harp note',
    palette: ['#240e24', '#401a3c', '#f0b85b', '#e2b8ff'],
    insight: 'Real-Life Tactile Rituals: Slowing down to fasten a clasp, smooth a collar, or pick an outfit turns 60 seconds before leaving into magnetic intimacy and confidence.',
    buildBeats(first, role) {
      if (role === 'submissive') {
        return [
          {
            act: 'Moment 1 · Choosing Tonight\'s Look',
            prompt: `Two stunning outfits hang by the vanity mirror. ${first} tilts their head, studying both with a warm appreciative gaze: "Wear the deep velvet tonight—let me see how it moves on you."`,
            options: [
              { label: 'Smile softly, slip into their pick, and turn slowly before the mirror: "Like this?"', pts: 100, best: true, reply: `"Breathless… look at that silhouette. Tonight everyone else is invisible."`, tip: 'Dressing to delight a partner who admires you enthusiastically feels electric!' },
              { label: 'Pair it with a bold accessory of your own: "Your outfit pick plus my secret touch—approved?"', pts: 90, best: false, reply: `"Even better—that shimmer catches the light like pure starlight."`, tip: 'Blending guidance with your own style creates effortless radiance.' },
              { label: 'Shrug: "Nah, I\'ll just throw on a random hoodie."', pts: 46, best: false, reply: `"Hey, cozy is cute—though save that velvet for our next gala!"`, tip: 'Stepping up for a moment together lifts the whole evening.' }
            ]
          },
          {
            act: 'Moment 2 · The Delicate Clasp',
            prompt: `${first} steps quietly behind you at the mirror, lifts the gold clasp, and murmurs calmly: "Chin up just a fraction, stay still for me."`,
            options: [
              { label: 'Hold completely still, meeting their eyes in the mirror reflection as their warm fingers fasten the clasp.', pts: 100, best: true, reply: `"Look at that poise in the glass… click. Perfectly seated."`, tip: 'Standing calmly still for a tiny everyday ritual creates electric focus.' },
              { label: 'Exhale softly as their fingers brush the back of your neck: "Your hands are dangerously steady."', pts: 92, best: false, reply: `"Steady hands—and I definitely noticed that little shiver."`, tip: 'Naming tiny sensations makes completely harmless moments feel thrilling.' },
              { label: 'Keep twisting around talking rapidly while they try to hook the tiny clasp.', pts: 48, best: false, reply: `"Hold still two seconds, superstar—almost got it!"`, tip: 'Pausing for 10 calm seconds turns a chore into romance.' }
            ]
          },
          {
            act: 'Moment 3 · Final Mirror Check',
            prompt: `Hands resting gently on your waist in the vanity reflection, ${first} smiles proudly: "Ready to steal the spotlight together?"`,
            options: [
              { label: 'Lean gently back into their warmth: "With you beside me? Always."', pts: 100, best: true, reply: `"Come on—let's make an entrance they'll talk about all month."`, tip: 'Warm affirmation right before going out boosts confidence sky-high.' },
              { label: 'Give a playful twirl: "Only if we save the last dance exclusively for us."', pts: 90, best: false, reply: `"First dance AND last dance—already booked."`, tip: 'Setting a sweet anticipation anchor makes any event twice as fun.' },
              { label: 'Head straight for the stairs checking your bag.', pts: 50, best: false, reply: `"Wait—one quick mirror smile first!"`, tip: 'Savoring the final beat seals the warmth.' }
            ]
          }
        ];
      }
      return [
        {
          act: 'Moment 1 · Curating Their Look',
          prompt: `${first} holds up two gala looks in front of the mirror, smiling wryly: "You decide tonight—which one do you want to see me in?"`,
          options: [
            { label: 'Study them warmly, touch the richer fabric decisively: "The emerald silk. It lights up your eyes—put it on for me."', pts: 100, best: true, reply: `"Decisive AND specific compliment? Sold—give me sixty seconds."`, tip: 'Decisive taste paired with genuine admiration is pure everyday magic.' },
            { label: 'Suggest styling both: "The tailored blazer with those gold earrings—pure cinema."', pts: 90, best: false, reply: `"Ooh, sharp eye—that pairing is gorgeous!"`, tip: 'Attentive aesthetic feedback makes partners feel truly seen.' },
            { label: 'Glance barely up: "Either one is fine, whatever."', pts: 40, best: false, reply: `"Come on, actually look for two seconds—I'm dressing up for us!"`, tip: 'Indifference deflates excitement; 5 seconds of real attention lights up the room.' }
          ]
        },
        {
          act: 'Moment 2 · Collar & Clasp Precision',
          prompt: `${first} steps before the mirror—just one final collar fold or necklace clasp needs steady hands.`,
          options: [
            { label: 'Step close, ask gently "Chin up for a second," fasten it with unhurried care, and hold their gaze in the mirror.', pts: 100, best: true, reply: `"God, why does having you straighten my collar feel ten times more intimate than a movie scene?"`, tip: 'Unhurried tactile care in front of a mirror is harmless, classy, and intensely romantic.' },
            { label: 'Smooth their shoulders warmly and dust off an invisible speck with a proud smile.', pts: 86, best: false, reply: `"Ready for the red carpet—thank you, darling."`, tip: 'Small grooming touches feel deeply grounding.' },
            { label: 'Tug it straight hurriedly and say "Okay let\'s go!"', pts: 44, best: false, reply: `"Slow down half a second—let me breathe!"`, tip: 'Gentleness distinguishes luxury poise from rushing.' }
          ]
        },
        {
          act: 'Moment 3 · Specific Admiration',
          prompt: `The look is complete—${first} turns toward you awaiting your verdict.`,
          options: [
            { label: 'Pause deliberately for two beats, then whisper: "Turn slowly… breathtaking. You\'re going to turn every head in that room."', pts: 100, best: true, reply: `"I'm literally glowing right now—thank you for seeing me like that."`, tip: 'Taking two genuine seconds to admire your partner creates unforgettable confidence.' },
            { label: 'Offer your hand with a warm bow: "Pure ten out of ten—shall we?"', pts: 90, best: false, reply: `"Such charm—lead the way!"`, tip: 'Warm ceremony elevates ordinary nights.' },
            { label: 'Say "Looks nice" while putting on your shoes.', pts: 46, best: false, reply: `"Haha, I'll take 'nice'—though I did spend twenty minutes on this!"`, tip: 'Specific praise always lands deeper than autopilot compliments.' }
          ]
        }
      ];
    }
  },
  {
    id: 'cheeky_text',
    icon: '📱',
    name: 'Cheeky Workday Text & Micro-Rule Check-In',
    short: 'Workday Text',
    setting: 'Busy Afternoon · 2:30 PM',
    vibeTag: 'Playful Micro-Rules · Caring Check-In · Bratty Banter',
    tagline: 'Drop one harmless, flirty micro-command across a hectic afternoon ("Drink water, stretch, send a selfie—no arguing 😉").',
    animDesc: 'Glowing floating message sparkles & pulsing gold notification ripples',
    soundDesc: 'Velvet messenger chime + cheeky pluck sparkle + warm heart pulse',
    palette: ['#130b24', '#261447', '#a78bfa', '#ff7eb6'],
    insight: 'Real-Life Micro-Rules: Harmless daily self-care rules ("hydrate, take a 5-minute break, text me when you arrive") blend affectionate dominance with genuine wellbeing!',
    buildBeats(first, role) {
      if (role === 'submissive') {
        return [
          {
            act: 'Ping 1 · The Afternoon Directive',
            prompt: `Your phone buzzes mid-afternoon. It's ${first}: *"Hey superstar—I bet you forgot water since 11 AM. Stand up, drink a full glass right now, and reply 'done' 😉"*`,
            options: [
              { label: 'Laugh softly, actually pour a cold glass, drink it, and reply: "Done 😇 Already feel better—how did you know?"', pts: 100, best: true, reply: `*"Because I pay attention to you. Good job—now roll your shoulders back once for me."*`, tip: 'Playful caring micro-rules make staying healthy feel sweet and connected!' },
              { label: 'Reply with a cheeky bratty grin: "Make me 😏 …okay fine, pouring water right now."', pts: 92, best: false, reply: `*"Hahaha caught red-handed! Photo proof with the glass or it didn't happen."*`, tip: 'Playful mock-resistance + warm follow-through is top-tier everyday banter.' },
              { label: 'Leave it on read for four hours.', pts: 45, best: false, reply: `*"Still rooting for your hydration over here whenever you surface!"*`, tip: 'A 5-second playful reply keeps sparks glowing all afternoon.' }
            ]
          },
          {
            act: 'Ping 2 · The Five-Minute Reset',
            prompt: `Another quick buzz: *"Looking gorgeous over there? Take 3 deep breaths away from the screen and tell me ONE thing you want tonight."*`,
            options: [
              { label: 'Breathe slowly, smile, and text back honestly: "Quiet candlelight, your arms, and zero alarms."', pts: 100, best: true, reply: `*"Consider all three officially scheduled for 8 PM. Don't be late."*`, tip: 'Clear honest desires make planning a dreamy evening effortless.' },
              { label: 'Text back playfully: "Surprise me—you\'re the mastermind tonight!"', pts: 88, best: false, reply: `*"Challenge happily accepted—keep your evening clear."*`, tip: 'Building tiny afternoon anticipation makes coming home thrilling.' },
              { label: 'Reply "Idk, busy."', pts: 46, best: false, reply: `*"Take a breath—we'll unwind properly once work wraps!"*`, tip: 'Even one warm sentence transforms an afternoon.' }
            ]
          },
          {
            act: 'Ping 3 · The Countdown',
            prompt: `5:45 PM ping: *"Step away from the desk at 6 sharp. Dinner is handled—just bring yourself."*`,
            options: [
              { label: '"Shutting laptop at 6:00 on the dot. Already smiling on my way home to you ✨"', pts: 100, best: true, reply: `*"Can't wait to see that smile in person."*`, tip: 'Protecting each other\'s work-life boundary is pure everyday devotion.' },
              { label: '"Five minutes early just to earn bonus points 😉"', pts: 92, best: false, reply: `*"Oh, extra credit! Champagne is officially chilled."*`, tip: 'Eagerness is endlessly flattering.' },
              { label: '"Might work till 9, don\'t wait."', pts: 44, best: false, reply: `*"Sending warm plate vibes whenever you escape—don't burn out!"*`, tip: 'Respecting your own rest matters too.' }
            ]
          }
        ];
      }
      return [
        {
          act: 'Ping 1 · Caring Micro-Command',
          prompt: `It's 2:30 PM and you know ${first} gets so absorbed in rehearsals they forget to drink water or pause.`,
          options: [
            { label: 'Send a warm, cheeky micro-rule: "Quick check-in: drink a full glass of water right now, stretch 10 seconds, and send me a checkmark 😉"', pts: 100, best: true, reply: `*"✓ Done! Honestly, why is being ordered to hydrate by you kind of ridiculously charming?"*`, tip: 'Caring micro-commands work because they combine gentle authority with real concern.' },
            { label: 'Send a sweet supportive text: "Thinking of you—hope rehearsal is flying!"', pts: 86, best: false, reply: `*"Aww thank you—just what I needed mid-afternoon!"*`, tip: 'Warm check-ins brighten any workday.' },
            { label: 'Send a tense text: "Why haven\'t you texted me in 3 hours?"', pts: 34, best: false, reply: `*"Whoa—just swamped in studio, breathe! Everything's fine."*`, tip: 'Playful confidence attracts; needy pressure pushes away.' }
          ]
        },
        {
          act: 'Ping 2 · Playful Anticipation',
          prompt: `${first} replies with a grinning emoji: *"Okay boss, hydrated and stretched. What's my reward tonight?"*`,
          options: [
            { label: '"Tonight you\'re officially off-duty. Don\'t plan a single thing—just show up at 7:30 wearing something cozy."', pts: 100, best: true, reply: `*"Zero planning and cozy clothes? Counting down every single minute now!"*`, tip: 'Anticipation is half the joy of an evening—plant the seed hours ahead!' },
            { label: '"Your favorite takeout, slow music, and twenty minutes of shoulder massage—earned fair and square."', pts: 94, best: false, reply: `*"Best deal in the history of deals—see you soon!"*`, tip: 'Specific thoughtful rewards feel extraordinarily caring.' },
            { label: '"We\'ll figure it out later, idk."', pts: 48, best: false, reply: `*"Haha okay, we'll wing it tonight!"*`, tip: 'Having even one tiny plan makes your partner feel treasured.' }
          ]
        },
        {
          act: 'Ping 3 · The Gentle Sign-Off',
          prompt: `One last playful exchange before they wrap up their afternoon session.`,
          options: [
            { label: '"Crush the last hour—then shut that phone off and come straight into my arms."', pts: 100, best: true, reply: `*"Done and done. You always know how to leave me grinning at my screen."*`, tip: 'Short, warm, confident sign-offs linger like perfume.' },
            { label: '"Text me when you\'re heading out so the tea is hot right as you walk in."', pts: 92, best: false, reply: `*"Perfect timing—you really spoil me."*`, tip: 'Thoughtful timing turns ordinary arrivals into pure comfort.' },
            { label: 'Send a dry "k".', pts: 40, best: false, reply: `*"Haha short and sweet—see you tonight!"*`, tip: 'Warm tone takes three extra words and changes everything.' }
          ]
        }
      ];
    }
  },
  {
    id: 'offduty_couch',
    icon: '🛋️',
    name: 'Evening "Off-Duty" Sanctuary & Decision Relief',
    short: 'Off-Duty Cozy',
    setting: 'Candlelit Living Room · 9:10 PM',
    vibeTag: 'Caretaker Lead · Soft Surrender · Zero-Decision Sanctuary',
    tagline: 'Take away the laptop, pour herbal tea, drape the warm throw—giving a tired perfectionist permission to stop being the boss for one full hour.',
    animDesc: 'Warm amber hearth embers & slow calming rose-gold breathing halo',
    soundDesc: 'Cozy hearth crackle + soft wool rustle + mellow acoustic lullaby chord',
    palette: ['#1e101c', '#38192f', '#ff9e6d', '#ffd996'],
    insight: 'Real-Life Caretaker D/s: High-achievers who lead all day often secretly crave a safe person who softly says, "For the next hour, you don\'t have to decide a single thing—I\'ve got you."',
    buildBeats(first, role) {
      if (role === 'submissive') {
        return [
          {
            act: 'Moment 1 · Permission to Switch Off',
            prompt: `Your mind is still spinning from schedules. ${first} calmly closes your laptop lid, tucks a warm throw over your knees, and smiles gently: "Off-duty hour starts now. No decisions allowed—just lean back."`,
            options: [
              { label: 'Let out a long relieved breath, sink into the cushions, and rest your head against their shoulder.', pts: 100, best: true, reply: `"There it is… feel how quiet the room just got? Just stay right here."`, tip: 'Allowing yourself to receive care isn\'t lazy—it restores both people\'s hearts.' },
              { label: 'Smile gratefully: "Honestly I didn\'t realize how badly I needed someone to tell me to stop."', pts: 94, best: false, reply: `"That's what I'm here for—any evening you need a soft landing."`, tip: 'Honest vulnerability builds rock-solid intimacy.' },
              { label: 'Re-open the laptop right away: "Just one more spreadsheet!"', pts: 42, best: false, reply: `"Ten minutes max—then I'm rescuing you with hot cocoa!"`, tip: 'Rest makes tomorrow\'s work sharper anyway.' }
            ]
          },
          {
            act: 'Moment 2 · Gentle Shoulder Unwind',
            prompt: `${first} places warm hands steadily on your tight shoulders, finding the exact knot with calm precision: "Tell me if the pressure's good—or just sigh."`,
            options: [
              { label: 'Close your eyes with a blissful sigh: "Right there… perfect pressure, don\'t stop."', pts: 100, best: true, reply: `"Melting like warm butter—I've got all evening for you."`, tip: 'Vocalizing simple feedback makes relaxing touch ten times better.' },
              { label: 'Reach up briefly to cover their hand with yours in quiet thanks.', pts: 90, best: false, reply: `"Love how safe and peaceful you feel right now."`, tip: 'Quiet reciprocal touch deepens cozy closeness.' },
              { label: 'Tense up talking about tomorrow\'s budget.', pts: 46, best: false, reply: `"Shh—tomorrow's budget is banned during cozy hour. Breathe out."`, tip: 'Letting your body exhale is a real skill you can practice!' }
            ]
          },
          {
            act: 'Moment 3 · Cozy Final Cue',
            prompt: `Warm tea steams beside the candle; soft vinyl hums gently in the dark.`,
            options: [
              { label: 'Whisper softly: "Thank you for holding the quiet for me tonight—you\'re my favorite safe harbor."', pts: 100, best: true, reply: `"Always, darling. Anytime the world gets loud, come right here."`, tip: 'Emotional sanctuary is the quiet foundation of every extraordinary relationship.' },
              { label: 'Pull the blanket around both of you so they unwind right beside you too.', pts: 94, best: false, reply: `"Mmm, best seat in the universe."`, tip: 'Mutual sanctuary lets both partners recharge.' },
              { label: 'Check the clock and jump up to fold laundry.', pts: 48, best: false, reply: `"Laundry can wait ten minutes—stay warm!"`, tip: 'Chores wait; precious quiet moments pass.' }
            ]
          }
        ];
      }
      return [
        {
          act: 'Moment 1 · Creating the Off-Duty Boundary',
          prompt: `${first} is still hunched over rehearsal notes at 9:10 PM, eyes tired from making 100 decisions all day.`,
          options: [
            { label: 'Gently set a mug of warm tea beside them, close the notebook softly: "You led everyone all day—for the next hour, zero decisions. Couch. Blanket. I\'ve got everything."', pts: 100, best: true, reply: `"Oh… god. Hearing 'zero decisions for an hour' almost made me tear up in relief. Yes, please."`, tip: 'Compassionate everyday authority gives exhausted minds permission to genuinely rest.' },
            { label: 'Dim the harsh overhead lights to candlelight and put on calm vinyl jazz.', pts: 88, best: false, reply: `"Instant exhale—thank you for setting the mood so gently."`, tip: 'Changing lighting & sound shifts the nervous system in seconds.' },
            { label: 'Ask them to decide dinner, movie, AND weekend plans right now.', pts: 38, best: false, reply: `"Please, my brain is completely out of choices tonight!"`, tip: 'Never pile extra choices onto a fried mind—offer calm simplicity.' }
          ]
        },
        {
          act: 'Moment 2 · Quiet Care',
          prompt: `${first} sinks onto the sofa under the soft throw, visibly exhaling for the first time since morning.`,
          options: [
            { label: 'Sit close, work the tension gently out of their neck & shoulders in unhurried silence, checking pressure softly.', pts: 100, best: true, reply: `"Mmm… right there. Your hands are pure magic—every knot from this week just dissolved."`, tip: 'Slow, attentive non-demanding touch floods oxytocin and restores deep trust.' },
            { label: 'Queue up their favorite comfort film without asking and hand them warm dark chocolate.', pts: 92, best: false, reply: `"You even picked my comfort movie without asking?! I adore you."`, tip: 'Knowing someone\'s quiet comforts is high-level attentiveness.' },
            { label: 'Start critiquing today\'s rehearsal mistakes.', pts: 35, best: false, reply: `"Please—can we talk notes tomorrow morning instead?"`, tip: 'Protect evening sanctuary from shop-talk.' }
          ]
        },
        {
          act: 'Moment 3 · Grounded Affirmation',
          prompt: `The candle flickers softly as ${first} curls peacefully beside you.`,
          options: [
            { label: 'Kiss their temple softly: "You did brilliantly today—now you don\'t have to carry anything else tonight."', pts: 100, best: true, reply: `"Safest, warmest feeling on earth… thank you for taking care of me."`, tip: 'Reassuring words seal calm emotional safety.' },
            { label: 'Rest your arm warmly around them and sync your breathing slowly.', pts: 92, best: false, reply: `"Could literally fall asleep right in this exact spot."`, tip: 'Co-regulated slow breathing naturally calms heart rates together.' },
            { label: 'Pull out your own work phone and start answering emails brightly.', pts: 42, best: false, reply: `"Aw, put the glowing screen away for ten more minutes!"`, tip: 'Being unplugged together multiplies comfort.' }
          ]
        }
      ];
    }
  },
  {
    id: 'backstage_grounding',
    icon: '🎤',
    name: 'Backstage Poise & Pre-Show Grounding',
    short: 'Backstage Poise',
    setting: 'Theater Wings · 5 Minutes to Curtain',
    vibeTag: 'Focused Authority · Calm Anchor · Instant Confidence',
    tagline: 'Five minutes before the curtain rises, turn backstage nerves into laser-calm star power with steady hands, eyes, and breath.',
    animDesc: 'Converging golden spotlight halo & steady rhythmic breath wave',
    soundDesc: 'Warm theater curtain hum + steady grounding chime + triumphant brass swell',
    palette: ['#1a081e', '#341038', '#f0b85b', '#38d399'],
    insight: 'Real-Life High-Stakes Poise: Under pressure, calm grounded direction ("Eyes on me. Slow exhale. You\'re ready.") beats nervous pep-talks every single time.',
    buildBeats(first, role) {
      if (role === 'submissive') {
        return [
          {
            act: 'Cue 1 · Five Minutes to Curtain',
            prompt: `Your pulse races as the crowd roars beyond the velvet curtain. ${first} steps calmly into your line of sight, resting both steady hands on your shoulders: "Eyes right here on me. Forget the whole crowd for ten seconds."`,
            options: [
              { label: 'Lock straight onto their calm gaze, letting the noisy backstage fade completely away.', pts: 100, best: true, reply: `"There you are. Look how steady your eyes just became—stay right with me."`, tip: 'Borrowing a calm partner\'s nervous system instantly centers pre-performance nerves.' },
              { label: 'Press your hand briefly over theirs: "Keep talking to me—your voice steadies everything."', pts: 92, best: false, reply: `"Right here. Slow breath in… and out. You know every single note."`, tip: 'Asking directly for grounding works wonders under pressure.' },
              { label: 'Keep pacing back and forth muttering lyrics rapidly.', pts: 48, best: false, reply: `"Hey—pause three seconds, breathe, then go crush it!"`, tip: 'Three seconds of stillness beats thirty seconds of frantic pacing.' }
            ]
          },
          {
            act: 'Cue 2 · Synced Breath',
            prompt: `${first} drops their voice to a warm, unshakable murmur: "In for four… hold… slow exhale. You own that spotlight."`,
            options: [
              { label: 'Match their exact slow breath cadence, feeling calm electricity rush down your spine.', pts: 100, best: true, reply: `"Magnificent. Now you don't look nervous—you look unstoppable."`, tip: '4-second paced breathing lowers adrenaline spikes within two cycles.' },
              { label: 'Flash a fierce confident grin: "Watch what I\'m about to do to this crowd."', pts: 90, best: false, reply: `"THAT'S the fire! Go bring the house down!"`, tip: 'Channeling nerves into excited poise creates magnetic presence.' },
              { label: 'Sigh anxiously: "What if I forget line three?"', pts: 46, best: false, reply: `"You've nailed it fifty times—trust your body and enjoy it!"`, tip: 'Focus on presence, not worst-case fears.' }
            ]
          },
          {
            act: 'Cue 3 · Stepping Into the Beam',
            prompt: `Stage manager signals 10 seconds. ${first} gives your wrist one warm confident squeeze: "Go dazzle them—I'm right here in the wings."`,
            options: [
              { label: 'Nod cleanly, chin high, and stride straight into the golden spotlight!', pts: 100, best: true, reply: `"Pure magic!! Every single person in that hall just gasped!"`, tip: 'Having a steady anchor behind you makes stepping onto any stage fearless.' },
              { label: 'Blow a tiny secret wink before crossing into the spotlight.', pts: 92, best: false, reply: `"Oh, total star power—they don't stand a chance!"`, tip: 'Playful ease onstage is pure charisma.' },
              { label: 'Hesitate two beats at the curtain edge.', pts: 52, best: false, reply: `"You've got this—step right out and shine!"`, tip: 'Trust the cue and step boldly forward.' }
            ]
          }
        ];
      }
      return [
        {
          act: 'Cue 1 · Catching Pre-Show Nerves',
          prompt: `Five minutes before curtain, ${first}'s hands tremble slightly over their mic—classic high-stakes perfectionist jitters.`,
          options: [
            { label: 'Step gently into their focus, hands steady on their shoulders: "Eyes on me. Slow breath in… exhale. Nothing else exists for ten seconds."', pts: 100, best: true, reply: `"Whoa… your voice just cut straight through all the static. My hands literally stopped shaking."`, tip: 'Clear, gentle, unmistakable focus cues instantly calm adrenaline.' },
            { label: 'Hand them warm water and smile reassuringly: "You\'ve got this—just have fun out there."', pts: 84, best: false, reply: `"Thank you—deep breath, okay, I'm feeling steadier."`, tip: 'Warm encouragement is good; paired with a concrete breath cue it\'s transcendent.' },
            { label: 'Remind them: "Careful, critics from three newspapers are in row two!"', pts: 28, best: false, reply: `"Nooo—why would you tell me that right before curtain?!"`, tip: 'Never add external pressure right before someone performs!' }
          ]
        },
        {
          act: 'Cue 2 · Commanding Calm',
          prompt: `${first} breathes cleanly with you, poise snapping back into radiant focus.`,
          options: [
            { label: 'Meet their eyes with quiet pride: "Remember one thing: you don\'t ask the crowd for permission—you command that stage."', pts: 100, best: true, reply: `"God, yes… I feel ten feet tall right now. Watch this."`, tip: 'Empowering leadership leaves the other person feeling stronger, never smaller.' },
            { label: 'Adjust their lapel cleanly and murmur: "You look luminous—every note is already yours."', pts: 90, best: false, reply: `"Thank you—you always bring out my bravest self."`, tip: 'Affirmation + tiny grounding touch works magic.' },
            { label: 'Give four rapid last-second technical corrections.', pts: 40, best: false, reply: `"Too many notes—let me just feel the music now!"`, tip: 'Rehearse details yesterday; right before curtain, give pure calm confidence.' }
          ]
        },
        {
          act: 'Cue 3 · The Send-Off',
          prompt: `"Standby!" whispers the headset. ${first} glances back at you one last heartbeat before the lights surge.`,
          options: [
            { label: 'Give one firm, warm squeeze of their hand and a confident nod: "Go take the room—I\'ll be right here when you take your bow."', pts: 100, best: true, reply: `"Best anchor in the entire world—here we go!"`, tip: 'Reliable presence before and after big moments builds unbreakable loyalty.' },
            { label: 'Smile warmly with a thumbs-up from the wing.', pts: 86, best: false, reply: `"Here we go—wish me fire!"`, tip: 'Warm support shines bright from the wings.' },
            { label: 'Walk away to check bar receipts before they step out.', pts: 38, best: false, reply: `"Hey—stay watch the opening note at least!"`, tip: 'Always witness the opening beat.' }
          ]
        }
      ];
    }
  },
  {
    id: 'friday_night_bet',
    icon: '🎲',
    name: 'Playful Friday Errands, Movie & Micro-Bet',
    short: 'Friday Bet',
    setting: 'Neighborhood Market & Sofa · Friday 7:00 PM',
    vibeTag: 'Playful Switch · Cheeky Stakes · Everyday Fun',
    tagline: 'Turn ordinary Friday errands, groceries, and movie-picking into a flirty harmless bet where the winner commands tonight\'s whole itinerary!',
    animDesc: 'Spinning golden starlight dice orbits & playful rose-violet sparks',
    soundDesc: 'Crisp lucky chime + playful jazz guitar riff + celebratory sparkle',
    palette: ['#180c28', '#30144a', '#ff7eb6', '#ffd996'],
    insight: 'Real-Life Playful Dynamics: Turning mundane chores (groceries, movie selection, cooking) into lighthearted micro-bets keeps everyday life feeling fresh, flirty, and joyful!',
    buildBeats(first, role) {
      return [
        {
          act: 'Round 1 · Setting the Harmless Stakes',
          prompt: `You're debating Thai vs. Italian and thriller vs. rom-com with ${first}. They grin wickedly: "Make it interesting—winner of our grocery trivia challenge calls EVERY shot tonight?"`,
          options: [
            {
              label:
                role === 'submissive'
                  ? 'Smile playfully: "Deal—and if you win, I\'ll happily obey every cozy Friday choice you make without one complaint!"'
                  : role === 'dominant'
                  ? 'Smirk smoothly: "Deal—and when I win, you sit back with wine while I pick the dinner, the film, and tonight\'s dessert."'
                  : 'Grin boldly: "Deal—winner commands tonight\'s dinner & movie; runner-up gets full command of Sunday brunch!"',
              pts: 100,
              best: true,
              reply: `"Oh, those are the best harmless stakes in the city—game ON, darling!"`,
              tip: 'Win-win playful stakes ensure BOTH outcomes feel delightful!'
            },
            { label: 'Laugh warmly: "Only if both sides guarantee amazing snacks regardless of winner!"', pts: 90, best: false, reply: `"Snacks clause ratified immediately!"`, tip: 'Keeping stakes playful & cozy makes everyday games universally fun.' },
            { label: 'Sigh: "Let\'s not make it a game, just flip a boring coin."', pts: 50, best: false, reply: `"Coin flip works—though a tiny bit of theatrical flair never hurts!"`, tip: 'A pinch of playfulness makes Friday night sparkle.' }
          ]
        },
        {
          act: 'Round 2 · Grocery Aisle Banter',
          prompt: `In the dessert aisle, ${first} reaches sneakily for dark-cherry gelato while trying to distract you with a wicked smile.`,
          options: [
            { label: 'Catch their wrist gently with a laughing smirk: "Caught red-handed—toss it in the basket, you clearly have exquisite taste."', pts: 100, best: true, reply: `"Haha busted AND rewarded! Shopping with you shouldn't be this fun."`, tip: 'Playful banter turns 15-minute errands into genuine date-night energy.' },
            { label: 'Add artisan pistachio right beside it: "Two scoops, taste-test championship on the couch."', pts: 92, best: false, reply: `"Genius move—two champions, zero regrets!"`, tip: 'Yes-and energy elevates everyday spontaneity.' },
            { label: 'Say sternly "No dessert, stick strictly to the list."', pts: 44, best: false, reply: `"Aww, Friday night deserves at least one tiny treat!"`, tip: 'Playful structure feels joyful—joyless strictness doesn\'t.' }
          ]
        },
        {
          act: 'Round 3 · Claiming the Friday Crown',
          prompt: `Bags unpacked, cozy lights glowing—time to claim the evening's playful winner's command!`,
          options: [
            {
              label:
                role === 'submissive'
                  ? 'Hand them the remote with a beaming mock-bow: "Your reign begins, Commander—impress me with tonight\'s pick!"'
                  : 'Claim the remote smoothly, pull them right into the corner of the sofa: "Tonight\'s executive order: phones away, cozy classic, gelato in ten."',
              pts: 100,
              best: true,
              reply: `"Best Friday night ruler in history—10/10 would happily lose bets to you every week!"`,
              tip: 'Harmless everyday rituals are what keep long-term chemistry playfully alive.'
            },
            { label: 'Clink gelato spoons together: "Co-rulers of Friday night—first scene starts now!"', pts: 92, best: false, reply: `"Cheers to turning an ordinary Friday into pure gold!"`, tip: 'Joyful teamwork is always a 10/10 vibe.' },
            { label: 'Scroll movie menus indecisively for forty-five minutes.', pts: 42, best: false, reply: `"Okay, executive override—picking the very next movie in 3, 2, 1!"`, tip: 'Decisiveness rescues movie night every single time.' }
          ]
        }
      ];
    }
  },
  {
    id: 'quiet_praise_walk',
    icon: '💐',
    name: 'Spontaneous Errand, Compliment & Quiet Devotion',
    short: 'Quiet Devotion',
    setting: 'Corner Florist & Sunlit Park · 4:40 PM',
    vibeTag: 'Gentle Service · Everyday Praise · Warm Pride',
    tagline: 'Elevate an everyday walk home with tiny acts of quiet devotion—carrying their bag, stopping for one favorite bloom, and offering effortless heartfelt praise.',
    animDesc: 'Floating sunlit flower petals & warm champagne harmony ripples',
    soundDesc: 'Gentle park breeze chime + warm acoustic guitar arpeggio',
    palette: ['#1a1710', '#332918', '#38d399', '#ffd996'],
    insight: 'Real-Life Devotion: Everyday dominance and everyday submission both shine brightest in ordinary sunlight—attentive gestures, proud posture, and unhurried warmth.',
    buildBeats(first, role) {
      return [
        {
          act: 'Beat 1 · Quiet Load-Lightening',
          prompt: `${first} shifts a heavy rehearsal tote from one shoulder to the other as you pass the corner florist.`,
          options: [
            {
              label:
                role === 'submissive'
                  ? 'Smile warmly as they take your tote and link your fingers smoothly into theirs: "Thank you—you always notice before I even ask."'
                  : 'Slide the heavy tote smoothly onto your own shoulder with a gentle smile: "Hand it over—walk light beside me."',
              pts: 100,
              best: true,
              reply: `"So effortless and sweet… honestly, little things like that make my whole week."`,
              tip: 'Noticing small physical burdens before anyone asks is high-EQ everyday care.'
            },
            { label: 'Stop for thirty seconds to pick a single fresh stem in their favorite color.', pts: 94, best: false, reply: `"Wait—you remembered my favorite flower?! Look at me grinning like crazy."`, tip: 'One spontaneous stem beats a forgotten grand gesture.' },
            { label: 'Keep walking briskly talking only about traffic.', pts: 44, best: false, reply: `"Whoa, wait up—this bag weighs a ton!"`, tip: 'Attention to the person right next to you is everything.' }
          ]
        },
        {
          act: 'Beat 2 · Sunlight Praise',
          prompt: `Golden afternoon light hits the park bench. ${first} catches their breath, looking quietly luminous.`,
          options: [
            { label: 'Pause, look straight at them warmly: "You handled an impossible week with ridiculous grace—I\'m genuinely proud of you."', pts: 100, best: true, reply: `"Hearing 'I'm proud of you' out of nowhere… god, that just hit straight to my heart."`, tip: '"I\'m proud of you" is one of the most powerful everyday praise phrases in existence.' },
            { label: 'Compliment one small real detail: "That laugh you just gave makes the entire park brighter."', pts: 92, best: false, reply: `"Now you've got me blushing in broad daylight!"`, tip: 'Specific everyday praise lands deeply and authentically.' },
            { label: 'Check your email notifications silently on the bench.', pts: 40, best: false, reply: `"Hey—five minutes of park sunshine beats inbox zero!"`, tip: 'Present moments are priceless.' }
          ]
        },
        {
          act: 'Beat 3 · Walking Home in Sync',
          prompt: `The avenue turns golden amber as you stroll the last block together.`,
          options: [
            { label: 'Match steps effortlessly, squeeze their hand once: "Ordinary Tuesday—still my favorite part of the day with you."', pts: 100, best: true, reply: `"Mine too. Funny how simple everyday moments feel this rich with the right person."`, tip: 'Real love and real dynamics live in ordinary Tuesdays, not only special occasions.' },
            { label: 'Invite them to stop for two warm pastries to share on the final walk.', pts: 90, best: false, reply: `"Warm croissants at sunset? Absolute perfection!"`, tip: 'Little joyful traditions bond hearts fast.' },
            { label: 'Part ways with a rushed wave.', pts: 48, best: false, reply: `"See you soon—save me a real hug next time!"`, tip: 'Warm endings make every routine memorable.' }
          ]
        }
      ];
    }
  }
];

export function getEverydayById(sceneId) {
  return EVERYDAY_DYNAMICS.find((s) => s.id === sceneId) || EVERYDAY_DYNAMICS[0];
}
