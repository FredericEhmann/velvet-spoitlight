// Velvet & Spotlight — Per-Device Automatic Layout & Control Optimizer
// Each player's device (📱 Phone, 📲 Tablet, 🖥️ PC, 📺 Xbox / TV) optimizes independently —
// even during Cross-World Network Co-Op or Xbox-style 2P Local/Network sessions!

const DEVICE_OVERRIDE_KEY = 'velvet_device_profile_override_v1';

export const DEVICE_PROFILES = {
  phone: {
    id: 'phone',
    icon: '📱',
    label: 'Phone Touch',
    shortLabel: '📱 Phone',
    tip: 'Thumb bottom dock, large touch targets, compact HUD & mobile-first Co-Op controls.'
  },
  tablet: {
    id: 'tablet',
    icon: '📲',
    label: 'Tablet Touch',
    shortLabel: '📲 Tablet',
    tip: 'Spacious touch cards, dual-thumb minigame pads & comfortable split layout.'
  },
  desktop: {
    id: 'desktop',
    icon: '🖥️',
    label: 'Desktop PC',
    shortLabel: '🖥️ PC',
    tip: 'Full multi-column workspace, mouse precision & keyboard shortcuts (1-3 / J-K-L).'
  },
  xbox: {
    id: 'xbox',
    icon: '📺',
    label: 'Xbox / TV Couch',
    shortLabel: '📺 Xbox TV',
    tip: '10-foot living-room typography, glowing D-Pad focus ring & 1-or-2 Controller Couch Co-Op!'
  }
};

export function getDeviceProfileOverride() {
  try {
    const qsDev = new URLSearchParams(window.location.search).get('device');
    if (qsDev && ['auto', 'phone', 'tablet', 'desktop', 'xbox'].includes(qsDev)) return qsDev;
    const sess = sessionStorage.getItem(DEVICE_OVERRIDE_KEY);
    if (sess && ['auto', 'phone', 'tablet', 'desktop', 'xbox'].includes(sess)) return sess;
    const val = localStorage.getItem(DEVICE_OVERRIDE_KEY);
    if (val && ['auto', 'phone', 'tablet', 'desktop', 'xbox'].includes(val)) return val;
  } catch {}
  return 'auto';
}

export function setDeviceProfileOverride(mode = 'auto') {
  const clean = ['auto', 'phone', 'tablet', 'desktop', 'xbox'].includes(mode) ? mode : 'auto';
  try {
    sessionStorage.setItem(DEVICE_OVERRIDE_KEY, clean);
    localStorage.setItem(DEVICE_OVERRIDE_KEY, clean);
  } catch {}
  return clean;
}

export function detectDeviceType({ gamepadCount = 0, tvMode = false } = {}) {
  const override = getDeviceProfileOverride();
  if (override !== 'auto') return override;

  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  const w = typeof window !== 'undefined' ? window.innerWidth || 1280 : 1280;
  const h = typeof window !== 'undefined' ? window.innerHeight || 720 : 720;
  const shortSide = Math.min(w, h);
  const isTouch =
    typeof window !== 'undefined' &&
    ('ontouchstart' in window || (navigator?.maxTouchPoints || 0) > 0 || window.matchMedia?.('(pointer: coarse)')?.matches);

  if (tvMode || gamepadCount > 0 || /xbox|playstation|nintendo|smart-tv|smarttv|tizen|webos|appletv/i.test(ua)) {
    return 'xbox';
  }
  // Detect BOTH portrait phones (e.g. 390×844) AND landscape phones (e.g. 844×390 / 932×430 / high-DPI Android)!
  const scrShort = typeof window !== 'undefined' && window.screen
    ? Math.min(window.screen.width || 9999, window.screen.height || 9999)
    : 9999;
  if (
    w <= 767 ||
    (shortSide <= 600 && (isTouch || /iphone|android|mobile/i.test(ua))) ||
    (isTouch && scrShort <= 560) ||
    /iphone|android.*mobile|windows phone/i.test(ua)
  ) {
    return 'phone';
  }
  if (isTouch && w <= 1180) {
    return 'tablet';
  }
  return 'desktop';
}

export function getDeviceProfile(opts = {}) {
  const id = detectDeviceType(opts);
  return {
    ...(DEVICE_PROFILES[id] || DEVICE_PROFILES.desktop),
    override: getDeviceProfileOverride()
  };
}

export function applyDeviceProfileToDom({ gamepadCount = 0, tvMode = false } = {}) {
  const prof = getDeviceProfile({ gamepadCount, tvMode });
  if (typeof document !== 'undefined' && document.body) {
    document.body.classList.remove('device-phone', 'device-tablet', 'device-desktop', 'device-xbox');
    document.body.classList.add(`device-${prof.id}`);
    const isTv = prof.id === 'xbox';
    document.body.classList.toggle('tv-mode', isTv);
    const legend = document.getElementById('xbox-legend');
    if (legend) legend.classList.toggle('hidden', !isTv);
  }
  return prof;
}
