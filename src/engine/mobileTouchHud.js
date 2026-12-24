// Velvet & Spotlight — 📱⚔️ AUTHENTIC MOBILE LEGENDS (MLBB) FLOATING TOUCH GUI ENGINE
// Powers BOTH:
//   1. Velvet Legends 2v2 MOBA (full custom Hero skills, live radial cooldown sweeps, drag-to-aim reticles,
//      red ✕ Cancel zone, Recall / Regen / Flicker spell bar, and floating left analog joystick!)
//   2. EVERY action/arcade game on Phone/Tablet (automatically mounts a tailored translucent floating stick
//      + curved skill arc wired natively into gamepad.getLivePad(0) + button handlers!).

import { gamepad } from './gamepad.js';
import { getDeviceProfile } from './deviceProfile.js';
import {
  getRemappedPhonePreset,
  getTouchPrefs,
  onControlBindingsChanged
} from './controlBindings.js';
import {
  isVirtualLandscapeActive,
  mapClientToLocalZone,
  mapScreenDeltaToLocal
} from './screenOrientation.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Games that are best played via direct board tap/swipe (NO floating stick or overlay buttons!)
export const DIRECT_TAP_PHONE_GAMES = new Set([
  'arcade_bejeweled',
  'arcade_jewels',
  'arcade_vase_smasher',
  'arcade_wordle',
  'arcade_boggle_2v2', // 2v2 Boggle Blitz is pure direct finger-swipe word tracing on the dice!
  'arcade_boggle',
  'arcade_magic_2v2', // Velvet Gathering Magic 2v2 is direct tap Lands, Creatures, Spells & Blockers!
  'arcade_hearthstone_2v2', // Hearthstone 2v2 is direct tap cards, minions, Hero Powers & Face!
  'arcade_dust2', // CS 1.6 Dust2 3D mounts its own bespoke FPS dual-thumb touch HUD!
  'arcade_zerg_2v2', // SC2 ZvZ 2v2 RTS is direct mouse/touch canvas + 5x3 Grid Command Card!
  'arcade_mario_maker', // Velvet Maker 2P mounts direct editor touch + bespoke 2P play HUD!
  'arcade_ilonggo_lingo', // Velvet Lingo Ilonggo is a direct tap-card Duolingo experience!
  'fetzer_kart', // Fetzer Kart 3D mounts its own full-screen Mobile Mario Kart HUD (auto-gas, analog steer, hop-drift & item roulette)!
  'arcade_moba' // MOBA mounts its own full Hero-synced MLBB HUD!
]);

