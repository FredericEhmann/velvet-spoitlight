// Velvet & Spotlight — 🏎️🛹 60FPS 3D SPLIT-SCREEN ARCADE ENGINE!
//   1. 🏎️🌈 Fetzer Kart 3D Split-Screen 2v2 (Top=P1, Bottom=P2! True Perspective 3D Track, Drift Mini-Turbos, Items & All 4 Racers Live!)
//   2. 🛹🔥 Tony Hawk's Pro Velvet 3 — 3D Split-Screen 2v2 Combo Park (Ollies, Flips, Grabs, Grinds, Reverts, Manuals & THPS3 Special Moves!)

import { audio } from '../engine/audio.js';
import { gamepad } from '../engine/gamepad.js';
import { getDeviceProfile } from '../engine/deviceProfile.js';
import { mapClientToLocalZone } from '../engine/screenOrientation.js';
import {
  bindMgQolToolbar,
  drawCanvasOverlayMessage,
  getAssistSpeedMult,
  getMinigameAssists,
  renderMgQolToolbarHtml
} from '../engine/minigameAssists.js';
import { getEvilRivalDuo } from '../data/evilAlterEgos.js';
import { getArenaAiProfile } from '../engine/teamArenaMmr.js';
import { announceCoachTip, announceTacticalCallout } from '../engine/allyHypeAnnouncer.js';
import { getActiveP2SeatBadge, getSeat2LiveControl, onRemoteP2Button } from '../engine/arenaSeatInput.js';
import { getXboxSplitscreenPref, isXboxSplitscreenActive } from '../engine/xboxSplitscreen.js';
import { burstGoldConfetti, screenAuraFlash, screenPunch } from './juice.js';
import { gradeFromScore } from './minigames.js';
import { drawCuteFace, drawCuteHeart, drawKawaiiAccessory, drawKawaiiCloud, drawOutlinedCallout, drawSparkleStar } from './kawaiiArcadeArt.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

let active3dCleanup = null;
export function cleanupKartAndSkate3d() {
  gamepad.setMinigameHandler(null);
  if (typeof active3dCleanup === 'function') {
    try { active3dCleanup(); } catch {}
    active3dCleanup = null;
  }
}

function vaultNavRibbon(activeId, charId) {
  const tabs = [
    ['fetzer_kart', '🏎️ 3D Kart 2v2'],
    ['fetzer_skate', '🛹 3D THPS3 2v2'],
    ['fetzer_hangtime', '⚡ Speedball 2'],
    ['fetzer_ambush', '🚀 Ambush 2v2'],
    ['fetzer_memes', '📱 Memes 2v2'],
    ['fetzer_vampire', '🦇 Survivors 2v2'],
    ['fetzer_cards_party', '🏛️ Cards & Party'],
    ['fetzer_family_home', '🏠 Family Home']
  ];
  return `
    <div class="row" style="gap:5px;flex-wrap:wrap;margin-bottom:5px;">
      ${tabs
        .map(
          ([id, lbl]) =>
            `<button type="button" class="btn ${id === activeId ? 'btn-gold' : 'btn-ghost'} btn-xs" data-play-arcade="${id}:${esc(charId || 'graxdre')}" data-force-live-mg="1" style="padding:3px 8px;font-size:0.7rem;">${lbl}</button>`
        )
        .join('')}
    </div>`;
}

// =========================================================================
// 1. 🏎️🌈 FETZER KART 64 — AUTHENTIC MARIO KART 64 3D SPLIT-SCREEN 2v2!
//    Royal Raceway / Mario Raceway 3D Track · Lakitu 3-2-1-GO & Lap Banners
//    · MK64 Hop-Slide Counter-Steer ("E → E → BOOST!") · Classic 8-Item Roster
//    · Orbiting Triple Green Shells · Blue Shell Warning & Blast · Slipstream!
// =========================================================================
export function mountFetzerKart2v2(container, opts = {}) {
  const { charDef, coop = false, p1Name = 'Freder', p2Name = 'GraxDRE', skillCalibration = null, onComplete } = opts;
  cleanupKartAndSkate3d();

  const first = (charDef?.name || 'GraxDRE').split(' ')[0];
  const partnerLabel = p2Name && p2Name !== p1Name ? p2Name : first;
  const [evil1, evil2] =
    Array.isArray(opts?.arenaMatch?.rivals) && opts.arenaMatch.rivals.length >= 2
      ? opts.arenaMatch.rivals
      : getEvilRivalDuo('fetzer_kart', charDef?.id);
  const aiProf = getArenaAiProfile(opts?.enemyMmr || skillCalibration?.enemyMmr || skillCalibration?.mmr || opts?.arenaMatch?.mmr || 1000);
  const devProf = getDeviceProfile();
  const isPhone =
    devProf.id === 'phone' ||
    devProf.id === 'tablet' ||
    document.body.classList.contains('device-phone') ||
    document.body.classList.contains('device-tablet');

  const W = 880;
  const SPLIT_H = 228;
  const DIV_H = 4;
  const BAR_H = 24;
  const FULL_VIEW_H = SPLIT_H * 2 + DIV_H;
  const H = FULL_VIEW_H + BAR_H;

  // =========================================================================
  // 4 EPIC 2× DOUBLE-LENGTH MARIO KART 64 TRACKS (640 SEGMENTS = 7,680 UNITS!)
  // Each lap is ~23–27s -> 3 thrilling laps (~70–85s) of authentic MK64 racing!
  // =========================================================================
  const NUM_SEGS = 640;
  const SEG_LEN = 12;
  const TRACK_LEN = NUM_SEGS * SEG_LEN;
  const TOTAL_LAPS = 3;
  const TEAM_LAPS_TARGET = TOTAL_LAPS * 2;

  function buildClosedMiniMap(trackSegs) {
    const raw = [];
    let totalCurv = 0;
    for (let i = 0; i < NUM_SEGS; i++) totalCurv += trackSegs[i].curve;
    const curvScale = (Math.PI * 2) / Math.max(1, Math.abs(totalCurv)) * (totalCurv >= 0 ? 1 : -1);
    let ang = -Math.PI * 0.5;
    let px = 0;
    let py = 0;
    for (let i = 0; i < NUM_SEGS; i++) {
      raw.push({ x: px, y: py });
      ang += trackSegs[i].curve * curvScale;
      px += Math.cos(ang);
      py += Math.sin(ang);
    }
    const errX = px;
    const errY = py;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    const closed = raw.map((p, i) => {
      const t = i / NUM_SEGS;
      const cx = p.x - errX * t;
      const cy = p.y - errY * t;
      if (cx < minX) minX = cx;
      if (cx > maxX) maxX = cx;
      if (cy < minY) minY = cy;
      if (cy > maxY) maxY = cy;
      return { x: cx, y: cy };
    });
    const spanX = Math.max(1, maxX - minX);
    const spanY = Math.max(1, maxY - minY);
    return closed.map((p) => ({
      x: (p.x - minX) / spanX,
      y: (p.y - minY) / spanY
    }));
  }

  function miniMapToSvgPath(pts) {
    const out = [];
    for (let i = 0; i < pts.length; i += 6) {
      const sx = (10 + pts[i].x * 80).toFixed(1);
      const sy = (8 + pts[i].y * 46).toFixed(1);
      out.push(`${i === 0 ? 'M' : 'L'}${sx},${sy}`);
    }
    out.push('Z');
    return out.join(' ');
  }

  function makeBoxRows(rowSegs) {
    const out = [];
    rowSegs.forEach((segIdx, rowIdx) => {
      [-0.68, -0.23, 0.23, 0.68].forEach((lx, colIdx) => {
        out.push({
          segIdx,
          z: segIdx * SEG_LEN + 5,
          x: lx,
          respawnT: 0,
          phase: rowIdx * 1.3 + colIdx * 0.85
        });
      });
    });
    return out;
  }

  function makeCoinArcs(groups) {
    const out = [];
    groups.forEach(([startSeg, count, baseX, sweep]) => {
      for (let k = 0; k < count; k++) {
        const segIdx = (startSeg + k * 3) % NUM_SEGS;
        out.push({
          z: segIdx * SEG_LEN + 4,
          x: Math.max(-0.76, Math.min(0.76, baseX + Math.sin(k * 0.85) * sweep)),
          respawnT: 0
        });
      }
    });
    return out;
  }

  const KART_TRACKS = [
    {
      id: 'meadow',
      icon: '🍄',
      name: 'Velvet Meadow Raceway',
      shortName: 'Velvet Meadow',
      cupTag: 'SUNNY GRAND PRIX',
      gantryText: '🍄 VELVET MEADOW RACEWAY',
      stars: '★★☆☆',
      accent: '#facc15',
      cardBg: 'linear-gradient(155deg, rgba(22,101,52,0.92), rgba(20,56,118,0.94))',
      badgeLine: 'Rolling Hills · Stone Arches · Wide Boosts',
      desc: 'Classic sunny Mario Kart 64 circuit with sweeping S-curves, stone viaduct arches, flower meadows & wide turbo strips!',
      noGround: false,
      groundCols: ['#37b24d', '#2b9348'],
      curbCols: ['#e52521', '#ffffff'],
      roadCols: ['#5c6573', '#505968'],
      centerStripe: 'rgba(255, 232, 138, 0.78)',
      offRoadCol: '#4ade80',
      postCols: ['#ffffff', '#e52521'],
      build() {
        const s = [];
        for (let i = 0; i < NUM_SEGS; i++) {
          let curve = 0;
          let hill = 0;
          // Sweeping Royal Raceway + Mario Raceway 640-seg Grand Prix loop!
          if (i >= 32 && i < 104) curve = 2.6;
          else if (i >= 118 && i < 168) curve = -2.35;
          else if (i >= 174 && i < 228) curve = 2.65;
          else if (i >= 278 && i < 368) curve = 3.0;
          else if (i >= 384 && i < 424) curve = -2.45;
          else if (i >= 430 && i < 466) curve = 2.2;
          else if (i >= 532 && i < 614) curve = 2.75;

          // Lush rolling hills & sweeping meadow valleys
          if (i >= 40 && i < 112) hill = Math.sin(((i - 40) / 72) * Math.PI) * 1.45;
          else if (i >= 146 && i < 224) hill = -Math.sin(((i - 146) / 78) * Math.PI) * 1.2;
          else if (i >= 282 && i < 364) hill = Math.sin(((i - 282) / 82) * Math.PI) * 1.5;
          else if (i >= 468 && i < 530) hill = -Math.sin(((i - 468) / 62) * Math.PI) * 1.35;
          else if (i >= 546 && i < 612) hill = Math.sin(((i - 546) / 66) * Math.PI) * 1.25;

          const absC = Math.abs(curve);
          const isWideBoost =
            (i >= 242 && i <= 245) ||
            (i >= 368 && i <= 371) ||
            (i >= 486 && i <= 489) ||
            (i >= 618 && i <= 621);
          const isStdBoost = i === 74 || i === 196 || i === 326 || i === 564;
          const arch = i === 138 || i === 292 || i === 476 ? 'stone' : null;
          s.push({
            curve,
            hill,
            zone: 'normal',
            arch,
            boost: isWideBoost || isStdBoost,
            boostWide: isWideBoost,
            ramp: i === 112 || i === 266 || i === 446 || i === 518,
            railing: absC >= 2.0,
            chevronDir: absC >= 2.25 && i % 6 === 0 ? Math.sign(curve) : 0,
            grandstand: i >= 624 || i <= 18,
            prop:
              i >= 624 || i <= 18
                ? (i % 4 === 0 ? 'banner' : null)
                : i % 5 === 0
                  ? (i % 15 === 0 ? 'flower' : i % 10 === 0 ? 'bush' : 'pine')
                  : null
          });
        }
        return {
          segs: s,
          itemBoxes: makeBoxRows([46, 114, 184, 252, 318, 386, 452, 514, 578]),
          trackCoins: makeCoinArcs([
            [20, 4, 0.0, 0.25], [80, 4, -0.35, 0.25], [148, 4, 0.3, 0.3],
            [236, 5, 0.0, 0.2], [312, 4, -0.4, 0.2], [396, 4, 0.35, 0.25],
            [474, 5, 0.0, 0.3], [552, 4, -0.3, 0.25], [608, 4, 0.0, 0.2]
          ]),
          hazards: []
        };
      }
    },
    {
      id: 'beach',
      icon: '🏝️',
      name: 'Koopa Iloilo Beach',
      shortName: 'Koopa Beach',
      cupTag: 'TROPICAL SHORELINE',
      gantryText: '🏝️ KOOPA ILOILO BEACH',
      stars: '★★★☆',
      accent: '#22d3ee',
      cardBg: 'linear-gradient(155deg, rgba(14,116,144,0.92), rgba(180,83,9,0.88))',
      badgeLine: 'Ocean Waves · Splash Zones · Crabs',
      desc: 'Sun-drenched golden sand & turquoise lagoon splash zones! Hop over scuttling beach crabs & launch off boardwalk jump ramps!',
      noGround: false,
      groundCols: ['#f4c97a', '#eab663'],
      curbCols: ['#fb7185', '#fffbeb'],
      roadCols: ['#d8c59e', '#cbb489'],
      centerStripe: 'rgba(255, 251, 235, 0.82)',
      offRoadCol: '#fde68a',
      postCols: ['#fef3c7', '#fb7185'],
      build() {
        const s = [];
        for (let i = 0; i < NUM_SEGS; i++) {
          let curve = 0;
          let hill = 0;
          // Wide sweeping coastal bays + Koopa peninsula chicane + lagoon sprint!
          if (i >= 36 && i < 112) curve = 2.15;
          else if (i >= 122 && i < 182) curve = -1.95;
          else if (i >= 196 && i < 254) curve = 2.95;
          else if (i >= 348 && i < 428) curve = 3.25;
          else if (i >= 442 && i < 490) curve = -2.25;
          else if (i >= 496 && i < 534) curve = 2.1;
          else if (i >= 546 && i < 618) curve = 2.55;

          // Undulating coastal sand dunes & cliffside cove rise
          if (i >= 44 && i < 96) hill = Math.sin(((i - 44) / 52) * Math.PI) * 0.95;
          else if (i >= 198 && i < 258) hill = Math.sin(((i - 198) / 60) * Math.PI) * 1.4;
          else if (i >= 274 && i < 318) hill = Math.sin(((i - 274) / 44) * Math.PI) * 1.1;
          else if (i >= 354 && i < 422) hill = -Math.sin(((i - 354) / 68) * Math.PI) * 1.05;
          else if (i >= 554 && i < 614) hill = Math.sin(((i - 554) / 60) * Math.PI) * 1.05;

          const inWater = (i >= 118 && i <= 184) || (i >= 446 && i <= 508);
          const absC = Math.abs(curve);
          const isBoost = i === 82 || i === 238 || i === 314 || i === 316 || i === 492 || i === 622 || i === 624;
          s.push({
            curve,
            hill,
            zone: inWater ? 'water' : 'normal',
            arch: null,
            boost: isBoost,
            boostWide: i === 314 || i === 316 || i === 622 || i === 624,
            ramp: i === 142 || i === 174 || i === 286 || i === 468 || i === 518,
            railing: absC >= 2.6 && !inWater,
            chevronDir: absC >= 2.2 && i % 6 === 0 ? Math.sign(curve) : 0,
            grandstand: i >= 624 || i <= 18,
            prop:
              i >= 624 || i <= 18
                ? (i % 4 === 0 ? 'tiki_flag' : null)
                : i % 5 === 0
                  ? (i % 15 === 0 ? 'umbrella' : 'palm')
                  : null
          });
        }
        // 12 Scuttling Red Beach Crabs across shoreline straights & splash lagoons!
        const crabSpecs = [
          [66, 0.0, 0.56, 2.0, 0.2], [132, -0.1, 0.62, 2.3, 1.4], [164, 0.1, 0.58, 2.1, 2.8],
          [224, 0.0, 0.52, 2.4, 0.9], [272, 0.0, 0.65, 2.2, 3.5], [304, -0.05, 0.6, 2.5, 1.9],
          [340, 0.05, 0.58, 2.0, 4.1], [392, 0.0, 0.54, 2.3, 0.5], [458, 0.0, 0.62, 2.4, 2.2],
          [486, -0.05, 0.58, 2.1, 4.9], [540, 0.05, 0.6, 2.2, 1.1], [596, 0.0, 0.55, 2.4, 3.3]
        ];
        const hazards = crabSpecs.map(([segIdx, baseX, range, speed, phase], idx) => ({
          id: `crab_${idx}`,
          kind: 'crab',
          segIdx,
          z: segIdx * SEG_LEN + 6,
          baseX,
          x: baseX,
          range,
          speed,
          phase,
          respawnT: 0
        }));
        return {
          segs: s,
          itemBoxes: makeBoxRows([44, 114, 190, 260, 328, 396, 462, 530, 592]),
          trackCoins: makeCoinArcs([
            [24, 4, 0.0, 0.3], [96, 4, -0.3, 0.3], [150, 4, 0.0, 0.35],
            [218, 4, 0.3, 0.25], [292, 5, 0.0, 0.3], [372, 4, -0.35, 0.25],
            [474, 5, 0.0, 0.35], [556, 4, 0.3, 0.25], [610, 4, 0.0, 0.2]
          ]),
          hazards
        };
      }
    },
    {
      id: 'snow',
      icon: '❄️',
      name: 'Frappe Velvet Snowland',
      shortName: 'Frappe Snow',
      cupTag: 'ALPINE ICE DRIFT',
      gantryText: '❄️ FRAPPE VELVET SNOWLAND',
      stars: '★★★★',
      accent: '#7dd3fc',
      cardBg: 'linear-gradient(155deg, rgba(15,23,62,0.95), rgba(14,116,144,0.9))',
      badgeLine: 'Aurora Sky · Ice Drift · Snowmen',
      desc: 'Tight alpine hairpins under dancing northern lights! Carve wide mini-turbos across slippery ice patches, dodge snowmen & fly across frozen bridges!',
      noGround: false,
      groundCols: ['#e2f1ff', '#cbdcf5'],
      curbCols: ['#38bdf8', '#ffffff'],
      roadCols: ['#64748b', '#526277'],
      centerStripe: 'rgba(186, 230, 253, 0.8)',
      offRoadCol: '#f8fafc',
      postCols: ['#e0f2fe', '#0284c7'],
      build() {
        const s = [];
        for (let i = 0; i < NUM_SEGS; i++) {
          let curve = 0;
          let hill = 0;
          // Technical alpine hairpins separated by crisp frozen bridge straightaways!
          if (i >= 30 && i < 92) curve = 3.55;
          else if (i >= 104 && i < 146) curve = -3.3;
          else if (i >= 150 && i < 194) curve = 3.45;
          else if (i >= 276 && i < 316) curve = 3.5;
          else if (i >= 322 && i < 358) curve = -3.15;
          else if (i >= 364 && i < 394) curve = 3.3;
          else if (i >= 404 && i < 442) curve = -2.95;
          else if (i >= 446 && i < 484) curve = 3.35;
          else if (i >= 556 && i < 620) curve = 3.5;

          // Dramatic alpine climbs & frosty plunges
          if (i >= 34 && i < 96) hill = Math.sin(((i - 34) / 62) * Math.PI) * 1.5;
          else if (i >= 116 && i < 186) hill = -Math.sin(((i - 116) / 70) * Math.PI) * 1.25;
          else if (i >= 280 && i < 350) hill = Math.sin(((i - 280) / 70) * Math.PI) * 1.55;
          else if (i >= 402 && i < 476) hill = -Math.sin(((i - 402) / 74) * Math.PI) * 1.45;
          else if (i >= 554 && i < 614) hill = Math.sin(((i - 554) / 60) * Math.PI) * 1.3;

          const isIce = (i >= 102 && i <= 194) || (i >= 398 && i <= 484);
          const isBridge = (i >= 204 && i <= 268) || (i >= 492 && i <= 546);
          const zone = isBridge ? 'bridge' : isIce ? 'ice' : 'normal';
          const absC = Math.abs(curve);
          const isBoost = i === 148 || i === 222 || i === 252 || i === 360 || i === 444 || i === 518 || i === 624;
          s.push({
            curve,
            hill,
            zone,
            arch: null,
            boost: isBoost,
            boostWide: i === 222 || i === 518 || i === 624,
            ramp: i === 264 || i === 392 || i === 540,
            railing: isBridge || absC >= 2.2,
            chevronDir: absC >= 2.4 && i % 5 === 0 ? Math.sign(curve) : 0,
            grandstand: i >= 624 || i <= 16,
            prop:
              isBridge
                ? (i % 8 === 0 ? 'aurora_lamp' : null)
                : i >= 624 || i <= 16
                  ? (i % 4 === 0 ? 'aurora_lamp' : null)
                  : i % 5 === 0
                    ? (i % 15 === 0 ? 'aurora_lamp' : 'snow_pine')
                    : null
          });
        }
        // 12 Jolly MK64 Snowmen standing on alpine hairpins & snowbanks!
        const snowSpecs = [
          [56, -0.45], [84, 0.42], [126, 0.35], [174, -0.38],
          [294, -0.48], [312, 0.34], [342, -0.32], [378, 0.44],
          [424, 0.38], [468, -0.42], [574, -0.44], [604, 0.42]
        ];
        const hazards = snowSpecs.map(([segIdx, baseX], idx) => ({
          id: `snow_${idx}`,
          kind: 'snowman',
          segIdx,
          z: segIdx * SEG_LEN + 6,
          baseX,
          x: baseX,
          range: 0,
          speed: 1.5,
          phase: idx * 1.1,
          respawnT: 0
        }));
        return {
          segs: s,
          itemBoxes: makeBoxRows([42, 108, 198, 270, 336, 400, 488, 552, 608]),
          trackCoins: makeCoinArcs([
            [18, 4, 0.0, 0.2], [72, 4, 0.4, 0.2], [140, 4, -0.35, 0.25],
            [228, 5, 0.0, 0.15], [302, 4, -0.25, 0.3], [368, 4, 0.3, 0.25],
            [438, 4, -0.3, 0.25], [508, 5, 0.0, 0.18], [588, 4, 0.25, 0.25]
          ]),
          hazards
        };
      }
    },
    {
      id: 'rainbow',
      icon: '🌈',
      name: 'Starlight Rainbow Road',
      shortName: 'Rainbow Road',
      cupTag: 'COSMIC HYPER-HIGHWAY',
      gantryText: '🌈 STARLIGHT RAINBOW ROAD',
      stars: '★★★★★',
      accent: '#f472b6',
      cardBg: 'linear-gradient(155deg, rgba(49,16,94,0.95), rgba(157,23,77,0.9))',
      badgeLine: 'Zero Grass · Space Drops · Mega Turbos',
      desc: 'Floating neon rainbow highway in deep starry nebula space! Zero grass, twinkling star gates, giant roller-coaster drops & mega star-chevron turbos!',
      noGround: true,
      groundCols: ['#09041c', '#09041c'],
      curbCols: ['#fef08a', '#38bdf8'],
      roadCols: ['#a855f7', '#ec4899'],
      centerStripe: 'rgba(255, 255, 255, 0.72)',
      offRoadCol: '#f472b6',
      postCols: ['#fef08a', '#c084fc'],
      build() {
        const s = [];
        for (let i = 0; i < NUM_SEGS; i++) {
          let curve = 0;
          let hill = 0;
          // Cosmic banked roller-coaster curves + sweeping nebula spirals!
          if (i >= 34 && i < 110) curve = 2.6;
          else if (i >= 126 && i < 180) curve = -2.85;
          else if (i >= 186 && i < 236) curve = 3.1;
          else if (i >= 346 && i < 436) curve = 3.55;
          else if (i >= 448 && i < 494) curve = -2.65;
          else if (i >= 500 && i < 542) curve = 2.85;
          else if (i >= 550 && i < 622) curve = 2.95;

          // Giant MK64 Rainbow Road climbs & thrilling roller-coaster downhill plunges!
          if (i >= 28 && i < 74) hill = Math.sin(((i - 28) / 46) * Math.PI) * 1.85;
          else if (i >= 74 && i < 120) hill = -Math.sin(((i - 74) / 46) * Math.PI) * 1.85;
          else if (i >= 152 && i < 224) hill = Math.sin(((i - 152) / 72) * Math.PI) * 1.5;
          else if (i >= 242 && i < 288) hill = Math.sin(((i - 242) / 46) * Math.PI) * 1.85;
          else if (i >= 288 && i < 336) hill = -Math.sin(((i - 288) / 48) * Math.PI) * 1.8;
          else if (i >= 352 && i < 428) hill = Math.sin(((i - 352) / 76) * Math.PI) * 1.65;
          else if (i >= 446 && i < 502) hill = -Math.sin(((i - 446) / 56) * Math.PI) * 1.85;
          else if (i >= 550 && i < 614) hill = Math.sin(((i - 550) / 64) * Math.PI) * 1.55;

          const isMegaBoost =
            (i >= 82 && i <= 86) ||
            (i >= 166 && i <= 169) ||
            (i >= 260 && i <= 264) ||
            (i >= 308 && i <= 312) ||
            (i >= 472 && i <= 476) ||
            (i >= 520 && i <= 524) ||
            (i >= 615 && i <= 621);
          const arch =
            i === 134 || i === 222 || i === 358 || i === 422 || i === 576
              ? 'star_gate'
              : null;
          const absC = Math.abs(curve);
          s.push({
            curve,
            hill,
            zone: 'rainbow',
            arch,
            boost: isMegaBoost,
            boostWide: isMegaBoost,
            ramp: i === 114 || i === 284 || i === 332 || i === 536,
            railing: true, // Neon starlight energy guide rails along the floating highway!
            chevronDir: absC >= 2.3 && i % 6 === 0 ? Math.sign(curve) : 0,
            grandstand: i >= 624 || i <= 16,
            prop:
              i % 7 === 0
                ? (i % 14 === 0 ? 'floating_star' : 'neon_pillar')
                : null
          });
        }
        // 8 Glowing Cosmic Star-Chomps weaving along key Rainbow Road crests!
        const orbSpecs = [
          [62, 0.0, 0.56, 1.8, 0.4], [150, 0.0, 0.58, 2.0, 1.7], [206, 0.0, 0.55, 1.9, 3.1],
          [294, 0.0, 0.62, 2.1, 0.8], [386, 0.0, 0.52, 1.8, 2.5], [462, 0.0, 0.58, 2.2, 4.0],
          [512, 0.0, 0.55, 2.0, 1.2], [592, 0.0, 0.54, 1.9, 3.6]
        ];
        const hazards = orbSpecs.map(([segIdx, baseX, range, speed, phase], idx) => ({
          id: `orb_${idx}`,
          kind: 'star_orb',
          segIdx,
          z: segIdx * SEG_LEN + 6,
          baseX,
          x: baseX,
          range,
          speed,
          phase,
          respawnT: 0
        }));
        return {
          segs: s,
          itemBoxes: makeBoxRows([44, 118, 192, 250, 322, 392, 456, 530, 594]),
          trackCoins: makeCoinArcs([
            [20, 4, 0.0, 0.25], [88, 5, 0.0, 0.3], [172, 4, -0.3, 0.25],
            [266, 5, 0.0, 0.3], [316, 4, 0.25, 0.25], [398, 4, -0.35, 0.2],
            [480, 5, 0.0, 0.3], [528, 4, 0.3, 0.25], [608, 5, 0.0, 0.2]
          ]),
          hazards
        };
      }
    }
  ];

  // Precompute all 4 track layouts & closed 2D mini-maps once (instant switching with ZERO stutter!)
  const TRACK_CACHE = KART_TRACKS.map((def) => {
    const built = def.build();
    const miniMapPts = buildClosedMiniMap(built.segs);
    return {
      def,
      segs: built.segs,
      miniMapPts,
      svgPath: miniMapToSvgPath(miniMapPts),
      svgStart: {
        x: (10 + miniMapPts[0].x * 80).toFixed(1),
        y: (8 + miniMapPts[0].y * 46).toFixed(1)
      },
      itemBoxesTemplate: built.itemBoxes,
      trackCoinsTemplate: built.trackCoins,
      hazardsTemplate: built.hazards
    };
  });

  const KART_LAST_TRACK_KEY = 'velvet_kart_last_track_v1';
  const KART_RANDOM_MODE_KEY = 'velvet_kart_random_track_v1';
  let savedKartTrack = 0;
  let randomTrackMode = false;
  try {
    savedKartTrack = Math.max(0, Math.min(KART_TRACKS.length - 1, Number(localStorage.getItem(KART_LAST_TRACK_KEY)) || 0));
    randomTrackMode = localStorage.getItem(KART_RANDOM_MODE_KEY) === '1';
  } catch {}
  const pickRandomDifferentKartTrack = (avoidIdx) => {
    const alt = KART_TRACKS.map((_, i) => i).filter((i) => i !== avoidIdx);
    return (alt.length ? alt : [0])[Math.floor(Math.random() * (alt.length || 1))];
  };
  let selectedTrackIdx = opts.requeue
    ? (randomTrackMode ? pickRandomDifferentKartTrack(savedKartTrack) : (savedKartTrack + 1) % KART_TRACKS.length)
    : Number.isFinite(Number(opts.trackIdx))
    ? Math.max(0, Math.min(KART_TRACKS.length - 1, Number(opts.trackIdx)))
    : (randomTrackMode ? pickRandomDifferentKartTrack(savedKartTrack) : savedKartTrack);
  let activeTrack = TRACK_CACHE[selectedTrackIdx].def;
  let segs = TRACK_CACHE[selectedTrackIdx].segs;
  let miniMapPts = TRACK_CACHE[selectedTrackIdx].miniMapPts;
  let itemBoxes = TRACK_CACHE[selectedTrackIdx].itemBoxesTemplate.map((b) => ({ ...b }));
  let trackCoins = TRACK_CACHE[selectedTrackIdx].trackCoinsTemplate.map((c) => ({ ...c }));
  let hazards = TRACK_CACHE[selectedTrackIdx].hazardsTemplate.map((h) => ({ ...h }));

  let phase = (opts.autoStart || opts.requeue) ? 'race' : 'select'; // 'select' | 'race'
  if (opts.requeue) {
    try { localStorage.setItem(KART_LAST_TRACK_KEY, String(selectedTrackIdx)); } catch {}
  }
  let selectorCanResume = false;
  let selectorOpenedAt = performance.now();
  let previewZ = 40;


  // Classic Mario Kart 64 8-Item Roster!
  const ITEMS = {
    mushroom:        { id: 'mushroom',        icon: '🍄',   short: '🍄', name: 'MUSHROOM',       col: '#ef4444' },
    golden_mushroom: { id: 'golden_mushroom', icon: '🍄👑', short: '👑', name: 'GOLDEN SHROOM',  col: '#facc15' },
    triple_green:    { id: 'triple_green',    icon: '🟢',   short: '🟢', name: 'TRIPLE GREENS',  col: '#22c55e' },
    red_shell:       { id: 'red_shell',       icon: '🔴',   short: '🔴', name: 'RED SHELL',      col: '#ef4444' },
    banana:          { id: 'banana',          icon: '🍌',   short: '🍌', name: 'BANANA PEEL',    col: '#fde047' },
    star:            { id: 'star',            icon: '⭐',   short: '⭐', name: 'STARMAN',        col: '#fef08a' },
    lightning:       { id: 'lightning',       icon: '⚡',   short: '⚡', name: 'LIGHTNING BOLT', col: '#38bdf8' },
    blue_shell:      { id: 'blue_shell',      icon: '💙',   short: '💙', name: 'SPINY SHELL',    col: '#3b82f6' }
  };
  const ROULETTE_IDS = ['mushroom', 'golden_mushroom', 'triple_green', 'red_shell', 'banana', 'star', 'lightning', 'blue_shell'];

  // Authentic MK64 Position-Weighted Item Odds
  function rollMk64Item(pos) {
    const tables = {
      1: ['banana', 'banana', 'triple_green', 'mushroom', 'red_shell'],
      2: ['mushroom', 'triple_green', 'red_shell', 'red_shell', 'banana', 'golden_mushroom'],
      3: ['red_shell', 'triple_green', 'golden_mushroom', 'star', 'mushroom', 'blue_shell'],
      4: ['star', 'lightning', 'golden_mushroom', 'blue_shell', 'red_shell', 'triple_green']
    };
    const pool = tables[pos] || tables[2];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function giveRolledItem(r, pos) {
    const id = rollMk64Item(pos);
    r.item = id;
    r.orbitShells = id === 'triple_green' ? 3 : 0;
    r.goldenMushT = 0;
    return id;
  }

  function getItemIcon(r) {
    if (r.rouletteT > 0) return ITEMS[ROULETTE_IDS[Math.floor(animT * 19) % ROULETTE_IDS.length]].short;
    if (!r.item) return '—';
    const def = ITEMS[r.item];
    if (!def) return '—';
    if (r.item === 'triple_green' && r.orbitShells > 0) return `${def.short}×${r.orbitShells}`;
    if (r.item === 'golden_mushroom' && r.goldenMushT > 0) return `${def.icon}`;
    return def.icon;
  }

  // Bespoke Mario Kart 64 Web Audio Synth Foley Helpers
  function sfxHop() {
    audio.playSweep({ f0: 255, f1: 690, duration: 0.105, type: 'sine', volume: 0.16, cutoff: 3400 });
    audio.playSweep({ f0: 360, f1: 820, duration: 0.085, type: 'triangle', volume: 0.09, delay: 0.015, cutoff: 3800 });
  }
  function sfxSparkStage(stage) {
    const freqs = [0, 659.25, 880, 1174.66];
    const f = freqs[stage] || 880;
    audio.playTone(f, 0.09, 'triangle', 0.12, 0, 4200);
    audio.playTone(f * 1.5, 0.08, 'sine', 0.07, 0.015, 5200);
  }
  function sfxMiniTurbo(isSuper = false) {
    audio.playArcadeFoley('kart_boost');
    if (isSuper) {
      audio.playChordShimmer([659.25, 880, 1174.66, 1567.98], { duration: 0.34, volume: 0.14, stagger: 0.025, type: 'triangle' });
    }
  }
  function sfxCountdownBeep(isGo = false) {
    if (isGo) {
      audio.playTone(880, 0.44, 'triangle', 0.24, 0, 4600);
      audio.playChordShimmer([523.25, 659.25, 783.99, 1046.5], { duration: 0.42, volume: 0.15, stagger: 0.025, type: 'triangle' });
    } else {
      audio.playTone(440, 0.16, 'triangle', 0.22, 0, 2600);
      audio.playTone(220, 0.14, 'sine', 0.12, 0, 900);
    }
  }
  function sfxItemBoxShatter() {
    audio.playSweep({ f0: 1120, f1: 520, duration: 0.11, type: 'triangle', volume: 0.14, cutoff: 4800 });
    audio.playChordShimmer([880, 1174.66, 1567.98], { duration: 0.2, volume: 0.11, stagger: 0.018, type: 'sine' });
  }
  function sfxRouletteTick(step) {
    audio.playTone(540 + (step % 6) * 82, 0.036, 'square', 0.05, 0, 2400);
  }
  function sfxRouletteWin() {
    audio.playTone(880, 0.1, 'triangle', 0.15, 0, 4600);
    audio.playTone(1318.5, 0.22, 'triangle', 0.17, 0.075, 5200);
  }
  function sfxBananaSqueak() {
    audio.playSweep({ f0: 980, f1: 350, duration: 0.14, type: 'sine', volume: 0.18, cutoff: 4200 });
    audio.playSweep({ f0: 410, f1: 1220, duration: 0.12, type: 'sine', volume: 0.16, delay: 0.11, cutoff: 4600 });
    audio.playSweep({ f0: 1150, f1: 310, duration: 0.16, type: 'triangle', volume: 0.14, delay: 0.21, cutoff: 3200 });
  }
  function sfxShellFire(kind) {
    if (kind === 'blue') {
      audio.playSweep({ f0: 420, f1: 1480, duration: 0.24, type: 'sawtooth', volume: 0.16, cutoff: 4400 });
      audio.playChordShimmer([587.33, 880, 1174.66], { duration: 0.26, volume: 0.12, stagger: 0.025 });
    } else {
      audio.playSweep({ f0: 290, f1: 920, duration: 0.12, type: 'triangle', volume: 0.16, cutoff: 3600 });
    }
  }
  function sfxShellHit(isBlue = false) {
    audio.playArcadeFoley('ko_boom');
    if (isBlue) {
      audio.playSweep({ f0: 145, f1: 32, duration: 0.48, type: 'sine', volume: 0.36, cutoff: 540 });
      audio.playChordShimmer([392, 587.33, 783.99, 1174.66], { duration: 0.42, volume: 0.13, stagger: 0.025 });
    }
  }
  function sfxLightning() {
    audio.playArcadeFoley('ko_boom');
    audio.playSweep({ f0: 1480, f1: 110, duration: 0.34, type: 'sawtooth', volume: 0.18, cutoff: 4200 });
    // Comical mini-kart high-pitched shrink squeak!
    audio.playSweep({ f0: 1680, f1: 780, duration: 0.15, type: 'sine', volume: 0.14, delay: 0.18, cutoff: 5800 });
  }
  function sfxStarPulse(step) {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25];
    audio.playTone(notes[step % notes.length], 0.12, 'triangle', 0.1, 0, 4800);
  }
  function sfxLapFanfare(isFinal = false) {
    if (isFinal) {
      const notes = [523.25, 587.33, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => {
        audio.playTone(f, i === 4 ? 0.36 : 0.12, 'triangle', 0.18, i * 0.075, 4800);
        audio.playTone(f * 0.5, i === 4 ? 0.34 : 0.11, 'sawtooth', 0.07, i * 0.075, 1800);
      });
    } else {
      audio.playChordShimmer([523.25, 659.25, 783.99, 1046.5], { duration: 0.3, volume: 0.14, stagger: 0.045, type: 'triangle' });
    }
  }
  function sfxBump() {
    audio.playSweep({ f0: 195, f1: 78, duration: 0.085, type: 'sine', volume: 0.18, cutoff: 900 });
  }

  // Shared Team Turbo Energy
  const teamBoost = { blue: 100, red: 100 };

  const makeRacer = (id, team, startZ, startX, colA, colB, kartCol, trimCol, name, isEvil = false) => ({
    id, team, z: startZ, totalDist: startZ, x: startX, // x in [-1.25 .. +1.25] road units
    speed: 0, maxSpd: 312, laps: 0, coins: 0,
    hopZ: 0, hopVz: 0, squashX: 1, squashY: 1, trickSpinT: 0, prevDriftBtn: false,
    driftDir: 0, driftCharge: 0, driftStage: 0, lastDriftSteerSign: 0, wiggleCd: 0,
    boostT: 0, boostFov: 0, starT: 0, starSfxCd: 0, starStep: 0, spinT: 0, shrinkT: 0, invulnT: 0, bumpVx: 0, iceVx: 0,
    draftT: 0, draftActive: false, rocketRevT: 0,
    item: id === 'p1' ? 'mushroom' : id === 'p2' ? 'triple_green' : id === 'e1' ? 'banana' : 'red_shell',
    orbitShells: id === 'p2' ? 3 : 0,
    goldenMushT: 0, goldenTapCd: 0,
    rouletteT: 0, rouletteTick: 0, rouletteStep: 0,
    itemCd: 0, steerVis: 0, lakituBanner: null,
    colA, colB, kartCol, trimCol, name, isEvil, aiLane: startX, aiDriftT: 0
  });

  function buildFreshRacers() {
    return [
      makeRacer('p1', 'blue', 44, -0.36, '#fef08a', '#e52521', '#e52521', '#ffffff', p1Name, false),
      makeRacer('p2', 'blue', 24, 0.36, '#fbcfe8', '#ec4899', '#ec4899', '#fef08a', partnerLabel, false),
      makeRacer('e1', 'red', 60, -0.36, '#fda4af', '#16a34a', '#16a34a', '#fde047', evil1.short, true),
      makeRacer('e2', 'red', 40, 0.36, '#d8b4fe', '#7e22ce', '#7e22ce', '#facc15', evil2.short, true)
    ];
  }

  let racers = buildFreshRacers();

  // Lakitu 3-2-1-GO! Start Stoplight Countdown
  let startCountdown = 3.25;
  let lastCountBeep = 4;
  let goBannerT = 0;
  const rocketArmed = [false, false];

  let bananas = [];     // { z, x, ownerId, team, dropGrace, life }
  let shells = [];      // { kind:'green'|'red'|'blue', z, x, vx, ownerId, team, ownerSlot, speed, targetId, life, hover }
  let blasts = [];      // { z, x, life, maxLife, col }
  let fxShards = [];    // { z, x, y, vx, vy, vz, col, life, maxLife, size }
  let fireworks = [];   // { x, y, vx, vy, col, life, maxLife, size }
  let callouts = [];    // { text, slot: 0|1, col, life, maxLife }
  let lightningFlashT = 0;
  let lightningTargetIds = [];
  let celebrateT = 0;
  let raceEnded = false;
  let animT = 0;
  let paused = false;
  let finished = false;
  let p2HumanTs = 0;
  let lastTs = performance.now();
  let raf = null;
  const keys = {};
  const codes = {};

  // Mobile Mario Kart Touch State (Floating Analog Steer + Hop-Drift + Brake + Auto-Gas)
  const phoneInput = {
    steer: 0,
    steerPid: null,
    steerOriginX: 0,
    steerOriginY: 0,
    driftHeld: false,
    driftPid: null,
    brakeHeld: false,
    brakePid: null
  };

  function wrapDz(fromZ, toZ) {
    let dz = toZ - fromZ;
    if (dz > TRACK_LEN * 0.5) dz -= TRACK_LEN;
    if (dz < -TRACK_LEN * 0.5) dz += TRACK_LEN;
    return dz;
  }

  function addCallout(text, slot = 0, col = '#fef08a', dur = 1.35) {
    if (callouts.length >= 14) callouts.shift();
    callouts.push({ text, slot, col, life: dur, maxLife: dur });
  }

  function setLakituBanner(r, text, sub, col = '#fef08a') {
    r.lakituBanner = { text, sub, col, t: 2.5, maxT: 2.5 };
  }

  function spawnShards(z, x, colList, count = 8) {
    for (let i = 0; i < count; i++) {
      if (fxShards.length >= 72) fxShards.shift();
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      fxShards.push({
        z: (z + (Math.random() - 0.5) * 6 + TRACK_LEN) % TRACK_LEN,
        x,
        y: 14 + Math.random() * 10,
        vx: Math.cos(ang) * (0.45 + Math.random() * 0.55),
        vy: 80 + Math.random() * 120,
        vz: (Math.random() - 0.5) * 35,
        col: colList[i % colList.length],
        size: 4 + Math.random() * 4,
        life: 0.55 + Math.random() * 0.25,
        maxLife: 0.8
      });
    }
  }

  function spawnFireworkBurst(cx, cy) {
    const palette = ['#ffd43b', '#ff6b6b', '#4dabf7', '#51cf66', '#f783ac', '#ffffff'];
    const baseCol = palette[Math.floor(Math.random() * palette.length)];
    for (let i = 0; i < 16; i++) {
      if (fireworks.length >= 84) fireworks.shift();
      const ang = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.25;
      const spd = 65 + Math.random() * 135;
      fireworks.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        col: i % 3 === 0 ? '#ffffff' : baseCol,
        size: 3 + Math.random() * 3.5,
        life: 0.75 + Math.random() * 0.45,
        maxLife: 1.2
      });
    }
  }

  function useItem(r) {
    if (finished || paused || phase !== 'race' || raceEnded || startCountdown > 0 || !r.item || r.rouletteT > 0 || r.spinT > 0) return;
    const it = r.item;
    const slot = r.id === 'p2' ? 1 : 0;

    if (it === 'mushroom') {
      r.item = null;
      r.boostT = Math.max(r.boostT, 1.55);
      r.hopVz = Math.max(r.hopVz, 95);
      r.squashY = 0.85; r.squashX = 1.15;
      if (r.team === 'blue') {
        sfxMiniTurbo(false);
        gamepad.rumble('tap');
        addCallout('🍄 MUSHROOM TURBO!!', slot, '#fef08a');
      }
    } else if (it === 'golden_mushroom') {
      if (r.goldenTapCd > 0) return;
      if (r.goldenMushT <= 0) r.goldenMushT = 4.2;
      r.goldenTapCd = 0.16;
      r.boostT = Math.max(r.boostT, 0.98);
      r.hopVz = Math.max(r.hopVz, 88);
      r.squashY = 0.86; r.squashX = 1.14;
      if (r.team === 'blue') {
        sfxMiniTurbo(true);
        gamepad.rumble('tap');
        addCallout('🍄👑 GOLDEN TURBO!!', slot, '#ffd43b', 0.95);
      }
    } else if (it === 'triple_green') {
      if (r.orbitShells <= 0) r.orbitShells = 1;
      r.orbitShells -= 1;
      if (r.orbitShells <= 0) r.item = null;
      shells.push({
        kind: 'green',
        z: (r.z + 20) % TRACK_LEN,
        x: r.x,
        vx: r.steerVis * 0.24,
        ownerId: r.id,
        team: r.team,
        ownerSlot: slot,
        speed: Math.max(545, r.speed + 265),
        targetId: null,
        life: 5.5,
        hover: false
      });
      if (r.team === 'blue') {
        sfxShellFire('green');
        addCallout(r.orbitShells > 0 ? `🟢 GREEN SHELL! (${r.orbitShells} LEFT)` : '🟢 LAST GREEN SHELL!', slot, '#86efac', 1.1);
      }
    } else if (it === 'red_shell') {
      r.item = null;
      // Lock onto closest rival ahead (or leading rival if none close ahead)
      const foes = racers.filter((o) => o.team !== r.team);
      let tgt = null;
      let bestAhead = Infinity;
      foes.forEach((f) => {
        const fwd = (f.z - r.z + TRACK_LEN) % TRACK_LEN;
        if (fwd > 8 && fwd < bestAhead) { bestAhead = fwd; tgt = f; }
      });
      if (!tgt) tgt = foes.sort((a, b) => b.totalDist - a.totalDist)[0];
      shells.push({
        kind: 'red',
        z: (r.z + 20) % TRACK_LEN,
        x: r.x,
        vx: 0,
        ownerId: r.id,
        team: r.team,
        ownerSlot: slot,
        speed: Math.max(530, r.speed + 245),
        targetId: tgt?.id || null,
        life: 5.8,
        hover: false
      });
      if (r.team === 'blue') {
        sfxShellFire('red');
        addCallout('🔴 RED HOMING SHELL!!', slot, '#fca5a5');
      }
    } else if (it === 'banana') {
      r.item = null;
      bananas.push({
        z: (r.z - 22 + TRACK_LEN) % TRACK_LEN,
        x: r.x,
        ownerId: r.id,
        team: r.team,
        dropGrace: 0.45,
        life: 45
      });
      if (r.team === 'blue') {
        audio.playClick();
        addCallout('🍌 BANANA DROPPED!', slot, '#fde047', 1.05);
      }
    } else if (it === 'star') {
      r.item = null;
      r.starT = 4.5;
      r.shrinkT = 0;
      r.spinT = 0;
      r.boostT = Math.max(r.boostT, 1.4);
      r.starSfxCd = 0.05;
      if (r.team === 'blue') {
        audio.playSuccess();
        screenAuraFlash('gold');
        addCallout('⭐ STARMAN INVINCIBLE!!', slot, '#fef08a', 1.6);
      }
    } else if (it === 'lightning') {
      r.item = null;
      lightningFlashT = 0.62;
      lightningTargetIds = [];
      racers.forEach((foe) => {
        if (foe.team !== r.team && foe.starT <= 0) {
          foe.shrinkT = 4.5;
          foe.spinT = 0.95;
          foe.speed *= 0.42;
          foe.hopVz = 130;
          foe.orbitShells = 0;
          if (foe.item === 'triple_green') foe.item = null;
          lightningTargetIds.push(foe.id);
        }
      });
      sfxLightning();
      screenPunch();
      gamepad.rumble('big');
      if (r.team === 'blue') {
        addCallout('⚡ LIGHTNING SHRINK!!', slot, '#bae6fd', 1.65);
      } else {
        addCallout('⚡ ZAPPED! MINI-KART!!', 0, '#93c5fd', 1.5);
        addCallout('⚡ ZAPPED! MINI-KART!!', 1, '#93c5fd', 1.5);
      }
    } else if (it === 'blue_shell') {
      r.item = null;
      const sorted = [...racers].sort((a, b) => b.totalDist - a.totalDist);
      const tgt = sorted[0]?.id === r.id ? sorted[1] : sorted[0];
      shells.push({
        kind: 'blue',
        z: (r.z + 24) % TRACK_LEN,
        x: r.x,
        vx: 0,
        ownerId: r.id,
        team: r.team,
        ownerSlot: slot,
        speed: Math.max(760, (tgt?.speed || 312) + 390),
        targetId: tgt?.id || null,
        life: 12.5,
        hover: true
      });
      if (r.team === 'blue') {
        sfxShellFire('blue');
        addCallout(`💙 SPINY SHELL → ${tgt ? tgt.name.toUpperCase() : '1ST'}!!`, slot, '#60a5fa', 1.6);
      }
    }
  }

  function useSharedBoost(r) {
    if (finished || paused || phase !== 'race' || raceEnded || startCountdown > 0 || r.spinT > 0) return;
    if (teamBoost[r.team] < 32) return;
    teamBoost[r.team] = Math.max(0, teamBoost[r.team] - 32);
    r.boostT = Math.max(r.boostT, 1.35);
    r.hopVz = Math.max(r.hopVz, 85);
    if (r.team === 'blue') {
      sfxMiniTurbo(false);
      addCallout('⚡ SHARED TEAM NITRO!!', r.id === 'p2' ? 1 : 0, '#9cf5d2');
    }
  }

  const trackCardsHtml = TRACK_CACHE.map((entry, idx) => {
    const tr = entry.def;
    return `
      <button type="button" class="fk-cup-card" data-fk-track-idx="${idx}" style="position:relative;display:flex;flex-direction:column;justify-content:space-between;gap:4px;padding:8px 9px;border-radius:12px;border:2.5px solid rgba(255,255,255,0.22);background:${tr.cardBg};color:#fff;text-align:left;cursor:pointer;min-width:0;overflow:hidden;animation:none;transition:none;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:4px;">
          <span style="font-size:0.62rem;font-weight:900;letter-spacing:0.6px;color:${tr.accent};text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${idx + 1}. ${esc(tr.cupTag)}</span>
          <span class="fk-cup-sel-badge" style="display:none;padding:1px 6px;border-radius:999px;background:#fef08a;color:#0f172a;font-size:0.6rem;font-weight:900;flex-shrink:0;">★ PICKED</span>
        </div>
        <div style="font-size:0.86rem;font-weight:900;line-height:1.12;color:#ffffff;text-shadow:0 2px 6px rgba(0,0,0,0.65);">${tr.icon} ${esc(tr.name)}</div>
        <div style="background:rgba(6,11,26,0.62);border:1.5px solid rgba(255,255,255,0.2);border-radius:9px;padding:3px 4px;display:flex;align-items:center;justify-content:center;">
          <svg viewBox="0 0 100 62" style="width:100%;height:${isPhone ? '42px' : '58px'};display:block;overflow:visible;">
            <path d="${entry.svgPath}" fill="none" stroke="rgba(0,0,0,0.65)" stroke-width="6.5" stroke-linejoin="round" stroke-linecap="round"/>
            <path d="${entry.svgPath}" fill="none" stroke="${tr.accent}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>
            <circle cx="${entry.svgStart.x}" cy="${entry.svgStart.y}" r="3.6" fill="#ffffff" stroke="#0f172a" stroke-width="1.4"/>
          </svg>
        </div>
        <div style="font-size:0.64rem;font-weight:700;color:rgba(241,245,249,0.92);line-height:1.2;">${esc(tr.badgeLine)}</div>
        <div style="display:flex;align-items:center;justify-content:space-between;font-size:0.64rem;font-weight:900;color:${tr.accent};margin-top:1px;">
          <span>${tr.stars}</span>
          <span style="color:#e2e8f0;">2× LONG · ${TOTAL_LAPS} LAPS</span>
        </div>
      </button>`;
  }).join('');

  container.innerHTML = `
    <div class="modal-card mg-card" style="position:relative;max-width:1280px;border-color:${activeTrack.accent};background:linear-gradient(155deg, rgba(16,32,74,0.99), rgba(10,16,38,0.99));">
      <div class="between" style="margin-bottom:4px;gap:8px;flex-wrap:wrap;">
        <div class="row" style="gap:6px;flex-wrap:wrap;">
          <span class="tag tag-gold" id="fk-track-tag">${activeTrack.icon} FETZER KART 64 · ${esc(activeTrack.name.toUpperCase())}</span>
          <span class="tag ${aiProf.tierCls}">${esc(aiProf.badge)}</span>
          <span class="tag tag-emerald" id="fk-p2-seat">${esc(getActiveP2SeatBadge(aiProf.mmr))}</span>
        </div>
        <div class="row" style="gap:5px;flex-wrap:wrap;">
          <button type="button" id="fk-open-tracks" class="btn btn-gold btn-xs">🗺️ Tracks (4)</button>
          <button type="button" id="fk-random-track" class="btn ${randomTrackMode ? 'btn-gold' : 'btn-ghost'} btn-xs" title="Race a brand-new random track now & on every Requeue!">🎲 Random Track</button>
          <button type="button" id="fk-next-track" class="btn btn-primary btn-xs">⏭ Next Track</button>
          <button id="fk-wrap" class="btn btn-ghost btn-xs">✓ Finish Race</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>
      ${vaultNavRibbon('fetzer_kart', charDef?.id)}
      ${renderMgQolToolbarHtml()}
      <div class="mg-hud" style="margin-bottom:4px;">
        <button type="button" id="fk-hud-tracks" class="metric-pill" style="cursor:pointer;border-color:rgba(250,204,21,0.72);background:rgba(250,204,21,0.14);color:#fef08a;font-weight:800;animation:none;transition:none;">🗺️ <span id="fk-hud-tname">${activeTrack.icon} ${esc(activeTrack.shortName)}</span></button>
        <button type="button" id="fk-hud-next" class="metric-pill" style="cursor:pointer;border-color:rgba(156,245,210,0.65);background:rgba(16,185,129,0.16);color:#9cf5d2;font-weight:800;animation:none;transition:none;">⏭ Next</button>
        <div class="metric-pill">🏁 P1: <strong id="fk-p1p" style="color:#ffd43b;">1st · L1/${TOTAL_LAPS}</strong> <span id="fk-i1">🍄</span></div>
        <div class="metric-pill">🎀 P2: <strong id="fk-p2p" style="color:#fbcfe8;">2nd · L1/${TOTAL_LAPS}</strong> <span id="fk-i2">🟢×3</span></div>
        <div class="metric-pill">⚡ Team Nitro: <strong id="fk-nit" style="color:#9cf5d2;">100%</strong></div>
        <div class="metric-pill">🏆 Blue Laps: <strong id="fk-blue" style="color:#9cf5d2;">0/${TEAM_LAPS_TARGET}</strong> · 😈 <strong id="fk-red" style="color:#ff85a2;">0/${TEAM_LAPS_TARGET}</strong></div>
      </div>
      <canvas id="fetzer-kart-canvas" class="mg-canvas" width="${W}" height="${H}" style="border-color:rgba(251,191,36,0.72);"></canvas>
      <div id="fk-track-overlay" class="mm-stage-wrap" style="position:absolute;inset:0;z-index:28;display:${phase === 'select' ? 'flex' : 'none'};flex-direction:column;justify-content:space-between;gap:8px;padding:${isPhone ? '8px 10px' : '14px 18px'};background:linear-gradient(180deg, rgba(6,11,28,0.88) 0%, rgba(8,14,34,0.66) 50%, rgba(6,11,28,0.92) 100%);border-radius:14px;overflow-y:auto;animation:none;transition:none;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span style="padding:3px 10px;border-radius:999px;background:rgba(250,204,21,0.2);border:1.5px solid #facc15;color:#fef08a;font-size:${isPhone ? '0.72rem' : '0.82rem'};font-weight:900;letter-spacing:0.4px;">🏆 MARIO KART 64 · 4-TRACK GRAND PRIX CUP</span>
            <span style="font-size:0.72rem;font-weight:800;color:#9cf5d2;">2× DOUBLE-LENGTH CIRCUITS!</span>
          </div>
          <div style="font-size:0.68rem;font-weight:800;color:#cbd5e1;">${isPhone ? 'Tap a track to preview · Tap again or press RACE!' : '◀/▶ D-Pad / Stick / [1–4] Pick Track · [A / Enter] Start Race!'}</div>
        </div>
        <div id="fk-cup-grid" style="display:grid;grid-template-columns:repeat(4, minmax(0, 1fr));gap:${isPhone ? '6px' : '10px'};flex:1;align-items:stretch;min-height:0;">
          ${trackCardsHtml}
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:7px 10px;border-radius:11px;background:rgba(10,18,40,0.88);border:1.5px solid rgba(254,240,138,0.45);animation:none;transition:none;">
          <div id="fk-sel-desc" style="font-size:${isPhone ? '0.7rem' : '0.78rem'};font-weight:700;color:#fef9c3;flex:1;min-width:180px;">${activeTrack.icon} ${esc(activeTrack.desc)}</div>
          <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
            <button type="button" id="fk-resume-race" class="btn btn-ghost btn-xs" style="display:none;animation:none;transition:none;">↩ Resume [B]</button>
            <button type="button" id="fk-start-race" class="btn btn-gold btn-sm" style="padding:7px 16px;font-weight:900;font-size:0.84rem;animation:none;transition:none;">🏁 START RACE! [A / Enter]</button>
          </div>
        </div>
      </div>
      <div class="between" style="margin-top:5px;gap:6px;flex-wrap:wrap;">
        <div class="row" style="gap:5px;">
          <button type="button" id="fk-use-item" class="btn btn-gold btn-xs">🎁 Use Item [E / X]</button>
          <button type="button" id="fk-drift" class="btn btn-primary btn-xs">⚡ Team Nitro [Q / LB]</button>
        </div>
        <div class="dim" style="font-size:0.7rem;">${isPhone ? 'Auto-Gas ON! Drag left to steer · Hold HOP/DRIFT & counter-steer for E→E→BOOST! · Tap ITEM!' : 'P1: [W/A/D] Drive · [R/Shift/Space/RB] Hop-Drift (E→E→BOOST!) · [E/X] Item · [Q/LB] Nitro · [View/M] Tracks · P2: Arrows + Enter'}</div>
      </div>
    </div>
  `;

  const canvas = document.getElementById('fetzer-kart-canvas');
  const modalCard = container.querySelector('.modal-card');
  const ctx = canvas.getContext('2d', { alpha: false });
  const trackTagEl = document.getElementById('fk-track-tag');
  const hudTnameEl = document.getElementById('fk-hud-tname');
  const trackOverlayEl = document.getElementById('fk-track-overlay');
  const selDescEl = document.getElementById('fk-sel-desc');
  const resumeRaceBtn = document.getElementById('fk-resume-race');
  const startRaceBtn = document.getElementById('fk-start-race');
  const trackCardEls = [...container.querySelectorAll('.fk-cup-card')];
  const p1pEl = document.getElementById('fk-p1p');
  const p2pEl = document.getElementById('fk-p2p');
  const i1El = document.getElementById('fk-i1');
  const i2El = document.getElementById('fk-i2');
  const nitEl = document.getElementById('fk-nit');
  const blueEl = document.getElementById('fk-blue');
  const redEl = document.getElementById('fk-red');
  const seatEl = document.getElementById('fk-p2-seat');
  let lastHudSig = '';
  let lastTouchSig = '';

  // Mount Bespoke Mobile Mario Kart 64 Touch HUD directly inside .modal-card (auto-works with Virtual Landscape & Xbox hide!)
  let fkTouchHud = null;
  let fkItemBtn = null;
  let fkItemSub = null;
  let fkDriftBtn = null;
  let fkNitroBtn = null;
  let fkStickBase = null;
  let fkStickKnob = null;
  let fkTouchCleanup = () => {};

  if (isPhone && modalCard) {
    fkTouchHud = document.createElement('div');
    fkTouchHud.className = 'mlbb-touch-hud fk-touch-hud';
    fkTouchHud.style.cssText =
      `position:absolute;inset:0;z-index:24;display:${phase === 'race' ? 'block' : 'none'};pointer-events:none;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;`;
    fkTouchHud.innerHTML = `
      <div id="fk-steer-zone" style="position:absolute;left:0;top:14%;width:52%;height:86%;pointer-events:auto;touch-action:none;">
        <div id="fk-stick-base" style="position:absolute;left:42px;bottom:34px;width:116px;height:116px;border-radius:50%;border:2.5px solid rgba(254,240,138,0.62);background:radial-gradient(circle,rgba(255,255,255,0.14),rgba(14,22,48,0.38));display:flex;align-items:center;justify-content:center;box-shadow:0 0 18px rgba(250,204,21,0.24);pointer-events:none;">
          <div style="position:absolute;left:10px;font-size:13px;font-weight:900;color:rgba(254,240,138,0.75);">◀</div>
          <div style="position:absolute;right:10px;font-size:13px;font-weight:900;color:rgba(254,240,138,0.75);">▶</div>
          <div id="fk-stick-knob" style="width:52px;height:52px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fef9c3,#e52521);border:2.5px solid #fff;display:flex;align-items:center;justify-content:center;font-size:20px;box-shadow:0 4px 12px rgba(0,0,0,0.45);transform:translate(0px,0px);">🏎️</div>
        </div>
        <div style="position:absolute;left:22px;bottom:10px;font-size:10px;font-weight:800;color:rgba(254,240,138,0.9);text-shadow:0 1px 4px #000;pointer-events:none;">AUTO-GAS ON · SLIDE TO STEER</div>
      </div>

      <div style="position:absolute;right:14px;bottom:14px;width:214px;height:214px;pointer-events:none;">
        <button type="button" id="fk-touch-item" style="position:absolute;right:8px;top:4px;width:74px;height:74px;border-radius:50%;border:3px solid #fef08a;background:radial-gradient(circle at 32% 28%,rgba(250,204,21,0.94),rgba(161,98,7,0.95));color:#fff;font-size:26px;font-weight:900;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;box-shadow:0 6px 18px rgba(0,0,0,0.5);pointer-events:auto;touch-action:none;">
          <span id="fk-touch-item-ico" style="font-size:25px;">🍄</span>
          <span id="fk-touch-item-sub" style="font-size:9px;font-weight:900;letter-spacing:0.5px;margin-top:2px;">ITEM</span>
        </button>

        <button type="button" id="fk-touch-nitro" style="position:absolute;right:94px;top:44px;width:62px;height:62px;border-radius:50%;border:2.5px solid #6ee7b7;background:radial-gradient(circle at 32% 28%,rgba(16,185,129,0.92),rgba(6,95,70,0.94));color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.05;box-shadow:0 6px 16px rgba(0,0,0,0.48);pointer-events:auto;touch-action:none;">
          <span style="font-size:19px;">⚡</span>
          <span id="fk-touch-nitro-lbl" style="font-size:9px;font-weight:900;">100%</span>
        </button>

        <button type="button" id="fk-touch-brake" style="position:absolute;right:106px;bottom:14px;width:52px;height:52px;border-radius:50%;border:2px solid rgba(248,113,113,0.85);background:rgba(127,29,29,0.84);color:#fecaca;font-size:10px;font-weight:900;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.05;box-shadow:0 4px 12px rgba(0,0,0,0.45);pointer-events:auto;touch-action:none;">
          <span style="font-size:15px;">🛑</span>
          <span>BRK</span>
        </button>

        <button type="button" id="fk-touch-drift" style="position:absolute;right:8px;bottom:8px;width:88px;height:88px;border-radius:50%;border:3.5px solid #ffffff;background:radial-gradient(circle at 32% 28%,rgba(239,68,68,0.94),rgba(153,27,27,0.96));color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.05;box-shadow:0 8px 22px rgba(239,68,68,0.45);pointer-events:auto;touch-action:none;">
          <span style="font-size:24px;">🔥</span>
          <span style="font-size:10px;font-weight:900;letter-spacing:0.5px;">HOP·DRIFT</span>
        </button>
      </div>
    `;
    modalCard.appendChild(fkTouchHud);

    const steerZone = fkTouchHud.querySelector('#fk-steer-zone');
    fkStickBase = fkTouchHud.querySelector('#fk-stick-base');
    fkStickKnob = fkTouchHud.querySelector('#fk-stick-knob');
    fkItemBtn = fkTouchHud.querySelector('#fk-touch-item');
    fkItemSub = fkTouchHud.querySelector('#fk-touch-item-sub');
    fkDriftBtn = fkTouchHud.querySelector('#fk-touch-drift');
    fkNitroBtn = fkTouchHud.querySelector('#fk-touch-nitro');
    const brakeBtn = fkTouchHud.querySelector('#fk-touch-brake');

    const blockMenu = (ev) => { ev.preventDefault(); ev.stopPropagation(); };
    fkTouchHud.addEventListener('contextmenu', blockMenu);
    fkTouchHud.addEventListener('selectstart', blockMenu);
    const blockTouchStart = (ev) => { if (ev.cancelable) ev.preventDefault(); };
    [steerZone, fkItemBtn, fkDriftBtn, fkNitroBtn, brakeBtn].forEach((el) => {
      el?.addEventListener('touchstart', blockTouchStart, { passive: false });
      el?.addEventListener('contextmenu', blockMenu);
    });

    const resetStick = () => {
      phoneInput.steer = 0;
      phoneInput.steerPid = null;
      if (fkStickKnob) fkStickKnob.style.transform = 'translate(0px, 0px)';
    };

    const updateSteerFromEvent = (ev) => {
      const pt = mapClientToLocalZone(steerZone, ev.clientX, ev.clientY);
      const dx = pt.x - phoneInput.steerOriginX;
      const dy = pt.y - phoneInput.steerOriginY;
      const maxR = 46;
      const clampedX = Math.max(-maxR, Math.min(maxR, dx));
      const clampedY = Math.max(-22, Math.min(22, dy));
      phoneInput.steer = Math.max(-1, Math.min(1, clampedX / maxR));
      if (fkStickKnob) fkStickKnob.style.transform = `translate(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px)`;
    };

    steerZone?.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      if (phoneInput.steerPid !== null) return;
      phoneInput.steerPid = ev.pointerId;
      try { steerZone.setPointerCapture(ev.pointerId); } catch {}
      const pt = mapClientToLocalZone(steerZone, ev.clientX, ev.clientY);
      phoneInput.steerOriginX = pt.x;
      phoneInput.steerOriginY = pt.y;
      if (fkStickBase) {
        const bx = Math.max(6, Math.min(steerZone.clientWidth - 122, pt.x - 58));
        const by = Math.max(6, Math.min(steerZone.clientHeight - 122, pt.y - 58));
        fkStickBase.style.left = `${bx.toFixed(0)}px`;
        fkStickBase.style.top = `${by.toFixed(0)}px`;
        fkStickBase.style.bottom = 'auto';
      }
      updateSteerFromEvent(ev);
    });
    steerZone?.addEventListener('pointermove', (ev) => {
      if (ev.pointerId !== phoneInput.steerPid) return;
      ev.preventDefault();
      updateSteerFromEvent(ev);
    });
    const onSteerEnd = (ev) => {
      if (ev.pointerId === phoneInput.steerPid) resetStick();
    };
    steerZone?.addEventListener('pointerup', onSteerEnd);
    steerZone?.addEventListener('pointercancel', onSteerEnd);

    fkDriftBtn?.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      phoneInput.driftHeld = true;
      phoneInput.driftPid = ev.pointerId;
      try { fkDriftBtn.setPointerCapture(ev.pointerId); } catch {}
      fkDriftBtn.style.transform = 'scale(0.92)';
    });
    const onDriftEnd = (ev) => {
      if (phoneInput.driftPid !== null && ev.pointerId !== phoneInput.driftPid) return;
      phoneInput.driftHeld = false;
      phoneInput.driftPid = null;
      if (fkDriftBtn) fkDriftBtn.style.transform = 'scale(1)';
    };
    fkDriftBtn?.addEventListener('pointerup', onDriftEnd);
    fkDriftBtn?.addEventListener('pointercancel', onDriftEnd);

    brakeBtn?.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      phoneInput.brakeHeld = true;
      phoneInput.brakePid = ev.pointerId;
      try { brakeBtn.setPointerCapture(ev.pointerId); } catch {}
      brakeBtn.style.transform = 'scale(0.92)';
    });
    const onBrakeEnd = (ev) => {
      if (phoneInput.brakePid !== null && ev.pointerId !== phoneInput.brakePid) return;
      phoneInput.brakeHeld = false;
      phoneInput.brakePid = null;
      if (brakeBtn) brakeBtn.style.transform = 'scale(1)';
    };
    brakeBtn?.addEventListener('pointerup', onBrakeEnd);
    brakeBtn?.addEventListener('pointercancel', onBrakeEnd);

    fkItemBtn?.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      fkItemBtn.style.transform = 'scale(0.9)';
      useItem(racers[0]);
    });
    const onItemUp = () => { if (fkItemBtn) fkItemBtn.style.transform = 'scale(1)'; };
    fkItemBtn?.addEventListener('pointerup', onItemUp);
    fkItemBtn?.addEventListener('pointercancel', onItemUp);

    fkNitroBtn?.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      fkNitroBtn.style.transform = 'scale(0.9)';
      useSharedBoost(racers[0]);
    });
    const onNitroUp = () => { if (fkNitroBtn) fkNitroBtn.style.transform = 'scale(1)'; };
    fkNitroBtn?.addEventListener('pointerup', onNitroUp);
    fkNitroBtn?.addEventListener('pointercancel', onNitroUp);

    fkTouchCleanup = () => {
      resetStick();
      phoneInput.driftHeld = false;
      phoneInput.brakeHeld = false;
      fkTouchHud?.remove();
    };
  }

  // Zero-Flash In-Place DOM Update for 4-Track Cup Selector (Xbox/PC/Phone safe — never rebuilds innerHTML!)
  function syncSelectorDom() {
    const tr = TRACK_CACHE[selectedTrackIdx].def;
    trackCardEls.forEach((el, idx) => {
      const isSel = idx === selectedTrackIdx;
      const cardDef = TRACK_CACHE[idx].def;
      el.style.borderColor = isSel ? '#fef08a' : 'rgba(255,255,255,0.22)';
      el.style.boxShadow = isSel ? `0 0 0 2px ${cardDef.accent}, 0 8px 20px rgba(0,0,0,0.55)` : 'none';
      el.style.opacity = isSel ? '1' : '0.84';
      const badge = el.querySelector('.fk-cup-sel-badge');
      if (badge) badge.style.display = isSel ? 'inline-block' : 'none';
    });
    if (selDescEl) selDescEl.textContent = `${tr.icon} ${tr.name} — ${tr.desc}`;
    if (startRaceBtn) startRaceBtn.textContent = `🏁 RACE ${tr.shortName.toUpperCase()}! [A / Enter]`;
    if (resumeRaceBtn) resumeRaceBtn.style.display = selectorCanResume ? 'inline-flex' : 'none';
    if (trackTagEl) trackTagEl.textContent = `${tr.icon} FETZER KART 64 · ${tr.name.toUpperCase()}`;
    if (hudTnameEl) hudTnameEl.textContent = `${tr.icon} ${tr.shortName}`;
    if (modalCard) modalCard.style.borderColor = tr.accent;
    if (canvas) canvas.style.borderColor = tr.accent;
  }

  function applyTrackPreview(idx) {
    selectedTrackIdx = ((idx % KART_TRACKS.length) + KART_TRACKS.length) % KART_TRACKS.length;
    const entry = TRACK_CACHE[selectedTrackIdx];
    activeTrack = entry.def;
    segs = entry.segs;
    miniMapPts = entry.miniMapPts;
    itemBoxes = entry.itemBoxesTemplate.map((b) => ({ ...b }));
    trackCoins = entry.trackCoinsTemplate.map((c) => ({ ...c }));
    hazards = entry.hazardsTemplate.map((h) => ({ ...h }));
    previewZ = 40;
    syncSelectorDom();
  }

  function selectTrack(idx, playSound = true) {
    const nextIdx = ((idx % KART_TRACKS.length) + KART_TRACKS.length) % KART_TRACKS.length;
    if (phase === 'select' && !selectorCanResume) {
      applyTrackPreview(nextIdx);
    } else {
      // Mid-race selector preview: update highlight & description without clobbering active race unless started!
      selectedTrackIdx = nextIdx;
      syncSelectorDom();
    }
    if (playSound) audio.playClick();
  }

  function startRaceOnTrack(idx) {
    applyTrackPreview(idx);
    try { localStorage.setItem(KART_LAST_TRACK_KEY, String(selectedTrackIdx)); } catch {}
    racers = buildFreshRacers();
    teamBoost.blue = 100;
    teamBoost.red = 100;
    bananas = [];
    shells = [];
    blasts = [];
    fxShards = [];
    fireworks = [];
    callouts = [];
    lightningFlashT = 0;
    lightningTargetIds = [];
    startCountdown = 3.25;
    lastCountBeep = 4;
    goBannerT = 0;
    rocketArmed[0] = false;
    rocketArmed[1] = false;
    celebrateT = 0;
    raceEnded = false;
    paused = false;
    selectorCanResume = false;
    phase = 'race';
    lastHudSig = '';
    lastTouchSig = '';
    if (trackOverlayEl) trackOverlayEl.style.display = 'none';
    if (fkTouchHud) fkTouchHud.style.display = 'block';
    audio.playTone(659.25, 0.1, 'triangle', 0.14, 0, 4200);
    audio.playTone(987.77, 0.18, 'triangle', 0.16, 0.06, 4800);
    lastTs = performance.now();
  }

  function openTrackSelector(allowResume = false) {
    if (finished) return;
    selectorCanResume = allowResume && phase === 'race' && !raceEnded;
    phase = 'select';
    selectorOpenedAt = performance.now();
    if (trackOverlayEl) trackOverlayEl.style.display = 'flex';
    if (fkTouchHud) fkTouchHud.style.display = 'none';
    syncSelectorDom();
    audio.playClick();
  }

  function resumeCurrentRace() {
    if (!selectorCanResume) return;
    // Restore activeTrack pointer in case user hovered another card before hitting Resume
    const activeIdx = TRACK_CACHE.findIndex((t) => t.def.id === activeTrack.id);
    if (activeIdx >= 0) selectedTrackIdx = activeIdx;
    selectorCanResume = false;
    phase = 'race';
    if (trackOverlayEl) trackOverlayEl.style.display = 'none';
    if (fkTouchHud) fkTouchHud.style.display = 'block';
    syncSelectorDom();
    lastTs = performance.now();
  }

  function switchToNextTrack() {
    if (finished) return;
    const curIdx = TRACK_CACHE.findIndex((t) => t.def.id === activeTrack.id);
    startRaceOnTrack(((curIdx >= 0 ? curIdx : selectedTrackIdx) + 1) % KART_TRACKS.length);
  }

  // Bind 4-Track Cup Selector cards & buttons (instant tap/click, ZERO DOM rebuild!)
  trackCardEls.forEach((el, idx) => {
    el.addEventListener('click', (ev) => {
      ev.preventDefault();
      if (idx === selectedTrackIdx && (!selectorCanResume || TRACK_CACHE[idx].def.id !== activeTrack.id || performance.now() - selectorOpenedAt > 200)) {
        startRaceOnTrack(idx);
      } else {
        selectTrack(idx, true);
      }
    });
  });
  startRaceBtn?.addEventListener('click', (ev) => {
    ev.preventDefault();
    randomTrackMode = false;
    try { localStorage.setItem(KART_RANDOM_MODE_KEY, '0'); } catch {}
    startRaceOnTrack(selectedTrackIdx);
  });
  resumeRaceBtn?.addEventListener('click', (ev) => { ev.preventDefault(); resumeCurrentRace(); });
  document.getElementById('fk-open-tracks')?.addEventListener('click', () => openTrackSelector(true));
  document.getElementById('fk-random-track')?.addEventListener('click', () => {
    randomTrackMode = true;
    try { localStorage.setItem(KART_RANDOM_MODE_KEY, '1'); } catch {}
    startRaceOnTrack(pickRandomDifferentKartTrack(selectedTrackIdx));
  });
  document.getElementById('fk-hud-tracks')?.addEventListener('click', () => openTrackSelector(true));
  document.getElementById('fk-next-track')?.addEventListener('click', () => switchToNextTrack());
  document.getElementById('fk-hud-next')?.addEventListener('click', () => switchToNextTrack());
  syncSelectorDom();

  function getRankings() {
    const sorted = [...racers].sort((a, b) => b.totalDist - a.totalDist);
    const map = {};
    const ord = ['1st', '2nd', '3rd', '4th'];
    sorted.forEach((r, idx) => { map[r.id] = { pos: idx + 1, label: ord[idx] }; });
    return map;
  }

  function finish() {
    if (finished) return;
    finished = true;
    cleanupKartAndSkate3d();
    const bDist = racers[0].totalDist + racers[1].totalDist;
    const rDist = racers[2].totalDist + racers[3].totalDist;
    const won = bDist >= rDist;
    const ranks = getRankings();
    const pct = Math.min(100, Math.max(44, Math.round((won ? 76 : 44) + (4 - ranks.p1.pos) * 7 + (racers[0].laps + racers[1].laps) * 2)));
    if (won) burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 34);
    onComplete?.({
      pct,
      grade: gradeFromScore(pct),
      won,
      outcomeSummary: won
        ? `Blue Team conquered ${activeTrack.icon} ${activeTrack.name}! P1 finished ${ranks.p1.label} & P2 finished ${ranks.p2.label}!`
        : `Evil Racers edged ahead on ${activeTrack.icon} ${activeTrack.name} (${ranks.e1.label} & ${ranks.e2.label}) — counter-steer those MK64 E→E Mini-Turbos!`,
      streak: Math.max(1, 5 - ranks.p1.pos),
      coopBonus: true,
      practiceMode: getMinigameAssists().practiceMode
    });
  }

  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'fetzer_kart', gameTitle: 'Fetzer Kart 64 Split-Screen 2v2', charId: charDef?.id || '',
    onPauseToggle: () => {
      if (phase === 'select') return false;
      paused = !paused;
      lastTs = performance.now();
      return paused;
    },
    onRestart: () => mountFetzerKart2v2(container, { ...opts, trackIdx: selectedTrackIdx, autoStart: true }),
    onTeamBoost: () => {
      if (phase !== 'race') return;
      teamBoost.blue = 100;
      racers[0].starT = 4.5; racers[1].starT = 4.5;
      audio.playSuccess();
      addCallout('⭐ TEAM STARMAN POWER!!', 0, '#fef08a');
      addCallout('⭐ TEAM STARMAN POWER!!', 1, '#fef08a');
    }
  });

  document.getElementById('fk-use-item')?.addEventListener('click', () => useItem(racers[0]));
  document.getElementById('fk-drift')?.addEventListener('click', () => useSharedBoost(racers[0]));
  document.getElementById('fk-wrap')?.addEventListener('click', finish);

  const onKeyDown = (e) => {
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const k = e.key.toLowerCase();
    keys[k] = true; keys[e.key] = true; codes[e.code] = true;
    if (e.code === 'Space' || e.key.startsWith('Arrow')) e.preventDefault();

    if (phase === 'select') {
      if (e.repeat) return;
      if (k === 'arrowleft' || k === 'a' || k === 'arrowup' || k === 'w') selectTrack(selectedTrackIdx - 1, true);
      else if (k === 'arrowright' || k === 'd' || k === 'arrowdown' || k === 's') selectTrack(selectedTrackIdx + 1, true);
      else if (k === '1' || k === '2' || k === '3' || k === '4') selectTrack(Number(k) - 1, true);
      else if (e.code === 'Enter' || e.code === 'Space') startRaceOnTrack(selectedTrackIdx);
      else if (k === 'escape' && selectorCanResume) resumeCurrentRace();
      return;
    }

    if (k === 'p' && !e.repeat) {
      e.preventDefault();
      container.querySelector('[data-mg-qol-pause]')?.click();
      return;
    }
    if (k === 'm' && !e.repeat) {
      openTrackSelector(true);
      return;
    }
    if ((k === 'e' || k === 'x' || k === 'f' || k === 'z') && !e.repeat) useItem(racers[0]);
    else if ((k === 'q' || k === 'c') && !e.repeat) useSharedBoost(racers[0]);
    else if (e.key.startsWith('Arrow')) p2HumanTs = performance.now();
    else if (e.code === 'Enter' && !e.repeat) { p2HumanTs = performance.now(); useItem(racers[1]); }
    else if (e.code === 'Backspace' && !e.repeat) { p2HumanTs = performance.now(); useSharedBoost(racers[1]); }
  };
  const onKeyUp = (e) => {
    keys[e.key.toLowerCase()] = false;
    keys[e.key] = false;
    codes[e.code] = false;
  };
  const onWinBlur = () => {
    Object.keys(keys).forEach((k) => { keys[k] = false; });
    Object.keys(codes).forEach((c) => { codes[c] = false; });
  };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onWinBlur);

  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (phase === 'select') {
        if (btn === 'LEFT' || btn === 'UP' || btn === 'LB') { selectTrack(selectedTrackIdx - 1, true); return; }
        if (btn === 'RIGHT' || btn === 'DOWN' || btn === 'RB') { selectTrack(selectedTrackIdx + 1, true); return; }
        if (btn === 'B' && selectorCanResume) { resumeCurrentRace(); return; }
        if ((btn === 'A' || btn === 'X' || btn === 'RT') && performance.now() - selectorOpenedAt > 180) {
          startRaceOnTrack(selectedTrackIdx);
        }
        return;
      }
      if (btn === 'PAUSE') { container.querySelector('[data-mg-qol-pause]')?.click(); return; }
      if (btn === 'VIEW') { openTrackSelector(true); return; }
      const r = slot === 1 ? racers[1] : racers[0];
      if (slot === 1) p2HumanTs = performance.now();
      if (btn === 'X' || btn === 'Y') useItem(r);
      else if (btn === 'LB') useSharedBoost(r);
    },
    { dasMs: 9999, arrMs: 9999, consumeRb: true, suppressRightStickScroll: true }
  );
  const unsubRemoteP2 = onRemoteP2Button((btn) => {
    p2HumanTs = performance.now();
    if (phase === 'select') {
      if (btn === 'LEFT' || btn === 'LB') selectTrack(selectedTrackIdx - 1, true);
      else if (btn === 'RIGHT' || btn === 'RB') selectTrack(selectedTrackIdx + 1, true);
      else if (btn === 'A') startRaceOnTrack(selectedTrackIdx);
      return;
    }
    if (btn === 'X' || btn === 'Y') useItem(racers[1]);
    else if (btn === 'LB' || btn === 'LT' || btn === 'B') useSharedBoost(racers[1]);
  });

  // Draw Lakitu on a Fluffy Cloud dangling a 3-2-1-GO Stoplight or Lap Banner from his Fishing Rod!
  function drawLakitu(c, x, y, sc, mode, payload) {
    c.save();
    c.translate(x, y);
    c.scale(sc, sc);
    const bob = Math.sin(animT * 5.2) * 3;
    c.translate(0, bob);

    // Fishing rod pole arching out to the left + fishing line dropping down
    c.strokeStyle = '#92400e';
    c.lineWidth = 3.2;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-6, -4);
    c.quadraticCurveTo(-30, -24, -52, -14);
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.88)';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(-52, -14);
    c.lineTo(-52, 8);
    c.stroke();

    // Hanging Stoplight (3-2-1-GO!) OR Lap Banner Sign!
    if (mode === 'lights') {
      const { lightStage, isGo } = payload; // lightStage: 1(top red), 2(mid amber), 3(bot yellow), 4(GO green!)
      c.fillStyle = '#1e293b';
      c.strokeStyle = '#cbd5e1';
      c.lineWidth = 2;
      c.beginPath(); c.roundRect(-65, 8, 26, 56, 7); c.fill(); c.stroke();
      const bulbs = [
        { by: 20, lit: lightStage >= 1 && !isGo, col: '#ef4444' },
        { by: 36, lit: lightStage >= 2 && !isGo, col: '#facc15' },
        { by: 52, lit: isGo || lightStage >= 3, col: isGo ? '#22c55e' : '#fb923c' }
      ];
      bulbs.forEach((b) => {
        if (b.lit) {
          c.fillStyle = b.col;
          c.globalAlpha = 0.35;
          c.beginPath(); c.arc(-52, b.by, 11, 0, Math.PI * 2); c.fill();
          c.globalAlpha = 1;
        }
        c.fillStyle = b.lit ? b.col : '#334155';
        c.beginPath(); c.arc(-52, b.by, 6.2, 0, Math.PI * 2); c.fill();
        if (b.lit) {
          c.fillStyle = '#ffffff';
          c.beginPath(); c.arc(-54, b.by - 2, 2, 0, Math.PI * 2); c.fill();
        }
      });
    } else if (mode === 'banner') {
      const { text, sub, col } = payload;
      const sway = Math.sin(animT * 7) * 0.05;
      c.save();
      c.translate(-52, 8);
      c.rotate(sway);
      // Striped checkered header + vivid sign placard
      c.fillStyle = '#0f172a';
      c.strokeStyle = col || '#ffd43b';
      c.lineWidth = 2.6;
      c.beginPath(); c.roundRect(-52, 0, 104, 38, 8); c.fill(); c.stroke();
      for (let k = 0; k < 8; k++) {
        c.fillStyle = k % 2 === 0 ? '#ffffff' : '#111827';
        c.fillRect(-48 + k * 12, 3, 12, 6);
      }
      c.fillStyle = col || '#ffd43b';
      c.font = '900 14px "Plus Jakarta Sans", sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(text, 0, 20);
      if (sub) {
        c.fillStyle = '#e2e8f0';
        c.font = '800 8.5px "Plus Jakarta Sans", sans-serif';
        c.fillText(sub, 0, 32);
      }
      c.restore();
    }

    // Lakitu's Green Spiny Shell & Yellow Koopa Head with Aviator Goggles!
    c.fillStyle = '#16a34a';
    c.strokeStyle = '#ffffff';
    c.lineWidth = 2;
    c.beginPath(); c.ellipse(4, -2, 13, 10, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    // Head
    c.fillStyle = '#fde047';
    c.strokeStyle = '#713f12';
    c.lineWidth = 1.6;
    c.beginPath(); c.arc(-2, -13, 9.5, 0, Math.PI * 2); c.fill(); c.stroke();
    // Hair tuft
    c.fillStyle = '#1e293b';
    c.beginPath(); c.arc(-1, -23, 3.2, 0, Math.PI * 2); c.fill();
    // Iconic MK64 Round Goggles
    c.fillStyle = '#ffffff';
    c.strokeStyle = '#1e293b';
    c.lineWidth = 1.6;
    c.beginPath(); c.arc(-6, -13, 3.6, 0, Math.PI * 2); c.arc(1.5, -13, 3.6, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#0f172a';
    c.beginPath(); c.arc(-6.4, -13, 1.4, 0, Math.PI * 2); c.arc(1.1, -13, 1.4, 0, Math.PI * 2); c.fill();

    // Smiling Fluffy White Cloud underneath Lakitu!
    c.fillStyle = '#ffffff';
    c.strokeStyle = '#cbd5e1';
    c.lineWidth = 1.8;
    c.beginPath();
    c.arc(-12, 8, 10, 0, Math.PI * 2);
    c.arc(0, 6, 13, 0, Math.PI * 2);
    c.arc(13, 8, 10, 0, Math.PI * 2);
    c.arc(0, 12, 11, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    // Cute smiling cloud eyes & grin
    c.fillStyle = '#1e293b';
    c.beginPath(); c.arc(-4.5, 9, 1.8, 0, Math.PI * 2); c.arc(4.5, 9, 1.8, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#1e293b'; c.lineWidth = 1.4;
    c.beginPath(); c.arc(0, 11.5, 3.5, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    c.restore();
  }

  // Classic Mario Kart 64 Circular Analog Speedometer!
  function drawMk64Speedometer(c, cx, cy, rad, kmh, boosting, starOn) {
    c.save();
    c.translate(cx, cy);
    // Dial body
    c.fillStyle = 'rgba(10, 18, 38, 0.86)';
    c.strokeStyle = starOn ? `hsl(${(animT * 360) % 360}, 95%, 65%)` : boosting ? '#facc15' : '#e2e8f0';
    c.lineWidth = 2.6;
    c.beginPath(); c.arc(0, 0, rad, 0, Math.PI * 2); c.fill(); c.stroke();

    // Speed arc ticks (from 140° to 400°)
    const startA = Math.PI * 0.78;
    const sweepA = Math.PI * 1.44;
    for (let t = 0; t <= 10; t++) {
      const a = startA + (t / 10) * sweepA;
      const r0 = rad * (t % 2 === 0 ? 0.68 : 0.76);
      const r1 = rad * 0.88;
      c.strokeStyle = t >= 8 ? '#ef4444' : t >= 5 ? '#facc15' : '#93c5fd';
      c.lineWidth = t % 2 === 0 ? 2 : 1.2;
      c.beginPath();
      c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      c.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
      c.stroke();
    }

    // Sweeping MK64 needle
    const ratio = Math.max(0, Math.min(1, kmh / 240));
    const na = startA + ratio * sweepA;
    c.strokeStyle = boosting ? '#ffd43b' : '#ef4444';
    c.lineWidth = 2.6;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-Math.cos(na) * 4, -Math.sin(na) * 4);
    c.lineTo(Math.cos(na) * (rad * 0.74), Math.sin(na) * (rad * 0.74));
    c.stroke();

    c.fillStyle = '#ffffff';
    c.beginPath(); c.arc(0, 0, 3.2, 0, Math.PI * 2); c.fill();

    // Digital km/h readout at bottom of dial
    c.fillStyle = boosting ? '#fef08a' : '#ffffff';
    c.font = `900 ${Math.max(10, Math.round(rad * 0.4))}px "Plus Jakarta Sans", sans-serif`;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(`${Math.round(kmh)}`, 0, rad * 0.42);
    c.fillStyle = '#94a3b8';
    c.font = `800 ${Math.max(7, Math.round(rad * 0.24))}px "Plus Jakarta Sans", sans-serif`;
    c.fillText('km/h', 0, rad * 0.72);
    c.restore();
  }

  // Real Track-Shaped Mario Kart 64 Mini-Map Loop with Live Colored Racer Dots!
  function drawMk64MiniMap(c, x, y, w, h, camRacer) {
    c.save();
    c.fillStyle = 'rgba(10, 20, 44, 0.78)';
    c.strokeStyle = activeTrack.accent;
    c.lineWidth = 1.8;
    c.beginPath(); c.roundRect(x, y, w, h, 10); c.fill(); c.stroke();

    const pad = 10;
    const iw = w - pad * 2;
    const ih = h - pad * 2;

    // Dark outline + crisp track-colored circuit path
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.beginPath();
    for (let i = 0; i < NUM_SEGS; i += 4) {
      const p = miniMapPts[i];
      const px = x + pad + p.x * iw;
      const py = y + pad + p.y * ih;
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.closePath();
    c.strokeStyle = '#0f172a';
    c.lineWidth = 7;
    c.stroke();
    c.strokeStyle = activeTrack.noGround ? '#f472b6' : 'rgba(255,255,255,0.85)';
    c.lineWidth = 3.5;
    c.stroke();

    // Start/Finish tick bar at segment 0
    const s0 = miniMapPts[0];
    c.fillStyle = '#facc15';
    c.fillRect(x + pad + s0.x * iw - 4, y + pad + s0.y * ih - 2, 8, 4);

    // Live Colored Racer Dots (draw rivals first, then partner, then camRacer on top!)
    const drawOrder = [...racers].sort((a, b) => (a.id === camRacer.id ? 1 : b.id === camRacer.id ? -1 : 0));
    drawOrder.forEach((rc) => {
      const idx = Math.floor((rc.z / TRACK_LEN) * NUM_SEGS) % NUM_SEGS;
      const pt = miniMapPts[(idx + NUM_SEGS) % NUM_SEGS];
      const mx = x + pad + pt.x * iw;
      const my = y + pad + pt.y * ih;
      const isMe = rc.id === camRacer.id;
      if (isMe) {
        c.strokeStyle = '#ffffff';
        c.lineWidth = 2;
        c.beginPath(); c.arc(mx, my, 5.8 + Math.sin(animT * 10) * 0.9, 0, Math.PI * 2); c.stroke();
      }
      c.fillStyle = isMe ? '#ffd43b' : rc.team === 'blue' ? '#ff7eb6' : rc.id === 'e1' ? '#22c55e' : '#a855f7';
      c.beginPath(); c.arc(mx, my, isMe ? 4.4 : 3.4, 0, Math.PI * 2); c.fill();
    });
    c.restore();
  }

  // Iconic MK64 3-Stage Drift Tire Smoke & Stylized "E" Sparks!
  function drawMk64DriftSparks(c, px, py, sc, r) {
    if (r.driftDir === 0 || r.spinT > 0) return;
    const hopLift = (r.hopZ || 0) * sc * 0.48;
    const baseY = py + 11 * sc - hopLift;
    const stage = r.driftStage; // 0=white smoke, 1=yellow E, 2=orange E, 3=blazing red-orange E

    c.save();
    [-1, 1].forEach((wheelSide) => {
      const wx = px + wheelSide * 20 * sc - r.driftDir * 7 * sc;
      if (stage === 0) {
        // Stage 0: White MK64 Tire Smoke Puffs!
        for (let k = 0; k < 3; k++) {
          const ph = (animT * 8 + k * 0.35 + wheelSide) % 1;
          const sx = wx - r.driftDir * ph * 26 * sc + Math.sin(animT * 14 + k) * 4;
          const sy = baseY - ph * 10 * sc;
          c.globalAlpha = (1 - ph) * 0.78;
          c.fillStyle = k === 0 ? '#ffffff' : '#e2e8f0';
          c.beginPath();
          c.arc(sx, sy, (4.5 + ph * 6.5) * sc, 0, Math.PI * 2);
          c.fill();
        }
      } else {
        // Stage 1: Yellow "E" | Stage 2: Bright Orange "E" | Stage 3: Blazing Red-Orange "E" Sparks!
        const outerCol = stage === 3 ? '#ff2a00' : stage === 2 ? '#f97316' : '#facc15';
        const innerCol = stage === 3 ? '#fef08a' : stage === 2 ? '#fde047' : '#ffffff';
        const eSize = (stage === 3 ? 16 : stage === 2 ? 13.5 : 11) * sc;
        const count = stage === 3 ? 3 : 2;

        // Blazing glow behind rear wheels at Stage 2/3
        if (stage >= 2) {
          c.globalAlpha = stage === 3 ? 0.42 : 0.25;
          c.fillStyle = outerCol;
          c.beginPath();
          c.arc(wx - r.driftDir * 8 * sc, baseY - 2 * sc, eSize * 1.15, 0, Math.PI * 2);
          c.fill();
        }

        for (let k = 0; k < count; k++) {
          const jitterX = Math.sin(animT * 38 + k * 2.7 + wheelSide * 3) * 6 * sc;
          const jitterY = Math.cos(animT * 42 + k * 1.9) * 4 * sc;
          const ex = wx - r.driftDir * (9 + k * 11) * sc + jitterX;
          const ey = baseY - (3 + k * 4) * sc + jitterY;
          c.save();
          c.globalAlpha = 0.95;
          c.translate(ex, ey);
          // Mirror "E" outward opposite the drift direction like authentic MK64 spark forks!
          c.scale(r.driftDir < 0 ? 1 : -1, 1);
          c.rotate(-0.22 + Math.sin(animT * 30 + k) * 0.18);
          c.font = `900 ${Math.round(eSize)}px "Plus Jakarta Sans", sans-serif`;
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.lineWidth = Math.max(2.5, 3.2 * sc);
          c.strokeStyle = '#7c2d12';
          c.strokeText('E', 0, 0);
          c.fillStyle = outerCol;
          c.fillText('E', 0, 0);
          c.fillStyle = innerCol;
          c.font = `900 ${Math.round(eSize * 0.65)}px "Plus Jakarta Sans", sans-serif`;
          c.fillText('E', 0, 0);
          c.restore();
        }
      }
    });

    // Crisp floating stage pill right over rear bumper when Stage 1+ ready
    if (stage >= 1) {
      const badgeTxt = stage === 3 ? '🔥 SUPER E!' : stage === 2 ? '🟠 MINI-TURBO!' : '⚡ E';
      const badgeCol = stage === 3 ? '#ff5722' : stage === 2 ? '#fb923c' : '#fde047';
      drawOutlinedCallout(c, badgeTxt, px - r.driftDir * 36 * sc, baseY - 24 * sc, badgeCol, Math.round(11.5 * sc), 1, 0.96);
    }
    c.restore();
  }

  // Render ONE Authentic Mario Kart 64 3D Chase Viewport (supports all 4 distinct tracks + live selector preview!)
  function renderSplitViewport(camRacer, yTop, viewH, slotLabel, ranks, isSingleFull = false, isPreview = false) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, yTop, W, viewH);
    ctx.clip();

    const tr = activeTrack;
    const horizonY = yTop + Math.floor(viewH * (isSingleFull ? 0.39 : 0.43));
    const roadH = yTop + viewH - horizonY;
    const boostZoom = 1 + camRacer.boostFov * 0.11;
    const curSegIdx = ((Math.floor(camRacer.z / SEG_LEN) % NUM_SEGS) + NUM_SEGS) % NUM_SEGS;
    const skyShift = -((camRacer.z * 0.28) % W);

    // 1. Track-Specific Sky, Horizon Landmarks & Atmosphere!
    if (tr.id === 'rainbow') {
      // 🌈 STARLIGHT RAINBOW ROAD: Deep Starry Nebula Space covering ENTIRE viewport (ZERO GRASS!)
      const spaceGrad = ctx.createLinearGradient(0, yTop, 0, yTop + viewH);
      spaceGrad.addColorStop(0, '#040212');
      spaceGrad.addColorStop(0.28, '#16093b');
      spaceGrad.addColorStop(0.55, '#2b0c59');
      spaceGrad.addColorStop(0.82, '#10062c');
      spaceGrad.addColorStop(1, '#040210');
      ctx.fillStyle = spaceGrad;
      ctx.fillRect(0, yTop, W, viewH);

      // Luminous Nebula Clouds across deep cosmic space
      const nebulae = [
        { ox: 0.18, oy: 0.22, rx: 180, ry: 46, col: 'rgba(236, 72, 153, 0.22)' },
        { ox: 0.56, oy: 0.34, rx: 220, ry: 54, col: 'rgba(56, 189, 248, 0.18)' },
        { ox: 0.84, oy: 0.18, rx: 160, ry: 40, col: 'rgba(168, 85, 247, 0.24)' },
        { ox: 0.32, oy: 0.72, rx: 210, ry: 58, col: 'rgba(139, 92, 246, 0.16)' },
        { ox: 0.78, oy: 0.76, rx: 190, ry: 48, col: 'rgba(244, 114, 182, 0.14)' }
      ];
      nebulae.forEach((nb, ni) => {
        const nx = ((W * nb.ox + skyShift * (0.14 + ni * 0.03) + W * 6) % (W + 260)) - 130;
        const ny = yTop + viewH * nb.oy;
        ctx.fillStyle = nb.col;
        ctx.beginPath();
        ctx.ellipse(nx, ny, nb.rx, nb.ry, (ni - 2) * 0.14, 0, Math.PI * 2);
        ctx.fill();
      });

      // Ringed Cosmic Planet + Glowing Crescent Moon in the Nebula Sky
      const planetX = ((W * 0.78 + skyShift * 0.18 + W * 6) % (W + 180)) - 90;
      const planetY = yTop + (isSingleFull ? 58 : 34);
      const pRad = isSingleFull ? 24 : 16;
      ctx.save();
      ctx.translate(planetX, planetY);
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.65)';
      ctx.lineWidth = isSingleFull ? 4 : 2.6;
      ctx.beginPath(); ctx.ellipse(0, 0, pRad * 2.1, pRad * 0.52, -0.25, 0, Math.PI * 2); ctx.stroke();
      const pg = ctx.createRadialGradient(-pRad * 0.35, -pRad * 0.35, 2, 0, 0, pRad);
      pg.addColorStop(0, '#fbcfe8');
      pg.addColorStop(0.55, '#a855f7');
      pg.addColorStop(1, '#3b0764');
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.arc(0, 0, pRad, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Twinkling Cosmic Starfield ABOVE & BELOW horizon (stars gleam beside the floating highway!)
      const starCols = ['#ffffff', '#fef08a', '#bae6fd', '#fbcfe8', '#c4b5fd'];
      for (let st = 0; st < 38; st++) {
        const sx = (((st * 137.5 + skyShift * (0.15 + (st % 4) * 0.08)) % W) + W) % W;
        const sy = yTop + 6 + ((st * 67) % Math.max(20, viewH - 12));
        const tw = 0.45 + 0.55 * Math.sin(animT * (2.6 + (st % 5)) + st * 1.7);
        const sr = (st % 5 === 0 ? 2.4 : 1.4) * (isSingleFull ? 1.15 : 0.95);
        ctx.fillStyle = starCols[st % starCols.length];
        ctx.globalAlpha = tw;
        ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
        if (st % 7 === 0) {
          ctx.fillRect(sx - sr * 2.2, sy - 0.5, sr * 4.4, 1);
          ctx.fillRect(sx - 0.5, sy - sr * 2.2, 1, sr * 4.4);
        }
      }
      ctx.globalAlpha = 1;

      // Occasional Shooting Star streak in upper sky!
      const shootPhase = (animT * 0.42) % 1;
      if (shootPhase < 0.25) {
        const p = shootPhase / 0.25;
        const ssx = W * 0.12 + p * W * 0.45;
        const ssy = yTop + 14 + p * (horizonY - yTop) * 0.5;
        ctx.strokeStyle = `rgba(254, 249, 195, ${(1 - p) * 0.85})`;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(ssx, ssy); ctx.lineTo(ssx - 36, ssy - 12); ctx.stroke();
      }
    } else if (tr.id === 'beach') {
      // 🏝️ KOOPA ILOILO BEACH: Cerulean Tropical Sky + Turquoise Ocean Waves + Tropical Island + Golden Sand!
      const sky = ctx.createLinearGradient(0, yTop, 0, horizonY);
      sky.addColorStop(0, '#0284c7');
      sky.addColorStop(0.45, '#38bdf8');
      sky.addColorStop(0.78, '#bae6fd');
      sky.addColorStop(1, '#fef3c7');
      ctx.fillStyle = sky;
      ctx.fillRect(0, yTop, W, horizonY - yTop);

      // Radiant Tropical Sun
      const sunX = W * 0.78;
      const sunY = yTop + (isSingleFull ? 44 : 25);
      ctx.fillStyle = 'rgba(254, 240, 138, 0.32)';
      ctx.beginPath(); ctx.arc(sunX, sunY, isSingleFull ? 46 : 30, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(sunX, sunY, isSingleFull ? 23 : 15, 0, Math.PI * 2); ctx.fill();

      // Bright Puffy Tropical Clouds
      [
        { ox: 0.16, y: isSingleFull ? 40 : 22, s: isSingleFull ? 0.98 : 0.7 },
        { ox: 0.52, y: isSingleFull ? 32 : 18, s: isSingleFull ? 0.86 : 0.62 }
      ].forEach((cl) => {
        const cx = ((W * cl.ox + skyShift * 0.2 + W * 6) % (W + 140)) - 70;
        const cy = yTop + cl.y;
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.beginPath();
        ctx.arc(cx - 18 * cl.s, cy + 4 * cl.s, 13 * cl.s, 0, Math.PI * 2);
        ctx.arc(cx, cy - 3 * cl.s, 17 * cl.s, 0, Math.PI * 2);
        ctx.arc(cx + 19 * cl.s, cy + 3 * cl.s, 13 * cl.s, 0, Math.PI * 2);
        ctx.fill();
      });

      // Distant Tropical Koopa Island & Volcanic Rock Silhouette
      const islX = ((W * 0.36 + skyShift * 0.38 + W * 6) % (W + 220)) - 110;
      const islSc = isSingleFull ? 1.1 : 0.76;
      const oceanTop = horizonY - (isSingleFull ? 26 : 16);
      ctx.save();
      ctx.translate(islX, oceanTop + 2);
      ctx.scale(islSc, islSc);
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.moveTo(-64, 0);
      ctx.quadraticCurveTo(-24, -44, 6, -30);
      ctx.quadraticCurveTo(36, -54, 72, 0);
      ctx.closePath();
      ctx.fill();
      // Koopa Shell Rock Dome on the beach horizon!
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.arc(98, 0, 26, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath(); ctx.arc(98, -6, 16, Math.PI, 0); ctx.fill();
      ctx.restore();

      // Animated Shimmering Turquoise Ocean Band along Horizon!
      const oceanGrad = ctx.createLinearGradient(0, oceanTop, 0, horizonY);
      oceanGrad.addColorStop(0, '#0284c7');
      oceanGrad.addColorStop(0.55, '#06b6d4');
      oceanGrad.addColorStop(1, '#22d3ee');
      ctx.fillStyle = oceanGrad;
      ctx.fillRect(0, oceanTop, W, horizonY - oceanTop);
      // Sparkling animated ocean waves & white surf foam line!
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)';
      ctx.lineWidth = 1.6;
      for (let wv = 0; wv < 9; wv++) {
        const wx = (((wv * 112 + skyShift * 0.65 + Math.sin(animT * 2.4 + wv) * 18) % (W + 80)) + W + 80) % (W + 80) - 40;
        const wy = oceanTop + 4 + (wv % 3) * ((horizonY - oceanTop - 6) / 3);
        ctx.beginPath();
        ctx.moveTo(wx - 22, wy);
        ctx.quadraticCurveTo(wx, wy - 3, wx + 22, wy);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fillRect(0, horizonY - 2, W, 2.5);

      // Base golden beach sand below horizon
      ctx.fillStyle = '#eab663';
      ctx.fillRect(0, horizonY, W, roadH);
    } else if (tr.id === 'snow') {
      // ❄️ FRAPPE VELVET SNOWLAND: Alpine Twilight Sky + Dancing Aurora Borealis + Jagged Snowy Peaks!
      const sky = ctx.createLinearGradient(0, yTop, 0, horizonY);
      sky.addColorStop(0, '#070f28');
      sky.addColorStop(0.42, '#132a52');
      sky.addColorStop(0.78, '#155e75');
      sky.addColorStop(1, '#67e8f9');
      ctx.fillStyle = sky;
      ctx.fillRect(0, yTop, W, horizonY - yTop);

      // Twinkling Winter Stars
      for (let st = 0; st < 18; st++) {
        const sx = (((st * 97 + skyShift * 0.14) % W) + W) % W;
        const sy = yTop + 6 + ((st * 29) % Math.max(14, (horizonY - yTop) * 0.55));
        ctx.fillStyle = `rgba(224, 242, 254, ${0.4 + 0.55 * Math.sin(animT * 3 + st)})`;
        ctx.beginPath(); ctx.arc(sx, sy, st % 3 === 0 ? 1.8 : 1.1, 0, Math.PI * 2); ctx.fill();
      }

      // Shimmering Animated Aurora Borealis Ribbons!
      const auroraColors = [
        'rgba(52, 211, 153, 0.24)',
        'rgba(34, 211, 238, 0.2)',
        'rgba(192, 132, 252, 0.18)'
      ];
      auroraColors.forEach((col, ai) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        const baseY = yTop + (horizonY - yTop) * (0.28 + ai * 0.16);
        ctx.moveTo(0, baseY);
        for (let x = 0; x <= W + 40; x += 40) {
          const wy = baseY + Math.sin(x * 0.009 + animT * (1.2 + ai * 0.35) + ai * 2) * (isSingleFull ? 16 : 10);
          ctx.lineTo(x, wy);
        }
        for (let x = W + 40; x >= 0; x -= 40) {
          const wy = baseY + (isSingleFull ? 28 : 17) + Math.sin(x * 0.009 + animT * (1.2 + ai * 0.35) + ai * 2 + 0.7) * (isSingleFull ? 14 : 8);
          ctx.lineTo(x, wy);
        }
        ctx.closePath();
        ctx.fill();
      });

      // Glowing Silver Crescent Moon
      const moonX = ((W * 0.8 + skyShift * 0.16 + W * 6) % (W + 120)) - 60;
      const moonY = yTop + (isSingleFull ? 38 : 22);
      const mr = isSingleFull ? 18 : 12;
      ctx.fillStyle = 'rgba(224, 242, 254, 0.25)';
      ctx.beginPath(); ctx.arc(moonX, moonY, mr * 1.7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f0f9ff';
      ctx.beginPath(); ctx.arc(moonX, moonY, mr, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0e2144';
      ctx.beginPath(); ctx.arc(moonX + mr * 0.42, moonY - mr * 0.22, mr * 0.85, 0, Math.PI * 2); ctx.fill();

      // Jagged Snow-Capped Alpine Mountain Range!
      ctx.fillStyle = '#1e3a5f';
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      for (let x = 0; x <= W + 56; x += 56) {
        const idxM = Math.floor((x - skyShift * 0.4) / 56);
        const peak = ((Math.abs(idxM * 37) % 10) / 10) * (isSingleFull ? 44 : 26) + (isSingleFull ? 20 : 12);
        ctx.lineTo(x, horizonY - peak);
      }
      ctx.lineTo(W, horizonY);
      ctx.closePath();
      ctx.fill();
      // Snowy glacier highlights along upper mountain ridge
      ctx.fillStyle = 'rgba(224, 242, 254, 0.78)';
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      for (let x = 0; x <= W + 56; x += 56) {
        const idxM = Math.floor((x - skyShift * 0.4) / 56);
        const peak = ((Math.abs(idxM * 37) % 10) / 10) * (isSingleFull ? 32 : 19) + (isSingleFull ? 10 : 6);
        ctx.lineTo(x, horizonY - peak);
      }
      ctx.lineTo(W, horizonY);
      ctx.closePath();
      ctx.fill();

      // Base powdery snowfield below horizon
      ctx.fillStyle = '#cbdcf5';
      ctx.fillRect(0, horizonY, W, roadH);
    } else {
      // 🍄 VELVET MEADOW RACEWAY: Vivid Sunny MK64 Sky, Cumulus Clouds, Peach's Castle & Emerald Rolling Hills!
      const sky = ctx.createLinearGradient(0, yTop, 0, horizonY);
      sky.addColorStop(0, '#1864d8');
      sky.addColorStop(0.42, '#4ba6fa');
      sky.addColorStop(0.82, '#9bd8ff');
      sky.addColorStop(1, '#e1f5fe');
      ctx.fillStyle = sky;
      ctx.fillRect(0, yTop, W, horizonY - yTop);

      // Warm Daytime Sun Glow
      const sunX = W * 0.82;
      const sunY = yTop + (isSingleFull ? 44 : 26);
      ctx.fillStyle = 'rgba(255, 250, 205, 0.26)';
      ctx.beginPath(); ctx.arc(sunX, sunY, isSingleFull ? 42 : 28, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff9c4';
      ctx.beginPath(); ctx.arc(sunX, sunY, isSingleFull ? 22 : 15, 0, Math.PI * 2); ctx.fill();

      // Fluffy N64 Cumulus Clouds drifting across the sky!
      const cloudDefs = [
        { ox: 0.14, y: isSingleFull ? 48 : 26, s: isSingleFull ? 1.0 : 0.72 },
        { ox: 0.46, y: isSingleFull ? 34 : 20, s: isSingleFull ? 0.88 : 0.64 },
        { ox: 0.72, y: isSingleFull ? 58 : 34, s: isSingleFull ? 0.92 : 0.68 }
      ];
      cloudDefs.forEach((cl) => {
        const cx = ((W * cl.ox + skyShift * 0.22 + W * 6) % (W + 140)) - 70;
        const cy = yTop + cl.y;
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.beginPath();
        ctx.arc(cx - 18 * cl.s, cy + 4 * cl.s, 13 * cl.s, 0, Math.PI * 2);
        ctx.arc(cx, cy - 3 * cl.s, 17 * cl.s, 0, Math.PI * 2);
        ctx.arc(cx + 19 * cl.s, cy + 3 * cl.s, 13 * cl.s, 0, Math.PI * 2);
        ctx.arc(cx + 4 * cl.s, cy + 7 * cl.s, 14 * cl.s, 0, Math.PI * 2);
        ctx.fill();
      });

      // Distant Emerald Mountain Range (Far Parallax Layer)
      ctx.fillStyle = '#2f9e44';
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      for (let x = 0; x <= W + 64; x += 64) {
        const mh = (isSingleFull ? 32 : 20) + Math.sin((x - skyShift * 0.45) * 0.012) * 18 + Math.cos((x - skyShift * 0.45) * 0.025) * 9;
        ctx.lineTo(x, horizonY - mh);
      }
      ctx.lineTo(W, horizonY);
      ctx.closePath();
      ctx.fill();

      // Princess Peach's Royal Castle Silhouette gleaming on the distant Royal Raceway hill!
      const castleX = ((W * 0.56 + skyShift * 0.45 + W * 6) % (W + 180)) - 90;
      const castleSc = isSingleFull ? 1.05 : 0.74;
      const castleBaseY = horizonY - (isSingleFull ? 24 : 15);
      ctx.save();
      ctx.translate(castleX, castleBaseY);
      ctx.scale(castleSc, castleSc);
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.2;
      ctx.fillRect(-34, -22, 68, 28);
      ctx.fillRect(-14, -44, 28, 30);
      ctx.fillRect(-36, -34, 12, 34);
      ctx.fillRect(24, -34, 12, 34);
      ctx.fillRect(-8, -62, 16, 26);
      ctx.fillStyle = '#e52521';
      [[-30, -34, 9, 16], [30, -34, 9, 16], [0, -62, 11, 22]].forEach(([tx, ty, tw, th]) => {
        ctx.beginPath();
        ctx.moveTo(tx - tw, ty);
        ctx.lineTo(tx, ty - th);
        ctx.lineTo(tx + tw, ty);
        ctx.closePath();
        ctx.fill();
      });
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.arc(0, -33, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fb7185';
      ctx.beginPath(); ctx.moveTo(0, -84); ctx.lineTo(12 + Math.sin(animT * 6) * 2, -80); ctx.lineTo(0, -76); ctx.closePath(); ctx.fill();
      ctx.restore();

      // Foreground Lush Emerald N64 Rolling Hills (Near Parallax Layer)
      ctx.fillStyle = '#228b3b';
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      for (let x = 0; x <= W + 56; x += 56) {
        const mh = (isSingleFull ? 18 : 11) + Math.sin((x - skyShift * 0.8) * 0.018 + 1.4) * 11 + Math.cos((x - skyShift * 0.8) * 0.036) * 5;
        ctx.lineTo(x, horizonY - mh);
      }
      ctx.lineTo(W, horizonY);
      ctx.closePath();
      ctx.fill();

      // Base bright emerald grass below horizon
      ctx.fillStyle = '#2b9348';
      ctx.fillRect(0, horizonY, W, roadH);
    }

    // 2. Pseudo-3D Mode-7 / Mario Kart 64 Road Projection (52 crisp depth bands!)
    const DRAW_DEPTH = 52;
    const segData = [];
    let curveAccum = 0;
    let dxAccum = 0;
    let hillAccum = 0;
    const baseSub = (camRacer.z % SEG_LEN) / SEG_LEN;
    const roadBaseW = isSingleFull ? 228 : 182;

    for (let n = 1; n <= DRAW_DEPTH; n++) {
      const idx = (curSegIdx + n) % NUM_SEGS;
      const seg = segs[idx];
      curveAccum += seg.curve * 0.52;
      dxAccum += curveAccum;
      hillAccum += seg.hill * (isSingleFull ? 2.6 : 1.9);

      const zDepth = n - baseSub;
      const scale = 1 / Math.max(0.55, zDepth * 0.235);
      const sy = horizonY + roadH * Math.min(1.06, 1 / Math.max(0.94, zDepth * 0.225)) - hillAccum * scale * 2.2;
      const roadW = Math.min(W * 0.96, roadBaseW * scale * boostZoom);
      const cx = W * 0.5 - camRacer.x * roadW * 0.58 + dxAccum * scale * 0.44;

      segData.push({ n, idx, seg, sy, cx, roadW, scale });
    }

    // Check if any Spiny Blue Shell is currently locking onto a racer
    const blueLockMap = {};
    shells.forEach((sh) => {
      if (sh.kind === 'blue' && sh.targetId) blueLockMap[sh.targetId] = sh;
    });

    // Draw road strips back-to-front (Painter's Algorithm!)
    for (let i = segData.length - 1; i > 0; i--) {
      const far = segData[i];
      const near = segData[i - 1];
      if (near.sy <= far.sy) continue;
      const band = Math.floor(far.idx / 2) % 2 === 0;
      const zone = far.seg.zone || 'normal';

      // A. Ground Terrain Strip (OMITTED on Starlight Rainbow Road so track truly floats in cosmic space!)
      if (!tr.noGround) {
        if (zone === 'water') {
          ctx.fillStyle = band ? '#06b6d4' : '#0891b2';
        } else if (zone === 'bridge') {
          ctx.fillStyle = band ? '#0c2747' : '#081d38';
        } else {
          ctx.fillStyle = band ? tr.groundCols[0] : tr.groundCols[1];
        }
        ctx.fillRect(0, far.sy, W, near.sy - far.sy + 1);
      } else {
        // Floating Cosmic Rainbow Road under-deck thickness rim!
        const underFar = far.sy + Math.max(2, 6 * far.scale);
        const underNear = near.sy + Math.max(2, 6 * near.scale);
        ctx.fillStyle = 'rgba(15, 6, 42, 0.82)';
        ctx.beginPath();
        ctx.moveTo(far.cx - far.roadW * 1.08, far.sy);
        ctx.lineTo(far.cx + far.roadW * 1.08, far.sy);
        ctx.lineTo(near.cx + near.roadW * 1.08, underNear);
        ctx.lineTo(near.cx - near.roadW * 1.08, underNear);
        ctx.closePath();
        ctx.fill();
        void underFar;
      }

      // B. Curbs / Starlight Energy Borders!
      const curbMult = tr.noGround ? 1.1 : 1.15;
      const curbNear = near.roadW * curbMult;
      const curbFar = far.roadW * curbMult;
      if (tr.noGround) {
        const railHue = (far.idx * 16 + animT * 140) % 360;
        ctx.fillStyle = band ? '#fef08a' : `hsl(${railHue}, 98%, 72%)`;
      } else if (zone === 'bridge') {
        ctx.fillStyle = band ? '#e0f2fe' : '#38bdf8';
      } else {
        ctx.fillStyle = band ? tr.curbCols[0] : tr.curbCols[1];
      }
      ctx.beginPath();
      ctx.moveTo(far.cx - curbFar, far.sy);
      ctx.lineTo(far.cx + curbFar, far.sy);
      ctx.lineTo(near.cx + curbNear, near.sy + 1);
      ctx.lineTo(near.cx - curbNear, near.sy + 1);
      ctx.closePath();
      ctx.fill();

      // C. Track-Specific Road Surface (Asphalt / Beach Sand / Shallow Lagoon / Slippery Ice / Frozen Bridge / Prismatic Rainbow!)
      const isStart = far.idx < 2;
      if (tr.noGround) {
        const rbHue = ((far.idx * 10 - animT * 52) % 360 + 360) % 360;
        ctx.fillStyle = `hsl(${rbHue}, 92%, ${band ? 56 : 49}%)`;
      } else if (zone === 'water') {
        ctx.fillStyle = band ? '#38bdf8' : '#0ea5e9';
      } else if (zone === 'ice') {
        ctx.fillStyle = band ? '#bae6fd' : '#7dd3fc';
      } else if (zone === 'bridge') {
        ctx.fillStyle = band ? '#38bdf8' : '#0284c7';
      } else {
        ctx.fillStyle = band ? tr.roadCols[0] : tr.roadCols[1];
      }
      ctx.beginPath();
      ctx.moveTo(far.cx - far.roadW, far.sy);
      ctx.lineTo(far.cx + far.roadW, far.sy);
      ctx.lineTo(near.cx + near.roadW, near.sy + 1);
      ctx.lineTo(near.cx - near.roadW, near.sy + 1);
      ctx.closePath();
      ctx.fill();

      // Special Surface Detail Overlays (Water Ripples / Ice Crystal Sheen / Rainbow Prismatic Tile Grid!)
      if (zone === 'water' && !isStart && far.idx % 3 === 0) {
        const ripX = Math.sin(animT * 5 + far.idx) * far.roadW * 0.22;
        ctx.fillStyle = 'rgba(224, 242, 254, 0.45)';
        ctx.beginPath();
        ctx.moveTo(far.cx + ripX - far.roadW * 0.55, far.sy);
        ctx.lineTo(far.cx + ripX + far.roadW * 0.55, far.sy);
        ctx.lineTo(near.cx + ripX + near.roadW * 0.5, near.sy);
        ctx.lineTo(near.cx + ripX - near.roadW * 0.5, near.sy);
        ctx.closePath();
        ctx.fill();
      } else if (zone === 'ice' && !isStart && band) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
        ctx.beginPath();
        ctx.moveTo(far.cx - far.roadW * 0.62, far.sy);
        ctx.lineTo(far.cx - far.roadW * 0.28, far.sy);
        ctx.lineTo(near.cx - near.roadW * 0.14, near.sy + 1);
        ctx.lineTo(near.cx - near.roadW * 0.48, near.sy + 1);
        ctx.closePath();
        ctx.fill();
      } else if (tr.noGround && !isStart) {
        // Luminous Rainbow Road translucent glass grid lines
        ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
        [-0.45, 0.45].forEach((lane) => {
          ctx.beginPath();
          ctx.moveTo(far.cx + lane * far.roadW - far.roadW * 0.02, far.sy);
          ctx.lineTo(far.cx + lane * far.roadW + far.roadW * 0.02, far.sy);
          ctx.lineTo(near.cx + lane * near.roadW + near.roadW * 0.02, near.sy + 1);
          ctx.lineTo(near.cx + lane * near.roadW - near.roadW * 0.02, near.sy + 1);
          ctx.closePath();
          ctx.fill();
        });
      }

      // Crisp White Road Edge Lines
      ctx.fillStyle = tr.noGround ? 'rgba(255,255,255,0.88)' : 'rgba(255,255,255,0.75)';
      [-1, 1].forEach((side) => {
        ctx.beginPath();
        ctx.moveTo(far.cx + side * far.roadW * 0.94, far.sy);
        ctx.lineTo(far.cx + side * far.roadW * 0.99, far.sy);
        ctx.lineTo(near.cx + side * near.roadW * 0.99, near.sy + 1);
        ctx.lineTo(near.cx + side * near.roadW * 0.94, near.sy + 1);
        ctx.closePath();
        ctx.fill();
      });

      // Authentic 8-Square Checkered Start/Finish Line at seg 0..1!
      if (isStart) {
        const cols = 8;
        for (let sq = 0; sq < cols; sq++) {
          const t0 = -1 + (sq / cols) * 2;
          const t1 = -1 + ((sq + 1) / cols) * 2;
          ctx.fillStyle = (sq + far.idx) % 2 === 0 ? '#ffffff' : '#111827';
          ctx.beginPath();
          ctx.moveTo(far.cx + t0 * far.roadW, far.sy);
          ctx.lineTo(far.cx + t1 * far.roadW, far.sy);
          ctx.lineTo(near.cx + t1 * near.roadW, near.sy + 1);
          ctx.lineTo(near.cx + t0 * near.roadW, near.sy + 1);
          ctx.closePath();
          ctx.fill();
        }
      } else if (band) {
        // Dashed Center Lane Stripe
        ctx.fillStyle = tr.centerStripe;
        ctx.beginPath();
        ctx.moveTo(far.cx - far.roadW * 0.028, far.sy);
        ctx.lineTo(far.cx + far.roadW * 0.028, far.sy);
        ctx.lineTo(near.cx + near.roadW * 0.032, near.sy + 1);
        ctx.lineTo(near.cx - near.roadW * 0.032, near.sy + 1);
        ctx.closePath();
        ctx.fill();
      }

      // Striped Golden / Rainbow MK64 Boost Zipper Pads & Mega Star-Chevron Turbo Strips!
      if (far.seg.boost) {
        const padW = far.seg.boostWide ? 0.78 : 0.46;
        const hue = (animT * 300 + far.idx * 26) % 360;
        ctx.fillStyle = tr.noGround ? `hsl(${(hue + 50) % 360}, 98%, 62%)` : `hsl(${hue}, 96%, 58%)`;
        ctx.beginPath();
        ctx.moveTo(far.cx - far.roadW * padW, far.sy);
        ctx.lineTo(far.cx + far.roadW * padW, far.sy);
        ctx.lineTo(near.cx + near.roadW * padW, near.sy + 1);
        ctx.lineTo(near.cx - near.roadW * padW, near.sy + 1);
        ctx.closePath();
        ctx.fill();
        // Bright Golden / Starlight Zipper Chevrons!
        ctx.fillStyle = tr.noGround ? '#ffffff' : '#fff9c4';
        const midY = (far.sy + near.sy) * 0.5;
        const midX = (far.cx + near.cx) * 0.5;
        const midW = (far.roadW + near.roadW) * (far.seg.boostWide ? 0.34 : 0.22);
        ctx.beginPath();
        ctx.moveTo(midX, far.sy);
        ctx.lineTo(midX + midW, near.sy);
        ctx.lineTo(midX + midW * 0.45, near.sy);
        ctx.lineTo(midX, midY);
        ctx.lineTo(midX - midW * 0.45, near.sy);
        ctx.lineTo(midX - midW, near.sy);
        ctx.closePath();
        ctx.fill();
        if (tr.noGround && far.scale > 0.22) {
          drawSparkleStar(ctx, midX, midY, Math.max(3.5, Math.min(11, 6.5 * far.scale)), '#fef08a', animT * 8 + far.idx);
        }
      }

      // Classic MK64 Trick Jump Ramp!
      if (far.seg.ramp) {
        const lift = Math.min(24, 15 * far.scale);
        ctx.fillStyle = tr.id === 'beach' ? '#fb923c' : tr.id === 'snow' ? '#38bdf8' : tr.id === 'rainbow' ? '#ec4899' : '#f59e0b';
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(far.cx - far.roadW * 0.58, far.sy - lift);
        ctx.lineTo(far.cx + far.roadW * 0.58, far.sy - lift);
        ctx.lineTo(near.cx + near.roadW * 0.58, near.sy + 1);
        ctx.lineTo(near.cx - near.roadW * 0.58, near.sy + 1);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Guardrail Railings (Wooden/White on Meadow/Beach, Ice-Crystal on Snowland Bridges, Glowing Neon Starlight Rails on Rainbow Road!)
      if (far.seg.railing && far.scale > 0.13) {
        const railH = Math.min(26, (tr.noGround ? 12 : 15) * far.scale);
        const railNearH = Math.min(28, (tr.noGround ? 12 : 15) * near.scale);
        const railMult = tr.noGround ? 1.11 : 1.19;
        [-1, 1].forEach((side) => {
          const fx = far.cx + side * far.roadW * railMult;
          const nx = near.cx + side * near.roadW * railMult;
          ctx.strokeStyle = tr.noGround
            ? (band ? '#fef08a' : '#38bdf8')
            : zone === 'bridge'
              ? (band ? '#e0f2fe' : '#38bdf8')
              : (band ? '#ffffff' : '#e2e8f0');
          ctx.lineWidth = Math.max(1.5, Math.min(5, 3 * far.scale));
          ctx.beginPath();
          ctx.moveTo(fx, far.sy - railH * 0.72);
          ctx.lineTo(nx, near.sy - railNearH * 0.72);
          ctx.stroke();
          if (far.idx % 2 === 0) {
            ctx.strokeStyle = tr.noGround ? '#c084fc' : zone === 'bridge' ? '#7dd3fc' : '#92400e';
            ctx.lineWidth = Math.max(1.5, Math.min(4.5, 2.6 * far.scale));
            ctx.beginPath();
            ctx.moveTo(fx, far.sy);
            ctx.lineTo(fx, far.sy - railH);
            ctx.stroke();
          }
        });
      }

      // Corner Directional Chevron Signs (`>>>` / `<<<`) on outside of sharp turns!
      if (far.seg.chevronDir !== 0 && far.scale > 0.15) {
        const outSide = -far.seg.chevronDir;
        const sx = far.cx + outSide * far.roadW * 1.32;
        const sw = Math.min(28, 16 * far.scale);
        const sh = Math.min(22, 12 * far.scale);
        ctx.fillStyle = tr.noGround ? '#c084fc' : '#78350f';
        ctx.fillRect(sx - 1.5, far.sy - sh * 1.5, 3, sh * 1.5);
        ctx.fillStyle = tr.noGround ? '#38bdf8' : '#facc15';
        ctx.strokeStyle = tr.noGround ? '#ffffff' : '#111827';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.roundRect(sx - sw * 0.5, far.sy - sh * 2.1, sw, sh, 3); ctx.fill(); ctx.stroke();
        if (sw > 10) {
          ctx.fillStyle = tr.noGround ? '#ffffff' : '#111827';
          ctx.font = `900 ${Math.round(sh * 0.75)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(far.seg.chevronDir > 0 ? '»' : '«', sx, far.sy - sh * 1.6);
        }
      }

      // Roadside Track-Specific 3D Scenery Props!
      if (far.seg.prop && far.scale > 0.13) {
        const treeS = Math.min(isSingleFull ? 68 : 50, (isSingleFull ? 28 : 21) * far.scale);
        [-1, 1].forEach((side) => {
          const px = far.cx + side * (far.roadW * (tr.noGround ? 1.52 : 1.44));
          const prop = far.seg.prop;
          if (prop === 'pine') {
            ctx.fillStyle = '#78350f';
            ctx.fillRect(px - treeS * 0.13, far.sy - treeS * 0.55, treeS * 0.26, treeS * 0.55);
            ctx.fillStyle = '#15803d';
            ctx.beginPath();
            ctx.moveTo(px - treeS * 0.56, far.sy - treeS * 0.42);
            ctx.lineTo(px, far.sy - treeS * 1.48);
            ctx.lineTo(px + treeS * 0.56, far.sy - treeS * 0.42);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#22c55e';
            ctx.beginPath();
            ctx.moveTo(px - treeS * 0.42, far.sy - treeS * 0.78);
            ctx.lineTo(px, far.sy - treeS * 1.56);
            ctx.lineTo(px + treeS * 0.42, far.sy - treeS * 0.78);
            ctx.closePath(); ctx.fill();
          } else if (prop === 'bush') {
            ctx.fillStyle = '#16a34a';
            ctx.beginPath();
            ctx.arc(px - treeS * 0.22, far.sy - treeS * 0.24, treeS * 0.28, 0, Math.PI * 2);
            ctx.arc(px + treeS * 0.2, far.sy - treeS * 0.24, treeS * 0.28, 0, Math.PI * 2);
            ctx.arc(px, far.sy - treeS * 0.4, treeS * 0.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fde047';
            ctx.beginPath(); ctx.arc(px - treeS * 0.12, far.sy - treeS * 0.35, Math.max(2, treeS * 0.08), 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fb7185';
            ctx.beginPath(); ctx.arc(px + treeS * 0.14, far.sy - treeS * 0.26, Math.max(2, treeS * 0.08), 0, Math.PI * 2); ctx.fill();
          } else if (prop === 'flower') {
            // Vivid Meadow Wildflower Patch!
            ctx.fillStyle = '#15803d';
            ctx.beginPath(); ctx.ellipse(px, far.sy - treeS * 0.12, treeS * 0.46, treeS * 0.18, 0, 0, Math.PI * 2); ctx.fill();
            const fCols = ['#fb7185', '#facc15', '#ffffff', '#f472b6'];
            for (let fl = 0; fl < 4; fl++) {
              const fx = px + (fl - 1.5) * treeS * 0.22;
              const fy = far.sy - treeS * (0.24 + (fl % 2) * 0.12);
              ctx.fillStyle = fCols[(fl + far.idx) % fCols.length];
              ctx.beginPath(); ctx.arc(fx, fy, Math.max(2.5, treeS * 0.12), 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#fef08a';
              ctx.beginPath(); ctx.arc(fx, fy, Math.max(1.2, treeS * 0.05), 0, Math.PI * 2); ctx.fill();
            }
          } else if (prop === 'palm') {
            // Swaying Tropical Beach Palm Tree with Curved Trunk, Lush Fronds & Coconuts!
            const sway = Math.sin(animT * 2.4 + far.idx) * treeS * 0.08;
            const topX = px + side * -treeS * 0.16 + sway;
            const topY = far.sy - treeS * 1.48;
            ctx.strokeStyle = '#92400e';
            ctx.lineWidth = Math.max(3, treeS * 0.18);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(px, far.sy);
            ctx.quadraticCurveTo(px + side * treeS * 0.16, far.sy - treeS * 0.72, topX, topY);
            ctx.stroke();
            // 5 Radiating Green Palm Fronds
            ctx.strokeStyle = '#16a34a';
            ctx.lineWidth = Math.max(2.5, treeS * 0.15);
            [-2.2, -1.2, -0.35, 0.45, 1.3].forEach((fa) => {
              const fx = topX + Math.cos(fa) * treeS * 0.66;
              const fy = topY + Math.sin(fa) * treeS * 0.46 + treeS * 0.18;
              ctx.beginPath();
              ctx.moveTo(topX, topY);
              ctx.quadraticCurveTo((topX + fx) * 0.5, topY - treeS * 0.22, fx, fy);
              ctx.stroke();
            });
            // Coconuts under crown
            ctx.fillStyle = '#78350f';
            ctx.beginPath();
            ctx.arc(topX - treeS * 0.08, topY + treeS * 0.1, Math.max(2, treeS * 0.09), 0, Math.PI * 2);
            ctx.arc(topX + treeS * 0.08, topY + treeS * 0.12, Math.max(2, treeS * 0.09), 0, Math.PI * 2);
            ctx.fill();
          } else if (prop === 'umbrella') {
            // Striped Colorful Beach Umbrella!
            const tilt = side * -0.18;
            ctx.save();
            ctx.translate(px, far.sy);
            ctx.rotate(tilt);
            ctx.fillStyle = '#e2e8f0';
            ctx.fillRect(-1.8, -treeS * 1.05, 3.6, treeS * 1.05);
            const uCol = far.idx % 30 === 0 ? '#ef4444' : '#06b6d4';
            ctx.fillStyle = uCol;
            ctx.beginPath(); ctx.arc(0, -treeS * 0.92, treeS * 0.58, Math.PI, 0); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(0, -treeS * 0.92, treeS * 0.58, Math.PI * 1.28, Math.PI * 1.72); ctx.lineTo(0, -treeS * 0.92); ctx.closePath(); ctx.fill();
            ctx.restore();
          } else if (prop === 'tiki_flag') {
            ctx.fillStyle = '#b45309';
            ctx.fillRect(px - 2, far.sy - treeS * 1.25, 4, treeS * 1.25);
            ctx.fillStyle = far.idx % 8 === 0 ? '#fb7185' : '#22d3ee';
            ctx.beginPath();
            ctx.moveTo(px + 2, far.sy - treeS * 1.25);
            ctx.lineTo(px + side * -treeS * 0.55, far.sy - treeS * 1.05 + Math.sin(animT * 7 + far.idx) * 2.5);
            ctx.lineTo(px + 2, far.sy - treeS * 0.85);
            ctx.closePath(); ctx.fill();
          } else if (prop === 'snow_pine') {
            // Snow-Draped Alpine Pine Tree!
            ctx.fillStyle = '#475569';
            ctx.fillRect(px - treeS * 0.13, far.sy - treeS * 0.55, treeS * 0.26, treeS * 0.55);
            ctx.fillStyle = '#0f766e';
            ctx.beginPath();
            ctx.moveTo(px - treeS * 0.58, far.sy - treeS * 0.4);
            ctx.lineTo(px, far.sy - treeS * 1.52);
            ctx.lineTo(px + treeS * 0.58, far.sy - treeS * 0.4);
            ctx.closePath(); ctx.fill();
            // Thick white snow cap on top half!
            ctx.fillStyle = '#f8fafc';
            ctx.beginPath();
            ctx.moveTo(px - treeS * 0.36, far.sy - treeS * 0.92);
            ctx.lineTo(px, far.sy - treeS * 1.56);
            ctx.lineTo(px + treeS * 0.36, far.sy - treeS * 0.92);
            ctx.closePath(); ctx.fill();
          } else if (prop === 'aurora_lamp') {
            // Glowing Alpine Trail Lantern!
            ctx.fillStyle = '#334155';
            ctx.fillRect(px - 2.2, far.sy - treeS * 1.15, 4.4, treeS * 1.15);
            ctx.fillStyle = 'rgba(254, 240, 138, 0.32)';
            ctx.beginPath(); ctx.arc(px, far.sy - treeS * 1.15, treeS * 0.34, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fef08a';
            ctx.beginPath(); ctx.arc(px, far.sy - treeS * 1.15, Math.max(3, treeS * 0.15), 0, Math.PI * 2); ctx.fill();
          } else if (prop === 'neon_pillar') {
            // Floating Cosmic Neon Crystal Obelisk hovering beside Rainbow Road!
            const bob = Math.sin(animT * 3 + far.idx) * 5 * far.scale;
            const pHue = (far.idx * 24 + animT * 80) % 360;
            ctx.fillStyle = `hsla(${pHue}, 95%, 64%, 0.78)`;
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = Math.max(1, 1.5 * far.scale);
            ctx.beginPath();
            ctx.moveTo(px, far.sy - treeS * 1.55 + bob);
            ctx.lineTo(px + treeS * 0.24, far.sy - treeS * 0.75 + bob);
            ctx.lineTo(px, far.sy - treeS * 0.2 + bob);
            ctx.lineTo(px - treeS * 0.24, far.sy - treeS * 0.75 + bob);
            ctx.closePath(); ctx.fill(); ctx.stroke();
          } else if (prop === 'floating_star') {
            // Giant Spinning Golden Star hovering in space beside Rainbow Road!
            const bob = Math.sin(animT * 3.5 + far.idx) * 6 * far.scale;
            drawSparkleStar(ctx, px, far.sy - treeS * 1.1 + bob, Math.max(5, treeS * 0.44), '#fef08a', animT * 2.5 + far.idx);
          } else if (prop === 'banner') {
            ctx.fillStyle = '#cbd5e1';
            ctx.fillRect(px - 2, far.sy - treeS * 1.25, 4, treeS * 1.25);
            ctx.fillStyle = far.idx % 8 === 0 ? '#e52521' : '#2563eb';
            ctx.beginPath();
            ctx.moveTo(px + 2, far.sy - treeS * 1.25);
            ctx.lineTo(px + side * -treeS * 0.55, far.sy - treeS * 1.05 + Math.sin(animT * 7 + far.idx) * 2);
            ctx.lineTo(px + 2, far.sy - treeS * 0.85);
            ctx.closePath(); ctx.fill();
          }
        });
      }

      // Overhead Scenic Landmarks: Velvet Meadow Stone Castle Arches & Rainbow Road Twinkling Star Gates!
      if (far.seg.arch === 'stone' && far.scale > 0.12) {
        const archH = Math.min(isSingleFull ? 128 : 94, (isSingleFull ? 64 : 46) * far.scale);
        const postW = Math.max(6, Math.min(22, 12 * far.scale));
        const leftX = far.cx - far.roadW * 1.16;
        const rightX = far.cx + far.roadW * 1.16;
        const spanW = rightX - leftX;
        const topY = far.sy - archH;
        // Twin Stone Pillars
        ctx.fillStyle = '#e2e8f0';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = Math.max(1.2, 2 * far.scale);
        [leftX, rightX].forEach((px) => {
          ctx.fillRect(px - postW * 0.5, topY, postW, archH);
          ctx.strokeRect(px - postW * 0.5, topY, postW, archH);
        });
        // Arched Masonry Span Overhead
        const beamH = Math.max(8, archH * 0.24);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(leftX - postW * 0.5, topY - beamH * 0.5, spanW + postW, beamH);
        ctx.strokeRect(leftX - postW * 0.5, topY - beamH * 0.5, spanW + postW, beamH);
        // Golden Royal Crest Keystone
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.arc(far.cx, topY, Math.max(4, beamH * 0.42), 0, Math.PI * 2); ctx.fill();
      } else if (far.seg.arch === 'star_gate' && far.scale > 0.12) {
        const archH = Math.min(isSingleFull ? 132 : 96, (isSingleFull ? 66 : 48) * far.scale);
        const leftX = far.cx - far.roadW * 1.14;
        const rightX = far.cx + far.roadW * 1.14;
        const gateHue = (animT * 140 + far.idx * 25) % 360;
        ctx.save();
        ctx.strokeStyle = `hsl(${gateHue}, 98%, 68%)`;
        ctx.lineWidth = Math.max(2.5, Math.min(9, 5.2 * far.scale));
        ctx.beginPath();
        ctx.moveTo(leftX, far.sy);
        ctx.lineTo(leftX, far.sy - archH * 0.55);
        ctx.quadraticCurveTo(far.cx, far.sy - archH * 1.38, rightX, far.sy - archH * 0.55);
        ctx.lineTo(rightX, far.sy);
        ctx.stroke();
        // 5 Twinkling Golden Stars along the Cosmic Star Gate!
        for (let gs = 0; gs < 5; gs++) {
          const u = gs / 4;
          const sx = (1 - u) * (1 - u) * leftX + 2 * (1 - u) * u * far.cx + u * u * rightX;
          const sy = (1 - u) * (1 - u) * (far.sy - archH * 0.55) + 2 * (1 - u) * u * (far.sy - archH * 1.38) + u * u * (far.sy - archH * 0.55);
          drawSparkleStar(ctx, sx, sy, Math.max(3.5, Math.min(12, 6.8 * far.scale)), '#fef08a', animT * 5 + gs);
        }
        ctx.restore();
      }

      // Iconic Start/Finish Checkerboard Arch Banner right over Segment 0!
      if (far.idx === 0 && far.scale > 0.12) {
        const archH = Math.min(isSingleFull ? 132 : 96, (isSingleFull ? 66 : 48) * far.scale);
        const postW = Math.max(5, Math.min(18, 9 * far.scale));
        const leftX = far.cx - far.roadW * 1.12;
        const rightX = far.cx + far.roadW * 1.12;
        const bannerH = Math.max(10, archH * 0.28);

        // Twin Track-Themed Striped Support Towers
        [leftX, rightX].forEach((px) => {
          ctx.fillStyle = tr.postCols[0];
          ctx.fillRect(px - postW * 0.5, far.sy - archH, postW, archH);
          ctx.fillStyle = tr.postCols[1];
          for (let s = 0; s < 4; s++) {
            ctx.fillRect(px - postW * 0.5, far.sy - archH + s * (archH * 0.25), postW, archH * 0.12);
          }
        });
        // Checkered Top Gantry Arch
        const gx = leftX - postW * 0.5;
        const gw = rightX - leftX + postW;
        const gy = far.sy - archH - bannerH * 0.4;
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = tr.accent;
        ctx.lineWidth = Math.max(1.5, 2.2 * far.scale);
        ctx.fillRect(gx, gy, gw, bannerH);
        ctx.strokeRect(gx, gy, gw, bannerH);
        const checks = 14;
        const cw = gw / checks;
        const ch = Math.max(3, bannerH * 0.22);
        for (let c2 = 0; c2 < checks; c2++) {
          ctx.fillStyle = c2 % 2 === 0 ? '#ffffff' : '#111827';
          ctx.fillRect(gx + c2 * cw, gy, cw + 0.5, ch);
          ctx.fillStyle = c2 % 2 === 1 ? '#ffffff' : '#111827';
          ctx.fillRect(gx + c2 * cw, gy + bannerH - ch, cw + 0.5, ch);
        }
        if (bannerH > 13) {
          ctx.fillStyle = tr.accent;
          ctx.font = `900 ${Math.round(bannerH * 0.46)}px "Plus Jakarta Sans", sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(tr.gantryText, far.cx, gy + bannerH * 0.52);
        }
      }

      // Floating 3D Spinning Gold Coins!
      trackCoins.forEach((cn) => {
        if (cn.respawnT > 0) return;
        const cSeg = Math.floor(cn.z / SEG_LEN) % NUM_SEGS;
        if (cSeg === far.idx && far.scale > 0.16) {
          const cxp = far.cx + cn.x * far.roadW * 0.8;
          const cr = Math.max(4, Math.min(18, 9 * far.scale));
          const spinW = Math.max(0.28, Math.abs(Math.cos(animT * 6 + cn.z)));
          ctx.fillStyle = '#facc15';
          ctx.strokeStyle = '#fffbeb';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(cxp, far.sy - cr * 1.25, cr * spinW, cr, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      });

      // Track-Unique 3D Road Hazards (Scuttling Beach Crabs, Jolly Snowmen, Cosmic Star-Chomps!)
      for (let hi = 0; hi < hazards.length; hi++) {
        const hz = hazards[hi];
        if (hz.respawnT > 0 || hz.segIdx !== far.idx || far.scale <= 0.14) continue;
        const hx = far.cx + hz.x * far.roadW * 0.82;
        const hs = Math.max(7, Math.min(isSingleFull ? 32 : 25, (isSingleFull ? 16 : 13) * far.scale));
        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.34)';
        ctx.beginPath(); ctx.ellipse(hx, far.sy, hs * 1.05, hs * 0.3, 0, 0, Math.PI * 2); ctx.fill();

        if (hz.kind === 'crab') {
          // 🦀 Scuttling Red Beach Crab with Snapping Claws & Googly Stalk Eyes!
          const snap = Math.sin(animT * 12 + hz.phase) * hs * 0.2;
          ctx.strokeStyle = '#b91c1c';
          ctx.lineWidth = Math.max(1.5, hs * 0.16);
          [-1, 1].forEach((side) => {
            for (let lg = 0; lg < 3; lg++) {
              const ly = far.sy - hs * (0.28 + lg * 0.12) + Math.sin(animT * 14 + lg + side) * 2;
              ctx.beginPath();
              ctx.moveTo(hx + side * hs * 0.6, far.sy - hs * 0.45);
              ctx.lineTo(hx + side * hs * (1.1 + lg * 0.12), ly);
              ctx.stroke();
            }
          });
          // Shell Body
          ctx.fillStyle = '#ef4444';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = Math.max(1.2, hs * 0.12);
          ctx.beginPath(); ctx.ellipse(hx, far.sy - hs * 0.56, hs * 0.85, hs * 0.54, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // Raised Snapping Claws
          ctx.fillStyle = '#f97316';
          [-1, 1].forEach((side) => {
            ctx.beginPath(); ctx.arc(hx + side * hs * 0.78, far.sy - hs * 1.05 + snap * side, hs * 0.28, 0, Math.PI * 2); ctx.fill();
          });
          // Stalk Eyes
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(hx - hs * 0.28, far.sy - hs * 0.96, hs * 0.2, 0, Math.PI * 2);
          ctx.arc(hx + hs * 0.28, far.sy - hs * 0.96, hs * 0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(hx - hs * 0.28, far.sy - hs * 0.96, hs * 0.09, 0, Math.PI * 2);
          ctx.arc(hx + hs * 0.28, far.sy - hs * 0.96, hs * 0.09, 0, Math.PI * 2);
          ctx.fill();
        } else if (hz.kind === 'snowman') {
          // ⛄ MK64 Frappe Snowland Jolly Snowman with Top Hat, Carrot Nose & Red Scarf!
          const sway = Math.sin(animT * 3 + hz.phase) * hs * 0.08;
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = '#93c5fd';
          ctx.lineWidth = Math.max(1.2, hs * 0.12);
          ctx.beginPath(); ctx.arc(hx, far.sy - hs * 0.65, hs * 0.74, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(hx + sway, far.sy - hs * 1.52, hs * 0.52, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // Red Scarf
          ctx.fillStyle = '#e52521';
          ctx.fillRect(hx + sway - hs * 0.45, far.sy - hs * 1.12, hs * 0.9, hs * 0.2);
          // Orange Carrot Nose & Coal Eyes
          ctx.fillStyle = '#f97316';
          ctx.beginPath();
          ctx.moveTo(hx + sway, far.sy - hs * 1.52);
          ctx.lineTo(hx + sway + hs * 0.48, far.sy - hs * 1.44);
          ctx.lineTo(hx + sway, far.sy - hs * 1.38);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(hx + sway - hs * 0.18, far.sy - hs * 1.64, hs * 0.09, 0, Math.PI * 2);
          ctx.arc(hx + sway + hs * 0.16, far.sy - hs * 1.64, hs * 0.09, 0, Math.PI * 2);
          ctx.fill();
          // Mini Black Top Hat
          ctx.fillRect(hx + sway - hs * 0.42, far.sy - hs * 2.02, hs * 0.84, hs * 0.14);
          ctx.fillRect(hx + sway - hs * 0.28, far.sy - hs * 2.42, hs * 0.56, hs * 0.44);
        } else if (hz.kind === 'star_orb') {
          // 💫 Glowing Cosmic Star-Chomp Orb patrolling Rainbow Road!
          const hoverY = far.sy - hs * 1.05 + Math.sin(animT * 7 + hz.phase) * 3;
          ctx.save();
          ctx.fillStyle = 'rgba(168, 85, 247, 0.35)';
          ctx.beginPath(); ctx.arc(hx, hoverY, hs * 1.18, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#1e1b4b';
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = Math.max(1.8, hs * 0.18);
          ctx.beginPath(); ctx.arc(hx, hoverY, hs * 0.82, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // Fierce Golden Glowing Eyes
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(hx - hs * 0.26, hoverY - hs * 0.15, hs * 0.18, 0, Math.PI * 2);
          ctx.arc(hx + hs * 0.26, hoverY - hs * 0.15, hs * 0.18, 0, Math.PI * 2);
          ctx.fill();
          drawSparkleStar(ctx, hx, hoverY - hs * 0.88, Math.max(3, hs * 0.36), '#f472b6', animT * 8);
          ctx.restore();
        }
      }

      // Floating Rotating Translucent Rainbow/Gold `?` Item Boxes!
      for (let ib = 0; ib < itemBoxes.length; ib++) {
        const box = itemBoxes[ib];
        if (box.segIdx !== far.idx || box.respawnT > 0 || far.scale <= 0.15) continue;
        const boxS = Math.min(isSingleFull ? 34 : 26, (isSingleFull ? 18 : 13.5) * far.scale);
        const bx = far.cx + box.x * far.roadW * 0.86;
        const by = far.sy - boxS * 1.15 + Math.sin(animT * 5.2 + box.phase) * 3.5;
        const rot = animT * 2.4 + box.phase;
        const hue = (animT * 140 + box.phase * 70) % 360;

        ctx.save();
        ctx.translate(bx, by);
        ctx.save();
        ctx.rotate(rot);
        ctx.fillStyle = `hsla(${hue}, 92%, 62%, 0.44)`;
        ctx.strokeStyle = `hsl(${(hue + 55) % 360}, 98%, 78%)`;
        ctx.lineWidth = Math.max(1.5, 2.2 * far.scale);
        ctx.beginPath();
        ctx.roundRect(-boxS * 0.5, -boxS * 0.5, boxS, boxS, 4);
        ctx.fill();
        ctx.stroke();
        ctx.rotate(-rot * 1.7);
        ctx.strokeStyle = 'rgba(255, 249, 196, 0.88)';
        ctx.lineWidth = Math.max(1, 1.4 * far.scale);
        ctx.strokeRect(-boxS * 0.34, -boxS * 0.34, boxS * 0.68, boxS * 0.68);
        ctx.restore();
        if (boxS > 10) {
          ctx.font = `900 ${Math.round(boxS * 0.74)}px "Plus Jakarta Sans", sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineWidth = 2.6;
          ctx.strokeStyle = '#1e1b4b';
          ctx.strokeText('?', 0, 1);
          ctx.fillStyle = '#ffffff';
          ctx.fillText('?', 0, 1);
        }
        ctx.restore();
      }

      // Shattered Item Box & Shell Crystal Shards on this segment!
      fxShards.forEach((sh) => {
        const sSeg = Math.floor(sh.z / SEG_LEN) % NUM_SEGS;
        if (sSeg === far.idx && far.scale > 0.14) {
          const sx = far.cx + sh.x * far.roadW * 0.82;
          const sy = far.sy - sh.y * far.scale * 0.7;
          const sz = Math.max(2.5, sh.size * far.scale);
          ctx.save();
          ctx.globalAlpha = Math.max(0, sh.life / sh.maxLife);
          ctx.fillStyle = sh.col;
          ctx.translate(sx, sy);
          ctx.rotate(animT * 14 + sh.size);
          ctx.fillRect(-sz * 0.5, -sz * 0.5, sz, sz);
          ctx.restore();
        }
      });

      // Physical 3D Banana Peels on the Road!
      bananas.forEach((bn) => {
        const bSeg = Math.floor(bn.z / SEG_LEN) % NUM_SEGS;
        if (bSeg === far.idx && far.scale > 0.15) {
          const bx = far.cx + bn.x * far.roadW * 0.8;
          const bs = Math.max(6, Math.min(24, 12 * far.scale));
          ctx.fillStyle = 'rgba(0,0,0,0.34)';
          ctx.beginPath(); ctx.ellipse(bx, far.sy, bs * 0.9, bs * 0.28, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#facc15';
          ctx.strokeStyle = '#713f12';
          ctx.lineWidth = Math.max(1.2, bs * 0.12);
          ctx.beginPath();
          ctx.moveTo(bx, far.sy - bs * 1.1);
          ctx.quadraticCurveTo(bx - bs * 0.95, far.sy - bs * 0.25, bx - bs * 0.75, far.sy);
          ctx.lineTo(bx - bs * 0.15, far.sy - bs * 0.25);
          ctx.lineTo(bx + bs * 0.15, far.sy - bs * 0.25);
          ctx.lineTo(bx + bs * 0.75, far.sy);
          ctx.quadraticCurveTo(bx + bs * 0.95, far.sy - bs * 0.25, bx, far.sy - bs * 1.1);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#78350f';
          ctx.fillRect(bx - bs * 0.12, far.sy - bs * 1.24, bs * 0.24, bs * 0.22);
        }
      });

      // Physical 3D Flying Shells (Green Shells, Red Homing Shells, Spiny Blue Shells!)
      shells.forEach((sh) => {
        const sSeg = Math.floor(sh.z / SEG_LEN) % NUM_SEGS;
        if (sSeg === far.idx && far.scale > 0.13) {
          const sx = far.cx + sh.x * far.roadW * 0.8;
          const sr = Math.max(6, Math.min(24, 12 * far.scale));
          const lift = sh.hover ? sr * 1.65 + Math.sin(animT * 18) * 3 : sr * 0.85;
          ctx.fillStyle = 'rgba(0,0,0,0.35)';
          ctx.beginPath(); ctx.ellipse(sx, far.sy, sr * 0.9, sr * 0.3, 0, 0, Math.PI * 2); ctx.fill();
          const col = sh.kind === 'blue' ? '#2563eb' : sh.kind === 'green' ? '#16a34a' : '#e52521';
          const hi = sh.kind === 'blue' ? '#60a5fa' : sh.kind === 'green' ? '#4ade80' : '#f87171';
          ctx.fillStyle = col;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = Math.max(1.5, sr * 0.18);
          ctx.beginPath(); ctx.arc(sx, far.sy - lift, sr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = hi;
          ctx.beginPath(); ctx.ellipse(sx - sr * 0.25, far.sy - lift - sr * 0.28, sr * 0.36, sr * 0.2, -0.4, 0, Math.PI * 2); ctx.fill();
          if (sh.kind === 'blue') {
            ctx.fillStyle = '#ffffff';
            for (let sp = 0; sp < 5; sp++) {
              const a = animT * 10 + (sp * Math.PI * 2) / 5;
              ctx.beginPath();
              ctx.moveTo(sx + Math.cos(a) * sr * 0.8, far.sy - lift + Math.sin(a) * sr * 0.8);
              ctx.lineTo(sx + Math.cos(a) * sr * 1.42, far.sy - lift + Math.sin(a) * sr * 1.42);
              ctx.lineTo(sx + Math.cos(a + 0.3) * sr * 0.8, far.sy - lift + Math.sin(a + 0.3) * sr * 0.8);
              ctx.closePath();
              ctx.fill();
            }
          }
        }
      });

      // Dramatic 3D Expanding Blue Shell Blasts!
      blasts.forEach((bl) => {
        const bSeg = Math.floor(bl.z / SEG_LEN) % NUM_SEGS;
        if (bSeg === far.idx && far.scale > 0.12) {
          const bx = far.cx + bl.x * far.roadW * 0.8;
          const p = 1 - bl.life / bl.maxLife;
          const rDome = (18 + p * 72) * far.scale;
          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - p) * 0.82;
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath(); ctx.arc(bx, far.sy - rDome * 0.35, rDome, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = Math.max(2, 4 * far.scale);
          ctx.stroke();
          ctx.fillStyle = '#e0f2fe';
          ctx.beginPath(); ctx.arc(bx, far.sy - rDome * 0.35, rDome * 0.55, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      });

      // 3D OTHER RACERS ON THE TRACK (Partner + Evil Duo rendered at true depth!)
      if (!isPreview) {
        racers.forEach((other) => {
          if (other.id === camRacer.id) return;
          const oSeg = Math.floor(other.z / SEG_LEN) % NUM_SEGS;
          if (oSeg !== far.idx) return;
          const rx = far.cx + other.x * far.roadW * 0.78;
          const shrinkMul = other.shrinkT > 0 ? 0.54 : 1.0;
          const ks = Math.max(0.24, Math.min(isSingleFull ? 1.88 : 1.56, far.scale * (isSingleFull ? 0.68 : 0.56))) * shrinkMul;
          draw3dKartSprite(ctx, rx, far.sy - 4 * ks, ks, other, false, Boolean(blueLockMap[other.id]));
          if (other.driftDir !== 0 && ks > 0.38) {
            drawMk64DriftSparks(ctx, rx, far.sy - 4 * ks, ks, other);
          }
          if (lightningFlashT > 0.12 && lightningTargetIds.includes(other.id)) {
            ctx.strokeStyle = '#fef08a';
            ctx.lineWidth = Math.max(2.5, 4 * ks);
            ctx.beginPath();
            ctx.moveTo(rx - 8, yTop);
            ctx.lineTo(rx + 10, (yTop + far.sy) * 0.45);
            ctx.lineTo(rx - 6, (yTop + far.sy) * 0.68);
            ctx.lineTo(rx, far.sy - 12 * ks);
            ctx.stroke();
          }
        });
      }
    }

    // Gentle Drifting Alpine Snowflakes on Frappe Velvet Snowland!
    if (tr.id === 'snow') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      for (let sf = 0; sf < (isSingleFull ? 28 : 18); sf++) {
        const sx = (((sf * 97 + animT * (38 + (sf % 4) * 14) + Math.sin(animT * 2 + sf) * 20) % W) + W) % W;
        const sy = yTop + (((sf * 53 + animT * (54 + (sf % 3) * 18)) % viewH + viewH) % viewH);
        ctx.beginPath(); ctx.arc(sx, sy, sf % 3 === 0 ? 2.4 : 1.6, 0, Math.PI * 2); ctx.fill();
      }
    }

    // In 4-Track Cup Selector Preview Mode, stop here so the scenic 3D track gleams cleanly behind the cards!
    if (isPreview) {
      ctx.restore();
      return;
    }

    // 3. Draw THIS Player's Own MK64 Kart in crisp 3D Chase View!
    const playerSeg = segs[curSegIdx];
    const playerY = yTop + viewH - (isSingleFull ? 58 : 30);
    const revShake = startCountdown > 0 && camRacer.rocketRevT > 0 ? Math.sin(animT * 58) * 2.5 : 0;
    const offRoadShake = !tr.noGround && Math.abs(camRacer.x) > 1.04 && camRacer.boostT <= 0 && camRacer.starT <= 0 && camRacer.hopZ <= 4 && camRacer.speed > 40 ? Math.sin(animT * 48) * 2.2 : 0;
    const playerX = W * 0.5 + camRacer.steerVis * (isSingleFull ? 28 : 19) + revShake + offRoadShake;
    const kartSc = (camRacer.shrinkT > 0 ? 0.56 : 1.16) * (isSingleFull ? 1.36 : 1.0);

    // Slipstream / Drafting Aerodynamic Wind Lines when tailing a kart ahead!
    if (camRacer.draftActive && camRacer.speed > 130) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = isSingleFull ? 2.6 : 2.0;
      for (let wl = 0; wl < 6; wl++) {
        const side = wl % 2 === 0 ? -1 : 1;
        const ph = (animT * 4.5 + wl * 0.23) % 1;
        const wx0 = playerX + side * (16 + ph * 38) * kartSc;
        const wy0 = playerY - 46 * kartSc + ph * 64 * kartSc;
        ctx.globalAlpha = (1 - ph) * 0.85;
        ctx.beginPath();
        ctx.moveTo(wx0, wy0);
        ctx.quadraticCurveTo(wx0 + side * 8, wy0 + 16, wx0 + side * 14, wy0 + 30);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Track-Specific Tire Spray Effects (Grass/Sand/Snow off-road, Shallow Water Splashes, Ice Crystal Frost!)
    if (camRacer.hopZ <= 4 && camRacer.speed > 55) {
      if (playerSeg.zone === 'water') {
        for (let ws = 0; ws < 8; ws++) {
          ctx.fillStyle = ws % 2 === 0 ? '#e0f2fe' : '#22d3ee';
          const side = ws % 2 === 0 ? -1 : 1;
          const ph = (animT * 7 + ws * 0.17) % 1;
          const gx = playerX + side * (18 + ph * 22) * kartSc;
          const gy = playerY + (11 - Math.sin(ph * Math.PI) * 18) * kartSc;
          ctx.beginPath(); ctx.arc(gx, gy, (2.6 + (1 - ph) * 2.2) * kartSc, 0, Math.PI * 2); ctx.fill();
        }
      } else if (playerSeg.zone === 'ice' && (camRacer.driftDir !== 0 || Math.abs(camRacer.iceVx) > 0.35)) {
        for (let ic = 0; ic < 6; ic++) {
          ctx.fillStyle = ic % 2 === 0 ? '#ffffff' : '#67e8f9';
          const gx = playerX + (ic % 2 === 0 ? -20 : 20) * kartSc + Math.sin(animT * 30 + ic * 3) * 10;
          const gy = playerY + 10 * kartSc - ((animT * 42 + ic * 8) % 14);
          ctx.beginPath(); ctx.arc(gx, gy, 2.8 * kartSc, 0, Math.PI * 2); ctx.fill();
        }
      } else if (!tr.noGround && Math.abs(camRacer.x) > 1.04 && camRacer.boostT <= 0 && camRacer.starT <= 0) {
        ctx.fillStyle = tr.offRoadCol;
        for (let g = 0; g < 6; g++) {
          const gx = playerX + (g % 2 === 0 ? -20 : 20) * kartSc + Math.sin(animT * 28 + g * 3) * 8;
          const gy = playerY + 10 * kartSc - ((animT * 45 + g * 9) % 16);
          ctx.beginPath(); ctx.arc(gx, gy, 3.2 * kartSc, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    // Rocket-start revving exhaust puffs during countdown
    if (startCountdown > 0 && camRacer.rocketRevT > 0) {
      for (let rp = 0; rp < 4; rp++) {
        const ph = (animT * 6 + rp * 0.25) % 1;
        ctx.fillStyle = `rgba(254, 240, 138, ${(1 - ph) * 0.7})`;
        ctx.beginPath();
        ctx.arc(playerX + (rp % 2 === 0 ? -12 : 12) * kartSc, playerY + (12 + ph * 14) * kartSc, (4 + ph * 5) * kartSc, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    draw3dKartSprite(ctx, playerX, playerY, kartSc, camRacer, true, Boolean(blueLockMap[camRacer.id]));
    drawMk64DriftSparks(ctx, playerX, playerY, kartSc, camRacer);

    // Exhilarating Boost / Starman Radial Speedlines!
    if (camRacer.boostT > 0 || camRacer.starT > 0) {
      ctx.strokeStyle = camRacer.starT > 0 ? `hsl(${(animT * 380) % 360}, 95%, 70%)` : 'rgba(255, 245, 175, 0.5)';
      ctx.lineWidth = isSingleFull ? 3 : 2.2;
      for (let s = 0; s < 10; s++) {
        const lx = ((s * 139 + animT * 460) % W);
        ctx.beginPath(); ctx.moveTo(lx, yTop + 8); ctx.lineTo(lx + (lx < W / 2 ? -48 : 48), yTop + viewH); ctx.stroke();
      }
    }

    // Bright White Thunder Flash when Lightning Bolt Strikes!
    if (lightningFlashT > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.86, lightningFlashT * 1.45)})`;
      ctx.fillRect(0, yTop, W, viewH);
    }

    // 4. Lakitu on a Cloud (Countdown 3-2-1-GO Stoplight OR Lap 2 / Final Lap Banner!)
    if (startCountdown > 0 || goBannerT > 0) {
      const enterProgress = startCountdown > 2.75 ? 1 - (startCountdown - 2.75) / 0.5 : 1;
      const exitLift = goBannerT > 0 ? (1 - goBannerT / 1.15) * 95 : 0;
      const lakY = yTop + (isSingleFull ? 76 : 52) * enterProgress - exitLift;
      const lightStage = startCountdown <= 0 ? 4 : startCountdown <= 1.0 ? 3 : startCountdown <= 2.0 ? 2 : 1;
      drawLakitu(ctx, W * 0.5 + (isSingleFull ? 64 : 52), lakY, isSingleFull ? 1.18 : 0.88, 'lights', { lightStage, isGo: startCountdown <= 0 });

      if (startCountdown > 0) {
        const num = Math.min(3, Math.ceil(startCountdown));
        const lightCol = num === 3 ? '#ef4444' : num === 2 ? '#facc15' : '#fb923c';
        drawOutlinedCallout(ctx, `${num}`, W * 0.5, yTop + viewH * 0.44, lightCol, isSingleFull ? 58 : 38, 1 + Math.sin(animT * 14) * 0.06, 1);
        const hintTxt = num <= 2
          ? (isPhone ? 'HOLD HOP/DRIFT NOW FOR ROCKET START!!' : 'HOLD GAS / HOP ON 2→1 FOR ROCKET START!!')
          : `${tr.icon} ${tr.name.toUpperCase()} · GET READY!!`;
        drawOutlinedCallout(ctx, hintTxt, W * 0.5, yTop + viewH * 0.58, '#fef08a', isSingleFull ? 15 : 11.5, 1, 1);
      } else if (goBannerT > 0.35) {
        drawOutlinedCallout(ctx, 'GO!!', W * 0.5, yTop + viewH * 0.44, '#4ade80', isSingleFull ? 64 : 42, 1.08, Math.min(1, goBannerT * 1.4));
      }
    } else if (camRacer.lakituBanner && camRacer.lakituBanner.t > 0) {
      const lb = camRacer.lakituBanner;
      const slide = lb.t > lb.maxT - 0.35 ? (lb.maxT - lb.t) / 0.35 : lb.t < 0.45 ? lb.t / 0.45 : 1;
      const lakY = yTop - 40 + slide * (isSingleFull ? 108 : 82);
      drawLakitu(ctx, W * 0.5 + (isSingleFull ? 58 : 48), lakY, isSingleFull ? 1.12 : 0.86, 'banner', lb);
    }

    // 5. Classic Mario Kart 64 Corner HUD!
    const pos = ranks[camRacer.id].pos;
    const posFill = pos === 1 ? '#ffd43b' : pos === 2 ? '#f1f5f9' : pos === 3 ? '#fdba74' : '#fb7185';
    const posStroke = pos === 1 ? '#b45309' : pos === 2 ? '#475569' : pos === 3 ? '#9a3412' : '#881337';

    ctx.fillStyle = 'rgba(10, 18, 42, 0.82)';
    ctx.strokeStyle = posFill;
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.roundRect(12, yTop + 10, isSingleFull ? 214 : 178, isSingleFull ? 60 : 46, 12); ctx.fill(); ctx.stroke();

    ctx.save();
    ctx.font = `900 ${isSingleFull ? 32 : 22}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = posStroke;
    ctx.strokeText(ranks[camRacer.id].label, 22, yTop + (isSingleFull ? 39 : 31));
    ctx.fillStyle = posFill;
    ctx.fillText(ranks[camRacer.id].label, 22, yTop + (isSingleFull ? 39 : 31));
    ctx.restore();

    ctx.fillStyle = '#ffffff';
    ctx.font = `900 ${isSingleFull ? 14 : 11.5}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(`LAP ${Math.min(TOTAL_LAPS, camRacer.laps + 1)}/${TOTAL_LAPS}`, isSingleFull ? 96 : 74, yTop + (isSingleFull ? 26 : 22));
    ctx.fillStyle = '#fde047';
    ctx.font = `800 ${isSingleFull ? 11.5 : 10}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(
      isSingleFull ? `🪙${camRacer.coins}/10 · 🎀 ${ranks.p2.label}` : `🪙${camRacer.coins}/10 · ${slotLabel}`,
      isSingleFull ? 96 : 74,
      yTop + (isSingleFull ? 48 : 39)
    );

    // Classic MK64 Glowing Item Roulette Box Frame
    const boxX = isSingleFull ? 236 : 198;
    const boxSize = isSingleFull ? 60 : 46;
    const isGoldenActive = camRacer.item === 'golden_mushroom' && camRacer.goldenMushT > 0;
    ctx.fillStyle = camRacer.rouletteT > 0 ? 'rgba(250, 204, 21, 0.34)' : isGoldenActive ? 'rgba(234, 179, 8, 0.38)' : 'rgba(12, 22, 54, 0.88)';
    ctx.strokeStyle = camRacer.rouletteT > 0 ? '#ffffff' : isGoldenActive ? '#fef08a' : '#facc15';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.roundRect(boxX, yTop + 10, boxSize, boxSize, 11); ctx.fill(); ctx.stroke();

    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.roundRect(boxX + 3, yTop + 13, boxSize - 6, boxSize - 6, 8); ctx.stroke();

    const dispIcon = camRacer.rouletteT > 0
      ? ITEMS[ROULETTE_IDS[Math.floor(animT * 19) % ROULETTE_IDS.length]].short
      : (camRacer.item ? ITEMS[camRacer.item]?.short || '·' : '·');
    ctx.font = `${isSingleFull ? 30 : 22}px sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(dispIcon, boxX + boxSize / 2, yTop + 10 + boxSize / 2 + 1);

    if (camRacer.item === 'triple_green' && camRacer.orbitShells > 0 && camRacer.rouletteT <= 0) {
      ctx.fillStyle = '#15803d';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(boxX + boxSize - 22, yTop + 10 + boxSize - 16, 24, 16, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 10px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`×${camRacer.orbitShells}`, boxX + boxSize - 10, yTop + 10 + boxSize - 7.5);
    } else if (isGoldenActive) {
      const pctG = Math.max(0, camRacer.goldenMushT / 4.2);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(boxX + 5, yTop + 10 + boxSize - 6, (boxSize - 10) * pctG, 3.5);
    }

    // Special Surface Indicator Badge when driving across Ice Drift or Water Splash zones!
    if (playerSeg.zone === 'ice') {
      drawOutlinedCallout(ctx, '❄️ ICY DRIFT ZONE!', boxX + boxSize + 74, yTop + 26, '#7dd3fc', isSingleFull ? 13 : 10.5, 1, 0.94);
    } else if (playerSeg.zone === 'water') {
      drawOutlinedCallout(ctx, '🌊 SPLASH LAGOON!', boxX + boxSize + 74, yTop + 26, '#67e8f9', isSingleFull ? 13 : 10.5, 1, 0.94);
    }

    // Top-Right: Real Track-Shaped Mini-Map!
    const mapW = isSingleFull ? 106 : 92;
    const mapH = isSingleFull ? 66 : 52;
    drawMk64MiniMap(ctx, W - mapW - 12, yTop + 10, mapW, mapH, camRacer);

    // Classic Analog Circular Speedometer (km/h)!
    const kmh = camRacer.speed * 0.56;
    if (isSingleFull) {
      drawMk64Speedometer(ctx, W - 52, yTop + mapH + 54, 36, kmh, camRacer.boostT > 0, camRacer.starT > 0);
    } else {
      drawMk64Speedometer(ctx, W - 46, yTop + viewH - 40, 31, kmh, camRacer.boostT > 0, camRacer.starT > 0);
    }

    // Electric-Blue Warning Alert when a Spiny Blue Shell is closing in on this player!
    if (blueLockMap[camRacer.id] && Math.sin(animT * 18) > -0.3) {
      drawOutlinedCallout(ctx, '⚠️ 💙 SPINY BLUE SHELL INCOMING!!', W * 0.5, yTop + (isSingleFull ? 88 : 60), '#60a5fa', isSingleFull ? 18 : 13.5, 1, 1);
    }

    // Viewport Callouts!
    const mySlot = camRacer.id === 'p2' ? 1 : 0;
    callouts.forEach((co) => {
      if (co.slot === mySlot) {
        const prog = 1 - co.life / co.maxLife;
        drawOutlinedCallout(ctx, co.text, W / 2, yTop + (isSingleFull ? 124 : 84) - prog * 28, co.col, isSingleFull ? 23 : 16.5, 1, Math.min(1, co.life * 1.4));
      }
    });

    // Celebratory Podium Finish Banner & Fireworks!
    if (celebrateT > 0) {
      fireworks.forEach((fw) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, fw.life / fw.maxLife);
        ctx.fillStyle = fw.col;
        ctx.beginPath(); ctx.arc(fw.x, yTop + fw.y * (viewH / FULL_VIEW_H), fw.size, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
      const finishPos = ranks[camRacer.id].label.toUpperCase();
      const podiumCol = ranks[camRacer.id].pos === 1 ? '#ffd43b' : '#9cf5d2';
      drawOutlinedCallout(
        ctx,
        ranks[camRacer.id].pos === 1 ? `🏆 1ST PLACE!! FINISH!!` : `🏁 FINISH · ${finishPos} PLACE!`,
        W * 0.5,
        yTop + viewH * 0.42,
        podiumCol,
        isSingleFull ? 40 : 28,
        1 + Math.sin(animT * 10) * 0.05,
        1
      );
      const bWon = racers[0].totalDist + racers[1].totalDist >= racers[2].totalDist + racers[3].totalDist;
      drawOutlinedCallout(
        ctx,
        bWon ? `🎉 ${tr.icon} ${tr.shortName.toUpperCase()} TEAM VICTORY!! 🎉` : `🏁 PHOTO FINISH AT ${tr.shortName.toUpperCase()}!`,
        W * 0.5,
        yTop + viewH * 0.58,
        '#ffffff',
        isSingleFull ? 18 : 13,
        1,
        1
      );
    }

    ctx.restore();
  }

  // Draw Chunky Authentic Mario Kart 64 Kart + Orbiting Green Shells + Starman Aura + Twin Exhausts!
  function draw3dKartSprite(c, x, y, sc, r, isPlayerBack, hasBlueLock = false) {
    c.save();
    const hopLift = (r.hopZ || 0) * sc * 0.48;
    const shScale = Math.max(0.52, 1 - (r.hopZ || 0) / 240);

    // Pulsing Electric-Blue Spiny Shell Warning Ring on the road underneath locked-on target!
    if (hasBlueLock) {
      const pulse = 1 + Math.sin(animT * 18) * 0.14;
      c.save();
      c.strokeStyle = '#38bdf8';
      c.lineWidth = Math.max(2, 3.2 * sc);
      c.beginPath();
      c.ellipse(x, y + 12 * sc, 34 * sc * pulse, 11 * sc * pulse, 0, 0, Math.PI * 2);
      c.stroke();
      c.restore();
    }

    // Ground Contact Shadow (stays on road while kart hops!)
    c.fillStyle = 'rgba(0,0,0,0.42)';
    c.beginPath(); c.ellipse(x, y + 14 * sc, 26 * sc * shScale, 7.5 * sc * shScale, 0, 0, Math.PI * 2); c.fill();

    // Starman Pulsing Rainbow Halo Aura!
    if (r.starT > 0) {
      c.save();
      const starHue = (animT * 480) % 360;
      c.globalAlpha = 0.45 + Math.sin(animT * 20) * 0.18;
      c.fillStyle = `hsl(${starHue}, 98%, 62%)`;
      c.beginPath(); c.arc(x, y - hopLift - 6 * sc, 34 * sc, 0, Math.PI * 2); c.fill();
      c.restore();
    }

    // Helper to draw Orbiting Triple Green Shells (back half behind kart, front half in front!)
    const drawOrbitHalf = (isFront) => {
      if (!r.orbitShells || r.orbitShells <= 0) return;
      for (let oi = 0; oi < r.orbitShells; oi++) {
        const ang = animT * 4.6 + (oi * Math.PI * 2) / Math.max(1, r.orbitShells);
        const s = Math.sin(ang);
        if ((isFront && s < 0) || (!isFront && s >= 0)) continue;
        const ox = x + Math.cos(ang) * 34 * sc;
        const oy = y - hopLift + s * 10 * sc + 3 * sc;
        const osr = (6.8 + s * 1.4) * sc;
        c.fillStyle = '#16a34a';
        c.strokeStyle = '#ffffff';
        c.lineWidth = Math.max(1.2, 1.8 * sc);
        c.beginPath(); c.arc(ox, oy, osr, 0, Math.PI * 2); c.fill(); c.stroke();
        c.fillStyle = '#86efac';
        c.beginPath(); c.arc(ox - osr * 0.25, oy - osr * 0.25, osr * 0.32, 0, Math.PI * 2); c.fill();
      }
    };

    drawOrbitHalf(false);

    c.save();
    c.translate(x, y - hopLift);
    if (r.spinT > 0) c.rotate(r.spinT * Math.PI * 6.5);
    else if (r.trickSpinT > 0) c.rotate(r.trickSpinT * Math.PI * 4);
    else c.rotate(r.steerVis * 0.16 + r.driftDir * 0.24);
    c.scale(sc * (r.squashX || 1), sc * (r.squashY || 1));

    // Exposed Chunky MK64 Rear & Front Rubber Tires with Animated Tread!
    const treadOff = Math.floor(r.z * 0.45) % 2 === 0;
    c.fillStyle = '#0f172a';
    c.beginPath();
    c.roundRect(-26, -1, 11, 15, 3);
    c.roundRect(15, -1, 11, 15, 3);
    c.fill();
    c.fillStyle = '#334155';
    c.fillRect(-25, treadOff ? 2 : 7, 9, 3);
    c.fillRect(16, treadOff ? 2 : 7, 9, 3);

    // Classic MK64 Twin Chrome Exhaust Pipes!
    c.fillStyle = '#94a3b8';
    c.strokeStyle = '#1e293b';
    c.lineWidth = 1.4;
    c.beginPath();
    c.roundRect(-13, 8, 6, 8, 2);
    c.roundRect(7, 8, 6, 8, 2);
    c.fill(); c.stroke();

    // Roaring Twin Exhaust Flames during Mini-Turbo / Mushroom / Zipper / Starman!
    if (r.boostT > 0 || r.starT > 0) {
      const flLen = 14 + Math.sin(animT * 42) * 5 + (r.boostT > 1.1 ? 6 : 0);
      const outerF = r.starT > 0 ? `hsl(${(animT * 400) % 360}, 98%, 62%)` : '#fb923c';
      [-10, 10].forEach((ex) => {
        c.fillStyle = outerF;
        c.beginPath();
        c.moveTo(ex - 4, 15);
        c.lineTo(ex, 15 + flLen);
        c.lineTo(ex + 4, 15);
        c.closePath();
        c.fill();
        c.fillStyle = '#fef9c3';
        c.beginPath();
        c.moveTo(ex - 2, 15);
        c.lineTo(ex, 15 + flLen * 0.62);
        c.lineTo(ex + 2, 15);
        c.closePath();
        c.fill();
      });
    }

    // Classic MK64 Sculpted Kart Chassis with Racing Stripe & Rear Bumper!
    const bodyCol = r.starT > 0 ? `hsl(${(animT * 420) % 360}, 95%, 60%)` : r.kartCol || r.colB;
    c.fillStyle = bodyCol;
    c.strokeStyle = '#ffffff';
    c.lineWidth = 2.2;
    c.beginPath(); c.roundRect(-19, -8, 38, 20, 8); c.fill(); c.stroke();

    // Center Racing Stripe & Engine Cowling
    c.fillStyle = r.trimCol || '#ffffff';
    c.fillRect(-4.5, -7, 9, 18);
    c.fillStyle = '#1e293b';
    c.beginPath(); c.roundRect(-15, 5, 30, 5, 2.5); c.fill();

    // Driver Leaning Into the Turn/Drift!
    const leanX = r.driftDir !== 0 ? r.driftDir * 3.2 : r.steerVis * 2.4;
    c.fillStyle = r.colA;
    c.strokeStyle = '#ffffff';
    c.lineWidth = 2.2;
    c.beginPath(); c.arc(leanX, -15, 13, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.36)';
    c.beginPath(); c.ellipse(leanX - 4, -20.5, 4.8, 2.5, -0.35, 0, Math.PI * 2); c.fill();

    if (r.isEvil) {
      drawKawaiiAccessory(c, leanX, -26, 'horns', 0.95);
      if (!isPlayerBack) drawCuteFace(c, leanX, -14, { blink: false, mood: 'fierce', scale: 0.56, eyeSpread: 5.0 });
    } else {
      drawKawaiiAccessory(c, leanX, -26.5, r.id === 'p2' ? 'bow' : 'crown', 0.92);
      if (!isPlayerBack) {
        drawCuteFace(c, leanX, -14, { blink: Math.sin(animT * 1.4 + (r.id === 'p2' ? 2 : 0)) > 0.96, mood: 'grin', scale: 0.56, eyeSpread: 5.0 });
      } else {
        // Fluttering racing scarf behind driver's helmet!
        c.fillStyle = r.id === 'p2' ? '#fbcfe8' : '#fef08a';
        const flutter = Math.sin(animT * 16) * 3.2;
        c.beginPath();
        c.moveTo(leanX - 4, -4); c.quadraticCurveTo(leanX - 13, -1 + flutter, leanX - 19, 5 + flutter);
        c.lineTo(leanX - 14, 8 + flutter); c.quadraticCurveTo(leanX - 9, 2 + flutter, leanX - 3, -1); c.fill();
      }
    }

    // Comical MK64 Dizzy Stars orbiting driver head when spun out!
    if (r.spinT > 0) {
      for (let ds = 0; ds < 3; ds++) {
        const da = animT * 10 + (ds * Math.PI * 2) / 3;
        drawSparkleStar(c, Math.cos(da) * 16, -28 + Math.sin(da) * 4, 5, '#fef08a', animT * 8 + ds);
      }
    }

    if (!isPlayerBack) {
      drawOutlinedCallout(c, r.name.slice(0, 7), 0, -35, r.team === 'blue' ? '#fef9c3' : '#fecdd3', 10, 1, 1);
    }
    c.restore();

    drawOrbitHalf(true);
    c.restore();
  }

  function frame(ts) {
    if (finished) return;
    if (!canvas || !canvas.isConnected) { cleanupKartAndSkate3d(); return; }
    const _raw = (ts - lastTs) / 1000;
    const dt = (!Number.isFinite(_raw) || _raw <= 0 || _raw > 0.25 ? 0.016 : Math.min(0.04, _raw)) * getAssistSpeedMult();
    lastTs = ts;
    animT += dt;

    // 4-Track Cup Selector Phase: Live Scenic 3D Track Preview behind zero-flash selector overlay!
    if (phase === 'select') {
      for (let hi = 0; hi < hazards.length; hi++) {
        const hz = hazards[hi];
        if (hz.kind === 'crab' || hz.kind === 'star_orb') {
          hz.x = Math.max(-0.92, Math.min(0.92, hz.baseX + Math.sin(animT * hz.speed + hz.phase) * hz.range));
        }
      }
      if (!selectorCanResume) {
        previewZ = (previewZ + dt * 155) % TRACK_LEN;
        const previewCam = {
          id: 'preview', z: previewZ, x: Math.sin(animT * 0.55) * 0.22,
          boostFov: 0, speed: 240, hopZ: 0, steerVis: 0, driftDir: 0, driftStage: 0, iceVx: 0
        };
        renderSplitViewport(previewCam, 0, FULL_VIEW_H, '', getRankings(), true, true);
      } else {
        const ranks = getRankings();
        const p2Ctrl = getSeat2LiveControl({ keys, p2HumanTs });
        const splitPref = getXboxSplitscreenPref();
    const singleView = splitPref === 'off' ? true : splitPref === 'on' ? false : (isPhone && !p2Ctrl.isHuman && !isXboxSplitscreenActive());
        if (singleView) {
          renderSplitViewport(racers[0], 0, FULL_VIEW_H, `👑 ${p1Name.slice(0, 8)}`, ranks, true);
        } else {
          renderSplitViewport(racers[0], 0, SPLIT_H, `👑 ${p1Name.slice(0, 8)}`, ranks, false);
          ctx.fillStyle = activeTrack.accent;
          ctx.fillRect(0, SPLIT_H, W, DIV_H);
          renderSplitViewport(racers[1], SPLIT_H + DIV_H, SPLIT_H, `🎀 ${partnerLabel.slice(0, 8)}`, ranks, false);
        }
      }
      ctx.fillStyle = '#0a1228';
      ctx.fillRect(0, FULL_VIEW_H, W, BAR_H);
      ctx.fillStyle = activeTrack.accent;
      ctx.font = '800 10.5px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(
        `🏆 4-TRACK GRAND PRIX CUP · ${activeTrack.icon} ${activeTrack.name.toUpperCase()} (2× LONG · ${TOTAL_LAPS} LAPS) · Press [A / Enter] or Tap to Race!`,
        W / 2,
        FULL_VIEW_H + BAR_H / 2
      );
      raf = requestAnimationFrame(frame);
      return;
    }

    const pad0 = gamepad.getLivePad(0);
    const pad1 = gamepad.getLivePad(1);
    const p2Ctrl = getSeat2LiveControl({ keys, p2HumanTs });
    if (p2Ctrl.isHuman) p2HumanTs = performance.now();

    if (!paused) {
      if (lightningFlashT > 0) lightningFlashT = Math.max(0, lightningFlashT - dt);
      if (goBannerT > 0) goBannerT = Math.max(0, goBannerT - dt);

      // Animate Track Hazards (Scuttling Beach Crabs, Jolly Snowmen respawn, Weaving Cosmic Star-Chomps!)
      for (let hi = 0; hi < hazards.length; hi++) {
        const hz = hazards[hi];
        if (hz.respawnT > 0) {
          hz.respawnT = Math.max(0, hz.respawnT - dt);
        } else if (hz.kind === 'crab' || hz.kind === 'star_orb') {
          hz.x = Math.max(-0.92, Math.min(0.92, hz.baseX + Math.sin(animT * hz.speed + hz.phase) * hz.range));
        }
      }

      // Update Celebratory Fireworks & Podium Countdown!
      if (celebrateT > 0) {
        celebrateT = Math.max(0, celebrateT - dt);
        if (Math.random() < dt * 4.5) {
          spawnFireworkBurst(W * (0.18 + Math.random() * 0.64), FULL_VIEW_H * (0.15 + Math.random() * 0.42));
        }
        fireworks = fireworks.filter((fw) => {
          fw.life -= dt;
          fw.x += fw.vx * dt;
          fw.y += fw.vy * dt;
          fw.vy += 170 * dt;
          return fw.life > 0;
        });
        if (celebrateT === 0) {
          finish();
          return;
        }
      }

      // Update 3D Crystal Shards & Expanding Blue Shell Blasts
      fxShards = fxShards.filter((sh) => {
        sh.life -= dt;
        sh.x += sh.vx * dt;
        sh.y = Math.max(0, sh.y + sh.vy * dt);
        sh.vy -= 360 * dt;
        sh.z = (sh.z + sh.vz * dt + TRACK_LEN) % TRACK_LEN;
        return sh.life > 0;
      });
      blasts = blasts.filter((bl) => {
        bl.life -= dt;
        return bl.life > 0;
      });

      // Lakitu 3-2-1-GO! Start Stoplight Sequence
      if (startCountdown > 0) {
        startCountdown = Math.max(0, startCountdown - dt);
        const curNum = Math.min(3, Math.ceil(startCountdown));
        if (curNum < lastCountBeep && curNum > 0) {
          lastCountBeep = curNum;
          sfxCountdownBeep(false);
        }
        const p1Revving = isPhone
          ? phoneInput.driftHeld
          : Boolean(pad0.rt || pad0.a || pad0.rb || pad0.b || keys['w'] || keys['r'] || codes['Space'] || codes['ShiftLeft'] || keys['shift']);
        const p2Revving =
          p2Ctrl.isHuman &&
          Boolean(p2Ctrl.rt || p2Ctrl.a || pad1.rt || pad1.a || pad1.rb || pad1.b || keys['ArrowUp'] || keys['ArrowDown'] || codes['ShiftRight']);

        if (p1Revving) racers[0].rocketRevT = 0.15;
        else racers[0].rocketRevT = Math.max(0, racers[0].rocketRevT - dt);
        if (p2Revving) racers[1].rocketRevT = 0.15;
        else racers[1].rocketRevT = Math.max(0, racers[1].rocketRevT - dt);

        // Authentic MK64 Rocket Start Window on 2 -> 1 -> GO!
        if (startCountdown < 1.85 && startCountdown > 0.02) {
          if (p1Revving) rocketArmed[0] = true;
          if (p2Revving) rocketArmed[1] = true;
        }

        if (startCountdown === 0) {
          goBannerT = 1.15;
          sfxCountdownBeep(true);
          [0, 1].forEach((slot) => {
            if (rocketArmed[slot]) {
              racers[slot].boostT = 1.65;
              racers[slot].speed = racers[slot].maxSpd * 1.25;
              racers[slot].hopVz = 140;
              racers[slot].squashX = 0.88; racers[slot].squashY = 1.16;
              if (slot === 0) { sfxMiniTurbo(true); gamepad.rumble('tap'); }
              addCallout('🚀 ROCKET START!!', slot, '#ffd43b', 1.55);
            } else {
              addCallout('🟢 GO!!', slot, '#4ade80', 0.95);
            }
          });
        }
      } else {
        teamBoost.blue = Math.min(100, teamBoost.blue + dt * 10);
        teamBoost.red = Math.min(100, teamBoost.red + dt * 8.5);

        // Tick Banana grace & lifetimes, Item Box respawns, Coin respawns
        bananas = bananas.filter((bn) => {
          bn.life -= dt;
          if (bn.dropGrace > 0) bn.dropGrace = Math.max(0, bn.dropGrace - dt);
          return bn.life > 0;
        });
        for (let ib = 0; ib < itemBoxes.length; ib++) {
          if (itemBoxes[ib].respawnT > 0) itemBoxes[ib].respawnT = Math.max(0, itemBoxes[ib].respawnT - dt);
        }
        trackCoins.forEach((cn) => { if (cn.respawnT > 0) cn.respawnT = Math.max(0, cn.respawnT - dt); });

        // Update Visible 3D Shells (Green Straight+Bounce, Red Homing, Spiny Blue 1st-Place Seeker!)
        for (let si = shells.length - 1; si >= 0; si--) {
          const sh = shells[si];
          sh.life -= dt;
          sh.z = (sh.z + sh.speed * dt) % TRACK_LEN;

          if (sh.kind === 'green') {
            sh.x += sh.vx * dt;
            if (Math.abs(sh.x) > 1.06) {
              sh.x = Math.sign(sh.x) * 1.06;
              sh.vx = -sh.vx;
            }
          } else if (sh.kind === 'red') {
            const tgt = racers.find((rc) => rc.id === sh.targetId) || racers.find((rc) => rc.team !== sh.team);
            if (tgt) {
              sh.x += (tgt.x - sh.x) * Math.min(1, dt * 5.8);
            }
          } else if (sh.kind === 'blue') {
            const tgt = racers.find((rc) => rc.id === sh.targetId) || racers[0];
            if (tgt) {
              const dist = Math.abs(wrapDz(sh.z, tgt.z));
              const aimX = dist < 240 ? tgt.x : 0;
              sh.x += (aimX - sh.x) * Math.min(1, dt * 7.2);
            }
          }

          // Check shell collisions against racers!
          let hit = false;
          for (let ri = 0; ri < racers.length; ri++) {
            const rc = racers[ri];
            if (sh.kind === 'blue' && rc.id !== sh.targetId) continue;
            if (sh.kind !== 'blue' && rc.id === sh.ownerId && sh.life > (sh.kind === 'red' ? 5.35 : 5.05)) continue;
            if (sh.kind === 'red' && rc.team === sh.team) continue;

            const dz = wrapDz(sh.z, rc.z);
            const hitR = sh.kind === 'blue' ? 32 : 24;
            const hitX = sh.kind === 'blue' ? 0.56 : 0.36;
            if (Math.abs(dz) < hitR && Math.abs(rc.x - sh.x) < hitX) {
              hit = true;
              if (sh.kind === 'blue') {
                blasts.push({ z: rc.z, x: rc.x, life: 0.78, maxLife: 0.78, col: '#38bdf8' });
                spawnShards(rc.z, rc.x, ['#38bdf8', '#60a5fa', '#ffffff', '#1d4ed8'], 12);
                sfxShellHit(true);
                screenPunch();
                gamepad.rumble('big');
                racers.forEach((nearR) => {
                  if (Math.abs(wrapDz(rc.z, nearR.z)) < 36 && nearR.starT <= 0) {
                    nearR.spinT = 1.6;
                    nearR.speed *= 0.28;
                    nearR.hopVz = 230;
                    nearR.invulnT = 1.1;
                    nearR.iceVx = 0;
                    nearR.orbitShells = 0;
                    if (nearR.item === 'triple_green') nearR.item = null;
                  }
                });
                addCallout(`💙 BLUE SHELL BLAST ON ${rc.name.toUpperCase()}!!`, sh.ownerSlot, '#60a5fa', 1.6);
                if (rc.id === 'p2' && sh.ownerSlot !== 1) {
                  addCallout('💙 BLASTED BY SPINY SHELL!!', 1, '#60a5fa', 1.5);
                }
              } else if (rc.starT > 0) {
                spawnShards(sh.z, sh.x, [sh.kind === 'green' ? '#4ade80' : '#f87171', '#ffffff'], 7);
                audio.playClick();
              } else if (rc.orbitShells > 0) {
                rc.orbitShells -= 1;
                if (rc.orbitShells <= 0 && rc.item === 'triple_green') rc.item = null;
                spawnShards(rc.z, rc.x, ['#4ade80', '#ffffff', '#facc15'], 8);
                audio.playArcadeFoley('parry_clang');
                if (rc.team === 'blue') addCallout('🛡️ SHELL SHIELD BLOCKED!!', rc.id === 'p2' ? 1 : 0, '#86efac', 1.2);
              } else if (rc.invulnT <= 0) {
                rc.spinT = 1.3;
                rc.speed *= 0.34;
                rc.hopVz = 175;
                rc.invulnT = 0.9;
                rc.iceVx = 0;
                spawnShards(rc.z, rc.x, [sh.kind === 'green' ? '#4ade80' : '#ef4444', '#ffffff'], 9);
                if (sh.team === 'blue' || rc.team === 'blue') {
                  sfxShellHit(false);
                  if (sh.team === 'blue') {
                    screenPunch();
                    addCallout(`${sh.kind === 'green' ? '🟢' : '🔴'} DIRECT HIT ${rc.name.toUpperCase()}!!`, sh.ownerSlot, sh.kind === 'green' ? '#86efac' : '#fca5a5', 1.35);
                  } else {
                    addCallout('💥 HIT BY SHELL!!', rc.id === 'p2' ? 1 : 0, '#fda4af', 1.2);
                  }
                }
              }
              break;
            }
          }
          if (hit || sh.life <= 0) shells.splice(si, 1);
        }

        const liveRanks = getRankings();

        racers.forEach((r, idx) => {
          r.boostT = Math.max(0, r.boostT - dt);
          r.starT = Math.max(0, r.starT - dt);
          r.spinT = Math.max(0, r.spinT - dt);
          r.shrinkT = Math.max(0, r.shrinkT - dt);
          r.invulnT = Math.max(0, r.invulnT - dt);
          r.itemCd = Math.max(0, r.itemCd - dt);
          r.trickSpinT = Math.max(0, r.trickSpinT - dt);
          r.wiggleCd = Math.max(0, r.wiggleCd - dt);
          r.goldenTapCd = Math.max(0, r.goldenTapCd - dt);
          r.bumpVx *= Math.pow(0.06, dt);
          r.squashX += (1 - r.squashX) * Math.min(1, dt * 14);
          r.squashY += (1 - r.squashY) * Math.min(1, dt * 14);

          if (r.lakituBanner) {
            r.lakituBanner.t -= dt;
            if (r.lakituBanner.t <= 0) r.lakituBanner = null;
          }

          if (r.goldenMushT > 0) {
            r.goldenMushT = Math.max(0, r.goldenMushT - dt);
            if (r.goldenMushT === 0 && r.item === 'golden_mushroom') r.item = null;
          }

          if (r.starT > 0 && r.id === 'p1') {
            r.starSfxCd -= dt;
            if (r.starSfxCd <= 0) {
              r.starSfxCd = 0.24;
              r.starStep += 1;
              sfxStarPulse(r.starStep);
            }
          }

          const targetFov = r.boostT > 0 || r.starT > 0 ? 1 : 0;
          r.boostFov += (targetFov - r.boostFov) * Math.min(1, dt * 7.5);

          if (r.rouletteT > 0) {
            r.rouletteT -= dt;
            r.rouletteTick -= dt;
            if (r.rouletteTick <= 0) {
              r.rouletteStep += 1;
              r.rouletteTick = r.rouletteT < 0.35 ? 0.14 : 0.085;
              if (r.id === 'p1') sfxRouletteTick(r.rouletteStep);
            }
            if (r.rouletteT <= 0) {
              r.rouletteT = 0;
              const rolledId = giveRolledItem(r, liveRanks[r.id]?.pos || 2);
              const def = ITEMS[rolledId];
              if (r.team === 'blue') {
                sfxRouletteWin();
                addCallout(`${def.icon} ${def.name}!`, r.id === 'p2' ? 1 : 0, '#fef08a', 1.25);
              }
            }
          }

          // Vertical MK64 Hop & Ramp Jump Physics
          if (r.hopZ > 0 || r.hopVz !== 0) {
            r.hopZ += r.hopVz * dt;
            r.hopVz -= 820 * dt;
            if (r.hopZ <= 0) {
              const wasTrickJump = r.trickSpinT > 0;
              r.hopZ = 0;
              r.hopVz = 0;
              r.squashX = 1.2;
              r.squashY = 0.8;
              if (wasTrickJump) {
                r.boostT = Math.max(r.boostT, 1.15);
                if (r.team === 'blue') {
                  sfxMiniTurbo(false);
                  addCallout('✨ JUMP BOOST!!', r.id === 'p2' ? 1 : 0, '#fef08a', 1.1);
                }
              }
            }
          }

          const segIdx = Math.floor(r.z / SEG_LEN) % NUM_SEGS;
          const curSeg = segs[segIdx];
          const lookSeg = segs[(segIdx + 4) % NUM_SEGS];
          let gas = 0.92;
          let steer = 0;
          let driftBtn = false;

          if (raceEnded) {
            gas = 0.72;
            steer = Math.max(-1, Math.min(1, -r.x * 1.6 - curSeg.curve * 0.12));
            driftBtn = false;
          } else if (idx === 0) {
            if (isPhone) {
              gas = phoneInput.brakeHeld ? 0.34 : 1.0;
              steer = Math.abs(phoneInput.steer) > 0.03 ? phoneInput.steer : (pad0.lx || ((keys['d'] ? 1 : 0) - (keys['a'] ? 1 : 0)));
              driftBtn = Boolean(phoneInput.driftHeld || pad0.rb || pad0.b || keys['r'] || codes['Space'] || codes['ShiftLeft']);
            } else {
              gas = pad0.rt || pad0.a || keys['w'] ? 1.0 : pad0.lt || keys['s'] ? 0.34 : 0.88;
              steer = pad0.lx || ((keys['d'] ? 1 : 0) - (keys['a'] ? 1 : 0));
              driftBtn = Boolean(pad0.rb || pad0.b || keys['r'] || codes['Space'] || codes['ShiftLeft'] || (keys['shift'] && !codes['ShiftRight']));
            }
          } else if (idx === 1 && p2Ctrl.isHuman) {
            gas = p2Ctrl.rt || p2Ctrl.a || pad1.rt || pad1.a || keys['ArrowUp'] ? 1.0 : pad1.lt ? 0.34 : 0.9;
            steer = p2Ctrl.lx;
            driftBtn = Boolean(pad1.rb || pad1.b || keys['ArrowDown'] || codes['ShiftRight'] || codes['Numpad0']);
          } else {
            // Smart Competitive Rubber-Banding 2v2 AI (scaled cleanly for 2× double-length 640-seg tracks!)
            const gapToP1 = r.totalDist - racers[0].totalDist;
            let rubber = 0;
            if (r.team === 'red') {
              if (gapToP1 < -220) rubber = Math.min(0.16, (-gapToP1 - 220) * 0.00032);
              else if (gapToP1 > 280) rubber = -Math.min(0.11, (gapToP1 - 280) * 0.00024);
              gas = Math.max(0.76, Math.min(1.06, 0.84 + aiProf.skill * 0.17 + rubber));
            } else {
              if (gapToP1 < -260) rubber = 0.09;
              else if (gapToP1 > 300) rubber = -0.05;
              gas = 0.94 + rubber;
            }

            // Pick smart racing line: chase boost pads/ramps, dodge bananas AND track hazards (crabs/snowmen/orbs)!
            let targetLane = curSeg.boost || lookSeg.boost || curSeg.ramp ? 0 : Math.sin(animT * 0.85 + idx * 2.1) * 0.44;
            let dodged = false;
            for (let bi = 0; bi < bananas.length; bi++) {
              const bn = bananas[bi];
              const dzB = wrapDz(r.z, bn.z);
              if (dzB > 10 && dzB < 85 && Math.abs(bn.x - r.x) < 0.36) {
                targetLane = bn.x > 0 ? -0.58 : 0.58;
                dodged = true;
                break;
              }
            }
            if (!dodged) {
              for (let hi = 0; hi < hazards.length; hi++) {
                const hz = hazards[hi];
                if (hz.respawnT > 0) continue;
                const dzH = wrapDz(r.z, hz.z);
                if (dzH > 10 && dzH < 92 && Math.abs(hz.x - r.x) < 0.38) {
                  targetLane = hz.x > 0 ? -0.62 : 0.62;
                  break;
                }
              }
            }
            steer = Math.max(-1, Math.min(1, (targetLane - r.x) * 2.3 - lookSeg.curve * 0.14));
            driftBtn = Math.abs(curSeg.curve) >= 2.3 && r.speed > 175 && Math.abs(r.x) < 0.82;

            if (r.item && r.rouletteT <= 0 && Math.random() < dt * (r.item === 'golden_mushroom' ? 1.8 : 0.42)) {
              useItem(r);
            }
            if (teamBoost[r.team] >= 68 && Math.random() < dt * 0.2) useSharedBoost(r);
          }

          // 1. Authentic MK64 Snappy Vertical Hop on Drift Press!
          if (driftBtn && !r.prevDriftBtn && r.hopZ <= 0 && r.spinT <= 0) {
            r.hopVz = 190;
            r.squashX = 0.86;
            r.squashY = 1.18;
            if (r.id === 'p1' || (r.id === 'p2' && p2Ctrl.isHuman)) sfxHop();
            if (Math.abs(steer) > 0.12) {
              r.driftDir = Math.sign(steer);
              r.lastDriftSteerSign = r.driftDir;
            }
          }
          r.prevDriftBtn = driftBtn;

          // 2. Authentic MK64 Powerslide & Counter-Steer Mini-Turbo ("E → E → BOOST!" — extra spicy on Frappe Ice!)
          const onIce = curSeg.zone === 'ice';
          if (driftBtn && r.speed > 115 && r.spinT <= 0) {
            if (r.driftDir === 0 && Math.abs(steer) > 0.14) {
              r.driftDir = Math.sign(steer);
              r.lastDriftSteerSign = r.driftDir;
            }
            if (r.driftDir !== 0) {
              const iceBonus = onIce ? 1.32 : 1.0;
              const steadyRate = (Math.sign(steer) === r.driftDir ? 0.62 : Math.abs(steer) > 0.15 ? 0.56 : 0.36) * iceBonus;
              r.driftCharge += dt * steadyRate;

              const steerSign = steer > 0.22 ? 1 : steer < -0.22 ? -1 : 0;
              if (steerSign !== 0 && r.lastDriftSteerSign !== 0 && steerSign !== r.lastDriftSteerSign && r.wiggleCd <= 0) {
                r.driftCharge += 0.28 * iceBonus;
                r.wiggleCd = 0.16;
              }
              if (steerSign !== 0) r.lastDriftSteerSign = steerSign;

              const newStage = r.driftCharge >= 1.25 ? 3 : r.driftCharge >= 0.85 ? 2 : r.driftCharge >= 0.45 ? 1 : 0;
              if (newStage > r.driftStage) {
                r.driftStage = newStage;
                if (r.id === 'p1' || (r.id === 'p2' && p2Ctrl.isHuman)) sfxSparkStage(newStage);
              }
              teamBoost[r.team] = Math.min(100, teamBoost[r.team] + dt * 14);
            }
          } else {
            if (r.driftStage >= 2 && r.spinT <= 0) {
              const isSuper = r.driftStage >= 3;
              r.boostT = Math.max(r.boostT, isSuper ? 1.65 : 1.08);
              r.speed = Math.max(r.speed, r.maxSpd * (isSuper ? 1.38 : 1.26));
              r.squashX = 0.88;
              r.squashY = 1.14;
              if (r.team === 'blue') {
                sfxMiniTurbo(isSuper);
                if (isSuper && r.id === 'p1') gamepad.rumble('tap');
                addCallout(
                  isSuper ? '🔥 SUPER TURBO!!' : '🟠 MINI-TURBO!',
                  r.id === 'p2' ? 1 : 0,
                  isSuper ? '#ff5722' : '#fb923c',
                  1.25
                );
              }
            }
            r.driftDir = 0;
            r.driftCharge = 0;
            r.driftStage = 0;
            r.lastDriftSteerSign = 0;
          }

          // 3. Slipstream / Drafting behind a kart ahead!
          let inDraft = false;
          if (!raceEnded && r.speed > 170 && r.spinT <= 0) {
            for (let oi = 0; oi < racers.length; oi++) {
              const other = racers[oi];
              if (other.id === r.id) continue;
              const dzFwd = wrapDz(r.z, other.z);
              if (dzFwd > 14 && dzFwd < 96 && Math.abs(other.x - r.x) < 0.34) {
                inDraft = true;
                break;
              }
            }
          }
          r.draftActive = inDraft;
          if (inDraft) {
            r.draftT += dt;
            if (r.draftT >= 1.15) {
              r.draftT = 0;
              r.boostT = Math.max(r.boostT, 0.85);
              if (r.team === 'blue') {
                sfxMiniTurbo(false);
                addCallout('💨 SLIPSTREAM BOOST!', r.id === 'p2' ? 1 : 0, '#e0f2fe', 1.1);
              }
            }
          } else {
            r.draftT = Math.max(0, r.draftT - dt * 1.5);
          }

          // 4. Weighty, Snappy MK64 Acceleration, Off-Road, Shallow Water Splash & Slippery Ice Physics!
          const boostImmune = r.boostT > 0 || r.starT > 0;
          const offRoad = !activeTrack.noGround && Math.abs(r.x) > 1.04 && !boostImmune && r.hopZ <= 4;
          const waterDrag = curSeg.zone === 'water' && !boostImmune && r.hopZ <= 4;
          const coinMult = 1 + Math.min(10, r.coins) * 0.015;
          const starBoost = r.starT > 0 ? 1.32 : 1.0;
          const turboBoost = r.boostT > 0 ? 1.34 : 1.0;
          const topMult = Math.max(starBoost, turboBoost);
          const targetSpd =
            r.spinT > 0
              ? 48
              : r.maxSpd *
                coinMult *
                gas *
                topMult *
                (r.shrinkT > 0 ? 0.72 : 1.0) *
                (offRoad ? 0.56 : waterDrag ? 0.89 : 1.0);
          const accelRate = targetSpd > r.speed ? (boostImmune ? 8.2 : 4.6) : 5.4;
          r.speed += (targetSpd - r.speed) * Math.min(1, dt * accelRate);
          if (r.isHuman && r.id === 'p1' && offRoad && r.speed > 55) {
            r._offRoadCoachSec = (r._offRoadCoachSec || 0) + dt;
            if (r._offRoadCoachSec >= 1.35) {
              r._offRoadCoachSec = 0;
              announceCoachTip('coach_kart_offroad', { cooldownMs: 22000 });
            }
          } else if (r.isHuman && r.id === 'p1') {
            r._offRoadCoachSec = Math.max(0, (r._offRoadCoachSec || 0) - dt * 1.5);
          }

          // Snappy MK64 Steering + Frappe Snowland Wider Icy Drift Slides + Centrifugal Curve Force!
          const driftSteer = r.driftDir !== 0 ? steer * 0.96 + r.driftDir * (onIce ? 0.66 : 0.48) : steer;
          r.steerVis += (driftSteer - r.steerVis) * Math.min(1, dt * (onIce ? 8.5 : 14));
          const curvePush = curSeg.curve * (r.speed / r.maxSpd) * (onIce ? 0.168 : 0.135);
          if (onIce) {
            // Slippery icy drift inertia: kart carves wider sweeping powerslides across frozen patches!
            const targetLat = driftSteer * 1.72 - curvePush;
            r.iceVx += (targetLat - r.iceVx) * Math.min(1, dt * 3.5);
            r.x += (r.iceVx + r.bumpVx) * dt;
          } else {
            r.iceVx *= Math.pow(0.008, dt);
            r.x += (driftSteer * 1.62 + r.iceVx + r.bumpVx - curvePush) * dt;
          }

          // Track Edge Guardrails (Rainbow Road neon starlight energy rails bounce with sparks!)
          const maxEdge = activeTrack.noGround ? 1.06 : curSeg.railing ? 1.12 : 1.28;
          if (Math.abs(r.x) > maxEdge) {
            r.x = Math.sign(r.x) * maxEdge;
            r.iceVx *= -0.35;
            if ((curSeg.railing || activeTrack.noGround) && r.speed > 155) {
              r.speed *= activeTrack.noGround ? 0.96 : 0.95;
              r.bumpVx = -Math.sign(r.x) * (activeTrack.noGround ? 0.65 : 0.5);
              if (activeTrack.noGround) {
                spawnShards(r.z, r.x, ['#fef08a', '#38bdf8', '#f472b6'], 4);
              }
            }
          }

          const dz = r.speed * dt;
          const prevZ = r.z;
          r.z = (r.z + dz) % TRACK_LEN;
          r.totalDist += dz;

          // Lap Completion + Lakitu Lap 2 / Final Lap Banners & Fanfares!
          if (r.z < prevZ && !raceEnded) {
            r.laps += 1;
            if (r.laps === 1) {
              setLakituBanner(r, `LAP 2 / ${TOTAL_LAPS}`, 'KEEP DRIFTING!', '#ffd43b');
              if (r.id === 'p1' || (r.id === 'p2' && p2Ctrl.isHuman)) {
                sfxLapFanfare(false);
                addCallout(`🏁 LAP 2 / ${TOTAL_LAPS}!`, r.id === 'p2' ? 1 : 0, '#fef08a', 1.35);
              }
            } else if (r.laps === TOTAL_LAPS - 1) {
              setLakituBanner(r, 'FINAL LAP!!', 'FULL THROTTLE!!', '#ff5722');
              if (r.id === 'p1' || (r.id === 'p2' && p2Ctrl.isHuman)) {
                sfxLapFanfare(true);
                addCallout('🔥 FINAL LAP!!', r.id === 'p2' ? 1 : 0, '#fb923c', 1.65);
                if (r.id === 'p1') announceTacticalCallout('kart_final_lap', { cooldownMs: 25000 });
              }
            } else if (r.laps >= TOTAL_LAPS) {
              raceEnded = true;
              celebrateT = 2.4;
              const bWon = racers[0].totalDist + racers[1].totalDist >= racers[2].totalDist + racers[3].totalDist;
              audio.playArcadeFoley(bWon ? 'victory_fanfare' : 'defeat_sting');
              if (bWon) {
                burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.34, 32);
                spawnFireworkBurst(W * 0.3, FULL_VIEW_H * 0.25);
                spawnFireworkBurst(W * 0.7, FULL_VIEW_H * 0.25);
              }
            }
          }

          // Hit Golden / Wide / Rainbow Mega Star-Chevron Boost Zipper Pad!
          const boostHitW = curSeg.boostWide ? 0.84 : 0.56;
          if (curSeg.boost && Math.abs(r.x) < boostHitW && r.boostT < 0.72) {
            const isMegaRainbow = activeTrack.noGround && curSeg.boostWide;
            r.boostT = isMegaRainbow ? 1.42 : 1.18;
            teamBoost[r.team] = Math.min(100, teamBoost[r.team] + (isMegaRainbow ? 20 : 16));
            if (r.team === 'blue') {
              sfxMiniTurbo(isMegaRainbow);
              addCallout(
                isMegaRainbow ? '🌟 STAR CHEVRON HYPER-BOOST!!' : '⚡ ZIPPER BOOST!',
                r.id === 'p2' ? 1 : 0,
                isMegaRainbow ? '#f472b6' : '#fef08a',
                0.95
              );
            }
          }

          // Launch off Trick Jump Ramp!
          if (curSeg.ramp && Math.abs(r.x) < 0.66 && r.hopZ <= 3) {
            r.hopVz = 315;
            r.trickSpinT = 0.62;
            r.squashX = 0.84; r.squashY = 1.22;
            if (r.team === 'blue') sfxHop();
          }

          // Collect Track Coins!
          for (let ci = 0; ci < trackCoins.length; ci++) {
            const cn = trackCoins[ci];
            if (cn.respawnT <= 0 && Math.abs(wrapDz(r.z, cn.z)) < 16 && Math.abs(cn.x - r.x) < 0.28) {
              cn.respawnT = 9.0;
              r.coins = Math.min(10, r.coins + 1);
              if (r.id === 'p1') audio.playSpark();
            }
          }

          // Hit Individual Floating Rotating `?` Item Box -> Shatter & Trigger MK64 Roulette!
          for (let ib = 0; ib < itemBoxes.length; ib++) {
            const box = itemBoxes[ib];
            if (box.respawnT > 0) continue;
            if (Math.abs(wrapDz(r.z, box.z)) < 17 && Math.abs(box.x - r.x) < 0.27) {
              box.respawnT = 4.6;
              spawnShards(box.z, box.x, ['#facc15', '#38bdf8', '#f472b6', '#4ade80', '#ffffff'], 9);
              if (r.id === 'p1' || (r.id === 'p2' && p2Ctrl.isHuman)) sfxItemBoxShatter();
              if (!r.item && r.rouletteT <= 0 && r.itemCd <= 0) {
                r.itemCd = 1.6;
                r.rouletteT = 1.45;
                r.rouletteTick = 0.08;
                r.rouletteStep = 0;
              }
              break;
            }
          }

          // Collide with Track-Specific Hazards (Scuttling Beach Crabs / Snowmen / Cosmic Star-Chomps — hoppable!)
          for (let hi = 0; hi < hazards.length; hi++) {
            const hz = hazards[hi];
            if (hz.respawnT > 0) continue;
            if (Math.abs(wrapDz(r.z, hz.z)) < 17 && Math.abs(hz.x - r.x) < 0.27 && r.hopZ < 17) {
              const shardCols = hz.kind === 'snowman'
                ? ['#ffffff', '#e0f2fe', '#f97316', '#e52521']
                : hz.kind === 'crab'
                  ? ['#ef4444', '#fb923c', '#fef08a']
                  : ['#c084fc', '#fef08a', '#38bdf8'];
              if (r.starT > 0) {
                hz.respawnT = 6.0;
                spawnShards(hz.z, hz.x, shardCols, 10);
                if (r.team === 'blue') audio.playClick();
              } else if (r.invulnT <= 0) {
                hz.respawnT = hz.kind === 'snowman' ? 6.5 : 4.2;
                r.spinT = 1.18;
                r.speed *= 0.42;
                r.hopVz = 115;
                r.invulnT = 0.9;
                r.iceVx = 0;
                spawnShards(hz.z, hz.x, shardCols, 10);
                if (r.id === 'p1' || r.team === 'blue') {
                  sfxBananaSqueak();
                  const msg = hz.kind === 'crab'
                    ? '🦀 CRAB PINCH! HOP OVER IT!'
                    : hz.kind === 'snowman'
                      ? '⛄ BONKED A SNOWMAN!'
                      : '💫 COSMIC CHOMP HIT!';
                  addCallout(msg, r.id === 'p2' ? 1 : 0, '#fca5a5', 1.25);
                }
              }
            }
          }

          // Drive Over Physical Banana Peel -> Comical MK64 360° Spin-Out (can hop over it!)
          for (let bi = bananas.length - 1; bi >= 0; bi--) {
            const bn = bananas[bi];
            if (bn.ownerId === r.id && bn.dropGrace > 0) continue;
            if (Math.abs(wrapDz(r.z, bn.z)) < 16 && Math.abs(bn.x - r.x) < 0.26 && r.hopZ < 18) {
              bananas.splice(bi, 1);
              if (r.starT > 0) {
                spawnShards(r.z, r.x, ['#facc15', '#fef08a'], 5);
              } else if (r.invulnT <= 0) {
                r.spinT = 1.22;
                r.speed *= 0.4;
                r.hopVz = 105;
                r.invulnT = 0.85;
                r.iceVx = 0;
                if (r.id === 'p1' || r.team === 'blue') {
                  sfxBananaSqueak();
                  addCallout('🍌 WHOA!! BANANA SLIP!', r.id === 'p2' ? 1 : 0, '#fde047', 1.25);
                }
              }
            }
          }
        });

        // 5. Weighty Kart-to-Kart Bump Physics, Starman Knock-Spin & Orbiting Green Shell Contact!
        for (let i = 0; i < racers.length; i++) {
          for (let j = i + 1; j < racers.length; j++) {
            const a = racers[i];
            const b = racers[j];
            if (Math.abs(wrapDz(a.z, b.z)) < 16 && Math.abs(a.x - b.x) < 0.28 && Math.abs(a.hopZ - b.hopZ) < 22) {
              const push = a.x <= b.x ? -1 : 1;
              a.bumpVx += push * 1.45;
              b.bumpVx -= push * 1.45;
              a.x = Math.max(-1.24, Math.min(1.24, a.x + push * 0.06));
              b.x = Math.max(-1.24, Math.min(1.24, b.x - push * 0.06));

              if (a.starT > 0 && b.starT <= 0 && b.team !== a.team && b.invulnT <= 0) {
                b.spinT = 1.35; b.hopVz = 195; b.speed *= 0.36; b.invulnT = 1.0; b.iceVx = 0;
                if (a.team === 'blue') { sfxShellHit(false); screenPunch(); addCallout(`⭐ STAR SMASH ${b.name.toUpperCase()}!!`, a.id === 'p2' ? 1 : 0, '#fef08a', 1.3); }
              } else if (b.starT > 0 && a.starT <= 0 && a.team !== b.team && a.invulnT <= 0) {
                a.spinT = 1.35; a.hopVz = 195; a.speed *= 0.36; a.invulnT = 1.0; a.iceVx = 0;
                if (a.team === 'blue') { sfxShellHit(false); addCallout('⭐ KNOCKED BY STARMAN!!', a.id === 'p2' ? 1 : 0, '#fda4af', 1.2); }
              } else if (a.orbitShells > 0 && b.team !== a.team && b.starT <= 0 && b.invulnT <= 0) {
                a.orbitShells -= 1;
                if (a.orbitShells <= 0 && a.item === 'triple_green') a.item = null;
                b.spinT = 1.2; b.hopVz = 165; b.speed *= 0.4; b.invulnT = 0.9; b.iceVx = 0;
                spawnShards(b.z, b.x, ['#4ade80', '#ffffff'], 7);
                if (a.team === 'blue') { sfxShellHit(false); addCallout(`🟢 SHELL SHIELD HIT ${b.name.toUpperCase()}!`, a.id === 'p2' ? 1 : 0, '#86efac', 1.2); }
              } else if (b.orbitShells > 0 && a.team !== b.team && a.starT <= 0 && a.invulnT <= 0) {
                b.orbitShells -= 1;
                if (b.orbitShells <= 0 && b.item === 'triple_green') b.item = null;
                a.spinT = 1.2; a.hopVz = 165; a.speed *= 0.4; a.invulnT = 0.9; a.iceVx = 0;
                spawnShards(a.z, a.x, ['#4ade80', '#ffffff'], 7);
                if (a.team === 'blue' || b.team === 'blue') {
                  sfxShellHit(false);
                  if (a.team === 'blue') addCallout('🟢 HIT BY SHELL SHIELD!!', a.id === 'p2' ? 1 : 0, '#fda4af', 1.15);
                }
              } else if (a.id === 'p1' || b.id === 'p1') {
                sfxBump();
              }
            }
          }
        }
      }

      // Update Mobile Mario Kart 64 Touch HUD
      if (fkTouchHud) {
        const p1 = racers[0];
        const dispIco = p1.rouletteT > 0
          ? ITEMS[ROULETTE_IDS[Math.floor(animT * 19) % ROULETTE_IDS.length]].short
          : (p1.item ? ITEMS[p1.item]?.short || '·' : '·');
        const subTxt = p1.rouletteT > 0
          ? 'SPIN'
          : p1.item === 'triple_green' && p1.orbitShells > 0
            ? `×${p1.orbitShells}`
            : p1.item === 'golden_mushroom' && p1.goldenMushT > 0
              ? `${p1.goldenMushT.toFixed(1)}s`
              : 'ITEM';
        const glowCol = p1.driftStage === 3 ? '#ff3b1f' : p1.driftStage === 2 ? '#fb923c' : p1.driftStage === 1 ? '#facc15' : '#ffffff';
        const nitPct = Math.round(teamBoost.blue);
        const touchSig = `${dispIco}|${subTxt}|${Boolean(p1.item || p1.rouletteT > 0)}|${nitPct}|${glowCol}`;
        if (touchSig !== lastTouchSig) {
          lastTouchSig = touchSig;
          const icoEl = fkTouchHud.querySelector('#fk-touch-item-ico');
          const nitLbl = fkTouchHud.querySelector('#fk-touch-nitro-lbl');
          if (icoEl) icoEl.textContent = dispIco;
          if (fkItemSub) fkItemSub.textContent = subTxt;
          if (fkItemBtn) fkItemBtn.style.opacity = p1.item || p1.rouletteT > 0 ? '1' : '0.48';
          if (nitLbl) nitLbl.textContent = `${nitPct}%`;
          if (fkNitroBtn) fkNitroBtn.style.opacity = nitPct >= 32 ? '1' : '0.5';
          if (fkDriftBtn) {
            fkDriftBtn.style.borderColor = glowCol;
            fkDriftBtn.style.boxShadow = p1.driftStage >= 2 ? `0 0 24px ${glowCol}` : '0 8px 22px rgba(239,68,68,0.45)';
          }
        }
      }

      const ranks = getRankings();
      const bLaps = racers[0].laps + racers[1].laps;
      const rLaps = racers[2].laps + racers[3].laps;
      const nit = Math.round(teamBoost.blue);
      const seatTxt = getActiveP2SeatBadge(aiProf.mmr);
      const i1Txt = getItemIcon(racers[0]);
      const i2Txt = getItemIcon(racers[1]);
      const sig = `${activeTrack.id}|${ranks.p1.label}|${racers[0].laps}|${i1Txt}|${ranks.p2.label}|${racers[1].laps}|${i2Txt}|${nit}|${bLaps}|${rLaps}|${seatTxt}`;
      if (sig !== lastHudSig) {
        lastHudSig = sig;
        if (p1pEl) p1pEl.textContent = `${ranks.p1.label} · L${Math.min(TOTAL_LAPS, racers[0].laps + 1)}/${TOTAL_LAPS}`;
        if (p2pEl) p2pEl.textContent = `${ranks.p2.label} · L${Math.min(TOTAL_LAPS, racers[1].laps + 1)}/${TOTAL_LAPS}`;
        if (i1El) i1El.textContent = i1Txt;
        if (i2El) i2El.textContent = i2Txt;
        if (nitEl) nitEl.textContent = `${nit}%`;
        if (blueEl) blueEl.textContent = `${bLaps}/${TEAM_LAPS_TARGET}`;
        if (redEl) redEl.textContent = `${rLaps}/${TEAM_LAPS_TARGET}`;
        if (seatEl) seatEl.textContent = seatTxt;
      }
    }

    const ranks = getRankings();
    const splitPref = getXboxSplitscreenPref();
    const singleView = splitPref === 'off' ? true : splitPref === 'on' ? false : (isPhone && !p2Ctrl.isHuman && !isXboxSplitscreenActive());
    if (singleView) {
      renderSplitViewport(racers[0], 0, FULL_VIEW_H, `👑 ${p1Name.slice(0, 8)}`, ranks, true);
    } else {
      renderSplitViewport(racers[0], 0, SPLIT_H, `👑 ${p1Name.slice(0, 8)}`, ranks, false);
      ctx.fillStyle = activeTrack.accent;
      ctx.fillRect(0, SPLIT_H, W, DIV_H);
      renderSplitViewport(racers[1], SPLIT_H + DIV_H, SPLIT_H, `🎀 ${partnerLabel.slice(0, 8)}`, ranks, false);
    }

    if (!paused) callouts = callouts.filter((co) => { co.life -= dt; return co.life > 0.04; });

    // Bottom On-Canvas Legend Strip
    ctx.fillStyle = '#0a1228';
    ctx.fillRect(0, FULL_VIEW_H, W, BAR_H);
    ctx.fillStyle = activeTrack.accent;
    ctx.font = '800 10.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(
      singleView
        ? `${activeTrack.icon} ${activeTrack.shortName} · AUTO-GAS ON · Slide to Steer · Hold 🔥 HOP·DRIFT (E→E→BOOST!) · Tap 🎁 ITEM & 🗺️ Track!`
        : `${activeTrack.icon} ${activeTrack.shortName} · [W/A/D or L-Stick+RT] Drive · [R/Shift/Space/RB] 🔥 Hop-Drift · [E/X] 🎁 Item · [Q/LB] ⚡ Nitro · [View/M] 🗺️ Tracks!`,
      W / 2,
      FULL_VIEW_H + BAR_H / 2
    );

    if (paused) drawCanvasOverlayMessage(ctx, W, H, { title: '⏸ MARIO KART 64 PAUSED', subtitle: '[Start / P] Resume · Click ↺ Restart', accent: activeTrack.accent });
    raf = requestAnimationFrame(frame);
  }

  raf = requestAnimationFrame(frame);
  active3dCleanup = () => {
    finished = true;
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onWinBlur);
    fkTouchCleanup();
    unsubRemoteP2();
    unbindQol();
  };
}

// =========================================================================
// 2. 🛹🔥 TONY HAWK'S PRO VELVET 3 — 3D SPLIT-SCREEN 2v2 COMBO SKATEPARK!
//    Top Split = P1 · Bottom Split = P2 · Live 3D Park with Halfpipes, Funbox,
//    Grind Rails, REVERTS [RT], MANUALS [LB], Grinds [Y], Flips [X], Grabs [B],
//    & Full Flashing THPS3 SPECIAL METER Moves [LT/RB]!
// =========================================================================
export function mountFetzerSkatepark(container, opts = {}) {
  const { charDef, coop = false, p1Name = 'Freder', p2Name = 'GraxDRE', skillCalibration = null, onComplete } = opts;
  cleanupKartAndSkate3d();

  const first = (charDef?.name || 'GraxDRE').split(' ')[0];
  const partnerLabel = p2Name && p2Name !== p1Name ? p2Name : first;
  const [evil1, evil2] =
    Array.isArray(opts?.arenaMatch?.rivals) && opts.arenaMatch.rivals.length >= 2
      ? opts.arenaMatch.rivals
      : getEvilRivalDuo('fetzer_kart', charDef?.id);
  const aiProf = getArenaAiProfile(opts?.enemyMmr || skillCalibration?.enemyMmr || skillCalibration?.mmr || opts?.arenaMatch?.mmr || 1000);
  const devProf = getDeviceProfile();
  const isPhone =
    devProf.id === 'phone' ||
    devProf.id === 'tablet' ||
    document.body.classList.contains('device-phone') ||
    document.body.classList.contains('device-tablet');

  const W = 880;
  const SPLIT_H = 228;
  const DIV_H = 4;
  const BAR_H = 24;
  const FULL_VIEW_H = SPLIT_H * 2 + DIV_H;
  const H = FULL_VIEW_H + BAR_H;

  // HUGE Multi-Zone 3D Skatepark (Nearly 8× Larger Area!) with TRUE CURVED 3D QUARTER PIPES,
  // a Full West Halfpipe U-Ramp, East Back-to-Back Spine Transfer, Center Funbox & Grindable Coping Lips!
  const PARK_X = 1150;
  const PARK_Z = 1350;

  // 10 TRUE CURVED 3D QUARTER PIPES (4 Giant Perimeter Bowl QPs + 6 Freestanding Interior QPs!)
  // Each QP uses a 5-strip concave quarter-circle curve + solid side endcaps + top deck + grindable metal coping!
  const QUARTER_PIPES = [
    // 4 Giant Perimeter Bowl Quarter Pipes
    { axis: 'z', lip: -PARK_Z, face: 1, minSpan: -PARK_X, maxSpan: PARK_X, depth: 150, h: 138, deckD: 42, perimeter: true, colRgb: '244, 114, 182', edge: '#fbcfe8', coping: '#ff85b3', name: 'NORTH SAKURA BOWL' },
    { axis: 'z', lip: PARK_Z, face: -1, minSpan: -PARK_X, maxSpan: PARK_X, depth: 150, h: 138, deckD: 42, perimeter: true, colRgb: '52, 211, 153', edge: '#a7f3d0', coping: '#34d399', name: 'SOUTH EMERALD BOWL' },
    { axis: 'x', lip: -PARK_X, face: 1, minSpan: -PARK_Z, maxSpan: PARK_Z, depth: 150, h: 138, deckD: 42, perimeter: true, colRgb: '56, 189, 248', edge: '#bae6fd', coping: '#38bdf8', name: 'WEST SAPPHIRE BOWL' },
    { axis: 'x', lip: PARK_X, face: -1, minSpan: -PARK_Z, maxSpan: PARK_Z, depth: 150, h: 138, deckD: 42, perimeter: true, colRgb: '251, 146, 60', edge: '#fde68a', coping: '#fb923c', name: 'EAST SUNSET BOWL' },
    // Freestanding West Halfpipe U-Ramp (Two facing curved QPs for endless vert pumping & reverts!)
    { axis: 'x', lip: -820, face: 1, minSpan: -290, maxSpan: 290, depth: 118, h: 120, deckD: 38, perimeter: false, colRgb: '244, 114, 182', edge: '#fbcfe8', coping: '#fef08a', name: 'HALFPIPE WEST VERT' },
    { axis: 'x', lip: -340, face: -1, minSpan: -290, maxSpan: 290, depth: 118, h: 120, deckD: 38, perimeter: false, colRgb: '56, 189, 248', edge: '#bae6fd', coping: '#fef08a', name: 'HALFPIPE EAST VERT' },
    // Freestanding East Pro Back-to-Back SPINE Quarter Pipes (Hold Forward at lip for Spine Transfer!)
    { axis: 'x', lip: 640, face: -1, minSpan: -280, maxSpan: 280, depth: 122, h: 124, deckD: 28, perimeter: false, isSpine: true, colRgb: '251, 191, 36', edge: '#fef08a', coping: '#facc15', name: 'EAST SPINE VERT' },
    { axis: 'x', lip: 696, face: 1, minSpan: -260, maxSpan: 260, depth: 118, h: 124, deckD: 28, perimeter: false, isSpine: true, colRgb: '192, 132, 252', edge: '#e9d5ff', coping: '#facc15', name: 'EAST SPINE BACKSIDE' },
    // Freestanding North & South Plaza Pro Quarter Pipes
    { axis: 'z', lip: -920, face: 1, minSpan: -360, maxSpan: 360, depth: 122, h: 124, deckD: 40, perimeter: false, colRgb: '236, 72, 153', edge: '#fbcfe8', coping: '#fef08a', name: 'NORTH PRO QUARTERPIPE' },
    { axis: 'z', lip: 920, face: -1, minSpan: -360, maxSpan: 360, depth: 122, h: 124, deckD: 40, perimeter: false, colRgb: '16, 185, 129', edge: '#a7f3d0', coping: '#fef08a', name: 'SOUTH PRO QUARTERPIPE' }
  ];

  const RAILS = [
    { x0: -255, z0: -900, x1: -255, z1: -320, h0: 30, h1: 30, col: '#38bdf8', name: 'North Sapphire Rail' },
    { x0: -255, z0: 320, x1: -255, z1: 900, h0: 30, h1: 30, col: '#38bdf8', name: 'South Sapphire Rail' },
    { x0: 330, z0: -880, x1: 330, z1: 880, h0: 30, h1: 30, col: '#ff7eb6', name: 'Velvet Blvd Rail' },
    { x0: 0, z0: -250, x1: 0, z1: 250, h0: 62, h1: 62, col: '#facc15', name: 'Mega Funbox Spine' },
    { x0: -430, z0: -640, x1: 430, z1: -640, h0: 32, h1: 32, col: '#34d399', name: 'North Plaza Rail' },
    { x0: -430, z0: 640, x1: 430, z1: 640, h0: 32, h1: 32, col: '#a78bfa', name: 'South Plaza Rail' },
    { x0: -320, z0: 320, x1: -110, z1: 530, h0: 32, h1: 56, col: '#fde047', name: 'Sunset Diagonal Rail' },
    { x0: 340, z0: -280, x1: 510, z1: -460, h0: 56, h1: 32, col: '#f472b6', name: 'Sakura Diagonal Rail' },
    { x0: -920, z0: -820, x1: -920, z1: 820, h0: 36, h1: 36, col: '#60a5fa', name: 'West Alley Rail' },
    { x0: 920, z0: -820, x1: 920, z1: 820, h0: 36, h1: 36, col: '#fb923c', name: 'East Alley Rail' },
    { x0: -210, z0: 0, x1: 210, z1: 0, h0: 44, h1: 44, col: '#fef08a', name: 'Plaza Crown Rail' }
  ];

  // Auto-register EVERY Quarter Pipe's Metal Coping Lip as a grindable 3D rail!
  QUARTER_PIPES.forEach((qp) => {
    const pad = qp.perimeter ? 220 : 0;
    if (qp.axis === 'z') {
      RAILS.push({
        x0: qp.minSpan + pad, z0: qp.lip,
        x1: qp.maxSpan - pad, z1: qp.lip,
        h0: qp.h, h1: qp.h, col: qp.coping, name: `${qp.name} Coping`, isCoping: true
      });
    } else {
      RAILS.push({
        x0: qp.lip, z0: qp.minSpan + pad,
        x1: qp.lip, z1: qp.maxSpan - pad,
        h0: qp.h, h1: qp.h, col: qp.coping, name: `${qp.name} Coping`, isCoping: true
      });
    }
  });

  // Interactive 3D Launch Kickers & Center Funbox Deck!
  const KICKERS = [
    { x: 0, z: 0, hx: 155, hz: 220, h: 48, col: 'rgba(250, 204, 21, 0.42)', edge: '#fde047', name: 'CENTER FUNBOX' },
    { x: -640, z: -560, hx: 105, hz: 130, h: 52, col: 'rgba(56, 189, 248, 0.42)', edge: '#7dd3fc', name: 'NW MEGA KICKER' },
    { x: 640, z: -560, hx: 105, hz: 130, h: 52, col: 'rgba(244, 114, 182, 0.42)', edge: '#fbcfe8', name: 'NE MEGA KICKER' },
    { x: -640, z: 560, hx: 105, hz: 130, h: 52, col: 'rgba(52, 211, 153, 0.42)', edge: '#6ee7b7', name: 'SW MEGA KICKER' },
    { x: 640, z: 560, hx: 105, hz: 130, h: 52, col: 'rgba(192, 132, 252, 0.42)', edge: '#e9d5ff', name: 'SE MEGA KICKER' }
  ];

  // 20 Floating Golden Combo Stars suspended over Quarter Pipe lips, Halfpipe, Spine, Rails & Kickers!
  const PARK_STARS = [
    { x: 0, y: 98, z: 0, cd: 0 },
    { x: -255, y: 66, z: -520, cd: 0 },
    { x: -255, y: 66, z: 520, cd: 0 },
    { x: 330, y: 66, z: -450, cd: 0 },
    { x: 330, y: 66, z: 450, cd: 0 },
    { x: 0, y: 74, z: -640, cd: 0 },
    { x: 0, y: 74, z: 640, cd: 0 },
    { x: -640, y: 112, z: -560, cd: 0 },
    { x: 640, y: 112, z: -560, cd: 0 },
    { x: -640, y: 112, z: 560, cd: 0 },
    { x: 640, y: 112, z: 560, cd: 0 },
    { x: -800, y: 158, z: 0, cd: 0 },  // Above West Halfpipe Left Coping!
    { x: -360, y: 158, z: 0, cd: 0 },  // Above West Halfpipe Right Coping!
    { x: 668, y: 175, z: 0, cd: 0 },   // Above East Spine Peak!
    { x: 0, y: 162, z: -905, cd: 0 },  // Above North Pro Quarter Pipe!
    { x: 0, y: 162, z: 905, cd: 0 },   // Above South Pro Quarter Pipe!
    { x: 0, y: 168, z: -1290, cd: 0 },
    { x: 0, y: 168, z: 1290, cd: 0 },
    { x: -920, y: 76, z: 0, cd: 0 },
    { x: 920, y: 76, z: 0, cd: 0 }
  ];

  // Scenic Perimeter 3D Pylons / Neon Palm Landmarks for crystal-clear spatial orientation!
  const PYLONS = [
    { x: -1040, z: -1080, h: 240, col: '#ff7eb6', top: '#fef08a' },
    { x: 1040, z: -1080, h: 240, col: '#38bdf8', top: '#fef08a' },
    { x: -1040, z: 1080, h: 240, col: '#34d399', top: '#fef08a' },
    { x: 1040, z: 1080, h: 240, col: '#c084fc', top: '#fef08a' },
    { x: -1080, z: 0, h: 210, col: '#60a5fa', top: '#bae6fd' },
    { x: 1080, z: 0, h: 210, col: '#fb923c', top: '#fed7aa' },
    { x: 0, z: -1295, h: 260, col: '#f472b6', top: '#fef08a' },
    { x: 0, z: 1295, h: 260, col: '#34d399', top: '#fef08a' }
  ];

  function wrapAngle(a) {
    let r = a;
    while (r > Math.PI) r -= Math.PI * 2;
    while (r < -Math.PI) r += Math.PI * 2;
    return r;
  }

  function closestPointOnRail(rl, px, pz) {
    const dx = rl.x1 - rl.x0;
    const dz = rl.z1 - rl.z0;
    const len2 = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((px - rl.x0) * dx + (pz - rl.z0) * dz) / len2));
    const rx = rl.x0 + dx * t;
    const rz = rl.z0 + dz * t;
    const ry = rl.h0 + (rl.h1 - rl.h0) * t;
    return { t, rx, ry, rz, dist: Math.hypot(px - rx, pz - rz), len: Math.sqrt(len2) };
  }

  const FLIPS = ['Kickflip', 'Heelflip', '360 Flip', 'Hardflip', 'Impossible'];
  const GRABS = ['Melon Grab', 'Indy Grab', 'Benihana', 'Method', 'Nosegrab'];
  const GRINDS = ['50-50 Grind', '5-0 Grind', 'Boardslide', 'Crooked Grind', 'Darkslide'];
  const AIR_SPECIALS = {
    DL_X: { name: '🌪️ THE 900!!', pts: 2600, spin: Math.PI * 5 },
    DR_X: { name: '🔥 SAKURA MC-TWIST!!', pts: 2500, spin: Math.PI * 4 },
    DL_B: { name: '👼 CHRIST AIR DELUXE!!', pts: 2450, spin: Math.PI * 2 },
    DR_B: { name: '💖 SUPERMAN SEATGRAB!!', pts: 2550, spin: Math.PI * 2 }
  };
  const GROUND_SPECIALS = {
    UD: { grind: '✨ CROOKED DARKSLIDE!!', manual: '✨ PRIMO CASPER SLIDE!!', grindPts: 1950, manualPts: 1800 },
    DU: { grind: '🔥 STARLIGHT COFFEE GRIND!!', manual: '💖 KAWAII HANDSTAND MANUAL!!', grindPts: 2050, manualPts: 1850 }
  };
  const SPECIAL_LIST = Object.values(AIR_SPECIALS);

  // Shared Team Special Energy Meter (0–100%): once filled to 100%, SPECIAL MODE activates so you can chain Air + Grind + Manual Specials!
  let blueScore = 0;
  let redScore = 0;
  let blueSpecial = 65;
  let redSpecial = 45;
  let blueSpecialActive = false;
  let redSpecialActive = false;
  let timeLeft = 50;
  let overtime = false;
  let overtimeElapsed = 0;
  let overtimeAllFinished = false;
  let overtimeFinishBeat = 0;

  const makeSkater = (id, team, x, z, yaw, colA, colB, name) => ({
    id, team, x, y: 0, z, vx: 0, vy: 0, vz: 0, yaw, speed: 340,
    // Silky-smooth independent 3D Chase Camera state (NEVER instant-snaps on walls or vert launches!)
    camYaw: yaw,
    camX: x - Math.sin(yaw) * 230,
    camY: 78,
    camZ: z - Math.cos(yaw) * 230,
    camPitch: 0.12,
    camOrbit: 0,
    camSweepT: 0,
    state: 'ground', // 'ground' | 'air' | 'grind' | 'manual'
    railIdx: -1,
    railT: 0,
    railDir: 1,
    kickerCd: 0,
    vertAir: false,
    revertWin: 0,
    spinVis: 0,
    balance: 0, // [-1 .. +1] for Grind/Manual balance meter!
    balVel: 0,
    comboPts: 0,
    comboMult: 0,
    comboChain: [],
    lastTrick: 'Fill ★ Special: ↑↓/↓↑+Y Special Grind/Manual · ↓←/↓→+X/B Air Specials!',
    trickFlashT: 0,
    specialMoveT: 0,
    specialGrindOrManual: false,
    armedSpecialLand: null, // { variant: 'UD'|'DU', t: number } when ↑↓+Y / ↓↑+Y pressed mid-air!
    dirBuf: [], // directional tap ring buffer for authentic THPS3 Special combos!
    overtimeFinished: false,
    colA, colB, name,
    aiCd: 0.6 + Math.random() * 0.5
  });

  function hasActiveCombo(s) {
    return (
      s.comboMult > 0 ||
      s.comboPts > 0 ||
      s.state === 'air' ||
      s.state === 'grind' ||
      s.state === 'manual' ||
      s.revertWin > 0
    );
  }

  function lockSkaterOvertime(s, msg = null) {
    if (s.overtimeFinished) return;
    s.overtimeFinished = true;
    s.ollieHeld = false;
    s.ollieCharge = 0;
    s.armedSpecialLand = null;
    s.revertWin = 0;
    s.specialGrindOrManual = false;
    s.railIdx = -1;
    s.vertAir = false;
    if (msg) {
      s.lastTrick = msg;
      s.trickFlashT = 2.0;
    }
  }

  function isTeamSpecialReady(team) {
    return team === 'blue' ? (blueSpecialActive || blueSpecial >= 100) : (redSpecialActive || redSpecial >= 100);
  }

  function consumeSpecialCharge(team, cost = 34) {
    if (team === 'blue') {
      blueSpecial = Math.max(0, blueSpecial - cost);
      if (blueSpecial <= 0) blueSpecialActive = false;
    } else {
      redSpecial = Math.max(0, redSpecial - cost);
      if (redSpecial <= 0) redSpecialActive = false;
    }
  }

  function recordSkateDir(s, dir) {
    const now = performance.now();
    const last = s.dirBuf[s.dirBuf.length - 1];
    if (last && last.dir === dir && now - last.t < 75) return;
    s.dirBuf.push({ dir, t: now });
    if (s.dirBuf.length > 8) s.dirBuf.shift();
  }

  function consumeDirPair(s, pairs, windowMs = 540) {
    const now = performance.now();
    const recent = s.dirBuf.filter((e) => now - e.t <= windowMs);
    if (recent.length < 2) return null;
    const prev = recent[recent.length - 2].dir;
    const cur = recent[recent.length - 1].dir;
    for (const [key, a, b] of pairs) {
      if (prev === a && cur === b) {
        s.dirBuf = [];
        return key;
      }
    }
    return null;
  }

  function findNearbyRailIdx(s, maxDist = 115) {
    let bestIdx = -1;
    let bestD = maxDist;
    RAILS.forEach((rl, i) => {
      const cp = closestPointOnRail(rl, s.x, s.z);
      const hDiff = Math.abs(s.y - cp.ry);
      if (cp.dist < bestD && hDiff < 95) {
        bestD = cp.dist;
        bestIdx = i;
      }
    });
    return bestIdx;
  }

  function snapSkaterToRail(s, railIdx) {
    const rl = RAILS[railIdx];
    const cp = closestPointOnRail(rl, s.x, s.z);
    const rdx = rl.x1 - rl.x0;
    const rdz = rl.z1 - rl.z0;
    const dot = Math.sin(s.yaw) * rdx + Math.cos(s.yaw) * rdz;
    s.railIdx = railIdx;
    s.railT = cp.t;
    s.railDir = dot >= 0 ? 1 : -1;
    s.x = cp.rx;
    s.y = cp.ry;
    s.z = cp.rz;
    s.vy = 0;
    s.yaw = Math.atan2(rdx * s.railDir, rdz * s.railDir);
    return rl;
  }

  const skaters = [
    makeSkater('p1', 'blue', -160, 460, Math.PI, '#fef08a', '#f59e0b', p1Name),
    makeSkater('p2', 'blue', 160, -460, 0, '#fbcfe8', '#ec4899', partnerLabel),
    makeSkater('e1', 'red', -520, -420, 0.4, '#fda4af', '#e11d48', evil1.short),
    makeSkater('e2', 'red', 520, 420, Math.PI + 0.4, '#d8b4fe', '#7e22ce', evil2.short)
  ];

  let animT = 0;
  let paused = false;
  let finished = false;
  let p2HumanTs = 0;
  let lastTs = performance.now();
  let raf = null;
  const keys = {};

  function addComboTrick(s, label, pts, isSpecial = false, extraSpin = Math.PI * 2) {
    if (s.overtimeFinished) return;
    s.comboPts += pts;
    s.comboMult += 1;
    s.comboChain.push(label);
    if (s.comboChain.length > 5) s.comboChain.shift();
    s.lastTrick = isSpecial ? `★ ${label} (+${pts})` : `${label} (+${pts})`;
    s.trickFlashT = isSpecial ? 1.8 : 1.3;
    s.spinVis += extraSpin;
    if (isSpecial) s.specialMoveT = 1.85;
    if (s.team === 'blue') {
      if (!isSpecial) {
        blueSpecial = Math.min(100, blueSpecial + 14);
        if (blueSpecial >= 100) blueSpecialActive = true;
      }
      audio.playArcadeFoley(isSpecial ? 'skate_special' : 'jewel_match', Math.min(6, s.comboMult));
      if (isSpecial) { screenAuraFlash('gold'); screenPunch(); }
    } else {
      if (!isSpecial) {
        redSpecial = Math.min(100, redSpecial + 11);
        if (redSpecial >= 100) redSpecialActive = true;
      }
    }
  }

  function bankCombo(s) {
    if (s.comboPts <= 0 || s.comboMult <= 0) {
      if (overtime && !s.overtimeFinished && s.state === 'ground' && s.revertWin <= 0) {
        lockSkaterOvertime(s, '⏱ OVERTIME RUN COMPLETE!');
      }
      return;
    }
    const total = s.comboPts * s.comboMult;
    if (s.team === 'blue') {
      blueScore += total;
      audio.playSuccess();
    } else {
      redScore += total;
    }
    s.lastTrick = overtime
      ? `🔥 OVERTIME LANDED +${total.toLocaleString()} PTS!!`
      : `✅ LANDED +${total.toLocaleString()} PTS!!`;
    s.trickFlashT = overtime ? 2.2 : 1.6;
    s.comboPts = 0;
    s.comboMult = 0;
    s.comboChain = [];
    if (overtime) {
      lockSkaterOvertime(s);
    }
  }

  function bailCombo(s) {
    const lostComboPts = (s.comboPts || 0) * Math.max(1, s.comboMult || 1);
    s.comboPts = 0;
    s.comboMult = 0;
    s.comboChain = [];
    s.state = 'ground';
    s.ollieHeld = false;
    s.ollieCharge = 0;
    s.specialGrindOrManual = false;
    s.armedSpecialLand = null;
    s.balance = 0;
    s.balVel = 0;
    s.lastTrick = overtime ? '💥 OVERTIME BAIL! Run Complete!' : '💥 BAILED! Shake it off & shred again!';
    s.trickFlashT = overtime ? 2.0 : 1.2;
    if (overtime) lockSkaterOvertime(s);
    if (s.team === 'blue') {
      audio.playWarning();
      screenPunch();
      if (s.id === 'p1' && lostComboPts >= 400) {
        announceCoachTip('coach_skate_bail', { cooldownMs: 18000 });
      }
    }
  }

  function actOllie(s, charge = 0.55) {
    if (finished || paused || s.overtimeFinished) return;
    if (s.state === 'ground' || s.state === 'manual' || s.state === 'grind') {
      const fromGrindOrManual = s.state !== 'ground';
      const activeQp = s.onQp;
      const ch = Math.max(0, Math.min(1, Number(charge) || 0));
      const popMult = 0.96 + ch * 0.30; // Quick tap pops cleanly; full crouch-charge launches higher!
      s.state = 'air';
      s.ollieHeld = false;
      s.ollieCharge = 0;
      s.specialGrindOrManual = false;
      s.railIdx = -1;
      s.onQp = null;
      s.vy = (fromGrindOrManual ? 425 : 395) * popMult;
      s.vertAir = Boolean(activeQp) || Math.abs(s.z) > PARK_Z - 155 || Math.abs(s.x) > PARK_X - 155;
      if (activeQp) {
        s.vy = 600 + ch * 95;
        s.qpCd = 0.52;
        addComboTrick(s, `🚀 BONED ${activeQp.name}!`, 460);
      } else if (s.vertAir) {
        s.vy = 525 + ch * 80;
      }
      if (s.team === 'blue') audio.playArcadeFoley('jump_boing');
    }
  }

  // Trigger a specific Air Special (↓← + X, ↓→ + X, ↓← + B, ↓→ + B)!
  function triggerAirSpecial(s, code) {
    if (s.overtimeFinished) return;
    const sp = AIR_SPECIALS[code] || SPECIAL_LIST[0];
    consumeSpecialCharge(s.team, 34);
    if (s.state !== 'air') { s.state = 'air'; s.vy = 470; }
    addComboTrick(s, sp.name, sp.pts, true, sp.spin);
  }

  // Trigger Special Grind OR Special Manual depending on whether skater is landing on a rail or flat ground!
  function triggerSpecialGrindOrManual(s, variant = 'UD', { allowArmInAir = true } = {}) {
    if (s.overtimeFinished) return false;
    const def = GROUND_SPECIALS[variant] || GROUND_SPECIALS.UD;
    const railIdx = findNearbyRailIdx(s, 125);
    if (railIdx >= 0) {
      consumeSpecialCharge(s.team, 32);
      s.state = 'grind';
      s.specialGrindOrManual = true;
      s.armedSpecialLand = null;
      snapSkaterToRail(s, railIdx);
      s.balance = (Math.random() - 0.5) * 0.2;
      s.balVel = (Math.random() < 0.5 ? -1 : 1) * 0.4;
      addComboTrick(s, def.grind, def.grindPts, true, Math.PI * 2);
      if (s.team === 'blue') audio.playArcadeFoley('skate_grind');
      return true;
    }
    if (s.state === 'ground' || s.state === 'manual' || (s.state === 'air' && s.y < 38)) {
      consumeSpecialCharge(s.team, 32);
      s.state = 'manual';
      s.specialGrindOrManual = true;
      s.armedSpecialLand = null;
      s.y = 0;
      s.vy = 0;
      s.balance = (Math.random() - 0.5) * 0.18;
      s.balVel = (Math.random() < 0.5 ? -1 : 1) * 0.34;
      addComboTrick(s, def.manual, def.manualPts, true, Math.PI * 2);
      return true;
    }
    if (allowArmInAir && s.state === 'air') {
      // Armed mid-air! Automatically lands into Special Grind (if rail) or Special Manual (if flat ground)!
      s.armedSpecialLand = { variant, t: 1.4 };
      s.lastTrick = '★ SPECIAL GRIND/MANUAL ARMED FOR LANDING!!';
      s.trickFlashT = 1.25;
      if (s.team === 'blue') audio.playSpark();
      return true;
    }
    return false;
  }

  function actFlip(s) {
    if (finished || paused || s.overtimeFinished) return;
    // Check authentic THPS3 Air Flip Special inputs: ↓ ← + Square/X (THE 900) · ↓ → + Square/X (SAKURA MC-TWIST)!
    if (isTeamSpecialReady(s.team)) {
      const spKey = consumeDirPair(s, [['DL_X', 'D', 'L'], ['DR_X', 'D', 'R']]);
      if (spKey && (s.state === 'air' || s.y > 4 || s.state === 'ground')) {
        if (s.state === 'ground') actOllie(s);
        triggerAirSpecial(s, spKey);
        return;
      }
    }
    if (s.state === 'ground') actOllie(s);
    if (s.state === 'air') {
      const name = FLIPS[Math.floor(Math.random() * FLIPS.length)];
      addComboTrick(s, `🌀 ${name}`, 320);
    }
  }

  function actGrab(s) {
    if (finished || paused || s.overtimeFinished) return;
    // Check authentic THPS3 Air Grab Special inputs: ↓ ← + Circle/B (CHRIST AIR) · ↓ → + Circle/B (SUPERMAN SEATGRAB)!
    if (isTeamSpecialReady(s.team)) {
      const spKey = consumeDirPair(s, [['DL_B', 'D', 'L'], ['DR_B', 'D', 'R']]);
      if (spKey && (s.state === 'air' || s.y > 4 || s.state === 'ground')) {
        if (s.state === 'ground') actOllie(s);
        triggerAirSpecial(s, spKey);
        return;
      }
    }
    if (s.state === 'ground') actOllie(s);
    if (s.state === 'air') {
      const name = GRABS[Math.floor(Math.random() * GRABS.length)];
      addComboTrick(s, `✋ ${name}`, 380);
    }
  }

  function actGrind(s) {
    if (finished || paused || s.overtimeFinished) return;
    // Check authentic THPS3 Special Grind / Special Manual inputs: ↑ ↓ + Triangle/Y OR ↓ ↑ + Triangle/Y!
    if (isTeamSpecialReady(s.team)) {
      const spVar = consumeDirPair(s, [['UD', 'U', 'D'], ['DU', 'D', 'U']]);
      if (spVar) {
        triggerSpecialGrindOrManual(s, spVar, { allowArmInAir: true });
        return;
      }
    }
    // Standard Grind: snap cleanly onto nearest 3D rail if within magnetic range!
    const bestIdx = findNearbyRailIdx(s, 115);
    if (bestIdx >= 0) {
      s.state = 'grind';
      s.specialGrindOrManual = false;
      snapSkaterToRail(s, bestIdx);
      s.balance = (Math.random() - 0.5) * 0.24;
      s.balVel = (Math.random() < 0.5 ? -1 : 1) * 0.45;
      const gName = GRINDS[Math.floor(Math.random() * GRINDS.length)];
      addComboTrick(s, `⚡ ${gName}`, 440);
      if (s.team === 'blue') audio.playArcadeFoley('skate_grind');
    } else if (s.state === 'air') {
      addComboTrick(s, '⚡ Air Stall', 240);
    }
  }

  // 🔄 THPS3 REVERT ([RT] right on ramp landing -> links Vert Air straight into a Manual!)
  function actRevert(s) {
    if (finished || paused || s.overtimeFinished) return;
    if (s.revertWin > 0 || (s.state === 'air' && s.y < 52)) {
      s.revertWin = 0;
      s.state = 'manual';
      s.specialGrindOrManual = false;
      s.y = 0;
      s.vy = 0;
      s.balance = (Math.random() - 0.5) * 0.2;
      s.balVel = (Math.random() < 0.5 ? -1 : 1) * 0.38;
      addComboTrick(s, '🔄 REVERT → MANUAL!', 480);
    } else {
      actManual(s);
    }
  }

  // ⚖️ THPS3 MANUAL / NOSE MANUAL ([LB] on ground -> links combos across flat ground!)
  function actManual(s) {
    if (finished || paused || s.overtimeFinished) return;
    if (s.state === 'ground') {
      s.state = 'manual';
      s.specialGrindOrManual = false;
      s.balance = (Math.random() - 0.5) * 0.22;
      s.balVel = (Math.random() < 0.5 ? -1 : 1) * 0.38;
      addComboTrick(s, Math.random() < 0.5 ? '⚖️ Manual' : '⚖️ Nose Manual', 280);
    } else if (s.state === 'manual') {
      s.state = 'ground';
      s.specialGrindOrManual = false;
      bankCombo(s);
    }
  }

  // ★ Quick-Access Special Trigger (for AI / touch button / [LT/RB/Q] shortcut)
  function actSpecial(s) {
    if (finished || paused || s.overtimeFinished) return;
    if (!isTeamSpecialReady(s.team)) {
      const meter = s.team === 'blue' ? blueSpecial : redSpecial;
      if (s.team === 'blue') s.lastTrick = `★ Special Meter at ${Math.round(meter)}% — land tricks to fill!`;
      return;
    }
    if (s.state === 'air') {
      const codes = Object.keys(AIR_SPECIALS);
      triggerAirSpecial(s, codes[Math.floor(Math.random() * codes.length)]);
    } else {
      triggerSpecialGrindOrManual(s, Math.random() < 0.5 ? 'UD' : 'DU', { allowArmInAir: true });
    }
  }

  container.innerHTML = `
    <div class="modal-card mg-card" style="max-width:1280px;border-color:rgba(56,211,153,0.78);background:linear-gradient(155deg, rgba(16,30,46,0.99), rgba(14,8,26,0.99));">
      <div class="between" style="margin-bottom:4px;gap:8px;flex-wrap:wrap;">
        <div class="row" style="gap:6px;flex-wrap:wrap;">
          <span class="tag tag-emerald">🛹🔥 TONY HAWK'S PRO VELVET 3 · 3D SPLIT-SCREEN 2v2 COMBO PARK!</span>
          <span class="tag ${aiProf.tierCls}">${esc(aiProf.badge)}</span>
          <span class="tag tag-gold" id="sk-p2-seat">${esc(getActiveP2SeatBadge(aiProf.mmr))}</span>
        </div>
        <div class="row" style="gap:6px;">
          <button id="sk-wrap" class="btn btn-ghost btn-xs">✓ Bank &amp; Finish</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>
      ${vaultNavRibbon('fetzer_skate', charDef?.id)}
      ${renderMgQolToolbarHtml()}
      <div class="mg-hud" style="margin-bottom:4px;">
        <div class="metric-pill">💎 Blue Team Score: <strong id="sk-bscore" style="color:#9cf5d2;">0</strong></div>
        <div class="metric-pill" style="border-color:rgba(225,29,72,0.58);">😈 Evil Team Score: <strong id="sk-rscore" style="color:#ff85a2;">0</strong></div>
        <div class="metric-pill">★ Shared Special: <strong id="sk-spec" style="color:var(--gold-soft);">65%</strong></div>
        <div class="metric-pill">⏱ <strong id="sk-t">50s</strong></div>
      </div>
      <canvas id="skate-canvas" class="mg-canvas" width="${W}" height="${H}" style="border-color:rgba(56,211,153,0.62);"></canvas>
      <div class="between" style="margin-top:5px;gap:5px;flex-wrap:wrap;">
        <div class="row" style="gap:4px;flex-wrap:wrap;">
          <button id="sk-ollie" class="btn btn-gold btn-xs">⬆ Hold Speed · Release Ollie [A/Space]</button>
          <button id="sk-flip" class="btn btn-primary btn-xs">🌀 Flip [X/J]</button>
          <button id="sk-grab" class="btn btn-gold btn-xs">✋ Grab [B/K]</button>
          <button id="sk-grind" class="btn btn-primary btn-xs">⚡ Grind [Y/L]</button>
          <button id="sk-revert" class="btn btn-ghost btn-xs">🔄 Revert [RT/E]</button>
          <button id="sk-manual" class="btn btn-ghost btn-xs">⚖️ Manual [LB/M]</button>
          <button id="sk-special" class="btn btn-gold btn-xs">★ SPECIAL [LT/RB/Q]</button>
        </div>
      </div>
    </div>
  `;

  const canvas = document.getElementById('skate-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const bScoreEl = document.getElementById('sk-bscore');
  const rScoreEl = document.getElementById('sk-rscore');
  const specEl = document.getElementById('sk-spec');
  const tEl = document.getElementById('sk-t');
  const seatEl = document.getElementById('sk-p2-seat');
  let lastSkHudSig = '';

  function finish() {
    if (finished) return;
    finished = true;
    cleanupKartAndSkate3d();
    bankCombo(skaters[0]);
    bankCombo(skaters[1]);
    bankCombo(skaters[2]);
    bankCombo(skaters[3]);
    const won = blueScore >= redScore;
    const pct = Math.min(100, Math.max(44, Math.round((won ? 76 : 44) + Math.min(24, blueScore / 1500))));
    if (won) burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 30);
    onComplete?.({
      pct,
      grade: gradeFromScore(pct),
      won,
      playerScore: blueScore,
      opponentScore: redScore,
      outcomeSummary: won
        ? `Blue Team shredded ${blueScore.toLocaleString()} pts vs Evil ${redScore.toLocaleString()} pts!`
        : `Evil Skaters took the Trick Attack ${redScore.toLocaleString()} to ${blueScore.toLocaleString()} — link Reverts + Manuals!`,
      streak: Math.max(1, Math.round(blueScore / 2500)),
      coopBonus: true,
      practiceMode: getMinigameAssists().practiceMode
    });
  }

  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'fetzer_skate', gameTitle: 'THPS3 3D Split-Screen 2v2', charId: charDef?.id || '',
    onPauseToggle: () => { paused = !paused; lastTs = performance.now(); return paused; },
    onRestart: () => mountFetzerSkatepark(container, opts),
    onTeamBoost: () => {
      blueSpecial = 100;
      blueSpecialActive = true;
      if (!skaters[0].overtimeFinished) actSpecial(skaters[0]);
    }
  });

  let ollieBtnHeld = false;
  const skOllieBtn = document.getElementById('sk-ollie');
  skOllieBtn?.addEventListener('pointerdown', (e) => { e.preventDefault(); ollieBtnHeld = true; });
  skOllieBtn?.addEventListener('pointerup', () => { ollieBtnHeld = false; });
  skOllieBtn?.addEventListener('pointerleave', () => { ollieBtnHeld = false; });
  skOllieBtn?.addEventListener('pointercancel', () => { ollieBtnHeld = false; });
  document.getElementById('sk-flip')?.addEventListener('click', () => actFlip(skaters[0]));
  document.getElementById('sk-grab')?.addEventListener('click', () => actGrab(skaters[0]));
  document.getElementById('sk-grind')?.addEventListener('click', () => actGrind(skaters[0]));
  document.getElementById('sk-revert')?.addEventListener('click', () => actRevert(skaters[0]));
  document.getElementById('sk-manual')?.addEventListener('click', () => actManual(skaters[0]));
  document.getElementById('sk-special')?.addEventListener('click', () => actSpecial(skaters[0]));
  document.getElementById('sk-wrap')?.addEventListener('click', finish);

  const onKeyDown = (e) => {
    const k = e.key.toLowerCase();
    const fresh = !e.repeat;
    keys[k] = true; keys[e.key] = true; keys[e.code] = true;
    // Record directional taps for authentic THPS3 Special Move inputs (W/S/A/D for P1, Arrows for P2)!
    if (fresh) {
      if (k === 'w') recordSkateDir(skaters[0], 'U');
      else if (k === 's') recordSkateDir(skaters[0], 'D');
      else if (k === 'a') recordSkateDir(skaters[0], 'L');
      else if (k === 'd') recordSkateDir(skaters[0], 'R');
      else if (e.key === 'ArrowUp') { p2HumanTs = performance.now(); recordSkateDir(skaters[1], 'U'); }
      else if (e.key === 'ArrowDown') { p2HumanTs = performance.now(); recordSkateDir(skaters[1], 'D'); }
      else if (e.key === 'ArrowLeft') { p2HumanTs = performance.now(); recordSkateDir(skaters[1], 'L'); }
      else if (e.key === 'ArrowRight') { p2HumanTs = performance.now(); recordSkateDir(skaters[1], 'R'); }
    }
    // Authentic THPS3 Ollie: holding Space/Enter crouches & speeds you up; releasing triggers the Ollie!
    if (e.code === 'Space') { e.preventDefault(); }
    else if (k === 'j') actFlip(skaters[0]);
    else if (k === 'k') actGrab(skaters[0]);
    else if (k === 'l') actGrind(skaters[0]);
    else if (k === 'e') actRevert(skaters[0]);
    else if (k === 'm') actManual(skaters[0]);
    else if (k === 'q') actSpecial(skaters[0]);
    else if (e.code === 'Enter') { e.preventDefault(); p2HumanTs = performance.now(); }
  };
  const onKeyUp = (e) => { keys[e.key.toLowerCase()] = false; keys[e.key] = false; keys[e.code] = false; };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (btn === 'PAUSE') { container.querySelector('[data-mg-qol-pause]')?.click(); return; }
      const s = slot === 1 ? skaters[1] : skaters[0];
      if (slot === 1) p2HumanTs = performance.now();
      // Record fresh D-Pad / Stick taps for authentic THPS3 Specials:
      // ↑↓+Y / ↓↑+Y = Special Grind or Special Manual · ↓←+X / ↓→+X / ↓←+B / ↓→+B = Air Specials!
      if (btn === 'UP') { recordSkateDir(s, 'U'); return; }
      if (btn === 'DOWN') { recordSkateDir(s, 'D'); return; }
      if (btn === 'LEFT') { recordSkateDir(s, 'L'); return; }
      if (btn === 'RIGHT') { recordSkateDir(s, 'R'); return; }
      // Note: [A] Ollie is polled continuously in frame() so HOLDING [A] crouches & speeds up and RELEASING [A] pops the Ollie!
      if (btn === 'A') return;
      else if (btn === 'X') actFlip(s);
      else if (btn === 'B') actGrab(s);
      else if (btn === 'Y') actGrind(s);
      else if (btn === 'RT') actRevert(s);
      else if (btn === 'LB') actManual(s);
      else if (btn === 'LT' || btn === 'RB') actSpecial(s);
    },
    { dasMs: 9999, arrMs: 9999, consumeRb: true, suppressRightStickScroll: true }
  );
  const unsubRemoteP2 = onRemoteP2Button((btn) => {
    p2HumanTs = performance.now();
    const s = skaters[1];
    if (btn === 'A') actOllie(s);
    else if (btn === 'X') actFlip(s);
    else if (btn === 'B') actGrab(s);
    else if (btn === 'Y') actGrind(s);
    else if (btn === 'RT') actRevert(s);
    else if (btn === 'LB') actManual(s);
    else if (btn === 'LT' || btn === 'RB') actSpecial(s);
  });

  // =========================================================================
  // 🎥 ROCK-SOLID THPS3 3D CAMERA + TRUE NEAR-PLANE LINE & POLYGON CLIPPING!
  // Zero disappearing rails, zero popping ramps, zero 180° whiplash snaps!
  // =========================================================================
  const CAM_FOV = 370;
  const Z_NEAR = 22;

  function makeCam(camSkater, yTop, viewH = SPLIT_H) {
    const camYaw = camSkater.camYaw + (camSkater.camOrbit || 0);
    const camPitch = camSkater.camPitch;
    const camX = camSkater.camX;
    const camY = camSkater.camY;
    const camZ = camSkater.camZ;
    // Forward = (sinY, cosY), Right = (cosY, -sinY) -> dot products keep skater DEAD CENTER at all 360°!
    const cosY = Math.cos(camYaw);
    const sinY = Math.sin(camYaw);
    const cosP = Math.cos(camPitch);
    const sinP = Math.sin(camPitch);
    const centerY = yTop + viewH * 0.44;
    const effFov = viewH > SPLIT_H * 1.4 ? CAM_FOV * 1.18 : CAM_FOV;

    function toCam(wx, wy, wz) {
      const dx = wx - camX;
      const dy = wy - camY;
      const dz = wz - camZ;
      const rx = dx * cosY - dz * sinY;
      const rz0 = dx * sinY + dz * cosY;
      // Pitch downward by camPitch (positive tilts view gently down onto the park deck!)
      const ry = dy * cosP + rz0 * sinP;
      const rz = -dy * sinP + rz0 * cosP;
      return { x: rx, y: ry, z: rz };
    }

    function camToScreen(c) {
      const scale = effFov / c.z;
      return { sx: W * 0.5 + c.x * scale, sy: centerY - c.y * scale, scale, rz: c.z };
    }

    function proj(wx, wy, wz) {
      const c = toCam(wx, wy, wz);
      if (c.z < Z_NEAR) return null;
      return camToScreen(c);
    }

    function drawLine3d(x0, y0, z0, x1, y1, z1, stroke, width = 2) {
      let a = toCam(x0, y0, z0);
      let b = toCam(x1, y1, z1);
      if (a.z < Z_NEAR && b.z < Z_NEAR) return;
      if (a.z < Z_NEAR) {
        const t = (Z_NEAR - a.z) / Math.max(0.0001, b.z - a.z);
        a = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: Z_NEAR };
      } else if (b.z < Z_NEAR) {
        const t = (Z_NEAR - b.z) / Math.max(0.0001, a.z - b.z);
        b = { x: b.x + (a.x - b.x) * t, y: b.y + (a.y - b.y) * t, z: Z_NEAR };
      }
      const sa = camToScreen(a);
      const sb = camToScreen(b);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = typeof width === 'function' ? width(sa.scale, sb.scale) : width;
      ctx.beginPath();
      ctx.moveTo(sa.sx, sa.sy);
      ctx.lineTo(sb.sx, sb.sy);
      ctx.stroke();
    }

    function drawPoly3d(worldPts, fill, stroke = null, lineWidth = 2) {
      const camPts = worldPts.map(([wx, wy, wz]) => toCam(wx, wy, wz));
      // Sutherland-Hodgman clip against z >= Z_NEAR
      const clipped = [];
      for (let i = 0; i < camPts.length; i++) {
        const curr = camPts[i];
        const prev = camPts[(i + camPts.length - 1) % camPts.length];
        const currIn = curr.z >= Z_NEAR;
        const prevIn = prev.z >= Z_NEAR;
        if (currIn !== prevIn) {
          const t = (Z_NEAR - prev.z) / Math.max(0.0001, curr.z - prev.z);
          clipped.push({
            x: prev.x + (curr.x - prev.x) * t,
            y: prev.y + (curr.y - prev.y) * t,
            z: Z_NEAR
          });
        }
        if (currIn) clipped.push(curr);
      }
      if (clipped.length < 3) return;
      ctx.beginPath();
      clipped.forEach((pt, idx) => {
        const s = camToScreen(pt);
        if (idx === 0) ctx.moveTo(s.sx, s.sy);
        else ctx.lineTo(s.sx, s.sy);
      });
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
    }

    const horizonY = Math.max(yTop + 26, Math.min(yTop + viewH * 0.56, centerY - Math.tan(camPitch) * effFov));
    return { camYaw, horizonY, proj, drawLine3d, drawPoly3d };
  }

  // Render a TRUE 5-Strip Concave Curved 3D Quarter Pipe with Side Endcaps, Top Deck & Glowing Coping Lip!
  function drawQuarterPipe3d(qp, drawPoly3d, drawLine3d) {
    const STEPS = 5;
    const pt = (along, frontDist, y) =>
      qp.axis === 'z' ? [along, y, qp.lip + qp.face * frontDist] : [qp.lip + qp.face * frontDist, y, along];

    // Precompute smooth concave quarter-circle profile from apron (u=0, y=0) up to vertical lip (u=1, y=h)!
    const prof = [];
    for (let i = 0; i <= STEPS; i++) {
      const a = (i / STEPS) * (Math.PI * 0.5);
      prof.push({
        d: qp.depth * (1 - Math.sin(a)),
        y: qp.h * (1 - Math.cos(a))
      });
    }

    // Solid dark side endcaps & rear wall for freestanding interior Quarter Pipes (instant 3D solid look!)
    if (!qp.perimeter) {
      [qp.minSpan, qp.maxSpan].forEach((spanEnd) => {
        const capPts = [];
        for (let i = 0; i <= STEPS; i++) capPts.push(pt(spanEnd, prof[i].d, prof[i].y));
        capPts.push(pt(spanEnd, -qp.deckD, qp.h));
        capPts.push(pt(spanEnd, -qp.deckD, 0));
        drawPoly3d(capPts, 'rgba(26, 15, 48, 0.78)', qp.edge, 1.5);
      });
      // Solid rear face
      drawPoly3d(
        [
          pt(qp.minSpan, -qp.deckD, 0),
          pt(qp.maxSpan, -qp.deckD, 0),
          pt(qp.maxSpan, -qp.deckD, qp.h),
          pt(qp.minSpan, -qp.deckD, qp.h)
        ],
        'rgba(30, 18, 56, 0.72)',
        qp.edge,
        1.4
      );
    }

    // Top flat deck behind coping lip
    drawPoly3d(
      [
        pt(qp.minSpan, 0, qp.h),
        pt(qp.maxSpan, 0, qp.h),
        pt(qp.maxSpan, -qp.deckD, qp.h),
        pt(qp.minSpan, -qp.deckD, qp.h)
      ],
      `rgba(${qp.colRgb}, 0.24)`,
      qp.edge,
      1.4
    );

    // 5 Curved Concave Transition Strips shaded brighter as curve rises toward the sky!
    for (let i = 0; i < STEPS; i++) {
      const p0 = prof[i];
      const p1 = prof[i + 1];
      const alpha = (0.28 + i * 0.075).toFixed(2);
      drawPoly3d(
        [
          pt(qp.minSpan, p0.d, p0.y),
          pt(qp.maxSpan, p0.d, p0.y),
          pt(qp.maxSpan, p1.d, p1.y),
          pt(qp.minSpan, p1.d, p1.y)
        ],
        `rgba(${qp.colRgb}, ${alpha})`,
        i === 0 || i === STEPS - 1 ? qp.edge : `rgba(255,255,255,0.28)`,
        i === STEPS - 1 ? 1.8 : 1.1
      );
    }

    // Curved vertical transition guide ribs along the face so the concave bend pops in 3D!
    const numRibs = qp.perimeter ? 6 : 3;
    for (let r = 1; r < numRibs; r++) {
      const along = qp.minSpan + ((qp.maxSpan - qp.minSpan) * r) / numRibs;
      for (let i = 0; i < STEPS; i++) {
        const a = pt(along, prof[i].d, prof[i].y);
        const b = pt(along, prof[i + 1].d, prof[i + 1].y);
        drawLine3d(a[0], a[1], a[2], b[0], b[1], b[2], 'rgba(255, 255, 255, 0.26)', 1.2);
      }
    }

    // Gleaming Thick Metal Coping Lip Pipe across the top edge!
    const c0 = pt(qp.minSpan, 0, qp.h + 1.5);
    const c1 = pt(qp.maxSpan, 0, qp.h + 1.5);
    drawLine3d(c0[0], c0[1], c0[2], c1[0], c1[1], c1[2], qp.coping, (s0, s1) => Math.max(3, Math.min(8, (s0 + s1) * 3.4)));
    drawLine3d(c0[0], c0[1] + 2, c0[2], c1[0], c1[1] + 2, c1[2], 'rgba(255,255,255,0.85)', 1.5);
  }

  function renderSkateViewport(camSkater, yTop, slotLabel, viewH = SPLIT_H) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, yTop, W, viewH);
    ctx.clip();

    const cam = makeCam(camSkater, yTop, viewH);
    const { camYaw, horizonY, proj, drawLine3d, drawPoly3d } = cam;

    // Dreamy Pastel Sakura-Twilight Mega-Park Sky (aligned dynamically to smooth camera pitch!)
    const sky = ctx.createLinearGradient(0, yTop, 0, horizonY);
    sky.addColorStop(0, '#23114a');
    sky.addColorStop(0.5, '#7c287c');
    sky.addColorStop(0.84, '#ff85b3');
    sky.addColorStop(1, '#fde68a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, yTop, W, Math.max(1, horizonY - yTop));

    // Smiling Kawaii Moon + Parallax Twinkling Stars + Fluffy Clouds (tied to smooth camYaw!)
    const moonX = (((W * 0.82 - camYaw * 130) % (W + 120)) + W + 120) % (W + 120) - 60;
    const moonY = Math.min(horizonY - 22, yTop + 34);
    if (moonY > yTop + 8) {
      ctx.fillStyle = 'rgba(254, 240, 138, 0.24)';
      ctx.beginPath(); ctx.arc(moonX, moonY, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath(); ctx.arc(moonX, moonY, 16, 0, Math.PI * 2); ctx.fill();
      drawCuteFace(ctx, moonX, moonY + 1, { blink: true, mood: 'happy', scale: 0.42, eyeSpread: 5 });
    }
    for (let st = 0; st < 8; st++) {
      const sx = ((st * 131 + 40 - camYaw * 135) % W + W) % W;
      const sy = yTop + 10 + (st % 3) * Math.min(18, Math.max(8, (horizonY - yTop) * 0.25));
      if (sy < horizonY - 4) {
        drawSparkleStar(ctx, sx, sy, 3.0 + Math.sin(animT * 3.5 + st) * 1.1, st % 2 === 0 ? '#fef9c3' : '#fbcfe8', animT + st);
      }
    }
    if (horizonY - yTop > 42) {
      drawKawaiiCloud(ctx, ((W * 0.22 - camYaw * 85) % (W + 100) + W + 100) % (W + 100) - 50, yTop + 32, 0.58, true);
      drawKawaiiCloud(ctx, ((W * 0.58 - camYaw * 85) % (W + 100) + W + 100) % (W + 100) - 50, yTop + 24, 0.52, false);
    }

    // Starlight Velvet-Plum Mega-Park Deck!
    const deck = ctx.createLinearGradient(0, horizonY, 0, yTop + viewH);
    deck.addColorStop(0, '#3e2561');
    deck.addColorStop(0.55, '#291744');
    deck.addColorStop(1, '#180e2b');
    ctx.fillStyle = deck;
    ctx.fillRect(0, horizonY, W, yTop + viewH - horizonY);

    // 1. Colored Center Plaza Diamond + Full Near-Plane-Clipped Floor Grid (NEVER pops or vanishes!)
    drawPoly3d(
      [[-320, 0, -340], [320, 0, -340], [320, 0, 340], [-320, 0, 340]],
      'rgba(250, 204, 21, 0.11)',
      'rgba(254, 240, 138, 0.45)',
      2
    );
    drawPoly3d(
      [[-PARK_X, 0, -PARK_Z], [PARK_X, 0, -PARK_Z], [PARK_X, 0, PARK_Z], [-PARK_X, 0, PARK_Z]],
      null,
      'rgba(254, 240, 138, 0.5)',
      2.2
    );
    for (let gx = -1000; gx <= 1000; gx += 200) {
      const col = gx === 0 ? 'rgba(254, 240, 138, 0.24)' : 'rgba(251, 207, 232, 0.15)';
      drawLine3d(gx, 0, -PARK_Z, gx, 0, PARK_Z, col, gx === 0 ? 1.8 : 1.1);
    }
    for (let gz = -1200; gz <= 1200; gz += 200) {
      const col = gz === 0 ? 'rgba(254, 240, 138, 0.24)' : 'rgba(251, 207, 232, 0.15)';
      drawLine3d(-PARK_X, 0, gz, PARK_X, 0, gz, col, gz === 0 ? 1.8 : 1.1);
    }

    // 2. All 10 TRUE CURVED 3D QUARTER PIPES (4 Giant Perimeter Bowls + West Halfpipe U-Ramp + East Spine + N/S Pro QPs!)
    // Sort Quarter Pipes back-to-front from camera for clean 3D depth layering!
    const qpOrdered = QUARTER_PIPES
      .map((qp) => {
        const cx = qp.axis === 'z' ? (qp.minSpan + qp.maxSpan) * 0.5 : qp.lip + qp.face * qp.depth * 0.4;
        const cz = qp.axis === 'z' ? qp.lip + qp.face * qp.depth * 0.4 : (qp.minSpan + qp.maxSpan) * 0.5;
        return { qp, d2: (cx - camSkater.camX) ** 2 + (cz - camSkater.camZ) ** 2 };
      })
      .sort((a, b) => (a.qp.perimeter === b.qp.perimeter ? b.d2 - a.d2 : a.qp.perimeter ? -1 : 1));
    qpOrdered.forEach(({ qp }) => drawQuarterPipe3d(qp, drawPoly3d, drawLine3d));

    // 3. Center Mega-Funbox + 4 Corner 3D Pyramid Launch Kickers!
    KICKERS.forEach((k) => {
      const ihx = k.hx * 0.48;
      const ihz = k.hz * 0.48;
      // 4 sloped ramp faces + glossy flat top deck!
      drawPoly3d([[k.x - k.hx, 0, k.z - k.hz], [k.x + k.hx, 0, k.z - k.hz], [k.x + ihx, k.h, k.z - ihz], [k.x - ihx, k.h, k.z - ihz]], k.col, k.edge, 1.6);
      drawPoly3d([[k.x - k.hx, 0, k.z + k.hz], [k.x + k.hx, 0, k.z + k.hz], [k.x + ihx, k.h, k.z + ihz], [k.x - ihx, k.h, k.z + ihz]], k.col, k.edge, 1.6);
      drawPoly3d([[k.x - k.hx, 0, k.z - k.hz], [k.x - k.hx, 0, k.z + k.hz], [k.x - ihx, k.h, k.z + ihz], [k.x - ihx, k.h, k.z - ihz]], k.col, k.edge, 1.5);
      drawPoly3d([[k.x + k.hx, 0, k.z - k.hz], [k.x + k.hx, 0, k.z + k.hz], [k.x + ihx, k.h, k.z + ihz], [k.x + ihx, k.h, k.z - ihz]], k.col, k.edge, 1.5);
      drawPoly3d([[k.x - ihx, k.h, k.z - ihz], [k.x + ihx, k.h, k.z - ihz], [k.x + ihx, k.h, k.z + ihz], [k.x - ihx, k.h, k.z + ihz]], 'rgba(255,255,255,0.22)', '#fef08a', 2);
    });

    // 4. Scenic Glowing Perimeter 3D Pylons (for instant landmark navigation!)
    PYLONS.forEach((py) => {
      drawLine3d(py.x, 0, py.z, py.x, py.h, py.z, py.col, (s0, s1) => Math.max(2.5, Math.min(9, (s0 + s1) * 5)));
      const tip = proj(py.x, py.h, py.z);
      if (tip && tip.rz < 2600) {
        drawSparkleStar(ctx, tip.sx, tip.sy, Math.max(4, Math.min(14, tip.scale * 16)), py.top, animT * 2 + py.x);
      }
    });

    // 5. All Glowing 3D Grind Rails (skip coping lips since Quarter Pipes already draw their gleaming coping bar!)
    RAILS.forEach((rl) => {
      if (rl.isCoping) return;
      drawLine3d(rl.x0, 0, rl.z0, rl.x0, rl.h0, rl.z0, 'rgba(148, 163, 184, 0.72)', 2.4);
      drawLine3d(rl.x1, 0, rl.z1, rl.x1, rl.h1, rl.z1, 'rgba(148, 163, 184, 0.72)', 2.4);
      // Mid support post on long rails
      const mx = (rl.x0 + rl.x1) * 0.5;
      const mz = (rl.z0 + rl.z1) * 0.5;
      const mh = (rl.h0 + rl.h1) * 0.5;
      drawLine3d(mx, 0, mz, mx, mh, mz, 'rgba(148, 163, 184, 0.55)', 2);
      // Glowing rail top bar
      drawLine3d(rl.x0, rl.h0, rl.z0, rl.x1, rl.h1, rl.z1, rl.col, (s0, s1) => Math.max(3, Math.min(9, (s0 + s1) * 3.4)));
      drawLine3d(rl.x0, rl.h0 + 1.5, rl.z0, rl.x1, rl.h1 + 1.5, rl.z1, 'rgba(255,255,255,0.68)', 1.4);
    });

    // 6. Floating Collectible Golden Combo Stars!
    PARK_STARS.forEach((st, si) => {
      if (st.cd > 0) return;
      const bobY = st.y + Math.sin(animT * 4 + si) * 9;
      const p = proj(st.x, bobY, st.z);
      if (!p || p.rz > 2100) return;
      const r = Math.max(4, Math.min(18, p.scale * 22));
      ctx.fillStyle = 'rgba(254, 240, 138, 0.25)';
      ctx.beginPath(); ctx.arc(p.sx, p.sy, r * 1.4, 0, Math.PI * 2); ctx.fill();
      drawSparkleStar(ctx, p.sx, p.sy, r, '#fef08a', animT * 3 + si);
    });

    // 7. Draw ALL 4 3D Skaters sorted back-to-front by depth!
    const drawList = skaters
      .map((s) => ({ s, p: proj(s.x, s.y, s.z), pFloor: proj(s.x, 0, s.z) }))
      .filter((it) => it.p !== null)
      .sort((a, b) => b.p.rz - a.p.rz);

    drawList.forEach(({ s, p, pFloor }) => {
      const sc = Math.max(0.24, Math.min(1.55, p.scale * 0.68));
      if (pFloor) {
        const shSc = Math.max(0.45, 1 - s.y / 380);
        ctx.fillStyle = 'rgba(0,0,0,0.44)';
        ctx.beginPath(); ctx.ellipse(pFloor.sx, pFloor.sy, 22 * sc * shSc, 6.5 * sc * shSc, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.save();
      ctx.translate(p.sx, p.sy);
      ctx.scale(sc, sc);
      if (s.state === 'air') ctx.rotate(s.spinVis);
      else if (s.state === 'manual') ctx.rotate(-0.24);
      // Kawaii Pastel Skateboard Deck + Cute Glowing Candy Wheels!
      ctx.fillStyle = s.team === 'blue' ? '#ff6ba8' : '#9333ea';
      ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.roundRect(-23, -4.5, 46, 9, 4.5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(-13, 6, 3.6, 0, Math.PI * 2); ctx.arc(13, 6, 3.6, 0, Math.PI * 2); ctx.fill();
      // Special Move Golden-Rainbow Aura Ring!
      if (s.specialMoveT > 0 || s.specialGrindOrManual) {
        ctx.strokeStyle = `hsl(${(animT * 360) % 360}, 95%, 72%)`;
        ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.arc(0, -24, 28 + Math.sin(animT * 14) * 3, 0, Math.PI * 2); ctx.stroke();
        drawSparkleStar(ctx, -22, -32, 8, '#fef08a', animT * 12);
        drawSparkleStar(ctx, 22, -32, 8, '#ff7eb6', -animT * 12);
      }
      // Grind & Air Trick Sparkle Stars / Hearts!
      if (s.state === 'grind' || s.state === 'air') {
        drawSparkleStar(ctx, -15, 4, 8, '#fef08a', animT * 14);
        drawCuteHeart(ctx, 15, 4, 6, '#ff7eb6', '#ffffff', false);
      }
      // Ultra-Cute Blushing Chibi Skater Body, Head + Crown / Pink Bow / Devil Horns!
      // Authentic THPS3 Crouch-Charge visual tuck + glowing speed trails while holding Ollie!
      const crouchAmt = s.ollieHeld && s.state !== 'air' ? 0.55 + (s.ollieCharge || 0) * 0.45 : 0;
      if (crouchAmt > 0) {
        ctx.strokeStyle = s.ollieCharge >= 0.8 ? '#fef08a' : '#38bdf8';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(0, 2, 26 + crouchAmt * 6, 7, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.scale(1 + crouchAmt * 0.14, 1 - crouchAmt * 0.24);
      }
      ctx.fillStyle = s.colB; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.roundRect(-11, -29, 22, 24, 10); ctx.fill(); ctx.stroke();
      drawCuteHeart(ctx, 0, -17, 4.5, '#ffffff', null, false);
      ctx.fillStyle = s.colA;
      ctx.beginPath(); ctx.arc(0, -39, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.38)';
      ctx.beginPath(); ctx.ellipse(-4, -45, 4.5, 2.3, -0.35, 0, Math.PI * 2); ctx.fill();
      drawKawaiiAccessory(ctx, 0, -51, s.team === 'red' ? 'horns' : s.id === 'p2' ? 'bow' : 'crown', 0.92);
      drawCuteFace(ctx, 0, -38, { blink: Math.sin(animT * 1.4 + (s.id === 'p2' ? 2 : 0)) > 0.96, mood: s.team === 'red' ? 'fierce' : 'grin', scale: 0.58, eyeSpread: 5.2 });
      drawOutlinedCallout(ctx, s.name.slice(0, 7), 0, -64, s.team === 'blue' ? '#fef9c3' : '#fecdd3', 10, 1, 1);
      ctx.restore();
    });

    // 8. Top-Right Mega-Park Mini-Radar (shows all 12 rails, 5 kickers & all 4 skaters!)
    const mmW = 74;
    const mmH = 74;
    const mmX = W - mmW - 10;
    const mmY = yTop + 8;
    ctx.fillStyle = 'rgba(10, 8, 26, 0.82)';
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.65)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(mmX, mmY, mmW, mmH, 8); ctx.fill(); ctx.stroke();
    const toMm = (wx, wz) => [
      mmX + 5 + ((wx + PARK_X) / (PARK_X * 2)) * (mmW - 10),
      mmY + 5 + ((wz + PARK_Z) / (PARK_Z * 2)) * (mmH - 10)
    ];
    ctx.lineWidth = 1.4;
    // Draw Quarter Pipes as bold curved-ramp bands on Mini-Radar!
    QUARTER_PIPES.forEach((qp) => {
      if (qp.perimeter) return;
      const xA = qp.axis === 'z' ? qp.minSpan : qp.lip;
      const zA = qp.axis === 'z' ? qp.lip : qp.minSpan;
      const xB = qp.axis === 'z' ? qp.maxSpan : qp.lip + qp.face * qp.depth;
      const zB = qp.axis === 'z' ? qp.lip + qp.face * qp.depth : qp.maxSpan;
      const [ax, ay] = toMm(Math.min(xA, xB), Math.min(zA, zB));
      const [bx, by] = toMm(Math.max(xA, xB), Math.max(zA, zB));
      ctx.fillStyle = `rgba(${qp.colRgb}, 0.52)`;
      ctx.fillRect(ax, ay, Math.max(2.5, bx - ax), Math.max(2.5, by - ay));
    });
    RAILS.forEach((rl) => {
      if (rl.isCoping) return;
      const [ax, ay] = toMm(rl.x0, rl.z0);
      const [bx, by] = toMm(rl.x1, rl.z1);
      ctx.strokeStyle = rl.col;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    });
    skaters.forEach((sk) => {
      const [sx, sy] = toMm(sk.x, sk.z);
      ctx.fillStyle = sk.id === camSkater.id ? '#fef08a' : sk.team === 'blue' ? '#ff7eb6' : '#f43f5e';
      ctx.beginPath(); ctx.arc(sx, sy, sk.id === camSkater.id ? 3.5 : 2.5, 0, Math.PI * 2); ctx.fill();
      if (sk.id === camSkater.id) {
        ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.sin(camYaw) * 9, sy + Math.cos(camYaw) * 9); ctx.stroke();
      }
    });

    // 9. THPS3 Split-Screen Corner HUD (Combo Counter, Balance Meter & Special Move Guide!)
    const blueSpReady = isTeamSpecialReady('blue');
    ctx.fillStyle = 'rgba(14, 10, 28, 0.84)';
    ctx.strokeStyle = overtime && !camSkater.overtimeFinished
      ? '#fb923c'
      : camSkater.overtimeFinished
        ? '#38d399'
        : blueSpReady
          ? '#fde047'
          : camSkater.id === 'p1'
            ? '#facc15'
            : '#ff7eb6';
    ctx.lineWidth = overtime || blueSpReady ? 2.4 : 1.8;
    ctx.beginPath(); ctx.roundRect(12, yTop + 8, 280, 44, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = camSkater.id === 'p1' ? '#fef08a' : '#fbcfe8';
    ctx.font = '900 12px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const stateBadge = camSkater.overtimeFinished
      ? '🔒 RUN DONE'
      : `${camSkater.specialGrindOrManual ? '★ SPECIAL ' : ''}${camSkater.state.toUpperCase()}`;
    ctx.fillText(`${slotLabel} · ${stateBadge}`, 22, yTop + 21);
    ctx.fillStyle = overtime && !camSkater.overtimeFinished ? '#fdba74' : blueSpReady ? '#fef08a' : '#9cf5d2';
    ctx.font = '800 10px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      camSkater.overtimeFinished
        ? '✅ Combo locked in — watching overtime finish!'
        : overtime
          ? '🔥 OVERTIME! Finish & land this combo clean!'
          : blueSpReady
            ? '★ SPECIAL! ↑↓/↓↑+Y Grind/Man · ↓←/↓→+X/B Air!'
            : `★ Special Meter: ${Math.round(blueSpecial)}% (Grab ⭐ & land tricks!)`,
      22,
      yTop + 39
    );

    // 🔥 Hype THPS3 OVERTIME Banner (shows live status + who is still finishing their started combo!)
    if (overtime) {
      const stillLive = skaters.filter((sk) => !sk.overtimeFinished);
      const pulse = 1 + Math.sin(animT * 11) * 0.04;
      const boxW = 330;
      const boxH = 38;
      const boxX = W * 0.5 - boxW * 0.5;
      const boxY = yTop + 8;
      ctx.save();
      ctx.fillStyle = overtimeAllFinished
        ? 'rgba(6, 78, 59, 0.9)'
        : camSkater.overtimeFinished
          ? 'rgba(15, 23, 42, 0.88)'
          : 'rgba(124, 45, 18, 0.9)';
      ctx.strokeStyle = overtimeAllFinished ? '#fef08a' : camSkater.overtimeFinished ? '#34d399' : '#fb923c';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.roundRect(boxX, boxY, boxW, boxH, 10); ctx.fill(); ctx.stroke();
      ctx.restore();
      if (overtimeAllFinished) {
        drawOutlinedCallout(ctx, '🏁 ALL COMBOS LANDED! FINALIZING...', W * 0.5, boxY + 14, '#fef08a', 13, pulse, 1);
        drawOutlinedCallout(
          ctx,
          `BLUE ${blueScore.toLocaleString()} · EVIL ${redScore.toLocaleString()}`,
          W * 0.5,
          boxY + 30,
          '#9cf5d2',
          10.5,
          1,
          1
        );
      } else if (!camSkater.overtimeFinished) {
        drawOutlinedCallout(ctx, '🔥 OVERTIME! LAND YOUR COMBO!!', W * 0.5, boxY + 14, '#fef08a', 13.5, pulse, 1);
        const liveTxt = stillLive.map((sk) => sk.name.slice(0, 8)).join(' · ');
        drawOutlinedCallout(ctx, `STILL SHREDDING: ${liveTxt}`, W * 0.5, boxY + 30, '#fed7aa', 10, 1, 1);
      } else {
        drawOutlinedCallout(ctx, '✅ COMBO FINISHED! OVERTIME LIVE', W * 0.5, boxY + 14, '#9cf5d2', 12.5, 1, 1);
        const waitTxt = stillLive.map((sk) => sk.name.slice(0, 8)).join(' · ');
        drawOutlinedCallout(ctx, `WAITING ON: ${waitTxt}`, W * 0.5, boxY + 30, '#fef08a', 10, 1, 1);
      }
    }

    // Live THPS3 Active Combo String at Bottom Center of Viewport!
    if (camSkater.comboMult > 0) {
      drawOutlinedCallout(
        ctx,
        `${camSkater.comboPts.toLocaleString()} × ${camSkater.comboMult}`,
        W / 2,
        yTop + viewH - 32,
        overtime ? '#fb923c' : '#fef08a',
        20,
        1 + Math.sin(animT * 10) * 0.05,
        1
      );
      drawOutlinedCallout(ctx, camSkater.comboChain.join(' + '), W / 2, yTop + viewH - 12, '#bae6fd', 10.5, 1, 1);
    } else if (camSkater.trickFlashT > 0) {
      drawOutlinedCallout(ctx, camSkater.lastTrick, W / 2, yTop + viewH - 22, '#9cf5d2', 13, 1, Math.min(1, camSkater.trickFlashT));
    }

    // Live THPS3 Grind / Manual Balance Meter!
    if (camSkater.state === 'grind' || camSkater.state === 'manual') {
      const bx = W - 154;
      const by = yTop + 44;
      ctx.fillStyle = 'rgba(10, 8, 22, 0.85)';
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(bx - 56, by - 14, 112, 28, 8); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#38d399'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(bx, by - 10); ctx.lineTo(bx, by + 10); ctx.stroke();
      const markerX = bx + camSkater.balance * 46;
      ctx.fillStyle = Math.abs(camSkater.balance) > 0.72 ? '#f43f5e' : '#fef08a';
      ctx.beginPath(); ctx.arc(markerX, by, 6, 0, Math.PI * 2); ctx.fill();
      drawOutlinedCallout(ctx, camSkater.state === 'grind' ? '⚡ GRIND BALANCE' : '⚖️ MANUAL BALANCE', bx, by - 22, '#fef08a', 9.5, 1, 1);
    } else if (camSkater.revertWin > 0 && !camSkater.overtimeFinished) {
      drawOutlinedCallout(ctx, '🔄 PRESS [RT] FOR REVERT!', W - 180, yTop + 36, '#38bdf8', 12, 1, 1);
    } else if (camSkater.ollieHeld && camSkater.state !== 'air' && !camSkater.overtimeFinished) {
      const chPct = Math.round((camSkater.ollieCharge || 0) * 100);
      drawOutlinedCallout(ctx, `⚡ CROUCH SPEED ${chPct}% · RELEASE [A] OLLIE!`, W / 2, yTop + (overtime ? 60 : 26), '#fef08a', 12.5, 1, 1);
    }

    ctx.restore();
  }

  function frame(ts) {
    if (finished) return;
    if (!canvas || !canvas.isConnected) { cleanupKartAndSkate3d(); return; }
    const _raw = (ts - lastTs) / 1000;
    const dt = (!Number.isFinite(_raw) || _raw <= 0 || _raw > 0.25 ? 0.016 : Math.min(0.04, _raw)) * getAssistSpeedMult();
    lastTs = ts;
    animT += dt;

    const pad0 = gamepad.getLivePad(0);
    const pad1 = gamepad.getLivePad(1);
    const p2Ctrl = getSeat2LiveControl({ keys, p2HumanTs });
    if (p2Ctrl.isHuman) p2HumanTs = performance.now();

    if (!paused) {
      // Authentic THPS3 50-Second Timer + Overtime Combo Finish Rule!
      if (!overtime) {
        const prevSkateSec = Math.ceil(timeLeft);
        timeLeft -= dt;
        if (prevSkateSec > 10 && Math.ceil(timeLeft) <= 10) {
          announceTacticalCallout('match_low_time', { cooldownMs: 25000 });
        }
        if (timeLeft <= 0) {
          timeLeft = 0;
          overtime = true;
          overtimeElapsed = 0;
          let anyActive = false;
          skaters.forEach((sk) => {
            if (hasActiveCombo(sk)) {
              anyActive = true;
              sk.overtimeFinished = false;
            } else {
              lockSkaterOvertime(sk, '⏱ TIME UP! Run Complete!');
            }
          });
          if (anyActive) {
            audio.playTone(880, 0.14, 'triangle', 0.2, 0, 4200);
            audio.playTone(1174.66, 0.24, 'triangle', 0.22, 0.09, 4800);
            screenAuraFlash('gold');
            gamepad.rumble('tap');
            announceTacticalCallout('skate_overtime', { cooldownMs: 20000 });
          } else {
            overtimeAllFinished = true;
            overtimeFinishBeat = 0.6;
            audio.playTone(1046.5, 0.22, 'triangle', 0.18, 0, 4600);
          }
        }
      } else if (!overtimeAllFinished) {
        overtimeElapsed += dt;
      } else {
        overtimeFinishBeat -= dt;
        if (overtimeFinishBeat <= 0) {
          finish();
          return;
        }
      }

      // Tick floating star respawn timers
      PARK_STARS.forEach((st) => {
        if (st.cd > 0) st.cd = Math.max(0, st.cd - dt);
      });

      skaters.forEach((s, idx) => {
        s.trickFlashT = Math.max(0, s.trickFlashT - dt);
        s.specialMoveT = Math.max(0, s.specialMoveT - dt);
        s.revertWin = Math.max(0, s.revertWin - dt);
        s.kickerCd = Math.max(0, (s.kickerCd || 0) - dt);
        s.qpCd = Math.max(0, (s.qpCd || 0) - dt);
        s.camSweepT = Math.max(0, (s.camSweepT || 0) - dt);
        s.onQp = null;
        if (s.armedSpecialLand) {
          s.armedSpecialLand.t -= dt;
          if (s.armedSpecialLand.t <= 0) s.armedSpecialLand = null;
        }
        if (s.spinVis > 0) s.spinVis = Math.max(0, s.spinVis - dt * 13);

        const isHuman = idx === 0 || (idx === 1 && p2Ctrl.isHuman);
        let steer = 0;
        let accel = 1;
        let camLook = 0;
        let wantOllieHold = false;
        if (idx === 0) {
          const pad0Steer = Math.abs(pad0.lx) > 0.08 ? pad0.lx : ((pad0.right ? 1 : 0) - (pad0.left ? 1 : 0));
          const pad0Vert = Math.abs(pad0.ly) > 0.08 ? pad0.ly : ((pad0.down ? 1 : 0) - (pad0.up ? 1 : 0));
          steer = Math.abs(pad0Steer) > 0.05 ? pad0Steer : ((keys['d'] ? 1 : 0) - (keys['a'] ? 1 : 0));
          accel = (pad0Vert > 0.35 || keys['s']) ? 0.55 : (pad0Vert < -0.35 || keys['w']) ? 1.24 : 1.0;
          camLook = Math.abs(pad0.rx) > 0.14 ? pad0.rx : 0;
          wantOllieHold = Boolean(pad0.a || keys['Space'] || ollieBtnHeld);
        } else if (idx === 1 && p2Ctrl.isHuman) {
          steer = p2Ctrl.lx;
          accel = p2Ctrl.ly > 0.35 ? 0.55 : p2Ctrl.ly < -0.35 ? 1.24 : 1.0;
          camLook = pad1.connected && Math.abs(pad1.rx) > 0.14 ? pad1.rx : 0;
          wantOllieHold = Boolean((pad1.connected && pad1.a) || keys['Enter']);
        } else if (s.overtimeFinished) {
          // Finished AI skater gently cruises on flat ground!
          steer = Math.sin(animT * 0.65 + idx * 1.4) * 0.35;
          accel = 0.55;
        } else if (overtime) {
          // Overtime AI skater focuses on cleanly landing its started combo (never starts a new run!)
          steer = Math.sin(animT * 0.8 + idx * 1.7) * 0.45;
          s.aiCd -= dt;
          if (s.state === 'grind' || s.state === 'manual') {
            steer = -Math.sign(s.balance) * 0.88;
            if (s.aiCd <= 0 || overtimeElapsed > 2.4) {
              s.state = 'ground';
              s.y = 0;
              s.vy = 0;
              s.railIdx = -1;
              s.specialGrindOrManual = false;
              bankCombo(s);
            }
          } else if (s.state === 'air') {
            if (s.aiCd <= 0 && s.y > 48 && overtimeElapsed < 3.5) {
              s.aiCd = 0.7;
              if (Math.random() < 0.5) actFlip(s);
              else actGrab(s);
            }
          }
          // Gentle safety timeout ONLY for AI skaters so an AI can never stall Overtime infinitely!
          if (!s.overtimeFinished && overtimeElapsed > 7.0) {
            s.state = 'ground';
            s.y = 0;
            s.vy = 0;
            s.railIdx = -1;
            s.revertWin = 0;
            s.armedSpecialLand = null;
            s.specialGrindOrManual = false;
            bankCombo(s);
            lockSkaterOvertime(s, '⏱ OVERTIME RUN COMPLETE!');
          }
        } else {
          // Smart 3D THPS3 AI (Partner P2 + MMR Evil Skaters chain ramps, grinds, manuals & specials!)
          steer = Math.sin(animT * 0.9 + idx * 1.7) * 0.62;
          s.aiCd -= dt;
          if (s.aiCd <= 0) {
            s.aiCd = Math.max(0.55, 1.55 - aiProf.skill * 0.72);
            if (s.state === 'ground') {
              if (Math.random() < 0.62) actOllie(s, 0.7);
              else actManual(s);
            } else if (s.state === 'air') {
              if ((s.team === 'blue' ? blueSpecial : redSpecial) >= 100 && Math.random() < 0.6) actSpecial(s);
              else if (Math.random() < 0.45) actFlip(s);
              else if (Math.random() < 0.78) actGrab(s);
              else actGrind(s);
            } else if (s.state === 'grind' || s.state === 'manual') {
              if (s.comboMult >= 3) bankCombo(s);
              else actOllie(s, 0.7);
            }
          }
          // AI counter-balances cleanly
          if (s.state === 'grind' || s.state === 'manual') steer = -Math.sign(s.balance) * 0.85;
        }

        // Lock out Ollie crouch-charge & pops once this skater has finished their Overtime run!
        if (s.overtimeFinished) {
          wantOllieHold = false;
          s.ollieHeld = false;
          s.ollieCharge = 0;
          if (isHuman) accel *= 0.72;
        }

        // Authentic THPS3 Hold-to-Crouch-Accelerate -> Release-to-Ollie!
        if (isHuman && !s.overtimeFinished) {
          if (wantOllieHold) {
            if (s.state === 'ground' || s.state === 'manual' || s.state === 'grind') {
              s.ollieHeld = true;
              s.ollieCharge = Math.min(1, (s.ollieCharge || 0) + dt * 1.35);
              accel = Math.max(accel, 1.0) * (1.24 + s.ollieCharge * 0.16);
            }
          } else if (s.ollieHeld) {
            const releasedCharge = s.ollieCharge || 0.25;
            if (s.state === 'ground' || s.state === 'manual' || s.state === 'grind') {
              actOllie(s, releasedCharge);
            } else {
              s.ollieHeld = false;
              s.ollieCharge = 0;
            }
          }
        }

        if (s.state === 'grind') {
          const rl = RAILS[s.railIdx] || RAILS[0];
          const len = Math.max(1, Math.hypot(rl.x1 - rl.x0, rl.z1 - rl.z0));
          s.railT += (s.railDir * (s.ollieHeld ? 445 : 370) * dt) / len;
          const clampedT = Math.max(0, Math.min(1, s.railT));
          s.x = rl.x0 + (rl.x1 - rl.x0) * clampedT;
          s.z = rl.z0 + (rl.z1 - rl.z0) * clampedT;
          s.y = rl.h0 + (rl.h1 - rl.h0) * clampedT;
          s.yaw = Math.atan2((rl.x1 - rl.x0) * s.railDir, (rl.z1 - rl.z0) * s.railDir);
          if (!s.overtimeFinished) {
            s.comboPts += Math.round(dt * (s.specialGrindOrManual ? 275 : 155));
          }
          s.balVel += (Math.random() - 0.5) * 2.1 * dt - steer * 2.8 * dt;
          s.balance += s.balVel * dt;
          if (Math.abs(s.balance) > 1.05) bailCombo(s);
          else if (s.railT < -0.02 || s.railT > 1.02) {
            s.state = 'air'; s.specialGrindOrManual = false; s.railIdx = -1; s.vy = 215;
          }
        } else {
          if (s.state === 'manual') {
            if (!s.overtimeFinished) {
              s.comboPts += Math.round(dt * (s.specialGrindOrManual ? 235 : 105));
            }
            s.balVel += (Math.random() - 0.5) * 1.85 * dt - steer * 2.6 * dt;
            s.balance += s.balVel * dt;
            if (Math.abs(s.balance) > 1.08) bailCombo(s);
          }
          s.yaw = wrapAngle(s.yaw + steer * 2.15 * dt);
          const spd = s.speed * accel * (s.state === 'air' ? 1.08 : 1);
          s.x += Math.sin(s.yaw) * spd * dt;
          s.z += Math.cos(s.yaw) * spd * dt;

          // TRUE CURVED 3D QUARTER PIPE RIDING, VERT LAUNCH & SPINE TRANSFERS!
          let rodeQpY = null;
          for (const qp of QUARTER_PIPES) {
            const along = qp.axis === 'z' ? s.x : s.z;
            if (along < qp.minSpan - 12 || along > qp.maxSpan + 12) continue;
            const frontDist = qp.axis === 'z' ? (s.z - qp.lip) * qp.face : (s.x - qp.lip) * qp.face;
            const dirIntoLip = qp.axis === 'z' ? Math.cos(s.yaw) * -qp.face : Math.sin(s.yaw) * -qp.face;

            if (frontDist >= 0 && frontDist <= qp.depth) {
              const sinA = Math.max(0, Math.min(1, 1 - frontDist / qp.depth));
              const rampY = qp.h * (1 - Math.cos(Math.asin(sinA)));
              if (s.state === 'ground' || s.state === 'manual') {
                rodeQpY = rodeQpY === null ? rampY : Math.max(rodeQpY, rampY);
                s.onQp = qp;
                if (frontDist <= 30 && dirIntoLip > 0.16 && s.qpCd <= 0) {
                  if (s.overtimeFinished) {
                    // Overtime-finished skater simply turns back into the park on the ground (no new air/combos!)
                    s.qpCd = 0.45;
                    if (qp.axis === 'z') {
                      s.z = qp.lip + qp.face * 34;
                      s.yaw = wrapAngle(Math.PI - s.yaw);
                    } else {
                      s.x = qp.lip + qp.face * 34;
                      s.yaw = wrapAngle(-s.yaw);
                    }
                    s.camSweepT = 0.6;
                    break;
                  }
                  s.qpCd = 0.55;
                  s.state = 'air';
                  s.vertAir = true;
                  s.y = Math.max(rampY, qp.h * 0.88);
                  s.vy = 545 + Math.min(95, spd * 0.2);
                  if (qp.isSpine && accel > 1.12) {
                    s.vy = 580;
                    addComboTrick(s, '🔥 SPINE TRANSFER!!', 750);
                  } else {
                    if (qp.axis === 'z') {
                      s.z = qp.lip + qp.face * 34;
                      s.yaw = wrapAngle(Math.PI - s.yaw);
                    } else {
                      s.x = qp.lip + qp.face * 34;
                      s.yaw = wrapAngle(-s.yaw);
                    }
                    s.camSweepT = 0.85;
                    addComboTrick(s, `🚀 ${qp.name}!`, 440);
                  }
                  break;
                }
              }
            } else if (!qp.perimeter && frontDist < 0 && frontDist >= -qp.deckD - 10 && s.y < qp.h * 0.65 && s.state !== 'air') {
              if (qp.axis === 'z') {
                s.z = qp.lip - qp.face * (qp.deckD + 12);
                s.yaw = wrapAngle(Math.PI - s.yaw);
              } else {
                s.x = qp.lip - qp.face * (qp.deckD + 12);
                s.yaw = wrapAngle(-s.yaw);
              }
              s.camSweepT = 0.6;
            }
          }
          if (s.state === 'ground' || s.state === 'manual') {
            s.y = rodeQpY !== null ? rodeQpY : 0;
          }

          // Hard perimeter safety boundary behind outer Bowl Quarter Pipes
          if (Math.abs(s.z) > PARK_Z - 26) {
            s.z = Math.sign(s.z) * (PARK_Z - 26);
            s.yaw = wrapAngle(Math.PI - s.yaw);
            s.camSweepT = 0.85;
            if (s.state !== 'air' && !s.overtimeFinished) {
              s.state = 'air';
              s.vertAir = true;
              s.vy = 550;
              addComboTrick(s, '🚀 BOWL QUARTERPIPE VERT!', 420);
            }
          }
          if (Math.abs(s.x) > PARK_X - 26) {
            s.x = Math.sign(s.x) * (PARK_X - 26);
            s.yaw = wrapAngle(-s.yaw);
            s.camSweepT = 0.85;
            if (s.state !== 'air' && !s.overtimeFinished) {
              s.state = 'air';
              s.vertAir = true;
              s.vy = 540;
              addComboTrick(s, '🚀 SIDE BOWL VERT!', 420);
            }
          }

          // Launch smoothly off Center Mega-Funbox & 4 Corner Pyramid Kickers!
          if (!s.overtimeFinished && (s.state === 'ground' || s.state === 'manual') && s.kickerCd <= 0) {
            for (const k of KICKERS) {
              if (Math.abs(s.x - k.x) < k.hx * 0.72 && Math.abs(s.z - k.z) < k.hz * 0.72) {
                s.kickerCd = 0.85;
                s.state = 'air';
                s.y = Math.max(s.y, k.h);
                s.vy = 475;
                s.vertAir = true;
                addComboTrick(s, `🚀 ${k.name}!`, 420);
                break;
              }
            }
          }

          if (s.state === 'air') {
            s.vy -= 940 * dt;
            s.y += s.vy * dt;
            if (!s.overtimeFinished && s.armedSpecialLand && s.vy < 0 && s.y <= 74 && findNearbyRailIdx(s, 125) >= 0) {
              triggerSpecialGrindOrManual(s, s.armedSpecialLand.variant, { allowArmInAir: false });
            } else if (s.y <= 0) {
              s.y = 0;
              s.vy = 0;
              if (!s.overtimeFinished && s.armedSpecialLand && isTeamSpecialReady(s.team)) {
                triggerSpecialGrindOrManual(s, s.armedSpecialLand.variant, { allowArmInAir: false });
              } else if (s.vertAir && !s.overtimeFinished) {
                s.vertAir = false;
                s.revertWin = 0.75;
                s.state = 'ground';
              } else {
                s.state = 'ground';
                bankCombo(s);
              }
            }
          } else if (s.state === 'ground' && s.comboMult > 0 && s.revertWin <= 0) {
            bankCombo(s);
          } else if (overtime && !s.overtimeFinished && !hasActiveCombo(s)) {
            lockSkaterOvertime(s, s.trickFlashT > 0 ? null : '⏱ OVERTIME RUN COMPLETE!');
          }
        }

        // Collect Floating Golden Combo Stars in the Mega-Park (disabled once skater's Overtime run finished!)
        if (!s.overtimeFinished) {
          PARK_STARS.forEach((st) => {
            if (st.cd > 0) return;
            if (Math.hypot(s.x - st.x, s.z - st.z) < 62 && Math.abs(s.y + 24 - st.y) < 76) {
              st.cd = 14;
              addComboTrick(s, '⭐ PARK STAR BONUS!', 600, false, Math.PI * 2);
              if (s.team === 'blue') {
                blueSpecial = Math.min(100, blueSpecial + 18);
                if (blueSpecial >= 100) blueSpecialActive = true;
              }
            }
          });
        }

        // Smooth Spring-Damped THPS3 Chase Camera Update (zero jitter, zero 180° teleport!)
        const yawRate = s.camSweepT > 0 ? 4.2 : s.state === 'air' ? 3.4 : 6.8;
        s.camYaw = wrapAngle(s.camYaw + wrapAngle(s.yaw - s.camYaw) * Math.min(1, dt * yawRate));
        if (Math.abs(camLook) > 0.14) {
          s.camOrbit = Math.max(-1.05, Math.min(1.05, s.camOrbit + camLook * 2.0 * dt));
        } else {
          s.camOrbit *= Math.max(0, 1 - dt * 4.5);
        }
        const effYaw = s.camYaw + s.camOrbit;
        const wantDist = 230 + Math.min(95, s.y * 0.4);
        const wantCamX = Math.max(-(PARK_X + 210), Math.min(PARK_X + 210, s.x - Math.sin(effYaw) * wantDist));
        const wantCamZ = Math.max(-(PARK_Z + 210), Math.min(PARK_Z + 210, s.z - Math.cos(effYaw) * wantDist));
        const wantCamY = 76 + s.y * 0.72 + (s.state === 'air' ? 14 : 0);
        const wantPitch = Math.max(0.05, Math.min(0.18, 0.12 - s.y * 0.00022));
        const posEase = Math.min(1, dt * 9.0);
        s.camX += (wantCamX - s.camX) * posEase;
        s.camY += (wantCamY - s.camY) * posEase;
        s.camZ += (wantCamZ - s.camZ) * posEase;
        s.camPitch += (wantPitch - s.camPitch) * Math.min(1, dt * 6.5);
      });

      // The instant ALL skaters finish their started Overtime combos -> short ~0.65s celebration beat so final scores visibly bank!
      if (overtime && !overtimeAllFinished && skaters.every((sk) => sk.overtimeFinished)) {
        overtimeAllFinished = true;
        overtimeFinishBeat = 0.65;
        audio.playTone(1046.5, 0.16, 'triangle', 0.18, 0, 4800);
        audio.playTone(1318.5, 0.24, 'triangle', 0.18, 0.08, 5200);
      }

      const sp = Math.round(blueSpecial);
      const sec = Math.ceil(Math.max(0, timeLeft));
      const tLabel = overtimeAllFinished ? '🏁 DONE' : overtime ? '🔥 OT!' : `${sec}s`;
      const seatTxt = getActiveP2SeatBadge(aiProf.mmr);
      const sig = `${blueScore}|${redScore}|${sp}|${tLabel}|${seatTxt}`;
      if (sig !== lastSkHudSig) {
        lastSkHudSig = sig;
        if (bScoreEl) bScoreEl.textContent = blueScore.toLocaleString();
        if (rScoreEl) rScoreEl.textContent = redScore.toLocaleString();
        if (specEl) specEl.textContent = sp >= 100 ? '★ READY!!' : `${sp}%`;
        if (tEl) {
          tEl.textContent = tLabel;
          tEl.style.color = overtimeAllFinished ? '#fef08a' : overtime ? '#fb923c' : '';
        }
        if (seatEl) seatEl.textContent = seatTxt;
      }
    }

    const splitPref = getXboxSplitscreenPref();
    const singleView = splitPref === 'off' ? true : splitPref === 'on' ? false : (isPhone && !p2Ctrl.isHuman && !isXboxSplitscreenActive());
    if (singleView) {
      renderSkateViewport(skaters[0], 0, `👑 ${p1Name.slice(0, 8)}`, FULL_VIEW_H);
    } else {
      // TOP SPLIT = P1 · BOTTOM SPLIT = P2!
      renderSkateViewport(skaters[0], 0, `👑 ${p1Name.slice(0, 8)}`, SPLIT_H);
      ctx.fillStyle = '#34d399';
      ctx.fillRect(0, SPLIT_H, W, DIV_H);
      renderSkateViewport(skaters[1], SPLIT_H + DIV_H, `🎀 ${partnerLabel.slice(0, 8)}`, SPLIT_H);
    }

    // Bottom THPS3 Legend Strip (Xbox Y/X/B = PS △/□/○!)
    ctx.fillStyle = '#0c081a';
    ctx.fillRect(0, FULL_VIEW_H, W, BAR_H);
    ctx.fillStyle = '#fef08a';
    ctx.font = '800 10px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(
      '★ QUARTER PIPES & HALFPIPE! Ride up curved ramps for Vert Air + [Y] Coping Grinds · [↑↓/↓↑+Y] Sp.Grind/Man · [↓←/↓→+X/B] Air Specials · [RT] Revert!',
      W / 2,
      FULL_VIEW_H + BAR_H / 2
    );

    if (paused) drawCanvasOverlayMessage(ctx, W, H, { title: '⏸ THPS3 PAUSED', subtitle: '[Start / P] Menu · [R] Restart', accent: '#38d399' });
    raf = requestAnimationFrame(frame);
  }

  raf = requestAnimationFrame(frame);
  active3dCleanup = () => {
    finished = true;
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    unsubRemoteP2();
    unbindQol();
  };
}
