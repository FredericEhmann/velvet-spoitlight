// Velvet & Spotlight — 🎙️🎬 VELVET STUDIO SUITE (Unified Beat/Rap DAW + BPM Music Video Editor!)
// Keeps both studios hot in tabs so you can make a beat, record noise-reduced auto-synced rap vocals,
// and send your mastered (-14 LUFS) track straight into the BPM Music Video Editor in 1 click!

import { mountVelvetRapAudioStudio } from './velvetRapAudioStudio.js';
import { mountVelvetMusicVideoEditor } from './velvetMusicVideoEditor.js';

let activeStudioCleanup = null;

export function cleanupVelvetStudioSuite() {
  if (typeof activeStudioCleanup === 'function') {
    try { activeStudioCleanup(); } catch {}
    activeStudioCleanup = null;
  }
}

export function mountVelvetStudioSuite(rootEl, { initialTab = 'audio', onToast = null } = {}) {
  cleanupVelvetStudioSuite();

  let activeTab = initialTab === 'video' ? 'video' : 'audio';

  rootEl.innerHTML = `
    <div class="modal-card velvet-studio-modal" style="max-width:1180px;width:96vw;max-height:none;display:flex;flex-direction:column;padding:14px 16px;overflow:visible;">
      <div class="vst-suite-header">
        <div class="row" style="gap:10px;align-items:center;flex-wrap:wrap;">
          <span style="font-size:1.45rem;">🎙️🎬</span>
          <div>
            <h2 style="margin:0;font-size:1.12rem;">Velvet Studio Suite</h2>
            <p class="muted" style="margin:0;font-size:0.75rem;">Easy Beat Maker · Rap Vocal Auto-Sync · Spectral Noise Reduction · Auto-Loudness · BPM Music Video Editor</p>
          </div>
        </div>

        <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
          <button type="button" id="vst-suite-tab-audio" class="btn ${activeTab === 'audio' ? 'btn-gold' : 'btn-ghost'} btn-sm">🎙️🥁 Beat &amp; Rap Audio Studio</button>
          <button type="button" id="vst-suite-tab-video" class="btn ${activeTab === 'video' ? 'btn-gold' : 'btn-ghost'} btn-sm">🎬🎵 BPM Music Video Editor</button>
          <button type="button" class="btn btn-ghost btn-sm" data-close-modal>✕ Close</button>
        </div>
      </div>

      <div class="vst-suite-body">
        <div id="vst-pane-audio" class="${activeTab === 'audio' ? '' : 'hidden'}"></div>
        <div id="vst-pane-video" class="${activeTab === 'video' ? '' : 'hidden'}"></div>
      </div>
    </div>
  `;

  const audioPane = rootEl.querySelector('#vst-pane-audio');
  const videoPane = rootEl.querySelector('#vst-pane-video');
  const tabAudioBtn = rootEl.querySelector('#vst-suite-tab-audio');
  const tabVideoBtn = rootEl.querySelector('#vst-suite-tab-video');

  let videoApi = null;
  let audioApi = null;

  function switchTab(nextTab) {
    activeTab = nextTab === 'video' ? 'video' : 'audio';
    if (activeTab === 'video') audioApi?.stopAll();
    else videoApi?.stopAll();
    audioPane?.classList.toggle('hidden', activeTab !== 'audio');
    videoPane?.classList.toggle('hidden', activeTab !== 'video');
    if (tabAudioBtn) tabAudioBtn.className = `btn ${activeTab === 'audio' ? 'btn-gold' : 'btn-ghost'} btn-sm`;
    if (tabVideoBtn) tabVideoBtn.className = `btn ${activeTab === 'video' ? 'btn-gold' : 'btn-ghost'} btn-sm`;
  }

  videoApi = mountVelvetMusicVideoEditor(videoPane, {
    onStatusToast: (msg) => { if (typeof onToast === 'function') onToast(msg); }
  });

  audioApi = mountVelvetRapAudioStudio(audioPane, {
    onStatusToast: (msg) => { if (typeof onToast === 'function') onToast(msg); },
    onSendToVideoEditor: (masterPayload) => {
      videoApi?.loadMasteredTrack(masterPayload);
      switchTab('video');
    }
  });

  tabAudioBtn?.addEventListener('click', () => switchTab('audio'));
  tabVideoBtn?.addEventListener('click', () => switchTab('video'));

  activeStudioCleanup = () => {
    try { audioApi?.destroy(); } catch {}
    try { videoApi?.destroy(); } catch {}
    audioApi = null;
    videoApi = null;
  };
}
