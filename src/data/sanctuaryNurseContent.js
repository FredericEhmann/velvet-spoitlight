// Velvet & Spotlight — 🩺 Backstage Nurse Triage & Wellness Care + 🇵🇭 Harana & Merienda Tender Dates
// Celebrates real-world nursing intelligence, clinical calm, gospel warmth, and authentic Filipino hospitality.

export const NURSE_TRIAGE_SCENARIOS = [
  {
    id: 'stage-panic-abc',
    icon: '🫁',
    title: 'Pre-Curtain Hyperventilation & Stage Fright',
    vitals: 'HR 124 bpm · RR 28/min · SpO₂ 99% · Dizzy & tingling fingers',
    patient: 'A young gospel choir soloist grips the velvet curtain backstage, breathing fast and shallow 6 minutes before her opening verse, whispering "I can\'t catch my breath—my fingers feel numb!"',
    choices: [
      {
        label: 'Stay calmly at eye level, confirm clear airway/no chest pain, coach slow pursed-lip breathing (in 4s, out 6s), loosen her tight collar, and hand her room-temp water.',
        grade: 'gold',
        tag: '🩺 Clinical & Compassionate Gold Standard',
        fatigueHeal: 32,
        moraleBoost: 16,
        conscienceGain: 12,
        cashGrant: 320,
        repGain: 4,
        outcome: 'Within 90 seconds her respiratory rate drops from 28 to 16, the tingling fades, and she walks onto the spotlight glowing with gratitude—delivering a breathtaking gospel solo!',
        insight: 'Clinical Insight: Acute hyperventilation blows off CO₂ (respiratory alkalosis), causing lightheadedness and paresthesia in fingers. Slow pursed-lip exhalations + calm grounded presence restore balance far better than panic or harsh pressure.'
      },
      {
        label: 'Tell her to breathe quickly into a sealed plastic bag and rush straight onstage so she forgets her nerves.',
        grade: 'risk',
        tag: '⚠️ Outdated / Unsafe Myth',
        fatigueHeal: 4,
        moraleBoost: -6,
        conscienceGain: -2,
        cashGrant: 0,
        repGain: 0,
        outcome: 'She feels trapped and even more distressed—another singer has to cover the opening verse while she recovers.',
        insight: 'Clinical Insight: Paper/plastic bag rebreathing is avoided in modern triage because it can dangerously worsen hypoxia if an underlying cardiac or respiratory issue is present. Guided slow breathing is safe and effective.'
      },
      {
        label: 'Move her to a quiet chair, dim the backstage lamp, and let the choir director shift her solo 2 songs later while you monitor her recovery.',
        grade: 'silver',
        tag: '💛 Safe & Supportive',
        fatigueHeal: 22,
        moraleBoost: 12,
        conscienceGain: 8,
        cashGrant: 210,
        repGain: 3,
        outcome: 'Reducing sensory overload and removing time pressure helps her steady her heartbeat and rejoin for the grand chorus safely.',
        insight: 'Clinical Insight: Removing acute triggers and buying recovery time protects patient dignity while you keep observing vital signs.'
      }
    ]
  },
  {
    id: 'hypertensive-redflag',
    icon: '🩺',
    title: 'Backstage Headache & Spiking Blood Pressure',
    vitals: 'BP 178/108 mmHg · HR 92 bpm · Throbbing headache + mild blurred vision',
    patient: 'Your veteran orchestra conductor rubs his temples after two double rehearsals, insisting "Just give me an energy drink and ibuprofen, I\'ll conduct the second act!"',
    choices: [
      {
        label: 'Firmly pause his stage return, keep him seated & calm, re-check BP in 5 minutes, ask about home BP meds/chest pain/neuro symptoms, and arrange immediate medical evaluation for severe hypertension with visual symptoms.',
        grade: 'gold',
        tag: '🩺 Sharp Nurse Triage Judgment',
        fatigueHeal: 36,
        moraleBoost: 18,
        conscienceGain: 15,
        cashGrant: 420,
        repGain: 6,
        outcome: 'Your calm authority saves him from a dangerous hypertensive crisis! The hospital medical director personally praises your studio\'s safety culture and awards a Wellness Excellence Grant.',
        insight: 'Clinical Insight: BP ≥180/120—or severe elevation (~178/108) accompanied by red-flag end-organ symptoms like blurred vision or severe headache—requires urgent clinical assessment, NEVER stimulants or NSAIDs (which can raise BP further!).'
      },
      {
        label: 'Hand him two extra-strength NSAID tablets and a strong black coffee so he can power through the finale.',
        grade: 'risk',
        tag: '⚠️ Dangerous Contraindication',
        fatigueHeal: 0,
        moraleBoost: -10,
        conscienceGain: -6,
        cashGrant: 0,
        repGain: -2,
        outcome: 'His blood pressure climbs higher mid-overture and the show has to halt abruptly while paramedics are called.',
        insight: 'Clinical Insight: Caffeine and NSAIDs can elevate blood pressure further and mask warning signs. True leadership puts human life ahead of the curtain.'
      },
      {
        label: 'Have the associate conductor take over Act II while you seat the conductor in the cool quiet room, monitor symptoms, and call his physician right away.',
        grade: 'silver',
        tag: '💛 Responsible Delegation',
        fatigueHeal: 26,
        moraleBoost: 13,
        conscienceGain: 10,
        cashGrant: 280,
        repGain: 4,
        outcome: 'Smart backup coverage keeps the audience enchanted while the conductor gets prompt, unhurried medical care.',
        insight: 'Clinical Insight: Separating operational pressure from patient safety lets you escalate cleanly without chaos.'
      }
    ]
  },
  {
    id: 'vocal-dehydration',
    icon: '🍋',
    title: 'Vocal Cord Strain Before an OPM Power-Ballad Encore',
    vitals: 'Hoarse dry timbre · 4 hrs under hot stage rigs · Zero water since soundcheck',
    patient: 'Marisol clears her throat nervously before her soaring Manila power-ballad encore—her throat feels scratchy and dry under the heavy theater spotlights.',
    choices: [
      {
        label: 'Stop aggressive throat-clearing immediately; give warm calamansi-honey water (avoiding icy shock or numbing menthol), run 3 minutes of gentle steam inhalation + straw humming, and drop the key half a step if needed.',
        grade: 'gold',
        tag: '🩺 Vocal-Health & Filipino Care Mastery',
        fatigueHeal: 30,
        moraleBoost: 18,
        conscienceGain: 11,
        cashGrant: 340,
        repGain: 5,
        outcome: 'Her vocal folds glide smoothly again! Marisol beams—"Salamat, mahal! That warm calamansi-honey saved my high note!"—and brings the whole hall to tears.',
        insight: 'Clinical Insight: Repeated throat-clearing slams vocal folds together and worsens edema; numbing lozenges mask pain and risk hemorrhage. Warm hydration + humidification + semi-occluded vocal tract (straw humming) soothe safely.'
      },
      {
        label: 'Give her strong numbing menthol anesthetic spray so she can\'t feel any throat irritation while belting maximum volume.',
        grade: 'risk',
        tag: '⚠️ Vocal-Injury Hazard',
        fatigueHeal: 2,
        moraleBoost: -8,
        conscienceGain: -3,
        cashGrant: 0,
        repGain: -1,
        outcome: 'Numbing the pain leads her to oversing on swollen cords, costing her three days of mandatory vocal rest.',
        insight: 'Clinical Insight: Pain and roughness are protective alarms; numbing vocal cords before heavy belting risks nodules or vocal hemorrhage.'
      },
      {
        label: 'Turn the encore into a warm acoustic singalong duet so the crowd carries the rafters-shaking bridge while she rests between phrases.',
        grade: 'silver',
        tag: '💛 Warm Vocal Conservation',
        fatigueHeal: 24,
        moraleBoost: 15,
        conscienceGain: 9,
        cashGrant: 250,
        repGain: 4,
        outcome: 'The entire theater lifts their voices together in joy, protecting her voice and creating an unforgettable memory!',
        insight: 'Clinical Insight: Load management prevents acute strain from becoming chronic injury.'
      }
    ]
  },
  {
    id: 'ankle-triage-rice',
    icon: '🩹',
    title: 'Backstage Choreography Twist — Acute Ankle Triage',
    vitals: 'Mild lateral swelling · Warm to touch · Can bear slight weight · Intact pedal pulse & capillary refill <2s',
    patient: 'A lead dancer lands awkwardly off a stage riser during dress rehearsal, wincing as she clutches her outer ankle.',
    choices: [
      {
        label: 'Check neurovascular status (circulation, sensation, movement) & Ottawa ankle red flags first; when intact, apply Rest, wrapped Ice (15 min barrier), gentle Compression, Elevation, and substitute a seated spotlight staging for tonight.',
        grade: 'gold',
        tag: '🩺 Textbook Orthopedic Triage',
        fatigueHeal: 34,
        moraleBoost: 17,
        conscienceGain: 13,
        cashGrant: 360,
        repGain: 5,
        outcome: 'Swelling stays minimal, zero nerve or bone red flags are missed, and the dancer shines in a gorgeous seated choreography cameo—earning huge praise for putting performers first!',
        insight: 'Clinical Insight: Always check CSM (Circulation, Sensation, Motion) and bony tenderness (malleoli/navicular/5th metatarsal base) before assuming a simple sprain—and never apply ice directly to bare skin.'
      },
      {
        label: 'Apply a hot heating pad right away and tape it super tight so she can jump in 4-inch heels.',
        grade: 'risk',
        tag: '⚠️ Worsens Acute Swelling & Circulation',
        fatigueHeal: 0,
        moraleBoost: -10,
        conscienceGain: -4,
        cashGrant: 0,
        repGain: -2,
        outcome: 'Heat increases acute inflammation and overly tight wrapping threatens circulation—she is sidelined for two weeks.',
        insight: 'Clinical Insight: Acute soft-tissue injury needs cooling and protection in the first 24–48h, never acute heat or constrictive wrapping.'
      },
      {
        label: 'Elevate her foot backstage with a cold pack wrapped in a towel and call the understudy to cover the athletic leaps.',
        grade: 'silver',
        tag: '💛 Solid Protective Care',
        fatigueHeal: 25,
        moraleBoost: 13,
        conscienceGain: 9,
        cashGrant: 240,
        repGain: 3,
        outcome: 'Clean protection prevents re-injury and the understudy nails the number!',
        insight: 'Clinical Insight: Early offloading protects ligaments while proper evaluation is arranged.'
      }
    ]
  },
  {
    id: 'burnout-shift-care',
    icon: '🕊️',
    title: 'Post-Shift Compassion Fatigue & Team Burnout',
    vitals: 'Cast Exhaustion High · Low Morale · Silent tears in the green room',
    patient: 'After three charity shows in a row, your quietest backstage crew member sits alone looking drained: "I feel guilty even sitting down—everyone needs something and I have nothing left in the tank."',
    choices: [
      {
        label: 'Sit beside them unhurriedly without fixing or lecturing; validate their faithful care, bring warm merienda & tea, redistribute tonight\'s cues, and protect a guilt-free rest evening for the whole team.',
        grade: 'gold',
        tag: '🩺 Deep Empathy & Servant Leadership',
        fatigueHeal: 40,
        moraleBoost: 22,
        conscienceGain: 15,
        cashGrant: 350,
        repGain: 5,
        outcome: 'Tears turn into genuine relief and laughter as the whole cast exhales together. Your studio earns the radiant "🩺 Angel of the Stage" reputation across the city!',
        insight: 'Clinical Insight: Caregivers and nurses carry invisible emotional labor every day. True replenishment requires psychological permission to rest—not guilt or hollow slogans.'
      },
      {
        label: 'Give a loud hustle-culture speech reminding everyone that winners never get tired.',
        grade: 'risk',
        tag: '⚠️ Accelerates Burnout',
        fatigueHeal: 0,
        moraleBoost: -12,
        conscienceGain: -5,
        cashGrant: 0,
        repGain: -2,
        outcome: 'Two crew members quietly burn out and call in sick next week.',
        insight: 'Clinical Insight: Shaming fatigue breaks trust and increases human error—sustainable excellence requires real rest.'
      },
      {
        label: 'Rotate half the crew onto light duties and add a grateful team dinner after the curtain call.',
        grade: 'silver',
        tag: '💛 Kind Team Support',
        fatigueHeal: 28,
        moraleBoost: 16,
        conscienceGain: 10,
        cashGrant: 240,
        repGain: 4,
        outcome: 'Warm hospitality lifts everyone\'s spirits cleanly through the weekend.',
        insight: 'Clinical Insight: Shared meals and fair workload rotation restore team resilience fast.'
      }
    ]
  }
];

