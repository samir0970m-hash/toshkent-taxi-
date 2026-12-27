export type GamePhase = 'title' | 'playing' | 'paused';
export type ActiveModal =
  | 'none'
  | 'garage'
  | 'houses'
  | 'map'
  | 'shop'
  | 'bank'
  | 'house_interior'
  | 'cafe'
  | 'clothing'
  | 'pharmacy'
  | 'jobs'
  | 'farm'
  | 'landmark'
  | 'lifehub'
  | 'social'
  | 'avatar'
  | 'auction'
  | 'wheel'
  | 'art'
  | 'music'
  | 'travel'
  | 'roadside'
  | 'bus'
  | 'salon'
  | 'family'
  | 'school'
  | 'profile'
  | 'yandex'
  | 'smartphone'
  | 'airport';
export type TimeOfDay = 'sunrise' | 'day' | 'sunset' | 'night';
export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter';
export type WeatherMode = 'clear' | 'rain' | 'snow';
export type CameraMode = 'chase' | 'high' | 'hood' | 'interior';
export type PlayerMode =
  | 'driving'
  | 'on_foot'
  | 'in_shop'
  | 'in_house'
  | 'in_bank'
  | 'in_cafe'
  | 'in_clothing'
  | 'in_pharmacy';

export type RimStyleId = 'classic' | 'sport' | 'gold' | 'black' | 'chrome' | 'bronze' | 'carbon';
export type SpoilerStyleId = 'none' | 'lip' | 'gt' | 'aero';
export type BumperStyleId = 'stock' | 'sport';
export type HeadlightStyleId = 'warm' | 'xenon' | 'amber';
export type WindowTintId = 'light' | 'dark' | 'black';
export type InteriorStyleId = 'dark' | 'beige' | 'red' | 'blue';
export type UnderglowStyleId =
  | 'none'
  | 'cyan'
  | 'purple'
  | 'emerald'
  | 'red'
  | 'gold'
  | 'pink'
  | 'orange'
  | 'ice'
  | 'blue'
  | 'white'
  | 'rainbow';

export interface CarVisualTuning {
  rims: RimStyleId;
  spoiler: SpoilerStyleId;
  bumper: BumperStyleId;
  headlights: HeadlightStyleId;
  tint: WindowTintId;
  interior: InteriorStyleId;
  underglow: UnderglowStyleId;
}

export type VisualTuningCategory = keyof CarVisualTuning;

export interface VisualTuningOption {
  id: string;
  label: string;
  price: number;
  swatch?: string;
}

export type FurnitureId =
  | 'rug_uzbek'
  | 'tv_pro'
  | 'ac_split'
  | 'plant_ficus'
  | 'lamp_floor'
  | 'massage_chair';

export interface FurnitureSpec {
  id: FurnitureId;
  name: string;
  room: string;
  price: number;
  description: string;
  color: string;
}

export interface GasStationSpec {
  id: string;
  name: string;
  city: 'toshkent' | 'qamchiq' | 'fargona';
  x: number;
  z: number;
  pricePerLiter: number; // UZS for 1 liter (50L tank)
}

export interface ShopLocationSpec {
  id: string;
  name: string;
  brand: string;
  x: number;
  z: number;
  color: string;
}

export interface InteriorObjectState {
  tvOn: boolean;
  lightsOn: boolean;
  fridgeOpen: boolean;
  wardrobeOpen: boolean;
}

export type OutfitId =
  | 'classic_dark'
  | 'toshkent_green'
  | 'sport_blue'
  | 'gold_luxury'
  | 'burgundy_jacket'
  | 'summer_white';

export interface OutfitSpec {
  id: OutfitId;
  name: string;
  price: number;
  jacketHex: number;
  shirtHex: number;
  pantsHex: number;
  cssSwatch: string;
  description: string;
}

export type CafeItemId = 'osh' | 'lagmon' | 'shashlik' | 'somsa' | 'choy' | 'limonad';

export interface CafeItemSpec {
  id: CafeItemId;
  name: string;
  price: number;
  healthRestore: number;
  color: string;
  steam: boolean;
  description: string;
}

export type PharmacyItemId = 'vitamin' | 'painkiller' | 'first_aid' | 'herbal_tea';

export interface PharmacyItemSpec {
  id: PharmacyItemId;
  name: string;
  price: number;
  healAmount: number;
  color: string;
  description: string;
}

