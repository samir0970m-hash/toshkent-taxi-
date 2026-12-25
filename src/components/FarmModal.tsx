import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Droplets, Shovel, Sparkles, Sprout, Wheat, X } from 'lucide-react';
import { CROP_SPECS, SEASON_SPECS } from '../game/lifeCatalog';
import { createDefaultFarmPlots, REQUIRED_WATERINGS } from '../game/lifeRules';
import { formatSom } from '../game/rules';
import type { CropType, SaveState } from '../game/types';

interface FarmModalProps {
  save: SaveState;
  onClose: () => void;
  onPlow: (plotId: number) => void;
  onPlant: (plotId: number, crop: CropType) => void;
  onWater: (plotId: number) => void;
  onHarvest: (plotId: number) => void;
  onNavigateGps?: () => void;
}

type FarmWorkKind = 'plow' | 'plant' | 'water' | 'harvest';

interface ActiveWorkAnim {
  plotId: number;
  kind: FarmWorkKind;
  crop?: CropType;
  progress: number; // 0..1
}

const WORK_DURATION_MS = 2400;
const CROP_KEYS: CropType[] = ['paxta', 'bugdoy', 'anor', 'qovun'];

export const FarmModal: React.FC<FarmModalProps> = ({
  save,
  onClose,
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

  const startWork = (plotId: number, kind: FarmWorkKind, crop?: CropType) => {
    if (activeWork !== null) return;
    const startTs = performance.now();
    setActiveWork({ plotId, kind, crop, progress: 0 });

    const tick = (now: number) => {
      const p = Math.min(1, (now - startTs) / WORK_DURATION_MS);
      setActiveWork({ plotId, kind, crop, progress: p });
      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        setActiveWork(null);
        if (kind === 'plow') onPlow(plotId);
        else if (kind === 'plant') onPlant(plotId, crop ?? selectedCrop);
        else if (kind === 'water') onWater(plotId);
        else if (kind === 'harvest') {
          onHarvest(plotId);
          setFloatingHarvest({ plotId, text: '+1 hosil!', key: Date.now() });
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
    plow: 'Yer haydalmoqda... (chang ko‘tarilmoqda)',
    plant: 'Chuqurcha ochilib nihol tushmoqda...',
    water: 'Suv tomchilari sepilmoqda...',
    harvest: 'Ekin porlab yig‘ilmoqda...',
  };

  const isBusy = activeWork !== null;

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

        <div className="space-y-4 p-5">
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
                  className={`rounded-lg border px-2 py-1 text-[11px] font-bold whitespace-nowrap transition cursor-pointer disabled:opacity-50 ${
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
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-950/45">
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
                          <span className="text-[10px] font-bold">Chuqurcha...</span>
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
                          <span className="text-[10px] font-black">Porlamoqda!</span>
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
                    <div className={`mt-1 text-[11px] font-medium ${isDry ? 'text-yellow-300' : 'text-emerald-300'}`}>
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

                    {workingHere && (
                      <div className="mt-2">
                        <div className="h-2 overflow-hidden rounded-full bg-black/50">
                          <div
                            className="h-full bg-amber-400 transition-all"
                            style={{ width: `${Math.round(activeWork.progress * 100)}%` }}
                          />
                        </div>
                        <div className="mt-1 text-[10px] font-semibold text-amber-200">
                          {workLabel[activeWork.kind]}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Strictly sequential action button (ONLY one matching stage) */}
                  <div className="mt-3 relative z-10">
                    {plot.stage === 'empty' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => startWork(plot.id, 'plow')}
                        className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-600 py-1.5 text-xs font-bold text-white hover:bg-amber-500 disabled:opacity-45 cursor-pointer"
                      >
                        <Shovel className="h-3.5 w-3.5" /> Yer haydash
                      </button>
                    )}
                    {plot.stage === 'plowed' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => startWork(plot.id, 'plant', selectedCrop)}
                        className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 py-1.5 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-45 cursor-pointer"
                      >
                        <Sprout className="h-3.5 w-3.5" /> Ekish ({CROP_SPECS[selectedCrop].name})
                      </button>
                    )}
                    {(plot.stage === 'seed' || plot.stage === 'sprout') && (
                      <button
                        type="button"
                        disabled={isBusy || cooldown > 0 || waterCount >= REQUIRED_WATERINGS}
                        onClick={() => startWork(plot.id, 'water')}
                        className={`flex w-full items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold cursor-pointer disabled:opacity-45 ${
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
                    {plot.stage === 'ripe' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => startWork(plot.id, 'harvest')}
                        className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-400 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-45 cursor-pointer"
                      >
                        <Wheat className="h-3.5 w-3.5" /> Yig‘ish (+{formatSom(spec.sellPrice)})
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-[11px] text-slate-400">
            Tartib: <b>Yer haydash → Ekish → 3 marta Sug‘orish → Yig‘ish</b>. Har bir ish animatsiya bilan 2.4 soniya davom etadi.
          </p>
        </div>
      </div>
    </div>
  );
};
