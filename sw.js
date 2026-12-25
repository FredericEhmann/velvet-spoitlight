// Velvet & Spotlight — Offline-First PWA Service Worker
// Caches the entire game shell, ES modules, CSS, and cast portraits/backdrops
// so players can keep playing completely offline and auto-sync once back on the server network!

const CACHE_NAME = 'velvet-spotlight-offline-v67';

const CORE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/styles/main.css',
  '/src/main.js',
  '/src/data/characters.js',
  '/src/data/characterVariants.js',
  '/src/data/conscienceOps.js',
  '/src/data/coopScenes.js',
  '/src/data/coupleCompromise.js',
  '/src/data/empire.js',
  '/src/data/evilAlterEgos.js',
  '/src/data/everydayDynamics.js',
  '/src/data/experiences.js',
  '/src/data/globalExpansion2.js',
  '/src/data/globalExpansion3.js',
  '/src/data/globalExpansion4.js',
  '/src/data/globalExpansion5.js',
  '/src/data/globalExpansion6.js',
  '/src/data/globalExpansion7.js',
  '/src/data/globalExpansion8.js',
  '/src/data/globalExpansion9.js',
  '/src/data/globalExpansion10.js',
  '/src/data/dachExpansion.js',
  '/src/data/subculturesAndMultiverse.js',
  '/src/data/worldNationsSubmissive.js',
  '/src/ui/topComboMmrPanel.js',
  '/src/data/gameCountryWeights.js',
  '/src/data/kawaiiHeroClasses.js',
  '/src/data/hangouts.js',
  '/src/data/hearthstone2v2Cards.js',
  '/src/data/magic2v2Cards.js',
  '/src/data/harem.js',
  '/src/data/industry.js',
  '/src/data/internationalCharacters.js',
  '/src/data/inventoryItems.js',
  '/src/data/karaokeEncounters.js',
  '/src/data/kinkCatalog.js',
  '/src/data/megaVentures.js',
  '/src/data/milestones.js',
  '/src/data/popCultureBanter.js',
  '/src/data/rtsRaces.js',
  '/src/data/rtsHeroes.js',
  '/src/data/rtsStoryMissions.js',
  '/src/data/rtsClansCast.js',
  '/src/data/wowAscensionCast.js',
  '/src/data/pettyUngodlinessCards.js',
  '/src/data/creatureCrushCards.js',
  '/src/data/sanctuaryNurseContent.js',
  '/src/data/socialAndBands.js',
  '/src/data/spireDeck.js',
  '/src/data/storyArcade.js',
  '/src/data/boggleDictionary.js',
  '/src/data/nbaHangtimeLegends.js',
  '/src/engine/allyHypeAnnouncer.js',
  '/src/engine/characterReactionVoice.js',
  '/src/engine/gameVoiceProfiles.js',
  '/src/engine/germanVoiceLines.js',
  '/src/engine/ilonggoSpeechChecker.js',
  '/src/engine/arenaSeatInput.js',
  '/src/engine/audio.js',
  '/src/engine/autoTime.js',
  '/src/engine/autoBalanceTelemetry.js',
  '/src/engine/charAutoResolve.js',
  '/src/engine/comfortProfile.js',
  '/src/engine/conduct.js',
  '/src/engine/controlBindings.js',
  '/src/engine/conscienceEngine.js',
  '/src/engine/coopSync.js',
  '/src/engine/coupleHarmony.js',
  '/src/engine/creator.js',
  '/src/engine/deviceProfile.js',
  '/src/engine/deviceSync.js',
  '/src/engine/difficulty.js',
  '/src/engine/dynamicVoiceGenerator.js',
  '/src/engine/empireSim.js',
  '/src/engine/expressWeek.js',
  '/src/engine/fullscreen.js',
  '/src/engine/gamepad.js',
  '/src/engine/guestWorldSync.js',
  '/src/engine/languagePreferences.js',
  '/src/engine/hearthstone2v2Engine.js',
  '/src/engine/magic2v2Engine.js',
  '/src/engine/creatureCrushEngine.js',
  '/src/engine/mastery.js',
  '/src/engine/megaVenturesSim.js',
  '/src/engine/minigameAssists.js',
  '/src/engine/offlineSync.js',
  '/src/engine/onlineCoopMinigame.js',
  '/src/engine/ownershipLedger.js',
  '/src/engine/partyManager.js',
  '/src/engine/playerSkillOptimizer.js',
  '/src/engine/saveSlots.js',
  '/src/engine/seasonThemes.js',
  '/src/engine/simulation.js',
  '/src/engine/socialBandSim.js',
  '/src/engine/spireEngine.js',
  '/src/engine/stageCanvas.js',
  '/src/engine/state.js',
  '/src/engine/teamArenaMmr.js',
  '/src/engine/velvetAudioStudioEngine.js',
  '/src/engine/velvetVisualFx.js',
  '/src/engine/velvetWebGl3d.js',
  '/src/engine/character3dBuilder.js',
  '/src/engine/gameViewportFitter.js',
  '/src/engine/hollywoodFx.js',
  '/src/engine/zimmerOrchestra.js',
  '/src/engine/xboxSplitscreen.js',
  '/src/engine/voice.js',
  '/src/engine/worldModeration.js',
  '/src/engine/worldPortal.js',
  '/src/engine/worldPresence.js',
  '/src/ui/aiCompanionPicker.js',
  '/src/ui/arena2v2Games.js',
  '/src/ui/arena2v2Games2.js',
  '/src/ui/boggle2v2Game.js',
  '/src/ui/autoTimeViews.js',
  '/src/ui/balanceLabViews.js',
  '/src/ui/charReactionViews.js',
  '/src/ui/conscienceViews.js',
  '/src/ui/coopInteractiveViews.js',
  '/src/ui/coupleCoopGames.js',
  '/src/ui/coupleHarmonyViews.js',
  '/src/ui/creatorViews.js',
  '/src/ui/deviceSyncViews.js',
  '/src/ui/empireViews.js',
  '/src/ui/everydayMasteryViews.js',
  '/src/ui/fetzerArcadeVault.js',
  '/src/ui/kartAndSkate3d.js',
  '/src/ui/fetzerPartyAndFamily.js',
  '/src/ui/eventShowcase.js',
  '/src/ui/gameLauncherViews.js',
  '/src/ui/guestSyncViews.js',
  '/src/ui/hearthstone2v2Game.js',
  '/src/ui/fifa3dGame.js',
  '/src/ui/wowDungeons3d.js',
  '/src/ui/brickAndStrategyGames.js',
  '/src/ui/chessSudokuChoreGames.js',
  '/src/ui/realLifeTasksViews.js',
  '/src/ui/soulCalibur3dGame.js',
  '/src/ui/castingStudio3dGame.js',
  '/src/ui/pettyUngodlinessGame.js',
  '/src/ui/creatureCrushDcgGame.js',
  '/src/ui/motorsport3dGame.js',
  '/src/ui/rocketLeague3dGame.js',
  '/src/ui/nbaHangtime3dArt.js',
  '/src/ui/nbaHangtime3dGame.js',
  '/src/ui/puzzleFighter2v2Game.js',
  '/src/ui/pacman256Game.js',
  '/src/ui/trackmania3dGame.js',
  '/src/ui/magic2v2Game.js',
  '/src/ui/juice.js',
  '/src/ui/kawaiiArcadeArt.js',
  '/src/ui/leaderboardViews.js',
  '/src/ui/matchmakingModal.js',
  '/src/ui/megaVenturesViews.js',
  '/src/ui/minigames.js',
  '/src/ui/offlineSyncViews.js',
  '/src/ui/sanctuaryViews.js',
  '/src/ui/socialBandViews.js',
  '/src/ui/spireViews.js',
  '/src/ui/spokenLanguageModal.js',
  '/src/ui/storyArcadeGames.js',
  '/src/ui/vaseSmasherArt.js',
  '/src/ui/vaseSmasherGame.js',
  '/src/ui/velvetBdsmMinigames.js',
  '/src/ui/velvetMusicVideoEditor.js',
  '/src/ui/velvetRapAudioStudio.js',
  '/src/ui/velvetStudioSuite.js',
  '/src/ui/victoryVideoStudio.js',
  '/src/ui/views.js',
  '/src/ui/worldLobbyViews.js',
  '/src/ui/worldModerationViews.js',
  '/src/ui/worldPortalViews.js',
  '/assets/images/amara.jpg',
  '/assets/images/bg_casting.jpg',
  '/assets/images/bg_karaoke.jpg',
  '/assets/images/bg_rooftop.jpg',
  '/assets/images/bg_theater.jpg',
  '/assets/images/camila.jpg',
  '/assets/images/camille.jpg',
  '/assets/images/damien.jpg',
  '/assets/images/elena.jpg',
  '/assets/images/freder.jpg',
  '/assets/images/freya.jpg',
  '/assets/images/graxdre.jpg',
  '/assets/images/isabela.jpg',
  '/assets/images/julian.jpg',
  '/assets/images/leo.jpg',
  '/assets/images/marcus.jpg',
  '/assets/images/mateo.jpg',
  '/assets/images/minjae.jpg',
  '/assets/images/nadia.jpg',
  '/assets/images/priya.jpg',
  '/assets/images/rafael.jpg',
  '/assets/images/sora.jpg',
  '/assets/images/talia.jpg',
  '/assets/images/valentina.jpg',
  '/assets/images/viktor.jpg',
  '/assets/images/zayn.jpg',
  '/assets/images/zuri.jpg',
  '/assets/images/portrait_printf.jpg',
  '/assets/images/portrait_gaulzi.jpg',
  '/assets/images/portrait_gm_fetzer_m.jpg',
  '/assets/images/portrait_gm_fetzer_f.jpg',
  '/assets/images/portrait_gm_molten_m.jpg',
  '/assets/images/portrait_gm_molten_f.jpg',
  '/assets/images/portrait_gm_amberdrake_m.jpg',
  '/assets/images/portrait_gm_amberdrake_f.jpg',
  '/assets/images/portrait_mt_zerfetzer_m.jpg',
  '/assets/images/portrait_mt_zerfetzer_f.jpg',
  '/assets/images/portrait_mt_zerfleischer_m.jpg',
  '/assets/images/portrait_mt_zerfleischer_f.jpg',
  '/assets/images/portrait_mt_soulreaver_m.jpg',
  '/assets/images/portrait_mt_soulreaver_f.jpg',
  '/assets/images/portrait_wow_alter_m.jpg',
  '/assets/images/portrait_wow_alter_f.jpg',
  '/assets/images/portrait_wow_ciara_f.jpg',
  '/assets/images/portrait_wow_ciara_m.jpg',
  '/assets/images/portrait_wow_chris_m.jpg',
  '/assets/images/portrait_wow_chris_f.jpg'
];

