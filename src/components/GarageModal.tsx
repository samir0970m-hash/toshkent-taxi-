import { useRef, useState } from 'react';
import { Car, ChevronLeft, ChevronRight, Compass, Gauge, Palette, RotateCcw, Sparkles, Upload, Wrench, X, Zap } from 'lucide-react';
import {
  CAR_PHOTO_GALLERY,
  CARS,
  PAINT_MAP,
  PAINT_OPTIONS,
  UPGRADE_SPECS,
  VISUAL_TUNING_OPTIONS,
} from '../game/data';
import {
  formatSom,
  getCarUpgrades,
  getCarVisualTuning,
  getTunedCarStats,
  getUpgradePrice,
} from '../game/rules';
import type {
  CarId,
  CarPaintId,
  SaveState,
  UpgradeKey,
  VisualTuningCategory,
} from '../game/types';

interface GarageModalProps {
  save: SaveState;
  customGlbName?: string | null;
  onClose: () => void;
  onBuyOrSelect: (carId: CarId) => void;
  onPaint: (carId: CarId, paintId: CarPaintId) => void;
  onUpgrade: (carId: CarId, key: UpgradeKey) => void;
  onBuyVisualTuning?: (carId: CarId, category: VisualTuningCategory, optionId: string) => void;
  onLoadCustomGlb?: (file: File) => void;
  onResetCustomGlb?: () => void;
  onUiClick?: () => void;
}

type GarageTab = 'cars' | 'tuning' | 'visual' | 'aero';

function CarSilhouetteBanner({ carId, color }: { carId: CarId; color: string }) {
  const isHatch = carId === 'matiz' || carId === 'spark' || carId === 'mini_cooper';
  const isSuv = carId === 'tracker';
  const isGelik = carId === 'gelik';
  const isGtr = carId === 'gtr_r35';
  const isChiron = carId === 'bugatti_chiron';
  const isPorsche = carId === 'porsche_911';
  const isCharger = carId === 'charger_srt';
  const isR34 = carId === 'skyline_r34';
  const isSupra = carId === 'supra_mk4';
  const isRaptor = carId === 'ranger_raptor';
  const isM5 = carId === 'bmw_m5';
  const isCyber = carId === 'cybertruck';
  const isDark =
    color.toLowerCase() === '#1c2028' ||
    color.toLowerCase() === '#24303e' ||
    color.toLowerCase() === '#3b2c4e' ||
    color.toLowerCase() === '#1b2b5e';
  const strokeCol = isDark ? '#94a3b8' : '#0f172a';
  return (
    <div className="w-full h-24 rounded-md bg-gradient-to-b from-slate-800/95 to-slate-950/95 border border-white/10 flex items-center justify-center relative overflow-hidden">
      <svg viewBox="0 0 120 48" className="w-40 h-20" aria-hidden="true">
        {isGelik ? (
          <path d="M12 34 L12 12 L84 12 L89 21 L108 21 L108 34 Z" fill={color} stroke={strokeCol} strokeWidth="2.2" />
        ) : isCyber ? (
          <>
            <path d="M8 34 L10 21 L54 9 L114 23 L114 34 Z" fill={color} stroke="#94a3b8" strokeWidth="1.8" />
            <line x1="10" y1="22" x2="22" y2="22" stroke="#ef4444" strokeWidth="2" />
            <line x1="106" y1="23" x2="114" y2="23" stroke="#e0f2fe" strokeWidth="2" />
          </>
        ) : isRaptor ? (
          <>
            <path d="M8 34 L8 22 L42 22 L48 11 L82 11 L94 21 L112 22 L112 34 Z" fill={color} stroke={strokeCol} strokeWidth="2" />
            <rect x="46" y="8" width="34" height="2.4" rx="1" fill="#0f172a" />
            <rect x="26" y="18" width="18" height="4" fill="#1e293b" />
          </>
        ) : isChiron ? (
          <>
            <path d="M8 34 L12 24 L26 21 L44 13 L72 13 L94 23 L113 26 L113 34 Z" fill={color} stroke={strokeCol} strokeWidth="1.8" />
            <path d="M8 34 L12 24 L26 21 L44 13 L58 13 L58 34 Z" fill="#14161a" />
            <path d="M58 14 Q45 24 58 33" fill="none" stroke="#64748b" strokeWidth="1.6" />
          </>
        ) : isGtr || isR34 || isSupra ? (
          <>
            <path d="M9 34 L11 23 L22 21 L44 12 L74 12 L94 22 L112 25 L112 34 Z" fill={color} stroke="#94a3b8" strokeWidth="1.6" />
            <rect x="6" y="13" width="12" height="2.4" rx="1" fill="#0f172a" stroke="#94a3b8" strokeWidth="0.6" />
            <line x1="12" y1="15.4" x2="15" y2="22" stroke="#94a3b8" strokeWidth="1.4" />
            <circle cx="10.5" cy="25.5" r="2" fill="#ef4444" />
          </>
        ) : isM5 ? (
          <>
            <path d="M8 34 L11 22 L28 20 L46 11 L78 11 L96 20 L113 23 L113 34 Z" fill={color} stroke={strokeCol} strokeWidth="1.8" />
            <line x1="10" y1="24" x2="20" y2="24" stroke="#ef4444" strokeWidth="1.8" />
          </>
        ) : isPorsche ? (
          <>
            <path d="M10 34 L13 23 L28 19 Q50 9 74 14 L96 22 L112 26 L112 34 Z" fill={color} stroke="#94a3b8" strokeWidth="1.6" />
            <line x1="10" y1="26" x2="18" y2="26" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" />
          </>
        ) : isCharger ? (
          <>
            <path d="M7 34 L9 22 L28 20 L46 11 L78 11 L96 21 L114 23 L114 34 Z" fill={color} stroke={strokeCol} strokeWidth="1.8" />
            <rect x="6" y="18" width="9" height="2.2" rx="0.8" fill="#0f172a" />
          </>
        ) : isHatch ? (
          <>
            <path d="M14 34 L18 22 L38 11 L78 11 L96 22 L106 25 L106 34 Z" fill={color} stroke={strokeCol} strokeWidth="2" />
            {carId === 'mini_cooper' && (
              <>
                <path d="M35 12 L80 12 L76 16 L33 16 Z" fill="#0b0d12" />
                <rect x="16" y="11" width="9" height="2.5" rx="1" fill="#0b0d12" />
              </>
            )}
          </>
        ) : isSuv ? (
          <path d="M10 34 L12 18 L24 9 L82 9 L96 20 L110 23 L110 34 Z" fill={color} stroke={strokeCol} strokeWidth="2.2" />
        ) : (
          <path d="M8 34 L12 22 L30 19 L46 10 L82 10 L96 21 L112 24 L112 34 Z" fill={color} stroke={strokeCol} strokeWidth="2.2" />
        )}
        <circle cx="30" cy="35" r="8" fill="#1e293b" stroke="#cbd5e1" strokeWidth="2" />
        <circle cx="88" cy="35" r="8" fill="#1e293b" stroke="#cbd5e1" strokeWidth="2" />
        <rect x="52" y="5" width="14" height="5" rx="2" fill="#facc15" />
      </svg>
      <span className="absolute bottom-1.5 right-2 text-[9px] font-bold uppercase tracking-wider text-slate-400">
        3D Model
      </span>
    </div>
  );
}

