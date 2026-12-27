import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Droplets, Lock, Shovel, Sparkles, Sprout, Wheat, X } from 'lucide-react';
import { CROP_SPECS, SEASON_SPECS } from '../game/lifeCatalog';
import {
  canPerformFarmAction,
  createDefaultFarmPlots,
  getAllowedFarmAction,
  REQUIRED_WATERINGS,
  type FarmWorkKind,
} from '../game/lifeRules';
import { formatSom } from '../game/rules';
import type { CropType, FarmPlotState, SaveState } from '../game/types';

interface FarmModalProps {
  save: SaveState;
  onClose: () => void;
  onStartWork?: (plotId: number, kind: FarmWorkKind) => void;
  onPlow: (plotId: number) => void;
  onPlant: (plotId: number, crop: CropType) => void;
  onWater: (plotId: number) => void;
  onHarvest: (plotId: number) => void;
  onNavigateGps?: () => void;
}

interface ActiveWorkAnim {
  plotId: number;
  kind: FarmWorkKind;
  crop?: CropType;
  progress: number; // 0..1
}

const WORK_DURATION_MS = 2400;
const CROP_KEYS: CropType[] = ['paxta', 'bugdoy', 'anor', 'qovun'];

const SEQUENCE_STEPS: Array<{ key: FarmWorkKind; label: string }> = [
  { key: 'plow', label: '1. Haydash' },
  { key: 'plant', label: '2. Ekish' },
  { key: 'water', label: '3. Sug‘orish' },
  { key: 'harvest', label: '4. Yig‘ish' },
];

/**
 * Lightweight inline articulated character showing the real-time physical body
 * movement (torso bend, knee crouch, arm swing, tool prop, and particle puffs)
 * during the 2.4s locked farming work animation.
 */
