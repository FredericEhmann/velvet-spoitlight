// Velvet & Spotlight — Main App Controller

import { EVENT_TEMPLATES, KARAOKE_SONGS, MUSICAL_GENRES, VENUE_TIERS } from './data/industry.js';
import { getStoryArcadeById } from './data/storyArcade.js';
import { CHARACTERS } from './data/characters.js';
import { HANGOUT_SCENARIOS } from './data/hangouts.js';
import { COURT_EVENING_SCENARIOS } from './data/harem.js';
import { KARAOKE_ENCOUNTERS } from './data/karaokeEncounters.js';
import { getKinkById } from './data/kinkCatalog.js';
import { getEverydayById } from './data/everydayDynamics.js';
import { getActiveTrialMode, getTrialConfig, setTrialMode } from './engine/mastery.js';
import { getKawaiiHeroClass, setSelectedKawaiiHeroId } from './data/kawaiiHeroClasses.js';
import {
  abandonSpireRun,
  aiPlayCurrentHand,
  buySpireShopItem,
  claimSpireRewardCard,
  clearFinishedSpireRun,
  cyclePartySeatControl,
  cycleSpireSeatControlByIndex,
  endSpireTurn,
  enterSpireNode,
  fillSquadPreset,
  finishSpireEvent,
  hasAnyPlayableSpireCard,
  leaveSpireShop,
  pickSpireHeroClass,
  playSpireCard,
  resolveSpireEventChoice,
  restartSpireToLobby,
  setSpirePreset,
  setSpireTarget,
  simSpireCombat,
  startNewSpireRun,
  toggleDeckCard,
  togglePartyMember,
  useSpireCampfire,
  useSpirePotion
} from './engine/spireEngine.js';
import { applyGameOrientation, releaseGameOrientation } from './engine/screenOrientation.js';
import {
  cycleSeasonTheme,
  getActiveSeasonTheme,
  getSeasonButtonLabel,
  initGlobalSeasonOverlay
} from './engine/seasonThemes.js';
import {
  cycleVisualFxQuality,
  getVisualFxButtonLabel,
  initUniversalVisualFx
} from './engine/velvetVisualFx.js';
import { zimmerOrchestra } from './engine/zimmerOrchestra.js';
import { initHollywoodFx, triggerHollywoodOpeningSlate } from './engine/hollywoodFx.js';
import { initGameViewportFitter } from './engine/gameViewportFitter.js';
import {
  clearActiveMatchMmrBanner,
  recordArcadePlayForInput,
  recordMatchStreakOutcome,
  rollDynamicOpponentMmr,
  setActiveMatchMmrBanner,
  toggleArcadeGameDislikeForInput,
  toggleArcadeGameFavoriteForInput
} from './engine/teamArenaMmr.js';
import {
  announceAiDefeatReaction,
  announceAiHeroPickFlirt,
  announceAiLobbyFlirt,
  announceAiMatchStartFlirt,
  announceAiSearchingFlirt,
  announceAiVictorySuperFlirt,
  announceOpponentReaction,
  createAllyHypeSession,
  hasRecentlyVoicedOutcome,
  showAllyFlirtToast,
  speakAiFlirtTextNow,
  startUniversalGameHypeSession,
  stopUniversalGameHypeSession
} from './engine/allyHypeAnnouncer.js';
import { generateInteractionVoiceLine } from './engine/characterReactionVoice.js';
import {
  cleanupVictoryCelebrationVideo, mountVictoryCelebrationVideo } from './ui/victoryVideoStudio.js';
import {
  getActiveAiCompanion,
  getActivePartyContext,
  getRolledRandomAiAlly,
  inviteOnlinePlayerToParty,
  isRandomAiAllyMode,
  leaveCurrentParty,
  respondToPartyInvite,
  rollRandomAiAllyForGame,
  setGlobalRomancePref,
  setLocalDevicePlayers,
  syncPartyGameLaunch
} from './engine/partyManager.js';
import {
  openAiCompanionPickerOverlay,
  renderIncomingPartyInviteBanner
} from './ui/aiCompanionPicker.js';
import { getSpokenLanguagesSummaryLabel } from './engine/languagePreferences.js';
import { openSpokenLanguagesOverlay } from './ui/spokenLanguageModal.js';
import {
  adjustConscienceAndHeat,
  executeConscienceOperation,
  getConscienceProfile,
  getDueFutureRipples,
  processWeeklyConscienceTick,
  resolveFutureRippleChoice,
  runRedemptionCleanup
} from './engine/conscienceEngine.js';
import { bindSpireStatusTooltips, hideSpireStatusTooltip, renderSpireModal } from './ui/spireViews.js';
import { openBalanceLabOverlay } from './ui/balanceLabViews.js';
import { renderConscienceHubModal, renderFutureRippleModal } from './ui/conscienceViews.js';
import {
  cleanupArcadeMinigame,
  mountCoopBejeweledMinigame,
  mountCoopTennisMinigame,
  mountCoopTetrisMinigame,
  renderStoryArcadeHubModal
} from './ui/storyArcadeGames.js';
import { cleanupVaseSmasher, mountVaseSmasherGame } from './ui/vaseSmasherGame.js';
import { mountWordle2v2Game } from './ui/wordle2v2Game.js';
import { mountDust2Arena3d } from './ui/dust2Arena3d.js';
import { cleanupZergSwarmRts, mountZergSwarmRts } from './ui/zergSwarmRts.js';
import { mountMarioMakerCoop } from './ui/marioMakerCoop.js';
import { mountIlonggoLingo } from './ui/ilonggoLingoGame.js';
import { cleanupHearthstone2v2, mountHearthstone2v2Game } from './ui/hearthstone2v2Game.js';
import { cleanupFifa3d, mountFifa3dGame } from './ui/fifa3dGame.js';
import { cleanupWowDungeons3d, mountWowDungeons3d } from './ui/wowDungeons3d.js';
import { cleanupSoulCalibur3d, mountSoulCalibur3dGame } from './ui/soulCalibur3dGame.js';
import { cleanupCastingStudio3d, mountCastingStudio3dGame } from './ui/castingStudio3dGame.js';
import { cleanupPettyUngodliness, mountPettyUngodlinessGame } from './ui/pettyUngodlinessGame.js';
import { cleanupCreatureCrushDcg, mountCreatureCrushDcg } from './ui/creatureCrushDcgGame.js';
import {
  cleanupBrickAndStrategyGames,
  mountBrickBreaker2p,
  mountClashRoyale2v2,
  mountElementTd2v2,
  mountLegionTd2v2
} from './ui/brickAndStrategyGames.js';
import {
  cleanupChessSudokuChoreGames,
  mountChess2v2,
  mountChoreRush2v2,
  mountSudoku2v2
} from './ui/chessSudokuChoreGames.js';
import {
  addRealLifeTask,
  deleteRealLifeTask,
  getQuickTemplateByIndex,
  renderRealLifeTasksModal,
  toggleRealLifeTaskComplete
} from './ui/realLifeTasksViews.js';
import { cleanupMotorsport3d, mountFormula13dGame, mountGranTurismo3dGame } from './ui/motorsport3dGame.js';
import { cleanupRocketLeague3d, mountRocketLeague3dGame } from './ui/rocketLeague3dGame.js';
import { cleanupNbaHangtime3d, mountNbaHangtime3dGame } from './ui/nbaHangtime3dGame.js';
import { cleanupPacman256, mountPacman256Game } from './ui/pacman256Game.js';
import { cleanupTrackmania3d, mountTrackmania3dGame } from './ui/trackmania3dGame.js';
import { cleanupBoggle2v2, mountBoggle2v2Game } from './ui/boggle2v2Game.js';
import { cleanupMagic2v2, mountMagic2v2Game } from './ui/magic2v2Game.js';
import { cleanupVelvetDreamChat, mountVelvetDreamChat } from './ui/velvetDreamChat.js';
import { cleanupVelvetStudioSuite, mountVelvetStudioSuite } from './ui/velvetStudioSuite.js';
import {
  mountCoopJumpRunGame,
  mountHeartbeatHarmonyGame,
  mountMeriendaKitchenGame
} from './ui/coupleCoopGames.js';
import {
  mountBugBomber2v2,
  mountContra2v2,
  mountMvc2Arena2v2
} from './ui/arena2v2Games.js';
import {
  mountBabyPuzzleFighter2v2,
  mountPaperIo2v2,
  mountVelvetMoba2v2
} from './ui/arena2v2Games2.js';
import {
  mountAvoidingMemes,
  mountCrazyHangtime2v2,
  mountFetzerKart2v2,
  mountFetzerSkatepark,
  mountInfantryAmbush,
  mountVampireVelvet2v2
} from './ui/fetzerArcadeVault.js';
import {
  mountChessBrGame,
  mountCoupleJournalGame,
  mountFamilyHomePhotoSim,
  mountFetzerPartySuite,
  mountHashtagQuizGame,
  mountMixedDatingGame,
  mountOlympCardsGame,
  mountRhymeRoyaleGame,
  mountStoryTtsGame,
  mountTicTacNoGame
} from './ui/fetzerPartyAndFamily.js';
import {
  cleanupMatchmakingModal,
  fetchOpen2v2Matches,
  mountRemotePhoneP2Pad,
  open2v2MatchmakingLobby
} from './ui/matchmakingModal.js';
import { setActiveArenaMatch } from './engine/arenaSeatInput.js';
import { toggleCharEvilMode, toggleGlobalEvilMirror } from './data/evilAlterEgos.js';
import {
  ensureCoupleHarmony,
  resolveCoupleDilemma,
  togglePartnerAutoSim,
  togglePartnerMood,
  useGoldenTurnToken
} from './engine/coupleHarmony.js';
import { renderCoupleHarmonyHubModal } from './ui/coupleHarmonyViews.js';
import {
  buyScopedItem,
  ensureOwnershipLedger,
  setPlayingTogetherMode,
  toggleEquipScopedItem
} from './engine/ownershipLedger.js';
import { renderStartGameHubModal } from './ui/gameLauncherViews.js';
import {
  beginGuestWorldVisit,
  finishGuestVisitIntoHomeWorld,
  getActiveGuestVisit,
  initFreshUnsyncedGuestSeat,
  mergePassportIntoState,
  syncActivePassportTick
} from './engine/guestWorldSync.js';
import {
  applySyncedCharacterIntoHostWorld,
  assignCharacterToSlot,
  createCustomSaveSlot,
  exportCharacterStatusForSync,
  fetchPopularSaveSlots
} from './engine/saveSlots.js';
import { applyStarterVariantToNewSave, getCharacterVariantDef } from './data/characterVariants.js';
import {
  ensureLocalModerationLedger,
  fetchWorldModeration,
  getActionTypeMeta,
  getCachedWorldModeration,
  recordWorldAction,
  updateWorldModeration
} from './engine/worldModeration.js';
import { renderGuestVisitBanner, renderReturnHomeReceiptModal } from './ui/guestSyncViews.js';
import {
  applyAutoTimePreset,
  applyAwayAutoTimeCatchUp,
  ensureAutoTimeState,
  getAutoTimeDisplaySummary,
  resetCalendarPreserveProgress,
  spendPlayerStamina,
  tickAutoTime,
  toggleAutoTimePause,
  updateCustomAutoTime
} from './engine/autoTime.js';
import { renderAutoTimeModal } from './ui/autoTimeViews.js';
import { bindMgQolToolbar, getMinigameAssists, syncAllGameAudioButtons, updateMinigameAssists } from './engine/minigameAssists.js';
import {
  getOnlineCoopContext,
  renderActiveOnlineCoopBannerHtml,
  sendOnlineCoopPulse
} from './engine/onlineCoopMinigame.js';
import {
  autoPushBucketIfAllowed,
  canLocalBucketPull,
  canLocalBucketPush,
  fetchDeviceSyncSnapshot,
  getCachedDeviceSyncSnapshot,
  getDeviceSyncBucketDef,
  getLocalDeviceId,
  getSyncModeMeta,
  heartbeatDeviceSync,
  isLocalBucketSynced,
  normalizeSyncMode,
  pullPlayerBucketsToThisDevice,
  pushPlayerBucketsFromThisDevice,
  updateDeviceSyncPolicy
} from './engine/deviceSync.js';
import { enterFullscreen, initFullscreenListeners, syncFullscreenButtons, toggleFullscreen } from './engine/fullscreen.js';
import { applyComfortProfileToDom, getComfortProfile, updateComfortProfile } from './engine/comfortProfile.js';
import { HARANA_MERIENDA_SCENES, NURSE_TRIAGE_SCENARIOS } from './data/sanctuaryNurseContent.js';
import { renderHaranaDateModal, renderNurseTriageModal } from './ui/sanctuaryViews.js';
import { MILLIONAIRE_QUIZ_BANK, pickFreshMillionaireQuestions } from './data/megaVentures.js';
import {
  assignHeroPower,
  buyRealEstateProperty,
  ensureMegaVentures,
  processWeeklyMegaVenturesTick,
  produceTvOrMovieShow,
  runGymWorkout,
  runHeroMission,
  runPoliceOrCrimeOp,
  shipSoftwareProduct,
  takeRomanticTrip,
  toggleHeroSquadMember,
  togglePropertyRentMode,
  upgradeNursingHome
} from './engine/megaVenturesSim.js';
import { MILLIONAIRE_LADDER, renderMillionaireQuizModal } from './ui/megaVenturesViews.js';
import {
  CLUB_DISCIPLINES,
  GAME_PLATFORMS,
  SHOW_FORMATS,
  WRESTLING_STIPULATIONS,
  pickQuizQuestions
} from './data/empire.js';
import {
  buyWrestlingTitle,
  foundClub,
  playClubTournament,
  releaseIndieGame,
  runMyGMShow,
  runStudioShow,
  restWrestlerInMyGM,
  toggleCastAlignment,
  trainClubSkill,
  updateWrestlingBrand,
  upgradeClubCoach,
  upgradeGameEngine,
  upgradeWrestlingAsset
} from './engine/empireSim.js';
import { renderEmpireHub, renderEmpireResultModal, renderPrepQuizModal } from './ui/empireViews.js';
import {
  CUSTOM_STAT_BUDGET,
  CUSTOM_STAT_MAX,
  CUSTOM_STAT_MIN,
  SPECIALIZATION_PRESETS,
  activateVenueById,
  balanceCustomStats,
  createCustomCharacter,
  createCustomDiscipline,
  createCustomLocation,
  createCustomRole,
  createCustomShow,
  createCustomStageSet,
  deleteCustomItem,
  exportWorldBlueprint,
  getSpecializationDef,
  hydrateCustomContent,
  importWorldBlueprint,
  resizeImageFile
} from './engine/creator.js';
import { getConductProfile, recordConduct } from './engine/conduct.js';
import { autoPlayWeeks, buildExpressQuizResult } from './engine/expressWeek.js';
import { renderCreatorStudio, renderExpressDigestModal } from './ui/creatorViews.js';
import { GROUP_MEETING_SCENARIOS, THREESOME_SCENARIOS, buildPersonalStoryChapter } from './data/socialAndBands.js';
import {
  coachBandDrill,
  meetBand,
  resolveGroupMeetingChoice,
  resolvePersonalStoryChoice,
  resolveThreesomeChoice,
  runBandShowcaseGig,
  setSupergroupLineup
} from './engine/socialBandSim.js';
import {
  renderGroupMeetingModal,
  renderPersonalStoryModal,
  renderThreesomeSceneModal,
  renderThreesomeSetupModal
} from './ui/socialBandViews.js';
import { audio } from './engine/audio.js';
import { voice } from './engine/voice.js';
voice.registerCharacterVoiceProfiles(CHARACTERS);
import { gamepad } from './engine/gamepad.js';
import { coopSync } from './engine/coopSync.js';
import { applyDeviceProfileToDom, getDeviceProfile, setDeviceProfileOverride } from './engine/deviceProfile.js';
import { offlineSync } from './engine/offlineSync.js';
import { worldPortal } from './engine/worldPortal.js';
import { worldPresence } from './engine/worldPresence.js';
import { renderOfflineSyncModal } from './ui/offlineSyncViews.js';
import { renderWorldPortalModal } from './ui/worldPortalViews.js';
import {
  renderIncomingDateBanner,
  renderIncomingInviteBanner,
  renderIncomingSessionInviteBanner,
  renderPlayerDateComposerModal,
  renderPlayerDateResultModal,
  renderWorldLobbyModal
} from './ui/worldLobbyViews.js';
import { COUCH_COOP_SCENES } from './data/coopScenes.js';
import {
  renderCharacterPickerModal,
  renderCouchCoopBar,
  renderSameScreenCoopSceneModal
} from './ui/coopInteractiveViews.js';
import {
  buildManualReactionOptions,
  renderCharReactionControlModal,
  renderDailyAutoReactionsDigestModal,
  renderPendingCharReactionsBanner
} from './ui/charReactionViews.js';
import {
  collectDuePendingReactions,
  getLocalDayKey,
  predictAdaptiveAutoReaction,
  recordWorldDecision
} from './engine/charAutoResolve.js';
import { StageCanvas } from './engine/stageCanvas.js';
import { recordTaskAndCheckRewards } from './data/milestones.js';
import { cycleDifficultyMode, getActiveMmrDeviceKey, getAllLocalComboTasksPayload, getAllTaskMmrs, getDifficultyProfile, getGlobalTopComboMmrList, getTaskComboMmrList, getTaskMmrEntry, mergeDifficultyUpward } from './engine/difficulty.js';
import { getPlayerPublicRankSummary, renderMinigameLeaderboardsModal } from './ui/leaderboardViews.js';
import {
  getActivePlayerSkillProfile,
  getCoopTeamSkillOptimization,
  getMinigameCalibrationForPlayer
} from './engine/playerSkillOptimizer.js';
import {
  burstGoldConfetti,
  burstThemedParticles,
  getBossRank,
  pulseHudMetric,
  screenAuraFlash,
  screenPunch,
  showCompletionRibbon,
  spawnFloater,
  triggerBossCelebration
} from './ui/juice.js';
import {
  advanceWeek,
  getActiveActionsLeft,
  getActivePersonaDef,
  getActivePlayerKey,
  getActivePlayerObj,
  getActiveRelStyle,
  getCharBond,
  getCourtMembers,
  getPendingReactionsForChar,
  getPlayerPersonaDef,
  getVenue,
  isCharAutoReact,
  isRomanticEligible,
  loadState,
  logEvent,
  migrateState,
  onLocalStateSaved,
  practiceSelfPersona,
  queuePendingCharReaction,
  removePendingCharReaction,
  resetState,
  saveState,
  setActiveSaveWorld,
  setPlayerPersona,
  toggleCharAutoReact
} from './engine/state.js';
import {
  applyMinigameReward,
  celebrateCoupleNight,
  createMusicalProduction,
  getCharDef,
  getKaraokeGuestsTonight,
  inviteToCourt,
  leaveCourt,
  premiereMusical,
  rehearseMusical,
  resolveCourtEveningChoice,
  resolveDateChoice,
  resolveHangoutChoice,
  resolveKaraokeSocialChoice,
  runCastingSubmission,
  runKaraokeNight,
  runLiveEvent,
  signArtist,
  simAllWeeklyMinigames,
  simulateMinigame
} from './engine/simulation.js';
import {
  cleanupActiveMinigame,
  mountCastingMinigame,
  mountFriendshipMinigame,
  mountKaraokeMinigame,
  mountRomanceMinigame,
  mountShowtimeMinigame
} from './ui/minigames.js';
import {
  cleanupBdsmMinigame,
  mountCommandAftercareMinigame,
  mountSensoryMinigame,
  mountShibariMinigame,
  mountUniversalKinkMinigame,
  renderKinkPlaygroundModal
} from './ui/velvetBdsmMinigames.js';
import {
  cleanupEverydayMinigame,
  mountEverydayDynamicsMinigame,
  renderEverydayDynamicsHubModal,
  renderMasteryDojoModal
} from './ui/everydayMasteryViews.js';
import { cleanupEventShowcase, mountEventShowcaseCanvas } from './ui/eventShowcase.js';
import {
  renderCasting,
  renderCharDossierModal,
  renderCoopHubModal,
  renderCourtEveningModal,
  renderCourtInviteModal,
  renderDashboard,
  renderDateModal,
  renderDating,
  renderEventShowcaseModal,
  renderEvents,
  renderHangoutModal,
  renderKaraoke,
  renderKaraokeEncounterModal,
  renderMinigameResultModal,
  renderMusicals,
  renderOnboardingModal,
  renderPlaybook,
  renderPremiereModal
} from './ui/views.js';

setActiveSaveWorld(worldPortal.getActiveWorldId());
let state = loadState();
hydrateCustomContent(state);
let currentTab = 'dashboard';
const ui = {
  karaokeSong: KARAOKE_SONGS[0].id,
  karaokeArtist: 'elena',
  lastKaraokeResult: null,
  castingBrief: null,
  castingSelected: [],
  eventBudgetIdx: 1,
  eventHeadliner: 'damien',
  eventCoStar: '',
  lastEventResult: null,
  musGenre: MUSICAL_GENRES[0].id,
  musStaging: 'minimalist',
  musTitle: MUSICAL_GENRES[0].suggestedTitles[0],
  musLead: 'elena',
  musCoLead: 'damien',
  musAntag: 'sora',
  continentFilter: 'All',
  empireSubTab: 'mygm',
  gmOpenerA: 'elena',
  gmOpenerB: 'damien',
  gmOpenerStip: 'singles',
  gmMainA: 'sora',
  gmMainB: 'nadia',
  gmMainStip: 'singles',
  gmPromoType: 'callout',
  gmPromoSpeaker: 'sora',
  gmPromoTarget: 'nadia',
  gmTitleId: '',
  showFormatId: 'idol-casting',
  showTitle: '',
  showHostId: 'elena',
  showStarAId: 'damien',
  showStarBId: 'sora',
  gameTitle: '',
  gameGenreId: 'rts-sim',
  gamePlatformId: 'pc',
  gameSliders: { gameplay: 40, story: 18, graphics: 24, audio: 18 },
  gameVoiceA: 'elena',
  gameVoiceB: 'damien',
  clubDisciplineId: 'starforge2',
  clubRivalIdx: 0,
  creatorSubTab: 'characters',
  creatorCharSpec: SPECIALIZATION_PRESETS[0].id,
  creatorCharStats: { ...SPECIALIZATION_PRESETS[0].stats },
  creatorCharPortrait: '',
  creatorLocBackdrop: '',
  selectedBandId: 'velvet-echoes',
  worldLobbyTab: 'chat',
  dmPeerId: '',
  leaderboardGame: 'karaoke',
  kinkRole: 'auto',
  everydayRole: 'dominant',
  dojoFilter: 'all',
  spireLobbyTab: 'party',
  conscienceCrew: ['elena', 'damien', 'sora', 'marcus'],
  arcadePartnerId: 'elena',
  arcadeStakes: 'romance',
  coupleTab: 'sanctuary',
  coupleDilemmaIdx: 0,
  coupleP1Pick: null,
  coupleP2Pick: null,
  coupleSecret: false,
  coupleResolution: null,
  startHubTab: 'start',
  hsDiscipline: 'karaoke',
  invPlayerKey: 'p1',
  invCharId: 'elena',
  slotCharId: 'elena',
  guardWorldId: null,
  deviceSyncPlayerKey: 'p1'
};

let activeQuizSession = null;
let activeMgContext = null;
let activeTriadCtx = null;
let activeCoopSceneSession = null;
let activeManualReaction = null;
let coopSceneCursor = 0;
let worldLobbyOpen = false;
let offlineSyncModalOpen = false;
let leaderboardModalOpen = false;
let lastLeaderboardSig = '';
let lastWorldLobbySig = '';
let lastInviteSig = '';
let latestOpen2v2Match = null;
let lastOpen2v2FetchTs = 0;

function renderOpen2v2MatchBannerHtml(match) {
  if (!match?.matchId) return '';
  const hostName = escHtml(match.seats?.blue1?.name || 'Partner');
  const gameTitle = escHtml(match.gameTitle || match.gameId || '2v2 Arena');
  const statusLabel = match.status === 'waiting'
    ? `⏳ Matchmaking (${Math.max(0, Number(match.remainingSec || 0)).toFixed(0)}s)`
    : '⚔️ LIVE 2v2 MATCH';
  return `
    <div class="mini-card between" style="padding:9px 14px;gap:10px;flex-wrap:wrap;border-color:rgba(255,148,200,0.85);background:linear-gradient(135deg, rgba(64,16,58,0.96), rgba(18,16,46,0.96));box-shadow:0 0 22px rgba(244,114,182,0.35);">
      <div class="row" style="gap:9px;align-items:center;flex-wrap:wrap;">
        <span class="tag tag-gold" style="font-size:0.66rem;">${statusLabel}</span>
        <strong style="font-size:0.86rem;color:#fff7fb;">📱 ${hostName} is playing ${gameTitle} 2v2!</strong>
        <span class="dim" style="font-size:0.74rem;">Tap to grab Player 2 (GraxDRE) right on this phone!</span>
      </div>
      <button class="btn btn-gold btn-xs" data-join-2v2-pad="${escHtml(match.matchId)}">📱 Join as Phone 2 (P2)!</button>
    </div>`;
}

onLocalStateSaved((wid, savedState, note) => {
  offlineSync.markLocalChange(wid, savedState, note);
  const activeVisit = getActiveGuestVisit();
  if (activeVisit?.active && activeVisit.hostWorldId === wid) {
    syncActivePassportTick(savedState);
  }
});

function getDeviceTvMode() {
  try {
    return localStorage.getItem('velvet_device_tv_mode') === '1';
  } catch {
    return false;
  }
}

function setDeviceTvMode(on) {
  try {
    localStorage.setItem('velvet_device_tv_mode', on ? '1' : '0');
  } catch {}
}

function getMyWorldName() {
  return worldPresence.getDisplayName(getActivePlayerObj(state)?.name || state.playerName || 'Guest');
}

const stageCanvas = new StageCanvas(document.getElementById('stage-canvas'));
stageCanvas.start();

const NAV_ITEMS = [
  { id: 'dashboard', icon: '✦', label: 'Studio Hub', short: 'Hub' },
  { id: 'arcade', icon: '🕹️', label: 'All Games Arcade', short: 'Arcade' },
  { id: 'karaoke', icon: '🎤', label: 'Karaoke Host', short: 'Karaoke' },
  { id: 'casting', icon: '🎬', label: 'Casting Agency', short: 'Casting' },
  { id: 'events', icon: '🥂', label: 'Event Ops', short: 'Events' },
  { id: 'musicals', icon: '🎭', label: 'Musicals', short: 'Musicals' },
  { id: 'empire', icon: '🏆', label: 'GM & Empire', short: 'Empire' },
  { id: 'dating', icon: '💫', label: 'Cast & Bonds', short: 'Cast' },
  { id: 'playbook', icon: '📖', label: 'Real-Life Playbook', short: 'Guide' }
];

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function syncCoopPush(note = '') {
  if (!canLocalBucketPush(getActivePlayerKey(state), 'world_state')) return;
  if (state.coop?.enabled && coopSync.enabled) {
    coopSync.pushState(state, note);
  }
}

function preserveActiveSpireRun(prevState, nextState) {
  if (!prevState || !nextState) return;
  const prevEpoch = Number(prevState.spireMeta?.runEpoch || 0);
  const remEpoch = Number(nextState.spireMeta?.runEpoch || 0);
  const prevSpire = prevState.spireRun || null;
  const remSpire = nextState.spireRun || null;
  const inSpireLobby = Boolean(document.querySelector('#modal-root:not(.hidden) .sts2-lobby-modal'));

  // Always preserve newer hero/party selection made in the Spire Lobby!
  const prevPartyAt = Number(prevState.spireMeta?.partyUpdatedAt || 0);
  const remPartyAt = Number(nextState.spireMeta?.partyUpdatedAt || 0);
  if (prevPartyAt > remPartyAt && prevState.spireMeta?.partyConfig) {
    if (!nextState.spireMeta) nextState.spireMeta = { ...prevState.spireMeta };
    else {
      nextState.spireMeta.partyConfig = prevState.spireMeta.partyConfig;
      nextState.spireMeta.partyUpdatedAt = prevPartyAt;
    }
  }

  // If the user is actively picking heroes in the Spire Lobby, NEVER resurrect an old run!
  if (inSpireLobby && !prevSpire) {
    nextState.spireRun = null;
    if (nextState.spireMeta) nextState.spireMeta.runEpoch = Math.max(prevEpoch, remEpoch);
    return;
  }

  // Strict monotonic runEpoch wins unconditionally (even when prevSpire is null after Restart/End Run!)
  if (prevEpoch > remEpoch) {
    nextState.spireRun = prevSpire;
    if (nextState.spireMeta) nextState.spireMeta.runEpoch = prevEpoch;
    return;
  }
  if (remEpoch > prevEpoch) return;

  // Equal epoch -> only keep local if it's the SAME live run and ahead!
  if (!prevSpire || ['victory', 'defeat'].includes(prevSpire.status)) return;
  const sameRun = remSpire && prevSpire.id && remSpire.id === prevSpire.id;
  const localAhead =
    !remSpire ||
    (sameRun && (
      (prevSpire.status === 'combat' && remSpire.status !== 'combat') ||
      ((prevSpire.cardsPlayed || 0) >= (remSpire.cardsPlayed || 0) && (prevSpire.floor || 0) >= (remSpire.floor || 0))
    )) ||
    ((prevSpire.createdAt || 0) > (remSpire?.createdAt || 0));
  if (localAhead) {
    nextState.spireRun = prevSpire;
  }
}

function isLiveMinigameActive() {
  return Boolean(
    document.querySelector('#modal-root:not(.hidden) .mg-canvas, #modal-root:not(.hidden) .mg-cute-stage, #modal-root:not(.hidden) .vd-modal')
  );
}

function applyRemoteCoopState(remoteState, note) {
  if (!remoteState || typeof remoteState !== 'object') return;
  if (!canLocalBucketPull(getActivePlayerKey(state), 'world_state')) return;
  const prevStateSnap = {
    spireRun: state?.spireRun || null,
    spireMeta: state?.spireMeta ? { ...state.spireMeta } : null,
    difficulty: state?.difficulty || null
  };
  const preferredRole =
    coopSync.deviceRole === 'p2' || coopSync.deviceRole === 'p1'
      ? coopSync.deviceRole
      : state.coop?.activePlayer || 'p1';
  state = migrateState(remoteState);
  if (prevStateSnap.difficulty && state.difficulty) {
    mergeDifficultyUpward(state.difficulty, prevStateSnap.difficulty);
  }
  preserveActiveSpireRun(prevStateSnap, state);
  hydrateCustomContent(state);
  if (state.coop) {
    state.coop.activePlayer = preferredRole;
  }
  saveState(state, worldPortal.getActiveWorldId(), { skipSyncMark: true });
  if (!isLiveMinigameActive()) {
    renderView();
  }
  // Sync runs silently in the background so partner sync toasts never pop over gameplay!
}

function startWifiCoopSync() {
  if (!coopSync.enabled) {
    coopSync.startPolling({
      onRemoteState: (remoteState, note) => applyRemoteCoopState(remoteState, note)
    });
  }
}

function switchActivePlayer(targetKey, silent = false, skipViewRender = false) {
  if (!state.coop?.enabled) return;
  const current = getActivePlayerKey(state);
  const next = targetKey === 'toggle' ? (current === 'p1' ? 'p2' : 'p1') : targetKey === 'p2' ? 'p2' : 'p1';
  if (next === current) return;
  state.coop.activePlayer = next;
  saveState(state);
  if (skipViewRender) {
    renderHud();
  } else {
    renderView(true);
  }
  if (!silent) {
    const actor = getActivePlayerObj(state);
    audio.playClick();
    toast(`${next === 'p2' ? '💎' : '👑'} Active Co-Founder: ${actor.name} (${getActiveActionsLeft(state)}/${actor.maxActions || 3} slots)`);
  }
}

async function openCoopHub() {
  if (!coopSync.networkInfo) {
    await coopSync.fetchNetworkInfo();
  }
  openModal(
    renderCoopHubModal(state, {
      networkInfo: coopSync.networkInfo,
      deviceRole: coopSync.deviceRole,
      activeDevices: coopSync.activeDevices,
      gamepadCount: gamepad.getCount(),
      tvOn: getDeviceTvMode()
    })
  );
}

async function openWorldPortal(lockedWorld = null) {
  worldLobbyOpen = false;
  offlineSyncModalOpen = false;
  lastWorldLobbySig = '';
  if (!coopSync.networkInfo && offlineSync.canReachServer()) {
    await coopSync.fetchNetworkInfo();
  }
  const worlds = offlineSync.canReachServer() ? await worldPortal.fetchWorlds() : worldPortal.worlds;
  openModal(
    renderWorldPortalModal({
      worlds,
      activeWorldId: worldPortal.getActiveWorldId(),
      activeWorldMeta: worldPortal.activeWorldMeta,
      networkInfo: coopSync.networkInfo,
      lockedWorld
    })
  );
}

function updateSyncHudButton(snap = null) {
  const s = snap || offlineSync.getStatus();
  const btn = document.getElementById('btn-sync-status');
  if (btn) {
    if (s.syncing) {
      btn.textContent = '🔄 Syncing…';
      btn.className = 'btn btn-gold btn-sm';
      btn.title = 'Syncing local progress with Velvet server…';
    } else if (!s.online) {
      btn.textContent = s.totalUnsynced > 0 ? `✈️ Offline (${s.totalUnsynced})` : '✈️ Offline';
      btn.className = 'btn btn-primary btn-sm';
      btn.title = 'Playing offline locally — progress will auto-sync once back on the server network!';
    } else if (s.totalUnsynced > 0) {
      btn.textContent = `🟡 Sync (${s.totalUnsynced})`;
      btn.className = 'btn btn-gold btn-sm';
      btn.title = `${s.totalUnsynced} local change(s) syncing with server`;
    } else {
      btn.textContent = '📶 Synced';
      btn.className = 'btn btn-ghost btn-sm';
      btn.title = 'Connected & synced with Velvet server — click for Offline Play & Sync Hub';
    }
  }
  const lobbyBtn = document.getElementById('btn-world-lobby');
  if (lobbyBtn && !s.online) {
    lobbyBtn.textContent = '✈️ Local Mode';
    lobbyBtn.classList.remove('btn-primary');
    lobbyBtn.classList.add('btn-ghost');
  }
}

function openOfflineSyncHub() {
  worldLobbyOpen = false;
  leaderboardModalOpen = false;
  const wid = worldPortal.getActiveWorldId();
  openModal(
    renderOfflineSyncModal({
      status: offlineSync.getStatus(wid),
      activeWorldMeta: worldPortal.activeWorldMeta,
      networkInfo: coopSync.networkInfo,
      state,
      outbox: (offlineSync.meta?.outbox || []).filter((x) => x.worldId === wid)
    })
  );
  offlineSyncModalOpen = true;
}

offlineSync.onStatusChange((snap) => {
  updateSyncHudButton(snap);
  if (offlineSyncModalOpen && !document.activeElement?.matches('input, textarea, select')) {
    const modalRoot = document.getElementById('modal-root');
    if (modalRoot && !modalRoot.classList.contains('hidden')) {
      openOfflineSyncHub();
    }
  }
});

async function enterSelectedWorld(worldId, meta = null, { isNewlyCreated = false, starterVariantId = null } = {}) {
  const prevPlayerName = state.playerName || 'Alex';
  const prevRomancePref = state.romancePref || 'everyone';
  const prevRelStyle = state.relationshipStyle || 'velvet-court';
  saveState(state);

  coopSync.resetForWorld();
  worldPortal.setActiveWorld(worldId, meta);
  setActiveSaveWorld(worldId);

  try {
    const url = new URL(window.location.href);
    if (worldId === 'main') url.searchParams.delete('world');
    else url.searchParams.set('world', worldId);
    window.history.replaceState({}, '', url.toString());
  } catch {}

  state = loadState(worldId);
  const pulled = await coopSync.pullInitialState();
  if (pulled?.locked) {
    await openWorldPortal(meta || { id: worldId, name: worldId });
    return false;
  }

  if (!isNewlyCreated && !state.started && pulled?.state) {
    state = migrateState(pulled.state);
    state.started = true;
  } else if (!state.started) {
    state.playerName = prevPlayerName;
    state.romancePref = prevRomancePref;
    state.relationshipStyle = prevRelStyle;
    if (state.coop?.players?.p1) {
      state.coop.players.p1.name = prevPlayerName;
      state.coop.players.p1.romancePref = prevRomancePref;
      state.coop.players.p1.relationshipStyle = prevRelStyle;
    }
    if (meta?.name && worldId !== 'main') {
      state.studioName = meta.name;
    }
    if (isNewlyCreated && starterVariantId) {
      applyStarterVariantToNewSave(state, starterVariantId);
    }
    state.started = true;
  }
  hydrateCustomContent(state);
  saveState(state, worldId);

  worldPresence.resetForWorld();
  await worldPresence.beat();
  if (state.coop?.enabled) {
    startWifiCoopSync();
    syncCoopPush(`Entered world "${meta?.name || worldId}"`);
  }

  closeModal();
  renderView(true);
  const wm = worldPortal.activeWorldMeta || meta || { name: worldId, icon: '🌍', isPrivate: false };
  celebrateTask({
    badge: isNewlyCreated
      ? wm.isPrivate
        ? '🔒 PRIVATE WORLD CREATED'
        : '🌍 NEW WORLD LAUNCHED'
      : wm.isPrivate
      ? '🔓 ENTERED PRIVATE WORLD'
      : '🌍 ENTERED WORLD',
    title: `${wm.icon || '🌍'} ${wm.name}`,
    chips: [wm.isPrivate ? '🔒 Password-Protected' : '🌐 Open World', `Week ${state.week}`, `💵 $${state.cash.toLocaleString()}`],
    category: 'empire',
    theme: wm.isPrivate ? 'romance' : 'gold',
    sound: isNewlyCreated ? 'create' : 'trophy',
    rumble: 'big'
  });
  runDailyAutoReactionSweep({ forceEndOfDay: false, triggerReason: `New Day in ${wm.name}`, showModal: true });
  return true;
}

let cachedStartHubWorlds = [];
async function openStartGameHub(tab = null) {
  ensureOwnershipLedger(state);
  if (tab) ui.startHubTab = tab;
  const activeCharDef = getActivePersonaDef(state);
  if (activeCharDef && !ui.invCharId) ui.invCharId = activeCharDef.id;
  if (activeCharDef && !ui.slotCharId) ui.slotCharId = activeCharDef.id;
  if (ui.startHubTab === 'saveslots' || ui.startHubTab === 'worldsync') {
    await fetchPopularSaveSlots();
  }
  if (ui.startHubTab === 'worldsync' || ui.startHubTab === 'worldguard' || cachedStartHubWorlds.length === 0) {
    try {
      const list = await worldPortal.fetchWorlds();
      if (Array.isArray(list) && list.length > 0) cachedStartHubWorlds = list;
    } catch {}
  }
  const curWid = worldPortal.getActiveWorldId();
  const guardWid = ui.guardWorldId || curWid;
  let modSnap = getCachedWorldModeration(guardWid);
  if (ui.startHubTab === 'worldguard') {
    modSnap = await fetchWorldModeration(guardWid);
  }
  const dsPk = ui.deviceSyncPlayerKey || getActivePlayerKey(state) || 'p1';
  let dsSnap = getCachedDeviceSyncSnapshot();
  if (ui.startHubTab === 'devicesync') {
    await heartbeatDeviceSync({
      playerKey: getActivePlayerKey(state),
      playerName: getMyWorldName(),
      worldId: curWid
    });
    dsSnap = await fetchDeviceSyncSnapshot(dsPk);
    if (!coopSync.networkInfo) {
      await coopSync.fetchNetworkInfo();
    }
  }
  const curMeta = cachedStartHubWorlds.find((w) => w.id === curWid) || worldPortal.activeWorldMeta;
  openModal(
    renderStartGameHubModal(state, {
      tab: ui.startHubTab || 'start',
      selectedDiscipline: ui.hsDiscipline || 'karaoke',
      invPlayerKey: ui.invPlayerKey || 'p1',
      invCharId: ui.invCharId || 'elena',
      slotCharId: ui.slotCharId || 'elena',
      worlds: cachedStartHubWorlds,
      onlinePeers: worldPresence.snapshot?.globalOnline || [],
      currentWorldId: curWid,
      currentWorldName: curMeta?.name || state.studioName || curWid,
      guardWorldId: guardWid,
      modSnapshot: modSnap,
      deviceSyncPlayerKey: dsPk,
      deviceSyncSnapshot: dsSnap,
      networkInfo: coopSync.networkInfo
    })
  );
}

async function enterHostWorldAsGuest({ hostWorldId, hostWorldName = '', hostName = 'Host', password = '', syncMode = 'synced' }) {
  if (!hostWorldId) return false;
  const curWid = worldPortal.getActiveWorldId();
  if (hostWorldId === curWid) {
    toast('You are already playing in this world!');
    return false;
  }
  const isUnsynced = syncMode === 'unsynced';

  // Unlock if private / verify join token first
  const joinRes = await worldPortal.joinWorld(hostWorldId, password);
  if (joinRes?.error) {
    audio.playWarning();
    toast(joinRes.error);
    return false;
  }
  const targetMeta = joinRes?.world || cachedStartHubWorlds.find((w) => w.id === hostWorldId) || { id: hostWorldId, name: hostWorldName || hostWorldId, icon: '🌍' };
  const curMeta = cachedStartHubWorlds.find((w) => w.id === curWid) || worldPortal.activeWorldMeta || { id: curWid, name: state.studioName || 'Velvet Main Universe' };

  // Snapshot active Character Save-Slot when joining Synchronized!
  const activePersona = getActivePersonaDef(state);
  const syncedCharPayload = !isUnsynced && activePersona ? exportCharacterStatusForSync(state, activePersona.id) : null;
  const guestDisplayName = state.coop?.players?.[getActivePlayerKey(state)]?.name || state.playerName || 'Guest';

  // 1. Checkpoint Home World & Extract Portable Player Passport (or preserve untouched if Unsynchronized!)
  const { visit, passport } = beginGuestWorldVisit(state, {
    homeWorldId: curWid,
    homeWorldName: curMeta.name || curWid,
    hostWorldId,
    hostWorldName: targetMeta.name || hostWorldId,
    hostName,
    guestSeatKey: 'p2',
    syncMode: isUnsynced ? 'unsynced' : 'synced',
    syncedCharPayload
  });

  // 2. Switch cleanly into Host's World & pull Host's authoritative World State!
  coopSync.resetForWorld();
  worldPortal.setActiveWorld(hostWorldId, targetMeta);
  setActiveSaveWorld(hostWorldId);
  try {
    const url = new URL(window.location.href);
    if (hostWorldId === 'main') url.searchParams.delete('world');
    else url.searchParams.set('world', hostWorldId);
    window.history.replaceState({}, '', url.toString());
  } catch {}

  state = loadState(hostWorldId);
  const pulled = await coopSync.pullInitialState();
  if (pulled?.state) {
    state = migrateState(pulled.state);
    state.started = true;
  } else if (!state.started) {
    state.studioName = targetMeta.name || hostWorldId;
    state.started = true;
  }

  // 3. Activate Guest Seat (P2): Synchronized (Passport + Character Save-Slot) OR Unsynchronized (Fresh New Game)!
  state.coop.enabled = true;
  state.coop.activePlayer = 'p2';
  if (isUnsynced) {
    initFreshUnsyncedGuestSeat(state, 'p2', `${guestDisplayName} (New)`);
  } else {
    mergePassportIntoState(state, passport, 'p2', { isReturningHome: false });
    if (syncedCharPayload) {
      applySyncedCharacterIntoHostWorld(state, syncedCharPayload);
    }
  }
  hydrateCustomContent(state);
  saveState(state, hostWorldId);

  startWifiCoopSync();
  await coopSync.pushState(
    state,
    isUnsynced
      ? `🌱 ${guestDisplayName} joined "${visit.hostWorldName}" Unsynchronized (Fresh New Game)!`
      : `🔄 ${passport?.playerName || guestDisplayName} synchronized into "${visit.hostWorldName}" (Passport + Save-Slot Active)!`
  );
  worldPresence.resetForWorld();
  await worldPresence.beat();
  closeModal();
  renderView(true);
  audio.playBossFanfare();
  screenAuraFlash(isUnsynced ? 'violet' : 'emerald');
  showCompletionRibbon({
    badge: isUnsynced ? '🌱 UNSYNCHRONIZED NEW-GAME JOIN!' : '🔄 SYNCHRONIZED GUEST JOIN!',
    title: `${isUnsynced ? 'Fresh Start' : 'Synced'} in "${visit.hostWorldName}"`,
    chips: isUnsynced
      ? ['🌱 Clean Fresh Guest Seat (P2)', `🛡️ Home "${visit.homeWorldName}" Untouched`]
      : [
          '🧳 Portable Passport Synced to P2',
          ...(syncedCharPayload ? ['💾 Character Save-Slot Carried Over'] : []),
          `🏠 Home "${visit.homeWorldName}" Safely Saved`
        ],
    theme: isUnsynced ? 'violet' : 'emerald'
  });
  return true;
}

async function returnToHomeWorldFromGuest() {
  const visit = getActiveGuestVisit();
  if (!visit?.active) {
    toast('You are already in your Home World!');
    return false;
  }

  // Save final Host World state before departing cleanly
  saveState(state, visit.hostWorldId);
  await coopSync.pushState(state, `👋 Guest finished visiting and returned home!`);

  const homeWid = visit.homeWorldId || 'main';
  const homeMeta = cachedStartHubWorlds.find((w) => w.id === homeWid) || { id: homeWid, name: visit.homeWorldName || 'Velvet Main Universe', icon: '🌟' };

  // Switch back to Home World: Pull latest Home World -> Merge Portable Passport + Souvenir -> Save -> Push!
  const departingHostState = state;
  coopSync.resetForWorld();
  worldPortal.setActiveWorld(homeWid, homeMeta);
  setActiveSaveWorld(homeWid);
  try {
    const url = new URL(window.location.href);
    if (homeWid === 'main') url.searchParams.delete('world');
    else url.searchParams.set('world', homeWid);
    window.history.replaceState({}, '', url.toString());
  } catch {}

  let homeState = loadState(homeWid);
  const pulledHome = await coopSync.pullInitialState();
  if (pulledHome?.state && (pulledHome.state.week || 0) >= (homeState.week || 0)) {
    // Prefer server copy if equal/newer, while preserving any richer local state if offline!
    const localUpdated = homeState.lastSavedAt || 0;
    const remoteUpdated = pulledHome.state.lastSavedAt || 0;
    if (remoteUpdated >= localUpdated) {
      homeState = migrateState(pulledHome.state);
    }
  }
  hydrateCustomContent(homeState);
  const receipt = finishGuestVisitIntoHomeWorld(departingHostState, homeState);
  state = homeState;
  state.coop.activePlayer = 'p1';
  saveState(state, homeWid);
  await coopSync.pushState(
    state,
    receipt?.syncMode === 'unsynced'
      ? `🌱 Returned from unsynchronized visit in "${visit.hostWorldName}" — Home World untouched!`
      : `🏠 Returned from "${visit.hostWorldName}" with Portable Passport synced (+$${receipt?.souvenirCash || 0})!`
  );
  if (state.coop?.enabled) {
    startWifiCoopSync();
  }

  worldPresence.resetForWorld();
  await worldPresence.beat();
  renderView(true);
  audio.playSuccess();
  screenAuraFlash('gold');
  if (receipt) {
    openModal(renderReturnHomeReceiptModal(receipt));
  }
  return true;
}

function toast(msg) {
  // Never pop background/partner/sync notifications over a live minigame!
  if (isLiveMinigameActive()) return;
  const text = String(msg ?? '');
  if (/Partner Sync|Auto-Synced|SERVER SYNC/i.test(text)) return;
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = text;
  root.appendChild(el);
  setTimeout(() => el.remove(), 4200);
}

function updateBackdrop() {
  const bgEl = document.getElementById('backdrop-image');
  const venue = getVenue(state);
  const bgMap = {
    dashboard: venue.bg,
    karaoke: 'assets/images/bg_karaoke.jpg',
    casting: 'assets/images/bg_casting.jpg',
    events: 'assets/images/bg_theater.jpg',
    musicals: 'assets/images/bg_theater.jpg',
    empire: 'assets/images/bg_theater.jpg',
    dating: 'assets/images/bg_rooftop.jpg',
    playbook: 'assets/images/bg_casting.jpg'
  };
  bgEl.style.backgroundImage = `url('${bgMap[currentTab] || venue.bg}')`;

  if (currentTab === 'karaoke') {
    stageCanvas.setConfig({ mode: 'karaoke', palette: ['#e04265', '#ff9c54', '#160a1e'], energy: 0.78 });
  } else if (currentTab === 'musicals') {
    const g = MUSICAL_GENRES.find((x) => x.id === (state.activeMusical?.genreId || ui.musGenre)) || MUSICAL_GENRES[0];
    stageCanvas.setConfig({ mode: 'premiere', palette: g.colors, energy: 0.85 });
  } else if (currentTab === 'dating') {
    stageCanvas.setConfig({ mode: 'lounge', palette: ['#e04f7b', '#f0b85b', '#1a0b1d'], energy: 0.45 });
  } else {
    stageCanvas.setConfig({ mode: 'lounge', palette: ['#d94862', '#f0b85b', '#14091b'], energy: 0.55 });
  }
}

function applyTvModeUi() {
  return applyDeviceProfileToDom({
    gamepadCount: gamepad.getCount(),
    tvMode: getDeviceTvMode()
  });
}

window.addEventListener('resize', () => {
  applyTvModeUi();
});

// Unified Multi-Sensory Task Completion Reward Engine (Visual Ribbon + Aura + Particles + Audio + Rumble + Streaks + Goals/Trophies!)
function celebrateTask({
  badge = '✦ TASK COMPLETE',
  title = '',
  chips = [],
  category = 'studio',
  theme = 'gold',
  sound = 'streak',
  rumble = 'tap',
  x = null,
  y = null
}) {
  const progress = recordTaskAndCheckRewards(state, { category });
  saveState(state);

  const fullChips = [...chips];
  if (progress.streakBonusCash > 0) {
    fullChips.push(`🔥 +$${progress.streakBonusCash} Streak Bonus`);
  }

  // Sensory Celebration
  screenAuraFlash(theme);
  burstThemedParticles(theme, x ?? window.innerWidth * 0.5, y ?? window.innerHeight * 0.36, rumble === 'big' || rumble === 'trophy' ? 26 : 16);
  showCompletionRibbon({
    badge,
    title,
    chips: fullChips,
    theme,
    streak: progress.streak
  });

  if (sound === 'romance') audio.playRomanceChime();
  else if (sound === 'create') audio.playCreationSparkle();
  else if (sound === 'trophy') audio.playTrophyFanfare();
  else audio.playStreakChime(progress.streak);

  gamepad.rumble(progress.newTrophies.length || progress.newGoals.length ? 'trophy' : rumble);
  pulseHudMetric('#hud-pill-cash');
  pulseHudMetric('#hud-pill-rep');

  // Pop Weekly Goal & Permanent Empire Trophy Celebrations!
  progress.newGoals.forEach((g, idx) => {
    setTimeout(() => {
      audio.playTrophyFanfare();
      toast(`✅ WEEKLY GOAL COMPLETE: ${g.label} (+$${g.rewardCash} · +${g.rewardRep} Rep!)`);
    }, 550 + idx * 550);
  });
  progress.newTrophies.forEach((t, idx) => {
    setTimeout(() => {
      audio.playTrophyFanfare();
      burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.3, 30);
      toast(`🏆 TROPHY UNLOCKED: "${t.title}" (+$${t.rewardCash} · +2 Rep!)`);
    }, 950 + idx * 650);
  });
}

function shouldAutoSimForActivePlayer(st) {
  if (st.playPrefs?.minigameMode === 'sim') return true;
  const h = st.coop?.harmony?.comfort;
  if (!h) return false;
  const activeKey = getActivePlayerKey(st);
  return activeKey === 'p2' ? Boolean(h.p2AutoSim) : Boolean(h.p1AutoSim);
}

function runMinigameSim(kind, charId = null, kinkDef = null, everydayDef = null) {
  cleanupActiveMinigame();
  cleanupBdsmMinigame();
  cleanupEverydayMinigame();
  cleanupArcadeMinigame();
  activeMgContext = null;
  const res = simulateMinigame(state, { kind, charId, kinkDef, everydayDef });
  const simTitle = everydayDef
    ? `${everydayDef.icon} ${everydayDef.short}`
    : kinkDef
    ? `${kinkDef.icon} ${kinkDef.short}`
    : kind.toUpperCase();
  celebrateTask({
    badge: `⚡ FAST-FOCUS ${res.grade.rank}-RANK`,
    title: `${simTitle} Simulated (${res.pct}%)`,
    chips: (res.rewardResult?.rewards || []).slice(0, 3),
    category: kind.startsWith('bdsm_') || kind === 'romance' || kind === 'everyday_dynamics' ? 'social' : 'studio',
    theme: kind.startsWith('bdsm_') || kind === 'romance' ? 'romance' : 'emerald',
    sound: kind.startsWith('bdsm_') || kind === 'romance' ? 'romance' : 'streak',
    rumble: 'tap'
  });
  syncCoopPush(`Simulated ${simTitle} prep (${res.pct}%)`);
  worldPresence.beat();
  const pubRank = getPlayerPublicRankSummary(worldPresence.snapshot?.leaderboards, worldPresence.playerId, kind);
  if ((res.pct ?? 0) >= 65) announceAiVictorySuperFlirt({ gameTitle: simTitle, force: true });
  else announceAiDefeatReaction({ gameTitle: simTitle, force: true });
  openModal(renderMinigameResultModal({ kind, charId, ...res, publicRank: pubRank, kinkDef, everydayDef }), { preserveVoice: true });
  renderView();
  pulseHudMetric('#hud-pill-slots');
}

function renderHud() {
  applyTvModeUi();
  const venue = getVenue(state);
  const rank = getBossRank(state);
  const coopOn = Boolean(state.coop?.enabled);
  const activeKey = getActivePlayerKey(state);
  const actor = getActivePlayerObj(state);
  const activePersona = getActivePersonaDef(state);
  const activeSlots = getActiveActionsLeft(state);
  const activeMax = actor.maxActions || state.maxActions || 3;
  const padCount = gamepad.getCount();

  // Show active playable character portrait directly in top HUD crest!
  const brandGem = document.querySelector('.brand-gem');
  if (brandGem) {
    brandGem.innerHTML = activePersona
      ? `<img src="${activePersona.portrait}" alt="${escHtml(activePersona.name)}" title="Playing as ${escHtml(activePersona.name)}" />`
      : '✦';
  }

  // Render persistent Guest World Sync Banner whenever visiting another player's world!
  const guestRoot = document.getElementById('guest-visit-bar-root');
  if (guestRoot) {
    guestRoot.innerHTML = renderGuestVisitBanner(getActiveGuestVisit());
  }

  // Render live interactive Same-Screen / Network Couch Co-Op bar whenever 2-Player Co-Op is active!
  const couchRoot = document.getElementById('couch-coop-bar-root');
  if (couchRoot) {
    const lb = worldPresence.snapshot?.leaderboards;
    const p1RankObj = getPlayerPublicRankSummary(lb, worldPresence.playerId);
    const p2NameLow = (state.coop?.players?.p2?.name || '').toLowerCase();
    const p2RealRow = (lb?.overall || []).find((r) => r.id !== worldPresence.playerId && r.name.toLowerCase().startsWith(p2NameLow));
    const p2RankObj = p2RealRow
      ? { label: `🏆 #${p2RealRow.rank}` }
      : getPlayerPublicRankSummary(lb, `${worldPresence.playerId}:p2`);
    couchRoot.innerHTML = renderCouchCoopBar(state, padCount, {
      deviceProfile: getDeviceProfile({ gamepadCount: padCount, tvMode: getDeviceTvMode() }),
      deviceRole: coopSync.deviceRole,
      p1RankTag: p1RankObj ? `🏆 #${p1RankObj.rank}` : '',
      p2RankTag: p2RankObj ? (p2RankObj.rank ? `🏆 #${p2RankObj.rank}` : p2RankObj.label) : ''
    });
  }

  // Render pending manual character reactions banner whenever any held reaction is waiting!
  const pendRoot = document.getElementById('pending-reaction-root');
  if (pendRoot) {
    pendRoot.innerHTML = renderPendingCharReactionsBanner(state);
  }

  const startBtn = document.getElementById('btn-start-game-hub');
  if (startBtn) {
    startBtn.textContent = coopOn ? '▶ Start · 👥 Co-Op' : '▶ Start · 🎮 Solo';
  }

  const dojoBtn = document.getElementById('btn-mastery-dojo');
  if (dojoBtn) {
    const activeTrial = getTrialConfig(getActiveTrialMode(state));
    dojoBtn.textContent = activeTrial.id === 'standard' ? '🥋 Dojo' : `${activeTrial.icon} ${activeTrial.short}`;
    dojoBtn.title = `Skill Mastery Dojo & Trial Mode (${activeTrial.label})`;
  }

  const spireBtn = document.getElementById('btn-spire-hub');
  if (spireBtn) {
    const r = state.spireRun;
    spireBtn.textContent = r && !['victory', 'defeat'].includes(r.status) ? `🃏 F${r.floor}/${r.maxFloors}` : '🃏 Spire';
  }

  const karmaBtn = document.getElementById('btn-conscience-hub');
  if (karmaBtn) {
    const kp = getConscienceProfile(state);
    const dueCount = getDueFutureRipples(state).length;
    karmaBtn.textContent = dueCount > 0 ? `⚡ Karma (${dueCount})` : `${kp.alignment.icon} ${kp.conscience >= 0 ? '+' : ''}${kp.conscience}`;
    karmaBtn.title = `Conscience: ${kp.conscience} (${kp.alignment.label}) · Legal Heat: ${kp.heat}/100`;
  }

  document.getElementById('hud-studio-name').textContent = state.studioName;
  document.getElementById('hud-venue-name').textContent = coopOn
    ? `${venue.name} · ${activeKey === 'p2' ? '💎' : '👑'} ${actor.name} acting`
    : `${venue.name} · ${actor.name}`;

  const langBtn = document.getElementById('btn-spoken-langs');
  if (langBtn) {
    langBtn.textContent = `🌐 ${getSpokenLanguagesSummaryLabel()}`;
  }

  const seasonBtn = document.getElementById('btn-season-theme');
  if (seasonBtn) {
    seasonBtn.textContent = getSeasonButtonLabel();
    const st = getActiveSeasonTheme();
    seasonBtn.style.borderColor = st?.accent || '';
  }

  const fxBtn = document.getElementById('btn-visual-fx');
  if (fxBtn) {
    fxBtn.textContent = getVisualFxButtonLabel();
  }

  const zimmerBtn = document.getElementById('btn-zimmer-ost');
  if (zimmerBtn) {
    zimmerBtn.textContent = zimmerOrchestra.getButtonLabel();
    zimmerBtn.classList.toggle('is-ost-off', !zimmerOrchestra.enabled);
  }

  const slotsHtml = coopOn
    ? `
      <div class="coop-pill-group" id="hud-pill-slots" title="Switch active Co-Founder (or press Controller Select)">
        <button class="coop-player-btn ${activeKey === 'p1' ? 'active-p1' : ''}" data-switch-player="p1">
          👑 ${escHtml(state.playerName)}
        </button>
        <button class="coop-player-btn ${activeKey === 'p2' ? 'active-p2' : ''}" data-switch-player="p2">
          💎 ${escHtml(state.coop.players.p2.name)}
        </button>
      </div>
    `
    : '';

  const atSum = getAutoTimeDisplaySummary(state);
  const atBadgeText = !atSum.enabled
    ? '⏸️ Clock Off'
    : atSum.paused
    ? `⏸️ ${atSum.dayName} (Paused)`
    : atSum.realTimeMode
    ? `🌍 ${atSum.dayName} ${atSum.clockLabel}`
    : `${atSum.tod.icon} ${atSum.dayName} ${atSum.tod.label}`;

  document.getElementById('hud-metrics').innerHTML = `
    <div class="boss-crest" title="Your Mogul Status">${rank.badge} ${rank.title}</div>
    <div class="metric-pill" id="hud-pill-week">📅 <strong>Wk ${state.week}</strong> ${state.season} Y${state.year}</div>
    <div class="metric-pill" id="hud-pill-autotime" data-open-autotime-modal style="cursor:pointer;gap:6px;border-color:${atSum.enabled && !atSum.paused ? 'rgba(56,211,153,0.52)' : 'rgba(240,184,91,0.38)'};" title="Click to configure Clock (${atSum.paceLabel}) &amp; idle stamina recovery">
      <span id="hud-at-label">${atBadgeText}</span>
      <span style="display:inline-block;width:34px;height:5px;border-radius:99px;background:rgba(255,255,255,0.14);overflow:hidden;vertical-align:middle;"><span id="hud-at-bar" style="display:block;height:100%;width:${atSum.dayPct}%;background:linear-gradient(90deg,#f0b85b,#38d399);"></span></span>
      <button type="button" class="btn btn-ghost btn-xs" data-at-toggle-pause style="padding:1px 6px;font-size:0.68rem;min-height:unset;line-height:1.2;" title="${atSum.enabled && !atSum.paused ? 'Pause Auto-Time' : 'Resume Auto-Time'}">${atSum.enabled && !atSum.paused ? '⏸' : '▶'}</button>
    </div>
    <div class="metric-pill" id="hud-pill-stamina" data-open-autotime-modal style="cursor:pointer;border-color:${atSum.isActivelyRegening ? 'rgba(56,211,153,0.65)' : 'var(--border-subtle)'};" title="Personal Stamina (${atSum.activeStamina}%) · Cast Avg Stamina (${atSum.castStamina}%) — Regenerates automatically while idling! Click to adjust.">
      💚 <strong id="hud-stamina-val">${atSum.activeStamina}%</strong><span id="hud-stamina-arrow" style="color:#38d399;margin-left:2px;">${atSum.isActivelyRegening ? '↗' : ''}</span>
    </div>
    <div class="metric-pill" id="hud-pill-cash">💵 <strong>$${state.cash.toLocaleString()}</strong></div>
    <div class="metric-pill" id="hud-pill-rep">⭐ Rep <strong>${state.reputation}</strong></div>
    ${slotsHtml}
    ${padCount > 0 ? `<div class="metric-pill" style="border-color:rgba(99,219,172,0.5);">🎮 <strong>${padCount} Pad${padCount > 1 ? 's' : ''}</strong></div>` : ''}
  `;

  const coopBtn = document.getElementById('btn-coop');
  if (coopBtn) {
    coopBtn.textContent = coopOn ? '👥 Co-Op On' : '👥 Co-Op';
    coopBtn.classList.toggle('btn-gold', coopOn);
    coopBtn.classList.toggle('btn-ghost', !coopOn);
  }

  const worldBtn = document.getElementById('btn-world-portal');
  if (worldBtn) {
    const wm = worldPortal.activeWorldMeta || { name: 'Worlds', icon: '🌍', isPrivate: false };
    const fullName = String(wm.name || 'Worlds');
    const shortName = fullName.length > 16 ? `${fullName.slice(0, 15).trimEnd()}…` : fullName;
    worldBtn.textContent = `${wm.isPrivate ? '🔒' : wm.icon || '🌍'} ${shortName}`;
    worldBtn.title = `Current World: ${fullName} (${wm.isPrivate ? 'Password-Protected' : 'Open'}) — Click to switch or create a world`;
    worldBtn.classList.toggle('btn-gold', Boolean(wm.isPrivate));
    worldBtn.classList.toggle('btn-ghost', !wm.isPrivate);
  }
  updateSyncHudButton();

  const pipsEl = document.getElementById('hud-action-pips');
  if (pipsEl) {
    pipsEl.innerHTML = '<span class="tag tag-emerald" style="font-size:0.7rem;">⚡ Unlimited Actions</span>';
  }

  const creatorBtn = document.getElementById('btn-creator');
  if (creatorBtn) {
    creatorBtn.classList.toggle('btn-gold', currentTab === 'creator');
    creatorBtn.classList.toggle('btn-ghost', currentTab !== 'creator');
  }

  const customTotal = Object.values(state.customContent || {}).reduce((acc, arr) => acc + (Array.isArray(arr) ? arr.length : 0), 0);
  const sidebarItems = [
    ...NAV_ITEMS,
    { id: 'creator', icon: '✨', label: 'Creator Studio', short: 'Create' }
  ];

  document.getElementById('main-nav').innerHTML = sidebarItems.map((item) => {
    let badge = '';
    if (item.id === 'musicals' && state.activeMusical) badge = `${state.activeMusical.rehearsal}%`;
    if (item.id === 'playbook') badge = `${state.unlockedLessons.length}`;
    if (item.id === 'creator' && customTotal > 0) badge = `${customTotal}`;
    return `
      <button class="nav-btn ${currentTab === item.id ? 'active' : ''}" data-nav="${item.id}">
        <span class="nav-icon">${item.icon}</span>
        <span>${item.label}</span>
        ${badge ? `<span class="nav-badge">${badge}</span>` : ''}
      </button>
    `;
  }).join('');

  const mobileDock = document.getElementById('mobile-dock');
  if (mobileDock) {
    mobileDock.innerHTML = sidebarItems.map(
      (item) => `
      <button class="dock-btn ${currentTab === item.id ? 'active' : ''}" data-nav="${item.id}">
        <span class="dock-icon">${item.icon}</span>
        <span>${item.short}</span>
      </button>
    `
    ).join('');
  }
}

function maybeAutoHandoffCoopTurn() {
  if (!state.coop?.enabled || coopSync.deviceRole !== 'both') return;
  const key = getActivePlayerKey(state);
  const p1Slots = state.actionsLeft;
  const p2Slots = state.coop.players?.p2?.actionsLeft ?? 0;
  if (key === 'p1' && p1Slots <= 0 && p2Slots > 0) {
    state.coop.activePlayer = 'p2';
    saveState(state);
    toast(`💎 ${state.playerName} used all slots — Turn handed to ${state.coop.players.p2.name} (${p2Slots} slots left)!`);
  } else if (key === 'p2' && p2Slots <= 0 && p1Slots > 0) {
    state.coop.activePlayer = 'p1';
    saveState(state);
    toast(`👑 ${state.coop.players.p2.name} used all slots — Turn handed back to ${state.playerName} (${p1Slots} slots left)!`);
  }
}

function renderView(animate = false) {
  maybeAutoHandoffCoopTurn();
  renderHud();
  updateBackdrop();
  const main = document.getElementById('main-view');
  if (currentTab === 'dashboard') main.innerHTML = renderDashboard(state);
  else if (currentTab === 'karaoke') main.innerHTML = renderKaraoke(state, ui);
  else if (currentTab === 'casting') main.innerHTML = renderCasting(state, ui);
  else if (currentTab === 'events') main.innerHTML = renderEvents(state, ui);
  else if (currentTab === 'musicals') main.innerHTML = renderMusicals(state, ui);
  else if (currentTab === 'empire') main.innerHTML = renderEmpireHub(state, ui);
  else if (currentTab === 'creator') main.innerHTML = renderCreatorStudio(state, ui);
  else if (currentTab === 'dating') main.innerHTML = renderDating(state, ui);
  else if (currentTab === 'playbook') main.innerHTML = renderPlaybook(state);

  if (animate) {
    main.classList.remove('view-animate');
    void main.offsetWidth;
    main.classList.add('view-animate');
  }
}

function cleanupAllModalRuntimes({ preserveVoice = false, preserveQuiz = false } = {}) {
  if (!preserveQuiz) cleanupQuizSession();
  cleanupCoopSceneSession();
  cleanupMatchmakingModal();
  cleanupActiveMinigame();
  cleanupBdsmMinigame();
  cleanupEverydayMinigame();
  cleanupArcadeMinigame();
  cleanupZergSwarmRts();
  cleanupHearthstone2v2();
  cleanupFifa3d();
  cleanupWowDungeons3d();
  cleanupSoulCalibur3d();
  cleanupCastingStudio3d();
  cleanupPettyUngodliness();
  cleanupCreatureCrushDcg();
  cleanupBrickAndStrategyGames();
  cleanupChessSudokuChoreGames();
  cleanupMotorsport3d();
  cleanupRocketLeague3d();
  cleanupNbaHangtime3d();
  cleanupPacman256();
  cleanupTrackmania3d();
  cleanupBoggle2v2();
  cleanupMagic2v2();
  cleanupVelvetDreamChat();
  cleanupVelvetStudioSuite();
  cleanupEventShowcase();
  cleanupVictoryCelebrationVideo();
  stopUniversalGameHypeSession();
  clearShowcaseTimers();
  clearActiveMatchMmrBanner();
  if (!preserveVoice) voice.stop();
}

function openModal(html, { preserveVoice = false, preserveQuiz = false, skipAnimation = false } = {}) {
  // Always tear down any active minigame RAF loop, window listeners, or 90ms arena poller before replacing #modal-root!
  cleanupAllModalRuntimes({ preserveVoice, preserveQuiz });
  offlineSyncModalOpen = false;
  const root = document.getElementById('modal-root');
  root.innerHTML = html;
  const card = root.querySelector('.modal-card');
  if (card && skipAnimation) {
    card.classList.add('no-modal-in');
  }
  if (card && !card.querySelector('.petite-modal-close-bar')) {
    const thumbBar = document.createElement('div');
    thumbBar.className = 'petite-modal-close-bar';
    thumbBar.innerHTML = `
      <button class="btn btn-ghost btn-sm" data-open-sanctuary>🌸 Sanctuary</button>
      <button class="btn btn-ghost btn-sm" data-toggle-fullscreen>⛶ Full</button>
      <button class="btn btn-gold btn-sm" data-close-modal style="min-width:118px;">✕ Close</button>
    `;
    card.appendChild(thumbBar);
  }
  root.classList.remove('hidden');
  stageCanvas.setPaused(true);
  const vcvCard = root.querySelector('#victory-celebration-video-card');
  if (vcvCard) {
    mountVictoryCelebrationVideo(root, {
      state,
      charId: vcvCard.getAttribute('data-vcv-char') || null,
      gameTitle: vcvCard.getAttribute('data-vcv-game') || 'Arena Victory'
    });
  }
  if (gamepad.getCount() > 0) {
    setTimeout(() => gamepad.seedFocus(), 30);
  }
  syncFullscreenButtons();
}

let showcaseBeatTimers = [];
function clearShowcaseTimers() {
  showcaseBeatTimers.forEach((t) => clearTimeout(t));
  showcaseBeatTimers = [];
}

function cleanupQuizSession() {
  if (activeQuizSession) {
    window.removeEventListener('keydown', onQuizKey);
    gamepad.setMinigameHandler(null);
    activeQuizSession = null;
  }
}

function submitQuizAnswer(optIdx) {
  if (!activeQuizSession || activeQuizSession.lastAnswer) return;
  const q = activeQuizSession.questions[activeQuizSession.index];
  const opt = q?.options?.[optIdx];
  if (!opt) return;
  activeQuizSession.lastAnswer = opt;
  if (opt.ok) {
    activeQuizSession.correct += 1;
    audio.playSuccess();
  } else {
    audio.playWarning();
  }
  openModal(renderPrepQuizModal(activeQuizSession, state), { preserveQuiz: true });
}

function advanceQuizStep() {
  if (!activeQuizSession || !activeQuizSession.lastAnswer) return;
  if (activeQuizSession.index + 1 < activeQuizSession.questions.length) {
    activeQuizSession.index += 1;
    activeQuizSession.lastAnswer = null;
    audio.playClick();
    openModal(renderPrepQuizModal(activeQuizSession, state), { preserveQuiz: true });
    return;
  }
  const finished = activeQuizSession;
  cleanupQuizSession();
  const quizResult = {
    correct: finished.correct,
    total: finished.questions.length,
    askedIds: finished.questions.map((q) => q.id),
    coopBonus: Boolean(state.coop?.enabled)
  };
  const res = finished.onFinish(quizResult);
  if (res?.error) {
    audio.playWarning();
    toast(res.error);
    closeModal();
    renderView();
    return;
  }
  if (res.quizEval.correct >= 2) {
    celebrateTask({
      badge: `🏆 ${res.scoreBadge}`,
      title: res.title,
      chips: (res.metrics || []).slice(0, 3).map((m) => `${m.label}: ${m.value}`),
      category: 'empire',
      theme: 'gold',
      sound: 'trophy',
      rumble: 'big'
    });
  } else {
    audio.playWarning();
    screenPunch();
    gamepad.rumble('tap');
  }
  if (res.diffShift?.shifted) {
    setTimeout(() => toast(res.diffShift.message), 850);
  }
  syncCoopPush(`${getActivePlayerObj(state).name} completed ${res.title} (${res.scoreBadge})`);
  openModal(renderEmpireResultModal(res));
  renderView();
  pulseHudMetric('#hud-pill-cash');
  pulseHudMetric('#hud-pill-rep');
}

function onQuizKey(e) {
  if (!activeQuizSession) return;
  if (!activeQuizSession.lastAnswer && ['1', '2', '3', '4'].includes(e.key)) {
    e.preventDefault();
    submitQuizAnswer(Number(e.key) - 1);
  } else if (activeQuizSession.lastAnswer && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault();
    advanceQuizStep();
  }
}

function startPrepQuiz({ topic, title, onFinish }) {
  cleanupQuizSession();
  // In Express Mode, auto-simulate crew prep based on your real Topic Credibility IQ!
  if (state.playPrefs?.detailMode === 'express') {
    const res = onFinish(buildExpressQuizResult(state, topic));
    if (res?.error) {
      audio.playWarning();
      toast(res.error);
      return;
    }
    if (res.quizEval.correct >= 2) {
      celebrateTask({
        badge: `⚡ ${res.scoreBadge}`,
        title: res.title,
        chips: (res.metrics || []).slice(0, 3).map((m) => `${m.label}: ${m.value}`),
        category: 'empire',
        theme: 'gold',
        sound: 'trophy',
        rumble: 'big'
      });
    } else {
      audio.playWarning();
      screenPunch();
      gamepad.rumble('tap');
    }
    syncCoopPush(`${getActivePlayerObj(state).name} ran Express ${res.title} (${res.scoreBadge})`);
    openModal(renderEmpireResultModal(res));
    renderView();
    pulseHudMetric('#hud-pill-cash');
    pulseHudMetric('#hud-pill-rep');
    return;
  }

  const questions = pickQuizQuestions(topic, 3, state.empire?.seenQuizIds || []);
  activeQuizSession = {
    topic,
    title,
    questions,
    index: 0,
    correct: 0,
    lastAnswer: null,
    onFinish
  };
  window.addEventListener('keydown', onQuizKey);
  gamepad.setMinigameHandler((_, btn) => {
    if (!activeQuizSession) return;
    if (!activeQuizSession.lastAnswer) {
      if (btn === 'A') submitQuizAnswer(0);
      else if (btn === 'X') submitQuizAnswer(1);
      else if (btn === 'Y') submitQuizAnswer(2);
      else if (btn === 'B') submitQuizAnswer(3);
    } else if (btn === 'A' || btn === 'X') {
      advanceQuizStep();
    }
  });
  audio.playClick();
  openModal(renderPrepQuizModal(activeQuizSession, state), { preserveQuiz: true });
}

function openLeaderboardModal(gameId = null, force = true) {
  if (gameId) ui.leaderboardGame = gameId;
  const sel = ui.leaderboardGame || 'karaoke';
  const lb = worldPresence.snapshot?.leaderboards;
  const sig = JSON.stringify({
    sel,
    total: lb?.totalPlayers || 0,
    rows: (sel === 'overall' ? lb?.overall || [] : lb?.byGame?.[sel] || []).slice(0, 12).map((r) => `${r.id}:${r.rank}:${r.mmr}:${r.bestPct}:${r.isOnline}`)
  });
  if (!force && sig === lastLeaderboardSig) return;
  lastLeaderboardSig = sig;
  worldLobbyOpen = false;
  offlineSyncModalOpen = false;
  leaderboardModalOpen = true;
  openModal(
    renderMinigameLeaderboardsModal({
      leaderboards: lb,
      state,
      selectedGame: sel,
      myPlayerId: worldPresence.playerId,
      myDisplayName: getMyWorldName()
    })
  );
}

function renderWorldLobbySmart(force = false) {
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return;
  const snap = worldPresence.snapshot;
  const myName = getMyWorldName();
  const devProf = getDeviceProfile({ gamepadCount: gamepad.getCount(), tvMode: getDeviceTvMode() });
  const peerMsgs = ui.dmPeerId ? snap.dmByPeer?.[ui.dmPeerId] || [] : [];
  const sig = JSON.stringify({
    tab: ui.worldLobbyTab,
    dmPeerId: ui.dmPeerId,
    lbGame: ui.leaderboardGame,
    lbCount: snap.leaderboards?.totalPlayers || 0,
    lbTop: (snap.leaderboards?.byGame?.[ui.leaderboardGame] || []).slice(0, 4).map((r) => `${r.id}:${r.mmr}:${r.rank}`),
    devMode: `${devProf.id}:${devProf.override}`,
    myName,
    conduct: state.conduct?.score ?? 56,
    online: (snap.online || []).map((p) => `${p.id}:${p.name}:${p.currentTab}:${p.conductScore || 56}`),
    globalKnown: (snap.globalKnown || []).map((p) => `${p.id}:${p.name}:${p.isOnline}:${p.worldId}:${p.deviceType}:${p.unreadCount}`),
    dmTop: peerMsgs.length ? `${peerMsgs.length}:${peerMsgs[peerMsgs.length - 1]?.id}` : '0',
    dmUnread: snap.dmUnreadTotal || 0,
    incomingSessions: (snap.incomingSessions || []).map((s) => `${s.id}:${s.status}`),
    outgoingSessions: (snap.outgoingSessions || []).map((s) => `${s.id}:${s.status}`),
    known: (snap.knownPlayers || []).map((p) => `${p.id}:${p.name}:${p.isOnline}:${p.hasOnHoldDate}:${p.bond?.datesCount || 0}`),
    incoming: (snap.incoming || []).map((i) => i.id),
    incomingDates: (snap.incomingDates || []).map((d) => d.id),
    outgoingDates: (snap.outgoingDates || []).map((d) => d.id),
    recentDates: (snap.recentDates || []).slice(0, 5).map((d) => `${d.id}:${d.status}`),
    blocked: (snap.blocked || []).map((b) => b.id),
    ventures: (snap.ventures || []).map((v) => `${v.id}:${v.members?.length}:${v.showsRun}:${v.fans}:${v.vault}`),
    chronicleTop: snap.chronicle?.[0]?.id || 0,
    autoAcceptIncoming: worldPresence.getAutoAcceptIncoming()
  });
  if (!force && sig === lastWorldLobbySig && !modalRoot.classList.contains('hidden')) {
    return;
  }

  // Preserve scroll position, open <details> drawers, and unsent draft inputs!
  const prevCard = modalRoot.querySelector('.modal-card');
  const prevScroll = prevCard ? prevCard.scrollTop : 0;
  const detailsOpen = Boolean(modalRoot.querySelector('details.velvet-details')?.open);
  const drafts = {
    'world-invite-msg': document.getElementById('world-invite-msg')?.value,
    'world-story-input': document.getElementById('world-story-input')?.value,
    'ven-new-name': document.getElementById('ven-new-name')?.value,
    'world-my-name': document.getElementById('world-my-name')?.value,
    'player-dm-input': document.getElementById('player-dm-input')?.value
  };

  lastWorldLobbySig = sig;
  modalRoot.innerHTML = renderWorldLobbyModal(snap, state, {
    tab: ui.worldLobbyTab,
    myPlayerId: worldPresence.playerId,
    myDisplayName: myName,
    dmPeerId: ui.dmPeerId,
    deviceProfile: devProf,
    activeWorldMeta: worldPortal.activeWorldMeta,
    leaderboardGame: ui.leaderboardGame,
    autoAcceptIncoming: worldPresence.getAutoAcceptIncoming()
  });
  modalRoot.classList.remove('hidden');

  const nextCard = modalRoot.querySelector('.modal-card');
  if (nextCard && prevScroll > 0) nextCard.scrollTop = prevScroll;
  const dmBox = document.getElementById('dm-thread-box');
  if (dmBox) dmBox.scrollTop = dmBox.scrollHeight;
  const nextDetails = modalRoot.querySelector('details.velvet-details');
  if (nextDetails && detailsOpen) nextDetails.open = true;
  Object.entries(drafts).forEach(([id, val]) => {
    if (val !== undefined && val !== '') {
      const el = document.getElementById(id);
      if (el && (id !== 'world-my-name' || val !== myName)) el.value = val;
    }
  });
}

const autoAcceptSeenIds = new Set();

async function handleSessionInviteDecision(invId, decision, { isAuto = false } = {}) {
  const devProf = getDeviceProfile({ gamepadCount: gamepad.getCount(), tvMode: getDeviceTvMode() });
  const myName = getMyWorldName();
  const res = await worldPresence.respondSessionInvite({
    inviteId: invId,
    decision,
    playerName: myName,
    deviceLabel: devProf.shortLabel
  });
  if (res.error) {
    if (!isAuto) {
      audio.playWarning();
      toast(res.error);
    }
    return;
  }
  if (decision === 'block') {
    audio.playWarning();
    toast('🚫 Blocked player across all worlds.');
    if (worldLobbyOpen) renderWorldLobbySmart(true);
    return;
  }
  if (decision === 'decline') {
    audio.playClick();
    toast('🌙 Politely declined session invite.');
    if (worldLobbyOpen) renderWorldLobbySmart(true);
    return;
  }
  // ACCEPTED: seamlessly switch into Host's world WITH Portable Player Passport so Home World stays safe!
  const inv = res.invite;
  const targetWid = inv?.worldId || 'main';
  if (res.worldToken) {
    worldPortal.setToken(targetWid, res.worldToken);
  }
  const curWidBefore = worldPortal.getActiveWorldId();
  const { passport: sessPassport } = beginGuestWorldVisit(state, {
    homeWorldId: curWidBefore,
    homeWorldName: worldPortal.activeWorldMeta?.name || state.studioName || curWidBefore,
    hostWorldId: targetWid,
    hostWorldName: inv?.worldName || targetWid,
    hostName: inv?.fromName || 'Host',
    guestSeatKey: 'p2'
  });
  coopSync.resetForWorld();
  worldPortal.setActiveWorld(
    targetWid,
    res.world || { id: targetWid, name: inv?.worldName || targetWid, icon: inv?.worldIcon || '🌍', isPrivate: Boolean(inv?.worldIsPrivate) }
  );
  setActiveSaveWorld(targetWid);
  try {
    const url = new URL(window.location.href);
    if (targetWid === 'main') url.searchParams.delete('world');
    else url.searchParams.set('world', targetWid);
    window.history.replaceState({}, '', url.toString());
  } catch {}

  state = loadState(targetWid);
  const pulled = await coopSync.pullInitialState();
  if (pulled?.state) {
    state = migrateState(pulled.state);
    state.started = true;
  }
  const myOptimizedDev = applyTvModeUi();
  if (inv?.mode === 'coop_2p_network') {
    state.coop.enabled = true;
    state.coop.activePlayer = 'p2';
    mergePassportIntoState(state, sessPassport, 'p2', { isReturningHome: false });
    if (state.coop.players?.p2) state.coop.players.p2.name = myName;
    coopSync.setDeviceRole('p2');
    startWifiCoopSync();
  } else if (state.coop?.enabled) {
    mergePassportIntoState(state, sessPassport, 'p2', { isReturningHome: false });
    startWifiCoopSync();
  }
  state.started = true;
  hydrateCustomContent(state);
  saveState(state, targetWid, { skipSyncMark: true });
  if (inv?.mode === 'coop_2p_network') {
    await coopSync.pushState(state, `${myName} (${myOptimizedDev.shortLabel}) joined 2P Network Co-Op!`);
  }
  worldPresence.resetForWorld();
  await worldPresence.beat();
  closeModal();
  renderView(true);
  audio.playBossFanfare();
  screenAuraFlash('emerald');
  burstThemedParticles('emerald', window.innerWidth * 0.5, window.innerHeight * 0.34, 24);
  const mySkillProf = getActivePlayerSkillProfile(state);
  showCompletionRibbon({
    badge: isAuto
      ? '⚡ AUTO-ACCEPTED SESSION SYNCED!'
      : inv?.mode === 'coop_2p_network'
      ? '🎮 2P NETWORK CO-OP LIVE!'
      : '🌍 CROSS-WORLD SESSION SYNCED!',
    title: `Joined ${inv?.fromName} in ${inv?.worldIcon || '🌍'} ${inv?.worldName}`,
    chips: [
      `Optimized for ${myOptimizedDev.shortLabel}`,
      `🎯 Skill-Tuned: ${mySkillProf.topSkillBadge}`,
      ...(inv?.mode === 'coop_2p_network' ? ['💎 You are Player 2 (Live Synced!)'] : ['🔄 World State Synced'])
    ],
    theme: 'emerald'
  });
  toast(
    `${isAuto ? '⚡ Auto-Accepted & ' : '✅ '}Synced into "${inv?.worldName}" with ${inv?.fromName} (optimized for ${myOptimizedDev.shortLabel})!`
  );
}

function processAutoAcceptIncoming(snap) {
  if (!worldPresence.getAutoAcceptIncoming()) return;

  // 1. Auto-accept any pending live player interactions / venture invites
  (snap.incoming || []).forEach((it) => {
    const key = `int:${it.id}`;
    if (autoAcceptSeenIds.has(key)) return;
    autoAcceptSeenIds.add(key);
    worldPresence.respond(it.id, 'accept').then((res) => {
      if (res && !res.error) {
        audio.playSuccess();
        toast(`⚡ Auto-Accepted invite from ${it.fromName}!`);
      }
    });
  });

  // 2. Auto-accept any pending incoming player dates
  (snap.incomingDates || []).forEach((d) => {
    const key = `date:${d.id}`;
    if (autoAcceptSeenIds.has(key)) return;
    autoAcceptSeenIds.add(key);
    worldPresence
      .reactPlayerDate({
        dateId: d.id,
        decision: 'accept_romantic',
        replyText: "✨ Auto-accepted with a warm smile! Let's make tonight unforgettable!"
      })
      .then((res) => {
        if (res && !res.error) {
          audio.playSuccess();
          toast(`💋 Auto-Accepted incoming date from ${d.fromName} (${d.venue})!`);
        }
      });
  });

  // 3. Auto-accept incoming cross-world session / 2P Network Co-Op invites!
  const firstSession = (snap.incomingSessions || []).find((s) => !autoAcceptSeenIds.has(`sess:${s.id}`));
  if (firstSession) {
    autoAcceptSeenIds.add(`sess:${firstSession.id}`);
    handleSessionInviteDecision(firstSession.id, 'accept', { isAuto: true });
  }
}

let lastOnlineBtnText = '';
let lastOnlineBtnPending = null;
let lastRankBtnText = '';
function syncWorldUi(snap) {
  processAutoAcceptIncoming(snap);
  const inLiveMg = Boolean(document.querySelector('#modal-root:not(.hidden) .mg-canvas'));
  if (!inLiveMg && !document.hidden && offlineSync.canReachServer() && Date.now() - lastOpen2v2FetchTs > 3500) {
    lastOpen2v2FetchTs = Date.now();
    fetchOpen2v2Matches(worldPresence.playerId).then((list) => {
      const openM = Array.isArray(list) ? list[0] || null : null;
      const changed = (openM?.matchId || '') !== (latestOpen2v2Match?.matchId || '') || (openM?.status || '') !== (latestOpen2v2Match?.status || '');
      latestOpen2v2Match = openM;
      if (changed) {
        const ir = document.getElementById('incoming-invite-root');
        if (ir && !snap.incomingSessions?.length && !snap.incomingDates?.length && !snap.incoming?.length) {
          lastInviteSig = openM ? `mm2v2:${openM.matchId}:${openM.status}` : '';
          ir.innerHTML = openM ? renderOpen2v2MatchBannerHtml(openM) : '';
        }
      }
    }).catch(() => {});
  }
  if (inLiveMg) return;
  const btn = document.getElementById('btn-world-lobby');
  const pendingCount =
    (snap.incoming || []).length +
    (snap.incomingDates || []).length +
    (snap.incomingSessions || []).length +
    (snap.dmUnreadTotal || 0);
  if (btn && offlineSync.canReachServer()) {
    const count = snap.globalOnlineCount || snap.onlineCount || 1;
    const nextTxt = pendingCount > 0 ? `🔔 Online (${count}) · ${pendingCount}!` : `🟢 Online (${count})`;
    if (nextTxt !== lastOnlineBtnText) {
      lastOnlineBtnText = nextTxt;
      btn.textContent = nextTxt;
    }
    const isPend = pendingCount > 0;
    if (isPend !== lastOnlineBtnPending) {
      lastOnlineBtnPending = isPend;
      btn.classList.toggle('btn-primary', isPend);
      btn.classList.toggle('btn-ghost', !isPend);
    }
  }
  const inviteRoot = document.getElementById('incoming-invite-root');
  if (inviteRoot) {
    const topSession = snap.incomingSessions?.[0] || null;
    const topDate = snap.incomingDates?.[0] || null;
    const topInvite = snap.incoming?.[0] || null;
    const liveCoopMg =
      snap.activeCoopMg && snap.activeCoopMg.status === 'active' && snap.activeCoopMg.hostId !== worldPresence.playerId
        ? snap.activeCoopMg
        : null;
    const topPartyInv = (snap.partyIncoming || [])[0] || null;
    const devProf = getDeviceProfile({ gamepadCount: gamepad.getCount(), tvMode: getDeviceTvMode() });
    const invSig = topPartyInv
      ? `pty:${topPartyInv.id}:${topPartyInv.fromName}:${topPartyInv.kind}`
      : topSession
      ? `sess:${topSession.id}:${topSession.fromName}:${topSession.mode}:${devProf.id}`
      : topDate
      ? `date:${topDate.id}:${topDate.fromName}`
      : topInvite
      ? `inv:${topInvite.id}:${topInvite.fromName}:${topInvite.kind}`
      : liveCoopMg
      ? `cmg:${liveCoopMg.sessionId}:${liveCoopMg.teamScore}:${(liveCoopMg.members || []).length}`
      : latestOpen2v2Match
      ? `mm2v2:${latestOpen2v2Match.matchId}:${latestOpen2v2Match.status}`
      : '';
    if (invSig !== lastInviteSig) {
      lastInviteSig = invSig;
      inviteRoot.innerHTML = topPartyInv
        ? renderIncomingPartyInviteBanner(topPartyInv)
        : topSession
        ? renderIncomingSessionInviteBanner(topSession, devProf)
        : topDate
        ? renderIncomingDateBanner(topDate)
        : topInvite
        ? renderIncomingInviteBanner(topInvite)
        : liveCoopMg
        ? renderActiveOnlineCoopBannerHtml(liveCoopMg, worldPresence.playerId)
        : latestOpen2v2Match
        ? renderOpen2v2MatchBannerHtml(latestOpen2v2Match)
        : '';
    }
    checkPartyAutoGameLaunch(snap);
  }
  const lbBtn = document.getElementById('btn-leaderboards');
  if (lbBtn) {
    const myRank = getPlayerPublicRankSummary(snap.leaderboards, worldPresence.playerId);
    const nextRankTxt = myRank ? `🏆 #${myRank.rank}/${myRank.total}` : '🏆 Ranks';
    if (nextRankTxt !== lastRankBtnText) {
      lastRankBtnText = nextRankTxt;
      lbBtn.textContent = nextRankTxt;
      lbBtn.title = myRank
        ? `Public Minigame Leaderboards — Your Overall Rank: #${myRank.rank} of ${myRank.total} (${myRank.mmr} Avg MMR)`
        : 'Public Minigame MMR Leaderboards & All Co-Player Rankings';
    }
  }
  // Only re-render World Lounge or Leaderboard modal when snapshot data changed AND user isn't typing!
  if (leaderboardModalOpen && !document.activeElement?.matches('input, textarea, select')) {
    const modalRoot = document.getElementById('modal-root');
    if (modalRoot && !modalRoot.classList.contains('hidden')) {
      openLeaderboardModal(null, false);
    }
  }
  if (worldLobbyOpen && !document.activeElement?.matches('input, textarea, select')) {
    const modalRoot = document.getElementById('modal-root');
    if (modalRoot && !modalRoot.classList.contains('hidden')) {
      renderWorldLobbySmart(false);
    }
  }
}

let lastSyncedPartyGameSeq = 0;
function checkPartyAutoGameLaunch(snap) {
  const party = snap?.party;
  const ag = party?.activeGame;
  if (!party || !ag || !ag.gameId || !ag.seq) return;
  if (ag.seq <= lastSyncedPartyGameSeq) return;
  lastSyncedPartyGameSeq = ag.seq;
  if (ag.launchedBy === worldPresence.playerId) return;
  const ageSec = Date.now() / 1000 - Number(ag.ts || 0);
  if (ageSec > 35) return;

  toast(`🎮 ${ag.launchedByName || 'Party Mate'} started ${ag.gameTitle || ag.gameId} (${party.formatLabel}) — joining together!`);
  audio.playSuccess();

  if (ag.gameId === 'velvet_spire') {
    const btn = document.createElement('button');
    btn.setAttribute('data-open-spire-hub', '1');
    btn.setAttribute('data-party-synced', '1');
    document.body.appendChild(btn);
    btn.click();
    btn.remove();
    return;
  }

  const synth = document.createElement('button');
  synth.setAttribute('data-play-arcade', `${ag.gameId}:${ag.charId || getActiveAiCompanion().id}`);
  synth.setAttribute('data-force-live-mg', '1');
  synth.setAttribute('data-party-synced', '1');
  document.body.appendChild(synth);
  synth.click();
  synth.remove();
}

function cleanupCoopSceneSession() {
  if (activeCoopSceneSession) {
    window.removeEventListener('keydown', onCoopSceneKey);
    gamepad.setMinigameHandler(null);
    activeCoopSceneSession = null;
  }
}

function pickCoopSceneChoice(playerKey, idx) {
  if (!activeCoopSceneSession || activeCoopSceneSession.resolution) return;
  if (idx < 0 || idx > 2) return;
  if (playerKey === 'p1') activeCoopSceneSession.p1Pick = idx;
  else activeCoopSceneSession.p2Pick = idx;
  audio.playClick();

  // Once BOTH players have locked in their choices on the shared screen, resolve the synergy combo!
  if (activeCoopSceneSession.p1Pick !== null && activeCoopSceneSession.p2Pick !== null) {
    const s = activeCoopSceneSession.scene;
    const c1 = s.p1Choices[activeCoopSceneSession.p1Pick];
    const c2 = s.p2Choices[activeCoopSceneSession.p2Pick];
    const p1Name = state.coop.players.p1.name;
    const p2Name = state.coop.players.p2.name;
    const res = s.resolve(c1, c2, p1Name, p2Name);

    activeCoopSceneSession.resolution = res;
    state.cash += res.cash || 0;
    state.reputation = Math.min(100, state.reputation + (res.rep || 0));
    state.coop.coupleBond = Math.min(100, (state.coop.coupleBond || 82) + (res.coupleBond || 8));
    Object.values(state.roster).forEach((cs) => {
      if (cs.signed) cs.morale = Math.min(100, cs.morale + (res.morale || 6));
    });
    const cr = recordConduct(state, res.grace || 5, { kind: 'kind', reason: 'Same-Screen Co-Op Synergy' });
    saveState(state);

    celebrateTask({
      badge: '💑 COUCH CO-OP SYNERGY!',
      title: res.comboTitle,
      chips: [`+$${res.cash}`, `+${res.rep} Rep`, `♥ Synergy ${state.coop.coupleBond}%`, `✨ Grace +${cr.delta}`],
      category: 'social',
      theme: 'romance',
      sound: 'trophy',
      rumble: 'big'
    });
    syncCoopPush(`Couch Co-Op Scene: ${res.comboTitle}`);
    renderView();
  }
  openModal(renderSameScreenCoopSceneModal(state, activeCoopSceneSession));
}

function onCoopSceneKey(e) {
  if (!activeCoopSceneSession || activeCoopSceneSession.resolution) return;
  const k = e.key.toLowerCase();
  if (k === '1' || k === '2' || k === '3') {
    e.preventDefault();
    pickCoopSceneChoice('p1', Number(k) - 1);
  } else if (k === 'j' || k === '7') {
    e.preventDefault();
    pickCoopSceneChoice('p2', 0);
  } else if (k === 'k' || k === '8') {
    e.preventDefault();
    pickCoopSceneChoice('p2', 1);
  } else if (k === 'l' || k === '9') {
    e.preventDefault();
    pickCoopSceneChoice('p2', 2);
  }
}

function startSameScreenCoopScene() {
  cleanupCoopSceneSession();
  if (!state.coop.enabled) {
    state.coop.enabled = true;
    saveState(state);
    renderView();
  }
  const scene = COUCH_COOP_SCENES[coopSceneCursor % COUCH_COOP_SCENES.length];
  coopSceneCursor += 1;
  activeCoopSceneSession = { scene, p1Pick: null, p2Pick: null, resolution: null };
  window.addEventListener('keydown', onCoopSceneKey);
  gamepad.setMinigameHandler((slot, btn) => {
    if (!activeCoopSceneSession || activeCoopSceneSession.resolution) return;
    const idx = btn === 'X' ? 0 : btn === 'A' ? 1 : btn === 'Y' ? 2 : -1;
    if (idx < 0) return;
    // With 2 controllers: Pad 1 -> P1, Pad 2 -> P2. With 1 controller: fills P1 first, then P2!
    if (gamepad.getCount() >= 2) {
      pickCoopSceneChoice(slot === 1 ? 'p2' : 'p1', idx);
    } else {
      pickCoopSceneChoice(activeCoopSceneSession.p1Pick === null ? 'p1' : 'p2', idx);
    }
  });
  audio.playSpark();
  openModal(renderSameScreenCoopSceneModal(state, activeCoopSceneSession));
}

function finishInteractionWithMode(pending, manualChoice = null, { silent = false, autoMeta = null } = {}) {
  const { kind, charId, payload } = pending;
  const isManual = Boolean(manualChoice);
  const isAutoAdaptive = Boolean(autoMeta);
  const replyOverride = manualChoice?.customReply || manualChoice?.reply || null;

  // Helper to layer manual or adaptive-auto reaction delta + Velvet Grace on top of base resolution
  const applyManualDeltas = (targetId) => {
    if (!isManual || !manualChoice?.effects) return null;
    const bond = getCharBond(state, targetId);
    const rObj = state.roster?.[targetId];
    const baseChem = Number(pending.baseEffects?.chemistry || 0);
    const baseTrust = Number(pending.baseEffects?.trust || 0);
    const diffChem = (manualChoice.effects.chemistry || 0) - baseChem;
    const diffTrust = (manualChoice.effects.trust || 0) - baseTrust;
    if (bond) {
      if (diffChem) bond.chemistry = Math.max(0, Math.min(100, bond.chemistry + diffChem));
      if (diffTrust) bond.trust = Math.max(0, Math.min(100, bond.trust + diffTrust));
    }
    if (rObj && manualChoice.effects.morale) {
      rObj.morale = Math.max(0, Math.min(100, rObj.morale + Math.round(manualChoice.effects.morale * 0.4)));
    }
    const cr = manualChoice.effects.grace
      ? recordConduct(state, manualChoice.effects.grace, {
          kind: 'kind',
          reason: isAutoAdaptive ? `Daily autonomous reaction (${manualChoice.style})` : `Manual character reaction (${manualChoice.style})`
        })
      : null;
    saveState(state);
    return cr;
  };

  // Fallback direct bond update if an overdue silent sweep hits a once-per-week sim guard
  const applyFallbackSilent = (targetId) => {
    const cDef = getCharDef(targetId);
    const bond = getCharBond(state, targetId);
    const rObj = state.roster?.[targetId];
    const eff = manualChoice?.effects || pending.baseEffects || { chemistry: 0, trust: 6, morale: 4 };
    const chemDelta = Number(eff.chemistry || 0);
    const trustDelta = Number(eff.trust || 0);
    const moraleDelta = Number(eff.morale || 0);
    if (bond) {
      bond.chemistry = Math.max(0, Math.min(100, (bond.chemistry || 0) + chemDelta));
      bond.trust = Math.max(0, Math.min(100, (bond.trust || 0) + trustDelta));
    }
    if (rObj && moraleDelta) {
      rObj.morale = Math.max(0, Math.min(100, (rObj.morale || 75) + Math.round(moraleDelta * 0.5)));
    }
    const replyUsed = replyOverride || pending.canonicalReply || 'Responded thoughtfully in character.';
    recordWorldDecision(state, {
      charId: targetId,
      kind,
      style: manualChoice?.style || pending.chosenStyle || '',
      label: pending.chosenLabel || '',
      effects: eff,
      wasManual: isManual && !isAutoAdaptive,
      wasAutoDaily: isAutoAdaptive,
      summary: replyUsed
    });
    saveState(state);
    return {
      charId: targetId,
      charName: cDef?.name || 'Artist',
      kind,
      actorName: pending.actorName || 'Director',
      chosenStyle: pending.chosenStyle || 'Interaction',
      reply: replyUsed,
      leanShort: autoMeta?.leanShort || manualChoice?.style || '✨ True-to-Self',
      factors: autoMeta?.factors || [],
      chemDelta,
      trustDelta,
      moraleDelta
    };
  };

  const finalizeSilent = (targetId, replyUsed, effObj) => {
    const cDef = getCharDef(targetId);
    const eff = isManual && manualChoice?.effects ? manualChoice.effects : effObj || pending.baseEffects || {};
    recordWorldDecision(state, {
      charId: targetId,
      kind,
      style: isManual ? manualChoice.style : pending.chosenStyle || '',
      label: pending.chosenLabel || '',
      effects: eff,
      wasManual: isManual && !isAutoAdaptive,
      wasAutoDaily: isAutoAdaptive,
      summary: replyUsed
    });
    saveState(state);
    return {
      charId: targetId,
      charName: cDef?.name || 'Artist',
      kind,
      actorName: pending.actorName || 'Director',
      chosenStyle: pending.chosenStyle || 'Interaction',
      reply: replyUsed,
      leanShort: autoMeta?.leanShort || manualChoice?.style || '✨ True-to-Self',
      factors: autoMeta?.factors || [],
      chemDelta: Number(eff.chemistry || 0),
      trustDelta: Number(eff.trust || 0),
      moraleDelta: Number(eff.morale || 0)
    };
  };

  const recordNonSilent = (targetId, replyUsed, effObj) => {
    const eff = isManual && manualChoice?.effects ? manualChoice.effects : effObj || pending.baseEffects || {};
    recordWorldDecision(state, {
      charId: targetId,
      kind,
      style: isManual ? manualChoice.style : pending.chosenStyle || '',
      label: pending.chosenLabel || '',
      effects: eff,
      wasManual: isManual && !isAutoAdaptive,
      wasAutoDaily: isAutoAdaptive,
      summary: replyUsed
    });
    saveState(state);
  };

  if (kind === 'date') {
    const res = resolveDateChoice(state, { ...payload, allowSelfResolution: true });
    if (res.error) {
      if (silent) return applyFallbackSilent(charId);
      toast(res.error);
      return null;
    }
    const cr = applyManualDeltas(charId);
    const displayRes = isManual
      ? { ...res, choice: { ...res.choice, reply: replyOverride }, conductResult: cr || res.conductResult }
      : res;
    if (silent) return finalizeSilent(charId, displayRes.choice.reply, res.choice.effects);
    recordNonSilent(charId, displayRes.choice.reply, res.choice.effects);
    if ((isManual ? manualChoice.effects.chemistry : res.choice.effects.chemistry) >= 8 || isManual) {
      celebrateTask({
        badge: isAutoAdaptive
          ? `🔮 ${res.charDef.name.split(' ')[0].toUpperCase()} DECIDED NATURALLY`
          : isManual
          ? `🎭 ${res.charDef.name.split(' ')[0].toUpperCase()} REACTED`
          : '♥ ELECTRIC EVENING',
        title: `Date with ${res.charDef.name.split(' ')[0]}`,
        chips: [
          `Chem ${res.charState.chemistry}`,
          `Trust ${res.charState.trust}`,
          ...(isAutoAdaptive ? [autoMeta.leanShort] : isManual ? [manualChoice.style] : ['+10 Allure XP'])
        ],
        category: 'social',
        theme: 'romance',
        sound: 'romance',
        rumble: 'romance'
      });
    } else {
      audio.playWarning();
    }
    syncCoopPush(`${pending.actorName} went on a date with ${res.charDef.name.split(' ')[0]}`);
    openModal(renderDateModal(state, charId, displayRes, { speakingCharId: voice.speakingCharId, mode: voice.mode }));
    voice.speak(charId, displayRes.choice.reply);
    renderHud();
    if (res.leveled) {
      audio.playBossFanfare();
      toast('✦ Emotional Intelligence leveled up!');
    }
    return null;
  }

  if (kind === 'hangout') {
    const res = resolveHangoutChoice(state, { ...payload, allowSelfResolution: true });
    if (res.error) {
      if (silent) return applyFallbackSilent(charId);
      toast(res.error);
      return null;
    }
    const cr = applyManualDeltas(charId);
    const displayRes = isManual
      ? { ...res, choice: { ...res.choice, reply: replyOverride }, conductResult: cr || res.conductResult }
      : res;
    if (silent) return finalizeSilent(charId, displayRes.choice.reply, res.choice.effects);
    recordNonSilent(charId, displayRes.choice.reply, res.choice.effects);
    if ((res.choice.effects.trust || 0) >= 10 || isManual) {
      celebrateTask({
        badge: isAutoAdaptive
          ? `🔮 ${res.charDef.name.split(' ')[0].toUpperCase()} DECIDED NATURALLY`
          : isManual
          ? `🎭 ${res.charDef.name.split(' ')[0].toUpperCase()} REACTED`
          : '🤝 FRIENDSHIP DEEPENED',
        title: `Hung Out with ${res.charDef.name.split(' ')[0]}`,
        chips: [`Trust ${res.charState.trust}`, isAutoAdaptive ? autoMeta.leanShort : res.friendshipTier],
        category: 'social',
        theme: 'emerald',
        sound: 'streak',
        rumble: 'tap'
      });
    } else audio.playWarning();
    syncCoopPush(`${pending.actorName} hung out with ${res.charDef.name.split(' ')[0]}`);
    openModal(renderHangoutModal(state, charId, displayRes, { speakingCharId: voice.speakingCharId, mode: voice.mode }));
    voice.speak(charId, displayRes.choice.reply);
    renderHud();
    if (res.leveled) toast('✦ Skill leveled up from hanging out!');
    return null;
  }

  if (kind === 'story') {
    const res = resolvePersonalStoryChoice(state, payload);
    if (res.error) {
      if (silent) return applyFallbackSilent(charId);
      audio.playWarning();
      toast(res.error);
      return null;
    }
    applyManualDeltas(charId);
    const displayRes = isManual ? { ...res, choice: { ...res.choice, reply: replyOverride } } : res;
    if (silent) return finalizeSilent(charId, displayRes.choice.reply, res.choice.effects);
    recordNonSilent(charId, displayRes.choice.reply, res.choice.effects);
    celebrateTask({
      badge: isAutoAdaptive
        ? `🔮 NATURAL STORY REPLY · CH.${res.bond.storyChapter}`
        : isManual
        ? `🎭 MANUAL STORY REPLY · CH.${res.bond.storyChapter}`
        : `📖 CHAPTER ${res.bond.storyChapter} COMPLETE`,
      title: `${res.charDef.name}'s Personal Story`,
      chips: [`Trust ${res.bond.trust}`, `Chem ${res.bond.chemistry}`, ...res.statNotes.slice(0, 2)],
      category: 'social',
      theme: 'romance',
      sound: 'romance',
      rumble: 'romance'
    });
    syncCoopPush(`${pending.actorName} advanced ${res.charDef.name}'s Story (Ch. ${res.bond.storyChapter})`);
    openModal(renderPersonalStoryModal(state, charId, displayRes, { speakingCharId: voice.speakingCharId, mode: voice.mode }));
    voice.speak(charId, displayRes.choice.reply);
    renderView();
    return null;
  }

  if (kind === 'karaoke') {
    const sRes = resolveKaraokeSocialChoice(state, payload);
    if (sRes.error) {
      if (silent) return applyFallbackSilent(charId);
      toast(sRes.error);
      return null;
    }
    applyManualDeltas(charId);
    const displayRes = isManual ? { ...sRes, choice: { ...sRes.choice, reply: replyOverride } } : sRes;
    if (silent) return finalizeSilent(charId, displayRes.choice.reply, sRes.choice.effects);
    recordNonSilent(charId, displayRes.choice.reply, sRes.choice.effects);
    if (payload.choiceKey === 'flirt') audio.playSpark();
    else audio.playSuccess();
    syncCoopPush(`${pending.actorName} chatted backstage at Karaoke`);
    if (ui.lastKaraokeResult) {
      openModal(renderKaraokeEncounterModal(state, ui.lastKaraokeResult, displayRes, { speakingCharId: voice.speakingCharId, mode: voice.mode }));
    } else {
      closeModal();
      toast(`🎭 ${sRes.charDef.name}: "${displayRes.choice.reply.replace(/\*/g, '').slice(0, 120)}"`);
    }
    voice.speak(charId, displayRes.choice.reply);
    renderHud();
    if (sRes.leveled) toast('✦ Emotional Intelligence leveled up!');
    return null;
  }

  if (kind === 'court') {
    const res = resolveCourtEveningChoice(state, payload);
    if (res.error) {
      if (silent) return applyFallbackSilent(charId);
      toast(res.error);
      return null;
    }
    applyManualDeltas(res.lead.id);
    const displayRes = isManual ? { ...res, replyText: replyOverride } : res;
    if (silent) return finalizeSilent(res.lead.id, displayRes.replyText, res.choice.effects);
    recordNonSilent(res.lead.id, displayRes.replyText, res.choice.effects);
    audio.playSpark();
    syncCoopPush(`Velvet Court Evening (${res.harmony}% harmony)`);
    openModal(renderCourtEveningModal(state, displayRes, { speakingCharId: voice.speakingCharId, mode: voice.mode }));
    voice.speak(res.lead.id, displayRes.replyText);
    renderHud();
    toast(`👑 Velvet Court Harmony: ${res.harmony}%!`);
    return null;
  }

  if (kind === 'triad') {
    const res = resolveThreesomeChoice(state, payload);
    if (res.error) {
      if (silent) return applyFallbackSilent(charId);
      audio.playWarning();
      toast(res.error);
      return null;
    }
    applyManualDeltas(res.leadDef.id);
    const displayRes = isManual ? { ...res, replyText: replyOverride } : res;
    if (silent) return finalizeSilent(res.leadDef.id, displayRes.replyText, res.choice.effects);
    recordNonSilent(res.leadDef.id, displayRes.replyText, res.choice.effects);
    celebrateTask({
      badge: isAutoAdaptive ? `🔮 NATURAL TRIAD REPLY` : isManual ? `🎭 MANUAL TRIAD REPLY` : '💋 VELVET TRIAD MAGIC',
      title: res.summaryNames,
      chips: [`+${res.choice.effects.chemistry} Chem`, `+${res.choice.effects.trust} Trust`, '+14 Allure XP'],
      category: 'social',
      theme: 'romance',
      sound: 'romance',
      rumble: 'romance'
    });
    syncCoopPush(`Shared Triad Evening (${res.summaryNames})`);
    openModal(renderThreesomeSceneModal(state, payload, displayRes, { speakingCharId: voice.speakingCharId, mode: voice.mode }));
    voice.speak(res.leadDef.id, displayRes.replyText);
    renderView();
    return null;
  }

  if (kind === 'group') {
    const res = resolveGroupMeetingChoice(state, payload);
    if (res.error) {
      if (silent) return applyFallbackSilent(charId);
      audio.playWarning();
      toast(res.error);
      return null;
    }
    applyManualDeltas(charId);
    const displayRes = isManual ? { ...res, replyText: replyOverride } : res;
    if (silent) return finalizeSilent(charId, displayRes.replyText, res.choice.effects);
    recordNonSilent(charId, displayRes.replyText, res.choice.effects);
    celebrateTask({
      badge: isAutoAdaptive ? `🔮 NATURAL SUMMIT REPLY` : isManual ? `🎭 MANUAL SUMMIT REPLY` : '🥂 GROUP SUMMIT COMPLETE',
      title: `Cast Mixer (${res.defs.length} Stars)`,
      chips: [`+${res.choice.effects.trust} Trust`, `+${res.choice.effects.morale} Morale`],
      category: 'social',
      theme: 'emerald',
      sound: 'streak',
      rumble: 'tap'
    });
    syncCoopPush(`Hosted Cast Group Meeting (${res.namesList})`);
    openModal(renderGroupMeetingModal(state, displayRes));
    if (isManual) voice.speak(charId, displayRes.replyText);
    renderView();
    pulseHudMetric('#hud-pill-cash');
    pulseHudMetric('#hud-pill-rep');
    return null;
  }
  return null;
}

function runDailyAutoReactionSweep({ forceEndOfDay = false, triggerReason = 'New Day', showModal = true } = {}) {
  const due = collectDuePendingReactions(state, { forceEndOfDay });
  if (!state.worldDecisions) state.worldDecisions = {};
  if (!due.length) {
    state.worldDecisions.lastDailySweepDay = getLocalDayKey();
    return [];
  }

  const results = [];
  due.forEach((pending) => {
    // Don't interrupt the player mid-sentence on a background tick if they currently have this modal open!
    if (!forceEndOfDay && activeManualReaction && activeManualReaction.id === pending.id) return;
    removePendingCharReaction(state, pending.id);
    if (activeManualReaction && activeManualReaction.id === pending.id) {
      activeManualReaction = null;
    }
    const cDef = getCharDef(pending.charId);
    const opts = buildManualReactionOptions(cDef, pending);
    const prediction = predictAdaptiveAutoReaction(state, cDef, pending, opts);
    const summary = finishInteractionWithMode(pending, prediction.chosenOption, {
      silent: true,
      autoMeta: {
        triggerReason,
        leanShort: prediction.leanShort,
        factors: prediction.factors
      }
    });
    if (summary) {
      results.push(summary);
      if (!Array.isArray(state.worldDecisions.dailyAutoLog)) state.worldDecisions.dailyAutoLog = [];
      state.worldDecisions.dailyAutoLog.unshift({
        ...summary,
        week: state.week,
        day: getLocalDayKey(),
        triggerReason,
        resolvedAt: Date.now()
      });
      state.worldDecisions.dailyAutoLog = state.worldDecisions.dailyAutoLog.slice(0, 20);
      logEvent(
        state,
        'social',
        `🌙 ${summary.charName} reacted automatically (${summary.leanShort} — ${prediction.reasonSummary}).`
      );
    }
  });

  state.worldDecisions.lastDailySweepDay = getLocalDayKey();
  saveState(state);

  if (results.length > 0) {
    syncCoopPush(`Daily autonomous reactions resolved (${results.length} character${results.length === 1 ? '' : 's'})`);
    renderView();
    if (showModal) {
      const modalRoot = document.getElementById('modal-root');
      const modalClosed = !modalRoot || modalRoot.classList.contains('hidden');
      if (forceEndOfDay || modalClosed) {
        audio.playSpark();
        openModal(renderDailyAutoReactionsDigestModal(results, triggerReason));
      } else {
        toast(`🌙 ${results.length} unconfirmed character reaction(s) resolved automatically for ${triggerReason}!`);
      }
    }
  }
  return results;
}

function triggerOrInterceptCharReaction(entry) {
  if (isCharAutoReact(state, entry.charId)) {
    finishInteractionWithMode(entry, null);
    return;
  }
  // Persist immediately with today's End-of-Day deadline so even if closed/unconfirmed, the character auto-reacts in time!
  const stamped = queuePendingCharReaction(state, entry);
  activeManualReaction = stamped;
  audio.playSpark();
  openModal(renderCharReactionControlModal(state, stamped));
}

let spireKeyHandler = null;
let spireQolUnbind = null;
const spireCardFocusIdx = [0, 0];

function unbindSpireQol() {
  if (typeof spireQolUnbind === 'function') {
    try { spireQolUnbind(); } catch {}
    spireQolUnbind = null;
  }
}

let spireAutoEndTimer = null;
let spireHypeSession = null;
function ensureSpireHypeSession(run) {
  const aiAlly = (run?.party || []).find((m, idx) => idx > 0 && m.control === 'ai') || null;
  const activeParty = getActivePartyContext(state);
  const comp = activeParty.aiCompanion;
  const isAiAlly = Boolean(aiAlly || activeParty.isAiAllyMode);
  const allyName = isAiAlly ? (comp?.name || aiAlly?.name || 'Partner') : (run?.party?.[1]?.name || 'Partner');
  const allyCharId = isAiAlly ? (comp?.id || aiAlly?.charId || null) : (run?.party?.[1]?.charId || null);
  const allEnemies = Array.isArray(run?.combat?.enemies) ? run.combat.enemies : [];
  const livingEnemies = allEnemies.filter((e) => e && e.hp > 0);
  const spireRivalChars = (livingEnemies.length ? livingEnemies : allEnemies)
    .map((e) => e?.rivalChar)
    .filter(Boolean);
  const liveEnemy = livingEnemies[0] || allEnemies[0] || null;
  const enemyName = liveEnemy?.rivalName || liveEnemy?.name || 'Spire Guardian';
  const enemyIcon = liveEnemy?.rivalFlag || liveEnemy?.icon || '😈';
  if (!spireHypeSession) {
    spireHypeSession = createAllyHypeSession({
      allyName,
      allyIcon: comp?.flag || aiAlly?.heroIcon || '💖',
      allyCharId,
      enemyName,
      enemyIcon,
      enemies: spireRivalChars,
      strictEnemies: true,
      hasOpponents: spireRivalChars.length > 0,
      announceStart: false,
      isAiAlly,
      gameId: 'velvet_spire',
      rapidWindowMs: 4800
    });
  } else {
    spireHypeSession.setAllyInfo({
      name: allyName,
      icon: comp?.flag || aiAlly?.heroIcon || '💖',
      charId: allyCharId,
      isAi: isAiAlly,
      enemyName,
      enemyIcon,
      enemies: spireRivalChars
    });
  }
  const myHp = run?.partyHp ?? run?.hp ?? null;
  const myMaxHp = run?.partyMaxHp ?? run?.maxHp ?? null;
  const enHp = (run?.combat?.enemies || []).reduce((s, e) => s + Math.max(0, e.hp || 0), 0);
  const enMax = (run?.combat?.enemies || []).reduce((s, e) => s + Math.max(1, e.maxHp || e.hp || 1), 0);
  if (myHp !== null && myMaxHp > 0) {
    spireHypeSession.setMatchState({ myHp, myMaxHp, enemyHp: enHp, enemyMaxHp: enMax || 1 });
  }
  return spireHypeSession;
}
function clearSpireAutoEndTimer() {
  if (spireAutoEndTimer) {
    clearTimeout(spireAutoEndTimer);
    spireAutoEndTimer = null;
  }
}

function unbindSpireCombatControls() {
  clearSpireAutoEndTimer();
  if (spireKeyHandler) {
    window.removeEventListener('keydown', spireKeyHandler);
    spireKeyHandler = null;
  }
  if (document.querySelector('[data-sts2-active-run]')) {
    gamepad.setMinigameHandler(null);
  }
}

function focusSpireHandCard(seatIdx, idx) {
  const sIdx = seatIdx === 1 ? 1 : 0;
  const cls = sIdx === 0 ? 'is-gp-focus-p1' : 'is-gp-focus-p2';
  const scope = document.querySelector(`#modal-root [data-sts2-hand-seat="${sIdx}"]`);
  document.querySelectorAll(`#modal-root .sts2-card.${cls}`).forEach((c) => c.classList.remove(cls));
  if (!scope) return null;
  const cards = [...scope.querySelectorAll('[data-spire-play-card]:not([disabled])')];
  if (!cards.length) return null;
  spireCardFocusIdx[sIdx] = ((idx % cards.length) + cards.length) % cards.length;
  const el = cards[spireCardFocusIdx[sIdx]];
  el.classList.add(cls);
  el.scrollIntoView?.({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  return el;
}

function bindSpireCombatControls() {
  unbindSpireCombatControls();
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot || !modalRoot.querySelector('[data-sts2-active-run]')) return;

  focusSpireHandCard(0, spireCardFocusIdx[0]);
  if (gamepad.getCount() >= 2) {
    focusSpireHandCard(1, spireCardFocusIdx[1]);
  }

  spireKeyHandler = (e) => {
    if (!document.querySelector('[data-sts2-active-run]')) { unbindSpireCombatControls(); return; }
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (modalRoot.querySelector('.xbox-start-menu-overlay[data-open="1"]')) return;
    if (e.key >= '1' && e.key <= '7') {
      const btn = modalRoot.querySelector(`[data-sts2-hand-seat="0"] [data-spire-card-idx="${Number(e.key) - 1}"]:not([disabled])`);
      if (btn) { e.preventDefault(); btn.click(); }
    } else if (e.key === 'Tab') {
      const foes = [...modalRoot.querySelectorAll('[data-spire-target]:not(.is-dead)')];
      if (foes.length > 1) {
        e.preventDefault();
        const curIdx = foes.findIndex((f) => f.classList.contains('is-targeted'));
        foes[(curIdx + 1) % foes.length]?.click();
      }
    } else if (e.key.toLowerCase() === 'e') {
      const endBtn = modalRoot.querySelector('[data-spire-end-turn="0"], [data-spire-end-turn]');
      if (endBtn) { e.preventDefault(); endBtn.click(); }
    }
  };
  window.addEventListener('keydown', spireKeyHandler);

  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (!document.querySelector('[data-sts2-active-run]')) { unbindSpireCombatControls(); return; }
      if (btn === 'PAUSE') {
        modalRoot.querySelector('[data-xbox-menu-open]')?.click();
        return;
      }
      // Strict Xbox Hand Ownership: Pad 1 (slot 0) controls ONLY P1's hand, Pad 2 (slot 1) controls ONLY P2's hand!
      const seatIdx = slot === 1 ? 1 : 0;
      const hasSeat = Boolean(modalRoot.querySelector(`[data-sts2-hand-seat="${seatIdx}"]`));
      if (!hasSeat) return;

      if (btn === 'LEFT' || btn === 'LB') {
        audio.playArcadeFoley('move');
        focusSpireHandCard(seatIdx, spireCardFocusIdx[seatIdx] - 1);
      } else if (btn === 'RIGHT' || btn === 'RB') {
        audio.playArcadeFoley('move');
        focusSpireHandCard(seatIdx, spireCardFocusIdx[seatIdx] + 1);
      } else if (btn === 'A') {
        const el = focusSpireHandCard(seatIdx, spireCardFocusIdx[seatIdx]);
        if (el) {
          el.setAttribute('data-spire-from-pad', String(seatIdx));
          el.click();
        }
      } else if (btn === 'X' || btn === 'UP' || btn === 'DOWN') {
        const foes = [...modalRoot.querySelectorAll('[data-spire-target]:not(.is-dead)')];
        if (foes.length > 1) {
          const curIdx = foes.findIndex((f) => f.classList.contains('is-targeted'));
          foes[(curIdx + 1) % foes.length]?.click();
        }
      } else if (btn === 'Y') {
        const endBtn = modalRoot.querySelector(`[data-spire-end-turn="${seatIdx}"]`);
        if (endBtn) {
          endBtn.setAttribute('data-spire-from-pad', String(seatIdx));
          endBtn.click();
        }
      } else if (btn === 'LT' || btn === 'RT') {
        modalRoot.querySelector('[data-spire-use-potion]')?.click();
      } else if (btn === 'B') {
        // NEVER quit Spire on B! Press [Start] to open the Start Menu (Restart Run / Exit).
        audio.playClick();
      }
    },
    { dasMs: 180, arrMs: 95, consumeRb: true }
  );
}

function closeModal() {
  hideSpireStatusTooltip();
  unbindSpireCombatControls();
  unbindSpireQol();
  worldLobbyOpen = false;
  offlineSyncModalOpen = false;
  leaderboardModalOpen = false;
  lastLeaderboardSig = '';
  lastWorldLobbySig = '';
  activeManualReaction = null;
  cleanupAllModalRuntimes();
  const root = document.getElementById('modal-root');
  root.classList.add('hidden');
  root.innerHTML = '';
  stageCanvas.setPaused(false);
  if (gamepad.getCount() > 0) {
    setTimeout(() => gamepad.seedFocus(), 30);
  }
  syncFullscreenButtons();
  releaseGameOrientation({ immediate: true });
}

function launchEventShowcase(res) {
  clearShowcaseTimers();
  openModal(renderEventShowcaseModal(res, { speakingCharId: voice.speakingCharId, mode: voice.mode }));
  const canvas = document.getElementById('ev-showcase-canvas');
  if (canvas && res.showcase) {
    mountEventShowcaseCanvas(canvas, res.showcase);
  }
  // Sequentially illuminate all 3 choice-reactive storyboard beats as curtains part!
  showcaseBeatTimers.push(
    setTimeout(() => {
      document.querySelector('[data-ev-beat="1"]')?.classList.add('active');
    }, 1150)
  );
  showcaseBeatTimers.push(
    setTimeout(() => {
      document.querySelector('[data-ev-beat="2"]')?.classList.add('active');
      if (res.showcase?.outcomeType === 'triumph') {
        burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.34, 28);
      }
    }, 2400)
  );
  if (res.headlinerDef && res.showcase?.voicedMoment) {
    voice.speak(res.headlinerDef.id, res.showcase.voicedMoment);
  }
}

function syncVoiceUi({ speakingCharId, activeSpeakerRole, enabled, mode }) {
  // Automatically duck ambient lounge jazz while Narrator or Character is speaking!
  audio.setDucked(Boolean(speakingCharId));

  const hudBtn = document.getElementById('btn-voice');
  if (hudBtn) hudBtn.textContent = enabled ? '🎙 Voice On' : '🎙 Voice Off';

  const portraitCol = document.getElementById('vn-portrait-col');
  const statusEl = document.getElementById('vn-voice-status');
  const labelEl = document.getElementById('vn-voice-label');
  const modeBtn = document.querySelector('[data-toggle-voice-mode]');

  if (portraitCol && statusEl && labelEl) {
    const charId = portraitCol.getAttribute('data-char-id');
    const active = speakingCharId && charId === speakingCharId;
    const isCharSpeaking = active && activeSpeakerRole === 'character';
    const isNarratorSpeaking = active && activeSpeakerRole === 'narrator';
    const firstName = statusEl.getAttribute('data-char-name') || 'Artist';
    const dialect = voice.getDialectLabel(charId);

    portraitCol.classList.toggle('is-speaking', Boolean(isCharSpeaking));
    statusEl.classList.toggle('speaking', Boolean(active));
    if (isNarratorSpeaking) {
      labelEl.textContent = `🎬 Narrator (US) · setting scene…`;
    } else if (isCharSpeaking) {
      labelEl.textContent = `🎙 ${firstName} (${dialect}) is speaking…`;
    } else {
      labelEl.textContent = enabled
        ? `🎬 Narrator + ${firstName} (${dialect})`
        : 'Voice muted';
    }
  }
  if (modeBtn) {
    modeBtn.textContent = mode === 'full' ? '🎬 Full Scene (Narrator + Dialect)' : '💬 Dialect Lines Only';
  }
}

voice.onStateChange(syncVoiceUi);

// Event Delegation
document.addEventListener('click', (e) => {
  const target = e.target.closest('button, [data-open-char], [data-select-karaoke-song], [data-select-karaoke-guest], [data-select-brief], [data-toggle-cast-talent], [data-select-event-budget], [data-select-mus-genre], [data-select-mus-staging], [data-spire-target], [data-spire-select-seat], [data-open-autotime-modal]');
  if (!target) {
    // NEVER close an active live minigame (especially RTS box-select drag-out or edge-pan clicks!) on backdrop click!
    if (e.target.id === 'modal-root' && state.started && !isLiveMinigameActive()) {
      closeModal();
      renderHud();
    }
    return;
  }

  // Track Velvet Arcade card launches strictly for the current input combination!
  const trackedArcadeId = target.getAttribute('data-arcade-track-id');
  if (trackedArcadeId) {
    recordArcadePlayForInput(trackedArcadeId);
  }

  // Onboarding Start
  if (target.id === 'btn-start-game') {
    const pName = document.getElementById('onboard-player')?.value.trim() || 'Alex';
    const sName = document.getElementById('onboard-studio')?.value.trim() || 'Velvet & Spotlight';
    const rPref = document.getElementById('onboard-romance-pref')?.value || 'everyone';
    const rStyle = document.getElementById('onboard-rel-style')?.value || 'velvet-court';
    const playMode = document.getElementById('onboard-play-mode')?.value || 'solo';
    const p2Name = document.getElementById('onboard-p2-name')?.value.trim() || 'Partner';
    const onboardVarId = document.getElementById('onboard-char-variant')?.value || 'balanced_default';
    const onboardPolicy = document.getElementById('onboard-world-policy')?.value || 'balanced_coop';
    const onboardAtPreset = document.getElementById('onboard-autotime-preset')?.value || 'standard';
    state.playerName = pName;
    state.studioName = sName;
    state.romancePref = rPref;
    state.relationshipStyle = rStyle;
    if (state.coop?.players?.p1) {
      state.coop.players.p1.name = pName;
      state.coop.players.p1.romancePref = rPref;
      state.coop.players.p1.relationshipStyle = rStyle;
    }
    if (state.coop?.players?.p2) {
      state.coop.players.p2.name = p2Name;
    }
    applyStarterVariantToNewSave(state, onboardVarId);
    applyAutoTimePreset(state, onboardAtPreset);
    ensureLocalModerationLedger(state).localPolicy = onboardPolicy;
    setPlayingTogetherMode(state, playMode === 'together');
    state.started = true;
    saveState(state);
    updateWorldModeration(worldPortal.getActiveWorldId(), {
      op: 'set_policy',
      policy: onboardPolicy,
      defaultStarterVariant: onboardVarId
    });
    syncCoopPush(`${pName} opened ${sName}!`);
    audio.playSuccess();
    closeModal();
    renderView();
    toast(`Welcome, ${pName}! Your lounge lights are up.`);
    return;
  }

  // Open Velvet Studio Suite — Easy Beat Maker, Rap Vocal Auto-Sync/Noise-Reduction DAW & BPM Music Video Editor!
  if (target.id === 'btn-rap-studio' || target.id === 'btn-mv-editor' || target.hasAttribute('data-open-music-studio')) {
    audio.playClick();
    const initialTab = target.getAttribute('data-open-music-studio') === 'video' || target.id === 'btn-mv-editor' ? 'video' : 'audio';
    openModal('<div id="velvet-studio-host"></div>');
    const root = document.getElementById('modal-root');
    if (root) {
      root.innerHTML = '';
      mountVelvetStudioSuite(root, {
        initialTab,
        onToast: (msg) => toast(msg)
      });
    }
    return;
  }

  // Open Velvet Dream — OurDream.ai-Style Sexy Free-Text Chat (1-on-1 & Multi-Character Groups with Photos + Voice!)
  if (target.id === 'btn-velvet-dream' || target.hasAttribute('data-open-velvet-dream')) {
    audio.playClick();
    const rawTarget = target.getAttribute('data-open-velvet-dream') || '';
    const isGrp = rawTarget.startsWith('group:');
    const initialGroupId = isGrp ? (rawTarget.slice(6) || 'grp_paris_ny') : null;
    const initialCharId = !isGrp && rawTarget ? rawTarget : null;
    openModal('<div id="velvet-dream-host"></div>');
    const root = document.getElementById('modal-root');
    if (root) {
      root.innerHTML = '';
      mountVelvetDreamChat(root, state, {
        initialCharId,
        initialGroupId,
        onBondBoost: (cid, delta) => {
          const bond = getCharBond(state, cid);
          if (bond) {
            bond.chemistry = Math.min(100, (bond.chemistry || 0) + (delta.chemistry || 0));
            bond.trust = Math.min(100, (bond.trust || 0) + (delta.trust || 0));
            saveState(state);
          }
        }
      });
    }
    return;
  }

  // Open Public Minigame MMR Leaderboards Modal
  if (target.id === 'btn-leaderboards' || target.hasAttribute('data-open-leaderboard')) {
    audio.playClick();
    const gId = target.getAttribute('data-open-leaderboard') || ui.leaderboardGame || 'karaoke';
    openLeaderboardModal(gId);
    worldPresence.beat();
    return;
  }

  // Switch Active Minigame / Task Tab inside Public Leaderboards (works in BOTH standalone modal & Online Lounge!)
  const lbGamePick = target.getAttribute('data-lb-game');
  if (lbGamePick) {
    audio.playClick();
    ui.leaderboardGame = lbGamePick;
    if (leaderboardModalOpen) openLeaderboardModal(lbGamePick);
    else if (worldLobbyOpen) renderWorldLobbySmart(true);
    return;
  }

  // Open Offline Play & Auto Server Sync Hub
  if (target.id === 'btn-sync-status') {
    audio.playClick();
    openOfflineSyncHub();
    return;
  }

  if (target.hasAttribute('data-sync-now')) {
    audio.playClick();
    offlineSync.syncActiveWorld({ mode: 'auto', reason: 'Manual Sync' }).then((res) => {
      if (res.ok) toast(res.summary || '📶 Synced with Velvet server!');
      else toast(`✈️ ${res.error || 'Still offline — your local progress is safely saved!'}`);
      if (offlineSyncModalOpen) openOfflineSyncHub();
    });
    return;
  }

  if (target.hasAttribute('data-sync-push')) {
    audio.playClick();
    offlineSync.syncActiveWorld({ mode: 'push', reason: 'Manual Push Local → Server' }).then((res) => {
      if (res.ok) toast(res.summary || '⬆️ Pushed local save to server!');
      else toast(`✈️ ${res.error || 'Could not reach server.'}`);
      if (offlineSyncModalOpen) openOfflineSyncHub();
    });
    return;
  }

  if (target.hasAttribute('data-sync-pull')) {
    audio.playClick();
    offlineSync.syncActiveWorld({ mode: 'pull', reason: 'Manual Pull Server → Device' }).then((res) => {
      if (res.ok) toast(res.summary || '⬇️ Pulled latest world save from server!');
      else toast(`✈️ ${res.error || 'Could not reach server.'}`);
      if (offlineSyncModalOpen) openOfflineSyncHub();
    });
    return;
  }

  if (target.hasAttribute('data-toggle-offline-mode')) {
    audio.playClick();
    const nextOffline = !offlineSync.manualOfflineMode;
    offlineSync.setManualOfflineMode(nextOffline).then((res) => {
      if (nextOffline) {
        toast('✈️ Offline Mode ON — keep playing locally! Everything will auto-sync when you reconnect.');
      } else if (res.online) {
        toast('📶 Back online & synced with Velvet server!');
      } else {
        toast('✈️ Server not reachable on this network yet — staying safely in local Offline Mode.');
      }
      if (offlineSyncModalOpen) openOfflineSyncHub();
    });
    return;
  }

  if (target.hasAttribute('data-sw-precache')) {
    audio.playClick();
    offlineSync.triggerPrecacheAll().then((res) => {
      toast(res.message);
      if (offlineSyncModalOpen) openOfflineSyncHub();
    });
    return;
  }

  if (target.hasAttribute('data-save-sync-url')) {
    const val = document.getElementById('sync-server-url')?.value?.trim() || '';
    const res = offlineSync.setCustomServerUrl(val);
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      audio.playSuccess();
      toast(val ? `🌐 Home server set to ${val} — checking connection…` : '🌐 Using current server origin — checking connection…');
      offlineSync.probeAndAutoSync('Updated Server URL').then(() => {
        if (offlineSyncModalOpen) openOfflineSyncHub();
      });
    }
    return;
  }

  if (target.hasAttribute('data-export-save-json')) {
    audio.playClick();
    const wid = worldPortal.getActiveWorldId();
    const payload = JSON.stringify({ exportedAt: Date.now(), worldId: wid, state }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `velvet-spotlight-${wid}-wk${state.week}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('📦 Downloaded portable offline save file (.json)!');
    return;
  }

  // Open Multi-World Universe Portal (Browse, Enter Open/Private Worlds, or Create Your Own!)
  if (target.id === 'btn-world-portal' || target.hasAttribute('data-open-world-portal')) {
    audio.playClick();
    openWorldPortal();
    return;
  }

  if (target.hasAttribute('data-wp-refresh')) {
    audio.playClick();
    openWorldPortal();
    return;
  }

  // Create a Brand-New Open or Password-Protected World
  if (target.hasAttribute('data-wp-create')) {
    const name = document.getElementById('wp-new-name')?.value?.trim() || '';
    const icon = document.getElementById('wp-new-icon')?.value || '🌍';
    const tagline = document.getElementById('wp-new-tagline')?.value?.trim() || '';
    const privacy = document.getElementById('wp-new-privacy')?.value || 'open';
    const password = document.getElementById('wp-new-password')?.value?.trim() || '';
    const newWorldVariant = document.getElementById('wp-new-variant')?.value || 'balanced_default';
    const newWorldPolicy = document.getElementById('wp-new-policy')?.value || 'balanced_coop';
    const rawBlockedStr = document.getElementById('wp-new-blocked')?.value || '';
    const initialBlockedPlayers = rawBlockedStr
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const isPrivate = privacy === 'private' || Boolean(password);
    if (!name) {
      audio.playWarning();
      toast('Enter a name for your new world first!');
      return;
    }
    if (isPrivate && password.length < 2) {
      audio.playWarning();
      toast('🔒 Enter a password (at least 2 characters) for a password-protected private world!');
      return;
    }
    worldPortal
      .createWorld({
        name,
        icon,
        tagline,
        isPrivate,
        password,
        creatorName: getMyWorldName(),
        moderationPolicy: newWorldPolicy,
        defaultStarterVariant: newWorldVariant,
        initialBlockedPlayers
      })
      .then((res) => {
        if (res.error) {
          audio.playWarning();
          toast(res.error);
        } else if (res.world) {
          enterSelectedWorld(res.world.id, res.world, {
            isNewlyCreated: true,
            starterVariantId: newWorldVariant
          });
        }
      });
    return;
  }

  // Join / Unlock Any Open or Password-Protected World
  const joinWorldId = target.getAttribute('data-wp-join');
  if (joinWorldId) {
    const pwInputId = target.getAttribute('data-wp-pw-input');
    const password = pwInputId ? document.getElementById(pwInputId)?.value?.trim() || '' : '';
    worldPortal.joinWorld(joinWorldId, password).then((res) => {
      if (res.error) {
        audio.playWarning();
        toast(res.error);
      } else if (res.world) {
        enterSelectedWorld(res.world.id, res.world, { isNewlyCreated: false });
      }
    });
    return;
  }

  // Lock All Saved Private World Passwords on This Device
  if (target.hasAttribute('data-wp-forget-passwords')) {
    const wasPrivate = Boolean(worldPortal.activeWorldMeta?.isPrivate);
    worldPortal.forgetSavedPasswords();
    audio.playClick();
    if (wasPrivate) {
      saveState(state);
      coopSync.resetForWorld();
      worldPortal.setActiveWorld('main');
      setActiveSaveWorld('main');
      try {
        const url = new URL(window.location.href);
        url.searchParams.delete('world');
        window.history.replaceState({}, '', url.toString());
      } catch {}
      state = loadState('main');
      hydrateCustomContent(state);
      worldPresence.resetForWorld();
      worldPresence.beat();
      renderView(true);
      toast('🔒 Locked saved private worlds & returned safely to Velvet Main Universe.');
    } else {
      toast('🔒 Cleared saved private world passwords on this device.');
    }
    openWorldPortal();
    return;
  }

  // Copy World Portal Share / Xbox URL
  const copyWpInputId = target.getAttribute('data-copy-wp-url');
  if (copyWpInputId) {
    const input = document.getElementById(copyWpInputId);
    const txt = input?.value || window.location.href;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(txt).catch(() => {});
    } else if (input) {
      input.select();
      try { document.execCommand('copy'); } catch {}
    }
    audio.playClick();
    toast('📋 Copied world invite link!');
    return;
  }

  const copyRawText = target.getAttribute('data-copy-text');
  if (copyRawText) {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(copyRawText).catch(() => {});
    }
    audio.playClick();
    toast('🎮 Copied Xbox world link!');
    return;
  }

  // Open Live Shared World Online Lounge (or jump directly to Player Chat / Dates!)
  if (
    target.id === 'btn-world-lobby' ||
    target.hasAttribute('data-open-world-dates') ||
    target.hasAttribute('data-open-player-chat') ||
    target.hasAttribute('data-open-player-dm')
  ) {
    audio.playClick();
    if (target.hasAttribute('data-open-world-dates')) {
      ui.worldLobbyTab = 'dates';
    } else if (target.hasAttribute('data-open-player-chat') || target.hasAttribute('data-open-player-dm')) {
      ui.worldLobbyTab = 'chat';
      const peerId = target.getAttribute('data-open-player-dm');
      if (peerId) {
        ui.dmPeerId = peerId;
        worldPresence.markDmRead(peerId);
      }
    }
    worldLobbyOpen = true;
    offlineSyncModalOpen = false;
    lastWorldLobbySig = '';
    renderWorldLobbySmart(true);
    worldPresence.beat().then(() => {
      if (worldLobbyOpen) renderWorldLobbySmart(false);
    });
    return;
  }

  // Per-Device Layout Profile Selector (Phone / Tablet / PC / Xbox TV / Auto — local per device!)
  const devProfilePick = target.getAttribute('data-set-device-profile');
  if (devProfilePick) {
    setDeviceProfileOverride(devProfilePick);
    if (devProfilePick === 'xbox') setDeviceTvMode(true);
    else if (devProfilePick !== 'auto') setDeviceTvMode(false);
    const prof = applyTvModeUi();
    audio.playClick();
    toast(`🎛️ Optimized for ${prof.shortLabel}: ${prof.tip}`);
    worldPresence.beat();
    renderHud();
    if (worldLobbyOpen) renderWorldLobbySmart(true);
    return;
  }

  // Select Peer in Cross-World Player-to-Player Chat
  const selPeer = target.getAttribute('data-select-dm-peer');
  if (selPeer) {
    audio.playClick();
    ui.dmPeerId = selPeer;
    worldPresence.markDmRead(selPeer);
    renderWorldLobbySmart(true);
    return;
  }

  // Send Direct Message to Another Real Player (Across ALL Worlds!)
  const dmTargetId = target.getAttribute('data-send-player-dm');
  if (dmTargetId) {
    const inp = document.getElementById('player-dm-input');
    const txt = inp?.value?.trim() || '';
    if (!txt) return;
    const devProf = getDeviceProfile({ gamepadCount: gamepad.getCount(), tvMode: getDeviceTvMode() });
    worldPresence
      .sendPlayerDm({
        toId: dmTargetId,
        fromName: getMyWorldName(),
        text: txt,
        deviceLabel: devProf.shortLabel
      })
      .then((res) => {
        if (res.error) {
          audio.playWarning();
          toast(res.error);
        } else {
          if (inp) inp.value = '';
          audio.playClick();
          if (worldLobbyOpen) renderWorldLobbySmart(true);
        }
      });
    return;
  }

  // Send Cross-World World-Session OR Xbox-Style 2P Network Co-Op Invite!
  const sessInvRaw = target.getAttribute('data-session-invite');
  if (sessInvRaw) {
    const [toId, mode] = sessInvRaw.split(':');
    const peer = (worldPresence.snapshot?.globalKnown || []).find((p) => p.id === toId);
    const devProf = getDeviceProfile({ gamepadCount: gamepad.getCount(), tvMode: getDeviceTvMode() });
    const myName = getMyWorldName();
    (async () => {
      if (mode === 'coop_2p_network') {
        state.coop.enabled = true;
        if (peer?.name) state.coop.players.p2.name = peer.name;
        coopSync.setDeviceRole('p1');
        saveState(state, worldPortal.getActiveWorldId(), { note: `Opened 2P Network Co-Op with ${peer?.name || 'Partner'}` });
        startWifiCoopSync();
        await coopSync.pushState(state, `${myName} opened 2P Network Co-Op!`);
        renderHud();
      } else {
        await offlineSync.syncActiveWorld({ mode: 'push', silent: true, reason: 'Session Invite Prep' });
      }
      const res = await worldPresence.sendSessionInvite({
        toId,
        toName: peer?.name || 'Player',
        fromName: myName,
        mode,
        deviceType: devProf.id,
        deviceLabel: devProf.shortLabel
      });
      if (res.error) {
        audio.playWarning();
        toast(res.error);
      } else {
        audio.playSpark();
        toast(
          mode === 'coop_2p_network'
            ? `🎮 Sent 2P Network Co-Op invite to ${peer?.name || 'player'} — their device will auto-sync & optimize when they accept!`
            : `🌍 Sent Cross-World Session invite to ${peer?.name || 'player'} — they'll sync straight into your world on accept!`
        );
        if (worldLobbyOpen) renderWorldLobbySmart(true);
      }
    })();
    return;
  }

  if (target.hasAttribute('data-quick-coop-boost')) {
    audio.playSuccess();
    const myName = getMyWorldName();
    sendOnlineCoopPulse({
      playerName: myName,
      kind: 'boost',
      points: 16,
      label: `⚡ ${myName} cheered & boosted the Co-Op Team (+16 Synergy)!`
    }).then(() => {
      worldPresence.beat();
      toast('⚡ Sent Live Co-Op Team Boost (+16) to your teammate!');
    });
    return;
  }

  const joinCoopMgRaw = target.getAttribute('data-join-coop-mg');
  if (joinCoopMgRaw) {
    audio.playSpark();
    const [gId, cId] = joinCoopMgRaw.split(':');
    const safeCid = cId || ui.arcadePartnerId || 'elena';
    const synthBtn = document.createElement('button');
    if (gId.startsWith('arcade_')) {
      synthBtn.setAttribute('data-play-arcade', `${gId}:${safeCid}`);
    } else {
      synthBtn.setAttribute('data-play-mg', `${gId}:${safeCid}`);
    }
    synthBtn.setAttribute('data-force-live-mg', '1');
    synthBtn.style.display = 'none';
    document.body.appendChild(synthBtn);
    synthBtn.click();
    synthBtn.remove();
    return;
  }

  if (target.hasAttribute('data-toggle-auto-accept-incoming')) {
    audio.playClick();
    const next = worldPresence.setAutoAcceptIncoming(!worldPresence.getAutoAcceptIncoming());
    toast(
      next
        ? '✅ Auto-Accept All Incoming: ON — collabs, dates & session invites auto-accept cleanly (blocked players stay blocked)!'
        : '🛑 Auto-Accept Incoming: OFF — you will now manually review incoming requests.'
    );
    worldPresence.beat();
    if (worldLobbyOpen) renderWorldLobbySmart(true);
    return;
  }

  // Respond to Incoming Cross-World Session / 2P Network Co-Op Invite (Accept = Auto-Switch World + Sync + Device Optimize!)
  const sessRespRaw = target.getAttribute('data-session-respond');
  if (sessRespRaw) {
    const [invId, decision] = sessRespRaw.split(':');
    handleSessionInviteDecision(invId, decision, { isAuto: false });
    return;
  }

  // Open Async Player Date Composer Modal (Works for Online AND Offline Players!)
  const pdateTargetId = target.getAttribute('data-open-pdate-composer');
  if (pdateTargetId) {
    const allKnown = [
      ...(worldPresence.snapshot?.knownPlayers || []),
      ...(worldPresence.snapshot?.globalKnown || []),
      ...(worldPresence.snapshot?.online || [])
    ];
    const targetPlayer = allKnown.find((p) => p.id === pdateTargetId);
    if (!targetPlayer) {
      audio.playWarning();
      toast('Could not find that player in the World Directory.');
      return;
    }
    worldLobbyOpen = false;
    audio.playSpark();
    openModal(renderPlayerDateComposerModal({ targetPlayer, myName: getMyWorldName() }));
    return;
  }

  // Submit Async Player Date Invite (Non-blocking: goes Live or On Hold until target logs in!)
  const submitPdateTo = target.getAttribute('data-submit-player-date');
  if (submitPdateTo) {
    const venue = document.getElementById('pdate-venue')?.value || 'Candlelit Rooftop Champagne';
    const tone = document.getElementById('pdate-tone')?.value || 'charming';
    const message = document.getElementById('pdate-msg')?.value?.trim() || '';
    const myName = getMyWorldName();
    worldPresence.sendPlayerDate({ toId: submitPdateTo, fromName: myName, venue, tone, message }).then((res) => {
      if (res.error) {
        audio.playWarning();
        toast(res.error);
      } else {
        const cr = tone !== 'bold' ? recordConduct(state, 2, { kind: 'kind', reason: 'Thoughtful player date invite' }) : null;
        saveState(state);
        celebrateTask({
          badge: res.targetOnline ? '💋 LIVE PLAYER DATE SENT!' : '⏳ DATE ON HOLD — KEEP PLAYING!',
          title: `${res.date.toName} · ${res.date.venue}`,
          chips: [
            res.targetOnline ? 'Online Now — Instant Invite' : 'Waiting for Login — Non-Blocking',
            ...(cr ? [`✨ Velvet Grace +${cr.delta}`] : [])
          ],
          category: 'social',
          theme: 'romance',
          sound: 'romance',
          rumble: 'romance'
        });
        ui.worldLobbyTab = 'dates';
        worldLobbyOpen = true;
        renderWorldLobbySmart(true);
        renderView();
      }
    });
    return;
  }

  // React to an Incoming Player Date (Live OR Delivered After Being Offline!)
  const pdateReactRaw = target.getAttribute('data-pdate-react') || target.getAttribute('data-pdate-quick-react');
  if (pdateReactRaw) {
    const [dateId, decision] = pdateReactRaw.split(':');
    const replyText = document.getElementById(`pdate-reply-${dateId}`)?.value?.trim() || '';
    worldPresence.reactPlayerDate({ dateId, decision, replyText }).then((res) => {
      if (res.error) {
        audio.playWarning();
        toast(res.error);
        return;
      }
      if (decision === 'block') {
        audio.playWarning();
        toast(`🚫 Blocked ${res.date?.fromName || 'player'} and removed invite.`);
        if (worldLobbyOpen) renderWorldLobbySmart(true);
        return;
      }
      if (res.cashReward) state.cash += res.cashReward;
      if (res.repReward) state.reputation = Math.min(100, state.reputation + res.repReward);
      const cr = res.graceDelta ? recordConduct(state, res.graceDelta, { kind: 'kind', reason: 'Courteous player date response' }) : null;
      saveState(state);
      celebrateTask({
        badge: decision === 'accept_romantic' ? '💋 PLAYER DATE SPARK!' : decision === 'accept_friendly' ? '🥂 WARM FRIENDSHIP!' : '🌙 COURTEOUS RAINCHECK',
        title: res.outcomeTitle || 'Responded to Player Date!',
        chips: [
          ...(res.cashReward ? [`+$${res.cashReward}`] : []),
          ...(res.bond ? [`${res.bond.statusLabel} (♥${res.bond.chemistry}/🤝${res.bond.trust})`] : []),
          ...(cr ? [`✨ Velvet Grace +${cr.delta}`] : [])
        ],
        category: 'social',
        theme: decision === 'accept_romantic' ? 'romance' : 'emerald',
        sound: decision === 'accept_romantic' ? 'romance' : 'streak',
        rumble: decision === 'accept_romantic' ? 'romance' : 'tap'
      });
      syncCoopPush(`Responded to player date with ${res.date?.fromName || 'player'}`);
      renderView();
      if (worldLobbyOpen) renderWorldLobbySmart(true);
    });
    return;
  }

  // Save Per-Device Online Display Name
  if (target.hasAttribute('data-world-save-name')) {
    const raw = document.getElementById('world-my-name')?.value?.trim() || '';
    if (!raw) {
      audio.playWarning();
      toast('Enter an online display name first!');
      return;
    }
    const saved = worldPresence.setDisplayName(raw);
    audio.playSuccess();
    toast(`🪪 Online name saved on this device as "${saved}"!`);
    worldPresence.beat().then(() => {
      if (worldLobbyOpen) renderWorldLobbySmart(true);
    });
    return;
  }

  // Switch Live World Lounge Sub-Tabs (Online & Story <-> Shared Ventures & Projects)
  const wTab = target.getAttribute('data-world-tab');
  if (wTab) {
    audio.playClick();
    ui.worldLobbyTab = wTab;
    renderWorldLobbySmart(true);
    return;
  }

  // Create a New Shared OR Independent World Venture (Wrestling League, Event Mgmt, etc.)
  if (target.hasAttribute('data-create-venture')) {
    const nameInput = document.getElementById('ven-new-name');
    const name = nameInput?.value?.trim() || '';
    const type = document.getElementById('ven-new-type')?.value || 'wrestling';
    const policy = document.getElementById('ven-new-policy')?.value || 'open';
    const myName = getMyWorldName();
    worldPresence.createVenture({ playerName: myName, name, type, policy }).then((res) => {
      if (res.error) {
        audio.playWarning();
        toast(res.error);
      } else {
        if (nameInput) nameInput.value = '';
        celebrateTask({
          badge: `${res.venture.icon} VENTURE LAUNCHED`,
          title: res.venture.name,
          chips: [res.venture.typeLabel, policy === 'open' ? 'Open to Online Friends' : 'Invite-Only'],
          category: 'empire',
          theme: 'gold',
          sound: 'create',
          rumble: 'big'
        });
        if (worldLobbyOpen) {
          ui.worldLobbyTab = 'ventures';
          renderWorldLobbySmart(true);
        }
      }
    });
    return;
  }

  // Join an Open Shared Venture (or Leave one!)
  const joinVid = target.getAttribute('data-venture-join');
  if (joinVid) {
    const myName = getMyWorldName();
    worldPresence.updateVentureMember({ playerName: myName, ventureId: joinVid, action: 'join' }).then((res) => {
      if (res.error) {
        audio.playWarning();
        toast(res.error);
      } else {
        celebrateTask({
          badge: '🤝 JOINED SHARED VENTURE',
          title: res.venture.name,
          chips: [`${res.venture.members.length} Co-Managers`, res.venture.typeLabel],
          category: 'empire',
          theme: 'emerald',
          sound: 'streak',
          rumble: 'tap'
        });
        if (worldLobbyOpen) {
          ui.worldLobbyTab = 'ventures';
          renderWorldLobbySmart(true);
        }
      }
    });
    return;
  }

  const leaveVid = target.getAttribute('data-venture-leave');
  if (leaveVid) {
    const myName = getMyWorldName();
    worldPresence.updateVentureMember({ playerName: myName, ventureId: leaveVid, action: 'leave' }).then((res) => {
      if (res?.error) {
        audio.playWarning();
        toast(res.error);
        return;
      }
      audio.playClick();
      toast('Stepped back from venture.');
      if (worldLobbyOpen) {
        ui.worldLobbyTab = 'ventures';
        renderWorldLobbySmart(true);
      }
    });
    return;
  }

  // Invite an Online Friend Directly to Co-Manage a Specific Venture!
  const invVid = target.getAttribute('data-venture-invite');
  if (invVid) {
    const toId = document.getElementById(`ven-inv-${invVid}`)?.value;
    const myName = getMyWorldName();
    if (!toId) {
      toast('No other online players available to invite right now.');
      return;
    }
    worldPresence
      .sendInteraction({
        toId,
        kind: 'venture',
        ventureId: invVid,
        fromName: myName,
        message: 'Join me as Co-Manager!'
      })
      .then((res) => {
        if (res.error) {
          audio.playWarning();
          toast(res.error);
        } else {
          audio.playClick();
          toast('📨 Venture co-manager invite sent! They can Accept, Reject, or Block.');
        }
      });
    return;
  }

  // Run a Live Collaborative Show / Event inside Your Venture!
  const runVid = target.getAttribute('data-venture-run');
  if (runVid) {
    const myName = getMyWorldName();
    worldPresence.runVentureShow({ playerName: myName, ventureId: runVid }).then((res) => {
      if (res.error) {
        audio.playWarning();
        toast(res.error);
      } else {
        state.cash += res.payoutEach || 400;
        state.reputation = Math.min(100, state.reputation + 2);
        saveState(state);
        syncCoopPush(`Ran shared venture show for ${res.venture.name} (+$${res.payoutEach})`);
        celebrateTask({
          badge: `${res.venture.icon} SHOW #${res.venture.showsRun} · ${res.score}/100`,
          title: res.venture.name,
          chips: [`+$${res.payoutEach} Your Cut`, `+${res.fanGain.toLocaleString()} Fans`, `${res.venture.members.length} Co-Managers`],
          category: 'empire',
          theme: 'gold',
          sound: 'trophy',
          rumble: 'big'
        });
        renderView();
        if (worldLobbyOpen) {
          ui.worldLobbyTab = 'ventures';
          renderWorldLobbySmart(true);
        }
      }
    });
    return;
  }

  // Send Live Player-to-Player Interaction Invite (Duet / Date / Collab / Chat)
  const sendRaw = target.getAttribute('data-world-send');
  if (sendRaw) {
    const [toId, kind] = sendRaw.split(':');
    const msgInput = document.getElementById('world-invite-msg');
    const msg = msgInput?.value?.trim() || '';
    const myName = getMyWorldName();
    worldPresence.sendInteraction({ toId, kind, message: msg, fromName: myName }).then((res) => {
      if (res.error) {
        audio.playWarning();
        toast(res.error);
      } else {
        if (msgInput) msgInput.value = '';
        audio.playClick();
        toast(`✦ Invite sent! Waiting for them to accept or decline…`);
        if (worldLobbyOpen) renderWorldLobbySmart(true);
      }
    });
    return;
  }

  // Accept or Reject Incoming Live Player Invite
  const respRaw = target.getAttribute('data-world-respond');
  if (respRaw) {
    const [intId, decision] = respRaw.split(':');
    worldPresence.respond(intId, decision).then((res) => {
      if (res.error) {
        audio.playWarning();
        toast(res.error);
      } else if (res.decision === 'accepted') {
        state.cash += 250;
        state.reputation = Math.min(100, state.reputation + 2);
        const cr = recordConduct(state, 3, { kind: 'kind', reason: 'Friendly multiplayer collaboration' });
        saveState(state);
        celebrateTask({
          badge: '🌐 LIVE SHARED MOMENT',
          title: res.storyLine || 'Accepted Live Interaction!',
          chips: ['+$250 Shared World Bonus', '+2 Rep', `✨ Grace +${cr.delta}`],
          category: 'social',
          theme: res.interaction?.kind === 'date' ? 'romance' : 'gold',
          sound: res.interaction?.kind === 'date' ? 'romance' : 'trophy',
          rumble: 'romance'
        });
        syncCoopPush(res.storyLine || 'Shared live world interaction');
        renderView();
        if (worldLobbyOpen) renderWorldLobbySmart(true);
      } else {
        const cr = recordConduct(state, 2, { kind: 'kind', reason: 'Polite decline instead of ghosting' });
        saveState(state);
        audio.playClick();
        toast(`✕ Politely declined (+${cr.delta} Velvet Grace for courtesy!).`);
        renderView();
        if (worldLobbyOpen) renderWorldLobbySmart(true);
      }
    });
    return;
  }

  // Block or Unblock an Online Player (enforced server-side!)
  const blockId = target.getAttribute('data-world-block');
  if (blockId) {
    const bName = target.getAttribute('data-world-block-name') || blockId;
    worldPresence.setBlock(blockId, bName, 'block').then((res) => {
      if (res.error) {
        toast(res.error);
      } else {
        audio.playWarning();
        toast(`🚫 Blocked ${bName}. Their invites and presence are now hidden.`);
        if (worldLobbyOpen) renderWorldLobbySmart(true);
      }
    });
    return;
  }

  const unblockId = target.getAttribute('data-world-unblock');
  if (unblockId) {
    const bName = target.getAttribute('data-world-block-name') || unblockId;
    worldPresence.setBlock(unblockId, bName, 'unblock').then((res) => {
      if (res?.error) {
        toast(res.error);
        return;
      }
      audio.playClick();
      toast(`✓ Unblocked ${bName}.`);
      if (worldLobbyOpen) renderWorldLobbySmart(true);
    });
    return;
  }

  // Post a Live Story Line directly to the Continuous Shared World Chronicle (auto-queues if Offline!)
  if (target.hasAttribute('data-world-post-story')) {
    const input = document.getElementById('world-story-input');
    const txt = input?.value?.trim() || '';
    if (!txt) return;
    const myName = getMyWorldName();
    if (!offlineSync.canReachServer()) {
      offlineSync.queueOutboxAction(worldPortal.getActiveWorldId(), {
        type: 'world_story',
        payload: { playerId: worldPresence.playerId, name: myName, text: txt },
        label: `Story: "${txt.slice(0, 48)}"`
      });
      if (input) input.value = '';
      audio.playClick();
      toast('✈️ Offline: Story line queued & will publish automatically once back on the server!');
      return;
    }
    worldPresence.postStory(myName, txt).then((res) => {
      if (res.error) {
        audio.playWarning();
        toast(res.error);
      } else {
        if (input) input.value = '';
        audio.playCreationSparkle();
        toast('📜 Posted to the Continuous Shared World Story!');
        if (worldLobbyOpen) renderWorldLobbySmart(true);
      }
    });
    return;
  }

  // Per-Character Individual Toggle: Auto-React vs Manual Reaction Control!
  const toggleAutoId = target.getAttribute('data-toggle-char-autoreact');
  if (toggleAutoId) {
    const def = getCharDef(toggleAutoId);
    const res = toggleCharAutoReact(state, toggleAutoId);
    if (!res.error && def) {
      audio.playClick();
      syncCoopPush(`${def.name.split(' ')[0]} reaction mode: ${res.autoReact ? 'Auto' : 'Manual'}`);
      toast(
        res.autoReact
          ? `🤖 ${def.name} now Auto-Reacts to interactions.`
          : `🎭 ${def.name} set to Manual React — YOU control their reply to every interaction!`
      );
      const pickerKey = target.getAttribute('data-picker-key');
      const reopenDossier = target.getAttribute('data-reopen-dossier');
      if (pickerKey) {
        openModal(renderCharacterPickerModal(state, pickerKey));
      } else if (reopenDossier) {
        openModal(renderCharDossierModal(state, reopenDossier));
      }
      renderView();
    }
    return;
  }

  // Bulk Helper in Character Picker: Set All Auto / All Manual
  const setAllAuto = target.getAttribute('data-set-all-autoreact');
  if (setAllAuto !== null) {
    const flag = setAllAuto === '1';
    CHARACTERS.forEach((c) => {
      if (state.roster?.[c.id]) state.roster[c.id].autoReact = flag;
    });
    saveState(state);
    syncCoopPush(`Set all characters to ${flag ? 'Auto-React' : 'Manual React'}`);
    audio.playClick();
    toast(flag ? '🤖 All characters set to Auto-React.' : '🎭 All characters set to Manual Reaction Control!');
    const pKey = target.getAttribute('data-picker-key') || getActivePlayerKey(state);
    openModal(renderCharacterPickerModal(state, pKey));
    renderView();
    return;
  }

  // Resolve a Manual Character Reaction (with chosen option + optional custom spoken line!)
  const resolveReactRaw = target.getAttribute('data-resolve-char-reaction');
  if (resolveReactRaw) {
    const [rid, optId] = resolveReactRaw.split(':');
    const pending =
      (activeManualReaction && activeManualReaction.id === rid ? activeManualReaction : null) ||
      (state.pendingCharReactions || []).find((p) => p.id === rid);
    if (!pending) return;
    const customInput = document.getElementById('manual-react-custom-text')?.value?.trim() || '';
    const cDef = getCharDef(pending.charId);
    const opts = buildManualReactionOptions(cDef, pending);
    const chosen = opts.find((o) => o.id === optId) || opts[0];
    removePendingCharReaction(state, rid);
    activeManualReaction = null;
    finishInteractionWithMode(pending, {
      ...chosen,
      customReply: customInput ? `*${(cDef?.name || 'Star').split(' ')[0]} looks straight at ${pending.actorName}.* "${customInput}"` : null
    });
    return;
  }

  // Let a Manual-Mode Character Auto-React Once (using Personality + World Decision Memory!)
  const autoOnceId = target.getAttribute('data-auto-react-once');
  if (autoOnceId) {
    const pending =
      (activeManualReaction && activeManualReaction.id === autoOnceId ? activeManualReaction : null) ||
      (state.pendingCharReactions || []).find((p) => p.id === autoOnceId);
    if (!pending) return;
    const cDef = getCharDef(pending.charId);
    const opts = buildManualReactionOptions(cDef, pending);
    const prediction = predictAdaptiveAutoReaction(state, cDef, pending, opts);
    removePendingCharReaction(state, autoOnceId);
    activeManualReaction = null;
    finishInteractionWithMode(pending, prediction.chosenOption, {
      silent: false,
      autoMeta: {
        triggerReason: 'Autonomous Personality Choice',
        leanShort: prediction.leanShort,
        factors: prediction.factors
      }
    });
    toast(`🔮 ${cDef?.name || 'Character'} chose ${prediction.leanShort} (${prediction.reasonSummary})`);
    return;
  }

  // Manual End-of-Day Sweep: Resolve all unconfirmed held character reactions based on Personality + World History!
  if (target.hasAttribute('data-auto-sweep-day')) {
    const resolved = runDailyAutoReactionSweep({
      forceEndOfDay: true,
      triggerReason: 'End-of-Day Sweep',
      showModal: true
    });
    if (!resolved.length) {
      audio.playClick();
      toast('No pending character reactions waiting today.');
    }
    return;
  }

  // Put a Manual Character Reaction On Hold so you can keep playing & switch to that character later!
  const holdReactId = target.getAttribute('data-hold-char-reaction');
  if (holdReactId) {
    const pending =
      (activeManualReaction && activeManualReaction.id === holdReactId ? activeManualReaction : null) ||
      (state.pendingCharReactions || []).find((p) => p.id === holdReactId);
    if (pending) {
      queuePendingCharReaction(state, pending);
      const cDef = getCharDef(pending.charId);
      syncCoopPush(`Held manual reaction for ${cDef?.name || 'character'}`);
      toast(`⏳ Held ${cDef?.name || 'character'}'s reaction! Keep playing and answer anytime you switch to them!`);
    }
    audio.playClick();
    closeModal();
    renderView();
    return;
  }

  // Open a Held Pending Character Reaction from the Banner or Dossier
  const openPendId = target.getAttribute('data-open-pending-reaction');
  if (openPendId) {
    const pending = (state.pendingCharReactions || []).find((p) => p.id === openPendId);
    if (pending) {
      activeManualReaction = pending;
      audio.playSpark();
      openModal(renderCharReactionControlModal(state, pending));
    }
    return;
  }

  // 1-Click Switch Character & Answer Held Reaction!
  const swReactRaw = target.getAttribute('data-switch-and-react');
  if (swReactRaw) {
    const [pKey, charId, rid] = swReactRaw.split(':');
    const pending = (state.pendingCharReactions || []).find((p) => p.id === rid);
    setPlayerPersona(state, pKey, charId);
    renderView();
    if (pending) {
      activeManualReaction = pending;
      audio.playSpark();
      openModal(renderCharReactionControlModal(state, pending));
    }
    return;
  }

  // Open Play-As-Any-Character Persona Picker Modal
  const pickerKey = target.getAttribute('data-open-persona-picker');
  if (pickerKey) {
    audio.playClick();
    openModal(renderCharacterPickerModal(state, pickerKey));
    return;
  }

  // Pick a Playable Character Persona (for P1 or P2 — any cast star or Original Founder!)
  const pickPersonaRaw = target.getAttribute('data-pick-persona');
  if (pickPersonaRaw) {
    const [pKey, charId] = pickPersonaRaw.split(':');
    const res = setPlayerPersona(state, pKey, charId);
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      celebrateTask({
        badge: res.charDef ? `🎭 NOW PLAYING AS ${res.key.toUpperCase()}` : `👑 BACK TO FOUNDER`,
        title: res.name,
        chips: res.charDef
          ? [res.charDef.role, 'Active Persona Passive ON!', 'Can Date Rest of Cast!']
          : ['Original Studio Founder'],
        category: 'social',
        theme: 'gold',
        sound: 'create',
        rumble: 'tap'
      });
      syncCoopPush(`${res.key.toUpperCase()} now playing as ${res.name}`);
      worldPresence.beat();
      closeModal();
      renderView(true);
      // If switching to a character who has a held Manual Reaction waiting, notify immediately!
      if (res.charDef) {
        const waiting = getPendingReactionsForChar(state, res.charDef.id);
        if (waiting.length > 0) {
          toast(`🔔 ${res.charDef.name} has ${waiting.length} held manual reaction(s) ready to answer at the top!`);
        }
      }
    }
    return;
  }

  // Self Persona Craft Training (when viewing your own played character's dossier!)
  const selfPracticeId = target.getAttribute('data-self-practice');
  if (selfPracticeId) {
    const res = practiceSelfPersona(state, selfPracticeId);
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      celebrateTask({
        badge: '🌟 SOLO CRAFT TRAINING',
        title: `${res.def.name} Sharpened Their Edge!`,
        chips: [`+2 ${res.bestKey} (${res.newVal})`, '-16 Fatigue', '+8 Morale'],
        category: 'studio',
        theme: 'emerald',
        sound: 'streak',
        rumble: 'tap'
      });
      syncCoopPush(`${res.def.name} completed personal craft training`);
      openModal(renderCharDossierModal(state, selfPracticeId));
      renderView();
    }
    return;
  }

  // Start Interactive Same-Screen 2-Player Couch Co-Op Scene!
  if (target.hasAttribute('data-start-coop-scene')) {
    startSameScreenCoopScene();
    return;
  }

  // Lock in P1 or P2 Choice in Active Same-Screen 2P Co-Op Scene
  const coopPickRaw = target.getAttribute('data-coop-pick');
  if (coopPickRaw) {
    const [pk, idxStr] = coopPickRaw.split(':');
    pickCoopSceneChoice(pk, Number(idxStr));
    return;
  }

  // Open 2-Player Co-Op & Multi-Device Hub
  if (target.id === 'btn-coop') {
    audio.playClick();
    openCoopHub();
    return;
  }

  // Switch Active Partner (P1 <-> P2) from HUD Pill
  const switchRole = target.getAttribute('data-switch-player');
  if (switchRole) {
    switchActivePlayer(switchRole, false);
    return;
  }

  // Toggle 2-Player Co-Founder Co-Op Mode
  if (target.hasAttribute('data-toggle-coop-mode')) {
    state.coop.enabled = !state.coop.enabled;
    if (!state.coop.enabled) {
      state.coop.activePlayer = 'p1';
      coopSync.stopPolling();
      audio.playClick();
      toast('Switched back to Solo Founder mode.');
    } else {
      startWifiCoopSync();
      audio.playBossFanfare();
      triggerBossCelebration(`👥 2-PLAYER CO-OP ACTIVE!`);
      toast(`👥 Co-Op Active! ${state.playerName} (3 slots) + ${state.coop.players.p2.name} (3 slots) = 6 weekly actions!`);
    }
    saveState(state);
    syncCoopPush(state.coop.enabled ? 'Enabled 2-Player Co-Op' : 'Switched to Solo');
    renderView();
    openCoopHub();
    return;
  }

  // Save P1 & P2 Names and Dating Preferences
  if (target.hasAttribute('data-save-coop-profiles')) {
    const p1Name = document.getElementById('coop-p1-name')?.value.trim() || state.playerName || 'Alex';
    const p1Pref = document.getElementById('coop-p1-pref')?.value || state.romancePref || 'everyone';
    const p2Name = document.getElementById('coop-p2-name')?.value.trim() || state.coop.players.p2.name || 'Partner';
    const p2Pref = document.getElementById('coop-p2-pref')?.value || state.coop.players.p2.romancePref || 'everyone';
    state.playerName = p1Name;
    state.romancePref = p1Pref;
    state.coop.players.p1.name = p1Name;
    state.coop.players.p1.romancePref = p1Pref;
    state.coop.players.p2.name = p2Name;
    state.coop.players.p2.romancePref = p2Pref;
    saveState(state);
    syncCoopPush(`Updated Co-Founder profiles (${p1Name} & ${p2Name})`);
    audio.playSuccess();
    toast(`💾 Saved! 👑 ${p1Name} & 💎 ${p2Name} are ready to rule the stage.`);
    renderView();
    openCoopHub();
    return;
  }

  // Copy Partner Wi-Fi Join Link
  if (target.hasAttribute('data-copy-join-url')) {
    const input = document.getElementById('coop-join-url');
    const url = input?.value || `${window.location.origin}/?coop=p2`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).catch(() => {});
    } else if (input) {
      input.select();
      try { document.execCommand('copy'); } catch {}
    }
    audio.playClick();
    toast('📋 Copied Wi-Fi Partner link! Open it on your partner’s phone.');
    return;
  }

  // Lock Device Role (Shared Screen / This Phone = P1 / This Phone = P2)
  const newDeviceRole = target.getAttribute('data-set-device-role');
  if (newDeviceRole) {
    coopSync.setDeviceRole(newDeviceRole);
    if (newDeviceRole === 'p1' || newDeviceRole === 'p2') {
      if (!state.coop.enabled) state.coop.enabled = true;
      state.coop.activePlayer = newDeviceRole;
      startWifiCoopSync();
      saveState(state);
      syncCoopPush(`Device linked as ${newDeviceRole.toUpperCase()}`);
    }
    audio.playClick();
    const msg =
      newDeviceRole === 'both'
        ? 'Shared Screen mode (control both P1 & P2 here)'
        : `📱 Locked this device to ${newDeviceRole === 'p2' ? `Player 2 (${state.coop.players.p2.name})` : `Player 1 (${state.playerName})`}`;
    toast(msg);
    renderView();
    openCoopHub();
    return;
  }

  // Celebrate Weekly Couple's Night Together (P1 + P2)
  if (target.hasAttribute('data-couple-night')) {
    const res = celebrateCoupleNight(state);
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      audio.playBossFanfare();
      burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.36, 30);
      triggerBossCelebration(`💑 COUPLE SYNERGY ${res.coupleBond}%!`);
      toast(`💑 Rooftop Couple's Night! Synergy ${res.coupleBond}% & +5 Cast Morale!`);
      syncCoopPush(`Celebrated Couple's Night (${res.coupleBond}% synergy)`);
      renderView();
      openCoopHub();
    }
    return;
  }

  // Ambient Midnight Lounge Music Toggle
  if (target.id === 'btn-ambience') {
    const on = audio.toggleAmbience();
    target.textContent = on ? '🎷 Lounge On' : '🎷 Lounge Off';
    toast(on ? '🎷 Velvet Lounge Jazz ambience glowing softly (auto-ducks for voices!)' : '🎷 Lounge ambience paused');
    return;
  }

  // Voice TTS Toggle (Studio HUD or Any In-Game Menu)
  if (target.id === 'btn-voice' || target.hasAttribute('data-game-toggle-voices')) {
    const enabled = voice.toggleEnabled();
    audio.playClick();
    syncAllGameAudioButtons();
    autoPushBucketIfAllowed(state, 'audio_ui', { playerKey: getActivePlayerKey(state), audioUiPrefs: getAudioUiPrefsSnapshot() });
    toast(enabled ? '🔊 Character voices enabled' : '🔇 Character voices muted');
    return;
  }

  // Music & Soundtrack Toggle (Any In-Game Menu)
  if (target.hasAttribute('data-game-toggle-music')) {
    const nextMusicOn = !Boolean(zimmerOrchestra.enabled || audio.ambienceOn);
    zimmerOrchestra.setEnabled(nextMusicOn);
    if (!nextMusicOn && audio.ambienceOn) {
      audio.toggleAmbience();
    }
    audio.playClick();
    syncAllGameAudioButtons();
    autoPushBucketIfAllowed(state, 'audio_ui', { playerKey: getActivePlayerKey(state), audioUiPrefs: getAudioUiPrefsSnapshot() });
    toast(nextMusicOn ? '🎻 Music & Orchestra: ON' : '🎵 Music: OFF');
    return;
  }

  // Mute Toggle
  if (target.id === 'btn-mute') {
    const muted = audio.toggleMute();
    target.textContent = muted ? '🔇 Muted' : '🔊 Audio On';
    autoPushBucketIfAllowed(state, 'audio_ui', { playerKey: getActivePlayerKey(state), audioUiPrefs: getAudioUiPrefsSnapshot() });
    return;
  }

  // ⛶ Universal Any-Device Fullscreen Toggle
  if (target.id === 'btn-fullscreen' || target.hasAttribute('data-toggle-fullscreen')) {
    audio.playClick();
    toggleFullscreen().then((res) => {
      if (res.active) {
        toast(
          res.mode === 'native'
            ? '⛶ Fullscreen active! Tap "Exit Full" or press ESC anytime.'
            : '⛶ Immersive Fullscreen active! Tap "Exit Full" or press ESC anytime.'
        );
      } else {
        toast('🗗 Exited Fullscreen.');
      }
    });
    return;
  }

  // Next Week (auto-resolves any unconfirmed held reactions for the closing day/week first!)
  if (target.id === 'btn-next-week') {
    const closingWeek = state.week;
    const autoResolved =
      (state.pendingCharReactions || []).length > 0
        ? runDailyAutoReactionSweep({
            forceEndOfDay: true,
            triggerReason: `End of Week ${closingWeek}`,
            showModal: false
          })
        : [];
    const summary = advanceWeek(state);
    const dueRipples = processWeeklyConscienceTick(state);
    processWeeklyMegaVenturesTick(state);
    audio.playClick();
    toast(`Week ${state.week} (${state.season}): Net ${summary.netWeekly >= 0 ? '+' : '-'}$${Math.abs(summary.netWeekly)}`);
    if (summary.notes.length > 0) {
      setTimeout(() => toast(`✦ ${summary.notes[0]}`), 650);
    }
    syncCoopPush(`Advanced to Week ${state.week} (${state.season})`);
    renderView();
    if (dueRipples.length > 0) {
      audio.playSpireFoley(dueRipples[0].polarity === 'good' ? 'virtue' : 'shadow');
      openModal(renderFutureRippleModal(state, dueRipples[0]));
    } else if (autoResolved.length > 0) {
      audio.playSpark();
      openModal(renderDailyAutoReactionsDigestModal(autoResolved, `End of Week ${closingWeek}`));
    }
    return;
  }

  // Reset Save (Xbox-safe in-app Velvet modal instead of native browser confirm!)
  if (target.id === 'btn-reset-save') {
    audio.playClick();
    openModal(`
      <div class="modal-card" style="max-width:480px;">
        <span class="tag tag-crimson">↺ Reset Career</span>
        <h2 style="margin-top:8px;">Start a Brand-New Career?</h2>
        <p class="muted" style="margin-top:8px;font-size:0.9rem;">
          This resets your local studio progress, cash, bonds, and empire back to Week 1 (Shared World Ventures &amp; Online Lounge remain live).
        </p>
        <div class="row" style="justify-content:flex-end;margin-top:18px;gap:8px;">
          <button class="btn btn-ghost" data-close-modal>Cancel</button>
          <button class="btn btn-primary" data-confirm-reset-save>↺ Yes, Start Fresh</button>
        </div>
      </div>
    `);
    return;
  }

  if (target.hasAttribute('data-confirm-reset-save')) {
    state = resetState();
    hydrateCustomContent(state);
    currentTab = 'dashboard';
    syncCoopPush('Started a fresh career');
    renderView();
    openModal(renderOnboardingModal(state));
    return;
  }

  // Close Modal (also honors simultaneous data-nav="karaoke" etc. when jumping from a modal to a studio tab!)
  if (target.hasAttribute('data-close-modal')) {
    audio.playClick();
    const navAttr = target.getAttribute('data-nav');
    if (navAttr) {
      voice.stop();
      currentTab = navAttr;
    }
    closeModal();
    if (!state.started) {
      openModal(renderOnboardingModal(state));
    } else {
      renderView(Boolean(navAttr));
    }
    return;
  }

  // Navigation
  const nav = target.getAttribute('data-nav');
  if (nav) {
    voice.stop();
    if (nav === 'arcade') {
      audio.playSpark();
      const selfId = getActivePersonaDef(state)?.id;
      const pId = ui.arcadePartnerId && ui.arcadePartnerId !== selfId ? ui.arcadePartnerId : CHARACTERS.find((c) => c.id !== selfId)?.id || 'elena';
      ui.arcadePartnerId = pId;
      openModal(renderStoryArcadeHubModal(state, getCharDef(pId), ui.arcadeStakes || 'romance', ui.arcadeDeviceFilter || 'auto', ui.arcadeCategory || 'all'));
      return;
    }
    audio.playClick();
    currentTab = nav;
    renderView(true);
    return;
  }

  // Upgrade Venue
  if (target.getAttribute('data-action') === 'upgrade-venue') {
    const next = VENUE_TIERS[state.venueTierIndex + 1];
    if (next && state.cash >= next.unlockCost && state.reputation >= next.reputationReq) {
      state.cash -= next.unlockCost;
      state.venueTierIndex += 1;
      saveState(state);
      audio.playBossFanfare();
      setTimeout(() => audio.playApplause(), 420);
      triggerBossCelebration(`👑 UPGRADED: ${next.name.toUpperCase()}!`);
      toast(`🎉 Upgraded to ${next.name} (${next.capacity} seats)!`);
      celebrateTask({
        badge: '🏛️ VENUE UPGRADED',
        title: next.name,
        chips: [`${next.capacity} Seats`, `${next.ticketMultiplier}x Tickets`],
        category: 'empire',
        theme: 'gold',
        sound: 'trophy',
        rumble: 'big'
      });
      syncCoopPush(`Upgraded venue to ${next.name}`);
      renderView(true);
    }
    return;
  }

  // Open Character Dossier (with live authentic personality greeting voice!)
  const openCharId = target.getAttribute('data-open-char');
  if (openCharId) {
    audio.playClick();
    openModal(renderCharDossierModal(state, openCharId), { preserveVoice: false });
    try {
      const cDef = getCharDef(openCharId);
      if (cDef) {
        const line = generateInteractionVoiceLine(cDef, { kind: 'dossier' });
        showAllyFlirtToast({
          allyName: cDef.name,
          allyIcon: cDef.flag || '✨',
          allyCharId: openCharId,
          text: line.text,
          badge: cDef.dynamics?.powerDynamic || 'GREETING',
          emotion: line.emotion,
          speak: true,
          durationMs: 4200
        });
      }
    } catch {}
    return;
  }

  // Set Global Dating Preference (applies to active player in Co-Op AND all Arcade games!)
  const newPref = target.getAttribute('data-set-romance-pref');
  if (newPref) {
    const activeKey = getActivePlayerKey(state);
    if (activeKey === 'p2' && state.coop?.enabled) {
      state.coop.players.p2.romancePref = newPref;
      Object.values(state.coop.p2Bonds).forEach((b) => {
        b.bondMode = 'auto';
      });
    } else {
      state.romancePref = newPref;
      if (state.coop?.players?.p1) state.coop.players.p1.romancePref = newPref;
      Object.values(state.roster).forEach((cs) => {
        cs.bondMode = 'auto';
      });
    }
    setGlobalRomancePref(newPref, state);
    saveState(state);
    syncCoopPush(`${getActivePlayerObj(state).name} updated dating preference`);
    audio.playClick();
    const labels = {
      women: '♀ Date Women (Men = Friends) — Arcade flirting restricted to women only!',
      men: '♂ Date Men (Women = Friends) — Arcade flirting restricted to men only!',
      everyone: '✦ Open to Everyone — Flirting enabled for all characters!',
      platonic: '🤝 Friends Only — Everyone acts like friendly gaming teammates!'
    };
    toast(`✦ ${getActivePlayerObj(state).name}: ${labels[newPref] || 'Preference updated'}`);
    if (document.querySelector('[data-arcade-hub-modal]')) {
      openModal(
        renderStoryArcadeHubModal(
          state,
          getActiveAiCompanion(),
          ui.arcadeStakes || 'romance',
          ui.arcadeDeviceFilter || 'auto',
          ui.arcadeCategory || 'all'
        )
      );
    }
    renderView();
    return;
  }

  // Filter Cast by Continent
  const contFilter = target.getAttribute('data-filter-continent');
  if (contFilter) {
    audio.playClick();
    ui.continentFilter = contFilter;
    renderView();
    return;
  }

  // Set Relationship Style (Velvet Court Harem/Poly vs Monogamous — per active partner!)
  const newStyle = target.getAttribute('data-set-rel-style');
  if (newStyle) {
    const activeKey = getActivePlayerKey(state);
    if (activeKey === 'p2' && state.coop?.enabled) {
      state.coop.players.p2.relationshipStyle = newStyle;
    } else {
      state.relationshipStyle = newStyle;
      if (state.coop?.players?.p1) state.coop.players.p1.relationshipStyle = newStyle;
    }
    saveState(state);
    syncCoopPush(`${getActivePlayerObj(state).name} updated relationship style`);
    audio.playClick();
    toast(
      newStyle === 'velvet-court'
        ? `👑 ${getActivePlayerObj(state).name}: Velvet Court (Consensual Harem / Poly) active!`
        : `💍 ${getActivePlayerObj(state).name}: Monogamous mode active.`
    );
    renderView();
    return;
  }

  // Invite Character into Velvet Court / Commit
  const inviteId = target.getAttribute('data-invite-court');
  if (inviteId) {
    try {
      const res = inviteToCourt(state, inviteId);
      if (res.error) {
        audio.playWarning();
        toast(res.error);
      } else {
        audio.playBossFanfare();
        screenAuraFlash('romance');
        burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.38, 42);
        triggerBossCelebration(
          getActiveRelStyle(state) === 'monogamous'
            ? `💍 ${res.def.name.split(' ')[0].toUpperCase()} SAID YES!`
            : `👑 ${res.def.name.split(' ')[0].toUpperCase()} JOINED VELVET COURT!`
        );
        syncCoopPush(`${getActivePlayerObj(state).name} invited ${res.def.name} to Velvet Court`);
        const acceptText = res.info?.acceptReply || '"Yes—I am completely yours in your Velvet Court!"';
        const acceptEmo = res.info?.emotion || null;
        openModal(renderCourtInviteModal(state, res, { speakingCharId: inviteId, mode: voice.mode }), { preserveVoice: true });
        showAllyFlirtToast({
          allyName: res.def.name,
          allyIcon: res.def.flag || '👑',
          allyCharId: inviteId,
          text: acceptText.replace(/^["“]|["”]$/g, ''),
          badge: `👑 ${res.info?.roleTitle || 'VELVET COURT'}`,
          emotion: acceptEmo,
          speak: false,
          durationMs: 5200
        });
        voice.speak(inviteId, acceptText, { force: true, emotionOverride: acceptEmo }).catch(() => {});
        renderView();
      }
    } catch (err) {
      console.error('[VelvetCourt] Invite error:', err);
      toast('Welcome to the Velvet Court! (Recovered cleanly.)');
      renderView();
    }
    return;
  }

  // Step Back from Velvet Court (with voiced emotional character reaction!)
  const leaveId = target.getAttribute('data-leave-court');
  if (leaveId) {
    const res = leaveCourt(state, leaveId);
    if (!res.error) {
      audio.playClick();
      syncCoopPush(`${getActivePlayerObj(state).name} stepped back with ${res.def.name}`);
      toast(`Stepped back respectfully with ${res.def.name}.`);
      openModal(renderCharDossierModal(state, leaveId), { preserveVoice: true });
      try {
        const line = generateInteractionVoiceLine(res.def, { kind: 'leave_court' });
        voice.speak(leaveId, line.text, { force: true, emotionOverride: line.emotion }).catch(() => {});
      } catch {}
      renderView();
    }
    return;
  }

  // Host Velvet Court Private Group Evening
  if (target.hasAttribute('data-start-court-evening')) {
    const members = getCourtMembers(state);
    if (members.length < 2) {
      toast('Invite at least 2 partners into your Velvet Court first!');
      return;
    }
    audio.playSpark();
    const scenarioIdx = state.courtScenarioIndex % COURT_EVENING_SCENARIOS.length;
    const scenario = COURT_EVENING_SCENARIOS[scenarioIdx];
    const lead = members[state.week % members.length];
    const names = members.map((m) => m.name.split(' ')[0]).join(', ');
    const promptText = scenario.buildPrompt(names, lead.name.split(' ')[0]);
    openModal(renderCourtEveningModal(state, null, { speakingCharId: voice.speakingCharId, mode: voice.mode }));
    voice.speak(lead.id, promptText);
    return;
  }

  // Resolve Velvet Court Evening Choice (Respects per-character Auto vs Manual React!)
  const courtChoiceRaw = target.getAttribute('data-court-choice');
  if (courtChoiceRaw) {
    const [sIdx, cIdx] = courtChoiceRaw.split(':');
    const members = getCourtMembers(state);
    const lead = members.length ? members[state.week % members.length] : null;
    const scenario = COURT_EVENING_SCENARIOS[Number(sIdx) % COURT_EVENING_SCENARIOS.length];
    const choice = scenario?.choices?.[Number(cIdx)];
    if (!lead || !choice) {
      toast('Invite at least 2 partners into your Velvet Court first!');
      return;
    }
    triggerOrInterceptCharReaction({
      id: `mreact_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      kind: 'court',
      charId: lead.id,
      actorName: getActivePlayerObj(state).name,
      promptTitle: scenario.title,
      chosenStyle: choice.style,
      chosenLabel: choice.label,
      bg: 'assets/images/bg_rooftop.jpg',
      canonicalReply: choice.buildReply(lead.name.split(' ')[0]),
      baseEffects: choice.effects || {},
      payload: { scenarioIdx: Number(sIdx), choiceIdx: Number(cIdx) }
    });
    return;
  }

  // Per-Character Platonic / Romance Toggle (per active player!)
  const toggleBondId = target.getAttribute('data-toggle-bond-mode');
  if (toggleBondId) {
    const def = getCharDef(toggleBondId);
    const cs = getCharBond(state, toggleBondId);
    const currentlyRomantic = isRomanticEligible(state, def);
    cs.bondMode = currentlyRomantic ? 'friendship' : 'romance';
    saveState(state);
    syncCoopPush(`${getActivePlayerObj(state).name} toggled ${def.name.split(' ')[0]} bond mode`);
    audio.playClick();
    toast(
      cs.bondMode === 'friendship'
        ? `🤝 Keeping things platonic with ${def.name.split(' ')[0]} (Friends mode)`
        : `♥ Opened romance option with ${def.name.split(' ')[0]}`
    );
    openModal(renderCharDossierModal(state, toggleBondId));
    renderView();
    return;
  }

  // Start Platonic Hangout (Friendship)
  const hangoutCharId = target.getAttribute('data-start-hangout');
  if (hangoutCharId) {
    audio.playClick();
    const cs = getCharBond(state, hangoutCharId);
    const list = HANGOUT_SCENARIOS[hangoutCharId] || [];
    const scenarioIdx = Math.min(cs.hangoutStage || 0, Math.max(0, list.length - 1));
    const scenario = list[scenarioIdx];
    openModal(renderHangoutModal(state, hangoutCharId, null, { speakingCharId: voice.speakingCharId, mode: voice.mode }));
    if (scenario) voice.speak(hangoutCharId, scenario.prompt);
    return;
  }

  // Resolve Hangout Choice (Respects per-character Auto vs Manual React!)
  const hangoutChoiceRaw = target.getAttribute('data-hangout-choice');
  if (hangoutChoiceRaw) {
    const [charId, sIdx, cIdx] = hangoutChoiceRaw.split(':');
    const list = HANGOUT_SCENARIOS[charId] || [];
    const scenario = list[Number(sIdx)] || list[0];
    const choice = scenario?.choices?.[Number(cIdx)];
    triggerOrInterceptCharReaction({
      id: `mreact_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      kind: 'hangout',
      charId,
      actorName: getActivePlayerObj(state).name,
      promptTitle: scenario?.title || 'Hangout',
      chosenStyle: choice?.style || 'Friendly',
      chosenLabel: choice?.label || '',
      bg: 'assets/images/bg_casting.jpg',
      canonicalReply: choice?.reply || '',
      baseEffects: choice?.effects || {},
      payload: { charId, scenarioIdx: Number(sIdx), choiceIdx: Number(cIdx) }
    });
    return;
  }

  // Start Date
  const dateCharId = target.getAttribute('data-start-date');
  if (dateCharId) {
    audio.playSpark();
    const charDef = getCharDef(dateCharId);
    const cs = getCharBond(state, dateCharId);
    const scenarioIdx = Math.min(cs.dateStage, charDef.dateScenarios.length - 1);
    const scenario = charDef.dateScenarios[scenarioIdx];
    openModal(renderDateModal(state, dateCharId, null, { speakingCharId: voice.speakingCharId, mode: voice.mode }));
    voice.speak(dateCharId, scenario.prompt);
    return;
  }

  // Resolve Date Choice (Respects per-character Auto vs Manual React!)
  const dateChoiceRaw = target.getAttribute('data-date-choice');
  if (dateChoiceRaw) {
    const [charId, sIdx, cIdx] = dateChoiceRaw.split(':');
    const cDef = getCharDef(charId);
    const scenario = cDef?.dateScenarios?.[Number(sIdx)];
    const choice = scenario?.choices?.[Number(cIdx)];
    triggerOrInterceptCharReaction({
      id: `mreact_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      kind: 'date',
      charId,
      actorName: getActivePlayerObj(state).name,
      promptTitle: scenario?.title || 'Evening Date',
      chosenStyle: choice?.style || 'Romantic',
      chosenLabel: choice?.label || '',
      bg: 'assets/images/bg_rooftop.jpg',
      canonicalReply: choice?.reply || '',
      baseEffects: choice?.effects || {},
      payload: { charId, scenarioIdx: Number(sIdx), choiceIdx: Number(cIdx) }
    });
    return;
  }

  // Voice Controls (Replay, Stop, Mode Toggle, Dossier Preview)
  const replayChar = target.getAttribute('data-replay-voice');
  if (replayChar) {
    const text = target.getAttribute('data-voice-text') || '';
    if (!voice.supported) {
      toast('Text-to-Speech is not supported in this browser.');
    } else {
      voice.speak(replayChar, text, { force: true });
    }
    return;
  }

  if (target.hasAttribute('data-cycle-season-theme')) {
    const nextTheme = cycleSeasonTheme();
    audio.playClick();
    renderHud();
    toast(`${nextTheme.icon} Season Theme for ALL Games: ${nextTheme.name} (${getSeasonButtonLabel()})!`);
    return;
  }

  if (target.hasAttribute('data-cycle-visual-fx')) {
    const nextQ = cycleVisualFxQuality();
    audio.playClick();
    renderHud();
    toast(`✨ AAA Visual FX (All 11 Shader & Post-FX): ${nextQ.toUpperCase()}!`);
    return;
  }

  if (target.hasAttribute('data-toggle-zimmer-ost')) {
    audio.init();
    const on = zimmerOrchestra.toggleEnabled();
    if (on) audio.playZimmerBraaam(0.75);
    else audio.playClick();
    renderHud();
    toast(on
      ? `🎻 Hans Zimmer Symphonic Orchestra ON${zimmerOrchestra.currentScore ? ` — Now Playing: "${zimmerOrchestra.currentScore.title}"` : ' — Bespoke OST ready for every minigame!'}`
      : '🎻 Hans Zimmer Orchestra OST paused.');
    return;
  }

  if (target.hasAttribute('data-stop-voice')) {
    voice.stop({ clearQueue: true, explicitUserStop: true });
    return;
  }

  if (target.hasAttribute('data-toggle-voice-mode')) {
    const newMode = voice.toggleMode();
    const cId = target.getAttribute('data-replay-char');
    const text = target.getAttribute('data-voice-text') || '';
    toast(
      newMode === 'full'
        ? '🎬 Full Scene: Intense US Narrator + Character Dialect'
        : '💬 Character Dialect lines only'
    );
    if (cId && text && voice.enabled) voice.speak(cId, text);
    return;
  }

  const previewVoiceId = target.getAttribute('data-preview-voice');
  if (previewVoiceId) {
    const def = getCharDef(previewVoiceId);
    if (def) {
      const sample = def.dateScenarios[0]?.prompt || def.tagline;
      voice.speak(previewVoiceId, sample, { force: true, quotesOnly: true });
      toast(`🎙 Playing ${def.name.split(' ')[0]}'s voice (${voice.getDialectLabel(previewVoiceId)})...`);
    }
    return;
  }

  // Sign Artist
  const signId = target.getAttribute('data-sign-artist');
  if (signId) {
    const res = signArtist(state, signId);
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      audio.playBossFanfare();
      triggerBossCelebration(`✦ SIGNED ${res.def.name.split(' ')[0].toUpperCase()}!`);
      syncCoopPush(`Signed ${res.def.name} to roster`);
      toast(`✦ Signed ${res.def.name} to your roster!`);
      closeModal();
      renderView();
    }
    return;
  }

  // =========================================================================
  // ⏱️ DECIDABLE AUTO-TIME & IDLE STAMINA REGENERATION CONTROLS
  // =========================================================================
  if (target.hasAttribute('data-at-toggle-pause')) {
    e.stopPropagation();
    audio.playClick();
    const res = toggleAutoTimePause(state);
    autoPushBucketIfAllowed(state, 'autotime', { playerKey: getActivePlayerKey(state) });
    renderHud();
    if (document.getElementById('autotime-modal-card')) {
      openAutoTimeModal();
    } else if (ui.startHubTab === 'start' && !document.getElementById('modal-root')?.classList.contains('hidden')) {
      openStartGameHub('start');
    }
    toast(res.paused ? '⏸️ Auto-Time paused.' : '▶ Auto-Time flowing — stamina & cast energy regenerating live!');
    return;
  }

  if (target.hasAttribute('data-open-autotime-modal')) {
    audio.playSpark();
    openAutoTimeModal();
    return;
  }

  const atPresetPick = target.getAttribute('data-at-preset');
  if (atPresetPick) {
    audio.playSuccess();
    const p = applyAutoTimePreset(state, atPresetPick);
    autoPushBucketIfAllowed(state, 'autotime', { playerKey: getActivePlayerKey(state) });
    renderHud();
    if (document.getElementById('autotime-modal-card')) openAutoTimeModal();
    toast(
      p.isRealTime
        ? `🌍 Clock set to 1:1 Real Time (24h/day · +${p.staminaRegenPerSec} Stamina/s)!`
        : p.enabled
        ? `⏱️ Auto-Time set to ${p.icon} ${p.label} (${p.secondsPerDay}s/day · +${p.staminaRegenPerSec} Stamina/s)!`
        : '⏸️ Auto-Time switched Off (Manual Next Week only).'
    );
    return;
  }

  if (target.hasAttribute('data-at-save-custom')) {
    const spd = Number(document.getElementById('at-seconds-per-day')?.value || 180);
    const sReg = Number(document.getElementById('at-stamina-regen')?.value || 1.6);
    const cReg = Number(document.getElementById('at-cast-recovery')?.value || 0.6);
    const autoW = Boolean(document.getElementById('at-auto-weeks')?.checked);
    const pauseM = Boolean(document.getElementById('at-pause-modals')?.checked);
    const awayC = Boolean(document.getElementById('at-away-catchup')?.checked);
    updateCustomAutoTime(state, {
      secondsPerDay: spd,
      staminaRegenPerSec: sReg,
      castRecoveryPerSec: cReg,
      autoAdvanceWeeks: autoW,
      pauseDuringModals: pauseM,
      awayCatchUp: awayC
    });
    autoPushBucketIfAllowed(state, 'autotime', { playerKey: getActivePlayerKey(state) });
    audio.playSuccess();
    renderHud();
    openAutoTimeModal();
    toast(`🎛️ Custom Auto-Time saved (${spd}s/day · +${sReg} Stamina/s · -${cReg} Cast Fatigue/s)!`);
    return;
  }

  if (target.hasAttribute('data-at-rewind-calendar')) {
    resetCalendarPreserveProgress(state, { targetWeek: 1 });
    autoPushBucketIfAllowed(state, 'autotime', { playerKey: getActivePlayerKey(state) });
    syncCoopPush('Calendar rewound to Year 1 Week 1');
    audio.playSuccess();
    renderView();
    if (document.getElementById('autotime-modal-card')) openAutoTimeModal();
    toast('⏮️ Calendar rewound safely to Year 1, Week 1 (Spring) — all cash, bonds, roster & MMR kept!');
    return;
  }

  if (target.hasAttribute('data-at-quick-jam')) {
    const curStam = getAutoTimeDisplaySummary(state).activeStamina;
    if (curStam < 15) {
      audio.playWarning();
      toast('Low Stamina! Relax for a few seconds — Auto-Time is regenerating your stamina automatically.');
      return;
    }
    spendPlayerStamina(state, 30);
    state.cash += 45;
    if (state.roster?.elena) {
      state.roster.elena.fatigue = Math.min(45, (state.roster.elena.fatigue || 0) + 12);
    }
    saveState(state);
    audio.playSpark();
    renderHud();
    if (document.getElementById('autotime-modal-card')) openAutoTimeModal();
    toast('🎤 Quick Lounge Jam! +$45 tips (-30 Stamina) — watch your Stamina regenerate passively!');
    return;
  }

  // =========================================================================
  // ▶ START A GAME HUB, SOLO <-> PLAYING TOGETHER, GUEST WORLD SYNC & INVENTORY
  // =========================================================================
  const openStartHubTab = target.getAttribute('data-open-start-hub');
  if (openStartHubTab !== null && openStartHubTab !== undefined) {
    voice.stop();
    audio.playSpark();
    openStartGameHub(openStartHubTab || ui.startHubTab || 'start');
    return;
  }

  const startTabSwitch = target.getAttribute('data-start-hub-tab');
  if (startTabSwitch) {
    audio.playClick();
    openStartGameHub(startTabSwitch);
    return;
  }

  const visitHostWorldId = target.getAttribute('data-visit-host-world');
  if (visitHostWorldId) {
    audio.playClick();
    const hostName = target.getAttribute('data-visit-host-name') || 'Host';
    const visitSyncMode = target.getAttribute('data-visit-sync-mode') || 'synced';
    const pwInputId = target.getAttribute('data-visit-pw-input');
    const pw = pwInputId ? document.getElementById(pwInputId)?.value?.trim() || '' : '';
    enterHostWorldAsGuest({ hostWorldId: visitHostWorldId, hostName, password: pw, syncMode: visitSyncMode });
    return;
  }

  if (target.hasAttribute('data-return-home-world')) {
    audio.playClick();
    returnToHomeWorldFromGuest();
    return;
  }

  const slotCharOpen = target.getAttribute('data-open-char-slots');
  if (slotCharOpen) {
    audio.playSpark();
    ui.slotCharId = slotCharOpen;
    openStartGameHub('saveslots');
    return;
  }

  const slotCharPick = target.getAttribute('data-slot-select-char');
  if (slotCharPick) {
    audio.playClick();
    ui.slotCharId = slotCharPick;
    openStartGameHub('saveslots');
    return;
  }

  const slotAssignSpec = target.getAttribute('data-slot-assign');
  if (slotAssignSpec) {
    const [sCharId, sSlotId, sMode] = slotAssignSpec.split(':');
    const slotAssignRes = assignCharacterToSlot(state, sCharId, sSlotId, { mode: sMode || 'load' });
    if (slotAssignRes.error) {
      audio.playWarning();
      toast(slotAssignRes.error);
    } else {
      audio.playSuccess();
      toast(slotAssignRes.summary);
      syncCoopPush(slotAssignRes.summary);
      autoPushBucketIfAllowed(state, 'saveslots', { playerKey: getActivePlayerKey(state) });
      renderView();
      const reopenDossierId = target.getAttribute('data-reopen-dossier');
      if (reopenDossierId) {
        openModal(renderCharDossierModal(state, reopenDossierId));
      } else {
        openStartGameHub('saveslots');
      }
    }
    return;
  }

  if (target.hasAttribute('data-slot-create')) {
    const slotCreateName = document.getElementById('new-slot-name')?.value?.trim() || '';
    const slotCreateIcon = document.getElementById('new-slot-icon')?.value || '💾';
    const slotCreateRes = createCustomSaveSlot({ name: slotCreateName, icon: slotCreateIcon });
    if (slotCreateRes.error) {
      audio.playWarning();
      toast(slotCreateRes.error);
    } else {
      audio.playSuccess();
      autoPushBucketIfAllowed(state, 'saveslots', { playerKey: getActivePlayerKey(state) });
      toast(`➕ Created Save-Slot "${slotCreateRes.slot.icon} ${slotCreateRes.slot.label}"! You can now assign any character to it.`);
      openStartGameHub('saveslots');
    }
    return;
  }

  // Apply a Basic Character Stat Variant directly into a Character's Active Slot or Fresh Slot!
  const slotApplyVarSpec = target.getAttribute('data-slot-apply-variant');
  if (slotApplyVarSpec) {
    const [vCharId, vSlotId, vId] = slotApplyVarSpec.split(':');
    const vRes = assignCharacterToSlot(state, vCharId, vSlotId, { mode: 'variant', variantId: vId });
    if (vRes.error) {
      audio.playWarning();
      toast(vRes.error);
    } else {
      audio.playSuccess();
      toast(vRes.summary);
      recordWorldAction({
        actorName: getMyWorldName(),
        actionType: 'casting',
        summary: vRes.summary
      });
      syncCoopPush(vRes.summary);
      renderView();
      openStartGameHub('saveslots');
    }
    return;
  }

  const slotFreshVarSpec = target.getAttribute('data-slot-fresh-variant');
  if (slotFreshVarSpec) {
    const [fCharId, fSlotId, fVarId] = slotFreshVarSpec.split(':');
    const fRes = assignCharacterToSlot(state, fCharId, fSlotId, { mode: 'fresh', variantId: fVarId });
    if (fRes.error) {
      audio.playWarning();
      toast(fRes.error);
    } else {
      audio.playSuccess();
      toast(fRes.summary);
      recordWorldAction({
        actorName: getMyWorldName(),
        actionType: 'casting',
        summary: fRes.summary
      });
      syncCoopPush(fRes.summary);
      renderView();
      openStartGameHub('saveslots');
    }
    return;
  }

  // =========================================================================
  // 📱 PER-DEVICE & PER-PLAYER SYNC / UNSYNC HANDLERS
  // =========================================================================
  const dsSelectPlayer = target.getAttribute('data-ds-select-player');
  if (dsSelectPlayer) {
    audio.playClick();
    ui.deviceSyncPlayerKey = dsSelectPlayer === 'p2' ? 'p2' : 'p1';
    openStartGameHub('devicesync');
    return;
  }

  if (target.hasAttribute('data-ds-rename-self')) {
    const newDevLabel = document.getElementById('ds-rename-input')?.value?.trim() || '';
    if (!newDevLabel) {
      audio.playWarning();
      toast('Enter a name for this device!');
      return;
    }
    audio.playClick();
    updateDeviceSyncPolicy({
      op: 'rename_device',
      deviceId: getLocalDeviceId(),
      playerKey: ui.deviceSyncPlayerKey || 'p1',
      label: newDevLabel
    }).then((res) => {
      if (res.error) {
        audio.playWarning();
        toast(res.error);
      } else {
        audio.playSuccess();
        toast(`📱 Renamed this device to "${newDevLabel}"!`);
        openStartGameHub('devicesync');
      }
    });
    return;
  }

  const dsToggleSpec = target.getAttribute('data-ds-toggle');
  if (dsToggleSpec) {
    const [devId, pk, bId] = dsToggleSpec.split('::');
    audio.playClick();
    updateDeviceSyncPolicy({ op: 'cycle_mode', deviceId: devId, playerKey: pk, bucketId: bId }).then((res) => {
      if (res.error) {
        audio.playWarning();
        toast(res.error);
      } else {
        const bDef = getDeviceSyncBucketDef(bId);
        const dev = (res.devices || []).find((d) => d.deviceId === devId);
        const m = getSyncModeMeta(dev?.syncPolicies?.[pk]?.[bId]);
        audio.playSpark();
        toast(`${m.icon} ${bDef.icon} ${bDef.short} set to ${m.label} for ${pk.toUpperCase()} on ${dev?.label || 'device'}!`);
        openStartGameHub('devicesync');
      }
    });
    return;
  }

  const dsModeSpec = target.getAttribute('data-ds-mode');
  if (dsModeSpec) {
    const [devId, pk, bId, modeVal] = dsModeSpec.split('::');
    audio.playClick();
    updateDeviceSyncPolicy({ op: 'set_mode', deviceId: devId, playerKey: pk, bucketId: bId, mode: modeVal }).then((res) => {
      if (res.error) {
        audio.playWarning();
        toast(res.error);
      } else {
        const bDef = getDeviceSyncBucketDef(bId);
        const dev = (res.devices || []).find((d) => d.deviceId === devId);
        const m = getSyncModeMeta(modeVal);
        audio.playSpark();
        toast(`${m.icon} ${bDef.icon} ${bDef.short} → ${m.label} for ${pk.toUpperCase()} on ${dev?.label || 'device'}!`);
        openStartGameHub('devicesync');
      }
    });
    return;
  }

  const dsPresetSpec = target.getAttribute('data-ds-preset');
  if (dsPresetSpec) {
    const [devId, pk, presetId] = dsPresetSpec.split('::');
    audio.playClick();
    updateDeviceSyncPolicy({ op: 'apply_preset', deviceId: devId, playerKey: pk, presetId }).then((res) => {
      if (res.error) {
        audio.playWarning();
        toast(res.error);
      } else {
        audio.playSuccess();
        const dev = (res.devices || []).find((d) => d.deviceId === devId);
        toast(`✨ Applied sync preset to ${dev?.label || 'device'} for ${pk.toUpperCase()}!`);
        openStartGameHub('devicesync');
      }
    });
    return;
  }

  const dsCopyPolicySpec = target.getAttribute('data-ds-copy-policy');
  if (dsCopyPolicySpec) {
    const [devId, srcDevId, pk] = dsCopyPolicySpec.split('::');
    audio.playClick();
    updateDeviceSyncPolicy({ op: 'copy_policy_from', deviceId: devId, sourceDeviceId: srcDevId, playerKey: pk }).then((res) => {
      if (res.error) {
        audio.playWarning();
        toast(res.error);
      } else {
        audio.playSuccess();
        toast(`📋 Matched sync rules from other device for ${pk.toUpperCase()}!`);
        openStartGameHub('devicesync');
      }
    });
    return;
  }

  const dsSendOne = target.getAttribute('data-ds-send-one');
  if (dsSendOne) {
    const [pk, bId] = dsSendOne.split('::');
    audio.playClick();
    pushPlayerBucketsFromThisDevice(state, {
      playerKey: pk,
      audioUiPrefs: getAudioUiPrefsSnapshot(),
      bucketIds: [bId],
      force: true
    }).then((res) => {
      if (res.error) {
        audio.playWarning();
        toast(res.error);
      } else {
        const bDef = getDeviceSyncBucketDef(bId);
        audio.playSuccess();
        toast(`⬆️ Sent ${bDef.icon} ${bDef.short} to ${pk.toUpperCase()}'s Vault right now!`);
        openStartGameHub('devicesync');
      }
    });
    return;
  }

  const dsGetOne = target.getAttribute('data-ds-get-one');
  if (dsGetOne) {
    const [pk, bId] = dsGetOne.split('::');
    audio.playClick();
    pullPlayerBucketsToThisDevice(state, {
      playerKey: pk,
      bucketIds: [bId],
      force: true,
      onApplyAudioUi: applyAudioUiPrefsSnapshot
    }).then((res) => {
      if (res.error) {
        audio.playWarning();
        toast(res.error);
      } else {
        const bDef = getDeviceSyncBucketDef(bId);
        audio.playSuccess();
        renderView();
        toast(
          (res.applied || []).length > 0
            ? `⬇️ Pulled ${bDef.icon} ${bDef.short} from ${pk.toUpperCase()}'s Vault!`
            : `ℹ️ No ${bDef.short} saved in ${pk.toUpperCase()}'s Vault yet.`
        );
        openStartGameHub('devicesync');
      }
    });
    return;
  }

  const dsPullOther = target.getAttribute('data-ds-pull-other');
  if (dsPullOther) {
    const [pk, otherPk] = dsPullOther.split('::');
    audio.playClick();
    pullPlayerBucketsToThisDevice(state, {
      playerKey: pk,
      sourcePlayerKey: otherPk,
      force: true,
      onApplyAudioUi: applyAudioUiPrefsSnapshot
    }).then((res) => {
      if (res.error) {
        audio.playWarning();
        toast(res.error);
      } else {
        audio.playSuccess();
        renderView();
        toast(
          (res.applied || []).length > 0
            ? `🤝 Copied ${res.applied.length} category(s) from ${otherPk.toUpperCase()}'s Vault into ${pk.toUpperCase()}!`
            : `ℹ️ ${otherPk.toUpperCase()}'s Vault has no pushed categories yet.`
        );
        openStartGameHub('devicesync');
      }
    });
    return;
  }

  const dsBulkSpec = target.getAttribute('data-ds-bulk');
  if (dsBulkSpec) {
    const [devId, pk, valStr] = dsBulkSpec.split('::');
    const goSync = valStr === '1';
    audio.playClick();
    updateDeviceSyncPolicy({ op: 'set_all', deviceId: devId, playerKey: pk, synced: goSync }).then((res) => {
      if (res.error) {
        audio.playWarning();
        toast(res.error);
      } else {
        audio.playSuccess();
        toast(
          goSync
            ? `🔄 Synced ALL categories for ${pk.toUpperCase()} on this device!`
            : `🔓 Unsynced ALL categories for ${pk.toUpperCase()} — this device now runs 100% independently!`
        );
        openStartGameHub('devicesync');
      }
    });
    return;
  }

  const dsRemoveDev = target.getAttribute('data-ds-remove');
  if (dsRemoveDev) {
    audio.playClick();
    updateDeviceSyncPolicy({
      op: 'remove_device',
      deviceId: dsRemoveDev,
      playerKey: ui.deviceSyncPlayerKey || 'p1'
    }).then((res) => {
      if (res.error) toast(res.error);
      else {
        toast('Removed offline device from registry.');
        openStartGameHub('devicesync');
      }
    });
    return;
  }

  const dsPushPk = target.getAttribute('data-ds-push-all');
  if (dsPushPk) {
    audio.playClick();
    pushPlayerBucketsFromThisDevice(state, {
      playerKey: dsPushPk,
      audioUiPrefs: getAudioUiPrefsSnapshot()
    }).then((res) => {
      if (res.error) {
        audio.playWarning();
        toast(res.error);
      } else {
        audio.playSuccess();
        const pushedCnt = (res.pushed || []).length;
        const skippedCnt = (res.skipped || []).length;
        toast(
          pushedCnt > 0
            ? `⬆️ Pushed ${pushedCnt} synced category(s) for ${dsPushPk.toUpperCase()} (${skippedCnt} unsynced stayed device-local)!`
            : `🔓 All categories are currently UNSYNCED for ${dsPushPk.toUpperCase()} on this device — nothing pushed.`
        );
        openStartGameHub('devicesync');
      }
    });
    return;
  }

  const dsPullPk = target.getAttribute('data-ds-pull-all');
  if (dsPullPk) {
    audio.playClick();
    pullPlayerBucketsToThisDevice(state, {
      playerKey: dsPullPk,
      onApplyAudioUi: applyAudioUiPrefsSnapshot
    }).then((res) => {
      if (res.error) {
        audio.playWarning();
        toast(res.error);
      } else {
        audio.playSuccess();
        const appCnt = (res.applied || []).length;
        const skipCnt = (res.skipped || []).length;
        renderView();
        toast(
          appCnt > 0
            ? `⬇️ Pulled ${appCnt} synced category(s) for ${dsPullPk.toUpperCase()} (${skipCnt} unsynced stayed untouched)!`
            : `ℹ️ No newer synced vault categories to pull (${skipCnt} unsynced stayed local).`
        );
        openStartGameHub('devicesync');
      }
    });
    return;
  }

  // =========================================================================
  // 🛡️ WORLD GUARD — PER-WORLD BLOCKING, ACTION-TYPE IGNORE & SPECIFIC-ACTION BLOCK
  // =========================================================================
  const wgOpenWorld = target.getAttribute('data-open-world-guard');
  if (wgOpenWorld) {
    audio.playSpark();
    ui.guardWorldId = wgOpenWorld;
    openStartGameHub('worldguard');
    return;
  }

  const wgSelectWorld = target.getAttribute('data-wg-select-world');
  if (wgSelectWorld) {
    audio.playClick();
    ui.guardWorldId = wgSelectWorld;
    openStartGameHub('worldguard');
    return;
  }

  const wgPolicySpec = target.getAttribute('data-wg-set-policy');
  if (wgPolicySpec) {
    const [pwId, polId] = wgPolicySpec.split(':');
    audio.playClick();
    updateWorldModeration(pwId, { op: 'set_policy', policy: polId }, state).then((res) => {
      if (res.error) {
        audio.playWarning();
        toast(res.error);
      } else {
        audio.playSuccess();
        toast(`🛡️ Updated World Guard policy to "${polId}" for this world!`);
        renderView();
        openStartGameHub('worldguard');
      }
    });
    return;
  }

  const wgGuestTypeSpec = target.getAttribute('data-wg-toggle-guest-type');
  if (wgGuestTypeSpec) {
    const [gwId, gAtype] = wgGuestTypeSpec.split(':');
    audio.playClick();
    updateWorldModeration(gwId, { op: 'toggle_guest_type', actionType: gAtype }, state).then((res) => {
      if (res.error) {
        audio.playWarning();
        toast(res.error);
      } else {
        const meta = getActionTypeMeta(gAtype);
        const nowBlocked = (res.moderation?.disallowedGuestTypes || []).includes(gAtype);
        toast(
          nowBlocked
            ? `🚫 Guests' ${meta.icon} ${meta.label} actions are now IGNORED in this world!`
            : `✓ Guests' ${meta.icon} ${meta.label} actions are now ALLOWED in this world.`
        );
        renderView();
        openStartGameHub('worldguard');
      }
    });
    return;
  }

  const wgBlockCustom = target.getAttribute('data-wg-block-custom');
  if (wgBlockCustom) {
    const pInput = document.getElementById('wg-block-player-input')?.value?.trim() || '';
    if (!pInput) {
      audio.playWarning();
      toast('Enter a player name to block from this world!');
      return;
    }
    audio.playClick();
    updateWorldModeration(wgBlockCustom, { op: 'block_player', targetName: pInput, reason: 'Blocked via World Guard' }, state).then((res) => {
      if (res.error) {
        audio.playWarning();
        toast(res.error);
      } else {
        audio.playSuccess();
        toast(`⛔ Blocked "${pInput}" from this world!${res.impact?.revertedNow ? ` (${res.impact.revertedNow} action impact neutralized!)` : ''}`);
        renderView();
        openStartGameHub('worldguard');
      }
    });
    return;
  }

  const wgBlockPlayer = target.getAttribute('data-wg-block-player');
  if (wgBlockPlayer) {
    const [bwId, bKey, bName] = wgBlockPlayer.split('::');
    audio.playClick();
    updateWorldModeration(bwId, { op: 'block_player', targetId: bKey, targetName: bName || bKey }, state).then((res) => {
      if (res.error) {
        audio.playWarning();
        toast(res.error);
      } else {
        audio.playSuccess();
        toast(`⛔ Blocked "${bName || bKey}" from this world!${res.impact?.revertedNow ? ` (${res.impact.revertedNow} action neutralized!)` : ''}`);
        renderView();
        openStartGameHub('worldguard');
      }
    });
    return;
  }

  const wgUnblockPlayer = target.getAttribute('data-wg-unblock-player');
  if (wgUnblockPlayer) {
    const [uwId, uKey, uName] = wgUnblockPlayer.split(':');
    audio.playClick();
    updateWorldModeration(uwId, { op: 'unblock_player', targetId: uKey, targetName: uName || uKey }, state).then((res) => {
      if (res.error) {
        audio.playWarning();
        toast(res.error);
      } else {
        audio.playSuccess();
        toast(`✓ Unblocked "${uName || uKey}" in this world!`);
        renderView();
        openStartGameHub('worldguard');
      }
    });
    return;
  }

  const wgAddRule = target.getAttribute('data-wg-add-actor-type');
  if (wgAddRule) {
    const rActor = document.getElementById('wg-rule-actor')?.value?.trim() || '';
    const rType = document.getElementById('wg-rule-type')?.value || 'conscience';
    if (!rActor) {
      audio.playWarning();
      toast('Enter a person name to add a per-type ignore rule!');
      return;
    }
    audio.playClick();
    updateWorldModeration(
      wgAddRule,
      { op: 'ignore_actor_type', actorKey: rActor, actorName: rActor, actionType: rType },
      state
    ).then((res) => {
      if (res.error) {
        audio.playWarning();
        toast(res.error);
      } else {
        const meta = getActionTypeMeta(rType);
        audio.playSuccess();
        toast(`🔕 Now ignoring ALL ${meta.icon} ${meta.short} actions by "${rActor}" in this world!${res.impact?.revertedNow ? ` (${res.impact.revertedNow} action neutralized!)` : ''}`);
        renderView();
        openStartGameHub('worldguard');
      }
    });
    return;
  }

  const wgToggleActorType = target.getAttribute('data-wg-toggle-actor-type');
  if (wgToggleActorType) {
    const [twId, tKey, tName, tType, tMode] = wgToggleActorType.split('::');
    audio.playClick();
    updateWorldModeration(
      twId,
      {
        op: tMode === 'allow' ? 'allow_actor_type' : 'ignore_actor_type',
        actorKey: tKey,
        actorName: tName,
        actionType: tType
      },
      state
    ).then((res) => {
      if (res.error) {
        audio.playWarning();
        toast(res.error);
      } else {
        const meta = getActionTypeMeta(tType);
        audio.playSuccess();
        toast(
          tMode === 'allow'
            ? `✓ Re-allowed ${meta.icon} ${meta.short} actions by ${tName} in this world!`
            : `🔕 Ignoring ALL ${meta.icon} ${meta.short} actions by ${tName} in this world!${res.impact?.revertedNow ? ` (${res.impact.revertedNow} action neutralized!)` : ''}`
        );
        renderView();
        openStartGameHub('worldguard');
      }
    });
    return;
  }

  const wgToggleAction = target.getAttribute('data-wg-toggle-action');
  if (wgToggleAction) {
    const [awId, actId, aMode] = wgToggleAction.split('::');
    audio.playClick();
    updateWorldModeration(
      awId,
      { op: aMode === 'restore' ? 'restore_action' : 'block_action', actionId: actId },
      state
    ).then((res) => {
      if (res.error) {
        audio.playWarning();
        toast(res.error);
      } else {
        audio.playSuccess();
        toast(
          aMode === 'restore'
            ? `↩ Restored action in this world!${res.impact?.restoredNow ? ' (Impact re-applied cleanly.)' : ''}`
            : `🚫 Blocked that specific action in your world!${res.impact?.revertedNow ? ' (World impact neutralized cleanly!)' : ''}`
        );
        renderView();
        openStartGameHub('worldguard');
      }
    });
    return;
  }

  const wgDemoSpec = target.getAttribute('data-wg-demo-action');
  if (wgDemoSpec) {
    const [dwId, dType] = wgDemoSpec.split(':');
    const isFin = dType === 'finance';
    const demoSummary = isFin
      ? 'Spent $500 from Studio Vault on Backstage Pyrotechnics'
      : 'Ran an Unauthorized Shadow Bribe (+10 Legal Heat, -8 Conscience)';
    const demoDelta = isFin ? { cashDelta: -500 } : { heatDelta: 10, conscienceDelta: -8 };
    audio.playClick();
    recordWorldAction({
      worldId: dwId,
      actorId: 'rival_guest',
      actorName: 'RivalGuest',
      actionType: dType,
      summary: demoSummary,
      delta: demoDelta,
      isGuest: true
    }).then((res) => {
      const isActiveWorld = dwId === worldPortal.getActiveWorldId();
      if (res.ignored) {
        audio.playSpark();
        toast(`🛡️ World Guard AUTOMATICALLY IGNORED RivalGuest's ${getActionTypeMeta(dType).short} action (${res.ignoreReason}) — zero impact on your world!`);
      } else {
        if (isActiveWorld) {
          if (typeof demoDelta.cashDelta === 'number') state.cash = Math.max(0, Math.round(state.cash + demoDelta.cashDelta));
          if (typeof demoDelta.heatDelta === 'number' && state.conscience) {
            state.conscience.legalHeat = Math.min(100, Math.round((state.conscience.legalHeat || 0) + demoDelta.heatDelta));
          }
          if (typeof demoDelta.conscienceDelta === 'number' && state.conscience) {
            state.conscience.score = Math.max(-100, Math.round((state.conscience.score || 0) + demoDelta.conscienceDelta));
          }
          saveState(state);
        }
        toast(`📝 Recorded RivalGuest action — click "🚫 Block This Action" or "🔕 Ignore ALL" below to neutralize it!`);
      }
      renderView();
      openStartGameHub('worldguard');
    });
    return;
  }

  const playTogetherRaw = target.getAttribute('data-set-play-together');
  if (playTogetherRaw !== null && playTogetherRaw !== undefined) {
    const goTogether = playTogetherRaw === '1';
    setPlayingTogetherMode(state, goTogether);
    audio.playSpark();
    toast(
      goTogether
        ? `👥 Playing Together (2P Co-Op) ACTIVE! Both partners' inventories, bonds & MMR live.`
        : `🎮 Switched to Playing Solo! Partner's gear, bonds & records stay safely preserved.`
    );
    syncCoopPush(goTogether ? 'Switched to Playing Together (Co-Op)' : 'Switched to Playing Solo');
    worldPresence.beat();
    renderView();
    openStartGameHub(ui.startHubTab || 'start');
    return;
  }

  const invPlayerPick = target.getAttribute('data-inv-player');
  if (invPlayerPick) {
    audio.playClick();
    ui.invPlayerKey = invPlayerPick;
    openStartGameHub('inventory');
    return;
  }

  const invCharPick = target.getAttribute('data-inv-char');
  if (invCharPick) {
    audio.playClick();
    ui.invCharId = invCharPick;
    openStartGameHub('inventory');
    return;
  }

  const buyScopedSpec = target.getAttribute('data-buy-scoped');
  if (buyScopedSpec) {
    const [scope, ownerId, itemId] = buyScopedSpec.split(':');
    const res = buyScopedItem(state, { scope, ownerId, itemId });
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      audio.playSuccess();
      toast(res.msg);
      try {
        const giftChar = scope === 'char' ? getCharDef(ownerId) : getCharDef(state?.coop?.players?.p2?.personaId || 'graxdre');
        if (giftChar) {
          const line = generateInteractionVoiceLine(giftChar, { kind: 'gift', detail: res.item?.name || 'that luxury gift' });
          showAllyFlirtToast({
            allyName: giftChar.name,
            allyIcon: giftChar.flag || '🎁',
            allyCharId: giftChar.id,
            text: line.text,
            badge: '🎁 GIFT REACTION',
            emotion: line.emotion,
            speak: true,
            durationMs: 4200
          });
        }
      } catch {}
      recordWorldAction({
        actorName: getMyWorldName(),
        actionType: 'finance',
        summary: res.msg,
        delta: typeof res.price === 'number' ? { cashDelta: -res.price } : {}
      });
      renderView();
      openStartGameHub('inventory');
    }
    return;
  }

  const equipScopedSpec = target.getAttribute('data-equip-scoped');
  if (equipScopedSpec) {
    const [scope, ownerId, itemId] = equipScopedSpec.split(':');
    const res = toggleEquipScopedItem(state, { scope, ownerId, itemId });
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      audio.playClick();
      toast(res.equipped ? '✦ Equipped!' : 'Unequipped (remains safely in inventory).');
      if (res.equipped && scope === 'char') {
        try {
          const eqChar = getCharDef(ownerId);
          if (eqChar) {
            const line = generateInteractionVoiceLine(eqChar, { kind: 'equip', detail: res.item?.name || 'my new signature gear' });
            voice.speak(eqChar.id, line.text, { force: true, emotionOverride: line.emotion }).catch(() => {});
          }
        } catch {}
      }
      openStartGameHub('inventory');
    }
    return;
  }

  const hsDiscPick = target.getAttribute('data-hs-discipline');
  if (hsDiscPick) {
    audio.playClick();
    ui.hsDiscipline = hsDiscPick;
    openStartGameHub('highscores');
    return;
  }

  // =========================================================================
  // ✅ REAL-WORLD TASK, CHORE & HABIT TRACKER (WITH IN-GAME REWARDS!)
  // =========================================================================
  if (target.hasAttribute('data-open-real-tasks')) {
    audio.playSpark();
    openModal(renderRealLifeTasksModal(state, ui.rltFilter || 'all'));
    return;
  }

  const rltFilterVal = target.getAttribute('data-rlt-filter');
  if (rltFilterVal) {
    audio.playClick();
    ui.rltFilter = rltFilterVal;
    openModal(renderRealLifeTasksModal(state, ui.rltFilter));
    return;
  }

  if (target.id === 'rlt-add-btn') {
    const titleEl = document.getElementById('rlt-new-title');
    const catEl = document.getElementById('rlt-new-cat');
    const recEl = document.getElementById('rlt-new-rec');
    const rewEl = document.getElementById('rlt-new-reward');
    const res = addRealLifeTask(state, {
      title: titleEl?.value || '',
      category: catEl?.value || 'chores',
      recurrence: recEl?.value || 'daily',
      rewardCash: Number(rewEl?.value || 250)
    });
    if (res.error) {
      audio.playWarning();
      toast(res.error);
      return;
    }
    audio.playSuccess();
    toast(`✅ Added real-world task: "${res.item.title}"`);
    openModal(renderRealLifeTasksModal(state, ui.rltFilter || 'all'));
    return;
  }

  const rltQuickIdx = target.getAttribute('data-rlt-quick-add');
  if (rltQuickIdx !== null) {
    const tpl = getQuickTemplateByIndex(Number(rltQuickIdx));
    const res = addRealLifeTask(state, tpl);
    if (!res.error) {
      audio.playSuccess();
      toast(`✅ Added preset: "${res.item.title}"`);
      openModal(renderRealLifeTasksModal(state, ui.rltFilter || 'all'));
    }
    return;
  }

  const rltToggleId = target.getAttribute('data-rlt-toggle');
  if (rltToggleId) {
    const res = toggleRealLifeTaskComplete(state, rltToggleId);
    if (res.error) {
      audio.playWarning();
      toast(res.error);
      return;
    }
    if (res.completed) {
      audio.playSuccess();
      toast(`🎉 Real-World Task Done! +$${res.cashEarned} Cash · +1 Rep · 🔥 Streak ${res.task.streak}!`);
      pulseHudMetric('#hud-pill-cash');
      pulseHudMetric('#hud-pill-rep');
      const comp = getActiveAiCompanion();
      const praise = `Amazing job finishing "${res.task.title}" in real life! That's a ${res.task.streak}-day streak — I'm so proud of you!`;
      showAllyFlirtToast(comp, praise, { badge: '✅ REAL-LIFE WIN!' });
      speakAiFlirtTextNow(comp, praise, { priority: 2 });
    } else {
      audio.playClick();
    }
    renderHud();
    openModal(renderRealLifeTasksModal(state, ui.rltFilter || 'all'), { preserveVoice: true });
    return;
  }

  const rltDelId = target.getAttribute('data-rlt-del');
  if (rltDelId) {
    audio.playClick();
    deleteRealLifeTask(state, rltDelId);
    openModal(renderRealLifeTasksModal(state, ui.rltFilter || 'all'));
    return;
  }

  // =========================================================================
  // 💑 COUPLE'S COMPROMISE BRIDGE, TURN TOKENS, SANCTUARY & NURSE CARE
  // =========================================================================
  if (target.hasAttribute('data-open-couple-bridge')) {
    voice.stop();
    audio.playSpark();
    ensureCoupleHarmony(state);
    openModal(
      renderCoupleHarmonyHubModal(state, {
        activeTab: ui.coupleTab || 'sanctuary',
        dilemmaIdx: ui.coupleDilemmaIdx || 0,
        p1Pick: ui.coupleP1Pick,
        p2Pick: ui.coupleP2Pick,
        secretPick: Boolean(ui.coupleSecret),
        resolution: ui.coupleResolution
      })
    );
    return;
  }

  if (target.hasAttribute('data-open-sanctuary')) {
    voice.stop();
    audio.playSpark();
    ensureCoupleHarmony(state);
    ui.coupleTab = 'sanctuary';
    openModal(
      renderCoupleHarmonyHubModal(state, {
        activeTab: 'sanctuary',
        dilemmaIdx: ui.coupleDilemmaIdx || 0,
        p1Pick: ui.coupleP1Pick,
        p2Pick: ui.coupleP2Pick,
        secretPick: Boolean(ui.coupleSecret),
        resolution: ui.coupleResolution
      })
    );
    return;
  }

  if (target.hasAttribute('data-toggle-petite-mode')) {
    audio.playClick();
    const cur = getComfortProfile();
    const next = updateComfortProfile({ petiteOneHand: !cur.petiteOneHand });
    toast(
      next.petiteOneHand
        ? '📱 Petite One-Hand Mode ON — big tap targets & bottom-thumb Close bar active on THIS device!'
        : '📱 Petite One-Hand Mode turned OFF on this device.'
    );
    const modalRoot = document.getElementById('modal-root');
    if (modalRoot && !modalRoot.classList.contains('hidden')) {
      if (modalRoot.querySelector('[data-couple-tab]')) {
        openModal(
          renderCoupleHarmonyHubModal(state, {
            activeTab: ui.coupleTab || 'sanctuary',
            dilemmaIdx: ui.coupleDilemmaIdx || 0,
            p1Pick: ui.coupleP1Pick,
            p2Pick: ui.coupleP2Pick,
            secretPick: Boolean(ui.coupleSecret),
            resolution: ui.coupleResolution
          })
        );
      } else if (modalRoot.querySelector('[data-start-hub-tab]')) {
        openStartGameHub(ui.startHubTab || 'start');
      }
    }
    return;
  }

  const graceFilterPick = target.getAttribute('data-set-grace-filter');
  if (graceFilterPick) {
    audio.playSpark();
    const next = updateComfortProfile({ graceFilter: graceFilterPick });
    toast(
      next.graceFilter === 'grace'
        ? '🕊️ Grace & Wholesome Mode ON for THIS device — Gospel, Karaoke, Nurse Care & Cozy Co-Op highlighted!'
        : next.graceFilter === 'romantic'
        ? '🌹 Romantic & Tasteful Mode ON for THIS device!'
        : '✨ Full Studio Mode active on THIS device.'
    );
    const modalRoot = document.getElementById('modal-root');
    if (modalRoot && !modalRoot.classList.contains('hidden') && modalRoot.querySelector('[data-couple-tab]')) {
      openModal(
        renderCoupleHarmonyHubModal(state, {
          activeTab: ui.coupleTab || 'sanctuary',
          dilemmaIdx: ui.coupleDilemmaIdx || 0,
          p1Pick: ui.coupleP1Pick,
          p2Pick: ui.coupleP2Pick,
          secretPick: Boolean(ui.coupleSecret),
          resolution: ui.coupleResolution
        })
      );
    }
    return;
  }

  if (target.hasAttribute('data-launch-gospel-karaoke')) {
    audio.playSpark();
    ui.karaokeSong = 'gospel-grace';
    closeModal();
    currentTab = 'karaoke';
    renderView({ animate: true });
    toast('🙌 Gospel Choir & Filipino OPM songs are ready at the mic!');
    return;
  }

  if (target.hasAttribute('data-launch-charity-gala')) {
    audio.playSpark();
    const galaIdx = EVENT_TEMPLATES.findIndex((e) => e.id === 'charity-hospital-gala');
    if (galaIdx >= 0) state.currentEventIndex = galaIdx;
    saveState(state);
    syncCoopPush('Charity Hospital Gala Selected');
    closeModal();
    currentTab = 'events';
    renderView({ animate: true });
    toast('🏥 Charity Hospital & Nurses\' Wellness Benefit Gala loaded in Events!');
    return;
  }

  if (target.hasAttribute('data-open-nurse-triage')) {
    voice.stop();
    audio.playSpark();
    openModal(renderNurseTriageModal(state, { scenarioIdx: ui.nurseTriageIdx || 0, resolved: null }));
    return;
  }

  const nurseNextPick = target.getAttribute('data-nurse-triage-next');
  if (nurseNextPick !== null && nurseNextPick !== undefined) {
    audio.playClick();
    ui.nurseTriageIdx = Number(nurseNextPick) || 0;
    openModal(renderNurseTriageModal(state, { scenarioIdx: ui.nurseTriageIdx, resolved: null }));
    return;
  }

  const nursePickSpec = target.getAttribute('data-nurse-triage-pick');
  if (nursePickSpec) {
    const [sIdxRaw, cIdxRaw] = nursePickSpec.split(':');
    const sIdx = Number(sIdxRaw) || 0;
    const cIdx = Number(cIdxRaw) || 0;
    const sc = NURSE_TRIAGE_SCENARIOS[sIdx];
    const choice = sc?.choices?.[cIdx];
    if (sc && choice) {
      if (!state.sanctuary || typeof state.sanctuary !== 'object') {
        state.sanctuary = { nurseCasesSolved: 0, haranaDatesCompleted: 0, angelOfStageBuff: false };
      }
      if (choice.fatigueHeal > 0) {
        Object.values(state.roster || {}).forEach((cs) => {
          if (cs && typeof cs.fatigue === 'number') {
            cs.fatigue = Math.max(0, Math.round(cs.fatigue - choice.fatigueHeal));
          }
          if (cs && typeof cs.mood === 'number') {
            cs.mood = Math.min(100, Math.max(0, Math.round(cs.mood + (choice.moraleBoost || 0))));
          }
        });
      }
      if (choice.conscienceGain) {
        adjustConscienceAndHeat(state, {
          conscienceDelta: choice.conscienceGain,
          civicDelta: Math.max(0, Math.round(choice.conscienceGain * 0.6)),
          reason: `🩺 Backstage Nurse Triage: ${sc.title}`
        });
      }
      if (choice.cashGrant) state.cash += choice.cashGrant;
      if (choice.repGain) state.reputation = Math.max(0, state.reputation + choice.repGain);
      if (choice.grade === 'gold' || choice.grade === 'silver') {
        state.sanctuary.nurseCasesSolved = (state.sanctuary.nurseCasesSolved || 0) + 1;
        if (choice.grade === 'gold') state.sanctuary.angelOfStageBuff = true;
        audio.playSuccess();
        screenAuraFlash('emerald');
        burstThemedParticles('emerald', window.innerWidth * 0.5, window.innerHeight * 0.35, 22);
        showCompletionRibbon({
          badge: '🩺 ANGEL OF THE STAGE',
          title: `${sc.title} — Calm Clinical Care!`,
          chips: [
            `Cast Fatigue -${choice.fatigueHeal}`,
            `Good Conscience +${choice.conscienceGain}`,
            ...(choice.cashGrant ? [`+$${choice.cashGrant} Wellness Grant`] : [])
          ],
          theme: 'emerald'
        });
      } else {
        audio.playWarning();
      }
      logEvent(state, `🩺 Nurse Triage (${sc.title}): ${choice.tag}.`);
      saveState(state);
      syncCoopPush(`Nurse Triage: ${sc.title}`);
      renderView();
      openModal(renderNurseTriageModal(state, { scenarioIdx: sIdx, resolved: choice }));
    }
    return;
  }

  if (target.hasAttribute('data-open-harana-date')) {
    voice.stop();
    audio.playSpark();
    openModal(renderHaranaDateModal(state, { sceneIdx: ui.haranaSceneIdx || 0, resolved: null }));
    return;
  }

  const haranaNextPick = target.getAttribute('data-harana-next');
  if (haranaNextPick !== null && haranaNextPick !== undefined) {
    audio.playClick();
    ui.haranaSceneIdx = Number(haranaNextPick) || 0;
    openModal(renderHaranaDateModal(state, { sceneIdx: ui.haranaSceneIdx, resolved: null }));
    return;
  }

  const haranaPickSpec = target.getAttribute('data-harana-pick');
  if (haranaPickSpec) {
    const [sIdxRaw, cIdxRaw] = haranaPickSpec.split(':');
    const sIdx = Number(sIdxRaw) || 0;
    const cIdx = Number(cIdxRaw) || 0;
    const sc = HARANA_MERIENDA_SCENES[sIdx];
    const choice = sc?.choices?.[cIdx];
    if (sc && choice) {
      if (!state.sanctuary || typeof state.sanctuary !== 'object') {
        state.sanctuary = { nurseCasesSolved: 0, haranaDatesCompleted: 0, angelOfStageBuff: false };
      }
      state.sanctuary.haranaDatesCompleted = (state.sanctuary.haranaDatesCompleted || 0) + 1;
      if (state.coop) {
        state.coop.coupleBond = Math.min(100, (state.coop.coupleBond || 82) + (choice.synergyGain || 10));
      }
      const at = ensureAutoTimeState(state);
      at.stamina = Math.min(100, Math.round((at.stamina || 0) + (choice.staminaGain || 25)));
      at.p2Stamina = Math.min(100, Math.round((at.p2Stamina || 0) + (choice.staminaGain || 25)));
      if (choice.conscienceGain) {
        adjustConscienceAndHeat(state, {
          conscienceDelta: choice.conscienceGain,
          civicDelta: Math.round(choice.conscienceGain * 0.4),
          reason: `🇵🇭 ${sc.title}`
        });
      }
      if (choice.repGain) state.reputation += choice.repGain;
      audio.playSuccess();
      screenAuraFlash('gold');
      burstThemedParticles('gold', window.innerWidth * 0.5, window.innerHeight * 0.36, 22);
      showCompletionRibbon({
        badge: '🇵🇭 HARANA & MERIENDA WARMTH',
        title: sc.title,
        chips: [
          `Couple Synergy +${choice.synergyGain}%`,
          `Stamina +${choice.staminaGain}`,
          `Good Conscience +${choice.conscienceGain}`
        ],
        theme: 'gold'
      });
      logEvent(state, `🇵🇭 Shared ${sc.title} — Couple Synergy & Stamina restored!`);
      saveState(state);
      syncCoopPush(`Harana Date: ${sc.title}`);
      renderView();
      openModal(renderHaranaDateModal(state, { sceneIdx: sIdx, resolved: choice }));
    }
    return;
  }

  if (target.hasAttribute('data-open-coop-hub')) {
    audio.playClick();
    document.getElementById('btn-coop')?.click();
    return;
  }

  const coupleTabPick = target.getAttribute('data-couple-tab');
  if (coupleTabPick) {
    audio.playClick();
    ui.coupleTab = coupleTabPick;
    openModal(
      renderCoupleHarmonyHubModal(state, {
        activeTab: ui.coupleTab,
        dilemmaIdx: ui.coupleDilemmaIdx,
        p1Pick: ui.coupleP1Pick,
        p2Pick: ui.coupleP2Pick,
        secretPick: Boolean(ui.coupleSecret),
        resolution: ui.coupleResolution
      })
    );
    return;
  }

  const coupleDilPick = target.getAttribute('data-couple-dilemma');
  if (coupleDilPick !== null && coupleDilPick !== undefined) {
    audio.playClick();
    ui.coupleDilemmaIdx = Number(coupleDilPick);
    ui.coupleP1Pick = null;
    ui.coupleP2Pick = null;
    ui.coupleResolution = null;
    openModal(
      renderCoupleHarmonyHubModal(state, {
        activeTab: 'bridge',
        dilemmaIdx: ui.coupleDilemmaIdx,
        p1Pick: null,
        p2Pick: null,
        secretPick: Boolean(ui.coupleSecret),
        resolution: null
      })
    );
    return;
  }

  if (target.hasAttribute('data-couple-toggle-secret')) {
    audio.playClick();
    ui.coupleSecret = !ui.coupleSecret;
    openModal(
      renderCoupleHarmonyHubModal(state, {
        activeTab: 'bridge',
        dilemmaIdx: ui.coupleDilemmaIdx,
        p1Pick: ui.coupleP1Pick,
        p2Pick: ui.coupleP2Pick,
        secretPick: Boolean(ui.coupleSecret),
        resolution: ui.coupleResolution
      })
    );
    return;
  }

  const couplePickSpec = target.getAttribute('data-couple-pick');
  if (couplePickSpec) {
    audio.playClick();
    const [pKey, optIdx] = couplePickSpec.split(':');
    if (pKey === 'p1') ui.coupleP1Pick = Number(optIdx);
    else ui.coupleP2Pick = Number(optIdx);
    openModal(
      renderCoupleHarmonyHubModal(state, {
        activeTab: 'bridge',
        dilemmaIdx: ui.coupleDilemmaIdx,
        p1Pick: ui.coupleP1Pick,
        p2Pick: ui.coupleP2Pick,
        secretPick: Boolean(ui.coupleSecret),
        resolution: null
      })
    );
    return;
  }

  const coupleResolveMode = target.getAttribute('data-couple-resolve');
  if (coupleResolveMode) {
    const curDilemmaId =
      ['friday_gala_vibe', 'budget_priority', 'moral_crossroads_couple', 'evening_pace', 'casting_philosophy', 'weekend_escape', 'game_challenge_level', 'playful_dynamic_tone'][
        ui.coupleDilemmaIdx % 8
      ];
    const res = resolveCoupleDilemma(state, {
      dilemmaId: curDilemmaId,
      p1Pick: ui.coupleP1Pick ?? 0,
      p2Pick: ui.coupleP2Pick ?? 0,
      resolutionMode: coupleResolveMode
    });
    ui.coupleResolution = res;
    audio.playSuccess();
    celebrateTask({
      badge: res.agreed ? '✨ TWIN MINDS SYNERGY!' : '🤝 LOVING COMPROMISE VICTORY!',
      title: res.title,
      chips: [`+$${res.cash}`, `♥ Synergy ${res.coupleBond}%`, `✨ Grace +${res.graceDelta}`],
      category: 'social',
      theme: 'romance',
      sound: 'romance',
      rumble: 'big'
    });
    syncCoopPush(`Couple Compromise: ${res.title}`);
    renderView();
    openModal(
      renderCoupleHarmonyHubModal(state, {
        activeTab: 'bridge',
        dilemmaIdx: ui.coupleDilemmaIdx,
        p1Pick: ui.coupleP1Pick,
        p2Pick: ui.coupleP2Pick,
        secretPick: Boolean(ui.coupleSecret),
        resolution: res
      })
    );
    return;
  }

  const coupleMoodSpec = target.getAttribute('data-couple-mood');
  if (coupleMoodSpec) {
    audio.playClick();
    const [pKey, moodId] = coupleMoodSpec.split(':');
    togglePartnerMood(state, { playerKey: pKey, moodId });
    openModal(renderCoupleHarmonyHubModal(state, { activeTab: 'matcher' }));
    return;
  }

  const coupleTokenSpec = target.getAttribute('data-couple-token');
  if (coupleTokenSpec) {
    const [actor, action] = coupleTokenSpec.split(':');
    const res = useGoldenTurnToken(state, { actor, action });
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      audio.playSpark();
      toast(res.msg);
      renderHud();
      openModal(renderCoupleHarmonyHubModal(state, { activeTab: 'tokens' }));
    }
    return;
  }

  const coupleAutoSimKey = target.getAttribute('data-couple-autosim');
  if (coupleAutoSimKey) {
    audio.playClick();
    const isOn = togglePartnerAutoSim(state, coupleAutoSimKey);
    toast(`${coupleAutoSimKey.toUpperCase()} Comfort Mode: ${isOn ? '⚡ Auto-Sim ON' : '🎮 Live Play ON'}`);
    openModal(renderCoupleHarmonyHubModal(state, { activeTab: 'tokens' }));
    return;
  }

  if (target.hasAttribute('data-open-spoken-languages')) {
    audio.playClick();
    openSpokenLanguagesOverlay({
      onChanged: () => {
        renderHud();
        renderView();
        const modalRoot = document.getElementById('modal-root');
        if (modalRoot && !modalRoot.classList.contains('hidden') && modalRoot.querySelector('[data-arcade-hub-modal="1"]')) {
          openModal(renderStoryArcadeHubModal(state, getActiveAiCompanion(), ui.arcadeStakes || 'romance', ui.arcadeDeviceFilter || 'auto', ui.arcadeCategory || 'all'));
        }
      }
    });
    return;
  }

  // =========================================================================
  // 🕹️ STORY-WRAPPED CO-OP ARCADE (TETRIS, TENNIS & VELVET JEWELS!)
  // =========================================================================
  if (target.hasAttribute('data-open-arcade-hub')) {
    voice.stop();
    audio.playSpark();
    const selfId = getActivePersonaDef(state)?.id;
    const pId = ui.arcadePartnerId && ui.arcadePartnerId !== selfId ? ui.arcadePartnerId : CHARACTERS.find((c) => c.id !== selfId)?.id || 'elena';
    ui.arcadePartnerId = pId;
    openModal(renderStoryArcadeHubModal(state, getCharDef(pId), ui.arcadeStakes || 'romance', ui.arcadeDeviceFilter || 'auto', ui.arcadeCategory || 'all'));
    return;
  }

  const arcadeCatPick = target.getAttribute('data-arcade-category');
  if (arcadeCatPick) {
    audio.playClick();
    ui.arcadeCategory = arcadeCatPick;
    openModal(renderStoryArcadeHubModal(state, getCharDef(ui.arcadePartnerId || 'elena'), ui.arcadeStakes || 'romance', ui.arcadeDeviceFilter || 'auto', ui.arcadeCategory));
    return;
  }

  const arcadeDevPick = target.getAttribute('data-arcade-device-filter');
  if (arcadeDevPick) {
    audio.playClick();
    ui.arcadeDeviceFilter = arcadeDevPick;
    openModal(renderStoryArcadeHubModal(state, getCharDef(ui.arcadePartnerId || 'elena'), ui.arcadeStakes || 'romance', ui.arcadeDeviceFilter, ui.arcadeCategory || 'all'));
    return;
  }

  const arcadeFavGame = target.getAttribute('data-arcade-fav-game');
  if (arcadeFavGame) {
    const inputCat = target.getAttribute('data-arcade-pref-input') || null;
    const inputLabel = target.getAttribute('data-arcade-pref-label') || 'this input';
    const gameLabel = target.getAttribute('data-arcade-game-name') || arcadeFavGame;
    const modalRoot = document.getElementById('modal-root');
    const prevScroll = modalRoot?.scrollTop || 0;
    const prevCardScroll = modalRoot?.querySelector('.arcade-hub-modal')?.scrollTop || 0;
    const prevGridScroll = modalRoot?.querySelector('.arcade-games-grid')?.scrollTop || 0;
    const wasGpFocused = Boolean(gamepad.focusedEl && modalRoot?.contains(gamepad.focusedEl));
    const wasKeyCardFocused = Boolean(document.activeElement && modalRoot?.contains(document.activeElement) && document.activeElement.closest('.arcade-game-card'));
    const oldCards = modalRoot ? [...modalRoot.querySelectorAll('.arcade-games-grid .arcade-game-card')] : [];
    const oldIdx = oldCards.findIndex((c) => c.getAttribute('data-arcade-card-id') === arcadeFavGame);
    const res = toggleArcadeGameFavoriteForInput(arcadeFavGame, inputCat);
    if (res === 'favorite') {
      audio.playSpark();
      toast(`⭐ Favorited "${gameLabel}" for ${inputLabel}!`);
    } else {
      audio.playClick();
      toast(`☆ Removed Favorite for "${gameLabel}" on ${inputLabel}.`);
    }
    openModal(renderStoryArcadeHubModal(state, getCharDef(ui.arcadePartnerId || 'elena'), ui.arcadeStakes || 'romance', ui.arcadeDeviceFilter || 'auto', ui.arcadeCategory || 'all'));
    if (modalRoot) {
      modalRoot.scrollTop = prevScroll;
      const newCard = modalRoot.querySelector('.arcade-hub-modal');
      if (newCard) newCard.scrollTop = prevCardScroll;
      const newGrid = modalRoot.querySelector('.arcade-games-grid');
      if (newGrid) newGrid.scrollTop = prevGridScroll;
      if (wasGpFocused || wasKeyCardFocused || (gamepad.getCount ? gamepad.getCount() : 0) > 0) {
        const newCards = [...modalRoot.querySelectorAll('.arcade-games-grid .arcade-game-card')];
        if (newCards.length) {
          const sameIdx = newCards.findIndex((c) => c.getAttribute('data-arcade-card-id') === arcadeFavGame);
          const pickCard =
            sameIdx >= 0 && (oldIdx < 0 || Math.abs(sameIdx - oldIdx) <= 2)
              ? newCards[sameIdx]
              : newCards[Math.min(Math.max(0, oldIdx), newCards.length - 1)];
          const focusBtn = pickCard?.querySelector('.arcade-launch-btn, [data-play-arcade]');
          if (focusBtn) {
            if (wasGpFocused || (gamepad.getCount ? gamepad.getCount() : 0) > 0) gamepad.focusElement(focusBtn);
            else focusBtn.focus({ preventScroll: true });
          }
        }
      }
    }
    return;
  }

  const arcadeDislikeGame = target.getAttribute('data-arcade-dislike-game');
  if (arcadeDislikeGame) {
    const inputCat = target.getAttribute('data-arcade-pref-input') || null;
    const inputLabel = target.getAttribute('data-arcade-pref-label') || 'this input';
    const gameLabel = target.getAttribute('data-arcade-game-name') || arcadeDislikeGame;
    const modalRoot = document.getElementById('modal-root');
    const prevScroll = modalRoot?.scrollTop || 0;
    const prevCardScroll = modalRoot?.querySelector('.arcade-hub-modal')?.scrollTop || 0;
    const prevGridScroll = modalRoot?.querySelector('.arcade-games-grid')?.scrollTop || 0;
    const wasGpFocused = Boolean(gamepad.focusedEl && modalRoot?.contains(gamepad.focusedEl));
    const wasKeyCardFocused = Boolean(document.activeElement && modalRoot?.contains(document.activeElement) && document.activeElement.closest('.arcade-game-card'));
    const oldCards = modalRoot ? [...modalRoot.querySelectorAll('.arcade-games-grid .arcade-game-card')] : [];
    const oldIdx = oldCards.findIndex((c) => c.getAttribute('data-arcade-card-id') === arcadeDislikeGame);
    const res = toggleArcadeGameDislikeForInput(arcadeDislikeGame, inputCat);
    audio.playClick();
    if (res === 'dislike') {
      toast(`👎 Disliked "${gameLabel}" for ${inputLabel} (moved to bottom).`);
    } else {
      toast(`✓ Removed Dislike for "${gameLabel}" on ${inputLabel}.`);
    }
    openModal(renderStoryArcadeHubModal(state, getCharDef(ui.arcadePartnerId || 'elena'), ui.arcadeStakes || 'romance', ui.arcadeDeviceFilter || 'auto', ui.arcadeCategory || 'all'));
    if (modalRoot) {
      modalRoot.scrollTop = prevScroll;
      const newCard = modalRoot.querySelector('.arcade-hub-modal');
      if (newCard) newCard.scrollTop = prevCardScroll;
      const newGrid = modalRoot.querySelector('.arcade-games-grid');
      if (newGrid) newGrid.scrollTop = prevGridScroll;
      if (wasGpFocused || wasKeyCardFocused || (gamepad.getCount ? gamepad.getCount() : 0) > 0) {
        const newCards = [...modalRoot.querySelectorAll('.arcade-games-grid .arcade-game-card')];
        if (newCards.length) {
          const sameIdx = newCards.findIndex((c) => c.getAttribute('data-arcade-card-id') === arcadeDislikeGame);
          const pickCard =
            sameIdx >= 0 && (oldIdx < 0 || Math.abs(sameIdx - oldIdx) <= 2)
              ? newCards[sameIdx]
              : newCards[Math.min(Math.max(0, oldIdx), newCards.length - 1)];
          const focusBtn = pickCard?.querySelector('.arcade-launch-btn, [data-play-arcade]');
          if (focusBtn) {
            if (wasGpFocused || (gamepad.getCount ? gamepad.getCount() : 0) > 0) gamepad.focusElement(focusBtn);
            else focusBtn.focus({ preventScroll: true });
          }
        }
      }
    }
    return;
  }

  if (target.hasAttribute('data-toggle-evil-global')) {
    audio.playSpark();
    const isNowEvil = toggleGlobalEvilMirror(state);
    saveState(state);
    toast(isNowEvil ? '😈 Evil Mirror Cast ACTIVATED across the studio!' : '😇 Restored Classic Cast personas!');
    if (!document.getElementById('modal-root')?.classList.contains('hidden')) {
      openModal(renderStoryArcadeHubModal(state, getCharDef(ui.arcadePartnerId || 'elena'), ui.arcadeStakes || 'romance', ui.arcadeDeviceFilter || 'auto'));
    }
    renderView();
    return;
  }

  if (target.hasAttribute('data-activate-freder-graxdre')) {
    audio.playSuccess();
    state.playerName = 'Freder Seric';
    state.coop.players.p1.name = 'Freder Seric';
    state.coop.players.p1.founderName = 'Freder Seric';
    state.coop.players.p1.personaCharId = 'freder';
    state.coop.players.p2.name = 'GraxDRE';
    state.coop.players.p2.founderName = 'GraxDRE';
    state.coop.players.p2.personaCharId = 'graxdre';
    if (state.roster.freder) state.roster.freder.signed = true;
    if (state.roster.graxdre) state.roster.graxdre.signed = true;
    ui.arcadePartnerId = 'graxdre';
    saveState(state);
    syncCoopPush('Activated Freder Seric & GraxDRE signature duo!');
    toast('👑 Playing as Freder Seric (P1) & 🎀 GraxDRE (P2)!');
    closeModal();
    renderView();
    return;
  }

  const toggleEvilCid = target.getAttribute('data-toggle-evil-char');
  if (toggleEvilCid) {
    e.stopPropagation();
    audio.playSpark();
    const isNowEvil = toggleCharEvilMode(state, toggleEvilCid);
    saveState(state);
    toast(isNowEvil ? '😈 Flipped to Evil Mirror Alter-Ego!' : '😇 Restored Classic Persona!');
    renderView();
    return;
  }

  const arcadeHeroPick = target.getAttribute('data-pick-arcade-kawaii-hero');
  if (arcadeHeroPick) {
    setSelectedKawaiiHeroId(arcadeHeroPick);
    const cls = getKawaiiHeroClass(arcadeHeroPick);
    audio.playSpark();
    toast(`${cls.icon} Active Cross-Game Hero: ${cls.name} (${cls.role})!`);
    openModal(renderStoryArcadeHubModal(state, getCharDef(ui.arcadePartnerId || 'elena'), ui.arcadeStakes || 'romance', ui.arcadeDeviceFilter || 'auto'));
    return;
  }

  const arcadePartnerPick = target.getAttribute('data-set-arcade-partner');
  if (arcadePartnerPick) {
    audio.playClick();
    ui.arcadePartnerId = arcadePartnerPick;
    openModal(renderStoryArcadeHubModal(state, getCharDef(arcadePartnerPick), ui.arcadeStakes || 'romance', ui.arcadeDeviceFilter || 'auto'));
    return;
  }

  const arcadeStakesPick = target.getAttribute('data-set-arcade-stakes');
  if (arcadeStakesPick) {
    audio.playClick();
    ui.arcadeStakes = arcadeStakesPick;
    openModal(renderStoryArcadeHubModal(state, getCharDef(ui.arcadePartnerId || 'elena'), ui.arcadeStakes, ui.arcadeDeviceFilter || 'auto'));
    return;
  }

  if (target.hasAttribute('data-open-ai-companion-picker')) {
    audio.playClick();
    openAiCompanionPickerOverlay({
      onPicked: (picked) => {
        ui.arcadePartnerId = picked.id;
        const arcOpen = document.querySelector('[data-arcade-hub-modal="1"]');
        if (arcOpen) {
          openModal(renderStoryArcadeHubModal(state, picked, ui.arcadeStakes || 'romance', ui.arcadeDeviceFilter || 'auto', ui.arcadeCategory || 'all'));
        }
      }
    });
    return;
  }

  const speakFlirtText = target.getAttribute('data-ai-flirt-speak');
  if (speakFlirtText) {
    audio.playClick();
    const flirtCharId = target.getAttribute('data-ai-flirt-char') || null;
    const flirtEmo = target.getAttribute('data-ai-flirt-emo') || null;
    speakAiFlirtTextNow(speakFlirtText, flirtCharId, flirtEmo);
    return;
  }

  if (target.hasAttribute('data-toggle-arcade-party-panel')) {
    audio.playClick();
    const drawer = document.getElementById('arcade-party-drawer');
    if (drawer) drawer.style.display = drawer.style.display === 'none' ? 'block' : 'none';
    return;
  }

  if (target.hasAttribute('data-toggle-arcade-options-panel')) {
    audio.playClick();
    const drawer = document.getElementById('arcade-options-drawer');
    if (drawer) drawer.style.display = drawer.style.display === 'none' ? 'block' : 'none';
    return;
  }

  const partyInvSpec = target.getAttribute('data-party-invite');
  if (partyInvSpec) {
    audio.playClick();
    const [toId, kind = 'invite', ...nameParts] = partyInvSpec.split(':');
    const toName = nameParts.join(':') || 'Player';
    inviteOnlinePlayerToParty(toId, toName, kind).then((res) => {
      if (res?.error) {
        toast(`⚠️ ${res.error}`);
      } else if (res?.alreadyInParty) {
        toast(`✅ You're already in the same party with ${toName}!`);
      } else {
        toast(kind === 'join_request' ? `🤝 Sent join request to ${toName} — waiting for them to accept!` : `📨 Sent Party Invite to ${toName} — waiting for them to accept!`);
      }
      if (document.querySelector('[data-arcade-hub-modal="1"]')) {
        openModal(renderStoryArcadeHubModal(state, getActiveAiCompanion(), ui.arcadeStakes || 'romance', ui.arcadeDeviceFilter || 'auto', ui.arcadeCategory || 'all'));
      }
    });
    return;
  }

  const partyRespSpec = target.getAttribute('data-party-respond');
  if (partyRespSpec) {
    audio.playClick();
    const [invId, decision] = partyRespSpec.split(':');
    respondToPartyInvite(invId, decision).then((res) => {
      if (res?.error) {
        toast(`⚠️ ${res.error}`);
      } else if (decision === 'accept' && res?.party) {
        audio.playSuccess();
        toast(`🎉 Party Connected (${res.party.formatLabel} · ${res.party.totalPlayers} players) — all games will now be played together!`);
      } else {
        toast('🌙 Declined party invite.');
      }
      if (document.querySelector('[data-arcade-hub-modal="1"]')) {
        openModal(renderStoryArcadeHubModal(state, getActiveAiCompanion(), ui.arcadeStakes || 'romance', ui.arcadeDeviceFilter || 'auto', ui.arcadeCategory || 'all'));
      }
    });
    return;
  }

  const partyLocalSpec = target.getAttribute('data-party-set-local');
  if (partyLocalSpec) {
    audio.playClick();
    const n = setLocalDevicePlayers(Number(partyLocalSpec));
    toast(n === 2 ? '🎮 This device set to 2P Couch Co-Op (max 2 per device)!' : '🖥️ This device set to 1P (Solo / 1 per device)!');
    if (document.querySelector('[data-arcade-hub-modal="1"]')) {
      openModal(renderStoryArcadeHubModal(state, getActiveAiCompanion(), ui.arcadeStakes || 'romance', ui.arcadeDeviceFilter || 'auto', ui.arcadeCategory || 'all'));
    }
    return;
  }

  if (target.hasAttribute('data-party-leave')) {
    audio.playClick();
    leaveCurrentParty().then(() => {
      toast('🤖 Left Online Party — back to Solo + AI mode!');
      if (document.querySelector('[data-arcade-hub-modal="1"]')) {
        openModal(renderStoryArcadeHubModal(state, getActiveAiCompanion(), ui.arcadeStakes || 'romance', ui.arcadeDeviceFilter || 'auto', ui.arcadeCategory || 'all'));
      }
    });
    return;
  }

  const playArcadeSpec = target.getAttribute('data-play-arcade');
  if (playArcadeSpec) {
    voice.stop();
    audio.playClick();
    const [arcKind, rawCid] = playArcadeSpec.split(':');
    recordArcadePlayForInput(arcKind);
    const partyCtxInit = getActivePartyContext(state);
    const soloCalPreview = getMinigameCalibrationForPlayer(state, arcKind);
    const willOpenMatchmaker = new Set([
      'arcade_dust2', 'arcade_zerg_2v2', 'arcade_wordle', 'arcade_hearthstone_2v2', 'arcade_magic_2v2',
      'arcade_fifa_3d', 'arcade_gt_3d', 'arcade_f1_3d', 'arcade_nba_hangtime_2v2', 'arcade_rocket_league_3d', 'arcade_trackmania_3d',
      'arcade_bug_bomber', 'arcade_mvc2', 'arcade_contra', 'arcade_baby_puzzle', 'arcade_moba',
      'arcade_paperio', 'arcade_tetris', 'arcade_jewels', 'arcade_tennis', 'fetzer_kart',
      'arcade_brick_breaker', 'arcade_element_td', 'arcade_legion_td', 'arcade_clash_royale',
      'arcade_chess_2v2', 'arcade_sudoku_2v2', 'arcade_chore_2v2',
      'fetzer_hangtime', 'fetzer_vampire', 'fetzer_ambush', 'fetzer_memes', 'fetzer_skate'
    ]).has(arcKind) && target.getAttribute('data-skip-mm') !== '1';
    if (partyCtxInit.isAiAllyMode && isRandomAiAllyMode() && !willOpenMatchmaker) {
      rollRandomAiAllyForGame({ gameId: arcKind, playerMmr: soloCalPreview?.mmr || 1000 });
    }
    const comp = getActiveAiCompanion(rawCid || ui.arcadePartnerId || 'graxdre', { gameId: arcKind });
    const charId = comp?.id || rawCid || ui.arcadePartnerId || 'graxdre';
    const charDef = comp || getCharDef(charId) || CHARACTERS[0];
    const forceLive = target.getAttribute('data-force-live-mg') === '1';
    const isRequeue = target.getAttribute('data-requeue') === '1';
    const fromPartySync = target.getAttribute('data-party-synced') === '1';
    const partyCtx = getActivePartyContext(state);
    if (partyCtx.inOnlineParty && !fromPartySync) {
      const gMeta = getStoryArcadeById(arcKind);
      syncPartyGameLaunch({ gameId: arcKind, gameTitle: gMeta?.name || arcKind, charId }).catch(() => {});
    }

    if (shouldAutoSimForActivePlayer(state) && !forceLive) {
      runMinigameSim(arcKind, charId);
      return;
    }

    const root = document.getElementById('modal-root');
    root.classList.remove('hidden');
    activeMgContext = { kind: arcKind, charId };

    const activeTrialId = getActiveTrialMode(state);
    const trialCfg = getTrialConfig(activeTrialId);
    const baseDiff = getDifficultyProfile(state, { coopTogether: Boolean(state.coop?.enabled), taskId: arcKind });
    const soloCal = getMinigameCalibrationForPlayer(state, arcKind);
    const pubRank = getPlayerPublicRankSummary(worldPresence.snapshot?.leaderboards, worldPresence.playerId, arcKind);
    const skillCal = {
      ...soloCal,
      publicRankLabel: pubRank ? `🏆 #${pubRank.rank}/${pubRank.total}` : '',
      speedMult: Number(((soloCal.speedMult || 1) * trialCfg.speedMult).toFixed(2)),
      winMult: Number(((soloCal.winMult || 1) * trialCfg.winMult).toFixed(2))
    };

    const onlineCoopCtx = getOnlineCoopContext(state, getMyWorldName());
    let lockedMmrDeviceKey = getActiveMmrDeviceKey();
    const opts = {
      charDef,
      stakesMode: ui.arcadeStakes || 'romance',
      coop: onlineCoopCtx.coop,
      partyCtx,
      requeue: isRequeue,
      skipLobby: isRequeue,
      p1Name: onlineCoopCtx.p1Name,
      p2Name: onlineCoopCtx.p2Name,
      trialMode: activeTrialId,
      difficulty: baseDiff,
      skillCalibration: skillCal,
      mmrDeviceKey: lockedMmrDeviceKey,
      getComboMmr: (comboKey, comboLabel = null) =>
        getTaskMmrEntry(state, arcKind, null, lockedMmrDeviceKey, { comboKey, comboLabel }),
      getTopComboMmrs: (limit = 3) =>
        getTaskComboMmrList(state, arcKind, null, lockedMmrDeviceKey).slice(0, limit),
      getGlobalTopComboMmrs: (limit = 3) =>
        getGlobalTopComboMmrList(state, arcKind, worldPresence.snapshot?.leaderboards, { limit }),
      getTaskMmr: (tid) =>
        getTaskMmrEntry(state, tid || arcKind, 'p1', lockedMmrDeviceKey),
      onComplete: (res = {}) => {
        if (res.cancelled) {
          activeMgContext = null;
          closeModal();
          renderView();
          return;
        }
        const rawPct = Number(res.pct ?? res.score);
        const pct = Number.isFinite(rawPct)
          ? Math.max(0, Math.min(100, Math.round(rawPct)))
          : res.won === true
          ? 85
          : 35;
        const grade =
          res.grade && res.grade.rank
            ? res.grade
            : pct >= 90
            ? { rank: 'S', title: 'Starlight Perfection', cls: 'tag-gold' }
            : pct >= 72
            ? { rank: 'A', title: 'Showstopper Flow', cls: 'tag-emerald' }
            : pct >= 55
            ? { rank: 'B', title: 'Warm Momentum', cls: 'tag-violet' }
            : { rank: 'C', title: 'Rehearsal Spark', cls: 'tag-crimson' };
        const streak = Number(res.streak || 0);
        const coopBonus = res.coopBonus;
        const won = res.won;
        const outcomeSummary = res.outcomeSummary || res.summary || '';
        const mmrComboKey = res.mmrComboKey || res.comboKey || null;
        const mmrComboLabel = res.mmrComboLabel || res.comboLabel || '';
        const effectiveMmrTaskId = res.mmrTaskId || arcKind;
        const didWin = typeof won === 'boolean' ? won : pct >= 65;
        if (arcKind !== 'arcade_magic_2v2' && arcKind !== 'arcade_hearthstone_2v2' && !res.streakRecorded) {
          recordMatchStreakOutcome(effectiveMmrTaskId, didWin);
        }
        const matchOpponentMmr = Number(res.opponentMmr || opts.enemyMmr || 0) || null;
        activeMgContext = null;
        if (onlineCoopCtx.coop) {
          sendOnlineCoopPulse({
            playerName: onlineCoopCtx.p1Name,
            kind: 'finish',
            points: Math.round(pct * 0.4),
            label: `🏆 ${onlineCoopCtx.p1Name} finished Team Co-Op (${pct}%)!`
          });
        }
        const rewardResult = applyMinigameReward(state, {
          kind: effectiveMmrTaskId,
          pct,
          won: didWin,
          charId,
          coopBonus: Boolean(coopBonus || onlineCoopCtx.coop),
          stakesMode: ui.arcadeStakes || 'romance',
          streak,
          gradeRank: grade.rank,
          trialMode: activeTrialId,
          comboKey: mmrComboKey,
          comboLabel: mmrComboLabel,
          opponentMmr: matchOpponentMmr,
          deviceKey: lockedMmrDeviceKey,
          margin: typeof res.margin === 'number' ? res.margin : null,
          playerScore: typeof res.playerScore === 'number' ? res.playerScore : null,
          opponentScore: typeof res.opponentScore === 'number' ? res.opponentScore : null,
          outcomeSummary
        });
        const mmrChip = rewardResult?.mmrUpdate
          ? `🏅 ${rewardResult.mmrUpdate.deviceIcon || '🖥️'} ${rewardResult.mmrUpdate.deviceLabel || 'PC'} · ${rewardResult.mmrUpdate.taskShort}${rewardResult.mmrUpdate.comboLabel ? ` (${rewardResult.mmrUpdate.comboLabel})` : ''} ${rewardResult.mmrUpdate.delta >= 0 ? '+' : ''}${rewardResult.mmrUpdate.delta} MMR → ${rewardResult.mmrUpdate.newMmr}${rewardResult.mmrUpdate.marginLabel ? ` · ${rewardResult.mmrUpdate.marginLabel}` : ''}`
          : null;
        try {
          if (didWin) {
            audio.playArcadeFoley('victory_fanfare');
            celebrateTask({
              badge: `🏆 VICTORY!! · ${grade.rank}-RANK (${pct}%)`,
              title: `${arcKind.replace(/^(arcade_|fetzer_)/, '').replace(/_/g, ' ').toUpperCase()} — YOU WON!`,
              chips: [...(mmrChip ? [mmrChip] : []), ...(rewardResult?.rewards || []).slice(0, 2)],
              category: 'social',
              theme: 'gold',
              sound: 'trophy',
              rumble: 'trophy'
            });
            if (grade.rank === 'S') triggerBossCelebration(`🏆 VICTORY! S-RANK ${pct}%!`);
          } else {
            audio.playArcadeFoley('defeat_sting');
            screenAuraFlash('crimson');
            screenPunch();
            gamepad.rumble('big');
          }
        } catch (err) {
          console.warn('[ArcadeResult] celebration skipped safely:', err);
        }
        try { syncCoopPush(`Finished ${arcKind} (${didWin ? 'WON' : 'LOST'} · ${pct}%)`); } catch {}
        try { worldPresence.beat(); } catch {}
        const postRank = getPlayerPublicRankSummary(worldPresence.snapshot?.leaderboards, worldPresence.playerId, arcKind);
        // Fire AI Ally & Voiced Opponent Victory/Defeat speech IMMEDIATELY BEFORE openModal()
        // so audio starts at 0ms (before Victory Video/DOM mount) and matches the displayed quote!
        const outcomeMode = didWin ? 'victory' : 'defeat';
        try {
          if (!hasRecentlyVoicedOutcome(outcomeMode, 12000)) {
            if (partyCtx.isAiAllyMode) {
              if (didWin) announceAiVictorySuperFlirt({ gameTitle: arcKind });
              else announceAiDefeatReaction({ gameTitle: arcKind });
            }
            if (!res.alreadyVoicedOutcome) {
              announceOpponentReaction({
                event: didWin ? 'player_won' : 'player_lost',
                gameId: arcKind,
                excludeCharId: charId,
                force: true
              });
            }
          }
        } catch (err) {
          console.warn('[ArcadeResult] outcome voice reaction skipped safely:', err);
        }
        openModal(
          renderMinigameResultModal({
            kind: arcKind,
            charId,
            pct,
            grade,
            rewardResult,
            simulated: false,
            won: didWin,
            outcomeSummary,
            publicRank: postRank
          }),
          { preserveVoice: true }
        );
        renderView();
        pulseHudMetric('#hud-pill-cash');
      }
    };

    const launchArenaNow = (resolvedMatch = null) => {
      cleanupAllModalRuntimes({ preserveVoice: true });
      stageCanvas.setPaused(true);
      if (resolvedMatch) {
        setActiveArenaMatch(resolvedMatch);
        lockedMmrDeviceKey = getActiveMmrDeviceKey();
        opts.mmrDeviceKey = lockedMmrDeviceKey;
        opts.arenaMatch = resolvedMatch;
        if (resolvedMatch.allyCompanion) {
          opts.charDef = resolvedMatch.allyCompanion;
        }
        if (resolvedMatch.seats?.blue2?.name) opts.p2Name = resolvedMatch.seats.blue2.name;
        else if (resolvedMatch.allyCompanion?.name) opts.p2Name = resolvedMatch.allyCompanion.name;
        // Refresh skill calibration after active match is locked so 1-Controller vs 2-Controller MMR is exact!
        const liveSoloCal = getMinigameCalibrationForPlayer(state, arcKind);
        opts.difficulty = getDifficultyProfile(state, { coopTogether: Boolean(state.coop?.enabled), taskId: arcKind });
        opts.skillCalibration = {
          ...liveSoloCal,
          publicRankLabel: pubRank ? `🏆 #${pubRank.rank}/${pubRank.total}` : '',
          speedMult: Number(((liveSoloCal.speedMult || 1) * trialCfg.speedMult).toFixed(2)),
          winMult: Number(((liveSoloCal.winMult || 1) * trialCfg.winMult).toFixed(2))
        };
        opts.arenaMatch.mmr = liveSoloCal.mmr;
      }
      // Roll or reuse Dynamic Streak-Aware Opponent MMR + Random Ally MMR so every arcade game shows Team MMR & WR vs Opponent MMR & WR!
      const livePlayerMmr = Math.round(Number(opts.skillCalibration?.mmr || resolvedMatch?.mmr || 1000));
      const rolledAllyNow = partyCtx.isAiAllyMode && isRandomAiAllyMode() ? (resolvedMatch?.rolledAlly || getRolledRandomAiAlly()) : null;
      if (rolledAllyNow?.companion && !resolvedMatch?.allyCompanion) {
        opts.charDef = rolledAllyNow.companion;
        if (!onlineCoopCtx.coop) opts.p2Name = rolledAllyNow.companion.name;
      }
      const taskRec = getTaskMmrEntry(state, arcKind, 'p1', lockedMmrDeviceKey);
      const activeMatchup =
        resolvedMatch?.matchup && Math.abs((resolvedMatch.matchup.playerMmr || resolvedMatch.matchup.teamMmr || 0) - livePlayerMmr) <= 15 && resolvedMatch.matchup.enemyWinRate !== undefined
          ? resolvedMatch.matchup
          : rollDynamicOpponentMmr({
              teamMmr: livePlayerMmr,
              allyMmr: rolledAllyNow?.allyMmr || null,
              allyName: rolledAllyNow?.companion?.name || '',
              allyFlag: rolledAllyNow?.companion?.flag || '',
              allyMmrDelta: rolledAllyNow?.allyMmrDelta ?? null,
              allyWinRate: rolledAllyNow?.allyWinRate ?? null,
              allyMatches: rolledAllyNow?.allyMatches ?? null,
              gameId: arcKind,
              winStreak: state?.difficulty?.winStreak || 0,
              lossStreak: state?.difficulty?.lossStreak || 0,
              teamWins: taskRec?.wins || 0,
              teamMatches: taskRec?.matches || 0
            });
      opts.teamMmr = activeMatchup.teamMmr;
      opts.enemyMmr = activeMatchup.enemyMmr;
      opts.mmrMatchup = activeMatchup;
      if (opts.skillCalibration) {
        opts.skillCalibration.teamMmr = activeMatchup.teamMmr;
        opts.skillCalibration.enemyMmr = activeMatchup.enemyMmr;
      }
      if (opts.arenaMatch) {
        opts.arenaMatch.teamMmr = activeMatchup.teamMmr;
        opts.arenaMatch.enemyMmr = activeMatchup.enemyMmr;
        opts.arenaMatch.matchup = activeMatchup;
      }
      setActiveMatchMmrBanner(activeMatchup);
      // With 2 Controllers connected (or 2 Xbox Pads mode selected), ALWAYS show Freder Seric playing with GraxDRE!
      const twoPadsLive = (gamepad?.getCount ? gamepad.getCount() : 0) >= 2 || resolvedMatch?.mode === 'xbox_2pad';
      if (twoPadsLive) {
        opts.coop = true;
        opts.p1Name = 'Freder Seric';
        opts.p2Name = 'GraxDRE';
      }
      // Guarantee distinct P1 vs P2 display names across every arcade game (prevents duplicate reticles/banners!)
      if (opts.p1Name && opts.p2Name && String(opts.p1Name).trim().toLowerCase() === String(opts.p2Name).trim().toLowerCase()) {
        const sP1 = String(state?.coop?.players?.p1?.name || state?.playerName || '').trim();
        const sP2 = String(state?.coop?.players?.p2?.name || '').trim();
        if (sP1 && sP1.toLowerCase() !== String(opts.p2Name).trim().toLowerCase()) opts.p1Name = sP1;
        else if (sP2 && sP2.toLowerCase() !== String(opts.p1Name).trim().toLowerCase()) opts.p2Name = sP2;
        else opts.p2Name = `${opts.p2Name} (P2)`;
      }
      try {
        if (arcKind === 'arcade_tetris') mountCoopTetrisMinigame(root, opts);
        else if (arcKind === 'arcade_wordle') mountWordle2v2Game(root, opts);
        else if (arcKind === 'arcade_boggle_2v2') mountBoggle2v2Game(root, opts);
        else if (arcKind === 'arcade_dust2') mountDust2Arena3d(root, opts);
        else if (arcKind === 'arcade_zerg_2v2') mountZergSwarmRts(root, opts);
        else if (arcKind === 'arcade_mario_maker') mountMarioMakerCoop(root, opts);
        else if (arcKind === 'arcade_ilonggo_lingo') mountIlonggoLingo(root, opts);
        else if (arcKind === 'arcade_hearthstone_2v2') mountHearthstone2v2Game(root, opts);
        else if (arcKind === 'arcade_magic_2v2') mountMagic2v2Game(root, opts);
        else if (arcKind === 'arcade_fifa_3d') mountFifa3dGame(root, opts);
        else if (arcKind === 'arcade_wow_3d') mountWowDungeons3d(root, { ...opts, state });
        else if (arcKind === 'arcade_gt_3d') mountGranTurismo3dGame(root, opts);
        else if (arcKind === 'arcade_f1_3d') mountFormula13dGame(root, opts);
        else if (arcKind === 'arcade_rocket_league_3d') mountRocketLeague3dGame(root, opts);
        else if (arcKind === 'arcade_nba_hangtime_2v2') mountNbaHangtime3dGame(root, { ...opts, state });
        else if (arcKind === 'arcade_trackmania_3d') mountTrackmania3dGame(root, opts);
        else if (arcKind === 'arcade_tennis') mountCoopTennisMinigame(root, opts);
        else if (arcKind === 'arcade_vase_smasher') mountVaseSmasherGame(root, opts);
        else if (arcKind === 'arcade_jumprun') mountCoopJumpRunGame(root, opts);
        else if (arcKind === 'arcade_merienda_kitchen') mountMeriendaKitchenGame(root, opts);
        else if (arcKind === 'arcade_heartbeat_harmony') mountHeartbeatHarmonyGame(root, opts);
        else if (arcKind === 'arcade_bug_bomber') mountBugBomber2v2(root, opts);
        else if (arcKind === 'arcade_mvc2') mountMvc2Arena2v2(root, opts);
        else if (arcKind === 'arcade_contra') mountContra2v2(root, opts);
        else if (arcKind === 'arcade_baby_puzzle') mountBabyPuzzleFighter2v2(root, opts);
        else if (arcKind === 'arcade_pacman_256') mountPacman256Game(root, opts);
        else if (arcKind === 'arcade_moba') mountVelvetMoba2v2(root, opts);
        else if (arcKind === 'arcade_paperio') mountPaperIo2v2(root, opts);
        else if (arcKind === 'arcade_brick_breaker') mountBrickBreaker2p(root, opts);
        else if (arcKind === 'arcade_element_td') mountElementTd2v2(root, opts);
        else if (arcKind === 'arcade_legion_td') mountLegionTd2v2(root, opts);
        else if (arcKind === 'arcade_clash_royale') mountClashRoyale2v2(root, opts);
        else if (arcKind === 'arcade_chess_2v2') mountChess2v2(root, opts);
        else if (arcKind === 'arcade_sudoku_2v2') mountSudoku2v2(root, opts);
        else if (arcKind === 'arcade_chore_2v2') mountChoreRush2v2(root, opts);
        else if (arcKind === 'arcade_soulcalibur_3d') mountSoulCalibur3dGame(root, opts);
        else if (arcKind === 'arcade_casting_studio_3d') mountCastingStudio3dGame(root, opts);
        else if (arcKind === 'arcade_petty_ungodliness') mountPettyUngodlinessGame(root, opts);
        else if (arcKind === 'arcade_creature_crush') mountCreatureCrushDcg(root, opts);
        else if (arcKind === 'fetzer_kart') mountFetzerKart2v2(root, opts);
        else if (arcKind === 'fetzer_vampire') mountVampireVelvet2v2(root, opts);
        else if (arcKind === 'fetzer_ambush') mountInfantryAmbush(root, opts);
        else if (arcKind === 'fetzer_memes') mountAvoidingMemes(root, opts);
        else if (arcKind === 'fetzer_hangtime') mountCrazyHangtime2v2(root, opts);
        else if (arcKind === 'fetzer_skate') mountFetzerSkatepark(root, opts);
        else if (arcKind === 'fetzer_olymp_cards') mountOlympCardsGame(root, opts);
        else if (arcKind === 'fetzer_tictacno') mountTicTacNoGame(root, opts);
        else if (arcKind === 'fetzer_chess_br') mountChessBrGame(root, opts);
        else if (arcKind === 'fetzer_hashtag') mountHashtagQuizGame(root, opts);
        else if (arcKind === 'fetzer_rhyme') mountRhymeRoyaleGame(root, opts);
        else if (arcKind === 'fetzer_story_tts') mountStoryTtsGame(root, opts);
        else if (arcKind === 'fetzer_journal') mountCoupleJournalGame(root, opts);
        else if (arcKind === 'fetzer_mixed_dating') mountMixedDatingGame(root, opts);
        else if (arcKind === 'fetzer_cards_party') mountFetzerPartySuite(root, opts);
        else if (arcKind === 'fetzer_family_home') mountFamilyHomePhotoSim(root, opts);
        else mountCoopBejeweledMinigame(root, opts);
      } catch (err) {
        console.error('[ArcadeLaunch] mount error recovered safely:', arcKind, err);
        toast(`⚠️ Recovered from a launch hiccup in ${arcKind} — returning cleanly to Arcade!`);
        cleanupAllModalRuntimes({ preserveVoice: true });
        openModal(renderStoryArcadeHubModal(state, charDef, ui.arcadeStakes, ui.arcadeDeviceFilter, ui.arcadeCategoryFilter), { preserveVoice: true });
        return;
      }

      // Universal Live AI Ally Flirting & Voiced Opponent Reaction Bridge for ALL other games!
      // (Automatically steps aside if the mounted game started its own dedicated createAllyHypeSession!)
      const LOBBY_SELF_FLIRT_GAMES = new Set(['arcade_magic_2v2', 'arcade_hearthstone_2v2', 'arcade_moba', 'arcade_mvc2', 'arcade_fifa_3d', 'arcade_gt_3d', 'arcade_f1_3d', 'arcade_nba_hangtime_2v2', 'arcade_rocket_league_3d', 'arcade_trackmania_3d', 'arcade_wow_3d', 'arcade_soulcalibur_3d', 'arcade_casting_studio_3d', 'arcade_petty_ungodliness', 'arcade_creature_crush']);
      const COOP_ONLY_NO_OPP_GAMES = new Set([
        'arcade_casting_studio_3d',
        'arcade_ilonggo_lingo',
        'arcade_pacman_256',
        'arcade_mario_maker',
        'arcade_vase_smasher',
        'arcade_jumprun',
        'arcade_merienda_kitchen',
        'arcade_heartbeat_harmony',
        'fetzer_journal',
        'fetzer_story_tts',
        'fetzer_family_home',
        'fetzer_mixed_dating'
      ]);
      if (!LOBBY_SELF_FLIRT_GAMES.has(arcKind) && arcKind !== 'arcade_ilonggo_lingo') {
        try {
          const gMetaStart = getStoryArcadeById(arcKind);
          startUniversalGameHypeSession({
            gameId: arcKind,
            gameTitle: gMetaStart?.name || arcKind,
            charId,
            isAiAlly: partyCtx.isAiAllyMode,
            hasOpponents: !COOP_ONLY_NO_OPP_GAMES.has(arcKind),
            announceStart: true
          });
        } catch (err) {
          console.warn('[ArcadeLaunch] hype session skipped safely:', err);
        }
      }
    };

    // 2v2 Competitive/Co-Op Arenas run through the 5-Second Online/2-Phone/Xbox Matchmaker
    // (auto-fills GraxDRE Smart AI Partner & MMR Evil Rivals at 0.0s, or instant Start Now!)
    const MATCHMAKED_2V2_GAMES = new Set([
      'arcade_dust2',
      'arcade_zerg_2v2',
      'arcade_wordle',
      'arcade_boggle_2v2',
      'arcade_hearthstone_2v2',
      'arcade_magic_2v2',
      'arcade_fifa_3d',
      'arcade_gt_3d',
      'arcade_f1_3d',
      'arcade_rocket_league_3d',
      'arcade_nba_hangtime_2v2',
      'arcade_trackmania_3d',
      'arcade_bug_bomber',
      'arcade_mvc2',
      'arcade_contra',
      'arcade_baby_puzzle',
      'arcade_moba',
      'arcade_paperio',
      'arcade_brick_breaker',
      'arcade_element_td',
      'arcade_legion_td',
      'arcade_clash_royale',
      'arcade_chess_2v2',
      'arcade_sudoku_2v2',
      'arcade_chore_2v2',
      'arcade_tetris',
      'arcade_jewels',
      'arcade_tennis',
      'fetzer_kart',
      'fetzer_hangtime',
      'fetzer_vampire',
      'fetzer_ambush',
      'fetzer_memes',
      'fetzer_skate'
    ]);
    const skipMm = target.getAttribute('data-skip-mm') === '1';
    if (skipMm && partyCtx.isAiAllyMode) {
      const gMetaNext = getStoryArcadeById(arcKind);
      announceAiSearchingFlirt({ gameTitle: gMetaNext?.name || arcKind });
    }
    if (MATCHMAKED_2V2_GAMES.has(arcKind) && !skipMm) {
      cleanupArcadeMinigame();
      open2v2MatchmakingLobby(root, {
        state,
        gameId: arcKind,
        gameTitle:
          arcKind === 'arcade_moba'
            ? (getDeviceProfile({ gamepadCount: gamepad.getCount(), tvMode: getDeviceTvMode() }).id === 'phone'
                ? 'MOBILE VELVET LEGENDS'
                : 'VELVET LEGENDS')
            : arcKind === 'arcade_dust2'
            ? 'CS 1.6 DE_DUST2 2V2 3D'
            : arcKind === 'arcade_zerg_2v2'
            ? 'STARCRAFT 2 × WARCRAFT 3 · 2V2 RTS'
            : arcKind.replace(/^(arcade_|fetzer_)/, '').replace(/_/g, ' ').toUpperCase(),
        charDef,
        p1Name: opts.p1Name,
        p2Name: opts.p2Name && opts.p2Name !== opts.p1Name ? opts.p2Name : (state?.coop?.players?.p2?.name || 'GraxDRE'),
        mmr: skillCal?.mmr || 1000,
        onLaunchMatch: (resolvedMatch) => launchArenaNow(resolvedMatch)
      });
      return;
    }

    launchArenaNow(null);
    return;
  }

  // Phone 2 (/p2) 1-Tap Search & Join Partner's Live 2v2 Match!
  if (target.hasAttribute('data-find-open-2v2-pad')) {
    audio.playClick();
    const pName = state?.coop?.players?.p2?.name || 'GraxDRE';
    fetchOpen2v2Matches(worldPresence.playerId)
      .then((list) => {
        const m = Array.isArray(list) ? list[0] : null;
        if (!m?.matchId) {
          toast('No open 2v2 match yet — tap Play on Xbox or Phone 1 first, then tap here (or the auto-banner)!');
          return;
        }
        return fetch(`${offlineSync.getServerBase()}/api/matchmaking/join`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            matchId: m.matchId,
            playerId: worldPresence.playerId,
            playerName: pName,
            personaId: 'graxdre',
            mode: 'two_phones',
            wantRole: 'ally'
          })
        })
          .then((r) => r.json())
          .then((d) => {
            if (d.ok && d.match) {
              audio.playSuccess();
              const root = document.getElementById('modal-root');
              root.classList.remove('hidden');
              mountRemotePhoneP2Pad(root, { match: d.match, playerName: pName });
            } else {
              toast('Could not join that 2v2 match — start a new one together!');
            }
          });
      })
      .catch(() => toast('Could not reach the 2v2 server right now.'));
    return;
  }

  // Phone 2 (/p2) 1-Tap Join Partner's Live 2v2 Match as Remote Controller Pad!
  const join2v2PadId = target.getAttribute('data-join-2v2-pad');
  if (join2v2PadId) {
    audio.playSuccess();
    const pName = state?.coop?.players?.p2?.name || 'GraxDRE';
    fetch(`${offlineSync.getServerBase()}/api/matchmaking/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        matchId: join2v2PadId,
        playerId: worldPresence.playerId,
        playerName: pName,
        personaId: 'graxdre',
        mode: 'two_phones',
        wantRole: 'ally'
      })
    })
      .then((r) => r.json())
      .then((d) => {
        if (d.ok && d.match) {
          const root = document.getElementById('modal-root');
          root.classList.remove('hidden');
          mountRemotePhoneP2Pad(root, { match: d.match, playerName: pName });
        } else {
          toast('That 2v2 match already wrapped — start a fresh one together!');
        }
      })
      .catch(() => toast('Could not reach 2v2 match server right now.'));
    return;
  }

  // Story Arcade Hub: Minigame Comfort & Assist Quick-Toggles
  const hubMgSpeed = target.getAttribute('data-hub-mg-speed');
  if (hubMgSpeed) {
    audio.playClick();
    updateMinigameAssists({ speedPreset: hubMgSpeed });
    autoPushBucketIfAllowed(state, 'minigame_assists', { playerKey: getActivePlayerKey(state) });
    const cDef = CHARACTERS.find((c) => c.id === (ui.arcadePartnerId || 'elena')) || CHARACTERS[0];
    openModal(renderStoryArcadeHubModal(state, cDef, ui.arcadeStakes || 'romance'));
    return;
  }

  const hubMgToggle = target.getAttribute('data-hub-mg-toggle');
  if (hubMgToggle) {
    audio.playClick();
    const cur = getMinigameAssists();
    updateMinigameAssists({ [hubMgToggle]: !cur[hubMgToggle] });
    autoPushBucketIfAllowed(state, 'minigame_assists', { playerKey: getActivePlayerKey(state) });
    const cDef = CHARACTERS.find((c) => c.id === (ui.arcadePartnerId || 'elena')) || CHARACTERS[0];
    openModal(renderStoryArcadeHubModal(state, cDef, ui.arcadeStakes || 'romance'));
    return;
  }

  // =========================================================================
  // 🃏 VELVET SPIRE (SLAY THE SPIRE 2 CO-OP · 29 KAWAII HEROES · XBOX/PC/PHONE!)
  // =========================================================================
  const openSpireWithControls = (opts = {}) => {
    hideSpireStatusTooltip();
    const html = renderSpireModal(state, {
      lobbyTab: ui.spireLobbyTab || 'party',
      pickingSeat: ui.spirePickingSeat || 0,
      leaderboards: worldPresence.snapshot?.leaderboards || null,
      ...opts
    });
    const modalRoot = document.getElementById('modal-root');
    const existingCard =
      modalRoot && !modalRoot.classList.contains('hidden')
        ? modalRoot.querySelector('.modal-card')
        : null;
    const isAlreadySpireOpen = Boolean(
      existingCard &&
        (existingCard.hasAttribute('data-sts2-active-run') || existingCard.classList.contains('sts2-lobby-modal'))
    );

    if (isAlreadySpireOpen && existingCard) {
      // Smooth IN-PLACE DOM patch: ZERO modal teardown, ZERO opacity-0 black screen flash!
      const prevRootScroll = modalRoot.scrollTop;
      const prevCardScroll = existingCard.scrollTop;
      unbindSpireQol();
      const tpl = document.createElement('template');
      tpl.innerHTML = html.trim();
      const nextCard = tpl.content.querySelector('.modal-card');
      if (nextCard) {
        // Sync attributes cleanly while keeping .no-modal-in so no modalIn blackout replays
        Array.from(existingCard.attributes).forEach((attr) => {
          if (attr.name !== 'class' && attr.name !== 'style' && !nextCard.hasAttribute(attr.name)) {
            existingCard.removeAttribute(attr.name);
          }
        });
        Array.from(nextCard.attributes).forEach((attr) => {
          if (attr.name !== 'class') existingCard.setAttribute(attr.name, attr.value);
        });
        existingCard.className = `${nextCard.className} no-modal-in`;
        existingCard.innerHTML = nextCard.innerHTML;
        if (!existingCard.querySelector('.petite-modal-close-bar')) {
          const thumbBar = document.createElement('div');
          thumbBar.className = 'petite-modal-close-bar';
          thumbBar.innerHTML = `
            <button class="btn btn-ghost btn-sm" data-open-sanctuary>🌸 Sanctuary</button>
            <button class="btn btn-ghost btn-sm" data-toggle-fullscreen>⛶ Full</button>
            <button class="btn btn-gold btn-sm" data-close-modal style="min-width:118px;">✕ Close</button>
          `;
          existingCard.appendChild(thumbBar);
        }
        const vcvCard = existingCard.querySelector('#victory-celebration-video-card');
        if (vcvCard) {
          mountVictoryCelebrationVideo(modalRoot, {
            state,
            charId: vcvCard.getAttribute('data-vcv-char') || null,
            gameTitle: vcvCard.getAttribute('data-vcv-game') || 'Velvet Spire'
          });
        }
        modalRoot.scrollTop = prevRootScroll;
        existingCard.scrollTop = prevCardScroll;
      } else {
        openModal(html, { preserveVoice: true, skipAnimation: true });
      }
    } else {
      unbindSpireQol();
      openModal(html, { preserveVoice: true });
    }

    if (modalRoot && (modalRoot.querySelector('[data-sts2-active-run]') || modalRoot.querySelector('.sts2-lobby-modal'))) {
      bindSpireStatusTooltips(modalRoot);
      const hasRun = Boolean(state.spireRun);
      spireQolUnbind = bindMgQolToolbar(modalRoot, {
        gameId: 'velvet_spire',
        gameTitle: hasRun
          ? `🃏 Velvet Spire · Floor ${state.spireRun.floor}/${state.spireRun.maxFloors}`
          : '🃏 Velvet Spire · Hero Select',
        restartLabel: '🔄 Restart Run (Pick New Heroes)',
        onRestart: () => {
          restartSpireToLobby(state);
          syncCoopPush('Restarted Velvet Spire Run');
          renderHud();
          toast('🔄 Fresh Spire Run ready — pick your heroes!');
          openSpireWithControls({ lobbyTab: 'party', pickingSeat: 0 });
        }
      });
    }
    if (state.spireRun?.status === 'combat') {
      applyGameOrientation('landscape');
      bindSpireCombatControls();
      clearSpireAutoEndTimer();
      const gpCount = gamepad.getCount ? gamepad.getCount() : 0;
      const devId = document.body.classList.contains('device-xbox') ? 'xbox' : 'pc';
      const isXboxSolo = (devId === 'xbox' || gpCount > 0) && gpCount < 2;
      if (!hasAnyPlayableSpireCard(state.spireRun, { isXboxSolo })) {
        spireAutoEndTimer = setTimeout(() => {
          spireAutoEndTimer = null;
          const mRoot = document.getElementById('modal-root');
          if (!mRoot || mRoot.classList.contains('hidden')) return;
          if (!mRoot.querySelector('[data-sts2-active-run]') || mRoot.querySelector('[data-open="1"]')) return;
          if (state.spireRun?.status !== 'combat') return;
          const curGp = gamepad.getCount ? gamepad.getCount() : 0;
          const curXboxSolo = (document.body.classList.contains('device-xbox') || curGp > 0) && curGp < 2;
          if (hasAnyPlayableSpireCard(state.spireRun, { isXboxSolo: curXboxSolo })) return;
          const res = endSpireTurn(state, { forceBoth: true });
          if (res.defeat) {
            audio.playSpireFoley('defeat');
            screenPunch();
            worldPresence.beat();
            toast('💀 Permadeath: Your Spire squad fell — run ended!');
          } else if (res.victory) {
            audio.playSpireFoley('victory');
            screenAuraFlash('gold');
            worldPresence.beat();
          } else {
            audio.playSpireFoley('defense');
          }
          syncCoopPush('Auto-Ended Spire Turn');
          renderView();
          openSpireWithControls();
        }, 540);
      }
    } else {
      unbindSpireCombatControls();
      if (spireHypeSession && state.spireRun?.status !== 'reward' && state.spireRun?.status !== 'victory') {
        try { spireHypeSession.destroy(); } catch {}
        spireHypeSession = null;
      }
      // Auto-scroll parchment map cleanly to the active climbing floor & focus first reachable room!
      const mapScroll = modalRoot?.querySelector('[data-sts2-map-scroll]');
      const firstReach = modalRoot?.querySelector('.sts2-map-node.is-reachable');
      if (mapScroll && firstReach) {
        setTimeout(() => {
          firstReach.scrollIntoView({ behavior: 'smooth', block: 'center' });
          if (gamepad.getCount() > 0) gamepad.focusElement(firstReach);
        }, 35);
      }
    }
  };

  if (target.hasAttribute('data-open-spire-hub')) {
    voice.stop();
    if (target.getAttribute('data-party-synced') !== '1' && getActivePartyContext(state).inOnlineParty) {
      syncPartyGameLaunch({ gameId: 'velvet_spire', gameTitle: 'Velvet Spire 2', charId: getActiveAiCompanion().id }).catch(() => {});
    }
    audio.playSpireFoley('card');
    openSpireWithControls();
    if (!state.spireRun && getActivePartyContext(state).isAiAllyMode) {
      announceAiLobbyFlirt({ gameTitle: 'Velvet Spire' });
    }
    return;
  }

  const balanceLabGame = target.getAttribute('data-open-balance-lab');
  if (balanceLabGame) {
    audio.playClick();
    openBalanceLabOverlay({
      gameId: balanceLabGame,
      activeRunSnapshot: balanceLabGame === 'spire' ? (state.spireRun?.balanceSnapshot || null) : null
    });
    return;
  }

  const spireLobbyTab = target.getAttribute('data-spire-lobby-tab');
  if (spireLobbyTab) {
    audio.playClick();
    ui.spireLobbyTab = spireLobbyTab;
    openSpireWithControls({ lobbyTab: ui.spireLobbyTab });
    return;
  }

  const spireSelectSeat = target.getAttribute('data-spire-select-seat');
  if (spireSelectSeat !== null && spireSelectSeat !== undefined && !target.hasAttribute('data-spire-cycle-seat') && !target.hasAttribute('data-spire-pick-hero')) {
    audio.playClick();
    ui.spirePickingSeat = Number(spireSelectSeat) || 0;
    openSpireWithControls({ lobbyTab: 'party', pickingSeat: ui.spirePickingSeat });
    return;
  }

  const spireTopCombo = target.getAttribute('data-spire-top-combo');
  if (spireTopCombo) {
    const parts = spireTopCombo.split('+').map((s) => s.trim()).filter(Boolean);
    const pickedNames = [];
    parts.forEach((heroId, idx) => {
      if (idx < (state.spireMeta?.partyConfig?.length || 2)) {
        const cls = pickSpireHeroClass(state, idx, heroId);
        if (cls) pickedNames.push(`${cls.icon} ${cls.name}`);
      }
    });
    if (pickedNames.length) {
      syncCoopPush(`Equipped Top MMR Spire Combo ${pickedNames.join(' + ')}`);
      audio.playSpark();
      toast(`🏆 Equipped Top MMR Combo: ${pickedNames.join(' + ')}!`);
      openSpireWithControls({ lobbyTab: 'party', pickingSeat: 0 });
    }
    return;
  }

  const spirePickHero = target.getAttribute('data-spire-pick-hero');
  if (spirePickHero) {
    const seatIdx = Number(target.getAttribute('data-spire-seat')) || 0;
    const cls = pickSpireHeroClass(state, seatIdx, spirePickHero);
    syncCoopPush(`Picked Spire Hero ${cls.name}`);
    audio.playSpark();
    toast(`${cls.icon} Player ${seatIdx + 1} picked ${cls.name}!`);
    if (getActivePartyContext(state).isAiAllyMode) {
      announceAiHeroPickFlirt({ heroName: cls.name });
    }
    openSpireWithControls({ lobbyTab: 'party', pickingSeat: seatIdx });
    return;
  }

  const spireCycleSeat = target.getAttribute('data-spire-cycle-seat');
  if (spireCycleSeat !== null && spireCycleSeat !== undefined) {
    audio.playClick();
    const seat = cycleSpireSeatControlByIndex(state, Number(spireCycleSeat));
    syncCoopPush('Switched Spire Seat Control');
    if (seat) toast(`Seat ${Number(spireCycleSeat) + 1} switched to ${seat.control === 'p2' ? '💎 2P Human Co-Op' : seat.control === 'ai' ? '🤖 Smart Class AI' : '🎮 P1'}!`);
    openSpireWithControls({ lobbyTab: 'party', pickingSeat: Number(spireCycleSeat) });
    return;
  }

  const spirePotIdx = target.getAttribute('data-spire-use-potion');
  if (spirePotIdx !== null && spirePotIdx !== undefined) {
    const res = useSpirePotion(state, Number(spirePotIdx));
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      audio.playSpark();
      if (res.victory) {
        audio.playSpireFoley('victory');
        screenAuraFlash('gold');
      }
      renderHud();
      openSpireWithControls();
    }
    return;
  }

  const spireFillN = target.getAttribute('data-spire-fill-squad');
  if (spireFillN) {
    audio.playSpark();
    fillSquadPreset(state, Number(spireFillN));
    syncCoopPush(`Set Spire Squad ${spireFillN}P`);
    ui.spirePickingSeat = 0;
    toast(`👥 Spire Squad set to ${spireFillN}P!`);
    openSpireWithControls({ lobbyTab: 'party', pickingSeat: 0 });
    return;
  }

  const spireToggleMember = target.getAttribute('data-spire-toggle-member');
  if (spireToggleMember) {
    const res = togglePartyMember(state, spireToggleMember);
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      audio.playClick();
      syncCoopPush('Updated Spire Squad');
      openSpireWithControls({ lobbyTab: 'party' });
    }
    return;
  }

  const spireCycleCtrl = target.getAttribute('data-spire-cycle-control');
  if (spireCycleCtrl) {
    audio.playClick();
    const seat = cyclePartySeatControl(state, spireCycleCtrl);
    if (seat) toast(`Switched seat control to ${seat.control.toUpperCase()}!`);
    openSpireWithControls({ lobbyTab: 'party' });
    return;
  }

  const spirePresetPick = target.getAttribute('data-spire-preset');
  if (spirePresetPick) {
    audio.playSpireFoley('card');
    const p = setSpirePreset(state, spirePresetPick);
    toast(`🃏 Loaded Deck Preset: ${p.name}!`);
    openSpireWithControls({ lobbyTab: 'deck' });
    return;
  }

  const spireAddCard = target.getAttribute('data-spire-deck-add');
  if (spireAddCard) {
    const res = toggleDeckCard(state, spireAddCard, 'add');
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      audio.playSpireFoley('card');
      openSpireWithControls({ lobbyTab: 'deck' });
    }
    return;
  }

  const spireRemCard = target.getAttribute('data-spire-deck-remove');
  if (spireRemCard) {
    const res = toggleDeckCard(state, spireRemCard, 'remove');
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      audio.playClick();
      openSpireWithControls({ lobbyTab: 'deck' });
    }
    return;
  }

  if (target.hasAttribute('data-spire-start-run')) {
    audio.playSpireFoley('victory');
    startNewSpireRun(state);
    syncCoopPush('Started Fresh Velvet Spire Run');
    if (getMinigameAssists().autoFullscreen) enterFullscreen().catch(() => {});
    renderHud();
    openSpireWithControls();
    return;
  }

  if (target.hasAttribute('data-spire-abandon')) {
    audio.playSpireFoley('defeat');
    abandonSpireRun(state);
    syncCoopPush('Ended Velvet Spire Run');
    renderView();
    openSpireWithControls({ lobbyTab: ui.spireLobbyTab || 'party' });
    return;
  }

  if (target.hasAttribute('data-spire-requeue')) {
    audio.playSpireFoley('victory');
    const spParty = getActivePartyContext(state);
    if (spParty.isAiAllyMode && isRandomAiAllyMode()) {
      const spCal = getMinigameCalibrationForPlayer(state, 'velvet_spire');
      rollRandomAiAllyForGame({ gameId: 'velvet_spire', playerMmr: spCal?.mmr || 1000 });
      announceAiSearchingFlirt({ gameTitle: 'Velvet Spire' });
    }
    clearFinishedSpireRun(state);
    startNewSpireRun(state);
    syncCoopPush('Requeued Fresh Velvet Spire Run (Same Squad)');
    if (getMinigameAssists().autoFullscreen) enterFullscreen().catch(() => {});
    renderHud();
    openSpireWithControls();
    return;
  }

  if (target.hasAttribute('data-spire-new-lobby')) {
    audio.playClick();
    clearFinishedSpireRun(state);
    syncCoopPush('Returned to Spire Lobby');
    renderHud();
    openSpireWithControls({ lobbyTab: 'party', pickingSeat: 0 });
    return;
  }

  const spireNodeId = target.getAttribute('data-spire-enter-node');
  if (spireNodeId) {
    audio.playSpireFoley('card');
    enterSpireNode(state, spireNodeId);
    syncCoopPush(`Entered Spire Floor ${state.spireRun?.floor || 1}`);
    if (getMinigameAssists().autoFullscreen) enterFullscreen().catch(() => {});
    renderHud();
    openSpireWithControls();
    return;
  }

  const spireTargetIdx = target.getAttribute('data-spire-target');
  if (spireTargetIdx !== null && spireTargetIdx !== undefined) {
    audio.playClick();
    setSpireTarget(state, Number(spireTargetIdx));
    syncCoopPush('Switched Spire Target');
    openSpireWithControls();
    return;
  }

  const spirePlayUid = target.getAttribute('data-spire-play-card');
  if (spirePlayUid) {
    const handSeatAttr = target.getAttribute('data-spire-hand-seat');
    const padAttr = target.getAttribute('data-spire-from-pad');
    target.removeAttribute('data-spire-from-pad');
    const seatIdx = handSeatAttr !== null && handSeatAttr !== undefined ? Number(handSeatAttr) : null;
    // Enforce strict per-device seat ownership on 2-phone Wi-Fi Co-Op OR Xbox controllers!
    if (seatIdx !== null) {
      if (padAttr !== null && Number(padAttr) !== seatIdx) {
        audio.playWarning();
        toast(`🔒 Pad ${Number(padAttr) + 1} can only play Player ${Number(padAttr) + 1}'s hand!`);
        return;
      }
      if (coopSync.deviceRole === 'p1' && seatIdx !== 0) {
        audio.playWarning();
        toast("🔒 This device is locked to Player 1's hand!");
        return;
      }
      if (coopSync.deviceRole === 'p2' && seatIdx !== 1) {
        audio.playWarning();
        toast("🔒 This device is locked to Player 2's hand!");
        return;
      }
    }
    const prevSpireEnemies = (state.spireRun?.combat?.enemies || []).filter((e) => e.hp > 0).map((e) => ({ uid: e.uid || e.id || e.name, name: e.name, hp: e.hp }));
    const prevTotalEnemyHp = prevSpireEnemies.reduce((s, e) => s + (e.hp || 0), 0);
    const prevTeamBlock = state.spireRun?.combat?.teamBlock || 0;
    const prevIncomingDmg = (state.spireRun?.combat?.enemies || [])
      .filter((e) => e.hp > 0 && (e.intent?.type === 'attack' || e.intent?.type === 'multi_attack' || e.intent?.type === 'debuff_attack'))
      .reduce((s, e) => s + (e.intent?.val || 0) * (e.intent?.hits || 1), 0);
    const isSuggestingAiAllySeat = seatIdx === 1 && getActivePartyContext(state).isAiAllyMode;
    const clickedCardLabel = (target.querySelector('.sts2-card-title, .spire-card-name')?.textContent || '').trim() || 'that card';
    const res = playSpireCard(state, spirePlayUid, { seatIdx });
    if (res.error) {
      audio.playWarning();
      toast(res.error);
      if (isSuggestingAiAllySeat) {
        const sh = ensureSpireHypeSession(state.spireRun);
        sh.onCardSuggested({
          cardName: clickedCardLabel,
          cardIcon: '🃏',
          accepted: false,
          reason: /mana|energy/i.test(res.error) ? 'mana' : 'target'
        });
      }
      openSpireWithControls();
    } else if (res.victory) {
      const sh = ensureSpireHypeSession(state.spireRun);
      if (prevSpireEnemies.length > 0) {
        sh.onKill({ count: prevSpireEnemies.length, wipe: true, victimName: prevSpireEnemies[0]?.name || 'Enemy' });
      }
      sh.onVictory();
      audio.playSpireFoley('victory');
      screenAuraFlash('gold');
      burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 24);
      syncCoopPush('Won Velvet Spire Battle!');
      worldPresence.beat();
      renderView();
      openSpireWithControls();
    } else {
      const sh = ensureSpireHypeSession(state.spireRun);
      const curEnemies = state.spireRun?.combat?.enemies || [];
      const nowAliveUids = new Set(curEnemies.filter((e) => e.hp > 0).map((e) => e.uid || e.id || e.name));
      const nowTotalEnemyHp = curEnemies.filter((e) => e.hp > 0).reduce((s, e) => s + (e.hp || 0), 0);
      const dmgDealt = Math.max(0, prevTotalEnemyHp - nowTotalEnemyHp);
      const killedNow = prevSpireEnemies.filter((e) => !nowAliveUids.has(e.uid));
      const nowBlock = state.spireRun?.combat?.teamBlock || 0;
      if (isSuggestingAiAllySeat && res.cardDef) {
        sh.onCardSuggested({ cardName: res.cardDef.name, cardIcon: res.cardDef.icon || '🃏', accepted: true });
      } else if (killedNow.length > 0) {
        sh.onKill({ count: killedNow.length, wipe: nowAliveUids.size === 0, victimName: killedNow[0]?.name || 'Foe' });
      } else if (dmgDealt >= 12) {
        sh.onDamage({ amount: dmgDealt, isFace: true, sourceName: res.cardDef?.name || 'Combo', singleThreshold: 12, burstThreshold: 18, massiveThreshold: 26 });
      } else if (prevIncomingDmg >= 14 && prevTeamBlock < prevIncomingDmg && nowBlock >= prevIncomingDmg) {
        sh.onGoodMove({ kind: 'block', bannerTitle: '🛡️ FULL BLOCK!!', bannerSub: `All ${prevIncomingDmg} incoming damage negated!`, bannerTone: 'emerald', forceFlirt: true });
      } else if (res.cardDef) {
        sh.onGoodMove({ kind: (res.cardDef.cost || 0) >= 2 ? 'big_play' : 'good_move' });
      }
      const cType = res.cardDef?.type || 'card';
      audio.playSpireFoley(cType === 'attack' || cType === 'coop' ? 'attack' : cType === 'defense' ? 'defense' : cType === 'virtue' ? 'virtue' : cType === 'shadow' ? 'shadow' : 'card');
      if (cType === 'attack' || cType === 'coop') {
        screenPunch();
        burstThemedParticles('crimson', window.innerWidth * 0.66, window.innerHeight * 0.38, 12);
      } else if (cType === 'defense') {
        burstThemedParticles('emerald', window.innerWidth * 0.32, window.innerHeight * 0.38, 12);
      }
      syncCoopPush(`Played ${res.cardDef?.name || 'Spire Card'}`);
      renderHud();
      openSpireWithControls();
    }
    return;
  }

  if (target.hasAttribute('data-spire-ai-hand')) {
    const res = aiPlayCurrentHand(state);
    audio.playSpireFoley(state.spireRun?.status === 'reward' || state.spireRun?.status === 'victory' ? 'victory' : 'attack');
    if (res.playedCount > 0) toast(`🤖 AI Co-Pilot played ${res.playedCount} optimal card(s)!`);
    syncCoopPush('AI Co-Pilot Played Hand');
    worldPresence.beat();
    renderView();
    openSpireWithControls();
    return;
  }

  if (target.hasAttribute('data-spire-sim-combat')) {
    const res = simSpireCombat(state);
    audio.playSpireFoley(res.defeat ? 'defeat' : 'victory');
    syncCoopPush('Simulated Spire Combat');
    worldPresence.beat();
    renderView();
    openSpireWithControls();
    return;
  }

  if (target.hasAttribute('data-spire-end-turn')) {
    const endSeatAttr = target.getAttribute('data-spire-end-turn');
    const seatIdx = endSeatAttr !== '' && endSeatAttr !== null ? Number(endSeatAttr) : 0;
    const padAttr = target.getAttribute('data-spire-from-pad');
    target.removeAttribute('data-spire-from-pad');
    const gpCount = gamepad.getCount ? gamepad.getCount() : 0;
    const p2IsHumanActive = gpCount >= 2 || coopSync.deviceRole === 'p2' || (coopSync.activeDevices?.length || 0) >= 2;
    const prevSpireHp = state.spireRun?.partyHp ?? state.spireRun?.hp ?? 0;
    const res = endSpireTurn(state, {
      seatIdx: padAttr !== null ? Number(padAttr) : seatIdx,
      p2IsHumanActive
    });
    if (res.defeat) {
      try { ensureSpireHypeSession(state.spireRun)?.onDefeat(); } catch {}
      audio.playSpireFoley('defeat');
      screenPunch();
      worldPresence.beat();
      toast('💀 Permadeath: Your Spire squad fell — run ended!');
    } else if (res.victory) {
      try { ensureSpireHypeSession(state.spireRun)?.onVictory(); } catch {}
      audio.playSpireFoley('victory');
      screenAuraFlash('gold');
      worldPresence.beat();
    } else if (res.waitingForPartner) {
      audio.playSpireFoley('card');
    } else {
      const nowSpireHp = state.spireRun?.partyHp ?? state.spireRun?.hp ?? prevSpireHp;
      const dmgTaken = Math.max(0, prevSpireHp - nowSpireHp);
      if (dmgTaken >= 8) {
        try {
          const sh = ensureSpireHypeSession(state.spireRun);
          sh.onPlayerHurt({
            amount: dmgTaken,
            myHp: nowSpireHp,
            myMaxHp: state.spireRun?.partyMaxHp ?? state.spireRun?.maxHp ?? 100
          });
        } catch {}
      }
      audio.playSpireFoley('defense');
    }
    syncCoopPush(res.waitingForPartner ? 'Player Ready for Next Turn' : 'Ended Spire Turn');
    renderView();
    openSpireWithControls();
    return;
  }

  if (target.hasAttribute('data-spire-claim-card')) {
    const cid = target.getAttribute('data-spire-claim-card') || null;
    const upg = target.getAttribute('data-spire-claim-upg') === '1';
    const seatAttr = target.getAttribute('data-spire-claim-seat');
    const seatIdx = seatAttr !== null && seatAttr !== '' ? Number(seatAttr) : null;
    audio.playSpireFoley('card');
    claimSpireRewardCard(state, cid, upg, seatIdx);
    syncCoopPush('Drafted Spire Reward Card');
    renderHud();
    openSpireWithControls();
    return;
  }

  const campAct = target.getAttribute('data-spire-camp');
  if (campAct) {
    const cUid = target.getAttribute('data-spire-camp-card') || null;
    const res = useSpireCampfire(state, campAct, cUid);
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      audio.playSpireFoley('virtue');
      toast(res.msg);
      syncCoopPush('Used Spire Campfire');
      renderHud();
      openSpireWithControls();
    }
    return;
  }

  const shopSpec = target.getAttribute('data-spire-shop-buy');
  if (shopSpec) {
    const [itype, idVal] = shopSpec.split(':');
    const res = buySpireShopItem(state, itype, idVal);
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      audio.playSpireFoley('card');
      toast(res.msg);
      syncCoopPush('Bought Spire Shop Item');
      openSpireWithControls();
    }
    return;
  }

  if (target.hasAttribute('data-spire-leave-shop')) {
    audio.playClick();
    leaveSpireShop(state);
    syncCoopPush('Left Spire Shop');
    openSpireWithControls();
    return;
  }

  if (target.hasAttribute('data-spire-toggle-voices')) {
    const enabledNow = voice.toggleEnabled();
    audio.playClick();
    syncAllGameAudioButtons();
    autoPushBucketIfAllowed(state, 'audio_ui', { playerKey: getActivePlayerKey(state), audioUiPrefs: getAudioUiPrefsSnapshot() });
    toast(enabledNow ? '🔊 Character Voices: ON' : '🔇 Character Voices: OFF');
    return;
  }

  if (target.hasAttribute('data-spire-toggle-music')) {
    const nextMusicOn = !Boolean(zimmerOrchestra.enabled || audio.ambienceOn);
    zimmerOrchestra.setEnabled(nextMusicOn);
    if (!nextMusicOn && audio.ambienceOn) {
      audio.toggleAmbience();
    }
    audio.playClick();
    syncAllGameAudioButtons();
    autoPushBucketIfAllowed(state, 'audio_ui', { playerKey: getActivePlayerKey(state), audioUiPrefs: getAudioUiPrefsSnapshot() });
    toast(nextMusicOn ? '🎻 Music & Orchestra: ON' : '🎵 Music: OFF');
    return;
  }

  const spireEvChoice = target.getAttribute('data-spire-event-choice');
  if (spireEvChoice !== null && spireEvChoice !== undefined) {
    const res = resolveSpireEventChoice(state, Number(spireEvChoice));
    if (res.ok) {
      const anim = res.anim || 'radiant';
      audio.playSpireFoley(anim === 'crimson' || anim === 'shadow' ? 'shadow' : 'virtue');
      if (anim === 'gold' || anim === 'radiant') {
        burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 22);
      } else if (anim === 'crimson') {
        burstThemedParticles('crimson', window.innerWidth * 0.5, window.innerHeight * 0.38, 18);
      } else if (anim === 'emerald') {
        burstThemedParticles('emerald', window.innerWidth * 0.5, window.innerHeight * 0.38, 18);
      } else {
        burstThemedParticles('violet', window.innerWidth * 0.5, window.innerHeight * 0.38, 18);
      }
      toast(`❓ ${res.summary || 'Choice resolved!'}`);
      syncCoopPush('Resolved Spire Event');
      renderHud();
      openSpireWithControls();
    }
    return;
  }

  if (target.hasAttribute('data-spire-finish-event')) {
    audio.playClick();
    finishSpireEvent(state);
    syncCoopPush('Continued to Spire Act Map');
    renderHud();
    openSpireWithControls();
    return;
  }

  // =========================================================================
  // ⚖️ LEGAL VS. ILLEGAL CONSCIENCE OPS & FUTURE CONSEQUENCES HANDLERS
  // =========================================================================
  if (target.hasAttribute('data-open-conscience-hub')) {
    voice.stop();
    audio.playClick();
    openModal(renderConscienceHubModal(state, ui.conscienceCrew || ['elena', 'damien']));
    return;
  }

  const crewPresetN = target.getAttribute('data-conscience-crew-preset');
  if (crewPresetN) {
    audio.playClick();
    ui.conscienceCrew = CHARACTERS.slice(0, Math.min(8, Number(crewPresetN))).map((c) => c.id);
    openModal(renderConscienceHubModal(state, ui.conscienceCrew));
    return;
  }

  const toggleCrewId = target.getAttribute('data-conscience-toggle-crew');
  if (toggleCrewId) {
    audio.playClick();
    const cur = new Set(ui.conscienceCrew || []);
    if (cur.has(toggleCrewId)) {
      if (cur.size > 1) cur.delete(toggleCrewId);
    } else if (cur.size < 8) {
      cur.add(toggleCrewId);
    } else {
      toast('Max 8 crew stars per operation!');
    }
    ui.conscienceCrew = [...cur];
    openModal(renderConscienceHubModal(state, ui.conscienceCrew));
    return;
  }

  const runOpId = target.getAttribute('data-run-conscience-op');
  if (runOpId) {
    const res = executeConscienceOperation(state, { opId: runOpId, crewIds: ui.conscienceCrew || ['elena'] });
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      const isLegal = res.op.legality === 'legal';
      audio.playSpireFoley(isLegal ? 'virtue' : 'shadow');
      celebrateTask({
        badge: isLegal ? '🕊️ CLEAN LEGAL OP COMPLETE' : '🕶️ SHADOW OP EXECUTED',
        title: `${res.op.icon} ${res.op.name} (${res.crewCount} Crew)`,
        chips: [
          `${res.netCash >= 0 ? `+$${res.netCash}` : `-$${Math.abs(res.netCash)}`}`,
          `⚖️ Conscience ${res.op.conscienceDelta >= 0 ? '+' : ''}${res.op.conscienceDelta}`,
          `🚨 Heat ${res.op.heatDelta >= 0 ? '+' : ''}${res.op.heatDelta}`
        ],
        category: 'studio',
        theme: isLegal ? 'emerald' : 'romance',
        sound: isLegal ? 'streak' : 'click'
      });
      syncCoopPush(`Ran ${res.op.short} (${res.op.legality})`);
      renderView();
      openModal(renderConscienceHubModal(state, ui.conscienceCrew));
    }
    return;
  }

  const redeemKind = target.getAttribute('data-conscience-redeem');
  if (redeemKind) {
    const res = runRedemptionCleanup(state, redeemKind);
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      audio.playSpireFoley('virtue');
      toast(`${res.title} — ${res.summary}`);
      renderView();
      openModal(renderConscienceHubModal(state, ui.conscienceCrew));
    }
    return;
  }

  if (target.hasAttribute('data-open-due-ripple')) {
    const due = getDueFutureRipples(state);
    if (due.length > 0) {
      audio.playSpireFoley(due[0].polarity === 'good' ? 'virtue' : 'shadow');
      openModal(renderFutureRippleModal(state, due[0]));
    }
    return;
  }

  const resolveRippleSpec = target.getAttribute('data-resolve-ripple');
  if (resolveRippleSpec) {
    const [rUid, cIdx] = resolveRippleSpec.split(':');
    const res = resolveFutureRippleChoice(state, { uid: rUid, choiceIdx: Number(cIdx) });
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      audio.playSpireFoley(res.tpl.polarity === 'good' ? 'victory' : 'defense');
      toast(`⚡ Resolved: ${res.tpl.title}`);
      renderView();
      if (res.remainingDue?.length > 0) {
        openModal(renderFutureRippleModal(state, res.remainingDue[0]));
      } else {
        closeModal();
      }
    }
    return;
  }

  // Open Skill Mastery Dojo (All 20 Masterable Games & Kinks + Pro/Grandmaster Trials!)
  if (target.hasAttribute('data-open-mastery-dojo')) {
    voice.stop();
    audio.playSpark();
    const selfId = getActivePersonaDef(state)?.id;
    const defaultChar = CHARACTERS.find((c) => c.id !== selfId)?.id || 'elena';
    openModal(renderMasteryDojoModal(state, { filter: ui.dojoFilter || 'all', defaultCharId: defaultChar }));
    return;
  }

  const dojoFilterPick = target.getAttribute('data-dojo-filter');
  if (dojoFilterPick) {
    audio.playClick();
    ui.dojoFilter = dojoFilterPick;
    const selfId = getActivePersonaDef(state)?.id;
    const defaultChar = CHARACTERS.find((c) => c.id !== selfId)?.id || 'elena';
    openModal(renderMasteryDojoModal(state, { filter: ui.dojoFilter, defaultCharId: defaultChar }));
    return;
  }

  const trialModePick = target.getAttribute('data-set-trial-mode');
  if (trialModePick) {
    const cfg = setTrialMode(state, trialModePick);
    saveState(state);
    audio.playSpark();
    renderHud();
    toast(`${cfg.icon} Skill Trial Mode: ${cfg.label} — ${cfg.desc}`);
    const selfId = getActivePersonaDef(state)?.id;
    const defaultChar = CHARACTERS.find((c) => c.id !== selfId)?.id || 'elena';
    openModal(renderMasteryDojoModal(state, { filter: ui.dojoFilter || 'all', defaultCharId: defaultChar }));
    return;
  }

  // Open Harmless Everyday Micro-Dynamics Hub (8 Daily-Life Dominance, Surrender & Switch Scenes!)
  const everydayHubCharId = target.getAttribute('data-open-everyday-hub');
  if (everydayHubCharId) {
    voice.stop();
    audio.playSpark();
    const charDef = getCharDef(everydayHubCharId);
    if (charDef) {
      openModal(renderEverydayDynamicsHubModal(state, charDef, ui.everydayRole || 'dominant'));
    }
    return;
  }

  const newEverydayRole = target.getAttribute('data-set-everyday-role');
  if (newEverydayRole) {
    audio.playClick();
    ui.everydayRole = newEverydayRole;
    const cId = target.getAttribute('data-everyday-char');
    const charDef = cId ? getCharDef(cId) : null;
    if (charDef) {
      openModal(renderEverydayDynamicsHubModal(state, charDef, ui.everydayRole));
    }
    return;
  }

  const testEverydaySoundId = target.getAttribute('data-test-everyday-sound');
  if (testEverydaySoundId) {
    const sDef = getEverydayById(testEverydaySoundId);
    audio.playEverydayFoley(sDef.id, 'perfect');
    toast(`🔊 ${sDef.icon} ${sDef.short}: ${sDef.soundDesc}`);
    return;
  }

  // Launch Any of the 8 Harmless Everyday Micro-Dynamics Minigames!
  const playEverydaySpec = target.getAttribute('data-play-everyday');
  if (playEverydaySpec) {
    voice.stop();
    audio.playClick();
    const [sceneId, charId] = playEverydaySpec.split(':');
    const sceneDef = getEverydayById(sceneId);
    const charDef = charId ? getCharDef(charId) : null;
    if (!sceneDef || !charDef) return;

    const mmrKind = 'everyday_dynamics';
    const forceLive = target.getAttribute('data-force-live-mg') === '1';
    if (shouldAutoSimForActivePlayer(state) && !forceLive) {
      runMinigameSim(mmrKind, charId, null, sceneDef);
      return;
    }

    const root = document.getElementById('modal-root');
    root.classList.remove('hidden');
    activeMgContext = { kind: mmrKind, charId, everydayDef: sceneDef };

    const activeTrialId = getActiveTrialMode(state);
    const baseDiff = getDifficultyProfile(state, { coopTogether: Boolean(state.coop?.enabled), taskId: mmrKind });
    const teamOpt = state.coop?.enabled ? getCoopTeamSkillOptimization(state, mmrKind) : null;
    const soloCal = getMinigameCalibrationForPlayer(state, mmrKind);
    const pubMgRank = getPlayerPublicRankSummary(worldPresence.snapshot?.leaderboards, worldPresence.playerId, mmrKind);
    const skillCal = state.coop?.enabled
      ? {
          ...teamOpt.asymmetricMinigame,
          publicRankLabel: pubMgRank ? `🏆 #${pubMgRank.rank}/${pubMgRank.total}` : '',
          speedMult: teamOpt.asymmetricMinigame.blendedSpeedMult,
          winMult: Number(((teamOpt.asymmetricMinigame.p1WinMult + teamOpt.asymmetricMinigame.p2WinMult) / 2).toFixed(2))
        }
      : {
          ...soloCal,
          publicRankLabel: pubMgRank ? `🏆 #${pubMgRank.rank}/${pubMgRank.total}` : ''
        };

    startUniversalGameHypeSession({
      gameId: mmrKind,
      gameTitle: sceneDef?.name || 'Everyday Moment',
      charId,
      isAiAlly: true,
      hasOpponents: false,
      announceStart: true
    });
    mountEverydayDynamicsMinigame(root, {
      sceneDef,
      charDef,
      roleChoice: ui.everydayRole || 'dominant',
      coop: Boolean(state.coop?.enabled),
      trialMode: activeTrialId,
      difficulty: {
        ...baseDiff,
        mgWindowMult: skillCal.winMult || baseDiff.mgWindowMult,
        mgSpeedMult: skillCal.speedMult || baseDiff.mgSpeedMult
      },
      skillCalibration: skillCal,
      onComplete: ({ pct, grade, streak = 0, coopBonus }) => {
        activeMgContext = null;
        stopUniversalGameHypeSession();
        const rewardResult = applyMinigameReward(state, {
          kind: mmrKind,
          pct,
          charId,
          coopBonus: Boolean(coopBonus),
          everydayDef: sceneDef,
          streak,
          gradeRank: grade.rank,
          trialMode: activeTrialId
        });
        const mmrChip = rewardResult?.mmrUpdate
          ? `🏅 ${rewardResult.mmrUpdate.deviceIcon || '🖥️'} ${rewardResult.mmrUpdate.deviceLabel || 'PC'} · ${rewardResult.mmrUpdate.taskShort} ${rewardResult.mmrUpdate.delta >= 0 ? '+' : ''}${rewardResult.mmrUpdate.delta} MMR → ${rewardResult.mmrUpdate.newMmr}`
          : null;
        const masteryChip = rewardResult?.masteryUpdate
          ? `🥋 +${rewardResult.masteryUpdate.xpGained} Mastery XP`
          : null;
        celebrateTask({
          badge: `${sceneDef.icon} ${grade.rank}-RANK EVERYDAY POISE (${pct}%)`,
          title: `${sceneDef.icon} ${sceneDef.name} Complete`,
          chips: [...(masteryChip ? [masteryChip] : []), ...(mmrChip ? [mmrChip] : []), ...(rewardResult?.rewards || []).slice(0, 1)],
          category: 'social',
          theme: grade.rank === 'S' ? 'gold' : 'emerald',
          sound: grade.rank === 'S' ? 'trophy' : 'romance',
          rumble: grade.rank === 'S' ? 'big' : 'tap'
        });
        if (grade.rank === 'S') {
          triggerBossCelebration(`✦ ${sceneDef.icon} S-RANK ${pct}%!`);
        }
        syncCoopPush(`Finished ${sceneDef.short} with ${charDef.name} (${pct}%)`);
        worldPresence.beat();
        const postRank = getPlayerPublicRankSummary(worldPresence.snapshot?.leaderboards, worldPresence.playerId, mmrKind);
        if (pct >= 65) announceAiVictorySuperFlirt({ gameTitle: sceneDef?.name || mmrKind });
        else announceAiDefeatReaction({ gameTitle: sceneDef?.name || mmrKind });
        openModal(
          renderMinigameResultModal({
            kind: mmrKind,
            charId,
            pct,
            grade,
            rewardResult,
            simulated: false,
            won: pct >= 65,
            publicRank: postRank,
            everydayDef: sceneDef
          }),
          { preserveVoice: true }
        );
        renderView();
        pulseHudMetric('#hud-pill-cash');
      }
    });
    return;
  }

  // Open Velvet Kink Playground (ALL 12 Kinks + Free Role Expression + Sound Preview!)
  const kinkPlaygroundCharId = target.getAttribute('data-open-kink-playground');
  if (kinkPlaygroundCharId) {
    voice.stop();
    audio.playSpark();
    const charDef = getCharDef(kinkPlaygroundCharId);
    if (charDef) {
      openModal(renderKinkPlaygroundModal(state, charDef, ui.kinkRole || 'auto'), { preserveVoice: true });
      try {
        const line = generateInteractionVoiceLine(charDef, { kind: 'greet' });
        voice.speak(kinkPlaygroundCharId, line.text, { force: true, emotionOverride: line.emotion }).catch(() => {});
      } catch {}
    }
    return;
  }

  // Switch Player Role Expression (Auto / Lead Dom / Yield Sub / Switch) inside Kink Playground
  const newKinkRole = target.getAttribute('data-set-kink-role');
  if (newKinkRole) {
    audio.playClick();
    ui.kinkRole = newKinkRole;
    const cId = target.getAttribute('data-kink-char');
    const charDef = cId ? getCharDef(cId) : null;
    if (charDef) {
      openModal(renderKinkPlaygroundModal(state, charDef, ui.kinkRole));
    }
    return;
  }

  // Preview Any Kink's Custom Web Audio Soundscape!
  const testSoundKinkId = target.getAttribute('data-test-kink-sound');
  if (testSoundKinkId) {
    const kDef = getKinkById(testSoundKinkId);
    audio.playKinkFoley(kDef.id, 'perfect');
    toast(`🔊 ${kDef.icon} ${kDef.short}: ${kDef.soundDesc}`);
    return;
  }

  // Launch ANY of the 12 Animated Kink Minigames!
  const playKinkSpec = target.getAttribute('data-play-kink');
  if (playKinkSpec) {
    voice.stop();
    audio.playClick();
    const [kinkId, charId] = playKinkSpec.split(':');
    const kinkDef = getKinkById(kinkId);
    const charDef = charId ? getCharDef(charId) : null;
    if (!kinkDef || !charDef) return;

    const mmrKind = kinkDef.mmrTaskId || 'bdsm_sensory';
    const forceLive = target.getAttribute('data-force-live-mg') === '1';
    if (shouldAutoSimForActivePlayer(state) && !forceLive) {
      runMinigameSim(mmrKind, charId, kinkDef);
      return;
    }

    const root = document.getElementById('modal-root');
    root.classList.remove('hidden');
    activeMgContext = { kind: mmrKind, charId, kinkDef };

    const activeTrialId = getActiveTrialMode(state);
    const trialCfg = getTrialConfig(activeTrialId);
    const baseDiff = getDifficultyProfile(state, { coopTogether: Boolean(state.coop?.enabled), taskId: mmrKind });
    const teamOpt = state.coop?.enabled ? getCoopTeamSkillOptimization(state, mmrKind) : null;
    const soloCal = getMinigameCalibrationForPlayer(state, mmrKind);
    const pubMgRank = getPlayerPublicRankSummary(worldPresence.snapshot?.leaderboards, worldPresence.playerId, mmrKind);
    const baseCal = state.coop?.enabled
      ? {
          ...teamOpt.asymmetricMinigame,
          publicRankLabel: pubMgRank ? `🏆 #${pubMgRank.rank}/${pubMgRank.total}` : '',
          speedMult: teamOpt.asymmetricMinigame.blendedSpeedMult,
          winMult: Number(((teamOpt.asymmetricMinigame.p1WinMult + teamOpt.asymmetricMinigame.p2WinMult) / 2).toFixed(2))
        }
      : {
          ...soloCal,
          publicRankLabel: pubMgRank ? `🏆 #${pubMgRank.rank}/${pubMgRank.total}` : ''
        };
    const skillCal = {
      ...baseCal,
      speedMult: Number(((baseCal.speedMult || 1) * trialCfg.speedMult).toFixed(2)),
      winMult: Number(((baseCal.winMult || 1) * trialCfg.winMult).toFixed(2)),
      assistHint: activeTrialId === 'standard' ? baseCal.assistHint : false
    };

    const onlineKinkCoop = getOnlineCoopContext(state, getMyWorldName());
    startUniversalGameHypeSession({
      gameId: mmrKind,
      gameTitle: kinkDef?.name || 'Velvet Sensual Game',
      charId,
      isAiAlly: true,
      hasOpponents: false,
      announceStart: true
    });
    mountUniversalKinkMinigame(root, {
      kinkDef,
      charDef,
      roleChoice: ui.kinkRole || 'auto',
      coop: onlineKinkCoop.coop,
      p1Name: onlineKinkCoop.p1Name,
      p2Name: onlineKinkCoop.p2Name,
      difficulty: {
        ...baseDiff,
        mgWindowMult: skillCal.winMult || baseDiff.mgWindowMult,
        mgSpeedMult: skillCal.speedMult || baseDiff.mgSpeedMult
      },
      skillCalibration: skillCal,
      onComplete: ({ pct, grade, streak = 0, coopBonus }) => {
        activeMgContext = null;
        stopUniversalGameHypeSession();
        if (onlineKinkCoop.coop) {
          sendOnlineCoopPulse({
            playerName: onlineKinkCoop.p1Name,
            kind: 'finish',
            points: Math.round(pct * 0.4),
            label: `🏆 ${onlineKinkCoop.p1Name} completed Team Co-Op ${kinkDef.name} (${pct}%)!`
          });
        }
        const rewardResult = applyMinigameReward(state, {
          kind: mmrKind,
          pct,
          charId,
          coopBonus: Boolean(coopBonus || onlineKinkCoop.coop),
          kinkDef,
          streak,
          gradeRank: grade.rank,
          trialMode: activeTrialId
        });
        const mmrChip = rewardResult?.mmrUpdate
          ? `🏅 ${rewardResult.mmrUpdate.deviceIcon || '🖥️'} ${rewardResult.mmrUpdate.deviceLabel || 'PC'} · ${rewardResult.mmrUpdate.taskShort} ${rewardResult.mmrUpdate.delta >= 0 ? '+' : ''}${rewardResult.mmrUpdate.delta} MMR → ${rewardResult.mmrUpdate.newMmr}`
          : null;
        celebrateTask({
          badge: `${kinkDef.icon} ${grade.rank}-RANK ${kinkDef.short.toUpperCase()} (${pct}%)`,
          title: `${kinkDef.icon} ${kinkDef.name} Complete`,
          chips: [...(mmrChip ? [mmrChip] : []), ...(rewardResult?.rewards || []).slice(0, 2)],
          category: 'social',
          theme: 'romance',
          sound: 'romance',
          rumble: grade.rank === 'S' ? 'big' : 'tap'
        });
        if (grade.rank === 'S') {
          triggerBossCelebration(`✦ ${kinkDef.icon} S-RANK ${pct}%!`);
        }
        syncCoopPush(`Finished ${kinkDef.short} with ${charDef.name} (${pct}%)`);
        worldPresence.beat();
        const postRank = getPlayerPublicRankSummary(worldPresence.snapshot?.leaderboards, worldPresence.playerId, mmrKind);
        if (pct >= 65) announceAiVictorySuperFlirt({ gameTitle: kinkDef?.name || mmrKind });
        else announceAiDefeatReaction({ gameTitle: kinkDef?.name || mmrKind });
        openModal(
          renderMinigameResultModal({
            kind: mmrKind,
            charId,
            pct,
            grade,
            rewardResult,
            simulated: false,
            won: pct >= 65,
            publicRank: postRank,
            kinkDef
          }),
          { preserveVoice: true }
        );
        renderView();
        pulseHudMetric('#hud-pill-cash');
      }
    });
    return;
  }

  // Launch Interactive Minigames (or Instant Executive Focus Sim when Auto-Sim Mode is ON!)
  const mgKind = target.getAttribute('data-play-mg');
  if (mgKind) {
    voice.stop();
    audio.playClick();
    const charId = target.getAttribute('data-mg-char') || null;
    const forceLive = target.getAttribute('data-force-live-mg') === '1';

    let resolvedCharId = charId;
    if (mgKind === 'karaoke' && !resolvedCharId) {
      const guestsTonight = getKaraokeGuestsTonight(state);
      resolvedCharId = guestsTonight.some((g) => g.id === ui.karaokeArtist) ? ui.karaokeArtist : guestsTonight[0]?.id || null;
    }

    // If user (or active partner's personal comfort setting) turned minigames to Auto-Sim, resolve immediately!
    if (shouldAutoSimForActivePlayer(state) && !forceLive) {
      runMinigameSim(mgKind, resolvedCharId);
      return;
    }

    const root = document.getElementById('modal-root');
    root.classList.remove('hidden');
    activeMgContext = { kind: mgKind, charId: resolvedCharId };

    const activeTrialId = getActiveTrialMode(state);
    const trialCfg = getTrialConfig(activeTrialId);
    const baseDiff = getDifficultyProfile(state, { coopTogether: Boolean(state.coop?.enabled), taskId: mgKind });
    const teamOpt = state.coop?.enabled ? getCoopTeamSkillOptimization(state, mgKind) : null;
    const soloCal = getMinigameCalibrationForPlayer(state, mgKind);
    const pubMgRank = getPlayerPublicRankSummary(worldPresence.snapshot?.leaderboards, worldPresence.playerId, mgKind);
    const baseCal = state.coop?.enabled
      ? {
          ...teamOpt.asymmetricMinigame,
          publicRankLabel: pubMgRank ? `🏆 #${pubMgRank.rank}/${pubMgRank.total}` : '',
          speedMult: teamOpt.asymmetricMinigame.blendedSpeedMult,
          winMult: Number(((teamOpt.asymmetricMinigame.p1WinMult + teamOpt.asymmetricMinigame.p2WinMult) / 2).toFixed(2))
        }
      : {
          ...soloCal,
          publicRankLabel: pubMgRank ? `🏆 #${pubMgRank.rank}/${pubMgRank.total}` : ''
        };
    const skillCal = {
      ...baseCal,
      speedMult: Number(((baseCal.speedMult || 1) * trialCfg.speedMult).toFixed(2)),
      winMult: Number(((baseCal.winMult || 1) * trialCfg.winMult).toFixed(2)),
      assistHint: activeTrialId === 'standard' ? baseCal.assistHint : false
    };
    const onlineMgCoop = getOnlineCoopContext(state, getMyWorldName());
    const mgCoop = {
      coop: onlineMgCoop.coop,
      p1Name: onlineMgCoop.p1Name,
      p2Name: onlineMgCoop.p2Name,
      difficulty: {
        ...baseDiff,
        mgWindowMult: skillCal.winMult || baseDiff.mgWindowMult,
        mgSpeedMult: skillCal.speedMult || baseDiff.mgSpeedMult
      },
      skillCalibration: skillCal
    };

    const finishHandler = (kind, cId) => ({ pct, grade, streak = 0, coopBonus }) => {
      activeMgContext = null;
      if (onlineMgCoop.coop) {
        sendOnlineCoopPulse({
          playerName: onlineMgCoop.p1Name,
          kind: 'finish',
          points: Math.round(pct * 0.4),
          label: `🏆 ${onlineMgCoop.p1Name} finished Team Co-Op ${kind} (${pct}%)!`
        });
      }
      const rewardResult = applyMinigameReward(state, {
        kind,
        pct,
        charId: cId,
        coopBonus: Boolean(coopBonus || onlineMgCoop.coop),
        streak,
        gradeRank: grade.rank,
        trialMode: activeTrialId
      });
      const mmrChip = rewardResult?.mmrUpdate
        ? `🏅 ${rewardResult.mmrUpdate.taskShort} ${rewardResult.mmrUpdate.delta >= 0 ? '+' : ''}${rewardResult.mmrUpdate.delta} MMR → ${rewardResult.mmrUpdate.newMmr}`
        : null;
      celebrateTask({
        badge: `🎮 ${grade.rank}-RANK MINIGAME (${pct}%)`,
        title: `${kind.replace('bdsm_', 'VELVET ').toUpperCase()} Complete`,
        chips: [...(mmrChip ? [mmrChip] : []), ...(rewardResult?.rewards || []).slice(0, 2)],
        category: ['romance', 'friendship', 'bdsm_shibari', 'bdsm_sensory', 'bdsm_command'].includes(kind) ? 'social' : 'studio',
        theme: ['romance', 'bdsm_shibari', 'bdsm_sensory', 'bdsm_command'].includes(kind) ? 'romance' : grade.rank === 'S' ? 'gold' : 'emerald',
        sound: ['romance', 'bdsm_shibari', 'bdsm_sensory', 'bdsm_command'].includes(kind) ? 'romance' : grade.rank === 'S' ? 'trophy' : 'streak',
        rumble: grade.rank === 'S' ? 'big' : 'tap'
      });
      if (grade.rank === 'S') {
        triggerBossCelebration(`✦ S-RANK ${pct}%!`);
      }
      syncCoopPush(`Finished ${kind} minigame (${pct}%)`);
      worldPresence.beat();
      const postRank = getPlayerPublicRankSummary(worldPresence.snapshot?.leaderboards, worldPresence.playerId, kind);
      if (pct >= 65) announceAiVictorySuperFlirt({ gameTitle: kind });
      else announceAiDefeatReaction({ gameTitle: kind });
      openModal(renderMinigameResultModal({ kind, charId: cId, pct, grade, rewardResult, simulated: false, publicRank: postRank }), { preserveVoice: true });
      renderView();
      pulseHudMetric('#hud-pill-cash');
    };

    startUniversalGameHypeSession({
      gameId: mgKind,
      gameTitle: mgKind,
      charId: charId || resolvedCharId || null,
      isAiAlly: true,
      hasOpponents: false,
      announceStart: true
    });

    if (mgKind === 'karaoke') {
      const song = KARAOKE_SONGS.find((s) => s.id === ui.karaokeSong) || KARAOKE_SONGS[0];
      const guestDef = resolvedCharId ? getCharDef(resolvedCharId) : null;
      mountKaraokeMinigame(root, {
        ...mgCoop,
        song,
        guestName: guestDef?.name || '',
        onComplete: finishHandler('karaoke', resolvedCharId)
      });
    } else if (mgKind === 'romance' && charId) {
      const charDef = getCharDef(charId);
      mountRomanceMinigame(root, { ...mgCoop, charDef, onComplete: finishHandler('romance', charId) });
    } else if (mgKind === 'bdsm_shibari' && charId) {
      const charDef = getCharDef(charId);
      mountShibariMinigame(root, { ...mgCoop, charDef, onComplete: finishHandler('bdsm_shibari', charId) });
    } else if (mgKind === 'bdsm_sensory' && charId) {
      const charDef = getCharDef(charId);
      mountSensoryMinigame(root, { ...mgCoop, charDef, onComplete: finishHandler('bdsm_sensory', charId) });
    } else if (mgKind === 'bdsm_command' && charId) {
      const charDef = getCharDef(charId);
      mountCommandAftercareMinigame(root, {
        ...mgCoop,
        charDef,
        roleChoice: ui.kinkRole || 'auto',
        onComplete: finishHandler('bdsm_command', charId)
      });
    } else if (mgKind === 'friendship' && charId) {
      const charDef = getCharDef(charId);
      mountFriendshipMinigame(root, { ...mgCoop, charDef, onComplete: finishHandler('friendship', charId) });
    } else if (mgKind === 'casting') {
      mountCastingMinigame(root, { ...mgCoop, onComplete: finishHandler('casting', null) });
    } else if (mgKind === 'event') {
      mountShowtimeMinigame(root, {
        ...mgCoop,
        contextLabel: 'Live Gala Sound & Lighting Console',
        onComplete: finishHandler('event', null)
      });
    } else if (mgKind === 'musical') {
      mountShowtimeMinigame(root, {
        ...mgCoop,
        contextLabel: `Tech Rehearsal — "${state.activeMusical?.title || 'Musical'}"`,
        onComplete: finishHandler('musical', null)
      });
    }
    return;
  }

  // Instant Sim Button inside any Open Minigame (or triggered by Controller RB!)
  const simActiveKind = target.getAttribute('data-sim-active-mg');
  if (simActiveKind) {
    const kind = activeMgContext?.kind || (simActiveKind === 'showtime' ? 'event' : simActiveKind);
    const cId = activeMgContext?.charId || target.getAttribute('data-sim-char') || null;
    const simKinkId = target.getAttribute('data-sim-kink') || activeMgContext?.kinkDef?.id || null;
    const simKink = simKinkId ? getKinkById(simKinkId) : null;
    const simEveryday = activeMgContext?.everydayDef || null;
    runMinigameSim(kind, cId, simKink, simEveryday);
    return;
  }

  // Cycle Adaptive Difficulty Director (Auto Flow AI <-> Locked Tiers)
  if (target.hasAttribute('data-cycle-difficulty')) {
    const { modeObj, profile } = cycleDifficultyMode(state);
    saveState(state);
    syncCoopPush(`Difficulty set to ${modeObj.label}`);
    audio.playClick();
    toast(`${modeObj.label} — ${profile.icon} ${profile.label}: ${profile.desc}`);
    renderView();
    return;
  }

  // Toggle Global Minigame Mode (Play Live vs Auto-Sim Fast Focus)
  if (target.hasAttribute('data-toggle-mg-mode')) {
    if (!state.playPrefs) state.playPrefs = { detailMode: 'detailed', minigameMode: 'play', tvMode: false, autoFocus: 'balanced' };
    state.playPrefs.minigameMode = state.playPrefs.minigameMode === 'sim' ? 'play' : 'sim';
    saveState(state);
    syncCoopPush(`Minigame mode: ${state.playPrefs.minigameMode}`);
    audio.playClick();
    toast(
      state.playPrefs.minigameMode === 'sim'
        ? '⚡ Minigame Auto-Sim ON — Fast Focus gives reliable skill results + Extra XP & +1 Bonus Slot/wk!'
        : '🎮 Live Minigames ON — Play all rhythm, pulse, barista, radar & tech desk games live!'
    );
    renderView();
    return;
  }

  // 1-Click Simulate ALL Remaining Weekly Minigame Prep Boosts
  if (target.hasAttribute('data-sim-all-mg')) {
    const done = simAllWeeklyMinigames(state);
    if (done.length === 0) {
      audio.playClick();
      toast('All weekly minigame prep boosts are already claimed! Advance to next week for fresh boosts.');
    } else {
      audio.playBossFanfare();
      burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.36, 24);
      triggerBossCelebration(`⚡ SIMMED ${done.length} PREP BOOSTS!`);
      syncCoopPush(`Auto-simmed ${done.length} weekly prep minigames`);
      toast(`⚡ Auto-simmed ${done.map((d) => `${d.kind} (${d.pct}%)`).join(', ')} + Executive Focus bonus!`);
      renderView();
      pulseHudMetric('#hud-pill-cash');
      pulseHudMetric('#hud-pill-slots');
    }
    return;
  }

  // Toggle Xbox Series S / Living-Room TV Couch Mode (Per-Device — never leaks onto partner phones!)
  if (target.hasAttribute('data-toggle-tv-mode')) {
    const nextTv = !getDeviceTvMode();
    setDeviceTvMode(nextTv);
    applyTvModeUi();
    audio.playClick();
    toast(nextTv ? '📺 Xbox / TV Couch Mode ON on this device! Overscan-safe & glowing D-Pad focus.' : '🖥️ Standard Mode restored on this device.');
    openCoopHub();
    return;
  }

  // Copy Xbox Series S Short URL
  if (target.hasAttribute('data-copy-xbox-url')) {
    const input = document.getElementById('coop-xbox-url');
    const url = input?.value || `${window.location.origin}/xbox`;
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(url).catch(() => {});
    else if (input) {
      input.select();
      try { document.execCommand('copy'); } catch {}
    }
    audio.playClick();
    toast('📋 Copied Xbox Series S Edge URL!');
    return;
  }

  // Karaoke Guest Selection (with character stage voice reaction!)
  if (target.hasAttribute('data-select-karaoke-guest')) {
    audio.playClick();
    ui.karaokeArtist = target.getAttribute('data-select-karaoke-guest') || '';
    if (ui.karaokeArtist) {
      try {
        const gDef = getCharDef(ui.karaokeArtist);
        if (gDef) {
          const line = generateInteractionVoiceLine(gDef, { kind: 'show', detail: 'Karaoke Spotlight' });
          voice.speak(gDef.id, line.text, { force: true, fast: true, emotionOverride: line.emotion }).catch(() => {});
        }
      } catch {}
    }
    renderView();
    return;
  }

  // Karaoke Song Selection
  const kSong = target.getAttribute('data-select-karaoke-song');
  if (kSong) {
    ui.karaokeSong = kSong;
    const songObj = KARAOKE_SONGS.find((s) => s.id === kSong);
    audio.playKaraokePhrase(songObj?.notes);
    renderView();
    return;
  }

  // Run Karaoke Night
  const kChoice = target.getAttribute('data-run-karaoke');
  if (kChoice !== null) {
    const guestsTonight = getKaraokeGuestsTonight(state);
    const chosenGuest =
      ui.karaokeArtist === ''
        ? ''
        : guestsTonight.some((g) => g.id === ui.karaokeArtist)
        ? ui.karaokeArtist
        : guestsTonight[0]?.id || '';
    ui.karaokeArtist = chosenGuest;

    const res = runKaraokeNight(state, {
      songId: ui.karaokeSong,
      spotlightCharId: chosenGuest || null,
      crisisChoiceIdx: Number(kChoice)
    });
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      ui.lastKaraokeResult = res;
      audio.playKaraokePhrase(res.song.notes);
      setTimeout(() => audio.playCash(), 520);
      setTimeout(() => audio.playApplause(), 950);
      spawnFloater(`+$${res.cashEarned}`, { color: '#ffd996' });
      celebrateTask({
        badge: `🎤 ${res.crowdEnergy}% CROWD HEAT`,
        title: `Karaoke Night: ${res.song.title}`,
        chips: [`+$${res.cashEarned}`, `+${res.repDelta || 4} Rep`],
        category: 'studio',
        theme: 'gold',
        sound: 'streak',
        rumble: res.crowdEnergy >= 85 ? 'big' : 'tap'
      });
      toast(`🎤 Karaoke Night: ${res.crowdEnergy}% heat · +$${res.cashEarned}`);
      if (res.newLesson) toast('📖 New Karaoke Hosting lesson unlocked in Playbook!');
      syncCoopPush(`${getActivePlayerObj(state).name} hosted Karaoke (+$${res.cashEarned})`);
      renderView();
      pulseHudMetric('#hud-pill-cash');
      pulseHudMetric('#hud-pill-rep');
      if (res.charDef && res.encounter) {
        openModal(renderKaraokeEncounterModal(state, res, null, { speakingCharId: voice.speakingCharId, mode: voice.mode }));
        voice.speak(res.charDef.id, res.encounter.introQuote);
      }
    }
    return;
  }

  // Resolve Karaoke Booth Social Choice (Respects per-character Auto vs Manual React!)
  const kSocialRaw = target.getAttribute('data-karaoke-social');
  if (kSocialRaw) {
    const [charId, choiceKey] = kSocialRaw.split(':');
    const enc = KARAOKE_ENCOUNTERS[charId];
    const choice = enc?.choices?.[choiceKey] || enc?.choices?.friend;
    triggerOrInterceptCharReaction({
      id: `mreact_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      kind: 'karaoke',
      charId,
      actorName: getActivePlayerObj(state).name,
      promptTitle: 'Karaoke Booth Chat',
      chosenStyle: choiceKey === 'flirt' ? 'Romantic Spark' : choiceKey === 'craft' ? 'Craft & Scouting' : 'Friendly Connection',
      chosenLabel: choice?.label || '',
      bg: 'assets/images/bg_karaoke.jpg',
      canonicalReply: choice?.reply || '',
      baseEffects: choice?.effects || {},
      payload: { charId, choiceKey }
    });
    return;
  }

  // Casting Brief Select
  const briefId = target.getAttribute('data-select-brief');
  if (briefId) {
    audio.playClick();
    ui.castingBrief = briefId;
    ui.castingSelected = [];
    renderView();
    return;
  }

  // Toggle Casting Talent (voiced cast reaction when selected!)
  const toggleTalent = target.getAttribute('data-toggle-cast-talent');
  if (toggleTalent) {
    audio.playClick();
    if (ui.castingSelected.includes(toggleTalent)) {
      ui.castingSelected = ui.castingSelected.filter((id) => id !== toggleTalent);
    } else {
      ui.castingSelected = [...ui.castingSelected, toggleTalent].slice(-2);
      try {
        const tDef = getCharDef(toggleTalent);
        if (tDef) {
          const line = generateInteractionVoiceLine(tDef, { kind: 'casting', detail: 'this casting spotlight' });
          voice.speak(tDef.id, line.text, { force: true, fast: true, emotionOverride: line.emotion }).catch(() => {});
        }
      } catch {}
    }
    renderView();
    return;
  }

  // Submit Casting
  const submitBrief = target.getAttribute('data-submit-casting');
  if (submitBrief) {
    const res = runCastingSubmission(state, { briefId: submitBrief, selectedIds: ui.castingSelected });
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      ui.castingSelected = [];
      if (res.success) {
        celebrateTask({
          badge: '🎬 ROLE BOOKED!',
          title: res.brief.title,
          chips: [`Score ${res.finalScore}`, `+$${res.payout.toLocaleString()}`, '+10 Acting XP'],
          category: 'studio',
          theme: 'gold',
          sound: 'trophy',
          rumble: 'big'
        });
        toast(`🎬 BOOKED "${res.brief.title}"! Score ${res.finalScore} · +$${res.payout}`);
      } else {
        audio.playWarning();
        toast(`Casting Passed (Score ${res.finalScore}/${res.adjustedMin || res.brief.minScore}). Callback stipend +$${res.payout}.`);
      }
      if (res.fatigueWarning) toast('⚠ Fatigue lowered audition stamina—check Playbook!');
      if (res.diffShift?.shifted) setTimeout(() => toast(res.diffShift.message), 700);
      syncCoopPush(`${getActivePlayerObj(state).name} ran casting "${res.brief.title}"`);
      renderView();
      pulseHudMetric('#hud-pill-cash');
      pulseHudMetric('#hud-pill-rep');
    }
    return;
  }

  // Event Budget Select
  const evBudget = target.getAttribute('data-select-event-budget');
  if (evBudget !== null) {
    audio.playClick();
    ui.eventBudgetIdx = Number(evBudget);
    renderView();
    return;
  }

  // Replay Last Live Event Animation Showcase
  if (target.hasAttribute('data-replay-event-showcase') && ui.lastEventResult?.showcase) {
    audio.playBossFanfare();
    launchEventShowcase(ui.lastEventResult);
    return;
  }

  // Run Live Event
  const evChoice = target.getAttribute('data-run-event');
  if (evChoice !== null) {
    const hl = document.getElementById('event-headliner-select')?.value || '';
    const co = document.getElementById('event-costar-select')?.value || '';
    ui.eventHeadliner = hl;
    ui.eventCoStar = co;
    const res = runLiveEvent(state, {
      eventId: undefined,
      budgetIdx: ui.eventBudgetIdx,
      headlinerId: hl,
      coStarId: co,
      crisisChoiceIdx: Number(evChoice)
    });
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      ui.lastEventResult = res;
      if (res.quality >= 60) {
        celebrateTask({
          badge: `🥂 ${res.quality}% LIVE EVENT`,
          title: res.template?.name || 'Velvet Gala Showcase',
          chips: [`Net ${res.netProfit >= 0 ? '+' : '-'}$${Math.abs(res.netProfit).toLocaleString()}`],
          category: 'studio',
          theme: 'gold',
          sound: res.quality >= 75 ? 'trophy' : 'streak',
          rumble: res.quality >= 75 ? 'big' : 'tap'
        });
      } else {
        audio.playWarning();
      }
      toast(`🥂 Event Rated ${res.quality}% · Net ${res.netProfit >= 0 ? '+' : '-'}$${Math.abs(res.netProfit)}`);
      if (res.newLesson) toast('📖 New Event Management lesson unlocked!');
      syncCoopPush(`${getActivePlayerObj(state).name} produced event (${res.quality}%)`);
      renderView();
      pulseHudMetric('#hud-pill-cash');
      pulseHudMetric('#hud-pill-rep');
      launchEventShowcase(res);
    }
    return;
  }

  // Musical Genre / Staging Selection
  const musGenre = target.getAttribute('data-select-mus-genre');
  if (musGenre) {
    ui.musGenre = musGenre;
    const g = MUSICAL_GENRES.find((x) => x.id === musGenre);
    if (g) {
      ui.musTitle = g.suggestedTitles[0];
      audio.playMusicalMotif(g, 0);
    }
    renderView();
    return;
  }

  const musStaging = target.getAttribute('data-select-mus-staging');
  if (musStaging) {
    audio.playClick();
    ui.musStaging = musStaging;
    renderView();
    return;
  }

  // Preview Genre Motif
  const previewGenre = target.getAttribute('data-preview-genre');
  if (previewGenre) {
    const g = MUSICAL_GENRES.find((x) => x.id === previewGenre);
    audio.playMusicalMotif(g, 1);
    return;
  }

  // Play Act Motif in Premiere Modal
  const actMusic = target.getAttribute('data-play-act-music');
  if (actMusic) {
    const [gId, idx] = actMusic.split(':');
    const g = MUSICAL_GENRES.find((x) => x.id === gId);
    audio.playMusicalMotif(g, Number(idx));
    return;
  }

  // Greenlight Musical
  if (target.hasAttribute('data-greenlight-musical')) {
    const title = document.getElementById('mus-title-input')?.value || ui.musTitle;
    const leadId = document.getElementById('mus-lead-select')?.value;
    const coLeadId = document.getElementById('mus-colead-select')?.value;
    const antagonistId = document.getElementById('mus-antag-select')?.value;
    const res = createMusicalProduction(state, {
      title,
      genreId: ui.musGenre,
      stagingId: ui.musStaging,
      leadId,
      coLeadId,
      antagonistId
    });
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      audio.playSuccess();
      syncCoopPush(`Greenlit musical "${res.musical.title}"`);
      toast(`🎭 Greenlit "${res.musical.title}"! Rehearse and build buzz before Opening Night.`);
      renderView();
    }
    return;
  }

  // Rehearse Musical
  const rehType = target.getAttribute('data-rehearse');
  if (rehType) {
    const res = rehearseMusical(state, rehType);
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      celebrateTask({
        badge: '🎭 REHEARSAL LOCKED',
        title: state.activeMusical?.title || 'Musical Rehearsal',
        chips: [`Readiness ${state.activeMusical?.rehearsal || 0}%`, `Buzz ${state.activeMusical?.buzz || 0}%`],
        category: 'studio',
        theme: 'violet',
        sound: 'streak',
        rumble: 'tap'
      });
      syncCoopPush(`${getActivePlayerObj(state).name} rehearsed musical`);
      toast(res.note);
      renderView();
    }
    return;
  }

  // Premiere Musical!
  if (target.hasAttribute('data-premiere-musical')) {
    const res = premiereMusical(state);
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      audio.playBossFanfare();
      setTimeout(() => audio.playMusicalMotif(res.genre, 2), 450);
      setTimeout(() => audio.playApplause(), 1100);
      celebrateTask({
        badge: res.record.awardWon ? '🏆 STARLIGHT AWARD WINNER!' : `🌟 ${res.record.stars}★ OPENING NIGHT`,
        title: `"${res.record.title}" Premiered!`,
        chips: [`Box Office $${res.record.boxOffice.toLocaleString()}`, `${res.record.runNights} Nights`],
        category: 'empire',
        theme: 'gold',
        sound: 'trophy',
        rumble: 'trophy'
      });
      syncCoopPush(`Premiered "${res.record.title}" (${res.record.stars}★)`);
      openModal(renderPremiereModal(res));
      renderView();
      pulseHudMetric('#hud-pill-cash');
      pulseHudMetric('#hud-pill-rep');
    }
    return;
  }

  // =====================================================================
  // EMPIRE HUB HANDLERS (MyGM Wrestling, Shows, Game Maker, Esports & Quiz)
  // =====================================================================
  const empSub = target.getAttribute('data-empire-subtab');
  if (empSub) {
    audio.playClick();
    ui.empireSubTab = empSub;
    renderView();
    return;
  }

  const openEmpSub = target.getAttribute('data-open-empire-sub');
  if (openEmpSub) {
    audio.playSpark();
    ui.empireSubTab = openEmpSub;
    closeModal();
    currentTab = 'empire';
    renderView({ animate: true });
    return;
  }

  // =====================================================================
  // 🌟 MEGA VENTURES: HEROES, GYM, TV/MOVIES, NURSING HOMES, CS, LANDLORD, POLICE 99 & WWM QUIZ
  // =====================================================================
  const mvHeroSel = target.getAttribute('data-mv-select-hero');
  if (mvHeroSel) {
    audio.playClick();
    ui.heroPowerCharId = mvHeroSel;
    renderView();
    return;
  }

  const mvToggleSq = target.getAttribute('data-mv-toggle-squad');
  if (mvToggleSq) {
    const res = toggleHeroSquadMember(state, mvToggleSq);
    if (!res.ok) {
      audio.playWarning();
      toast(`⚠️ ${res.error}`);
    } else {
      audio.playSpark();
      saveState(state);
      syncCoopPush('Updated 3v3 Hero Squad');
      renderView();
    }
    return;
  }

  const mvAssignPow = target.getAttribute('data-mv-assign-power');
  if (mvAssignPow) {
    const [cid, pid] = mvAssignPow.split(':');
    const res = assignHeroPower(state, cid, pid);
    if (res.ok) {
      audio.playSuccess();
      saveState(state);
      syncCoopPush(`${res.charName} awakened ${res.power.name}`);
      toast(`${res.power.icon} ${res.charName} awakened ${res.power.name}!`);
      renderView();
    }
    return;
  }

  const mvGymId = target.getAttribute('data-mv-gym');
  if (mvGymId) {
    const res = runGymWorkout(state, mvGymId);
    if (!res.ok) {
      audio.playWarning();
      toast(`⚠️ ${res.error}`);
    } else {
      audio.playSuccess();
      screenAuraFlash('emerald');
      burstThemedParticles('emerald', window.innerWidth * 0.5, window.innerHeight * 0.36, 16);
      saveState(state);
      syncCoopPush(`Gym: ${res.workout.title}`);
      toast(`${res.workout.icon} ${res.workout.title} complete! Physical Power: ${res.gymPower}`);
      renderView();
    }
    return;
  }

  const mvHeroMissionId = target.getAttribute('data-mv-hero-mission');
  if (mvHeroMissionId) {
    const res = runHeroMission(state, mvHeroMissionId);
    if (res.ok) {
      if (res.victory) {
        audio.playSuccess();
        screenAuraFlash('gold');
        burstThemedParticles('gold', window.innerWidth * 0.5, window.innerHeight * 0.34, 24);
      } else {
        audio.playClick();
      }
      showCompletionRibbon({
        badge: res.victory ? '🦸 SUPERHERO VICTORY!' : '🦸 HEROIC SCRAMBLE',
        title: res.mission.title,
        chips: [`+$${res.payout.toLocaleString()}`, `+${res.repGain} Rep`, `Squad Power ${res.squadPower}`],
        theme: res.victory ? 'gold' : 'violet'
      });
      saveState(state);
      syncCoopPush(`Hero Mission: ${res.mission.title}`);
      renderView();
    }
    return;
  }

  const mvProduceTvId = target.getAttribute('data-mv-produce-tv');
  if (mvProduceTvId) {
    const res = produceTvOrMovieShow(state, mvProduceTvId);
    if (!res.ok) {
      audio.playWarning();
      toast(`⚠️ ${res.error}`);
    } else {
      audio.playSuccess();
      screenAuraFlash('gold');
      burstThemedParticles('gold', window.innerWidth * 0.5, window.innerHeight * 0.35, 22);
      showCompletionRibbon({
        badge: `${res.format.icon} ${res.format.category.toUpperCase()} PREMIERE`,
        title: res.format.name,
        chips: [`Score ${res.record.quality}/100`, `Gross $${res.record.gross.toLocaleString()}`, `Net ${res.record.net >= 0 ? '+' : ''}$${res.record.net.toLocaleString()}`],
        theme: 'gold'
      });
      saveState(state);
      syncCoopPush(`Premiered ${res.format.name}`);
      renderView();
    }
    return;
  }

  if (target.hasAttribute('data-mv-upgrade-nh')) {
    const res = upgradeNursingHome(state);
    if (!res.ok) {
      audio.playWarning();
      toast(`⚠️ ${res.error}`);
    } else {
      audio.playSuccess();
      screenAuraFlash('emerald');
      burstThemedParticles('emerald', window.innerWidth * 0.5, window.innerHeight * 0.35, 22);
      showCompletionRibbon({
        badge: '🏥 COMPASSIONATE CARE OPENED!',
        title: res.tier.name,
        chips: [`+$${res.tier.weeklyIncome}/wk`, `🕊️ +${res.tier.consciencePerWeek} Conscience/wk`],
        theme: 'emerald'
      });
      saveState(state);
      syncCoopPush(`Built ${res.tier.name}`);
      renderView();
    }
    return;
  }

  const mvShipSoftId = target.getAttribute('data-mv-ship-soft');
  if (mvShipSoftId) {
    const res = shipSoftwareProduct(state, mvShipSoftId);
    if (!res.ok) {
      audio.playWarning();
      toast(`⚠️ ${res.error}`);
    } else {
      audio.playSuccess();
      screenAuraFlash('violet');
      burstThemedParticles('violet', window.innerWidth * 0.5, window.innerHeight * 0.35, 20);
      showCompletionRibbon({
        badge: '💻 SOFTWARE SHIPPED · ZERO BUGS!',
        title: res.prod.name,
        chips: [`+$${res.payout.toLocaleString()}`, `SaaS MRR $${res.weeklySaas}/wk`],
        theme: 'violet'
      });
      saveState(state);
      syncCoopPush(`Shipped ${res.prod.name}`);
      renderView();
    }
    return;
  }

  const mvBuyPropId = target.getAttribute('data-mv-buy-prop');
  if (mvBuyPropId) {
    const res = buyRealEstateProperty(state, mvBuyPropId);
    if (!res.ok) {
      audio.playWarning();
      toast(`⚠️ ${res.error}`);
    } else {
      audio.playSuccess();
      screenAuraFlash('gold');
      burstThemedParticles('gold', window.innerWidth * 0.5, window.innerHeight * 0.35, 20);
      showCompletionRibbon({
        badge: `🏠 NEW GLOBAL PROPERTY · ${res.prop.flag}`,
        title: res.prop.name,
        chips: [res.prop.city, `+$${res.prop.fairRent}/wk Fair Rent`],
        theme: 'gold'
      });
      saveState(state);
      syncCoopPush(`Bought ${res.prop.name}`);
      renderView();
    }
    return;
  }

  const mvToggleRentId = target.getAttribute('data-mv-toggle-rent');
  if (mvToggleRentId) {
    const res = togglePropertyRentMode(state, mvToggleRentId);
    if (res.ok) {
      audio.playClick();
      saveState(state);
      toast(
        res.fairRent
          ? `💛 ${res.prop.city} set to Fair Rent ($${res.prop.fairRent}/wk + Good Conscience!)`
          : `💸 ${res.prop.city} set to Luxury Rent ($${res.prop.luxuryRent}/wk)`
      );
      renderView();
    }
    return;
  }

  const mvTripPropId = target.getAttribute('data-mv-trip');
  if (mvTripPropId) {
    const res = takeRomanticTrip(state, mvTripPropId);
    if (res.ok) {
      audio.playSuccess();
      screenAuraFlash('gold');
      burstThemedParticles('gold', window.innerWidth * 0.5, window.innerHeight * 0.35, 22);
      showCompletionRibbon({
        badge: `✈️ DREAM GETAWAY · ${res.prop.flag}`,
        title: `${res.prop.city} — Stamina 100%!`,
        chips: ['♥ Couple Synergy +10%', '⚡ Stamina Restored', '🌿 Cast Fatigue -24'],
        theme: 'gold'
      });
      saveState(state);
      syncCoopPush(`Romantic Trip to ${res.prop.city}`);
      renderView();
    }
    return;
  }

  const mvOrgSpec = target.getAttribute('data-mv-org-op');
  if (mvOrgSpec) {
    const [kind, opId] = mvOrgSpec.split(':');
    const res = runPoliceOrCrimeOp(state, opId, kind);
    if (res.ok) {
      if (kind === 'police') {
        audio.playSuccess();
        screenAuraFlash('emerald');
      } else {
        audio.playWarning();
      }
      showCompletionRibbon({
        badge: kind === 'police' ? '🚔 NOICE! PRECINCT 99 CASE CLOSED!' : '🕶️ UNDERWORLD SCHEME EXECUTED',
        title: res.op.name,
        chips: [`+$${res.op.payout.toLocaleString()}`, `Conscience ${res.op.conscience > 0 ? '+' : ''}${res.op.conscience}`, `Heat ${res.op.heatDelta > 0 ? '+' : ''}${res.op.heatDelta}`],
        theme: kind === 'police' ? 'emerald' : 'crimson'
      });
      saveState(state);
      syncCoopPush(`${kind === 'police' ? 'Precinct 99' : 'Syndicate'}: ${res.op.name}`);
      renderView();
    }
    return;
  }

  if (target.hasAttribute('data-mv-open-quiz')) {
    voice.stop();
    audio.playSpark();
    const shuffled = pickFreshMillionaireQuestions(5);
    ui.millionaireQuiz = {
      questions: shuffled,
      step: 0,
      lifelines: { fifty: true, audience: true, wife: true },
      eliminated: [],
      lifelineNote: '',
      finished: false,
      wonGrand: false,
      wonAmount: 0,
      repGain: 0,
      finishNote: ''
    };
    if (getMinigameAssists().autoFullscreen) enterFullscreen().catch(() => {});
    openModal(renderMillionaireQuizModal(state, ui.millionaireQuiz));
    return;
  }

  const quizLife = target.getAttribute('data-mv-quiz-life');
  if (quizLife && ui.millionaireQuiz && !ui.millionaireQuiz.finished) {
    const q = ui.millionaireQuiz;
    const item = q.questions[q.step];
    if (quizLife === 'fifty' && q.lifelines.fifty) {
      q.lifelines.fifty = false;
      const wrongIdxs = [0, 1, 2, 3].filter((i) => i !== item.answer).sort(() => Math.random() - 0.5);
      q.eliminated = wrongIdxs.slice(0, 2);
      q.lifelineNote = '✂️ 50:50 Joker activated — two wrong answers vanished from the spotlight!';
      audio.playSpark();
    } else if (quizLife === 'audience' && q.lifelines.audience) {
      q.lifelines.audience = false;
      const letter = ['A', 'B', 'C', 'D'][item.answer];
      q.lifelineNote = `📊 Studio Audience Poll: 74% voted for ${letter}! (One guy in the back shouted "PIVOT!" and voted randomly.)`;
      audio.playSpark();
    } else if (quizLife === 'wife' && q.lifelines.wife) {
      q.lifelines.wife = false;
      q.lifelineNote = item.wifeHint;
      audio.playSuccess();
    }
    openModal(renderMillionaireQuizModal(state, q));
    return;
  }

  if (target.hasAttribute('data-mv-quiz-walk') && ui.millionaireQuiz && !ui.millionaireQuiz.finished) {
    const q = ui.millionaireQuiz;
    const banked = q.step > 0 ? MILLIONAIRE_LADDER[q.step - 1] : 0;
    q.finished = true;
    q.wonAmount = banked;
    q.repGain = Math.max(2, q.step * 2);
    q.finishNote = `Smart call! You locked in $${banked.toLocaleString()} and walked off the Wer-Wird-Millionär stage to roaring applause!`;
    state.cash += banked;
    state.reputation += q.repGain;
    const mv = ensureMegaVentures(state);
    if (banked > (mv.quizBestPrize || 0)) mv.quizBestPrize = banked;
    audio.playSuccess();
    saveState(state);
    syncCoopPush(`Millionaire Chair Walk-Away: $${banked}`);
    renderView();
    openModal(renderMillionaireQuizModal(state, q));
    return;
  }

  const quizAnsRaw = target.getAttribute('data-mv-quiz-ans');
  if (quizAnsRaw !== null && quizAnsRaw !== undefined && ui.millionaireQuiz && !ui.millionaireQuiz.finished) {
    const q = ui.millionaireQuiz;
    const item = q.questions[q.step];
    const picked = Number(quizAnsRaw);
    if (picked === item.answer) {
      audio.playSuccess();
      q.step += 1;
      q.eliminated = [];
      q.lifelineNote = '';
      if (q.step >= q.questions.length) {
        const grand = MILLIONAIRE_LADDER[MILLIONAIRE_LADDER.length - 1];
        q.finished = true;
        q.wonGrand = true;
        q.wonAmount = grand;
        q.repGain = 14;
        q.finishNote = `UNBELIEVABLE! 5/5 PERFECT RUN!! Confetti pours over the blue quiz chair as you take home the $${grand.toLocaleString()} Grand Prize! Namit gid!!`;
        state.cash += grand;
        state.reputation += q.repGain;
        const mv = ensureMegaVentures(state);
        if (grand > (mv.quizBestPrize || 0)) mv.quizBestPrize = grand;
        screenAuraFlash('gold');
        burstThemedParticles('gold', window.innerWidth * 0.5, window.innerHeight * 0.34, 28);
        saveState(state);
        syncCoopPush(`Millionaire Quiz Champion! +$${grand}`);
        renderView();
      }
    } else {
      audio.playWarning();
      const consolation = q.step >= 2 ? 250 : 0;
      const rightLetter = ['A', 'B', 'C', 'D'][item.answer];
      q.finished = true;
      q.wonAmount = consolation;
      q.repGain = Math.max(1, q.step);
      q.finishNote = `Oooh, so close! The right answer was ${rightLetter}: "${item.options[item.answer]}". ${consolation > 0 ? `You still take home the $${consolation} safety net!` : 'Better luck next round—try calling your nurse wife!'}`;
      if (consolation > 0) state.cash += consolation;
      state.reputation += q.repGain;
      saveState(state);
      renderView();
    }
    openModal(renderMillionaireQuizModal(state, q));
    return;
  }

  if (target.hasAttribute('data-save-gm-brand')) {
    const leagueName = document.getElementById('gm-league-name')?.value || state.empire.mygm.leagueName;
    const brandStyle = document.getElementById('gm-brand-style')?.value || state.empire.mygm.brandStyle;
    updateWrestlingBrand(state, { leagueName, brandStyle });
    syncCoopPush(`Updated Wrestling Brand: ${leagueName}`);
    audio.playSuccess();
    toast(`🤼 Saved promotion "${state.empire.mygm.leagueName}"!`);
    renderView();
    return;
  }

  const buyTitleId = target.getAttribute('data-buy-gm-title');
  if (buyTitleId) {
    const res = buyWrestlingTitle(state, buyTitleId);
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      audio.playBossFanfare();
      triggerBossCelebration(`🏆 NEW BELT: ${res.def.name.toUpperCase()}!`);
      syncCoopPush(`Commissioned ${res.def.name}`);
      toast(`🏆 Commissioned the ${res.def.name}!`);
      renderView();
      pulseHudMetric('#hud-pill-cash');
    }
    return;
  }

  const upgGmId = target.getAttribute('data-upgrade-gm');
  if (upgGmId) {
    const res = upgradeWrestlingAsset(state, upgGmId);
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      audio.playSuccess();
      syncCoopPush(`Upgraded ${res.def.name} to Lv ${res.newLevel}`);
      toast(`🏟️ Upgraded ${res.def.name} to Lv ${res.newLevel}!`);
      renderView();
      pulseHudMetric('#hud-pill-cash');
    }
    return;
  }

  const alignId = target.getAttribute('data-toggle-gm-align');
  if (alignId) {
    const nextAlign = toggleCastAlignment(state, alignId);
    syncCoopPush(`Flipped ${getCharDef(alignId)?.name} to ${nextAlign}`);
    audio.playClick();
    toast(`${nextAlign === 'heel' ? '😈' : '🌟'} ${getCharDef(alignId)?.name} is now a ${nextAlign.toUpperCase()}!`);
    renderView();
    return;
  }

  const gmRec = target.getAttribute('data-gm-book-rec');
  if (gmRec) {
    const [slotKind, recA, recB] = gmRec.split(':');
    if (slotKind === 'opener') {
      ui.gmOpenerA = recA;
      ui.gmOpenerB = recB;
    } else {
      ui.gmMainA = recA;
      ui.gmMainB = recB;
    }
    audio.playSpark();
    toast(`⚡ Booked Dream Match (${getCharDef(recA)?.name?.split(' ')[0]} vs ${getCharDef(recB)?.name?.split(' ')[0]}) as ${slotKind === 'opener' ? 'Opener' : 'Main Event'}!`);
    renderView();
    return;
  }

  const restId = target.getAttribute('data-gm-rest-star');
  if (restId) {
    const res = restWrestlerInMyGM(state, restId);
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      audio.playSuccess();
      toast(`🩺 ${getCharDef(restId)?.name?.split(' ')[0]} recovered to ${res.stamina}% Stamina (-$${res.cost})!`);
      renderView();
      pulseHudMetric('#hud-pill-cash');
    }
    return;
  }

  const showFmt = target.getAttribute('data-select-show-format');
  if (showFmt) {
    audio.playClick();
    ui.showFormatId = showFmt;
    renderView();
    return;
  }

  if (target.hasAttribute('data-upgrade-game-engine')) {
    const res = upgradeGameEngine(state);
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      audio.playBossFanfare();
      syncCoopPush(`Upgraded Velvet Engine to v${res.newLevel}.0`);
      toast(`⚡ Velvet Engine upgraded to v${res.newLevel}.0!`);
      renderView();
      pulseHudMetric('#hud-pill-cash');
    }
    return;
  }

  const selectClub = target.getAttribute('data-select-club');
  if (selectClub) {
    audio.playClick();
    ui.clubDisciplineId = selectClub;
    renderView();
    return;
  }

  const foundClubId = target.getAttribute('data-found-club');
  if (foundClubId) {
    const teamName = document.getElementById('emp-club-name')?.value || '';
    const res = foundClub(state, { disciplineId: foundClubId, teamName });
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      audio.playBossFanfare();
      triggerBossCelebration(`${res.def.icon} FOUNDED ${res.club.teamName.toUpperCase()}!`);
      syncCoopPush(`Founded ${res.club.teamName}`);
      toast(`${res.def.icon} Founded ${res.club.teamName}! Train skillsets & compete!`);
      renderView();
      pulseHudMetric('#hud-pill-cash');
    }
    return;
  }

  const trainRaw = target.getAttribute('data-train-club');
  if (trainRaw) {
    const [disciplineId, skillId] = trainRaw.split(':');
    const res = trainClubSkill(state, { disciplineId, skillId });
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      celebrateTask({
        badge: '⚡ SKILL TRAINED',
        title: res.skillLabel,
        chips: [`+${res.gain} Skill`, `Now ${res.newValue}`],
        category: 'empire',
        theme: 'emerald',
        sound: 'streak',
        rumble: 'tap'
      });
      syncCoopPush(`Trained ${res.skillLabel} (+${res.gain})`);
      toast(`✦ Trained ${res.skillLabel} +${res.gain} (Now ${res.newValue})!`);
      renderView();
      pulseHudMetric('#hud-pill-cash');
    }
    return;
  }

  const coachClubId = target.getAttribute('data-upgrade-club-coach');
  if (coachClubId) {
    const res = upgradeClubCoach(state, coachClubId);
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      audio.playSuccess();
      syncCoopPush(`Upgraded club analysts to Lv ${res.newLevel}`);
      toast(`📋 Analysts & Coaches upgraded to Lv ${res.newLevel}!`);
      renderView();
      pulseHudMetric('#hud-pill-cash');
    }
    return;
  }

  // Launch Live Topic Knowledge Briefing Quiz before executing Empire venture!
  const quizPillar = target.getAttribute('data-launch-empire-quiz');
  if (quizPillar) {
    if (getActiveActionsLeft(state) <= 0) {
      audio.playWarning();
      toast(`${getActivePlayerObj(state).name} has no work slots left this week!`);
      return;
    }

    if (quizPillar === 'mygm') {
      const openerA = document.getElementById('gm-opener-a')?.value || ui.gmOpenerA;
      const openerB = document.getElementById('gm-opener-b')?.value || ui.gmOpenerB;
      const openerStip = document.getElementById('gm-opener-stip')?.value || ui.gmOpenerStip;
      const promoType = document.getElementById('gm-promo-type')?.value || ui.gmPromoType;
      const promoSpeaker = document.getElementById('gm-promo-speaker')?.value || ui.gmPromoSpeaker;
      const promoTarget = document.getElementById('gm-promo-target')?.value || ui.gmPromoTarget;
      const mainA = document.getElementById('gm-main-a')?.value || ui.gmMainA;
      const mainB = document.getElementById('gm-main-b')?.value || ui.gmMainB;
      const mainStip = document.getElementById('gm-main-stip')?.value || ui.gmMainStip;
      const titleId = document.getElementById('gm-main-title')?.value || '';
      if (openerA === openerB || mainA === mainB) {
        audio.playWarning();
        toast('Pick two different performers for each wrestling match!');
        return;
      }
      const stipCost =
        (WRESTLING_STIPULATIONS.find((s) => s.id === openerStip)?.cost || 0) +
        (WRESTLING_STIPULATIONS.find((s) => s.id === mainStip)?.cost || 0);
      if (state.cash < stipCost) {
        audio.playWarning();
        toast(`Need $${stipCost} to fund those match stipulations!`);
        return;
      }
      startPrepQuiz({
        topic: 'mygm',
        title: `${state.empire.mygm.leagueName} — Booking Room Briefing`,
        onFinish: (quizResult) =>
          runMyGMShow(state, {
            openerA,
            openerB,
            openerStip,
            promoType,
            promoSpeaker,
            promoTarget,
            mainA,
            mainB,
            mainStip,
            titleId,
            quizResult
          })
      });
    } else if (quizPillar === 'shows') {
      const fmt = SHOW_FORMATS.find((f) => f.id === ui.showFormatId) || SHOW_FORMATS[0];
      if (state.cash < fmt.cost) {
        audio.playWarning();
        toast(`Need $${fmt.cost} budget to produce "${fmt.name}"!`);
        return;
      }
      const showTitle = document.getElementById('emp-show-title')?.value || '';
      const hostId = document.getElementById('emp-show-host')?.value || ui.showHostId;
      const starAId = document.getElementById('emp-show-stara')?.value || ui.showStarAId;
      const starBId = document.getElementById('emp-show-starb')?.value || ui.showStarBId;
      startPrepQuiz({
        topic: fmt.quizTopic,
        title: `${fmt.name} — Pre-Shoot Crew Briefing`,
        onFinish: (quizResult) =>
          runStudioShow(state, { formatId: fmt.id, hostId, starAId, starBId, showTitle, quizResult })
      });
    } else if (quizPillar === 'gamemaker') {
      const platformId = document.getElementById('gm-game-platform')?.value || ui.gamePlatformId;
      const plat = GAME_PLATFORMS.find((p) => p.id === platformId) || GAME_PLATFORMS[0];
      if (state.cash < plat.cost) {
        audio.playWarning();
        toast(`Need $${plat.cost} dev budget for ${plat.name}!`);
        return;
      }
      const title = document.getElementById('gm-game-title')?.value || '';
      const genreId = document.getElementById('gm-game-genre')?.value || ui.gameGenreId;
      const voiceAId = document.getElementById('gm-game-voicea')?.value || ui.gameVoiceA;
      const voiceBId = document.getElementById('gm-game-voiceb')?.value || ui.gameVoiceB;
      const sliders = { ...ui.gameSliders };
      startPrepQuiz({
        topic: 'gamemaker',
        title: `${state.empire.gamemaker.studioName} — Dev Team Design Review`,
        onFinish: (quizResult) =>
          releaseIndieGame(state, { title, genreId, platformId, sliders, voiceAId, voiceBId, quizResult })
      });
    } else if (quizPillar === 'clubs') {
      const def = CLUB_DISCIPLINES.find((d) => d.id === ui.clubDisciplineId) || CLUB_DISCIPLINES[0];
      if (!state.empire.clubs[def.id]) {
        audio.playWarning();
        toast(`Found your ${def.name} franchise first!`);
        return;
      }
      if (state.cash < def.entryFee) {
        audio.playWarning();
        toast(`Need $${def.entryFee} tournament entry fee!`);
        return;
      }
      const rivalIdx = Number(document.getElementById('emp-club-rival')?.value ?? ui.clubRivalIdx ?? 0);
      startPrepQuiz({
        topic: def.quizTopic,
        title: `${state.empire.clubs[def.id].teamName} — Pre-Match Coach Briefing`,
        onFinish: (quizResult) => playClubTournament(state, { disciplineId: def.id, rivalIdx, quizResult })
      });
    }
    return;
  }

  // Quiz Answer & Next Question Buttons
  const qAns = target.getAttribute('data-quiz-answer');
  if (qAns !== null) {
    submitQuizAnswer(Number(qAns));
    return;
  }
  if (target.hasAttribute('data-quiz-next')) {
    advanceQuizStep();
    return;
  }

  // =====================================================================
  // EXPRESS AUTO-WEEK / DETAIL MODE TOGGLE & CREATOR STUDIO HANDLERS
  // =====================================================================
  if (target.hasAttribute('data-toggle-detail-mode')) {
    if (!state.playPrefs) state.playPrefs = { detailMode: 'detailed', minigameMode: 'play', tvMode: false, autoFocus: 'balanced' };
    state.playPrefs.detailMode = state.playPrefs.detailMode === 'express' ? 'detailed' : 'express';
    saveState(state);
    syncCoopPush(`Quiz mode: ${state.playPrefs.detailMode}`);
    audio.playClick();
    toast(
      state.playPrefs.detailMode === 'express'
        ? '⚡ Express Mode ON — Crew briefings auto-resolve from your Topic IQ!'
        : '🎙️ Detailed Mode ON — Live 3-question Crew Briefing Quizzes active!'
    );
    renderView();
    return;
  }

  const simWeeks = target.getAttribute('data-express-sim');
  if (simWeeks) {
    const weeksCount = Math.max(1, Math.min(4, Number(simWeeks) || 1));
    const focus = document.getElementById('hub-auto-focus')?.value || state.playPrefs?.autoFocus || 'balanced';
    if (!state.playPrefs) state.playPrefs = { detailMode: 'detailed', minigameMode: 'play', tvMode: false, autoFocus: focus };
    state.playPrefs.autoFocus = focus;
    const autoResolved =
      (state.pendingCharReactions || []).length > 0
        ? runDailyAutoReactionSweep({
            forceEndOfDay: true,
            triggerReason: 'Express Sim End-of-Day',
            showModal: false
          })
        : [];
    const digest = autoPlayWeeks(state, { focus, weeksCount });
    if (autoResolved.length > 0 && Array.isArray(digest.highlights)) {
      autoResolved.forEach((r) => {
        digest.highlights.unshift(`🌙 ${r.charName} auto-reacted (${r.leanShort}) before fast-forward.`);
      });
    }
    celebrateTask({
      badge: weeksCount > 1 ? `⏩ ${weeksCount}-WEEK SEASON SIMMED` : '⚡ AUTO-WEEK COMPLETE',
      title: `Arrived at Week ${digest.endWeek} (${digest.season})`,
      chips: [`${digest.cashDelta >= 0 ? '+' : '-'}$${Math.abs(digest.cashDelta).toLocaleString()}`, `${digest.repDelta >= 0 ? '+' : ''}${digest.repDelta} Rep`],
      category: 'studio',
      theme: 'gold',
      sound: 'trophy',
      rumble: 'big'
    });
    syncCoopPush(`Auto-simmed ${weeksCount} week(s) → Wk ${digest.endWeek}`);
    openModal(renderExpressDigestModal(digest));
    renderView();
    pulseHudMetric('#hud-pill-cash');
    pulseHudMetric('#hud-pill-rep');
    return;
  }

  const crSub = target.getAttribute('data-creator-subtab');
  if (crSub) {
    audio.playClick();
    ui.creatorSubTab = crSub;
    renderView();
    return;
  }

  // Creator Studio: Choose Fair Specialized Archetype Preset
  const specPick = target.getAttribute('data-select-char-spec');
  if (specPick) {
    const sp = getSpecializationDef(specPick);
    const draftName = document.getElementById('cr-char-name')?.value || '';
    const draftOrigin = document.getElementById('cr-char-origin')?.value || '';
    const draftTagline = document.getElementById('cr-char-tagline')?.value || '';
    const draftQuote = document.getElementById('cr-char-quote')?.value || '';
    ui.creatorCharSpec = sp.id;
    ui.creatorCharStats = { ...sp.stats };
    audio.playClick();
    renderView();
    if (draftName) { const el = document.getElementById('cr-char-name'); if (el) el.value = draftName; }
    if (draftOrigin) { const el = document.getElementById('cr-char-origin'); if (el) el.value = draftOrigin; }
    if (draftTagline) { const el = document.getElementById('cr-char-tagline'); if (el) el.value = draftTagline; }
    if (draftQuote) { const el = document.getElementById('cr-char-quote'); if (el) el.value = draftQuote; }
    return;
  }

  // Creator Studio: Load a Basic Character Stat Variant into the Custom Character sliders
  const creatorBasicVar = target.getAttribute('data-creator-basic-variant');
  if (creatorBasicVar) {
    const bv = getCharacterVariantDef(creatorBasicVar);
    const draftName2 = document.getElementById('cr-char-name')?.value || '';
    const draftOrigin2 = document.getElementById('cr-char-origin')?.value || '';
    const draftTagline2 = document.getElementById('cr-char-tagline')?.value || '';
    const draftQuote2 = document.getElementById('cr-char-quote')?.value || '';
    ui.creatorCharStats = { ...bv.stats };
    audio.playClick();
    renderView();
    if (draftName2) { const el = document.getElementById('cr-char-name'); if (el) el.value = draftName2; }
    if (draftOrigin2) { const el = document.getElementById('cr-char-origin'); if (el) el.value = draftOrigin2; }
    if (draftTagline2) { const el = document.getElementById('cr-char-tagline'); if (el) el.value = draftTagline2; }
    if (draftQuote2) { const el = document.getElementById('cr-char-quote'); if (el) el.value = draftQuote2; }
    toast(`🧬 Seeded sliders with Basic Variant: ${bv.icon} ${bv.label}!`);
    return;
  }

  // Creator Studio: Auto-Balance Stats to Fair 415-Point Cap
  if (target.hasAttribute('data-autobalance-char')) {
    const raw = {
      vocals: Number(document.getElementById('cr-char-vocals')?.value || ui.creatorCharStats.vocals),
      acting: Number(document.getElementById('cr-char-acting')?.value || ui.creatorCharStats.acting),
      stagePresence: Number(document.getElementById('cr-char-presence')?.value || ui.creatorCharStats.stagePresence),
      dance: Number(document.getElementById('cr-char-dance')?.value || ui.creatorCharStats.dance),
      reliability: Number(document.getElementById('cr-char-reliability')?.value || ui.creatorCharStats.reliability)
    };
    const { stats, total } = balanceCustomStats(raw, CUSTOM_STAT_BUDGET);
    ui.creatorCharStats = { ...stats };
    const idMap = {
      vocals: 'cr-char-vocals',
      acting: 'cr-char-acting',
      stagePresence: 'cr-char-presence',
      dance: 'cr-char-dance',
      reliability: 'cr-char-reliability'
    };
    Object.entries(idMap).forEach(([k, id]) => {
      const el = document.getElementById(id);
      if (el) el.value = String(stats[k]);
    });
    const countEl = document.getElementById('cr-budget-count');
    const pillEl = document.getElementById('cr-budget-pill');
    if (countEl) {
      countEl.textContent = `${total} / ${CUSTOM_STAT_BUDGET} pts`;
      countEl.className = 'tag tag-gold';
    }
    if (pillEl) {
      pillEl.textContent = `★ Fair Specialist (${total}/${CUSTOM_STAT_BUDGET} pts)`;
      pillEl.className = 'tag tag-emerald';
    }
    audio.playClick();
    toast(`⚖️ Balanced cleanly to ${total}/${CUSTOM_STAT_BUDGET} pts while preserving your peak specialization!`);
    return;
  }

  if (target.hasAttribute('data-create-custom-char')) {
    const res = createCustomCharacter(state, {
      name: document.getElementById('cr-char-name')?.value,
      age: document.getElementById('cr-char-age')?.value,
      gender: document.getElementById('cr-char-gender')?.value,
      specialization: ui.creatorCharSpec,
      role: document.getElementById('cr-char-role')?.value,
      origin: document.getElementById('cr-char-origin')?.value,
      voicePreset: document.getElementById('cr-char-voice')?.value,
      powerDynamic: document.getElementById('cr-char-dynamic')?.value,
      traits: document.getElementById('cr-char-traits')?.value,
      tagline: document.getElementById('cr-char-tagline')?.value,
      openingQuote: document.getElementById('cr-char-quote')?.value,
      vocals: document.getElementById('cr-char-vocals')?.value,
      acting: document.getElementById('cr-char-acting')?.value,
      stagePresence: document.getElementById('cr-char-presence')?.value,
      dance: document.getElementById('cr-char-dance')?.value,
      reliability: document.getElementById('cr-char-reliability')?.value,
      portrait: ui.creatorCharPortrait || '',
      startSigned: Boolean(document.getElementById('cr-char-signed')?.checked)
    });
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      ui.creatorCharPortrait = '';
      celebrateTask({
        badge: `${res.spec.icon} NEW SPECIALIST CREATED`,
        title: `${res.raw.name} (${res.spec.label})`,
        chips: [res.spec.perkLabel, '$0 Founder Retainer', 'Lv.3 Craft Mastery'],
        category: 'creator',
        theme: 'violet',
        sound: 'create',
        rumble: 'big'
      });
      syncCoopPush(`Created custom specialist ${res.raw.name} (${res.spec.label})`);
      toast(`✨ ${res.raw.name} joined with ${res.spec.perkLabel}!`);
      renderView();
    }
    return;
  }

  if (target.hasAttribute('data-create-custom-loc')) {
    const res = createCustomLocation(state, {
      name: document.getElementById('cr-loc-name')?.value,
      subtitle: document.getElementById('cr-loc-subtitle')?.value,
      capacity: document.getElementById('cr-loc-cap')?.value,
      weeklyOverhead: document.getElementById('cr-loc-over')?.value,
      ticketMultiplier: document.getElementById('cr-loc-mult')?.value,
      perk: document.getElementById('cr-loc-perk')?.value,
      bg: ui.creatorLocBackdrop || document.getElementById('cr-loc-bg-preset')?.value,
      activateNow: Boolean(document.getElementById('cr-loc-activate')?.checked)
    });
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      ui.creatorLocBackdrop = '';
      audio.playBossFanfare();
      triggerBossCelebration(`🏛️ NEW LOCATION: ${res.loc.name.toUpperCase()}!`);
      syncCoopPush(`Built location ${res.loc.name}`);
      toast(`🏛️ "${res.loc.name}" added to your world!`);
      renderView();
    }
    return;
  }

  const activateVenueId = target.getAttribute('data-activate-venue');
  if (activateVenueId) {
    const res = activateVenueById(state, activateVenueId);
    if (!res.error) {
      audio.playSuccess();
      syncCoopPush(`Moved studio to ${res.venue.name}`);
      toast(`🏛️ Active studio location switched to "${res.venue.name}"!`);
      renderView();
    }
    return;
  }

  if (target.hasAttribute('data-create-custom-show')) {
    const res = createCustomShow(state, {
      name: document.getElementById('cr-show-name')?.value,
      badge: document.getElementById('cr-show-badge')?.value,
      quizTopic: document.getElementById('cr-show-topic')?.value,
      cost: document.getElementById('cr-show-cost')?.value,
      basePayout: document.getElementById('cr-show-payout')?.value,
      desc: document.getElementById('cr-show-desc')?.value
    });
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      audio.playBossFanfare();
      syncCoopPush(`Created show "${res.sh.name}"`);
      toast(`🎬 "${res.sh.name}" is now playable in Casting & After-Dark + Live Events!`);
      renderView();
    }
    return;
  }

  if (target.hasAttribute('data-create-custom-stage')) {
    const res = createCustomStageSet(state, {
      name: document.getElementById('cr-stage-name')?.value,
      desc: document.getElementById('cr-stage-desc')?.value,
      cost: document.getElementById('cr-stage-cost')?.value,
      visualBonus: document.getElementById('cr-stage-vis')?.value,
      chemistryBonus: document.getElementById('cr-stage-chem')?.value
    });
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      audio.playBossFanfare();
      syncCoopPush(`Created stage set "${res.st.name}"`);
      toast(`🎭 "${res.st.name}" added to Musicals Stage Sets!`);
      renderView();
    }
    return;
  }

  if (target.hasAttribute('data-create-custom-role')) {
    const res = createCustomRole(state, {
      name: document.getElementById('cr-role-name')?.value,
      client: document.getElementById('cr-role-client')?.value,
      desc: document.getElementById('cr-role-desc')?.value,
      primaryStat: document.getElementById('cr-role-stat')?.value,
      payout: document.getElementById('cr-role-payout')?.value,
      rolesNeeded: document.getElementById('cr-role-count')?.value
    });
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      audio.playBossFanfare();
      syncCoopPush(`Created role "${res.role.name}"`);
      toast(`💼 Role "${res.role.name}" added + live Casting Brief published!`);
      renderView();
    }
    return;
  }

  if (target.hasAttribute('data-create-custom-disc')) {
    const res = createCustomDiscipline(state, {
      name: document.getElementById('cr-disc-name')?.value,
      icon: document.getElementById('cr-disc-icon')?.value,
      category: document.getElementById('cr-disc-cat')?.value,
      quizTopic: document.getElementById('cr-disc-topic')?.value,
      skill1: document.getElementById('cr-disc-s1')?.value,
      skill2: document.getElementById('cr-disc-s2')?.value,
      skill3: document.getElementById('cr-disc-s3')?.value,
      skill4: document.getElementById('cr-disc-s4')?.value
    });
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      audio.playBossFanfare();
      syncCoopPush(`Created custom league "${res.disc.name}"`);
      toast(`${res.disc.icon} League "${res.disc.name}" is now live in Sports & Esports!`);
      renderView();
    }
    return;
  }

  const delRaw = target.getAttribute('data-delete-custom');
  if (delRaw) {
    const [cat, id] = delRaw.split(':');
    deleteCustomItem(state, cat, id);
    syncCoopPush(`Removed custom item`);
    audio.playClick();
    toast('Removed custom creation.');
    renderView();
    return;
  }

  if (target.hasAttribute('data-export-world')) {
    const json = exportWorldBlueprint(state);
    const box = document.getElementById('cr-world-json');
    if (box) box.value = json;
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(json).catch(() => {});
    audio.playSuccess();
    toast('📤 World Blueprint JSON exported & copied to clipboard!');
    return;
  }

  if (target.hasAttribute('data-import-world')) {
    const txt = document.getElementById('cr-world-json')?.value || '';
    const res = importWorldBlueprint(state, txt);
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      audio.playBossFanfare();
      syncCoopPush(`Imported ${res.importedCount} custom creations`);
      toast(`📥 Imported ${res.importedCount} custom items into your live game!`);
      renderView();
    }
    return;
  }

  // =====================================================================
  // PERSONAL STORY CHAPTERS, THREESOME/TRIAD DATES, GROUP MEETINGS & BANDS
  // =====================================================================
  const storyCharId = target.getAttribute('data-start-story');
  if (storyCharId) {
    audio.playSpark();
    const cDef = getCharDef(storyCharId);
    const bond = getCharBond(state, storyCharId);
    const ch = buildPersonalStoryChapter(cDef, bond, state.roster[storyCharId], getActivePlayerObj(state).name);
    openModal(renderPersonalStoryModal(state, storyCharId, null, { speakingCharId: voice.speakingCharId, mode: voice.mode }));
    voice.speak(storyCharId, ch.prompt);
    return;
  }

  const storyChoiceRaw = target.getAttribute('data-story-choice');
  if (storyChoiceRaw) {
    const [charId, cIdx] = storyChoiceRaw.split(':');
    const cDef = getCharDef(charId);
    const ch = cDef ? buildPersonalStoryChapter(cDef, getCharBond(state, charId), state.roster[charId], getActivePlayerObj(state).name) : null;
    const choice = ch?.choices?.[Number(cIdx)];
    triggerOrInterceptCharReaction({
      id: `mreact_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      kind: 'story',
      charId,
      actorName: getActivePlayerObj(state).name,
      promptTitle: ch?.title || 'Personal Story',
      chosenStyle: choice?.style || 'Story Choice',
      chosenLabel: choice?.label || '',
      bg: 'assets/images/bg_rooftop.jpg',
      canonicalReply: choice?.reply || '',
      baseEffects: choice?.effects || {},
      payload: { charId, choiceIdx: Number(cIdx) }
    });
    return;
  }

  if (target.hasAttribute('data-open-threesome')) {
    audio.playSpark();
    openModal(renderThreesomeSetupModal(state));
    return;
  }

  if (target.hasAttribute('data-launch-threesome')) {
    const mode = document.getElementById('triad-mode')?.value || 'solo_triad';
    const guestAId = document.getElementById('triad-guest-a')?.value;
    const guestBId = document.getElementById('triad-guest-b')?.value;
    const scenarioIdx = Number(document.getElementById('triad-scenario')?.value || 0);
    if (mode !== 'coop_triad' && guestAId === guestBId) {
      audio.playWarning();
      toast('Pick two different guest stars for your triad evening!');
      return;
    }
    activeTriadCtx = { mode, guestAId, guestBId, scenarioIdx };
    const sc = THREESOME_SCENARIOS[scenarioIdx % THREESOME_SCENARIOS.length];
    const defA = getCharDef(guestAId);
    const defB = getCharDef(guestBId);
    if (!defA) {
      toast('Select a valid cast star for your triad evening.');
      return;
    }
    const pLabel = mode === 'coop_triad' && state.coop?.enabled ? `${state.playerName} & ${state.coop.players.p2.name}` : getActivePlayerObj(state).name;
    const sLabel = mode === 'coop_triad' && state.coop?.enabled ? state.coop.players.p2.name : defB?.name || '';
    const promptText = sc.buildPrompt(defA.name, pLabel, sLabel);
    audio.playSpark();
    openModal(renderThreesomeSceneModal(state, activeTriadCtx, null, { speakingCharId: voice.speakingCharId, mode: voice.mode }));
    voice.speak(guestAId, promptText);
    return;
  }

  const triadChoice = target.getAttribute('data-threesome-choice');
  if (triadChoice !== null && activeTriadCtx) {
    const sc = THREESOME_SCENARIOS[(activeTriadCtx.scenarioIdx || 0) % THREESOME_SCENARIOS.length];
    const choice = sc?.choices?.[Number(triadChoice)];
    const manualGuestId =
      !isCharAutoReact(state, activeTriadCtx.guestAId)
        ? activeTriadCtx.guestAId
        : activeTriadCtx.guestBId && !isCharAutoReact(state, activeTriadCtx.guestBId)
        ? activeTriadCtx.guestBId
        : activeTriadCtx.guestAId;
    const defLead = getCharDef(manualGuestId);
    const secondName = activeTriadCtx.mode === 'coop_triad' ? state.coop.players.p2.name : getCharDef(activeTriadCtx.guestBId)?.name || '';
    triggerOrInterceptCharReaction({
      id: `mreact_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      kind: 'triad',
      charId: manualGuestId,
      actorName: getActivePlayerObj(state).name,
      promptTitle: sc?.title || 'Velvet Triad',
      chosenStyle: choice?.style || 'Triad Move',
      chosenLabel: choice?.label || '',
      bg: 'assets/images/bg_rooftop.jpg',
      canonicalReply: choice ? choice.buildReply((defLead?.name || 'Star').split(' ')[0], secondName.split(' ')[0]) : '',
      baseEffects: choice?.effects || {},
      payload: { ...activeTriadCtx, choiceIdx: Number(triadChoice) }
    });
    return;
  }

  if (target.hasAttribute('data-open-group-meeting')) {
    audio.playClick();
    openModal(renderGroupMeetingModal(state, null));
    return;
  }

  const grpChoice = target.getAttribute('data-group-meeting-choice');
  if (grpChoice !== null) {
    const checked = [...document.querySelectorAll('.grp-meet-check:checked')].map((el) => el.value);
    if (checked.length < 2) {
      audio.playWarning();
      toast('Pick at least 2 cast members for a group meeting.');
      return;
    }
    const sc = GROUP_MEETING_SCENARIOS[0];
    const choice = sc?.choices?.[Number(grpChoice)];
    const manualMember = checked.find((id) => !isCharAutoReact(state, id)) || checked[0];
    triggerOrInterceptCharReaction({
      id: `mreact_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      kind: 'group',
      charId: manualMember,
      actorName: getActivePlayerObj(state).name,
      promptTitle: sc?.title || 'Cast Group Meeting',
      chosenStyle: choice?.style || 'Leadership',
      chosenLabel: choice?.label || '',
      bg: 'assets/images/bg_theater.jpg',
      canonicalReply: '',
      baseEffects: choice?.effects || {},
      payload: { memberIds: checked, choiceIdx: Number(grpChoice) }
    });
    return;
  }

  if (target.hasAttribute('data-jump-bands')) {
    audio.playClick();
    currentTab = 'empire';
    ui.empireSubTab = 'bands';
    renderView(true);
    return;
  }

  const selBand = target.getAttribute('data-select-band');
  if (selBand) {
    audio.playClick();
    ui.selectedBandId = selBand;
    renderView();
    return;
  }

  const meetBandId = target.getAttribute('data-meet-band');
  if (meetBandId) {
    const res = meetBand(state, meetBandId);
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      audio.playBossFanfare();
      syncCoopPush(`Met up with band ${res.def.name}`);
      toast(`${res.def.icon} Invited ${res.def.name} into your coaching loft!`);
      renderView();
      pulseHudMetric('#hud-pill-cash');
    }
    return;
  }

  const coachBandRaw = target.getAttribute('data-coach-band');
  if (coachBandRaw) {
    const [bandId, drillId] = coachBandRaw.split(':');
    const res = coachBandDrill(state, { bandId, drillId });
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      celebrateTask({
        badge: '🎸 BAND DRILL NAILED',
        title: res.drillLabel,
        chips: [`+${res.gain} Band Skill`, `Now ${res.newVal}`],
        category: 'empire',
        theme: 'emerald',
        sound: 'streak',
        rumble: 'tap'
      });
      syncCoopPush(`Coached band (${res.drillLabel})`);
      toast(`🎸 Coached ${res.drillLabel} +${res.gain} (Now ${res.newVal})!`);
      renderView();
      pulseHudMetric('#hud-pill-cash');
    }
    return;
  }

  if (target.hasAttribute('data-save-supergroup')) {
    const ids = [0, 1, 2, 3].map((i) => document.getElementById(`sg-slot-${i}`)?.value).filter(Boolean);
    const res = setSupergroupLineup(state, ids);
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      audio.playSuccess();
      syncCoopPush('Updated Studio Cast Supergroup lineup');
      toast('🌟 Supergroup band lineup saved! Coach them or hit the stage!');
      renderView();
    }
    return;
  }

  const gigBandId = target.getAttribute('data-run-band-gig');
  if (gigBandId) {
    const res = runBandShowcaseGig(state, gigBandId);
    if (res.error) {
      audio.playWarning();
      toast(res.error);
    } else {
      celebrateTask({
        badge: `🎸 ${res.scoreBadge}`,
        title: res.title,
        chips: (res.metrics || []).slice(0, 2).map((m) => `${m.label}: ${m.value}`),
        category: 'empire',
        theme: 'gold',
        sound: 'trophy',
        rumble: 'big'
      });
      syncCoopPush(`Headlined band gig: ${res.title}`);
      openModal(renderEmpireResultModal(res));
      renderView();
      pulseHudMetric('#hud-pill-cash');
      pulseHudMetric('#hud-pill-rep');
    }
    return;
  }
});

// Keep Musical Select Dropdowns Reactive for Live Chemistry Preview
document.addEventListener('change', (e) => {
  if (e.target.id === 'mus-lead-select') {
    ui.musLead = e.target.value;
    renderView();
  } else if (e.target.id === 'mus-colead-select') {
    ui.musCoLead = e.target.value;
    renderView();
  } else if (e.target.id === 'mus-antag-select') {
    ui.musAntag = e.target.value;
    renderView();
  } else if (e.target.id === 'mus-title-input') {
    ui.musTitle = e.target.value;
  } else if (e.target.id === 'event-headliner-select') {
    ui.eventHeadliner = e.target.value;
    if (ui.eventCoStar === ui.eventHeadliner) ui.eventCoStar = '';
    renderView();
  } else if (e.target.id === 'event-costar-select') {
    ui.eventCoStar = e.target.value;
    renderView();
  } else if (e.target.id === 'gm-opener-a') {
    ui.gmOpenerA = e.target.value;
    renderView();
  } else if (e.target.id === 'gm-opener-b') {
    ui.gmOpenerB = e.target.value;
    renderView();
  } else if (e.target.id === 'gm-opener-stip') {
    ui.gmOpenerStip = e.target.value;
    renderView();
  } else if (e.target.id === 'gm-promo-type') {
    ui.gmPromoType = e.target.value;
    renderView();
  } else if (e.target.id === 'gm-promo-speaker') {
    ui.gmPromoSpeaker = e.target.value;
    renderView();
  } else if (e.target.id === 'gm-promo-target') {
    ui.gmPromoTarget = e.target.value;
    renderView();
  } else if (e.target.id === 'gm-main-a') {
    ui.gmMainA = e.target.value;
    renderView();
  } else if (e.target.id === 'gm-main-b') {
    ui.gmMainB = e.target.value;
    renderView();
  } else if (e.target.id === 'gm-main-stip') {
    ui.gmMainStip = e.target.value;
    renderView();
  } else if (e.target.id === 'gm-main-title') {
    ui.gmTitleId = e.target.value;
    renderView();
  } else if (e.target.id === 'emp-show-title') {
    ui.showTitle = e.target.value;
  } else if (e.target.id === 'emp-show-host') {
    ui.showHostId = e.target.value;
  } else if (e.target.id === 'emp-show-stara') {
    ui.showStarAId = e.target.value;
  } else if (e.target.id === 'emp-show-starb') {
    ui.showStarBId = e.target.value;
  } else if (e.target.id === 'gm-game-title') {
    ui.gameTitle = e.target.value;
  } else if (e.target.id === 'gm-game-genre') {
    ui.gameGenreId = e.target.value;
    renderView();
  } else if (e.target.id === 'gm-game-platform') {
    ui.gamePlatformId = e.target.value;
    renderView();
  } else if (e.target.id === 'gm-game-voicea') {
    ui.gameVoiceA = e.target.value;
  } else if (e.target.id === 'gm-game-voiceb') {
    ui.gameVoiceB = e.target.value;
  } else if (e.target.id === 'emp-club-rival') {
    ui.clubRivalIdx = Number(e.target.value);
  } else if (e.target.id === 'triad-mode') {
    const wrap = document.getElementById('triad-guest-b-wrap');
    if (wrap) wrap.style.display = e.target.value === 'coop_triad' ? 'none' : '';
  } else if (e.target.id === 'hub-auto-focus') {
    if (!state.playPrefs) state.playPrefs = { detailMode: 'detailed', minigameMode: 'play', tvMode: false, autoFocus: 'balanced' };
    state.playPrefs.autoFocus = e.target.value;
    saveState(state);
  } else if (e.target.id === 'cr-char-photo-file' && e.target.files?.[0]) {
    resizeImageFile(e.target.files[0], 420, 540)
      .then((dataUrl) => {
        ui.creatorCharPortrait = dataUrl;
        toast('📷 Portrait loaded! Click "Add Character to Live Game!" to save.');
        renderView();
      })
      .catch(() => toast('Could not load that image file.'));
  } else if (e.target.id === 'cr-loc-photo-file' && e.target.files?.[0]) {
    resizeImageFile(e.target.files[0], 960, 540)
      .then((dataUrl) => {
        ui.creatorLocBackdrop = dataUrl;
        toast('📷 Custom location backdrop loaded!');
      })
      .catch(() => toast('Could not load that backdrop image.'));
  } else if (e.target.id === 'import-save-file' && e.target.files?.[0]) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const imported = parsed.state && parsed.state.roster ? parsed.state : parsed;
        if (!imported || !imported.roster) {
          audio.playWarning();
          toast('Invalid Velvet & Spotlight save file.');
          return;
        }
        state = migrateState(imported);
        state.started = true;
        hydrateCustomContent(state);
        saveState(state, worldPortal.getActiveWorldId(), { note: 'Imported offline save file' });
        closeModal();
        renderView(true);
        toast(`📥 Imported save ("${state.studioName}", Week ${state.week}) — will auto-sync with server!`);
      } catch {
        audio.playWarning();
        toast('Could not parse that save JSON file.');
      }
    };
    reader.readAsText(e.target.files[0]);
  }
});

// Live Game Maker Slider & Character Creator Point-Budget Updates (smooth without losing focus!)
document.addEventListener('input', (e) => {
  const crStatKey = e.target.getAttribute?.('data-cr-stat');
  if (crStatKey && ui.creatorCharStats) {
    const rawVal = Number(e.target.value) || CUSTOM_STAT_MIN;
    ui.creatorCharStats[crStatKey] = Math.max(CUSTOM_STAT_MIN, Math.min(CUSTOM_STAT_MAX, Math.round(rawVal)));
    const vals = Object.values(ui.creatorCharStats).map((v) => Number(v) || 0);
    const total = vals.reduce((a, b) => a + b, 0);
    const rem = CUSTOM_STAT_BUDGET - total;
    const peak = Math.max(...vals);
    const countEl = document.getElementById('cr-budget-count');
    const pillEl = document.getElementById('cr-budget-pill');
    if (countEl) {
      countEl.textContent = `${total} / ${CUSTOM_STAT_BUDGET} pts`;
      countEl.className = `tag ${rem < 0 ? 'tag-crimson' : 'tag-gold'}`;
    }
    if (pillEl) {
      pillEl.textContent =
        rem < 0
          ? `⚠ Over by ${Math.abs(rem)} pts — trim or Auto-Balance!`
          : peak >= 92
          ? `★ Sharp Specialist (${total}/${CUSTOM_STAT_BUDGET} pts · Fair!)`
          : `⚖️ Balanced Pro (${total}/${CUSTOM_STAT_BUDGET} pts · ${rem} left)`;
      pillEl.className = `tag ${rem < 0 ? 'tag-crimson' : 'tag-emerald'}`;
    }
    return;
  }

  const sliderKey = e.target.getAttribute?.('data-game-slider');
  if (sliderKey && ui.gameSliders) {
    ui.gameSliders[sliderKey] = Number(e.target.value);
    const sum = Math.max(
      1,
      ui.gameSliders.gameplay + ui.gameSliders.story + ui.gameSliders.graphics + ui.gameSliders.audio
    );
    ['gameplay', 'story', 'graphics', 'audio'].forEach((k) => {
      const el = document.querySelector(`[data-slider-readout="${k}"]`);
      if (el) el.textContent = `${Math.round((ui.gameSliders[k] / sum) * 100)}%`;
    });
  }
});

// Subtle executive tactile hover foley (throttled so it feels crisp & luxurious)
let lastHoverSound = 0;
document.addEventListener('pointerover', (e) => {
  const now = performance.now();
  if (now - lastHoverSound < 90) return;
  if (e.target.closest('.nav-btn, .char-card, .btn-gold, .btn-primary, .choice-btn')) {
    lastHoverSound = now;
    audio.playHover();
  }
});

// Universal Console / TV Controller Support (1 or 2 Gamepads!)
gamepad.init({
  onTabStep: (dir) => {
    const modal = document.getElementById('modal-root');
    if (modal && !modal.classList.contains('hidden')) return;
    const allTabs = [...NAV_ITEMS.map((n) => n.id), 'creator'];
    const idx = Math.max(0, allTabs.indexOf(currentTab));
    const nextId = allTabs[(idx + dir + allTabs.length) % allTabs.length];
    voice.stop();
    audio.playClick();
    currentTab = nextId;
    renderView(true);
    setTimeout(() => gamepad.seedFocus(), 40);
  },
  onBack: () => {
    const modal = document.getElementById('modal-root');
    if (modal && !modal.classList.contains('hidden') && state.started) {
      audio.playClick();
      closeModal();
      renderView();
    }
  },
  onSwitchPlayer: (targetRole, silent, skipViewRender = false) => {
    if (state.coop?.enabled) switchActivePlayer(targetRole, silent, skipViewRender);
  },
  onNextWeek: () => {
    const modal = document.getElementById('modal-root');
    if (modal && !modal.classList.contains('hidden')) return;
    document.getElementById('btn-next-week')?.click();
  },
  onFirstInput: () => {
    try { audio.playClick(); } catch {}
  },
  onStatusChange: (pads) => {
    applyTvModeUi();
    renderHud();
    if (pads.length === 1) {
      toast('🎮 Controller 1 connected! D-Pad navigates, LB/RB switches tabs, A confirms.');
    } else if (pads.length >= 2) {
      toast('🎮🎮 2 Controllers connected! Ready for Couch TV Co-Op!');
      if (!state.coop.enabled) {
        state.coop.enabled = true;
        saveState(state);
        renderView();
      }
    }
  }
});

// Auto-join Wi-Fi Partner Co-Op or Xbox Series S TV Mode from URL (?tv=xbox, ?coop=p2, ?world=...)
async function bootCoopSync() {
  const params = new URLSearchParams(window.location.search);
  const urlTv = params.get('tv');
  const urlRole = params.get('coop');

  // Discover all available worlds & verify whether the active world is open or password-protected
  await worldPortal.fetchWorlds();
  const initialWid = worldPortal.getActiveWorldId();
  if (worldPortal.worlds.length > 0 && !worldPortal.worlds.some((w) => w.id === initialWid)) {
    worldPortal.setActiveWorld('main');
    setActiveSaveWorld('main');
    state = loadState('main');
    hydrateCustomContent(state);
  }
  renderHud();

  const curWorldMeta = worldPortal.worlds.find((w) => w.id === worldPortal.getActiveWorldId()) || null;
  const needsWorldUnlock = Boolean(curWorldMeta?.isPrivate && !worldPortal.getToken(curWorldMeta.id));

  // Start Live Shared World Presence Heartbeat for EVERY visitor!
  worldPresence.start({
    getProfile: () => {
      const actor = getActivePlayerObj(state);
      const diff = getDifficultyProfile(state, { coopTogether: false });
      const conductProf = getConductProfile(state);
      const tabObj = NAV_ITEMS.find((n) => n.id === currentTab);
      const devProf = getDeviceProfile({ gamepadCount: gamepad.getCount(), tvMode: getDeviceTvMode() });
      const skillProf = getActivePlayerSkillProfile(state);
      const packMmrs = (pKey) => {
        const obj = {};
        getAllTaskMmrs(state, pKey).forEach((t) => {
          obj[t.taskId] = {
            mmr: t.mmr,
            matches: t.matches,
            wins: t.wins,
            peak: t.peak,
            bestPct: t.bestPct || 0,
            lastDelta: t.lastDelta || 0
          };
        });
        return obj;
      };
      const primaryKey = coopSync.deviceRole === 'p2' ? 'p2' : 'p1';
      const primaryChar = getPlayerPersonaDef(state, primaryKey);
      const p2Char = getPlayerPersonaDef(state, 'p2');
      return {
        name: getMyWorldName(),
        badge: actor.key === 'p2' ? '💎' : '👑',
        charId: primaryChar?.id || '',
        charName: primaryChar?.name || 'Studio Founder',
        charPortrait: primaryChar?.portrait || '',
        charRole: primaryChar?.role || 'Agency Boss',
        deviceType: devProf.id,
        deviceLabel: devProf.shortLabel,
        topSkillLabel: skillProf.topSkillBadge,
        skillTier: skillProf.tierLabel,
        taskMmrs: packMmrs(primaryKey),
        comboTasks: getAllLocalComboTasksPayload(state, primaryKey),
        coopP2Mmrs:
          state.coop?.enabled && coopSync.deviceRole !== 'p2'
            ? {
                name: state.coop.players?.p2?.name || 'Partner',
                charId: p2Char?.id || '',
                charName: p2Char?.name || 'Studio Founder',
                charPortrait: p2Char?.portrait || '',
                charRole: p2Char?.role || 'Co-Founder',
                tasks: packMmrs('p2'),
                comboTasks: getAllLocalComboTasksPayload(state, 'p2')
              }
            : null,
        currentTab: currentTab === 'creator' ? 'Creator Studio' : tabObj?.label || 'Studio Hub',
        flowLabel: `${diff.icon} ${diff.label}`,
        conductScore: conductProf.score,
        conductLabel: conductProf.shortLabel,
        status: state.coop?.enabled ? 'Co-Op Active' : 'Online'
      };
    },
    onUpdate: (snap) => syncWorldUi(snap),
    onGlobalNotification: (gn) => {
      if (gn.kind === 'dm') {
        const viewingThisPeer = worldLobbyOpen && ui.worldLobbyTab === 'chat' && ui.dmPeerId === gn.fromId;
        if (!viewingThisPeer) {
          audio.playSpark();
          toast(gn.text);
        } else {
          worldPresence.markDmRead(gn.fromId);
        }
      } else if (gn.kind === 'session_accepted') {
        if (gn.mode === 'coop_2p_network') {
          state.coop.enabled = true;
          if (gn.fromName && state.coop.players?.p2) state.coop.players.p2.name = gn.fromName;
          coopSync.setDeviceRole('p1');
          saveState(state, worldPortal.getActiveWorldId(), { skipSyncMark: true });
          startWifiCoopSync();
          coopSync.pushState(state, `2P Network Co-Op active with ${gn.fromName}!`);
          renderView();
        }
        if (!isLiveMinigameActive()) {
          audio.playBossFanfare();
          screenAuraFlash('emerald');
          showCompletionRibbon({
            badge: gn.mode === 'coop_2p_network' ? '🎮 2P NETWORK CO-OP ACTIVE!' : '🌍 FRIEND JOINED SESSION!',
            title: gn.text,
            chips: [gn.fromDeviceLabel || 'Synced Device', `Week ${state.week}`],
            theme: 'emerald'
          });
          toast(gn.text);
        }
      } else if (gn.text) {
        audio.playClick();
        toast(gn.text);
      }
    },
    onDateResult: (dr) => {
      if (dr.cashReward) state.cash += dr.cashReward;
      if (dr.repReward) state.reputation = Math.min(100, state.reputation + dr.repReward);
      const cr = dr.graceDelta ? recordConduct(state, dr.graceDelta, { kind: 'kind', reason: 'Player date outcome' }) : null;
      saveState(state);
      celebrateTask({
        badge: dr.decision === 'accept_romantic' ? '💋 YOUR DATE REACTED!' : dr.decision === 'accept_friendly' ? '🥂 DATE OUTCOME!' : '🌙 DATE REPLY',
        title: dr.outcomeTitle || `${dr.toName} responded to your date!`,
        chips: [
          ...(dr.cashReward ? [`+$${dr.cashReward}`] : []),
          ...(dr.bond ? [`${dr.bond.statusLabel} (♥${dr.bond.chemistry})`] : []),
          ...(cr ? [`✨ Velvet Grace +${cr.delta}`] : [])
        ],
        category: 'social',
        theme: dr.decision === 'accept_romantic' ? 'romance' : 'gold',
        sound: dr.decision === 'accept_romantic' ? 'romance' : 'streak',
        rumble: dr.decision === 'accept_romantic' ? 'romance' : 'tap'
      });
      renderView();
      // If user isn't busy in another modal, show the rich delayed/live date outcome card!
      const modalRoot = document.getElementById('modal-root');
      if (modalRoot && modalRoot.classList.contains('hidden')) {
        openModal(renderPlayerDateResultModal(dr));
      } else {
        toast(`💋 ${dr.outcomeTitle}${dr.replyText ? ` — "${dr.replyText}"` : ''}`);
      }
    },
    onNotification: (note) => {
      if (note.decision === 'venture_payout') {
        const share = Math.max(50, Number(note.payoutEach) || 250);
        state.cash += share;
        state.reputation = Math.min(100, state.reputation + 1);
        saveState(state);
        celebrateTask({
          badge: '🏢 SHARED VENTURE PAYOUT!',
          title: note.text,
          chips: [`+$${share.toLocaleString()} Co-Manager Cut`, '+1 Rep'],
          category: 'empire',
          theme: 'gold',
          sound: 'trophy',
          rumble: 'big'
        });
        renderView();
      } else if (note.decision === 'accepted') {
        state.cash += 250;
        saveState(state);
        celebrateTask({
          badge: '🌐 INVITE ACCEPTED!',
          title: note.text,
          chips: ['+$250 Shared Story Bonus'],
          category: 'social',
          theme: note.kind === 'date' ? 'romance' : 'gold',
          sound: note.kind === 'date' ? 'romance' : 'trophy',
          rumble: 'romance'
        });
        renderView();
      } else {
        audio.playClick();
        toast(note.text);
      }
    }
  });

  if (needsWorldUnlock) {
    openWorldPortal(curWorldMeta);
    return;
  }

  if (urlTv === 'xbox' || urlTv === '1') {
    setDeviceTvMode(true);
    const pulled = await coopSync.pullInitialState();
    if (pulled?.locked) {
      openWorldPortal(curWorldMeta || { id: worldPortal.getActiveWorldId(), name: worldPortal.getActiveWorldId() });
      return;
    }
    if (pulled?.state) {
      state = migrateState(pulled.state);
      hydrateCustomContent(state);
    }
    state.coop.enabled = true;
    state.started = true;
    saveState(state);
    startWifiCoopSync();
    closeModal();
    renderView(true);
    applyTvModeUi();
    toast('🎮 Xbox Series S Couch Co-Op Ready! Press Menu (≡) → "Use game controls" for 2 Xbox pads!');
    return;
  }

  if (urlRole === 'p2' || urlRole === 'p1') {
    setDeviceTvMode(false);
    coopSync.setDeviceRole(urlRole);
    const pulled = await coopSync.pullInitialState();
    if (pulled?.locked) {
      openWorldPortal(curWorldMeta || { id: worldPortal.getActiveWorldId(), name: worldPortal.getActiveWorldId() });
      return;
    }
    if (pulled?.state) {
      state = migrateState(pulled.state);
      hydrateCustomContent(state);
    }
    state.started = true;
    state.coop.enabled = true;
    state.coop.activePlayer = urlRole;
    saveState(state);
    startWifiCoopSync();
    closeModal();
    renderView(true);
    const actor = getActivePlayerObj(state);
    toast(`📱 Wi-Fi Co-Op Linked! Playing as ${urlRole === 'p2' ? '💎' : '👑'} ${actor.name}`);
  } else {
    // Continuous Shared World: if a brand-new visitor joins and the server already has a live continuous world, join it seamlessly!
    const pulled = await coopSync.pullInitialState();
    if (pulled?.locked) {
      openWorldPortal(curWorldMeta || { id: worldPortal.getActiveWorldId(), name: worldPortal.getActiveWorldId() });
      return;
    }
    if (pulled?.state && !state.started) {
      state = migrateState(pulled.state);
      hydrateCustomContent(state);
      state.started = true;
      saveState(state, worldPortal.getActiveWorldId(), { skipSyncMark: true });
      closeModal();
      renderView(true);
      toast(`🌐 Joined the live continuous world: "${state.studioName}" (Week ${state.week})!`);
    }
    if (state.coop?.enabled) {
      startWifiCoopSync();
      coopSync.fetchNetworkInfo();
    }
  }
}

// Daily Autonomous Reaction Monitor — checks on load & every 30s if a new real day began or a deadline passed!
let dailyAutoReactTimer = null;
function startDailyAutoReactMonitor() {
  if (state.started) {
    runDailyAutoReactionSweep({
      forceEndOfDay: false,
      triggerReason: 'New Real-World Day',
      showModal: true
    });
  }
  if (dailyAutoReactTimer) clearInterval(dailyAutoReactTimer);
  dailyAutoReactTimer = setInterval(() => {
    if (!state.started) return;
    runDailyAutoReactionSweep({
      forceEndOfDay: false,
      triggerReason: 'Daily Auto-React Deadline',
      showModal: true
    });
  }, 30000);
}

let autoTimeTickerHandle = null;

function openAutoTimeModal() {
  ensureAutoTimeState(state);
  openModal(renderAutoTimeModal(state));
}

let lastAtCashStr = '';
let lastAtClockStr = '';
let lastAtStamStr = '';
function updateAutoTimeLiveDom() {
  const s = getAutoTimeDisplaySummary(state);
  const clockStr = !s.enabled
    ? '⏸️ Clock Off'
    : s.paused
    ? `⏸️ ${s.dayName} (Paused)`
    : s.realTimeMode
    ? `🌍 ${s.dayName} ${s.clockLabel}`
    : `${s.tod.icon} ${s.dayName} ${s.tod.label}`;
  if (clockStr !== lastAtClockStr) {
    lastAtClockStr = clockStr;
    const labelEl = document.getElementById('hud-at-label');
    if (labelEl) labelEl.textContent = clockStr;
  }
  const barEl = document.getElementById('hud-at-bar');
  if (barEl) barEl.style.width = `${s.dayPct}%`;

  const stamStr = `${s.activeStamina}%`;
  if (stamStr !== lastAtStamStr) {
    lastAtStamStr = stamStr;
    const stamEl = document.getElementById('hud-stamina-val');
    if (stamEl) stamEl.textContent = stamStr;
  }
  const arrowEl = document.getElementById('hud-stamina-arrow');
  if (arrowEl) {
    const nxtArrow = s.isActivelyRegening ? '↗' : '';
    if (arrowEl.textContent !== nxtArrow) arrowEl.textContent = nxtArrow;
    arrowEl.style.color = '#38d399';
  }
  const cashStr = `$${state.cash.toLocaleString()}`;
  if (cashStr !== lastAtCashStr) {
    lastAtCashStr = cashStr;
    const cashPill = document.getElementById('hud-pill-cash');
    const cashStrong = cashPill?.querySelector('strong');
    if (cashStrong) cashStrong.textContent = cashStr;
    else if (cashPill) cashPill.innerHTML = `💵 <strong>${cashStr}</strong>`;
  }

  const modalClock = document.getElementById('at-live-clock-text');
  if (!modalClock) return;
  modalClock.textContent = `${s.tod.icon} Wk ${state.week} · ${s.dayName} ${s.realTimeMode ? s.clockLabel : s.tod.label}`;
  const modalDayBar = document.getElementById('at-live-day-bar');
  if (modalDayBar) modalDayBar.style.width = `${s.dayPct}%`;
  const modalTips = document.getElementById('at-live-tips');
  if (modalTips) modalTips.textContent = `$${s.totalAmbientTips.toLocaleString()}`;
  const modalStamText = document.getElementById('at-live-stamina-text');
  if (modalStamText) {
    modalStamText.textContent = `💚 ${s.activeStamina}% ${s.enabled && !s.paused && s.activeStamina < 100 ? `↗ +${s.staminaRegenPerSec}/s` : ''}`;
  }
  const modalStamBar = document.getElementById('at-live-stamina-bar');
  if (modalStamBar) modalStamBar.style.width = `${s.activeStamina}%`;
  const modalCastText = document.getElementById('at-live-cast-text');
  if (modalCastText) modalCastText.textContent = `🎭 ${s.castStamina}% · ⚡ Unlimited`;
  const modalRefillBar = document.getElementById('at-live-refill-bar');
  if (modalRefillBar) modalRefillBar.style.width = `${s.castStamina}%`;
}

function startAutoTimeTicker() {
  if (autoTimeTickerHandle) clearInterval(autoTimeTickerHandle);
  ensureAutoTimeState(state);
  if (state.started) {
    const catchUp = applyAwayAutoTimeCatchUp(state);
    if (catchUp && (catchUp.gainedP1 >= 1 || catchUp.tipsEarned > 0 || catchUp.slotsRefilled > 0)) {
      const parts = [];
      if (catchUp.gainedP1 >= 1) parts.push(`+${Math.round(catchUp.gainedP1)} Stamina`);
      if (catchUp.tipsEarned > 0) parts.push(`+$${catchUp.tipsEarned} Ambient Tips`);
      if (catchUp.slotsRefilled > 0) parts.push(`+${catchUp.slotsRefilled} Action Slot`);
      toast(`⏱️ Welcome back! Auto-Time regenerated ${parts.join(' · ')} while away.`);
      renderHud();
    }
  }

  autoTimeTickerHandle = setInterval(() => {
    if (!state?.started) return;
    const at = ensureAutoTimeState(state);
    if (!at.enabled || at.paused) return;

    // Never silently burn through weeks/years while the browser tab is hidden or minimized!
    if (typeof document !== 'undefined' && document.hidden) {
      at.lastTickAt = Date.now();
      return;
    }

    const modalRoot = document.getElementById('modal-root');
    const modalOpen = modalRoot && !modalRoot.classList.contains('hidden');
    const isAutoTimeModalOpen = Boolean(document.getElementById('autotime-modal-card'));
    if (at.pauseDuringModals && modalOpen && !isAutoTimeModalOpen) {
      at.lastTickAt = Date.now();
      return;
    }

    const res = tickAutoTime(state, 1, { allowWeekAdvance: true });
    if (!res.ticked) return;

    updateAutoTimeLiveDom();
    if (res.slotsRefilled > 0) {
      renderHud();
      toast(`⚡ Idle recovery recharged +${res.slotsRefilled} Action Slot!`);
    }
    if (res.weeksAdvanced > 0) {
      processWeeklyConscienceTick(state);
      processWeeklyMegaVenturesTick(state);
      renderView();
      toast(`⏱️ Auto-Time smoothly advanced to Week ${state.week} (${state.season})! Ambient Tips +$${res.tipsEarned}`);
      syncCoopPush(`Auto-Time rolled into Week ${state.week}`);
    }
  }, 1000);
}

// Press Enter inside Player-to-Player DM Chat to send immediately, and X/Y in Arcade Hub to Favorite/Dislike focused or hovered game!
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target?.id === 'player-dm-input') {
    const peerId = e.target.getAttribute('data-dm-enter-target');
    if (peerId) {
      e.preventDefault();
      document.querySelector(`[data-send-player-dm="${peerId}"]`)?.click();
    }
    return;
  }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = String(e.target?.tagName || '').toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) return;
  const k = String(e.key || '').toLowerCase();
  if ((k === 'x' || k === 'y') && !isLiveMinigameActive()) {
    const modalRoot = document.getElementById('modal-root');
    if (modalRoot && !modalRoot.classList.contains('hidden') && modalRoot.querySelector('.arcade-games-grid')) {
      const card =
        (gamepad.focusedEl?.isConnected && gamepad.focusedEl.closest('.arcade-game-card')) ||
        document.activeElement?.closest?.('.arcade-game-card') ||
        modalRoot.querySelector('.arcade-game-card:hover') ||
        null;
      if (card) {
        const prefBtn = card.querySelector(k === 'x' ? '[data-arcade-fav-game]' : '[data-arcade-dislike-game]');
        if (prefBtn) {
          e.preventDefault();
          prefBtn.click();
        }
      }
    }
  }
});

// Initial Boot
window.addEventListener('unhandledrejection', (e) => {
  // Keep background LAN/audio promise cancellations from crashing or noisily stalling active games
  if (e?.reason?.name === 'AbortError' || /fetch|network|audio|fullscreen/i.test(String(e?.reason?.message || e?.reason || ''))) {
    e.preventDefault();
  }
});
applyTvModeUi();
let deviceResizeTimer = null;
const refreshDeviceOnResize = () => {
  if (deviceResizeTimer) clearTimeout(deviceResizeTimer);
  deviceResizeTimer = setTimeout(() => applyTvModeUi(), 120);
};
window.addEventListener('resize', refreshDeviceOnResize);
window.addEventListener('orientationchange', refreshDeviceOnResize);
initFullscreenListeners();
applyComfortProfileToDom();
setGlobalRomancePref(state?.coop?.enabled && state?.coop?.activePlayer === 'p2' ? state.coop?.players?.p2?.romancePref : state?.romancePref || 'everyone');
renderView(true);
fetchPopularSaveSlots();
if (!state.started) {
  openModal(renderOnboardingModal(state));
}
bootCoopSync().finally(() => {
  offlineSync.init({
    clientId: coopSync.clientId,
    getState: () => state,
    applyState: (remoteState, rev, note) => {
      const prevStateSnap = { spireRun: state?.spireRun || null, spireMeta: state?.spireMeta ? { ...state.spireMeta } : null };
      state = migrateState(remoteState);
      preserveActiveSpireRun(prevStateSnap, state);
      hydrateCustomContent(state);
      setGlobalRomancePref(state?.coop?.enabled && state?.coop?.activePlayer === 'p2' ? state.coop?.players?.p2?.romancePref : state?.romancePref || 'everyone');
      saveState(state, worldPortal.getActiveWorldId(), { skipSyncMark: true });
      if (typeof rev === 'number') coopSync.revision = Math.max(coopSync.revision, rev);
      if (!isLiveMinigameActive()) {
        renderView();
      }
    },
    onRevision: (rev) => {
      if (typeof rev === 'number') coopSync.revision = Math.max(coopSync.revision, rev);
    },
    onSyncDone: ({ hadUnsynced, flushedOutbox, summary, actionTaken }) => {
      if (hadUnsynced > 0 || flushedOutbox > 0 || actionTaken === 'merged_and_pushed') {
        if (!isLiveMinigameActive()) {
          audio.playSuccess();
          screenAuraFlash('emerald');
          burstThemedParticles('emerald', window.innerWidth * 0.5, window.innerHeight * 0.34, 18);
          showCompletionRibbon({
            badge: '📶 SERVER SYNC COMPLETE',
            title: summary,
            chips: [
              ...(hadUnsynced > 0 ? [`${hadUnsynced} Offline Edit${hadUnsynced === 1 ? '' : 's'} Synced`] : []),
              ...(flushedOutbox > 0 ? [`${flushedOutbox} Queued Action${flushedOutbox === 1 ? '' : 's'} Sent`] : []),
              `Week ${state.week}`
            ],
            theme: 'emerald'
          });
        }
        worldPresence.beat();
        worldPortal.fetchWorlds();
      }
    }
  });
  initGlobalSeasonOverlay();
  initUniversalVisualFx();
  initHollywoodFx();
  initGameViewportFitter();
  zimmerOrchestra.startAutoGameDetector((info) => {
    const zBtn = document.getElementById('btn-zimmer-ost');
    if (zBtn) zBtn.textContent = zimmerOrchestra.getButtonLabel();
    if (info && info.score) {
      triggerHollywoodOpeningSlate({
        gameTitle: info.gameTitle,
        scoreTitle: info.score.title,
        scoreSubtitle: info.score.subtitle,
        bpm: info.score.bpm,
        accentColor: info.score.accentColor
      });
    }
  });
  startDailyAutoReactMonitor();
  startAutoTimeTicker();
  startDeviceSyncHeartbeat();
});

function getAudioUiPrefsSnapshot() {
  return {
    muted: Boolean(audio.muted),
    voiceEnabled: Boolean(voice.enabled),
    loungePlaying: Boolean(audio.loungeRunning)
  };
}

function applyAudioUiPrefsSnapshot(prefs = {}) {
  if (typeof prefs.muted === 'boolean') {
    audio.muted = prefs.muted;
    const muteBtn = document.getElementById('btn-mute');
    if (muteBtn) muteBtn.textContent = audio.muted ? '🔇 Muted' : '🔊 Audio On';
  }
  if (typeof prefs.voiceEnabled === 'boolean') {
    voice.enabled = prefs.voiceEnabled;
    const vBtn = document.getElementById('btn-voice');
    if (vBtn) vBtn.textContent = voice.enabled ? '🎙 Voice On' : '🎙 Voice Off';
  }
}

let deviceSyncHeartbeatHandle = null;
let deviceSyncBeatInFlight = false;
function startDeviceSyncHeartbeat() {
  if (deviceSyncHeartbeatHandle) clearInterval(deviceSyncHeartbeatHandle);
  const beat = async () => {
    if (deviceSyncBeatInFlight || document.hidden) return;
    if (document.querySelector('#modal-root:not(.hidden) .mg-canvas')) return;
    deviceSyncBeatInFlight = true;
    try {
      await heartbeatDeviceSync({
        state,
        playerKey: getActivePlayerKey(state),
        playerName: getMyWorldName(),
        worldId: worldPortal.getActiveWorldId(),
        autoPullNew: true,
        onApplyAudioUi: applyAudioUiPrefsSnapshot,
        onAutoPulled: () => {
          if (!isLiveMinigameActive()) {
            renderView();
          }
        }
      });
    } finally {
      deviceSyncBeatInFlight = false;
    }
  };
  beat();
  deviceSyncHeartbeatHandle = setInterval(beat, 12000);
}