export interface FloatingTextEvent {
  id: number;
  text: string;
  tone: 'money' | 'hp' | 'score' | 'warn';
}

export type JobId =
  | 'taxi'
  | 'bus_driver'
  | 'metro_driver'
  | 'farmer'
  | 'doctor'
  | 'police_officer'
  | 'teacher';

export interface JobSpec {
  id: JobId;
  title: string;
  department: string;
  salary: number;
  xpReward: number;
  requiresDiploma: boolean;
  description: string;
  testType: 'bus_drive' | 'metro_timing' | 'farm_cycle' | 'quiz';
  accent: string;
}

export type CropStage = 'empty' | 'plowed' | 'seed' | 'sprout' | 'ripe';
export type CropType = 'paxta' | 'bugdoy' | 'anor' | 'qovun';

export interface FarmPlotState {
  id: number;
  stage: CropStage;
  crop: CropType;
  progress: number; // 0..1 growth toward next stage
  watered: boolean;
  waterCount?: number; // 0..3 required waterings before harvest
  waterCooldown?: number; // seconds until next watering allowed
  moisture?: number; // 0..100 soil moisture (<30 shows wilting warning)
}

export type AchievementId =
  | 'first_job'
  | 'first_house'
  | 'millionaire'
  | 'samarkand_tourist'
  | 'master_farmer'
  | 'tuning_king';

export interface SamarkandLandmarkInfo {
  id: string;
  name: string;
  year: string;
  city: string;
  description: string;
  highlights: string[];
  x: number;
  z: number;
  color: string;
}

export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  timestamp: number;
}

export interface LeaderboardEntry {
  playerId: string;
  username: string;
  wealth: number;
  xp: number;
  styleScore?: number;
  clanName?: string;
  clanColor?: string;
  clanEmblem?: string;
}

export type FaceShapeId = 'round' | 'sharp' | 'broad';
export type HairStyleId = 'short' | 'fade' | 'curly' | 'doppi';
export type BodyBuildId = 'slim' | 'normal' | 'athletic';
export type TattooId = 'none' | 'star' | 'sun' | 'ornament';

export interface AvatarCustomization {
  faceShape: FaceShapeId;
  hairStyle: HairStyleId;
  hairColor: string;
  skinTone: string;
  bodyBuild: BodyBuildId;
  tattoo: TattooId;
}

export type ClanEmblemId = 'crown' | 'star' | 'shield' | 'flame';

export interface ClanInfo {
  name: string;
  color: string;
  emblem: ClanEmblemId;
}

export interface ExtendedLandmarkInfo extends SamarkandLandmarkInfo {
  region: 'samarqand' | 'buxoro';
  photoSpotX: number;
  photoSpotZ: number;
  nightGlow: boolean;
}

export interface TreasureChestSpec {
  id: string;
  region: 'toshkent' | 'samarqand' | 'buxoro';
  x: number;
  z: number;
  rewardMoney: number;
  rewardXp: number;
  label: string;
}

export interface AuctionLot {
  id: string;
  title: string;
  description: string;
  startPrice: number;
  styleBonus: number;
  accent: string;
}

export type FastTravelCityId = 'toshkent' | 'samarqand' | 'buxoro' | 'fargona' | 'xiva' | 'amerika' | 'ispania' | 'dubai';
export type VisualFilterId = 'natural' | 'cinema' | 'neon';

export type InstrumentId = 'dutor' | 'doira' | 'piano' | 'guitar';

export type ShopItemId =
  | 'non_choy'
  | 'energy'
  | 'air_freshener'
  | 'phone_charger'
  | 'dashcam'
  | 'radar_detector'
  | 'fridge';

export interface ShopItemSpec {
  id: ShopItemId;
  name: string;
  price: number;
  description: string;
  effectLabel: string;
  color: string;
  consumable?: boolean;
}

export type MafiaStage = 'idle' | 'offered' | 'to_pickup' | 'chase' | 'completed' | 'caught';

export interface MafiaMissionSnapshot {
  stage: MafiaStage;
  reward: number;
  pickup: { x: number; z: number; label: string };
  dropoff: { x: number; z: number; label: string };
  chaseDanger: number; // 0..1 proximity capture meter
  policeCount: number;
}