const FarmerActionFigure: React.FC<{ kind: FarmWorkKind; progress: number }> = ({ kind, progress }) => {
  const wave = Math.sin(progress * Math.PI * 4);
  const pulse = 0.5 + 0.5 * Math.sin(progress * Math.PI * 6);

  const torsoAngle =
    kind === 'plow' ? 18 + wave * 12 :
    kind === 'plant' ? 36 + Math.abs(wave) * 10 :
    kind === 'water' ? 12 + wave * 6 :
    progress < 0.55 ? 36 - progress * 16 : -6;

  const hipDrop =
    kind === 'plant' ? 9 + pulse * 3 :
    kind === 'harvest' ? (progress < 0.5 ? 9 : -2) :
    kind === 'plow' ? 2 + Math.max(0, wave) * 3 : 0;

  const armAngle =
    kind === 'plow' ? 20 + wave * 24 :
    kind === 'plant' ? 28 + wave * 14 :
    kind === 'water' ? 6 + wave * 10 :
    progress < 0.55 ? 34 : -75;

  const toolColor =
    kind === 'plow' ? '#f59e0b' :
    kind === 'plant' ? '#10b981' :
    kind === 'water' ? '#38bdf8' : '#facc15';

  return (
    <svg
      viewBox="0 0 110 86"
      className="h-20 w-24 shrink-0 overflow-visible"
      aria-hidden="true"
    >
      {/* Soil strip */}
      <rect x="6" y="72" width="98" height="8" rx="4" fill="#5c3d2e" />
      <ellipse cx="74" cy="72" rx="18" ry="3.5" fill="#3f271c" opacity={0.85} />

      {/* Dynamic action particles */}
      {kind === 'plow' && (
        <g fill="#d97706" opacity={0.6 + pulse * 0.4}>
          <circle cx={72 + wave * 8} cy={65 - pulse * 10} r={3.2} />
          <circle cx={82 - wave * 6} cy={61 - pulse * 12} r={2.4} />
          <circle cx={65 + wave * 5} cy={67 - pulse * 8} r={2.6} />
        </g>
      )}
      {kind === 'plant' && (
        <g>
          <circle cx="74" cy={66 - pulse * 4} r="3" fill="#fde68a" opacity={progress < 0.6 ? 0.95 : 0.3} />
          <path
            d={`M74,72 Q74,${68 - progress * 14} ${79},${67 - progress * 16}`}
            stroke="#22c55e"
            strokeWidth="2.8"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d={`M74,${70 - progress * 8} Q69,${67 - progress * 10} 67,${65 - progress * 12}`}
            stroke="#4ade80"
            strokeWidth="2.2"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      )}
      {kind === 'water' && (
        <g fill="#38bdf8" opacity={0.9}>
          <circle cx={72 + wave * 4} cy={52 + (progress * 42) % 20} r="2.1" />
          <circle cx={78 + wave * 4} cy={50 + ((progress * 42) + 8) % 20} r="2.3" />
          <circle cx={84 + wave * 4} cy={52 + ((progress * 42) + 14) % 20} r="1.8" />
        </g>
      )}
      {kind === 'harvest' && (
        <g fill="#facc15" opacity={0.75 + pulse * 0.25}>
          <circle cx="74" cy={56 - progress * 24} r="4.2" />
          <circle cx="62" cy={42 - pulse * 8} r="2.1" />
          <circle cx="88" cy={38 - pulse * 6} r="2.2" />
        </g>
      )}

      {/* Character articulated rig */}
      <g transform={`translate(34, ${hipDrop})`}>
        {/* Back leg */}
        <line
          x1="-3"
          y1="44"
          x2={kind === 'plant' ? -12 : -8}
          y2={72 - hipDrop}
          stroke="#1e3a8a"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        {/* Front leg */}
        <line
          x1="4"
          y1="44"
          x2={kind === 'plant' ? 14 : 9}
          y2={72 - hipDrop}
          stroke="#2563eb"
          strokeWidth="6.5"
          strokeLinecap="round"
        />

        {/* Torso pivot */}
        <g transform={`translate(0, 44) rotate(${torsoAngle})`}>
          {/* Shirt / body */}
          <rect x="-7" y="-24" width="14" height="25" rx="5" fill="#10b981" />
          {/* Head + Uzbek cap */}
          <circle cx="0" cy="-32" r="7.5" fill="#fcd34d" />
          <path d="M-8,-35 Q0,-44 8,-35 Z" fill="#0f172a" />
          <rect x="-7" y="-36" width="14" height="2.4" rx="1" fill="#34d399" />

          {/* Arm + tool pivot */}
          <g transform={`translate(4, -18) rotate(${armAngle})`}>
            <line x1="0" y1="0" x2="20" y2="6" stroke="#fcd34d" strokeWidth="5.2" strokeLinecap="round" />
            {kind === 'plow' && (
              <g transform="translate(18, 5)">
                <line x1="-10" y1="-6" x2="18" y2="18" stroke="#a16207" strokeWidth="3.2" strokeLinecap="round" />
                <polygon points="15,15 26,13 22,25" fill={toolColor} />
              </g>
            )}
            {kind === 'water' && (
              <g transform="translate(19, 5) rotate(12)">
                <rect x="-3" y="-4" width="13" height="9" rx="2.5" fill={toolColor} />
                <line x1="10" y1="1" x2="17" y2="-3" stroke={toolColor} strokeWidth="2.8" strokeLinecap="round" />
              </g>
            )}
            {kind === 'harvest' && progress >= 0.55 && (
              <circle cx="22" cy="6" r="5" fill={toolColor} />
            )}
          </g>
        </g>
      </g>
    </svg>
  );
};

function getStepIndex(plot: FarmPlotState): number {
  if (plot.stage === 'empty') return 0;
  if (plot.stage === 'plowed') return 1;
  if (plot.stage === 'seed' || plot.stage === 'sprout') return 2;
  return 3;
}

