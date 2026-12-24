import React, { useState } from 'react';
import { Droplets, Shovel, Sprout, Wheat, X } from 'lucide-react';
import { CROP_SPECS, SEASON_SPECS } from '../game/lifeCatalog';
import { createDefaultFarmPlots } from '../game/lifeRules';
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
  const plots = save.farmPlots ?? createDefaultFarmPlots();
  const season = save.season ?? 'spring';
  const seasonSpec = SEASON_SPECS[season];

  const stageLabel: Record<string, string> = {
    empty: 'Bo‘sh yer',
    plowed: 'Haydalgan',
    seed: 'Urug‘ ekilgan',
    sprout: 'Unib chiqmoqda',
    ripe: 'Hosil tayyor!',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-emerald-400/30 bg-slate-950/95 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div>
            <h2 className="text-lg font-extrabold text-white">Toshkent Agro-Ferma</h2>
            <p className="text-xs text-slate-400">
              Mavsum: <span className="font-bold text-emerald-300">{seasonSpec.label}</span> (×{seasonSpec.farmMultiplier.toFixed(2)} o‘sish) · Jami hosil: {save.harvestCount ?? 0}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {onNavigateGps && (
              <button
                type="button"
                onClick={onNavigateGps}
                className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
              >
                GPS yo‘nalish
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-white/10 p-1.5 text-slate-300 hover:bg-white/20"
              aria-label="Yopish"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-4 p-5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-400 mr-0.5">Ekin:</span>
            {CROP_KEYS.map((key) => {
              const spec = CROP_SPECS[key];
              const active = selectedCrop === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedCrop(key)}
                  className={`rounded-lg border px-2 py-1 text-[11px] font-bold whitespace-nowrap transition ${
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
              return (
                <div
                  key={plot.id}
                  className={`flex flex-col justify-between rounded-xl border p-3 ${
                    plot.stage === 'ripe'
                      ? 'border-amber-400/60 bg-amber-500/10'
                      : 'border-white/10 bg-white/[0.04]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-white">Dalacha #{plot.id + 1}</span>
                      <span className={plot.watered ? 'text-sky-300' : 'text-slate-500'}>
                        {plot.watered ? 'Sug‘orilgan' : ''}
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] font-medium text-emerald-300">
                      {stageLabel[plot.stage]}
                      {plot.stage !== 'empty' && plot.stage !== 'plowed' ? ` · ${spec.name}` : ''}
                    </div>
                    {(plot.stage === 'seed' || plot.stage === 'sprout') && (
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-emerald-400 transition-all"
                          style={{ width: `${Math.round(plot.progress * 100)}%` }}
                        />
                      </div>
                    )}
                  </div>

                  <div className="mt-3">
                    {plot.stage === 'empty' && (
                      <button
                        type="button"
                        onClick={() => onPlow(plot.id)}
                        className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-600/80 py-1.5 text-xs font-bold text-white hover:bg-amber-500"
                      >
                        <Shovel className="h-3.5 w-3.5" /> Yer haydash
                      </button>
                    )}
                    {plot.stage === 'plowed' && (
                      <button
                        type="button"
                        onClick={() => onPlant(plot.id, selectedCrop)}
                        className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
                      >
                        <Sprout className="h-3.5 w-3.5" /> Ekish ({CROP_SPECS[selectedCrop].name})
                      </button>
                    )}
                    {(plot.stage === 'seed' || plot.stage === 'sprout') && (
                      <button
                        type="button"
                        disabled={plot.watered}
                        onClick={() => onWater(plot.id)}
                        className={`flex w-full items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold ${
                          plot.watered
                            ? 'bg-sky-500/15 text-sky-300'
                            : 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                        }`}
                      >
                        <Droplets className="h-3.5 w-3.5" /> {plot.watered ? 'Sug‘orilgan' : 'Sug‘orish'}
                      </button>
                    )}
                    {plot.stage === 'ripe' && (
                      <button
                        type="button"
                        onClick={() => onHarvest(plot.id)}
                        className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-400 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-300"
                      >
                        <Wheat className="h-3.5 w-3.5" /> Sotish (+{formatSom(spec.sellPrice)})
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-[11px] text-slate-400">
            Barcha 6 ta dalacha shahar ichidagi 3D Agro-Fermada real vaqtda o‘sib ko‘rinadi.
          </p>
        </div>
      </div>
    </div>
  );
};