export const HARANA_MERIENDA_SCENES = [
  {
    id: 'candlelight-harana',
    icon: '🎸',
    title: 'Candlelight Harana (Traditional Filipino Serenade)',
    subtitle: 'Acoustic guitar, warm lantern glow, and unhurried romantic devotion',
    prompt: 'After a long, exhausting day caring for everyone else, the rooftop terrace glows with warm amber lanterns. An acoustic guitar strums softly in gentle 3/4 time—a traditional Filipino Harana serenade sung straight from the heart, just for the two of you, with zero rush and zero noise.',
    choices: [
      {
        label: 'Sing the tender chorus together—harmonizing softly, holding hands, and whispering "Salamat, mahal, for everything you carry every day."',
        synergyGain: 12,
        staminaGain: 28,
        conscienceGain: 10,
        repGain: 3,
        reply: 'Warm laughter and misty eyes mingle under the night breeze. Your voices blend effortlessly—like coming home after the longest shift.',
        note: '🇵🇭 Harana honors patience, sincerity, and wooing someone with genuine respect and song rather than flashy shortcuts.'
      },
      {
        label: 'Turn it into a joyful birit (power-ballad) duet—belting the soaring key-change with playful smiles and clapping rhythm!',
        synergyGain: 11,
        staminaGain: 24,
        conscienceGain: 8,
        repGain: 4,
        reply: 'Pure Manila karaoke joy! Even the backstage crew downstairs cheers "Encore! Birit pa!" as you both laugh breathless.',
        note: '🎤 Shared joyful singing releases endorphins and melts shift stress faster than almost anything else.'
      }
    ]
  },
  {
    id: 'merienda-care-spread',
    icon: '🥐',
    title: 'Backstage Merienda Care Package',
    subtitle: 'Warm pandesal, calamansi-honey vocal tea, and shaved-ice halo-halo',
    prompt: 'Instead of rushing straight into show budgets, you set out a cozy table with freshly baked warm pandesal, steaming calamansi-honey tea for tired voices, and two tall glasses of colorful halo-halo topped with creamy leche flan. "Sit down, feet up—tonight, I take care of YOU."',
    choices: [
      {
        label: 'Share the halo-halo slowly ("Mix it well first!"), trade stories from the day, and let both of you decompress with zero chores.',
        synergyGain: 11,
        staminaGain: 34,
        conscienceGain: 9,
        repGain: 2,
        reply: 'Sweet, cool, comforting perfection. Every ounce of shift tension dissolves—your stamina and cast morale surge back to life!',
        note: '🇵🇭 Merienda is more than a snack—it is Filipino love language through warm food, hospitality, and making sure nobody goes uncared for.'
      },
      {
        label: 'Pack extra warm pandesal and calamansi tea for the night-shift nurses & backstage crew too!',
        synergyGain: 10,
        staminaGain: 26,
        conscienceGain: 14,
        repGain: 5,
        reply: 'That classic Filipino spirit of bayanihan (community generosity) lights up the entire venue—everyone feels deeply seen and appreciated!',
        note: '🕊️ Generosity multiplies joy—both your Couple Synergy and Studio Good Conscience soar.'
      }
    ]
  },
  {
    id: 'sunday-gospel-duet',
    icon: '🙌',
    title: 'Sunday Morning Gospel Harmony & Gratitude',
    subtitle: 'Four-part choir warmth, sunlit stage, and peaceful heart-check',
    prompt: 'Morning sunlight pours across the Starlight Theater pews and wooden stage. A warm organ chord swells gently as the choir hums the opening of Amazing Grace—an unhurried moment of peace, faith, gratitude, and singing side-by-side.',
    choices: [
      {
        label: 'Lift your voices together in joyful four-part harmony, praying gratitude for health, home, and every person you get to serve.',
        synergyGain: 14,
        staminaGain: 32,
        conscienceGain: 15,
        repGain: 5,
        reply: 'The theater fills with radiant, goosebump-raising peace. Even the hardest weeks feel light when your hearts sing in the same key.',
        note: '⛪ Gospel music grounds both heart and mind—celebrating grace, hope, resilience, and unconditional love.'
      },
      {
        label: 'Organize a Sunday afternoon Charity Hospital Choir Singalong so patients and nurses can hear the songs too!',
        synergyGain: 12,
        staminaGain: 26,
        conscienceGain: 16,
        repGain: 6,
        reply: 'Smiles bloom down every hospital hallway—a pure reminder of why both healing and music matter so much.',
        note: '🩺 Bridging music and healing celebrates both your studio craft and real nursing compassion.'
      }
    ]
  }
];
