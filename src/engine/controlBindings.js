// Velvet & Spotlight — 🎮 Universal Per-Game, Per-Device Controls Viewer & Live Remapper
// Works across ALL 33+ Arcade & Story Games on PC (Keyboard/Mouse), Xbox (Controller), and Phone (Touch)!
// - Persists custom per-game, per-device bindings & touch layout preferences in localStorage
// - Provides LIVE runtime remapping for Xbox buttons (via gamepad.js), PC Keyboard keys (via capture-phase
//   synthetic dispatch), and Phone Touch buttons/layout (via mobileTouchHud.js)!

import { getDeviceProfile } from './deviceProfile.js';

const STORAGE_KEY = 'velvet_control_bindings_v1';

const DEFAULT_TOUCH_PREFS = {
  scale: 'normal', // 'compact' | 'normal' | 'large'
  handedness: 'right', // 'right' | 'left'
  stickMode: 'floating' // 'floating' | 'fixed'
};

// =========================================================================
// COMPLETE PER-GAME CONTROL CATALOG (PC / XBOX / PHONE)
// =========================================================================
export const GAME_CONTROL_SCHEMES = {
  arcade_zerg_2v2: {
    title: 'StarCraft 2 · ZvZ 2v2 Swarm RTS',
    actions: [
      { id: 'select_larva', label: 'Select All Larva / Grid [Q]', pc: 'KeyQ', xbox: 'A', phone: 'TAP', remappable: true },
      { id: 'grid_w', label: 'Train Queen / Overlord / Stop [W]', pc: 'KeyW', xbox: 'X', phone: 'TAP', remappable: true },
      { id: 'grid_e', label: 'Morph Lair / Zerglings / Hold [E]', pc: 'KeyE', xbox: 'Y', phone: 'TAP', remappable: true },
      { id: 'grid_r', label: 'Roach / Evo Chamber / Patrol [R]', pc: 'KeyR', xbox: 'B', phone: 'TAP', remappable: true },
      { id: 'attack_move', label: 'Attack-Move / Hydra / Rally [T]', pc: 'KeyT', xbox: 'RT', phone: 'TAP', remappable: true },
      { id: 'grid_a', label: 'A-Move / Harvest / Mutalisk [A]', pc: 'KeyA', xbox: 'LT', phone: 'TAP', remappable: true },
      { id: 'queen_creep', label: 'Queen Creep Tumor / Creep Spread [Y]', pc: 'KeyY', xbox: 'LB', phone: 'TAP', remappable: true },
      { id: 'queen_inject', label: 'Queen Inject Larva (Stackable) [X]', pc: 'KeyX', xbox: 'RB', phone: 'TAP', remappable: true },
      { id: 'queen_transfuse', label: 'Queen Transfuse Heal (+75 HP) [C]', pc: 'KeyC', xbox: 'VIEW', phone: 'TAP', remappable: true },
      { id: 'cycle_base', label: 'Cycle Hatcheries / Lairs', pc: 'Space', xbox: 'LS', phone: 'TAP', remappable: true },
      { id: 'idle_drone', label: 'Select Idle Drone', pc: 'F1', xbox: 'UP', phone: 'TAP', remappable: true },
      { id: 'all_army', label: 'Select All Army', pc: 'F2', xbox: 'DOWN', phone: 'TAP', remappable: true },
      { id: 'subgroup_tab', label: 'Cycle Selection Subgroup', pc: 'Tab', xbox: 'LEFT', phone: 'TAP', remappable: true },
      { id: 'cancel_order', label: 'Cancel Mode / Queued Job', pc: 'Escape', xbox: 'B', phone: 'TAP', remappable: false },
      { id: 'game_menu', label: 'Open SC2 Game Menu', pc: 'F10', xbox: 'START', phone: 'MENU', remappable: false },
      { id: 'mouse_orders', label: 'Select / Box (LMB) · Move/Attack (RMB) · Double-Click All Type', pc: 'LMB / RMB', xbox: 'STICK', phone: 'TAP', remappable: false }
    ]
  },

  arcade_bug_bomber: {
    title: 'Bug Bomber 2v2 (1-Life Chain-Blast)',
    actions: [
      { id: 'move_up', label: 'Move Up', pc: 'KeyW', xbox: 'UP', phone: 'STICK', remappable: true },
      { id: 'move_down', label: 'Move Down', pc: 'KeyS', xbox: 'DOWN', phone: 'STICK', remappable: true },
      { id: 'move_left', label: 'Move Left', pc: 'KeyA', xbox: 'LEFT', phone: 'STICK', remappable: true },
      { id: 'move_right', label: 'Move Right', pc: 'KeyD', xbox: 'RIGHT', phone: 'STICK', remappable: true },
      { id: 'bomb', label: 'Lay Solid Bomb (2-Tile Blast)', pc: 'Space', xbox: 'A', phone: 'A', remappable: true },
      { id: 'egg_painter', label: 'Lay Painter Egg (Converts Unhatched Eggs)', pc: 'KeyE', xbox: 'B', phone: 'B', remappable: true },
      { id: 'egg_fighter', label: 'Lay Fighter Egg (Combat Critter)', pc: 'KeyQ', xbox: 'Y', phone: 'Y', remappable: true },
      { id: 'egg_eater', label: 'Lay Wall-Eater Egg (Chews Soft Walls)', pc: 'KeyR', xbox: 'X', phone: 'X', remappable: true },
      { id: 'generator', label: 'Build Energy Generator (Auto-Orbs)', pc: 'Digit1', xbox: 'LB', phone: 'LB', remappable: true },
      { id: 'turret', label: 'Build Defensive Turret (Line-of-Sight)', pc: 'Digit2', xbox: 'LT', phone: 'LT', remappable: true },
      { id: 'wall', label: 'Build Soft Wall Barrier', pc: 'Digit3', xbox: 'RT', phone: 'RT', remappable: true },
      { id: 'mine', label: 'Plant Enemy-Only Proximity Mine', pc: 'ShiftLeft', xbox: 'RB', phone: 'RB', remappable: true }
    ]
  },

  arcade_tetris: {
    title: 'Puyo-Velvet Tetris 2v2 Co-Op',
    actions: [
      { id: 'move_left', label: 'Move Piece Left', pc: 'ArrowLeft', xbox: 'LEFT', phone: 'STICK', remappable: true },
      { id: 'move_right', label: 'Move Piece Right', pc: 'ArrowRight', xbox: 'RIGHT', phone: 'STICK', remappable: true },
      { id: 'soft_drop', label: 'Faster Soft Drop', pc: 'ArrowDown', xbox: 'DOWN', phone: 'STICK', remappable: true },
      { id: 'hard_drop', label: 'Instant Hard Drop', pc: 'ArrowUp', xbox: 'UP', phone: 'UP', remappable: true },
      { id: 'rot_left', label: 'Rotate Left (CCW)', pc: 'KeyZ', xbox: 'A', phone: 'A', remappable: true },
      { id: 'rot_left_alt', label: 'Rotate Left (Alt)', pc: 'KeyA', xbox: 'X', phone: 'X', remappable: true },
      { id: 'rot_right', label: 'Rotate Right (CW)', pc: 'KeyX', xbox: 'B', phone: 'B', remappable: true },
      { id: 'hold_1', label: 'Hold Piece Slot 1', pc: 'KeyC', xbox: 'LB', phone: 'LB', remappable: true },
      { id: 'hold_2', label: 'Hold Piece Slot 2', pc: 'KeyV', xbox: 'RB', phone: 'RB', remappable: true },
      { id: 'undo_drop', label: 'Undo Your Last Drop (20s CD)', pc: 'KeyU', xbox: 'LT', phone: 'LT', remappable: true },
      { id: 'skill_1', label: 'Team Skill 1 (Cleanse / Sparkle)', pc: 'KeyQ', xbox: 'Y', phone: 'Y', remappable: true },
      { id: 'skill_2', label: 'Team Skill 2 (Garbage Surge)', pc: 'KeyE', xbox: 'RT', phone: 'RT', remappable: true }
    ]
  },

  arcade_bejeweled: {
    title: 'Bejeweled 2v2 Blitz (50s)',
    actions: [
      { id: 'cur_up', label: 'Move Cursor Up', pc: 'ArrowUp', xbox: 'UP', phone: 'TAP', remappable: true },
      { id: 'cur_down', label: 'Move Cursor Down', pc: 'ArrowDown', xbox: 'DOWN', phone: 'TAP', remappable: true },
      { id: 'cur_left', label: 'Move Cursor Left', pc: 'ArrowLeft', xbox: 'LEFT', phone: 'TAP', remappable: true },
      { id: 'cur_right', label: 'Move Cursor Right', pc: 'ArrowRight', xbox: 'RIGHT', phone: 'TAP', remappable: true },
      { id: 'swap_select', label: 'Select Gem / Hold + Nudge Swap (or Blitz Down)', pc: 'Space', xbox: 'A', phone: 'SWIPE', remappable: true },
      { id: 'blitz_right', label: 'Blitz Swap Right / Cancel', pc: 'KeyD', xbox: 'B', phone: 'SWIPE', remappable: true },
      { id: 'blitz_left', label: 'Blitz Swap Left', pc: 'KeyA', xbox: 'X', phone: 'SWIPE', remappable: true },
      { id: 'blitz_up', label: 'Blitz Swap Up', pc: 'KeyW', xbox: 'Y', phone: 'SWIPE', remappable: true },
      { id: 'hint', label: 'Show Match Hint', pc: 'KeyH', xbox: 'LB', phone: 'TAP', remappable: true },
      { id: 'shuffle', label: 'Shuffle / Alt Hint', pc: 'KeyS', xbox: 'RB', phone: 'TAP', remappable: true }
    ]
  },

  arcade_vase_smasher: {
    title: 'Kawaii Vasebreaker Endless (Co-Op)',
    actions: [
      { id: 'cur_up', label: 'Move Cursor Up', pc: 'ArrowUp', xbox: 'UP', phone: 'TAP', remappable: true },
      { id: 'cur_down', label: 'Move Cursor Down', pc: 'ArrowDown', xbox: 'DOWN', phone: 'TAP', remappable: true },
      { id: 'cur_left', label: 'Move Cursor Left', pc: 'ArrowLeft', xbox: 'LEFT', phone: 'TAP', remappable: true },
      { id: 'cur_right', label: 'Move Cursor Right', pc: 'ArrowRight', xbox: 'RIGHT', phone: 'TAP', remappable: true },
      { id: 'smash_plant', label: 'Smash Vase / Place Selected Plant', pc: 'Space', xbox: 'A', phone: 'TAP', remappable: true },
      { id: 'cancel_dig', label: 'Cancel Selection / Dig Up Plant', pc: 'KeyX', xbox: 'B', phone: 'TAP', remappable: true },
      { id: 'prev_plant', label: 'Previous Plant Seed', pc: 'KeyQ', xbox: 'LB', phone: 'TAP', remappable: true },
      { id: 'next_plant', label: 'Next Plant Seed', pc: 'KeyE', xbox: 'RB', phone: 'TAP', remappable: true },
      { id: 'collect_sun', label: 'Collect All Sun on Screen (or Hover)', pc: 'KeyF', xbox: 'LT', phone: 'TAP', remappable: true },
      { id: 'collect_sun_alt', label: 'Collect All Sun (Alt)', pc: 'KeyC', xbox: 'RT', phone: 'TAP', remappable: true }
    ]
  },

  velvet_spire: {
    title: 'Velvet Spire (4-Act Slay the Spire 2 Co-Op)',
    actions: [
      { id: 'prev_card', label: 'Select Previous Card', pc: 'ArrowLeft', xbox: 'LB', phone: 'TAP', remappable: true },
      { id: 'next_card', label: 'Select Next Card', pc: 'ArrowRight', xbox: 'RB', phone: 'TAP', remappable: true },
      { id: 'play_card', label: 'Play Selected Card (Fast!)', pc: 'Enter', xbox: 'A', phone: 'TAP', remappable: true },
      { id: 'switch_target', label: 'Cycle Targeted Enemy', pc: 'Tab', xbox: 'X', phone: 'TAP', remappable: true },
      { id: 'end_turn', label: 'End Turn / Ready Up', pc: 'KeyE', xbox: 'Y', phone: 'TAP', remappable: true },
      { id: 'use_potion', label: 'Drink Belt Potion', pc: 'KeyP', xbox: 'LT', phone: 'TAP', remappable: true },
      { id: 'ai_play', label: 'Let Ally AI Play Hand', pc: 'KeyQ', xbox: 'RT', phone: 'TAP', remappable: true },
      { id: 'card_num', label: 'Quick-Play Cards 1–7', pc: 'Digit1–7', xbox: 'D-PAD', phone: 'TAP', remappable: false }
    ]
  },

  arcade_moba: {
    title: 'Velvet Legends 2v2 MOBA',
    actions: [
      { id: 'move_up', label: 'Move Up', pc: 'KeyW', xbox: 'UP', phone: 'STICK', remappable: true },
      { id: 'move_down', label: 'Move Down', pc: 'KeyS', xbox: 'DOWN', phone: 'STICK', remappable: true },
      { id: 'move_left', label: 'Move Left', pc: 'KeyA', xbox: 'LEFT', phone: 'STICK', remappable: true },
      { id: 'move_right', label: 'Move Right', pc: 'KeyD', xbox: 'RIGHT', phone: 'STICK', remappable: true },
      { id: 'basic_atk', label: 'Basic Attack (Hero)', pc: 'Space', xbox: 'A', phone: 'A', remappable: true },
      { id: 'skill_1', label: 'Hero Skill 1 (Drag-Aim on Phone)', pc: 'KeyQ', xbox: 'X', phone: 'X', remappable: true },
      { id: 'skill_2', label: 'Hero Skill 2 (Dash / Control)', pc: 'KeyE', xbox: 'B', phone: 'B', remappable: true },
      { id: 'ultimate', label: 'Hero Ultimate', pc: 'KeyR', xbox: 'Y', phone: 'Y', remappable: true },
      { id: 'flicker', label: 'Battle Spell: Flicker / Blink', pc: 'KeyF', xbox: 'LB', phone: 'LB', remappable: true },
      { id: 'regen', label: 'Battle Spell: Regen / Recall', pc: 'KeyG', xbox: 'RB', phone: 'RB', remappable: true },
      { id: 'atk_minion', label: 'Focus Minions / Jungle', pc: 'KeyZ', xbox: 'LT', phone: 'LT', remappable: true },
      { id: 'atk_tower', label: 'Focus Enemy Tower', pc: 'KeyC', xbox: 'RT', phone: 'RT', remappable: true }
    ]
  },

  arcade_dust2: {
    title: 'Counter-Strike 1.6 · Dust 2 (2v2 3D)',
    actions: [
      { id: 'move_fwd', label: 'Move Forward', pc: 'KeyW', xbox: 'UP', phone: 'STICK', remappable: true },
      { id: 'move_back', label: 'Move Backward', pc: 'KeyS', xbox: 'DOWN', phone: 'STICK', remappable: true },
      { id: 'strafe_l', label: 'Strafe Left', pc: 'KeyA', xbox: 'LEFT', phone: 'STICK', remappable: true },
      { id: 'strafe_r', label: 'Strafe Right', pc: 'KeyD', xbox: 'RIGHT', phone: 'STICK', remappable: true },
      { id: 'fire', label: 'Fire Weapon', pc: 'LMB', xbox: 'RT', phone: 'FIRE', remappable: true },
      { id: 'scope', label: 'Scope / Secondary Aim', pc: 'RMB', xbox: 'LT', phone: 'SCOPE', remappable: true },
      { id: 'jump', label: 'Jump / Bunny-Hop', pc: 'Space', xbox: 'A', phone: 'HOP', remappable: true },
      { id: 'reload', label: 'Reload Weapon', pc: 'KeyR', xbox: 'X', phone: 'RLD', remappable: true },
      { id: 'plant_defuse', label: 'Hold Plant / Defuse C4 Bomb', pc: 'KeyE', xbox: 'B', phone: 'DEFUSE', remappable: true },
      { id: 'swap_gun', label: 'Next Weapon (AK/M4/AWP/Deagle/HE)', pc: 'KeyQ', xbox: 'Y', phone: 'SWAP', remappable: true },
      { id: 'grenade', label: 'Throw HE Grenade', pc: 'Digit4', xbox: 'RB', phone: 'HE', remappable: true },
      { id: 'buy_menu', label: 'Quick Switch / Crouch', pc: 'ShiftLeft', xbox: 'LB', phone: 'TAP', remappable: true }
    ]
  },

  arcade_mario_maker: {
    title: 'Velvet Mario Maker 2P (8 Worlds + Editor)',
    actions: [
      { id: 'move_left', label: 'Run Left', pc: 'ArrowLeft', xbox: 'LEFT', phone: 'STICK', remappable: true },
      { id: 'move_right', label: 'Run Right', pc: 'ArrowRight', xbox: 'RIGHT', phone: 'STICK', remappable: true },
      { id: 'stomp_crouch', label: 'Ground-Pound Stomp (Midair) / Crouch', pc: 'ArrowDown', xbox: 'DOWN', phone: 'STICK', remappable: true },
      { id: 'jump', label: 'Jump / Wall-Jump', pc: 'Space', xbox: 'A', phone: 'A', remappable: true },
      { id: 'run_grab', label: 'Hold Run / Pick Up & Carry Shell / Fireball', pc: 'ShiftLeft', xbox: 'X', phone: 'X', remappable: true },
      { id: 'spin_jump', label: 'Spin Jump / Midair Twirl', pc: 'KeyZ', xbox: 'RB', phone: 'RB', remappable: true },
      { id: 'alt_twirl', label: 'Midair Twirl / Kick Shell', pc: 'KeyE', xbox: 'Y', phone: 'Y', remappable: true },
      { id: 'cancel_back', label: 'Secondary Jump / Drop Shell', pc: 'KeyC', xbox: 'B', phone: 'B', remappable: true }
    ]
  },

  fetzer_kart: {
    title: 'Fetzer Kart 64 · 3D Split-Screen 2v2',
    actions: [
      { id: 'steer_l', label: 'Steer Left', pc: 'ArrowLeft', xbox: 'LEFT', phone: 'STICK', remappable: true },
      { id: 'steer_r', label: 'Steer Right', pc: 'ArrowRight', xbox: 'RIGHT', phone: 'STICK', remappable: true },
      { id: 'gas', label: 'Accelerate / Gas', pc: 'ArrowUp', xbox: 'RT', phone: 'AUTO', remappable: true },
      { id: 'gas_alt', label: 'Accelerate (Face Button)', pc: 'KeyW', xbox: 'A', phone: 'A', remappable: true },
      { id: 'brake', label: 'Brake / Reverse', pc: 'ArrowDown', xbox: 'LT', phone: 'B', remappable: true },
      { id: 'drift_hop', label: 'Hop & Mini-Turbo Drift', pc: 'ShiftLeft', xbox: 'RB', phone: 'B', remappable: true },
      { id: 'use_item', label: 'Fire Item (Shell / Star / Shroom)', pc: 'Space', xbox: 'X', phone: 'X', remappable: true },
      { id: 'nitro', label: 'Draft Boost / Rear View', pc: 'KeyE', xbox: 'LB', phone: 'LB', remappable: true }
    ]
  },

  fetzer_skate: {
    title: 'Tony Hawk Pro Skater 3 · 3D Split-Screen 2v2',
    actions: [
      { id: 'steer_l', label: 'Carve / Spin Left', pc: 'ArrowLeft', xbox: 'LEFT', phone: 'STICK', remappable: true },
      { id: 'steer_r', label: 'Carve / Spin Right', pc: 'ArrowRight', xbox: 'RIGHT', phone: 'STICK', remappable: true },
      { id: 'manual_up', label: 'Manual / Nose Manual (Up-Down / Down-Up)', pc: 'ArrowUp', xbox: 'UP', phone: 'STICK', remappable: true },
      { id: 'manual_dn', label: 'Crouch / Manual Down', pc: 'ArrowDown', xbox: 'DOWN', phone: 'STICK', remappable: true },
      { id: 'ollie', label: 'Hold Crouch Speed → Release to Ollie!', pc: 'Space', xbox: 'A', phone: 'A', remappable: true },
      { id: 'flip', label: 'Flip Trick / Air Special (Down+Left/Right)', pc: 'KeyJ', xbox: 'X', phone: 'X', remappable: true },
      { id: 'grab', label: 'Grab Trick / Air Special (Down+Left/Right)', pc: 'KeyK', xbox: 'B', phone: 'B', remappable: true },
      { id: 'grind', label: 'Grind / Special Grind & Manual (Up-Down / Down-Up)', pc: 'KeyL', xbox: 'Y', phone: 'Y', remappable: true },
      { id: 'revert', label: 'Quarter-Pipe Revert (Keep Combo!)', pc: 'KeyR', xbox: 'RT', phone: 'RT', remappable: true },
      { id: 'spine', label: 'Spine Transfer / Switch Stance', pc: 'KeyQ', xbox: 'LB', phone: 'LB', remappable: true }
    ]
  },

  arcade_mvc2: {
    title: 'Velvet vs. Capcom 2 (2v2 Arena Fighter)',
    actions: [
      { id: 'move_l', label: 'Move Left / Back-Block', pc: 'ArrowLeft', xbox: 'LEFT', phone: 'STICK', remappable: true },
      { id: 'move_r', label: 'Move Right', pc: 'ArrowRight', xbox: 'RIGHT', phone: 'STICK', remappable: true },
      { id: 'jump', label: 'Jump', pc: 'ArrowUp', xbox: 'UP', phone: 'B', remappable: true },
      { id: 'crouch', label: 'Crouch (Quarter-Circle Motions)', pc: 'ArrowDown', xbox: 'DOWN', phone: 'STICK', remappable: true },
      { id: 'punch', label: 'Light/Heavy Punch (QCF+Punch = Hadouken!)', pc: 'KeyJ', xbox: 'A', phone: 'A', remappable: true },
      { id: 'kick', label: 'Kick (QCB+Kick = Tatsumaki!)', pc: 'KeyK', xbox: 'Y', phone: 'Y', remappable: true },
      { id: 'hadouken', label: 'Quick Hadouken / Fireball', pc: 'KeyU', xbox: 'X', phone: 'X', remappable: true },
      { id: 'shoryuken', label: 'Quick Shoryuken Uppercut', pc: 'KeyI', xbox: 'LB', phone: 'LB', remappable: true },
      { id: 'tatsu', label: 'Quick Hurricane Kick', pc: 'KeyO', xbox: 'LT', phone: 'LT', remappable: true },
      { id: 'hyper', label: 'Team Hyper Combo Super!', pc: 'Space', xbox: 'RB', phone: 'RB', remappable: true }
    ]
  },

  arcade_contra: {
    title: 'Contra 2v2 Co-Op (Twin-Stick Run & Gun)',
    actions: [
      { id: 'move_l', label: 'Run Left', pc: 'KeyA', xbox: 'LEFT', phone: 'STICK', remappable: true },
      { id: 'move_r', label: 'Run Right', pc: 'KeyD', xbox: 'RIGHT', phone: 'STICK', remappable: true },
      { id: 'aim_up', label: 'Aim Up / Right Stick 360° Aim', pc: 'KeyW', xbox: 'UP', phone: 'STICK', remappable: true },
      { id: 'duck', label: 'Prone / Drop Platform', pc: 'KeyS', xbox: 'DOWN', phone: 'STICK', remappable: true },
      { id: 'fire', label: 'Rapid Fire Blaster', pc: 'KeyJ', xbox: 'RT', phone: 'X', remappable: true },
      { id: 'jump', label: 'Jump / Somersault', pc: 'Space', xbox: 'LB', phone: 'A', remappable: true },
      { id: 'roll', label: 'Invulnerable Dash Roll', pc: 'ShiftLeft', xbox: 'LT', phone: 'B', remappable: true },
      { id: 'spread', label: 'Spread-Shot Super / Alt Fire', pc: 'KeyK', xbox: 'RB', phone: 'Y', remappable: true }
    ]
  },

  arcade_baby_puzzle: {
    title: 'Kawaii Puzzle Fighter 2v2',
    actions: [
      { id: 'move_l', label: 'Move Gem Pair Left', pc: 'ArrowLeft', xbox: 'LEFT', phone: 'STICK', remappable: true },
      { id: 'move_r', label: 'Move Gem Pair Right', pc: 'ArrowRight', xbox: 'RIGHT', phone: 'STICK', remappable: true },
      { id: 'soft_drop', label: 'Fast Drop', pc: 'ArrowDown', xbox: 'DOWN', phone: 'STICK', remappable: true },
      { id: 'hard_drop', label: 'Instant Slam Drop', pc: 'ArrowUp', xbox: 'UP', phone: 'UP', remappable: true },
      { id: 'rot_l', label: 'Rotate Left (Auto Wall-Kick!)', pc: 'KeyZ', xbox: 'A', phone: 'A', remappable: true },
      { id: 'rot_r', label: 'Rotate Right (Auto Wall-Kick!)', pc: 'KeyX', xbox: 'B', phone: 'B', remappable: true },
      { id: 'super', label: 'Team Crash Super', pc: 'Space', xbox: 'Y', phone: 'Y', remappable: true }
    ]
  },

  arcade_paperio: {
    title: 'Velvet Paper.io 2v2 Territory',
    actions: [
      { id: 'up', label: 'Steer Up', pc: 'KeyW', xbox: 'UP', phone: 'STICK', remappable: true },
      { id: 'down', label: 'Steer Down', pc: 'KeyS', xbox: 'DOWN', phone: 'STICK', remappable: true },
      { id: 'left', label: 'Steer Left', pc: 'KeyA', xbox: 'LEFT', phone: 'STICK', remappable: true },
      { id: 'right', label: 'Steer Right', pc: 'KeyD', xbox: 'RIGHT', phone: 'STICK', remappable: true },
      { id: 'dash', label: 'Turbo Territory Dash', pc: 'Space', xbox: 'A', phone: 'A', remappable: true },
      { id: 'shield', label: 'Tail Guard Pulse', pc: 'ShiftLeft', xbox: 'B', phone: 'B', remappable: true }
    ]
  },

  arcade_tennis: {
    title: 'Velvet Championship Tennis 2v2',
    actions: [
      { id: 'up', label: 'Move Up / Net Rush', pc: 'KeyW', xbox: 'UP', phone: 'STICK', remappable: true },
      { id: 'down', label: 'Move Down / Baseline', pc: 'KeyS', xbox: 'DOWN', phone: 'STICK', remappable: true },
      { id: 'left', label: 'Move Left', pc: 'KeyA', xbox: 'LEFT', phone: 'STICK', remappable: true },
      { id: 'right', label: 'Move Right', pc: 'KeyD', xbox: 'RIGHT', phone: 'STICK', remappable: true },
      { id: 'swing', label: 'Power Forehand / Serve', pc: 'Space', xbox: 'A', phone: 'A', remappable: true },
      { id: 'lob', label: 'Topspin Lob / Slice', pc: 'KeyE', xbox: 'B', phone: 'B', remappable: true },
      { id: 'smash', label: 'Hyper Smash', pc: 'KeyQ', xbox: 'X', phone: 'X', remappable: true }
    ]
  },

  fetzer_ambush: {
    title: 'Infantry Ambush 2v2 (Wall-Bounce Arena)',
    actions: [
      { id: 'up', label: 'Move Up', pc: 'KeyW', xbox: 'UP', phone: 'STICK', remappable: true },
      { id: 'down', label: 'Move Down', pc: 'KeyS', xbox: 'DOWN', phone: 'STICK', remappable: true },
      { id: 'left', label: 'Move Left', pc: 'KeyA', xbox: 'LEFT', phone: 'STICK', remappable: true },
      { id: 'right', label: 'Move Right', pc: 'KeyD', xbox: 'RIGHT', phone: 'STICK', remappable: true },
      { id: 'plasma', label: 'Fire Bouncing Plasma Ball', pc: 'Space', xbox: 'A', phone: 'A', remappable: true },
      { id: 'rocket', label: 'Fire Guided Rocket', pc: 'KeyE', xbox: 'X', phone: 'X', remappable: true },
      { id: 'jetpack', label: 'Jetpack Speed Boost', pc: 'ShiftLeft', xbox: 'Y', phone: 'Y', remappable: true },
      { id: 'wall_kick', label: 'Wall-Bounce Impulse', pc: 'KeyQ', xbox: 'B', phone: 'B', remappable: true }
    ]
  },

  fetzer_hangtime: {
    title: 'Speedball 2 Velvet Arena 2v2',
    actions: [
      { id: 'up', label: 'Skate Up', pc: 'KeyW', xbox: 'UP', phone: 'STICK', remappable: true },
      { id: 'down', label: 'Skate Down', pc: 'KeyS', xbox: 'DOWN', phone: 'STICK', remappable: true },
      { id: 'left', label: 'Skate Left', pc: 'KeyA', xbox: 'LEFT', phone: 'STICK', remappable: true },
      { id: 'right', label: 'Skate Right', pc: 'KeyD', xbox: 'RIGHT', phone: 'STICK', remappable: true },
      { id: 'shoot', label: 'Power Shot on Goal', pc: 'Space', xbox: 'A', phone: 'A', remappable: true },
      { id: 'tackle', label: 'Brawl Tackle / Steal Ball', pc: 'KeyE', xbox: 'X', phone: 'X', remappable: true },
      { id: 'pass', label: 'Pass to Partner', pc: 'KeyQ', xbox: 'Y', phone: 'Y', remappable: true },
      { id: 'hyper', label: 'Hyper Speed Sprint', pc: 'ShiftLeft', xbox: 'B', phone: 'B', remappable: true }
    ]
  },

  fetzer_vampire: {
    title: 'Velvet Survivors 2v2',
    actions: [
      { id: 'up', label: 'Move Up', pc: 'KeyW', xbox: 'UP', phone: 'STICK', remappable: true },
      { id: 'down', label: 'Move Down', pc: 'KeyS', xbox: 'DOWN', phone: 'STICK', remappable: true },
      { id: 'left', label: 'Move Left', pc: 'KeyA', xbox: 'LEFT', phone: 'STICK', remappable: true },
      { id: 'right', label: 'Move Right', pc: 'KeyD', xbox: 'RIGHT', phone: 'STICK', remappable: true },
      { id: 'nova', label: 'Starlight Nova Burst', pc: 'Space', xbox: 'A', phone: 'A', remappable: true },
      { id: 'dash', label: 'Phantom Dodge Dash', pc: 'ShiftLeft', xbox: 'X', phone: 'X', remappable: true },
      { id: 'heal', label: 'Partner Heart Pulse', pc: 'KeyE', xbox: 'Y', phone: 'Y', remappable: true }
    ]
  },

  fetzer_memes: {
    title: 'Avoiding Memes & Social Media 2v2',
    actions: [
      { id: 'up', label: 'Dodge Up', pc: 'KeyW', xbox: 'UP', phone: 'STICK', remappable: true },
      { id: 'down', label: 'Dodge Down', pc: 'KeyS', xbox: 'DOWN', phone: 'STICK', remappable: true },
      { id: 'left', label: 'Dodge Left', pc: 'KeyA', xbox: 'LEFT', phone: 'STICK', remappable: true },
      { id: 'right', label: 'Dodge Right', pc: 'KeyD', xbox: 'RIGHT', phone: 'STICK', remappable: true },
      { id: 'mute_blast', label: 'Mute-All Shockwave', pc: 'Space', xbox: 'A', phone: 'A', remappable: true },
      { id: 'airplane', label: 'Airplane-Mode Shield', pc: 'ShiftLeft', xbox: 'B', phone: 'B', remappable: true }
    ]
  },

  arcade_jumprun: {
    title: 'Starlight Rooftop Jump-n-Run Co-Op',
    actions: [
      { id: 'left', label: 'Run Left', pc: 'ArrowLeft', xbox: 'LEFT', phone: 'STICK', remappable: true },
      { id: 'right', label: 'Run Right', pc: 'ArrowRight', xbox: 'RIGHT', phone: 'STICK', remappable: true },
      { id: 'jump', label: 'Jump / Double-Jump', pc: 'Space', xbox: 'A', phone: 'A', remappable: true },
      { id: 'dash', label: 'Heart Air-Dash', pc: 'ShiftLeft', xbox: 'X', phone: 'X', remappable: true },
      { id: 'pull', label: 'Co-Op Partner Rescue Pull', pc: 'KeyE', xbox: 'Y', phone: 'Y', remappable: true }
    ]
  },

  arcade_merienda_kitchen: {
    title: 'Iloilo Merienda Kitchen Co-Op',
    actions: [
      { id: 'up', label: 'Move Up', pc: 'KeyW', xbox: 'UP', phone: 'STICK', remappable: true },
      { id: 'down', label: 'Move Down', pc: 'KeyS', xbox: 'DOWN', phone: 'STICK', remappable: true },
      { id: 'left', label: 'Move Left', pc: 'KeyA', xbox: 'LEFT', phone: 'STICK', remappable: true },
      { id: 'right', label: 'Move Right', pc: 'KeyD', xbox: 'RIGHT', phone: 'STICK', remappable: true },
      { id: 'cook', label: 'Cook / Serve Dish', pc: 'Space', xbox: 'A', phone: 'A', remappable: true },
      { id: 'toss', label: 'Toss Ingredient to Partner', pc: 'KeyE', xbox: 'X', phone: 'X', remappable: true }
    ]
  },

  arcade_heartbeat_harmony: {
    title: 'Heartbeat Harmony Co-Op Rhythm',
    actions: [
      { id: 'lane_1', label: 'Hit Beat Lane 1', pc: 'KeyA', xbox: 'LEFT', phone: 'TAP', remappable: true },
      { id: 'lane_2', label: 'Hit Beat Lane 2', pc: 'KeyS', xbox: 'DOWN', phone: 'TAP', remappable: true },
      { id: 'lane_3', label: 'Hit Beat Lane 3', pc: 'KeyD', xbox: 'UP', phone: 'TAP', remappable: true },
      { id: 'lane_4', label: 'Hit Beat Lane 4', pc: 'KeyF', xbox: 'RIGHT', phone: 'TAP', remappable: true },
      { id: 'duet_pulse', label: 'Sync Heartbeat Pulse', pc: 'Space', xbox: 'A', phone: 'A', remappable: true }
    ]
  },

  arcade_wordle: {
    title: 'Velvet Wordle 2v2 Co-Op',
    actions: [
      { id: 'submit', label: 'Submit Word Guess', pc: 'Enter', xbox: 'A', phone: 'TAP', remappable: true },
      { id: 'backspace', label: 'Delete Letter', pc: 'Backspace', xbox: 'X', phone: 'TAP', remappable: true },
      { id: 'hint', label: 'Reveal Hint Letter', pc: 'Tab', xbox: 'Y', phone: 'TAP', remappable: true }
    ]
  },

  arcade_magic_2v2: {
    title: 'Velvet Gathering 2v2 (Magic: Two-Headed Giant)',
    actions: [
      { id: 'play_card', label: 'Play Land / Cast Spell / Toggle Attacker', pc: 'Digit1', xbox: 'A', phone: 'TAP', remappable: true },
      { id: 'next_phase', label: 'Next Phase / Confirm Combat / End Turn', pc: 'Space', xbox: 'Y', phone: 'TAP', remappable: true },
      { id: 'attack_all', label: 'Attack With All / Auto-Assign Blockers', pc: 'KeyA', xbox: 'X', phone: 'TAP', remappable: true },
      { id: 'cancel', label: 'Cancel Spell Target / Block Selection', pc: 'Escape', xbox: 'B', phone: 'TAP', remappable: true },
      { id: 'cycle_hand', label: 'Browse Hand Cards', pc: 'Tab', xbox: 'RB', phone: 'TAP', remappable: true }
    ]
  },

  arcade_wow_3d: {
    title: 'Velvet Azeroth 3D · 5-Player Cross-Faction WoW Dungeons',
    actions: [
      { id: 'move_up', label: 'Move Forward', pc: 'KeyW', xbox: 'L-STICK', phone: 'STICK', remappable: true },
      { id: 'move_down', label: 'Move Back', pc: 'KeyS', xbox: 'L-STICK', phone: 'STICK', remappable: true },
      { id: 'move_left', label: 'Strafe Left', pc: 'KeyA', xbox: 'L-STICK', phone: 'STICK', remappable: true },
      { id: 'move_right', label: 'Strafe Right', pc: 'KeyD', xbox: 'L-STICK', phone: 'STICK', remappable: true },
      { id: 'skill_1', label: 'Class Spell 1 (Core Strike / Bolt)', pc: 'Digit1', xbox: 'X', phone: 'SKILL1', remappable: true },
      { id: 'skill_2', label: 'Class Spell 2 (Taunt / Heal / Crit)', pc: 'Digit2', xbox: 'Y', phone: 'SKILL2', remappable: true },
      { id: 'skill_3', label: 'Class Spell 3 (AoE / Party Heal)', pc: 'Digit3', xbox: 'B', phone: 'SKILL3', remappable: true },
      { id: 'skill_4', label: 'Class Spell 4 (Ultimate / Shield / Lust)', pc: 'Digit4', xbox: 'RB', phone: 'ULT', remappable: true },
      { id: 'dodge', label: 'Dodge Roll (Evade Red 3D Boss AoE!)', pc: 'Space', xbox: 'A', phone: 'DASH', remappable: true },
      { id: 'cam_left', label: 'Rotate Camera Left', pc: 'KeyQ', xbox: 'R-STICK', phone: 'SWIPE', remappable: true },
      { id: 'cam_right', label: 'Rotate Camera Right', pc: 'KeyE', xbox: 'R-STICK', phone: 'SWIPE', remappable: true }
    ]
  },

  arcade_fifa_3d: {
    title: 'Velvet FIFA 3D · 11v11 Champions & Trainer',
    actions: [
      { id: 'move_up', label: 'Run North / Upfield', pc: 'KeyW', xbox: 'L-STICK', phone: 'STICK', remappable: true },
      { id: 'move_down', label: 'Run South / Track Back', pc: 'KeyS', xbox: 'L-STICK', phone: 'STICK', remappable: true },
      { id: 'move_left', label: 'Run Left', pc: 'KeyA', xbox: 'L-STICK', phone: 'STICK', remappable: true },
      { id: 'move_right', label: 'Run Right', pc: 'KeyD', xbox: 'L-STICK', phone: 'STICK', remappable: true },
      { id: 'shoot', label: 'Shoot (Hold Power) / Tackle', pc: 'Space', xbox: 'B', phone: 'SHOOT', remappable: true },
      { id: 'pass', label: 'Ground Pass / Switch Player', pc: 'KeyJ', xbox: 'A', phone: 'PASS', remappable: true },
      { id: 'lob', label: 'Through-Ball / Lofted Cross', pc: 'KeyK', xbox: 'Y', phone: 'LOB', remappable: true },
      { id: 'sprint', label: 'Sprint Burst', pc: 'ShiftLeft', xbox: 'RT', phone: 'AUTO', remappable: true },
      { id: 'subs', label: 'Open Trainer Substitutions', pc: 'Tab', xbox: 'LB', phone: 'TAP', remappable: true },
      { id: 'camera', label: 'Cycle 3D Camera (TV/Pro/Coach)', pc: 'KeyC', xbox: 'RB', phone: 'TAP', remappable: true },
      { id: 'shout_1', label: 'Trainer Call: Demand More!', pc: 'Digit1', xbox: 'UP', phone: 'TAP', remappable: true },
      { id: 'shout_2', label: 'Trainer Call: Shoot On Sight!', pc: 'Digit2', xbox: 'RIGHT', phone: 'TAP', remappable: true }
    ]
  },

  arcade_gt_3d: {
    title: 'Velvet Gran Turismo 3D · 3-Race GT3 Championship',
    actions: [
      { id: 'accelerate', label: 'Accelerate (Throttle)', pc: 'KeyW', xbox: 'RT', phone: 'AUTO', remappable: true },
      { id: 'brake', label: 'Brake / Trail-Brake Corner', pc: 'KeyS', xbox: 'LT', phone: 'BRAKE', remappable: true },
      { id: 'steer_left', label: 'Steer Left', pc: 'KeyA', xbox: 'L-STICK', phone: 'STICK', remappable: true },
      { id: 'steer_right', label: 'Steer Right', pc: 'KeyD', xbox: 'L-STICK', phone: 'STICK', remappable: true },
      { id: 'boost', label: 'GT Overboost / Slipstream Surge', pc: 'Space', xbox: 'X', phone: 'BOOST', remappable: true },
      { id: 'team_order', label: 'Radio Team Order (Push / Tow)', pc: 'KeyT', xbox: 'Y', phone: 'TAP', remappable: true },
      { id: 'camera', label: 'Cycle 3D Camera (Chase/Hood/Cockpit)', pc: 'KeyC', xbox: 'RB', phone: 'TAP', remappable: true }
    ]
  },

  arcade_f1_3d: {
    title: 'Velvet Formula 1 3D · 3-Race Constructors Grand Prix',
    actions: [
      { id: 'accelerate', label: 'Accelerate (Full Throttle)', pc: 'KeyW', xbox: 'RT', phone: 'AUTO', remappable: true },
      { id: 'brake', label: 'Carbon Brakes + ERS Regen', pc: 'KeyS', xbox: 'LT', phone: 'BRAKE', remappable: true },
      { id: 'steer_left', label: 'Steer Left', pc: 'KeyA', xbox: 'L-STICK', phone: 'STICK', remappable: true },
      { id: 'steer_right', label: 'Steer Right', pc: 'KeyD', xbox: 'L-STICK', phone: 'STICK', remappable: true },
      { id: 'ers', label: 'ERS Hybrid Battery Boost', pc: 'Space', xbox: 'X', phone: 'BOOST', remappable: true },
      { id: 'drs', label: 'Open Animated DRS Rear Wing', pc: 'KeyE', xbox: 'Y', phone: 'BOOST', remappable: true },
      { id: 'pit', label: 'Box! 2.2s Express Tire Pit Stop', pc: 'KeyP', xbox: 'LB', phone: 'TAP', remappable: true },
      { id: 'team_order', label: 'Team Radio (Push / Defend Tow)', pc: 'KeyT', xbox: 'UP', phone: 'TAP', remappable: true },
      { id: 'camera', label: 'Cycle 3D Camera (Chase/T-Cam/Cockpit)', pc: 'KeyC', xbox: 'RB', phone: 'TAP', remappable: true }
    ]
  },

  arcade_hearthstone_2v2: {
    title: 'Velvet Hearthstone 2v2 (29 Classes · Shared HP)',
    actions: [
      { id: 'play_card', label: 'Play Selected Card / Attack Target', pc: 'Digit1', xbox: 'A', phone: 'TAP', remappable: true },
      { id: 'auto_attack', label: 'Auto-Attack All Ready Minions', pc: 'KeyA', xbox: 'RT', phone: 'TAP', remappable: true },
      { id: 'hero_power', label: 'Cast 2-Mana Class Hero Power', pc: 'KeyH', xbox: 'Y', phone: 'TAP', remappable: true },
      { id: 'advise_ally_hp', label: 'Advise AI Ally to Use Hero Power', pc: 'KeyG', xbox: 'LT', phone: 'TAP', remappable: true },
      { id: 'end_turn', label: 'End Turn (Pass to Partner / Enemy)', pc: 'KeyE', xbox: 'X', phone: 'TAP', remappable: true },
      { id: 'cancel', label: 'Cancel Aim / Target Selection', pc: 'Escape', xbox: 'B', phone: 'TAP', remappable: true },
      { id: 'cycle_next', label: 'Cycle Cards / Minions / Targets', pc: 'Tab', xbox: 'RB', phone: 'TAP', remappable: true }
    ]
  },

  arcade_ilonggo_lingo: {
    title: 'Velvet Lingo · Hiligaynon / Ilonggo Quest',
    actions: [
      { id: 'opt_1', label: 'Pick Answer 1 (Instant Submit!)', pc: 'Digit1', xbox: 'A', phone: 'TAP', remappable: true },
      { id: 'opt_2', label: 'Pick Answer 2', pc: 'Digit2', xbox: 'B', phone: 'TAP', remappable: true },
      { id: 'opt_3', label: 'Pick Answer 3', pc: 'Digit3', xbox: 'X', phone: 'TAP', remappable: true },
      { id: 'opt_4', label: 'Pick Answer 4', pc: 'Digit4', xbox: 'Y', phone: 'TAP', remappable: true },
      { id: 'replay_audio', label: 'Replay Native Pronunciation', pc: 'Space', xbox: 'LB', phone: 'TAP', remappable: true }
    ]
  },

  karaoke: {
    title: 'Spotlight Duet Karaoke & Stage Minigames',
    actions: [
      { id: 'note_1', label: 'Hit Cue / Lane 1', pc: 'KeyA', xbox: 'X', phone: 'TAP', remappable: true },
      { id: 'note_2', label: 'Hit Cue / Lane 2', pc: 'KeyS', xbox: 'A', phone: 'TAP', remappable: true },
      { id: 'note_3', label: 'Hit Cue / Lane 3', pc: 'KeyD', xbox: 'B', phone: 'TAP', remappable: true },
      { id: 'note_4', label: 'Hit Cue / Lane 4', pc: 'KeyF', xbox: 'Y', phone: 'TAP', remappable: true },
      { id: 'boost', label: 'Duet Encore Boost', pc: 'Space', xbox: 'RB', phone: 'TAP', remappable: true }
    ]
  }
};

