// Velvet & Spotlight — 📱 Petite One-Hand Ergonomics & 🕊️ Per-Device Grace/Comfort Filter
// Stored locally per device so one partner can play in 🕊️ Grace & Wholesome + 📱 Petite One-Hand Mode
// on her phone while the other partner keeps their own full settings in the exact same shared world!

const STORAGE_KEY = 'velvet_comfort_profile_v1';

export const GRACE_FILTER_MODES = [
  {
    id: 'grace',
    icon: '🕊️',
    label: 'Grace & Wholesome',
    short: 'Grace Mode',
    desc: 'Faith-friendly & tender: hides explicit kink/adult cards on THIS device and highlights Gospel Choir, OPM Karaoke, Nurse Care, Harana & Cozy Co-Op!'
  },
  {
    id: 'romantic',
    icon: '🌹',
    label: 'Romantic & Tasteful',
    short: 'Romantic',
    desc: 'Warm romance, playful dates, Everyday Micro-Dynamics & studio drama — softens explicit kink playgrounds on THIS device.'
  },
  {
    id: 'full',
    icon: '✨',
    label: 'Full Unfiltered',
    short: 'Full Studio',
    desc: 'Shows every Velvet & Spotlight activity including adult kink playgrounds & full nightlife themes.'
  }
];

function defaultProfile() {
  return {
    petiteOneHand: false,
    graceFilter: 'full'
  };
}

export function getComfortProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultProfile();
    const parsed = JSON.parse(raw);
    const validModes = new Set(['grace', 'romantic', 'full']);
    return {
      petiteOneHand: Boolean(parsed.petiteOneHand),
      graceFilter: validModes.has(parsed.graceFilter) ? parsed.graceFilter : 'full'
    };
  } catch {
    return defaultProfile();
  }
}

export function updateComfortProfile(patch = {}) {
  const cur = getComfortProfile();
  const next = {
    petiteOneHand: patch.petiteOneHand !== undefined ? Boolean(patch.petiteOneHand) : cur.petiteOneHand,
    graceFilter: ['grace', 'romantic', 'full'].includes(patch.graceFilter) ? patch.graceFilter : cur.graceFilter
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {}
  applyComfortProfileToDom(next);
  return next;
}

export function isGraceWholesomeMode() {
  return getComfortProfile().graceFilter === 'grace';
}

export function isPetiteOneHandMode() {
  return getComfortProfile().petiteOneHand;
}

export function applyComfortProfileToDom(profile = getComfortProfile()) {
  if (typeof document === 'undefined' || !document.body) return profile;
  const body = document.body;
  body.classList.toggle('petite-onehand', Boolean(profile.petiteOneHand));
  body.classList.remove('grace-filter-grace', 'grace-filter-romantic', 'grace-filter-full');
  body.classList.add(`grace-filter-${profile.graceFilter || 'full'}`);
  return profile;
}
