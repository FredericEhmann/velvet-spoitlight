// Velvet & Spotlight — Complete 12-Kink Luxury Playground Catalog
// Covers EVERY kink & intimate dynamic across all characters + custom creations,
// letting every player express themselves freely (as Dominant, Submissive, or Switch)
// with bespoke Canvas animations, custom Web Audio foley, consent-first pacing & Aftercare!

export const KINK_EXPERIENCES = [
  {
    id: 'shibari',
    mmrTaskId: 'bdsm_shibari',
    engine: 'shibari',
    icon: '🎀',
    name: 'Silk Shibari & Bondage Art',
    short: 'Silk Shibari',
    tagline: 'Draw lustrous crimson silk into geometric knots right inside the golden comfort zone.',
    animDesc: 'Woven crimson-and-gold Bezier silk ribbons & glowing diamond corset lattice',
    soundDesc: 'Silky satin glide + resonant cello & harp chord lock',
    palette: ['#1d081e', '#330d2b', '#e04265', '#ffd996'],
    keywords: ['shibari', 'bondage', 'silk', 'restraint', 'rope', 'structure', 'steel'],
    cues: [
      { id: 'silk', icon: '🎀', label: 'Draw Silk', whisper: '"Smooth, steady, and completely secure…"' },
      { id: 'knot', icon: '✦', label: 'Lock Knot', whisper: '"That tension feels like pure velvet artistry."' },
      { id: 'praise', icon: '✨', label: 'Whisper Praise', whisper: '"Hearing your voice steadies every breath."' },
      { id: 'ease', icon: '🥂', label: 'Warm Ease', whisper: '"Always attentive—you make letting go effortless."' }
    ],
    insight: 'Real-World Shibari Craft: Attentive pacing, circulation check-ins, and calm hands turn rope into serene meditative trust.'
  },
  {
    id: 'sensory',
    mmrTaskId: 'bdsm_sensory',
    engine: 'sensory',
    icon: '🕯️',
    name: 'Candlelight Wax & Sensory Play',
    short: 'Sensory Flame',
    tagline: 'Contrast molten amber warmth, feather-light touch, whispered praise & breathless stillness.',
    animDesc: 'Flickering warm candlelight bokeh embers & live glowing breath wave',
    soundDesc: 'Warm candle crackle shimmer + velvety hum & crystal chimes',
    palette: ['#260c1c', '#3d1326', '#ff8a4c', '#ffd996'],
    keywords: ['sensory', 'wax', 'candle', 'feather', 'fragrance', 'temperature', 'touch', 'atmosphere', 'soft'],
    cues: [
      { id: 'flame', icon: '🕯️', label: 'Warm Flame', whisper: '"Molten warmth dripping slow… pure shivers."' },
      { id: 'feather', icon: '🪶', label: 'Velvet Feather', whisper: '"Light as air—my whole spine just lit up."' },
      { id: 'praise', icon: '💬', label: 'Whispered Praise', whisper: '"Stay right by my ear and say that again."' },
      { id: 'still', icon: '✋', label: 'Breath Hold', whisper: '"That stillness on the edge is intoxicating."' }
    ],
    insight: 'Real-World Sensory Play: Alternating warmth, soft texture, and pauses magnifies sensitivity far more than constant speed.'
  },
  {
    id: 'impact',
    mmrTaskId: 'bdsm_sensory',
    engine: 'kink_canvas',
    mode: 'impact_rhythm',
    icon: '🖤',
    name: 'Velvet Impact, Sadism & Cathartic Masochism',
    short: 'Impact & Edge',
    tagline: 'Build rhythmic, consensual warm-up-to-crescendo impact waves that flood endorphins & cathartic release.',
    animDesc: 'Obsidian-crimson shockwave rings, golden strike crests & endorphin ember bursts',
    soundDesc: 'Crisp leather-velvet snap + deep sub-bass thump + soaring release chord',
    palette: ['#180510', '#38091f', '#e02454', '#ffd996'],
    keywords: ['sadist', 'masochist', 'cathartic', 'impact', 'spank', 'flog', 'crop', 'pain', 'edge', 'physical intensity', 'velvet & steel'],
    cues: [
      { id: 'warmup', icon: '✋', label: 'Warm-Up Sweep', whisper: '"Mmm—building heat slowly so my skin wakes up first…"' },
      { id: 'snap', icon: '🖤', label: 'Velvet Snap', whisper: '"Ah—crisp, clean, right on the beat! That rush is electric."' },
      { id: 'crescendo', icon: '🔥', label: 'Cathartic Peak', whisper: '"Yes!! Every ounce of stress from the whole week just melted away!"' },
      { id: 'soothe', icon: '💛', label: 'Warm Palm Soothe', whisper: '"Following sting with warm hands… you know exactly how to hold me."' }
    ],
    insight: 'Real-World Impact Artistry: Always warm up tissue first, build rhythmic cadence smoothly, read breath cues, and follow intensity with soothing touch.'
  },
  {
    id: 'brat_taming',
    mmrTaskId: 'bdsm_command',
    engine: 'kink_canvas',
    mode: 'brat_spark',
    icon: '⚡',
    name: 'Bratty Sparring & Playful Tease',
    short: 'Brat Taming',
    tagline: 'Catch darting electric sparks of playful defiance & turn cheeky banter into grinning surrender.',
    animDesc: 'Dancing violet-and-rose lightning arcs & colliding playful spark orbs',
    soundDesc: 'Cheeky staccato synth pluck + electric sparkle + warm bass drop',
    palette: ['#160928', '#2c114a', '#b06cff', '#ff7eb6'],
    keywords: ['brat', 'sparring', 'tease', 'teasing', 'playful', 'wit', 'banter'],
    cues: [
      { id: 'catch', icon: '⚡', label: 'Catch the Bluff', whisper: '"Hey—how did you read my smirk before I even moved?!"' },
      { id: 'challenge', icon: '😏', label: 'Wicked Challenge', whisper: '"Oh, you want to test my poise? Game on, darling."' },
      { id: 'tame', icon: '👑', label: 'Calm Tame', whisper: '"Okay, okay… that calm smirk just completely disarmed me."' },
      { id: 'praise', icon: '💋', label: 'Rewarding Smirk', whisper: '"God, sparring with you is half the thrill—never stop."' }
    ],
    insight: 'Real-World Brat Play: Great brat-taming is joyful theater—playful resistance invites confident, smiling calm rather than real frustration.'
  },
  {
    id: 'praise_worship',
    mmrTaskId: 'bdsm_command',
    engine: 'kink_canvas',
    mode: 'praise_bloom',
    icon: '✨',
    name: 'Praise, Devotion & Body Worship',
    short: 'Praise & Worship',
    tagline: 'Illuminate your partner with radiant golden petals of specific, heartfelt adoration & devotion.',
    animDesc: 'Blooming rose-gold lotus petals & champagne sunbeams radiating outward',
    soundDesc: 'Lush velvet harp arpeggio cascade + shimmering warm pad swell',
    palette: ['#240e20', '#441a32', '#f0b85b', '#ff9ec4'],
    keywords: ['praise', 'worship', 'devotion', 'devotional', 'romantic', 'adoration', 'pleasure'],
    cues: [
      { id: 'specific', icon: '✨', label: 'Specific Praise', whisper: '"You actually notice every little detail about me… I\'m melting."' },
      { id: 'adore', icon: '🌹', label: 'Devoted Kiss', whisper: '"Slow, reverent, unhurried—like I\'m the only star in the city."' },
      { id: 'crown', icon: '👑', label: 'Exalt & Admire', whisper: '"Looking at me like that makes me feel ten feet tall and breathless."' },
      { id: 'cherish', icon: '💛', label: 'Heartfelt Glow', whisper: '"Nobody has ever made me feel this deeply cherished."' }
    ],
    insight: 'Real-World Praise Craft: Specific, authentic admiration ("how luminous your poise is right now") creates lasting confidence and euphoria.'
  },
  {
    id: 'primal',
    mmrTaskId: 'bdsm_sensory',
    engine: 'kink_canvas',
    mode: 'primal_orbit',
    icon: '🔥',
    name: 'Primal Chase, Tango & Fierce Hold',
    short: 'Primal Tango',
    tagline: 'Lock twin crimson-gold orbits together in fierce, passionate chase-and-hold rhythm.',
    animDesc: 'Twin fiery crimson-gold comets spiraling into blazing eclipse locks',
    soundDesc: 'Deep heartbeat taiko drums + passionate low cello glide',
    palette: ['#1c060d', '#3e0c1a', '#ff4d6d', '#ffb84d'],
    keywords: ['primal', 'tango', 'fierce', 'protector', 'chase', 'strong hold', 'fiery', 'dance', 'sovereign'],
    cues: [
      { id: 'prowl', icon: '🐆', label: 'Magnetic Prowl', whisper: '"I can feel your heat from across the room—don\'t blink."' },
      { id: 'lock', icon: '🔥', label: 'Tango Lock', whisper: '"Right into your arms—that fierce, steady grip takes my breath away."' },
      { id: 'pulse', icon: '❤️‍🔥', label: 'Heartbeat Surge', whisper: '"Our pulses are literally beating in the exact same rhythm!"' },
      { id: 'hold', icon: '🛡️', label: 'Protective Hold', whisper: '"Fierce and completely safe all at once—don\'t let go."' }
    ],
    insight: 'Real-World Primal Play: Fierce energy feels exhilarating because it rides on rock-solid trust and explicit physical safety.'
  },
  {
    id: 'dominance_submission',
    mmrTaskId: 'bdsm_command',
    engine: 'command',
    icon: '👑',
    name: 'Power Exchange: Command & Guided Surrender',
    short: 'Power Exchange',
    tagline: 'Step seamlessly into Dominant leadership, devoted Submissive surrender, or fluid Switch artistry.',
    animDesc: 'Regal golden compass rings & cinema-lit velvet D/s portrait halo',
    soundDesc: 'Authoritative brass-velvet chord + crisp crystal command bell',
    palette: ['#240c26', '#3c143c', '#f0b85b', '#e04265'],
    keywords: ['dominant', 'submissive', 'switch', 'authority', 'tactician', 'command', 'surrender', 'guided', 'egalitarian', 'strict'],
    cues: [
      { id: 'ground', icon: '👑', label: 'Steady Command', whisper: '"Calm, clear, effortless—my whole mind just went quiet."' },
      { id: 'yield', icon: '🌹', label: 'Poised Surrender', whisper: '"I trust you completely with tonight\'s rhythm."' },
      { id: 'praise', icon: '✨', label: 'Earned Approval', whisper: '"That single look of approval is pure electricity."' },
      { id: 'care', icon: '🥂', label: 'Mutual Aftercare', whisper: '"Leading and yielding both deserve warmth afterward."' }
    ],
    insight: 'Real-World Power Exchange: True Dominance is calm service and attunement; true Submission is courageous, conscious trust.'
  },
  {
    id: 'exhibition_voyeur',
    mmrTaskId: 'bdsm_sensory',
    engine: 'kink_canvas',
    mode: 'spotlight_pose',
    icon: '🪞',
    name: 'Glamour Mirror, Voyeur & Spotlight Tease',
    short: 'Mirror & Voyeur',
    tagline: 'Lock irresistible poses inside sweeping theater spotlights & champagne velvet mirrors.',
    animDesc: 'Intersecting golden Broadway spotlights, mirror reflections & bokeh flashes',
    soundDesc: 'Soft shutter-glint sparkle + smoky midnight jazz vibraphone chord',
    palette: ['#12081f', '#27123d', '#f0b85b', '#ff85b3'],
    keywords: ['voyeur', 'exhibition', 'glamour', 'mirror', 'spotlight', 'thrill', 'watch'],
    cues: [
      { id: 'pose', icon: '🪞', label: 'Mirror Gaze', whisper: '"Watch us in the glass—don\'t take your eyes off me for a second."' },
      { id: 'beam', icon: '✨', label: 'Hold the Beam', whisper: '"Being admired under warm gold light feels impossibly sexy."' },
      { id: 'tease', icon: '💋', label: 'Slow Reveal', whisper: '"Just enough glamour to leave the imagination racing…"' },
      { id: 'applause', icon: '🥂', label: 'Private Encore', whisper: '"Best seat in the house—and it\'s exclusively yours."' }
    ],
    insight: 'Real-World Voyeur/Exhibition Glamour: Safe, consensual mirror & performance play turns self-confidence and mutual admiration into pure allure.'
  },
  {
    id: 'edging_tease',
    mmrTaskId: 'bdsm_shibari',
    engine: 'kink_canvas',
    mode: 'edge_horizon',
    icon: '⏳',
    name: 'Slow-Burn Tease, Denial & Breath Control',
    short: 'Tease & Edge',
    tagline: 'Hover right along the shimmering golden anticipation horizon before a euphoric velvet release.',
    animDesc: 'Rising liquid-rose horizon waves hovering at 90% golden anticipation',
    soundDesc: 'Breathing stereo swell + suspended tension resolving into euphoric chord',
    palette: ['#1d071c', '#390e33', '#ff5c8a', '#ffd996'],
    keywords: ['slow-burn', 'denial', 'edging', 'breathless', 'anticipation', 'tension', 'patience'],
    cues: [
      { id: 'rise', icon: '🌊', label: 'Build the Wave', whisper: '"Slowly… let every second stretch out like warm honey."' },
      { id: 'hover', icon: '⏳', label: 'Hold the Horizon', whisper: '"Right on the edge—please don\'t break the spell yet…"' },
      { id: 'breathe', icon: '💨', label: 'Synced Exhale', whisper: '"Breathe with me… the anticipation is dizzying."' },
      { id: 'release', icon: '✨', label: 'Golden Release', whisper: '"Oh—that unhurried payoff was worth every single heartbeat!"' }
    ],
    insight: 'Real-World Slow-Burn Craft: Savoring anticipation and pausing before rushing transforms fleeting excitement into deep full-body bliss.'
  },
  {
    id: 'blindfold_trust',
    mmrTaskId: 'bdsm_sensory',
    engine: 'kink_canvas',
    mode: 'sonar_trust',
    icon: '🕶️',
    name: 'Velvet Blindfold & Sensory Deprivation Trust',
    short: 'Blindfold Trust',
    tagline: 'Navigate a pitch-velvet starfield by sound & luminous touch ripples—pure heightened trust.',
    animDesc: 'Velvet night starfield with glowing amethyst-gold acoustic touch ripples',
    soundDesc: 'Intimate spatial sonar ping + soothing binaural hum & warm chime',
    palette: ['#0a0514', '#1b0d30', '#a78bfa', '#ffd996'],
    keywords: ['blindfold', 'deprivation', 'trust', 'candor', 'radical consent', 'unseen', 'dark'],
    cues: [
      { id: 'listen', icon: '🎧', label: 'Whisper Cue', whisper: '"With my eyes covered, every syllable of your voice feels twice as close."' },
      { id: 'ripple', icon: '💫', label: 'Unexpected Touch', whisper: '"A feather-soft touch right on my wrist—my heart skipped!"' },
      { id: 'anchor', icon: '🤝', label: 'Steady Anchor', whisper: '"Keeping one hand resting on mine makes the dark feel like paradise."' },
      { id: 'unveil', icon: '✨', label: 'Gentle Unveil', whisper: '"Opening my eyes to your smile… I\'ve never felt more attuned."' }
    ],
    insight: 'Real-World Blindfold Play: Removing sight amplifies hearing and touch—narrating gently and keeping a grounding hand builds total safety.'
  },
  {
    id: 'roleplay_ritual',
    mmrTaskId: 'bdsm_command',
    engine: 'kink_canvas',
    mode: 'masquerade_curtain',
    icon: '🎭',
    name: 'Velvet Roleplay, Protocol & Masquerade Ritual',
    short: 'Roleplay Ritual',
    tagline: 'Part crimson velvet curtains for luxurious consensual theater—Masquerade, Backstage Muse, or Royal Court.',
    animDesc: 'Sweeping crimson stage curtains, floating gold masquerade glint & footlights',
    soundDesc: 'Velvet curtain swoosh + noir theater strings + champagne glass clink',
    palette: ['#210715', '#420e26', '#d94862', '#f0b85b'],
    keywords: ['roleplay', 'ritual', 'protocol', 'masquerade', 'fantasy', 'costume', 'theatre', 'dress'],
    cues: [
      { id: 'curtain', icon: '🎭', label: 'Enter Character', whisper: '"Curtains up—tonight the outside world doesn\'t exist."' },
      { id: 'protocol', icon: '🥂', label: 'Velvet Protocol', whisper: '"Poised, formal, and deliciously charged beneath the surface."' },
      { id: 'twist', icon: '✨', label: 'Plot Spark', whisper: '"Mmm—an unexpected turn in our private script… play on."' },
      { id: 'bow', icon: '🌹', label: 'Private Curtain Call', whisper: '"Standing ovation for two—let\'s drop the masks and hold close."' }
    ],
    insight: 'Real-World Roleplay Craft: Framing a playful fantasy with a clear start ("curtains up") and warm drop-out ("curtains down") keeps it thrilling and safe.'
  },
  {
    id: 'aftercare_sanctuary',
    mmrTaskId: 'bdsm_command',
    engine: 'kink_canvas',
    mode: 'aftercare_glow',
    icon: '🥂',
    name: 'Velvet Aftercare, Warmth & Cuddle Sanctuary',
    short: 'Aftercare Sanctuary',
    tagline: 'Float in champagne fireflies & slow 4-4-4 breathing—restorative closeness that melts fatigue away.',
    animDesc: 'Floating warm champagne fireflies & serene rose-gold breathing aura',
    soundDesc: 'Cozy midnight Rhodes lullaby chords + gentle calming heartbeat',
    palette: ['#1d0c1c', '#361630', '#38d399', '#ffd996'],
    keywords: ['aftercare', 'sanctuary', 'cuddle', 'comfort', 'warmth', 'private sanctuary', 'sweet', 'serene', 'reverent', 'affectionate', 'grounding'],
    cues: [
      { id: 'wrap', icon: '🧣', label: 'Warm Satin Wrap', whisper: '"Tucked into warmth with zero expectations—pure heaven."' },
      { id: 'water', icon: '🥂', label: 'Cool Sip & Care', whisper: '"You always remember water and quiet comfort—I adore you."' },
      { id: 'breathe', icon: '💛', label: 'Synced Heartbeat', whisper: '"Listening to your heartbeat slows the whole universe down."' },
      { id: 'affirm', icon: '✨', label: 'Tender Affirmation', whisper: '"Feeling this safe and adored afterward is the best feeling alive."' }
    ],
    insight: 'Real-World Aftercare Magic: Dedicated comfort, hydration, warmth, and tender words prevent emotional drop and deepen lasting love.'
  }
];

export function getKinkById(kinkId) {
  return KINK_EXPERIENCES.find((k) => k.id === kinkId) || KINK_EXPERIENCES[0];
}

export function matchKinkTagToExperience(tag = '') {
  const low = String(tag || '').toLowerCase();
  if (!low) return KINK_EXPERIENCES[0];
  for (const exp of KINK_EXPERIENCES) {
    if (exp.id === low) return exp;
    if (exp.keywords.some((kw) => low.includes(kw))) return exp;
  }
  return KINK_EXPERIENCES[6]; // Power Exchange default
}

export function getCharacterMatchedKinks(charDef) {
  const tags = charDef?.dynamics?.kinkTags || [];
  const seen = new Set();
  const matched = [];
  tags.forEach((tag) => {
    const exp = matchKinkTagToExperience(tag);
    if (!seen.has(exp.id)) {
      seen.add(exp.id);
      matched.push({ tag, exp });
    }
  });
  return matched;
}
