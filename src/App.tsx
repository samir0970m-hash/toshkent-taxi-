import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { AuthOnboardingModal } from './components/AuthOnboardingModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ProfileModal } from './components/ProfileModal';
import { AirportModal } from './components/AirportModal';
import { FlightCabinOverlay } from './components/FlightCabinOverlay';
import { PrisonOverlay } from './components/PrisonOverlay';
import { SmartphoneModal } from './components/SmartphoneModal';
import { YandexAppModal } from './components/YandexAppModal';
import type { YandexPaymentMethod, YandexPlace } from './game/yandexRules';
import type {
  DirectMessage,
  FriendInvite,
  FriendRecord,
  VoiceSignalPayload,
} from './game/multiplayerRules';
import {
  auth,
  fetchPlayerProfile,
  logoutGoogle,
  saveNewPlayerProfile,
  signInWithGoogle,
  syncGameSaveToCloud,
  touchPlayerLastLogin,
  updatePlayerProfileFields,
  type PlayerProfileDoc,
} from './lib/firebase';
import { clampPlayerAge, type CharacterGender } from './game/profileRules';
import { BankModal } from './components/BankModal';
import { CafeModal } from './components/CafeModal';
import { ClothingModal } from './components/ClothingModal';
import { GameHud } from './components/GameHud';
import { GarageModal } from './components/GarageModal';
import { GasStationModal } from './components/GasStationModal';
import { HouseInteriorModal } from './components/HouseInteriorModal';
import { HouseInteriorOverlay } from './components/HouseInteriorOverlay';
import { HousesModal } from './components/HousesModal';
import { InteriorActionBar } from './components/InteriorActionBar';
import { LifeEffectsOverlay } from './components/LifeEffectsOverlay';
import { MapModal } from './components/MapModal';
import { NpcVoiceModal } from './components/NpcVoiceModal';
import { PauseModal } from './components/PauseModal';
import { PharmacyModal } from './components/PharmacyModal';
import { ShopInteriorOverlay } from './components/ShopInteriorOverlay';
import { ShopModal } from './components/ShopModal';
import { TitleScreen } from './components/TitleScreen';
import { JobCenterModal } from './components/JobCenterModal';
import { FarmModal } from './components/FarmModal';
import { LandmarkInfoModal } from './components/LandmarkInfoModal';
import { LifeHubModal } from './components/LifeHubModal';
import { SocialModal } from './components/SocialModal';
import { AvatarStudioModal } from './components/AvatarStudioModal';
import { AuctionModal } from './components/AuctionModal';
import { LuckyWheelModal } from './components/LuckyWheelModal';
import { ArtStudioModal } from './components/ArtStudioModal';
import { MusicStudioModal } from './components/MusicStudioModal';
import { FastTravelOverlay } from './components/FastTravelOverlay';
import { OfflineIndicator } from './components/OfflineIndicator';
import { RoadsideModal } from './components/RoadsideModal';
import { BusModal } from './components/BusModal';
import { SalonModal } from './components/SalonModal';
import { FamilyModal } from './components/FamilyModal';
import { SchoolModal } from './components/SchoolModal';
import { WeatherOverlay } from './components/WeatherOverlay';
import { VisualFilterOverlay } from './components/VisualFilterOverlay';
import { IncomingOrderBanner } from './components/IncomingOrderBanner';
import { TashkentDistrictsModal } from './components/TashkentDistrictsModal';
import { DubaiDistrictsModal } from './components/DubaiDistrictsModal';
import { generateYandexDriverOrders, type YandexIncomingOrder } from './game/yandexRules';
import { createIdleRoadsideSnapshot } from './game/roadsideRules';
import { SALON_FACE_CARE_COST } from './game/lifeSimCatalog';
import {
  gradeDiplomaExam,
  growChildren,
  performFamilyAction,
  proposeMarriage,
  readLibraryBook,
  welcomeChild,
} from './game/lifeSimRules';
import { CAR_MAP, INITIAL_MONEY, SAVE_BACKUP_KEY, SAVE_STORAGE_KEY, SERVICE_LOCATIONS } from './game/data';
import { SAMARKAND_LANDMARKS } from './game/lifeCatalog';
import { DEFAULT_AVATAR_CUSTOM } from './game/worldExpansionCatalog';
import {
  claimAuctionWin,
  computeStyleScore,
  sellArtwork,
  spinLuckyWheel,
} from './game/expansionRules';
import {
  buyDiploma,
  claimDailyQuest,
  completeJobExam,
  evaluateAchievements,
  harvestAndSellPlot,
  plantFarmPlot,
  plowFarmPlot,
  waterFarmPlot,
} from './game/lifeRules';
import { TashkentTaxiEngine } from './game/engine';
import { getSavedUsername } from './game/multiplayerClient';
import { getAiNpcById } from './game/npcs';
import {
  bankDeposit,
  bankRepayLoan,
  bankTakeLoan,
  bankWithdraw,
  createDefaultSave,
  getCarVisualTuning,
  issueBankCard,
  paintCar,
  purchaseCafeItem,
  purchaseCar,
  purchaseFurniture,
  purchaseHouse,
  purchaseOrSelectOutfit,
  purchasePharmacyItem,
  purchaseShopItem,
  purchaseUpgrade,
  purchaseVisualTuning,
  refuelCar,
  restockHouseFridge,
  sanitizeSave,
  type ShopPaymentMethod,
} from './game/rules';
import type {
  ActiveModal,
  CafeItemId,
  CarId,
  CarPaintId,
  ChatMessage,
  CropType,
  FurnitureId,
  HouseId,
  HudSnapshot,
  JobId,
  LeaderboardEntry,
  OutfitId,
  PharmacyItemId,
  SamarkandLandmarkInfo,
  SaveState,
  SeasonId,
  ShopItemId,
  UpgradeKey,
  VisualTuningCategory,
} from './game/types';

