// Velvet & Spotlight — Live Creator Studio & World Builder Engine
// Create and immediately integrate custom Characters/People, Locations/Venues,
// Shows, Stage Sets, Roles (with live Casting Briefs!), and Custom Sports/Esports Leagues!

import { CHARACTERS } from '../data/characters.js';
import { HANGOUT_SCENARIOS } from '../data/hangouts.js';
import { KARAOKE_ENCOUNTERS } from '../data/karaokeEncounters.js';
import { COURT_INVITE_LINES } from '../data/harem.js';
import {
  CASTING_BRIEFS,
  EVENT_TEMPLATES,
  STAGING_DIRECTIONS,
  VENUE_TIERS
} from '../data/industry.js';
import { CLUB_DISCIPLINES, SHOW_FORMATS } from '../data/empire.js';
import { buildInitialExperiences } from '../data/experiences.js';
import { voice } from './voice.js';
import { logEvent, saveState } from './state.js';

const BASE_COUNTS = {
  characters: CHARACTERS.length,
  venues: VENUE_TIERS.length,
  briefs: CASTING_BRIEFS.length,
  events: EVENT_TEMPLATES.length,
  stages: STAGING_DIRECTIONS.length,
  shows: SHOW_FORMATS.length,
  clubs: CLUB_DISCIPLINES.length
};

export const CUSTOM_STAT_BUDGET = 415;
export const CUSTOM_STAT_MIN = 45;
export const CUSTOM_STAT_MAX = 96;

export const SPECIALIZATION_PRESETS = [
  {
    id: 'vocal_ace',
    icon: '🎤',
    label: 'Vocal Powerhouse',
    roleHint: 'Sultry Jazz & Pop Vocalist',
    perkLabel: '+10% Karaoke Heat · +6 Musical Vocals',
    perkDesc: 'Dominates karaoke rooms & musical leads with effortless pipes.',
    craftKey: 'vocal_stage',
    idealGenres: ['noir-jazz', 'classic-broadway', 'scifi-pop'],
    stats: { vocals: 96, acting: 84, stagePresence: 90, dance: 68, reliability: 77 }
  },
  {
    id: 'casting_pro',
    icon: '🎬',
    label: 'Method Scene-Stealer',
    roleHint: 'Prestige Screen & Drama Lead',
    perkLabel: '+8 Casting Score · +8 TV/Show Quality',
    perkDesc: 'Locks down tough casting briefs & elevates TV/After-Dark shows.',
    craftKey: 'acting_drama',
    idealGenres: ['noir-jazz', 'gothic-rock', 'cabaret-romance'],
    stats: { vocals: 78, acting: 95, stagePresence: 90, dance: 70, reliability: 82 }
  },
  {
    id: 'ring_showstopper',
    icon: '🤼',
    label: 'Ring & Gala Showstopper',
    roleHint: 'Pro-Wrestling & Live Gala Star',
    perkLabel: '+0.45★ MyGM Matches · +8 Live Event Heat',
    perkDesc: 'Electrifies MyGM wrestling cards & high-ticket galas.',
    craftKey: 'ring_craft',
    idealGenres: ['gothic-rock', 'scifi-pop', 'cabaret-romance'],
    stats: { vocals: 69, acting: 84, stagePresence: 96, dance: 92, reliability: 74 }
  },
  {
    id: 'studio_anchor',
    icon: '🎸',
    label: 'Studio Multi-Talent & Producer',
    roleHint: 'Band Captain & Voice Director',
    perkLabel: '+6 Band/Game Score · -35% Fatigue Drain',
    perkDesc: 'Iron stamina for marathon weeks, supergroup gigs & indie game VA.',
    craftKey: 'band_leadership',
    idealGenres: ['classic-broadway', 'scifi-pop', 'gothic-rock'],
    stats: { vocals: 86, acting: 80, stagePresence: 84, dance: 77, reliability: 88 }
  },
  {
    id: 'velvet_muse',
    icon: '💋',
    label: 'Velvet Muse & Charisma Magnet',
    roleHint: 'After-Dark Cabaret Icon',
    perkLabel: '+25% Bond Growth · +8 After-Dark Allure',
    perkDesc: 'Sparks deep chemistry fast & boosts intimate galas & glamour shows.',
    craftKey: 'afterdark_allure',
    idealGenres: ['cabaret-romance', 'noir-jazz'],
    stats: { vocals: 86, acting: 90, stagePresence: 95, dance: 74, reliability: 70 }
  }
];

export function getSpecializationDef(specId) {
  return SPECIALIZATION_PRESETS.find((s) => s.id === specId) || SPECIALIZATION_PRESETS[0];
}

