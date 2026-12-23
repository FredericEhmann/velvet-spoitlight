// Velvet & Spotlight — 💋✨ VELVET DREAM CHAT STUDIO (1-on-1 + MULTI-CHARACTER GROUP CHATS!)
// Features:
//   • 1-on-1 Sexy Free-Text Chat with EVERY character (all global cast + Freder & GraxDRE + custom chars!)
//   • 👥 MULTI-CHARACTER GROUP CHATS (2–4 characters together!): preset VIP groups + custom group builder
//     where multiple characters respond, flirt & banter off each other, read aloud sequentially in THEIR OWN
//     distinct Neural Voices, and generate ONE cohesive Group Glamour Photo starring ALL members together!
//   • Free-typing + Speech-to-Text Mic + Quick-Spark romantic chips + 12 Live Scenes + Heat Modes
//   • Dual-Tier Situational Photos (Instant HD Studio Glamour + Live AI Image Upgrade + Lightbox + Album)

import { CHARACTERS } from '../data/characters.js';
import { getEvilAlterEgo, isCharInEvilMode } from '../data/evilAlterEgos.js';
import {
  DEFAULT_DREAM_GROUPS,
  DREAM_SCENES,
  buildGroupOpeningGreeting,
  buildOpeningGreeting,
  generateDreamReply,
  generateGroupDreamReplies,
  getCharacterDreamProfile,
  getDreamScene,
  loadDreamAiConfig,
  rebuildVisualPrompt,
  saveDreamAiConfig
} from '../data/velvetDreamEngine.js';
import { audio } from '../engine/audio.js';
import { voice } from '../engine/voice.js';
import { getCharBond } from '../engine/state.js';
import {
  filterCharactersBySpokenLanguages,
  resolveCharacterSpeechLanguage
} from '../engine/languagePreferences.js';
import {
  generateDreamMotionVideo,
  renderDreamScenePhoto,
  renderGroupDreamScenePhoto,
  requestDreamAiPhoto
} from './velvetDreamPhoto.js';

const STORAGE_KEY = 'velvet_dream_threads_v1';
const GROUPS_KEY = 'velvet_dream_groups_v1';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDreamProse(str) {
  return esc(str)
    .replace(/\*([^*]+)\*/g, '<em class="vd-action">$1</em>')
    .replace(/&quot;([^&]*?)&quot;/g, '<span class="vd-quote">&ldquo;$1&rdquo;</span>');
}

function loadThreads() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    if (!parsed || typeof parsed !== 'object') return {};
    // Purge legacy direct image.pollinations.ai URLs & default group photos to Exact Cast Studio Portraits
    Object.values(parsed).forEach((th) => {
      if (!th || !Array.isArray(th.messages)) return;
      th.messages.forEach((m) => {
        if (!m) return;
        if (typeof m.aiImgUrl === 'string' && m.aiImgUrl.includes('image.pollinations.ai')) {
          m.aiImgUrl = null;
          m.photoMode = 'studio';
        }
        if ((th.isGroup || m.visual?.isGroup) && m.photoMode === 'ai') {
          m.photoMode = 'studio';
        }
      });
    });
    return parsed;
  } catch {
    return {};
  }
}