export type CarId =
  | 'matiz'
  | 'spark'
  | 'nexia2'
  | 'cobalt'
  | 'gentra'
  | 'malibu2'
  | 'tracker'
  | 'kiak5'
  | 'gelik'
  | 'mini_cooper'
  | 'charger_srt'
  | 'porsche_911'
  | 'gtr_r35'
  | 'bugatti_chiron'
  | 'skyline_r34'
  | 'supra_mk4'
  | 'ranger_raptor'
  | 'bmw_m5'
  | 'cybertruck';

export type CarPaintId =
  | 'white'
  | 'silver'
  | 'bronze'
  | 'blue'
  | 'black'
  | 'yellow'
  | 'red'
  | 'green'
  | 'burgundy'
  | 'purple'
  | 'slate'
  | 'navy'
  | 'copper';

export type UpgradeKey = 'engine' | 'topSpeed' | 'handling';

export interface CarUpgrades {
  engine: number; // 0..5 acceleration
  topSpeed: number; // 0..5 max speed
  handling: number; // 0..5 turn & brake responsiveness
}

export interface UpgradeSpec {
  key: UpgradeKey;
  label: string;
  subtitle: string;
  maxLevel: number;
  basePrice: number;
  priceStep: number;
  boostPerLevel: number; // decimal ratio per level (e.g. 0.11 = +11%)
}

export interface CarSpec {
  id: CarId;
  name: string;
  brand: string;
  subtitle: string;
  price: number;
  maxSpeed: number; // m/s (1 m/s = 3.6 km/h)
  accel: number;
  brake: number;
  handling: number;
  fareMultiplier: number;
  width: number;
  length: number;
  height: number;
  enginePitch: number;
  defaultPaint: CarPaintId;
}

export interface PaintOption {
  id: CarPaintId;
  label: string;
  hex: number;
  css: string;
  price: number;
}

export type HouseId =
  | 'chilonzor'
  | 'yunusobod'
  | 'mirzoulugbek'
  | 'tashkentcity'
  | 'qibray'
  | 'fargona'
  | 'samarqand_darvoza_hovli'
  | 'xalqaro_biznes_loft'
  | 'nest_one_penthouse'
  | 'hilton_villa'
  | 'park_cottage'
  | 'park_villa'
  | 'madrid_casa'
  | 'barcelona_villa'
  | 'dubai_marina_penthouse'
  | 'palm_jumeirah_villa';

export interface HouseSpec {
  id: HouseId;
  name: string;
  district: string;
  description: string;
  price: number;
  tripBonusPercent: number;
  x: number;
  z: number;
  roofColor: number;
  wallColor: number;
  scale: number;
  rotation: number;
}

export interface LandmarkPoint {
  id: string;
  name: string;
  district: string;
  city?: 'toshkent' | 'fargona' | 'qamchiq';
  x: number;
  z: number;
  type:
    | 'monument'
    | 'bazaar'
    | 'tower'
    | 'park'
    | 'airport'
    | 'mosque'
    | 'mall'
    | 'station'
    | 'stadium'
    | 'square'
    | 'university'
    | 'circus'
    | 'arena'
    | 'theater'
    | 'parliament'
    | 'wheel'
    | 'hilton'
    | 'business_center';
  color: string;
}

export interface DistrictZone {
  id: string;
  name: string;
  city?: 'toshkent' | 'fargona' | 'qamchiq';
  x: number;
  z: number;
  radius: number;
  color: string;
}

export interface BuildingCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  height: number;
  kind?: string;
}

export interface PassengerProfile {
  id: string;
  name: string;
  gender: 'male' | 'female';
  voice: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';
  voiceStyle: string;
  shirtColor: number;
  pantsColor: number;
  hatColor?: number;
  pickupLines: string[];
  chatLines?: string[];
  speedLines: string[];
  driftLines: string[];
  dropoffLines: string[];
}

export interface ActivePassengerJob {
  id: string;
  profile: PassengerProfile;
  pickup: LandmarkPoint;
  destination: LandmarkPoint;
  estimatedFare: number;
  timeLimit: number;
  elapsed: number;
  roughDrivingCount: number;
  goodDriftCount: number;
  stage: 'waiting' | 'riding';
}

export interface RoutePoint {
  x: number;
  z: number;
}