export function balanceCustomStats(rawStats = {}, budget = CUSTOM_STAT_BUDGET) {
  const keys = ['vocals', 'acting', 'stagePresence', 'dance', 'reliability'];
  const clamped = {};
  keys.forEach((k) => {
    clamped[k] = Math.max(CUSTOM_STAT_MIN, Math.min(CUSTOM_STAT_MAX, Math.round(Number(rawStats[k]) || 80)));
  });
  let total = keys.reduce((s, k) => s + clamped[k], 0);
  // Gently trim proportionally if above fair budget, preserving specialty peaks!
  let guard = 0;
  while (total > budget && guard < 300) {
    guard += 1;
    // Trim lowest-priority (non-top) or highest-surplus stats fairly
    const candidates = keys.filter((k) => clamped[k] > CUSTOM_STAT_MIN).sort((a, b) => clamped[a] - clamped[b]);
    if (!candidates.length) break;
    // Prefer trimming middle/lower stats first so specialization stays sharp, unless already near floor
    const pick = candidates.find((k) => clamped[k] > CUSTOM_STAT_MIN + 8) || candidates[candidates.length - 1];
    clamped[pick] -= 1;
    total -= 1;
  }
  return { stats: clamped, total };
}

export const VOICE_PRESETS = [
  { id: 'elena', label: 'US Velvet Female (Ava)' },
  { id: 'julian', label: 'UK British Male (Oliver)' },
  { id: 'damien', label: 'French Parisian Male (Yves)' },
  { id: 'camille', label: 'French Parisian Female (Denise)' },
  { id: 'sora', label: 'Tokyo Japanese Female (Nanami)' },
  { id: 'minjae', label: 'Seoul Korean Male (InJoon)' },
  { id: 'jiyeon', label: 'Seoul Korean Female (SunHi)' },
  { id: 'nadia', label: 'Middle Eastern Female (Layla)' },
  { id: 'zayn', label: 'Middle Eastern Male (Rami)' },
  { id: 'leo', label: 'Mexican Male (Jorge)' },
  { id: 'valentina', label: 'Spanish/Latina Female (Elena)' },
  { id: 'isabela', label: 'Brazilian Female (Francisca)' },
  { id: 'amara', label: 'Nigerian Female (Ezinne)' },
  { id: 'priya', label: 'Indian Female (Neerja)' },
  { id: 'talia', label: 'Australian/Pacific Female (Natasha)' },
  { id: 'freya', label: 'Nordic Female (Pernille)' }
];

export const BACKDROP_PRESETS = [
  { id: 'assets/images/bg_karaoke.jpg', label: 'Crimson Mic Lounge' },
  { id: 'assets/images/bg_casting.jpg', label: 'Velvet Casting Loft' },
  { id: 'assets/images/bg_theater.jpg', label: 'Grand Art Deco Theater' },
  { id: 'assets/images/bg_rooftop.jpg', label: 'Midnight City Rooftop' }
];

export const DYNAMIC_PRESETS = [
  { id: 'Sensual Switch (Playful & Magnetic)', kinks: ['Slow Tease', 'Eye Contact', 'Praise', 'Switch'] },
  { id: 'Commanding Dominant (Confident & Protective)', kinks: ['Power Play', 'Control', 'Aftercare', 'Velvet Restraint'] },
  { id: 'Devoted Submissive (Eager & Trust-Driven)', kinks: ['Praise', 'Surrender', 'Sensory Play', 'Loyalty'] },
  { id: 'Playful Sadist / Tease (Sharp Wit & Sparks)', kinks: ['Edging Tension', 'Banter', 'Challenge', 'Intensity'] },
  { id: 'Resilient Masochist / Thrill-Seeker (High-Heat)', kinks: ['High Intensity', 'Breathless Focus', 'Deep Trust', 'Grounding'] },
  { id: 'Warm Confidant (Deep Romantic or Platonic Bond)', kinks: ['Late-Night Talks', 'Loyalty', 'Soft Touch', 'Humor'] }
];

function slugId(prefix, name) {
  const clean = String(name || 'custom')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 22);
  return `${prefix}_${clean || 'item'}_${Math.floor(Math.random() * 9000 + 1000)}`;
}