function loadInitialSave(): SaveState {
  const tryParse = (key: string): SaveState | null => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      return sanitizeSave(JSON.parse(raw));
    } catch {
      return null;
    }
  };
  const primary = tryParse(SAVE_STORAGE_KEY);
  const backup = tryParse(SAVE_BACKUP_KEY);
  if (primary && backup) {
    // Recover from backup if primary looks like a wiped starter state while backup has real progress
    const primaryIsWiped =
      primary.completedTrips === 0 &&
      primary.totalEarned === 0 &&
      primary.money === INITIAL_MONEY &&
      (primary.bankBalance ?? 0) === 0;
    const backupHasProgress =
      backup.totalEarned > 0 ||
      backup.completedTrips > 0 ||
      backup.ownedCars.length > 1 ||
      (backup.bankBalance ?? 0) > 0;
    if (primaryIsWiped && backupHasProgress) {
      try {
        localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(backup));
      } catch {
        // ignore quota error
      }
      return backup;
    }
    return primary;
  }
  return primary ?? backup ?? createDefaultSave();
}

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<TashkentTaxiEngine | null>(null);
  const saveRef = useRef<SaveState>(loadInitialSave());

  const [save, setSave] = useState<SaveState>(() => saveRef.current);
  const [activeModal, setActiveModal] = useState<ActiveModal>('none');
  const [interiorHouseId, setInteriorHouseId] = useState<HouseId | null>(null);
  const [gasStationId, setGasStationId] = useState<string | null>(null);
  const [talkingNpcId, setTalkingNpcId] = useState<string | null>(null);
  const [incomingOrder, setIncomingOrder] = useState<YandexIncomingOrder | null>(null);
  const orderSeedRef = useRef(1);
  const [customGlbName, setCustomGlbName] = useState<string | null>(null);
  const [cart, setCart] = useState<ShopItemId[]>([]);
  const [username, setUsername] = useState<string>(() => getSavedUsername());
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [playerProfile, setPlayerProfile] = useState<PlayerProfileDoc | null>(null);
  const [characterGender, setCharacterGender] = useState<CharacterGender>(() => {
    try {
      const saved = localStorage.getItem('toshkent_char_gender_v1');
      return saved === 'female' ? 'female' : 'male';
    } catch {
      return 'male';
    }
  });
  const [playerAge, setPlayerAge] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('toshkent_player_age_v1');
      return saved ? clampPlayerAge(Number(saved)) : 18;
    } catch {
      return 18;
    }
  });
  const [cloudSyncedLabel, setCloudSyncedLabel] = useState<string | undefined>(undefined);
  const cloudSyncTimerRef = useRef<number | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [onboardingDismissed, setOnboardingDismissed] = useState(() => {
    try {
      return new URLSearchParams(window.location.search).get('autostart') === '1';
    } catch {
      return false;
    }
  });
  const [districtsOpen, setDistrictsOpen] = useState(false);
  const [dubaiDistrictsOpen, setDubaiDistrictsOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [friends, setFriends] = useState<FriendRecord[]>([]);
  const [invites, setInvites] = useState<FriendInvite[]>([]);
  const [directMessages, setDirectMessages] = useState<DirectMessage[]>([]);
  const [activeCallPeer, setActiveCallPeer] = useState<{
    displayId: string;
    username: string;
    state: 'calling' | 'ringing' | 'connected';
  } | null>(null);
  const [micMuted, setMicMuted] = useState(false);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);
  const pendingOfferRef = useRef<{ fromDisplayId: string; sdp: RTCSessionDescriptionInit } | null>(null);
  const activeCallPeerRef = useRef(activeCallPeer);
  activeCallPeerRef.current = activeCallPeer;
  const voiceSignalHandlerRef = useRef<(sig: VoiceSignalPayload) => void>(() => undefined);
  const [selectedLandmark, setSelectedLandmark] = useState<SamarkandLandmarkInfo>(SAMARKAND_LANDMARKS[0]);
  const [hud, setHud] = useState<HudSnapshot>(() => ({
    phase: 'title',
    money: saveRef.current.money,
    bankBalance: saveRef.current.bankBalance ?? 0,
    loanDebt: saveRef.current.loanDebt ?? 0,
    inventory: saveRef.current.inventory ?? [],
    energyBoostTrips: saveRef.current.energyBoostTrips ?? 0,
    speedKmh: 0,
    gear: 'N',
    driftCharge: 0,
    isDrifting: false,
    activeCar: saveRef.current.activeCar,
    activeCarName: CAR_MAP[saveRef.current.activeCar]?.name ?? 'Daewoo Matiz',
    ownedCars: saveRef.current.ownedCars,
    ownedHouses: saveRef.current.ownedHouses,
    completedTrips: saveRef.current.completedTrips,
    streak: saveRef.current.streak,
    rating: saveRef.current.rating,
    finesCount: saveRef.current.finesCount ?? 0,
    activeJob: null,
    waitingJobs: [],
    routePoints: [],
    nearbyAction: null,
    targetDistance: 0,
    caption: null,
    toast: null,
    fineFlash: 0,
    timeOfDay: 'day',
    weather: 'clear',
    lightningFlash: 0,
    cameraMode: 'chase',
    muted: false,
    playerMode: 'driving',
    fuel: typeof saveRef.current.fuel === 'number' ? saveRef.current.fuel : 100,
    doorsOpen: false,
    windowsOpen: false,
    hazardOn: false,
    hoodOpen: false,
    trunkOpen: false,
    activeHouseId: null,
    activeShopId: null,
    interiorState: { tvOn: true, lightsOn: true, fridgeOpen: false, wardrobeOpen: false },
    districtName: 'Amir Temur Xiyoboni',
    cityName: 'Toshkent',
    customGps: null,
    mafia: {
      stage: 'idle',
      reward: 2000000,
      pickup: {
        x: SERVICE_LOCATIONS.mafia_pickup.x,
        z: SERVICE_LOCATIONS.mafia_pickup.z,
        label: SERVICE_LOCATIONS.mafia_pickup.name,
      },
      dropoff: {
        x: SERVICE_LOCATIONS.mafia_dropoff.x,
        z: SERVICE_LOCATIONS.mafia_dropoff.z,
        label: SERVICE_LOCATIONS.mafia_dropoff.name,
      },
      chaseDanger: 0,
      policeCount: 0,
    },
    policePositions: [],
    health: typeof saveRef.current.health === 'number' ? saveRef.current.health : 78,
    hasBankCard: Boolean(saveRef.current.hasBankCard),
    activeOutfit: saveRef.current.activeOutfit ?? 'classic_dark',
    fridgeStock: typeof saveRef.current.fridgeStock === 'number' ? saveRef.current.fridgeStock : 2,
    bankAlert: false,
    isEating: false,
    mirrorOrbit: false,
    floatingTexts: [],
    confettiId: 0,
    pointerLocked: false,
    onlineCount: 1,
    cartCount: 0,
    cardNumber: saveRef.current.cardNumber ?? '',
    carriedFood: saveRef.current.carriedFood ?? 0,
    lastPickupId: 0,
    energy: saveRef.current.energy ?? 92,
    hunger: saveRef.current.hunger ?? 88,
    xp: saveRef.current.xp ?? 0,
    season: saveRef.current.season ?? 'spring',
    activeJobId: saveRef.current.activeJobId ?? 'taxi',
    clanName: saveRef.current.clan?.name ?? '',
    clanColor: saveRef.current.clan?.color ?? '',
    musicActive: false,
    photoFlash: 0,
    regionName: 'Toshkent',
    outOfFuel: (typeof saveRef.current.fuel === 'number' ? saveRef.current.fuel : 100) <= 0,
    roadside: createIdleRoadsideSnapshot(),
    isSleeping: false,
    sleepProgress: 0,
    busRideActive: false,
    busRideLabel: '',
    busRideProgress: 0,
    heartBurstId: 0,
    weddingBurstId: 0,
    bookGlowId: 0,
    diplomaBurstId: 0,
    visualFilter: 'natural',
    carDirt: 18,
    carWashPhase: 'idle',
    carWashProgress: 0,
    carDamagePct: 0,
    carRepairPhase: 'idle',
    carRepairProgress: 0,
    carRepairCost: 0,
    flightPhase: 'idle',
    flightCode: 'HY-041',
    flightOrigin: 'Toshkent',
    flightDestination: 'Samarqand',
    flightProgress: 0,
    flightAltitudeM: 0,
    flightSpeedKmh: 0,
    flightCabinView: 'aisle',
    rainLevel: 0,
    snowLevel: 0,
    footballScoreBlue: 0,
    footballScoreRed: 0,
    playerDisplayId: 'UZ-000000',
    playerX: 0,
    playerZ: 62,
    playerHeading: Math.PI,
    speedLimitKmh: 60,
    ambulanceActive: false,
    ambulanceTargetLabel: '',
    shareLocationWithFriends: true,
    jailStage: 'none',
    jailSeverity: 'minor',
    jailCrimeLabel: '',
    jailRemainingSec: 0,
    jailMealCooldownSec: 0,
    jailMealsClaimed: 0,
    jailEscapeAlert: false,
  }));

  // Track latest player coords without resetting periodic timers
  const playerCoordsRef = useRef({ x: hud.playerX, z: hud.playerZ });
  playerCoordsRef.current = { x: hud.playerX, z: hud.playerZ };

  // Periodically surface an incoming OVQAT / TAXI order banner while driving freely
  useEffect(() => {
    if (hud.phase !== 'playing' || hud.playerMode !== 'driving' || activeModal !== 'none') return;
    if (incomingOrder || hud.activeJob || hud.customGps) return;
    const timer = window.setTimeout(() => {
      const { x, z } = playerCoordsRef.current;
      const orders = generateYandexDriverOrders(orderSeedRef.current++, x, z, 2);
      if (orders[0]) setIncomingOrder(orders[0]);
    }, 28000);
    return () => window.clearTimeout(timer);
  }, [hud.phase, hud.playerMode, hud.activeJob, hud.customGps, activeModal, incomingOrder]);

  const updateSave = useCallback((updater: (prev: SaveState) => SaveState) => {
    const nextRaw = updater(saveRef.current);
    const next: SaveState = {
      ...nextRaw,
      money: Number.isFinite(nextRaw.money) ? Math.max(0, Math.round(nextRaw.money)) : saveRef.current.money,
      bankBalance: Number.isFinite(nextRaw.bankBalance ?? 0)
        ? Math.max(0, Math.round(nextRaw.bankBalance ?? 0))
        : (saveRef.current.bankBalance ?? 0),
    };
    saveRef.current = next;
    setSave(next);
    const json = JSON.stringify(next);
    try {
      localStorage.setItem(SAVE_STORAGE_KEY, json);
      localStorage.setItem(SAVE_BACKUP_KEY, json);
    } catch {
      // ignore quota error
    }
    if (auth.currentUser && json.length <= 24000) {
      if (cloudSyncTimerRef.current) window.clearTimeout(cloudSyncTimerRef.current);
      const uid = auth.currentUser.uid;
      cloudSyncTimerRef.current = window.setTimeout(() => {
        void syncGameSaveToCloud(uid, next).then((ok) => {
          if (ok) setCloudSyncedLabel('Google bulutiga avtomatik saqlandi');
        });
      }, 2500);
    }
  }, []);

  // Initialize Three.js WebGL engine once
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const engine = new TashkentTaxiEngine(mount, {
      onHudUpdate: (snapshot) => setHud(snapshot),
      onSaveUpdate: updateSave,
      getSave: () => saveRef.current,
      onServiceOpen: (modal, houseId) => {
        if (houseId) setInteriorHouseId(houseId);
        if (modal === 'landmark') {
          const lm = engine.getNearbyLandmark();
          if (lm) setSelectedLandmark(lm);
        }
        setActiveModal(modal);
        engine.pause();
      },
      onGasStationOpen: (stationId) => {
        setGasStationId(stationId);
        engine.pause();
      },
      onNpcTalkOpen: (npcId) => {
        setTalkingNpcId(npcId);
        engine.setTalkingNpcState(npcId, false);
      },
      onCartAdd: (itemId, label) => {
        setCart((prev) => {
          const next = [...prev, itemId];
          engine.setCartCount(next.length, label);
          return next;
        });
      },
      onMultiplayerProfile: (profile) => {
        updateSave((prev) => ({
          ...prev,
          money: profile.money,
          bankBalance: profile.bankBalance,
          hasBankCard: profile.hasBankCard,
          cardNumber: profile.cardNumber || prev.cardNumber,
          cardHolder: profile.cardHolder || prev.cardHolder,
          inventory: profile.inventory,
          fridgeStock: profile.fridgeStock,
          carriedFood: profile.carriedFood,
        }));
      },
      onChatMessage: (msg) => {
        setChatMessages((prev) => [...prev.slice(-35), msg]);
      },
      onLeaderboard: (entries) => {
        setLeaderboard(entries);
      },
      onFriendState: (payload) => {
        setFriends(payload.friends);
        setInvites(payload.invites);
      },
      onDirectMessage: (dm) => {
        setDirectMessages((prev) => [...prev.slice(-79), dm]);
      },
      onVoiceSignal: (sig) => {
        voiceSignalHandlerRef.current(sig);
      },
    });
    engineRef.current = engine;

    // Support ?autostart=1 for instant gameplay launch
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      engine.startGame();
      const interior = params.get('interior');
      if (interior === 'shop') engine.enterShop('korzinka');
      else if (interior === 'house') engine.enterHouse('chilonzor');
      else if (interior === 'bank') engine.enterBank();
      else if (interior === 'cafe') engine.enterCafe();
      else if (interior === 'clothing') engine.enterClothing();
      else if (interior === 'pharmacy') engine.enterPharmacy();
      const city = params.get('city');
      if (city === 'samarkand' || city === 'samarqand') {
        engine.fastTravelTo('samarqand');
      } else if (city === 'buxoro') {
        engine.fastTravelTo('buxoro');
      } else if (city === 'fargona') {
        engine.fastTravelTo('fargona');
      } else if (city === 'xiva') {
        engine.fastTravelTo('xiva');
      }
      const weatherParam = params.get('weather');
      if (weatherParam === 'rain' || weatherParam === 'snow' || weatherParam === 'clear') {
        engine.setWeather(weatherParam);
      }
      const filterParam = params.get('filter');
      if (filterParam === 'cinema' || filterParam === 'neon' || filterParam === 'natural') {
        engine.setVisualFilter(filterParam);
      }
    } else {
      document.body.dataset.state = 'title';
    }

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [updateSave]);

  // Listen for Firebase Google Auth state & hydrate Firestore player profile
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (!user) {
        setPlayerProfile(null);
        return;
      }
      void (async () => {
        try {
          const existing = await fetchPlayerProfile(user.uid);
          if (existing) {
            setPlayerProfile(existing);
            setCharacterGender(existing.characterType);
            setUsername(existing.playerName);
            const restoredAge = clampPlayerAge(existing.age ?? 18);
            setPlayerAge(restoredAge);
            engineRef.current?.setCharacterGender(existing.characterType);
            engineRef.current?.setPlayerAge(restoredAge);
            engineRef.current?.setMultiplayerUsername(existing.playerName);
            if (existing.saveDataJson) {
              try {
                const cloudParsed = sanitizeSave(JSON.parse(existing.saveDataJson));
                if (cloudParsed.totalEarned > 0 || cloudParsed.completedTrips > 0 || cloudParsed.ownedCars.length > 1 || cloudParsed.money !== INITIAL_MONEY) {
                  saveRef.current = cloudParsed;
                  setSave(cloudParsed);
                  localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(cloudParsed));
                  localStorage.setItem(SAVE_BACKUP_KEY, JSON.stringify(cloudParsed));
                  setCloudSyncedLabel('Google akkauntingizdan tiklandi');
                }
              } catch {
                // ignore malformed cloud save
              }
            }
            setOnboardingDismissed(true);
            void touchPlayerLastLogin(user.uid).catch(() => undefined);
          }
        } catch (err) {
          setAuthError(err instanceof Error ? err.message : 'Profilni yuklashda xatolik yuz berdi.');
        }
      })();
    });
    return () => unsub();
  }, []);

  // Apply persisted character gender and age whenever engine finishes initializing
  useEffect(() => {
    engineRef.current?.setCharacterGender(characterGender);
    engineRef.current?.setPlayerAge(playerAge);
  }, [characterGender, playerAge]);

  const handleGoogleLogin = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      const user = await signInWithGoogle();
      setFirebaseUser(user);
      const existing = await fetchPlayerProfile(user.uid);
      if (existing) {
        setPlayerProfile(existing);
        setCharacterGender(existing.characterType);
        setUsername(existing.playerName);
        const restoredAge = clampPlayerAge(existing.age ?? 18);
        setPlayerAge(restoredAge);
        engineRef.current?.setCharacterGender(existing.characterType);
        engineRef.current?.setPlayerAge(restoredAge);
        engineRef.current?.setMultiplayerUsername(existing.playerName);
        if (existing.saveDataJson) {
          try {
            const cloudParsed = sanitizeSave(JSON.parse(existing.saveDataJson));
            saveRef.current = cloudParsed;
            setSave(cloudParsed);
            localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(cloudParsed));
            localStorage.setItem(SAVE_BACKUP_KEY, JSON.stringify(cloudParsed));
            setCloudSyncedLabel('Google akkauntingizdan tiklandi');
          } catch {
            // ignore
          }
        }
        setOnboardingDismissed(true);
        engineRef.current?.startGame();
        void touchPlayerLastLogin(user.uid).catch(() => undefined);
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google orqali kirishda xatolik.');
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const handleCompleteOnboarding = useCallback(
    async (name: string, gender: CharacterGender, age: number) => {
      const safeAge = clampPlayerAge(age);
      setAuthBusy(true);
      setAuthError(null);
      try {
        if (firebaseUser) {
          const created = await saveNewPlayerProfile(
            firebaseUser,
            name,
            gender,
            safeAge,
            JSON.stringify(saveRef.current),
          );
          setPlayerProfile(created);
          setCloudSyncedLabel('Google bulutiga saqlandi');
        }
        try {
          localStorage.setItem('toshkent_char_gender_v1', gender);
          localStorage.setItem('toshkent_player_age_v1', String(safeAge));
        } catch {
          // ignore
        }
        setCharacterGender(gender);
        setPlayerAge(safeAge);
        setUsername(name);
        engineRef.current?.setCharacterGender(gender);
        engineRef.current?.setPlayerAge(safeAge);
        engineRef.current?.setMultiplayerUsername(name);
        setOnboardingDismissed(true);
        setActiveModal('none');
        engineRef.current?.startGame();
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'Profilni saqlashda xatolik.');
      } finally {
        setAuthBusy(false);
      }
    },
    [firebaseUser],
  );

  const handleSaveProfileModal = useCallback(
    async (nextName: string, nextGender: CharacterGender, nextAge: number) => {
      const safeAge = clampPlayerAge(nextAge);
      if (firebaseUser && playerProfile) {
        await updatePlayerProfileFields(firebaseUser.uid, {
          playerName: nextName,
          characterType: nextGender,
          age: safeAge,
          saveDataJson: JSON.stringify(saveRef.current),
        });
        setPlayerProfile((prev) =>
          prev
            ? {
                ...prev,
                playerName: nextName,
                characterType: nextGender,
                age: safeAge,
                updatedAt: new Date().toISOString(),
              }
            : prev,
        );
        setCloudSyncedLabel('Google bulutiga saqlandi');
      }
      try {
        localStorage.setItem('toshkent_char_gender_v1', nextGender);
        localStorage.setItem('toshkent_player_age_v1', String(safeAge));
      } catch {
        // ignore
      }
      setCharacterGender(nextGender);
      setPlayerAge(safeAge);
      setUsername(nextName);
      engineRef.current?.setCharacterGender(nextGender);
      engineRef.current?.setPlayerAge(safeAge);
      engineRef.current?.setMultiplayerUsername(nextName);
    },
    [firebaseUser, playerProfile],
  );

  const handleLogout = useCallback(async () => {
    await logoutGoogle().catch(() => undefined);
    setPlayerProfile(null);
    setFirebaseUser(null);
    setActiveModal('none');
    setOnboardingDismissed(false);
    engineRef.current?.returnToTitle();
  }, []);

  const handleStart = useCallback(() => {
    setActiveModal('none');
    engineRef.current?.startGame();
  }, []);

  const handleOpenModal = useCallback((modal: ActiveModal) => {
    const engine = engineRef.current;
    if (!engine) return;
    if (modal === 'none') {
      setActiveModal('none');
      if (hud.phase !== 'title') {
        engine.resume();
      }
    } else {
      setActiveModal(modal);
      if (hud.phase === 'playing') {
        engine.pause();
      }
    }
  }, [hud.phase]);

  const handlePauseToggle = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (activeModal !== 'none') {
      setActiveModal('none');
      engine.resume();
      return;
    }
    if (hud.phase === 'playing') {
      engine.pause();
    } else if (hud.phase === 'paused') {
      engine.resume();
    }
  }, [activeModal, hud.phase]);

  const cleanupVoiceCall = useCallback(() => {
    try {
      pcRef.current?.close();
    } catch {
      // ignore
    }
    pcRef.current = null;
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    if (remoteAudioRef.current) {
      remoteAudioRef.current.srcObject = null;
    }
    pendingOfferRef.current = null;
    setActiveCallPeer(null);
    setMicMuted(false);
  }, []);

  const ensurePeerConnection = useCallback(async (peerDisplayId: string) => {
    const pc = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
    });
    pcRef.current = pc;
    pc.onicecandidate = (ev) => {
      if (ev.candidate) {
        engineRef.current?.sendVoiceSignal(peerDisplayId, 'ice', ev.candidate.toJSON());
      }
    };
    pc.ontrack = (ev) => {
      if (remoteAudioRef.current && ev.streams[0]) {
        remoteAudioRef.current.srcObject = ev.streams[0];
        void remoteAudioRef.current.play().catch(() => undefined);
      }
    };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected') {
        setActiveCallPeer((prev) => (prev ? { ...prev, state: 'connected' } : prev));
      } else if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
        cleanupVoiceCall();
      }
    };
    if (navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        localStreamRef.current = stream;
        stream.getTracks().forEach((track) => pc.addTrack(track, stream));
      } catch {
        // User denied microphone permission — allow listen-only signaling fallback
      }
    }
    return pc;
  }, [cleanupVoiceCall]);

  const handleStartVoiceCall = useCallback(async (friend: FriendRecord) => {
    cleanupVoiceCall();
    setActiveCallPeer({ displayId: friend.displayId, username: friend.username, state: 'calling' });
    const pc = await ensurePeerConnection(friend.displayId);
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    engineRef.current?.sendVoiceSignal(friend.displayId, 'offer', offer);
  }, [cleanupVoiceCall, ensurePeerConnection]);

  const handleAcceptVoiceCall = useCallback(async () => {
    const pending = pendingOfferRef.current;
    if (!pending) return;
    pendingOfferRef.current = null;
    const pc = await ensurePeerConnection(pending.fromDisplayId);
    await pc.setRemoteDescription(new RTCSessionDescription(pending.sdp));
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    engineRef.current?.sendVoiceSignal(pending.fromDisplayId, 'answer', answer);
    setActiveCallPeer((prev) => (prev ? { ...prev, state: 'connected' } : prev));
  }, [ensurePeerConnection]);

  const handleEndVoiceCall = useCallback(() => {
    const peer = activeCallPeerRef.current;
    if (peer) {
      engineRef.current?.sendVoiceSignal(peer.displayId, 'hangup');
    }
    cleanupVoiceCall();
  }, [cleanupVoiceCall]);

  const handleToggleMicMute = useCallback(() => {
    setMicMuted((prev) => {
      const next = !prev;
      localStreamRef.current?.getAudioTracks().forEach((track) => {
        track.enabled = !next;
      });
      return next;
    });
  }, []);

  useEffect(() => {
    voiceSignalHandlerRef.current = (sig) => {
      if (sig.type === 'offer' && sig.data) {
        pendingOfferRef.current = {
          fromDisplayId: sig.fromDisplayId,
          sdp: sig.data as RTCSessionDescriptionInit,
        };
        setActiveCallPeer({
          displayId: sig.fromDisplayId,
          username: sig.fromUsername || sig.fromDisplayId,
          state: 'ringing',
        });
        setActiveModal('smartphone');
      } else if (sig.type === 'answer' && sig.data && pcRef.current) {
        void pcRef.current
          .setRemoteDescription(new RTCSessionDescription(sig.data as RTCSessionDescriptionInit))
          .then(() => {
            setActiveCallPeer((prev) => (prev ? { ...prev, state: 'connected' } : prev));
          })
          .catch(() => undefined);
      } else if (sig.type === 'ice' && sig.data && pcRef.current) {
        void pcRef.current
          .addIceCandidate(new RTCIceCandidate(sig.data as RTCIceCandidateInit))
          .catch(() => undefined);
      } else if (sig.type === 'hangup') {
        cleanupVoiceCall();
      }
    };
  }, [cleanupVoiceCall]);

  useEffect(() => {
    return () => cleanupVoiceCall();
  }, [cleanupVoiceCall]);

  // Global keyboard shortcuts (Title Enter/Space, Pause Esc/P, Garage G, Houses U, Smartphone Tab, Time N, Weather V, Mute M)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Tab') {
        e.preventDefault();
        if (hud.phase === 'title') return;
        handleOpenModal(activeModal === 'smartphone' ? 'none' : 'smartphone');
        return;
      }
      if (hud.phase === 'title') {
        if (!onboardingDismissed) return;
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          handleStart();
        }
        return;
      }
      if (e.code === 'Escape' || e.code === 'KeyP') {
        e.preventDefault();
        handlePauseToggle();
      } else if (e.code === 'KeyG') {
        handleOpenModal(activeModal === 'garage' ? 'none' : 'garage');
      } else if (e.code === 'KeyU') {
        handleOpenModal(activeModal === 'houses' ? 'none' : 'houses');
      } else if (e.code === 'KeyY') {
        handleOpenModal(activeModal === 'yandex' ? 'none' : 'yandex');
      } else if (e.code === 'KeyN') {
        engineRef.current?.cycleTimeOfDay();
      } else if (e.code === 'KeyV') {
        engineRef.current?.cycleWeather();
      } else if (e.code === 'KeyM') {
        engineRef.current?.toggleMute();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModal, handleOpenModal, handlePauseToggle, handleStart, hud.phase, onboardingDismissed]);

  const handleBuyOrSelectCar = useCallback(
    (carId: CarId) => {
      const res = purchaseCar(saveRef.current, carId);
      if (!res.ok) return;
      saveRef.current = res.save;
      setSave(res.save);
      try {
        localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(res.save));
        localStorage.setItem(SAVE_BACKUP_KEY, JSON.stringify(res.save));
      } catch {
        // ignore
      }
      const paint = res.save.carPaints[carId] ?? CAR_MAP[carId]?.defaultPaint ?? 'white';
      engineRef.current?.setCarAndPaint(carId, paint);
    },
    [],
  );

  const handlePaintCar = useCallback((carId: CarId, paintId: CarPaintId) => {
    const res = paintCar(saveRef.current, carId, paintId);
    if (!res.ok) return;
    saveRef.current = res.save;
    setSave(res.save);
    try {
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(res.save));
        localStorage.setItem(SAVE_BACKUP_KEY, JSON.stringify(res.save));
    } catch {
      // ignore
    }
    engineRef.current?.setCarAndPaint(carId, paintId);
    engineRef.current?.triggerUpgradeEffect();
  }, []);

  const commitSaveWithAchievements = useCallback((nextRaw: SaveState) => {
    const evalRes = evaluateAchievements(nextRaw);
    const finalSave = evalRes.save;
    saveRef.current = finalSave;
    setSave(finalSave);
    try {
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(finalSave));
      localStorage.setItem(SAVE_BACKUP_KEY, JSON.stringify(finalSave));
    } catch {
      // ignore
    }
    if (evalRes.newlyUnlocked.length > 0) {
      engineRef.current?.triggerConfetti();
      engineRef.current?.pushFloatingText('Yangi yutuq!', 'score');
    }
    engineRef.current?.syncMultiplayerStats(finalSave.money + (finalSave.bankBalance ?? 0), finalSave.xp ?? 0);
  }, []);

  const handleUpgradeCar = useCallback((carId: CarId, key: UpgradeKey) => {
    const res = purchaseUpgrade(saveRef.current, carId, key);
    if (!res.ok) return;
    commitSaveWithAchievements(res.save);
    engineRef.current?.onUpgradeApplied();
  }, [commitSaveWithAchievements]);

  const handleBuyHouse = useCallback((houseId: HouseId) => {
    const res = purchaseHouse(saveRef.current, houseId);
    if (!res.ok) return;
    saveRef.current = res.save;
    setSave(res.save);
    try {
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(res.save));
        localStorage.setItem(SAVE_BACKUP_KEY, JSON.stringify(res.save));
    } catch {
      // ignore
    }
    engineRef.current?.setOwnedHouses(res.save.ownedHouses);
  }, []);

  const handleBuyShopItem = useCallback((itemId: ShopItemId, paymentMethod: ShopPaymentMethod = 'cash') => {
    const res = purchaseShopItem(saveRef.current, itemId, paymentMethod);
    if (!res.ok) return;
    saveRef.current = res.save;
    setSave(res.save);
    try {
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(res.save));
        localStorage.setItem(SAVE_BACKUP_KEY, JSON.stringify(res.save));
    } catch {
      // ignore
    }
    engineRef.current?.playUiClick();
    engineRef.current?.pushFloatingText(
      paymentMethod === 'card' ? 'Karta to‘landi!' : 'Xarid qilindi!',
      'money',
    );
  }, []);

  const handleCartChange = useCallback((next: ShopItemId[]) => {
    setCart(next);
    engineRef.current?.setCartCount(next.length);
  }, []);

  const handleCheckoutCart = useCallback(
    async (
      items: ShopItemId[],
      paymentMethod: ShopPaymentMethod,
      cardNumber: string,
    ): Promise<{ ok: boolean; reason?: string }> => {
      const serverRes = await engineRef.current?.checkoutCartWithServer(items, paymentMethod, cardNumber);
      if (serverRes && !serverRes.offline) {
        if (serverRes.ok) {
          engineRef.current?.playUiClick();
          engineRef.current?.pushFloatingText(
            paymentMethod === 'card' ? 'Karta to‘landi!' : 'To‘landi!',
            'money',
          );
        }
        return { ok: serverRes.ok, reason: serverRes.reason };
      }
      // Offline local fallback
      let nextSave = saveRef.current;
      let boughtAny = false;
      let foodAdded = 0;
      for (const id of items) {
        const res = purchaseShopItem(nextSave, id, paymentMethod);
        if (res.ok) {
          nextSave = res.save;
          boughtAny = true;
          if (id === 'non_choy' || id === 'energy') foodAdded += 1;
        }
      }
      if (!boughtAny) return { ok: false, reason: 'Xarid amalga oshmadi' };
      nextSave = {
        ...nextSave,
        carriedFood: Math.min(10, (nextSave.carriedFood ?? 0) + foodAdded),
      };
      saveRef.current = nextSave;
      setSave(nextSave);
      try {
        localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(nextSave));
      localStorage.setItem(SAVE_BACKUP_KEY, JSON.stringify(nextSave));
      } catch {
        // ignore
      }
      engineRef.current?.playUiClick();
      engineRef.current?.triggerConfetti();
      engineRef.current?.pushFloatingText(
        paymentMethod === 'card' ? 'Karta to‘landi!' : 'Xarid qilindi!',
        'money',
      );
      return { ok: true };
    },
    [],
  );

  const handleBankAction = useCallback((nextSave: SaveState) => {
    saveRef.current = nextSave;
    setSave(nextSave);
    try {
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(nextSave));
      localStorage.setItem(SAVE_BACKUP_KEY, JSON.stringify(nextSave));
    } catch {
      // ignore
    }
    engineRef.current?.playUiClick();
  }, []);

  const handleIssueBankCard = useCallback(
    (fullName: string, pin: string) => {
      void (async () => {
        const serverRes = await engineRef.current?.issueCardWithServer(fullName, pin);
        if (serverRes && !serverRes.offline && serverRes.ok) {
          engineRef.current?.pushFloatingText('Yangi karta faol!', 'score');
          return;
        }
        const res = issueBankCard(saveRef.current, fullName);
        if (!res.ok) return;
        handleBankAction(res.save);
        engineRef.current?.triggerConfetti();
        engineRef.current?.pushFloatingText('Yangi karta faol!', 'score');
      })();
    },
    [handleBankAction],
  );

  const handleOrderCafe = useCallback((itemId: CafeItemId, paymentMethod: ShopPaymentMethod) => {
    const res = purchaseCafeItem(saveRef.current, itemId, paymentMethod);
    if (!res.ok) return;
    handleBankAction(res.save);
    engineRef.current?.serveCafeMeal(itemId);
    if (res.healAdded > 0) {
      engineRef.current?.pushFloatingText(`+${res.healAdded} HP`, 'hp');
    }
  }, [handleBankAction]);

  const handleSelectOrBuyOutfit = useCallback((outfitId: OutfitId) => {
    const res = purchaseOrSelectOutfit(saveRef.current, outfitId);
    if (!res.ok) return;
    handleBankAction(res.save);
    engineRef.current?.applyOutfitWithFade(outfitId);
    engineRef.current?.pushFloatingText(
      res.purchased ? 'Yangi kiyim!' : 'Kiyim almashdi',
      'score',
    );
  }, [handleBankAction]);

  const handleBuyMedicine = useCallback((itemId: PharmacyItemId) => {
    const res = purchasePharmacyItem(saveRef.current, itemId);
    if (!res.ok) return;
    handleBankAction(res.save);
    engineRef.current?.pushFloatingText(
      res.healAdded > 0 ? `+${res.healAdded} HP` : 'Sog‘liq 100%',
      'hp',
    );
    if ((res.save.health ?? 0) >= 100) {
      engineRef.current?.triggerConfetti();
    }
  }, [handleBankAction]);

  const handleRestockHouseFridge = useCallback(() => {
    const res = restockHouseFridge(saveRef.current);
    if (!res.ok) return;
    handleBankAction(res.save);
    engineRef.current?.triggerHouseFridgeFlicker();
    engineRef.current?.pushFloatingText('+3 Oziq-ovqat', 'score');
  }, [handleBankAction]);

  const handleRestAtHouse = useCallback(() => {
    const next: SaveState = {
      ...saveRef.current,
      rating: Math.min(5, Math.round((saveRef.current.rating + 0.1) * 10) / 10),
      energyBoostTrips: Math.min(6, (saveRef.current.energyBoostTrips ?? 0) + 1),
    };
    handleBankAction(next);
  }, [handleBankAction]);

  const handleEnterHouse = useCallback((houseId: HouseId) => {
    setActiveModal('none');
    engineRef.current?.resume();
    engineRef.current?.enterHouse(houseId);
  }, []);

  const handleBuyVisualTuning = useCallback(
    (carId: CarId, category: VisualTuningCategory, optionId: string) => {
      const res = purchaseVisualTuning(saveRef.current, carId, category, optionId);
      if (!res.ok) return;
      saveRef.current = res.save;
      setSave(res.save);
      try {
        localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(res.save));
        localStorage.setItem(SAVE_BACKUP_KEY, JSON.stringify(res.save));
      } catch {
        // ignore
      }
      engineRef.current?.applyVisualTuning(getCarVisualTuning(res.save, carId));
    },
    [],
  );

  const handleBuyFurniture = useCallback((furnitureId: FurnitureId) => {
    const res = purchaseFurniture(saveRef.current, furnitureId);
    if (!res.ok) return;
    saveRef.current = res.save;
    setSave(res.save);
    try {
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(res.save));
        localStorage.setItem(SAVE_BACKUP_KEY, JSON.stringify(res.save));
    } catch {
      // ignore
    }
    engineRef.current?.playUiClick();
  }, []);

  const handleRefuel = useCallback((addPercent: number, pricePerLiter: number) => {
    const res = refuelCar(saveRef.current, addPercent, pricePerLiter);
    if (!res.ok) return;
    saveRef.current = res.save;
    setSave(res.save);
    try {
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(res.save));
        localStorage.setItem(SAVE_BACKUP_KEY, JSON.stringify(res.save));
    } catch {
      // ignore
    }
    engineRef.current?.setFuel(res.save.fuel ?? 100);
  }, []);

  const handleLocateGps = useCallback((x: number, z: number, label: string) => {
    engineRef.current?.setCustomGps({ x, z, label });
    setActiveModal('none');
    engineRef.current?.resume();
  }, []);

  const handleBindMinimap = useCallback((canvas: HTMLCanvasElement | null) => {
    engineRef.current?.setMinimapCanvas(canvas);
  }, []);

  return (
    <ErrorBoundary>
    <main className="relative w-full h-full overflow-hidden bg-[#0b1320]">
      {/* Isolated WebGL Canvas Container (never re-rendered on React HUD updates) */}
      <div ref={mountRef} className="fixed inset-0 w-full h-full" />

      {hud.phase === 'title' && activeModal === 'none' && !onboardingDismissed && (
        <AuthOnboardingModal
          authReady={authReady}
          firebaseUser={firebaseUser}
          initialName={playerProfile?.playerName ?? ''}
          initialGender={characterGender}
          initialAge={playerAge}
          busy={authBusy}
          errorMsg={authError}
          onGoogleLogin={() => void handleGoogleLogin()}
          onCompleteProfile={(name, gender, age) => void handleCompleteOnboarding(name, gender, age)}
          onSkipGuest={() => {
            setOnboardingDismissed(true);
            setActiveModal('none');
          }}
        />
      )}

      {hud.phase === 'title' && activeModal === 'none' && onboardingDismissed && (
        <TitleScreen
          money={save.money}
          activeCarName={CAR_MAP[save.activeCar]?.name ?? 'Daewoo Matiz'}
          completedTrips={save.completedTrips}
          onStart={handleStart}
          onOpenGarage={() => handleOpenModal('garage')}
        />
      )}

      {hud.phase !== 'title' && hud.flightPhase === 'idle' && (
        <GameHud
          hud={hud}
          username={username}
          onChangeUsername={(next) => {
            const clean = engineRef.current?.setMultiplayerUsername(next) ?? next;
            setUsername(clean);
          }}
          onTogglePointerLock={() => engineRef.current?.togglePointerLock()}
          onBindMinimap={handleBindMinimap}
          onOpenGarage={() => handleOpenModal('garage')}
          onOpenHouses={() => handleOpenModal('houses')}
          onOpenShop={() => handleOpenModal('shop')}
          onOpenBank={() => handleOpenModal('bank')}
          onOpenDistricts={() => setDistrictsOpen(true)}
          onOpenDubaiDistricts={() => setDubaiDistrictsOpen(true)}
          onEnterBank3D={() => {
            setActiveModal('none');
            engineRef.current?.resume();
            engineRef.current?.routeToLifeLocation('bank');
          }}
          onEnterCafe3D={() => {
            setActiveModal('none');
            engineRef.current?.resume();
            engineRef.current?.routeToLifeLocation('cafe');
          }}
          onEnterClothing3D={() => {
            setActiveModal('none');
            engineRef.current?.resume();
            engineRef.current?.routeToLifeLocation('clothing');
          }}
          onEnterPharmacy3D={() => {
            setActiveModal('none');
            engineRef.current?.resume();
            engineRef.current?.routeToLifeLocation('pharmacy');
          }}
          onOpenMap={() => handleOpenModal('map')}
          onCycleCamera={() => engineRef.current?.cycleCamera()}
          onCycleTime={() => engineRef.current?.cycleTimeOfDay()}
          onCycleWeather={() => engineRef.current?.cycleWeather()}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onPause={() => engineRef.current?.pause()}
          onTriggerAction={() => engineRef.current?.triggerPrimaryAction()}
          onTouchChange={(throttle, steer, drift) =>
            engineRef.current?.setTouchInput(throttle, steer, drift)
          }
          onHorn={() => engineRef.current?.triggerHorn()}
          onAcceptMafia={() => engineRef.current?.acceptMafiaMission()}
          onDeclineMafia={() => engineRef.current?.declineMafiaMission()}
          onTriggerMafia={() => engineRef.current?.triggerMafiaOffer()}
          onToggleEnterExit={() => engineRef.current?.toggleEnterExitCar()}
          onToggleDoors={() => engineRef.current?.toggleDoors()}
          onToggleWindows={() => engineRef.current?.toggleWindows()}
          onToggleHazard={() => engineRef.current?.toggleHazard()}
          onToggleHood={() => engineRef.current?.toggleHood()}
          onToggleTrunk={() => engineRef.current?.toggleTrunk()}
          onRouteGasStation={() => engineRef.current?.routeToNearestGasStation()}
          onOpenJobs={() => handleOpenModal('jobs')}
          onOpenFarm={() => handleOpenModal('farm')}
          onOpenLifeHub={() => handleOpenModal('lifehub')}
          onOpenSocial={() => {
            engineRef.current?.syncMultiplayerStats(saveRef.current.money + (saveRef.current.bankBalance ?? 0), saveRef.current.xp ?? 0);
            handleOpenModal('social');
          }}
          onOpenAvatar={() => setActiveModal('avatar')}
          onOpenAuction={() => handleOpenModal('auction')}
          onOpenWheel={() => handleOpenModal('wheel')}
          onOpenArt={() => handleOpenModal('art')}
          onOpenMusic={() => {
            setActiveModal('music');
            engineRef.current?.resume();
          }}
          onOpenTravel={() => handleOpenModal('travel')}
          onOpenRoadside={() => {
            setActiveModal('roadside');
            engineRef.current?.resume();
          }}
          onOpenBus={() => handleOpenModal('bus')}
          onOpenSalon={() => setActiveModal('salon')}
          onOpenFamily={() => handleOpenModal('family')}
          onOpenSchool={() => handleOpenModal('school')}
          onCycleVisualFilter={() => engineRef.current?.cycleVisualFilter()}
          onExportGlb={() => void engineRef.current?.exportActiveCarGlb()}
          onOpenProfile={() => handleOpenModal('profile')}
          onOpenYandex={() => handleOpenModal('yandex')}
          onToggleDayNight={() => engineRef.current?.toggleDayNight()}
          onOpenSmartphone={() => handleOpenModal('smartphone')}
          onRouteAutoRepair={() => engineRef.current?.routeToAutoRepair()}
          onGpsTo={(x, z, label) => {
            setActiveModal('none');
            engineRef.current?.resume();
            engineRef.current?.setCustomGps({ x, z, label });
          }}
          onTriggerIncomingOrder={() => {
            const list = generateYandexDriverOrders(
              orderSeedRef.current++,
              hud.playerX,
              hud.playerZ,
              2,
            );
            const picked = list[0];
            if (picked) {
              setIncomingOrder(picked);
            }
          }}
        />
      )}

      {hud.phase === 'playing' && activeModal === 'none' && incomingOrder && (
        <IncomingOrderBanner
          order={incomingOrder}
          onAccept={(order) => {
            setIncomingOrder(null);
            engineRef.current?.resume();
            engineRef.current?.setCustomGps({
              x: order.pickupX,
              z: order.pickupZ,
              label: `${order.kind === 'eats' || order.kind === 'market' ? 'OVQAT' : 'TAXI'}: ${order.pickupLabel}`,
            });
          }}
          onDecline={() => setIncomingOrder(null)}
        />
      )}

      {hud.phase === 'playing' && hud.playerMode === 'in_house' && activeModal === 'none' && (
        <HouseInteriorOverlay
          houseId={hud.activeHouseId}
          interiorState={hud.interiorState}
          ownedFurniture={save.ownedFurniture ?? []}
          fridgeStock={hud.fridgeStock}
          carriedFood={hud.carriedFood}
          money={save.money}
          onToggleTv={() => engineRef.current?.toggleInteriorTv()}
          onToggleLights={() => engineRef.current?.toggleInteriorLights()}
          onToggleFridge={() => engineRef.current?.toggleInteriorFridge()}
          onToggleWardrobe={() => engineRef.current?.toggleInteriorWardrobe()}
          onRestBed={() => engineRef.current?.restAtHouseBed()}
          onRestockFridge={handleRestockHouseFridge}
          onPlaceFoodInFridge={() => engineRef.current?.placeFoodInHouseFridge()}
          onBuyFurniture={handleBuyFurniture}
          onOpenBooks={() => setActiveModal('school')}
          onExportHouseGlb={() => void engineRef.current?.exportHouseGlb()}
          onExit={() => engineRef.current?.exitInterior()}
        />
      )}

      {hud.phase === 'playing' && hud.playerMode === 'in_shop' && activeModal === 'none' && (
        <ShopInteriorOverlay
          shopId={hud.activeShopId}
          onOpenCounter={() => {
            setActiveModal('shop');
            engineRef.current?.pause();
          }}
          onExit={() => engineRef.current?.exitInterior()}
        />
      )}

      {hud.phase === 'playing' && activeModal === 'none' && (
        <InteriorActionBar
          mode={hud.playerMode}
          mirrorOrbit={hud.mirrorOrbit}
          bankAlert={hud.bankAlert}
          onOpenBank={() => handleOpenModal('bank')}
          onTriggerBankAlert={() => engineRef.current?.triggerBankAlert(!hud.bankAlert)}
          onOpenCafe={() => handleOpenModal('cafe')}
          onOpenClothing={() => handleOpenModal('clothing')}
          onToggleMirrorOrbit={() => engineRef.current?.setMirrorOrbit(!hud.mirrorOrbit)}
          onOpenPharmacy={() => handleOpenModal('pharmacy')}
          onExit={() => engineRef.current?.exitInterior()}
        />
      )}

      {hud.phase !== 'title' && (
        <>
          <VisualFilterOverlay filter={hud.visualFilter} />
          <WeatherOverlay
            weather={hud.weather}
            lightningFlash={hud.lightningFlash}
            inInterior={hud.playerMode.startsWith('in_') || hud.flightPhase !== 'idle'}
            rainLevel={hud.rainLevel}
            snowLevel={hud.snowLevel}
          />
        </>
      )}

      <LifeEffectsOverlay
        floatingTexts={hud.floatingTexts}
        confettiId={hud.confettiId}
        bankAlert={hud.bankAlert}
        heartBurstId={hud.heartBurstId}
        weddingBurstId={hud.weddingBurstId}
        bookGlowId={hud.bookGlowId}
        diplomaBurstId={hud.diplomaBurstId}
        isSleeping={hud.isSleeping}
        sleepProgress={hud.sleepProgress}
        busRideActive={hud.busRideActive}
        busRideLabel={hud.busRideLabel}
        busRideProgress={hud.busRideProgress}
      />

      {gasStationId && (
        <GasStationModal
          stationId={gasStationId}
          fuel={hud.fuel}
          money={save.money}
          onRefuel={handleRefuel}
          onClose={() => {
            setGasStationId(null);
            engineRef.current?.resume();
          }}
        />
      )}

      {talkingNpcId && (() => {
        const npc = getAiNpcById(talkingNpcId);
        if (!npc) return null;
        return (
          <NpcVoiceModal
            npc={npc}
            cityName={hud.cityName}
            timeOfDay={hud.timeOfDay}
            onSpeakingChange={(isSpeaking) => {
              engineRef.current?.setTalkingNpcState(talkingNpcId, isSpeaking);
            }}
            onInsultNpc={(npcName, line) => {
              engineRef.current?.reportNpcInsult(npcName, line);
            }}
            onClose={() => {
              setTalkingNpcId(null);
              engineRef.current?.setTalkingNpcState(null, false);
            }}
          />
        );
      })()}

      {activeModal === 'garage' && (
        <GarageModal
          save={save}
          customGlbName={customGlbName}
          onClose={() => handleOpenModal('none')}
          onBuyOrSelect={(carId) => {
            setCustomGlbName(null);
            handleBuyOrSelectCar(carId);
          }}
          onPaint={handlePaintCar}
          onUpgrade={handleUpgradeCar}
          onBuyVisualTuning={handleBuyVisualTuning}
          onLoadCustomGlb={(file) => {
            void engineRef.current?.loadCustomGlbCar(file).then((ok) => {
              if (ok) setCustomGlbName(file.name);
            });
          }}
          onResetCustomGlb={() => {
            engineRef.current?.resetCustomGlbCar();
            setCustomGlbName(null);
          }}
          onUiClick={() => engineRef.current?.playUiClick()}
        />
      )}

      {activeModal === 'houses' && (
        <HousesModal
          save={save}
          onClose={() => handleOpenModal('none')}
          onBuyHouse={handleBuyHouse}
          onEnterHouse={handleEnterHouse}
          onLocateHouse={handleLocateGps}
        />
      )}

      {activeModal === 'house_interior' && interiorHouseId && (
        <HouseInteriorModal
          houseId={interiorHouseId}
          save={save}
          onRest={handleRestAtHouse}
          onClose={() => handleOpenModal('none')}
        />
      )}

      {activeModal === 'shop' && (
        <ShopModal
          save={save}
          cart={cart}
          onCartChange={handleCartChange}
          onBuy={handleBuyShopItem}
          onCheckoutCart={handleCheckoutCart}
          onLocateShop={handleLocateGps}
          onClose={() => handleOpenModal('none')}
        />
      )}

      {activeModal === 'bank' && (
        <BankModal
          save={save}
          onDeposit={(amt) => {
            const res = bankDeposit(saveRef.current, amt);
            if (res.ok) handleBankAction(res.save);
          }}
          onWithdraw={(amt) => {
            const res = bankWithdraw(saveRef.current, amt);
            if (res.ok) handleBankAction(res.save);
          }}
          onTakeLoan={(amt) => {
            const res = bankTakeLoan(saveRef.current, amt);
            if (res.ok) handleBankAction(res.save);
          }}
          onRepayLoan={(amt) => {
            const res = bankRepayLoan(saveRef.current, amt);
            if (res.ok) handleBankAction(res.save);
          }}
          onIssueCard={handleIssueBankCard}
          onTriggerAlert={() => engineRef.current?.triggerBankAlert(true)}
          onLocateBank={handleLocateGps}
          onClose={() => handleOpenModal('none')}
        />
      )}

      {activeModal === 'cafe' && (
        <CafeModal
          save={save}
          onOrder={handleOrderCafe}
          onClose={() => handleOpenModal('none')}
        />
      )}

      {activeModal === 'clothing' && (
        <ClothingModal
          save={save}
          mirrorOrbit={hud.mirrorOrbit}
          onSelectOrBuy={handleSelectOrBuyOutfit}
          onToggleMirrorOrbit={() => engineRef.current?.setMirrorOrbit(!hud.mirrorOrbit)}
          onClose={() => handleOpenModal('none')}
        />
      )}

      {activeModal === 'pharmacy' && (
        <PharmacyModal
          save={save}
          onBuyMedicine={handleBuyMedicine}
          onClose={() => handleOpenModal('none')}
        />
      )}

      {activeModal === 'map' && (
        <MapModal
          playerPos={engineRef.current?.getPlayerPosition() ?? { x: 0, z: 36, heading: Math.PI }}
          ownedHouses={save.ownedHouses}
          activeJob={hud.activeJob}
          waitingJobs={hud.waitingJobs}
          routePoints={hud.routePoints}
          policePositions={hud.policePositions}
          mafiaStage={hud.mafia.stage}
          onSelectGps={handleLocateGps}
          onClose={() => handleOpenModal('none')}
        />
      )}

      {activeModal === 'jobs' && (
        <JobCenterModal
          save={save}
          onClose={() => handleOpenModal('none')}
          onBuyDiploma={() => {
            const res = buyDiploma(saveRef.current);
            if (!res.ok) return;
            commitSaveWithAchievements(res.save);
            engineRef.current?.triggerConfetti();
            engineRef.current?.pushFloatingText('Diplom olindi!', 'score');
          }}
          onFinishTest={(jobId: JobId, passed: boolean) => {
            const res = completeJobExam(saveRef.current, jobId, passed);
            if (!res.ok) return;
            if (res.passed) {
              commitSaveWithAchievements(res.save);
              engineRef.current?.triggerConfetti();
              engineRef.current?.pushFloatingText(`+${res.xpEarned} XP`, 'score');
            }
          }}
          onNavigateGps={() => {
            engineRef.current?.navigateToHub('ypx');
            handleOpenModal('none');
          }}
        />
      )}

      {activeModal === 'farm' && (
        <FarmModal
          save={save}
          onClose={() => handleOpenModal('none')}
          onStartWork={(plotId, kind) => {
            const idx = Math.max(0, (saveRef.current.farmPlots ?? []).findIndex((p) => p.id === plotId));
            engineRef.current?.startFarmWorkAnimation(kind, idx, 2.4);
          }}
          onPlow={(plotId) => {
            const res = plowFarmPlot(saveRef.current, plotId);
            if (res.ok) {
              commitSaveWithAchievements(res.save);
              engineRef.current?.triggerFarmBurst(Math.max(0, (res.save.farmPlots ?? []).findIndex((p) => p.id === plotId)));
              engineRef.current?.playUiClick();
            }
          }}
          onPlant={(plotId, crop: CropType) => {
            const res = plantFarmPlot(saveRef.current, plotId, crop);
            if (res.ok) {
              commitSaveWithAchievements(res.save);
              engineRef.current?.triggerFarmBurst(Math.max(0, (res.save.farmPlots ?? []).findIndex((p) => p.id === plotId)));
              engineRef.current?.playUiClick();
            }
          }}
          onWater={(plotId) => {
            const res = waterFarmPlot(saveRef.current, plotId);
            if (res.ok) {
              commitSaveWithAchievements(res.save);
              engineRef.current?.triggerFarmBurst(Math.max(0, (res.save.farmPlots ?? []).findIndex((p) => p.id === plotId)));
              engineRef.current?.playUiClick();
            }
          }}
          onHarvest={(plotId) => {
            const res = harvestAndSellPlot(saveRef.current, plotId);
            if (res.ok) {
              commitSaveWithAchievements(res.save);
              engineRef.current?.triggerFarmBurst(Math.max(0, (res.save.farmPlots ?? []).findIndex((p) => p.id === plotId)));
              engineRef.current?.triggerConfetti();
              engineRef.current?.pushFloatingText(`+${res.cropName} sotildi!`, 'money');
            }
          }}
          onNavigateGps={() => {
            engineRef.current?.navigateToHub('farm');
            handleOpenModal('none');
          }}
        />
      )}

      {activeModal === 'landmark' && (
        <LandmarkInfoModal
          landmark={selectedLandmark}
          visitedIds={save.visitedLandmarks ?? []}
          photographedIds={save.photographedLandmarks ?? []}
          onClose={() => handleOpenModal('none')}
          onSelectLandmark={(lm) => {
            setSelectedLandmark(lm);
            engineRef.current?.markLandmarkSeen(lm.id);
          }}
          onTakePhoto={(lmId) => {
            engineRef.current?.triggerPhotoFlash(lmId);
          }}
          onNavigate={(id) => {
            engineRef.current?.navigateToHub(id);
            handleOpenModal('none');
          }}
        />
      )}

      {activeModal === 'lifehub' && (
        <LifeHubModal
          save={save}
          onClose={() => handleOpenModal('none')}
          onClaimDailyQuest={() => {
            const res = claimDailyQuest(saveRef.current);
            if (!res.ok) return;
            commitSaveWithAchievements(res.save);
            engineRef.current?.triggerConfetti();
            engineRef.current?.pushFloatingText('Kunlik mukofot!', 'money');
          }}
          onChangeSeason={(season: SeasonId) => {
            commitSaveWithAchievements({ ...saveRef.current, season });
            engineRef.current?.playUiClick();
          }}
          onOpenLandmark={(lmId) => {
            const lm = SAMARKAND_LANDMARKS.find((l) => l.id === lmId);
            if (lm) {
              setSelectedLandmark(lm);
              engineRef.current?.markLandmarkSeen(lm.id);
              setActiveModal('landmark');
            }
          }}
          onNavigateLandmark={(id) => {
            engineRef.current?.navigateToHub(id);
            handleOpenModal('none');
          }}
        />
      )}

      {activeModal === 'social' && (
        <SocialModal
          messages={chatMessages}
          leaderboard={leaderboard}
          localName={username}
          localWealth={save.money + (save.bankBalance ?? 0)}
          localXp={save.xp ?? 0}
          localStyleScore={computeStyleScore(save)}
          localClan={save.clan ?? null}
          onSaveClan={(nextClan) => {
            commitSaveWithAchievements({ ...saveRef.current, clan: nextClan });
            engineRef.current?.syncMultiplayerStats(
              saveRef.current.money + (saveRef.current.bankBalance ?? 0),
              saveRef.current.xp ?? 0,
            );
          }}
          onClose={() => handleOpenModal('none')}
          onSendChat={(text) => {
            engineRef.current?.sendChatMessage(text);
          }}
        />
      )}

      {activeModal === 'avatar' && (
        <AvatarStudioModal
          value={save.avatarCustom ?? DEFAULT_AVATAR_CUSTOM}
          styleScore={computeStyleScore(save)}
          onChange={(next) => {
            commitSaveWithAchievements({ ...saveRef.current, avatarCustom: next });
            engineRef.current?.applyAvatarCustomization(next);
          }}
          onOrbitToggle={(active) => engineRef.current?.setAvatarOrbit(active)}
          onClose={() => {
            engineRef.current?.setAvatarOrbit(false);
            setActiveModal('none');
          }}
        />
      )}

      {activeModal === 'auction' && (
        <AuctionModal
          money={save.money}
          ownedLotIds={save.auctionWins ?? []}
          onWinLot={(lotId, bidAmount) => {
            const res = claimAuctionWin(saveRef.current, lotId, bidAmount);
            if (!res.ok) return false;
            commitSaveWithAchievements(res.save);
            engineRef.current?.triggerConfetti();
            engineRef.current?.pushFloatingText('Auksion g‘olibi!', 'score');
            return true;
          }}
          onClose={() => handleOpenModal('none')}
        />
      )}

      {activeModal === 'wheel' && (
        <LuckyWheelModal
          money={save.money}
          onSpin={() => {
            const res = spinLuckyWheel(saveRef.current);
            if (!res.ok) return { ok: false, reason: res.reason, prizeIndex: 0, label: '' };
            commitSaveWithAchievements(res.save);
            engineRef.current?.triggerConfetti();
            return { ok: true, prizeIndex: res.prizeIndex, label: res.label };
          }}
          onClose={() => handleOpenModal('none')}
        />
      )}

      {activeModal === 'art' && (
        <ArtStudioModal
          soldCount={save.artSoldCount ?? 0}
          onSellArt={(strokeScore) => {
            const res = sellArtwork(saveRef.current, strokeScore);
            commitSaveWithAchievements(res.save);
            engineRef.current?.triggerConfetti();
            engineRef.current?.pushFloatingText(`+${res.earned} so‘m`, 'money');
            return { earned: res.earned, xpEarned: res.xpEarned };
          }}
          onClose={() => handleOpenModal('none')}
        />
      )}

      {activeModal === 'music' && (
        <MusicStudioModal
          onMusicActiveChange={(active) => engineRef.current?.setMusicActive(active)}
          onClose={() => {
            engineRef.current?.setMusicActive(false);
            setActiveModal('none');
          }}
        />
      )}

      {activeModal === 'travel' && (
        <FastTravelOverlay
          currentRegion={hud.regionName}
          onTravel={(cityId) => engineRef.current?.fastTravelTo(cityId)}
          onOpenAirport={() => handleOpenModal('airport')}
          onClose={() => handleOpenModal('none')}
        />
      )}

      {activeModal === 'airport' && (
        <AirportModal
          currentRegion={hud.regionName}
          playerMoney={save.money}
          onBookFlight={(cityId) => {
            setActiveModal('none');
            engineRef.current?.resume();
            engineRef.current?.bookAirportFlight(cityId);
          }}
          onClose={() => handleOpenModal('none')}
        />
      )}

      {hud.flightPhase !== 'idle' && (
        <FlightCabinOverlay
          flightPhase={hud.flightPhase}
          flightCode={hud.flightCode}
          origin={hud.flightOrigin}
          destination={hud.flightDestination}
          progress={hud.flightProgress}
          altitudeM={hud.flightAltitudeM}
          speedKmh={hud.flightSpeedKmh}
          cabinView={hud.flightCabinView}
          onChangeView={(view) => engineRef.current?.setFlightCabinView(view)}
          onSkip={() => engineRef.current?.skipFlight()}
        />
      )}

      {activeModal === 'roadside' && (
        <RoadsideModal
          fuel={hud.fuel}
          save={save}
          roadside={hud.roadside}
          onRequest={(type) =>
            engineRef.current?.requestRoadside(type) ?? { ok: false, reason: 'O‘yin tayyor emas.' }
          }
          onCancel={() => engineRef.current?.cancelRoadside()}
          onPay={(method) =>
            engineRef.current?.payRoadside(method) ?? { ok: false, reason: 'O‘yin tayyor emas.' }
          }
          onClose={() => {
            setActiveModal('none');
            engineRef.current?.resume();
          }}
        />
      )}

      {activeModal === 'bus' && (
        <BusModal
          money={save.money}
          onSelectStop={(stopId) => {
            const res = engineRef.current?.startBusRide(stopId);
            if (res?.ok) {
              setActiveModal('none');
            }
          }}
          onClose={() => handleOpenModal('none')}
        />
      )}

      {activeModal === 'salon' && (
        <SalonModal
          save={save}
          value={save.avatarCustom ?? DEFAULT_AVATAR_CUSTOM}
          onChangeAvatar={(next) => {
            commitSaveWithAchievements({ ...saveRef.current, avatarCustom: next });
            engineRef.current?.applyAvatarCustomization(next);
          }}
          onSelectOutfit={handleSelectOrBuyOutfit}
          onBuyFaceCare={() => {
            if (saveRef.current.money < SALON_FACE_CARE_COST) return;
            commitSaveWithAchievements({
              ...saveRef.current,
              money: saveRef.current.money - SALON_FACE_CARE_COST,
              facialCare: true,
              health: Math.min(100, (saveRef.current.health ?? 80) + 15),
            });
            engineRef.current?.triggerConfetti();
            engineRef.current?.pushFloatingText('Yuz parvarishi +100%!', 'score');
          }}
          onOrbitToggle={(active) => engineRef.current?.setAvatarOrbit(active)}
          onClose={() => {
            engineRef.current?.setAvatarOrbit(false);
            setActiveModal('none');
          }}
        />
      )}

      {activeModal === 'family' && (
        <FamilyModal
          save={save}
          onAction={(npcId, action) => {
            const res = performFamilyAction(saveRef.current, npcId, action);
            if (!res.ok) return;
            commitSaveWithAchievements(res.save);
            engineRef.current?.triggerHeartBurst();
            engineRef.current?.pushFloatingText(res.message, 'hp');
          }}
          onPropose={(npcId) => {
            const res = proposeMarriage(saveRef.current, npcId);
            if (!res.ok) {
              if (res.reason) engineRef.current?.pushFloatingText(res.reason, 'warn');
              return;
            }
            commitSaveWithAchievements(res.save);
            if (res.accepted) {
              engineRef.current?.triggerWeddingBurst();
              engineRef.current?.pushFloatingText(`Nikoh muborak! ${res.partnerName}`, 'score');
            }
          }}
          onWelcomeChild={() => {
            const res = welcomeChild(saveRef.current);
            if (!res.ok) return;
            commitSaveWithAchievements(res.save);
            engineRef.current?.triggerWeddingBurst();
            engineRef.current?.pushFloatingText(`Yangi chaqaloq: ${res.child?.name ?? ''}!`, 'score');
          }}
          onGrowChildren={() => {
            const res = growChildren(saveRef.current);
            if (!res.grew) return;
            commitSaveWithAchievements(res.save);
            engineRef.current?.triggerConfetti();
            engineRef.current?.pushFloatingText('Bolalar ulg‘aymoqda!', 'score');
          }}
          onClose={() => handleOpenModal('none')}
        />
      )}

      {activeModal === 'school' && (
        <SchoolModal
          save={save}
          onReadBook={(bookId) => {
            const res = readLibraryBook(saveRef.current, bookId);
            if (!res.ok) return;
            commitSaveWithAchievements(res.save);
            engineRef.current?.triggerBookGlow();
            if (res.xpEarned > 0) {
              engineRef.current?.pushFloatingText(`+${res.xpEarned} XP (Bilim)`, 'score');
            }
          }}
          onSubmitExam={(answers) => {
            const res = gradeDiplomaExam(saveRef.current, answers);
            commitSaveWithAchievements(res.save);
            if (res.passed) {
              engineRef.current?.triggerDiplomaBurst();
              engineRef.current?.pushFloatingText('Diplom olindi!', 'score');
            } else {
              engineRef.current?.pushFloatingText('Qayta urining!', 'warn');
            }
            return { passed: res.passed, score: res.score, total: res.total };
          }}
          onClose={() => handleOpenModal('none')}
        />
      )}

      <OfflineIndicator />

      {activeModal === 'yandex' && (
        <YandexAppModal
          save={save}
          playerName={playerProfile?.playerName ?? username}
          cityName={hud.cityName}
          activeCarName={CAR_MAP[save.activeCar]?.name ?? 'Daewoo Matiz'}
          playerX={engineRef.current?.getPlayerPosition()?.x ?? 0}
          playerZ={engineRef.current?.getPlayerPosition()?.z ?? 36}
          onSpendMoney={(amount: number, method: YandexPaymentMethod, meta) => {
            const cur = saveRef.current;
            const useCard = method === 'card' || method === 'plus';
            if (useCard && (cur.bankBalance ?? 0) < amount && cur.money < amount) return false;
            if (!useCard && cur.money < amount) return false;
            const deductFromCard = useCard && (cur.bankBalance ?? 0) >= amount;
            const cashback = method === 'plus' ? Math.round(amount * 0.05) : 0;
            commitSaveWithAchievements({
              ...cur,
              money: deductFromCard ? cur.money + cashback : cur.money - amount + cashback,
              bankBalance: deductFromCard ? (cur.bankBalance ?? 0) - amount : cur.bankBalance ?? 0,
              health: Math.min(100, (cur.health ?? 80) + (meta.health ?? 0)),
              hunger: Math.min(100, (cur.hunger ?? 80) + (meta.hunger ?? 0)),
              energy: Math.min(100, (cur.energy ?? 85) + (meta.energy ?? 0)),
              fridgeStock: Math.min(10, (cur.fridgeStock ?? 2) + (meta.fridgeAdd ?? 0)),
              xp: (cur.xp ?? 0) + (meta.xp ?? 0),
            });
            engineRef.current?.playUiClick();
            engineRef.current?.pushFloatingText(meta.label, 'score');
            return true;
          }}
          onEarnMoney={(amount, xp, label) => {
            if (engineRef.current?.isPlayerJailed()) {
              engineRef.current.pushFloatingText('Qamoqda pul yig‘ish taqiqlangan!', 'warn');
              return;
            }
            const cur = saveRef.current;
            commitSaveWithAchievements({
              ...cur,
              money: cur.money + amount,
              completedTrips: cur.completedTrips + 1,
              totalEarned: cur.totalEarned + amount,
              xp: (cur.xp ?? 0) + xp,
            });
            engineRef.current?.triggerConfetti();
            engineRef.current?.pushFloatingText(`+${amount.toLocaleString('uz-UZ')} so‘m · ${label}`, 'money');
          }}
          onSetGps={(x, z, label) => {
            handleLocateGps(x, z, label);
          }}
          onRideToPlace={(place: YandexPlace) => {
            // Set GPS route instead of instant teleport so player drives to the venue!
            engineRef.current?.setCustomGps({ x: place.x, z: place.z, label: place.name });
            engineRef.current?.pushFloatingText(`GPS: ${place.name}`, 'score');
            handleOpenModal('none');
          }}
          onClose={() => handleOpenModal('none')}
        />
      )}

      {activeModal === 'profile' && (
        <ProfileModal
          userId={firebaseUser?.uid ?? 'guest_local_01'}
          googleEmail={firebaseUser?.email ?? null}
          photoURL={firebaseUser?.photoURL ?? null}
          playerName={playerProfile?.playerName ?? username}
          characterType={characterGender}
          playerAge={playerAge}
          isGoogleLinked={Boolean(firebaseUser)}
          cloudSyncedLabel={cloudSyncedLabel}
          onSaveProfile={handleSaveProfileModal}
          onSyncCloudNow={async () => {
            if (!firebaseUser) return;
            const ok = await syncGameSaveToCloud(firebaseUser.uid, saveRef.current);
            setCloudSyncedLabel(ok ? 'Google bulutiga saqlandi!' : 'Saqlashda xatolik');
          }}
          onExportCharacterGlb={(gender) => void engineRef.current?.exportCharacterGlb(gender)}
          onLogout={() => void handleLogout()}
          onGoogleLogin={() => void handleGoogleLogin()}
          onClose={() => handleOpenModal('none')}
        />
      )}

      {activeModal === 'smartphone' && (
        <SmartphoneModal
          hud={hud}
          save={save}
          userEmail={firebaseUser?.email ?? null}
          friends={friends}
          invites={invites}
          chatMessages={chatMessages}
          directMessages={directMessages}
          activeCallPeer={activeCallPeer}
          micMuted={micMuted}
          onClose={() => handleOpenModal('none')}
          onToggleDayNight={() => engineRef.current?.toggleDayNight()}
          onCycleWeather={() => engineRef.current?.cycleWeather()}
          onCycleVisualFilter={() => engineRef.current?.cycleVisualFilter()}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onSetGps={(x, z, label) => {
            engineRef.current?.setCustomGps({ x, z, label });
            handleOpenModal('none');
          }}
          onClearGps={() => engineRef.current?.setCustomGps(null)}
          onSearchFriend={(displayId) =>
            engineRef.current
              ? engineRef.current.searchFriendById(displayId)
              : Promise.resolve({ found: false, reason: 'Offline' })
          }
          onInviteFriend={(toDisplayId) => engineRef.current?.sendFriendInvite(toDisplayId)}
          onRespondInvite={(fromDisplayId, accept) =>
            engineRef.current?.respondFriendInvite(fromDisplayId, accept)
          }
          onToggleShareLocation={(share) =>
            engineRef.current?.setShareLocationWithFriends(share)
          }
          onSendChat={(text) => engineRef.current?.sendChatMessage(text)}
          onSendDm={(toDisplayId, text) => engineRef.current?.sendDirectMessage(toDisplayId, text)}
          onStartVoiceCall={(friend) => void handleStartVoiceCall(friend)}
          onAcceptVoiceCall={() => void handleAcceptVoiceCall()}
          onEndVoiceCall={handleEndVoiceCall}
          onToggleMicMute={handleToggleMicMute}
          onOpenModal={(modal) => handleOpenModal(modal)}
          onStartAmbulance={() => {
            engineRef.current?.startAmbulanceMission();
            handleOpenModal('none');
          }}
        />
      )}

      <audio ref={remoteAudioRef} autoPlay className="hidden" />

      {hud.phase !== 'title' && (
        <PrisonOverlay
          hud={hud}
          onClaimMeal={() => engineRef.current?.claimDailyPrisonMeal()}
          onAttemptEscape={() => engineRef.current?.attemptPrisonEscapeAction()}
        />
      )}

      {hud.phase === 'paused' && activeModal === 'none' && (
        <PauseModal
          money={save.money}
          completedTrips={save.completedTrips}
          rating={save.rating}
          onResume={() => engineRef.current?.resume()}
          onRestart={() => engineRef.current?.restartToSpawn()}
          onTitle={() => engineRef.current?.returnToTitle()}
        />
      )}

      <TashkentDistrictsModal
        open={districtsOpen}
        playerX={hud.playerX}
        playerZ={hud.playerZ}
        onClose={() => setDistrictsOpen(false)}
        onGps={(x, z, label) => engineRef.current?.setCustomGps({ x, z, label })}
        onTeleport={(x, z, heading, label) => {
          engineRef.current?.resume();
          engineRef.current?.teleportToCoords(x, z, heading, label);
        }}
      />

      <DubaiDistrictsModal
        open={dubaiDistrictsOpen}
        playerX={hud.playerX}
        playerZ={hud.playerZ}
        onClose={() => setDubaiDistrictsOpen(false)}
        onGps={(x, z, label) => engineRef.current?.setCustomGps({ x, z, label })}
        onTeleport={(x, z, heading, label) => {
          engineRef.current?.resume();
          engineRef.current?.teleportToCoords(x, z, heading, label);
        }}
      />
    </main>
    </ErrorBoundary>
  );
}
