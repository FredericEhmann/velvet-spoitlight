// Velvet & Spotlight — 🌐 Spoken Languages Selector Modal
// Auto-detects user's home region & language by default; lets user add/remove spoken languages freely.
// Any character speaking NONE of the selected spoken languages is hidden from rosters and never randomly picked!

import { CHARACTERS } from '../data/characters.js';
import { audio } from '../engine/audio.js';
import {
  SPOKEN_LANGUAGE_CATALOG,
  getSpokenLanguagePrefs,
  isCharacterAllowedBySpokenLanguages,
  resetSpokenLanguagesToAuto,
  setHomeLanguage,
  toggleSpokenLanguage
} from '../engine/languagePreferences.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function openSpokenLanguagesOverlay({ onChanged = null } = {}) {
  if (typeof document === 'undefined' || !document.body) return;
  document.getElementById('velvet-lang-prefs-modal')?.remove();

  const overlay = document.createElement('div');
  overlay.id = 'velvet-lang-prefs-modal';
  overlay.className = 'ai-comp-modal-backdrop';
  overlay.setAttribute('data-open', '1');

  const render = () => {
    const prefs = getSpokenLanguagePrefs();
    const totalCount = CHARACTERS.length;
    const allowedCount = CHARACTERS.filter((c) => isCharacterAllowedBySpokenLanguages(c)).length;
    const hiddenCount = Math.max(0, totalCount - allowedCount);
    const homeMeta = SPOKEN_LANGUAGE_CATALOG.find((l) => l.code === prefs.homeLang) || SPOKEN_LANGUAGE_CATALOG[0];

    overlay.innerHTML = `
      <div class="ai-comp-modal-card" style="max-width:680px;">
        <div class="between" style="gap:8px;flex-wrap:wrap;margin-bottom:10px;">
          <div>
            <strong style="font-size:1.05rem;color:#fef08a;">🌐 Spoken Languages &amp; Region Voices</strong>
            <div class="dim" style="font-size:0.75rem;margin-top:2px;">
              Characters who speak your Home Language talk in it; everyone else speaks English. Characters who speak <strong>none</strong> of your selected languages are hidden &amp; never randomly selected!
            </div>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" data-lang-close>✕</button>
        </div>

        <div class="mini-card" style="padding:10px 12px;margin-bottom:10px;border-color:rgba(250,204,21,0.4);background:rgba(30,18,46,0.9);">
          <div class="between" style="gap:8px;flex-wrap:wrap;align-items:center;">
            <div style="font-size:0.78rem;">
              📍 <strong>Detected Region:</strong> <span style="color:#fde047;">${esc(prefs.detectedRegionLabel)}</span>
              · <strong>Home Language:</strong>
              <select id="velvet-home-lang-sel" class="input-field" style="display:inline-block;width:auto;padding:3px 8px;font-size:0.76rem;margin-left:4px;">
                ${SPOKEN_LANGUAGE_CATALOG.map(
                  (l) => `<option value="${l.code}" ${l.code === prefs.homeLang ? 'selected' : ''}>${l.flag} ${esc(l.native)} (${esc(l.label)})</option>`
                ).join('')}
              </select>
            </div>
            <button type="button" class="btn btn-ghost btn-xs" data-lang-reset>🔄 Auto Default</button>
          </div>
          <div style="margin-top:7px;font-size:0.74rem;color:#cbd5e1;">
            Active Cast Filter: <strong style="color:#4ade80;">${allowedCount}</strong> / ${totalCount} characters visible
            ${hiddenCount > 0 ? ` · <span style="color:#fda4af;">${hiddenCount} hidden (don't speak selected languages)</span>` : ' · <span style="color:#fde68a;">All cast eligible</span>'}
            · Primary Voice Priority: <strong>${homeMeta.flag} ${esc(homeMeta.native)}</strong> → <strong>🇬🇧 English</strong>
          </div>
        </div>

        <div style="font-size:0.74rem;font-weight:800;color:#fde68a;margin-bottom:6px;">
          Tap languages you understand (at least 1 active):
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:7px;margin-bottom:12px;">
          ${SPOKEN_LANGUAGE_CATALOG.map((l) => {
            const on = prefs.selected.includes(l.code);
            const isHome = l.code === prefs.homeLang;
            return `
              <button
                type="button"
                class="btn ${on ? 'btn-gold' : 'btn-ghost'} btn-sm"
                data-lang-toggle="${l.code}"
                style="justify-content:flex-start;gap:7px;padding:8px 10px;text-align:left;border-radius:10px;${on ? '' : 'opacity:0.72;'}"
              >
                <span style="font-size:1.1rem;">${l.flag}</span>
                <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;">
                  <strong style="font-size:0.78rem;display:block;line-height:1.15;">${esc(l.native)}</strong>
                  <span style="font-size:0.65rem;opacity:0.8;">${esc(l.label)}${isHome ? ' · Home' : ''}</span>
                </span>
                <span style="font-size:0.78rem;">${on ? '✓' : '+'}</span>
              </button>`;
          }).join('')}
        </div>

        <div class="between" style="gap:8px;flex-wrap:wrap;">
          <span class="dim" style="font-size:0.72rem;">Changes apply instantly to Cast Roster, Dream Chat, AI Allies &amp; Random Opponents!</span>
          <button type="button" class="btn btn-primary btn-sm" data-lang-close>✓ Done</button>
        </div>
      </div>
    `;

    overlay.querySelector('#velvet-home-lang-sel')?.addEventListener('change', (e) => {
      audio.playClick();
      setHomeLanguage(e.target.value);
      render();
      onChanged?.(getSpokenLanguagePrefs());
    });
  };

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay || e.target.closest('[data-lang-close]')) {
      audio.playClick();
      overlay.remove();
      return;
    }
    const tog = e.target.closest('[data-lang-toggle]');
    if (tog) {
      audio.playClick();
      toggleSpokenLanguage(tog.getAttribute('data-lang-toggle'));
      render();
      onChanged?.(getSpokenLanguagePrefs());
      return;
    }
    if (e.target.closest('[data-lang-reset]')) {
      audio.playSpark();
      resetSpokenLanguagesToAuto();
      render();
      onChanged?.(getSpokenLanguagePrefs());
    }
  });

  document.body.appendChild(overlay);
  render();
}