// Generate a sleek luxury studio portrait JPEG when no custom image is uploaded
export function generateStudioPortrait(name, role, accentA = '#e04265', accentB = '#f0b85b') {
  const c = document.createElement('canvas');
  c.width = 420;
  c.height = 540;
  const ctx = c.getContext('2d');

  // Deep spotlight velvet backdrop
  const bg = ctx.createRadialGradient(210, 165, 20, 210, 240, 360);
  bg.addColorStop(0, accentA);
  bg.addColorStop(0.55, '#260d29');
  bg.addColorStop(1, '#0b0510');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);

  // Soft golden halo & bokeh lights
  ctx.save();
  ctx.globalAlpha = 0.25;
  for (let i = 0; i < 16; i++) {
    const x = ((i * 83) % 380) + 20;
    const y = ((i * 67) % 420) + 20;
    const r = 12 + (i % 4) * 10;
    const g = ctx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, i % 2 === 0 ? accentB : '#ff94b8');
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Elegant Art Deco Arch Frame
  ctx.strokeStyle = 'rgba(240, 184, 91, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, c.width - 36, c.height - 36);

  // Stylized glamorous silhouette bust
  ctx.save();
  const silGrad = ctx.createLinearGradient(210, 110, 210, 460);
  silGrad.addColorStop(0, '#ffdcb2');
  silGrad.addColorStop(0.45, accentB);
  silGrad.addColorStop(1, '#1a091f');
  ctx.fillStyle = silGrad;
  ctx.globalAlpha = 0.28;
  ctx.beginPath();
  ctx.arc(210, 180, 66, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(210, 375, 138, 125, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Monogram Crest
  const initials = String(name || 'VS')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
  ctx.fillStyle = '#fff3d6';
  ctx.font = '700 84px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 8;
  ctx.strokeStyle = 'rgba(0,0,0,0.65)';
  ctx.strokeText(initials || '✦', 210, 220);
  ctx.fillText(initials || '✦', 210, 220);

  // Subtitle Starlight Crest
  ctx.fillStyle = accentB;
  ctx.font = '600 15px sans-serif';
  ctx.fillText('✦ CUSTOM STUDIO STAR ✦', 210, 310);

  // Bottom vignette for card readability
  const vig = ctx.createLinearGradient(0, 330, 0, 540);
  vig.addColorStop(0, 'transparent');
  vig.addColorStop(1, 'rgba(11, 5, 16, 0.94)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 330, c.width, 210);

  return c.toDataURL('image/jpeg', 0.84);
}

// Resize any uploaded image file cleanly for crisp storage & Wi-Fi sync
export function resizeImageFile(file, maxW = 460, maxH = 580) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const scale = Math.min(1, maxW / img.width, maxH / img.height);
        const w = Math.max(80, Math.round(img.width * scale));
        const h = Math.max(80, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// Build complete interactive Character object (with Dates, Hangouts, Karaoke & Court lines!)
function buildFullCharacter(raw) {
  const firstName = raw.name.split(' ')[0];
  const quote = raw.openingQuote || `Let's turn this room up a notch—nobody forgets a night with ${firstName}.`;
  const dynPreset = DYNAMIC_PRESETS.find((d) => d.id === raw.powerDynamic) || DYNAMIC_PRESETS[0];
  const spec = getSpecializationDef(raw.specialization);

  const charDef = {
    id: raw.id,
    isCustom: true,
    specialization: spec.id,
    specialtyPerk: {
      id: spec.id,
      icon: spec.icon,
      label: spec.label,
      perkLabel: spec.perkLabel,
      perkDesc: spec.perkDesc
    },
    name: raw.name,
    age: Number(raw.age) || 26,
    gender: raw.gender || 'female',
    origin: raw.origin || 'Custom City',
    continent: raw.continent || 'Custom World',
    flag: spec.icon || '✦',
    role: raw.role || spec.roleHint,
    archetype: `${spec.icon} ${spec.label}`,
    accent: '#e04265',
    tagline: raw.tagline || `Specialized ${spec.label.toLowerCase()} handpicked for your studio roster.`,
    bio: `${raw.tagline || `Specialized ${spec.label.toLowerCase()} brought into your studio by your own design.`} Hailing from ${raw.origin || 'Custom City'}, ${firstName} carries the Founder's Discovery perk: ${spec.perkLabel}.`,
    portrait: raw.portrait || generateStudioPortrait(raw.name, raw.role || spec.roleHint),
    fee: Number(raw.fee) || (spec.id === 'velvet_muse' ? 350 : 480),
    idealGenres: spec.idealGenres || ['noir-jazz', 'cabaret-romance', 'scifi-pop'],
    synergies: {
      chemistryWith: ['elena', 'damien', 'sora'],
      tensionWith: []
    },
    stats: {
      vocals: Number(raw.stats?.vocals ?? 78),
      acting: Number(raw.stats?.acting ?? 78),
      stagePresence: Number(raw.stats?.stagePresence ?? 82),
      dance: Number(raw.stats?.dance ?? 76),
      reliability: Number(raw.stats?.reliability ?? 80)
    },
    personality: {
      traits: (raw.traits && raw.traits.length ? raw.traits : ['Magnetic', 'Bold', 'Creative']),
      attachment: raw.attachment || 'Passionate & Grounded',
      workStyle: raw.workStyle || 'Thrives on high-trust collaboration and spotlight moments.',
      stressTrigger: raw.stressTrigger || 'Being underestimated or micro-managed.'
    },
    dynamics: {
      powerDynamic: raw.powerDynamic || dynPreset.id,
      intensityStyle: raw.intensityStyle || 'High-chemistry presence, playful tension, and real emotional depth.',
      kinkTags: raw.kinkTags?.length ? raw.kinkTags : dynPreset.kinks,
      deeperDesire: raw.deeperDesire || `Wants a co-conspirator who sees past the spotlight into who ${firstName} really is.`,
      aftercareNeed: raw.aftercareNeed || 'Warm late-night conversation, honesty, and lingering closeness.',
      boundaries: raw.boundaries || 'Clear communication, zero games, mutual respect.'
    },
    dateScenarios: [
      {
        stage: 0,
        title: `First Spark with ${firstName}`,
        location: raw.origin || 'Velvet Rooftop Lounge',
        prompt: `*${raw.name} leans close as the ambient spotlight catches their smile.* "${quote}" *They tilt their glass toward yours.* "Tell me honestly—what made you bring me into your world?"`,
        choices: [
          {
            style: 'Confident & Magnetic',
            label: `"Because you command every room you walk into—and I wanted that energy right beside me."`,
            reply: `*${firstName}'s eyes light up with genuine intrigue.* "Bold answer. I like someone who knows exactly what—and who—they want."`,
            effects: { chemistry: 15, trust: 11, eqXp: 16 },
            insight: 'Direct, grounded confidence signals real intention without overplaying your hand.'
          },
          {
            style: 'Warm & Curious',
            label: `"Your craft hooked me first, but tonight I'm here to get to know the real person behind the stage name."`,
            reply: `*${firstName} softens, brushing your hand lightly across the table.* "Careful... keep talking like that and I might stay past closing."`,
            effects: { chemistry: 12, trust: 15, eqXp: 16 },
            insight: 'Seeing the human behind the persona builds rock-solid trust and lasting chemistry.'
          },
          {
            style: 'Playful Challenge',
            label: `"Honestly? I heard nobody can keep up with you after midnight. Thought I'd test the rumor."`,
            reply: `*${firstName} laughs softly, leaning even closer.* "Oh, you're trouble. Let's see how long you last."`,
            effects: { chemistry: 16, trust: 8, eqXp: 14 },
            insight: 'Playful banter creates immediate electric tension when paired with genuine warmth.'
          }
        ]
      },
      {
        stage: 1,
        title: `Behind the Velvet Curtain`,
        location: 'Private Backstage Suite',
        prompt: `*Late after rehearsal, ${firstName} locks eyes with you in the mirror as the room falls quiet.* "Most people only ever see the polished version of me. If we go deeper... how do you handle real intensity?"`,
        choices: [
          {
            style: 'Attuned & Present',
            label: `"Tell me your pace, your boundaries, and what makes your pulse race—I'm all in, and I listen."`,
            reply: `*${firstName} exhales slowly and steps right into your space.* "You actually mean that. Come here—let's stop pretending we're just talking shop."`,
            effects: { chemistry: 18, trust: 16, revealDynamic: true, eqXp: 20 },
            insight: 'Explicit curiosity about desires and boundaries unlocks deeper trust and real heat.'
          },
          {
            style: 'Lead with Calm Authority',
            label: `"Breathe, drop the mask, and let me set the pace tonight—tell me one word if you ever want to slow down."`,
            reply: `*A thrilled shiver runs through ${firstName}'s smile.* "You know exactly how to hold a room—and how to hold me."`,
            effects: { chemistry: 19, trust: 13, revealDynamic: true, eqXp: 18 },
            insight: 'Calm leadership paired with a clear safety check turns tension into breathless trust.'
          }
        ]
      }
    ]
  };

  const hangouts = [
    {
      stage: 0,
      title: `After-Hours Craft Talk with ${firstName}`,
      location: 'Backstage Espresso Bar',
      prompt: `*${firstName} kicks back with a late-night espresso, grinning.* "No cameras, no audience—just us. What big move are we pulling off next for the studio?"`,
      choices: [
        {
          style: 'Creative Collaborator',
          label: `"Let's build a signature showcase around your exact ${raw.role || 'signature'} craft—you get creative input."`,
          reply: `*${firstName} taps their cup against yours.* "Now we're talking. When you trust my instincts, I'll move mountains for this studio."`,
          effects: { trust: 15, morale: 12, statBoost: 'stagePresence', skillKey: 'talentEye', skillXp: 18 },
          insight: 'Giving talented allies real creative ownership turns signings into loyal co-builders.'
        },
        {
          style: 'Laid-Back Confidant',
          label: `"Forget work for an hour—tell me the wildest backstage story from ${raw.origin || 'your journey'}."`,
          reply: `*${firstName} bursts out laughing and launches into a legendary story.* "Okay, you're officially my favorite person in this building."`,
          effects: { trust: 16, morale: 14, fatigue: -12, revealDynamic: true, skillKey: 'eq', skillXp: 18 },
          insight: 'Unstructured laughter and genuine curiosity forge ride-or-die friendships.'
        }
      ]
    }
  ];

  const karaokeEncounter = {
    favSongId: 'velvet-noir',
    barVibe: 'VIP Booth Champagne & Spotlight Sparks',
    introQuote: `*${firstName} slides into your VIP karaoke booth with a glowing smile.* "You own this room, don't you? Queue up one more duet with me before the crowd goes home."`,
    choices: {
      craft: {
        label: `"Your phrasing on that bridge was electric—tell me how you'd stage our next showcase together."`,
        reply: `*${firstName}'s eyes light up with sharp ambition.* "Now you're speaking my language. Give me five minutes and a stage plot—we'll steal the whole city."`,
        effects: { trust: 11, morale: 8, statBoost: 'stagePresence', eqXp: 14 }
      },
      flirt: {
        label: `"Only if you sing it close enough that the whole room talks about us tomorrow."`,
        reply: `*${firstName} smirks, tilting the mic toward you.* "Deal. Try not to miss your cue when I look at you."`,
        effects: { chemistry: 12, trust: 7, morale: 6, eqXp: 14 }
      },
      friend: {
        label: `"Grab the second mic—let's tear the roof off and get you signed up for the next big stage!"`,
        reply: `*${firstName} high-fives you with sparkling energy.* "That's the vibe! Let's make tonight unforgettable."`,
        effects: { trust: 12, morale: 10, eqXp: 12 }
      }
    }
  };

  const courtLine = {
    roleTitle: raw.archetype || 'Velvet Muse',
    acceptReply: `*${firstName} smiles warmly, meeting your eyes without hesitation.* "Open honesty, real affection, and zero jealousy games? Count me in—I'm proud to be part of your Velvet Court."`,
    harmonyNote: `${firstName} brings authentic warmth, loyalty, and effortless spotlight energy to your inner circle.`
  };

  return { charDef, hangouts, karaokeEncounter, courtLine };
}

// =========================================================================
// RUNTIME HYDRATION — SYNCS state.customContent INTO ALL LIVE GAME ARRAYS!
// =========================================================================
export function hydrateCustomContent(state) {
  if (!state?.customContent) return;
  const cc = state.customContent;

  // Trim any previously injected custom items cleanly before re-applying
  CHARACTERS.length = BASE_COUNTS.characters;
  VENUE_TIERS.length = BASE_COUNTS.venues;
  CASTING_BRIEFS.length = BASE_COUNTS.briefs;
  EVENT_TEMPLATES.length = BASE_COUNTS.events;
  STAGING_DIRECTIONS.length = BASE_COUNTS.stages;
  SHOW_FORMATS.length = BASE_COUNTS.shows;
  CLUB_DISCIPLINES.length = BASE_COUNTS.clubs;

  // 1. Custom Characters
  (cc.characters || []).forEach((raw) => {
    const { charDef, hangouts, karaokeEncounter, courtLine } = buildFullCharacter(raw);
    CHARACTERS.push(charDef);
    HANGOUT_SCENARIOS[charDef.id] = hangouts;
    KARAOKE_ENCOUNTERS[charDef.id] = karaokeEncounter;
    COURT_INVITE_LINES[charDef.id] = courtLine;
    voice.registerCustomProfile(charDef.id, raw.voicePreset || 'elena', raw.origin || 'Custom Dialect');

    if (!state.roster[charDef.id]) {
      const initExp = buildInitialExperiences(charDef);
      const specDef = getSpecializationDef(raw.specialization);
      // Strategic Creator Advantage: starts at Lv.3 Veteran Experience (220 XP) in their chosen specialty craft!
      if (specDef?.craftKey && typeof initExp[specDef.craftKey] === 'number') {
        initExp[specDef.craftKey] = Math.max(initExp[specDef.craftKey], 220);
      }
      state.roster[charDef.id] = {
        id: charDef.id,
        signed: Boolean(raw.startSigned),
        autoReact: true,
        stats: { ...charDef.stats },
        experiences: initExp,
        fatigue: 6,
        morale: 88,
        fame: 34,
        trust: 26,
        chemistry: 18,
        dateStage: 0,
        hangoutStage: 0,
        storyChapter: 0,
        bondMode: 'auto',
        inCourt: false,
        dynamicRevealed: false,
        datedThisWeek: false,
        minigameDoneThisWeek: false,
        partnerStatus: 'Warm Spark',
        bookingsCount: 0
      };
    }
    if (state.coop?.p2Bonds && !state.coop.p2Bonds[charDef.id]) {
      state.coop.p2Bonds[charDef.id] = {
        trust: 24,
        chemistry: 18,
        dateStage: 0,
        hangoutStage: 0,
        storyChapter: 0,
        bondMode: 'auto',
        inCourt: false,
        dynamicRevealed: false,
        datedThisWeek: false,
        minigameDoneThisWeek: false,
        partnerStatus: 'Warm Spark'
      };
    }
    if (state.empire?.mygm?.alignments && !state.empire.mygm.alignments[charDef.id]) {
      state.empire.mygm.alignments[charDef.id] = (raw.powerDynamic || '').toLowerCase().includes('dominant')
        ? 'heel'
        : 'face';
    }
  });

  // 2. Custom Locations / Venues
  (cc.locations || []).forEach((loc) => {
    VENUE_TIERS.push({
      id: loc.id,
      isCustom: true,
      name: loc.name,
      subtitle: loc.subtitle || `${loc.capacity}-seat custom venue`,
      capacity: Number(loc.capacity) || 180,
      weeklyOverhead: Number(loc.weeklyOverhead) || 650,
      unlockCost: 0,
      ticketMultiplier: Number(loc.ticketMultiplier) || 1.6,
      reputationReq: 0,
      bg: loc.bg || 'assets/images/bg_rooftop.jpg',
      perk: loc.perk || 'Custom venue tailored to your studio empire!'
    });
  });

  // 3. Custom Shows & Live Event Formats
  (cc.shows || []).forEach((sh) => {
    SHOW_FORMATS.push({
      id: sh.id,
      isCustom: true,
      name: sh.name,
      badge: sh.badge || '✨ Custom Show',
      quizTopic: sh.quizTopic || 'casting_tv',
      cost: Number(sh.cost) || 450,
      basePayout: Number(sh.basePayout) || 1450,
      repGain: 7,
      desc: sh.desc || 'Your original custom show format!'
    });
    EVENT_TEMPLATES.push({
      id: sh.id,
      isCustom: true,
      name: sh.name,
      budgetOptions: [
        { label: `Indie Tapings ($${Math.round((sh.cost || 450) * 0.7)})`, cost: Math.round((sh.cost || 450) * 0.7), qualityBonus: 4 },
        { label: `Signature Broadcast ($${sh.cost || 450})`, cost: Number(sh.cost) || 450, qualityBonus: 18 },
        { label: `VIP Gala Edition ($${Math.round((sh.cost || 450) * 1.7)})`, cost: Math.round((sh.cost || 450) * 1.7), qualityBonus: 30 }
      ],
      baseTicket: 55,
      crisis: {
        title: `Live Audience Twist During "${sh.name}"!`,
        choices: [
          { label: 'Lean into the energy live on camera and spotlight your headliner!', bonus: 18, cost: 0, lessonId: 'event-experience', outcome: 'Electric viral moment—viewers clip the scene nonstop!' },
          { label: 'Upgrade stage lighting & bring VIP champagne out on cue', bonus: 15, cost: 180, lessonId: 'event-contingency', outcome: 'Pure luxury polish keeps everyone glued to the stage!' }
        ]
      }
    });
  });

  // 4. Custom Stage Sets / Staging Directions
  (cc.stageSets || []).forEach((st) => {
    STAGING_DIRECTIONS.push({
      id: st.id,
      isCustom: true,
      name: st.name,
      cost: Number(st.cost) || 950,
      visualBonus: Number(st.visualBonus) || 20,
      chemistryBonus: Number(st.chemistryBonus) || 10,
      desc: st.desc || 'Custom handcrafted stage set designed in Creator Studio.'
    });
  });

  // 5. Custom Roles -> Also generates live playable Casting Briefs!
  (cc.roles || []).forEach((role) => {
    const focus = role.primaryStat || 'stagePresence';
    const weights = {
      vocals: focus === 'vocals' ? 0.5 : 0.15,
      acting: focus === 'acting' ? 0.5 : 0.15,
      stagePresence: focus === 'stagePresence' ? 0.5 : 0.2,
      dance: focus === 'dance' ? 0.5 : 0.15,
      reliability: 0.15
    };
    CASTING_BRIEFS.push({
      id: role.briefId || `brief_${role.id}`,
      isCustom: true,
      title: `${role.name} — Featured Spotlight Booking`,
      client: role.client || `${state.studioName} Originals`,
      type: `✨ Custom Role (${role.name})`,
      payout: Number(role.payout) || 1350,
      repReward: 9,
      rolesNeeded: Number(role.rolesNeeded) || 1,
      weights,
      minScore: 72,
      desc: role.desc || `High-profile booking tailored for a standout ${role.name}.`
    });
  });

  // 6. Custom Sports / Esports Disciplines
  (cc.disciplines || []).forEach((disc) => {
    CLUB_DISCIPLINES.push({
      id: disc.id,
      isCustom: true,
      name: `${disc.name} — Pro Club`,
      category: disc.category || 'Custom League',
      icon: disc.icon || '⚡',
      quizTopic: disc.quizTopic || 'rts',
      foundCost: Number(disc.foundCost) || 800,
      entryFee: 240,
      prizeBase: 1550,
      referenceTag: `✨ Custom League (${disc.category || 'User Created'})`,
      rivals: [`${disc.name} Syndicate`, `Apex ${disc.name} Pro`, `Grand Champions`],
      skills: (disc.skills || ['Strategy', 'Mechanics', 'Teamwork', 'Clutch IQ']).slice(0, 4).map((label, idx) => ({
        id: `cskill_${idx}`,
        label: label || `Skill ${idx + 1}`,
        desc: `Core ${disc.name} discipline trained by your staff.`
      }))
    });
  });
}

// =========================================================================
// CREATION ACTIONS
// =========================================================================
export function createCustomCharacter(state, payload) {
  const name = (payload.name || '').trim();
  if (!name) return { error: 'Enter a name for your new character!' };
  const spec = getSpecializationDef(payload.specialization);

  // Enforce fair 415-point budget (45–96 per stat) while rewarding sharp specialization!
  const rawStats = {
    vocals: Number(payload.vocals) || spec.stats.vocals,
    acting: Number(payload.acting) || spec.stats.acting,
    stagePresence: Number(payload.stagePresence) || spec.stats.stagePresence,
    dance: Number(payload.dance) || spec.stats.dance,
    reliability: Number(payload.reliability) || spec.stats.reliability
  };
  const sumRaw = Object.values(rawStats).reduce((a, b) => a + Math.max(CUSTOM_STAT_MIN, Math.min(CUSTOM_STAT_MAX, Math.round(b))), 0);
  if (sumRaw > CUSTOM_STAT_BUDGET) {
    return {
      error: `Fair Talent Budget exceeded (${sumRaw} / ${CUSTOM_STAT_BUDGET} pts). Lower secondary stats or click "⚖️ Auto-Balance" to keep your specialist fair!`
    };
  }
  const { stats } = balanceCustomStats(rawStats, CUSTOM_STAT_BUDGET);

  const id = slugId('char', name);
  const raw = {
    id,
    name,
    age: Number(payload.age) || 26,
    gender: payload.gender || 'female',
    origin: (payload.origin || 'Neo-Velvet City').trim(),
    continent: payload.continent || 'Custom World',
    specialization: spec.id,
    role: (payload.role || spec.roleHint).trim(),
    tagline: (payload.tagline || '').trim(),
    openingQuote: (payload.openingQuote || '').trim(),
    powerDynamic: payload.powerDynamic || DYNAMIC_PRESETS[0].id,
    voicePreset: payload.voicePreset || 'elena',
    portrait: payload.portrait || generateStudioPortrait(name, payload.role || spec.roleHint, payload.accentA, payload.accentB),
    startSigned: payload.startSigned !== false,
    fee: Number(payload.fee) || (spec.id === 'velvet_muse' ? 350 : 480),
    traits: (payload.traits || 'Magnetic, Bold, Unforgettable')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 4),
    stats
  };
  state.customContent.characters.push(raw);
  hydrateCustomContent(state);
  logEvent(
    state,
    'milestone',
    `✨ Created custom specialist ${name} (${spec.icon} ${spec.label} · ${spec.perkLabel}) with zero signing retainer!`
  );
  saveState(state);
  return { raw, spec };
}

export function createCustomLocation(state, payload) {
  const name = (payload.name || '').trim();
  if (!name) return { error: 'Enter a name for your new location/venue!' };
  const loc = {
    id: slugId('loc', name),
    name,
    subtitle: (payload.subtitle || 'Bespoke custom entertainment destination').trim(),
    capacity: Math.max(40, Math.min(5000, Number(payload.capacity) || 240)),
    weeklyOverhead: Math.max(200, Number(payload.weeklyOverhead) || 700),
    ticketMultiplier: Math.max(1.0, Math.min(3.5, Number(payload.ticketMultiplier) || 1.75)),
    bg: payload.bg || 'assets/images/bg_rooftop.jpg',
    perk: (payload.perk || 'Custom venue backdrop, lighting, and prestige!').trim()
  };
  state.customContent.locations.push(loc);
  hydrateCustomContent(state);
  if (payload.activateNow) {
    const idx = VENUE_TIERS.findIndex((v) => v.id === loc.id);
    if (idx >= 0) state.venueTierIndex = idx;
  }
  logEvent(state, 'milestone', `🏛️ Built custom location "${loc.name}" (${loc.capacity} seats)!`);
  saveState(state);
  return { loc };
}

export function activateVenueById(state, venueId) {
  const idx = VENUE_TIERS.findIndex((v) => v.id === venueId);
  if (idx < 0) return { error: 'Venue not found.' };
  state.venueTierIndex = idx;
  saveState(state);
  return { venue: VENUE_TIERS[idx] };
}

export function createCustomShow(state, payload) {
  const name = (payload.name || '').trim();
  if (!name) return { error: 'Enter a title for your new show!' };
  const sh = {
    id: slugId('show', name),
    name,
    badge: (payload.badge || '✨ Original Show').trim(),
    quizTopic: payload.quizTopic || 'casting_tv',
    cost: Math.max(150, Number(payload.cost) || 480),
    basePayout: Math.max(500, Number(payload.basePayout) || 1550),
    desc: (payload.desc || 'Custom original production created in Creator Studio.').trim()
  };
  state.customContent.shows.push(sh);
  hydrateCustomContent(state);
  logEvent(state, 'milestone', `🎬 Created custom show format "${sh.name}" (playable in Casting & After-Dark + Live Events)!`);
  saveState(state);
  return { sh };
}

export function createCustomStageSet(state, payload) {
  const name = (payload.name || '').trim();
  if (!name) return { error: 'Enter a name for your new stage set!' };
  const st = {
    id: slugId('stage', name),
    name,
    cost: Math.max(200, Number(payload.cost) || 950),
    visualBonus: Math.max(5, Math.min(40, Number(payload.visualBonus) || 22)),
    chemistryBonus: Math.max(2, Math.min(25, Number(payload.chemistryBonus) || 10)),
    desc: (payload.desc || 'Bespoke stage set ready for musicals and headline premieres!').trim()
  };
  state.customContent.stageSets.push(st);
  hydrateCustomContent(state);
  logEvent(state, 'milestone', `🎭 Built custom stage set "${st.name}" (+${st.visualBonus} Visuals, +${st.chemistryBonus} Chemistry)!`);
  saveState(state);
  return { st };
}

export function createCustomRole(state, payload) {
  const name = (payload.name || '').trim();
  if (!name) return { error: 'Enter a name for your new role/profession!' };
  const id = slugId('role', name);
  const briefId = `brief_${id}`;
  const role = {
    id,
    briefId,
    name,
    primaryStat: payload.primaryStat || 'stagePresence',
    payout: Math.max(400, Number(payload.payout) || 1350),
    rolesNeeded: Number(payload.rolesNeeded) === 2 ? 2 : 1,
    client: (payload.client || 'Velvet Originals Casting').trim(),
    desc: (payload.desc || `Auditioning for a magnetic ${name}.`).trim()
  };
  state.customContent.roles.push(role);
  hydrateCustomContent(state);
  // Immediately feature the new role's casting brief in this week's Casting Agency!
  if (!state.weeklyBriefs.includes(briefId)) {
    state.weeklyBriefs.unshift(briefId);
  }
  logEvent(state, 'milestone', `💼 Added custom role "${role.name}" + live Casting Agency brief ($${role.payout})!`);
  saveState(state);
  return { role };
}

export function createCustomDiscipline(state, payload) {
  const name = (payload.name || '').trim();
  if (!name) return { error: 'Enter a name for your custom sport or esports league!' };
  const disc = {
    id: slugId('club', name),
    name,
    icon: (payload.icon || '⚡').trim().slice(0, 4),
    category: (payload.category || 'Custom Esports / Sport').trim(),
    quizTopic: payload.quizTopic || 'rts',
    foundCost: Math.max(300, Number(payload.foundCost) || 800),
    skills: [
      (payload.skill1 || 'Core Mechanics').trim(),
      (payload.skill2 || 'Strategy & Reads').trim(),
      (payload.skill3 || 'Team Synergy').trim(),
      (payload.skill4 || 'Clutch Composure').trim()
    ]
  };
  state.customContent.disciplines.push(disc);
  hydrateCustomContent(state);
  logEvent(state, 'milestone', `${disc.icon} Added custom league "${disc.name}" to Sports & Esports Clubs!`);
  saveState(state);
  return { disc };
}

export function deleteCustomItem(state, category, id) {
  const list = state.customContent?.[category];
  if (!Array.isArray(list)) return { error: 'Category not found.' };
  state.customContent[category] = list.filter((item) => item.id !== id);
  if (category === 'locations' && state.venueTierIndex >= BASE_COUNTS.venues) {
    state.venueTierIndex = 0;
  }
  if (category === 'characters') {
    delete state.roster?.[id];
    delete state.coop?.p2Bonds?.[id];
    delete state.empire?.mygm?.alignments?.[id];
    if (state.empire?.mygm?.ownedTitles) {
      Object.keys(state.empire.mygm.ownedTitles).forEach((tid) => {
        if (state.empire.mygm.ownedTitles[tid] === id) state.empire.mygm.ownedTitles[tid] = null;
      });
    }
    if (state.empire?.mygm?.rivalries) {
      Object.keys(state.empire.mygm.rivalries).forEach((rk) => {
        if (rk.split('|').includes(id)) delete state.empire.mygm.rivalries[rk];
      });
    }
    if (Array.isArray(state.bands?.supergroupLineup)) {
      state.bands.supergroupLineup = state.bands.supergroupLineup.map((m, idx) =>
        m === id ? ['elena', 'damien', 'sora', 'leo'][idx % 4] : m
      );
    }
  }
  if (category === 'roles' && Array.isArray(state.weeklyBriefs)) {
    state.weeklyBriefs = state.weeklyBriefs.filter((bid) => bid !== id);
  }
  hydrateCustomContent(state);
  saveState(state);
  return { ok: true };
}

export function exportWorldBlueprint(state) {
  return JSON.stringify(
    {
      format: 'velvet-spotlight-world-v1',
      studioName: state.studioName,
      exportedAt: new Date().toISOString(),
      customContent: state.customContent
    },
    null,
    2
  );
}

export function importWorldBlueprint(state, jsonText) {
  try {
    const parsed = JSON.parse(jsonText);
    const src = parsed.customContent || parsed;
    if (!src || typeof src !== 'object') return { error: 'Invalid blueprint JSON.' };
    const cats = ['characters', 'locations', 'shows', 'stageSets', 'roles', 'disciplines'];
    let importedCount = 0;
    cats.forEach((cat) => {
      if (Array.isArray(src[cat])) {
        const existingIds = new Set(state.customContent[cat].map((x) => x.id));
        src[cat].forEach((item) => {
          if (item && item.id && !existingIds.has(item.id)) {
            state.customContent[cat].push(item);
            importedCount += 1;
          }
        });
      }
    });
    hydrateCustomContent(state);
    saveState(state);
    return { importedCount };
  } catch {
    return { error: 'Could not parse JSON blueprint — check the pasted text.' };
  }
}
