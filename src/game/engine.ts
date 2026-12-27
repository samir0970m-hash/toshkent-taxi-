import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { TaxiAudioSystem } from './audio';
import {
  ANGRY_TAXI_DRIVERS,
  ANGRY_TAXI_LINES,
  CAR_MAP,
  CITY_HALF_SIZE,
  DISTRICTS,
  FARGONA_CENTER_X,
  FARGONA_HALF_X,
  FARGONA_HALF_Z,
  FARGONA_XS,
  FARGONA_ZS,
  GAS_STATIONS,
  HIGHWAY_X_END,
  HIGHWAY_X_START,
  HIGHWAY_Z,
  HOUSES,
  LANDMARKS,
  MAFIA_CAUGHT_FINE_SOM,
  MAFIA_DONE_VOICE,
  MAFIA_OFFER_VOICE,
  MAFIA_PICKUP_VOICE,
  MAFIA_REWARD_SOM,
  OUTFITS,
  PAINT_MAP,
  CAFE_ITEMS,
  LIFE_LOCATIONS,
  RED_LIGHT_FINE_SOM,
  ROAD_WIDTH,
  ROAD_XS,
  ROAD_ZS,
  SERVICE_LOCATIONS,
  SHOP_LOCATIONS,
  TRAFFIC_LIGHT_INTERSECTIONS,
  YPX_SPEED_FINE_SOM,
  YPX_WARN_LINES,
} from './data';
import {
  buildHouseInteriorScene,
  buildShopInteriorScene,
  type HouseInteriorHandle,
  type InteriorAnchor,
  type ShopInteriorHandle,
} from './interiors';
import {
  buildBankInteriorScene,
  buildCafeInteriorScene,
  buildClothingInteriorScene,
  buildPharmacyInteriorScene,
  type BankInteriorHandle,
  type CafeInteriorHandle,
  type ClothingInteriorHandle,
  type PharmacyInteriorHandle,
} from './lifeInteriors';
import { AI_NPCS, type AiNpcProfile } from './npcs';
import {
  applyBankInterest,
  applyTrafficFine,
  calculateFinalPayout,
  consumeFuel,
  formatSom,
  generatePassengerJob,
  getCarUpgrades,
  getCarVisualTuning,
  getHousesBonusMultiplier,
  getInventoryBonusMultiplier,
  getTrafficSignalState,
  getTunedCarStats,
  pickDialogueLine,
  type SignalColor,
} from './rules';
import { buildTashkentWorld, type TashkentWorldHandle } from './tashkentWorld';
import { buildSamarkandAndLifeWorld, type SamarkandLifeWorldHandle } from './samarkandLandmarks';
import { buildSamarqandBuxoroWorld, type SamarqandBuxoroHandle } from './samarqandBuxoroWorld';
import { buildXivaAndLivingCity, type XivaAndLivingCityHandle } from './xivaAndLivingCity';
import { buildCityFacilitiesWorld, type CityFacilitiesHandle } from './cityFacilitiesWorld';
import {
  buildPoliceOfficerRig,
  buildPrisonAndAmericaWorld,
  type PoliceOfficerRig,
  type PrisonAndAmericaHandle,
} from './prisonAndAmericaWorld';
import {
  buildParkAndSpainWorld,
  type ParkAndSpainWorldHandle,
} from './parkAndSpainWorld';
import { buildDubaiWorld, type DubaiWorldHandle } from './dubaiWorld';
import {
  buildDubaiExpandedWorld,
  type DubaiExpandedWorldHandle,
} from './dubaiExpandedWorld';
import {
  buildTashkentDistrictsWorld,
  type TashkentDistrictsWorldHandle,
} from './tashkentDistrictsWorld';
import {
  buildUltraRealismEffects,
  type UltraRealismEffectsHandle,
} from './ultraRealismEffects';
import { getCharacterScaleForAge, isKidAge } from './profileRules';
import {
  attemptPrisonEscape,
  claimPrisonMeal,
  createIdlePrisonState,
  isActionBlockedWhileJailed,
  PRISON_ZONE,
  startArrestSequence,
  stepPrisonState,
  triggerCrimeState,
  YPX_INTERSECTION_POSTS,
  YPX_TAUNT_LINES,
  type PrisonState,
} from './prisonAndWorldRules';
import {
  CAR_WASH_PRICE,
  CAR_WASH_ZONE,
  FOOTBALL_ZONE,
  GYM_ZONE,
  HOSPITAL_ZONE,
  computeDirtAccumulation,
  createAmbulanceMission,
  createIdleCarWashState,
  createInitialFootballState,
  evaluateTrafficViolation,
  getSpeedLimitAt,
  kickFootballBall,
  stepCarWash,
  stepFootballBall,
  type AmbulanceMission,
  type CarWashState,
  type FootballBallState,
} from './cityFacilitiesRules';
import { buildAutoRepairWorld, type AutoRepairWorldHandle } from './autoRepairWorld';
import { buildFlightCabinWorld, type FlightCabinWorldHandle } from './flightCabinWorld';
import {
  AIRPORT_FLIGHTS,
  createIdleFlightState,
  createInitialWeatherAccumulation,
  startFlight,
  stepFlightState,
  stepWeatherAccumulation,
  type CabinCameraView,
  type FlightState,
  type WeatherAccumulation,
} from './flightRules';
import { AIRPORT_RUNWAY_ZONE } from './cityFacilitiesRules';
import {
  applyCrashDamage,
  AUTO_REPAIR_ZONE,
  calculateRepairCost,
  computeZoneDeformation,
  createCleanCarDamage,
  createIdleRepairState,
  detectImpactZone,
  getImpactZoneLabelUz,
  stepAutoRepair,
  type AutoRepairState,
  type CarDamageState,
  type ImpactZone,
} from './damageAndRepairRules';
import {
  cycleVisualFilter as nextVisualFilter,
  getVisualFilterLabelUz,
} from './cityExpansionRules';
import { exportObjectToGlb } from './glbExport';
import { buildRiggedCharacter, type RiggedCharacterHandle } from './riggedCharacter';
import {
  beginEnterCar,
  beginExitCar,
  createInitialCarInteraction,
  getDriverDoorWorldPos,
  isNearDriverDoor,
  isSequenceBusy,
  stepCarInteraction,
  type CarInteractionSnapshot,
} from './carInteractionFsm';
import type { CharacterGender } from './profileRules';
import { LIFE_HUB_LOCATIONS, SAMARKAND_LANDMARKS } from './lifeCatalog';
import { BUS_STOPS, SALON_LOCATION, SCHOOL_LOCATION } from './lifeSimCatalog';
import { LifeSimWorldProps } from './busSystem';
import { applySleepRecovery, buyBusTicket } from './lifeSimRules';
import { createDefaultFarmPlots, markLandmarkVisited, stepFarmPlots, stepLifeVitals } from './lifeRules';
import {
  DEFAULT_AVATAR_CUSTOM,
  EXTENDED_LANDMARKS,
  FAST_TRAVEL_DESTINATIONS,
  TREASURE_CHESTS,
} from './worldExpansionCatalog';
import {
  captureLandmarkPhoto,
  computeStyleScore,
  getRegionNameAt,
  openTreasureChest,
} from './expansionRules';
import { createProceduralTextures, type ProceduralTextureSet } from './textures';
import { EnhancedWeatherSystem } from './weatherEffects';
import { cycleWeatherMode, getWeatherAtmosphereProfile } from './weatherProfile';
import {
  MultiplayerClient,
} from './multiplayerClient';
import type {
  DirectMessage,
  FootballNetState,
  FriendInvite,
  FriendRecord,
  MultiplayerPlayerView,
  ServerPlayerProfile,
  VoiceSignalPayload,
} from './multiplayerRules';
import type {
  ActiveModal,
  ActivePassengerJob,
  AvatarCustomization,
  BusStopId,
  CafeItemId,
  CameraMode,
  CarId,
  CarPaintId,
  CarVisualTuning,
  ChatMessage,
  ExtendedLandmarkInfo,
  FastTravelCityId,
  FloatingTextEvent,
  FurnitureId,
  GamePhase,
  HouseId,
  HudSnapshot,
  InteriorObjectState,
  LeaderboardEntry,
  MafiaStage,
  OutfitId,
  PassengerProfile,
  PlayerMode,
  RoutePoint,
  RoadsideServiceType,
  RoadsideSnapshot,
  SamarkandLandmarkInfo,
  SaveState,
  ShopItemId,
  TimeOfDay,
  VisualFilterId,
  VoiceCaption,
  WeatherMode,
} from './types';
import { EngineSmokeSystem, RoadsideRescueRig } from './roadsideRescue';
import {
  ROADSIDE_SERVICES,
  createDispatchedRoadsideSnapshot,
  createIdleRoadsideSnapshot,
  payRoadsideService,
  stepAlongWaypoints,
  type RoadsidePaymentMethod,
} from './roadsideRules';
import {
  buildCityBus,
  buildCobaltPoliceVehicle,
  buildPoliceVehicle,
  buildVehicle,
  loadCustomGlbVehicle,
  type VehicleRig,
} from './vehicles';
import {
  computeRoadRoute,
  getCityName,
  getDistrictName,
  resolveBuildingCollisions,
  SPAWN_POINT,
} from './worldLayout';

interface TrafficCar {
  rig: VehicleRig;
  axis: 'x' | 'z';
  laneCoord: number;
  dir: 1 | -1;
  pos: number;
  minPos: number;
  maxPos: number;
  speed: number;
  baseSpeed: number;
  isTaxi: boolean;
  isBus?: boolean;
  scoldCooldown: number;
  flashTimer: number;
}

interface WaitingSlot {
  job: ActivePassengerJob;
  actor: { group: THREE.Group; rightArm: THREE.Object3D };
  beacon: THREE.Group;
}

interface PedestrianActor {
  group: THREE.Group;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  axis: 'x' | 'z';
  fixedCoord: number;
  pos: number;
  minPos: number;
  maxPos: number;
  dir: 1 | -1;
  speed: number;
  walkPhase: number;
  umbrella?: THREE.Group;
}

interface PooledParticle {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  size: number;
  color: THREE.Color;
}

interface PoliceUnit {
  rig: VehicleRig;
  x: number;
  z: number;
  heading: number;
  speed: number;
  axis: 'x' | 'z';
  laneCoord: number;
  dir: 1 | -1;
  mode: 'patrol' | 'chase';
  radarCooldown: number;
}

export interface EngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onSaveUpdate: (updater: (prev: SaveState) => SaveState) => void;
  getSave: () => SaveState;
  onServiceOpen?: (modal: ActiveModal, houseId?: HouseId) => void;
  onGasStationOpen?: (stationId: string) => void;
  onNpcTalkOpen?: (npcId: string) => void;
  onCartAdd?: (itemId: ShopItemId, label: string) => void;
  onMultiplayerProfile?: (profile: ServerPlayerProfile) => void;
  onOnlineCountChange?: (count: number) => void;
  onChatMessage?: (message: ChatMessage) => void;
  onLeaderboard?: (entries: LeaderboardEntry[]) => void;
  onFriendState?: (payload: { friends: FriendRecord[]; invites: FriendInvite[] }) => void;
  onDirectMessage?: (dm: DirectMessage) => void;
  onVoiceSignal?: (sig: VoiceSignalPayload) => void;
}

// Pre-allocated scratch math helpers (zero GC inside animation loop)
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _cWhite = new THREE.Color(0xe5e7eb);
const _cGold = new THREE.Color(0xfacc15);
const _cTeal = new THREE.Color(0x14b8a6);
const _cSpark = new THREE.Color(0xf97316);
const _cRed = new THREE.Color(0xef4444);

const MAX_WAITING_PASSENGERS = 8;
const ROUTE_CHEVRON_COUNT = 44;
const RED_LIGHT_LINES = [
  'Voy aka, qizil svetofordan o‘tib ketdingiz! Jarima keldi!',
  'Hay-hay aka, svetoforga qarang, kamera suratga oldi!',
  'Qizilda to‘xtamadingiz-ku, endi jarima to‘laymiz!',
];

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function buildPassengerMesh(profile: PassengerProfile): { group: THREE.Group; rightArm: THREE.Object3D } {
  const g = new THREE.Group();
  const shirtMat = new THREE.MeshStandardMaterial({ color: profile.shirtColor, roughness: 0.72 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: profile.pantsColor, roughness: 0.85 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xdfb18a, roughness: 0.65 });

  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.76, 0.2), pantsMat);
  leftLeg.position.set(-0.13, 0.38, 0);
  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.76, 0.2), pantsMat);
  rightLeg.position.set(0.13, 0.38, 0);
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.66, 0.28), shirtMat);
  torso.position.set(0, 1.08, 0);
  torso.castShadow = true;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), skinMat);
  head.position.set(0, 1.62, 0);
  head.castShadow = true;

  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.56, 0.16), shirtMat);
  leftArm.position.set(-0.34, 1.1, 0);
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.32, 1.32, 0);
  const rightArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.56, 0.16), shirtMat);
  rightArmMesh.position.set(0.04, -0.22, 0);
  rightArmPivot.add(rightArmMesh);

  g.add(leftLeg, rightLeg, torso, head, leftArm, rightArmPivot);

  if (profile.hatColor !== undefined) {
    const doppi = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.23, 0.12, 4),
      new THREE.MeshStandardMaterial({ color: profile.hatColor, roughness: 0.7 }),
    );
    doppi.position.set(0, 1.82, 0);
    doppi.rotation.y = Math.PI / 4;
    g.add(doppi);
  }
  return { group: g, rightArm: rightArmPivot };
}

function disposeGroupMeshes(group: THREE.Group): void {
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry?.dispose();
      const mat = obj.material;
      if (Array.isArray(mat)) {
        mat.forEach((m) => m.dispose());
      } else {
        mat?.dispose();
      }
    }
  });
}

export class TashkentTaxiEngine {
  private container: HTMLElement;
  private minimapCanvas: HTMLCanvasElement | null = null;
  private callbacks: EngineCallbacks;
  private audio = new TaxiAudioSystem();

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private isSoftwareGl: boolean;
  private textures: ProceduralTextureSet;
  private world: TashkentWorldHandle;

  // Lights
  private hemiLight: THREE.HemisphereLight;
  private sunLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;

  // Player vehicle state
  private playerRig: VehicleRig;
  private currentCarId: CarId = 'matiz';
  private currentPaintId: CarPaintId = 'yellow';
  private px = SPAWN_POINT.x;
  private pz = SPAWN_POINT.z;
  private heading = SPAWN_POINT.heading;
  private speed = 0;
  private lateralVel = 0;
  private steerAngle = 0;
  private wheelSpin = 0;
  private bodyPitch = 0;
  private bodyRoll = 0;
  private driftCharge = 0;
  private driftTimer = 0;
  private isDrifting = false;
  private lastGear = 1;

  // Juice / Camera / Weather
  private phase: GamePhase = 'title';
  private playerMode: PlayerMode = 'driving';
  private cameraMode: CameraMode = 'chase';
  private timeOfDay: TimeOfDay = 'day';
  private weather: WeatherMode = 'clear';
  private trauma = 0;
  private hitstopTimer = 0;
  private fineFlash = 0;
  private camPos = new THREE.Vector3(SPAWN_POINT.x, 8, SPAWN_POINT.z + 18);
  private camTarget = new THREE.Vector3(SPAWN_POINT.x, 2, SPAWN_POINT.z);
  private navArrow: THREE.Group;

  // Open World simulator state: Fuel, Doors/Hood/Trunk, On-Foot Avatar & 3D Interiors
  private fuel = 100;
  private fuelSyncTimer = 0;
  private fuelEmptyWarnCooldown = 0;
  private fuelWasEmpty = false;
  private roadsideRig!: RoadsideRescueRig;
  private engineSmoke!: EngineSmokeSystem;
  private roadside: RoadsideSnapshot = createIdleRoadsideSnapshot();
  private roadsideWaypoints: Array<{ x: number; z: number }> = [];
  private roadsideWpIdx = 0;
  private roadsideTruckX = 0;
  private roadsideTruckZ = 0;
  private roadsideTruckHeading = 0;
  private roadsideWorkTimer = 0;
  private roadsideStartFuel = 0;
  private roadsideGlugTimer = 0;
  private roadsideFloatTimer = 0;
  private roadsideTargetStation = { id: '', name: '', x: 0, z: 0 };
  private roadsideDepartTimer = 0;
  private roadsideTowDeckVec = new THREE.Vector3();
  private roadsideCarStartPos = new THREE.Vector3();
  private roadsideUnloadPos = new THREE.Vector3();
  private doorsOpen = false;
  private windowsOpen = false;
  private hazardOn = false;
  private hoodOpen = false;
  private trunkOpen = false;
  private doorAnim = 0;
  private windowAnim = 0;
  private gearShiftAnim = 0;
  private upgradeAuraTimer = 0;
  private upgradeHopTimer = 0;
  private hoodAnim = 0;
  private trunkAnim = 0;
  private samarkandWorld!: SamarkandLifeWorldHandle;
  private expandedWorld!: SamarqandBuxoroHandle;
  private livingCity!: XivaAndLivingCityHandle;
  private facilities!: CityFacilitiesHandle;
  private prisonWorld!: PrisonAndAmericaHandle;
  private parkAndSpainWorld!: ParkAndSpainWorldHandle;
  private dubaiWorld!: DubaiWorldHandle;
  private dubaiExpandedWorld!: DubaiExpandedWorldHandle;
  private tashkentDistrictsWorld!: TashkentDistrictsWorldHandle;
  private ultraRealism!: UltraRealismEffectsHandle;
  private rainAudioCooldown = 0;
  private thunderAudioCooldown = 0;
  private enginePistonPhase = 0;
  private playerAge = 18;
  private prisonState: PrisonState = createIdlePrisonState();
  private autoRepairWorld!: AutoRepairWorldHandle;
  private flightCabinWorld!: FlightCabinWorldHandle;
  private flightState: FlightState = createIdleFlightState();
  private weatherAccum: WeatherAccumulation = createInitialWeatherAccumulation();
  private wheelWakeCooldown = 0;
  private arrestPoliceUnit: PoliceUnit | null = null;
  private arrestOfficer: PoliceOfficerRig | null = null;
  private arrestStartCarX = 0;
  private arrestStartCarZ = 0;
  private carDamage: CarDamageState = createCleanCarDamage();
  private carRepairState: AutoRepairState = createIdleRepairState();
  private crashWobbleTimer = 0;
  private crashWobbleZone: ImpactZone = 'front';
  private repairSfxCooldown = 0;
  private hoodSteamCooldown = 0;
  private dentOverlays: {
    group: THREE.Group;
    front: THREE.Mesh;
    rear: THREE.Mesh;
    left: THREE.Mesh;
    right: THREE.Mesh;
    ownerRig: VehicleRig | null;
  } | null = null;
  private debrisPool: Array<{
    mesh: THREE.Mesh;
    vx: number;
    vy: number;
    vz: number;
    rx: number;
    rz: number;
    life: number;
    maxLife: number;
  }> = [];
  private npcHitCooldown = 0;
  private carDirt = 18;
  private carWashState: CarWashState = createIdleCarWashState();
  private footballState: FootballBallState = createInitialFootballState();
  private ambulanceMission: AmbulanceMission | null = null;
  private speedViolationCooldown = 0;
  private shareLocationWithFriends = true;
  private planeAudioCooldown = 0;
  private washAudioCooldown = 0;
  private visualFilter: VisualFilterId = 'natural';
  private farmStepTimer = 0;
  private farmWorkAnim: {
    kind: 'plow' | 'plant' | 'water' | 'harvest';
    timer: number;
    halfFired: boolean;
    plotIndex: number;
  } | null = null;
  private vitalsSyncTimer = 0;
  private nearbyLandmark: SamarkandLandmarkInfo | null = null;
  private nearbyExtendedLandmark: ExtendedLandmarkInfo | null = null;
  private avatarOrbit = false;
  private avatarOrbitAngle = 0;
  private musicActive = false;
  private photoFlash = 0;
  private activeShopId: string | null = null;
  private activeHouseId: HouseId | null = null;
  private interiorState: InteriorObjectState = {
    tvOn: true,
    lightsOn: true,
    fridgeOpen: false,
    wardrobeOpen: false,
  };
  private footX = SPAWN_POINT.x;
  private footZ = SPAWN_POINT.z;
  private footYaw = 0;
  private footWalkPhase = 0;
  private footstepTimer = 0;
  private playerAvatar!: {
    group: THREE.Group;
    leftLeg: THREE.Object3D;
    rightLeg: THREE.Object3D;
    leftArm: THREE.Object3D;
    rightArm: THREE.Object3D;
    torso: THREE.Object3D;
    head: THREE.Object3D;
    skinMat: THREE.MeshStandardMaterial;
    hairMat: THREE.MeshStandardMaterial;
    jacketMat: THREE.MeshStandardMaterial;
    shirtMat: THREE.MeshStandardMaterial;
    pantsMat: THREE.MeshStandardMaterial;
    tattooMat: THREE.MeshStandardMaterial;
    tattooBand: THREE.Mesh;
    shortHair: THREE.Mesh;
    curlyHair: THREE.Group;
    fadeHair: THREE.Mesh;
    doppiMesh: THREE.Group;
  };
  private riggedChar!: RiggedCharacterHandle;
  private characterGender: CharacterGender = 'male';
  private carFsm: CarInteractionSnapshot = createInitialCarInteraction();
  private playerNameSprite: THREE.Sprite | null = null;
  private localPlayerDisplayName = 'Haydovchi';
  private shopInterior!: ShopInteriorHandle;
  private houseInterior!: HouseInteriorHandle;
  private bankInterior!: BankInteriorHandle;
  private cafeInterior!: CafeInteriorHandle;
  private clothingInterior!: ClothingInteriorHandle;
  private pharmacyInterior!: PharmacyInteriorHandle;
  private returnOutdoorPos = { x: SPAWN_POINT.x, z: SPAWN_POINT.z };
  private interiorCamIntro = 0;
  private bankAlert = false;
  private bankAlertTimer = 0;
  private eatingTimer = 0;
  private mirrorOrbit = false;
  private mirrorOrbitAngle = 0;
  private pendingOutfit: OutfitId | null = null;
  private outfitFadeState: 'idle' | 'out' | 'in' = 'idle';
  private outfitFadeAlpha = 1;
  private floatingTexts: FloatingTextEvent[] = [];
  private nextFloatId = 1;
  private confettiId = 0;

  // Batch 2 Life-Sim world props, bus travel, sleep cycle & celebration bursts
  private lifeSimProps!: LifeSimWorldProps;
  private isSleeping = false;
  private sleepTimer = 0;
  private sleepLastStep = -1;
  private busRideActive = false;
  private busRideTimer = 0;
  private busRideTargetId: BusStopId | null = null;
  private busRideLabel = '';
  private heartBurstId = 0;
  private weddingBurstId = 0;
  private bookGlowId = 0;
  private diplomaBurstId = 0;

  // Multiplayer, live cart count & Pointer Lock free-look
  private mpClient!: MultiplayerClient;
  private onlineCount = 1;
  private cartCount = 0;
  private lastPickupId = 0;
  private remotePlayers = new Map<
    string,
    {
      data: MultiplayerPlayerView;
      group: THREE.Group;
      leftLeg: THREE.Object3D;
      rightLeg: THREE.Object3D;
      leftArm: THREE.Object3D;
      rightArm: THREE.Object3D;
      jacketMat: THREE.MeshStandardMaterial;
      labelSprite: THREE.Sprite;
      labelText: string;
      walkPhase: number;
      targetX: number;
      targetZ: number;
      targetYaw: number;
    }
  >();
  private pointerLocked = false;
  private lookYaw = 0;
  private lookPitch = -0.14;
  private targetLookYaw = 0;
  private targetLookPitch = -0.14;
  private dragLooking = false;
  private lastMouseX = 0;
  private lastMouseY = 0;
  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();
  private carAnim: {
    direction: 'exit' | 'enter';
    stage: 'opening' | 'moving' | 'closing';
    timer: number;
    startX: number;
    startZ: number;
    endX: number;
    endZ: number;
  } | null = null;

  // World actors
  private traffic: TrafficCar[] = [];
  private pedestrians: PedestrianActor[] = [];
  private aiNpcActors: Array<{
    profile: AiNpcProfile;
    group: THREE.Group;
    head: THREE.Group;
    mouth: THREE.Mesh;
    leftArm: THREE.Group;
    rightArm: THREE.Group;
    ring: THREE.Mesh;
    bubble: THREE.Sprite;
  }> = [];
  private activeTalkingNpcId: string | null = null;
  private activeTalkingNpcSpeaking = false;
  private waitingSlots: WaitingSlot[] = [];
  private ridingJob: ActivePassengerJob | null = null;
  private dropoffBeacon: THREE.Group;
  private customGps: { x: number; z: number; label: string } | null = null;
  private bankBeacon!: THREE.Group;
  private shopBeacon!: THREE.Group;
  private mafiaPickupBeacon!: THREE.Group;
  private mafiaDropoffBeacon!: THREE.Group;
  private mafiaAgentGroup!: THREE.Group;

  // YPX Police Patrol & Chase Units
  private policeUnits: PoliceUnit[] = [];
  private mafiaStage: MafiaStage = 'idle';
  private mafiaOfferTimer = 24;
  private chaseDanger = 0;
  private chatCooldown = 14;

  // 3D Yellow Route Ribbon & animated chevron markers
  private routeLine: THREE.Line;
  private routeLinePositions = new Float32Array(20 * 3);
  private routeChevrons: THREE.InstancedMesh;
  private routePoints: RoutePoint[] = [];
  private routeRecomputeTimer = 0;

  // Traffic Light state & red-light camera cooldowns
  private currentSignal: { ew: SignalColor; ns: SignalColor } = { ew: 'green', ns: 'red' };
  private fineCooldowns = new Map<string, number>();

  // Enhanced 3D weather system (rain streaks, splashes, puddles, mist, lightning, lacy snow, frost, glints)
  private enhancedWeather!: EnhancedWeatherSystem;
  private lightningFlash = 0;
  private lastLightningFlashApplied = 0;

  // Particle ring buffer
  private particleMesh: THREE.InstancedMesh;
  private particles: PooledParticle[] = [];
  private particleCursor = 0;
  private readonly MAX_PARTICLES = 180;

  // 3D expanding golden horn shockwave ring & exhaust backfire pop
  private hornRing!: THREE.Mesh;
  private hornRingMat!: THREE.MeshBasicMaterial;
  private hornRingTimer = 0;
  private gearPopTimer = 0;

  // Shared pedestrian geometry/materials for crisp performance
  private pedSharedGeos: THREE.BufferGeometry[] = [];
  private pedSharedMats: THREE.Material[] = [];

  // Input state
  private keys = new Set<string>();
  private touch = { throttle: 0, steer: 0, drift: false };

  // Timers & HUD sync
  private frameId = 0;
  private lastTs = 0;
  private elapsed = 0;
  private hudTimer = 0;
  private speedWarnCooldown = 0;
  private driftWarnCooldown = 0;
  private angryTaxiCooldown = 0;
  private caption: VoiceCaption | null = null;
  private captionExpire = 0;
  private toast: { text: string; tone: 'gold' | 'teal' | 'warn'; id: number } | null = null;
  private toastExpire = 0;
  private toastCounter = 1;
  private disposed = false;

  constructor(container: HTMLElement, callbacks: EngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareGl();

    const save = callbacks.getSave();
    this.currentCarId = save.activeCar;
    this.currentPaintId = save.carPaints[save.activeCar] ?? CAR_MAP[save.activeCar]?.defaultPaint ?? 'yellow';

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.setAttribute('data-testid', 'toshkent-canvas');
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x7cc4f0);
    this.scene.fog = new THREE.Fog(0xa8d8f8, 220, 960);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(58, w / Math.max(1, h), 0.25, 2100);