function saveThreads(threads) {
  try {
    const compact = {};
    Object.entries(threads).forEach(([tid, th]) => {
      if (!th || !Array.isArray(th.messages)) return;
      compact[tid] = {
        isGroup: Boolean(th.isGroup),
        sceneId: th.sceneId,
        outfit: th.outfit,
        memberOutfits: th.memberOutfits || null,
        heat: th.heat,
        langPref: th.langPref,
        allReply: Boolean(th.allReply),
        messages: th.messages.slice(-28).map((m) => ({
          id: m.id,
          sender: m.sender,
          charId: m.charId || null,
          text: m.text,
          lang: m.lang,
          ts: m.ts,
          visual: m.visual || null,
          aiImgUrl: m.aiImgUrl || null,
          aiProvider: m.aiProvider || null,
          aiProviderLabel: m.aiProviderLabel || null,
          photoMode: m.photoMode || 'studio'
        }))
      };
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(compact));
  } catch {}
}

function loadCustomGroups() {
  try {
    const raw = JSON.parse(localStorage.getItem(GROUPS_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((g) => g && g.id && Array.isArray(g.memberIds) && g.memberIds.length >= 2) : [];
  } catch {
    return [];
  }
}

function saveCustomGroups(groups) {
  try {
    localStorage.setItem(GROUPS_KEY, JSON.stringify(groups.slice(0, 24)));
  } catch {}
}

let activeDreamCleanup = null;

export function cleanupVelvetDreamChat() {
  if (typeof activeDreamCleanup === 'function') {
    try { activeDreamCleanup(); } catch {}
    activeDreamCleanup = null;
  }
}

export function mountVelvetDreamChat(container, state, opts = {}) {
  cleanupVelvetDreamChat();

  const { initialCharId = null, initialGroupId = null, onBondBoost = null } = opts;
  const allChars = Array.isArray(CHARACTERS) && CHARACTERS.length > 0 ? filterCharactersBySpokenLanguages(CHARACTERS) : [];
  if (!allChars.length) return;

  const threads = loadThreads();
  let customGroups = loadCustomGroups();
  let cfg = loadDreamAiConfig();

  const getChar = (id) => allChars.find((c) => c.id === id) || allChars[0];
  const getAllGroups = () => {
    const presets = DEFAULT_DREAM_GROUPS.map((g) => ({
      ...g,
      isPreset: true,
      memberIds: g.memberIds.filter((id) => allChars.some((c) => c.id === id))
    })).filter((g) => g.memberIds.length >= 2);
    const customs = customGroups.map((g) => ({
      ...g,
      isPreset: false,
      memberIds: g.memberIds.filter((id) => allChars.some((c) => c.id === id))
    })).filter((g) => g.memberIds.length >= 2);
    return [...customs, ...presets];
  };

  let chatKind = initialGroupId ? 'group' : 'solo'; // 'solo' | 'group'
  let rosterTab = chatKind; // 'solo' | 'group'
  let activeCharId =
    initialCharId && allChars.some((c) => c.id === initialCharId)
      ? initialCharId
      : allChars.find((c) => c.id === 'graxdre')?.id || allChars[0].id;
  let activeGroupId =
    initialGroupId && getAllGroups().some((g) => g.id === initialGroupId)
      ? initialGroupId
      : getAllGroups()[0]?.id || null;

  let searchQuery = '';
  let mobileDrawer = null; // null | 'roster' | 'gallery' | 'settings'
  let groupBuilder = null; // null | { editingId, name, memberIds: [], sceneId: 'penthouse', search: '' }
  let lightboxImg = null;
  let isGenerating = false;
  let speakingMsgId = null;
  let speakingCharName = '';
  let sessionBondBoosts = 0;
  let destroyed = false;
  let activeRecog = null;
  let isListeningMic = false;
  const usedReplyKeys = new Map();
  const studioPhotoMemo = new Map();
  const videoMemo = new Map(); // msg.id -> { url, sourceSrc, loading, fallback, preferPhoto }

  function revokeVideoForMsg(msgId) {
    const prev = videoMemo.get(msgId);
    if (prev && prev.url && prev.url.startsWith('blob:')) {
      try { URL.revokeObjectURL(prev.url); } catch {}
    }
    videoMemo.delete(msgId);
  }

  function revokeAllVideos() {
    videoMemo.forEach((v) => {
      if (v && v.url && v.url.startsWith('blob:')) {
        try { URL.revokeObjectURL(v.url); } catch {}
      }
    });
    videoMemo.clear();
  }

  const getThreadKey = () => (chatKind === 'group' && activeGroupId ? `group:${activeGroupId}` : activeCharId);
  const getActiveGroup = () => getAllGroups().find((g) => g.id === activeGroupId) || getAllGroups()[0] || null;
  const getActiveMembers = () => {
    if (chatKind === 'group') {
      const grp = getActiveGroup();
      if (grp) return grp.memberIds.map((id) => getChar(id));
    }
    return [getChar(activeCharId)];
  };
  const getUsedSet = (key) => {
    if (!usedReplyKeys.has(key)) usedReplyKeys.set(key, new Set());
    return usedReplyKeys.get(key);
  };

  function getEvilMapFor(members) {
    const map = {};
    members.forEach((m) => { map[m.id] = isCharInEvilMode(state, m.id); });
    return map;
  }

  function ensureActiveThread() {
    const key = getThreadKey();
    if (chatKind === 'group') {
      const grp = getActiveGroup();
      if (!grp) {
        chatKind = 'solo';
        return ensureActiveThread();
      }
      const members = grp.memberIds.map((id) => getChar(id));
      if (!threads[key] || !Array.isArray(threads[key].messages) || threads[key].messages.length === 0) {
        const opening = buildGroupOpeningGreeting(members, {
          lang: 'de',
          heat: 'sexy',
          sceneId: grp.sceneId || 'penthouse',
          evilMap: getEvilMapFor(members)
        });
        const now = Date.now();
        threads[key] = {
          isGroup: true,
          sceneId: opening.sceneId,
          memberOutfits: opening.memberOutfits,
          heat: 'sexy',
          langPref: 'auto',
          allReply: false,
          messages: opening.entries.map((en, idx) => ({
            id: `gm_${now}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
            sender: 'char',
            charId: en.charId,
            text: en.text,
            lang: en.lang,
            ts: now + idx,
            visual: en.visual || null,
            aiImgUrl: null,
            aiLoading: false,
            photoMode: 'studio'
          }))
        };
        saveThreads(threads);
        const photoMsg = threads[key].messages.find((m) => m.visual);
        if (photoMsg) hydrateMessageVisual(members, photoMsg, { heat: 'sexy', triggerAi: false });
      }
      return threads[key];
    }

    const charDef = getChar(activeCharId);
    const dna = getCharacterDreamProfile(charDef);
    const defaultCharLang = resolveCharacterSpeechLanguage(charDef) === 'de' ? 'de' : 'en';
    if (!threads[key] || !Array.isArray(threads[key].messages) || threads[key].messages.length === 0) {
      const opening = buildOpeningGreeting(charDef, {
        lang: defaultCharLang,
        heat: 'sexy',
        sceneId: dna.defaultScene,
        isEvil: isCharInEvilMode(state, charDef.id)
      });
      const msgId = `m_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      threads[key] = {
        isGroup: false,
        sceneId: opening.sceneId,
        outfit: opening.outfit,
        heat: 'sexy',
        langPref: 'auto',
        messages: [
          {
            id: msgId,
            sender: 'char',
            charId: charDef.id,
            text: opening.text,
            lang: opening.lang,
            ts: Date.now(),
            visual: opening.visual,
            aiImgUrl: null,
            aiLoading: false,
            photoMode: 'studio'
          }
        ]
      };
      saveThreads(threads);
      hydrateMessageVisual([charDef], threads[key].messages[0], { heat: 'sexy', triggerAi: false });
    }
    return threads[key];
  }

  async function ensureVideoForMessage(msg, heat = 'sexy', { force = false } = {}) {
    if (!msg || !msg.visual || destroyed) return;
    if (!force && !cfg.autoVideo) return;

    const members = getActiveMembers();
    const fallbackChar = getChar(msg.charId) || members[0];
    const sourceSrc = getDisplaySrcForMsg(msg, fallbackChar);
    if (!sourceSrc) return;

    const existing = videoMemo.get(msg.id);
    if (!force && existing && existing.sourceSrc === sourceSrc && (existing.url || existing.loading || existing.fallback)) {
      return;
    }

    const prevPreferPhoto = existing ? Boolean(existing.preferPhoto) : false;
    if (existing && existing.url && existing.sourceSrc !== sourceSrc) {
      revokeVideoForMsg(msg.id);
    }

    videoMemo.set(msg.id, {
      url: null,
      sourceSrc,
      loading: true,
      fallback: false,
      preferPhoto: force ? false : prevPreferPhoto
    });
    updatePhotoNodesForMessage(msg);

    const isPollinationsSrc =
      msg.photoMode === 'ai' &&
      (msg.aiProvider === 'pollinations' || /pollinations/i.test(msg.aiProviderLabel || ''));
    const res = await generateDreamMotionVideo(sourceSrc, msg.visual, {
      heat,
      durationMs: 3400,
      trimBottomWatermark: isPollinationsSrc,
      isCancelled: () => destroyed
    });
    if (destroyed) {
      if (res?.url && res.url.startsWith('blob:')) {
        try { URL.revokeObjectURL(res.url); } catch {}
      }
      return;
    }

    // If image source changed while encoding, drop stale result cleanly!
    const currentSrcNow = getDisplaySrcForMsg(msg, fallbackChar);
    if (currentSrcNow !== sourceSrc) {
      if (res?.url && res.url.startsWith('blob:')) {
        try { URL.revokeObjectURL(res.url); } catch {}
      }
      return;
    }

    if (res && res.url) {
      videoMemo.set(msg.id, {
        url: res.url,
        sourceSrc,
        loading: false,
        fallback: false,
        preferPhoto: force ? false : prevPreferPhoto
      });
    } else {
      videoMemo.set(msg.id, {
        url: null,
        sourceSrc,
        loading: false,
        fallback: true,
        preferPhoto: force ? false : prevPreferPhoto
      });
    }
    updatePhotoNodesForMessage(msg);
  }

  async function hydrateMessageVisual(
    members,
    msg,
    { heat = 'sexy', triggerAi = false, forceAiForGroup = false, forceNewSeed = false, triggerVideo = true } = {}
  ) {
    if (!msg || !msg.visual || destroyed) return;
    if (forceNewSeed) {
      msg.visual.seed = Math.floor(10000 + Math.random() * 899999);
      studioPhotoMemo.delete(msg.id);
      revokeVideoForMsg(msg.id);
      msg.aiImgUrl = null;
      msg.photoMode = 'studio';
    }

    // Resolve exact members for this visual (in case visual was saved with a specific group roster!)
    const visMembers =
      msg.visual.isGroup && Array.isArray(msg.visual.memberIds) && msg.visual.memberIds.length >= 2
        ? msg.visual.memberIds.map((id) => getChar(id))
        : members;

    // 1. Instant HD Studio Glamour Photo (100% exact chosen cast portraits for Groups AND Solo!)
    if (!studioPhotoMemo.has(msg.id)) {
      const dataUrl =
        visMembers.length >= 2 || msg.visual.isGroup
          ? await renderGroupDreamScenePhoto(visMembers, msg.visual, {
              evilMap: getEvilMapFor(visMembers),
              lang: msg.lang || 'de',
              heat
            })
          : await renderDreamScenePhoto(visMembers[0], msg.visual, {
              isEvil: isCharInEvilMode(state, visMembers[0]?.id),
              lang: msg.lang || 'de',
              heat
            });
      if (destroyed) return;
      studioPhotoMemo.set(msg.id, dataUrl);
      updatePhotoNodesForMessage(msg);
    }

    // 2. Automatically generate a real looping cinematic Video directly from this image!
    const isGroupVis = Boolean(msg.visual.isGroup || visMembers.length >= 2);
    const shouldRunAi =
      triggerAi &&
      !msg.aiImgUrl &&
      !msg.aiLoading &&
      cfg.imgProvider !== 'studio' &&
      (!isGroupVis || forceAiForGroup);

    if (triggerVideo && cfg.autoVideo && !shouldRunAi) {
      ensureVideoForMessage(msg, heat);
    }

    // 3. Non-Blocking Multi-Provider Live AI Situational Photo Upgrade
    //    (Auto for 1-on-1 Solo; On-demand for Groups so exact selected cast likeness is ALWAYS preserved by default!)
    if (shouldRunAi) {
      msg.aiLoading = true;
      updatePhotoNodesForMessage(msg);
      const aiRes = await requestDreamAiPhoto(msg.visual, cfg);
      if (destroyed) return;
      msg.aiLoading = false;
      if (aiRes && aiRes.url) {
        msg.aiImgUrl = aiRes.url;
        msg.aiProvider = aiRes.provider || 'ai';
        msg.aiProviderLabel = aiRes.providerLabel || 'Live AI Foto';
        msg.photoMode = 'ai';
        saveThreads(threads);
      }
      updatePhotoNodesForMessage(msg);
      if (triggerVideo && cfg.autoVideo) {
        ensureVideoForMessage(msg, heat);
      }
    }
  }

  function getDisplaySrcForMsg(msg, fallbackChar) {
    if (msg.photoMode === 'ai' && msg.aiImgUrl) return msg.aiImgUrl;
    return studioPhotoMemo.get(msg.id) || fallbackChar?.portrait || '';
  }

  function getBadgeLabelForMsg(msg) {
    const isGrp = Boolean(msg.visual?.isGroup);
    const vEntry = videoMemo.get(msg.id);
    if (msg.aiLoading) return isGrp ? '✨ AI-Gruppenbild generiert…' : '✨ AI-Foto generiert…';
    if (vEntry?.loading) return '🎬 Video wird erstellt…';
    if (vEntry && !vEntry.preferPhoto && (vEntry.url || vEntry.fallback)) {
      if (msg.photoMode === 'ai' && msg.aiImgUrl) {
        return `🎬 AI-Video · ${msg.aiProviderLabel || 'Live AI'}`;
      }
      return isGrp ? '🎬 Gruppen-Video · Echte Stars' : '🎬 Live-Video · Studio';
    }
    if (msg.photoMode === 'ai' && msg.aiImgUrl) {
      return `✨ ${msg.aiProviderLabel || (isGrp ? 'Live AI Gruppenfoto' : 'Live AI Foto')}`;
    }
    return isGrp ? '👥 Echte Stars · Gruppen-Glamour' : '🎨 Studio Glamour';
  }

  function syncMediaFrameEl(frameEl, imgEl, vidEl, src, vEntry, msgId = '') {
    if (!frameEl) return;
    const showRealVideo = Boolean(vEntry && vEntry.url && !vEntry.preferPhoto);
    const showLiveFallback = Boolean(vEntry && !vEntry.url && (vEntry.loading || vEntry.fallback) && !vEntry.preferPhoto);
    frameEl.classList.toggle('is-video-active', showRealVideo);
    frameEl.classList.toggle('is-live-motion', showLiveFallback);

    if (imgEl && src && imgEl.getAttribute('src') !== src) {
      imgEl.setAttribute('src', src);
    }
    if (vidEl) {
      if (showRealVideo) {
        vidEl.onerror = () => {
          if (destroyed) return;
          // Android browser codec fallback: drop broken video blob cleanly and animate the high-res image instead!
          if (msgId && videoMemo.has(msgId)) {
            const cur = videoMemo.get(msgId);
            if (cur && cur.url) {
              if (cur.url.startsWith('blob:')) { try { URL.revokeObjectURL(cur.url); } catch {} }
              videoMemo.set(msgId, { ...cur, url: null, loading: false, fallback: true });
            }
          }
          vidEl.style.display = 'none';
          if (imgEl) imgEl.style.display = 'block';
          frameEl.classList.remove('is-video-active');
          frameEl.classList.add('is-live-motion');
        };
        if (vidEl.getAttribute('src') !== vEntry.url) {
          vidEl.setAttribute('src', vEntry.url);
          try { vidEl.load(); } catch {}
        }
        vidEl.style.display = 'block';
        try {
          const p = vidEl.play();
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch {}
        if (imgEl) imgEl.style.display = 'none';
      } else {
        vidEl.style.display = 'none';
        try { vidEl.pause(); } catch {}
        if (imgEl) imgEl.style.display = 'block';
      }
    }
  }

  function updatePhotoNodesForMessage(msg) {
    const members = getActiveMembers();
    const fallback = getChar(msg.charId) || members[0];
    const src = getDisplaySrcForMsg(msg, fallback);
    const vEntry = videoMemo.get(msg.id);

    const frameEl = container.querySelector(`[data-vd-msg-frame="${msg.id}"]`);
    const imgEl = container.querySelector(`[data-vd-msg-img="${msg.id}"]`);
    const vidEl = container.querySelector(`[data-vd-msg-vid="${msg.id}"]`);
    syncMediaFrameEl(frameEl, imgEl, vidEl, src, vEntry, msg.id);

    const badgeEl = container.querySelector(`[data-vd-msg-badge="${msg.id}"]`);
    if (badgeEl) {
      badgeEl.textContent = getBadgeLabelForMsg(msg);
    }

    const vidToggleBtn = container.querySelector(`[data-vd-toggle-video="${msg.id}"]`);
    if (vidToggleBtn) {
      if (vEntry?.loading) {
        vidToggleBtn.textContent = '⏳ Video…';
      } else if (vEntry && !vEntry.preferPhoto && (vEntry.url || vEntry.fallback)) {
        vidToggleBtn.textContent = '🖼️ Foto';
      } else {
        vidToggleBtn.textContent = '🎬 Video';
      }
    }

    const dlVidEl = container.querySelector(`[data-vd-dl-video="${msg.id}"]`);
    if (dlVidEl) {
      if (vEntry?.url) {
        dlVidEl.setAttribute('href', vEntry.url);
        dlVidEl.style.display = 'inline-flex';
      } else {
        dlVidEl.style.display = 'none';
      }
    }

    const toggleBtn = container.querySelector(`[data-vd-toggle-mode="${msg.id}"]`);
    if (toggleBtn) {
      toggleBtn.style.display = msg.aiImgUrl ? 'inline-flex' : 'none';
      toggleBtn.textContent = msg.photoMode === 'ai' ? '👥 Echte Stars' : '✨ AI-Bild';
    }

    const th = threads[getThreadKey()];
    const latestWithPhoto = [...(th?.messages || [])].reverse().find((m) => m.sender === 'char' && m.visual);
    if (latestWithPhoto && latestWithPhoto.id === msg.id) {
      const stageFrame = container.querySelector('#vd-stage-preview');
      const stageImg = container.querySelector('#vd-stage-img');
      const stageVid = container.querySelector('#vd-stage-vid');
      syncMediaFrameEl(stageFrame, stageImg, stageVid, src, vEntry);
      const stageBadge = container.querySelector('#vd-stage-badge');
      if (stageBadge) {
        stageBadge.textContent = getBadgeLabelForMsg(msg);
      }
    }
  }

  function speakMessageAloud(charDef, msg, { force = true } = {}) {
    if (!msg || !msg.text) return;
    const th = threads[getThreadKey()];
    speakingMsgId = msg.id;
    speakingCharName = charDef.name.split(' ')[0];
    syncSpeakingUi();
    voice.speakDream(charDef, msg.text, {
      lang: msg.lang || 'de',
      voiceMode: cfg.voiceMode || 'character',
      heat: th?.heat || 'sexy',
      force,
      onStatus: (active) => {
        if (destroyed) return;
        if (!active && speakingMsgId === msg.id) {
          speakingMsgId = null;
          speakingCharName = '';
        }
        syncSpeakingUi();
      }
    });
  }

  function speakGroupMessagesAloud(msgs, { force = true } = {}) {
    const valid = (msgs || []).filter((m) => m && m.sender === 'char' && m.text);
    if (!valid.length) return;
    const th = threads[getThreadKey()];
    const seq = valid.map((m) => ({
      msgId: m.id,
      charDef: getChar(m.charId || activeCharId),
      text: m.text,
      lang: m.lang || 'de'
    }));
    voice.speakDreamSequence(seq, {
      voiceMode: cfg.voiceMode || 'character',
      heat: th?.heat || 'sexy',
      force,
      onItemStart: (mid, cid) => {
        if (destroyed) return;
        speakingMsgId = mid;
        speakingCharName = getChar(cid).name.split(' ')[0];
        syncSpeakingUi();
      },
      onDone: () => {
        if (destroyed) return;
        speakingMsgId = null;
        speakingCharName = '';
        syncSpeakingUi();
      }
    });
  }

  function syncSpeakingUi() {
    const statusEl = container.querySelector('#vd-live-status');
    if (statusEl) {
      if (isGenerating) {
        statusEl.innerHTML = `<span class="vd-dot is-typing"></span> ${chatKind === 'group' ? 'Gruppe tippt gerade…' : 'Tippt verführerisch…'}`;
      } else if (speakingMsgId) {
        statusEl.innerHTML = `<span class="vd-dot is-speaking"></span> 🎙️ ${esc(speakingCharName || 'Spricht')} spricht…`;
      } else {
        const members = getActiveMembers();
        statusEl.innerHTML =
          chatKind === 'group'
            ? `<span class="vd-dot is-online"></span> ${members.length} Stars online · Alle bereit`
            : '<span class="vd-dot is-online"></span> Online · Bereit für dich';
      }
    }
    container.querySelectorAll('[data-vd-speak]').forEach((btn) => {
      const mid = btn.getAttribute('data-vd-speak');
      const isThis = speakingMsgId === mid;
      btn.classList.toggle('is-speaking', isThis);
      btn.innerHTML = isThis
        ? '<span class="vd-eq-bars"><i></i><i></i><i></i></span> Stop'
        : '🔊 Vorlesen';
    });
  }

  async function sendUserMessage(rawInput) {
    const trimmed = String(rawInput || '').trim();
    if (!trimmed || isGenerating || destroyed) return;

    const th = ensureActiveThread();
    const members = getActiveMembers();
    const threadKey = getThreadKey();

    const userMsg = {
      id: `u_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      sender: 'user',
      text: trimmed,
      ts: Date.now()
    };
    th.messages.push(userMsg);
    isGenerating = true;
    audio.playClick();
    renderChatAreaOnly();
    scrollChatToBottom();

    if (chatKind === 'group' && members.length >= 2) {
      const res = await generateGroupDreamReplies({
        members,
        userText: trimmed,
        history: th.messages.slice(-10),
        langPref: th.langPref || 'auto',
        heat: th.heat || 'sexy',
        currentSceneId: th.sceneId,
        memberOutfits: th.memberOutfits || {},
        evilMap: getEvilMapFor(members),
        playerName: state?.playerName || 'Schatz',
        usedKeys: getUsedSet(threadKey),
        turnCount: th.messages.length,
        allReply: Boolean(th.allReply)
      });
      if (destroyed) return;

      th.sceneId = res.sceneId;
      th.memberOutfits = res.memberOutfits;
      const now = Date.now();
      const newMsgs = res.entries.map((en, idx) => ({
        id: `gc_${now}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
        sender: 'char',
        charId: en.charId,
        text: en.text,
        lang: en.lang,
        ts: now + idx,
        visual: en.visual || null,
        aiImgUrl: null,
        aiLoading: false,
        photoMode: 'studio'
      }));
      th.messages.push(...newMsgs);
      isGenerating = false;
      saveThreads(threads);

      if (typeof onBondBoost === 'function' && sessionBondBoosts < 6) {
        sessionBondBoosts += 1;
        members.forEach((m) => onBondBoost(m.id, { chemistry: 2, trust: 1 }));
      }

      // Render the group replies IMMEDIATELY so Android/phone users NEVER have to wait for image/canvas encoding!
      audio.playSpark();
      renderFull();
      scrollChatToBottom();

      // Speak EVERY responding character aloud in sequence with their own Neural Voice!
      if (cfg.autoVoice) {
        speakGroupMessagesAloud(newMsgs, { force: true });
      }
      // Hydrate exact-cast studio photo + looping cinematic video non-blocking in the background!
      const photoMsg = newMsgs.find((m) => m.visual);
      if (photoMsg) {
        hydrateMessageVisual(members, photoMsg, {
          heat: th.heat || 'sexy',
          triggerAi: false,
          triggerVideo: Boolean(cfg.autoVideo)
        }).catch(() => {});
      }
      return;
    }

    // 1-on-1 Solo Dream Chat flow
    const charDef = members[0];
    const reply = await generateDreamReply({
      charDef,
      userText: trimmed,
      history: th.messages.slice(-8),
      langPref: th.langPref || 'auto',
      heat: th.heat || 'sexy',
      currentSceneId: th.sceneId,
      currentOutfit: th.outfit,
      isEvil: isCharInEvilMode(state, charDef.id),
      playerName: state?.playerName || 'Schatz',
      usedKeys: getUsedSet(threadKey),
      turnCount: th.messages.length
    });
    if (destroyed) return;

    th.sceneId = reply.sceneId;
    th.outfit = reply.outfit;
    const charMsg = {
      id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      sender: 'char',
      charId: charDef.id,
      text: reply.text,
      lang: reply.lang,
      ts: Date.now(),
      visual: reply.visual,
      aiImgUrl: null,
      aiLoading: false,
      photoMode: 'studio'
    };
    th.messages.push(charMsg);
    isGenerating = false;
    saveThreads(threads);

    if (typeof onBondBoost === 'function' && sessionBondBoosts < 6 && th.messages.filter((m) => m.sender === 'user').length % 2 === 1) {
      sessionBondBoosts += 1;
      onBondBoost(charDef.id, { chemistry: 2, trust: 1 });
    }

    // Render reply bubble IMMEDIATELY on phone & desktop (never block UI waiting on image/video loads!)
    audio.playSpark();
    renderFull();
    scrollChatToBottom();

    if (cfg.autoVoice) {
      speakMessageAloud(charDef, charMsg, { force: true });
    }
    const wantAi = Boolean(cfg.autoAiPhoto && cfg.imgProvider !== 'studio');
    hydrateMessageVisual([charDef], charMsg, {
      heat: th.heat || 'sexy',
      triggerAi: wantAi,
      triggerVideo: Boolean(cfg.autoVideo)
    }).catch(() => {});
  }

  function scrollChatToBottom() {
    const snap = () => {
      const feed = container.querySelector('#vd-feed');
      if (feed) feed.scrollTop = feed.scrollHeight;
    };
    requestAnimationFrame(snap);
    setTimeout(snap, 70);
    setTimeout(snap, 240);
  }

  function getSparkChips(members, lang) {
    if (members.length >= 2) {
      const f0 = members[0].name.split(' ')[0];
      const f1 = members[1].name.split(' ')[0];
      if (lang === 'en') {
        return [
          `Kneel before me together and beg for my command ⛓️`,
          `Slip on crimson silk ribbons & wait for my touch 🎀`,
          `Pose closely for a hot group video right here 🎬`,
          `${f0} and ${f1}, compete for my praise tonight 🔥`,
          `Whisper your wildest secret into both my ears`,
          `Let's all slide into the warm candlelit rose spa 🛁`
        ];
      }
      return [
        `Kniet euch alle vor mir nieder und fleht um meinen Befehl ⛓️`,
        `Legt die roten Seidenbänder an und wartet ganz brav 🎀`,
        `Macht ein heißes Gruppenbild & Video zusammen 🎬`,
        `${f0} und ${f1}, wetteifert heute Nacht um mein Lob 🔥`,
        `Flüstert mir abwechselnd euer heißestes Geheimnis ins Ohr`,
        `Kommt alle mit ins warme Kerzenlicht-Rosenbad 🛁`
      ];
    }
    const first = (members[0]?.name || 'Elena').split(' ')[0];
    if (lang === 'en') {
      return [
        `Drop to your knees before me and look up obediently ⛓️`,
        `Offer your wrists for the crimson silk ribbon 🎀`,
        `Send me a sultry photo & live video right here 🎬`,
        `*Pulls ${first} close and kisses your neck slowly*`,
        `Be completely mine tonight — obey every command 🔥`,
        `Let's slip into the candlelit rosewater spa together 🛁`
      ];
    }
    return [
      `Knie dich brav vor mir nieder und schau zu mir auf ⛓️`,
      `Streck mir deine Handgelenke für das rote Seidenband hin 🎀`,
      `Zeig mir ein heißes Foto & Video von dir genau jetzt 🎬`,
      `*Zieht ${first} ganz nah heran und küsst dich heiß am Hals*`,
      `Gehör heute Nacht ganz mir — gehorche jedem Befehl 🔥`,
      `Lass uns ins warme Kerzenlicht-Rosenbad gehen 🛁`
    ];
  }

  function renderRosterHtml() {
    if (rosterTab === 'group') {
      const groups = getAllGroups();
      return `
        <button type="button" class="btn btn-primary btn-xs vd-new-grp-btn" data-vd-open-builder="new">
          ➕ Eigene Gruppe (2–4 Stars)
        </button>
        ${groups
          .map((g) => {
            const isAct = chatKind === 'group' && activeGroupId === g.id;
            const mems = g.memberIds.map((id) => getChar(id));
            const th = threads[`group:${g.id}`];
            const cnt = th?.messages?.length || 0;
            return `
              <div class="vd-roster-item vd-group-row ${isAct ? 'is-active' : ''}" data-vd-pick-group="${esc(g.id)}" role="button" tabindex="0">
                <div class="vd-stack-avas">
                  ${mems.slice(0, 3).map((m) => `<img src="${esc(m.portrait)}" alt="${esc(m.name)}" />`).join('')}
                </div>
                <div class="vd-roster-meta">
                  <div class="vd-roster-name">${g.icon || '👥'} ${esc(g.name)}</div>
                  <div class="vd-roster-sub">${mems.map((m) => m.name.split(' ')[0]).join(' · ')}</div>
                </div>
                ${cnt > 2 ? `<span class="vd-roster-cnt">${cnt}</span>` : ''}
                ${!g.isPreset ? `<button type="button" class="vd-del-grp" data-vd-del-group="${esc(g.id)}" title="Gruppe entfernen">✕</button>` : ''}
              </div>`;
          })
          .join('')}
      `;
    }

    const q = searchQuery.trim().toLowerCase();
    const list = allChars.filter((c) => {
      if (!q) return true;
      return (
        (c.name || '').toLowerCase().includes(q) ||
        (c.origin || '').toLowerCase().includes(q) ||
        (c.archetype || '').toLowerCase().includes(q) ||
        (c.role || '').toLowerCase().includes(q) ||
        (c.tagline || '').toLowerCase().includes(q) ||
        (c.dynamics?.powerDynamic || '').toLowerCase().includes(q) ||
        (c.dynamics?.kinkTags || []).some((t) => String(t).toLowerCase().includes(q)) ||
        (c.personality?.traits || []).some((t) => String(t).toLowerCase().includes(q))
      );
    });
    return list
      .map((c) => {
        const isAct = chatKind === 'solo' && c.id === activeCharId;
        const evilOn = isCharInEvilMode(state, c.id);
        const evilDef = evilOn ? getEvilAlterEgo(c) : null;
        const th = threads[c.id];
        const msgCount = th?.messages?.length || 0;
        return `
          <button type="button" class="vd-roster-item ${isAct ? 'is-active' : ''}" data-vd-pick-char="${esc(c.id)}">
            <img src="${esc(c.portrait)}" alt="${esc(c.name)}" class="vd-roster-ava ${evilOn ? 'evil-portrait-img' : ''}" />
            <div class="vd-roster-meta">
              <div class="vd-roster-name">${esc(evilDef ? evilDef.name : c.name)}</div>
              <div class="vd-roster-sub">${c.flag || '✨'} ${esc(c.origin || c.archetype || 'Star')}</div>
            </div>
            ${msgCount > 1 ? `<span class="vd-roster-cnt">${msgCount}</span>` : ''}
          </button>`;
      })
      .join('');
  }

  function renderMessagesHtml(members, th) {
    const bubbles = th.messages
      .map((m) => {
        if (m.sender === 'user') {
          return `
            <div class="vd-msg is-user">
              <div class="vd-bubble is-user">${formatDreamProse(m.text)}</div>
            </div>`;
        }
        const speaker = getChar(m.charId || members[0]?.id);
        const evilOn = isCharInEvilMode(state, speaker.id);
        const evilDef = evilOn ? getEvilAlterEgo(speaker) : null;
        const displayName = evilDef ? evilDef.name : speaker.name;
        const photoSrc = getDisplaySrcForMsg(m, speaker);
        const caption = m.lang === 'en' ? (m.visual?.captionEn || '') : (m.visual?.captionDe || '');
        const sceneObj = m.visual?.sceneId ? getDreamScene(m.visual.sceneId) : null;
        const isSpk = speakingMsgId === m.id;
        const isGrpPhoto = Boolean(m.visual?.isGroup);
        const vEntry = videoMemo.get(m.id);
        const showRealVideo = Boolean(vEntry && vEntry.url && !vEntry.preferPhoto);
        const showLiveFallback = Boolean(vEntry && !vEntry.url && (vEntry.loading || vEntry.fallback) && !vEntry.preferPhoto);

        return `
          <div class="vd-msg is-char">
            <img src="${esc(speaker.portrait)}" alt="${esc(displayName)}" class="vd-msg-ava ${evilOn ? 'evil-portrait-img' : ''}" />
            <div class="vd-msg-body">
              <div class="vd-msg-head">
                <strong>${esc(displayName)}</strong>
                <span class="vd-head-flag">${speaker.flag || ''}</span>
                ${sceneObj ? `<span class="vd-scene-chip">${sceneObj.icon} ${esc(m.lang === 'en' ? sceneObj.labelEn : sceneObj.labelDe)}</span>` : ''}
                <button type="button" class="vd-voice-pill ${isSpk ? 'is-speaking' : ''}" data-vd-speak="${esc(m.id)}" title="Antwort vorlesen">
                  ${isSpk ? '<span class="vd-eq-bars"><i></i><i></i><i></i></span> Stop' : '🔊 Vorlesen'}
                </button>
              </div>
              <div class="vd-bubble is-char">${formatDreamProse(m.text)}</div>
              ${
                m.visual
                  ? `
                    <div class="vd-photo-card ${isGrpPhoto ? 'is-group-photo' : ''}">
                      <div class="vd-photo-frame ${isGrpPhoto ? 'is-group-frame' : ''} ${showRealVideo ? 'is-video-active' : ''} ${showLiveFallback ? 'is-live-motion' : ''}" data-vd-msg-frame="${esc(m.id)}" data-vd-zoom="${esc(m.id)}" role="button" tabindex="0" title="Vollbild anzeigen">
                        <img src="${esc(photoSrc)}" alt="${esc(caption)}" data-vd-msg-img="${esc(m.id)}" class="vd-photo-img" style="display:${showRealVideo ? 'none' : 'block'};" />
                        <video data-vd-msg-vid="${esc(m.id)}" class="vd-photo-video" autoplay loop muted playsinline ${showRealVideo ? `src="${esc(vEntry.url)}"` : ''} style="display:${showRealVideo ? 'block' : 'none'};"></video>
                        <span class="vd-photo-badge" data-vd-msg-badge="${esc(m.id)}">
                          ${esc(getBadgeLabelForMsg(m))}
                        </span>
                      </div>
                      <div class="vd-photo-bar">
                        <span class="vd-photo-cap">${isGrpPhoto ? `👥 ${(m.visual.memberNames || []).join(' · ')} — ` : ''}${esc(caption)}</span>
                        <div class="row" style="gap:4px;flex-wrap:wrap;justify-content:flex-end;">
                          <button type="button" class="btn btn-ghost btn-xs vd-mini-btn" data-vd-toggle-video="${esc(m.id)}" title="Zwischen Live-Video und Bild wechseln">
                            ${vEntry?.loading ? '⏳ Video…' : (vEntry && !vEntry.preferPhoto && (vEntry.url || vEntry.fallback)) ? '🖼️ Foto' : '🎬 Video'}
                          </button>
                          <a href="${esc(vEntry?.url || '#')}" download="velvet_dream_${esc(m.id)}.webm" data-vd-dl-video="${esc(m.id)}" class="btn btn-ghost btn-xs vd-mini-btn" style="display:${vEntry?.url ? 'inline-flex' : 'none'};text-decoration:none;" title="Video (.webm) speichern">💾 Video</a>
                          <button type="button" class="btn btn-ghost btn-xs vd-mini-btn" data-vd-toggle-mode="${esc(m.id)}" style="display:${m.aiImgUrl ? 'inline-flex' : 'none'};">
                            ${m.photoMode === 'ai' ? '👥 Echte Stars' : '✨ AI-Bild'}
                          </button>
                          <button type="button" class="btn btn-ghost btn-xs vd-mini-btn" data-vd-regen-photo="${esc(m.id)}" title="Neues AI-Situationsbild erstellen">🔄 AI-Bild</button>
                          <button type="button" class="btn btn-ghost btn-xs vd-mini-btn" data-vd-zoom="${esc(m.id)}" title="Vollbild">🔍</button>
                        </div>
                      </div>
                    </div>`
                  : ''
              }
            </div>
          </div>`;
      })
      .join('');

    const typingHtml = isGenerating
      ? `
        <div class="vd-msg is-char">
          <img src="${esc(members[0]?.portrait)}" alt="Tippt" class="vd-msg-ava" />
          <div class="vd-bubble is-char vd-typing-bubble">
            <span></span><span></span><span></span>
          </div>
        </div>`
      : '';

    return bubbles + typingHtml;
  }

  function renderChatAreaOnly() {
    const members = getActiveMembers();
    const th = ensureActiveThread();
    const feed = container.querySelector('#vd-feed');
    if (feed) feed.innerHTML = renderMessagesHtml(members, th);
    syncSpeakingUi();
  }

  function renderGroupBuilderModal() {
    if (!groupBuilder) return '';
    const q = (groupBuilder.search || '').trim().toLowerCase();
    const filtered = allChars.filter((c) => !q || (c.name || '').toLowerCase().includes(q) || (c.origin || '').toLowerCase().includes(q));
    const selCount = groupBuilder.memberIds.length;
    const autoName = groupBuilder.memberIds.map((id) => getChar(id).name.split(' ')[0]).join(' & ');
    return `
      <div class="vd-lightbox" data-vd-backdrop="builder">
        <div class="vd-builder-card">
          <div class="between" style="gap:8px;margin-bottom:8px;">
            <div>
              <strong style="font-size:1rem;color:#fef08a;">👥 ${groupBuilder.editingId ? 'Gruppe bearbeiten' : 'Neuen Sexy Gruppenchat erstellen'}</strong>
              <div class="dim" style="font-size:0.74rem;">Wähle 2 bis 4 Charaktere — alle antworten gemeinsam &amp; erscheinen zusammen im Bild!</div>
            </div>
            <button type="button" class="btn btn-ghost btn-xs" data-vd-close-builder>✕</button>
          </div>

          <div class="vd-builder-row">
            <input type="text" id="vd-grp-name" class="vd-search-input" value="${esc(groupBuilder.name)}" placeholder="Gruppenname (z. B. ${esc(autoName || 'Velvet Trio')})" />
            <select id="vd-grp-scene" class="vd-select" style="max-width:none;">
              ${DREAM_SCENES.map((sc) => `<option value="${sc.id}" ${sc.id === groupBuilder.sceneId ? 'selected' : ''}>${sc.icon} ${esc(sc.labelDe)}</option>`).join('')}
            </select>
          </div>

          <input type="text" id="vd-grp-search" class="vd-search-input" value="${esc(groupBuilder.search || '')}" placeholder="🔍 Charaktere filtern…" style="margin:8px 0;" />

          <div class="vd-builder-grid">
            ${filtered
              .map((c) => {
                const idx = groupBuilder.memberIds.indexOf(c.id);
                const picked = idx >= 0;
                return `
                  <button type="button" class="vd-builder-char ${picked ? 'is-picked' : ''}" data-vd-builder-toggle="${esc(c.id)}">
                    <img src="${esc(c.portrait)}" alt="${esc(c.name)}" />
                    <div class="vd-builder-char-meta">
                      <strong>${esc(c.name.split(' ')[0])}</strong>
                      <span>${c.flag || '✨'} ${esc(c.origin || '')}</span>
                    </div>
                    ${picked ? `<span class="vd-pick-num">${idx + 1}</span>` : ''}
                  </button>`;
              })
              .join('')}
          </div>

          <div class="between" style="margin-top:10px;gap:8px;flex-wrap:wrap;">
            <span class="dim" style="font-size:0.76rem;">Ausgewählt: <strong style="color:#fef08a;">${selCount} / 4</strong> ${selCount < 2 ? '(mind. 2 nötig)' : `— ${esc(autoName)}`}</span>
            <div class="row" style="gap:6px;">
              <button type="button" class="btn btn-ghost btn-sm" data-vd-close-builder>Abbrechen</button>
              <button type="button" class="btn btn-primary btn-sm" data-vd-save-group ${selCount < 2 ? 'disabled' : ''}>💋 Gruppenchat starten!</button>
            </div>
          </div>
        </div>
      </div>`;
  }

  function renderFull() {
    if (destroyed) return;
    const th = ensureActiveThread();
    const members = getActiveMembers();
    const isGroup = chatKind === 'group' && members.length >= 2;
    const grp = isGroup ? getActiveGroup() : null;
    const primary = members[0];
    const evilOn = !isGroup && isCharInEvilMode(state, primary.id);
    const evilDef = evilOn ? getEvilAlterEgo(primary) : null;
    const headerTitle = isGroup ? (grp?.name || members.map((m) => m.name.split(' ')[0]).join(' & ')) : (evilDef ? evilDef.name : primary.name);
    const curScene = getDreamScene(th.sceneId);
    const uiLang = th.langPref === 'en' ? 'en' : 'de';
    const photoMsgs = th.messages.filter((m) => m.sender === 'char' && m.visual);
    const latestPhotoMsg = photoMsgs[photoMsgs.length - 1] || null;
    const latestSrc = latestPhotoMsg ? getDisplaySrcForMsg(latestPhotoMsg, primary) : primary.portrait;
    const latestVidEntry = latestPhotoMsg ? videoMemo.get(latestPhotoMsg.id) : null;
    const stageShowVideo = Boolean(latestVidEntry && latestVidEntry.url && !latestVidEntry.preferPhoto);
    const stageShowFallback = Boolean(latestVidEntry && !latestVidEntry.url && (latestVidEntry.loading || latestVidEntry.fallback) && !latestVidEntry.preferPhoto);
    const sparks = getSparkChips(members, uiLang);

    photoMsgs.forEach((pm) => {
      const isLatest = latestPhotoMsg && pm.id === latestPhotoMsg.id;
      if (!studioPhotoMemo.has(pm.id)) {
        hydrateMessageVisual(members, pm, {
          heat: th.heat || 'sexy',
          triggerAi: false,
          triggerVideo: Boolean(isLatest && cfg.autoVideo)
        });
      } else if (isLatest && cfg.autoVideo && !videoMemo.has(pm.id)) {
        ensureVideoForMessage(pm, th.heat || 'sexy');
      }
    });

    const prevDraft = container.querySelector('#vd-input')?.value || '';

    container.innerHTML = `
      <div class="modal-card vd-modal">
        <div class="vd-shell">
          <!-- LEFT: 1-ON-1 STARS & GROUP CHATS RAIL -->
          <aside class="vd-roster-col ${mobileDrawer === 'roster' ? 'is-mobile-open' : ''}">
            <div class="vd-roster-top">
              <div class="between" style="gap:6px;">
                <strong style="font-size:0.9rem;color:#fef08a;">💋 Velvet Dream</strong>
                <button type="button" class="btn btn-ghost btn-xs vd-mobile-only" data-vd-drawer="close">✕</button>
              </div>
              <div class="vd-mode-tabs">
                <button type="button" class="vd-mode-tab ${rosterTab === 'solo' ? 'is-on' : ''}" data-vd-roster-tab="solo">💋 1-on-1 (${allChars.length})</button>
                <button type="button" class="vd-mode-tab ${rosterTab === 'group' ? 'is-on' : ''}" data-vd-roster-tab="group">👥 Gruppen (${getAllGroups().length})</button>
              </div>
              ${
                rosterTab === 'solo'
                  ? `<input type="text" id="vd-char-search" class="vd-search-input" value="${esc(searchQuery)}" placeholder="🔍 Charakter suchen…" />`
                  : ''
              }
            </div>
            <div class="vd-roster-list" id="vd-roster-list">
              ${renderRosterHtml()}
            </div>
          </aside>

          <!-- CENTER: LIVE VOICED & ILLUSTRATED COMPANION / GROUP CHAT -->
          <section class="vd-chat-col">
            <header class="vd-chat-header">
              <div class="row" style="gap:8px;align-items:center;min-width:0;">
                <button type="button" class="btn btn-ghost btn-xs vd-mobile-only" data-vd-drawer="roster">👥 Chats</button>
                ${
                  isGroup
                    ? `<div class="vd-stack-avas is-head">${members.slice(0, 4).map((m) => `<img src="${esc(m.portrait)}" alt="${esc(m.name)}" />`).join('')}</div>`
                    : `<img src="${esc(primary.portrait)}" alt="${esc(headerTitle)}" class="vd-head-ava ${evilOn ? 'evil-portrait-img' : ''}" />`
                }
                <div style="min-width:0;">
                  <div class="vd-head-name">${esc(headerTitle)} ${!isGroup ? `<span class="vd-head-flag">${primary.flag || '✨'}</span>` : ''}</div>
                  <div class="vd-head-status" id="vd-live-status">
                    ${
                      speakingMsgId
                        ? `<span class="vd-dot is-speaking"></span> 🎙️ ${esc(speakingCharName || 'Spricht')} spricht…`
                        : isGroup
                        ? `<span class="vd-dot is-online"></span> ${members.length} Stars online · Alle bereit`
                        : '<span class="vd-dot is-online"></span> Online · Bereit für dich'
                    }
                  </div>
                </div>
              </div>

              <div class="vd-header-controls">
                ${
                  isGroup
                    ? `<button type="button" class="vd-icon-btn" data-vd-open-builder="edit" title="Gruppen-Mitglieder ändern">✏️ Stars</button>${
                        members.length >= 4
                          ? `<button type="button" class="vd-icon-btn ${th.allReply ? 'is-on' : ''}" data-vd-toggle-allreply title="Alle 4 antworten lassen vs. 3 rotierend">${th.allReply ? '🗣️ Alle 4' : '🗣️ 3er-Mix'}</button>`
                          : ''
                      }`
                    : `<button type="button" class="vd-icon-btn" data-vd-open-builder="from_solo" title="Weiteren Charakter dazuholen (Gruppenchat!)">➕ Gruppe</button>`
                }
                <div class="vd-heat-group" role="group" aria-label="Stimmung">
                  <button type="button" class="vd-pill ${th.heat === 'flirty' ? 'is-on' : ''}" data-vd-heat="flirty">🌸 Flirty</button>
                  <button type="button" class="vd-pill ${th.heat === 'sexy' ? 'is-on' : ''}" data-vd-heat="sexy">🔥 Sexy</button>
                  <button type="button" class="vd-pill ${th.heat === 'domsub' ? 'is-on' : ''}" data-vd-heat="domsub">⛓️ Dom/Sub</button>
                </div>

                <select id="vd-scene-select" class="vd-select" title="Szene wechseln">
                  ${DREAM_SCENES.map((sc) => `<option value="${sc.id}" ${sc.id === th.sceneId ? 'selected' : ''}>${sc.icon} ${esc(sc.labelDe)}</option>`).join('')}
                </select>

                <button type="button" class="vd-icon-btn ${cfg.artStyle === 'anime' ? 'is-on' : ''}" data-vd-toggle-artstyle title="Zwischen Anime Dark-Romance CG & Editorial Glamour wechseln">
                  ${cfg.artStyle === 'anime' ? '🌸 Anime CG' : '📸 Glamour'}
                </button>
                <button type="button" class="vd-icon-btn ${cfg.autoVoice ? 'is-on' : ''}" data-vd-toggle-voice title="Antworten automatisch vorlesen">
                  ${cfg.autoVoice ? '🔊 Stimme AN' : '🔇 Stimme AUS'}
                </button>
                <button type="button" class="vd-icon-btn ${cfg.autoVideo ? 'is-on' : ''}" data-vd-toggle-autovideo title="Aus jedem Bild automatisch ein animiertes Video erstellen">
                  ${cfg.autoVideo ? '🎬 Video AN' : '🖼️ Nur Foto'}
                </button>
                <button type="button" class="vd-icon-btn ${cfg.autoAiPhoto ? 'is-on' : ''}" data-vd-toggle-aiphoto title="Automatisch Live AI-Situationsbilder erstellen (1-on-1)">
                  ${cfg.autoAiPhoto ? '✨ AI-Bild AN' : '🎨 Studio'}
                </button>
                <button type="button" class="vd-icon-btn" data-vd-cycle-lang title="Chat- & Stimmsprache">
                  ${th.langPref === 'de' ? '🇩🇪 DE' : th.langPref === 'en' ? '🇬🇧 EN' : '🌍 Auto'}
                </button>
                <button type="button" class="vd-icon-btn vd-mobile-only" data-vd-drawer="gallery" title="Foto-Galerie">🖼️ ${photoMsgs.length}</button>
                <button type="button" class="vd-icon-btn ${mobileDrawer === 'settings' ? 'is-on' : ''}" data-vd-drawer="settings" title="KI & Stimmen-Einstellungen">⚙️</button>
                <button type="button" class="vd-icon-btn" data-vd-reset-chat title="Neuen Chat starten">🗑️</button>
                <button type="button" class="btn btn-ghost btn-xs" data-close-modal>✕</button>
              </div>
            </header>

            ${
              mobileDrawer === 'settings'
                ? `
                  <div class="vd-settings-drawer">
                    <div class="between" style="margin-bottom:8px;">
                      <strong style="color:#fef08a;">⚙️ KI-Chat, Bild &amp; Stimmen-Studio</strong>
                      <button type="button" class="btn btn-ghost btn-xs" data-vd-drawer="close">✓ Fertig</button>
                    </div>
                    <div class="vd-settings-grid">
                      <label class="vd-field">
                        <span>🖼️ KI-Bild-Engine (ohne 45s-Limit!)</span>
                        <select id="vd-cfg-imgprov" class="vd-select">
                          <option value="auto" ${cfg.imgProvider === 'auto' ? 'selected' : ''}>✨ Auto (Pollinations + AI Horde gratis ohne Limit)</option>
                          <option value="aihorde" ${cfg.imgProvider === 'aihorde' ? 'selected' : ''}>🐝 AI Horde (100% Gratis, kein 45s-Limit!)</option>
                          <option value="pollinations" ${cfg.imgProvider === 'pollinations' ? 'selected' : ''}>🌸 Pollinations AI (Key von enter.pollinations.ai)</option>
                          <option value="huggingface" ${cfg.imgProvider === 'huggingface' ? 'selected' : ''}>🤗 Hugging Face (FLUX.1-schnell mit HF-Token)</option>
                          <option value="local_sd" ${cfg.imgProvider === 'local_sd' ? 'selected' : ''}>🖥️ Lokale RTX GPU (Stable Diffusion WebUI / Forge)</option>
                          <option value="comfyui" ${cfg.imgProvider === 'comfyui' ? 'selected' : ''}>🧩 Lokales ComfyUI (GPU Workflow · localhost:8188)</option>
                          <option value="studio" ${cfg.imgProvider === 'studio' ? 'selected' : ''}>🎨 Nur Studio Glamour (Sofort, 100% Offline)</option>
                        </select>
                      </label>
                      ${
                        cfg.imgProvider === 'pollinations' || cfg.imgProvider === 'auto'
                          ? `
                            <label class="vd-field">
                              <span>🌸 Optional: Pollinations Key (enter.pollinations.ai)</span>
                              <input type="password" id="vd-cfg-pkey" class="vd-search-input" value="${esc(cfg.pollinationsKey || '')}" placeholder="sk_... (leer = gratis Auto + AI Horde)" />
                            </label>`
                          : ''
                      }
                      ${
                        cfg.imgProvider === 'aihorde' || cfg.imgProvider === 'auto'
                          ? `
                            <label class="vd-field">
                              <span>🐝 Optional: AI Horde Key (leer = gratis 0000000000)</span>
                              <input type="password" id="vd-cfg-hkey" class="vd-search-input" value="${esc(cfg.hordeKey || '')}" placeholder="Gratis Key von aihorde.net für Turbo-Queue" />
                            </label>`
                          : ''
                      }
                      ${
                        cfg.imgProvider === 'huggingface'
                          ? `
                            <label class="vd-field">
                              <span>🤗 Hugging Face Token (kostenlos auf huggingface.co)</span>
                              <input type="password" id="vd-cfg-hfkey" class="vd-search-input" value="${esc(cfg.hfKey || '')}" placeholder="hf_..." />
                            </label>`
                          : ''
                      }
                      ${
                        cfg.imgProvider === 'local_sd'
                          ? `
                            <label class="vd-field">
                              <span>🖥️ Lokale SD WebUI / Forge URL (RTX GPU!)</span>
                              <input type="text" id="vd-cfg-sdurl" class="vd-search-input" value="${esc(cfg.sdUrl || 'http://127.0.0.1:7860')}" placeholder="http://127.0.0.1:7860" />
                            </label>`
                          : ''
                      }
                      ${
                        cfg.imgProvider === 'comfyui'
                          ? `
                            <label class="vd-field">
                              <span>🧩 Lokale ComfyUI URL (--enable-cors-header aktivieren)</span>
                              <input type="text" id="vd-cfg-comfyurl" class="vd-search-input" value="${esc(cfg.comfyUrl || 'http://127.0.0.1:8188')}" placeholder="http://127.0.0.1:8188" />
                            </label>`
                          : ''
                      }
                      <label class="vd-field">
                        <span>🎙️ Vorlese-Stil</span>
                        <select id="vd-cfg-vmode" class="vd-select">
                          <option value="character" ${cfg.voiceMode === 'character' ? 'selected' : ''}>💋 Nur Charakter-Stimmen (OurDream-Stil)</option>
                          <option value="full" ${cfg.voiceMode === 'full' ? 'selected' : ''}>🎬 Erzähler + Charakter-Stimmen</option>
                        </select>
                      </label>
                      <label class="vd-field">
                        <span>🧠 Antwort-Engine</span>
                        <select id="vd-cfg-tmode" class="vd-select">
                          <option value="studio" ${cfg.textMode === 'studio' ? 'selected' : ''}>⚡ Velvet Studio Brain (Sofort, DE/EN, 100% Offline-fähig)</option>
                          <option value="ollama" ${cfg.textMode === 'ollama' ? 'selected' : ''}>🦙 Lokales Ollama / LM Studio (mit Studio-Fallback)</option>
                          <option value="openai" ${cfg.textMode === 'openai' ? 'selected' : ''}>🌐 OpenAI / OpenRouter API (mit Studio-Fallback)</option>
                        </select>
                      </label>
                      ${
                        cfg.textMode !== 'studio'
                          ? `
                            <label class="vd-field">
                              <span>API Endpoint URL</span>
                              <input type="text" id="vd-cfg-ep" class="vd-search-input" value="${esc(cfg.endpoint)}" placeholder="http://localhost:11434/v1/chat/completions" />
                            </label>
                            <label class="vd-field">
                              <span>Model Name</span>
                              <input type="text" id="vd-cfg-model" class="vd-search-input" value="${esc(cfg.model)}" placeholder="llama3.2" />
                            </label>
                            <label class="vd-field">
                              <span>Optional API Key</span>
                              <input type="password" id="vd-cfg-key" class="vd-search-input" value="${esc(cfg.apiKey)}" placeholder="sk-..." />
                            </label>`
                          : ''
                      }
                    </div>
                  </div>`
                : ''
            }

            <div class="vd-feed" id="vd-feed">
              ${renderMessagesHtml(members, th)}
            </div>

            <div class="vd-spark-strip">
              ${sparks
                .map((sp) => `<button type="button" class="vd-spark-chip" data-vd-spark="${esc(sp)}">${esc(sp)}</button>`)
                .join('')}
            </div>

            <form class="vd-composer" id="vd-composer">
              <button type="button" class="vd-comp-btn" data-vd-quick-photo title="${isGroup ? 'Gruppenfoto anfordern' : 'Situations-Foto anfordern'}">📸</button>
              <button type="button" class="vd-comp-btn ${isListeningMic ? 'is-listening' : ''}" id="vd-mic-btn" title="Spracheingabe (Mikrofon)">${isListeningMic ? '🔴' : '🎤'}</button>
              <textarea id="vd-input" class="vd-textarea" rows="1" placeholder="${
                isGroup
                  ? uiLang === 'en'
                    ? `Message the group (${members.map((m) => m.name.split(' ')[0]).join(', ')}) freely…`
                    : `Schreib an ${members.map((m) => m.name.split(' ')[0]).join(', ')} (Namen erwähnen für Fokus)…`
                  : uiLang === 'en'
                  ? `Message ${esc(headerTitle.split(' ')[0])} freely… (*actions* or dialogue)`
                  : `Schreib ${esc(headerTitle.split(' ')[0])} ganz frei… (*Aktionen* oder Text)`
              }">${esc(prevDraft)}</textarea>
              <button type="submit" class="btn btn-primary vd-send-btn" ${isGenerating ? 'disabled' : ''}>➤</button>
            </form>
          </section>

          <!-- RIGHT: LIVE SPOTLIGHT SCENE PHOTO & GALLERY -->
          <aside class="vd-stage-col ${mobileDrawer === 'gallery' ? 'is-mobile-open' : ''}">
            <div class="between" style="margin-bottom:8px;">
              <strong style="font-size:0.86rem;color:#fef08a;">✨ ${isGroup ? 'Live-Gruppenbild' : 'Live-Szene'} &amp; Album</strong>
              <button type="button" class="btn btn-ghost btn-xs vd-mobile-only" data-vd-drawer="close">✕</button>
            </div>
            <div class="vd-stage-preview ${isGroup ? 'is-group-frame' : ''} ${stageShowVideo ? 'is-video-active' : ''} ${stageShowFallback ? 'is-live-motion' : ''}" id="vd-stage-preview" ${latestPhotoMsg ? `data-vd-zoom="${esc(latestPhotoMsg.id)}"` : ''} role="button" tabindex="0">
              <img src="${esc(latestSrc)}" alt="${esc(headerTitle)}" id="vd-stage-img" class="vd-stage-img" style="display:${stageShowVideo ? 'none' : 'block'};" />
              <video id="vd-stage-vid" class="vd-photo-video" autoplay loop muted playsinline ${stageShowVideo ? `src="${esc(latestVidEntry.url)}"` : ''} style="display:${stageShowVideo ? 'block' : 'none'};"></video>
              <span class="vd-photo-badge" id="vd-stage-badge">
                ${esc(latestPhotoMsg ? getBadgeLabelForMsg(latestPhotoMsg) : isGroup ? '👥 Echte Stars · Gruppen-Glamour' : '🎨 Studio Glamour')}
              </span>
            </div>
            <div class="vd-stage-info">
              <div class="between" style="font-size:0.74rem;">
                <span>${curScene.icon} <strong>${esc(curScene.labelDe)}</strong></span>
                ${
                  isGroup
                    ? `<span style="color:#ff85b3;font-weight:700;">👥 ${members.length} Stars</span>`
                    : `<span style="color:#ff85b3;font-weight:700;">♥ Chem ${getCharBond(state, primary.id)?.chemistry || 0}</span>`
                }
              </div>
              ${(() => {
                const tVal = Math.min(100, 24 + th.messages.length * 9 + (th.heat === 'domsub' ? 22 : th.heat === 'sexy' ? 12 : 0));
                const tLabel = tVal >= 85 ? '🔥 Atemlos' : tVal >= 65 ? '⚡ Elektrisierend' : tVal >= 45 ? '💋 Glühend' : '🌸 Knisternd';
                return `
                  <div style="margin-top:6px;">
                    <div class="between" style="font-size:0.65rem;color:#fda4af;font-weight:800;">
                      <span>Spannung · ${tLabel}</span>
                      <span>${tVal}%</span>
                    </div>
                    <div style="height:5px;border-radius:999px;background:rgba(255,255,255,0.1);overflow:hidden;margin-top:3px;">
                      <div style="width:${tVal}%;height:100%;background:linear-gradient(90deg,#f472b6,#e11d48,#fbbf24);box-shadow:0 0 10px rgba(244,63,94,0.75);"></div>
                    </div>
                  </div>`;
              })()}
              ${
                isGroup
                  ? `
                    <div class="vd-member-chips">
                      ${members
                        .map((m) => `<span class="vd-member-chip">${m.flag || '✨'} ${esc(m.name.split(' ')[0])} · ♥${getCharBond(state, m.id)?.chemistry || 0}</span>`)
                        .join('')}
                    </div>`
                  : `
                    <div class="dim" style="font-size:0.68rem;margin-top:3px;line-height:1.3;">
                      👗 <em>${esc(th.outfit || 'Velvet Silk')}</em>
                    </div>
                    <div class="dim" style="font-size:0.66rem;margin-top:3px;">
                      💫 ${esc(primary.dynamics?.powerDynamic || primary.archetype || '')}
                    </div>`
              }
            </div>
            <div class="vd-gallery-title">🖼️ Galerie (${photoMsgs.length})</div>
            <div class="vd-gallery-grid">
              ${[...photoMsgs]
                .reverse()
                .map((pm) => {
                  const s = getDisplaySrcForMsg(pm, primary);
                  return `
                    <button type="button" class="vd-gal-thumb ${pm.visual?.isGroup ? 'is-group-thumb' : ''}" data-vd-zoom="${esc(pm.id)}" title="${esc(pm.visual?.captionDe || '')}">
                      <img src="${esc(s)}" alt="Szene" />
                    </button>`;
                })
                .join('')}
            </div>
          </aside>
        </div>

        ${renderGroupBuilderModal()}

        ${
          lightboxImg
            ? `
              <div class="vd-lightbox" data-vd-backdrop="lightbox">
                <div class="vd-lightbox-card">
                  ${
                    lightboxImg.videoUrl
                      ? `<video src="${esc(lightboxImg.videoUrl)}" class="vd-lightbox-img" autoplay loop muted playsinline controls></video>`
                      : `<img src="${esc(lightboxImg.src)}" alt="${esc(lightboxImg.title)}" class="vd-lightbox-img" />`
                  }
                  <div class="between" style="gap:8px;margin-top:8px;flex-wrap:wrap;">
                    <div>
                      <strong style="color:#fef08a;">${esc(lightboxImg.title)}</strong>
                      <div class="dim" style="font-size:0.76rem;">${esc(lightboxImg.caption)}</div>
                    </div>
                    <div class="row" style="gap:6px;flex-wrap:wrap;">
                      ${
                        lightboxImg.videoUrl
                          ? `<a href="${esc(lightboxImg.videoUrl)}" download="velvet_dream_${esc(getThreadKey().replace(':', '_'))}.webm" class="btn btn-primary btn-xs">🎬 Video speichern</a>`
                          : ''
                      }
                      <a href="${esc(lightboxImg.src)}" download="velvet_dream_${esc(getThreadKey().replace(':', '_'))}.jpg" class="btn btn-gold btn-xs" target="_blank" rel="noopener">💾 Foto speichern</a>
                      <button type="button" class="btn btn-ghost btn-xs" data-vd-close-lightbox>✕ Schließen</button>
                    </div>
                  </div>
                </div>
              </div>`
            : ''
        }
      </div>
    `;

    bindDynamicListeners();
  }

  function bindDynamicListeners() {
    container.querySelector('#vd-char-search')?.addEventListener('input', (e) => {
      searchQuery = e.target.value || '';
      const listEl = container.querySelector('#vd-roster-list');
      if (listEl) listEl.innerHTML = renderRosterHtml();
    });

    container.querySelector('#vd-grp-name')?.addEventListener('input', (e) => {
      if (groupBuilder) groupBuilder.name = e.target.value;
    });
    container.querySelector('#vd-grp-scene')?.addEventListener('change', (e) => {
      if (groupBuilder) groupBuilder.sceneId = e.target.value;
    });
    container.querySelector('#vd-grp-search')?.addEventListener('input', (e) => {
      if (groupBuilder) {
        groupBuilder.search = e.target.value || '';
        renderFull();
        const inp = container.querySelector('#vd-grp-search');
        if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
      }
    });

    container.querySelector('#vd-scene-select')?.addEventListener('change', (e) => {
      const th = ensureActiveThread();
      th.sceneId = e.target.value;
      saveThreads(threads);
      const sc = getDreamScene(th.sceneId);
      sendUserMessage(
        chatKind === 'group'
          ? th.langPref === 'en' ? `*Leads everyone into ${sc.labelEn}*` : `*Zieht alle mit in ${sc.labelDe}*`
          : th.langPref === 'en' ? `*Leads you into ${sc.labelEn}*` : `*Zieht dich mit in ${sc.labelDe}*`
      );
    });

    container.querySelector('#vd-cfg-imgprov')?.addEventListener('change', (e) => {
      cfg = saveDreamAiConfig({ imgProvider: e.target.value });
      renderFull();
    });
    container.querySelector('#vd-cfg-pkey')?.addEventListener('change', (e) => {
      cfg = saveDreamAiConfig({ pollinationsKey: e.target.value.trim() });
    });
    container.querySelector('#vd-cfg-hkey')?.addEventListener('change', (e) => {
      cfg = saveDreamAiConfig({ hordeKey: e.target.value.trim() });
    });
    container.querySelector('#vd-cfg-hfkey')?.addEventListener('change', (e) => {
      cfg = saveDreamAiConfig({ hfKey: e.target.value.trim() });
    });
    container.querySelector('#vd-cfg-sdurl')?.addEventListener('change', (e) => {
      cfg = saveDreamAiConfig({ sdUrl: e.target.value.trim() || 'http://127.0.0.1:7860' });
    });
    container.querySelector('#vd-cfg-comfyurl')?.addEventListener('change', (e) => {
      cfg = saveDreamAiConfig({ comfyUrl: e.target.value.trim() || 'http://127.0.0.1:8188' });
    });

    container.querySelector('#vd-cfg-vmode')?.addEventListener('change', (e) => {
      cfg = saveDreamAiConfig({ voiceMode: e.target.value });
    });
    container.querySelector('#vd-cfg-tmode')?.addEventListener('change', (e) => {
      cfg = saveDreamAiConfig({ textMode: e.target.value });
      renderFull();
    });
    container.querySelector('#vd-cfg-ep')?.addEventListener('change', (e) => {
      cfg = saveDreamAiConfig({ endpoint: e.target.value.trim() });
    });
    container.querySelector('#vd-cfg-model')?.addEventListener('change', (e) => {
      cfg = saveDreamAiConfig({ model: e.target.value.trim() });
    });
    container.querySelector('#vd-cfg-key')?.addEventListener('change', (e) => {
      cfg = saveDreamAiConfig({ apiKey: e.target.value.trim() });
    });

    const inputEl = container.querySelector('#vd-input');
    inputEl?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        const val = inputEl.value;
        inputEl.value = '';
        sendUserMessage(val);
      }
    });
    inputEl?.addEventListener('input', () => {
      inputEl.style.height = 'auto';
      inputEl.style.height = `${Math.min(110, inputEl.scrollHeight)}px`;
    });

    container.querySelector('#vd-composer')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = inputEl?.value || '';
      if (inputEl) { inputEl.value = ''; inputEl.style.height = 'auto'; }
      sendUserMessage(val);
    });

    const micBtn = container.querySelector('#vd-mic-btn');
    micBtn?.addEventListener('click', () => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) { audio.playWarning(); return; }
      if (isListeningMic && activeRecog) {
        try { activeRecog.stop(); } catch {}
        isListeningMic = false;
        renderFull();
        return;
      }
      const th = ensureActiveThread();
      const recog = new SR();
      activeRecog = recog;
      recog.lang = th.langPref === 'en' ? 'en-US' : 'de-DE';
      recog.interimResults = false;
      recog.maxAlternatives = 1;
      isListeningMic = true;
      micBtn.classList.add('is-listening');
      micBtn.textContent = '🔴';
      recog.onresult = (ev) => {
        const spoken = ev.results?.[0]?.[0]?.transcript || '';
        isListeningMic = false;
        if (spoken.trim()) sendUserMessage(spoken.trim());
        else renderFull();
      };
      recog.onerror = () => { isListeningMic = false; renderFull(); };
      recog.onend = () => { isListeningMic = false; };
      try { recog.start(); } catch { isListeningMic = false; }
    });
  }

  const onContainerClick = (e) => {
    if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-vd-backdrop')) {
      const kind = e.target.getAttribute('data-vd-backdrop');
      if (kind === 'builder') {
        groupBuilder = null;
        renderFull();
        return;
      }
      if (kind === 'lightbox') {
        lightboxImg = null;
        renderFull();
        return;
      }
    }

    const btn = e.target.closest(
      '[data-vd-roster-tab], [data-vd-pick-char], [data-vd-pick-group], [data-vd-del-group], [data-vd-open-builder], [data-vd-close-builder], [data-vd-builder-toggle], [data-vd-save-group], [data-vd-toggle-allreply], [data-vd-heat], [data-vd-toggle-artstyle], [data-vd-toggle-voice], [data-vd-toggle-autovideo], [data-vd-toggle-aiphoto], [data-vd-cycle-lang], [data-vd-drawer], [data-vd-reset-chat], [data-vd-spark], [data-vd-quick-photo], [data-vd-speak], [data-vd-toggle-video], [data-vd-regen-photo], [data-vd-toggle-mode], [data-vd-zoom], [data-vd-close-lightbox]'
    );
    if (!btn) return;

    if (btn.hasAttribute('data-vd-close-lightbox')) {
      lightboxImg = null;
      renderFull();
      return;
    }

    if (btn.hasAttribute('data-vd-close-builder')) {
      groupBuilder = null;
      renderFull();
      return;
    }

    const rTab = btn.getAttribute('data-vd-roster-tab');
    if (rTab) {
      rosterTab = rTab;
      audio.playClick();
      renderFull();
      return;
    }

    const delGrpId = btn.getAttribute('data-vd-del-group');
    if (delGrpId) {
      e.stopPropagation();
      customGroups = customGroups.filter((g) => g.id !== delGrpId);
      delete threads[`group:${delGrpId}`];
      saveCustomGroups(customGroups);
      saveThreads(threads);
      if (chatKind === 'group' && activeGroupId === delGrpId) {
        activeGroupId = getAllGroups()[0]?.id || null;
        if (!activeGroupId) chatKind = 'solo';
      }
      audio.playClick();
      renderFull();
      return;
    }

    const buildMode = btn.getAttribute('data-vd-open-builder');
    if (buildMode) {
      audio.playClick();
      if (buildMode === 'edit' && chatKind === 'group') {
        const cur = getActiveGroup();
        groupBuilder = {
          editingId: cur && !cur.isPreset ? cur.id : null,
          name: cur?.name || '',
          memberIds: [...(cur?.memberIds || [])],
          sceneId: threads[getThreadKey()]?.sceneId || cur?.sceneId || 'penthouse',
          search: ''
        };
      } else if (buildMode === 'from_solo') {
        const partner = allChars.find((c) => c.id !== activeCharId);
        groupBuilder = {
          editingId: null,
          name: '',
          memberIds: partner ? [activeCharId, partner.id] : [activeCharId],
          sceneId: threads[activeCharId]?.sceneId || 'penthouse',
          search: ''
        };
      } else {
        groupBuilder = {
          editingId: null,
          name: '',
          memberIds: allChars.slice(0, 2).map((c) => c.id),
          sceneId: 'penthouse',
          search: ''
        };
      }
      renderFull();
      return;
    }

    const toggleMemberId = btn.getAttribute('data-vd-builder-toggle');
    if (toggleMemberId && groupBuilder) {
      const idx = groupBuilder.memberIds.indexOf(toggleMemberId);
      if (idx >= 0) {
        groupBuilder.memberIds.splice(idx, 1);
      } else if (groupBuilder.memberIds.length < 4) {
        groupBuilder.memberIds.push(toggleMemberId);
      } else {
        audio.playWarning();
        return;
      }
      audio.playClick();
      renderFull();
      return;
    }

    if (btn.hasAttribute('data-vd-save-group') && groupBuilder) {
      if (groupBuilder.memberIds.length < 2) return;
      const autoName = groupBuilder.memberIds.map((id) => getChar(id).name.split(' ')[0]).join(' & ');
      const finalName = (groupBuilder.name || '').trim() || autoName;
      let targetId = groupBuilder.editingId;
      if (targetId) {
        const existing = customGroups.find((g) => g.id === targetId);
        if (existing) {
          existing.name = finalName;
          existing.memberIds = [...groupBuilder.memberIds];
          existing.sceneId = groupBuilder.sceneId;
        }
      } else {
        targetId = `cgrp_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
        customGroups.unshift({
          id: targetId,
          name: finalName,
          memberIds: [...groupBuilder.memberIds],
          sceneId: groupBuilder.sceneId,
          icon: '💋'
        });
      }
      saveCustomGroups(customGroups);
      groupBuilder = null;
      chatKind = 'group';
      rosterTab = 'group';
      activeGroupId = targetId;
      mobileDrawer = null;
      voice.stop();
      speakingMsgId = null;
      audio.playSuccess();
      const th = ensureActiveThread();
      renderFull();
      scrollChatToBottom();
      const openingCharMsgs = th.messages.filter((m) => m.sender === 'char');
      if (cfg.autoVoice && openingCharMsgs.length <= 2) {
        speakGroupMessagesAloud(openingCharMsgs, { force: true });
      }
      return;
    }

    const pickId = btn.getAttribute('data-vd-pick-char');
    if (pickId) {
      e.preventDefault();
      voice.stop();
      speakingMsgId = null;
      chatKind = 'solo';
      rosterTab = 'solo';
      activeCharId = pickId;
      mobileDrawer = null;
      audio.playClick();
      const ch = getChar(activeCharId);
      const th = ensureActiveThread();
      renderFull();
      scrollChatToBottom();
      if (cfg.autoVoice && th.messages.length === 1) {
        speakMessageAloud(ch, th.messages[0], { force: true });
      }
      return;
    }

    const pickGrpId = btn.getAttribute('data-vd-pick-group');
    if (pickGrpId) {
      e.preventDefault();
      voice.stop();
      speakingMsgId = null;
      chatKind = 'group';
      rosterTab = 'group';
      activeGroupId = pickGrpId;
      mobileDrawer = null;
      audio.playClick();
      const th = ensureActiveThread();
      renderFull();
      scrollChatToBottom();
      if (cfg.autoVoice && th.messages.length <= 2) {
        speakGroupMessagesAloud(th.messages.filter((m) => m.sender === 'char'), { force: true });
      }
      return;
    }

    const heatVal = btn.getAttribute('data-vd-heat');
    if (heatVal) {
      const th = ensureActiveThread();
      const members = getActiveMembers();
      th.heat = heatVal;
      if (chatKind === 'group') {
        th.memberOutfits = th.memberOutfits || {};
        members.forEach((m) => { th.memberOutfits[m.id] = getCharacterDreamProfile(m).outfits[heatVal]; });
      } else {
        th.outfit = getCharacterDreamProfile(members[0]).outfits[heatVal];
      }
      saveThreads(threads);
      audio.playClick();
      renderFull();
      return;
    }

    if (btn.hasAttribute('data-vd-toggle-allreply')) {
      const th = ensureActiveThread();
      th.allReply = !th.allReply;
      saveThreads(threads);
      audio.playClick();
      renderFull();
      return;
    }

    if (btn.hasAttribute('data-vd-toggle-artstyle')) {
      cfg = saveDreamAiConfig({ artStyle: cfg.artStyle === 'anime' ? 'photo' : 'anime' });
      audio.playClick();
      renderFull();
      return;
    }

    if (btn.hasAttribute('data-vd-toggle-voice')) {
      cfg = saveDreamAiConfig({ autoVoice: !cfg.autoVoice });
      if (!cfg.autoVoice) { voice.stop({ clearQueue: true, explicitUserStop: true }); speakingMsgId = null; speakingCharName = ''; }
      audio.playClick();
      renderFull();
      return;
    }

    if (btn.hasAttribute('data-vd-toggle-autovideo')) {
      cfg = saveDreamAiConfig({ autoVideo: !cfg.autoVideo });
      audio.playClick();
      const th = ensureActiveThread();
      if (cfg.autoVideo) {
        const latestPhoto = [...(th?.messages || [])].reverse().find((m) => m.sender === 'char' && m.visual);
        if (latestPhoto) ensureVideoForMessage(latestPhoto, th.heat || 'sexy');
      }
      renderFull();
      return;
    }

    if (btn.hasAttribute('data-vd-toggle-aiphoto')) {
      cfg = saveDreamAiConfig({ autoAiPhoto: !cfg.autoAiPhoto });
      audio.playClick();
      renderFull();
      return;
    }

    if (btn.hasAttribute('data-vd-cycle-lang')) {
      const th = ensureActiveThread();
      const order = ['auto', 'de', 'en'];
      th.langPref = order[(order.indexOf(th.langPref || 'auto') + 1) % order.length];
      saveThreads(threads);
      audio.playClick();
      renderFull();
      return;
    }

    const drw = btn.getAttribute('data-vd-drawer');
    if (drw) {
      mobileDrawer = drw === 'close' || mobileDrawer === drw ? null : drw;
      audio.playClick();
      renderFull();
      return;
    }

    if (btn.hasAttribute('data-vd-reset-chat')) {
      voice.stop();
      speakingMsgId = null;
      const key = getThreadKey();
      delete threads[key];
      usedReplyKeys.delete(key);
      saveThreads(threads);
      audio.playClick();
      const th = ensureActiveThread();
      renderFull();
      scrollChatToBottom();
      if (cfg.autoVoice) {
        if (chatKind === 'group') speakGroupMessagesAloud(th.messages, { force: true });
        else if (th.messages[0]) speakMessageAloud(getChar(activeCharId), th.messages[0], { force: true });
      }
      return;
    }

    const sparkText = btn.getAttribute('data-vd-spark');
    if (sparkText) {
      sendUserMessage(sparkText);
      return;
    }

    if (btn.hasAttribute('data-vd-quick-photo')) {
      const th = ensureActiveThread();
      sendUserMessage(
        chatKind === 'group'
          ? th.langPref === 'en'
            ? 'Pose closely together for a hot group photo right here 📸'
            : 'Macht ein heißes Gruppenfoto zusammen genau in dieser Situation 📸'
          : th.langPref === 'en'
          ? 'Send me a sexy photo of you right here in this moment 📸'
          : 'Zeig mir ein heißes Foto von dir genau in dieser Situation 📸'
      );
      return;
    }

    const speakId = btn.getAttribute('data-vd-speak');
    if (speakId) {
      const th = ensureActiveThread();
      if (speakingMsgId === speakId) {
        voice.stop({ clearQueue: true, explicitUserStop: true });
        speakingMsgId = null;
        speakingCharName = '';
        syncSpeakingUi();
      } else {
        const msg = th.messages.find((m) => m.id === speakId);
        if (msg) speakMessageAloud(getChar(msg.charId || activeCharId), msg, { force: true });
      }
      return;
    }

    const toggleVideoId = btn.getAttribute('data-vd-toggle-video');
    if (toggleVideoId) {
      const th = ensureActiveThread();
      const msg = th.messages.find((m) => m.id === toggleVideoId);
      if (msg && msg.visual) {
        audio.playClick();
        const existing = videoMemo.get(msg.id);
        if (!existing) {
          ensureVideoForMessage(msg, th.heat || 'sexy', { force: true });
        } else if (!existing.loading) {
          existing.preferPhoto = !existing.preferPhoto;
          if (!existing.preferPhoto && !existing.url && !existing.fallback) {
            ensureVideoForMessage(msg, th.heat || 'sexy', { force: true });
          } else {
            updatePhotoNodesForMessage(msg);
          }
        }
      }
      return;
    }

    const regenId = btn.getAttribute('data-vd-regen-photo');
    if (regenId) {
      const th = ensureActiveThread();
      const members = getActiveMembers();
      const msg = th.messages.find((m) => m.id === regenId);
      if (msg && msg.visual) {
        audio.playClick();
        const visMembers =
          msg.visual.isGroup && Array.isArray(msg.visual.memberIds) && msg.visual.memberIds.length >= 2
            ? msg.visual.memberIds.map((id) => getChar(id))
            : [getChar(msg.charId) || members[0]];
        msg.visual = rebuildVisualPrompt(msg.visual, visMembers, {
          artStyle: cfg.artStyle || 'anime',
          heat: th.heat || 'sexy'
        });
        saveThreads(threads);
        hydrateMessageVisual(members, msg, {
          heat: th.heat || 'sexy',
          triggerAi: true,
          forceAiForGroup: true,
          forceNewSeed: true,
          triggerVideo: true
        });
      }
      return;
    }

    const toggleModeId = btn.getAttribute('data-vd-toggle-mode');
    if (toggleModeId) {
      const th = ensureActiveThread();
      const msg = th.messages.find((m) => m.id === toggleModeId);
      if (msg && msg.aiImgUrl) {
        msg.photoMode = msg.photoMode === 'ai' ? 'studio' : 'ai';
        saveThreads(threads);
        updatePhotoNodesForMessage(msg);
        if (cfg.autoVideo) {
          ensureVideoForMessage(msg, th.heat || 'sexy');
        }
      }
      return;
    }

    const zoomId = btn.getAttribute('data-vd-zoom');
    if (zoomId) {
      const th = ensureActiveThread();
      const members = getActiveMembers();
      const msg = th.messages.find((m) => m.id === zoomId);
      if (msg) {
        const spk = getChar(msg.charId || members[0]?.id);
        const vEntry = videoMemo.get(msg.id);
        lightboxImg = {
          src: getDisplaySrcForMsg(msg, spk),
          videoUrl: vEntry && vEntry.url && !vEntry.preferPhoto ? vEntry.url : null,
          title: msg.visual?.isGroup ? (msg.visual.memberNames || []).join(' · ') : spk.name,
          caption: msg.lang === 'en' ? (msg.visual?.captionEn || '') : (msg.visual?.captionDe || ''),
          prompt: msg.visual?.aiPrompt || ''
        };
        renderFull();
      }
    }
  };

  container.addEventListener('click', onContainerClick);

  const initialThread = ensureActiveThread();
  const initialMembers = getActiveMembers();
  renderFull();
  scrollChatToBottom();

  const initialPhotoMsg = initialThread.messages.find((m) => m.visual);
  if (initialThread.messages.length <= 2) {
    if (initialPhotoMsg) {
      hydrateMessageVisual(initialMembers, initialPhotoMsg, {
        heat: initialThread.heat || 'sexy',
        triggerAi: cfg.autoAiPhoto && chatKind !== 'group',
        triggerVideo: cfg.autoVideo
      });
    }
    if (cfg.autoVoice) {
      if (chatKind === 'group') speakGroupMessagesAloud(initialThread.messages, { force: true });
      else if (initialThread.messages[0]) speakMessageAloud(initialMembers[0], initialThread.messages[0], { force: true });
    }
  }

  activeDreamCleanup = () => {
    destroyed = true;
    voice.stop();
    revokeAllVideos();
    if (activeRecog) {
      try { activeRecog.stop(); } catch {}
      activeRecog = null;
    }
    container.removeEventListener('click', onContainerClick);
  };
}