// Game-tailored Mobile Legends Arc button presets for every action arcade game!
export function getPhoneArcPresetForGame(gameId = '') {
  const presets = {
    arcade_fifa_3d: {
      basic: { btn: 'B', icon: '⚽', label: 'SHOOT' },
      skills: [
        { btn: 'A', icon: '🤝', label: 'Pass', color: '#38bdf8' },
        { btn: 'Y', icon: '🎯', label: 'Lob', color: '#facc15' },
        { btn: 'X', icon: '🦶', label: 'Tackle', color: '#fb7185' }
      ],
      spells: [
        { btn: 'RT', icon: '💨', label: 'Sprint', color: '#4ade80' },
        { btn: 'LB', icon: '🔁', label: 'Sub', color: '#c084fc' }
      ]
    },
    arcade_gt_3d: {
      basic: { btn: 'X', icon: '⚡', label: 'BOOST' },
      skills: [
        { btn: 'A', icon: '🏎️', label: 'Gas', color: '#4ade80' },
        { btn: 'B', icon: '🛑', label: 'Brake', color: '#fb7185' },
        { btn: 'RB', icon: '🎥', label: 'Cam', color: '#38bdf8' }
      ],
      spells: []
    },
    arcade_f1_3d: {
      basic: { btn: 'X', icon: '⚡', label: 'ERS' },
      skills: [
        { btn: 'Y', icon: '🪽', label: 'DRS', color: '#4ade80' },
        { btn: 'B', icon: '🛑', label: 'Brake', color: '#fb7185' },
        { btn: 'LB', icon: '🛞', label: 'Pit', color: '#facc15' }
      ],
      spells: [
        { btn: 'RB', icon: '🎥', label: 'T-Cam', color: '#38bdf8' }
      ]
    },
    arcade_bug_bomber: {
      basic: { btn: 'A', icon: '💣', label: 'BOMB' },
      skills: [
        { btn: 'B', icon: '🎨', label: 'Paint', color: '#f472b6' },
        { btn: 'Y', icon: '🐞', label: 'Fight', color: '#facc15' },
        { btn: 'X', icon: '🦷', label: 'Eater', color: '#38bdf8' }
      ],
      spells: [
        { btn: 'LB', icon: '⚡', label: 'Gen' },
        { btn: 'LT', icon: '🔫', label: 'Turr' },
        { btn: 'RB', icon: '🧨', label: 'Mine' }
      ]
    },
    arcade_mvc2: {
      basic: { btn: 'A', icon: '👊', label: 'PUNCH' },
      skills: [
        { btn: 'X', icon: '🔥', label: 'Hado', color: '#38bdf8' },
        { btn: 'LB', icon: '⚡', label: 'Shoryu', color: '#facc15' },
        { btn: 'RB', icon: '🌟', label: 'HYPER', color: '#f43f5e' }
      ],
      spells: [
        { btn: 'Y', icon: '🦶', label: 'Kick' },
        { btn: 'LT', icon: '🌪️', label: 'Tatsu' },
        { btn: 'B', icon: '🛡️', label: 'Jump' }
      ]
    },
    arcade_contra: {
      basic: { btn: 'X', icon: '🔫', label: 'FIRE', aimStick: true },
      skills: [
        { btn: 'A', icon: '⬆️', label: 'Jump', color: '#34d399' },
        { btn: 'B', icon: '💨', label: 'Roll', color: '#38bdf8' },
        { btn: 'Y', icon: '🔥', label: 'Spread', color: '#fb923c', aimStick: true }
      ],
      spells: [{ btn: 'RT', icon: '💥', label: 'Burst' }]
    },
    arcade_paperio: {
      basic: { btn: 'A', icon: '⚡', label: 'DASH' },
      skills: [
        { btn: 'B', icon: '🛡️', label: 'Shield', color: '#38bdf8' }
      ],
      spells: []
    },
    fetzer_kart: {
      basic: { btn: 'A', icon: '🏎️', label: 'GAS' },
      skills: [
        { btn: 'X', icon: '🎁', label: 'Item', color: '#facc15' },
        { btn: 'B', icon: '🔥', label: 'Drift', color: '#fb7185' },
        { btn: 'LB', icon: '⚡', label: 'Nitro', color: '#34d399' }
      ],
      spells: []
    },
    fetzer_skate: {
      basic: { btn: 'A', icon: '🛹', label: 'OLLIE' },
      skills: [
        { btn: 'X', icon: '🔄', label: 'Flip', color: '#38bdf8' },
        { btn: 'B', icon: '✋', label: 'Grab', color: '#f472b6' },
        { btn: 'Y', icon: '⚡', label: 'Grind', color: '#facc15' }
      ],
      spells: [{ btn: 'RT', icon: '↩️', label: 'Revert' }]
    },
    fetzer_ambush: {
      basic: { btn: 'A', icon: '🔫', label: 'PLASMA', aimStick: true },
      skills: [
        { btn: 'X', icon: '🚀', label: 'Rocket', color: '#fb7185', aimStick: true },
        { btn: 'Y', icon: '💨', label: 'Jetpack', color: '#38bdf8' },
        { btn: 'B', icon: '⚡', label: 'Bounce', color: '#facc15' }
      ],
      spells: []
    },
    fetzer_hangtime: {
      basic: { btn: 'A', icon: '🏒', label: 'SHOOT', aimStick: true },
      skills: [
        { btn: 'X', icon: '💥', label: 'Tackle', color: '#fb7185' },
        { btn: 'Y', icon: '🤝', label: 'Pass', color: '#34d399' },
        { btn: 'B', icon: '⚡', label: 'Hyper', color: '#facc15' }
      ],
      spells: []
    },
    fetzer_vampire: {
      basic: { btn: 'A', icon: '✨', label: 'NOVA' },
      skills: [
        { btn: 'X', icon: '💨', label: 'Dash', color: '#38bdf8' },
        { btn: 'Y', icon: '💖', label: 'Heal', color: '#f472b6' }
      ],
      spells: []
    },
    arcade_tetris: {
      basic: { btn: 'UP', icon: '⏬', label: 'DROP' },
      skills: [
        { btn: 'A', icon: '↺', label: 'Rot L', color: '#38bdf8' },
        { btn: 'B', icon: '↻', label: 'Rot R', color: '#f472b6' },
        { btn: 'Y', icon: '✨', label: 'Skill', color: '#facc15' }
      ],
      spells: [
        { btn: 'LB', icon: '📦', label: 'Hold' },
        { btn: 'LT', icon: '↩️', label: 'Undo' }
      ]
    },
    arcade_baby_puzzle: {
      basic: { btn: 'UP', icon: '⏬', label: 'SLAM' },
      skills: [
        { btn: 'A', icon: '↺', label: 'Rot L', color: '#38bdf8' },
        { btn: 'B', icon: '↻', label: 'Rot R', color: '#f472b6' },
        { btn: 'Y', icon: '💥', label: 'Super', color: '#facc15' }
      ],
      spells: []
    },
    arcade_jumprun: {
      basic: { btn: 'A', icon: '⬆️', label: 'JUMP' },
      skills: [
        { btn: 'X', icon: '💨', label: 'Dash', color: '#38bdf8' },
        { btn: 'Y', icon: '💖', label: 'Pull', color: '#f472b6' }
      ],
      spells: []
    },
    arcade_merienda_kitchen: {
      basic: { btn: 'A', icon: '🍳', label: 'COOK' },
      skills: [
        { btn: 'X', icon: '🍲', label: 'Toss', color: '#facc15' }
      ],
      spells: []
    }
  };
  const base = presets[gameId] || {
    basic: { btn: 'A', icon: '⚡', label: 'ACT' },
    skills: [
      { btn: 'X', icon: '✨', label: 'Skill 1', color: '#38bdf8' },
      { btn: 'Y', icon: '💖', label: 'Skill 2', color: '#f472b6' },
      { btn: 'B', icon: '🌟', label: 'Ult', color: '#facc15' }
    ],
    spells: []
  };
  return getRemappedPhonePreset(gameId, base);
}