function CarPhotoBanner({
  carId,
  name,
  color,
  angleIdx,
  onChangeAngle,
}: {
  carId: CarId;
  name: string;
  color: string;
  angleIdx: number;
  onChangeAngle: (nextIdx: number) => void;
}) {
  const photos = CAR_PHOTO_GALLERY[carId];
  if (!photos || photos.length === 0) {
    return <CarSilhouetteBanner carId={carId} color={color} />;
  }
  const safeIdx = ((angleIdx % photos.length) + photos.length) % photos.length;
  const current = photos[safeIdx];

  return (
    <div className="w-full h-24 rounded-md bg-[#f4f4f5] border border-slate-300/70 relative overflow-hidden flex items-center justify-center group">
      <img
        src={current.src}
        alt={`${name} — ${current.label}`}
        className="w-full h-full object-contain px-2 py-1"
      />
      {photos.length > 1 && (
        <>
          <button
            type="button"
            aria-label={`${name} oldingi rasm`}
            onClick={(e) => {
              e.stopPropagation();
              onChangeAngle((safeIdx - 1 + photos.length) % photos.length);
            }}
            className="absolute left-1 top-1/2 -translate-y-1/2 w-6 h-6 rounded bg-slate-900/75 hover:bg-slate-900 text-white flex items-center justify-center cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            aria-label={`${name} keyingi rasm`}
            onClick={(e) => {
              e.stopPropagation();
              onChangeAngle((safeIdx + 1) % photos.length);
            }}
            className="absolute right-1 top-1/2 -translate-y-1/2 w-6 h-6 rounded bg-slate-900/75 hover:bg-slate-900 text-white flex items-center justify-center cursor-pointer transition-colors"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <div className="absolute bottom-1 left-1.5 right-1.5 flex items-center justify-between pointer-events-none">
            <span className="text-[10px] font-bold bg-slate-900/80 text-white px-1.5 py-0.5 rounded leading-none">
              {current.label}
            </span>
            <span className="text-[10px] font-mono font-bold bg-slate-900/80 text-[#facc15] px-1.5 py-0.5 rounded leading-none tabular-nums">
              {safeIdx + 1}/{photos.length}
            </span>
          </div>
        </>
      )}
    </div>
  );
}

function StatComparisonBar({
  label,
  baseVal,
  tunedVal,
  maxRef,
  unit = '',
  barColor,
}: {
  label: string;
  baseVal: number;
  tunedVal: number;
  maxRef: number;
  unit?: string;
  barColor: string;
}) {
  const basePct = Math.min(100, (baseVal / maxRef) * 100);
  const bonusPct = Math.max(0, Math.min(100 - basePct, ((tunedVal - baseVal) / maxRef) * 100));
  const boosted = tunedVal > baseVal + 0.01;

  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="text-slate-300 font-medium">{label}</span>
        <span className="font-mono tabular-nums">
          <span className="text-white font-bold">
            {unit === 'km/s' ? `${Math.round(tunedVal)} ${unit}` : tunedVal.toFixed(1)}
          </span>
          {boosted && (
            <span className="text-emerald-400 ml-1.5 text-[11px] font-semibold">
              +{unit === 'km/s' ? Math.round(tunedVal - baseVal) : (tunedVal - baseVal).toFixed(1)}
            </span>
          )}
        </span>
      </div>
      <div className="h-2 rounded bg-slate-800 overflow-hidden flex">
        <div className="h-full" style={{ width: `${basePct}%`, backgroundColor: barColor }} />
        {bonusPct > 0 && (
          <div className="h-full bg-emerald-400" style={{ width: `${bonusPct}%` }} />
        )}
      </div>
    </div>
  );
}