const DEFAULT_FALLBACK_SCHEME = {
  title: 'Velvet & Spotlight Game Controls',
  actions: [
    { id: 'move_up', label: 'Up / Navigate Up', pc: 'ArrowUp', xbox: 'UP', phone: 'STICK', remappable: true },
    { id: 'move_down', label: 'Down / Navigate Down', pc: 'ArrowDown', xbox: 'DOWN', phone: 'STICK', remappable: true },
    { id: 'move_left', label: 'Left / Navigate Left', pc: 'ArrowLeft', xbox: 'LEFT', phone: 'STICK', remappable: true },
    { id: 'move_right', label: 'Right / Navigate Right', pc: 'ArrowRight', xbox: 'RIGHT', phone: 'STICK', remappable: true },
    { id: 'primary', label: 'Primary Action / Confirm', pc: 'Space', xbox: 'A', phone: 'A', remappable: true },
    { id: 'secondary', label: 'Secondary Action / Cancel', pc: 'KeyE', xbox: 'B', phone: 'B', remappable: true },
    { id: 'special_1', label: 'Special Action 1', pc: 'KeyQ', xbox: 'X', phone: 'X', remappable: true },
    { id: 'special_2', label: 'Special Action 2', pc: 'KeyR', xbox: 'Y', phone: 'Y', remappable: true },
    { id: 'bump_l', label: 'Previous / Left Bumper', pc: 'KeyZ', xbox: 'LB', phone: 'LB', remappable: true },
    { id: 'bump_r', label: 'Next / Right Bumper', pc: 'KeyC', xbox: 'RB', phone: 'RB', remappable: true }
  ]
};