export interface VoiceCaption {
  speaker: string;
  text: string;
  mood: 'greeting' | 'hurry' | 'happy' | 'thanks' | 'info' | 'angry';
  timestamp: number;
}

export interface SaveState {
  money: number;
  bankBalance: number;
  loanDebt: number;
  inventory: ShopItemId[];
  energyBoostTrips: number;
  ownedCars: CarId[];
  activeCar: CarId;
  carPaints: Partial<Record<CarId, CarPaintId>>;
  carUpgrades: Partial<Record<CarId, CarUpgrades>>;
  carVisualTuning?: Partial<Record<CarId, CarVisualTuning>>;
  ownedHouses: HouseId[];
  ownedFurniture?: FurnitureId[];
  fuel?: number; // 0..100 percent
  health?: number; // 0..100 percent
  hasBankCard?: boolean;
  cardNumber?: string;
  cardHolder?: string;
  carriedFood?: number;
  activeOutfit?: OutfitId;
  ownedOutfits?: OutfitId[];
  fridgeStock?: number; // 0..10 food items stocked at home
  energy?: number; // 0..100 percent (sleep at house restores)
  hunger?: number; // 0..100 percent (eat at cafe/house restores)
  xp?: number;
  activeJobId?: JobId;
  unlockedJobs?: JobId[];
  hasDiploma?: boolean;
  achievements?: AchievementId[];
  visitedLandmarks?: string[];
  farmPlots?: FarmPlotState[];
  season?: SeasonId;
  harvestCount?: number;
  dailyQuestClaimed?: boolean;
  avatarCustom?: AvatarCustomization;
  clan?: ClanInfo | null;
  openedTreasures?: string[];
  artSoldCount?: number;
  photographedLandmarks?: string[];
  auctionWins?: string[];
  wheelSpins?: number;
  styleScoreBonus?: number;
  family?: FamilyState;
  readBooks?: BookId[];
  knowledgeXp?: number;
  facialCare?: boolean;
  completedTrips: number;
  totalEarned: number;
  streak: number;
  rating: number; // 1.0 - 5.0
  finesCount: number;
}