export function GarageModal({
  save,
  customGlbName,
  onClose,
  onBuyOrSelect,
  onPaint,
  onUpgrade,
  onBuyVisualTuning,
  onLoadCustomGlb,
  onResetCustomGlb,
  onUiClick,
}: GarageModalProps) {
  const [tab, setTab] = useState<GarageTab>('cars');
  const [tuningCarId, setTuningCarId] = useState<CarId>(save.activeCar);
  const [cardAngles, setCardAngles] = useState<Partial<Record<CarId, number>>>({});
  const [tunePhotoIdx, setTunePhotoIdx] = useState<number>(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedTuneCarId = save.ownedCars.includes(tuningCarId) ? tuningCarId : save.activeCar;
  const selectedTuneCar = CARS.find((c) => c.id === selectedTuneCarId) ?? CARS[0];
  const tuneUpgrades = getCarUpgrades(save, selectedTuneCar.id);
  const tuneBaseStats = {
    maxSpeed: selectedTuneCar.maxSpeed,
    accel: selectedTuneCar.accel,
    handling: selectedTuneCar.handling,
  };
  const tuneStats = getTunedCarStats(selectedTuneCar, tuneUpgrades);
  const tunePaintHex =
    PAINT_MAP[save.carPaints[selectedTuneCar.id] ?? selectedTuneCar.defaultPaint]?.css ?? '#f5b700';

  const tunePhotos = CAR_PHOTO_GALLERY[selectedTuneCar.id] ?? [];
  const safeTunePhotoIdx = tunePhotos.length > 0 ? tunePhotoIdx % tunePhotos.length : 0;

  const activePaint = save.carPaints[save.activeCar] ?? 'yellow';
  const totalUpgradeLevels = tuneUpgrades.engine + tuneUpgrades.topSpeed + tuneUpgrades.handling;

  const upgradeIcon = (key: UpgradeKey) => {
    if (key === 'engine') return <Zap className="w-5 h-5 text-teal-300" />;
    if (key === 'topSpeed') return <Gauge className="w-5 h-5 text-[#facc15]" />;
    return <Compass className="w-5 h-5 text-sky-300" />;
  };

  const setCarAngle = (carId: CarId, idx: number) => {
    onUiClick?.();
    setCardAngles((prev) => ({ ...prev, [carId]: idx }));
  };

  const openTuningFor = (carId: CarId) => {
    onUiClick?.();
    setTuningCarId(carId);
    setTunePhotoIdx(0);
    setTab('tuning');
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-3 bg-[#050b14]/78">
      <div
        className="w-full max-w-6xl max-h-[94vh] flex flex-col rounded-xl border border-white/15 shadow-2xl text-white overflow-hidden"
        style={{ backgroundColor: '#0e192b' }}
        role="dialog"
        aria-label="O‘zbekiston mashinalari garaji"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-white/10 gap-3">
          <div>
            <h2
              className="text-xl sm:text-2xl font-bold text-white leading-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Garaj — O‘zbekiston mashinalari
            </h2>
            <p className="text-xs text-slate-300 mt-0.5 tabular-nums">
              Balans: <span className="text-[#facc15] font-bold">{formatSom(save.money)}</span>
              {' · '}
              {save.ownedCars.length}/{CARS.length} mashina
              {' · '}
              {Object.values(CAR_PHOTO_GALLERY).reduce((sum, list) => sum + (list?.length ?? 0), 0)} ta real foto
            </p>
          </div>
          <div className="flex items-center gap-2">
            {/* Tab Switcher */}
            <div className="flex items-center rounded-lg border border-white/15 bg-[#091220] p-1">
              <button
                type="button"
                data-testid="garage-tab-cars"
                onClick={() => {
                  onUiClick?.();
                  setTab('cars');
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  tab === 'cars'
                    ? 'bg-[#facc15] text-[#0f172a]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Car className="w-3.5 h-3.5" />
                <span>Mashinalar</span>
              </button>
              <button
                type="button"
                data-testid="garage-tab-tuning"
                onClick={() => openTuningFor(save.activeCar)}
                className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  tab === 'tuning'
                    ? 'bg-teal-400 text-[#052320]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>Tyuning</span>
              </button>
              <button
                type="button"
                data-testid="garage-tab-visual"
                onClick={() => {
                  onUiClick?.();
                  setTab('visual');
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  tab === 'visual'
                    ? 'bg-amber-400 text-[#0f172a]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Palette className="w-3.5 h-3.5" />
                <span>Vizual</span>
              </button>
              <button
                type="button"
                data-testid="garage-tab-aero"
                onClick={() => {
                  onUiClick?.();
                  setTab('aero');
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  tab === 'aero'
                    ? 'bg-cyan-400 text-[#051d24]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Aero & Neon</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onUiClick?.();
                onClose();
              }}
              aria-label="Garajni yopish"
              className="w-9 h-9 rounded-lg border border-white/15 flex items-center justify-center text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Cars Tab */}
        {tab === 'cars' && (
          <>
            {/* Paint Bar for active vehicle */}
            <div className="px-5 py-2 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 bg-[#0a1322]">
              <span className="text-xs font-semibold text-slate-300">
                Faol mashina rangi ({CARS.find((c) => c.id === save.activeCar)?.name}):
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {PAINT_OPTIONS.map((p) => {
                  const selected = activePaint === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        onUiClick?.();
                        onPaint(save.activeCar, p.id);
                      }}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border cursor-pointer transition-colors ${
                        selected
                          ? 'border-[#facc15] bg-slate-800 text-white'
                          : 'border-white/15 text-slate-300 hover:bg-slate-800/70'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/30"
                        style={{ backgroundColor: p.css }}
                      />
                      <span>{p.label}</span>
                      {p.price > 0 && !selected && (
                        <span className="text-[10px] text-slate-400 tabular-nums">
                          {Math.round(p.price / 1000)}k
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              {onLoadCustomGlb && (
                <div className="flex items-center gap-1.5">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".glb,.gltf"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) onLoadCustomGlb(file);
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    data-testid="garage-upload-glb"
                    onClick={() => {
                      onUiClick?.();
                      fileInputRef.current?.click();
                    }}
                    className="px-2.5 py-1 rounded-md text-xs font-bold border border-sky-400/50 bg-sky-950/60 hover:bg-sky-900/70 text-sky-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{customGlbName ? `GLB: ${customGlbName.slice(0, 12)}` : '3D GLB yuklash'}</span>
                  </button>
                  {customGlbName && onResetCustomGlb && (
                    <button
                      type="button"
                      onClick={() => {
                        onUiClick?.();
                        onResetCustomGlb();
                      }}
                      title="Standart 3D modelga qaytish"
                      className="p-1.5 rounded-md border border-white/15 text-slate-300 hover:bg-slate-800 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Showroom Grid (3x3 desktop with full-width car photo banners!) */}
            <div className="p-3.5 overflow-y-auto toshkent-scroll grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {CARS.map((car) => {
                const owned = save.ownedCars.includes(car.id);
                const active = save.activeCar === car.id;
                const canAfford = save.money >= car.price;
                const paintHex =
                  PAINT_MAP[save.carPaints[car.id] ?? car.defaultPaint]?.css ?? '#f5b700';
                const carUpgrades = owned ? getCarUpgrades(save, car.id) : undefined;
                const carLvlSum = carUpgrades
                  ? carUpgrades.engine + carUpgrades.topSpeed + carUpgrades.handling
                  : 0;
                const tuned = owned ? getTunedCarStats(car, carUpgrades) : car;
                const angleIdx = cardAngles[car.id] ?? 0;

                return (
                  <div
                    key={car.id}
                    className={`rounded-lg p-2.5 border flex flex-col justify-between gap-2 transition-colors ${
                      active
                        ? 'border-[#facc15] bg-[#16253f]'
                        : owned
                          ? 'border-teal-500/40 bg-[#122036]'
                          : 'border-white/10 bg-[#0b1526]'
                    }`}
                  >
                    <CarPhotoBanner
                      carId={car.id}
                      name={car.name}
                      color={paintHex}
                      angleIdx={angleIdx}
                      onChangeAngle={(next) => setCarAngle(car.id, next)}
                    />

                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="text-sm font-bold text-white leading-tight truncate">
                            {car.name}
                          </h3>
                          {carLvlSum > 0 && (
                            <span className="text-[10px] font-mono font-bold text-emerald-300 bg-emerald-950/70 border border-emerald-500/40 rounded px-1.5 py-0.5 tabular-nums">
                              +{carLvlSum} tyuning
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 truncate mt-0.5">
                          {car.brand} · {car.subtitle}
                        </p>
                      </div>
                    </div>

                    {/* Performance bars */}
                    <div className="grid grid-cols-3 gap-2 text-[10px]">
                      <div>
                        <div className="flex justify-between text-slate-400 mb-0.5">
                          <span>Tezlik</span>
                          <span className="font-mono text-white tabular-nums">
                            {Math.round(tuned.maxSpeed * 3.6)}
                          </span>
                        </div>
                        <div className="h-1.5 rounded bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-[#facc15]"
                            style={{ width: `${Math.min(100, (tuned.maxSpeed / 72) * 100)}%` }}
                          />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-slate-400 mb-0.5">
                          <span>Tezlanish</span>
                          <span className="font-mono text-white tabular-nums">
                            {tuned.accel.toFixed(0)}
                          </span>
                        </div>
                        <div className="h-1.5 rounded bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-teal-400"
                            style={{ width: `${Math.min(100, (tuned.accel / 50) * 100)}%` }}
                          />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-slate-400 mb-0.5">
                          <span>Daromad</span>
                          <span className="font-mono text-emerald-300 tabular-nums">
                            x{car.fareMultiplier.toFixed(2)}
                          </span>
                        </div>
                        <div className="h-1.5 rounded bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-emerald-400"
                            style={{ width: `${Math.min(100, (car.fareMultiplier / 3.4) * 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/10">
                      <div className="text-xs font-bold tabular-nums text-[#facc15]">
                        {owned ? (active ? 'Faol mashina' : 'Sotib olingan') : formatSom(car.price)}
                      </div>
                      <div className="flex items-center gap-1.5">
                        {owned && (
                          <button
                            type="button"
                            onClick={() => openTuningFor(car.id)}
                            className="px-2 py-1 rounded-md text-[11px] font-semibold border border-teal-400/50 text-teal-200 hover:bg-teal-900/40 cursor-pointer flex items-center gap-1 whitespace-nowrap"
                          >
                            <Wrench className="w-3 h-3" />
                            <span>Tyuning</span>
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={!owned && !canAfford}
                          onClick={() => {
                            onUiClick?.();
                            onBuyOrSelect(car.id);
                          }}
                          className={`px-3 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-slate-700 text-slate-200 cursor-default'
                              : owned
                                ? 'bg-teal-500 hover:bg-teal-400 text-[#052320]'
                                : canAfford
                                  ? 'bg-[#facc15] hover:bg-[#fde047] text-[#0f172a]'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          {active ? 'Haydayapsiz' : owned ? 'Tanlash' : 'Sotib olish'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Tuning & Multi-Angle Photo Gallery Tab */}
        {tab === 'tuning' && (
          <div className="p-4 sm:p-5 overflow-y-auto toshkent-scroll space-y-4">
            {/* Owned Car Selector Bar */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-slate-400 mr-1">
                Mashina galereyasi:
              </span>
              {CARS.filter((c) => save.ownedCars.includes(c.id) || (CAR_PHOTO_GALLERY[c.id]?.length ?? 0) > 0).map(
                (c) => {
                  const isOwned = save.ownedCars.includes(c.id);
                  const isSel = c.id === selectedTuneCar.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      disabled={!isOwned}
                      onClick={() => {
                        onUiClick?.();
                        setTuningCarId(c.id);
                        setTunePhotoIdx(0);
                      }}
                      className={`px-3 py-1 rounded-md text-xs font-semibold border transition-colors ${
                        isSel
                          ? 'border-teal-400 bg-teal-950/60 text-white cursor-pointer'
                          : isOwned
                            ? 'border-white/15 bg-[#0a1322] text-slate-300 hover:bg-slate-800 cursor-pointer'
                            : 'border-white/10 bg-[#080f1c] text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {c.name}
                      {!isOwned ? ' (Qulflangan)' : ''}
                    </button>
                  );
                },
              )}
            </div>

            {/* Featured Multi-Angle Photo Showcase & Performance Bars */}
            <div className="rounded-lg border border-white/15 bg-[#0b1526] p-4 grid grid-cols-1 md:grid-cols-[310px_1fr] gap-5 items-center">
              <div className="space-y-2">
                {tunePhotos.length > 0 ? (
                  <>
                    <div className="w-full h-40 rounded-lg bg-white border border-slate-300/70 overflow-hidden flex items-center justify-center relative">
                      <img
                        src={tunePhotos[safeTunePhotoIdx].src}
                        alt={`${selectedTuneCar.name} — ${tunePhotos[safeTunePhotoIdx].label}`}
                        className="w-full h-full object-contain p-2"
                      />
                      <span className="absolute bottom-2 left-2 text-[11px] font-bold bg-slate-900/85 text-white px-2 py-0.5 rounded">
                        {tunePhotos[safeTunePhotoIdx].label}
                      </span>
                    </div>
                    {tunePhotos.length > 1 && (
                      <div className="flex items-center gap-2">
                        {tunePhotos.map((photo, idx) => (
                          <button
                            key={photo.src}
                            type="button"
                            onClick={() => {
                              onUiClick?.();
                              setTunePhotoIdx(idx);
                            }}
                            className={`flex-1 h-12 rounded-md bg-white border-2 p-0.5 overflow-hidden cursor-pointer transition-colors ${
                              idx === safeTunePhotoIdx
                                ? 'border-[#facc15]'
                                : 'border-transparent opacity-75 hover:opacity-100'
                            }`}
                          >
                            <img
                              src={photo.src}
                              alt={`${selectedTuneCar.name} — ${photo.label}`}
                              className="w-full h-full object-contain"
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <CarSilhouetteBanner carId={selectedTuneCar.id} color={tunePaintHex} />
                )}
              </div>

              <div className="space-y-3">
                <div>
                  <h3 className="text-xl font-bold text-white leading-tight">
                    {selectedTuneCar.name}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                    Umumiy tyuning darajasi:{' '}
                    <span className="text-emerald-300 font-bold">{totalUpgradeLevels}/15</span>
                  </p>
                </div>

                <StatComparisonBar
                  label="Maksimal tezlik"
                  baseVal={tuneBaseStats.maxSpeed * 3.6}
                  tunedVal={tuneStats.maxSpeed * 3.6}
                  maxRef={260}
                  unit="km/s"
                  barColor="#facc15"
                />
                <StatComparisonBar
                  label="Dvigatel tezlanishi"
                  baseVal={tuneBaseStats.accel}
                  tunedVal={tuneStats.accel}
                  maxRef={52}
                  barColor="#14b8a6"
                />
                <StatComparisonBar
                  label="Boshqaruv va tormoz"
                  baseVal={tuneBaseStats.handling}
                  tunedVal={tuneStats.handling}
                  maxRef={5.2}
                  barColor="#38bdf8"
                />
              </div>
            </div>

            {/* 3 Performance Upgrade Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {UPGRADE_SPECS.map((spec) => {
                const currentLvl = tuneUpgrades[spec.key];
                const isMax = currentLvl >= spec.maxLevel;
                const price = getUpgradePrice(selectedTuneCar.id, spec.key, currentLvl);
                const canAfford = save.money >= price;

                const beforeText =
                  spec.key === 'topSpeed'
                    ? `${Math.round(tuneStats.maxSpeed * 3.6)} km/s`
                    : spec.key === 'engine'
                      ? tuneStats.accel.toFixed(1)
                      : tuneStats.handling.toFixed(2);

                const nextStats = isMax
                  ? tuneStats
                  : getTunedCarStats(selectedTuneCar, {
                      ...tuneUpgrades,
                      [spec.key]: currentLvl + 1,
                    });

                const afterText =
                  spec.key === 'topSpeed'
                    ? `${Math.round(nextStats.maxSpeed * 3.6)} km/s`
                    : spec.key === 'engine'
                      ? nextStats.accel.toFixed(1)
                      : nextStats.handling.toFixed(2);

                return (
                  <div
                    key={spec.key}
                    data-testid={`upgrade-card-${spec.key}`}
                    className={`rounded-lg border p-4 flex flex-col justify-between gap-3 ${
                      isMax
                        ? 'border-emerald-500/45 bg-[#0e2326]'
                        : 'border-white/12 bg-[#122036]'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="w-9 h-9 rounded-lg bg-[#091526] border border-white/10 flex items-center justify-center shrink-0">
                          {upgradeIcon(spec.key)}
                        </div>
                        <span className="font-mono text-xs font-bold text-slate-300 tabular-nums">
                          {currentLvl}/{spec.maxLevel} daraja
                        </span>
                      </div>

                      <div>
                        <h4 className="text-sm font-bold text-white leading-snug">{spec.label}</h4>
                        <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                          {spec.subtitle}
                        </p>
                      </div>

                      {/* Segmented Level Indicator */}
                      <div className="grid grid-cols-5 gap-1.5 pt-0.5" aria-hidden="true">
                        {Array.from({ length: spec.maxLevel }).map((_, i) => (
                          <div
                            key={i}
                            className={`h-2 rounded-sm ${
                              i < currentLvl
                                ? spec.key === 'engine'
                                  ? 'bg-teal-400'
                                  : spec.key === 'topSpeed'
                                    ? 'bg-[#facc15]'
                                    : 'bg-sky-400'
                                : 'bg-slate-800 border border-white/5'
                            }`}
                          />
                        ))}
                      </div>

                      {/* Stat Delta Preview */}
                      <div className="text-xs font-mono bg-[#091526] border border-white/10 rounded px-2.5 py-1.5 flex items-center justify-between tabular-nums">
                        <span className="text-slate-300">{beforeText}</span>
                        <span className="text-slate-500">→</span>
                        <span className={isMax ? 'text-emerald-400 font-bold' : 'text-emerald-300 font-bold'}>
                          {isMax ? 'Maksimal' : afterText}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-white/10">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400">Narxi</span>
                        <span className="font-bold text-[#facc15] tabular-nums">
                          {isMax ? 'To‘liq kuchaytirildi' : formatSom(price)}
                        </span>
                      </div>
                      <button
                        type="button"
                        data-testid={`upgrade-btn-${spec.key}`}
                        disabled={isMax || !canAfford}
                        onClick={() => onUpgrade(selectedTuneCar.id, spec.key)}
                        className={`w-full py-2 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                          isMax
                            ? 'bg-emerald-900/50 text-emerald-300 border border-emerald-500/40 cursor-default'
                            : canAfford
                              ? 'bg-[#facc15] hover:bg-[#fde047] text-[#0f172a]'
                              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        {isMax ? 'Maksimal daraja' : canAfford ? 'Kuchaytirish' : 'Pul yetarli emas'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Visual Tuning Tab (Rims, Spoiler, Bumper, Headlights, Tint, Interior) */}
        {tab === 'visual' && (
          <div className="p-4 sm:p-5 overflow-y-auto toshkent-scroll space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-white">
                  Vizual Tyuning — {CARS.find((c) => c.id === save.activeCar)?.name}
                </h3>
                <p className="text-xs text-slate-400">
                  Disk, spoyler, bamper, faralar, tonirovka va salon rangi real 3D modelda darhol o‘zgaradi
                </p>
              </div>
              <span className="font-mono text-xs font-bold text-[#facc15]">
                Balans: {formatSom(save.money)}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {([
                { key: 'rims', label: 'Disklar (Rims)' },
                { key: 'spoiler', label: 'Spoyler' },
                { key: 'bumper', label: 'Old bamper' },
                { key: 'headlights', label: 'Fara nuri' },
                { key: 'tint', label: 'Oyna tonirovkasi' },
                { key: 'interior', label: 'Salon rangi' },
              ] as Array<{ key: VisualTuningCategory; label: string }>).map((cat) => {
                const currentTuning = getCarVisualTuning(save, save.activeCar);
                const opts = VISUAL_TUNING_OPTIONS[cat.key];
                return (
                  <div
                    key={cat.key}
                    className="rounded-lg border border-white/12 bg-[#122036] p-3.5 space-y-2.5"
                  >
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                      {cat.label}
                    </h4>
                    <div className="space-y-1.5">
                      {opts.map((opt) => {
                        const isActive = currentTuning[cat.key] === opt.id;
                        const canBuy = isActive || save.money >= opt.price;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={!canBuy}
                            onClick={() => {
                              onUiClick?.();
                              onBuyVisualTuning?.(save.activeCar, cat.key, opt.id);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-md border text-xs font-semibold transition-colors cursor-pointer ${
                              isActive
                                ? 'border-[#facc15] bg-amber-500/20 text-white'
                                : canBuy
                                  ? 'border-white/10 bg-[#0b1526] text-slate-200 hover:border-teal-400/50'
                                  : 'border-white/5 bg-[#09111f] text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              {'swatch' in opt && opt.swatch && (
                                <span
                                  className="w-3.5 h-3.5 rounded-full border border-white/30"
                                  style={{ backgroundColor: opt.swatch }}
                                />
                              )}
                              <span>{opt.label}</span>
                            </span>
                            <span className="font-mono text-[11px]">
                              {isActive ? 'Faol' : opt.price === 0 ? 'Bepul' : formatSom(opt.price)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Aero & Neon Tab (Aerodynamic Spoilers & Neon Underglow on owned cars) */}
        {tab === 'aero' && (() => {
          const currentTuning = getCarVisualTuning(save, selectedTuneCar.id);
          const spoilerOpts = VISUAL_TUNING_OPTIONS.spoiler;
          const underglowOpts = VISUAL_TUNING_OPTIONS.underglow;
          const rimOpts = VISUAL_TUNING_OPTIONS.rims;
          const activeUnderglowOpt =
            underglowOpts.find((o) => o.id === currentTuning.underglow) ?? underglowOpts[0];
          const activeRimOpt = rimOpts.find((o) => o.id === currentTuning.rims) ?? rimOpts[0];
          const isRainbow = currentTuning.underglow === 'rainbow';
          const underglowBarBg = isRainbow
            ? 'linear-gradient(90deg, #ef4444, #f59e0b, #10b981, #06b6d4, #8b5cf6, #ec4899)'
            : currentTuning.underglow === 'none'
              ? 'transparent'
              : activeUnderglowOpt.swatch;
          return (
            <div className="p-4 sm:p-5 overflow-y-auto toshkent-scroll space-y-4">
              {/* Owned car selector */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-semibold text-slate-400">Mashina:</span>
                  {CARS.filter((c) => save.ownedCars.includes(c.id)).map((c) => {
                    const isSel = c.id === selectedTuneCar.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          onUiClick?.();
                          setTuningCarId(c.id);
                        }}
                        className={`px-3 py-1 rounded-md text-xs font-bold border transition-colors cursor-pointer ${
                          isSel
                            ? 'border-cyan-400 bg-cyan-950/70 text-cyan-100'
                            : 'border-white/15 bg-[#0a1322] text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        {c.name}
                      </button>
                    );
                  })}
                </div>
                <span className="font-mono text-xs font-bold text-[#facc15] tabular-nums">
                  Balans: {formatSom(save.money)}
                </span>
              </div>

              {/* Live preview strip */}
              <div className="rounded-xl border border-cyan-400/25 bg-[#081221] p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                    Aero & Neon Ko‘rinishi
                  </div>
                  <h3 className="text-base font-bold text-white mt-0.5">
                    {selectedTuneCar.name} — {spoilerOpts.find((o) => o.id === currentTuning.spoiler)?.label ?? 'Yo‘q'} ·{' '}
                    {activeUnderglowOpt.label}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Aerodinamik spoylerlar va ostki neon yorug‘lik real 3D modelda darhol porlaydi
                  </p>
                </div>
                <div className="relative w-56 h-20 rounded-lg bg-slate-950/90 border border-white/10 flex flex-col items-center justify-center shrink-0 overflow-hidden">
                  <svg viewBox="0 0 120 42" className="w-40 h-14 relative z-10" aria-hidden="true">
                    {currentTuning.spoiler !== 'none' && (
                      <>
                        <rect
                          x={currentTuning.spoiler === 'lip' ? 12 : 8}
                          y={currentTuning.spoiler === 'aero' ? 6 : currentTuning.spoiler === 'gt' ? 10 : 17}
                          width={currentTuning.spoiler === 'lip' ? 10 : 16}
                          height={currentTuning.spoiler === 'aero' ? 3 : 2.5}
                          rx="1"
                          fill={currentTuning.spoiler === 'aero' ? '#ef4444' : '#cbd5e1'}
                        />
                        {currentTuning.spoiler === 'aero' && (
                          <rect x="10" y="10" width="12" height="2" rx="1" fill="#0f172a" stroke="#64748b" strokeWidth="0.6" />
                        )}
                        <line x1="16" y1="12" x2="18" y2="21" stroke="#94a3b8" strokeWidth="1.6" />
                      </>
                    )}
                    <path
                      d="M10 30 L14 20 L30 17 L48 9 L80 9 L96 19 L110 22 L110 30 Z"
                      fill={tunePaintHex}
                      stroke="#334155"
                      strokeWidth="1.6"
                    />
                    <circle cx="32" cy="31" r="7" fill="#0f172a" stroke={activeRimOpt.swatch} strokeWidth="2.2" />
                    <circle cx="32" cy="31" r="2.6" fill={activeRimOpt.swatch} />
                    <circle cx="88" cy="31" r="7" fill="#0f172a" stroke={activeRimOpt.swatch} strokeWidth="2.2" />
                    <circle cx="88" cy="31" r="2.6" fill={activeRimOpt.swatch} />
                  </svg>
                  <div
                    className="w-36 h-2.5 rounded-full -mt-1.5 transition-all duration-300"
                    style={{
                      background: underglowBarBg,
                      boxShadow:
                        currentTuning.underglow === 'none'
                          ? 'none'
                          : isRainbow
                            ? '0 0 18px 4px rgba(56,189,248,0.65), 0 0 26px 6px rgba(168,85,247,0.45)'
                            : `0 0 18px 5px ${activeUnderglowOpt.swatch}aa`,
                      opacity: currentTuning.underglow === 'none' ? 0 : 0.92,
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Aerodynamic Spoilers */}
                <div className="rounded-xl border border-white/12 bg-[#122036] p-4 space-y-3">
                  <div>
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                      Aerodinamik Spoylerlar
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Yuqori tezlikda barqarorlik va sport ko‘rinishi
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {spoilerOpts.map((opt) => {
                      const isActive = currentTuning.spoiler === opt.id;
                      const canBuy = isActive || save.money >= opt.price;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          data-testid={`aero-spoiler-${opt.id}`}
                          disabled={!canBuy}
                          onClick={() => {
                            onUiClick?.();
                            onBuyVisualTuning?.(selectedTuneCar.id, 'spoiler', opt.id);
                          }}
                          className={`flex flex-col items-start justify-between gap-2 rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                            isActive
                              ? 'border-[#facc15] bg-amber-500/20 text-white'
                              : canBuy
                                ? 'border-white/10 bg-[#0b1526] text-slate-200 hover:border-cyan-400/50'
                                : 'border-white/5 bg-[#09111f] text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          <div className="flex w-full items-center justify-between gap-2">
                            <span className="text-xs font-bold">{opt.label}</span>
                            {opt.id === 'aero' && (
                              <span className="rounded bg-rose-500/25 px-1.5 py-0.5 text-[10px] font-bold text-rose-200">
                                Twin-Wing
                              </span>
                            )}
                          </div>
                          <span className="font-mono text-[11px] text-[#facc15] tabular-nums">
                            {isActive ? 'O‘rnatilgan' : opt.price === 0 ? 'Bepul' : formatSom(opt.price)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Neon Underglow */}
                <div className="rounded-xl border border-white/12 bg-[#122036] p-4 space-y-3">
                  <div>
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">
                      Neon Underglow (Ostki chiroq)
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Tungi ko‘chalarda mashina ostini yorqin neon nur bilan yoritadi
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {underglowOpts.map((opt) => {
                      const isActive = currentTuning.underglow === opt.id;
                      const canBuy = isActive || save.money >= opt.price;
                      const swatchBg =
                        opt.id === 'rainbow'
                          ? 'linear-gradient(90deg, #ef4444, #f59e0b, #10b981, #06b6d4, #8b5cf6)'
                          : opt.swatch;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          data-testid={`aero-underglow-${opt.id}`}
                          disabled={!canBuy}
                          onClick={() => {
                            onUiClick?.();
                            onBuyVisualTuning?.(selectedTuneCar.id, 'underglow', opt.id);
                          }}
                          className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                            isActive
                              ? 'border-cyan-400 bg-cyan-500/20 text-white'
                              : canBuy
                                ? 'border-white/10 bg-[#0b1526] text-slate-200 hover:border-cyan-400/50'
                                : 'border-white/5 bg-[#09111f] text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="w-5 h-5 rounded-full shrink-0 border border-white/30"
                              style={{
                                background: swatchBg,
                                boxShadow:
                                  opt.id === 'none'
                                    ? 'none'
                                    : opt.id === 'rainbow'
                                      ? '0 0 10px rgba(56,189,248,0.8)'
                                      : `0 0 10px ${opt.swatch}cc`,
                              }}
                            />
                            <span className="text-xs font-bold truncate">{opt.label}</span>
                          </div>
                          <span className="font-mono text-[11px] text-cyan-200 tabular-nums shrink-0">
                            {isActive ? 'Faol' : opt.price === 0 ? 'Bepul' : formatSom(opt.price)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Wheel Rim Upgrades */}
                <div className="rounded-xl border border-white/12 bg-[#122036] p-4 space-y-3 lg:col-span-2">
                  <div>
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                      Disklar (Wheel Rim Upgrades)
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Xrom, 24K Oltin, Bronza Alloy va Karbon disklar real 3D g‘ildiraklarda darhol yangilanadi
                    </p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                    {rimOpts.map((opt) => {
                      const isActive = currentTuning.rims === opt.id;
                      const canBuy = isActive || save.money >= opt.price;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          data-testid={`aero-rim-${opt.id}`}
                          disabled={!canBuy}
                          onClick={() => {
                            onUiClick?.();
                            onBuyVisualTuning?.(selectedTuneCar.id, 'rims', opt.id);
                          }}
                          className={`flex flex-col items-center justify-between gap-2 rounded-lg border px-2.5 py-2.5 text-center transition-colors cursor-pointer ${
                            isActive
                              ? 'border-[#facc15] bg-amber-500/20 text-white'
                              : canBuy
                                ? 'border-white/10 bg-[#0b1526] text-slate-200 hover:border-amber-400/50'
                                : 'border-white/5 bg-[#09111f] text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          <span
                            className="w-8 h-8 rounded-full border-2 border-slate-500 flex items-center justify-center shadow-inner"
                            style={{ backgroundColor: '#0f172a' }}
                          >
                            <span
                              className="w-5 h-5 rounded-full border-2"
                              style={{ borderColor: opt.swatch, backgroundColor: `${opt.swatch}44` }}
                            />
                          </span>
                          <span className="text-[11px] font-bold leading-tight">{opt.label}</span>
                          <span className="font-mono text-[10px] text-[#facc15] tabular-nums">
                            {isActive ? 'Faol' : opt.price === 0 ? 'Bepul' : formatSom(opt.price)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
