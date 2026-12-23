// Velvet & Spotlight — 🏀🔥 NBA HANGTIME 3D LEGENDS ROSTER & CARD ART
// All 8 Iconic Basketball Legends with authentic NBA Hangtime 6-stat profiles, physical proportions,
// signature dunk/shot packages, iconic jersey palettes, and crisp illustrated SVG card portraits!

export const NBA_HANGTIME_LEGENDS = [
  {
    id: 'mj',
    name: 'Michael Jordan',
    shortName: 'JORDAN',
    nickname: 'His Airness',
    number: '23',
    era: '90s Bulls Dynasty',
    teamTag: 'CHI',
    heightLabel: '6\'6"',
    heightScale: 1.05,
    shoulderScale: 1.02,
    jerseyHex: '#ce1141',
    trimHex: '#ffffff',
    shortsHex: '#ce1141',
    shoeHex: '#111111',
    shoeAccentHex: '#ce1141',
    skinHex: '#8d5524',
    hairStyle: 'bald',
    hairHex: '#181412',
    facialHair: 'clean',
    goggles: false,
    headbandHex: null,
    sleeveHex: '#18181b',
    legSleeveHex: '#ce1141',
    dunkStyle: 'airwalk',
    signatureMove: 'Free-Throw Line Cradle Slam',
    signatureDesc: 'Launches into orbit from way outside the paint with unmatched hangtime & clutch fadeaways!',
    stats: { spd: 10, three: 8, dunk: 10, pass: 8, blk: 8, stl: 10 },
    dunkRangeBonus: 1.85,
    shovePower: 1.08,
    threeRangeBonus: 0.5,
    stealBonus: 1.18,
    blockBonus: 1.06,
    clutchBonus: 0.14
  },
  {
    id: 'lebron',
    name: 'LeBron James',
    shortName: 'LEBRON',
    nickname: 'King James',
    number: '23',
    era: '4× Finals MVP King',
    teamTag: 'LAL',
    heightLabel: '6\'9"',
    heightScale: 1.11,
    shoulderScale: 1.15,
    jerseyHex: '#552583',
    trimHex: '#fdb927',
    shortsHex: '#552583',
    shoeHex: '#fdb927',
    shoeAccentHex: '#552583',
    skinHex: '#7d4a23',
    hairStyle: 'short_fade',
    hairHex: '#161311',
    facialHair: 'full_beard',
    goggles: false,
    headbandHex: '#fdb927',
    sleeveHex: '#ffffff',
    legSleeveHex: null,
    dunkStyle: 'tomahawk',
    signatureMove: 'Freight-Train Tomahawk & Chasedown Swat',
    signatureDesc: 'Bulldozes through contact for earth-shaking tomahawk jams & supersonic chasedown blocks!',
    stats: { spd: 9, three: 8, dunk: 10, pass: 10, blk: 9, stl: 8 },
    dunkRangeBonus: 1.45,
    shovePower: 1.24,
    threeRangeBonus: 0.65,
    stealBonus: 1.05,
    blockBonus: 1.22,
    clutchBonus: 0.10
  },
  {
    id: 'shaq',
    name: "Shaquille O'Neal",
    shortName: 'SHAQ',
    nickname: 'Shaq Diesel',
    number: '34',
    era: '00s Paint Colossus',
    teamTag: 'LAL',
    heightLabel: '7\'1"',
    heightScale: 1.22,
    shoulderScale: 1.32,
    jerseyHex: '#fdb927',
    trimHex: '#552583',
    shortsHex: '#fdb927',
    shoeHex: '#18181b',
    shoeAccentHex: '#fdb927',
    skinHex: '#6b3e1d',
    hairStyle: 'bald',
    hairHex: '#141110',
    facialHair: 'goatee',
    goggles: false,
    headbandHex: null,
    sleeveHex: null,
    legSleeveHex: null,
    dunkStyle: 'shatter',
    signatureMove: 'Backboard-Shattering Shaq Attack!',
    signatureDesc: 'Shatters the 3D tempered glass backboard on Turbo Dunks and sends defenders flying across the paint!',
    stats: { spd: 7, three: 2, dunk: 10, pass: 7, blk: 10, stl: 6 },
    dunkRangeBonus: 1.15,
    shovePower: 1.48,
    threeRangeBonus: -1.5,
    stealBonus: 0.90,
    blockBonus: 1.36,
    clutchBonus: 0.08,
    canShatterGlass: true
  },
  {
    id: 'kareem',
    name: 'Kareem Abdul-Jabbar',
    shortName: 'KAREEM',
    nickname: 'The Captain',
    number: '33',
    era: 'Showtime Skyhook',
    teamTag: 'LAL',
    heightLabel: '7\'2"',
    heightScale: 1.24,
    shoulderScale: 1.08,
    jerseyHex: '#fdb927',
    trimHex: '#552583',
    shortsHex: '#fdb927',
    shoeHex: '#ffffff',
    shoeAccentHex: '#552583',
    skinHex: '#7e4d28',
    hairStyle: 'bald',
    hairHex: '#181513',
    facialHair: 'goatee',
    goggles: true,
    headbandHex: null,
    sleeveHex: null,
    legSleeveHex: null,
    dunkStyle: 'skyhook',
    signatureMove: 'Unblockable Skyhook & Rim Fortress',
    signatureDesc: 'Towering 7\'2" legend wearing iconic goggles — launches unblockable high-arc Skyhooks & erases dunks!',
    stats: { spd: 7, three: 4, dunk: 9, pass: 8, blk: 10, stl: 7 },
    dunkRangeBonus: 1.05,
    shovePower: 1.18,
    threeRangeBonus: -0.8,
    stealBonus: 0.96,
    blockBonus: 1.40,
    clutchBonus: 0.10,
    skyhookArc: true
  },
  {
    id: 'magic',
    name: 'Magic Johnson',
    shortName: 'MAGIC',
    nickname: 'Showtime',
    number: '32',
    era: '80s Showtime Floor General',
    teamTag: 'LAL',
    heightLabel: '6\'9"',
    heightScale: 1.10,
    shoulderScale: 1.08,
    jerseyHex: '#552583',
    trimHex: '#fdb927',
    shortsHex: '#552583',
    shoeHex: '#ffffff',
    shoeAccentHex: '#fdb927',
    skinHex: '#89542c',
    hairStyle: 'short_fade',
    hairHex: '#161210',
    facialHair: 'mustache',
    goggles: false,
    headbandHex: null,
    sleeveHex: null,
    legSleeveHex: null,
    dunkStyle: 'showtime',
    signatureMove: 'No-Look Showtime Alley-Oop Laser',
    signatureDesc: 'Fires lightning full-court passes & effortless sky-high Alley-Oop lobs that ignite instant Team Fire!',
    stats: { spd: 9, three: 7, dunk: 8, pass: 10, blk: 7, stl: 9 },
    dunkRangeBonus: 1.0,
    shovePower: 1.10,
    threeRangeBonus: 0.3,
    stealBonus: 1.14,
    blockBonus: 1.0,
    clutchBonus: 0.12,
    oopPassBonus: 1.35
  },
  {
    id: 'kobe',
    name: 'Kobe Bryant',
    shortName: 'KOBE',
    nickname: 'Black Mamba',
    number: '24',
    era: 'Mamba Mentality',
    teamTag: 'LAL',
    heightLabel: '6\'6"',
    heightScale: 1.05,
    shoulderScale: 1.01,
    jerseyHex: '#fdb927',
    trimHex: '#552583',
    shortsHex: '#552583',
    shoeHex: '#1c1917',
    shoeAccentHex: '#a855f7',
    skinHex: '#945d31',
    hairStyle: 'bald',
    hairHex: '#151210',
    facialHair: 'goatee',
    goggles: false,
    headbandHex: null,
    sleeveHex: '#552583',
    legSleeveHex: null,
    dunkStyle: 'windmill360',
    signatureMove: 'Mamba Fadeaway & Reverse 360° Windmill',
    signatureDesc: 'Drains cold-blooded contested fadeaways & floats through 360° reverse windmills with ultimate clutch boost!',
    stats: { spd: 9, three: 9, dunk: 10, pass: 8, blk: 7, stl: 9 },
    dunkRangeBonus: 1.55,
    shovePower: 1.05,
    threeRangeBonus: 0.9,
    stealBonus: 1.15,
    blockBonus: 1.02,
    clutchBonus: 0.18
  },
  {
    id: 'curry',
    name: 'Stephen Curry',
    shortName: 'CURRY',
    nickname: 'Chef Curry',
    number: '30',
    era: 'Splash Dynasty',
    teamTag: 'GSW',
    heightLabel: '6\'2"',
    heightScale: 0.97,
    shoulderScale: 0.95,
    jerseyHex: '#1d428a',
    trimHex: '#ffc72c',
    shortsHex: '#1d428a',
    shoeHex: '#ffc72c',
    shoeAccentHex: '#1d428a',
    skinHex: '#c48d5d',
    hairStyle: 'short_fade',
    hairHex: '#251a14',
    facialHair: 'trimmed_beard',
    goggles: false,
    headbandHex: null,
    sleeveHex: '#1d428a',
    legSleeveHex: null,
    dunkStyle: 'floater',
    signatureMove: 'Half-Court Logo 3-Pointer Rainbow',
    signatureDesc: 'Lights up the arena from 35 feet out with a huge Green Shot Window & blazing sky-high rainbow threes!',
    stats: { spd: 10, three: 10, dunk: 6, pass: 9, blk: 5, stl: 9 },
    dunkRangeBonus: 0.45,
    shovePower: 0.90,
    threeRangeBonus: 3.4,
    stealBonus: 1.16,
    blockBonus: 0.86,
    clutchBonus: 0.14,
    greenWindowBonus: 0.10
  },
  {
    id: 'pippen',
    name: 'Scottie Pippen',
    shortName: 'PIPPEN',
    nickname: 'Pip · No Tippin\'',
    number: '33',
    era: '90s Bulls Lockdown',
    teamTag: 'CHI',
    heightLabel: '6\'8"',
    heightScale: 1.09,
    shoulderScale: 1.06,
    jerseyHex: '#18181b',
    trimHex: '#ce1141',
    shortsHex: '#18181b',
    shoeHex: '#ffffff',
    shoeAccentHex: '#ce1141',
    skinHex: '#70411e',
    hairStyle: 'flattop',
    hairHex: '#151211',
    facialHair: 'clean',
    goggles: false,
    headbandHex: null,
    sleeveHex: '#ce1141',
    legSleeveHex: null,
    dunkStyle: 'poster',
    signatureMove: 'Clamp Lockdown Steal & Glide Posterizer',
    signatureDesc: 'Snatches passes out of thin air with elite wingspan defense and glides effortlessly into poster jams!',
    stats: { spd: 9, three: 7, dunk: 9, pass: 9, blk: 9, stl: 10 },
    dunkRangeBonus: 1.35,
    shovePower: 1.14,
    threeRangeBonus: 0.4,
    stealBonus: 1.28,
    blockBonus: 1.18,
    clutchBonus: 0.10
  }
];