export interface HudSnapshot {
  phase: GamePhase;
  playerMode: PlayerMode;
  money: number;
  bankBalance: number;
  loanDebt: number;
  fuel: number; // 0..100 percent
  inventory: ShopItemId[];
  speedKmh: number;
  gear: string;
  driftCharge: number; // 0..1
  isDrifting: boolean;
  doorsOpen: boolean;
  windowsOpen: boolean;
  hazardOn: boolean;
  hoodOpen: boolean;
  trunkOpen: boolean;
  activeCar: CarId;
  activeCarName: string;
  ownedCars: CarId[];
  ownedHouses: HouseId[];
  activeHouseId: HouseId | null;
  activeShopId: string | null;
  interiorState: InteriorObjectState;
  completedTrips: number;
  streak: number;
  rating: number;
  finesCount: number;
  activeJob: ActivePassengerJob | null;
  waitingJobs: ActivePassengerJob[];
  routePoints: RoutePoint[];
  nearbyAction: {
    type:
      | 'pickup'
      | 'dropoff'
      | 'house'
      | 'shop'
      | 'bank'
      | 'gas'
      | 'enter_car'
      | 'mafia_pickup'
      | 'mafia_dropoff'
      | 'mafia_offer'
      | 'npc_talk'
      | 'interior_tv'
      | 'interior_lights'
      | 'interior_fridge'
      | 'interior_wardrobe'
      | 'interior_bed'
      | 'interior_shop_counter'
      | 'interior_bank_desk'
      | 'interior_bank_vault'
      | 'interior_cafe_counter'
      | 'interior_clothing_rack'
      | 'interior_clothing_mirror'
      | 'interior_pharmacy_counter'
      | 'interior_fridge_stock'
      | 'cafe'
      | 'clothing'
      | 'pharmacy'
      | 'jobs'
      | 'farm'
      | 'landmark'
      | 'treasure'
      | 'wheel'
      | 'bus_stop'
      | 'school'
      | 'salon'
      | 'interior_bookshelf'
      | 'interior_exit'
      | 'car_wash'
      | 'hospital'
      | 'gym'
      | 'football_kick'
      | 'ambulance'
      | 'ypx_officer'
      | 'prison_gate'
      | 'auto_repair'
      | 'airport';
    label: string;
    sublabel: string;
    id: string;
  } | null;
  targetDistance: number;
  caption: VoiceCaption | null;
  toast: { text: string; tone: 'gold' | 'teal' | 'warn'; id: number } | null;
  fineFlash: number;
  timeOfDay: TimeOfDay;
  weather: WeatherMode;
  visualFilter: VisualFilterId;
  lightningFlash: number;
  cameraMode: CameraMode;
  muted: boolean;
  districtName: string;
  cityName: string;
  customGps: { x: number; z: number; label: string } | null;
  mafia: MafiaMissionSnapshot;
  policePositions: Array<{ x: number; z: number; chasing: boolean }>;
  energyBoostTrips: number;
  health: number;
  hasBankCard: boolean;
  activeOutfit: OutfitId;
  fridgeStock: number;
  bankAlert: boolean;
  isEating: boolean;
  mirrorOrbit: boolean;
  floatingTexts: FloatingTextEvent[];
  confettiId: number;
  pointerLocked: boolean;
  onlineCount: number;
  cartCount: number;
  cardNumber: string;
  carriedFood: number;
  lastPickupId: number;
  energy: number;
  hunger: number;
  xp: number;
  season: SeasonId;
  activeJobId: JobId;
  clanName: string;
  clanColor: string;
  musicActive: boolean;
  photoFlash: number;
  regionName: string;
  outOfFuel: boolean;
  roadside: RoadsideSnapshot;
  isSleeping: boolean;
  sleepProgress: number; // 0..1
  busRideActive: boolean;
  busRideLabel: string;
  busRideProgress: number; // 0..1
  heartBurstId: number;
  weddingBurstId: number;
  bookGlowId: number;
  diplomaBurstId: number;
  carDirt: number; // 0..100
  carWashPhase: string;
  carWashProgress: number; // 0..1
  footballScoreBlue: number;
  footballScoreRed: number;
  playerDisplayId: string;
  playerX: number;
  playerZ: number;
  playerHeading: number;
  speedLimitKmh: number;
  ambulanceActive: boolean;
  ambulanceTargetLabel: string;
  shareLocationWithFriends: boolean;
  jailStage: 'none' | 'wanted' | 'arresting' | 'transporting' | 'escorting' | 'jailed' | 'released';
  jailSeverity: 'minor' | 'serious';
  jailCrimeLabel: string;
  jailRemainingSec: number;
  jailMealCooldownSec: number;
  jailMealsClaimed: number;
  jailEscapeAlert: boolean;
  carDamagePct: number;
  carRepairPhase: string;
  carRepairProgress: number;
  carRepairCost: number;
  flightPhase: string;
  flightCode: string;
  flightOrigin: string;
  flightDestination: string;
  flightProgress: number;
  flightAltitudeM: number;
  flightSpeedKmh: number;
  flightCabinView: 'aisle' | 'window_left' | 'window_right';
  rainLevel: number;
  snowLevel: number;
}

export type BusStopId = 'home' | 'work' | 'market' | 'school' | 'salon' | 'samarkand';
export type BookId = 'traffic_rules' | 'economics' | 'medicine' | 'history';
export type RelationshipStage = 'stranger' | 'friend' | 'close_friend' | 'love' | 'married';

export interface ChildInfo {
  id: string;
  name: string;
  stage: 'baby' | 'kid' | 'teen';
  growth: number; // 0..100
}

export interface PartnerRelation {
  npcId: string;
  name: string;
  role: string;
  avatarColor: string;
  stage: RelationshipStage;
  affinity: number; // 0..100
  datesCount: number;
  lastAction: string;
}

export interface FamilyState {
  activePartnerId: string | null;
  relations: PartnerRelation[];
  marriedToId: string | null;
  children: ChildInfo[];
}

export type RoadsideServiceType = 'fuel' | 'tow';
export type RoadsideStage =
  | 'idle'
  | 'dispatched'
  | 'arriving'
  | 'working'
  | 'towing'
  | 'unloading'
  | 'awaiting_payment'
  | 'departing';

export interface RoadsideSnapshot {
  stage: RoadsideStage;
  serviceType: RoadsideServiceType | null;
  etaSeconds: number;
  totalEtaSeconds: number;
  refuelProgress: number; // 0..1
  cost: number;
  targetStationName: string;
  distanceMeters: number;
}