// =========================================================================
// PERSISTED STATE & HELPERS
// =========================================================================
let storeCache = null;
let activeGameId = '';
let pcRemapInstalled = false;
const listeners = new Set();

function loadStore() {
  if (storeCache) return storeCache;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        storeCache = {
          games: parsed.games && typeof parsed.games === 'object' ? parsed.games : {},
          touchPrefs: { ...DEFAULT_TOUCH_PREFS, ...(parsed.touchPrefs || {}) }
        };
        return storeCache;
      }
    }
  } catch {}
  storeCache = { games: {}, touchPrefs: { ...DEFAULT_TOUCH_PREFS } };
  return storeCache;
}

function saveStore() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(loadStore()));
  } catch {}
  listeners.forEach((fn) => {
    try { fn(activeGameId); } catch {}
  });
}

export function onControlBindingsChanged(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function detectActiveControlDevice() {
  const dev = getDeviceProfile?.();
  if (dev?.id === 'xbox' || document.body.classList.contains('device-xbox')) return 'xbox';
  try {
    const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : [];
    if (pads.length > 0 && dev?.id !== 'phone') return 'xbox';
  } catch {}
  if (dev?.id === 'phone' || dev?.id === 'tablet' || dev?.hasTouch) return 'phone';
  return 'pc';
}

export function getControlSchemeForGame(gameId = '', fallbackTitle = '') {
  const key = String(gameId || '').trim();
  const base = GAME_CONTROL_SCHEMES[key] || DEFAULT_FALLBACK_SCHEME;
  return {
    gameId: key || 'default_game',
    title: fallbackTitle || base.title,
    actions: base.actions
  };
}

export function getBindingForAction(gameId, actionId, device = 'pc') {
  const scheme = getControlSchemeForGame(gameId);
  const act = scheme.actions.find((a) => a.id === actionId);
  if (!act) return '';
  const st = loadStore();
  const custom = st.games?.[scheme.gameId]?.[device]?.[actionId];
  return custom || act[device] || '';
}

export function setBindingForAction(gameId, actionId, device, newToken) {
  const scheme = getControlSchemeForGame(gameId);
  const act = scheme.actions.find((a) => a.id === actionId);
  if (!act || !act.remappable || !newToken) return false;

  const st = loadStore();
  if (!st.games[scheme.gameId]) st.games[scheme.gameId] = {};
  if (!st.games[scheme.gameId][device]) st.games[scheme.gameId][device] = {};
  const map = st.games[scheme.gameId][device];

  const prevToken = getBindingForAction(scheme.gameId, actionId, device);
  // If another action in the same game already uses `newToken`, cleanly swap them so nothing is lost!
  for (const other of scheme.actions) {
    if (other.id === actionId || !other.remappable) continue;
    const otherCur = map[other.id] || other[device];
    if (otherCur === newToken) {
      if (prevToken === other[device]) delete map[other.id];
      else map[other.id] = prevToken;
    }
  }

  if (newToken === act[device]) delete map[actionId];
  else map[actionId] = newToken;

  saveStore();
  return true;
}

export function resetBindingsForGame(gameId, device = null) {
  const scheme = getControlSchemeForGame(gameId);
  const st = loadStore();
  if (!st.games[scheme.gameId]) return;
  if (device) {
    delete st.games[scheme.gameId][device];
  } else {
    delete st.games[scheme.gameId];
  }
  saveStore();
}

export function getTouchPrefs() {
  return { ...loadStore().touchPrefs };
}

export function updateTouchPrefs(patch = {}) {
  const st = loadStore();
  st.touchPrefs = { ...st.touchPrefs, ...patch };
  saveStore();
  return { ...st.touchPrefs };
}

export function formatBindingToken(token, device = 'pc') {
  const raw = String(token || '').trim();
  if (!raw) return '—';
  if (device === 'xbox') {
    const xboxMap = {
      A: '🟢 A',
      B: '🔴 B',
      X: '🔵 X',
      Y: '🟡 Y',
      LB: 'LB',
      RB: 'RB',
      LT: 'LT',
      RT: 'RT',
      UP: 'D-Pad ↑',
      DOWN: 'D-Pad ↓',
      LEFT: 'D-Pad ←',
      RIGHT: 'D-Pad →',
      START: '≡ Start',
      VIEW: '⧉ View',
      LS: 'L-Stick',
      RS: 'R-Stick',
      STICK: 'Left Stick',
      'D-PAD': 'D-Pad'
    };
    return xboxMap[raw] || raw;
  }
  if (device === 'phone') {
    const phoneMap = {
      STICK: '🕹️ Stick',
      TAP: '👆 Tap',
      SWIPE: '👆 Swipe',
      AUTO: '⚡ Auto',
      MENU: '≡ Menu',
      A: 'Btn A (Main)',
      B: 'Btn B',
      X: 'Btn X',
      Y: 'Btn Y',
      LB: 'Spell 1 (LB)',
      RB: 'Spell 2 (RB)',
      LT: 'Spell 3 (LT)',
      RT: 'Spell 4 (RT)',
      UP: 'Drop Btn'
    };
    return phoneMap[raw] || raw;
  }
  // PC keyboard/mouse pretty labels
  if (raw.startsWith('Key')) return raw.slice(3);
  if (raw.startsWith('Digit')) return raw.slice(5);
  const pcMap = {
    Space: 'Space',
    Escape: 'Esc',
    Backspace: 'Backsp',
    Enter: 'Enter',
    Tab: 'Tab',
    ShiftLeft: 'L-Shift',
    ShiftRight: 'R-Shift',
    ControlLeft: 'L-Ctrl',
    ControlRight: 'R-Ctrl',
    AltLeft: 'L-Alt',
    ArrowUp: '↑ Up',
    ArrowDown: '↓ Down',
    ArrowLeft: '← Left',
    ArrowRight: '→ Right'
  };
  return pcMap[raw] || raw;
}

// Convert a keyboard `code` token like 'KeyX', 'Space', 'ArrowUp' to the canonical `e.key`
function tokenToKeyString(tok) {
  if (!tok) return '';
  if (tok.startsWith('Key')) return tok.slice(3).toLowerCase();
  if (tok.startsWith('Digit')) return tok.slice(5);
  if (tok === 'Space') return ' ';
  if (tok === 'ShiftLeft' || tok === 'ShiftRight') return 'Shift';
  if (tok === 'ControlLeft' || tok === 'ControlRight') return 'Control';
  if (tok === 'AltLeft' || tok === 'AltRight') return 'Alt';
  return tok;
}

// =========================================================================
// LIVE RUNTIME INPUT TRANSLATION (PC KEYBOARD + XBOX GAMEPAD + PHONE TOUCH!)
// =========================================================================
export function setActiveControlGame(gameId = '') {
  activeGameId = String(gameId || '');
  ensurePcRemapListener();
}

export function getActiveControlGame() {
  return activeGameId;
}

// Returns physical Xbox button -> logical game button translation map for active game!
// Example: if player remapped `bomb` (default 'A') to 'X', pressing physical 'X' returns 'A' to the game!
export function getXboxRemapTable(gameId = activeGameId) {
  const scheme = getControlSchemeForGame(gameId);
  const st = loadStore();
  const custom = st.games?.[scheme.gameId]?.xbox;
  if (!custom || Object.keys(custom).length === 0) return null;

  const physToLogical = {};
  const reassignedDefaults = new Set();
  for (const act of scheme.actions) {
    if (!act.remappable || !act.xbox) continue;
    const bound = custom[act.id];
    if (bound && bound !== act.xbox) {
      physToLogical[bound] = act.xbox;
      reassignedDefaults.add(act.xbox);
    }
  }
  return { physToLogical, reassignedDefaults };
}

export function remapXboxButtonForActiveGame(rawBtn, gameId = activeGameId) {
  if (!rawBtn || rawBtn === 'PAUSE' || rawBtn === 'START' || rawBtn === 'VIEW') return rawBtn;
  const tbl = getXboxRemapTable(gameId);
  if (!tbl) return rawBtn;
  if (tbl.physToLogical[rawBtn]) return tbl.physToLogical[rawBtn];
  // If rawBtn's original action was moved elsewhere and nothing else was bound to rawBtn, suppress old trigger
  if (tbl.reassignedDefaults.has(rawBtn)) return null;
  return rawBtn;
}

// Remap continuous held button object from gamepad.getLivePad()!
export function remapLivePadState(padState, gameId = activeGameId) {
  if (!padState || !padState.connected) return padState;
  const tbl = getXboxRemapTable(gameId);
  if (!tbl) return padState;
  const out = { ...padState };
  const btnKeys = ['a', 'b', 'x', 'y', 'lb', 'rb', 'lt', 'rt'];
  const src = {};
  btnKeys.forEach((k) => { src[k] = Boolean(padState[k]); });
  btnKeys.forEach((k) => {
    const upper = k.toUpperCase();
    if (tbl.reassignedDefaults.has(upper)) out[k] = false;
  });
  Object.entries(tbl.physToLogical).forEach(([phys, logical]) => {
    const pk = phys.toLowerCase();
    const lk = logical.toLowerCase();
    if (pk in src && lk in out && src[pk]) {
      out[lk] = true;
      if (lk === 'lt') out.ltVal = Math.max(out.ltVal || 0, 1);
      if (lk === 'rt') out.rtVal = Math.max(out.rtVal || 0, 1);
    }
  });
  return out;
}

// Returns custom Phone Touch button remaps for mobileTouchHud!
export function getRemappedPhonePreset(gameId, basePreset) {
  if (!basePreset) return basePreset;
  const scheme = getControlSchemeForGame(gameId);
  const st = loadStore();
  const custom = st.games?.[scheme.gameId]?.phone;
  if (!custom || Object.keys(custom).length === 0) return basePreset;

  const swapBtn = (spec) => {
    if (!spec || !spec.btn) return spec;
    const matchedAct = scheme.actions.find((a) => a.phone === spec.btn || a.xbox === spec.btn);
    if (!matchedAct) return spec;
    const bound = custom[matchedAct.id];
    if (!bound || bound === spec.btn) return spec;
    return { ...spec, btn: bound };
  };
  return {
    ...basePreset,
    basic: swapBtn(basePreset.basic),
    skills: (basePreset.skills || []).map(swapBtn),
    spells: (basePreset.spells || []).map(swapBtn)
  };
}

// Universal PC Keyboard capture-phase remapper: translates physical user-remapped keys to the game's native key!
function getPcRemapTable(gameId = activeGameId) {
  const scheme = getControlSchemeForGame(gameId);
  const st = loadStore();
  const custom = st.games?.[scheme.gameId]?.pc;
  if (!custom || Object.keys(custom).length === 0) return null;

  const physToDefault = {};
  const movedDefaults = new Set();
  for (const act of scheme.actions) {
    if (!act.remappable || !act.pc) continue;
    const bound = custom[act.id];
    if (bound && bound !== act.pc) {
      physToDefault[bound] = act.pc;
      movedDefaults.add(act.pc);
    }
  }
  return { physToDefault, movedDefaults };
}

function normalizeKeyboardEventToken(e) {
  // Handle QWERTZ / QWERTY cleanly for Y & Z so German 'Y' maps to KeyY when typed as 'y'
  const k = String(e.key || '').toLowerCase();
  if (k === 'y') return 'KeyY';
  if (k === 'z') return 'KeyZ';
  if (e.code) return e.code;
  if (k.length === 1 && k >= 'a' && k <= 'z') return `Key${k.toUpperCase()}`;
  if (k.length === 1 && k >= '0' && k <= '9') return `Digit${k}`;
  return e.key || '';
}

export function eventToBindablePcToken(e) {
  const tok = normalizeKeyboardEventToken(e);
  if (!tok || tok === 'Escape' || tok === 'F10' || tok === 'Unidentified') return null;
  return tok;
}

function ensurePcRemapListener() {
  if (pcRemapInstalled) return;
  pcRemapInstalled = true;

  const handler = (e) => {
    if (e._velvetRemapped || !activeGameId) return;
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    // Never remap while Start Menu or Control Remap capture is open!
    if (document.getElementById('xbox-start-menu')?.getAttribute('data-open') === '1') return;

    const tbl = getPcRemapTable(activeGameId);
    if (!tbl) return;

    const physTok = normalizeKeyboardEventToken(e);
    const targetDefault = tbl.physToDefault[physTok];
    if (targetDefault) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const synth = new KeyboardEvent(e.type, {
        key: tokenToKeyString(targetDefault),
        code: targetDefault,
        shiftKey: e.shiftKey,
        ctrlKey: e.ctrlKey,
        altKey: e.altKey,
        metaKey: e.metaKey,
        repeat: e.repeat,
        bubbles: true,
        cancelable: true
      });
      try {
        Object.defineProperty(synth, '_velvetRemapped', { value: true });
      } catch {
        synth._velvetRemapped = true;
      }
      window.dispatchEvent(synth);
      return;
    }

    if (tbl.movedDefaults.has(physTok)) {
      // Unbound old default key — prevent ghost activation!
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  };

  window.addEventListener('keydown', handler, true);
  window.addEventListener('keyup', handler, true);
}

// Available Phone Touch button slots for cycling / remapping on touchscreens
export const PHONE_TOUCH_SLOTS = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT'];
export const XBOX_REMAP_BUTTONS = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'UP', 'DOWN', 'LEFT', 'RIGHT'];