async function precacheCoreAssets() {
  const cache = await caches.open(CACHE_NAME);
  let cachedCount = 0;
  await Promise.allSettled(
    CORE_ASSETS.map(async (url) => {
      try {
        const resp = await fetch(url, { cache: 'no-cache' });
        if (resp && resp.ok) {
          await cache.put(url, resp.clone());
          cachedCount += 1;
        }
      } catch {}
    })
  );
  return cachedCount;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    precacheCoreAssets().then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'PRECACHE_ALL') {
    event.waitUntil(
      precacheCoreAssets().then((count) => {
        if (event.source && event.source.postMessage) {
          event.source.postMessage({ type: 'PRECACHE_DONE', count, total: CORE_ASSETS.length });
        }
      })
    );
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Never cache live API, auth gate, or dynamic generated Dream AI media — always hit network with session cookie!
  if (
    url.origin === self.location.origin &&
    (url.pathname.startsWith('/api/') ||
      url.pathname.startsWith('/_auth/') ||
      url.pathname.startsWith('/assets/dream_img_cache/') ||
      url.pathname.startsWith('/assets/tts_cache/'))
  ) {
    return;
  }

  // Opportunistic cache for Google Fonts so typography looks sharp offline too
  if (url.origin !== self.location.origin) {
    if (url.hostname.includes('fonts.googleapis.com') || url.hostname.includes('fonts.gstatic.com')) {
      event.respondWith(
        caches.match(req).then((cached) => {
          const net = fetch(req)
            .then((resp) => {
              if (resp && resp.ok) {
                const clone = resp.clone();
                caches.open(CACHE_NAME).then((c) => c.put(req, clone));
              }
              return resp;
            })
            .catch(() => cached);
          return cached || net;
        })
      );
    }
    return;
  }

  // Heavy media (portraits/backdrops): Cache-First for finalized portraits; never freeze temporary fallbacks or auth redirects!
  if (url.pathname.startsWith('/assets/images/')) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req, { credentials: 'same-origin' }).then((resp) => {
          const ct = String(resp.headers.get('Content-Type') || '').toLowerCase();
          if (resp && resp.ok && !resp.redirected && ct.startsWith('image/') && resp.headers.get('X-Portrait-Fallback') !== '1') {
            const clone = resp.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, clone));
          }
          return resp;
        });
      })
    );
    return;
  }

  // App shell, HTML, JS, CSS: Network-First so online always runs latest code, falling back cleanly to Cache offline!
  event.respondWith(
    fetch(req, { cache: 'no-store' })
      .then((resp) => {
        if (resp && resp.ok) {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((c) => {
            c.put(req, clone);
            if (url.pathname === '/') c.put('/index.html', resp.clone());
          });
        }
        return resp;
      })
      .catch(async () => {
        const cached = await caches.match(req, { ignoreSearch: true });
        if (cached) return cached;
        if (req.mode === 'navigate') {
          return (await caches.match('/index.html')) || (await caches.match('/'));
        }
        return new Response('Offline', { status: 503, statusText: 'Offline' });
      })
  );
});