    this.hemiLight = new THREE.HemisphereLight(0x9bd3ff, 0x6f7f50, 0.95);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff1d6, 1.9);
    this.sunLight.position.set(110, 150, 80);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.width = 1024;
    this.sunLight.shadow.mapSize.height = 1024;
    const d = 100;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.camera.near = 20;
    this.sunLight.shadow.camera.far = 380;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.03;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.rimLight = new THREE.DirectionalLight(0xbae6fd, 0.45);
    this.rimLight.position.set(-90, 50, -100);
    this.scene.add(this.rimLight);

    this.textures = createProceduralTextures(this.renderer);
    this.world = buildTashkentWorld(this.textures);
    this.world.updateOwnedHouses(save.ownedHouses);
    this.scene.add(this.world.group);

    this.samarkandWorld = buildSamarkandAndLifeWorld();
    this.scene.add(this.samarkandWorld.group);
    this.world.colliders.push(...this.samarkandWorld.colliders);

    this.expandedWorld = buildSamarqandBuxoroWorld();
    this.scene.add(this.expandedWorld.group);
    this.world.colliders.push(...this.expandedWorld.colliders);

    this.livingCity = buildXivaAndLivingCity();
    this.scene.add(this.livingCity.group);
    this.world.colliders.push(...this.livingCity.colliders);

    this.facilities = buildCityFacilitiesWorld();
    this.scene.add(this.facilities.group);
    this.world.colliders.push(...this.facilities.colliders);

    this.prisonWorld = buildPrisonAndAmericaWorld(this.textures);
    this.scene.add(this.prisonWorld.group);
    this.world.colliders.push(...this.prisonWorld.colliders);
    this.parkAndSpainWorld = buildParkAndSpainWorld();
    this.scene.add(this.parkAndSpainWorld.group);
    this.dubaiWorld = buildDubaiWorld();
    this.scene.add(this.dubaiWorld.group);
    this.dubaiExpandedWorld = buildDubaiExpandedWorld();
    this.scene.add(this.dubaiExpandedWorld.group);
    this.tashkentDistrictsWorld = buildTashkentDistrictsWorld();
    this.scene.add(this.tashkentDistrictsWorld.group);
    this.ultraRealism = buildUltraRealismEffects();
    this.scene.add(this.ultraRealism.group);

    // High-detail arresting YPX police officer rig (matching attached uniform PNGs!)
    const officerRig = buildPoliceOfficerRig(false);
    officerRig.group.visible = false;
    this.scene.add(officerRig.group);
    this.arrestOfficer = officerRig;

    this.autoRepairWorld = buildAutoRepairWorld();
    this.scene.add(this.autoRepairWorld.group);
    this.world.colliders.push(...this.autoRepairWorld.colliders);
    this.flightCabinWorld = buildFlightCabinWorld();
    this.scene.add(this.flightCabinWorld.group);

    this.fuel = typeof save.fuel === 'number' ? Math.max(0, Math.min(100, save.fuel)) : 100;
    this.playerRig = buildVehicle(this.currentCarId, this.currentPaintId, this.textures, true);
    this.playerRig.applyVisualTuning?.(getCarVisualTuning(save, this.currentCarId));
    this.playerRig.root.position.set(this.px, 0, this.pz);
    this.playerRig.root.rotation.y = this.heading;
    this.scene.add(this.playerRig.root);

    // Roadside rescue rig (Benzovoz & Evakuator) + black engine smoke particles
    this.roadsideRig = new RoadsideRescueRig();
    this.scene.add(this.roadsideRig.root);
    this.engineSmoke = new EngineSmokeSystem();
    this.scene.add(this.engineSmoke.points);

    // Bus stops, animated Toshkent bus, school & barber/beauty salon world props
    this.lifeSimProps = new LifeSimWorldProps();
    this.scene.add(this.lifeSimProps.group);

    // Controllable 3D player avatar (fully rigged male/female streetwear character!)
    this.localPlayerDisplayName = this.getMultiplayerUsername();
    this.playerAvatar = this.buildPlayerAvatar();
    this.attachRiggedCharacter('male');
    this.playerAvatar.group.visible = false;
    this.applyAvatarCustomization(save.avatarCustom ?? DEFAULT_AVATAR_CUSTOM);
    this.scene.add(this.playerAvatar.group);

    // Dedicated walkable 3D Shop, House, Bank, Cafe, Clothing & Pharmacy interior scenes
    this.shopInterior = buildShopInteriorScene();
    this.houseInterior = buildHouseInteriorScene();
    this.bankInterior = buildBankInteriorScene();
    this.cafeInterior = buildCafeInteriorScene();
    this.clothingInterior = buildClothingInteriorScene();
    this.pharmacyInterior = buildPharmacyInteriorScene();
    this.applyOutfitInstant(save.activeOutfit ?? 'classic_dark');

    this.navArrow = this.createNavArrow();
    this.scene.add(this.navArrow);

    this.dropoffBeacon = this.createBeacon(0xf59e0b);
    this.dropoffBeacon.visible = false;
    this.scene.add(this.dropoffBeacon);

    // 3D Yellow Route Line + Chevron Markers on the road!
    const routeGeo = new THREE.BufferGeometry();
    routeGeo.setAttribute('position', new THREE.BufferAttribute(this.routeLinePositions, 3));
    routeGeo.setDrawRange(0, 0);
    const routeMat = new THREE.LineBasicMaterial({ color: 0xfacc15, linewidth: 2 });
    this.routeLine = new THREE.Line(routeGeo, routeMat);
    this.routeLine.frustumCulled = false;
    this.scene.add(this.routeLine);

    const chevGeo = new THREE.ConeGeometry(0.95, 1.85, 3);
    chevGeo.rotateX(Math.PI / 2);
    const chevMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.92 });
    this.routeChevrons = new THREE.InstancedMesh(chevGeo, chevMat, ROUTE_CHEVRON_COUNT);
    this.routeChevrons.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.routeChevrons.frustumCulled = false;
    this.scene.add(this.routeChevrons);

    // Pooled particle instanced mesh
    const pGeo = new THREE.BoxGeometry(0.42, 0.42, 0.42);
    const pMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.particleMesh = new THREE.InstancedMesh(pGeo, pMat, this.MAX_PARTICLES);
    this.particleMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.particleMesh.frustumCulled = false;
    for (let i = 0; i < this.MAX_PARTICLES; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: -50,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 1,
        size: 1,
        color: new THREE.Color(0xffffff),
      });
      _dummy.position.set(0, -50, 0);
      _dummy.scale.setScalar(0.001);
      _dummy.updateMatrix();
      this.particleMesh.setMatrixAt(i, _dummy.matrix);
      this.particleMesh.setColorAt(i, _cWhite);
    }
    this.scene.add(this.particleMesh);

    // Enhanced 3D Weather system (multi-layer rain, puddles, splashes, lightning & crystalline snow)
    this.enhancedWeather = new EnhancedWeatherSystem();
    this.scene.add(this.enhancedWeather.group);

    // Spawn ambient traffic across Toshkent, Qamchiq Highway, and Farg‘ona!
    this.spawnTraffic();

    // Spawn patrolling YPX Police cruisers + Bank, Magazin & Mafia beacons!
    this.spawnPoliceUnits();
    this.setupServiceBeacons();

    // Spawn walking pedestrians on sidewalks across both cities!
    this.spawnPedestrians();

    // Spawn 8 named interactive AI NPCs with articulated bodies & lip-sync jaws!
    this.spawnAiNpcs();

    // Spawn 6 simultaneous waiting passengers (first right near Hotel Uzbekistan!)
    this.ensureWaitingPassengers(true);

    // Build initial yellow route polyline
    this.refreshRoute();

    // Expanding 3D golden horn shockwave ring!
    this.hornRingMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.hornRing = new THREE.Mesh(new THREE.RingGeometry(1.35, 1.45, 48), this.hornRingMat);
    this.hornRing.rotation.x = -Math.PI / 2;
    this.hornRing.visible = false;
    this.scene.add(this.hornRing);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.applyAtmosphere();
    this.initMultiplayer();
    this.bindEvents();
    this.emitHud();
    this.scheduleNextTick();
  }

  private createNavArrow(): THREE.Group {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.75,
      roughness: 0.25,
      metalness: 0.55,
    });
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.95, 4), mat);
    tip.rotation.x = Math.PI / 2;
    tip.position.z = 0.6;
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.85), mat);
    shaft.position.z = -0.1;
    g.add(tip, shaft);
    return g;
  }

  private createBeacon(hex: number): THREE.Group {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2.6, 3.3, 32),
      new THREE.MeshBasicMaterial({
        color: hex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.16;

    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(2.6, 2.6, 22, 20, 1, true),
      new THREE.MeshBasicMaterial({
        color: hex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.18,
        depthWrite: false,
      }),
    );
    pillar.position.y = 11.2;

    const diamond = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.85, 0),
      new THREE.MeshStandardMaterial({
        color: hex,
        emissive: hex,
        emissiveIntensity: 0.85,
        roughness: 0.2,
      }),
    );
    diamond.position.y = 4.6;
    diamond.name = 'beaconDiamond';
    g.add(ring, pillar, diamond);
    return g;
  }

  private spawnTraffic(): void {
    const models: Array<{ car: CarId | 'damas'; paint: CarPaintId; isTaxi?: boolean }> = [
      { car: 'cobalt', paint: 'yellow', isTaxi: true },
      { car: 'matiz', paint: 'yellow', isTaxi: true },
      { car: 'nexia2', paint: 'white', isTaxi: true },
      { car: 'damas', paint: 'white' },
      { car: 'gentra', paint: 'yellow', isTaxi: true },
      { car: 'spark', paint: 'white', isTaxi: true },
      { car: 'cobalt', paint: 'white' },
      { car: 'matiz', paint: 'blue' },
      { car: 'malibu2', paint: 'black' },
      { car: 'nexia2', paint: 'silver', isTaxi: true },
      { car: 'tracker', paint: 'blue' },
      { car: 'cobalt', paint: 'yellow', isTaxi: true },
      { car: 'gentra', paint: 'black' },
      { car: 'damas', paint: 'white' },
      { car: 'spark', paint: 'yellow', isTaxi: true },
      { car: 'matiz', paint: 'silver' },
      { car: 'gelik', paint: 'white' },
      { car: 'charger_srt', paint: 'green', isTaxi: true },
      { car: 'bugatti_chiron', paint: 'burgundy', isTaxi: true },
      { car: 'mini_cooper', paint: 'purple', isTaxi: true },
      { car: 'porsche_911', paint: 'black', isTaxi: true },
      { car: 'gtr_r35', paint: 'slate', isTaxi: true },
      { car: 'skyline_r34', paint: 'navy', isTaxi: true },
      { car: 'supra_mk4', paint: 'navy', isTaxi: true },
      { car: 'ranger_raptor', paint: 'burgundy', isTaxi: true },
      { car: 'bmw_m5', paint: 'copper', isTaxi: true },
      { car: 'cybertruck', paint: 'black', isTaxi: true },
    ];

    // Enlarged Toshkent traffic (including rival taxis & crisp white G63 AMG!)
    models.forEach((m, idx) => {
      const axis: 'x' | 'z' = idx % 2 === 0 ? 'x' : 'z';
      const roadList = axis === 'x' ? ROAD_ZS.filter((r) => r !== 0) : ROAD_XS.filter((r) => r !== 0);
      const baseRoad = roadList[idx % roadList.length];
      const dir: 1 | -1 = idx % 4 < 2 ? 1 : -1;
      const laneCoord = baseRoad + (dir === 1 ? -3.6 : 3.6);
      const pos = -460 + ((idx * 89) % 920);
      const speed = 9.5 + (idx % 4) * 1.9;
      const isTaxi = Boolean(m.isTaxi);
      const rig = buildVehicle(m.car, m.paint, this.textures, isTaxi);
      this.scene.add(rig.root);
      this.traffic.push({
        rig,
        axis,
        laneCoord,
        dir,
        pos,
        minPos: -CITY_HALF_SIZE + 14,
        maxPos: CITY_HALF_SIZE - 14,
        speed,
        baseSpeed: speed,
        isTaxi,
        scoldCooldown: 0,
        flashTimer: 0,
      });
    });

    // Green Tashkent electric BRT city buses cruising along the blue center lane on x = 0!
    const brtBuses: Array<{ minPos: number; maxPos: number; pos: number; dir: 1 | -1; lane: number }> = [
      { minPos: 48, maxPos: 510, pos: 140, dir: -1, lane: -1.45 },
      { minPos: 48, maxPos: 510, pos: 330, dir: 1, lane: 1.45 },
      { minPos: -510, maxPos: -48, pos: -180, dir: 1, lane: 1.45 },
    ];
    for (const bb of brtBuses) {
      const rig = buildCityBus(this.textures);
      this.scene.add(rig.root);
      this.traffic.push({
        rig,
        axis: 'z',
        laneCoord: bb.lane,
        dir: bb.dir,
        pos: bb.pos,
        minPos: bb.minPos,
        maxPos: bb.maxPos,
        speed: 8.6,
        baseSpeed: 8.6,
        isTaxi: false,
        isBus: true,
        scoldCooldown: 0,
        flashTimer: 0,
      });
    }

    // Two rival taxis right along avenues near spawn so players meet them quickly!
    const heroTaxis: Array<{ car: CarId; paint: CarPaintId; axis: 'x' | 'z'; road: number; dir: 1 | -1; pos: number; speed: number }> = [
      { car: 'cobalt', paint: 'yellow', axis: 'x', road: 130, dir: 1, pos: -38, speed: 9.8 },
      { car: 'matiz', paint: 'yellow', axis: 'z', road: 130, dir: -1, pos: 68, speed: 9.2 },
    ];
    for (const ht of heroTaxis) {
      const rig = buildVehicle(ht.car, ht.paint, this.textures, true);
      this.scene.add(rig.root);
      this.traffic.push({
        rig,
        axis: ht.axis,
        laneCoord: ht.road + (ht.dir === 1 ? -3.6 : 3.6),
        dir: ht.dir,
        pos: ht.pos,
        minPos: -CITY_HALF_SIZE + 14,
        maxPos: CITY_HALF_SIZE - 14,
        speed: ht.speed,
        baseSpeed: ht.speed,
        isTaxi: true,
        scoldCooldown: 0,
        flashTimer: 0,
      });
    }

    // 960m Qamchiq Dovoni Highway traffic (between Toshkent & Farg‘ona!)
    const hwCars: Array<{ car: CarId | 'damas'; paint: CarPaintId; dir: 1 | -1; pos: number; speed: number; isTaxi?: boolean }> = [
      { car: 'cobalt', paint: 'yellow', dir: 1, pos: 580, speed: 19, isTaxi: true },
      { car: 'damas', paint: 'white', dir: 1, pos: 790, speed: 15 },
      { car: 'gelik', paint: 'white', dir: 1, pos: 980, speed: 24 },
      { car: 'malibu2', paint: 'black', dir: -1, pos: 1360, speed: 21 },
      { car: 'tracker', paint: 'blue', dir: -1, pos: 1120, speed: 18 },
      { car: 'nexia2', paint: 'white', dir: 1, pos: 1210, speed: 17, isTaxi: true },
      { car: 'gentra', paint: 'white', dir: -1, pos: 720, speed: 18 },
      { car: 'gtr_r35', paint: 'slate', dir: 1, pos: 860, speed: 28, isTaxi: true },
      { car: 'bugatti_chiron', paint: 'burgundy', dir: -1, pos: 1020, speed: 30, isTaxi: true },
      { car: 'skyline_r34', paint: 'navy', dir: 1, pos: 920, speed: 27, isTaxi: true },
      { car: 'supra_mk4', paint: 'navy', dir: -1, pos: 1180, speed: 28, isTaxi: true },
      { car: 'bmw_m5', paint: 'copper', dir: 1, pos: 1290, speed: 26, isTaxi: true },
      { car: 'ranger_raptor', paint: 'burgundy', dir: -1, pos: 660, speed: 22, isTaxi: true },
      { car: 'cybertruck', paint: 'black', dir: 1, pos: 1410, speed: 25, isTaxi: true },
    ];
    for (const hc of hwCars) {
      const isTaxi = Boolean(hc.isTaxi);
      const rig = buildVehicle(hc.car, hc.paint, this.textures, isTaxi);
      this.scene.add(rig.root);
      this.traffic.push({
        rig,
        axis: 'x',
        laneCoord: HIGHWAY_Z + (hc.dir === 1 ? -4.4 : 4.4),
        dir: hc.dir,
        pos: hc.pos,
        minPos: HIGHWAY_X_START + 8,
        maxPos: HIGHWAY_X_END - 8,
        speed: hc.speed,
        baseSpeed: hc.speed,
        isTaxi,
        scoldCooldown: 0,
        flashTimer: 0,
      });
    }

    // Enlarged Farg‘ona city traffic (1480..2130)
    const fgCars: Array<{ car: CarId | 'damas'; paint: CarPaintId; axis: 'x' | 'z'; road: number; dir: 1 | -1; pos: number; isTaxi?: boolean }> = [
      { car: 'spark', paint: 'yellow', axis: 'x', road: 130, dir: 1, pos: 1560, isTaxi: true },
      { car: 'nexia2', paint: 'silver', axis: 'x', road: -130, dir: -1, pos: 1940 },
      { car: 'matiz', paint: 'yellow', axis: 'z', road: 1610, dir: 1, pos: -210, isTaxi: true },
      { car: 'gentra', paint: 'black', axis: 'z', road: 1870, dir: -1, pos: 190 },
      { car: 'damas', paint: 'white', axis: 'z', road: 1740, dir: 1, pos: 80 },
      { car: 'cobalt', paint: 'white', axis: 'x', road: 260, dir: 1, pos: 1820, isTaxi: true },
      { car: 'gelik', paint: 'white', axis: 'x', road: -260, dir: 1, pos: 1710 },
    ];
    for (const fc of fgCars) {
      const isTaxi = Boolean(fc.isTaxi);
      const rig = buildVehicle(fc.car, fc.paint, this.textures, isTaxi);
      this.scene.add(rig.root);
      this.traffic.push({
        rig,
        axis: fc.axis,
        laneCoord: fc.road + (fc.dir === 1 ? -3.6 : 3.6),
        dir: fc.dir,
        pos: fc.pos,
        minPos: fc.axis === 'x' ? FARGONA_CENTER_X - FARGONA_HALF_X + 14 : -FARGONA_HALF_Z + 14,
        maxPos: fc.axis === 'x' ? FARGONA_CENTER_X + FARGONA_HALF_X - 14 : FARGONA_HALF_Z - 14,
        speed: 9.8,
        baseSpeed: 9.8,
        isTaxi,
        scoldCooldown: 0,
        flashTimer: 0,
      });
    }
  }

  private spawnPedestrians(): void {
    const legGeo = new THREE.BoxGeometry(0.16, 0.68, 0.16);
    const torsoGeo = new THREE.BoxGeometry(0.42, 0.58, 0.24);
    const headGeo = new THREE.SphereGeometry(0.19, 8, 8);
    const armGeo = new THREE.BoxGeometry(0.13, 0.48, 0.13);
    const doppiGeo = new THREE.CylinderGeometry(0.18, 0.2, 0.1, 4);
    const umbrellaCanopyGeo = new THREE.ConeGeometry(0.62, 0.26, 8);
    const umbrellaShaftGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.92, 6);
    this.pedSharedGeos.push(legGeo, torsoGeo, headGeo, armGeo, doppiGeo, umbrellaCanopyGeo, umbrellaShaftGeo);

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xdfb18a, roughness: 0.68 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
    const doppiMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.72 });
    const umbrellaShaftMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.3 });
    const umbrellaPalette = [0x0ea5e9, 0xef4444, 0xf59e0b, 0x8b5cf6, 0x10b981, 0xec4899];
    const umbrellaMats = umbrellaPalette.map(
      (hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.42, metalness: 0.08 }),
    );
    const shirtPalette = [0x0ea5e9, 0x10b981, 0xe11d48, 0xf59e0b, 0x6366f1, 0x14b8a6, 0xf97316, 0xf8fafc];
    const shirtMats = shirtPalette.map((hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.75 }));
    this.pedSharedMats.push(skinMat, pantsMat, doppiMat, umbrellaShaftMat, ...umbrellaMats, ...shirtMats);

    const sidewalkOffset = ROAD_WIDTH / 2 + 1.9;
    const makePed = (
      axis: 'x' | 'z',
      fixedCoord: number,
      pos: number,
      minPos: number,
      maxPos: number,
      dir: 1 | -1,
      idx: number,
    ) => {
      const g = new THREE.Group();
      const sMat = shirtMats[idx % shirtMats.length];

      const leftLeg = new THREE.Group();
      leftLeg.position.set(-0.11, 0.7, 0);
      const lMesh = new THREE.Mesh(legGeo, pantsMat);
      lMesh.position.y = -0.34;
      leftLeg.add(lMesh);

      const rightLeg = new THREE.Group();
      rightLeg.position.set(0.11, 0.7, 0);
      const rMesh = new THREE.Mesh(legGeo, pantsMat);
      rMesh.position.y = -0.34;
      rightLeg.add(rMesh);

      const torso = new THREE.Mesh(torsoGeo, sMat);
      torso.position.y = 0.99;
      const head = new THREE.Mesh(headGeo, skinMat);
      head.position.y = 1.48;

      const leftArm = new THREE.Group();
      leftArm.position.set(-0.28, 1.24, 0);
      const laMesh = new THREE.Mesh(armGeo, sMat);
      laMesh.position.y = -0.22;
      leftArm.add(laMesh);

      const rightArm = new THREE.Group();
      rightArm.position.set(0.28, 1.24, 0);
      const raMesh = new THREE.Mesh(armGeo, sMat);
      raMesh.position.y = -0.22;
      rightArm.add(raMesh);

      g.add(leftLeg, rightLeg, torso, head, leftArm, rightArm);

      if (idx % 3 === 0) {
        const doppi = new THREE.Mesh(doppiGeo, doppiMat);
        doppi.position.y = 1.66;
        doppi.rotation.y = Math.PI / 4;
        g.add(doppi);
      }

      const umbrella = new THREE.Group();
      const shaft = new THREE.Mesh(umbrellaShaftGeo, umbrellaShaftMat);
      shaft.position.y = 0.45;
      const canopy = new THREE.Mesh(umbrellaCanopyGeo, umbrellaMats[idx % umbrellaMats.length]);
      canopy.position.y = 0.88;
      umbrella.add(shaft, canopy);
      umbrella.position.set(0.2, 1.24, 0.18);
      umbrella.rotation.z = -0.06;
      umbrella.visible = false;
      umbrella.scale.setScalar(0.01);
      g.add(umbrella);

      if (axis === 'x') {
        g.position.set(pos, 0.08, fixedCoord);
        g.rotation.y = dir === 1 ? Math.PI / 2 : -Math.PI / 2;
      } else {
        g.position.set(fixedCoord, 0.08, pos);
        g.rotation.y = dir === 1 ? 0 : Math.PI;
      }
      this.scene.add(g);
      this.pedestrians.push({
        group: g,
        leftLeg,
        rightLeg,
        leftArm,
        rightArm,
        axis,
        fixedCoord,
        pos,
        minPos,
        maxPos,
        dir,
        speed: 1.45 + (idx % 5) * 0.22,
        walkPhase: idx * 0.9,
        umbrella,
      });
    };

    // Toshkent sidewalk walkers (scaled to enlarged 130m avenues!)
    let idx = 0;
    for (const rx of [-130, 0, 130, 260]) {
      for (const side of [-1, 1]) {
        const minZ = rx === 0 ? 46 : -320;
        const maxZ = 320;
        makePed('z', rx + side * sidewalkOffset, minZ + (idx * 51) % (maxZ - minZ), minZ, maxZ, idx % 2 === 0 ? 1 : -1, idx++);
        makePed('z', rx + side * sidewalkOffset, minZ + ((idx * 79) % (maxZ - minZ)), minZ, maxZ, idx % 2 === 0 ? -1 : 1, idx++);
      }
    }
    for (const rz of [-130, 0, 130]) {
      for (const side of [-1, 1]) {
        const minX = -340;
        const maxX = rz === 0 ? -52 : 340;
        makePed('x', rz + side * sidewalkOffset, minX + (idx * 43) % (maxX - minX), minX, maxX, idx % 2 === 0 ? 1 : -1, idx++);
      }
    }

    // Farg‘ona sidewalk walkers!
    for (const fx of [1610, 1740, 1870, 2000]) {
      for (const side of [-1, 1]) {
        makePed('z', fx + side * sidewalkOffset, -220 + (idx * 53) % 440, -320, 320, idx % 2 === 0 ? 1 : -1, idx++);
      }
    }
    for (const fz of [-130, 0, 130]) {
      makePed('x', fz + sidewalkOffset, 1520 + (idx * 61) % 560, 1500, 2110, idx % 2 === 0 ? 1 : -1, idx++);
    }
  }

  private spawnAiNpcs(): void {
    const legGeo = new THREE.BoxGeometry(0.18, 0.72, 0.18);
    const torsoGeo = new THREE.BoxGeometry(0.46, 0.64, 0.26);
    const armGeo = new THREE.BoxGeometry(0.14, 0.54, 0.14);
    const headGeo = new THREE.SphereGeometry(0.21, 14, 12);
    const eyeGeo = new THREE.SphereGeometry(0.025, 6, 6);
    const mouthGeo = new THREE.BoxGeometry(0.12, 0.04, 0.04);
    const doppiGeo = new THREE.CylinderGeometry(0.2, 0.22, 0.11, 4);
    const ringGeo = new THREE.RingGeometry(0.7, 0.92, 24);
    this.pedSharedGeos.push(legGeo, torsoGeo, armGeo, headGeo, eyeGeo, mouthGeo, doppiGeo, ringGeo);

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xe2b18c, roughness: 0.62 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const mouthMat = new THREE.MeshBasicMaterial({ color: 0x7f1d1d });
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.78, side: THREE.DoubleSide });
    this.pedSharedMats.push(skinMat, eyeMat, mouthMat, ringMat);

    for (const profile of AI_NPCS) {
      const g = new THREE.Group();
      const sMat = new THREE.MeshStandardMaterial({ color: profile.shirtColor, roughness: 0.7 });
      const pMat = new THREE.MeshStandardMaterial({ color: profile.pantsColor, roughness: 0.85 });
      this.pedSharedMats.push(sMat, pMat);

      const leftLeg = new THREE.Group();
      leftLeg.position.set(-0.12, 0.72, 0);
      const lMesh = new THREE.Mesh(legGeo, pMat);
      lMesh.position.y = -0.36;
      leftLeg.add(lMesh);
      const rightLeg = new THREE.Group();
      rightLeg.position.set(0.12, 0.72, 0);
      const rMesh = new THREE.Mesh(legGeo, pMat);
      rMesh.position.y = -0.36;
      rightLeg.add(rMesh);

      const torso = new THREE.Mesh(torsoGeo, sMat);
      torso.position.y = 1.05;
      torso.castShadow = true;

      const leftArm = new THREE.Group();
      leftArm.position.set(-0.31, 1.32, 0);
      const laMesh = new THREE.Mesh(armGeo, sMat);
      laMesh.position.y = -0.25;
      leftArm.add(laMesh);

      const rightArm = new THREE.Group();
      rightArm.position.set(0.31, 1.32, 0);
      const raMesh = new THREE.Mesh(armGeo, sMat);
      raMesh.position.y = -0.25;
      rightArm.add(raMesh);

      const head = new THREE.Group();
      head.position.y = 1.56;
      const headMesh = new THREE.Mesh(headGeo, skinMat);
      const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
      eyeL.position.set(-0.07, 0.04, 0.185);
      const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
      eyeR.position.set(0.07, 0.04, 0.185);
      const mouth = new THREE.Mesh(mouthGeo, mouthMat);
      mouth.position.set(0, -0.08, 0.195);
      head.add(headMesh, eyeL, eyeR, mouth);

      if (profile.hatColor !== undefined) {
        const hatMat = new THREE.MeshStandardMaterial({ color: profile.hatColor, roughness: 0.75 });
        this.pedSharedMats.push(hatMat);
        const hat = new THREE.Mesh(doppiGeo, hatMat);
        hat.position.y = 0.18;
        hat.rotation.y = Math.PI / 4;
        head.add(hat);
      }

      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.05;

      if (profile.pose === 'sitting') {
        leftLeg.rotation.x = -Math.PI / 2;
        rightLeg.rotation.x = -Math.PI / 2;
        g.position.set(profile.x, -0.22, profile.z + 0.06);
        ring.position.y = 0.27;
      } else {
        g.position.set(profile.x, 0.06, profile.z);
      }

      const bCanvas = document.createElement('canvas');
      bCanvas.width = 128;
      bCanvas.height = 64;
      const bCtx = bCanvas.getContext('2d');
      if (bCtx) {
        bCtx.fillStyle = 'rgba(255,255,255,0.96)';
        bCtx.beginPath();
        bCtx.roundRect(6, 6, 116, 52, 18);
        bCtx.fill();
        bCtx.strokeStyle = '#0ea5e9';
        bCtx.lineWidth = 4;
        bCtx.stroke();
        bCtx.fillStyle = '#0f172a';
        bCtx.font = 'bold 34px sans-serif';
        bCtx.textAlign = 'center';
        bCtx.textBaseline = 'middle';
        bCtx.fillText('...', 64, 34);
      }
      const bTex = new THREE.CanvasTexture(bCanvas);
      bTex.colorSpace = THREE.SRGBColorSpace;
      const bubble = new THREE.Sprite(new THREE.SpriteMaterial({ map: bTex, transparent: true }));
      bubble.scale.set(0.95, 0.48, 1);
      bubble.position.set(0, 2.38, 0);
      bubble.visible = false;

      g.rotation.y = profile.yaw;
      g.add(leftLeg, rightLeg, torso, leftArm, rightArm, head, ring, bubble);
      this.scene.add(g);
      this.aiNpcActors.push({ profile, group: g, head, mouth, leftArm, rightArm, ring, bubble });
    }
  }

  public setTalkingNpcState(npcId: string | null, speaking: boolean): void {
    this.activeTalkingNpcId = npcId;
    this.activeTalkingNpcSpeaking = speaking;
  }

  private getNearestAiNpc(x: number, z: number): AiNpcProfile | null {
    let best: AiNpcProfile | null = null;
    let bestD = 12;
    for (const actor of this.aiNpcActors) {
      const d = Math.hypot(x - actor.profile.x, z - actor.profile.z);
      if (d < bestD) {
        bestD = d;
        best = actor.profile;
      }
    }
    return best;
  }

  private ensureWaitingPassengers(includeNearSpawn = false): void {
    const save = this.callbacks.getSave();

    const addSlot = (job: ActivePassengerJob) => {
      const actor = buildPassengerMesh(job.profile);
      actor.group.position.set(job.pickup.x, 0.12, job.pickup.z);
      this.scene.add(actor.group);
      const beacon = this.createBeacon(0x14b8a6);
      beacon.position.set(job.pickup.x, 0, job.pickup.z);
      this.scene.add(beacon);
      this.waitingSlots.push({ job, actor, beacon });
    };

    if (includeNearSpawn && this.waitingSlots.length === 0) {
      const pickup = LANDMARKS.find((l) => l.id === 'hotel_uzbekistan') ?? LANDMARKS[0];
      const dest = LANDMARKS.find((l) => l.id === 'chorsu') ?? LANDMARKS[4];
      const job = generatePassengerJob(save.activeCar, save.ownedHouses, save.streak, []);
      job.pickup = pickup;
      job.destination = dest;
      job.estimatedFare =
        Math.round(
          ((32000 + Math.hypot(dest.x - pickup.x, dest.z - pickup.z) * 480) *
            (CAR_MAP[save.activeCar]?.fareMultiplier ?? 1) *
            getHousesBonusMultiplier(save.ownedHouses)) /
            1000,
        ) * 1000;
      addSlot(job);
    }

    // Ensure at least 2 waiting passengers in Farg‘ona & remainder across Toshkent
    while (this.waitingSlots.length < MAX_WAITING_PASSENGERS) {
      const usedIds = this.waitingSlots.map((s) => s.job.pickup.id);
      if (this.ridingJob) usedIds.push(this.ridingJob.destination.id);
      const fargonaWaitingCount = this.waitingSlots.filter((s) => s.job.pickup.city === 'fargona').length;
      const job = generatePassengerJob(save.activeCar, save.ownedHouses, save.streak, usedIds);

      if (fargonaWaitingCount < 2) {
        const fgPickups = LANDMARKS.filter((l) => l.city === 'fargona' && !usedIds.includes(l.id));
        if (fgPickups.length > 0) {
          const fp = fgPickups[Math.floor(Math.random() * fgPickups.length)];
          job.pickup = fp;
          if (job.destination.id === fp.id) {
            job.destination = LANDMARKS.find((l) => l.id === 'amir_temur') ?? LANDMARKS[0];
          }
          job.estimatedFare =
            Math.round(
              ((32000 + Math.hypot(job.destination.x - fp.x, job.destination.z - fp.z) * 480) *
                (CAR_MAP[save.activeCar]?.fareMultiplier ?? 1) *
                getHousesBonusMultiplier(save.ownedHouses)) /
                1000,
            ) * 1000;
        }
      }
      addSlot(job);
    }
  }

  private getNearestWaitingSlot(): WaitingSlot | null {
    let best: WaitingSlot | null = null;
    let bestDist = Infinity;
    for (const s of this.waitingSlots) {
      const d = Math.hypot(this.px - s.job.pickup.x, this.pz - s.job.pickup.z);
      if (d < bestDist) {
        bestDist = d;
        best = s;
      }
    }
    return best;
  }

  private refreshRoute(): void {
    const target = this.getCurrentTarget();
    if (!target) {
      this.routePoints = [];
      this.routeLine.geometry.setDrawRange(0, 0);
      this.routeChevrons.count = 0;
      return;
    }

    this.routePoints = computeRoadRoute(this.px, this.pz, target.x, target.z);
    const maxVerts = Math.min(20, this.routePoints.length);
    for (let i = 0; i < maxVerts; i++) {
      this.routeLinePositions[i * 3] = this.routePoints[i].x;
      this.routeLinePositions[i * 3 + 1] = 0.28;
      this.routeLinePositions[i * 3 + 2] = this.routePoints[i].z;
    }
    const posAttr = this.routeLine.geometry.getAttribute('position') as THREE.BufferAttribute;
    posAttr.needsUpdate = true;
    this.routeLine.geometry.setDrawRange(0, maxVerts);

    // Place bright yellow 3D directional chevrons spaced evenly along the route!
    let placed = 0;
    const step = 20;
    for (let i = 0; i < this.routePoints.length - 1 && placed < ROUTE_CHEVRON_COUNT; i++) {
      const a = this.routePoints[i];
      const b = this.routePoints[i + 1];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const segLen = Math.hypot(dx, dz);
      if (segLen < 3) continue;
      const ang = Math.atan2(dx, dz);
      const offset = (this.elapsed * 6.0) % step;
      for (let d = Math.max(2.5, offset); d < segLen - 1 && placed < ROUTE_CHEVRON_COUNT; d += step) {
        const t = d / segLen;
        _dummy.position.set(a.x + dx * t, 0.34, a.z + dz * t);
        _dummy.rotation.set(0, ang, 0);
        _dummy.scale.setScalar(1);
        _dummy.updateMatrix();
        this.routeChevrons.setMatrixAt(placed++, _dummy.matrix);
      }
    }
    this.routeChevrons.count = placed;
    this.routeChevrons.instanceMatrix.needsUpdate = true;
  }

  public setMinimapCanvas(canvas: HTMLCanvasElement | null): void {
    this.minimapCanvas = canvas;
    if (canvas) this.drawMinimap();
  }

  public startGame(): void {
    this.audio.unlock();
    this.phase = 'playing';
    document.body.dataset.state = 'playing';
    this.keys.clear();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    this.showToast('Sariq chiziq bo‘ylab yo‘lovchiga boring! Svetoforda to‘xtang!', 'teal');
    this.emitHud();
    this.drawMinimap();
  }

  public pause(): void {
    if (this.phase === 'playing') {
      this.phase = 'paused';
      document.body.dataset.state = 'paused';
      this.keys.clear();
      this.audio.updateEngine(0, false, false);
      this.audio.updateWeatherAudio(this.weather, false);
      this.emitHud();
    }
  }

  public resume(): void {
    if (this.phase === 'paused') {
      this.audio.unlock();
      this.phase = 'playing';
      document.body.dataset.state = 'playing';
      this.keys.clear();
      this.lastTs = performance.now();
      this.emitHud();
    }
  }

  public restartToSpawn(): void {
    this.px = SPAWN_POINT.x;
    this.pz = SPAWN_POINT.z;
    this.heading = SPAWN_POINT.heading;
    this.speed = 0;
    this.lateralVel = 0;
    this.steerAngle = 0;
    this.trauma = 0;
    this.fineFlash = 0;
    this.ridingJob = null;
    this.dropoffBeacon.visible = false;
    this.customGps = null;
    this.keys.clear();
    this.playerRig.root.position.set(this.px, 0, this.pz);
    this.playerRig.root.rotation.y = this.heading;
    this.ensureWaitingPassengers(true);
    this.refreshRoute();
    this.phase = 'playing';
    document.body.dataset.state = 'playing';
    this.emitHud();
  }

  public returnToTitle(): void {
    this.phase = 'title';
    document.body.dataset.state = 'title';
    this.keys.clear();
    this.audio.updateEngine(0, false, false);
    this.audio.updateWeatherAudio(this.weather, false);
    this.emitHud();
  }

  public setCarAndPaint(carId: CarId, paintId: CarPaintId): void {
    if (carId === this.currentCarId && paintId === this.currentPaintId) return;
    const oldPos = this.playerRig.root.position.clone();
    const oldRot = this.playerRig.root.rotation.y;

    this.scene.remove(this.playerRig.root);
    this.playerRig.dispose();

    this.currentCarId = carId;
    this.currentPaintId = paintId;
    this.playerRig = buildVehicle(carId, paintId, this.textures, true);
    this.playerRig.applyVisualTuning?.(getCarVisualTuning(this.callbacks.getSave(), carId));
    this.playerRig.root.position.copy(oldPos);
    this.playerRig.root.rotation.y = oldRot;
    this.scene.add(this.playerRig.root);

    this.spawnBurst(oldPos.x, 1.1, oldPos.z, 22, _cGold, 7);
    this.audio.playPurchase();
    this.applyVehicleLightsForTime();
    this.emitHud();
  }

  public async loadCustomGlbCar(file: File): Promise<boolean> {
    try {
      const rig = await loadCustomGlbVehicle(file, this.currentCarId, this.textures, true);
      const oldPos = this.playerRig.root.position.clone();
      const oldRot = this.playerRig.root.rotation.y;
      this.scene.remove(this.playerRig.root);
      this.playerRig.dispose();
      this.playerRig = rig;
      this.playerRig.root.position.copy(oldPos);
      this.playerRig.root.rotation.y = oldRot;
      this.scene.add(this.playerRig.root);
      this.spawnBurst(oldPos.x, 1.2, oldPos.z, 26, _cGold, 7.5);
      this.audio.playPurchase();
      this.applyVehicleLightsForTime();
      this.showToast(`3D model yuklandi: ${file.name}`, 'gold');
      this.emitHud();
      return true;
    } catch {
      this.showToast('3D GLB faylini o‘qib bo‘lmadi!', 'warn');
      return false;
    }
  }

  public resetCustomGlbCar(): void {
    const oldPos = this.playerRig.root.position.clone();
    const oldRot = this.playerRig.root.rotation.y;
    this.scene.remove(this.playerRig.root);
    this.playerRig.dispose();
    this.playerRig = buildVehicle(this.currentCarId, this.currentPaintId, this.textures, true);
    this.playerRig.root.position.copy(oldPos);
    this.playerRig.root.rotation.y = oldRot;
    this.scene.add(this.playerRig.root);
    this.applyVehicleLightsForTime();
    this.showToast('Standart 3D model tiklandi', 'teal');
    this.emitHud();
  }

  public setOwnedHouses(owned: HouseId[]): void {
    this.world.updateOwnedHouses(owned);
    if (owned.length > 0) {
      this.audio.playPurchase();
    }
    this.emitHud();
  }

  public onUpgradeApplied(): void {
    const pos = this.playerRig.root.position;
    this.spawnBurst(pos.x, 1.2, pos.z, 26, _cTeal, 7.5);
    this.showToast('Tyuning o‘rnatildi! Mashina kuchi oshdi!', 'gold');
    this.triggerUpgradeEffect();
  }

  public playUiClick(): void {
    this.audio.unlock();
    this.audio.playUiClick();
  }

  public setCustomGps(gps: { x: number; z: number; label: string } | null): void {
    this.customGps = gps;
    if (gps) {
      this.showToast(`GPS o‘rnatildi: ${gps.label}`, 'teal');
    }
    this.refreshRoute();
    this.emitHud();
  }

  public routeToNearestGasStation(): void {
    let best = GAS_STATIONS[0];
    let bestDist = Infinity;
    for (const gs of GAS_STATIONS) {
      const d = Math.hypot(this.px - gs.x, this.pz - gs.z);
      if (d < bestDist) {
        bestDist = d;
        best = gs;
      }
    }
    this.setCustomGps({ x: best.x, z: best.z, label: `${best.name} (Zapravka)` });
    this.audio.unlock();
    this.audio.playUiClick();
  }

  public cycleCamera(): void {
    const order: CameraMode[] = ['chase', 'high', 'hood', 'interior'];
    this.cameraMode = order[(order.indexOf(this.cameraMode) + 1) % order.length];
    this.emitHud();
  }

  public cycleTimeOfDay(): void {
    const order: TimeOfDay[] = ['sunrise', 'day', 'sunset', 'night'];
    this.timeOfDay = order[(order.indexOf(this.timeOfDay) + 1) % order.length];
    this.applyAtmosphere();
    this.emitHud();
  }

  public toggleDayNight(): void {
    this.timeOfDay = this.timeOfDay === 'night' ? 'day' : 'night';
    this.audio.unlock();
    this.audio.playSwitchClick();
    this.applyAtmosphere();
    this.showToast(
      this.timeOfDay === 'night' ? 'Tun rejimi yoqildi 🌙' : 'Kunduz rejimi yoqildi ☀️',
      this.timeOfDay === 'night' ? 'teal' : 'gold',
    );
    this.emitHud();
  }

  public getPlayerDisplayId(): string {
    return this.mpClient?.getDisplayId() ?? 'UZ-000000';
  }

  public searchFriendById(displayId: string) {
    return this.mpClient
      ? this.mpClient.searchFriendById(displayId)
      : Promise.resolve({ found: false, reason: 'Offline' });
  }

  public sendFriendInvite(toDisplayId: string): void {
    this.mpClient?.sendFriendInvite(toDisplayId);
  }

  public respondFriendInvite(fromDisplayId: string, accept: boolean): void {
    this.mpClient?.respondFriendInvite(fromDisplayId, accept);
  }

  public setShareLocationWithFriends(share: boolean): void {
    this.shareLocationWithFriends = share;
    this.mpClient?.setShareLocation(share);
    this.emitHud();
  }

  public sendDirectMessage(toDisplayId: string, text: string): void {
    this.mpClient?.sendDirectMessage(toDisplayId, text);
  }

  public sendVoiceSignal(toDisplayId: string, type: VoiceSignalPayload['type'], data?: unknown): void {
    this.mpClient?.sendVoiceSignal(toDisplayId, type, data);
  }

  public startCarWash(): void {
    if (this.carWashState.phase !== 'idle' && this.carWashState.phase !== 'done') return;
    const save = this.callbacks.getSave();
    if (save.money < CAR_WASH_PRICE) {
      this.showToast(`Avtoyuvish uchun ${formatSom(CAR_WASH_PRICE)} kerak`, 'warn');
      return;
    }
    this.callbacks.onSaveUpdate((prev) => ({
      ...prev,
      money: Math.max(0, prev.money - CAR_WASH_PRICE),
    }));
    this.carWashState = {
      phase: 'spraying',
      progress: 0,
      phaseLabel: 'Suv purkalmoqda...',
      paid: true,
    };
    this.audio.unlock();
    this.audio.playCarWashSpray();
    this.showToast('Avtomatik yuvish boshlandi (-25 000 so‘m)', 'teal');
    this.emitHud();
  }

  public routeToAutoRepair(): void {
    this.setCustomGps({
      x: AUTO_REPAIR_ZONE.x,
      z: AUTO_REPAIR_ZONE.z,
      label: AUTO_REPAIR_ZONE.name,
    });
    this.showToast('GPS: Ustaxona (Avto Servis) yo‘nalishi belgilandi', 'gold');
    this.emitHud();
  }

  public startAutoRepair(): void {
    if (this.carRepairState.phase !== 'idle' && this.carRepairState.phase !== 'done') return;
    if (this.carDamage.overall <= 0) {
      this.showToast('Mashina soz holatda — tuzatish shart emas!', 'teal');
      return;
    }
    const cost = calculateRepairCost(this.carDamage);
    const save = this.callbacks.getSave();
    if (save.money < cost) {
      this.showToast(`Ustaxona uchun ${formatSom(cost)} kerak`, 'warn');
      return;
    }
    this.callbacks.onSaveUpdate((prev) => ({
      ...prev,
      money: Math.max(0, prev.money - cost),
    }));
    this.carRepairState = {
      phase: 'lifting',
      progress: 0,
      phaseLabel: 'Ko‘targich ishlamoqda...',
      cost,
    };
    this.repairSfxCooldown = 0;
    this.speed = 0;
    this.px = AUTO_REPAIR_ZONE.x;
    this.pz = AUTO_REPAIR_ZONE.z;
    this.heading = Math.cos(this.heading) >= 0 ? 0 : Math.PI;
    this.audio.unlock();
    this.audio.playRepairHammer();
    this.showToast(`Ustaxona boshlandi (-${formatSom(cost)})`, 'gold');
    this.emitHud();
  }

  private ensureDentOverlays(): void {
    if (this.dentOverlays && this.dentOverlays.ownerRig === this.playerRig) return;
    if (this.dentOverlays) {
      this.dentOverlays.group.parent?.remove(this.dentOverlays.group);
    }
    const car = CAR_MAP[this.currentCarId];
    const halfL = car.length * 0.49;
    const halfW = car.width * 0.49;
    const dentMat = new THREE.MeshStandardMaterial({
      color: 0x1e242e,
      roughness: 0.78,
      metalness: 0.42,
      transparent: true,
      opacity: 0.82,
    });
    const makeCrease = (w: number, h: number, d: number, x: number, y: number, z: number): THREE.Mesh => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), dentMat.clone());
      m.position.set(x, y, z);
      m.visible = false;
      return m;
    };
    const group = new THREE.Group();
    const front = makeCrease(car.width * 0.68, 0.36, 0.14, 0, 0.62, halfL);
    const rear = makeCrease(car.width * 0.66, 0.34, 0.14, 0, 0.64, -halfL);
    const left = makeCrease(0.14, 0.38, car.length * 0.48, -halfW, 0.68, 0);
    const right = makeCrease(0.14, 0.38, car.length * 0.48, halfW, 0.68, 0);
    group.add(front, rear, left, right);
    this.playerRig.bodyGroup.add(group);
    this.dentOverlays = { group, front, rear, left, right, ownerRig: this.playerRig };
  }

  private spawnCrashDebris(x: number, y: number, z: number, count: number): void {
    const carPaintHex = PAINT_MAP[this.currentPaintId]?.hex ?? 0xf59e0b;
    for (let i = 0; i < count; i += 1) {
      const color = i % 2 === 0 ? carPaintHex : 0x64748b;
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.08, 0.22),
        new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.55 }),
      );
      mesh.position.set(x, y, z);
      this.scene.add(mesh);
      const angle = Math.random() * Math.PI * 2;
      const spd = 2.6 + Math.random() * 5.2;
      this.debrisPool.push({
        mesh,
        vx: Math.cos(angle) * spd,
        vy: 3.4 + Math.random() * 4.2,
        vz: Math.sin(angle) * spd,
        rx: (Math.random() - 0.5) * 14,
        rz: (Math.random() - 0.5) * 14,
        life: 0,
        maxLife: 1.45,
      });
    }
    while (this.debrisPool.length > 36) {
      const old = this.debrisPool.shift()!;
      this.scene.remove(old.mesh);
      old.mesh.geometry.dispose();
      (old.mesh.material as THREE.Material).dispose();
    }
  }

  public kickFootball(power = 18): void {
    const px = this.playerMode === 'on_foot' ? this.footX : this.px;
    const pz = this.playerMode === 'on_foot' ? this.footZ : this.pz;
    const bx = FOOTBALL_ZONE.x + this.footballState.x;
    const bz = FOOTBALL_ZONE.z + this.footballState.z;
    const dirX = bx - px || Math.sin(this.heading);
    const dirZ = bz - pz || Math.cos(this.heading);
    this.footballState = kickFootballBall(this.footballState, dirX, dirZ, power, 0.24);
    this.mpClient?.emitFootballKick(this.footballState.x, this.footballState.z, dirX, dirZ, power, 0.24);
    this.audio.unlock();
    this.audio.playFootballKick();
    this.spawnBurst(bx, 0.7, bz, 10, _cWhite, 4.2);
  }

  public startAmbulanceMission(): void {
    const mission = createAmbulanceMission(Math.floor(this.elapsed * 10 + Math.random() * 100));
    this.ambulanceMission = mission;
    this.setCustomGps({ x: mission.pickupX, z: mission.pickupZ, label: `103 Bemor: ${mission.pickupLabel}` });
    this.audio.unlock();
    this.audio.playAmbulanceChime();
    this.showToast(`Tez yordam: ${mission.patientName} (${mission.pickupLabel})`, 'warn');
    this.emitHud();
  }

  public interactHospital(): void {
    this.callbacks.onSaveUpdate((prev) => ({
      ...prev,
      health: 100,
      energy: Math.min(100, (prev.energy ?? 80) + 25),
    }));
    this.audio.unlock();
    this.audio.playHealChime();
    this.pushFloatingText('+100% SOG‘LIQ', 'hp');
    if (!this.ambulanceMission) {
      this.startAmbulanceMission();
    } else {
      this.showToast('Shifokor ko‘rigidan o‘tdingiz!', 'teal');
    }
    this.emitHud();
  }

  public workoutAtGym(): void {
    this.callbacks.onSaveUpdate((prev) => ({
      ...prev,
      xp: (prev.xp ?? 0) + 35,
      health: Math.min(100, (prev.health ?? 80) + 12),
      energy: Math.max(10, (prev.energy ?? 80) - 8),
    }));
    this.audio.unlock();
    this.audio.playConfettiPop();
    this.pushFloatingText('+35 XP · KUCH+', 'score');
    this.showToast('Sport zalida mashq qilindi! +35 XP', 'gold');
    this.emitHud();
  }

  public applyVisualTuning(tuning: CarVisualTuning): void {
    this.playerRig.applyVisualTuning?.(tuning);
    this.triggerUpgradeEffect();
  }

  public triggerUpgradeEffect(): void {
    this.upgradeAuraTimer = 1.65;
    this.upgradeHopTimer = 0.52;
    this.audio.unlock();
    this.audio.playUpgradeWhoosh();
    this.spawnBurst(this.px, 1.1, this.pz, 22, _cGold, 7.2);
    this.pushFloatingText('Yangilandi!', 'score');
    this.emitHud();
  }

  public toggleWindows(): void {
    this.windowsOpen = !this.windowsOpen;
    this.audio.unlock();
    this.audio.playSwitchClick();
    this.showToast(this.windowsOpen ? 'Oynalar tushirildi [V]' : 'Oynalar ko‘tarildi [V]', 'teal');
    this.emitHud();
  }

  public toggleHazard(): void {
    this.hazardOn = !this.hazardOn;
    this.audio.unlock();
    this.audio.playSwitchClick();
    this.showToast(this.hazardOn ? 'Avariyka chiroqlari yoqildi [G]' : 'Avariyka o‘chirildi', this.hazardOn ? 'warn' : 'teal');
    this.emitHud();
  }

  public getNearbyLandmark(): SamarkandLandmarkInfo | null {
    return this.nearbyLandmark;
  }

  public getNearbyExtendedLandmark(): ExtendedLandmarkInfo | null {
    return this.nearbyExtendedLandmark;
  }

  public fastTravelTo(cityId: FastTravelCityId): void {
    const dest = FAST_TRAVEL_DESTINATIONS.find((d) => d.id === cityId);
    if (!dest) return;
    if (this.isInAnyInterior()) {
      this.exitInterior();
    }
    this.px = dest.x;
    this.pz = dest.z;
    this.heading = dest.heading;
    this.speed = 0;
    this.footX = dest.x + 2.8;
    this.footZ = dest.z;
    this.playerRig.root.position.set(this.px, 0, this.pz);
    this.playerRig.root.rotation.y = this.heading;
    this.playerAvatar.group.position.set(this.footX, 0, this.footZ);
    this.camPos.set(dest.x - Math.sin(dest.heading) * 14, 7.5, dest.z - Math.cos(dest.heading) * 14);
    this.camTarget.set(dest.x, 1.5, dest.z);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camTarget);
    this.expandedWorld.update(
      this.elapsed,
      this.camPos.x,
      this.camPos.z,
      this.timeOfDay,
      this.callbacks.getSave().openedTreasures ?? [],
    );
    const saveForPlots = this.callbacks.getSave();
    this.livingCity.update(
      0.016,
      this.elapsed,
      this.timeOfDay,
      this.px,
      this.pz,
      saveForPlots.farmPlots ?? createDefaultFarmPlots(),
    );
    this.enhancedWeather.update(0.016, this.elapsed, this.weather, this.px, this.pz, false);
    this.audio.playPickupChime();
    this.showToast(`${dest.name}ga yetib keldingiz!`, 'gold');
    this.emitHud();
  }

  public teleportToCoords(x: number, z: number, heading = Math.PI, label?: string): void {
    if (this.isInAnyInterior()) {
      this.exitInterior();
    }
    this.px = x;
    this.pz = z;
    this.heading = heading;
    this.speed = 0;
    this.footX = x + 2.8;
    this.footZ = z;
    this.playerRig.root.position.set(this.px, 0, this.pz);
    this.playerRig.root.rotation.y = this.heading;
    this.playerAvatar.group.position.set(this.footX, 0, this.footZ);
    this.camPos.set(x - Math.sin(heading) * 18, 8.8, z - Math.cos(heading) * 18);
    this.camTarget.set(x, 2.2, z);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camTarget);
    const parkNightFactor =
      this.timeOfDay === 'night' ? 1 : this.timeOfDay === 'sunset' ? 0.5 : this.timeOfDay === 'sunrise' ? 0.25 : 0;
    this.tashkentDistrictsWorld.update(0.016, this.elapsed, this.px, this.pz, parkNightFactor);
    this.dubaiExpandedWorld.update(0.016, this.elapsed, parkNightFactor);
    this.enhancedWeather.update(0.016, this.elapsed, this.weather, this.px, this.pz, false);
    this.audio.playPickupChime();
    if (label) {
      this.showToast(`${label}ga yetib keldingiz!`, 'gold');
    }
    this.emitHud();
  }

  public openTreasure(chestId: string): boolean {
    const res = openTreasureChest(this.callbacks.getSave(), chestId);
    if (!res.ok) return false;
    this.callbacks.onSaveUpdate(() => res.save);
    this.expandedWorld.triggerChestBurst(chestId);
    this.confettiId += 1;
    this.audio.playPickupChime();
    this.pushFloatingText(`+${formatSom(res.rewardMoney)}`, 'score');
    this.showToast(`${res.label} ochildi! +${formatSom(res.rewardMoney)} · +${res.rewardXp} XP`, 'gold');
    this.emitHud();
    return true;
  }

  public triggerPhotoFlash(landmarkId?: string): void {
    this.photoFlash = 1;
    this.audio.playSwitchClick();
    if (landmarkId) {
      const res = captureLandmarkPhoto(this.callbacks.getSave(), landmarkId);
      if (res.xpEarned > 0) {
        this.callbacks.onSaveUpdate(() => res.save);
        this.pushFloatingText(`+${res.xpEarned} XP 📸`, 'score');
        this.showToast(
          res.firstTime ? `Tarixiy surat olindi! +${res.xpEarned} XP` : `Yangi surat! +${res.xpEarned} XP`,
          'teal',
        );
      }
    }
    this.emitHud();
  }

  public setMusicActive(active: boolean): void {
    this.musicActive = active;
    this.emitHud();
  }

  public setAvatarOrbit(active: boolean): void {
    this.avatarOrbit = active;
    if (active) {
      this.avatarOrbitAngle = this.footYaw + 0.35;
      if (this.playerMode === 'driving') {
        this.footX = this.px + 2.8;
        this.footZ = this.pz;
        this.footYaw = this.heading;
        this.playerAvatar.group.position.set(this.footX, 0, this.footZ);
        this.playerAvatar.group.rotation.y = this.footYaw;
        this.playerAvatar.group.visible = true;
      }
      this.camPos.set(
        this.footX + Math.sin(this.avatarOrbitAngle) * 3.1,
        1.65,
        this.footZ + Math.cos(this.avatarOrbitAngle) * 3.1,
      );
      this.camTarget.set(this.footX + 0.55, 1.15, this.footZ);
      this.camera.position.copy(this.camPos);
      this.camera.lookAt(this.camTarget);
    } else if (this.playerMode === 'driving') {
      this.playerAvatar.group.visible = false;
    }
    this.emitHud();
  }

  public applyAvatarCustomization(custom: AvatarCustomization): void {
    const a = this.playerAvatar;
    if (!a) return;
    a.skinMat.color.set(custom.skinTone);
    a.hairMat.color.set(custom.hairColor);

    const headScale =
      custom.faceShape === 'sharp' ? [0.88, 1.08, 0.92] : custom.faceShape === 'broad' ? [1.14, 0.96, 1.08] : [1, 1, 1];
    a.head.scale.set(headScale[0], headScale[1], headScale[2]);

    const bodyScale =
      custom.bodyBuild === 'slim' ? [0.86, 1.02, 0.88] : custom.bodyBuild === 'athletic' ? [1.18, 1.04, 1.15] : [1, 1, 1];
    a.torso.scale.set(bodyScale[0], bodyScale[1], bodyScale[2]);

    a.shortHair.visible = custom.hairStyle === 'short';
    a.fadeHair.visible = custom.hairStyle === 'fade';
    a.curlyHair.visible = custom.hairStyle === 'curly';
    a.doppiMesh.visible = custom.hairStyle === 'doppi';

    if (custom.tattoo === 'none') {
      a.tattooBand.visible = false;
    } else {
      a.tattooBand.visible = true;
      a.tattooMat.color.set(
        custom.tattoo === 'star' ? '#facc15' : custom.tattoo === 'sun' ? '#f97316' : '#0ea5e9',
      );
    }
  }

  public markLandmarkSeen(landmarkId: string): void {
    const res = markLandmarkVisited(this.callbacks.getSave(), landmarkId);
    if (res.firstVisit) {
      this.callbacks.onSaveUpdate(() => res.save);
      this.pushFloatingText(`+${res.xpEarned} XP`, 'score');
      this.showToast(`Tarixiy obida ziyorat qilindi! +${res.xpEarned} XP`, 'gold');
      this.emitHud();
    }
  }

  public navigateToHub(hubId: 'ypx' | 'farm' | 'registon' | 'gur_emir' | 'bibi_xonim' | string): void {
    if (hubId === 'ypx') {
      this.setCustomGps({ x: LIFE_HUB_LOCATIONS.ypxJobs.x, z: LIFE_HUB_LOCATIONS.ypxJobs.z, label: LIFE_HUB_LOCATIONS.ypxJobs.name });
      return;
    }
    if (hubId === 'farm') {
      this.setCustomGps({ x: LIFE_HUB_LOCATIONS.farm.x, z: LIFE_HUB_LOCATIONS.farm.z, label: LIFE_HUB_LOCATIONS.farm.name });
      return;
    }
    const ext = EXTENDED_LANDMARKS.find((l) => l.id === hubId);
    if (ext) {
      this.setCustomGps({ x: ext.x, z: ext.z, label: ext.name });
      return;
    }
    const lm = SAMARKAND_LANDMARKS.find((l) => l.id === hubId);
    if (lm) {
      this.setCustomGps({ x: lm.x, z: lm.z, label: lm.name });
    }
  }

  public toggleDoors(): void {
    this.doorsOpen = !this.doorsOpen;
    this.audio.unlock();
    this.audio.playDoorSwing(this.doorsOpen);
    this.showToast(this.doorsOpen ? 'Mashina eshiklari ochildi' : 'Mashina eshiklari yopildi', 'teal');
    this.emitHud();
  }

  public toggleHood(): void {
    this.hoodOpen = !this.hoodOpen;
    this.audio.unlock();
    this.audio.playDoorSwing(this.hoodOpen);
    this.showToast(this.hoodOpen ? 'Kapot ochildi' : 'Kapot yopildi', 'teal');
    this.emitHud();
  }

  public toggleTrunk(): void {
    this.trunkOpen = !this.trunkOpen;
    this.audio.unlock();
    this.audio.playDoorSwing(this.trunkOpen);
    this.showToast(this.trunkOpen ? 'Bagaj ochildi' : 'Bagaj yopildi', 'teal');
    this.emitHud();
  }

  public toggleEnterExitCar(): void {
    if (this.phase !== 'playing' || this.carAnim || isSequenceBusy(this.carFsm.state)) return;
    if (this.isInAnyInterior()) {
      this.exitInterior();
      return;
    }
    this.audio.unlock();
    if (this.playerMode === 'driving') {
      if (Math.abs(this.speed) > 8) {
        this.showToast('Avval mashinani to‘xtating!', 'warn');
        return;
      }
      this.speed = 0;
      this.lateralVel = 0;
      const doorPos = getDriverDoorWorldPos(this.px, this.pz, this.heading, -1.05);
      const outPos = getDriverDoorWorldPos(this.px, this.pz, this.heading, -2.25);
      this.footX = doorPos.x;
      this.footZ = doorPos.z;
      this.footYaw = this.heading + Math.PI * 0.5;
      this.scene.add(this.playerAvatar.group);
      this.playerAvatar.group.position.set(doorPos.x, 0, doorPos.z);
      this.playerAvatar.group.rotation.y = this.footYaw;
      this.playerAvatar.group.visible = true;
      this.carFsm = beginExitCar(this.carFsm);
      this.carAnim = {
        direction: 'exit',
        stage: 'opening',
        timer: 0,
        startX: doorPos.x,
        startZ: doorPos.z,
        endX: outPos.x,
        endZ: outPos.z,
      };
      this.targetLookYaw = this.heading;
      this.lookYaw = this.heading;
      this.targetLookPitch = -0.18;
      this.lookPitch = -0.18;
      this.audio.setCabinAudio(false);
      this.audio.updateEngine(0, false, false);
      this.riggedChar.play('ExitCar', 0.16);
    } else if (this.playerMode === 'on_foot') {
      const near = isNearDriverDoor(this.footX, this.footZ, this.px, this.pz, this.heading, 6.8);
      if (!near) {
        this.showToast('Avval haydovchi eshigi yoniga boring!', 'warn');
        return;
      }
      const seatPos = getDriverDoorWorldPos(this.px, this.pz, this.heading, -0.75);
      this.carFsm = beginEnterCar(this.carFsm);
      this.carAnim = {
        direction: 'enter',
        stage: 'opening',
        timer: 0,
        startX: this.footX,
        startZ: this.footZ,
        endX: seatPos.x,
        endZ: seatPos.z,
      };
      this.riggedChar.play('ApproachCar', 0.15);
      if (this.pointerLocked) document.exitPointerLock?.();
    }
    this.emitHud();
  }

  private isInAnyInterior(): boolean {
    return (
      this.playerMode === 'in_shop' ||
      this.playerMode === 'in_house' ||
      this.playerMode === 'in_bank' ||
      this.playerMode === 'in_cafe' ||
      this.playerMode === 'in_clothing' ||
      this.playerMode === 'in_pharmacy'
    );
  }

  private getCurrentInteriorHandle() {
    switch (this.playerMode) {
      case 'in_shop':
        return this.shopInterior;
      case 'in_house':
        return this.houseInterior;
      case 'in_bank':
        return this.bankInterior;
      case 'in_cafe':
        return this.cafeInterior;
      case 'in_clothing':
        return this.clothingInterior;
      case 'in_pharmacy':
        return this.pharmacyInterior;
      default:
        return null;
    }
  }

  private enterGenericInterior(
    mode: 'in_bank' | 'in_cafe' | 'in_clothing' | 'in_pharmacy',
    handle: { scene: THREE.Scene; spawn: { x: number; z: number; yaw: number } },
    outdoorPos: { x: number; z: number },
    toastText: string,
  ): void {
    this.audio.unlock();
    this.audio.playDoorSwing(true);
    this.audio.playDoorCreak();
    this.playerMode = mode;
    this.activeShopId = null;
    this.activeHouseId = null;
    this.mirrorOrbit = false;
    this.bankAlert = false;
    this.interiorCamIntro = 1.0;
    this.returnOutdoorPos = outdoorPos;
    this.footX = handle.spawn.x;
    this.footZ = handle.spawn.z;
    this.footYaw = handle.spawn.yaw;
    handle.scene.add(this.playerAvatar.group);
    this.playerAvatar.group.position.set(this.footX, 0, this.footZ);
    this.playerAvatar.group.rotation.y = this.footYaw;
    this.playerAvatar.group.visible = true;
    this.camPos.set(0, 8.2, 16.5);
    this.camTarget.set(0, 1.2, -1.5);
    this.audio.updateEngine(0, false, false);
    this.showToast(toastText, 'teal');
    this.emitHud();
  }

  public enterBank(): void {
    this.enterGenericInterior(
      'in_bank',
      this.bankInterior,
      { x: LIFE_LOCATIONS.bank.x, z: LIFE_LOCATIONS.bank.z + 6 },
      'Kapitalbank ichiga kirdingiz · [E] kassa',
    );
  }

  public enterCafe(): void {
    this.enterGenericInterior(
      'in_cafe',
      this.cafeInterior,
      { x: LIFE_LOCATIONS.cafe.x, z: LIFE_LOCATIONS.cafe.z + 6 },
      'Milliy Kafe ichiga kirdingiz · [E] buyurtma',
    );
  }

  public enterClothing(): void {
    this.enterGenericInterior(
      'in_clothing',
      this.clothingInterior,
      { x: LIFE_LOCATIONS.clothing.x, z: LIFE_LOCATIONS.clothing.z + 6 },
      'Moda Butik ichiga kirdingiz · [E] kiyimlar / oyna',
    );
  }

  public enterPharmacy(): void {
    this.enterGenericInterior(
      'in_pharmacy',
      this.pharmacyInterior,
      { x: LIFE_LOCATIONS.pharmacy.x, z: LIFE_LOCATIONS.pharmacy.z + 6 },
      'Apteka 24/7 ichiga kirdingiz · [E] dorilar',
    );
  }

  public routeToLifeLocation(kind: 'bank' | 'cafe' | 'clothing' | 'pharmacy'): void {
    const loc = LIFE_LOCATIONS[kind];
    if (!loc) return;
    if (this.isInAnyInterior()) {
      this.exitInterior();
    }
    const labels: Record<'bank' | 'cafe' | 'clothing' | 'pharmacy', string> = {
      bank: 'Kapitalbank',
      cafe: 'Milliy Kafe',
      clothing: 'Moda Butik',
      pharmacy: 'Apteka 24/7',
    };
    this.setCustomGps({ x: loc.x, z: loc.z, label: labels[kind] });
    this.audio.unlock();
    this.audio.playSwitchClick();
    this.showToast(`GPS: ${labels[kind]} belgilandi! Mashinada boring va [E] bilan kiring.`, 'teal');
    this.emitHud();
  }

  public triggerCrime(severity: 'minor' | 'serious', label: string, npcHitPos?: { x: number; z: number }): void {
    if (isActionBlockedWhileJailed(this.prisonState.stage)) return;
    this.prisonState = triggerCrimeState(this.prisonState, severity, label);
    this.audio.unlock();
    this.audio.playFineAlert();
    // Dispatch nearest police unit with sirens!
    const px = this.playerMode === 'on_foot' ? this.footX : this.px;
    const pz = this.playerMode === 'on_foot' ? this.footZ : this.pz;
    let bestPu: PoliceUnit | null = null;
    let bestDist = Infinity;
    for (const pu of this.policeUnits) {
      const d = Math.hypot(pu.x - px, pu.z - pz);
      if (d < bestDist) {
        bestDist = d;
        bestPu = pu;
      }
    }
    if (bestPu) {
      bestPu.mode = 'chase';
      this.arrestPoliceUnit = bestPu;
    }
    if (npcHitPos) {
      this.prisonWorld.triggerNpcKnockdown(npcHitPos.x, npcHitPos.z);
      this.audio.playAmbulanceChime();
      this.showToast('Odam yiqildi! Shifokor kelmoqda · Politsiya quvyapti!', 'warn');
    } else {
      const line = YPX_TAUNT_LINES[Math.floor(Math.random() * YPX_TAUNT_LINES.length)];
      this.showToast(line, 'warn');
    }
    this.emitHud();
  }

  public reportNpcInsult(npcName: string, _line: string): void {
    if (isActionBlockedWhileJailed(this.prisonState.stage)) return;
    this.pushFloatingText(`${npcName}: 102 chaqirildi!`, 'warn');
    this.showToast(`${npcName}ga so‘kindingiz! Politsiya mashinasi kelmoqda...`, 'warn');
    this.triggerCrime('minor', `${npcName}ga so‘kinish / haqorat`);
    // Speed up police arrival right next to the player so arrest feels immediate & dramatic!
    const pu = this.arrestPoliceUnit ?? this.policeUnits[0] ?? null;
    if (pu) {
      const px = this.playerMode === 'on_foot' ? this.footX : this.px;
      const pz = this.playerMode === 'on_foot' ? this.footZ : this.pz;
      pu.x = px + 14;
      pu.z = pz - 12;
      pu.heading = Math.atan2(px - pu.x, pz - pu.z);
      pu.mode = 'chase';
      pu.rig.root.position.set(pu.x, 0, pu.z);
      pu.rig.root.rotation.y = pu.heading;
      this.arrestPoliceUnit = pu;
    }
    this.prisonState.stageTimer = 5.6; // arrive & handcuff shortly after siren approach
    this.emitHud();
  }

  public bookAirportFlight(cityId: FastTravelCityId): void {
    const spec = AIRPORT_FLIGHTS.find((f) => f.id === cityId);
    if (!spec) return;
    const save = this.callbacks.getSave();
    if (save.money < spec.priceSom) {
      this.showToast(`Chipta uchun ${formatSom(spec.priceSom)} kerak`, 'warn');
      return;
    }
    if (this.flightState.phase !== 'idle') return;
    this.callbacks.onSaveUpdate((prev) => ({
      ...prev,
      money: Math.max(0, prev.money - spec.priceSom),
    }));
    const origin = getRegionNameAt(this.px, this.pz) || 'Toshkent';
    this.flightState = startFlight(origin, cityId);
    this.flightCabinWorld.setRouteBanner(spec.flightCode, origin, spec.cityName);
    this.flightCabinWorld.group.visible = true;
    this.speed = 0;
    this.phase = 'playing';
    this.audio.unlock();
    this.audio.playPickupChime();
    const pose = this.flightCabinWorld.getCameraPose('aisle', this.elapsed, 0);
    this.camera.position.copy(pose.pos);
    this.camera.lookAt(pose.look);
    this.showToast(`Chipta olindi (${spec.flightCode}) · Samolyot saloniga xush kelibsiz!`, 'gold');
    this.emitHud();
  }

  public setFlightCabinView(view: CabinCameraView): void {
    this.flightState = { ...this.flightState, cabinView: view };
    this.emitHud();
  }

  public skipFlight(): void {
    if (this.flightState.phase === 'idle') return;
    const destId = this.flightState.destinationId;
    this.flightState = createIdleFlightState();
    this.flightCabinWorld.group.visible = false;
    this.fastTravelTo(destId);
  }

  public claimDailyPrisonMeal(): void {
    const res = claimPrisonMeal(this.prisonState);
    if (!res.ok) {
      if (res.reason) this.showToast(res.reason, 'warn');
      return;
    }
    this.prisonState = res.next;
    this.callbacks.onSaveUpdate((prev) => ({
      ...prev,
      hunger: Math.min(100, (prev.hunger ?? 60) + 40),
      health: Math.min(100, (prev.health ?? 70) + 25),
    }));
    this.audio.playPickupChime();
    this.pushFloatingText('+40% Ochlik · Kunlik ovqat', 'hp');
    this.showToast('Qamoqxona kunlik ovqati berildi!', 'teal');
    this.emitHud();
  }

  public attemptPrisonEscapeAction(): void {
    if (this.prisonState.stage !== 'jailed') return;
    this.prisonState = attemptPrisonEscape(this.prisonState);
    this.audio.playWarningBeep();
    this.showToast('Qochishga urinish! Qo‘riqchilar yugurmoqda (+20s jazo)!', 'warn');
    this.emitHud();
  }

  public isPlayerJailed(): boolean {
    return isActionBlockedWhileJailed(this.prisonState.stage);
  }

  public triggerBankAlert(active = true): void {
    this.bankAlert = active;
    this.bankAlertTimer = active ? 4.5 : 0;
    if (active) {
      this.audio.playWarningBeep();
      this.pushFloatingText('XAVFSIZLIK!', 'warn');
      this.showToast('Taqiqlangan hudud! Qo‘riqchilar yaqinlashmoqda!', 'warn');
    }
    this.emitHud();
  }

  public serveCafeMeal(itemId: CafeItemId): void {
    const spec = CAFE_ITEMS.find((i) => i.id === itemId);
    if (!spec) return;
    this.cafeInterior.serveMeal(spec.id, spec.color, spec.steam);
    this.footX = -3.2;
    this.footZ = 2.05;
    this.footYaw = Math.PI;
    this.eatingTimer = 2.8;
    this.audio.playHealChime();
    this.showToast(`${spec.name} tayyor! Yoqimli ishtaha!`, 'gold');
    this.emitHud();
  }

  private applyOutfitInstant(outfitId: OutfitId): void {
    const spec = OUTFITS.find((o) => o.id === outfitId) ?? OUTFITS[0];
    this.playerAvatar.jacketMat.color.setHex(spec.jacketHex);
    this.playerAvatar.shirtMat.color.setHex(spec.shirtHex);
    this.playerAvatar.pantsMat.color.setHex(spec.pantsHex);
  }

  public applyOutfitWithFade(outfitId: OutfitId): void {
    this.pendingOutfit = outfitId;
    this.outfitFadeState = 'out';
    this.audio.playCardChime();
    this.triggerConfetti();
  }

  public setMirrorOrbit(active: boolean): void {
    this.mirrorOrbit = active;
    if (active && this.playerMode === 'in_clothing') {
      this.footX = 0;
      this.footZ = -2.4;
      this.footYaw = Math.PI;
    }
    this.emitHud();
  }

  public pushFloatingText(text: string, tone: FloatingTextEvent['tone']): void {
    const id = this.nextFloatId++;
    this.floatingTexts = [...this.floatingTexts.slice(-4), { id, text, tone }];
    window.setTimeout(() => {
      this.floatingTexts = this.floatingTexts.filter((f) => f.id !== id);
      this.emitHud();
    }, 1700);
    this.emitHud();
  }

  public triggerConfetti(): void {
    this.confettiId += 1;
    this.audio.playConfettiPop();
    this.emitHud();
  }

  public triggerHouseFridgeFlicker(): void {
    this.houseInterior.triggerFridgeFlicker();
    this.audio.playSwitchClick();
    this.pushFloatingText('Oziq-ovqat qo‘yildi', 'score');
    this.emitHud();
  }

  public placeFoodInHouseFridge(): void {
    const save = this.callbacks.getSave();
    if ((save.carriedFood ?? 0) <= 0) {
      this.showToast('Qo‘lingizda oziq-ovqat yo‘q — avval Korzinkadan oling', 'warn');
      return;
    }
    this.houseInterior.triggerPlaceFoodInFridge();
    this.audio.playDoorSwing(true);
    this.callbacks.onSaveUpdate((prev) => ({
      ...prev,
      carriedFood: Math.max(0, (prev.carriedFood ?? 0) - 1),
      fridgeStock: Math.min(10, (prev.fridgeStock ?? 0) + 1),
    }));
    this.mpClient?.storeHouseFridge();
    this.pushFloatingText('+1 muzlatgichga joylandi!', 'score');
    this.showToast('Muzlatgich ochildi → mahsulot joylandi → eshik yopildi!', 'teal');
    this.emitHud();
  }

  public setCartCount(count: number, itemLabel?: string): void {
    this.cartCount = Math.max(0, Math.round(count));
    if (itemLabel) this.mpClient?.sendCart(this.cartCount, itemLabel);
    this.emitHud();
  }

  public getMultiplayerUsername(): string {
    return this.mpClient?.getUsername() ?? 'Haydovchi';
  }

  public setMultiplayerUsername(name: string): string {
    const clean = this.mpClient?.setUsername(name, {
      mode: this.playerMode,
      outfit: this.callbacks.getSave().activeOutfit ?? 'classic_dark',
      carId: this.currentCarId,
      x: this.playerMode === 'driving' ? this.px : this.footX,
      z: this.playerMode === 'driving' ? this.pz : this.footZ,
    }) ?? name.trim();
    this.localPlayerDisplayName = clean || 'Haydovchi';
    this.updatePlayerNameSprite(this.localPlayerDisplayName);
    this.showToast(`Ismingiz yangilandi: ${this.localPlayerDisplayName}`, 'teal');
    this.emitHud();
    return this.localPlayerDisplayName;
  }

  private attachRiggedCharacter(gender: CharacterGender): void {
    if (this.riggedChar) {
      this.playerAvatar.group.remove(this.riggedChar.root);
      this.riggedChar.dispose();
    }
    this.characterGender = gender;
    this.riggedChar = buildRiggedCharacter(gender);
    this.riggedChar.root.scale.setScalar(getCharacterScaleForAge(this.playerAge));
    this.riggedChar.play('Idle', 0.1);
    // Hide legacy primitive boxes so the rigged streetwear character renders cleanly
    this.playerAvatar.leftLeg.visible = false;
    this.playerAvatar.rightLeg.visible = false;
    this.playerAvatar.leftArm.visible = false;
    this.playerAvatar.rightArm.visible = false;
    this.playerAvatar.torso.visible = false;
    this.playerAvatar.head.visible = false;
    this.playerAvatar.group.add(this.riggedChar.root);
    this.updatePlayerNameSprite(this.localPlayerDisplayName);
  }

  public setPlayerAge(age: number): void {
    const safeAge = Math.max(5, Math.min(99, Math.round(Number.isFinite(age) ? age : 18)));
    this.playerAge = safeAge;
    const scale = getCharacterScaleForAge(safeAge);
    if (this.riggedChar) {
      this.riggedChar.root.scale.setScalar(scale);
    }
    if (this.playerNameSprite) {
      this.playerNameSprite.position.y = isKidAge(safeAge) ? 1.7 : 2.25;
    }
  }

  private updatePlayerNameSprite(label: string): void {
    if (this.playerNameSprite) {
      this.playerAvatar.group.remove(this.playerNameSprite);
      (this.playerNameSprite.material as THREE.SpriteMaterial).map?.dispose();
      this.playerNameSprite.material.dispose();
      this.playerNameSprite = null;
    }
    if (!label.trim()) return;
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = 'rgba(8, 18, 36, 0.78)';
      ctx.beginPath();
      ctx.roundRect(14, 10, 228, 44, 14);
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.font = 'bold 24px system-ui, sans-serif';
      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label.slice(0, 16), 128, 33);
    }
    const tex = new THREE.CanvasTexture(canvas);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const sprite = new THREE.Sprite(mat);
    sprite.position.set(0, 2.25, 0);
    sprite.scale.set(1.55, 0.39, 1);
    sprite.renderOrder = 10;
    this.playerNameSprite = sprite;
    this.playerAvatar.group.add(sprite);
  }

  public setCharacterGender(gender: CharacterGender): void {
    if (this.characterGender === gender && this.riggedChar) return;
    this.attachRiggedCharacter(gender);
    this.showToast(
      gender === 'female' ? 'Qiz bola personaji tanlandi' : 'O‘g‘il bola personaji tanlandi',
      'teal',
    );
    this.emitHud();
  }

  public async exportCharacterGlb(gender?: CharacterGender): Promise<boolean> {
    if (gender && gender !== this.characterGender) {
      const temp = buildRiggedCharacter(gender);
      const ok = await temp.exportGlb(`character_${gender}.glb`);
      temp.dispose();
      this.showToast(ok ? `character_${gender}.glb yuklab olindi!` : 'GLB eksportida xatolik', ok ? 'gold' : 'warn');
      return ok;
    }
    const ok = await this.riggedChar.exportGlb(`character_${this.characterGender}.glb`);
    this.showToast(
      ok ? `character_${this.characterGender}.glb yuklab olindi!` : 'GLB eksportida xatolik',
      ok ? 'gold' : 'warn',
    );
    return ok;
  }

  public async exportHouseGlb(): Promise<boolean> {
    const ok = await exportObjectToGlb(this.houseInterior.scene, 'uy_interyer.glb');
    this.showToast(ok ? 'uy_interyer.glb yuklab olindi!' : 'GLB eksportida xatolik', ok ? 'gold' : 'warn');
    return ok;
  }

  public async checkoutCartWithServer(
    items: ShopItemId[],
    paymentMethod: 'cash' | 'card',
    cardNumber: string,
  ): Promise<{ ok: boolean; reason?: string; total?: number; purchasedIds?: ShopItemId[]; offline?: boolean }> {
    if (!this.mpClient?.isConnected()) {
      return { ok: false, offline: true, reason: 'offline' };
    }
    const res = await this.mpClient.checkoutCart(items, paymentMethod, cardNumber);
    if (res.reason === 'offline' || res.reason === 'timeout') {
      return { ok: false, offline: true, reason: res.reason };
    }
    if (res.ok && res.profile) {
      this.callbacks.onMultiplayerProfile?.(res.profile);
      this.cartCount = 0;
      this.triggerConfetti();
      this.emitHud();
    }
    return {
      ok: res.ok,
      reason: res.reason,
      total: res.total,
      purchasedIds: res.purchasedIds,
    };
  }

  public async issueCardWithServer(
    fullName: string,
    pin: string,
  ): Promise<{ ok: boolean; reason?: string; cardNumber?: string; offline?: boolean }> {
    if (!this.mpClient?.isConnected()) {
      return { ok: false, offline: true, reason: 'offline' };
    }
    const res = await this.mpClient.issueCard(fullName, pin);
    if (res.reason === 'offline' || res.reason === 'timeout') {
      return { ok: false, offline: true, reason: res.reason };
    }
    if (res.ok && res.profile) {
      this.callbacks.onMultiplayerProfile?.(res.profile);
      this.triggerConfetti();
      this.emitHud();
    }
    return { ok: res.ok, reason: res.reason, cardNumber: res.profile?.cardNumber };
  }

  public togglePointerLock(): void {
    const el = this.renderer.domElement;
    if (document.pointerLockElement === el) {
      document.exitPointerLock?.();
    } else if (this.playerMode !== 'driving' && typeof el.requestPointerLock === 'function') {
      try {
        el.requestPointerLock();
      } catch {
        // pointer lock may be blocked in sandboxed frames
      }
    }
  }

  private initMultiplayer(): void {
    this.mpClient = new MultiplayerClient({
      onInit: ({ players, count }) => {
        this.onlineCount = Math.max(1, count);
        this.callbacks.onOnlineCountChange?.(this.onlineCount);
        // Do NOT overwrite local saved money/bank on socket join/reconnect!
        for (const p of players) {
          if (p.playerId !== this.mpClient.getPlayerId()) {
            this.upsertRemotePlayer(p);
          }
        }
        this.emitHud();
      },
      onCount: (count) => {
        this.onlineCount = Math.max(1, count);
        this.callbacks.onOnlineCountChange?.(this.onlineCount);
        this.emitHud();
      },
      onPlayerMoved: (player) => {
        this.upsertRemotePlayer(player);
      },
      onPlayerLeft: (playerId) => {
        this.removeRemotePlayer(playerId);
      },
      onDoorEvent: (event) => {
        if (event.playerId !== this.mpClient.getPlayerId()) {
          this.audio.playDoorSwing(event.open);
        }
      },
      onCartEvent: (event) => {
        const entry = this.remotePlayers.get(event.playerId);
        if (entry) {
          entry.data.cartCount = event.cartCount;
          this.refreshRemoteLabel(entry);
        }
      },
      onProfileUpdate: (profile) => {
        this.callbacks.onMultiplayerProfile?.(profile);
      },
      onChatMessage: (msg) => {
        this.callbacks.onChatMessage?.(msg);
      },
      onLeaderboard: (entries) => {
        this.callbacks.onLeaderboard?.(entries);
      },
      onFriendState: (payload) => {
        this.callbacks.onFriendState?.(payload);
      },
      onDirectMessage: (dm) => {
        this.callbacks.onDirectMessage?.(dm);
      },
      onVoiceSignal: (sig) => {
        this.callbacks.onVoiceSignal?.(sig);
      },
      onFootballSync: (net: FootballNetState) => {
        this.footballState = {
          ...this.footballState,
          x: net.x,
          y: net.y,
          z: net.z,
          vx: net.vx,
          vy: net.vy,
          vz: net.vz,
          scoreBlue: net.scoreBlue,
          scoreRed: net.scoreRed,
          lastScorer: net.lastScorer,
        };
      },
    });
    const curSave = this.callbacks.getSave();
    this.mpClient.connect({
      mode: this.playerMode,
      outfit: curSave.activeOutfit ?? 'classic_dark',
      carId: this.currentCarId,
      x: this.px,
      z: this.pz,
      money: curSave.money,
      bankBalance: curSave.bankBalance ?? 0,
    });
  }

  public sendChatMessage(text: string): void {
    this.mpClient?.sendChat(text);
  }

  public syncMultiplayerStats(wealth: number, xp: number): void {
    const save = this.callbacks.getSave();
    this.mpClient?.syncStats(wealth, xp, computeStyleScore(save), save.clan ?? null);
  }

  private makeRemoteLabelTexture(text: string): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 64;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.beginPath();
      ctx.roundRect(6, 8, 244, 48, 16);
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text.slice(0, 22), 128, 32);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  private refreshRemoteLabel(entry: {
    data: MultiplayerPlayerView;
    labelSprite: THREE.Sprite;
    labelText: string;
  }): void {
    const nextText = entry.data.cartCount > 0 ? `${entry.data.username} (${entry.data.cartCount})` : entry.data.username;
    if (nextText === entry.labelText) return;
    entry.labelText = nextText;
    const oldMap = entry.labelSprite.material.map;
    entry.labelSprite.material.map = this.makeRemoteLabelTexture(nextText);
    entry.labelSprite.material.needsUpdate = true;
    oldMap?.dispose();
  }

  private getSceneForPlayerMode(mode: PlayerMode): THREE.Scene {
    switch (mode) {
      case 'in_shop':
        return this.shopInterior.scene;
      case 'in_house':
        return this.houseInterior.scene;
      case 'in_bank':
        return this.bankInterior.scene;
      case 'in_cafe':
        return this.cafeInterior.scene;
      case 'in_clothing':
        return this.clothingInterior.scene;
      case 'in_pharmacy':
        return this.pharmacyInterior.scene;
      default:
        return this.scene;
    }
  }

  private upsertRemotePlayer(data: MultiplayerPlayerView): void {
    let entry = this.remotePlayers.get(data.playerId);
    const outfitSpec = OUTFITS.find((o) => o.id === data.outfit) ?? OUTFITS[0];
    if (!entry) {
      const group = new THREE.Group();
      const jacketMat = new THREE.MeshStandardMaterial({ color: outfitSpec.jacketHex, roughness: 0.65 });
      const pantsMat = new THREE.MeshStandardMaterial({ color: outfitSpec.pantsHex, roughness: 0.85 });
      const skinMat = new THREE.MeshStandardMaterial({ color: 0xdfb18a, roughness: 0.62 });
      const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, 0.18), pantsMat);
      leftLeg.position.set(-0.12, 0.36, 0);
      const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, 0.18), pantsMat);
      rightLeg.position.set(0.12, 0.36, 0);
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.64, 0.26), jacketMat);
      torso.position.y = 1.04;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), skinMat);
      head.position.y = 1.56;
      const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.52, 0.14), jacketMat);
      leftArm.position.set(-0.32, 1.06, 0);
      const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.52, 0.14), jacketMat);
      rightArm.position.set(0.32, 1.06, 0);
      const labelText = data.cartCount > 0 ? `${data.username} (${data.cartCount})` : data.username;
      const spriteMat = new THREE.SpriteMaterial({
        map: this.makeRemoteLabelTexture(labelText),
        transparent: true,
        depthTest: false,
      });
      const labelSprite = new THREE.Sprite(spriteMat);
      labelSprite.position.set(0, 2.25, 0);
      labelSprite.scale.set(2.2, 0.55, 1);
      group.add(leftLeg, rightLeg, torso, head, leftArm, rightArm, labelSprite);
      group.position.set(data.x, 0, data.z);
      entry = {
        data,
        group,
        leftLeg,
        rightLeg,
        leftArm,
        rightArm,
        jacketMat,
        labelSprite,
        labelText,
        walkPhase: 0,
        targetX: data.x,
        targetZ: data.z,
        targetYaw: data.yaw,
      };
      this.remotePlayers.set(data.playerId, entry);
      this.getSceneForPlayerMode(data.mode).add(group);
    } else {
      entry.data = data;
      entry.targetX = data.x;
      entry.targetZ = data.z;
      entry.targetYaw = data.yaw;
      entry.jacketMat.color.setHex(outfitSpec.jacketHex);
      this.refreshRemoteLabel(entry);
      const desiredScene = this.getSceneForPlayerMode(data.mode);
      if (entry.group.parent !== desiredScene) {
        desiredScene.add(entry.group);
      }
    }
  }

  private removeRemotePlayer(playerId: string): void {
    const entry = this.remotePlayers.get(playerId);
    if (!entry) return;
    entry.group.parent?.remove(entry.group);
    entry.labelSprite.material.map?.dispose();
    entry.labelSprite.material.dispose();
    disposeGroupMeshes(entry.group);
    this.remotePlayers.delete(playerId);
  }

  private updateRemotePlayers(dt: number): void {
    const localScene = this.getCurrentInteriorHandle()?.scene ?? this.scene;
    for (const entry of this.remotePlayers.values()) {
      entry.group.visible = entry.group.parent === localScene;
      const dx = entry.targetX - entry.group.position.x;
      const dz = entry.targetZ - entry.group.position.z;
      const moving = Math.hypot(dx, dz) > 0.06;
      const lam = Math.min(1, dt * 10);
      entry.group.position.x += dx * lam;
      entry.group.position.z += dz * lam;
      entry.group.rotation.y += Math.atan2(Math.sin(entry.targetYaw - entry.group.rotation.y), Math.cos(entry.targetYaw - entry.group.rotation.y)) * lam;
      if (moving) {
        entry.walkPhase += dt * 10;
        const sw = Math.sin(entry.walkPhase) * 0.45;
        entry.leftLeg.rotation.x = sw;
        entry.rightLeg.rotation.x = -sw;
        entry.leftArm.rotation.x = -sw * 0.75;
        entry.rightArm.rotation.x = sw * 0.75;
      } else {
        entry.leftLeg.rotation.x *= 0.8;
        entry.rightLeg.rotation.x *= 0.8;
        entry.leftArm.rotation.x *= 0.8;
        entry.rightArm.rotation.x *= 0.8;
      }
    }
  }

  public enterShop(shopId: string): void {
    this.audio.unlock();
    this.audio.playDoorSwing(true);
    this.audio.playDoorCreak();
    const shop = SHOP_LOCATIONS.find((s) => s.id === shopId) ?? SHOP_LOCATIONS[0];
    this.activeShopId = shop.id;
    this.activeHouseId = null;
    this.playerMode = 'in_shop';
    this.mirrorOrbit = false;
    this.interiorCamIntro = 1.0;
    this.returnOutdoorPos = { x: shop.x, z: shop.z + 6.5 };
    this.shopInterior.setShopBrand(shop.id);
    this.footX = this.shopInterior.spawn.x;
    this.footZ = this.shopInterior.spawn.z;
    this.footYaw = this.shopInterior.spawn.yaw;
    this.shopInterior.scene.add(this.playerAvatar.group);
    this.playerAvatar.group.position.set(this.footX, 0, this.footZ);
    this.playerAvatar.group.rotation.y = this.footYaw;
    this.playerAvatar.group.visible = true;
    this.camPos.set(0, 8.2, 16.5);
    this.camTarget.set(0, 1.2, -1.5);
    this.audio.updateEngine(0, false, false);
    this.showToast(`${shop.name} ichiga kirdingiz · [E] kassa / chiqish`, 'teal');
    this.emitHud();
  }

  public enterHouse(houseId: HouseId): void {
    this.audio.unlock();
    this.audio.playDoorSwing(true);
    this.audio.playDoorCreak();
    const h = HOUSES.find((item) => item.id === houseId);
    this.activeHouseId = houseId;
    this.houseInterior.setHouseTheme(houseId);
    this.activeShopId = null;
    this.playerMode = 'in_house';
    this.mirrorOrbit = false;
    this.interiorCamIntro = 1.0;
    this.returnOutdoorPos = h ? { x: h.x, z: h.z + 8.0 } : { x: this.px, z: this.pz };
    this.footX = this.houseInterior.spawn.x;
    this.footZ = this.houseInterior.spawn.z;
    this.footYaw = this.houseInterior.spawn.yaw;
    this.houseInterior.scene.add(this.playerAvatar.group);
    this.playerAvatar.group.position.set(this.footX, 0, this.footZ);
    this.playerAvatar.group.rotation.y = this.footYaw;
    this.playerAvatar.group.visible = true;
    this.camPos.set(0, 8.6, 15.8);
    this.camTarget.set(0, 1.0, -1.0);
    this.audio.updateEngine(0, false, false);
    this.showToast(`${h ? h.name : 'Uy'} ichiga kirdingiz`, 'gold');
    this.emitHud();
  }

  public exitInterior(): void {
    if (!this.isInAnyInterior()) return;
    this.audio.playDoorSwing(false);
    this.audio.playDoorCreak();
    this.playerMode = 'on_foot';
    this.activeShopId = null;
    this.activeHouseId = null;
    this.mirrorOrbit = false;
    this.bankAlert = false;
    this.footX = this.returnOutdoorPos.x;
    this.footZ = this.returnOutdoorPos.z;
    this.footYaw = 0;
    this.scene.add(this.playerAvatar.group);
    this.playerAvatar.group.position.set(this.footX, 0, this.footZ);
    this.playerAvatar.group.rotation.y = this.footYaw;
    this.playerAvatar.group.visible = true;
    this.showToast('Tashqariga chiqdingiz!', 'teal');
    this.emitHud();
  }

  public toggleInteriorTv(): void {
    this.interiorState = { ...this.interiorState, tvOn: !this.interiorState.tvOn };
    this.audio.playSwitchClick();
    this.emitHud();
  }

  public toggleInteriorLights(): void {
    this.interiorState = { ...this.interiorState, lightsOn: !this.interiorState.lightsOn };
    this.audio.playSwitchClick();
    this.emitHud();
  }

  public toggleInteriorFridge(): void {
    this.interiorState = { ...this.interiorState, fridgeOpen: !this.interiorState.fridgeOpen };
    this.audio.playDoorSwing(this.interiorState.fridgeOpen);
    this.audio.playDoorCreak();
    this.emitHud();
  }

  public toggleInteriorWardrobe(): void {
    this.interiorState = { ...this.interiorState, wardrobeOpen: !this.interiorState.wardrobeOpen };
    this.audio.playDoorSwing(this.interiorState.wardrobeOpen);
    this.audio.playDoorCreak();
    this.emitHud();
  }

  public restAtHouseBed(): void {
    this.startSleepSequence();
  }

  public startSleepSequence(): void {
    if (this.isSleeping) return;
    this.isSleeping = true;
    this.sleepTimer = 0;
    this.sleepLastStep = -1;
    this.audio.playFuelChime();
    this.showToast('Shirin uyqu... Tong otmoqda', 'gold');
    this.emitHud();
  }

  public startBusRide(stopId: BusStopId): { ok: boolean; reason?: string } {
    const save = this.callbacks.getSave();
    const res = buyBusTicket(save, stopId);
    if (!res.ok || !res.stop) {
      this.showToast(res.reason ?? 'Avtobus bekatini tanlab bo‘lmadi', 'warn');
      return { ok: false, reason: res.reason };
    }
    this.callbacks.onSaveUpdate(() => res.save);
    this.busRideActive = true;
    this.busRideTimer = 0;
    this.busRideTargetId = stopId;
    this.busRideLabel = res.stop.name;
    this.lifeSimProps.startBusDeparture(this.px + 2.2, this.pz, this.heading);
    this.audio.playDoorSwing(true);
    this.phase = 'playing';
    this.emitHud();
    return { ok: true };
  }

  public triggerHeartBurst(): void {
    this.heartBurstId += 1;
    this.audio.playFuelChime();
    this.emitHud();
  }

  public triggerWeddingBurst(): void {
    this.weddingBurstId += 1;
    this.confettiId += 1;
    this.audio.playFuelChime();
    this.emitHud();
  }

  public triggerBookGlow(): void {
    this.bookGlowId += 1;
    this.audio.playSwitchClick();
    this.emitHud();
  }

  public triggerDiplomaBurst(): void {
    this.diplomaBurstId += 1;
    this.confettiId += 1;
    this.audio.playFuelChime();
    this.emitHud();
  }

  public setFuel(nextFuel: number): void {
    this.fuel = Math.max(0, Math.min(100, nextFuel));
    this.fuelWasEmpty = this.fuel <= 0;
    this.callbacks.onSaveUpdate((prev) => ({ ...prev, fuel: this.fuel }));
    this.audio.playFuelChime();
    this.emitHud();
  }

  /** Requests roadside assistance (fuel delivery truck or tow truck). */
  public requestRoadside(type: RoadsideServiceType): { ok: boolean; reason?: string } {
    if (this.roadside.stage !== 'idle') {
      return { ok: false, reason: 'Yordam allaqachon yo‘lda!' };
    }
    const station = this.getNearestGasStation();
    this.roadsideTargetStation = station
      ? { id: station.id, name: station.name, x: station.x, z: station.z }
      : { id: 'default', name: 'UNG Petro', x: 0, z: 0 };
    this.roadside = createDispatchedRoadsideSnapshot(type, this.fuel, this.roadsideTargetStation.name);
    this.roadsideStartFuel = this.fuel;
    this.roadsideWorkTimer = 0;
    this.roadsideGlugTimer = 0;
    this.roadsideFloatTimer = 0;
    this.roadsideDepartTimer = 0;
    this.audio.playSwitchClick();
    this.showToast(
      type === 'fuel'
        ? 'Benzovoz yo‘lga chiqdi! Kuting...'
        : 'Evakuator yo‘lga chiqdi! Kuting...',
      'gold',
    );
    this.emitHud();
    return { ok: true };
  }

  /** Cancels a pending roadside dispatch before the truck starts working. */
  public cancelRoadside(): void {
    if (this.roadside.stage === 'dispatched' || this.roadside.stage === 'arriving') {
      this.roadside = createIdleRoadsideSnapshot();
      this.roadsideRig.hide();
      this.roadsideWaypoints = [];
      this.roadsideWpIdx = 0;
      this.showToast('Yordam chaqiruvi bekor qilindi.', 'teal');
      this.emitHud();
    }
  }

  /** Processes cash or card payment once roadside assistance finishes. */
  public payRoadside(method: RoadsidePaymentMethod): { ok: boolean; reason?: string; paidAmount: number } {
    if (this.roadside.stage !== 'awaiting_payment') {
      return { ok: false, reason: 'To‘lov kutilmayapti.', paidAmount: 0 };
    }
    const res = payRoadsideService(this.callbacks.getSave(), this.roadside.cost, method);
    if (!res.ok) {
      this.showToast(res.reason ?? 'Mablag‘ yetarli emas!', 'warn');
      return { ok: false, reason: res.reason, paidAmount: 0 };
    }
    this.callbacks.onSaveUpdate(() => ({ ...res.save, fuel: this.fuel }));
    this.audio.playFuelChime();
    this.pushFloatingText(`-${formatSom(res.paidAmount)}`, 'warn');
    this.showToast(
      method === 'card'
        ? `Karta orqali to‘landi: ${formatSom(res.paidAmount)}`
        : `Naqd to‘landi: ${formatSom(res.paidAmount)}`,
      'gold',
    );
    this.roadside = { ...this.roadside, stage: 'departing' };
    this.roadsideDepartTimer = 7.0;
    this.emitHud();
    return { ok: true, paidAmount: res.paidAmount };
  }

  private spawnRoadsideTruckOnRoad(): void {
    const type = this.roadside.serviceType ?? 'fuel';
    // Choose a spawn point ~100m away along a nearby road direction
    const angle = this.heading + Math.PI * 0.85;
    const dist = 98;
    const sx = this.px + Math.sin(angle) * dist;
    const sz = this.pz + Math.cos(angle) * dist;

    // Target slightly beside or ahead of the player car
    const sideOffset = type === 'fuel' ? 3.55 : 0;
    const fwdOffset = type === 'fuel' ? 0.5 : 5.8;
    const tx = this.px + Math.cos(this.heading) * sideOffset + Math.sin(this.heading) * fwdOffset;
    const tz = this.pz - Math.sin(this.heading) * sideOffset + Math.cos(this.heading) * fwdOffset;

    const rawRoute = computeRoadRoute(sx, sz, tx, tz);
    this.roadsideWaypoints = rawRoute.length >= 2 ? rawRoute : [{ x: sx, z: sz }, { x: tx, z: tz }];
    this.roadsideWpIdx = 0;
    this.roadsideTruckX = sx;
    this.roadsideTruckZ = sz;
    this.roadsideTruckHeading = Math.atan2(tx - sx, tz - sz);
    this.roadsideRig.show(type);
    this.roadsideRig.root.position.set(this.roadsideTruckX, 0, this.roadsideTruckZ);
    this.roadsideRig.root.rotation.y = this.roadsideTruckHeading;
  }

  private updateRoadside(dt: number): void {
    // Update black engine smoke over the car hood whenever fuel is empty
    const hoodX = this.px + Math.sin(this.heading) * 1.65;
    const hoodZ = this.pz + Math.cos(this.heading) * 1.65;
    const showSmoke =
      this.fuel <= 0 &&
      !this.isInAnyInterior() &&
      this.roadside.stage !== 'towing';
    this.engineSmoke.update(dt, showSmoke, hoodX, 1.08, hoodZ);

    const st = this.roadside;
    if (st.stage === 'idle') return;

    const spec = ROADSIDE_SERVICES[st.serviceType ?? 'fuel'];

    if (st.stage === 'dispatched') {
      const nextEta = Math.max(0, st.etaSeconds - dt);
      this.roadside = { ...st, etaSeconds: nextEta };
      // Spawn truck and begin visible road approach when 10 seconds remain (or immediately for short timers)
      if (nextEta <= 10.5) {
        this.spawnRoadsideTruckOnRoad();
        this.roadside = { ...this.roadside, stage: 'arriving' };
      }
      return;
    }

    if (st.stage === 'arriving') {
      const step = stepAlongWaypoints(
        this.roadsideTruckX,
        this.roadsideTruckZ,
        this.roadsideTruckHeading,
        this.roadsideWaypoints,
        this.roadsideWpIdx,
        Math.max(spec.truckSpeed, 14.5),
        dt,
        2.4,
      );
      this.roadsideTruckX = step.x;
      this.roadsideTruckZ = step.z;
      this.roadsideTruckHeading = step.heading;
      this.roadsideWpIdx = step.waypointIndex;

      this.roadsideRig.root.position.set(step.x, 0, step.z);
      this.roadsideRig.root.rotation.y = step.heading;
      this.roadsideRig.update(dt, this.elapsed, spec.truckSpeed, true);

      const nextEta = Math.max(0, st.etaSeconds - dt);
      this.roadside = {
        ...st,
        etaSeconds: nextEta,
        distanceMeters: Math.round(step.remainingDistance),
      };

      if (step.arrived) {
        this.audio.playHorn();
        this.speed = 0;
        this.roadsideWorkTimer = 0;
        this.roadsideGlugTimer = 0;
        this.roadsideFloatTimer = 0;
        // Align neatly with player car for hose / ramp animation
        if (st.serviceType === 'fuel') {
          this.roadsideTruckHeading = this.heading;
          this.roadsideTruckX = this.px + Math.cos(this.heading) * 3.45;
          this.roadsideTruckZ = this.pz - Math.sin(this.heading) * 3.45;
          this.roadsideRig.root.position.set(this.roadsideTruckX, 0, this.roadsideTruckZ);
          this.roadsideRig.root.rotation.y = this.roadsideTruckHeading;
          this.roadsideRig.playClip('fuelConnect');
          this.showToast('Benzovoz yetib keldi! Benzin quyilmoqda...', 'teal');
        } else {
          this.roadsideTruckHeading = this.heading;
          this.roadsideTruckX = this.px + Math.sin(this.heading) * 5.9;
          this.roadsideTruckZ = this.pz + Math.cos(this.heading) * 5.9;
          this.roadsideRig.root.position.set(this.roadsideTruckX, 0, this.roadsideTruckZ);
          this.roadsideRig.root.rotation.y = this.roadsideTruckHeading;
          this.roadsideCarStartPos.set(this.px, 0, this.pz);
          this.roadsideRig.playClip('towLoad');
          this.showToast('Evakuator yetib keldi! Mashina yuklanmoqda...', 'teal');
        }
        this.roadside = { ...this.roadside, stage: 'working', etaSeconds: 0, distanceMeters: 0 };
      }
      return;
    }

    if (st.stage === 'working') {
      this.roadsideWorkTimer += dt;
      this.roadsideRig.update(dt, this.elapsed, 0, true);

      if (st.serviceType === 'fuel') {
        const total = spec.workDuration;
        if (this.roadsideWorkTimer > 1.35 && this.roadsideWorkTimer < total - 1.15) {
          this.roadsideRig.playClip('fuelPump');
          const fillRatio = Math.min(1, (this.roadsideWorkTimer - 1.35) / (total - 2.5));
          this.fuel = Math.min(100, this.roadsideStartFuel + (100 - this.roadsideStartFuel) * fillRatio);
          this.roadside = { ...this.roadside, refuelProgress: fillRatio };

          this.roadsideGlugTimer += dt;
          if (this.roadsideGlugTimer >= 0.42) {
            this.roadsideGlugTimer = 0;
            this.audio.playFuelGlug(Math.random() - 0.5);
          }
          this.roadsideFloatTimer += dt;
          if (this.roadsideFloatTimer >= 1.15) {
            this.roadsideFloatTimer = 0;
            this.pushFloatingText('+Fuel', 'score');
          }
        } else if (this.roadsideWorkTimer >= total - 1.15) {
          this.fuel = 100;
          this.fuelWasEmpty = false;
          this.roadsideRig.playClip('fuelDisconnect');
          this.roadside = { ...this.roadside, refuelProgress: 1 };
        }

        if (this.roadsideWorkTimer >= total) {
          this.callbacks.onSaveUpdate((prev) => ({ ...prev, fuel: 100 }));
          this.roadside = { ...this.roadside, stage: 'awaiting_payment', refuelProgress: 1 };
          this.showToast('Benzin to‘ldi! Telefon orqali to‘lovni amalga oshiring.', 'gold');
          this.emitHud();
          this.callbacks.onServiceOpen?.('roadside');
        }
      } else {
        // Tow truck lifting player car onto hydraulic flatbed ramp
        const t = Math.min(1, this.roadsideWorkTimer / 2.8);
        const eased = t < 0.25 ? 0 : Math.min(1, (t - 0.25) / 0.55);
        const deckPos = this.roadsideRig.getTowDeckWorldPosition(this.roadsideTowDeckVec);
        const cx = THREE.MathUtils.lerp(this.roadsideCarStartPos.x, deckPos.x, eased);
        const cz = THREE.MathUtils.lerp(this.roadsideCarStartPos.z, deckPos.z, eased);
        const cy = THREE.MathUtils.lerp(0, deckPos.y, Math.pow(eased, 0.85));
        const rampPitch = eased > 0 && eased < 0.9 ? -0.18 * Math.sin(eased * Math.PI) : 0;
        this.playerRig.root.position.set(cx, cy, cz);
        this.playerRig.root.rotation.set(rampPitch, this.roadsideTruckHeading, 0);

        if (this.roadsideWorkTimer >= 2.95) {
          const station = this.roadsideTargetStation;
          const towRoute = computeRoadRoute(
            this.roadsideTruckX,
            this.roadsideTruckZ,
            station.x + 8,
            station.z + 8,
          );
          this.roadsideWaypoints =
            towRoute.length >= 2 ? towRoute : [{ x: this.roadsideTruckX, z: this.roadsideTruckZ }, { x: station.x + 8, z: station.z + 8 }];
          this.roadsideWpIdx = 0;
          this.roadside = { ...this.roadside, stage: 'towing' };
          this.showToast(`Evakuator ${station.name} tomon bormoqda...`, 'gold');
        }
      }
      return;
    }

    if (st.stage === 'towing') {
      const step = stepAlongWaypoints(
        this.roadsideTruckX,
        this.roadsideTruckZ,
        this.roadsideTruckHeading,
        this.roadsideWaypoints,
        this.roadsideWpIdx,
        spec.truckSpeed,
        dt,
        2.5,
      );
      this.roadsideTruckX = step.x;
      this.roadsideTruckZ = step.z;
      this.roadsideTruckHeading = step.heading;
      this.roadsideWpIdx = step.waypointIndex;

      this.roadsideRig.root.position.set(step.x, 0, step.z);
      this.roadsideRig.root.rotation.y = step.heading;
      this.roadsideRig.update(dt, this.elapsed, spec.truckSpeed, true);

      // Carry player car on top of flatbed deck
      const deckPos = this.roadsideRig.getTowDeckWorldPosition(this.roadsideTowDeckVec);
      this.px = deckPos.x;
      this.pz = deckPos.z;
      this.heading = this.roadsideTruckHeading;
      this.playerRig.root.position.copy(deckPos);
      this.playerRig.root.rotation.set(0, this.roadsideTruckHeading, 0);
      this.roadside = { ...this.roadside, distanceMeters: Math.round(step.remainingDistance) };

      if (step.arrived) {
        this.audio.playHorn();
        this.roadsideWorkTimer = 0;
        this.roadsideCarStartPos.copy(deckPos);
        this.roadsideUnloadPos.set(
          this.roadsideTruckX - Math.sin(this.roadsideTruckHeading) * 6.0,
          0,
          this.roadsideTruckZ - Math.cos(this.roadsideTruckHeading) * 6.0,
        );
        this.roadsideRig.playClip('towUnload');
        this.roadside = { ...this.roadside, stage: 'unloading', distanceMeters: 0 };
        this.showToast('Shoxobchaga yetib keldik! Mashina tushirilmoqda...', 'teal');
      }
      return;
    }

    if (st.stage === 'unloading') {
      this.roadsideWorkTimer += dt;
      this.roadsideRig.update(dt, this.elapsed, 0, true);
      const t = Math.min(1, this.roadsideWorkTimer / 2.2);
      const eased = t < 0.25 ? 0 : Math.min(1, (t - 0.25) / 0.55);
      const cx = THREE.MathUtils.lerp(this.roadsideCarStartPos.x, this.roadsideUnloadPos.x, eased);
      const cz = THREE.MathUtils.lerp(this.roadsideCarStartPos.z, this.roadsideUnloadPos.z, eased);
      const cy = THREE.MathUtils.lerp(this.roadsideCarStartPos.y, 0, Math.pow(eased, 1.1));
      const rampPitch = eased > 0 && eased < 0.9 ? -0.16 * Math.sin(eased * Math.PI) : 0;
      this.playerRig.root.position.set(cx, cy, cz);
      this.playerRig.root.rotation.set(rampPitch, this.roadsideTruckHeading, 0);

      if (this.roadsideWorkTimer >= 2.3) {
        this.px = this.roadsideUnloadPos.x;
        this.pz = this.roadsideUnloadPos.z;
        this.heading = this.roadsideTruckHeading;
        this.playerRig.root.position.set(this.px, 0, this.pz);
        this.playerRig.root.rotation.set(0, this.heading, 0);
        // Grant 20% emergency fuel after towing so player can roll right up to the pump
        if (this.fuel < 20) {
          this.fuel = 20;
          this.fuelWasEmpty = false;
          this.callbacks.onSaveUpdate((prev) => ({ ...prev, fuel: this.fuel }));
        }
        this.roadside = { ...this.roadside, stage: 'awaiting_payment' };
        this.showToast('Mashina tushirildi! Xizmat uchun to‘lov qiling.', 'gold');
        this.emitHud();
        this.callbacks.onServiceOpen?.('roadside');
      }
      return;
    }

    if (st.stage === 'awaiting_payment') {
      this.roadsideRig.update(dt, this.elapsed, 0, true);
      return;
    }

    if (st.stage === 'departing') {
      this.roadsideDepartTimer -= dt;
      const spd = 14;
      this.roadsideTruckX += Math.sin(this.roadsideTruckHeading) * spd * dt;
      this.roadsideTruckZ += Math.cos(this.roadsideTruckHeading) * spd * dt;
      this.roadsideRig.root.position.set(this.roadsideTruckX, 0, this.roadsideTruckZ);
      this.roadsideRig.update(dt, this.elapsed, spd, false);
      if (this.roadsideDepartTimer <= 0) {
        this.roadsideRig.hide();
        this.roadside = createIdleRoadsideSnapshot();
        this.emitHud();
      }
    }
  }

  public getNearestGasStation(): { id: string; name: string; x: number; z: number; pricePerLiter: number; dist: number } | null {
    const ax = this.playerMode === 'on_foot' ? this.footX : this.px;
    const az = this.playerMode === 'on_foot' ? this.footZ : this.pz;
    let best: { id: string; name: string; x: number; z: number; pricePerLiter: number; dist: number } | null = null;
    for (const gs of GAS_STATIONS) {
      const dist = Math.hypot(ax - gs.x, az - gs.z);
      if (!best || dist < best.dist) best = { ...gs, dist };
    }
    return best;
  }

  public getNearestShop(): { id: string; name: string; x: number; z: number; dist: number } | null {
    const ax = this.playerMode === 'on_foot' ? this.footX : this.px;
    const az = this.playerMode === 'on_foot' ? this.footZ : this.pz;
    let best: { id: string; name: string; x: number; z: number; dist: number } | null = null;
    for (const s of SHOP_LOCATIONS) {
      const dist = Math.hypot(ax - s.x, az - s.z);
      if (!best || dist < best.dist) best = { ...s, dist };
    }
    return best;
  }

  private buildPlayerAvatar() {
    const g = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6b89c, roughness: 0.65, transparent: true, opacity: 1 });
    const jacketMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.72, transparent: true, opacity: 1 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.68, transparent: true, opacity: 1 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.85, transparent: true, opacity: 1 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.9, transparent: true, opacity: 1 });
    const tattooMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x451a03, emissiveIntensity: 0.25, roughness: 0.4 });

    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.13, 0.76, 0);
    const lMesh = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.76, 0.2), pantsMat);
    lMesh.position.y = -0.38;
    leftLeg.add(lMesh);
    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.13, 0.76, 0);
    const rMesh = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.76, 0.2), pantsMat);
    rMesh.position.y = -0.38;
    rightLeg.add(rMesh);

    const torso = new THREE.Group();
    const torsoMesh = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.68, 0.28), jacketMat);
    torsoMesh.position.y = 1.09;
    torsoMesh.castShadow = true;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.56, 0.04), shirtMat);
    stripe.position.set(0, 1.08, 0.135);
    torso.add(torsoMesh, stripe);

    const leftArm = new THREE.Group();
    leftArm.position.set(-0.32, 1.36, 0);
    const laMesh = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.58, 0.15), jacketMat);
    laMesh.position.y = -0.28;
    leftArm.add(laMesh);
    const rightArm = new THREE.Group();
    rightArm.position.set(0.32, 1.36, 0);
    const raMesh = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.58, 0.15), jacketMat);
    raMesh.position.y = -0.28;
    const tattooBand = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.14, 0.17), tattooMat);
    tattooBand.position.y = -0.32;
    tattooBand.visible = false;
    rightArm.add(raMesh, tattooBand);

    const head = new THREE.Group();
    head.position.y = 1.64;
    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 12), skinMat);

    // Interchangeable hair & doppi meshes for real-time 3D customization
    const shortHair = new THREE.Mesh(new THREE.SphereGeometry(0.205, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
    shortHair.position.y = 0.02;

    const fadeHair = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.1, 12), hairMat);
    fadeHair.position.y = 0.14;
    fadeHair.visible = false;

    const curlyHair = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), hairMat);
      puff.position.set(Math.cos(a) * 0.13, 0.14, Math.sin(a) * 0.13);
      curlyHair.add(puff);
    }
    const topPuff = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), hairMat);
    topPuff.position.y = 0.19;
    curlyHair.add(topPuff);
    curlyHair.visible = false;

    const doppiMesh = new THREE.Group();
    const doppiBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.21, 0.13, 4),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65 }),
    );
    doppiBase.position.y = 0.16;
    doppiBase.rotation.y = Math.PI / 4;
    const doppiRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.015, 6, 16),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0x475569, emissiveIntensity: 0.3, roughness: 0.4 }),
    );
    doppiRim.rotation.x = Math.PI / 2;
    doppiRim.position.y = 0.11;
    doppiMesh.add(doppiBase, doppiRim);
    doppiMesh.visible = false;

    head.add(headMesh, shortHair, fadeHair, curlyHair, doppiMesh);

    g.add(leftLeg, rightLeg, torso, leftArm, rightArm, head);
    return {
      group: g,
      leftLeg,
      rightLeg,
      leftArm,
      rightArm,
      torso,
      head,
      skinMat,
      hairMat,
      jacketMat,
      shirtMat,
      pantsMat,
      tattooMat,
      tattooBand,
      shortHair,
      curlyHair,
      fadeHair,
      doppiMesh,
    };
  }

  private getActiveInteriorAnchor(): InteriorAnchor | null {
    const handle = this.getCurrentInteriorHandle();
    if (!handle) return null;
    let best: InteriorAnchor | null = null;
    let bestDist = Infinity;
    for (const a of handle.anchors) {
      const d = Math.hypot(this.footX - a.x, this.footZ - a.z);
      if (d <= a.radius && d < bestDist) {
        best = a;
        bestDist = d;
      }
    }
    return best;
  }

  public setWeather(next: WeatherMode): void {
    this.weather = next;
    this.lightningFlash = 0;
    this.lastLightningFlashApplied = 0;
    this.applyAtmosphere();
    this.enhancedWeather.update(
      0.016,
      this.elapsed,
      this.weather,
      this.playerMode === 'on_foot' ? this.footX : this.px,
      this.playerMode === 'on_foot' ? this.footZ : this.pz,
      this.isInAnyInterior(),
    );
    this.emitHud();
  }

  public cycleWeather(): void {
    const next = cycleWeatherMode(this.weather);
    this.setWeather(next);
    const labels: Record<WeatherMode, string> = {
      clear: 'Ob-havo: Quyoshli ochiq havo',
      rain: 'Ob-havo: Kuchli yomg‘ir — yo‘llar ho‘l va sirpanchiq!',
      snow: 'Ob-havo: Qalin qor yog‘moqda — ehtiyot bo‘ling!',
    };
    this.showToast(labels[this.weather], this.weather === 'clear' ? 'gold' : 'teal');
    this.emitHud();
  }

  public setVisualFilter(next: VisualFilterId): void {
    this.visualFilter = next;
    this.emitHud();
  }

  public cycleVisualFilter(): void {
    this.visualFilter = nextVisualFilter(this.visualFilter);
    this.showToast(`Filtr: ${getVisualFilterLabelUz(this.visualFilter)}`, 'teal');
    this.emitHud();
  }

  public triggerFarmBurst(plotIndex = 0): void {
    this.livingCity.triggerFarmBurst(plotIndex);
  }

  public startFarmWorkAnimation(
    kind: 'plow' | 'plant' | 'water' | 'harvest',
    plotIndex = 0,
    durationSec = 2.4,
  ): void {
    this.farmWorkAnim = {
      kind,
      timer: Math.max(0.8, durationSec),
      halfFired: false,
      plotIndex: Math.max(0, plotIndex),
    };
    this.livingCity.triggerFarmBurst(Math.max(0, plotIndex));
    this.audio.playFarmWork(kind);
    const clipMap = {
      plow: 'FarmPlow',
      plant: 'FarmPlant',
      water: 'FarmWater',
      harvest: 'FarmHarvest',
    } as const;
    this.riggedChar?.play(clipMap[kind], 0.14);
  }

  public async exportActiveCarGlb(): Promise<boolean> {
    const ok = await exportObjectToGlb(this.playerRig.root, `${this.currentCarId}.glb`);
    this.showToast(
      ok ? `${this.currentCarId}.glb yuklab olindi!` : 'GLB eksportida xatolik yuz berdi',
      ok ? 'gold' : 'warn',
    );
    this.emitHud();
    return ok;
  }

  public toggleMute(): void {
    this.audio.unlock();
    this.audio.setMuted(!this.audio.isMuted());
    this.audio.updateWeatherAudio(this.weather, this.phase === 'playing');
    this.emitHud();
  }

  public triggerHorn(): void {
    this.audio.unlock();
    this.audio.playHorn();
    this.hornRingTimer = 0.65;
    this.hornRing.visible = true;
    this.hornRing.position.set(this.px, 0.35, this.pz);
    this.hornRing.scale.setScalar(0.6);
    if (!this.ridingJob) {
      const slot = this.getNearestWaitingSlot();
      if (slot) {
        const dist = Math.hypot(this.px - slot.job.pickup.x, this.pz - slot.job.pickup.z);
        if (dist < 18) {
          this.boardPassenger(slot);
        }
      }
    }
  }

  public triggerPrimaryAction(): void {
    if (this.phase !== 'playing') return;

    // 0. Inside 3D interior interactions!
    if (this.isInAnyInterior()) {
      if (this.playerMode === 'in_shop') {
        const picked = this.shopInterior.pickUpNearestOrItem(this.footX, this.footZ);
        if (picked) {
          this.lastPickupId += 1;
          this.audio.playSwitchClick();
          this.pushFloatingText(`+1 ${picked.label}`, 'score');
          this.callbacks.onCartAdd?.(picked.itemId, picked.label);
          this.emitHud();
          return;
        }
      }
      const anchor = this.getActiveInteriorAnchor();
      if (!anchor) return;
      if (anchor.type === 'interior_exit') this.exitInterior();
      else if (anchor.type === 'interior_shop_counter') this.callbacks.onServiceOpen?.('shop');
      else if (anchor.type === 'interior_bank_desk') this.callbacks.onServiceOpen?.('bank');
      else if (anchor.type === 'interior_bank_vault') this.triggerBankAlert(true);
      else if (anchor.type === 'interior_cafe_counter') this.callbacks.onServiceOpen?.('cafe');
      else if (anchor.type === 'interior_clothing_rack') this.callbacks.onServiceOpen?.('clothing');
      else if (anchor.type === 'interior_clothing_mirror') this.setMirrorOrbit(!this.mirrorOrbit);
      else if (anchor.type === 'interior_pharmacy_counter') this.callbacks.onServiceOpen?.('pharmacy');
      else if (anchor.type === 'interior_tv') this.toggleInteriorTv();
      else if (anchor.type === 'interior_lights') this.toggleInteriorLights();
      else if (anchor.type === 'interior_fridge') this.toggleInteriorFridge();
      else if (anchor.type === 'interior_fridge_stock') this.placeFoodInHouseFridge();
      else if (anchor.type === 'interior_wardrobe') this.toggleInteriorWardrobe();
      else if (anchor.type === 'interior_bed') this.restAtHouseBed();
      return;
    }

    const ax = this.playerMode === 'on_foot' ? this.footX : this.px;
    const az = this.playerMode === 'on_foot' ? this.footZ : this.pz;

    // 0b. Re-enter car if nearby on foot
    if (this.playerMode === 'on_foot' && Math.hypot(this.footX - this.px, this.footZ - this.pz) < 4.8) {
      this.toggleEnterExitCar();
      return;
    }

    // 1. Gas station refueling
    const gas = this.getNearestGasStation();
    if (gas && gas.dist < 16) {
      this.audio.playUiClick();
      this.callbacks.onGasStationOpen?.(gas.id);
      return;
    }

    // 2. Mafia suitcase pickup / dropoff takes highest priority
    if (this.mafiaStage === 'to_pickup') {
      const mp = SERVICE_LOCATIONS.mafia_pickup;
      if (Math.hypot(ax - mp.x, az - mp.z) < 18) {
        this.pickupMafiaSuitcase();
        return;
      }
    } else if (this.mafiaStage === 'chase') {
      const md = SERVICE_LOCATIONS.mafia_dropoff;
      if (Math.hypot(ax - md.x, az - md.z) < 22) {
        this.completeMafiaDelivery();
        return;
      }
    }

    // 3. Active passenger dropoff / pickup
    if (this.ridingJob) {
      const dist = Math.hypot(
        ax - this.ridingJob.destination.x,
        az - this.ridingJob.destination.z,
      );
      if (dist < 18) {
        this.completePassengerDropoff();
        return;
      }
    } else {
      const slot = this.getNearestWaitingSlot();
      if (slot) {
        const dist = Math.hypot(ax - slot.job.pickup.x, az - slot.job.pickup.z);
        if (dist < 16) {
          this.boardPassenger(slot);
          return;
        }
      }
    }

    // 4. Bank, Real 3D Shop Entry, or Owned 3D House Entry
    if (Math.hypot(ax - SERVICE_LOCATIONS.bank.x, az - SERVICE_LOCATIONS.bank.z) < 18) {
      this.audio.playUiClick();
      this.callbacks.onServiceOpen?.('bank');
      return;
    }
    const shop = this.getNearestShop();
    if (shop && shop.dist < 16) {
      this.enterShop(shop.id);
      return;
    }
    const ownedHouse = this.getNearbyOwnedHouse();
    if (ownedHouse) {
      this.enterHouse(ownedHouse.id);
      return;
    }
    if (Math.hypot(ax - LIFE_HUB_LOCATIONS.ypxJobs.x, az - LIFE_HUB_LOCATIONS.ypxJobs.z) < 26) {
      this.audio.playUiClick();
      this.callbacks.onServiceOpen?.('jobs');
      return;
    }
    if (Math.hypot(ax - LIFE_HUB_LOCATIONS.farm.x, az - LIFE_HUB_LOCATIONS.farm.z) < 32) {
      this.livingCity.triggerFarmBurst(Math.floor(Math.random() * 6));
      this.audio.playUiClick();
      this.callbacks.onServiceOpen?.('farm');
      return;
    }
    if (Math.hypot(ax - SCHOOL_LOCATION.x, az - SCHOOL_LOCATION.z) < 20) {
      this.audio.playUiClick();
      this.callbacks.onServiceOpen?.('school');
      return;
    }
    if (Math.hypot(ax - SALON_LOCATION.x, az - SALON_LOCATION.z) < 16) {
      this.audio.playUiClick();
      this.callbacks.onServiceOpen?.('salon');
      return;
    }
    if (BUS_STOPS.some((s) => Math.hypot(ax - s.x, az - s.z) < 12)) {
      this.audio.playUiClick();
      this.callbacks.onServiceOpen?.('bus');
      return;
    }
    if (Math.hypot(ax - CAR_WASH_ZONE.x, az - CAR_WASH_ZONE.z) < CAR_WASH_ZONE.interactRadius) {
      this.startCarWash();
      return;
    }
    if (Math.hypot(ax - AUTO_REPAIR_ZONE.x, az - AUTO_REPAIR_ZONE.z) < AUTO_REPAIR_ZONE.interactRadius) {
      this.startAutoRepair();
      return;
    }
    if (Math.hypot(ax - HOSPITAL_ZONE.x, az - HOSPITAL_ZONE.z) < HOSPITAL_ZONE.interactRadius) {
      this.interactHospital();
      return;
    }
    if (Math.hypot(ax - GYM_ZONE.x, az - GYM_ZONE.z) < GYM_ZONE.interactRadius) {
      this.workoutAtGym();
      return;
    }
    if (Math.hypot(ax - FOOTBALL_ZONE.x, az - FOOTBALL_ZONE.z) < FOOTBALL_ZONE.interactRadius) {
      this.kickFootball(20);
      return;
    }
    if (Math.hypot(ax - AIRPORT_RUNWAY_ZONE.x, az - AIRPORT_RUNWAY_ZONE.z) < AIRPORT_RUNWAY_ZONE.interactRadius) {
      this.audio.playUiClick();
      this.callbacks.onServiceOpen?.('airport');
      return;
    }
    if (YPX_INTERSECTION_POSTS.some((p) => Math.hypot(ax - p.x, az - p.z) < 12)) {
      this.triggerCrime('minor', 'YPX xodimiga so‘kinish / hurmatsizlik');
      return;
    }
    // Check hidden 3D treasure chests across Toshkent, Samarqand, and Buxoro
    const openedSet = new Set(this.callbacks.getSave().openedTreasures ?? []);
    const hitChest = TREASURE_CHESTS.find((c) => !openedSet.has(c.id) && Math.hypot(ax - c.x, az - c.z) < 10);
    if (hitChest) {
      this.openTreasure(hitChest.id);
      return;
    }

    const hitExtLm = EXTENDED_LANDMARKS.find((lm) => Math.hypot(ax - lm.x, az - lm.z) < 42);
    if (hitExtLm) {
      this.nearbyExtendedLandmark = hitExtLm;
      this.nearbyLandmark = hitExtLm;
      this.markLandmarkSeen(hitExtLm.id);
      this.audio.playUiClick();
      this.callbacks.onServiceOpen?.('landmark');
      return;
    }

    const hitLm = SAMARKAND_LANDMARKS.find((lm) => Math.hypot(ax - lm.x, az - lm.z) < 34);
    if (hitLm) {
      this.nearbyLandmark = hitLm;
      this.nearbyExtendedLandmark = null;
      this.markLandmarkSeen(hitLm.id);
      this.audio.playUiClick();
      this.callbacks.onServiceOpen?.('landmark');
      return;
    }
    const nearNpc = this.getNearestAiNpc(ax, az);
    if (nearNpc) {
      this.audio.playUiClick();
      this.callbacks.onNpcTalkOpen?.(nearNpc.id);
      return;
    }
    if (
      (this.mafiaStage === 'idle' || this.mafiaStage === 'caught' || this.mafiaStage === 'completed') &&
      Math.hypot(ax - SERVICE_LOCATIONS.mafia_boss.x, az - SERVICE_LOCATIONS.mafia_boss.z) < 20
    ) {
      this.triggerMafiaOffer();
    }
  }

  public triggerMafiaOffer(): void {
    if (this.mafiaStage === 'offered' || this.mafiaStage === 'to_pickup' || this.mafiaStage === 'chase') return;
    this.mafiaStage = 'offered';
    this.audio.unlock();
    this.audio.playFineAlert();
    this.caption = {
      speaker: MAFIA_OFFER_VOICE.name,
      text: MAFIA_OFFER_VOICE.text,
      mood: 'info',
      timestamp: Date.now(),
    };
    this.captionExpire = this.elapsed + 12;
    void this.audio.speakUzbek(MAFIA_OFFER_VOICE.text, MAFIA_OFFER_VOICE);
    this.emitHud();
  }

  public acceptMafiaMission(): void {
    this.mafiaStage = 'to_pickup';
    this.chaseDanger = 0;
    this.customGps = null;
    this.mafiaPickupBeacon.visible = true;
    this.mafiaAgentGroup.visible = true;
    this.mafiaDropoffBeacon.visible = false;
    this.audio.unlock();
    this.audio.playPickupChime();
    this.showToast('Sariq chiziq bo‘ylab chamadanga boring!', 'gold');
    this.refreshRoute();
    this.emitHud();
  }

  public declineMafiaMission(): void {
    this.mafiaStage = 'idle';
    this.mafiaOfferTimer = 60;
    this.audio.playUiClick();
    this.showToast('Mafiya taklifi rad etildi.', 'teal');
    this.emitHud();
  }

  private pickupMafiaSuitcase(): void {
    this.mafiaStage = 'chase';
    this.chaseDanger = 0;
    this.mafiaPickupBeacon.visible = false;
    this.mafiaAgentGroup.visible = false;
    this.mafiaDropoffBeacon.visible = true;
    this.audio.playHorn();
    this.audio.setSirenActive(true);
    this.caption = {
      speaker: MAFIA_PICKUP_VOICE.name,
      text: MAFIA_PICKUP_VOICE.text,
      mood: 'angry',
      timestamp: Date.now(),
    };
    this.captionExpire = this.elapsed + 6.5;
    void this.audio.speakUzbek(MAFIA_PICKUP_VOICE.text, MAFIA_PICKUP_VOICE);
    this.showToast('DIQQAT! Politsiya quvyapti! Manzilga qoching!', 'warn');

    // Engage both YPX cruisers into active high-speed chase near player!
    this.policeUnits.forEach((pu, i) => {
      pu.mode = 'chase';
      pu.x = this.px + (i === 0 ? -42 : 42);
      pu.z = this.pz + 42;
      pu.heading = Math.atan2(this.px - pu.x, this.pz - pu.z);
    });
    this.refreshRoute();
    this.emitHud();
  }

  private completeMafiaDelivery(): void {
    this.mafiaStage = 'completed';
    this.chaseDanger = 0;
    this.mafiaDropoffBeacon.visible = false;
    this.mafiaOfferTimer = 95;
    this.audio.setSirenActive(false);
    this.policeUnits.forEach((pu) => {
      pu.mode = 'patrol';
    });
    this.callbacks.onSaveUpdate((prev) => ({
      ...prev,
      money: prev.money + MAFIA_REWARD_SOM,
      totalEarned: prev.totalEarned + MAFIA_REWARD_SOM,
    }));
    this.audio.playPurchase();
    this.spawnBurst(this.px, 2.0, this.pz, 40, _cGold, 9.5);
    this.caption = {
      speaker: MAFIA_DONE_VOICE.name,
      text: MAFIA_DONE_VOICE.text,
      mood: 'thanks',
      timestamp: Date.now(),
    };
    this.captionExpire = this.elapsed + 6.5;
    void this.audio.speakUzbek(MAFIA_DONE_VOICE.text, MAFIA_DONE_VOICE);
    this.pushFloatingText(`+${formatSom(MAFIA_REWARD_SOM)}`, 'money');
    this.triggerConfetti();
    this.showToast(`TABRIKLAYMIZ! +${formatSom(MAFIA_REWARD_SOM)}!`, 'gold');
    this.refreshRoute();
    this.emitHud();
  }

  private failMafiaCaught(): void {
    this.mafiaStage = 'caught';
    this.chaseDanger = 0;
    this.mafiaDropoffBeacon.visible = false;
    this.mafiaPickupBeacon.visible = false;
    this.mafiaAgentGroup.visible = false;
    this.mafiaOfferTimer = 55;
    this.audio.setSirenActive(false);
    this.policeUnits.forEach((pu) => {
      pu.mode = 'patrol';
    });
    let deducted = 0;
    this.callbacks.onSaveUpdate((prev) => {
      const res = applyTrafficFine(prev, MAFIA_CAUGHT_FINE_SOM, true);
      deducted = res.deducted;
      return res.save;
    });
    this.fineFlash = 1.0;
    this.speed = 0;
    this.audio.playFineAlert();
    this.showToast(`Politsiya ushladi! Jarima -${formatSom(deducted)}`, 'warn');
    this.caption = {
      speaker: 'YPX Inspektori',
      text: 'Qo‘lga tushdingiz! Chamadon musodara qilindi va jarima yozildi!',
      mood: 'angry',
      timestamp: Date.now(),
    };
    this.captionExpire = this.elapsed + 6;
    this.refreshRoute();
    this.emitHud();
  }

  private getNearbyOwnedHouse() {
    const owned = this.callbacks.getSave().ownedHouses;
    for (const h of HOUSES) {
      if (!owned.includes(h.id)) continue;
      if (Math.hypot(this.px - h.x, this.pz - h.z) < 22) return h;
    }
    return null;
  }

  private spawnPoliceUnits(): void {
    const configs: Array<{ axis: 'x' | 'z'; lane: number; pos: number; dir: 1 | -1; vehicle: 'cobalt' | 'v07' }> = [
      { axis: 'x', lane: 140 - 3.6, pos: -220, dir: 1, vehicle: 'cobalt' },
      { axis: 'z', lane: -140 + 3.6, pos: 180, dir: -1, vehicle: 'cobalt' },
      { axis: 'x', lane: -140 + 3.6, pos: 240, dir: -1, vehicle: 'v07' },
    ];
    for (const cfg of configs) {
      const rig = cfg.vehicle === 'cobalt' ? buildCobaltPoliceVehicle(this.textures) : buildPoliceVehicle(this.textures);
      const x = cfg.axis === 'x' ? cfg.pos : cfg.lane;
      const z = cfg.axis === 'x' ? cfg.lane : cfg.pos;
      rig.root.position.set(x, 0, z);
      this.scene.add(rig.root);
      this.policeUnits.push({
        rig,
        x,
        z,
        heading: cfg.axis === 'x' ? (cfg.dir === 1 ? Math.PI / 2 : -Math.PI / 2) : cfg.dir === 1 ? 0 : Math.PI,
        speed: cfg.vehicle === 'cobalt' ? 14.5 : 13.0,
        axis: cfg.axis,
        laneCoord: cfg.lane,
        dir: cfg.dir,
        mode: 'patrol',
        radarCooldown: 0,
      });
    }
  }

  private setupServiceBeacons(): void {
    this.bankBeacon = this.createBeacon(0x38bdf8);
    this.bankBeacon.position.set(SERVICE_LOCATIONS.bank.x, 0, SERVICE_LOCATIONS.bank.z);
    this.scene.add(this.bankBeacon);

    this.shopBeacon = this.createBeacon(0x22c55e);
    this.shopBeacon.position.set(SERVICE_LOCATIONS.shop.x, 0, SERVICE_LOCATIONS.shop.z);
    this.scene.add(this.shopBeacon);

    this.mafiaPickupBeacon = this.createBeacon(0xf59e0b);
    this.mafiaPickupBeacon.position.set(SERVICE_LOCATIONS.mafia_pickup.x, 0, SERVICE_LOCATIONS.mafia_pickup.z);
    this.mafiaPickupBeacon.visible = false;
    this.scene.add(this.mafiaPickupBeacon);

    // Mysterious shady guy in black suit holding a briefcase
    const agent = buildPassengerMesh({
      id: 'mafia_oka',
      name: 'Sirli oka',
      gender: 'male',
      voice: 'Fenrir',
      voiceStyle: '',
      shirtColor: 0x0f172a,
      pantsColor: 0x020617,
      pickupLines: [],
      speedLines: [],
      driftLines: [],
      dropoffLines: [],
    });
    const briefcase = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.34, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.4, metalness: 0.3 }),
    );
    briefcase.position.set(0.42, 0.72, 0.08);
    agent.group.add(briefcase);
    agent.group.position.set(SERVICE_LOCATIONS.mafia_pickup.x, 0, SERVICE_LOCATIONS.mafia_pickup.z);
    agent.group.visible = false;
    this.mafiaAgentGroup = agent.group;
    this.scene.add(agent.group);

    this.mafiaDropoffBeacon = this.createBeacon(0xec4899);
    this.mafiaDropoffBeacon.position.set(SERVICE_LOCATIONS.mafia_dropoff.x, 0, SERVICE_LOCATIONS.mafia_dropoff.z);
    this.mafiaDropoffBeacon.visible = false;
    this.scene.add(this.mafiaDropoffBeacon);
  }

  private updatePoliceUnits(dt: number): void {
    const flashOn = Math.sin(this.elapsed * 18) > 0;
    let nearestChaseDist = Infinity;

    for (const pu of this.policeUnits) {
      if (pu.radarCooldown > 0) pu.radarCooldown = Math.max(0, pu.radarCooldown - dt);

      // Animate authentic flashing blue/red YPX lightbar
      if (pu.rig.policeRedMat && pu.rig.policeBlueMat) {
        pu.rig.policeRedMat.emissiveIntensity = flashOn ? 4.5 : 0.25;
        pu.rig.policeBlueMat.emissiveIntensity = flashOn ? 0.25 : 4.5;
      }

      const curSpd = pu.mode === 'chase' && this.phase === 'playing' ? (Math.hypot(this.px - pu.x, this.pz - pu.z) > 55 ? 29 : 21.5) : 13;
      if (pu.mode === 'chase' && this.phase === 'playing') {
        const dx = this.px - pu.x;
        const dz = this.pz - pu.z;
        const dist = Math.hypot(dx, dz);
        nearestChaseDist = Math.min(nearestChaseDist, dist);
        const targetAng = Math.atan2(dx, dz);
        let diff = targetAng - pu.heading;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        pu.heading += Math.max(-2.5 * dt, Math.min(2.5 * dt, diff));
        pu.x += Math.sin(pu.heading) * curSpd * dt;
        pu.z += Math.cos(pu.heading) * curSpd * dt;
        for (const w of pu.rig.wheels) w.rotation.x += (curSpd / 0.32) * dt;
        pu.rig.bodyGroup.rotation.z = THREE.MathUtils.damp(pu.rig.bodyGroup.rotation.z, -Math.max(-0.07, Math.min(0.07, diff * 0.14)), 8, dt);
      } else {
        // Patrol Toshkent road network
        const move = pu.dir * 13 * dt;
        if (pu.axis === 'x') {
          pu.x += move;
          if (pu.x > CITY_HALF_SIZE - 24) pu.dir = -1;
          if (pu.x < -CITY_HALF_SIZE + 24) pu.dir = 1;
          pu.heading = pu.dir === 1 ? Math.PI / 2 : -Math.PI / 2;
        } else {
          pu.z += move;
          if (pu.z > CITY_HALF_SIZE - 24) pu.dir = -1;
          if (pu.z < -CITY_HALF_SIZE + 24) pu.dir = 1;
          pu.heading = pu.dir === 1 ? 0 : Math.PI;
        }
        for (const w of pu.rig.wheels) w.rotation.x += (13 / 0.32) * dt;
        pu.rig.bodyGroup.rotation.z = THREE.MathUtils.damp(pu.rig.bodyGroup.rotation.z, 0, 6, dt);
      }
      pu.rig.bodyGroup.position.y = Math.sin(this.elapsed * 9.5 + pu.x * 0.1) * 0.022;
      if (pu.rig.turretPivot) {
        let targetTurretYaw = Math.sin(this.elapsed * 0.9 + pu.laneCoord * 0.1) * 0.65;
        if (pu.mode === 'chase' && this.phase === 'playing') {
          const toPlayer = Math.atan2(this.px - pu.x, this.pz - pu.z);
          targetTurretYaw = toPlayer - pu.heading;
          while (targetTurretYaw > Math.PI) targetTurretYaw -= Math.PI * 2;
          while (targetTurretYaw < -Math.PI) targetTurretYaw += Math.PI * 2;
        }
        pu.rig.turretPivot.rotation.y = THREE.MathUtils.damp(
          pu.rig.turretPivot.rotation.y,
          targetTurretYaw,
          3.4,
          dt,
        );
      }
      if (pu.rig.antennas) {
        const swayBase = Math.min(0.28, curSpd * 0.011);
        pu.rig.antennas.forEach((ant, i) => {
          ant.rotation.x = -swayBase + Math.sin(this.elapsed * 7.8 + i * 1.4) * 0.075;
          ant.rotation.z = Math.cos(this.elapsed * 6.2 + i * 2.1) * 0.045;
        });
      }
      if (pu.rig.leftSignalMat && pu.rig.rightSignalMat) {
        pu.rig.leftSignalMat.emissiveIntensity = flashOn && pu.mode === 'chase' ? 2.6 : 0.1;
        pu.rig.rightSignalMat.emissiveIntensity = !flashOn && pu.mode === 'chase' ? 2.6 : 0.1;
      }
      if (pu.mode !== 'chase') {

        // YPX Radar speed check!
        if (this.phase === 'playing' && pu.radarCooldown <= 0) {
          const d = Math.hypot(this.px - pu.x, this.pz - pu.z);
          const kmh = Math.abs(this.speed) * 3.6;
          const ypxLimit = getSpeedLimitAt(this.px, this.pz);
          if (d < 38 && kmh > ypxLimit + 8) {
            pu.radarCooldown = 14;
            let deducted = 0;
            this.callbacks.onSaveUpdate((prev) => {
              const res = applyTrafficFine(prev, YPX_SPEED_FINE_SOM, true);
              deducted = res.deducted;
              return res.save;
            });
            this.fineFlash = 0.85;
            this.audio.playFineAlert();
            this.showToast(`YPX Radari (${Math.round(kmh)} km/s)! Jarima -${formatSom(deducted)}`, 'warn');
            const ypxLine = YPX_WARN_LINES[Math.floor(Math.random() * YPX_WARN_LINES.length)];
            this.caption = { speaker: 'YPX Inspektori', text: ypxLine, mood: 'angry', timestamp: Date.now() };
            this.captionExpire = this.elapsed + 5;
          }
        }
      }

      pu.rig.root.position.set(pu.x, 0, pu.z);
      pu.rig.root.rotation.y = pu.heading;
    }

    // Update chase capture meter
    if (this.mafiaStage === 'chase' && this.phase === 'playing') {
      if (nearestChaseDist < 10.5) {
        this.chaseDanger = Math.min(1, this.chaseDanger + dt * 0.48);
        if (this.chaseDanger >= 1) {
          this.failMafiaCaught();
        }
      } else {
        this.chaseDanger = Math.max(0, this.chaseDanger - dt * 0.22);
      }
    }
  }

  public setTouchInput(throttle: number, steer: number, drift: boolean): void {
    this.touch.throttle = throttle;
    this.touch.steer = steer;
    this.touch.drift = drift;
  }

  private boardPassenger(slot: WaitingSlot): void {
    if (this.ridingJob) return;
    const idx = this.waitingSlots.indexOf(slot);
    if (idx !== -1) this.waitingSlots.splice(idx, 1);

    this.scene.remove(slot.actor.group);
    disposeGroupMeshes(slot.actor.group);
    this.scene.remove(slot.beacon);
    disposeGroupMeshes(slot.beacon);

    const job = slot.job;
    job.stage = 'riding';
    job.elapsed = 0;
    this.ridingJob = job;
    this.speedWarnCooldown = 6;
    this.driftWarnCooldown = 5;

    this.dropoffBeacon.position.set(job.destination.x, 0, job.destination.z);
    this.dropoffBeacon.visible = true;
    this.customGps = null;

    if (this.playerRig.taxiLampMat) {
      this.playerRig.taxiLampMat.emissive.setHex(0x22c55e);
    }

    const line = pickDialogueLine(job.profile.pickupLines, job.destination.name);
    this.sayLine(job.profile, line, 'greeting');
    this.audio.playPickupChime();
    this.spawnBurst(this.px, 1.4, this.pz, 16, _cTeal, 5.5);

    this.ensureWaitingPassengers(false);
    this.refreshRoute();
    this.emitHud();
  }

  private completePassengerDropoff(): void {
    if (!this.ridingJob) return;
    const job = this.ridingJob;
    const payout = calculateFinalPayout(job);
    const invSave = this.callbacks.getSave();
    const invBonus = getInventoryBonusMultiplier(invSave.inventory ?? []);
    const finalTotal = Math.round((payout.total * invBonus) / 1000) * 1000;

    this.callbacks.onSaveUpdate((prev) => {
      const withEarn: SaveState = {
        ...prev,
        money: prev.money + finalTotal,
        totalEarned: prev.totalEarned + finalTotal,
        completedTrips: prev.completedTrips + 1,
        streak: prev.streak + 1,
        energyBoostTrips: Math.max(0, (prev.energyBoostTrips ?? 0) - 1),
        rating: Math.min(5, Math.round((prev.rating + (job.roughDrivingCount === 0 ? 0.04 : -0.05)) * 10) / 10),
      };
      const interestRes = applyBankInterest(withEarn);
      return interestRes.save;
    });

    this.ridingJob = null;
    this.dropoffBeacon.visible = false;

    if (this.playerRig.taxiLampMat) {
      this.playerRig.taxiLampMat.emissive.setHex(0xfacc15);
    }

    const thanksLine = pickDialogueLine(job.profile.dropoffLines);
    this.sayLine(job.profile, thanksLine, 'thanks');
    this.audio.playCoins();
    this.spawnBurst(this.px, 1.8, this.pz, 30, _cGold, 8.5);
    this.trauma = Math.min(1, this.trauma + 0.22);

    const extraText = payout.driftTip > 0 ? ` (Drift choypuli +${formatSom(payout.driftTip)})` : '';
    this.showToast(`+${formatSom(finalTotal)}${extraText}`, 'gold');

    this.ensureWaitingPassengers(false);
    this.refreshRoute();
    this.emitHud();
  }

  private triggerRedLightFine(intersectionId: string): void {
    this.fineCooldowns.set(intersectionId, 10.0);
    let deducted = 0;
    this.callbacks.onSaveUpdate((prev) => {
      const res = applyTrafficFine(prev, RED_LIGHT_FINE_SOM);
      deducted = res.deducted;
      return res.save;
    });

    this.fineFlash = 1.0;
    this.trauma = Math.min(1, this.trauma + 0.35);
    this.audio.playFineAlert();
    this.spawnBurst(this.px, 2.0, this.pz, 14, _cRed, 6.0);
    this.showToast(`Qizil svetofor! Jarima -${formatSom(deducted)}`, 'warn');

    if (this.ridingJob) {
      this.ridingJob.roughDrivingCount += 1;
      const line = pickDialogueLine(RED_LIGHT_LINES);
      this.sayLine(this.ridingJob.profile, line, 'hurry');
    }
    this.emitHud();
  }

  private triggerAngryTaxi(tc: TrafficCar): void {
    if (this.phase !== 'playing') return;
    if (this.angryTaxiCooldown > 0 || tc.scoldCooldown > 0) return;

    this.angryTaxiCooldown = 6.5;
    tc.scoldCooldown = 10.5;
    tc.flashTimer = 1.3;

    const driver = ANGRY_TAXI_DRIVERS[Math.floor(Math.random() * ANGRY_TAXI_DRIVERS.length)];
    const line = ANGRY_TAXI_LINES[Math.floor(Math.random() * ANGRY_TAXI_LINES.length)];

    this.audio.playAngryHorn();
    this.caption = { speaker: driver.name, text: line, mood: 'angry', timestamp: Date.now() };
    this.captionExpire = this.elapsed + 5.2;
    this.trauma = Math.min(1, this.trauma + 0.14);
    void this.audio.speakUzbek(line, {
      voice: driver.voice,
      voiceStyle: driver.style,
      gender: driver.gender,
    });
    this.emitHud();
  }

  private sayLine(profile: PassengerProfile, text: string, mood: VoiceCaption['mood']): void {
    this.caption = { speaker: profile.name, text, mood, timestamp: Date.now() };
    this.captionExpire = this.elapsed + 5.8;
    void this.audio.speakUzbek(text, profile);
  }

  private showToast(text: string, tone: 'gold' | 'teal' | 'warn'): void {
    this.toast = { text, tone, id: this.toastCounter++ };
    this.toastExpire = this.elapsed + 3.6;
  }

  private applyAtmosphere(): void {
    const tod = this.timeOfDay;
    const wx = this.weather;
    const profile = getWeatherAtmosphereProfile(wx, tod, this.lightningFlash);

    this.scene.background = new THREE.Color(profile.bgHex);
    this.scene.fog = new THREE.Fog(profile.fogHex, profile.fogNear, profile.fogFar);
    this.hemiLight.color.setHex(profile.hemiSkyHex);
    this.hemiLight.groundColor.setHex(profile.hemiGroundHex);
    this.hemiLight.intensity = profile.hemiIntensity;
    this.sunLight.color.setHex(profile.sunHex);
    this.sunLight.intensity = profile.sunIntensity;
    this.scene.environmentIntensity = profile.envIntensity;
    this.renderer.toneMappingExposure = profile.exposure;

    if (tod === 'day') {
      this.sunLight.position.set(110, 150, 80);
    } else if (tod === 'sunrise') {
      this.sunLight.position.set(160, 48, 70);
    } else if (tod === 'sunset') {
      this.sunLight.position.set(-140, 55, -80);
    } else {
      this.sunLight.position.set(80, 110, -70);
    }

    this.enhancedWeather.setWeather(wx);
    this.world.setWeatherSurface(wx);
    this.samarkandWorld.setWeather(wx);
    this.expandedWorld.setWeather(wx);
    this.livingCity.setWeather(wx);
    this.audio.updateWeatherAudio(wx, this.phase === 'playing');
    this.applyVehicleLightsForTime();
  }

  private applyVehicleLightsForTime(): void {
    const isNight = this.timeOfDay === 'night';
    const isDim = this.timeOfDay === 'sunset' || this.weather === 'rain';
    const mult = isNight ? 2.8 : isDim ? 1.65 : 0.6;
    const beamOp = isNight ? 0.56 : isDim ? 0.34 : 0.08;
    const glowOp = isNight ? 0.58 : isDim ? 0.32 : 0.14;

    for (const m of this.playerRig.headlightMats) m.emissiveIntensity = mult;
    for (const m of this.playerRig.taillightMats) m.emissiveIntensity = mult * 0.85;
    if (this.playerRig.headlightBeamMats) {
      for (const bm of this.playerRig.headlightBeamMats) bm.opacity = beamOp;
    }
    if (this.playerRig.underglowMat) {
      this.playerRig.underglowMat.opacity = glowOp;
    }
    for (const tc of this.traffic) {
      for (const m of tc.rig.headlightMats) m.emissiveIntensity = mult;
      for (const m of tc.rig.taillightMats) m.emissiveIntensity = mult * 0.72;
      if (tc.rig.headlightBeamMats) {
        for (const bm of tc.rig.headlightBeamMats) bm.opacity = beamOp * 0.7;
      }
    }
    for (const p of this.policeUnits) {
      for (const m of p.rig.headlightMats) m.emissiveIntensity = mult * 1.1;
      if (p.rig.headlightBeamMats) {
        for (const bm of p.rig.headlightBeamMats) bm.opacity = Math.max(0.28, beamOp);
      }
    }
  }

  private spawnBurst(x: number, y: number, z: number, count: number, color: THREE.Color, speed = 5): void {
    for (let i = 0; i < count; i++) {
      const p = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % this.MAX_PARTICLES;
      p.active = true;
      p.x = x + (Math.random() - 0.5) * 0.9;
      p.y = y + (Math.random() - 0.5) * 0.4;
      p.z = z + (Math.random() - 0.5) * 0.9;
      const ang = Math.random() * Math.PI * 2;
      const sp = speed * (0.4 + Math.random() * 0.7);
      p.vx = Math.cos(ang) * sp;
      p.vy = 2.0 + Math.random() * speed * 0.75;
      p.vz = Math.sin(ang) * sp;
      p.life = 0;
      p.maxLife = 0.55 + Math.random() * 0.45;
      p.size = 0.55 + Math.random() * 0.65;
      p.color.copy(color);
    }
  }

  private spawnSmoke(x: number, y: number, z: number, size = 0.75): void {
    const p = this.particles[this.particleCursor];
    this.particleCursor = (this.particleCursor + 1) % this.MAX_PARTICLES;
    p.active = true;
    p.x = x + (Math.random() - 0.5) * 0.4;
    p.y = y;
    p.z = z + (Math.random() - 0.5) * 0.4;
    p.vx = (Math.random() - 0.5) * 1.4;
    p.vy = 0.8 + Math.random() * 1.1;
    p.vz = (Math.random() - 0.5) * 1.4;
    p.life = 0;
    p.maxLife = 0.45 + Math.random() * 0.25;
    p.size = size;
    p.color.copy(_cWhite);
  }

  private handleKeyDown = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
      return;
    }
    const code = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      e.preventDefault();
    }
    this.keys.add(code);
    this.audio.unlock();

    if (code === 'KeyE') this.triggerPrimaryAction();
    if (code === 'KeyH') this.triggerHorn();
    if (code === 'KeyF') this.toggleEnterExitCar();
    if (code === 'KeyO') this.toggleDoors();
    if (code === 'KeyV') this.toggleWindows();
    if (code === 'KeyG') this.toggleHazard();
    if (code === 'KeyB') this.toggleHood();
    if (code === 'KeyT') this.toggleTrunk();
    if (code === 'KeyC') this.cycleCamera();
    if (code === 'KeyL') this.togglePointerLock();
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private handleBlur = () => {
    this.keys.clear();
    this.dragLooking = false;
    this.touch.throttle = 0;
    this.touch.steer = 0;
    this.touch.drift = false;
  };

  private handlePointerLockChange = () => {
    this.pointerLocked = document.pointerLockElement === this.renderer.domElement;
    this.emitHud();
  };

  private handleMouseMove = (e: MouseEvent) => {
    if (this.phase !== 'playing') return;
    if (this.pointerLocked) {
      const sens = 0.0024;
      this.targetLookYaw -= e.movementX * sens;
      this.targetLookPitch = THREE.MathUtils.clamp(
        this.targetLookPitch - e.movementY * sens,
        -Math.PI / 2 + 0.04,
        Math.PI / 2 - 0.04,
      );
      return;
    }
    if (this.dragLooking && this.playerMode !== 'driving') {
      const dx = e.clientX - this.lastMouseX;
      const dy = e.clientY - this.lastMouseY;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
      this.targetLookYaw -= dx * 0.0055;
      this.targetLookPitch = THREE.MathUtils.clamp(
        this.targetLookPitch - dy * 0.0045,
        -Math.PI / 2 + 0.04,
        Math.PI / 2 - 0.04,
      );
    }
    if (this.playerMode === 'in_shop') {
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.pointerNdc.set(
        ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
        -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1,
      );
      this.raycaster.setFromCamera(this.pointerNdc, this.camera);
      const hoverId = this.shopInterior.tryRaycastHover(this.raycaster);
      this.shopInterior.setHoveredPickup(hoverId);
      this.renderer.domElement.style.cursor = hoverId ? 'pointer' : '';
    }
  };

  private handleMouseDown = (e: MouseEvent) => {
    if (this.phase !== 'playing') return;
    if (this.playerMode === 'in_shop' && e.button === 0) {
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.pointerNdc.set(
        ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
        -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1,
      );
      this.raycaster.setFromCamera(this.pointerNdc, this.camera);
      const picked = this.shopInterior.tryRaycastPickup(this.raycaster, this.footX, this.footZ);
      if (picked) {
        this.lastPickupId += 1;
        this.audio.playSwitchClick();
        this.pushFloatingText(`+1 ${picked.label}`, 'score');
        this.callbacks.onCartAdd?.(picked.itemId, picked.label);
        this.emitHud();
        return;
      }
    }
    if (this.playerMode !== 'driving' && !this.pointerLocked && (e.button === 0 || e.button === 2)) {
      this.dragLooking = true;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
    }
  };

  private handleMouseUp = () => {
    this.dragLooking = false;
  };

  private handleResize = () => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private bindEvents(): void {
    window.addEventListener('keydown', this.handleKeyDown, { passive: false });
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('mousemove', this.handleMouseMove);
    window.addEventListener('mouseup', this.handleMouseUp);
    document.addEventListener('pointerlockchange', this.handlePointerLockChange);
    this.renderer.domElement.addEventListener('mousedown', this.handleMouseDown);
  }

  private scheduleNextTick(): void {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      const gl = this.renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush?.();
      const poll = () => {
        if (this.disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(this.tick, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  }

  private tick = () => {
    if (this.disposed) return;
    const now = performance.now();
    const rawDt = this.lastTs ? (now - this.lastTs) / 1000 : 0.016;
    this.lastTs = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

    this.elapsed += dt;
    this.trauma = Math.max(0, this.trauma - dt * 1.9);
    this.fineFlash = Math.max(0, this.fineFlash - dt * 2.2);
    this.angryTaxiCooldown = Math.max(0, this.angryTaxiCooldown - dt);

    // Decay per-intersection red-light cooldowns
    for (const [id, cd] of this.fineCooldowns.entries()) {
      if (cd - dt <= 0) this.fineCooldowns.delete(id);
      else this.fineCooldowns.set(id, cd - dt);
    }

    // Update synced traffic lights across Toshkent & Farg‘ona!
    this.currentSignal = getTrafficSignalState(this.elapsed);
    this.world.updateTrafficLights(this.currentSignal.ew, this.currentSignal.ns);

    const nightFactor =
      this.timeOfDay === 'night'
        ? 1
        : this.timeOfDay === 'sunset'
          ? 0.55
          : this.timeOfDay === 'sunrise'
            ? 0.28
            : 0;
    this.world.updateEnvironment(this.elapsed, nightFactor, this.weather);
    // Subtle slow sun/moon orbit shifting directional shadow lengths dynamically
    if (this.timeOfDay === 'day' || this.timeOfDay === 'sunrise' || this.timeOfDay === 'sunset') {
      const arc = this.elapsed * 0.03 + (this.timeOfDay === 'sunrise' ? -0.9 : this.timeOfDay === 'sunset' ? 0.9 : 0);
      this.sunLight.position.set(110 + Math.sin(arc) * 75, 130 + Math.cos(arc) * 25, 80 + Math.cos(arc) * 45);
    }
    const activePx = this.playerMode === 'on_foot' ? this.footX : this.px;
    const activePz = this.playerMode === 'on_foot' ? this.footZ : this.pz;
    this.world.updateInteractiveWorld(this.elapsed, activePx, activePz, dt);

    // Smooth car door, window roll, hood, trunk, courtesy light & upgrade aura animations
    this.doorAnim = THREE.MathUtils.damp(this.doorAnim, this.doorsOpen ? 1 : 0, 7, dt);
    this.windowAnim = THREE.MathUtils.damp(this.windowAnim, this.windowsOpen ? 1 : 0, 5.5, dt);
    this.hoodAnim = THREE.MathUtils.damp(this.hoodAnim, this.hoodOpen ? 1 : 0, 6.5, dt);
    this.trunkAnim = THREE.MathUtils.damp(this.trunkAnim, this.trunkOpen ? 1 : 0, 6.5, dt);
    if (this.playerRig.leftDoorPivot) this.playerRig.leftDoorPivot.rotation.y = this.doorAnim * 1.15;
    if (this.playerRig.rightDoorPivot) this.playerRig.rightDoorPivot.rotation.y = -this.doorAnim * 1.15;
    if (this.playerRig.leftWindowMesh) {
      const baseY = (this.playerRig.leftWindowMesh.userData.baseY as number) ?? 0.56;
      const dist = (this.playerRig.leftWindowMesh.userData.slideDist as number) ?? 0.36;
      this.playerRig.leftWindowMesh.position.y = baseY - this.windowAnim * dist;
    }
    if (this.playerRig.rightWindowMesh) {
      const baseY = (this.playerRig.rightWindowMesh.userData.baseY as number) ?? 0.56;
      const dist = (this.playerRig.rightWindowMesh.userData.slideDist as number) ?? 0.36;
      this.playerRig.rightWindowMesh.position.y = baseY - this.windowAnim * dist;
    }
    if (this.playerRig.cabinLightMat) {
      const doorGlow = this.doorAnim > 0.04 ? this.doorAnim * 1.85 : this.timeOfDay === 'night' ? 0.38 : 0.08;
      this.playerRig.cabinLightMat.emissiveIntensity = doorGlow;
    }
    const dmgDef = computeZoneDeformation(this.carDamage);
    if (this.playerRig.hoodPivot) {
      this.playerRig.hoodPivot.rotation.x = -this.hoodAnim * 0.92 - dmgDef.hoodTilt;
    }
    if (this.hoodAnim > 0.04) {
      const rpmRate = 9 + Math.min(34, Math.abs(this.speed) * 1.15);
      this.enginePistonPhase += dt * rpmRate;
      const pistons = this.playerRig.enginePistons;
      if (pistons && pistons.length > 0) {
        const firingOffsets = [0, Math.PI, Math.PI, 0];
        for (let i = 0; i < pistons.length; i++) {
          const p = pistons[i];
          const baseY = (p.userData.baseY as number) ?? p.position.y;
          p.position.y = baseY + Math.sin(this.enginePistonPhase + (firingOffsets[i % 4] ?? 0)) * 0.036;
        }
      }
      const gears = this.playerRig.engineGears;
      if (gears && gears.length > 0) {
        for (let i = 0; i < gears.length; i++) {
          gears[i].rotation.z += dt * rpmRate * (i % 2 === 0 ? 0.65 : -0.65);
        }
      }
      if (this.weather === 'rain' && Math.random() < dt * 7) {
        const ex = this.px + Math.sin(this.heading) * 1.45;
        const ez = this.pz + Math.cos(this.heading) * 1.45;
        this.spawnBurst(ex, 1.05, ez, 1, new THREE.Color(0xe2e8f0), 0.95);
      }
    }
    if (this.playerRig.trunkPivot) {
      this.playerRig.trunkPivot.rotation.x = this.trunkAnim * 0.95 + dmgDef.trunkTilt;
    }

    // Expanding glowing upgrade aura ring!
    if (this.upgradeAuraTimer > 0 && this.playerRig.upgradeRing && this.playerRig.upgradeRingMat) {
      this.upgradeAuraTimer = Math.max(0, this.upgradeAuraTimer - dt);
      const p = 1 - this.upgradeAuraTimer / 1.65;
      this.playerRig.upgradeRing.visible = true;
      this.playerRig.upgradeRing.scale.setScalar(0.8 + p * 3.1);
      this.playerRig.upgradeRingMat.opacity = Math.max(0, (1 - p) * 0.9);
      this.playerRig.upgradeRing.rotation.z += dt * 1.8;
      if (this.upgradeAuraTimer <= 0) this.playerRig.upgradeRing.visible = false;
    }

    // Periodic live 3D Agro-Farm growth & Samarkand seasonal world updates
    const saveSnap = this.callbacks.getSave();
    const curSeason = saveSnap.season ?? 'spring';
    const curPlots = saveSnap.farmPlots ?? createDefaultFarmPlots();
    this.samarkandWorld.update(this.elapsed, curPlots, curSeason);
    this.expandedWorld.update(
      this.elapsed,
      this.camera.position.x,
      this.camera.position.z,
      this.timeOfDay,
      saveSnap.openedTreasures ?? [],
    );
    this.livingCity.update(
      dt,
      this.elapsed,
      this.timeOfDay,
      this.playerMode === 'on_foot' ? this.footX : this.px,
      this.playerMode === 'on_foot' ? this.footZ : this.pz,
      curPlots,
    );
    if (this.photoFlash > 0) {
      this.photoFlash = Math.max(0, this.photoFlash - dt * 2.4);
    }

    // Update AquaLux Car Wash, Airport Jet & Runway, Hospital/Ambulances, Gym, Football & Traffic Signs
    if (this.carWashState.phase !== 'idle' && this.carWashState.phase !== 'done') {
      const washRes = stepCarWash(this.carWashState, dt);
      this.carWashState = washRes.next;
      this.washAudioCooldown -= dt;
      if (this.washAudioCooldown <= 0) {
        this.washAudioCooldown = 1.1;
        this.audio.playCarWashSpray();
      }
      if (washRes.finishedNow) {
        this.carDirt = 0;
        this.spawnBurst(CAR_WASH_ZONE.x, 2.2, CAR_WASH_ZONE.z, 24, _cTeal, 5.5);
        this.pushFloatingText('TOZA & YARQIRAGAN!', 'score');
        this.showToast('Mashinangiz yarqirab tozalandi! ✨', 'teal');
        this.carWashState = createIdleCarWashState();
      }
    } else if (this.playerMode === 'driving') {
      const speedKmh = Math.abs(this.speed) * 3.6;
      this.carDirt = computeDirtAccumulation(this.carDirt, speedKmh, this.weather === 'rain', dt);
      if (this.speedViolationCooldown > 0) this.speedViolationCooldown -= dt;
      const limit = getSpeedLimitAt(this.px, this.pz);
      const viol = evaluateTrafficViolation(speedKmh, limit, this.speedViolationCooldown);
      if (viol.violation) {
        this.speedViolationCooldown = 14;
        this.fineFlash = 1.0;
        this.callbacks.onSaveUpdate((prev) => ({
          ...prev,
          money: Math.max(0, prev.money - viol.fine),
          finesCount: (prev.finesCount ?? 0) + 1,
        }));
        this.showToast(`Tezlik oshirildi (+${viol.excessKmh} km/soat): -${formatSom(viol.fine)}`, 'warn');
        this.audio.playWarningBeep?.();
      }
    }

    // Step ambulance emergency mission checkpoints
    if (this.ambulanceMission) {
      const tx = this.ambulanceMission.stage === 'to_patient' ? this.ambulanceMission.pickupX : this.ambulanceMission.dropoffX;
      const tz = this.ambulanceMission.stage === 'to_patient' ? this.ambulanceMission.pickupZ : this.ambulanceMission.dropoffZ;
      if (Math.hypot(this.px - tx, this.pz - tz) < 16) {
        if (this.ambulanceMission.stage === 'to_patient') {
          this.ambulanceMission.stage = 'to_hospital';
          this.setCustomGps({ x: this.ambulanceMission.dropoffX, z: this.ambulanceMission.dropoffZ, label: 'Shifoxona (103) Qabulxona' });
          this.audio.playAmbulanceChime();
          this.showToast(`Bemor ${this.ambulanceMission.patientName} mashinada! Kasalxonaga olib boring`, 'teal');
        } else {
          const rew = this.ambulanceMission.reward;
          this.callbacks.onSaveUpdate((prev) => ({
            ...prev,
            money: prev.money + rew,
            xp: (prev.xp ?? 0) + 90,
          }));
          this.ambulanceMission = null;
          this.setCustomGps(null);
          this.confettiId += 1;
          this.audio.playGoalCheer();
          this.pushFloatingText(`+${formatSom(rew)}`, 'money');
          this.showToast(`Bemor xavfsiz yetkazildi! +${formatSom(rew)}`, 'gold');
        }
      }
    }

    // Step football ball physics + detect proximity kick & goal
    const ballRes = stepFootballBall(this.footballState, dt);
    this.footballState = ballRes.next;
    if (ballRes.scoredTeam) {
      this.confettiId += 1;
      this.audio.playGoalCheer();
      this.mpClient?.emitFootballGoal(ballRes.scoredTeam);
      this.callbacks.onSaveUpdate((prev) => ({ ...prev, xp: (prev.xp ?? 0) + 60 }));
      this.pushFloatingText(ballRes.scoredTeam === 'blue' ? 'GOOOL! KO‘K!' : 'GOOOL! QIZIL!', 'score');
      this.showToast(`GOOOL! Hisob: ${this.footballState.scoreBlue} : ${this.footballState.scoreRed}`, 'gold');
    }
    this.facilities.update(dt, this.elapsed, this.timeOfDay, this.carWashState.phase, this.footballState);
    if (this.planeAudioCooldown > 0) this.planeAudioCooldown -= dt;
    else {
      const planeDist = this.facilities.getPlaneDistanceTo(this.px, this.pz);
      if (planeDist < 120) {
        this.planeAudioCooldown = 5.5;
        this.audio.playAirplanePass(Math.max(0.01, (1 - planeDist / 120) * 0.055));
      }
    }

    // === Crime, Cartoon Knockdown, Arrest, Transport & Prison Loop ===
    if (this.npcHitCooldown > 0) this.npcHitCooldown -= dt;
    if (
      this.playerMode === 'driving' &&
      Math.abs(this.speed) > 4.5 &&
      this.npcHitCooldown <= 0 &&
      this.prisonState.stage === 'none'
    ) {
      const hitSlot = this.waitingSlots.find(
        (s) => s.actor.group.visible && Math.hypot(this.px - s.actor.group.position.x, this.pz - s.actor.group.position.z) < 2.9,
      );
      if (hitSlot) {
        this.npcHitCooldown = 6;
        this.triggerCrime('serious', 'Piyodani urib yuborish', {
          x: hitSlot.actor.group.position.x,
          z: hitSlot.actor.group.position.z,
        });
      }
    }

    if (this.prisonState.stage === 'wanted') {
      this.prisonState.stageTimer += dt;
      // Arrest once wanted timer catches up or player is right beside a YPX post/police unit
      const nearPolice =
        YPX_INTERSECTION_POSTS.some((p) => Math.hypot(this.px - p.x, this.pz - p.z) < 12) ||
        this.policeUnits.some((u) => Math.hypot(this.px - u.x, this.pz - u.z) < 14);
      if (this.prisonState.stageTimer > 7.5 || (this.prisonState.stageTimer > 1.8 && nearPolice)) {
        this.prisonState = startArrestSequence(this.prisonState);
        this.speed = 0;
        const ax = this.playerMode === 'on_foot' ? this.footX : this.px;
        const az = this.playerMode === 'on_foot' ? this.footZ : this.pz;
        const pu = this.arrestPoliceUnit ?? this.policeUnits[0] ?? null;
        if (pu) {
          pu.x = ax + 3.4;
          pu.z = az;
          pu.heading = Math.atan2(ax - pu.x, az - pu.z);
          pu.rig.root.position.set(pu.x, 0, pu.z);
          pu.rig.root.rotation.y = pu.heading;
          this.arrestPoliceUnit = pu;
        }
        this.arrestStartCarX = pu ? pu.x : ax;
        this.arrestStartCarZ = pu ? pu.z : az;
        // Stand player outside right next to police car for visible handcuffing
        this.footX = ax;
        this.footZ = az;
        this.playerAvatar.group.position.set(this.footX, 0, this.footZ);
        this.playerAvatar.group.visible = true;
        this.playerMode = 'on_foot';
        this.audio.playHandcuffClick();
        this.pushFloatingText('SHIQ! Kishanlandi!', 'warn');
        this.showToast('Politsiya sizni qo‘lga oldi! Qo‘llarga kishan solindi!', 'warn');
      }
    } else if (this.prisonState.stage !== 'none') {
      const pRes = stepPrisonState(this.prisonState, dt);
      this.prisonState = pRes.next;
      const pu = this.arrestPoliceUnit ?? this.policeUnits[0] ?? null;

      if (this.prisonState.stage === 'arresting') {
        // Handcuffed posture + visible YPX officer gripping player's arm & escorting side-by-side to police vehicle!
        const t = Math.min(1, this.prisonState.stageTimer / 2.8);
        const startX = pu ? pu.x - 3.4 : this.footX;
        const startZ = pu ? pu.z : this.footZ;
        const carDoorX = pu ? pu.x - 1.1 : this.footX;
        const carDoorZ = pu ? pu.z : this.footZ;
        const walkX = THREE.MathUtils.lerp(startX, carDoorX, Math.max(0, (t - 0.18) / 0.82));
        const walkZ = THREE.MathUtils.lerp(startZ, carDoorZ, Math.max(0, (t - 0.18) / 0.82));
        this.footX = walkX;
        this.footZ = walkZ;
        const stride = Math.sin(this.elapsed * 9.5) * 0.45;
        this.playerAvatar.group.visible = true;
        this.playerAvatar.group.position.set(walkX, 0, walkZ);
        this.playerAvatar.group.rotation.y = Math.PI / 2;
        this.playerAvatar.leftLeg.rotation.x = stride;
        this.playerAvatar.rightLeg.rotation.x = -stride;
        this.playerAvatar.leftArm.rotation.x = 0.68;
        this.playerAvatar.rightArm.rotation.x = 0.68;
        this.playerAvatar.leftArm.rotation.z = -0.34;
        this.playerAvatar.rightArm.rotation.z = 0.34;

        if (this.arrestOfficer) {
          this.arrestOfficer.group.visible = true;
          this.arrestOfficer.group.position.set(walkX + 0.32, 0, walkZ + 0.72);
          this.arrestOfficer.group.rotation.y = Math.PI / 2;
          // Officer's left arm reaches across & holds player's cuffed arm!
          this.arrestOfficer.leftArm.rotation.x = -0.95;
          this.arrestOfficer.leftArm.rotation.z = 0.55;
          this.arrestOfficer.rightArm.rotation.x = stride * 0.4;
          this.arrestOfficer.leftLeg.rotation.x = -stride;
          this.arrestOfficer.rightLeg.rotation.x = stride;
          this.arrestOfficer.torso.position.y = 1.12 + Math.sin(this.elapsed * 3.6) * 0.018;
          this.arrestOfficer.head.rotation.y = Math.sin(this.elapsed * 2.1) * 0.25;
          this.arrestOfficer.radioLedMat.color.setHex(Math.sin(this.elapsed * 8) > 0 ? 0x22c55e : 0xef4444);
          this.arrestOfficer.cuffRing.visible = true;
        }
      }

      if (pRes.enteredTransport) {
        this.playerAvatar.group.visible = false; // Seated INSIDE police car!
        if (this.arrestOfficer) this.arrestOfficer.group.visible = false;
        this.showToast('Sizni politsiya mashinasiga solib, Qamoqxonaga olib ketishmoqda...', 'warn');
      }
      if (this.prisonState.stage === 'transporting') {
        const t = Math.min(1, this.prisonState.stageTimer / 5.2);
        const targetX = PRISON_ZONE.gateX;
        const targetZ = PRISON_ZONE.gateZ - 6;
        const carX = THREE.MathUtils.lerp(this.arrestStartCarX, targetX, t);
        const carZ = THREE.MathUtils.lerp(this.arrestStartCarZ, targetZ, t);
        if (pu) {
          const dx = targetX - pu.x;
          const dz = targetZ - pu.z;
          pu.x = carX;
          pu.z = carZ;
          pu.heading = Math.atan2(dx, dz);
          pu.mode = 'chase';
          pu.rig.root.position.set(pu.x, 0, pu.z);
          pu.rig.root.rotation.y = pu.heading;
        }
        this.px = carX;
        this.pz = carZ;
        this.footX = carX;
        this.footZ = carZ;
        this.speed = 0;
      }
      if (pRes.enteredEscort) {
        const cell = PRISON_ZONE.cellPositions[this.prisonState.cellIndex];
        this.px = cell.x;
        this.pz = cell.z;
        this.footX = cell.x;
        this.footZ = cell.z;
        this.playerAvatar.group.visible = true;
        this.playerAvatar.group.position.set(cell.x, 0, cell.z);
        this.playerMode = 'on_foot';
        this.audio.playCellDoorClang();
        this.showToast('Qo‘riqchi sizni kameraga olib kirmoqda...', 'warn');
      }
      if (pRes.enteredJail) {
        this.audio.playCellDoorClang();
        this.pushFloatingText('Kamera yopildi!', 'warn');
      }
      if (this.prisonState.stage === 'jailed') {
        // Visibly SEATED inside the prison cell with gentle breathing/head sway!
        this.playerAvatar.group.visible = true;
        this.playerAvatar.group.position.set(this.footX, -0.34 + Math.sin(this.elapsed * 2.0) * 0.012, this.footZ);
        this.playerAvatar.group.rotation.y = Math.sin(this.elapsed * 0.7) * 0.28 + (this.footX < PRISON_ZONE.x ? Math.PI / 2 : -Math.PI / 2);
        this.playerAvatar.leftLeg.rotation.x = -1.35;
        this.playerAvatar.rightLeg.rotation.x = -1.35;
        this.playerAvatar.leftArm.rotation.x = -0.55;
        this.playerAvatar.rightArm.rotation.x = -0.55;
      }
      if (pRes.releasedNow) {
        this.px = PRISON_ZONE.spawnOutX;
        this.pz = PRISON_ZONE.spawnOutZ;
        this.footX = PRISON_ZONE.spawnOutX;
        this.footZ = PRISON_ZONE.spawnOutZ - 4;
        this.playerAvatar.leftLeg.rotation.x = 0;
        this.playerAvatar.rightLeg.rotation.x = 0;
        this.playerAvatar.leftArm.rotation.z = 0;
        this.playerAvatar.rightArm.rotation.z = 0;
        this.playerAvatar.group.position.set(this.footX, 0, this.footZ);
        this.playerMode = 'driving';
        if (this.arrestOfficer) this.arrestOfficer.group.visible = false;
        if (pu) pu.mode = 'patrol';
        this.audio.playReleaseChime();
        this.confettiId += 1;
        this.pushFloatingText('Ozodlik!', 'score');
        this.showToast('Jazo muddati tugadi — ozod qilindingiz!', 'teal');
      }
    }

    const cellDoorOpen = this.prisonState.stage === 'escorting' || this.prisonState.stage === 'released';
    this.prisonWorld.update(
      dt,
      this.elapsed,
      this.timeOfDay,
      this.prisonState.cellIndex,
      cellDoorOpen,
      this.prisonState.escapeAlert,
    );
    const parkNightFactor =
      this.timeOfDay === 'night' ? 1 : this.timeOfDay === 'sunset' ? 0.5 : this.timeOfDay === 'sunrise' ? 0.25 : 0;
    this.parkAndSpainWorld.update(dt, this.elapsed, parkNightFactor);
    this.dubaiWorld.update(dt, this.elapsed, parkNightFactor);
    this.dubaiExpandedWorld.update(dt, this.elapsed, parkNightFactor);
    this.tashkentDistrictsWorld.update(dt, this.elapsed, activePx, activePz, parkNightFactor);
    this.ultraRealism.update(
      dt,
      this.elapsed,
      activePx,
      activePz,
      this.weatherAccum.rainLevel,
      parkNightFactor,
      this.isInAnyInterior() || this.flightState.phase !== 'idle',
    );

    // Step Ustaxona auto-repair FSM, SFX, sparks, and progressive dent restoration
    if (this.carRepairState.phase !== 'idle' && this.carRepairState.phase !== 'done') {
      const repRes = stepAutoRepair(this.carRepairState, dt);
      this.carRepairState = repRes.next;
      this.repairSfxCooldown -= dt;
      if (this.carRepairState.phase === 'hammering' && this.repairSfxCooldown <= 0) {
        this.repairSfxCooldown = 0.45;
        this.audio.playRepairHammer();
        this.spawnBurst(AUTO_REPAIR_ZONE.x + (Math.random() - 0.5) * 2.2, 1.5, AUTO_REPAIR_ZONE.z + (Math.random() - 0.5) * 2.8, 6, _cSpark, 4.2);
      } else if (this.carRepairState.phase === 'welding' && this.repairSfxCooldown <= 0) {
        this.repairSfxCooldown = 0.25;
        this.audio.playRepairWeld();
        this.spawnBurst(AUTO_REPAIR_ZONE.x + (Math.random() - 0.5) * 2.4, 1.45, AUTO_REPAIR_ZONE.z + (Math.random() - 0.5) * 2.6, 10, _cTeal, 5.2);
      } else if (this.carRepairState.phase === 'painting' && this.repairSfxCooldown <= 0) {
        this.repairSfxCooldown = 0.36;
        this.audio.playRepairSpray();
      }
      // Smoothly pull out dents as body work + painting progress!
      const healFactor = Math.max(0, 1 - dt * (this.carRepairState.phase === 'painting' ? 1.8 : 0.72));
      this.carDamage.front *= healFactor;
      this.carDamage.rear *= healFactor;
      this.carDamage.left *= healFactor;
      this.carDamage.right *= healFactor;
      this.carDamage.overall = Math.round(
        Math.min(
          100,
          ((this.carDamage.front * 0.32 + this.carDamage.rear * 0.24 + this.carDamage.left * 0.22 + this.carDamage.right * 0.22) * 0.65 +
            Math.max(this.carDamage.front, this.carDamage.rear, this.carDamage.left, this.carDamage.right) * 0.45) * 100,
        ),
      );
      if (repRes.finishedNow) {
        this.carDamage = createCleanCarDamage();
        this.carDirt = Math.max(0, this.carDirt - 40);
        this.spawnBurst(AUTO_REPAIR_ZONE.x, 2.0, AUTO_REPAIR_ZONE.z, 26, _cSpark, 6.0);
        this.audio.playReleaseChime();
        this.showToast('Mashina yangidek tuzatildi! ✨', 'gold');
        this.carRepairState = createIdleRepairState();
        this.emitHud();
      }
    }
    this.autoRepairWorld.update(dt, this.elapsed, this.timeOfDay, this.carRepairState.phase, this.carDamage.overall > 0);

    // Update bouncing crash debris shards
    for (let i = this.debrisPool.length - 1; i >= 0; i -= 1) {
      const d = this.debrisPool[i];
      d.life += dt;
      d.vy -= 14 * dt;
      d.mesh.position.x += d.vx * dt;
      d.mesh.position.y += d.vy * dt;
      d.mesh.position.z += d.vz * dt;
      if (d.mesh.position.y <= 0.08) {
        d.mesh.position.y = 0.08;
        d.vy = Math.abs(d.vy) * 0.36;
        d.vx *= 0.72;
        d.vz *= 0.72;
      }
      d.mesh.rotation.x += d.rx * dt;
      d.mesh.rotation.z += d.rz * dt;
      if (d.life >= d.maxLife) {
        this.scene.remove(d.mesh);
        d.mesh.geometry.dispose();
        (d.mesh.material as THREE.Material).dispose();
        this.debrisPool.splice(i, 1);
      }
    }

    // Persistent engine hood steam when front is crumpled or overall damage >= 45%
    if (this.carDamage.front > 0.35 || this.carDamage.overall >= 45) {
      this.hoodSteamCooldown -= dt;
      if (this.hoodSteamCooldown <= 0) {
        this.hoodSteamCooldown = 0.22;
        const cfx = Math.sin(this.heading);
        const cfz = Math.cos(this.heading);
        this.spawnSmoke(this.px + cfx * 1.45, 1.15 + this.autoRepairWorld.getCarLiftY(), this.pz + cfz * 1.45, 0.75);
      }
    }

    // Update Bus Stops, School Teacher NPC, Salon & Animated City Bus
    const busDur = 2.6;
    const busProg = this.busRideActive ? Math.min(1, this.busRideTimer / busDur) : 0;
    this.lifeSimProps.update(dt, this.elapsed, busProg);

    if (this.busRideActive) {
      this.busRideTimer += dt;
      if (this.busRideTimer >= busDur) {
        const stop = BUS_STOPS.find((s) => s.id === this.busRideTargetId);
        if (stop) {
          this.px = stop.x;
          this.pz = stop.z + 5.5;
          this.footX = this.px;
          this.footZ = this.pz;
          this.heading = stop.heading;
          this.speed = 0;
          if (this.isInAnyInterior()) {
            this.exitInterior();
          }
          this.showToast(`Avtobus yetib keldi: ${stop.name}`, 'gold');
        }
        this.busRideActive = false;
        this.busRideTargetId = null;
        this.busRideTimer = 0;
        this.lifeSimProps.stopBus();
        this.emitHud();
      }
    }

    if (this.isSleeping) {
      const sleepDur = 2.8;
      this.sleepTimer += dt;
      const p = Math.min(1, this.sleepTimer / sleepDur);
      const stepIdx = Math.floor(p * 4);
      if (stepIdx !== this.sleepLastStep) {
        this.sleepLastStep = stepIdx;
        const order: TimeOfDay[] = ['sunset', 'night', 'sunrise', 'day'];
        this.timeOfDay = order[Math.min(order.length - 1, stepIdx)];
        this.applyAtmosphere();
      }
      if (this.sleepTimer >= sleepDur) {
        this.isSleeping = false;
        this.sleepTimer = 0;
        this.timeOfDay = 'day';
        this.applyAtmosphere();
        this.callbacks.onSaveUpdate((prev) => ({
          ...applySleepRecovery(prev),
          energyBoostTrips: Math.max(prev.energyBoostTrips ?? 0, 3),
        }));
        this.pushFloatingText('Energiya 100%!', 'hp');
        this.triggerConfetti();
        this.showToast('Xayrli tong! Energiya va sog‘liq tiklandi.', 'gold');
        this.emitHud();
      }
    }

    this.farmStepTimer += dt;
    if (this.farmStepTimer >= 0.65) {
      const fdt = this.farmStepTimer;
      this.farmStepTimer = 0;
      const stepped = stepFarmPlots(curPlots, fdt, curSeason);
      if (stepped.changed) {
        this.callbacks.onSaveUpdate((prev) => ({ ...prev, farmPlots: stepped.plots }));
      }
    }

    if (this.phase === 'playing') {
      this.vitalsSyncTimer += dt;
      if (this.vitalsSyncTimer >= 2.5) {
        const vdt = this.vitalsSyncTimer;
        this.vitalsSyncTimer = 0;
        const moving = Math.abs(this.speed) > 1.5 || this.playerMode === 'on_foot';
        this.callbacks.onSaveUpdate((prev) => {
          const next = stepLifeVitals(prev.energy ?? 90, prev.hunger ?? 85, vdt, moving);
          return {
            ...prev,
            energy: Math.round(next.energy * 10) / 10,
            hunger: Math.round(next.hunger * 10) / 10,
          };
        });
      }
    }

    this.updateTraffic(dt);
    this.updatePoliceUnits(dt);
    this.updatePedestrians(dt);
    this.updateAiNpcs(this.elapsed);
    this.updateRoadside(dt);
    this.updateParticles(dt);
    this.updateWeatherParticles(dt);
    this.updateBeacons(this.elapsed);

    // Step Airplane Cabin Flight Sequence
    if (this.flightState.phase !== 'idle' && this.flightState.phase !== 'arrived') {
      const fRes = stepFlightState(this.flightState, dt);
      this.flightState = fRes.next;
      this.flightCabinWorld.update(dt, this.elapsed, this.flightState, this.timeOfDay);
      if (fRes.takeoffNow) {
        this.audio.playPlaneEngine?.();
        this.showToast('Samolyot havoga ko‘tarilmoqda! Kamarlarni taqing!', 'gold');
      } else if (fRes.landingNow) {
        this.showToast(`${this.flightState.destinationName} aeroportiga qo‘nish boshlandi!`, 'teal');
      }
      if (fRes.arrivedNow) {
        const destId = this.flightState.destinationId;
        this.flightState = createIdleFlightState();
        this.flightCabinWorld.group.visible = false;
        this.fastTravelTo(destId);
      }
    }

    if (this.phase === 'playing') {
      if (this.carAnim) {
        const anim = this.carAnim;
        const step = stepCarInteraction(this.carFsm, dt);
        this.carFsm = step.next;
        this.riggedChar.play(step.next.animationName, 0.14);
        this.riggedChar.update(dt);

        for (const ev of step.events) {
          if (ev === 'door_open') {
            this.doorsOpen = true;
            this.audio.playDoorSwing(true);
            this.audio.playDoorCreak();
            this.mpClient?.sendDoor('car_door', true);
          } else if (ev === 'door_close') {
            this.doorsOpen = false;
            this.audio.playDoorSwing(false);
            this.mpClient?.sendDoor('car_door', false);
          } else if (ev === 'engine_start') {
            this.audio.playEngineStart();
            this.audio.setCabinAudio(this.cameraMode === 'interior');
          } else if (ev === 'entered') {
            this.playerAvatar.group.visible = false;
            this.playerMode = 'driving';
            this.carAnim = null;
            this.showToast('Mashinaga o‘tirdingiz! Dvigatel ishga tushdi.', 'gold');
            this.emitHud();
          } else if (ev === 'exited') {
            this.playerMode = 'on_foot';
            this.audio.setCabinAudio(false);
            this.carAnim = null;
            this.showToast('Mashinadan tushdingiz · WASD yurish, [L] 360° qarash', 'teal');
            this.emitHud();
          }
        }

        // Smooth position interpolation during entering / exiting motion phases
        if (this.carFsm.state === 'entering_car' || this.carFsm.state === 'exiting_car') {
          const t = Math.min(1, this.carFsm.progress);
          const eased = 1 - (1 - t) * (1 - t);
          this.footX = anim.startX + (anim.endX - anim.startX) * eased;
          this.footZ = anim.startZ + (anim.endZ - anim.startZ) * eased;
          this.playerAvatar.group.position.set(this.footX, Math.sin(t * Math.PI) * 0.14, this.footZ);
          this.playerAvatar.group.visible = this.carFsm.state === 'exiting_car' || t < 0.88;
        }
        this.updateCameraOnFoot(dt);
        if (this.carFsm.state !== 'starting_engine') {
          this.audio.updateEngine(0, false, false);
        }
      } else if (this.playerMode === 'driving') {
        this.audio.setCabinAudio(this.cameraMode === 'interior');
        if (this.mafiaStage === 'idle' || this.mafiaStage === 'caught' || this.mafiaStage === 'completed') {
          this.mafiaOfferTimer -= dt;
          if (this.mafiaOfferTimer <= 0) {
            this.triggerMafiaOffer();
          }
        }
        if (this.hitstopTimer > 0) {
          this.hitstopTimer -= dt;
        } else if (!this.avatarOrbit) {
          this.updateDriving(dt);
        }
        if (this.avatarOrbit) {
          this.updateCameraOnFoot(dt);
        } else {
          this.updateCameraGameplay(dt);
        }
      } else if (this.playerMode === 'on_foot') {
        if (!this.avatarOrbit) this.updateOnFoot(dt);
        this.updateCameraOnFoot(dt);
        this.audio.updateEngine(0, false, false);
      } else {
        this.updateInterior(dt);
        this.updateCameraInterior(dt);
        this.audio.updateEngine(0, false, false);
      }

      // Override camera cleanly for cinematic Police Transport, Prison Cell, and 3D Airplane Cabin!
      if (this.flightState.phase !== 'idle' && this.flightState.phase !== 'arrived') {
        const pose = this.flightCabinWorld.getCameraPose(
          this.flightState.cabinView,
          this.elapsed,
          this.flightState.turbulence,
        );
        this.camera.position.copy(pose.pos);
        this.camera.lookAt(pose.look);
      } else if (this.prisonState.stage === 'transporting' && this.arrestPoliceUnit) {
        const pu = this.arrestPoliceUnit;
        const backX = pu.x - Math.sin(pu.heading) * 11;
        const backZ = pu.z - Math.cos(pu.heading) * 11;
        this.camPos.lerp(new THREE.Vector3(backX, 5.2, backZ), Math.min(1, dt * 5));
        this.camera.position.copy(this.camPos);
        this.camera.lookAt(pu.x, 1.4, pu.z);
      } else if (this.prisonState.stage === 'jailed') {
        // Frame the seated player inside the barred prison cell from the corridor
        const viewSide = this.footX < PRISON_ZONE.x ? 1 : -1;
        this.camera.position.set(this.footX + viewSide * 5.6, 2.55, this.footZ + 1.2);
        this.camera.lookAt(this.footX, 0.95, this.footZ);
      }

      // Smoothly sync position & update remote multiplayer avatars
      this.updateRemotePlayers(dt);
      this.mpClient?.sendMove({
        x: this.playerMode === 'driving' ? this.px : this.footX,
        y: 0,
        z: this.playerMode === 'driving' ? this.pz : this.footZ,
        yaw: this.playerMode === 'driving' ? this.heading : this.footYaw,
        mode: this.playerMode,
        outfit: this.callbacks.getSave().activeOutfit ?? 'classic_dark',
        carId: this.currentCarId,
        cartCount: this.cartCount,
      });
    } else if (this.phase === 'title') {
      this.updateTitleFlyover();
      this.audio.updateEngine(0, false, false);
    } else {
      this.audio.updateEngine(0, false, false);
    }

    this.routeRecomputeTimer += dt;
    if (this.routeRecomputeTimer >= 0.14) {
      this.routeRecomputeTimer = 0;
      this.refreshRoute();
    }

    if (this.caption && this.elapsed > this.captionExpire) {
      this.caption = null;
    }
    if (this.toast && this.elapsed > this.toastExpire) {
      this.toast = null;
    }

    const activeScene = this.getCurrentInteriorHandle()?.scene ?? this.scene;
    this.renderer.render(activeScene, this.camera);

    this.hudTimer += dt;
    if (this.hudTimer >= 0.1) {
      this.hudTimer = 0;
      this.emitHud();
      this.drawMinimap();
    }

    this.scheduleNextTick();
  };

  private updateDriving(dt: number): void {
    const curSave = this.callbacks.getSave();
    const baseCar = CAR_MAP[this.currentCarId] ?? CAR_MAP.matiz;
    const tuned = getTunedCarStats(baseCar, curSave.carUpgrades?.[this.currentCarId]);
    const energyMult = (curSave.energyBoostTrips ?? 0) > 0 ? 1.15 : 1.0;
    const car = {
      ...baseCar,
      ...tuned,
      maxSpeed: tuned.maxSpeed * energyMult,
      accel: tuned.accel * energyMult,
    };
    const fwdInput =
      (this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0) -
      (this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0) +
      this.touch.throttle;
    const steerInput =
      (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0) -
      (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0) +
      this.touch.steer;
    const handbrake = this.keys.has('Space') || this.touch.drift;

    let clampedFwd = Math.max(-1, Math.min(1, fwdInput));
    const clampedSteer = Math.max(-1, Math.min(1, steerInput));
    const weatherGrip = this.weather === 'snow' ? 0.68 : this.weather === 'rain' ? 0.84 : 1.0;

    // Skip manual driving while car is strapped to the tow truck flatbed
    const lockedByTow =
      (this.roadside.stage === 'working' && this.roadside.serviceType === 'tow') ||
      this.roadside.stage === 'towing' ||
      this.roadside.stage === 'unloading';
    if (lockedByTow) {
      this.speed = 0;
      return;
    }

    // Fuel consumption & empty tank stall
    this.fuelEmptyWarnCooldown = Math.max(0, this.fuelEmptyWarnCooldown - dt);
    if (this.fuel <= 0) {
      if (!this.fuelWasEmpty) {
        this.fuelWasEmpty = true;
        this.audio.playEngineStall();
        this.showToast('Benzin tugadi! Telefon orqali yordam chaqiring!', 'warn');
        this.pushFloatingText('Benzin tugadi!', 'warn');
        this.callbacks.onSaveUpdate((prev) => ({ ...prev, fuel: 0 }));
        this.emitHud();
      } else if (clampedFwd !== 0 && this.fuelEmptyWarnCooldown <= 0) {
        this.fuelEmptyWarnCooldown = 3.8;
        this.showToast('Benzin tugadi! Telefon orqali yordam chaqiring!', 'warn');
      }
      clampedFwd = 0;
    } else if (Math.abs(this.speed) > 0.6) {
      this.fuel = consumeFuel(this.fuel, Math.abs(this.speed), dt);
      this.fuelSyncTimer += dt;
      if (this.fuelSyncTimer > 1.8) {
        this.fuelSyncTimer = 0;
        this.callbacks.onSaveUpdate((prev) => ({ ...prev, fuel: this.fuel }));
      }
    }

    if (clampedFwd > 0) {
      if (this.speed < 0) {
        this.speed += car.brake * weatherGrip * dt;
      } else {
        const powerFalloff = 1 - Math.pow(Math.min(1, this.speed / car.maxSpeed), 1.65) * 0.55;
        this.speed += car.accel * (0.9 + weatherGrip * 0.1) * clampedFwd * powerFalloff * dt;
      }
    } else if (clampedFwd < 0) {
      if (this.speed > 0.5) {
        this.speed -= car.brake * weatherGrip * (-clampedFwd) * dt;
      } else {
        this.speed += car.accel * 0.55 * clampedFwd * dt;
      }
    } else {
      const drag = Math.abs(this.speed) < 0.25 ? 8 : 5.2 * weatherGrip;
      if (this.speed > 0) this.speed = Math.max(0, this.speed - drag * dt);
      else if (this.speed < 0) this.speed = Math.min(0, this.speed + drag * dt);
    }

    if (handbrake) {
      const hbDrag = 11.5 * weatherGrip;
      if (this.speed > 0) this.speed = Math.max(0, this.speed - hbDrag * dt);
      else if (this.speed < 0) this.speed = Math.min(0, this.speed + hbDrag * dt);
    }

    this.speed = Math.max(-car.maxSpeed * 0.42, Math.min(car.maxSpeed, this.speed));

    this.steerAngle = THREE.MathUtils.damp(this.steerAngle, clampedSteer * 0.52, 10, dt);
    const speedFactor = Math.min(1, Math.abs(this.speed) / 6.5);
    const reverseSign = this.speed >= -0.1 ? 1 : -1;
    const driftTurnBoost = handbrake && Math.abs(this.speed) > 7 ? 1.55 : 1.0;
    const turnRate = clampedSteer * car.handling * speedFactor * driftTurnBoost * reverseSign;
    this.heading += turnRate * dt;

    const wetSlip = this.weather === 'snow' ? 0.18 : this.weather === 'rain' ? 0.08 : 0;
    const targetLat =
      handbrake && Math.abs(this.speed) > 6
        ? clampedSteer * this.speed * (0.34 + wetSlip)
        : clampedSteer * this.speed * wetSlip;
    this.lateralVel = THREE.MathUtils.damp(this.lateralVel, targetLat, handbrake ? 3.2 : 8.0 * weatherGrip, dt);
    this.isDrifting =
      (handbrake && Math.abs(this.speed) > 8 && Math.abs(clampedSteer) > 0.1) ||
      (this.weather === 'snow' && Math.abs(this.lateralVel) > 2.2);

    if (this.isDrifting) {
      this.driftCharge = Math.min(1, this.driftCharge + dt * 0.45);
      this.driftTimer += dt;
      if (this.driftTimer > 0.9 && this.ridingJob) {
        this.ridingJob.goodDriftCount += 1;
        this.driftTimer = 0;
        if (this.driftWarnCooldown <= 0) {
          this.driftWarnCooldown = 11;
          const dLine = pickDialogueLine(this.ridingJob.profile.driftLines);
          this.sayLine(this.ridingJob.profile, dLine, 'happy');
        }
      }
      const backX = this.px - Math.sin(this.heading) * (car.length * 0.42);
      const backZ = this.pz - Math.cos(this.heading) * (car.length * 0.42);
      this.spawnSmoke(backX + Math.cos(this.heading) * 0.65, 0.18, backZ - Math.sin(this.heading) * 0.65, 0.85);
      this.spawnSmoke(backX - Math.cos(this.heading) * 0.65, 0.18, backZ + Math.sin(this.heading) * 0.65, 0.85);
    } else {
      this.driftCharge = Math.max(0, this.driftCharge - dt * 0.18);
      this.driftTimer = 0;
    }

    const fx = Math.sin(this.heading);
    const fz = Math.cos(this.heading);
    const rx = Math.cos(this.heading);
    const rz = -Math.sin(this.heading);

    const nextX = this.px + (fx * this.speed + rx * this.lateralVel) * dt;
    const nextZ = this.pz + (fz * this.speed + rz * this.lateralVel) * dt;

    const col = resolveBuildingCollisions(nextX, nextZ, car.width * 0.68, this.world.colliders);
    if (col.collided && Math.abs(this.speed) > 4.2) {
      const impactStrength = Math.min(1, Math.abs(this.speed) / 28);
      const normX = col.x - nextX;
      const normZ = col.z - nextZ;
      const zone = detectImpactZone(this.heading, normX, normZ, this.speed >= 0 ? 1 : -1);
      this.carDamage = applyCrashDamage(this.carDamage, zone, impactStrength);
      this.crashWobbleTimer = 0.72;
      this.crashWobbleZone = zone;

      // Spawn sparks, debris shards, and smoke directly at exact contact wall face!
      const hitX =
        zone === 'front' ? col.x + fx * (car.length * 0.48) :
        zone === 'rear' ? col.x - fx * (car.length * 0.48) :
        zone === 'right' ? col.x + rx * (car.width * 0.5) : col.x - rx * (car.width * 0.5);
      const hitZ =
        zone === 'front' ? col.z + fz * (car.length * 0.48) :
        zone === 'rear' ? col.z - fz * (car.length * 0.48) :
        zone === 'right' ? col.z + rz * (car.width * 0.5) : col.z - rz * (car.width * 0.5);

      this.audio.playCrash(impactStrength);
      this.spawnBurst(hitX, 0.88, hitZ, 22, _cSpark, 7.2);
      this.spawnSmoke(hitX, 0.92, hitZ, 1.05);
      this.spawnCrashDebris(hitX, 0.85, hitZ, 8 + Math.round(impactStrength * 6));
      this.trauma = Math.min(1, this.trauma + 0.4 + impactStrength * 0.45);
      this.hitstopTimer = impactStrength > 0.35 ? 0.05 : 0;
      this.speed *= -0.28;
      if (this.ridingJob) this.ridingJob.roughDrivingCount += 1;
      this.showToast(
        `Pachoq! (${getImpactZoneLabelUz(zone)} · ${this.carDamage.overall}%) — Ustaxonaga boring!`,
        'warn',
      );
      this.emitHud();
    } else if (col.collided) {
      this.speed *= 0.6;
    }

    this.px = col.x;
    this.pz = col.z;

    // Red-light traffic camera fine enforcement!
    if (Math.abs(this.speed) * 3.6 > 10) {
      const movingEW = Math.abs(fx) > Math.abs(fz);
      for (const tl of TRAFFIC_LIGHT_INTERSECTIONS) {
        if (this.fineCooldowns.has(tl.id)) continue;
        const dist = Math.hypot(this.px - tl.x, this.pz - tl.z);
        if (dist < 8.5) {
          const isRed = movingEW ? this.currentSignal.ew === 'red' : this.currentSignal.ns === 'red';
          if (isRed) {
            this.triggerRedLightFine(tl.id);
            break;
          }
        }
      }
    }

    // Soft traffic car bump check (+ angry rival taxi honk & Uzbek scolding!)
    for (const tc of this.traffic) {
      const tx = tc.rig.root.position.x;
      const tz = tc.rig.root.position.z;
      const dx = this.px - tx;
      const dz = this.pz - tz;
      const dSq = dx * dx + dz * dz;
      if (dSq < 11.2 && dSq > 0.01) {
        const dist = Math.sqrt(dSq);
        const push = (3.35 - dist) * 0.65;
        this.px += (dx / dist) * push;
        this.pz += (dz / dist) * push;
        if (Math.abs(this.speed) > 4.5) {
          this.audio.playCrash(0.5);
          this.spawnBurst(this.px, 0.9, this.pz, 8, _cSpark, 5);
          this.trauma = Math.min(1, this.trauma + 0.25);
          this.speed *= 0.45;
        }
        if (tc.isTaxi) {
          this.triggerAngryTaxi(tc);
        }
      }
    }

    this.wheelSpin += (this.speed / 0.32) * dt;
    const targetPitch = -clampedFwd * (Math.abs(this.speed) < car.maxSpeed ? 0.045 : 0.015);
    const targetRoll = -clampedSteer * Math.min(1, Math.abs(this.speed) / 14) * (this.isDrifting ? 0.085 : 0.05);
    this.bodyPitch = THREE.MathUtils.damp(this.bodyPitch, targetPitch, 8, dt);
    this.bodyRoll = THREE.MathUtils.damp(this.bodyRoll, targetRoll, 9, dt);

    const idleBreath = Math.sin(this.elapsed * 12) * 0.008;
    const driveBounce = Math.abs(this.speed) > 0.8 ? Math.sin(this.elapsed * (8 + Math.abs(this.speed) * 0.32)) * 0.024 * Math.min(1, Math.abs(this.speed) / 14) : 0;
    let upgradeHop = 0;
    if (this.upgradeHopTimer > 0) {
      this.upgradeHopTimer = Math.max(0, this.upgradeHopTimer - dt);
      const hp = 1 - this.upgradeHopTimer / 0.52;
      upgradeHop = Math.sin(hp * Math.PI * 2) * (1 - hp) * 0.24;
    }
    let wobblePitch = 0;
    let wobbleRoll = 0;
    let repairBounce = 0;
    if (this.crashWobbleTimer > 0) {
      this.crashWobbleTimer = Math.max(0, this.crashWobbleTimer - dt);
      const decay = this.crashWobbleTimer / 0.72;
      const osc = Math.sin(this.elapsed * 42) * decay;
      if (this.crashWobbleZone === 'front') wobblePitch = -0.14 * osc;
      else if (this.crashWobbleZone === 'rear') wobblePitch = 0.14 * osc;
      else if (this.crashWobbleZone === 'left') wobbleRoll = -0.14 * osc;
      else wobbleRoll = 0.14 * osc;
    }
    if (this.carRepairState.phase === 'hammering') {
      repairBounce = Math.abs(Math.sin(this.elapsed * 18)) * 0.05;
    }
    const def = computeZoneDeformation(this.carDamage);
    const liftY = this.autoRepairWorld.getCarLiftY();
    this.playerRig.root.position.set(this.px, liftY, this.pz);
    this.playerRig.root.rotation.y = this.heading;
    this.playerRig.bodyGroup.scale.set(def.scaleX, def.scaleY, def.scaleZ);
    this.playerRig.bodyGroup.position.set(def.offsetX, idleBreath + driveBounce + upgradeHop + repairBounce, def.offsetZ);
    this.playerRig.bodyGroup.rotation.x = this.bodyPitch + def.tiltX + wobblePitch;
    this.playerRig.bodyGroup.rotation.z = this.bodyRoll + def.tiltZ + wobbleRoll;

    // Update dark crumpled dent creases on matching car panels
    this.ensureDentOverlays();
    if (this.dentOverlays) {
      const updatePanel = (m: THREE.Mesh, val: number) => {
        m.visible = val > 0.06;
        if (m.visible) {
          m.scale.setScalar(0.65 + val * 0.72);
          (m.material as THREE.MeshStandardMaterial).opacity = Math.min(0.92, val * 1.15);
        }
      };
      updatePanel(this.dentOverlays.front, this.carDamage.front);
      updatePanel(this.dentOverlays.rear, this.carDamage.rear);
      updatePanel(this.dentOverlays.left, this.carDamage.left);
      updatePanel(this.dentOverlays.right, this.carDamage.right);
    }

    for (const w of this.playerRig.wheels) w.rotation.x = this.wheelSpin;
    for (const p of this.playerRig.frontSteerPivots) p.rotation.y = this.steerAngle;
    if (this.playerRig.steeringWheel) this.playerRig.steeringWheel.rotation.z = this.steerAngle * 2.4;

    const speedRatio = Math.abs(this.speed) / Math.max(1, car.maxSpeed);
    const currentGear = Math.min(5, Math.max(1, Math.floor(speedRatio * 5) + 1));
    if (currentGear !== this.lastGear && Math.abs(this.speed) > 1.8) {
      if (currentGear > this.lastGear) {
        this.audio.playGearShift();
        this.gearPopTimer = 0.24;
      }
      this.gearShiftAnim = currentGear > this.lastGear ? 1 : -1;
      this.lastGear = currentGear;
    } else if (Math.abs(this.speed) <= 1.2) {
      this.lastGear = 1;
    }
    this.gearShiftAnim = THREE.MathUtils.damp(this.gearShiftAnim, 0, 7, dt);
    if (this.playerRig.gearShifter) {
      this.playerRig.gearShifter.rotation.x = this.gearShiftAnim * 0.28 + (this.speed < -0.5 ? -0.22 : 0.04 * (currentGear - 1));
      this.playerRig.gearShifter.rotation.z = (currentGear % 2 === 0 ? 1 : -1) * 0.08 * Math.min(1, Math.abs(this.speed) / 5);
    }
    if (this.gearPopTimer > 0) this.gearPopTimer = Math.max(0, this.gearPopTimer - dt);

    const turboLevel = getCarUpgrades(this.callbacks.getSave(), this.currentCarId).topSpeed;
    this.audio.updateEngine(speedRatio, this.isDrifting, true, car.enginePitch, turboLevel);
    this.audio.updateWeatherAudio(this.weather, true);

    if (clampedFwd > 0.2 && Math.random() < 0.34) {
      const exX = this.px - fx * (car.length * 0.52);
      const exZ = this.pz - fz * (car.length * 0.52);
      this.spawnSmoke(exX, 0.25, exZ, this.isDrifting ? 0.52 : 0.32);
    }

    // Dynamic 3D brake-light flare, animated exhaust flame scaling, wipers, turn signals, underglow & taxi halo!
    const isBraking = clampedFwd < -0.15 || (this.isDrifting && Math.abs(this.speed) > 5);
    const baseTail =
      this.timeOfDay === 'night' ? 1.9 : this.timeOfDay === 'sunset' || this.weather === 'rain' ? 1.2 : 0.55;
    for (const m of this.playerRig.taillightMats) {
      m.emissiveIntensity = isBraking ? 3.4 : baseTail;
    }
    if (this.playerRig.exhaustGlowMats) {
      const showFlame =
        this.gearPopTimer > 0 ||
        (clampedFwd > 0.45 && speedRatio > 0.22) ||
        (this.isDrifting && Math.abs(this.speed) > 5);
      const surge = this.gearPopTimer > 0 ? 1.55 : this.isDrifting ? 1.25 : 0.85 + speedRatio * 0.4;
      const flicker = showFlame ? (0.42 + Math.random() * 0.55) : 0;
      for (let i = 0; i < this.playerRig.exhaustGlowMats.length; i++) {
        this.playerRig.exhaustGlowMats[i].opacity = Math.min(1, flicker);
        const mesh = this.playerRig.exhaustFlameMeshes?.[i];
        if (mesh) {
          mesh.scale.set(0.85 + Math.random() * 0.4, surge * (0.75 + Math.random() * 0.5), 0.85 + Math.random() * 0.4);
        }
      }
    }
    // Animated turn signals + hazard flashers [G]!
    const blinkOn = Math.sin(this.elapsed * 10.5) > 0;
    if (this.playerRig.leftSignalMat && this.playerRig.rightSignalMat) {
      const leftOn = (this.hazardOn || clampedSteer > 0.25) && blinkOn;
      const rightOn = (this.hazardOn || clampedSteer < -0.25) && blinkOn;
      this.playerRig.leftSignalMat.emissiveIntensity = leftOn ? 3.2 : 0.12;
      this.playerRig.rightSignalMat.emissiveIntensity = rightOn ? 3.2 : 0.12;
    }
    // Animated windshield wipers sweeping in rain / snow!
    if (this.playerRig.frontWipers) {
      const wiperActive = this.weather === 'rain' || this.weather === 'snow';
      const wAngle = wiperActive ? Math.sin(this.elapsed * (this.weather === 'rain' ? 7.5 : 4.2)) * 0.62 + 0.12 : 0;
      for (const wp of this.playerRig.frontWipers) {
        wp.rotation.z = wAngle;
      }
    }
    // Subtle breathing glow on taxi roof halo & premium underglow!
    if (this.playerRig.taxiHaloMat) {
      const nightBoost = this.timeOfDay === 'night' ? 0.28 : 0.1;
      this.playerRig.taxiHaloMat.opacity = nightBoost + 0.16 * (0.5 + 0.5 * Math.sin(this.elapsed * 3.8));
    }
    if (this.playerRig.underglowMat) {
      if (this.playerRig.underglowMat.userData.rainbow) {
        this.playerRig.underglowMat.color.setHSL((this.elapsed * 0.45) % 1, 1, 0.55);
        this.playerRig.underglowMat.opacity = 0.42 + Math.sin(this.elapsed * 5) * 0.1;
      } else {
        const baseGlow = this.timeOfDay === 'night' ? 0.52 : this.timeOfDay === 'sunset' ? 0.34 : 0.22;
        this.playerRig.underglowMat.opacity = baseGlow + 0.16 * (0.5 + 0.5 * Math.sin(this.elapsed * 3.2));
      }
    }
    // Expanding golden horn shockwave ring!
    if (this.hornRingTimer > 0) {
      this.hornRingTimer = Math.max(0, this.hornRingTimer - dt);
      const p = 1 - this.hornRingTimer / 0.65;
      this.hornRing.position.set(this.px, 0.35, this.pz);
      this.hornRing.scale.setScalar(0.8 + p * 11.5);
      this.hornRingMat.opacity = (1 - p) * 0.82;
      if (this.hornRingTimer <= 0) this.hornRing.visible = false;
    }
    if (this.isDrifting && Math.abs(this.speed) > 7 && Math.random() < 0.48) {
      const spX = this.px - fx * (car.length * 0.38);
      const spZ = this.pz - fz * (car.length * 0.38);
      this.spawnBurst(spX, 0.18, spZ, 2, new THREE.Color(0xfbbf24), 4.4);
    }

    if (this.ridingJob) {
      this.ridingJob.elapsed += dt;
      this.speedWarnCooldown -= dt;
      this.driftWarnCooldown -= dt;
      this.chatCooldown -= dt;
      if (this.chatCooldown <= 0 && !this.caption && this.ridingJob.profile.chatLines?.length) {
        this.chatCooldown = 16;
        const chat = pickDialogueLine(this.ridingJob.profile.chatLines);
        this.sayLine(this.ridingJob.profile, chat, 'happy');
      }
      if (this.speed * 3.6 > 105 && this.speedWarnCooldown <= 0) {
        this.speedWarnCooldown = 14;
        const line = pickDialogueLine(this.ridingJob.profile.speedLines);
        this.sayLine(this.ridingJob.profile, line, 'hurry');
      }
      const dDist = Math.hypot(this.px - this.ridingJob.destination.x, this.pz - this.ridingJob.destination.z);
      if (dDist < 9.5 && Math.abs(this.speed) < 6) {
        this.completePassengerDropoff();
      }
    } else {
      const nearest = this.getNearestWaitingSlot();
      if (nearest) {
        const pDist = Math.hypot(this.px - nearest.job.pickup.x, this.pz - nearest.job.pickup.z);
        if (pDist < 7.5 && Math.abs(this.speed) < 5) {
          this.boardPassenger(nearest);
        }
      }
    }

    // Auto-pickup/dropoff Mafia suitcase if close enough & slow
    if (this.mafiaStage === 'to_pickup') {
      const md = Math.hypot(this.px - SERVICE_LOCATIONS.mafia_pickup.x, this.pz - SERVICE_LOCATIONS.mafia_pickup.z);
      if (md < 10 && Math.abs(this.speed) < 8) this.pickupMafiaSuitcase();
    } else if (this.mafiaStage === 'chase') {
      const dd = Math.hypot(this.px - SERVICE_LOCATIONS.mafia_dropoff.x, this.pz - SERVICE_LOCATIONS.mafia_dropoff.z);
      if (dd < 14) this.completeMafiaDelivery();
    }

    const target = this.getCurrentTarget();
    if (target) {
      this.navArrow.visible = true;
      this.navArrow.position.set(this.px, 3.65 + Math.sin(this.elapsed * 4.5) * 0.16, this.pz);
      this.navArrow.rotation.y = Math.atan2(target.x - this.px, target.z - this.pz);
    } else {
      this.navArrow.visible = false;
    }

    this.sunLight.position.set(this.px + 95, 140, this.pz + 75);
    this.sunLight.target.position.set(this.px, 0, this.pz);
  }

  private getCurrentTarget(): { x: number; z: number; label: string } | null {
    if (this.mafiaStage === 'to_pickup') {
      return {
        x: SERVICE_LOCATIONS.mafia_pickup.x,
        z: SERVICE_LOCATIONS.mafia_pickup.z,
        label: SERVICE_LOCATIONS.mafia_pickup.name,
      };
    }
    if (this.mafiaStage === 'chase') {
      return {
        x: SERVICE_LOCATIONS.mafia_dropoff.x,
        z: SERVICE_LOCATIONS.mafia_dropoff.z,
        label: SERVICE_LOCATIONS.mafia_dropoff.name,
      };
    }
    if (this.customGps) return this.customGps;
    if (this.ridingJob) {
      return {
        x: this.ridingJob.destination.x,
        z: this.ridingJob.destination.z,
        label: this.ridingJob.destination.name,
      };
    }
    const nearest = this.getNearestWaitingSlot();
    if (nearest) {
      return {
        x: nearest.job.pickup.x,
        z: nearest.job.pickup.z,
        label: nearest.job.pickup.name,
      };
    }
    return null;
  }

  private updateTraffic(dt: number): void {
    const roadHalf = ROAD_WIDTH / 2;
    const baseMult =
      this.timeOfDay === 'night' ? 2.6 : this.timeOfDay === 'sunset' || this.weather === 'rain' ? 1.55 : 0.45;

    for (const tc of this.traffic) {
      if (tc.scoldCooldown > 0) tc.scoldCooldown = Math.max(0, tc.scoldCooldown - dt);
      if (tc.flashTimer > 0) {
        tc.flashTimer = Math.max(0, tc.flashTimer - dt);
        const pulse = Math.sin(tc.flashTimer * 28) > 0 ? 4.8 : baseMult;
        for (const m of tc.rig.headlightMats) m.emissiveIntensity = tc.flashTimer > 0 ? pulse : baseMult;
      }

      const vx = tc.axis === 'x' ? tc.dir : 0;
      const vz = tc.axis === 'z' ? tc.dir : 0;
      const toPx = this.px - tc.rig.root.position.x;
      const toPz = this.pz - tc.rig.root.position.z;
      const dist = Math.hypot(toPx, toPz);
      const aheadDot = dist > 0.1 ? (vx * toPx + vz * toPz) / dist : 0;

      // Detect if player is blocking a rival taxi's lane directly ahead!
      const isBlockedAhead = dist < 14.5 && aheadDot > 0.48;
      if (isBlockedAhead && tc.isTaxi && dist < 13.5) {
        tc.speed = Math.max(0, tc.speed - dt * 16);
        this.triggerAngryTaxi(tc);
      } else if (dist < roadHalf + 4) {
        tc.speed = tc.baseSpeed * 0.35;
      } else {
        tc.speed = tc.baseSpeed;
      }

      tc.pos += tc.dir * tc.speed * dt;
      if (tc.pos > tc.maxPos) tc.pos = tc.minPos;
      if (tc.pos < tc.minPos) tc.pos = tc.maxPos;

      const isSlowing = tc.speed < tc.baseSpeed * 0.72;
      const baseTail = this.timeOfDay === 'night' ? 1.65 : this.timeOfDay === 'sunset' ? 1.0 : 0.5;
      for (const tm of tc.rig.taillightMats) {
        tm.emissiveIntensity = isSlowing ? 3.1 : baseTail;
      }
      // Subtle real-time suspension bounce, braking pitch & hazard blinkers on EVERY traffic car!
      const tPhase = this.elapsed * (tc.speed > 1 ? 8.8 : 4.2) + tc.laneCoord * 0.37;
      tc.rig.bodyGroup.position.y = Math.sin(tPhase) * (tc.speed > 1 ? 0.024 : 0.008);
      const targetPitch = isSlowing ? 0.036 : -0.01;
      tc.rig.bodyGroup.rotation.x = THREE.MathUtils.damp(tc.rig.bodyGroup.rotation.x, targetPitch, 7, dt);
      if (tc.rig.leftSignalMat && tc.rig.rightSignalMat) {
        const hazard = tc.flashTimer > 0 || (isBlockedAhead && tc.isTaxi);
        const blink = hazard && Math.sin(this.elapsed * 12) > 0;
        tc.rig.leftSignalMat.emissiveIntensity = blink ? 2.8 : 0.1;
        tc.rig.rightSignalMat.emissiveIntensity = blink ? 2.8 : 0.1;
      }
      if (tc.rig.frontWipers) {
        const wActive = this.weather === 'rain' || this.weather === 'snow';
        const wAng = wActive ? Math.sin(this.elapsed * 6.8 + tc.laneCoord) * 0.58 + 0.1 : 0;
        for (const wp of tc.rig.frontWipers) wp.rotation.z = wAng;
      }

      if (tc.axis === 'x') {
        tc.rig.root.position.set(tc.pos, 0, tc.laneCoord);
        tc.rig.root.rotation.y = tc.dir === 1 ? Math.PI / 2 : -Math.PI / 2;
      } else {
        tc.rig.root.position.set(tc.laneCoord, 0, tc.pos);
        tc.rig.root.rotation.y = tc.dir === 1 ? 0 : Math.PI;
      }
      for (const w of tc.rig.wheels) w.rotation.x += (tc.speed / 0.32) * dt;
    }
  }

  private updatePedestrians(dt: number): void {
    const isRaining = this.weather === 'rain';
    const speedMult = isRaining ? 1.35 : 1;
    for (const p of this.pedestrians) {
      p.pos += p.dir * p.speed * speedMult * dt;
      if (p.pos > p.maxPos) {
        p.pos = p.maxPos;
        p.dir = -1;
      } else if (p.pos < p.minPos) {
        p.pos = p.minPos;
        p.dir = 1;
      }
      if (p.axis === 'x') {
        p.group.position.set(p.pos, 0.08, p.fixedCoord);
        p.group.rotation.y = p.dir === 1 ? Math.PI / 2 : -Math.PI / 2;
      } else {
        p.group.position.set(p.fixedCoord, 0.08, p.pos);
        p.group.rotation.y = p.dir === 1 ? 0 : Math.PI;
      }
      p.walkPhase += dt * p.speed * speedMult * 4.4;
      const swing = Math.sin(p.walkPhase) * (isRaining ? 0.68 : 0.55);
      p.leftLeg.rotation.x = swing;
      p.rightLeg.rotation.x = -swing;
      p.leftArm.rotation.x = -swing * 0.75;
      p.rightArm.rotation.x = isRaining ? -1.05 : swing * 0.75;
      if (p.umbrella) {
        const targetScale = isRaining ? 1 : 0.01;
        const nextScale = THREE.MathUtils.damp(p.umbrella.scale.x, targetScale, 8, dt);
        p.umbrella.scale.setScalar(nextScale);
        p.umbrella.visible = nextScale > 0.04;
      }
    }
  }

  private updateAiNpcs(elapsed: number): void {
    const px = this.playerMode === 'on_foot' ? this.footX : this.px;
    const pz = this.playerMode === 'on_foot' ? this.footZ : this.pz;

    for (let i = 0; i < this.aiNpcActors.length; i++) {
      const a = this.aiNpcActors[i];
      const dist = Math.hypot(px - a.profile.x, pz - a.profile.z);
      const isTalking = this.activeTalkingNpcId === a.profile.id;
      const isSpeaking = isTalking && this.activeTalkingNpcSpeaking;

      a.ring.rotation.z = elapsed * (isTalking ? 2.2 : 0.75);
      a.ring.scale.setScalar(dist < 12 ? 1.12 + Math.sin(elapsed * 4) * 0.06 : 1.0);
      a.bubble.visible = isTalking || dist < 9.5;
      if (a.bubble.visible) {
        a.bubble.position.y = 2.38 + Math.sin(elapsed * 5 + i) * 0.08;
      }

      // Face player gently when close or in conversation
      if (isTalking || (dist < 11 && a.profile.pose !== 'sitting')) {
        const targetYaw = Math.atan2(px - a.profile.x, pz - a.profile.z);
        a.group.rotation.y += (targetYaw - a.group.rotation.y) * 0.06;
      }

      // Lip-sync mouth + head nod + expressive hand gestures while speaking!
      if (isSpeaking) {
        a.mouth.scale.y = 0.8 + Math.abs(Math.sin(elapsed * 18)) * 2.1;
        a.head.rotation.x = Math.sin(elapsed * 5.2) * 0.12;
        a.head.rotation.y = Math.sin(elapsed * 2.6) * 0.14;
        a.rightArm.rotation.x = -0.65 + Math.sin(elapsed * 6.5) * 0.32;
        a.leftArm.rotation.x = -0.35 + Math.cos(elapsed * 5.1) * 0.22;
      } else if (isTalking || dist < 9) {
        a.mouth.scale.y = 0.7;
        a.head.rotation.x = Math.sin(elapsed * 1.8 + i) * 0.06;
        a.head.rotation.y = Math.sin(elapsed * 0.9 + i) * 0.12;
        a.rightArm.rotation.x = -0.45 + Math.sin(elapsed * 2.8 + i) * 0.2; // friendly wave
        a.leftArm.rotation.x = Math.sin(elapsed * 1.2 + i) * 0.06;
      } else if (a.profile.pose === 'chatting') {
        a.mouth.scale.y = 0.65 + Math.abs(Math.sin(elapsed * 7 + i)) * 0.8;
        a.head.rotation.y = Math.sin(elapsed * 1.5 + i) * 0.18;
        a.rightArm.rotation.x = -0.3 + Math.sin(elapsed * 2.2 + i) * 0.18;
        a.leftArm.rotation.x = Math.cos(elapsed * 1.8 + i) * 0.14;
      } else if (this.musicActive && dist < 48) {
        // NPCs pause and sway happily to the player's music!
        a.mouth.scale.y = 0.72 + Math.abs(Math.sin(elapsed * 4.5 + i)) * 0.4;
        a.head.rotation.x = Math.sin(elapsed * 6.0 + i) * 0.16;
        a.head.rotation.y = Math.sin(elapsed * 3.0 + i) * 0.22;
        a.rightArm.rotation.x = -0.35 + Math.sin(elapsed * 5.2 + i) * 0.28;
        a.leftArm.rotation.x = -0.25 + Math.cos(elapsed * 5.2 + i) * 0.24;
      } else {
        a.mouth.scale.y = 0.55;
        a.head.rotation.x = 0;
        a.head.rotation.y = Math.sin(elapsed * 0.6 + i) * 0.15;
        a.rightArm.rotation.x = 0;
        a.leftArm.rotation.x = 0;
      }
    }
  }

  private updateWeatherParticles(dt: number): void {
    this.weatherAccum = stepWeatherAccumulation(this.weatherAccum, this.weather, dt);
    const cx = this.playerMode === 'on_foot' ? this.footX : this.px;
    const cz = this.playerMode === 'on_foot' ? this.footZ : this.pz;
    const flash = this.enhancedWeather.update(
      dt,
      this.elapsed,
      this.weather,
      cx,
      cz,
      this.isInAnyInterior() || this.flightState.phase !== 'idle',
      this.weatherAccum.rainLevel,
      this.weatherAccum.snowLevel,
    );
    // Wet tire water spray / snow powder plume behind driving car wheels
    if (
      this.playerMode === 'driving' &&
      !this.isInAnyInterior() &&
      this.flightState.phase === 'idle' &&
      Math.abs(this.speed) > 3.2 &&
      (this.weatherAccum.rainLevel > 0.14 || this.weatherAccum.snowLevel > 0.14)
    ) {
      this.wheelWakeCooldown -= dt;
      if (this.wheelWakeCooldown <= 0) {
        this.wheelWakeCooldown = 0.08;
        const bx = this.px - Math.sin(this.heading) * 2.1;
        const bz = this.pz - Math.cos(this.heading) * 2.1;
        const rx = Math.cos(this.heading) * 0.72;
        const rz = -Math.sin(this.heading) * 0.72;
        const isSnowWake = this.weatherAccum.snowLevel >= this.weatherAccum.rainLevel;
        const wakeColor = isSnowWake ? new THREE.Color(0xf0f9ff) : new THREE.Color(0x93c5fd);
        this.spawnBurst(bx + rx, 0.25, bz + rz, 2, wakeColor, isSnowWake ? 2.4 : 3.2);
        this.spawnBurst(bx - rx, 0.25, bz - rz, 2, wakeColor, isSnowWake ? 2.4 : 3.2);
      }
    }
    this.lightningFlash = flash;
    // Rain-on-metal roof ticks, puddle splashes & thunder rumble audio immersion
    this.rainAudioCooldown = Math.max(0, this.rainAudioCooldown - dt);
    this.thunderAudioCooldown = Math.max(0, this.thunderAudioCooldown - dt);
    if (this.weather === 'rain' && !this.isInAnyInterior() && this.flightState.phase === 'idle') {
      if (this.rainAudioCooldown <= 0) {
        this.rainAudioCooldown = this.playerMode === 'driving' && Math.abs(this.speed) > 6 ? 0.24 : 0.42;
        if (this.playerMode === 'driving' && Math.abs(this.speed) > 8 && Math.random() < 0.35) {
          this.audio.playPuddleSplash();
        } else {
          this.audio.playRainMetalTick();
        }
      }
      if (flash > 0.35 && this.thunderAudioCooldown <= 0) {
        this.thunderAudioCooldown = 5.5;
        this.audio.playThunderRumble();
      }
    }
    if (flash > 0.02 || this.lastLightningFlashApplied > 0.02) {
      const profile = getWeatherAtmosphereProfile(this.weather, this.timeOfDay, flash);
      this.hemiLight.intensity = profile.hemiIntensity;
      this.sunLight.intensity = profile.sunIntensity;
      this.scene.environmentIntensity = profile.envIntensity;
      this.renderer.toneMappingExposure = profile.exposure;
      this.lastLightningFlashApplied = flash;
    }
  }

  private updateBeacons(elapsed: number): void {
    if (this.dropoffBeacon.visible) {
      const d = this.dropoffBeacon.getObjectByName('beaconDiamond');
      if (d) {
        d.rotation.y = elapsed * 2.4;
        d.position.y = 4.6 + Math.sin(elapsed * 3.5) * 0.5;
      }
    }
    for (const s of this.waitingSlots) {
      const d = s.beacon.getObjectByName('beaconDiamond');
      if (d) {
        d.rotation.y = elapsed * 2.2;
        d.position.y = 4.6 + Math.sin(elapsed * 3.2) * 0.5;
      }
      s.actor.rightArm.rotation.z = -2.4 + Math.sin(elapsed * 7.5) * 0.45;
      s.actor.group.rotation.y = Math.atan2(
        this.px - s.actor.group.position.x,
        this.pz - s.actor.group.position.z,
      );
    }
  }

  private updateParticles(dt: number): void {
    let anyChanged = false;
    for (let i = 0; i < this.MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      anyChanged = true;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        _dummy.position.set(0, -50, 0);
        _dummy.scale.setScalar(0.001);
        _dummy.updateMatrix();
        this.particleMesh.setMatrixAt(i, _dummy.matrix);
        continue;
      }
      p.vy -= 9.5 * dt;
      p.x += p.vx * dt;
      p.y = Math.max(0.12, p.y + p.vy * dt);
      p.z += p.vz * dt;
      const t = 1 - p.life / p.maxLife;
      _dummy.position.set(p.x, p.y, p.z);
      _dummy.rotation.set(p.life * 4, p.life * 3, 0);
      _dummy.scale.setScalar(p.size * t);
      _dummy.updateMatrix();
      this.particleMesh.setMatrixAt(i, _dummy.matrix);
      this.particleMesh.setColorAt(i, p.color);
    }
    if (anyChanged) {
      this.particleMesh.instanceMatrix.needsUpdate = true;
      if (this.particleMesh.instanceColor) this.particleMesh.instanceColor.needsUpdate = true;
    }
  }

  private updateTitleFlyover(): void {
    const t = this.elapsed * 0.14;
    const cx = Math.sin(t) * 20 + 6;
    const cz = 84 + Math.cos(t * 0.8) * 10;
    const cy = 16.5 + Math.sin(t * 1.1) * 2.4;
    this.camera.position.set(cx, cy, cz);
    this.camera.lookAt(4, 12, -52);
    this.navArrow.visible = false;
    // Keep hero car visibly alive on title screen!
    this.playerRig.bodyGroup.position.y = Math.sin(this.elapsed * 3.8) * 0.018;
    if (this.playerRig.taxiHaloMat) {
      this.playerRig.taxiHaloMat.opacity = 0.2 + 0.16 * (0.5 + 0.5 * Math.sin(this.elapsed * 3.2));
    }
  }

  private updateOnFoot(dt: number): void {
    if (this.farmWorkAnim) {
      const work = this.farmWorkAnim;
      work.timer -= dt;
      if (!work.halfFired && work.timer <= 1.2) {
        work.halfFired = true;
        this.livingCity.triggerFarmBurst(work.plotIndex);
        this.audio.playFarmWork(work.kind);
      }
      const clipMap = {
        plow: 'FarmPlow',
        plant: 'FarmPlant',
        water: 'FarmWater',
        harvest: 'FarmHarvest',
      } as const;
      this.riggedChar.play(clipMap[work.kind], 0.14);
      this.riggedChar.update(dt);
      this.playerAvatar.group.position.set(this.footX, 0, this.footZ);
      this.playerAvatar.group.rotation.y = this.footYaw;
      if (work.timer <= 0) {
        this.farmWorkAnim = null;
        this.riggedChar.play('Idle', 0.18);
      }
      return;
    }

    const moveFwd =
      (this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0) -
      (this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0) +
      this.touch.throttle;
    const moveSide =
      (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0) -
      (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0) -
      this.touch.steer;
    const running = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
    const moveSpeed = running ? 9.5 : 5.6;
    const len = Math.hypot(moveFwd, moveSide);
    if (len > 0.08) {
      const f = moveFwd / Math.max(1, len);
      const s = moveSide / Math.max(1, len);
      // Move relative to horizontal look camera yaw
      const sinY = Math.sin(this.lookYaw);
      const cosY = Math.cos(this.lookYaw);
      const nx = -sinY * f + cosY * s;
      const nz = -cosY * f - sinY * s;
      const col = resolveBuildingCollisions(
        this.footX + nx * moveSpeed * dt,
        this.footZ + nz * moveSpeed * dt,
        0.55,
        this.world.colliders,
      );
      this.footX = col.x;
      this.footZ = col.z;
      this.footYaw = Math.atan2(nx, nz);
      this.footWalkPhase += dt * (running ? 14 : 9.5);
      this.footstepTimer -= dt;
      if (this.footstepTimer <= 0) {
        this.footstepTimer = running ? 0.28 : 0.42;
        this.audio.playFootstep();
        this.spawnSmoke(this.footX, 0.08, this.footZ, 0.28);
      }
      const sw = Math.sin(this.footWalkPhase) * (running ? 0.65 : 0.42);
      this.playerAvatar.leftLeg.rotation.x = sw;
      this.playerAvatar.rightLeg.rotation.x = -sw;
      this.playerAvatar.leftArm.rotation.x = -sw * 0.85;
      this.playerAvatar.rightArm.rotation.x = sw * 0.85;
      this.riggedChar.play(running ? 'Run' : 'Walk', 0.14);
    } else {
      this.playerAvatar.leftLeg.rotation.x *= 0.8;
      this.playerAvatar.rightLeg.rotation.x *= 0.8;
      this.playerAvatar.leftArm.rotation.x *= 0.8;
      this.playerAvatar.rightArm.rotation.x *= 0.8;
      this.riggedChar.play('Idle', 0.18);
    }
    this.riggedChar.update(dt);
    this.playerAvatar.group.position.set(this.footX, 0, this.footZ);
    this.playerAvatar.group.rotation.y = this.footYaw;
  }

  private updateInterior(dt: number): void {
    const handle = this.getCurrentInteriorHandle();
    if (!handle) return;

    // Outfit fade-out / swap / fade-in animation
    if (this.outfitFadeState === 'out') {
      this.outfitFadeAlpha = Math.max(0.08, this.outfitFadeAlpha - dt * 3.8);
      if (this.outfitFadeAlpha <= 0.1) {
        if (this.pendingOutfit) {
          this.applyOutfitInstant(this.pendingOutfit);
          this.pendingOutfit = null;
        }
        this.outfitFadeState = 'in';
      }
    } else if (this.outfitFadeState === 'in') {
      this.outfitFadeAlpha = Math.min(1, this.outfitFadeAlpha + dt * 3.8);
      if (this.outfitFadeAlpha >= 0.99) this.outfitFadeState = 'idle';
    }
    this.playerAvatar.jacketMat.opacity = this.outfitFadeAlpha;
    this.playerAvatar.shirtMat.opacity = this.outfitFadeAlpha;
    this.playerAvatar.pantsMat.opacity = this.outfitFadeAlpha;

    // Eating head-bob animation
    if (this.eatingTimer > 0) {
      this.eatingTimer = Math.max(0, this.eatingTimer - dt);
      this.playerAvatar.head.rotation.x = Math.sin(this.elapsed * 11) * 0.28 + 0.18;
      this.playerAvatar.rightArm.rotation.x = -0.8 + Math.sin(this.elapsed * 11) * 0.35;
    } else {
      this.playerAvatar.head.rotation.x *= 0.85;
    }

    // Bank red alert auto-clear timer
    if (this.bankAlert && this.bankAlertTimer > 0) {
      this.bankAlertTimer -= dt;
      if (this.bankAlertTimer <= 0) {
        this.bankAlert = false;
      }
    }

    const moveFwd =
      (this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0) -
      (this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0) +
      this.touch.throttle;
    const moveSide =
      (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0) -
      (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0) -
      this.touch.steer;
    const running = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
    const moveSpeed = running ? 7.2 : 4.8;
    const len = Math.hypot(moveFwd, moveSide);
    if (len > 0.08 && !this.mirrorOrbit) {
      const f = moveFwd / Math.max(1, len);
      const s = moveSide / Math.max(1, len);
      const useYaw = this.pointerLocked || this.dragLooking ? this.lookYaw : 0;
      const sinY = Math.sin(useYaw);
      const cosY = Math.cos(useYaw);
      const nx = -sinY * f + cosY * s;
      const nz = -cosY * f - sinY * s;
      this.footX = Math.max(handle.bounds.minX, Math.min(handle.bounds.maxX, this.footX + nx * moveSpeed * dt));
      this.footZ = Math.max(handle.bounds.minZ, Math.min(handle.bounds.maxZ, this.footZ + nz * moveSpeed * dt));
      this.footYaw = Math.atan2(nx, nz);
      this.footWalkPhase += dt * (running ? 13 : 9);
      this.footstepTimer -= dt;
      if (this.footstepTimer <= 0) {
        this.footstepTimer = running ? 0.3 : 0.44;
        this.audio.playFootstep();
      }
      const sw = Math.sin(this.footWalkPhase) * 0.45;
      this.playerAvatar.leftLeg.rotation.x = sw;
      this.playerAvatar.rightLeg.rotation.x = -sw;
      this.playerAvatar.leftArm.rotation.x = -sw * 0.8;
      if (this.eatingTimer <= 0) this.playerAvatar.rightArm.rotation.x = sw * 0.8;
      this.riggedChar.play(running ? 'Run' : 'Walk', 0.14);
    } else {
      this.playerAvatar.leftLeg.rotation.x *= 0.8;
      this.playerAvatar.rightLeg.rotation.x *= 0.8;
      this.playerAvatar.leftArm.rotation.x *= 0.8;
      if (this.eatingTimer <= 0) this.playerAvatar.rightArm.rotation.x *= 0.8;
      this.riggedChar.play(this.eatingTimer > 0 ? 'Eat' : 'Idle', 0.16);
    }
    this.riggedChar.update(dt);
    this.playerAvatar.group.position.set(this.footX, 0, this.footZ);
    this.playerAvatar.group.rotation.y = this.footYaw;

    // Trigger bank security alert if walking into red vault zone
    if (this.playerMode === 'in_bank' && Math.hypot(this.footX - -6.0, this.footZ - -4.2) < 2.1 && !this.bankAlert) {
      this.triggerBankAlert(true);
    }

    const save = this.callbacks.getSave();
    if (this.playerMode === 'in_shop') {
      this.shopInterior.update(dt, this.elapsed, this.footX, this.footZ);
    } else if (this.playerMode === 'in_house') {
      this.houseInterior.update(
        dt,
        this.elapsed,
        this.interiorState,
        save.ownedFurniture ?? [],
        save.carriedFood ?? 0,
        { x: this.footX, z: this.footZ, yaw: this.footYaw },
      );
    } else if (this.playerMode === 'in_bank') {
      this.bankInterior.update(dt, this.elapsed, this.footX, this.footZ, Boolean(save.hasBankCard), this.bankAlert);
    } else if (this.playerMode === 'in_cafe') {
      this.cafeInterior.update(dt, this.elapsed, this.footX, this.footZ);
    } else if (this.playerMode === 'in_clothing') {
      this.clothingInterior.update(dt, this.elapsed, this.footX, this.footZ);
    } else if (this.playerMode === 'in_pharmacy') {
      this.pharmacyInterior.update(dt, this.elapsed, this.footX, this.footZ);
    }
  }

  private updateCameraOnFoot(dt: number): void {
    if (this.avatarOrbit) {
      this.avatarOrbitAngle += dt * 0.9;
      _v1.set(
        this.footX + Math.sin(this.avatarOrbitAngle) * 3.2,
        1.75,
        this.footZ + Math.cos(this.avatarOrbitAngle) * 3.2,
      );
      _v2.set(this.footX, 1.15, this.footZ);
      const lam = 1 - Math.exp(-8 * dt);
      this.camPos.lerp(_v1, lam);
      this.camTarget.lerp(_v2, lam);
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 46, 6, dt);
      this.camera.updateProjectionMatrix();
      this.camera.position.copy(this.camPos);
      this.camera.lookAt(this.camTarget);
      return;
    }
    const smooth = 1 - Math.exp(-14 * dt);
    this.lookYaw += (this.targetLookYaw - this.lookYaw) * smooth;
    this.lookPitch += (this.targetLookPitch - this.lookPitch) * smooth;
    const dist = 6.2;
    const cosP = Math.cos(this.lookPitch);
    const camX = this.footX + Math.sin(this.lookYaw) * cosP * dist;
    const camY = Math.max(1.15, 2.2 - Math.sin(this.lookPitch) * dist);
    const camZ = this.footZ + Math.cos(this.lookYaw) * cosP * dist;
    _v1.set(camX, camY, camZ);
    _v2.set(
      this.footX - Math.sin(this.lookYaw) * 2.2,
      THREE.MathUtils.clamp(1.65 + Math.sin(this.lookPitch) * 2.5, 0.3, 4.2),
      this.footZ - Math.cos(this.lookYaw) * 2.2,
    );
    const lam = 1 - Math.exp(-9 * dt);
    this.camPos.lerp(_v1, lam);
    this.camTarget.lerp(_v2, lam);
    this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 60, 6, dt);
    this.camera.updateProjectionMatrix();
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camTarget);
  }

  private updateCameraInterior(dt: number): void {
    if (this.interiorCamIntro > 0) {
      this.interiorCamIntro = Math.max(0, this.interiorCamIntro - dt * 1.4);
    }
    const smooth = 1 - Math.exp(-14 * dt);
    this.lookYaw += (this.targetLookYaw - this.lookYaw) * smooth;
    this.lookPitch += (this.targetLookPitch - this.lookPitch) * smooth;

    if (this.mirrorOrbit && this.playerMode === 'in_clothing') {
      this.mirrorOrbitAngle += dt * 1.35;
      _v1.set(
        this.footX + Math.sin(this.mirrorOrbitAngle) * 3.8,
        1.95,
        this.footZ + Math.cos(this.mirrorOrbitAngle) * 3.8,
      );
      _v2.set(this.footX, 1.15, this.footZ);
    } else if (this.pointerLocked || this.dragLooking) {
      // Full 360° free-look head/eye camera indoors with damped yaw & clamped -90..+90 pitch
      const eyeY = 1.62;
      _v1.set(this.footX, eyeY, this.footZ);
      const cosP = Math.cos(this.lookPitch);
      _v2.set(
        this.footX - Math.sin(this.lookYaw) * cosP * 5.0,
        eyeY + Math.sin(this.lookPitch) * 5.0,
        this.footZ - Math.cos(this.lookYaw) * cosP * 5.0,
      );
      this.camPos.lerp(_v1, 1 - Math.exp(-16 * dt));
      this.camTarget.lerp(_v2, 1 - Math.exp(-16 * dt));
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 64, 6, dt);
      this.camera.updateProjectionMatrix();
      this.camera.position.copy(this.camPos);
      this.camera.lookAt(this.camTarget);
      return;
    } else {
      const isShop = this.playerMode === 'in_shop';
      const lift = this.interiorCamIntro * 2.2;
      _v1.set(this.footX * 0.4, (isShop ? 3.85 : 3.55) + lift, (isShop ? 10.6 : 9.8) + lift);
      _v2.set(this.footX * 0.35, 1.05, isShop ? -1.8 : -1.0);
    }
    const lam = 1 - Math.exp(-6.5 * dt);
    this.camPos.lerp(_v1, lam);
    this.camTarget.lerp(_v2, lam);
    this.camera.fov = THREE.MathUtils.damp(this.camera.fov, this.mirrorOrbit ? 48 : 56, 6, dt);
    this.camera.updateProjectionMatrix();
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camTarget);
  }

  private updateCameraGameplay(dt: number): void {
    const fx = Math.sin(this.heading);
    const fz = Math.cos(this.heading);
    const rx = Math.cos(this.heading);
    const rz = -Math.sin(this.heading);
    const speedRatio = Math.min(1, Math.abs(this.speed) / 38);

    const targetFov =
      this.cameraMode === 'interior'
        ? 68
        : this.cameraMode === 'hood'
          ? 66 + speedRatio * 10
          : 58 + speedRatio * 9;
    this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 6, dt);
    this.camera.updateProjectionMatrix();

    if (this.cameraMode === 'interior') {
      const eyeY = this.playerRig.salonEyeY ?? 1.24;
      const eyeZ = this.playerRig.salonEyeZ ?? -0.45;
      _v1.set(this.px + fx * eyeZ + rx * 0.34, eyeY, this.pz + fz * eyeZ + rz * 0.34);
      _v2.set(this.px + fx * 12 + rx * 0.32, eyeY - 0.36, this.pz + fz * 12 + rz * 0.32);
      this.camPos.copy(_v1);
      this.camTarget.copy(_v2);
    } else if (this.cameraMode === 'hood') {
      _v1.set(this.px + fx * 0.65, 1.85, this.pz + fz * 0.65);
      _v2.set(this.px + fx * 22, 1.5, this.pz + fz * 22);
      this.camPos.copy(_v1);
      this.camTarget.copy(_v2);
    } else {
      const dist = this.cameraMode === 'high' ? 19 : 9.8;
      const height = this.cameraMode === 'high' ? 13.5 : 4.2;
      _v1.set(this.px - fx * dist, height, this.pz - fz * dist);
      _v2.set(this.px + fx * 8.0, 1.9, this.pz + fz * 8.0);
      const dampLambda = 1 - Math.exp(-7.5 * dt);
      this.camPos.lerp(_v1, dampLambda);
      this.camTarget.lerp(_v2, dampLambda);
    }

    const shake = this.trauma * this.trauma * 0.85;
    const sx = (Math.random() - 0.5) * shake;
    const sy = (Math.random() - 0.5) * shake * 0.7;

    this.camera.position.copy(_v3.set(this.camPos.x + sx, this.camPos.y + sy, this.camPos.z));
    this.camera.lookAt(this.camTarget);
  }

  private drawMinimap(): void {
    const canvas = this.minimapCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width;
    const half = size / 2;
    const scale = 0.205; // Wide radar view for massive 2775x1150 Toshkent & Farg‘ona!

    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.beginPath();
    ctx.arc(half, half, half - 2, 0, Math.PI * 2);
    ctx.clip();

    // Vivid colorful map background & green parks!
    ctx.fillStyle = '#0f2538';
    ctx.fillRect(0, 0, size, size);

    ctx.translate(half, half);

    // Toshkent green parklands (Amir Temur square + city parks)
    ctx.fillStyle = 'rgba(16, 185, 129, 0.28)';
    ctx.beginPath();
    ctx.arc(-this.px * scale, -this.pz * scale, 48 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc((280 - this.px) * scale, (-140 - this.pz) * scale, 58 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc((-280 - this.px) * scale, (140 - this.pz) * scale, 62 * scale, 0, Math.PI * 2);
    ctx.fill();

    // Toshkent roads
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 4.4;
    for (const rx of ROAD_XS) {
      const mx = (rx - this.px) * scale;
      ctx.beginPath();
      ctx.moveTo(mx, (-CITY_HALF_SIZE - this.pz) * scale);
      ctx.lineTo(mx, (CITY_HALF_SIZE - this.pz) * scale);
      ctx.stroke();
    }
    for (const rz of ROAD_ZS) {
      const mz = (rz - this.pz) * scale;
      ctx.beginPath();
      ctx.moveTo((-CITY_HALF_SIZE - this.px) * scale, mz);
      ctx.lineTo((CITY_HALF_SIZE - this.px) * scale, mz);
      ctx.stroke();
    }

    // Subtle light-blue BRT center bus lane stripe along x = 0
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-this.px * scale, (-CITY_HALF_SIZE - this.pz) * scale);
    ctx.lineTo(-this.px * scale, (-32 - this.pz) * scale);
    ctx.moveTo(-this.px * scale, (32 - this.pz) * scale);
    ctx.lineTo(-this.px * scale, (CITY_HALF_SIZE - this.pz) * scale);
    ctx.stroke();

    // Qamchiq Dovoni Highway
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo((HIGHWAY_X_START - this.px) * scale, (HIGHWAY_Z - this.pz) * scale);
    ctx.lineTo((HIGHWAY_X_END - this.px) * scale, (HIGHWAY_Z - this.pz) * scale);
    ctx.stroke();

    // Farg‘ona roads
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 4;
    for (const fx of FARGONA_XS) {
      const mx = (fx - this.px) * scale;
      ctx.beginPath();
      ctx.moveTo(mx, (-FARGONA_HALF_Z - this.pz) * scale);
      ctx.lineTo(mx, (FARGONA_HALF_Z - this.pz) * scale);
      ctx.stroke();
    }
    for (const fz of FARGONA_ZS) {
      const mz = (fz - this.pz) * scale;
      ctx.beginPath();
      ctx.moveTo((FARGONA_CENTER_X - FARGONA_HALF_X - this.px) * scale, mz);
      ctx.lineTo((FARGONA_CENTER_X + FARGONA_HALF_X - this.px) * scale, mz);
      ctx.stroke();
    }

    // Amir Temur roundabout
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-this.px * scale, -this.pz * scale, 22 * scale, 0, Math.PI * 2);
    ctx.stroke();

    // Anhor canal
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let z = -CITY_HALF_SIZE; z <= CITY_HALF_SIZE; z += 32) {
      const cx = -56 + Math.sin(z * 0.006) * 22;
      const mx = (cx - this.px) * scale;
      const mz = (z - this.pz) * scale;
      if (z === -CITY_HALF_SIZE) ctx.moveTo(mx, mz);
      else ctx.lineTo(mx, mz);
    }
    ctx.stroke();

    // Rival AI taxis (tiny amber/yellow dots on radar)
    for (const tc of this.traffic) {
      if (!tc.isTaxi) continue;
      const tx = (tc.rig.root.position.x - this.px) * scale;
      const tz = (tc.rig.root.position.z - this.pz) * scale;
      if (Math.hypot(tx, tz) > half - 4) continue;
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(tx, tz, 2.0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Flashing YPX Police markers (blue/red!)
    const pFlash = Math.sin(this.elapsed * 16) > 0;
    for (const pu of this.policeUnits) {
      const tx = (pu.x - this.px) * scale;
      const tz = (pu.z - this.pz) * scale;
      if (Math.hypot(tx, tz) > half - 3) continue;
      ctx.fillStyle = pFlash ? '#ef4444' : '#3b82f6';
      ctx.beginPath();
      ctx.arc(tx, tz, pu.mode === 'chase' ? 4.2 : 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Bank (B), Magazin (M), Gas Stations (F/⛽), and Mafia (!) colorful badges
    const badges: Array<{ x: number; z: number; color: string; txt: string }> = [
      { x: SERVICE_LOCATIONS.bank.x, z: SERVICE_LOCATIONS.bank.z, color: '#0ea5e9', txt: 'B' },
      ...SHOP_LOCATIONS.map((s) => ({ x: s.x, z: s.z, color: s.color, txt: 'M' })),
      ...GAS_STATIONS.map((g) => ({ x: g.x, z: g.z, color: '#f97316', txt: 'G' })),
      {
        x:
          this.mafiaStage === 'to_pickup'
            ? SERVICE_LOCATIONS.mafia_pickup.x
            : this.mafiaStage === 'chase'
              ? SERVICE_LOCATIONS.mafia_dropoff.x
              : SERVICE_LOCATIONS.mafia_boss.x,
        z:
          this.mafiaStage === 'to_pickup'
            ? SERVICE_LOCATIONS.mafia_pickup.z
            : this.mafiaStage === 'chase'
              ? SERVICE_LOCATIONS.mafia_dropoff.z
              : SERVICE_LOCATIONS.mafia_boss.z,
        color: '#ef4444',
        txt: '!',
      },
    ];
    for (const b of badges) {
      const bx = (b.x - this.px) * scale;
      const bz = (b.z - this.pz) * scale;
      if (Math.hypot(bx, bz) > half - 6) continue;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(bx, bz, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 7px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.txt, bx, bz + 0.5);
    }

    // Traffic light mini dots (red/green indicator)
    for (const tl of TRAFFIC_LIGHT_INTERSECTIONS) {
      const tx = (tl.x - this.px) * scale;
      const tz = (tl.z - this.pz) * scale;
      if (Math.hypot(tx, tz) > half) continue;
      ctx.fillStyle = this.currentSignal.ew === 'red' ? '#ef4444' : '#22c55e';
      ctx.beginPath();
      ctx.arc(tx, tz, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Houses
    const save = this.callbacks.getSave();
    for (const h of HOUSES) {
      const hx = (h.x - this.px) * scale;
      const hz = (h.z - this.pz) * scale;
      ctx.fillStyle = save.ownedHouses.includes(h.id) ? '#facc15' : 'rgba(56,189,248,0.75)';
      ctx.fillRect(hx - 2.6, hz - 2.6, 5.2, 5.2);
    }

    // District names
    ctx.font = 'bold 8px sans-serif';
    ctx.fillStyle = 'rgba(203,213,225,0.45)';
    ctx.textAlign = 'center';
    for (const d of DISTRICTS) {
      const dx = (d.x - this.px) * scale;
      const dz = (d.z - this.pz) * scale;
      if (Math.hypot(dx, dz) < half - 14) {
        ctx.fillText(d.name.split(' ')[0], dx, dz);
      }
    }

    // Bright YELLOW Route Line (`#facc15`) following road grid!
    if (this.routePoints.length >= 2) {
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      this.routePoints.forEach((pt, idx) => {
        const rx = (pt.x - this.px) * scale;
        const rz = (pt.z - this.pz) * scale;
        if (idx === 0) ctx.moveTo(rx, rz);
        else ctx.lineTo(rx, rz);
      });
      ctx.stroke();
    }

    // ALL waiting passengers (teal dots clamped cleanly inside rim if far)
    for (const s of this.waitingSlots) {
      let tx = (s.job.pickup.x - this.px) * scale;
      let tz = (s.job.pickup.z - this.pz) * scale;
      const d = Math.hypot(tx, tz);
      if (d > half - 9) {
        tx = (tx / d) * (half - 9);
        tz = (tz / d) * (half - 9);
      }
      ctx.fillStyle = '#14b8a6';
      ctx.beginPath();
      ctx.arc(tx, tz, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // Active riding destination or custom GPS pin
    const target = this.getCurrentTarget();
    if (target && (this.ridingJob || this.customGps)) {
      let tx = (target.x - this.px) * scale;
      let tz = (target.z - this.pz) * scale;
      const d = Math.hypot(tx, tz);
      if (d > half - 9) {
        tx = (tx / d) * (half - 9);
        tz = (tz / d) * (half - 9);
      }
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(tx, tz, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Player yellow taxi chevron
    ctx.rotate(-this.heading + Math.PI);
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(5, 6);
    ctx.lineTo(0, 3);
    ctx.lineTo(-5, 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();

    ctx.strokeStyle = this.fineFlash > 0.1 ? '#ef4444' : 'rgba(250, 204, 21, 0.65)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(half, half, half - 1.5, 0, Math.PI * 2);
    ctx.stroke();
  }

  private emitHud(): void {
    const save = this.callbacks.getSave();
    const carSpec = CAR_MAP[save.activeCar] ?? CAR_MAP.matiz;
    const nearest = this.getNearestWaitingSlot();
    const activeJob = this.ridingJob ? { ...this.ridingJob } : nearest ? { ...nearest.job } : null;
    const target = this.getCurrentTarget();
    const targetDistance = target ? Math.hypot(target.x - this.px, target.z - this.pz) : 0;

    let nearbyAction: HudSnapshot['nearbyAction'] = null;
    const ax = this.playerMode === 'on_foot' ? this.footX : this.px;
    const az = this.playerMode === 'on_foot' ? this.footZ : this.pz;

    if (this.isInAnyInterior()) {
      const anchor = this.getActiveInteriorAnchor();
      if (anchor) {
        const sublabel =
          this.playerMode === 'in_house'
            ? this.houseInterior.getRoomLabel(this.footX, this.footZ)
            : this.playerMode === 'in_bank'
              ? 'Kapitalbank'
              : this.playerMode === 'in_cafe'
                ? 'Milliy Kafe'
                : this.playerMode === 'in_clothing'
                  ? 'Moda Butik'
                  : this.playerMode === 'in_pharmacy'
                    ? 'Apteka 24/7'
                    : '3D Magazin';
        nearbyAction = {
          type: anchor.type,
          label: anchor.label,
          sublabel,
          id: anchor.type,
        };
      }
    } else if (this.playerMode === 'on_foot' && Math.hypot(this.footX - this.px, this.footZ - this.pz) < 4.8) {
      nearbyAction = {
        type: 'enter_car',
        label: 'Mashinaga o‘tirish',
        sublabel: `${carSpec.name} [F]`,
        id: this.currentCarId,
      };
    } else {
      const nearGas = this.getNearestGasStation();
      const nearShop = this.getNearestShop();
      if (nearGas && nearGas.dist < 16) {
        nearbyAction = {
          type: 'gas',
          label: 'Yoqilg‘i quyish',
          sublabel: `${nearGas.name} · ${formatSom(nearGas.pricePerLiter)}/L`,
          id: nearGas.id,
        };
      } else if (this.mafiaStage === 'to_pickup' && Math.hypot(ax - SERVICE_LOCATIONS.mafia_pickup.x, az - SERVICE_LOCATIONS.mafia_pickup.z) < 18) {
        nearbyAction = {
          type: 'mafia_pickup',
          label: 'Chamadanni olish',
          sublabel: 'Sirli oka · Politsiyadan ehtiyot!',
          id: 'mafia_pickup',
        };
      } else if (this.mafiaStage === 'chase' && Math.hypot(ax - SERVICE_LOCATIONS.mafia_dropoff.x, az - SERVICE_LOCATIONS.mafia_dropoff.z) < 22) {
        nearbyAction = {
          type: 'mafia_dropoff',
          label: 'Chamadanni topshirish',
          sublabel: `Mukofot: ${formatSom(MAFIA_REWARD_SOM)}`,
          id: 'mafia_dropoff',
        };
      } else if (this.ridingJob && Math.hypot(ax - this.ridingJob.destination.x, az - this.ridingJob.destination.z) < 22) {
        nearbyAction = {
          type: 'dropoff',
          label: 'Manzilga tushirish',
          sublabel: `${this.ridingJob.destination.name} · ${formatSom(this.ridingJob.estimatedFare)}`,
          id: this.ridingJob.id,
        };
      } else if (!this.ridingJob && nearest && Math.hypot(ax - nearest.job.pickup.x, az - nearest.job.pickup.z) < 18) {
        nearbyAction = {
          type: 'pickup',
          label: `${nearest.job.profile.name}ni olish`,
          sublabel: `Manzil: ${nearest.job.destination.name} · ${formatSom(nearest.job.estimatedFare)}`,
          id: nearest.job.id,
        };
      } else if (Math.hypot(ax - SERVICE_LOCATIONS.bank.x, az - SERVICE_LOCATIONS.bank.z) < 18) {
        nearbyAction = {
          type: 'bank',
          label: 'Kapitalbankga kirish',
          sublabel: 'Omonat qo‘yish / Kredit olish',
          id: 'bank',
        };
      } else if (nearShop && nearShop.dist < 16) {
        nearbyAction = {
          type: 'shop',
          label: `${nearShop.name}ga kirish`,
          sublabel: '3D supermarket ichi',
          id: nearShop.id,
        };
      } else {
        const ownedHouse = this.getNearbyOwnedHouse();
        if (ownedHouse) {
          nearbyAction = {
            type: 'house',
            label: `${ownedHouse.name} ichiga kirish`,
            sublabel: '3D uy: TV, chiroq, shkaf, mebel',
            id: ownedHouse.id,
          };
        } else if (
          (this.mafiaStage === 'idle' || this.mafiaStage === 'caught' || this.mafiaStage === 'completed') &&
          Math.hypot(ax - SERVICE_LOCATIONS.mafia_boss.x, az - SERVICE_LOCATIONS.mafia_boss.z) < 20
        ) {
          nearbyAction = {
            type: 'mafia_offer',
            label: 'Mafiya bilan gaplashish',
            sublabel: 'Sirli topshiriq: +2 000 000 so‘m',
            id: 'mafia_offer',
          };
        } else if (Math.hypot(ax - LIFE_HUB_LOCATIONS.ypxJobs.x, az - LIFE_HUB_LOCATIONS.ypxJobs.z) < 26) {
          this.nearbyLandmark = null;
          nearbyAction = {
            type: 'jobs',
            label: 'YPX · Ish Markazi',
            sublabel: 'Kasblar, diplom va sudya sinovi',
            id: 'ypx_jobs',
          };
        } else if (Math.hypot(ax - LIFE_HUB_LOCATIONS.farm.x, az - LIFE_HUB_LOCATIONS.farm.z) < 32) {
          this.nearbyLandmark = null;
          nearbyAction = {
            type: 'farm',
            label: 'Agro-Ferma',
            sublabel: 'Yer haydash, ekish va hosil sotish',
            id: 'toshkent_farm',
          };
        } else if (Math.hypot(ax - SCHOOL_LOCATION.x, az - SCHOOL_LOCATION.z) < 20) {
          this.nearbyLandmark = null;
          nearbyAction = {
            type: 'school',
            label: 'Maktab / Universitet',
            sublabel: 'Dars, kutubxona kitoblari va diplom imtihoni',
            id: 'school',
          };
        } else if (Math.hypot(ax - SALON_LOCATION.x, az - SALON_LOCATION.z) < 16) {
          this.nearbyLandmark = null;
          nearbyAction = {
            type: 'salon',
            label: 'Sartaroshxona va Salon',
            sublabel: 'Soch turmagi, rang va yuz parvarishi',
            id: 'salon',
          };
        } else if (BUS_STOPS.some((s) => Math.hypot(ax - s.x, az - s.z) < 12)) {
          const hitStop = BUS_STOPS.find((s) => Math.hypot(ax - s.x, az - s.z) < 12)!;
          this.nearbyLandmark = null;
          nearbyAction = {
            type: 'bus_stop',
            label: `Avtobus bekati · ${hitStop.name}`,
            sublabel: 'Shahar bo‘ylab tez sayohat',
            id: hitStop.id,
          };
        } else if (Math.hypot(ax - CAR_WASH_ZONE.x, az - CAR_WASH_ZONE.z) < CAR_WASH_ZONE.interactRadius) {
          this.nearbyLandmark = null;
          nearbyAction = {
            type: 'car_wash',
            label: 'AquaLux Avtomobil Yuvish',
            sublabel: `${formatSom(CAR_WASH_PRICE)} · Tozalik ${Math.round(100 - this.carDirt)}%`,
            id: 'car_wash',
          };
        } else if (Math.hypot(ax - AUTO_REPAIR_ZONE.x, az - AUTO_REPAIR_ZONE.z) < AUTO_REPAIR_ZONE.interactRadius) {
          this.nearbyLandmark = null;
          const rCost = calculateRepairCost(this.carDamage);
          nearbyAction = {
            type: 'auto_repair',
            label: 'Ustaxona · Mashina tuzatish',
            sublabel:
              this.carDamage.overall > 0
                ? `Pachoq ${this.carDamage.overall}% · ${formatSom(rCost)}`
                : 'Mashina soz holatda (0% pachoq)',
            id: 'auto_repair',
          };
        } else if (Math.hypot(ax - HOSPITAL_ZONE.x, az - HOSPITAL_ZONE.z) < HOSPITAL_ZONE.interactRadius) {
          this.nearbyLandmark = null;
          nearbyAction = {
            type: 'hospital',
            label: 'Shifoxona (103) · Davolanish',
            sublabel: 'Sog‘liq + Tez yordam missiyasi',
            id: 'hospital',
          };
        } else if (Math.hypot(ax - GYM_ZONE.x, az - GYM_ZONE.z) < GYM_ZONE.interactRadius) {
          this.nearbyLandmark = null;
          nearbyAction = {
            type: 'gym',
            label: 'Champion Sport Zali',
            sublabel: 'Mashq qilish · +35 XP',
            id: 'gym',
          };
        } else if (Math.hypot(ax - FOOTBALL_ZONE.x, az - FOOTBALL_ZONE.z) < FOOTBALL_ZONE.interactRadius) {
          this.nearbyLandmark = null;
          nearbyAction = {
            type: 'football_kick',
            label: 'To‘pni tepish [E]',
            sublabel: `Hisob: ${this.footballState.scoreBlue} : ${this.footballState.scoreRed}`,
            id: 'football',
          };
        } else if (Math.hypot(ax - AIRPORT_RUNWAY_ZONE.x, az - AIRPORT_RUNWAY_ZONE.z) < AIRPORT_RUNWAY_ZONE.interactRadius) {
          this.nearbyLandmark = null;
          nearbyAction = {
            type: 'airport',
            label: 'Aeroport · Uchish [E]',
            sublabel: 'Boshqa shaharlarga samolyotda uchish',
            id: 'airport',
          };
        } else if (YPX_INTERSECTION_POSTS.some((p) => Math.hypot(ax - p.x, az - p.z) < 12)) {
          this.nearbyLandmark = null;
          nearbyAction = {
            type: 'ypx_officer',
            label: 'YPX · Gap qaytarish / so‘kinish',
            sublabel: 'Diqqat: Politsiya qo‘lga olishi mumkin!',
            id: 'ypx_officer',
          };
        } else {
          const openedSet = new Set(save.openedTreasures ?? []);
          const hitChest = TREASURE_CHESTS.find((c) => !openedSet.has(c.id) && Math.hypot(ax - c.x, az - c.z) < 10);
          if (hitChest) {
            this.nearbyLandmark = null;
            this.nearbyExtendedLandmark = null;
            nearbyAction = {
              type: 'treasure',
              label: `${hitChest.label}ni ochish`,
              sublabel: `+${formatSom(hitChest.rewardMoney)} · +${hitChest.rewardXp} XP`,
              id: hitChest.id,
            };
          } else {
            const hitExtLm = EXTENDED_LANDMARKS.find((lm) => Math.hypot(ax - lm.x, az - lm.z) < 42) ?? null;
            const hitLm = SAMARKAND_LANDMARKS.find((lm) => Math.hypot(ax - lm.x, az - lm.z) < 34) ?? null;
            this.nearbyExtendedLandmark = hitExtLm;
            this.nearbyLandmark = hitExtLm ?? hitLm;
            if (hitExtLm) {
              nearbyAction = {
                type: 'landmark',
                label: hitExtLm.name,
                sublabel: `${hitExtLm.city} · Surat va ma’lumot`,
                id: hitExtLm.id,
              };
            } else if (hitLm) {
              nearbyAction = {
                type: 'landmark',
                label: hitLm.name,
                sublabel: `${hitLm.city} · Tarixiy ma’lumot [+45 XP]`,
                id: hitLm.id,
              };
            } else {
              const nearNpc = this.getNearestAiNpc(ax, az);
              if (nearNpc) {
                nearbyAction = {
                  type: 'npc_talk',
                  label: `[E] ${nearNpc.name} bilan gaplashish`,
                  sublabel: `${nearNpc.profession} · AI ovozli suhbat`,
                  id: nearNpc.id,
                };
              }
            }
          }
        }
      }
    }

    const speedKmh = Math.round(Math.abs(this.speed) * 3.6);
    const gear =
      this.speed < -0.5
        ? 'R'
        : speedKmh < 3
          ? 'N'
          : speedKmh < 28
            ? '1'
            : speedKmh < 55
              ? '2'
              : speedKmh < 88
                ? '3'
                : speedKmh < 120
                  ? '4'
                  : '5';

    this.callbacks.onHudUpdate({
      phase: this.phase,
      money: save.money,
      bankBalance: save.bankBalance ?? 0,
      loanDebt: save.loanDebt ?? 0,
      inventory: save.inventory ?? [],
      energyBoostTrips: save.energyBoostTrips ?? 0,
      speedKmh,
      gear,
      driftCharge: this.driftCharge,
      isDrifting: this.isDrifting,
      activeCar: save.activeCar,
      activeCarName: carSpec.name,
      ownedCars: save.ownedCars,
      ownedHouses: save.ownedHouses,
      completedTrips: save.completedTrips,
      streak: save.streak,
      rating: save.rating,
      finesCount: save.finesCount ?? 0,
      activeJob,
      waitingJobs: this.waitingSlots.map((s) => ({ ...s.job })),
      routePoints: this.routePoints,
      nearbyAction,
      targetDistance,
      caption: this.caption,
      toast: this.toast,
      fineFlash: this.fineFlash,
      timeOfDay: this.timeOfDay,
      weather: this.weather,
      lightningFlash: this.lightningFlash,
      cameraMode: this.cameraMode,
      muted: this.audio.isMuted(),
      playerMode: this.playerMode,
      fuel: this.fuel,
      doorsOpen: this.doorsOpen,
      windowsOpen: this.windowsOpen,
      hazardOn: this.hazardOn,
      hoodOpen: this.hoodOpen,
      trunkOpen: this.trunkOpen,
      activeHouseId: this.activeHouseId,
      activeShopId: this.activeShopId,
      interiorState: { ...this.interiorState },
      districtName: getDistrictName(this.px, this.pz),
      cityName: getCityName(this.px, this.pz),
      customGps: this.customGps,
      mafia: {
        stage: this.mafiaStage,
        reward: MAFIA_REWARD_SOM,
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
        chaseDanger: this.chaseDanger,
        policeCount: this.policeUnits.filter((p) => p.mode === 'chase').length,
      },
      policePositions: this.policeUnits.map((p) => ({
        x: p.x,
        z: p.z,
        chasing: p.mode === 'chase',
      })),
      health: typeof save.health === 'number' ? save.health : 78,
      hasBankCard: Boolean(save.hasBankCard),
      activeOutfit: save.activeOutfit ?? 'classic_dark',
      fridgeStock: save.fridgeStock ?? 2,
      bankAlert: this.bankAlert,
      isEating: this.eatingTimer > 0,
      mirrorOrbit: this.mirrorOrbit,
      floatingTexts: this.floatingTexts,
      confettiId: this.confettiId,
      pointerLocked: this.pointerLocked,
      onlineCount: this.onlineCount,
      cartCount: this.cartCount,
      cardNumber: save.cardNumber ?? '',
      carriedFood: save.carriedFood ?? 0,
      lastPickupId: this.lastPickupId,
      energy: Math.round(save.energy ?? 92),
      hunger: Math.round(save.hunger ?? 88),
      xp: Math.round(save.xp ?? 0),
      season: save.season ?? 'spring',
      activeJobId: save.activeJobId ?? 'taxi',
      clanName: save.clan?.name ?? '',
      clanColor: save.clan?.color ?? '',
      musicActive: this.musicActive,
      photoFlash: this.photoFlash,
      regionName: getRegionNameAt(this.px, this.pz),
      outOfFuel: this.fuel <= 0,
      roadside: { ...this.roadside },
      isSleeping: this.isSleeping,
      sleepProgress: this.isSleeping ? Math.min(1, this.sleepTimer / 2.8) : 0,
      busRideActive: this.busRideActive,
      busRideLabel: this.busRideLabel,
      busRideProgress: this.busRideActive ? Math.min(1, this.busRideTimer / 2.6) : 0,
      heartBurstId: this.heartBurstId,
      weddingBurstId: this.weddingBurstId,
      bookGlowId: this.bookGlowId,
      diplomaBurstId: this.diplomaBurstId,
      visualFilter: this.visualFilter,
      carDirt: Math.round(this.carDirt),
      carWashPhase: this.carWashState.phase,
      carWashProgress: this.carWashState.progress,
      footballScoreBlue: this.footballState.scoreBlue,
      footballScoreRed: this.footballState.scoreRed,
      playerDisplayId: this.getPlayerDisplayId(),
      playerX: this.playerMode === 'on_foot' ? this.footX : this.px,
      playerZ: this.playerMode === 'on_foot' ? this.footZ : this.pz,
      playerHeading: this.heading,
      speedLimitKmh: getSpeedLimitAt(this.px, this.pz),
      ambulanceActive: Boolean(this.ambulanceMission),
      ambulanceTargetLabel: this.ambulanceMission
        ? this.ambulanceMission.stage === 'to_patient'
          ? `Bemor: ${this.ambulanceMission.pickupLabel}`
          : 'Shifoxona (103)'
        : '',
      shareLocationWithFriends: this.shareLocationWithFriends,
      jailStage: this.prisonState.stage,
      jailSeverity: this.prisonState.severity,
      jailCrimeLabel: this.prisonState.crimeLabel,
      jailRemainingSec: this.prisonState.jailRemainingSec,
      jailMealCooldownSec: this.prisonState.mealCooldownSec,
      jailMealsClaimed: this.prisonState.mealsClaimed,
      jailEscapeAlert: this.prisonState.escapeAlert,
      carDamagePct: this.carDamage.overall,
      carRepairPhase: this.carRepairState.phase,
      carRepairProgress: this.carRepairState.progress,
      carRepairCost: calculateRepairCost(this.carDamage),
      flightPhase: this.flightState.phase,
      flightCode: this.flightState.flightCode,
      flightOrigin: this.flightState.originCity,
      flightDestination: this.flightState.destinationName,
      flightProgress: this.flightState.progress,
      flightAltitudeM: this.flightState.altitudeM,
      flightSpeedKmh: this.flightState.speedKmh,
      flightCabinView: this.flightState.cabinView,
      rainLevel: this.weatherAccum.rainLevel,
      snowLevel: this.weatherAccum.snowLevel,
    });
  }

  public getPlayerPosition(): { x: number; z: number; heading: number } {
    return { x: this.px, z: this.pz, heading: this.heading };
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('mousemove', this.handleMouseMove);
    window.removeEventListener('mouseup', this.handleMouseUp);
    document.removeEventListener('pointerlockchange', this.handlePointerLockChange);
    this.renderer.domElement.removeEventListener('mousedown', this.handleMouseDown);
    this.mpClient?.disconnect();
    for (const id of Array.from(this.remotePlayers.keys())) {
      this.removeRemotePlayer(id);
    }

    this.audio.dispose();
    this.facilities?.dispose();
    this.prisonWorld?.dispose();
    this.parkAndSpainWorld?.dispose();
    this.dubaiWorld?.dispose();
    this.dubaiExpandedWorld?.dispose();
    this.tashkentDistrictsWorld?.dispose();
    this.ultraRealism?.dispose();
    this.autoRepairWorld?.dispose();
    this.flightCabinWorld?.dispose();
    this.riggedChar?.dispose();
    this.playerRig.dispose();
    for (const tc of this.traffic) tc.rig.dispose();
    for (const p of this.policeUnits) p.rig.dispose();
    for (const s of this.waitingSlots) {
      disposeGroupMeshes(s.actor.group);
      disposeGroupMeshes(s.beacon);
    }
    disposeGroupMeshes(this.dropoffBeacon);
    disposeGroupMeshes(this.bankBeacon);
    disposeGroupMeshes(this.shopBeacon);
    disposeGroupMeshes(this.mafiaPickupBeacon);
    disposeGroupMeshes(this.mafiaDropoffBeacon);
    if (this.mafiaAgentGroup) disposeGroupMeshes(this.mafiaAgentGroup);
    for (const g of this.pedSharedGeos) g.dispose();
    for (const m of this.pedSharedMats) m.dispose();

    this.routeLine.geometry.dispose();
    (this.routeLine.material as THREE.Material).dispose();
    this.routeChevrons.geometry.dispose();
    (this.routeChevrons.material as THREE.Material).dispose();
    this.enhancedWeather.dispose();
    this.hornRing.geometry.dispose();
    this.hornRingMat.dispose();

    this.world.dispose();
    this.samarkandWorld.dispose();
    this.expandedWorld.dispose();
    this.livingCity.dispose();
    this.shopInterior.dispose();
    this.houseInterior.dispose();
    this.bankInterior.dispose();
    this.cafeInterior.dispose();
    this.clothingInterior.dispose();
    this.pharmacyInterior.dispose();
    this.roadsideRig.dispose();
    this.engineSmoke.dispose();
    this.lifeSimProps.dispose();
    disposeGroupMeshes(this.playerAvatar.group);
    this.textures.dispose();
    this.particleMesh.geometry.dispose();
    (this.particleMesh.material as THREE.Material).dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