export function getNbaLegendById(id = 'mj') {
  return NBA_HANGTIME_LEGENDS.find((l) => l.id === id) || NBA_HANGTIME_LEGENDS[0];
}

export function pickRandomNbaLegend(excludeIds = []) {
  const ex = new Set(excludeIds);
  const pool = NBA_HANGTIME_LEGENDS.filter((l) => !ex.has(l.id));
  const src = pool.length ? pool : NBA_HANGTIME_LEGENDS;
  return src[Math.floor(Math.random() * src.length)];
}

/**
 * Generates an ultra-crisp, dynamic collector-card SVG portrait for every NBA Legend!
 * Zero external image dependencies — instant load on PC, Phone & Xbox!
 */
export function renderNbaLegendPortraitSvg(legend, size = 76) {
  const l = typeof legend === 'string' ? getNbaLegendById(legend) : (legend || NBA_HANGTIME_LEGENDS[0]);
  const bg1 = l.jerseyHex;
  const bg2 = '#0f0a1f';
  const trim = l.trimHex;
  const skin = l.skinHex;
  const hair = l.hairHex;

  const hairMarkup =
    l.hairStyle === 'flattop'
      ? `<rect x="27" y="13" width="26" height="12" rx="3" fill="${hair}" />`
      : l.hairStyle === 'short_fade'
      ? `<path d="M27 29 C27 16 53 16 53 29 C50 22 30 22 27 29 Z" fill="${hair}" />`
      : `<ellipse cx="40" cy="21" rx="7" ry="2.6" fill="rgba(255,255,255,0.22)" />`;

  const headbandMarkup = l.headbandHex
    ? `<rect x="25.5" y="21" width="29" height="5.2" rx="2.5" fill="${l.headbandHex}" stroke="#ffffff" stroke-width="0.7" />`
    : '';

  const gogglesMarkup = l.goggles
    ? `<g>
        <rect x="26" y="29" width="28" height="3" rx="1.5" fill="#e2e8f0" opacity="0.85" />
        <rect x="28.5" y="27.5" width="10" height="7" rx="3" fill="rgba(186,230,253,0.45)" stroke="#f8fafc" stroke-width="1.5" />
        <rect x="41.5" y="27.5" width="10" height="7" rx="3" fill="rgba(186,230,253,0.45)" stroke="#f8fafc" stroke-width="1.5" />
       </g>`
    : '';

  const facialMarkup =
    l.facialHair === 'full_beard'
      ? `<path d="M28 38 C28 49 52 49 52 38 L50 43 C45 48 35 48 30 43 Z" fill="${hair}" />`
      : l.facialHair === 'trimmed_beard'
      ? `<path d="M30 40 C32 47 48 47 50 40 L48 43 C44 46 36 46 32 43 Z" fill="${hair}" opacity="0.82" />`
      : l.facialHair === 'goatee'
      ? `<path d="M35 41 Q40 48 45 41 Q40 44 35 41 Z" fill="${hair}" />`
      : l.facialHair === 'mustache'
      ? `<path d="M34 38.5 Q40 36.5 46 38.5" stroke="${hair}" stroke-width="2.1" stroke-linecap="round" fill="none" />`
      : '';

  return `
    <svg width="${size}" height="${size}" viewBox="0 0 80 80" style="border-radius:14px;display:block;flex-shrink:0;box-shadow:0 4px 14px rgba(0,0,0,0.45);" aria-label="${l.name}">
      <defs>
        <linearGradient id="bg_${l.id}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bg1}" />
          <stop offset="100%" stop-color="${bg2}" />
        </linearGradient>
        <radialGradient id="spot_${l.id}" cx="50%" cy="22%" r="65%">
          <stop offset="0%" stop-color="${trim}" stop-opacity="0.38" />
          <stop offset="100%" stop-color="#000000" stop-opacity="0" />
        </radialGradient>
      </defs>
      <rect width="80" height="80" rx="14" fill="url(#bg_${l.id})" />
      <rect width="80" height="80" rx="14" fill="url(#spot_${l.id})" />
      <!-- Arena spotlight beams -->
      <polygon points="10,0 26,0 44,80 22,80" fill="rgba(255,255,255,0.08)" />
      <polygon points="58,0 74,0 56,80 38,80" fill="rgba(255,255,255,0.06)" />
      <!-- Jersey & Shoulders -->
      <path d="M12 80 C14 58 24 51 40 51 C56 51 66 58 68 80 Z" fill="${l.jerseyHex}" stroke="${trim}" stroke-width="2.2" />
      <path d="M29 52 Q40 62 51 52" fill="none" stroke="${trim}" stroke-width="2.6" />
      <!-- Neck -->
      <rect x="34" y="42" width="12" height="12" rx="4" fill="${skin}" />
      <!-- Head -->
      <ellipse cx="40" cy="32" rx="13.5" ry="15.5" fill="${skin}" />
      ${hairMarkup}
      ${headbandMarkup}
      <!-- Eyes & Confident Expression -->
      <circle cx="34.5" cy="31" r="1.7" fill="#111111" />
      <circle cx="45.5" cy="31" r="1.7" fill="#111111" />
      <path d="M35 39.5 Q40 42.5 45 39.5" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="0.85" />
      ${facialMarkup}
      ${gogglesMarkup}
      <!-- Iconic Jersey Number -->
      <text x="40" y="73" text-anchor="middle" font-family="'Plus Jakarta Sans',system-ui,sans-serif" font-weight="900" font-size="16" fill="${trim}" stroke="rgba(0,0,0,0.65)" stroke-width="1">#${l.number}</text>
      <!-- Corner Team Tag -->
      <rect x="5" y="5" width="25" height="12" rx="4" fill="rgba(0,0,0,0.62)" />
      <text x="17.5" y="13.5" text-anchor="middle" font-family="'Plus Jakarta Sans',system-ui,sans-serif" font-weight="900" font-size="7.5" fill="${trim}">${l.teamTag}</text>
    </svg>
  `;
}