export const FarmModal: React.FC<FarmModalProps> = ({
  save,
  onClose,
  onStartWork,
  onPlow,
  onPlant,
  onWater,
  onHarvest,
  onNavigateGps,
}) => {
  const [selectedCrop, setSelectedCrop] = useState<CropType>('paxta');
  const [activeWork, setActiveWork] = useState<ActiveWorkAnim | null>(null);
  const [floatingHarvest, setFloatingHarvest] = useState<{ plotId: number; text: string; key: number } | null>(null);
  const rafRef = useRef<number | null>(null);

  const plots = save.farmPlots ?? createDefaultFarmPlots();
  const season = save.season ?? 'spring';
  const seasonSpec = SEASON_SPECS[season];

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const startWork = (plot: FarmPlotState, kind: FarmWorkKind, crop?: CropType) => {
    if (activeWork !== null) return;
    // Double-check strict sequential rules before starting physical animation
    const allowed = canPerformFarmAction(plot, kind);
    if (!allowed.ok) return;

    const startTs = performance.now();
    setActiveWork({ plotId: plot.id, kind, crop, progress: 0 });
    onStartWork?.(plot.id, kind);

    const tick = (now: number) => {
      const p = Math.min(1, (now - startTs) / WORK_DURATION_MS);
      setActiveWork({ plotId: plot.id, kind, crop, progress: p });
      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        setActiveWork(null);
        if (kind === 'plow') onPlow(plot.id);
        else if (kind === 'plant') onPlant(plot.id, crop ?? selectedCrop);
        else if (kind === 'water') onWater(plot.id);
        else if (kind === 'harvest') {
          onHarvest(plot.id);
          setFloatingHarvest({ plotId: plot.id, text: '+1 hosil!', key: Date.now() });
          setTimeout(() => setFloatingHarvest(null), 1800);
        }
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const stageLabel: Record<string, string> = {
    empty: 'Bo‘sh yer',
    plowed: 'Haydalgan',
    seed: 'Urug‘ ekilgan',
    sprout: 'Unib chiqmoqda',
    ripe: 'Hosil tayyor!',
  };

  const workLabel: Record<FarmWorkKind, string> = {
    plow: 'Personaj yer haydamoqda... (chang ko‘tarilmoqda)',
    plant: 'Personaj egilib urug‘ ekmoqda...',
    water: 'Personaj suv sepmoqda...',
    harvest: 'Personaj egilib hosilni yig‘moqda...',
  };

  const isBusy = activeWork !== null;
  const remainingSec = activeWork ? Math.max(0.1, ((1 - activeWork.progress) * WORK_DURATION_MS) / 1000).toFixed(1) : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4">
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-emerald-400/35 bg-slate-950 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div>
            <h2 className="text-lg font-extrabold text-white">Toshkent Agro-Ferma</h2>
            <p className="text-xs text-slate-400">
              Mavsum: <span className="font-bold text-emerald-300">{seasonSpec.label}</span> (×{seasonSpec.farmMultiplier.toFixed(2)}) · Jami hosil: {save.harvestCount ?? 0}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {onNavigateGps && (
              <button
                type="button"
                onClick={onNavigateGps}
                className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 cursor-pointer"
              >
                GPS yo‘nalish
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-white/10 p-1.5 text-slate-300 hover:bg-white/20 cursor-pointer"
              aria-label="Yopish"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-3.5 p-5">
          {/* Active physical work animation banner showing articulated character */}
          {activeWork && (
            <div
              className="flex items-center gap-3 rounded-xl border border-amber-400/50 bg-amber-950/35 px-3 py-2"
              data-testid="farm-work-banner"
            >
              <FarmerActionFigure kind={activeWork.kind} progress={activeWork.progress} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between text-xs font-extrabold text-amber-200">
                  <span>Dalacha #{activeWork.plotId + 1} · {workLabel[activeWork.kind]}</span>
                  <span className="tabular-nums">{remainingSec}s</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-black/50">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all"
                    style={{ width: `${Math.round(activeWork.progress * 100)}%` }}
                  />
                </div>
                <p className="mt-1 text-[10px] text-amber-100/80">
                  Xarakter jismonan ishlamoqda — tugmalar vaqtincha bloklangan.
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-400 mr-0.5">Ekin tanlash:</span>
            {CROP_KEYS.map((key) => {
              const spec = CROP_SPECS[key];
              const active = selectedCrop === key;
              return (
                <button
                  key={key}
                  type="button"
                  disabled={isBusy}
                  onClick={() => setSelectedCrop(key)}
                  className={`rounded-lg border px-2 py-1 text-[11px] font-bold whitespace-nowrap transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                    active
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {spec.name} · {formatSom(spec.seedCost)}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {plots.map((plot) => {
              const spec = CROP_SPECS[plot.crop];
              const waterCount = plot.waterCount ?? 0;
              const cooldown = Math.ceil(plot.waterCooldown ?? 0);
              const moisture = Math.round(plot.moisture ?? 60);
              const isDry = (plot.stage === 'seed' || plot.stage === 'sprout') && moisture < 30;
              const workingHere = activeWork?.plotId === plot.id;
              const allowedAction = getAllowedFarmAction(plot);
              const stepIdx = getStepIndex(plot);

              return (
                <div
                  key={plot.id}
                  className={`relative flex flex-col justify-between overflow-hidden rounded-xl border p-3 transition-colors ${
                    plot.stage === 'ripe'
                      ? 'border-amber-400/70 bg-amber-500/12'
                      : isDry
                        ? 'border-yellow-500/65 bg-yellow-950/35'
                        : workingHere
                          ? 'border-emerald-400 bg-emerald-950/40'
                          : 'border-white/10 bg-white/[0.04]'
                  }`}
                >
                  {/* Visual particles during active physical work animation */}
                  {workingHere && (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-950/50">
                      {activeWork.kind === 'plow' && (
                        <div className="flex flex-col items-center gap-1 text-amber-300">
                          <Shovel className="h-7 w-7 animate-bounce" />
                          <div className="flex gap-1.5">
                            <span className="h-2.5 w-2.5 rounded-full bg-amber-700 animate-ping" />
                            <span className="h-2 w-2 rounded-full bg-amber-500 animate-ping" />
                            <span className="h-2.5 w-2.5 rounded-full bg-amber-800 animate-ping" />
                          </div>
                        </div>
                      )}
                      {activeWork.kind === 'plant' && (
                        <div className="flex flex-col items-center gap-1 text-emerald-300">
                          <Sprout className="h-8 w-8 animate-bounce" />
                          <span className="text-[10px] font-bold">Urug‘ tushmoqda...</span>
                        </div>
                      )}
                      {activeWork.kind === 'water' && (
                        <div className="flex flex-col items-center gap-1 text-sky-300">
                          <Droplets className="h-8 w-8 animate-pulse" />
                          <div className="flex gap-2">
                            <span className="h-3 w-1 rounded-full bg-sky-400 animate-bounce" />
                            <span className="h-3 w-1 rounded-full bg-cyan-300 animate-bounce" />
                            <span className="h-3 w-1 rounded-full bg-sky-400 animate-bounce" />
                          </div>
                        </div>
                      )}
                      {activeWork.kind === 'harvest' && (
                        <div className="flex flex-col items-center gap-1 text-amber-300">
                          <Sparkles className="h-8 w-8 animate-spin" />
                          <span className="text-[10px] font-black">Yig‘ilmoqda!</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Floating "+1 hosil!" pop */}
                  {floatingHarvest?.plotId === plot.id && (
                    <div
                      key={floatingHarvest.key}
                      className="pointer-events-none absolute top-2 right-2 rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-black text-slate-950 shadow-lg animate-bounce"
                    >
                      {floatingHarvest.text}
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-white">Dalacha #{plot.id + 1}</span>
                      {(plot.stage === 'seed' || plot.stage === 'sprout') && (
                        <span className={isDry ? 'text-yellow-300' : 'text-sky-300'}>
                          {waterCount}/{REQUIRED_WATERINGS} 💧
                        </span>
                      )}
                    </div>

                    {/* 4-step sequence rail showing unlocked vs locked order */}
                    <div className="mt-1.5 flex items-center gap-1" aria-label="Bosqichlar ketma-ketligi">
                      {SEQUENCE_STEPS.map((st, idx) => {
                        const done = idx < stepIdx;
                        const active = idx === stepIdx;
                        return (
                          <div
                            key={st.key}
                            title={st.label}
                            className={`h-1 flex-1 rounded-full transition-colors ${
                              done
                                ? 'bg-emerald-400'
                                : active
                                  ? 'bg-amber-400'
                                  : 'bg-white/10'
                            }`}
                          />
                        );
                      })}
                    </div>

                    <div className={`mt-1.5 text-[11px] font-medium ${isDry ? 'text-yellow-300' : 'text-emerald-300'}`}>
                      {stageLabel[plot.stage]}
                      {plot.stage !== 'empty' && plot.stage !== 'plowed' ? ` · ${spec.name}` : ''}
                    </div>

                    {isDry && (
                      <div className="mt-1 flex items-center gap-1 text-[10px] font-bold text-yellow-300">
                        <AlertTriangle className="h-3 w-3 shrink-0" />
                        <span>Qurib qolmoqda! Barglar sarg‘aydi</span>
                      </div>
                    )}

                    {(plot.stage === 'seed' || plot.stage === 'sprout') && (
                      <div className="mt-2 space-y-1">
                        <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                          <div
                            className={`h-full rounded-full transition-all ${isDry ? 'bg-yellow-400' : 'bg-emerald-400'}`}
                            style={{ width: `${Math.round(plot.progress * 100)}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[10px] text-slate-400">
                          <span>Namlik: {moisture}%</span>
                          <span>{Math.round(plot.progress * 100)}%</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Strictly sequential action button (ONLY the single allowed stage) */}
                  <div className="mt-3 relative z-10">
                    {allowedAction === 'plow' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => startWork(plot, 'plow')}
                        className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-600 py-1.5 text-xs font-bold text-white hover:bg-amber-500 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <Shovel className="h-3.5 w-3.5" /> Yer haydash
                      </button>
                    )}
                    {allowedAction === 'plant' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => startWork(plot, 'plant', selectedCrop)}
                        className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 py-1.5 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <Sprout className="h-3.5 w-3.5" /> Ekish ({CROP_SPECS[selectedCrop].name})
                      </button>
                    )}
                    {allowedAction === 'water' && (
                      <button
                        type="button"
                        disabled={isBusy || cooldown > 0 || waterCount >= REQUIRED_WATERINGS}
                        onClick={() => startWork(plot, 'water')}
                        className={`flex w-full items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                          waterCount >= REQUIRED_WATERINGS
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : cooldown > 0
                              ? 'bg-sky-900/60 text-sky-300'
                              : 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                        }`}
                      >
                        <Droplets className="h-3.5 w-3.5" />
                        {waterCount >= REQUIRED_WATERINGS
                          ? 'O‘smoqda...'
                          : cooldown > 0
                            ? `Kuting (${cooldown}s)`
                            : `Sug‘orish (${waterCount}/${REQUIRED_WATERINGS})`}
                      </button>
                    )}
                    {allowedAction === 'harvest' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => startWork(plot, 'harvest')}
                        className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-400 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <Wheat className="h-3.5 w-3.5" /> Yig‘ish (+{formatSom(spec.sellPrice)})
                      </button>
                    )}
                    {!allowedAction && (
                      <div className="flex w-full items-center justify-center gap-1 rounded-lg bg-white/5 py-1.5 text-[11px] text-slate-500">
                        <Lock className="h-3 w-3" /> Kutilmoqda
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-[11px] text-slate-400">
            Qat’iy tartib: <b>Yer haydash → Ekish → 3× Sug‘orish → Yig‘ish</b>. Har bir ishda xarakter 2.4 soniya jismonan harakatlanadi va tugmalar bloklanadi.
          </p>
        </div>
      </div>
    </div>
  );
};