export function isPhoneOrTouchGameplay() {
  if (typeof window === 'undefined') return false;
  const prof = getDeviceProfile();
  if (prof.id === 'phone' || prof.id === 'tablet') return true;
  if (document.body.classList.contains('device-phone') || document.body.classList.contains('device-tablet')) return true;
  const qs = new URLSearchParams(window.location.search).get('device');
  return qs === 'phone' || qs === 'tablet';
}

// Mounts an authentic Mobile Legends Floating Left Joystick + Right Curved Drag-to-Aim Skill Arc!
// Works cleanly on touchscreens AND with mouse dragging (for easy desktop/emulator testing too!).
export function mountMlbbTouchHud(
  hostEl,
  {
    mode = 'generic', // 'moba' | 'generic'
    basic = { slot: 'basic', btn: 'A', icon: '⚔️', label: 'ATK', aimStick: false },
    skills = [], // [{ slot:'s1'|'s2'|'ult', btn:'X', icon:'✨', label:'S1', color:'#38bdf8', dragAim:true }]
    spells = [], // [{ slot:'recall'|'regen'|'flicker', btn:'LB', icon:'🏠', label:'Recall', dragAim:false }]
    onMoveVector = null, // (lx, ly) => void
    onBasicHold = null, // (down, targetMode: 'hero'|'minion'|'tower') => void
    onSkillAim = null, // ({ slot, active, angle, dist, dx, dy, cancelled }) => void
    onSkillCast = null, // ({ slot, angle, dist, aimed, dx, dy }) => void
    onSpellCast = null, // ({ slot, angle, dist, aimed, dx, dy }) => void
    showTargetButtons = false, // MLBB Minion + Tower targeting sub-buttons hugging Basic Attack!
    feedGamepad = false
  } = {}
) {
  if (!hostEl) return { destroy() {}, updateCooldowns() {}, updateSkillMeta() {} };
  hostEl.querySelectorAll('.mlbb-touch-hud').forEach((n) => n.remove());

  const hud = document.createElement('div');
  hud.className = `mlbb-touch-hud ${mode === 'moba' ? 'is-moba-gui' : 'is-generic-hud'}`;

  // Curved Mobile Legends quarter-circle coordinates for the 3 skills around bottom-right Basic Attack!
  const arcSlots = ['arc-s1', 'arc-s2', 'arc-ult'];

  hud.innerHTML = `
    <!-- LEFT FLOATING ANALOG JOYSTICK ZONE -->
    <div class="mlbb-stick-zone" data-mlbb-stick-zone>
      <div class="mlbb-stick-base" data-mlbb-stick-base>
        <div class="mlbb-stick-ring"></div>
        <div class="mlbb-stick-dir mlbb-dir-n">▲</div>
        <div class="mlbb-stick-dir mlbb-dir-s">▼</div>
        <div class="mlbb-stick-dir mlbb-dir-w">◀</div>
        <div class="mlbb-stick-dir mlbb-dir-e">▶</div>
        <div class="mlbb-stick-knob" data-mlbb-stick-knob></div>
      </div>
    </div>

    <!-- RED DRAG-TO-CANCEL SKILL TARGET (Appears whenever aiming a skill, just like Mobile Legends!) -->
    <div class="mlbb-cancel-zone" data-mlbb-cancel-zone>
      <span class="mlbb-cancel-x">✕</span>
      <span>Cancel</span>
    </div>

    <!-- RIGHT CURVED MOBILE LEGENDS SKILL ARC + BASIC ATTACK + SPELLS -->
    <div class="mlbb-right-cluster" data-mlbb-right-cluster>
      <div class="mlbb-spells-row">
        ${spells
          .map(
            (sp, i) => `
          <button type="button" class="mlbb-spell-btn" data-mlbb-spell="${esc(sp.slot || sp.btn || i)}" data-drag-aim="${sp.dragAim ? '1' : '0'}" title="${esc(sp.label)}">
            ${sp.dragAim ? `<span class="mlbb-aim-halo" data-aim-halo><i class="mlbb-dir-n">▲</i><i class="mlbb-dir-s">▼</i><i class="mlbb-dir-w">◀</i><i class="mlbb-dir-e">▶</i></span><span class="mlbb-aim-nub" data-aim-nub></span>` : ''}
            <span class="mlbb-btn-ico">${sp.icon}</span>
            <span class="mlbb-btn-lbl">${esc(sp.label)}</span>
            <span class="mlbb-cd-mask" data-cd-mask="${esc(sp.slot || sp.btn || i)}"></span>
            <span class="mlbb-cd-num" data-cd-num="${esc(sp.slot || sp.btn || i)}"></span>
          </button>`
          )
          .join('')}
      </div>

      <div class="mlbb-arc-pad">
        ${skills
          .slice(0, 3)
          .map(
            (sk, idx) => `
          <button type="button" class="mlbb-skill-btn ${arcSlots[idx] || 'arc-s1'}" style="--sk-col:${sk.color || '#38bdf8'};" data-mlbb-skill="${esc(sk.slot || sk.btn || idx)}" data-drag-aim="${sk.dragAim !== false ? '1' : '0'}">
            <span class="mlbb-aim-halo" data-aim-halo><i class="mlbb-dir-n">▲</i><i class="mlbb-dir-s">▼</i><i class="mlbb-dir-w">◀</i><i class="mlbb-dir-e">▶</i></span>
            <span class="mlbb-aim-nub" data-aim-nub></span>
            <span class="mlbb-btn-ico">${sk.icon}</span>
            <span class="mlbb-btn-lbl">${esc(sk.label)}</span>
            <span class="mlbb-cd-mask" data-cd-mask="${esc(sk.slot || sk.btn || idx)}"></span>
            <span class="mlbb-cd-num" data-cd-num="${esc(sk.slot || sk.btn || idx)}"></span>
          </button>`
          )
          .join('')}

        <button type="button" class="mlbb-basic-btn" data-mlbb-basic data-drag-aim="${basic.aimStick ? '1' : '0'}">
          <span class="mlbb-basic-glow"></span>
          <span class="mlbb-basic-ico">${basic.icon || '⚔️'}</span>
          <span class="mlbb-basic-lbl">${esc(basic.label || 'ATK')}</span>
        </button>

        ${showTargetButtons || mode === 'moba' ? `
          <button type="button" class="mlbb-subatk-btn mlbb-subatk-minion" data-mlbb-subatk="minion" title="Attack Minions / Spawns">
            <span class="mlbb-subatk-ico">👾</span>
            <span class="mlbb-subatk-lbl">Minion</span>
          </button>
          <button type="button" class="mlbb-subatk-btn mlbb-subatk-tower" data-mlbb-subatk="tower" title="Attack Turret / Base">
            <span class="mlbb-subatk-ico">🏰</span>
            <span class="mlbb-subatk-lbl">Tower</span>
          </button>
        ` : ''}
      </div>
    </div>
  `;

  hostEl.appendChild(hud);

  const applyTouchPrefsToHud = () => {
    const tp = getTouchPrefs();
    hud.setAttribute('data-touch-scale', tp.scale || 'normal');
    hud.setAttribute('data-touch-handed', tp.handedness || 'right');
    hud.setAttribute('data-touch-stick', tp.stickMode || 'floating');
  };
  applyTouchPrefsToHud();
  const unsubTouchPrefs = onControlBindingsChanged(applyTouchPrefsToHud);

  const stickZone = hud.querySelector('[data-mlbb-stick-zone]');
  const stickBase = hud.querySelector('[data-mlbb-stick-base]');
  const stickKnob = hud.querySelector('[data-mlbb-stick-knob]');
  const cancelZone = hud.querySelector('[data-mlbb-cancel-zone]');
  const basicBtn = hud.querySelector('[data-mlbb-basic]');

  // --- 1. FLOATING LEFT ANALOG JOYSTICK (Independent Multi-Touch Pointer + Lost-Pointer Safety!) ---
  const MAX_STICK_R = 46;
  let stickPtrId = null;
  let stickLastTs = 0;
  let stickCenterX = 0;
  let stickCenterY = 0;
  let lastDirHeld = '';
  let stickDasTimer = null;
  let stickArrInterval = null;

  const stopStickDirRepeat = () => {
    if (stickDasTimer) { clearTimeout(stickDasTimer); stickDasTimer = null; }
    if (stickArrInterval) { clearInterval(stickArrInterval); stickArrInterval = null; }
  };

  const setStickOutput = (lx, ly) => {
    if (typeof onMoveVector === 'function') onMoveVector(lx, ly);
    if (feedGamepad) {
      gamepad.setVirtualTouchStick(lx, ly);
      // Fire discrete D-Pad directions + smooth DAS/ARR auto-repeat while holding stick (Tetris / Puzzle Fighter!)
      const dir =
        Math.abs(lx) > Math.abs(ly)
          ? lx > 0.36 ? 'RIGHT' : lx < -0.36 ? 'LEFT' : ''
          : ly > 0.38 ? 'DOWN' : ly < -0.52 ? 'UP' : '';
      if (dir !== lastDirHeld) {
        stopStickDirRepeat();
        lastDirHeld = dir;
        if (dir) {
          gamepad.setVirtualTouchButton(dir, true, true);
          // Smooth hold-to-slide auto-repeat for LEFT, RIGHT & DOWN (UP stays tap-only so Hard Drop never double-fires!)
          if (dir === 'LEFT' || dir === 'RIGHT' || dir === 'DOWN') {
            const heldDir = dir;
            const dasMs = heldDir === 'DOWN' ? 115 : 155;
            const arrMs = heldDir === 'DOWN' ? 48 : 56;
            stickDasTimer = setTimeout(() => {
              stickDasTimer = null;
              if (lastDirHeld !== heldDir) return;
              gamepad.setVirtualTouchButton(heldDir, true, true);
              stickArrInterval = setInterval(() => {
                if (lastDirHeld !== heldDir) { stopStickDirRepeat(); return; }
                gamepad.setVirtualTouchButton(heldDir, true, true);
              }, arrMs);
            }, dasMs);
          }
        }
      }
    }
  };

  const resetStick = () => {
    stickPtrId = null;
    stickLastTs = 0;
    lastDirHeld = '';
    stopStickDirRepeat();
    stickBase.classList.remove('is-active');
    stickBase.style.left = '';
    stickBase.style.top = '';
    stickKnob.style.transform = 'translate(-50%, -50%)';
    setStickOutput(0, 0);
  };

  const onStickDown = (e) => {
    // Recover automatically if a prior pointerup was swallowed during fullscreen/orientation change!
    if (stickPtrId !== null && performance.now() - stickLastTs > 900) {
      resetStick();
    }
    if (stickPtrId !== null) return;
    e.preventDefault();
    e.stopPropagation();
    stickPtrId = e.pointerId;
    stickLastTs = performance.now();
    try { stickZone.setPointerCapture(e.pointerId); } catch {}
    const zr = stickZone.getBoundingClientRect();
    const loc = mapClientToLocalZone(zr, e.clientX, e.clientY);
    // Float the joystick center smoothly to wherever the left thumb touched (unless user chose Fixed stick!)
    let relX = Math.max(58, Math.min(Math.max(58, loc.width - 58), loc.x));
    let relY = Math.max(58, Math.min(Math.max(58, loc.height - 58), loc.y));
    if (getTouchPrefs().stickMode !== 'fixed') {
      stickBase.style.left = `${relX}px`;
      stickBase.style.top = `${relY}px`;
      stickBase.classList.add('is-active');
      if (isVirtualLandscapeActive()) {
        stickCenterX = zr.right - relY;
        stickCenterY = zr.top + relX;
      } else {
        stickCenterX = zr.left + relX;
        stickCenterY = zr.top + relY;
      }
    } else {
      const br = stickBase.getBoundingClientRect();
      stickCenterX = br.left + br.width * 0.5;
      stickCenterY = br.top + br.height * 0.5;
    }
    stickKnob.style.transform = 'translate(-50%, -50%)';
    setStickOutput(0, 0);
  };

  const onStickMove = (e) => {
    if (e.pointerId !== stickPtrId) return;
    stickLastTs = performance.now();
    e.preventDefault();
    e.stopPropagation();
    const { dx, dy } = mapScreenDeltaToLocal(e.clientX - stickCenterX, e.clientY - stickCenterY);
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(MAX_STICK_R, dist);
    const ang = Math.atan2(dy, dx);
    const kx = dist > 1 ? Math.cos(ang) * clamped : 0;
    const ky = dist > 1 ? Math.sin(ang) * clamped : 0;
    stickKnob.style.transform = `translate(calc(-50% + ${kx.toFixed(1)}px), calc(-50% + ${ky.toFixed(1)}px))`;
    const mag = clamped / MAX_STICK_R;
    if (mag < 0.14) {
      setStickOutput(0, 0);
    } else {
      const smooth = (mag - 0.14) / 0.86;
      setStickOutput(Math.cos(ang) * smooth, Math.sin(ang) * smooth);
    }
  };

  const onStickUp = (e) => {
    if (stickPtrId === null) return;
    if (e && e.pointerId !== undefined && e.pointerId !== stickPtrId) return;
    if (e) { e.preventDefault(); e.stopPropagation(); }
    resetStick();
  };

  stickZone.addEventListener('pointerdown', onStickDown);
  stickZone.addEventListener('pointermove', onStickMove);
  stickZone.addEventListener('pointerup', onStickUp);
  stickZone.addEventListener('pointercancel', onStickUp);
  stickZone.addEventListener('lostpointercapture', () => resetStick());
  window.addEventListener('pointerup', onStickUp);
  window.addEventListener('pointercancel', onStickUp);
  window.addEventListener('blur', resetStick);

  // --- 2. BASIC ATTACK BUTTON (Hold-to-Attack + Optional Twin-Stick Aim!) ---
  let basicPtrId = null;
  let basicStartX = 0;
  let basicStartY = 0;
  const onBasicDown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    basicPtrId = e.pointerId;
    basicStartX = e.clientX;
    basicStartY = e.clientY;
    try { basicBtn.setPointerCapture(e.pointerId); } catch {}
    basicBtn.classList.add('is-pressed');
    if (typeof onBasicHold === 'function') onBasicHold(true, 'hero');
    if (feedGamepad && basic.btn) gamepad.setVirtualTouchButton(basic.btn, true, true);
  };
  const onBasicMove = (e) => {
    if (e.pointerId !== basicPtrId) return;
    e.stopPropagation();
    if (!basic.aimStick) return;
    const { dx, dy } = mapScreenDeltaToLocal(e.clientX - basicStartX, e.clientY - basicStartY);
    const d = Math.hypot(dx, dy);
    if (d > 10 && feedGamepad) {
      gamepad.setVirtualTouchAim(dx / d, dy / d);
    }
  };
  const onBasicUp = (e) => {
    if (e.pointerId !== basicPtrId) return;
    e.stopPropagation();
    basicPtrId = null;
    basicBtn.classList.remove('is-pressed');
    if (typeof onBasicHold === 'function') onBasicHold(false, 'hero');
    if (feedGamepad) {
      if (basic.btn) gamepad.setVirtualTouchButton(basic.btn, false, false);
      if (basic.aimStick) gamepad.setVirtualTouchAim(0, 0);
    }
  };
  basicBtn.addEventListener('pointerdown', onBasicDown);
  basicBtn.addEventListener('pointermove', onBasicMove);
  basicBtn.addEventListener('pointerup', onBasicUp);
  basicBtn.addEventListener('pointercancel', onBasicUp);

  // --- 2B. AUTHENTIC MLBB MINION & TOWER TARGETING SUB-BUTTONS! ---
  const subAtkBtns = [...hud.querySelectorAll('[data-mlbb-subatk]')];
  subAtkBtns.forEach((sBtn) => {
    const modeKey = sBtn.getAttribute('data-mlbb-subatk'); // 'minion' | 'tower'
    let subPtr = null;
    const onSubDown = (e) => {
      e.preventDefault();
      e.stopPropagation();
      subPtr = e.pointerId;
      try { sBtn.setPointerCapture(e.pointerId); } catch {}
      sBtn.classList.add('is-pressed');
      if (typeof onBasicHold === 'function') onBasicHold(true, modeKey);
    };
    const onSubUp = (e) => {
      if (e.pointerId !== subPtr) return;
      e.stopPropagation();
      subPtr = null;
      sBtn.classList.remove('is-pressed');
      if (typeof onBasicHold === 'function') onBasicHold(false, modeKey);
    };
    sBtn.addEventListener('pointerdown', onSubDown);
    sBtn.addEventListener('pointerup', onSubUp);
    sBtn.addEventListener('pointercancel', onSubUp);
  });

  // --- 3. AUTHENTIC MLBB DRAG-TO-AIM SKILL & SPELL BUTTONS + RED ✕ CANCEL ZONE! ---
  const skillBtns = [...hud.querySelectorAll('[data-mlbb-skill], [data-mlbb-spell]')];
  let activeAim = null; // { ptrId, btnEl, slot, btnCode, isSpell, dragAim, cx, cy, angle, dist, dx, dy, aimed, cancelled }

  const isInsideCancel = (clientX, clientY) => {
    if (!cancelZone) return false;
    const cr = cancelZone.getBoundingClientRect();
    return clientX >= cr.left - 14 && clientX <= cr.right + 14 && clientY >= cr.top - 14 && clientY <= cr.bottom + 14;
  };

  const cleanupAimVisual = () => {
    if (!activeAim) return;
    activeAim.btnEl.classList.remove('is-aiming', 'is-pressed', 'is-cancelling');
    const nub = activeAim.btnEl.querySelector('[data-aim-nub]');
    if (nub) nub.style.transform = 'translate(-50%, -50%)';
    cancelZone?.classList.remove('is-visible', 'is-hot');
    if (typeof onSkillAim === 'function') {
      onSkillAim({ slot: activeAim.slot, active: false, angle: 0, dist: 0, dx: 0, dy: 0, cancelled: false });
    }
    if (feedGamepad) gamepad.setVirtualTouchAim(0, 0);
    activeAim = null;
  };

  skillBtns.forEach((btnEl) => {
    const isSpell = btnEl.hasAttribute('data-mlbb-spell');
    const slot = btnEl.getAttribute(isSpell ? 'data-mlbb-spell' : 'data-mlbb-skill');
    const dragAim = btnEl.getAttribute('data-drag-aim') === '1';
    const meta = (isSpell ? spells : skills).find((x) => (x.slot || x.btn) === slot) || {};
    const btnCode = meta.btn || '';

    btnEl.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (activeAim) cleanupAimVisual();
      try { btnEl.setPointerCapture(e.pointerId); } catch {}
      const r = btnEl.getBoundingClientRect();
      btnEl.classList.add('is-pressed');
      if (dragAim) {
        btnEl.classList.add('is-aiming');
        cancelZone?.classList.add('is-visible');
      }
      activeAim = {
        ptrId: e.pointerId,
        btnEl,
        slot,
        btnCode,
        isSpell,
        dragAim,
        cx: r.left + r.width / 2,
        cy: r.top + r.height / 2,
        angle: 0,
        dist: 0,
        dx: 1,
        dy: 0,
        aimed: false,
        cancelled: false
      };
      if (dragAim && typeof onSkillAim === 'function') {
        onSkillAim({ slot, active: true, aimed: false, angle: 0, dist: 0, dx: 0, dy: 0, cancelled: false });
      }
      if (!dragAim && feedGamepad && btnCode) {
        gamepad.setVirtualTouchButton(btnCode, true, true);
      }
    });

    btnEl.addEventListener('pointermove', (e) => {
      if (!activeAim || e.pointerId !== activeAim.ptrId) return;
      e.stopPropagation();
      if (!activeAim.dragAim) return;
      e.preventDefault();
      const { dx, dy } = mapScreenDeltaToLocal(e.clientX - activeAim.cx, e.clientY - activeAim.cy);
      const rawDist = Math.hypot(dx, dy);
      const maxDrag = 62;
      const clamped = Math.min(maxDrag, rawDist);
      const ang = Math.atan2(dy, dx);
      // Smooth non-linear MLBB aiming curve (deadzone 8px -> silky precision out to 62px!)
      const normDist = rawDist <= 8 ? 0 : Math.min(1, (rawDist - 8) / (maxDrag - 8));
      const cancelled = isInsideCancel(e.clientX, e.clientY);

      activeAim.angle = ang;
      activeAim.dist = normDist;
      activeAim.dx = Math.cos(ang);
      activeAim.dy = Math.sin(ang);
      activeAim.aimed = rawDist > 9;
      activeAim.cancelled = cancelled;

      const nub = btnEl.querySelector('[data-aim-nub]');
      if (nub) {
        const nx = Math.cos(ang) * Math.min(40, clamped);
        const ny = Math.sin(ang) * Math.min(40, clamped);
        nub.style.transform = `translate(calc(-50% + ${nx.toFixed(1)}px), calc(-50% + ${ny.toFixed(1)}px))`;
      }
      btnEl.classList.toggle('is-cancelling', cancelled);
      cancelZone?.classList.toggle('is-hot', cancelled);

      if (typeof onSkillAim === 'function') {
        onSkillAim({
          slot: activeAim.slot,
          active: true,
          aimed: activeAim.aimed,
          angle: ang,
          dist: normDist,
          dx: activeAim.dx,
          dy: activeAim.dy,
          cancelled
        });
      }
      if (feedGamepad && rawDist > 10) {
        gamepad.setVirtualTouchAim(activeAim.dx, activeAim.dy);
      }
    });

    const endSkill = (e) => {
      if (!activeAim || e.pointerId !== activeAim.ptrId) return;
      e.preventDefault();
      e.stopPropagation();
      const snap = { ...activeAim };
      cleanupAimVisual();

      if (feedGamepad && snap.btnCode) {
        if (!snap.dragAim) {
          gamepad.setVirtualTouchButton(snap.btnCode, false, false);
        } else if (!snap.cancelled) {
          gamepad.setVirtualTouchButton(snap.btnCode, true, true);
          setTimeout(() => gamepad.setVirtualTouchButton(snap.btnCode, false, false), 60);
        }
      }
      if (snap.cancelled) return;
      if (snap.isSpell) {
        if (typeof onSpellCast === 'function') {
          onSpellCast({ slot: snap.slot, angle: snap.angle, dist: snap.dist, aimed: snap.aimed, dx: snap.dx, dy: snap.dy });
        }
      } else if (typeof onSkillCast === 'function') {
        onSkillCast({ slot: snap.slot, angle: snap.angle, dist: snap.dist, aimed: snap.aimed, dx: snap.dx, dy: snap.dy });
      }
    };

    btnEl.addEventListener('pointerup', endSkill);
    btnEl.addEventListener('pointercancel', () => cleanupAimVisual());
  });

  // Live Cooldown Sweep & Ready Glow Updater (throttled via signature check!)
  let lastCdSig = '';
  const maskEls = {};
  const numEls = {};
  hud.querySelectorAll('[data-cd-mask]').forEach((el) => { maskEls[el.getAttribute('data-cd-mask')] = el; });
  hud.querySelectorAll('[data-cd-num]').forEach((el) => { numEls[el.getAttribute('data-cd-num')] = el; });

  function updateCooldowns(cdMap = {}) {
    let sig = '';
    for (const k of Object.keys(cdMap)) {
      const c = cdMap[k];
      sig += `${k}:${Math.ceil((c.cd || 0) * 10)}:${c.noMana ? 1 : 0}|`;
    }
    if (sig === lastCdSig) return;
    lastCdSig = sig;
    for (const k of Object.keys(cdMap)) {
      const { cd = 0, max = 1, noMana = false } = cdMap[k] || {};
      const mEl = maskEls[k];
      const nEl = numEls[k];
      const pct = cd > 0.05 ? Math.min(100, Math.round((cd / Math.max(0.1, max)) * 100)) : 0;
      if (mEl) {
        mEl.style.height = pct > 0 ? `${pct}%` : noMana ? '100%' : '0%';
        mEl.classList.toggle('is-nomana', Boolean(noMana && pct === 0));
      }
      if (nEl) {
        nEl.textContent = cd > 0.05 ? (cd >= 10 ? String(Math.ceil(cd)) : cd.toFixed(1)) : '';
      }
    }
  }

  // Dynamic skill icon/label/recast-glow updater (e.g. Tigreon S2 Phase 2: 🔨 SLAM!)
  let lastMetaSig = '';
  function updateSkillMeta(metaMap = {}) {
    const sig = JSON.stringify(metaMap);
    if (sig === lastMetaSig) return;
    lastMetaSig = sig;
    for (const [slot, info] of Object.entries(metaMap)) {
      const btn = hud.querySelector(`[data-mlbb-skill="${slot}"]`);
      if (!btn || !info) continue;
      const ico = btn.querySelector('.mlbb-btn-ico');
      const lbl = btn.querySelector('.mlbb-btn-lbl');
      if (ico && info.icon) ico.textContent = info.icon;
      if (lbl && info.label) lbl.textContent = info.label;
      btn.classList.toggle('is-recast-ready', Boolean(info.recast));
    }
  }

  return {
    el: hud,
    updateCooldowns,
    updateSkillMeta,
    destroy() {
      if (typeof unsubTouchPrefs === 'function') unsubTouchPrefs();
      window.removeEventListener('pointerup', onStickUp);
      window.removeEventListener('pointercancel', onStickUp);
      window.removeEventListener('blur', resetStick);
      resetStick();
      cleanupAimVisual();
      if (feedGamepad) gamepad.clearVirtualTouch();
      hud.remove();
    }
  };
}
