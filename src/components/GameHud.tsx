import { useEffect, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Briefcase,
  Bus,
  Camera,
  Car,
  ChevronDown,
  ChevronUp,
  CloudRain,
  CloudSun,
  Compass,
  Crosshair,
  DoorOpen,
  Download,
  Eye,
  EyeOff,
  Fuel,
  Gavel,
  Gift,
  Globe,
  Heart,
  HeartPulse,
  Home,
  Landmark,
  Map as MapIcon,
  MapPin,
  Menu,
  MessageSquare,
  Moon,
  Music2,
  Palette,
  Pause,
  PersonStanding,
  PhoneCall,
  Pill,
  Plane,
  Scissors,
  ShieldAlert,
  Shirt,
  ShoppingBag,
  ShoppingCart,
  SlidersHorizontal,
  Smartphone,
  Snowflake,
  Sparkles,
  Sprout,
  Sun,
  Sunrise,
  Sunset,
  User,
  Users,
  Utensils,
  Volume2,
  VolumeX,
  Wind,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { HOUSES, LIFE_LOCATIONS, SERVICE_LOCATIONS } from '../game/data';
import { DrivingControls } from './DrivingControls';
import { AIRPORT_RUNWAY_ZONE } from '../game/cityFacilitiesRules';
import { AUTO_REPAIR_ZONE } from '../game/damageAndRepairRules';
import { LIFE_HUB_LOCATIONS, SEASON_SPECS } from '../game/lifeCatalog';
import { getLevelFromXp } from '../game/lifeRules';
import { BUS_STOPS, SALON_LOCATION, SCHOOL_LOCATION } from '../game/lifeSimCatalog';
import { PRISON_ZONE } from '../game/prisonAndWorldRules';
import { formatDistance, formatSom } from '../game/rules';
import { getSpeedZone } from '../game/speedometer';
import { getVisualFilterLabelUz } from '../game/cityExpansionRules';
import type { HudSnapshot } from '../game/types';
import { PWAInstallButton } from './PWAInstallButton';
import { SpeedometerGauge } from './SpeedometerGauge';

interface GameHudProps {
  hud: HudSnapshot;
  username: string;
  onChangeUsername: (nextName: string) => void;
  onTogglePointerLock: () => void;
  onBindMinimap: (canvas: HTMLCanvasElement | null) => void;
  onOpenGarage: () => void;
  onOpenHouses: () => void;
  onOpenShop: () => void;
  onOpenBank: () => void;
  onEnterBank3D: () => void;
  onEnterCafe3D: () => void;
  onEnterClothing3D: () => void;
  onEnterPharmacy3D: () => void;
  onOpenMap: () => void;
  onCycleCamera: () => void;
  onCycleTime: () => void;
  onCycleWeather: () => void;
  onToggleMute: () => void;
  onPause: () => void;
  onTriggerAction: () => void;
  onTouchChange: (throttle: number, steer: number, drift: boolean) => void;
  onHorn: () => void;
  onAcceptMafia: () => void;
  onDeclineMafia: () => void;
  onTriggerMafia: () => void;
  onToggleEnterExit: () => void;
  onToggleDoors: () => void;
  onToggleWindows: () => void;
  onToggleHazard: () => void;
  onToggleHood: () => void;
  onToggleTrunk: () => void;
  onRouteGasStation: () => void;
  onOpenJobs: () => void;
  onOpenFarm: () => void;
  onOpenLifeHub: () => void;
  onOpenSocial: () => void;
  onOpenAvatar: () => void;
  onOpenAuction: () => void;
  onOpenWheel: () => void;
  onOpenArt: () => void;
  onOpenMusic: () => void;
  onOpenTravel: () => void;
  onOpenRoadside: () => void;
  onOpenBus: () => void;
  onOpenSalon: () => void;
  onOpenFamily: () => void;
  onOpenSchool: () => void;
  onCycleVisualFilter: () => void;
  onExportGlb: () => void;
  onOpenProfile: () => void;
  onOpenYandex: () => void;
  onToggleDayNight: () => void;
  onOpenSmartphone: () => void;
  onRouteAutoRepair?: () => void;
  onGpsTo?: (x: number, z: number, label: string) => void;
  onTriggerIncomingOrder?: () => void;
  onOpenDistricts?: () => void;
  onOpenDubaiDistricts?: () => void;
}

export function GameHud({
  hud,
  username,
  onChangeUsername,
  onTogglePointerLock,
  onBindMinimap,
  onOpenGarage,
  onOpenHouses,
  onOpenShop,
  onOpenBank,
  onEnterBank3D,
  onEnterCafe3D,
  onEnterClothing3D,
  onEnterPharmacy3D,
  onOpenMap,
  onCycleCamera,
  onCycleTime,
  onCycleWeather,
  onToggleMute,
  onPause,
  onTriggerAction,
  onTouchChange,
  onHorn,
  onAcceptMafia,
  onDeclineMafia,
  onTriggerMafia,
  onToggleEnterExit,
  onToggleDoors,
  onToggleWindows,
  onToggleHazard,
  onToggleHood,
  onToggleTrunk,
  onRouteGasStation,
  onOpenJobs,
  onOpenFarm,
  onOpenLifeHub,
  onOpenSocial,
  onOpenAvatar,
  onOpenAuction,
  onOpenWheel,
  onOpenArt,
  onOpenMusic,
  onOpenTravel,
  onOpenRoadside,
  onOpenBus,
  onOpenSalon,
  onOpenFamily,
  onOpenSchool,
  onCycleVisualFilter,
  onExportGlb,
  onOpenProfile,
  onOpenYandex,
  onToggleDayNight,
  onOpenSmartphone,
  onRouteAutoRepair,
  onGpsTo,
  onTriggerIncomingOrder,
  onOpenDistricts,
  onOpenDubaiDistricts,
}: GameHudProps) {
  const minimapRef = useRef<HTMLCanvasElement | null>(null);
  const touchStateRef = useRef({ throttle: 0, steer: 0, drift: false });
  const [menuOpen, setMenuOpen] = useState(false);
  const [minimapOpen, setMinimapOpen] = useState(true);
  const [hudCompact, setHudCompact] = useState(() =>
    typeof window !== 'undefined' ? window.innerHeight <= 520 : false,
  );
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(username);
  const [dismissedCaptionText, setDismissedCaptionText] = useState<string | null>(null);

  useEffect(() => {
    onBindMinimap(minimapOpen ? minimapRef.current : null);
    return () => onBindMinimap(null);
  }, [onBindMinimap, minimapOpen]);

  const setTouch = (part: Partial<{ throttle: number; steer: number; drift: boolean }>) => {
    touchStateRef.current = { ...touchStateRef.current, ...part };
    onTouchChange(
      touchStateRef.current.throttle,
      touchStateRef.current.steer,
      touchStateRef.current.drift,
    );
  };

  const isMafiaToPickup = hud.mafia.stage === 'to_pickup';
  const isMafiaChase = hud.mafia.stage === 'chase';
  const isMafiaActive = isMafiaToPickup || isMafiaChase;

  const targetName = isMafiaToPickup
    ? hud.mafia.pickup.label
    : isMafiaChase
      ? hud.mafia.dropoff.label
      : hud.customGps
        ? hud.customGps.label
        : hud.activeJob?.stage === 'waiting'
          ? hud.activeJob.pickup.name
          : hud.activeJob?.destination.name;

  const isRiding = hud.activeJob?.stage === 'riding';
  const showCaption = Boolean(hud.caption && hud.caption.text !== dismissedCaptionText);

  const runMenuAction = (fn: () => void) => {
    setMenuOpen(false);
    fn();
  };

  const triggerGpsPin = (x: number, z: number, label: string) => {
    setMenuOpen(false);
    onGpsTo?.(x, z, label);
  };

  const renderGpsButton = (id: string, x: number, z: number, label: string) => (
    <button
      type="button"
      data-testid={`gps-btn-${id}`}
      aria-label={`${label} GPS`}
      title={`GPS: ${label}`}
      onClick={() => triggerGpsPin(x, z, label)}
      className="px-1.5 rounded-lg border border-sky-400/35 bg-sky-950/60 hover:bg-sky-800/80 hover:border-sky-300 text-sky-300 flex items-center justify-center cursor-pointer shrink-0 transition-colors"
    >
      <MapPin className="w-3.5 h-3.5" />
    </button>
  );

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-3 sm:p-4">
      {/* Red camera flash border when fined */}
      {hud.fineFlash > 0.05 && (
        <div
          className="fixed inset-0 pointer-events-none z-0 border-[10px] border-red-500/80"
          style={{
            backgroundColor: `rgba(239, 68, 68, ${Math.min(0.28, hud.fineFlash * 0.28)})`,
          }}
          aria-hidden="true"
        />
      )}

      {/* White shutter flash when photographing a historic monument */}
      {hud.photoFlash > 0.04 && (
        <div
          className="fixed inset-0 pointer-events-none z-40 bg-white"
          style={{ opacity: Math.min(0.85, hud.photoFlash * 0.85) }}
          aria-hidden="true"
        />
      )}

      {/* TOP BAR: Ultra-clean minimal corners + collapsible Menyu drawer */}
      <div className="flex items-start justify-between gap-3 relative z-10">
        {/* Top-Left Compact Cash & Car */}
        <div
          className="rounded-lg px-3.5 py-2 border border-white/15 shadow-lg"
          style={{ backgroundColor: 'rgba(11, 20, 35, 0.82)' }}
        >
          <div
            className="text-lg sm:text-2xl font-extrabold text-[#facc15] leading-none tabular-nums hud-text-stroke"
            style={{ fontFamily: 'var(--font-display)' }}
            data-testid="hud-money"
          >
            {formatSom(hud.money)}
          </div>
          <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-200 font-medium whitespace-nowrap tabular-nums">
            <span data-testid="hud-car">{hud.activeCarName}</span>
            <span className="text-slate-500" aria-hidden="true">·</span>
            <span>{hud.ownedHouses.length}/{HOUSES.length} uy</span>
            <span className="text-slate-500 hidden sm:inline" aria-hidden="true">·</span>
            <span className="text-teal-300 hidden sm:inline" data-testid="hud-city">{hud.cityName}</span>
            {hud.finesCount > 0 && (
              <>
                <span className="text-slate-500 hidden sm:inline" aria-hidden="true">·</span>
                <span className="text-rose-400 font-semibold hidden sm:inline" data-testid="hud-fines">
                  {hud.finesCount} jarima
                </span>
              </>
            )}
          </div>
          {/* Compact live green Health Bar */}
          <div className="mt-1.5 flex items-center gap-2" data-testid="hud-health-bar">
            <HeartPulse className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <div className="flex-1 h-1.5 rounded-full bg-slate-800/90 overflow-hidden min-w-[72px]">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-lime-300 transition-all duration-700"
                style={{ width: `${Math.max(0, Math.min(100, Math.round(hud.health)))}%` }}
              />
            </div>
            <span className="text-[10px] font-mono font-bold text-emerald-300 tabular-nums">
              {Math.round(hud.health)}%
            </span>
          </div>
          {/* Energy & Hunger mini-bars + Level/Season */}
          <div className="mt-1 flex items-center gap-2 text-[9px] font-bold tabular-nums" data-testid="hud-vitals">
            <span className="flex items-center gap-1 text-sky-300">
              <Zap className="w-2.5 h-2.5" />
              {Math.round(hud.energy)}%
            </span>
            <span className="flex items-center gap-1 text-amber-300">
              <Utensils className="w-2.5 h-2.5" />
              {Math.round(hud.hunger)}%
            </span>
            <span className="text-slate-500">·</span>
            <span className="text-amber-200">Lvl {getLevelFromXp(hud.xp).level}</span>
            <span className="text-slate-500 hidden sm:inline">·</span>
            <span className="hidden sm:inline" style={{ color: SEASON_SPECS[hud.season]?.accent ?? '#4ade80' }}>
              {SEASON_SPECS[hud.season]?.label ?? 'Bahor'}
            </span>
          </div>
          {/* Online multiplayer count + editable username */}
          <div className="pointer-events-auto mt-1.5 flex items-center gap-1.5 text-[10px] font-semibold text-sky-200">
            <Users className="w-3 h-3 text-sky-400 shrink-0" />
            <span data-testid="hud-online-count" className="tabular-nums">
              Onlayn: {hud.onlineCount}
            </span>
            <span className="text-slate-500">·</span>
            {editingName ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onChangeUsername(draftName);
                  setEditingName(false);
                }}
                className="flex items-center gap-1"
              >
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  maxLength={20}
                  autoFocus
                  onBlur={() => {
                    onChangeUsername(draftName);
                    setEditingName(false);
                  }}
                  className="w-24 rounded border border-sky-400/50 bg-slate-950 px-1.5 py-0.5 text-[10px] text-white focus:outline-none"
                />
              </form>
            ) : (
              <button
                type="button"
                data-testid="hud-username-btn"
                onClick={() => {
                  setDraftName(username);
                  setEditingName(true);
                }}
                className="truncate max-w-[96px] text-sky-300 hover:text-white underline decoration-sky-400/40 cursor-pointer"
                title="Ismingizni o‘zgartirish"
              >
                {username}
              </button>
            )}
            {hud.clanName && (
              <span
                className="rounded px-1.5 py-0.5 text-[9px] font-black text-slate-950 truncate max-w-[78px]"
                style={{ backgroundColor: hud.clanColor || '#facc15' }}
              >
                {hud.clanName}
              </span>
            )}
          </div>
        </div>

        {/* Center reticle crosshair when Pointer Lock free-look is active */}
        {hud.pointerLocked && (
          <div className="pointer-events-none fixed inset-0 flex items-center justify-center z-0">
            <div className="w-2 h-2 rounded-full border border-white/90 bg-sky-300/60 shadow" />
          </div>
        )}

        {/* Top-Center Slim Destination Pill + Dismissible Voice Caption */}
        <div className="hud-center-banner hidden md:flex flex-col items-center gap-1.5 max-w-lg flex-1 min-w-0">
          {targetName && (
            <div
              className={`rounded-lg px-3.5 py-1.5 border shadow-md flex items-center gap-2.5 text-xs sm:text-sm whitespace-nowrap ${
                isMafiaChase
                  ? 'border-rose-400/70'
                  : isMafiaToPickup
                    ? 'border-amber-400/70'
                    : 'border-white/15'
              }`}
              style={{
                backgroundColor: isMafiaChase
                  ? 'rgba(56, 12, 22, 0.92)'
                  : 'rgba(11, 20, 35, 0.84)',
              }}
            >
              <span
                className={
                  isMafiaChase
                    ? 'text-rose-400 font-extrabold'
                    : isMafiaToPickup
                      ? 'text-amber-300 font-extrabold'
                      : isRiding
                        ? 'text-amber-400 font-semibold'
                        : 'text-teal-300 font-semibold'
                }
              >
                {isMafiaChase
                  ? 'YPX quvyapti'
                  : isMafiaToPickup
                    ? 'Mafiya'
                    : hud.customGps
                      ? 'GPS'
                      : isRiding
                        ? 'Manzil'
                        : 'Yo‘lovchi'}
              </span>
              <span className="text-white font-semibold">{targetName}</span>
              <span className="font-mono text-xs text-slate-300 tabular-nums">
                {formatDistance(hud.targetDistance)}
              </span>
              {isMafiaActive ? (
                <span className="font-mono text-xs text-[#facc15] font-bold tabular-nums">
                  {formatSom(hud.mafia.reward)}
                </span>
              ) : (
                hud.activeJob && !hud.customGps && (
                  <span className="font-mono text-xs text-[#facc15] font-bold tabular-nums">
                    {formatSom(hud.activeJob.estimatedFare)}
                  </span>
                )
              )}
            </div>
          )}

          {showCaption && hud.caption && (
            <div
              className={`pointer-events-auto rounded-lg pl-3.5 pr-2 py-1.5 border shadow-lg flex items-center gap-2 max-w-md ${
                hud.caption.mood === 'angry'
                  ? 'border-rose-400/75'
                  : 'border-teal-400/40'
              }`}
              style={{
                backgroundColor:
                  hud.caption.mood === 'angry'
                    ? 'rgba(54, 14, 24, 0.92)'
                    : 'rgba(10, 26, 44, 0.9)',
              }}
              role="status"
              data-testid="hud-caption"
            >
              <div className="text-xs leading-snug text-left">
                <span
                  className={`font-bold mr-1.5 ${
                    hud.caption.mood === 'angry' ? 'text-rose-300' : 'text-teal-300'
                  }`}
                >
                  {hud.caption.speaker}:
                </span>
                <span className="text-white font-medium">“{hud.caption.text}”</span>
              </div>
              <button
                type="button"
                aria-label="Xabarni yopish"
                onClick={() => setDismissedCaptionText(hud.caption?.text ?? null)}
                className="w-6 h-6 rounded hover:bg-white/10 text-slate-300 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {hud.toast && !showCaption && (
            <div
              className={`rounded-lg px-3.5 py-1.5 border shadow-lg text-xs font-bold ${
                hud.toast.tone === 'gold'
                  ? 'border-amber-400/50 text-[#facc15]'
                  : hud.toast.tone === 'warn'
                    ? 'border-rose-400/50 text-rose-300'
                    : 'border-teal-400/50 text-teal-200'
              }`}
              style={{ backgroundColor: 'rgba(11, 20, 35, 0.9)' }}
            >
              {hud.toast.text}
            </div>
          )}
        </div>

        {/* Top-Right Collapsible Menu Cluster */}
        <div className="relative pointer-events-auto flex flex-col items-end shrink-0 min-w-0 max-w-[70vw]">
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {hud.playerMode !== 'driving' && (
              <button
                type="button"
                tabIndex={-1}
                data-testid="hud-freelook-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onTogglePointerLock();
                }}
                className={`h-9 sm:h-10 px-2.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  hud.pointerLocked
                    ? 'border-sky-400 bg-sky-900/80 text-sky-200'
                    : 'border-white/15 text-slate-100 hover:bg-slate-800/95'
                }`}
                style={{ backgroundColor: hud.pointerLocked ? undefined : 'rgba(11, 20, 35, 0.86)' }}
                title="360° erkin qarash (Pointer Lock)"
              >
                <Crosshair className="w-4 h-4 text-sky-300" />
                <span className="hidden sm:inline">{hud.pointerLocked ? 'Qarash faol' : 'Qarash [L]'}</span>
              </button>
            )}

            {(hud.cartCount > 0 || hud.playerMode === 'in_shop') && (
              <button
                type="button"
                tabIndex={-1}
                data-testid="hud-cart-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onOpenShop();
                }}
                className="relative h-9 sm:h-10 px-2.5 rounded-lg border border-emerald-400/50 text-emerald-200 hover:bg-emerald-950/90 flex items-center gap-1.5 text-xs font-bold cursor-pointer"
                style={{ backgroundColor: 'rgba(11, 32, 28, 0.9)' }}
                title="Savatcha"
              >
                <ShoppingCart className="w-4 h-4 text-emerald-300" />
                <span className="tabular-nums">{hud.cartCount}</span>
                {hud.lastPickupId > 0 && (
                  <span
                    key={hud.lastPickupId}
                    className="pointer-events-none absolute -top-2.5 -right-1 rounded-full bg-[#facc15] px-1.5 py-0.5 text-[9px] font-black text-slate-950 shadow animate-bounce"
                  >
                    +1
                  </span>
                )}
              </button>
            )}

            {!hudCompact && (
              <>
            <button
              type="button"
              tabIndex={-1}
              data-testid="hud-phone-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenRoadside();
              }}
              aria-label="Yordam chaqirish (Telefon)"
              title="Yordam chaqirish (1054)"
              className={`h-9 sm:h-10 px-2.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shadow-lg ${
                hud.outOfFuel
                  ? 'border-amber-400 text-amber-200'
                  : hud.roadside.stage !== 'idle'
                    ? 'border-emerald-400/80 text-emerald-200'
                    : 'border-white/15 text-slate-100 hover:bg-slate-800/95'
              }`}
              style={{
                backgroundColor: hud.outOfFuel
                  ? 'rgba(69, 32, 8, 0.94)'
                  : hud.roadside.stage !== 'idle'
                    ? 'rgba(6, 46, 36, 0.94)'
                    : 'rgba(11, 20, 35, 0.92)',
              }}
            >
              <PhoneCall className={`w-4 h-4 ${hud.outOfFuel ? 'text-amber-300 animate-bounce' : 'text-amber-400'}`} />
              <span className="hidden sm:inline">
                {hud.roadside.stage === 'awaiting_payment' ? 'To‘lov' : 'Yordam'}
              </span>
            </button>

            <button
              type="button"
              tabIndex={-1}
              data-testid="hud-yandex-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenYandex();
              }}
              aria-label="Yandex Go / Pro"
              title="Yandex Go / Pro [Y]"
              className="h-9 sm:h-10 px-2.5 rounded-lg border border-[#ffcc00] bg-[#ffcc00] text-[#141414] hover:bg-[#ffd633] text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shadow-lg"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[#141414] text-[11px] font-black text-[#ffcc00]">
                Y
              </span>
              <span className="hidden sm:inline">Yandex Go</span>
            </button>

            <button
              type="button"
              tabIndex={-1}
              data-testid="hud-profile-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenProfile();
              }}
              aria-label="O‘yinchi profili"
              title="Profil (Google / Personaj / GLB)"
              className="h-9 sm:h-10 px-2.5 rounded-lg border border-sky-400/40 text-sky-100 hover:bg-sky-950/90 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shadow-lg"
              style={{ backgroundColor: 'rgba(11, 20, 35, 0.92)' }}
            >
              <User className="w-4 h-4 text-sky-300" />
              <span className="hidden sm:inline">Profil</span>
            </button>

            <button
              type="button"
              tabIndex={-1}
              data-testid="hud-smartphone-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenSmartphone();
              }}
              aria-label="Smartfonni ochish"
              title="Smartfon: GPS, Do‘stlar, Qo‘ng‘iroq [Tab]"
              className="h-9 sm:h-10 px-2.5 rounded-lg border border-emerald-400/45 text-emerald-100 hover:bg-emerald-950/90 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shadow-lg"
              style={{ backgroundColor: 'rgba(11, 20, 35, 0.92)' }}
            >
              <Smartphone className="w-4 h-4 text-emerald-300" />
              <span className="hidden sm:inline">Telefon</span>
            </button>

            <button
              type="button"
              tabIndex={-1}
              data-testid="hud-day-night-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleDayNight();
              }}
              aria-label={hud.timeOfDay === 'night' ? 'Kunduz rejimiga o‘tish' : 'Tun rejimiga o‘tish'}
              title={hud.timeOfDay === 'night' ? 'Kunduz rejimiga o‘tish' : 'Tun rejimiga o‘tish'}
              className={`h-9 sm:h-10 px-2.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shadow-lg ${
                hud.timeOfDay === 'night'
                  ? 'border-indigo-400/75 text-indigo-100 hover:bg-indigo-950/90'
                  : 'border-amber-400/70 text-amber-100 hover:bg-amber-950/80'
              }`}
              style={{
                backgroundColor:
                  hud.timeOfDay === 'night'
                    ? 'rgba(18, 22, 54, 0.94)'
                    : 'rgba(38, 28, 10, 0.9)',
              }}
            >
              {hud.timeOfDay === 'night' ? (
                <Moon className="w-4 h-4 text-indigo-300" />
              ) : (
                <Sun className="w-4 h-4 text-[#facc15]" />
              )}
              <span>{hud.timeOfDay === 'night' ? 'Tun' : 'Kun'}</span>
            </button>

            <button
              type="button"
              tabIndex={-1}
              data-testid="hud-weather-quick-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onCycleWeather();
              }}
              aria-label="Ob-havoni almashtirish"
              title="Ob-havo: Ochiq / Yomg‘ir / Qor [V]"
              className={`h-9 sm:h-10 px-2.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shadow-lg ${
                hud.weather === 'rain'
                  ? 'border-sky-400/70 text-sky-200'
                  : hud.weather === 'snow'
                    ? 'border-slate-200/75 text-white'
                    : 'border-white/15 text-slate-100 hover:bg-slate-800/95'
              }`}
              style={{
                backgroundColor:
                  hud.weather === 'rain'
                    ? 'rgba(12, 34, 58, 0.92)'
                    : hud.weather === 'snow'
                      ? 'rgba(30, 52, 76, 0.92)'
                      : 'rgba(11, 20, 35, 0.86)',
              }}
            >
              {hud.weather === 'clear' ? (
                <CloudSun className="w-4 h-4 text-[#facc15]" />
              ) : hud.weather === 'rain' ? (
                <CloudRain className="w-4 h-4 text-sky-300" />
              ) : (
                <Snowflake className="w-4 h-4 text-sky-100" />
              )}
              <span className="hidden sm:inline">
                {hud.weather === 'clear' ? 'Ochiq' : hud.weather === 'rain' ? 'Yomg‘ir' : 'Qor'}
              </span>
            </button>
              </>
            )}

            {onTriggerIncomingOrder && (
              <button
                type="button"
                tabIndex={-1}
                data-testid="hud-order-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onTriggerIncomingOrder();
                }}
                aria-label="Yangi zakaz chaqirish"
                title="Yangi Taxi / Ovqat zakazi"
                className="h-9 sm:h-10 px-2.5 rounded-lg border border-emerald-400/60 bg-emerald-600/90 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shadow-lg"
              >
                <Car className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Zakaz</span>
              </button>
            )}

            <button
              type="button"
              tabIndex={-1}
              data-testid="hud-compact-toggle"
              onClick={(e) => {
                e.currentTarget.blur();
                setHudCompact((v) => !v);
                setMinimapOpen((v) => (hudCompact ? true : v));
              }}
              aria-label={hudCompact ? 'Tugmalarni ko‘rsatish' : 'Tugmalarni yashirish'}
              title={hudCompact ? 'HUD tugmalarini ochish' : 'Keraksiz tugmalarni yopish'}
              className={`h-9 w-9 sm:h-10 sm:w-10 rounded-lg border flex items-center justify-center transition-colors cursor-pointer shadow-lg ${
                hudCompact
                  ? 'border-amber-400 bg-amber-500/25 text-amber-300'
                  : 'border-white/15 text-slate-200 hover:bg-slate-800/95'
              }`}
              style={{ backgroundColor: hudCompact ? undefined : 'rgba(11, 20, 35, 0.86)' }}
            >
              {hudCompact ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>

            <button
              type="button"
              tabIndex={-1}
              data-testid="hud-menu-toggle"
              onClick={(e) => {
                e.currentTarget.blur();
                setMenuOpen((v) => !v);
              }}
              aria-expanded={menuOpen}
              aria-label="Menyuni ochish yoki yopish"
              className={`h-9 sm:h-10 px-3 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                menuOpen
                  ? 'border-[#facc15] bg-[#16253f] text-[#facc15]'
                  : 'border-white/15 text-white hover:bg-slate-800/95'
              }`}
              style={{ backgroundColor: menuOpen ? undefined : 'rgba(11, 20, 35, 0.86)' }}
            >
              {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4 text-[#facc15]" />}
              <span>Menyu</span>
            </button>

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              aria-label={hud.muted ? 'Ovozni yoqish' : 'Ovozni o‘chirish'}
              className="h-9 w-9 sm:h-10 sm:w-10 rounded-lg border border-white/15 text-slate-100 hover:bg-slate-800/95 flex items-center justify-center transition-colors cursor-pointer"
              style={{ backgroundColor: 'rgba(11, 20, 35, 0.86)' }}
            >
              {hud.muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-300" />}
            </button>

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onPause();
              }}
              aria-label="Pauza"
              className="h-9 w-9 sm:h-10 sm:w-10 rounded-lg border border-white/15 text-slate-100 hover:bg-slate-800/95 flex items-center justify-center transition-colors cursor-pointer"
              style={{ backgroundColor: 'rgba(11, 20, 35, 0.86)' }}
            >
              <Pause className="w-4 h-4" />
            </button>
          </div>

          {/* Expandable sleek Menu Drawer containing all secondary panels & toggles */}
          {menuOpen && (
            <div
              data-testid="hud-menu-drawer"
              className="mt-2 w-72 max-h-[58vh] overflow-y-auto rounded-xl border border-white/15 shadow-2xl p-2 grid grid-cols-2 gap-1.5"
              style={{ backgroundColor: 'rgba(11, 20, 35, 0.94)' }}
            >
              <button
                type="button"
                data-testid="hud-yandex-drawer-btn"
                onClick={() => runMenuAction(onOpenYandex)}
                className="col-span-2 px-2.5 py-2 rounded-lg border border-[#ffcc00] bg-[#ffcc00] hover:bg-[#ffd633] text-[#141414] text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="flex h-4 w-4 items-center justify-center rounded bg-[#141414] text-[10px] font-black text-[#ffcc00]">
                  Y
                </span>
                <span>Yandex Go · Pro [Y]</span>
              </button>

              <button
                type="button"
                onClick={() => runMenuAction(onOpenGarage)}
                className="px-2.5 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-[#facc15]/60 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer"
              >
                <Car className="w-4 h-4 text-[#facc15] shrink-0" />
                <span>Garaj</span>
              </button>

              <div className="flex gap-1 min-w-0">
                <button
                  type="button"
                  onClick={() => runMenuAction(onOpenHouses)}
                  className="flex-1 min-w-0 px-2 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-teal-400/60 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Home className="w-3.5 h-3.5 text-teal-300 shrink-0" />
                  <span className="truncate">Uylar</span>
                </button>
                {renderGpsButton('houses', HOUSES[0].x, HOUSES[0].z, HOUSES[0].name)}
              </div>

              <div className="flex gap-1 min-w-0">
                <button
                  type="button"
                  data-testid="hud-park-btn"
                  onClick={() => triggerGpsPin(SERVICE_LOCATIONS.park.x, SERVICE_LOCATIONS.park.z, SERVICE_LOCATIONS.park.name)}
                  className="flex-1 min-w-0 px-2 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-rose-400/60 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  <span className="truncate">Park</span>
                </button>
                {renderGpsButton('park', SERVICE_LOCATIONS.park.x, SERVICE_LOCATIONS.park.z, SERVICE_LOCATIONS.park.name)}
              </div>

              <div className="flex gap-1 min-w-0">
                <button
                  type="button"
                  data-testid="hud-spain-btn"
                  onClick={() => triggerGpsPin(SERVICE_LOCATIONS.ispania.x, SERVICE_LOCATIONS.ispania.z, SERVICE_LOCATIONS.ispania.name)}
                  className="flex-1 min-w-0 px-2 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-orange-400/60 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                  <span className="truncate">Ispaniya</span>
                </button>
                {renderGpsButton('ispania', SERVICE_LOCATIONS.ispania.x, SERVICE_LOCATIONS.ispania.z, SERVICE_LOCATIONS.ispania.name)}
              </div>

              <div className="flex gap-1 min-w-0">
                <button
                  type="button"
                  data-testid="hud-dubai-btn"
                  onClick={() => triggerGpsPin(SERVICE_LOCATIONS.dubai.x, SERVICE_LOCATIONS.dubai.z, SERVICE_LOCATIONS.dubai.name)}
                  className="flex-1 min-w-0 px-2 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-cyan-400/60 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span className="truncate">Dubay</span>
                </button>
                {renderGpsButton('dubai', SERVICE_LOCATIONS.dubai.x, SERVICE_LOCATIONS.dubai.z, SERVICE_LOCATIONS.dubai.name)}
              </div>

              {onOpenDistricts && (
                <button
                  type="button"
                  data-testid="hud-districts-btn"
                  onClick={() => runMenuAction(onOpenDistricts)}
                  className="col-span-2 min-w-0 px-2.5 py-2 rounded-lg border border-sky-400/40 bg-sky-500/15 hover:bg-sky-500/25 text-sky-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <MapIcon className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                  <span className="truncate">Toshkent 12 Tuman · OSM Xarita</span>
                </button>
              )}

              {onOpenDubaiDistricts && (
                <button
                  type="button"
                  data-testid="hud-dubai-districts-btn"
                  onClick={() => runMenuAction(onOpenDubaiDistricts)}
                  className="col-span-2 min-w-0 px-2.5 py-2 rounded-lg border border-amber-400/45 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span className="truncate">Dubay 8 Tuman · Burj & Palm Xarita</span>
                </button>
              )}

              <div className="flex gap-1 min-w-0">
                <button
                  type="button"
                  data-testid="hud-shop-btn"
                  onClick={() => runMenuAction(onOpenShop)}
                  className="flex-1 min-w-0 px-2 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-emerald-400/60 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="truncate">Magazin</span>
                </button>
                {renderGpsButton('shop', SERVICE_LOCATIONS.shop.x, SERVICE_LOCATIONS.shop.z, SERVICE_LOCATIONS.shop.name)}
              </div>

              <div className="flex gap-1 min-w-0">
                <button
                  type="button"
                  data-testid="hud-bank-btn"
                  onClick={() => runMenuAction(onOpenBank)}
                  className="flex-1 min-w-0 px-2 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-sky-400/60 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Landmark className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                  <span className="truncate">Bank</span>
                </button>
                {renderGpsButton('bank', LIFE_LOCATIONS.bank.x, LIFE_LOCATIONS.bank.z, LIFE_LOCATIONS.bank.name)}
              </div>

              <div className="flex gap-1 min-w-0">
                <button
                  type="button"
                  data-testid="hud-cafe-btn"
                  onClick={() => runMenuAction(onEnterCafe3D)}
                  className="flex-1 min-w-0 px-2 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-amber-400/60 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Utensils className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span className="truncate">Kafe</span>
                </button>
                {renderGpsButton('cafe', LIFE_LOCATIONS.cafe.x, LIFE_LOCATIONS.cafe.z, LIFE_LOCATIONS.cafe.name)}
              </div>

              <div className="flex gap-1 min-w-0">
                <button
                  type="button"
                  data-testid="hud-clothing-btn"
                  onClick={() => runMenuAction(onEnterClothing3D)}
                  className="flex-1 min-w-0 px-2 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-pink-400/60 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Shirt className="w-3.5 h-3.5 text-pink-300 shrink-0" />
                  <span className="truncate">Kiyim</span>
                </button>
                {renderGpsButton('clothing', LIFE_LOCATIONS.clothing.x, LIFE_LOCATIONS.clothing.z, LIFE_LOCATIONS.clothing.name)}
              </div>

              <div className="flex gap-1 min-w-0">
                <button
                  type="button"
                  data-testid="hud-pharmacy-btn"
                  onClick={() => runMenuAction(onEnterPharmacy3D)}
                  className="flex-1 min-w-0 px-2 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-emerald-400/60 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Pill className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                  <span className="truncate">Dorixona</span>
                </button>
                {renderGpsButton('pharmacy', LIFE_LOCATIONS.pharmacy.x, LIFE_LOCATIONS.pharmacy.z, LIFE_LOCATIONS.pharmacy.name)}
              </div>

              <div className="flex gap-1 min-w-0">
                <button
                  type="button"
                  data-testid="hud-bank-3d-btn"
                  onClick={() => runMenuAction(onEnterBank3D)}
                  className="flex-1 min-w-0 px-2 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-sky-300/60 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Landmark className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                  <span className="truncate">Bank 3D</span>
                </button>
                {renderGpsButton('bank3d', LIFE_LOCATIONS.bank.x, LIFE_LOCATIONS.bank.z, LIFE_LOCATIONS.bank.name)}
              </div>

              <div className="flex gap-1 min-w-0">
                <button
                  type="button"
                  data-testid="hud-jobs-btn"
                  onClick={() => runMenuAction(onOpenJobs)}
                  className="flex-1 min-w-0 px-2 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-sky-400/60 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Briefcase className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                  <span className="truncate">Kasblar</span>
                </button>
                {renderGpsButton('jobs', LIFE_HUB_LOCATIONS.ypxJobs.x, LIFE_HUB_LOCATIONS.ypxJobs.z, LIFE_HUB_LOCATIONS.ypxJobs.name)}
              </div>

              <div className="flex gap-1 min-w-0">
                <button
                  type="button"
                  data-testid="hud-farm-btn"
                  onClick={() => runMenuAction(onOpenFarm)}
                  className="flex-1 min-w-0 px-2 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-emerald-400/60 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Sprout className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="truncate">Ferma</span>
                </button>
                {renderGpsButton('farm', LIFE_HUB_LOCATIONS.farm.x, LIFE_HUB_LOCATIONS.farm.z, LIFE_HUB_LOCATIONS.farm.name)}
              </div>

              <button
                type="button"
                data-testid="hud-lifehub-btn"
                onClick={() => runMenuAction(onOpenLifeHub)}
                className="px-2.5 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-amber-400/60 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer"
              >
                <Award className="w-4 h-4 text-amber-300 shrink-0" />
                <span>Yutuq / XP</span>
              </button>

              <button
                type="button"
                data-testid="hud-social-btn"
                onClick={() => runMenuAction(onOpenSocial)}
                className="px-2.5 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-indigo-400/60 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4 text-indigo-300 shrink-0" />
                <span className="whitespace-nowrap">Chat / Top</span>
              </button>

              <button
                type="button"
                data-testid="hud-avatar-btn"
                onClick={() => runMenuAction(onOpenAvatar)}
                className="px-2.5 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-amber-400/60 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                <span>Avatar</span>
              </button>

              <button
                type="button"
                data-testid="hud-auction-btn"
                onClick={() => runMenuAction(onOpenAuction)}
                className="px-2.5 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-amber-400/60 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer"
              >
                <Gavel className="w-4 h-4 text-amber-300 shrink-0" />
                <span>Auksion</span>
              </button>

              <button
                type="button"
                data-testid="hud-wheel-btn"
                onClick={() => runMenuAction(onOpenWheel)}
                className="px-2.5 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-yellow-400/60 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer"
              >
                <Gift className="w-4 h-4 text-yellow-300 shrink-0" />
                <span>Omad</span>
              </button>

              <button
                type="button"
                data-testid="hud-art-btn"
                onClick={() => runMenuAction(onOpenArt)}
                className="px-2.5 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-pink-400/60 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer"
              >
                <Palette className="w-4 h-4 text-pink-300 shrink-0" />
                <span>Rasm</span>
              </button>

              <button
                type="button"
                data-testid="hud-music-btn"
                onClick={() => runMenuAction(onOpenMusic)}
                className="px-2.5 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-sky-400/60 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer"
              >
                <Music2 className="w-4 h-4 text-sky-300 shrink-0" />
                <span>Musiqa</span>
              </button>

              <button
                type="button"
                data-testid="hud-travel-btn"
                onClick={() => runMenuAction(onOpenTravel)}
                className="px-2.5 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-amber-400/60 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer"
              >
                <Compass className="w-4 h-4 text-amber-300 shrink-0" />
                <span>Sayohat</span>
              </button>

              <button
                type="button"
                data-testid="hud-roadside-btn"
                onClick={() => runMenuAction(onOpenRoadside)}
                className="px-2.5 py-2 rounded-lg border border-amber-400/35 bg-amber-950/50 hover:border-amber-300 text-amber-100 text-xs font-semibold flex items-center gap-2 cursor-pointer"
              >
                <PhoneCall className="w-4 h-4 text-amber-300 shrink-0" />
                <span>Yo‘l yordam</span>
              </button>

              <div className="flex gap-1 min-w-0">
                <button
                  type="button"
                  data-testid="hud-bus-btn"
                  onClick={() => runMenuAction(onOpenBus)}
                  className="flex-1 min-w-0 px-2 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-emerald-400/60 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Bus className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="truncate">Avtobus</span>
                </button>
                {renderGpsButton('bus', BUS_STOPS[0].x, BUS_STOPS[0].z, BUS_STOPS[0].name)}
              </div>

              <div className="flex gap-1 min-w-0">
                <button
                  type="button"
                  data-testid="hud-salon-btn"
                  onClick={() => runMenuAction(onOpenSalon)}
                  className="flex-1 min-w-0 px-2 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-pink-400/60 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Scissors className="w-3.5 h-3.5 text-pink-300 shrink-0" />
                  <span className="truncate">Salon</span>
                </button>
                {renderGpsButton('salon', SALON_LOCATION.x, SALON_LOCATION.z, SALON_LOCATION.name)}
              </div>

              <button
                type="button"
                data-testid="hud-family-btn"
                onClick={() => runMenuAction(onOpenFamily)}
                className="px-2.5 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-rose-400/60 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer"
              >
                <Heart className="w-4 h-4 text-rose-400 shrink-0" />
                <span>Oila</span>
              </button>

              <div className="flex gap-1 min-w-0">
                <button
                  type="button"
                  data-testid="hud-school-btn"
                  onClick={() => runMenuAction(onOpenSchool)}
                  className="flex-1 min-w-0 px-2 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-amber-400/60 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span className="truncate">Maktab</span>
                </button>
                {renderGpsButton('school', SCHOOL_LOCATION.x, SCHOOL_LOCATION.z, SCHOOL_LOCATION.name)}
              </div>

              <div className="flex gap-1 min-w-0">
                <button
                  type="button"
                  data-testid="hud-workshop-btn"
                  onClick={() => triggerGpsPin(AUTO_REPAIR_ZONE.x, AUTO_REPAIR_ZONE.z, AUTO_REPAIR_ZONE.name)}
                  className="flex-1 min-w-0 px-2 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-amber-400/60 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Wrench className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span className="truncate">Ustaxona</span>
                </button>
                {renderGpsButton('workshop', AUTO_REPAIR_ZONE.x, AUTO_REPAIR_ZONE.z, AUTO_REPAIR_ZONE.name)}
              </div>

              <div className="flex gap-1 min-w-0">
                <button
                  type="button"
                  data-testid="hud-airport-btn"
                  onClick={() => triggerGpsPin(AIRPORT_RUNWAY_ZONE.x, AIRPORT_RUNWAY_ZONE.z, AIRPORT_RUNWAY_ZONE.name)}
                  className="flex-1 min-w-0 px-2 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-orange-400/60 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Plane className="w-3.5 h-3.5 text-orange-300 shrink-0" />
                  <span className="truncate">Aeroport</span>
                </button>
                {renderGpsButton('airport', AIRPORT_RUNWAY_ZONE.x, AIRPORT_RUNWAY_ZONE.z, AIRPORT_RUNWAY_ZONE.name)}
              </div>

              <div className="col-span-2 flex gap-1 min-w-0">
                <button
                  type="button"
                  data-testid="hud-prison-btn"
                  onClick={() => triggerGpsPin(PRISON_ZONE.x, PRISON_ZONE.z, PRISON_ZONE.name)}
                  className="flex-1 min-w-0 px-2 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-rose-400/60 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  <span className="truncate">Qamoqxona</span>
                </button>
                {renderGpsButton('prison', PRISON_ZONE.x, PRISON_ZONE.z, PRISON_ZONE.name)}
              </div>

              <div className="col-span-2 flex justify-center pt-0.5">
                <PWAInstallButton compact className="w-full flex items-center justify-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-400/15 px-2.5 py-1.5 text-[11px] font-bold text-amber-200 hover:bg-amber-400/25 cursor-pointer" />
              </div>

              <button
                type="button"
                onClick={() => runMenuAction(onOpenMap)}
                className="px-2.5 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-sky-300/60 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer"
              >
                <MapIcon className="w-4 h-4 text-sky-300 shrink-0" />
                <span>Xarita</span>
              </button>

              <button
                type="button"
                onClick={() => onCycleCamera()}
                className="px-2.5 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-white/30 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer"
              >
                <Camera className="w-4 h-4 text-slate-200 shrink-0" />
                <span>Kamera</span>
              </button>

              <button
                type="button"
                aria-label="Kun vaqtini almashtirish"
                onClick={() => onCycleTime()}
                className="px-2.5 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-amber-300/50 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer"
              >
                {hud.timeOfDay === 'sunrise' ? (
                  <Sunrise className="w-4 h-4 text-amber-200 shrink-0" />
                ) : hud.timeOfDay === 'day' ? (
                  <Sun className="w-4 h-4 text-amber-300 shrink-0" />
                ) : hud.timeOfDay === 'sunset' ? (
                  <Sunset className="w-4 h-4 text-orange-400 shrink-0" />
                ) : (
                  <Moon className="w-4 h-4 text-sky-300 shrink-0" />
                )}
                <span>
                  {hud.timeOfDay === 'sunrise'
                    ? 'Tong'
                    : hud.timeOfDay === 'day'
                      ? 'Kunduz'
                      : hud.timeOfDay === 'sunset'
                        ? 'Shom'
                        : 'Tun'}
                </span>
              </button>

              <button
                type="button"
                data-testid="weather-btn"
                aria-label="Ob-havoni almashtirish"
                onClick={() => onCycleWeather()}
                className="px-2.5 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-sky-300/50 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer"
              >
                {hud.weather === 'clear' ? (
                  <CloudSun className="w-4 h-4 text-[#facc15] shrink-0" />
                ) : hud.weather === 'rain' ? (
                  <CloudRain className="w-4 h-4 text-sky-300 shrink-0" />
                ) : (
                  <Snowflake className="w-4 h-4 text-white shrink-0" />
                )}
                <span>{hud.weather === 'clear' ? 'Ochiq' : hud.weather === 'rain' ? 'Yomg‘ir' : 'Qor'}</span>
              </button>

              <button
                type="button"
                data-testid="hud-filter-btn"
                aria-label="Vizual filtrni almashtirish"
                onClick={() => onCycleVisualFilter()}
                className="px-2.5 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-amber-300/50 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4 text-amber-300 shrink-0" />
                <span>Filtr: {getVisualFilterLabelUz(hud.visualFilter)}</span>
              </button>

              <button
                type="button"
                data-testid="hud-glb-export-btn"
                aria-label="Mashinani GLB eksport qilish"
                onClick={() => onExportGlb()}
                className="px-2.5 py-2 rounded-lg border border-white/10 bg-[#122036] hover:border-emerald-300/50 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>GLB eksport</span>
              </button>

              {/* Open World Car & Avatar Quick Actions */}
              <button
                type="button"
                data-testid="hud-enter-exit-btn"
                onClick={() => runMenuAction(onToggleEnterExit)}
                className="col-span-2 px-2.5 py-2 rounded-lg border border-teal-400/50 bg-teal-950/60 hover:bg-teal-900/70 text-teal-100 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <PersonStanding className="w-4 h-4 text-teal-300 shrink-0" />
                <span>
                  {hud.playerMode === 'driving'
                    ? 'Mashinadan tushish [F]'
                    : hud.playerMode === 'on_foot'
                      ? 'Mashinaga o‘tirish [F]'
                      : 'Tashqariga chiqish [F]'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onToggleDoors()}
                className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer ${
                  hud.doorsOpen
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                    : 'border-white/10 bg-[#122036] text-slate-200'
                }`}
              >
                <DoorOpen className="w-3.5 h-3.5" />
                <span>Eshik [O]</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleHood()}
                className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer ${
                  hud.hoodOpen
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                    : 'border-white/10 bg-[#122036] text-slate-200'
                }`}
              >
                <span>Kapot [B]</span>
              </button>

              <button
                type="button"
                data-testid="hud-windows-btn"
                onClick={() => onToggleWindows()}
                className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer ${
                  hud.windowsOpen
                    ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                    : 'border-white/10 bg-[#122036] text-slate-200'
                }`}
              >
                <Wind className="w-3.5 h-3.5" />
                <span>Oyna [V]</span>
              </button>

              <button
                type="button"
                data-testid="hud-hazard-btn"
                onClick={() => onToggleHazard()}
                className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer ${
                  hud.hazardOn
                    ? 'border-rose-400 bg-rose-500/25 text-rose-200'
                    : 'border-white/10 bg-[#122036] text-slate-200'
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Avariyka [G]</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleTrunk()}
                className={`col-span-2 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer ${
                  hud.trunkOpen
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                    : 'border-white/10 bg-[#122036] text-slate-200'
                }`}
              >
                <span>Bagajni {hud.trunkOpen ? 'yopish' : 'ochish'} [T]</span>
              </button>

              {(hud.mafia.stage === 'idle' || hud.mafia.stage === 'caught' || hud.mafia.stage === 'completed') && (
                <button
                  type="button"
                  data-testid="hud-mafia-btn"
                  onClick={() => runMenuAction(onTriggerMafia)}
                  className="col-span-2 px-2.5 py-2 rounded-lg border border-rose-500/60 bg-[#380c16] hover:bg-rose-950 text-rose-100 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>Mafiya topshirig‘i (2 mln)</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Mafia Offer Popup: HA / YO'Q */}
      {hud.mafia.stage === 'offered' && (
        <div
          className="pointer-events-auto self-center rounded-xl border-2 border-rose-500/80 shadow-2xl p-4 max-w-md w-[92vw] text-white"
          style={{ backgroundColor: 'rgba(28, 10, 18, 0.96)' }}
          data-testid="mafia-offer-card"
        >
          <div className="flex items-center gap-2 text-rose-400 text-xs font-extrabold uppercase tracking-wider mb-1">
            <ShieldAlert className="w-4 h-4" />
            <span>Mafiya · Maxfiy taklif</span>
          </div>
          <p className="text-sm font-semibold text-white leading-snug">
            “Men mafiyaman! Bitta yukni olib borib bersang, senga <span className="text-[#facc15] font-extrabold">2 000 000 so‘m</span> beraman. Rozimisan?”
          </p>
          <div className="mt-3 flex items-center gap-2.5">
            <button
              type="button"
              data-testid="mafia-accept-btn"
              onClick={onAcceptMafia}
              className="flex-1 py-2 rounded-lg bg-[#facc15] hover:bg-[#fde047] text-[#0f172a] font-extrabold text-sm cursor-pointer"
            >
              HA — Olib boraman
            </button>
            <button
              type="button"
              data-testid="mafia-decline-btn"
              onClick={onDeclineMafia}
              className="flex-1 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/20 text-white font-bold text-sm cursor-pointer"
            >
              YO‘Q
            </button>
          </div>
        </div>
      )}

      {/* Active Police Chase Danger Meter */}
      {hud.mafia.stage === 'chase' && (
        <div
          className="self-center rounded-lg border-2 border-blue-400/80 px-4 py-2 shadow-xl max-w-sm w-[88vw] text-center"
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.92)' }}
          data-testid="police-chase-banner"
        >
          <div className="text-xs font-extrabold text-rose-400 uppercase tracking-wider">
            YPX POLİTSİYA QUVYAPTI! Manzilga qoching!
          </div>
          <div className="mt-1.5 h-2 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 via-amber-400 to-red-500 transition-all duration-100"
              style={{ width: `${Math.max(8, Math.round(hud.mafia.chaseDanger * 100))}%` }}
            />
          </div>
        </div>
      )}

      {/* Out of Fuel alert & quick dispatch button */}
      {hud.outOfFuel && hud.roadside.stage === 'idle' && hud.mafia.stage !== 'offered' && (
        <div
          className="pointer-events-auto self-center mb-auto mt-3 rounded-xl border-2 border-rose-500/85 px-4 py-2.5 shadow-2xl flex items-center gap-3 max-w-md w-[92vw]"
          style={{ backgroundColor: 'rgba(42, 10, 18, 0.94)' }}
          role="alert"
          data-testid="out-of-fuel-banner"
        >
          <Fuel className="w-5 h-5 text-rose-400 shrink-0 animate-pulse" />
          <div className="flex-1 min-w-0">
            <div className="text-xs sm:text-sm font-extrabold text-rose-200 leading-tight">
              Benzin tugadi!
            </div>
            <div className="text-[11px] text-rose-100/85 leading-tight">
              Dvigatel o‘chdi. Telefon orqali yordam chaqiring.
            </div>
          </div>
          <button
            type="button"
            data-testid="out-of-fuel-call-btn"
            onClick={onOpenRoadside}
            className="px-3 py-1.5 rounded-lg bg-[#facc15] hover:bg-[#fde047] text-slate-950 font-extrabold text-xs whitespace-nowrap cursor-pointer"
          >
            Yordam chaqirish
          </button>
        </div>
      )}

      {/* Roadside active status pill (ETA progress, +Fuel progress, or awaiting payment) */}
      {hud.roadside.stage !== 'idle' && hud.roadside.stage !== 'departing' && (
        <div
          className="pointer-events-auto self-center mb-auto mt-3 rounded-xl border border-amber-400/60 px-4 py-2 shadow-2xl max-w-sm w-[90vw]"
          style={{ backgroundColor: 'rgba(11, 20, 35, 0.92)' }}
          data-testid="roadside-status-banner"
        >
          {hud.roadside.stage === 'working' && hud.roadside.serviceType === 'fuel' ? (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-extrabold text-emerald-300">
                <span>+Fuel Benzin quyilmoqda...</span>
                <span className="font-mono tabular-nums">
                  {Math.round(hud.roadside.refuelProgress * 100)}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-lime-300 transition-all duration-200"
                  style={{ width: `${Math.max(5, Math.round(hud.roadside.refuelProgress * 100))}%` }}
                />
              </div>
            </div>
          ) : hud.roadside.stage === 'awaiting_payment' ? (
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-extrabold text-emerald-300">
                Xizmat tayyor · To‘lov kutilmoqda
              </span>
              <button
                type="button"
                onClick={onOpenRoadside}
                className="px-2.5 py-1 rounded-lg bg-[#facc15] text-slate-950 text-xs font-extrabold cursor-pointer"
              >
                To‘lash
              </button>
            </div>
          ) : (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-amber-200">
                <span>
                  {hud.roadside.stage === 'towing'
                    ? 'Evakuator shoxobchaga bormoqda...'
                    : hud.roadside.stage === 'unloading'
                      ? 'Mashina tushirilmoqda...'
                      : hud.roadside.stage === 'working'
                        ? 'Evakuator yuklamoqda...'
                        : 'Yordam yo‘lda...'}
                </span>
                <span className="font-mono tabular-nums text-white">
                  {hud.roadside.stage === 'towing'
                    ? `${hud.roadside.distanceMeters} m`
                    : `${Math.ceil(hud.roadside.etaSeconds)} s`}
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-200"
                  style={{
                    width: `${
                      hud.roadside.totalEtaSeconds > 0 &&
                      (hud.roadside.stage === 'dispatched' || hud.roadside.stage === 'arriving')
                        ? Math.max(
                            8,
                            Math.round(
                              ((hud.roadside.totalEtaSeconds - hud.roadside.etaSeconds) /
                                hud.roadside.totalEtaSeconds) *
                                100,
                            ),
                          )
                        : 72
                    }%`,
                  }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mobile compact voice caption */}
      {showCaption && hud.caption && hud.mafia.stage !== 'offered' && (
        <div
          className={`md:hidden pointer-events-auto self-center rounded-lg pl-3 pr-1.5 py-1.5 border flex items-center gap-2 max-w-[92vw] ${
            hud.caption.mood === 'angry'
              ? 'border-rose-400/75'
              : 'border-teal-400/40'
          }`}
          style={{
            backgroundColor:
              hud.caption.mood === 'angry'
                ? 'rgba(54, 14, 24, 0.94)'
                : 'rgba(10, 26, 44, 0.92)',
          }}
        >
          <span className="text-xs text-white">
            <span className={`font-bold mr-1.5 ${hud.caption.mood === 'angry' ? 'text-rose-300' : 'text-teal-300'}`}>
              {hud.caption.speaker}:
            </span>
            “{hud.caption.text}”
          </span>
          <button
            type="button"
            aria-label="Xabarni yopish"
            onClick={() => setDismissedCaptionText(hud.caption?.text ?? null)}
            className="w-5 h-5 rounded text-slate-300 flex items-center justify-center shrink-0"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* BOTTOM BAR: Collapsible Minimap left, contextual E prompt center, Speedometer right */}
      <div className="flex items-end justify-between gap-3">
        {/* Bottom-Left Collapsible Toshkent Minimap */}
        <div className="hud-desktop-cluster relative pointer-events-auto flex flex-col items-start gap-1.5">
          {minimapOpen ? (
            <div className="relative">
              <canvas
                ref={minimapRef}
                width={142}
                height={142}
                className="rounded-full shadow-[0_6px_22px_rgba(0,0,0,0.55)]"
                aria-label="Toshkent xaritasi"
              />
              <button
                type="button"
                tabIndex={-1}
                data-testid="hud-minimap-toggle"
                onClick={(e) => {
                  e.currentTarget.blur();
                  setMinimapOpen(false);
                }}
                aria-label="Xaritani yashirish"
                className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-[#0f172a]/95 border border-white/25 text-slate-200 hover:text-[#facc15] flex items-center justify-center cursor-pointer shadow"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onOpenMap();
                }}
                className="absolute bottom-1 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-[#0f172a]/90 border border-white/15 text-[10px] font-semibold text-slate-200 hover:text-[#facc15] cursor-pointer whitespace-nowrap"
              >
                {hud.cityName}
              </button>
            </div>
          ) : (
            <button
              type="button"
              tabIndex={-1}
              data-testid="hud-minimap-toggle"
              onClick={(e) => {
                e.currentTarget.blur();
                setMinimapOpen(true);
              }}
              className="px-3 py-1.5 rounded-lg border border-white/15 text-xs font-bold text-slate-100 hover:text-[#facc15] flex items-center gap-1.5 cursor-pointer shadow-lg"
              style={{ backgroundColor: 'rgba(11, 20, 35, 0.86)' }}
            >
              <MapIcon className="w-3.5 h-3.5 text-sky-300" />
              <span>Xarita</span>
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Bottom-Center Contextual Pickup / Dropoff Action */}
        <div className="flex flex-col items-center gap-2 mx-auto">
          {hud.carWashPhase !== 'idle' && hud.carWashPhase !== 'done' && (
            <div
              data-testid="hud-car-wash-progress"
              className="rounded-lg border border-cyan-400/70 px-4 py-2 shadow-xl min-w-[220px] text-center"
              style={{ backgroundColor: 'rgba(10, 28, 44, 0.94)' }}
            >
              <div className="text-[11px] font-extrabold text-cyan-200 uppercase tracking-wide">
                {hud.carWashPhase === 'spraying'
                  ? 'AquaLux · Suv purkalmoqda...'
                  : hud.carWashPhase === 'soaping'
                    ? 'Sovun ko‘piklari...'
                    : hud.carWashPhase === 'brushing'
                      ? 'Cho‘tkalar ishlamoqda...'
                      : hud.carWashPhase === 'rinsing'
                        ? 'Chayish bosqichi...'
                        : 'Quritish...'}
              </div>
              <div className="mt-1.5 h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-cyan-400 transition-all duration-150"
                  style={{ width: `${Math.max(4, Math.min(100, Math.round(hud.carWashProgress * 100)))}%` }}
                />
              </div>
            </div>
          )}
          {hud.carRepairPhase !== 'idle' && hud.carRepairPhase !== 'done' && (
            <div
              data-testid="hud-auto-repair-progress"
              className="rounded-lg border border-amber-400/80 px-4 py-2 shadow-xl min-w-[240px] text-center"
              style={{ backgroundColor: 'rgba(28, 19, 8, 0.94)' }}
            >
              <div className="flex items-center justify-center gap-1.5 text-[11px] font-extrabold text-amber-200 uppercase tracking-wide">
                <Wrench className="w-3.5 h-3.5 text-amber-400 animate-spin" style={{ animationDuration: '2.2s' }} />
                <span>
                  {hud.carRepairPhase === 'lifting'
                    ? 'Ustaxona · Ko‘targich ko‘tarilmoqda...'
                    : hud.carRepairPhase === 'hammering'
                      ? 'Ustaxona · Pachoqlar tekislanmoqda...'
                      : hud.carRepairPhase === 'welding'
                        ? 'Ustaxona · Svarka ishlari...'
                        : hud.carRepairPhase === 'painting'
                          ? 'Ustaxona · Qayta bo‘yalmoqda...'
                          : 'Ustaxona · Polirovka va yakun...'}
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-amber-400 transition-all duration-150"
                  style={{ width: `${Math.max(4, Math.min(100, Math.round(hud.carRepairProgress * 100)))}%` }}
                />
              </div>
            </div>
          )}
          {hud.carDamagePct > 0 && hud.carRepairPhase === 'idle' && hud.playerMode === 'driving' && (
            <button
              type="button"
              data-testid="hud-damage-badge"
              onClick={() => onRouteAutoRepair?.()}
              className="pointer-events-auto rounded-lg border border-orange-400/75 px-3 py-1.5 shadow-lg flex items-center gap-2 cursor-pointer active:scale-[0.98] transition-transform"
              style={{ backgroundColor: 'rgba(34, 15, 8, 0.92)' }}
              title="Ustaxonaga GPS marshrut belgilash"
            >
              <Wrench className="w-3.5 h-3.5 text-orange-300 shrink-0" />
              <span className="text-[11px] font-extrabold text-orange-100">
                Pachoq: {hud.carDamagePct}%
              </span>
              <span className="text-[10px] font-bold text-amber-300 underline underline-offset-2">
                Ustaxona
              </span>
            </button>
          )}
          {hud.nearbyAction && (
            <button
              type="button"
              onClick={onTriggerAction}
              className={`pointer-events-auto rounded-lg px-5 py-2.5 shadow-xl border font-bold flex items-center gap-3 cursor-pointer active:scale-[0.98] transition-transform ${
                hud.nearbyAction.type === 'pickup'
                  ? 'bg-teal-500 border-teal-200/70 text-[#07201e]'
                  : hud.nearbyAction.type === 'npc_talk'
                    ? 'bg-sky-500 border-sky-200/80 text-slate-950'
                    : 'bg-[#facc15] border-amber-100/80 text-[#0f172a]'
              }`}
            >
              <span className="px-2 py-0.5 rounded bg-black/20 font-mono text-xs">E</span>
              <span className="text-left leading-tight">
                <span className="block text-sm">{hud.nearbyAction.label}</span>
                <span className="block text-[11px] font-medium opacity-85">
                  {hud.nearbyAction.sublabel}
                </span>
              </span>
            </button>
          )}
        </div>

        {/* Bottom-Right Gas/Fuel Gauge + Speedometer Cluster */}
        <div className="hud-desktop-speed hidden items-end gap-2.5">
          {/* Dedicated Bottom GAZ / BENZIN Gauge with Zapravkaga GPS button */}
          <div
            className={`pointer-events-auto flex flex-col justify-between rounded-lg px-3 py-2 border shadow-lg min-w-[144px] ${
              hud.fuel <= 0
                ? 'border-rose-500/90 animate-pulse'
                : hud.fuel < 25
                  ? 'border-amber-400/80'
                  : 'border-white/15'
            }`}
            style={{ backgroundColor: 'rgba(11, 20, 35, 0.86)' }}
            data-testid="hud-fuel"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Fuel
                  className={`w-4 h-4 shrink-0 ${
                    hud.fuel <= 0 || hud.fuel < 20
                      ? 'text-rose-400'
                      : hud.fuel < 45
                        ? 'text-amber-400'
                        : 'text-emerald-400'
                  }`}
                />
                <span className="text-[11px] font-extrabold tracking-wide text-slate-200">GAZ</span>
              </div>
              <span
                className={`text-sm font-mono font-extrabold tabular-nums ${
                  hud.fuel <= 0 || hud.fuel < 20
                    ? 'text-rose-400'
                    : hud.fuel < 45
                      ? 'text-amber-300'
                      : 'text-emerald-300'
                }`}
              >
                {Math.round(hud.fuel)}%
              </span>
            </div>

            <div className="mt-1.5 w-full h-2.5 rounded-full bg-slate-800/90 overflow-hidden border border-white/10">
              <div
                className={`h-full transition-all duration-200 ${
                  hud.fuel <= 0 || hud.fuel < 20
                    ? 'bg-rose-500'
                    : hud.fuel < 45
                      ? 'bg-amber-400'
                      : 'bg-emerald-400'
                }`}
                style={{ width: `${Math.max(0, Math.min(100, hud.fuel))}%` }}
              />
            </div>

            <div className="mt-1.5 flex items-center justify-between gap-2">
              <span className="text-[10px] font-mono text-slate-300 tabular-nums">
                {((Math.max(0, hud.fuel) / 100) * 40).toFixed(1)} L / 40 L
              </span>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onRouteGasStation();
                }}
                data-testid="hud-route-gas"
                className={`px-1.5 py-0.5 rounded text-[10px] font-bold cursor-pointer transition-colors ${
                  hud.fuel < 25
                    ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                    : 'bg-white/10 text-amber-300 hover:bg-white/20'
                }`}
                title="Eng yaqin zapravkaga GPS yo‘l chizish"
              >
                {hud.fuel <= 0 ? 'ZAPRAVKA!' : 'Zapravka'}
              </button>
            </div>
            {hud.fuel < 25 && (
              <div className="mt-1 text-[10px] font-bold text-rose-300 leading-tight">
                {hud.fuel <= 0 ? 'Gaz tugadi! Zapravkaga boring!' : 'Gaz kam qoldi!'}
              </div>
            )}
          </div>

          {/* Speed Limit Sign Badge while driving */}
          {hud.playerMode === 'driving' && (
            <div
              data-testid="hud-speed-limit"
              title={`Tezlik cheklovi: ${hud.speedLimitKmh} km/s`}
              className={`w-12 h-12 rounded-full border-4 flex items-center justify-center font-black text-base tabular-nums shadow-lg shrink-0 ${
                hud.speedKmh > hud.speedLimitKmh + 8
                  ? 'bg-rose-50 border-rose-600 text-rose-700 animate-pulse'
                  : 'bg-white border-rose-500 text-slate-900'
              }`}
            >
              {hud.speedLimitKmh}
            </div>
          )}

          {/* Analog Needle + Glowing Digital LED Speedometer Gauge */}
          <SpeedometerGauge
            speedKmh={hud.speedKmh}
            gear={hud.gear}
            isDrifting={hud.isDrifting}
          />
        </div>
      </div>

      {/* Responsive Landscape Touch Controls: Switchable Steering Wheel (Rol) + Real Pedals (GAZ / TORMOZ / (P)) */}
      <DrivingControls
        hudSpeedKmh={hud.speedKmh}
        hudGear={hud.gear}
        hudFuel={hud.fuel}
        hudIsDrifting={hud.isDrifting}
        playerMode={hud.playerMode}
        targetDistance={hud.targetDistance}
        targetName={targetName}
        isMafiaActive={isMafiaActive}
        speedZone={getSpeedZone(hud.speedKmh, hud.isDrifting)}
        formatDistance={formatDistance}
        onSetTouch={setTouch}
        onHorn={onHorn}
        onToggleEnterExit={onToggleEnterExit}
        onRouteGasStation={onRouteGasStation}
      />
    </div>
  );
}
