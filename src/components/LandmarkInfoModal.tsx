import React, { useState } from 'react';
import { Camera, CheckCircle2, Landmark, Navigation, X } from 'lucide-react';
import { EXTENDED_LANDMARKS } from '../game/worldExpansionCatalog';
import type { SamarkandLandmarkInfo } from '../game/types';

interface LandmarkInfoModalProps {
  landmark: SamarkandLandmarkInfo;
  visitedIds: string[];
  photographedIds: string[];
  onClose: () => void;
  onSelectLandmark: (landmark: SamarkandLandmarkInfo) => void;
  onTakePhoto: (landmarkId: string) => void;
  onNavigate: (landmarkId: string) => void;
}

export const LandmarkInfoModal: React.FC<LandmarkInfoModalProps> = ({
  landmark,
  visitedIds,
  photographedIds,
  onClose,
  onSelectLandmark,
  onTakePhoto,
  onNavigate,
}) => {
  const initialRegion = landmark.city === 'Buxoro' ? 'buxoro' : 'samarqand';
  const [regionTab, setRegionTab] = useState<'samarqand' | 'buxoro'>(initialRegion);

  const isVisited = visitedIds.includes(landmark.id);
  const isPhotographed = photographedIds.includes(landmark.id);
  const regionList = EXTENDED_LANDMARKS.filter((l) => l.region === regionTab);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-cyan-400/35 bg-slate-950/95 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Landmark className="h-5 w-5 text-cyan-300" />
            <div>
              <h2 className="text-base font-extrabold text-white">{landmark.name}</h2>
              <p className="text-xs text-cyan-300">
                {landmark.city} · {landmark.year}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-white/10 p-1.5 text-slate-300 hover:bg-white/20"
            aria-label="Yopish"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3.5 p-5">
          <p className="text-xs leading-relaxed text-slate-200">{landmark.description}</p>

          <div className="space-y-1.5 rounded-xl border border-white/10 bg-white/[0.04] p-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Diqqatga sazovor jihatlar
            </div>
            {landmark.highlights.map((h) => (
              <div key={h} className="flex items-center gap-2 text-xs text-slate-200">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
                <span>{h}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-emerald-300">
              {isVisited ? 'Ziyorat qilingan' : 'Ziyorat: +45 XP'} ·{' '}
              {isPhotographed ? 'Suratga olingan' : 'Surat: +55 XP'}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onTakePhoto(landmark.id)}
                className="flex items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-300"
              >
                <Camera className="h-3.5 w-3.5" /> Suratga olish
              </button>
              <button
                type="button"
                onClick={() => onNavigate(landmark.id)}
                className="flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-400"
              >
                <Navigation className="h-3.5 w-3.5" /> GPS
              </button>
            </div>
          </div>

          <div className="space-y-2 border-t border-white/10 pt-3">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setRegionTab('samarqand')}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                  regionTab === 'samarqand' ? 'bg-cyan-500 text-slate-950' : 'bg-white/5 text-slate-300'
                }`}
              >
                Samarqand (6)
              </button>
              <button
                type="button"
                onClick={() => setRegionTab('buxoro')}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                  regionTab === 'buxoro' ? 'bg-amber-400 text-slate-950' : 'bg-white/5 text-slate-300'
                }`}
              >
                Buxoro (5)
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {regionList.map((lm) => (
                <button
                  key={lm.id}
                  type="button"
                  onClick={() => onSelectLandmark(lm)}
                  className={`rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
                    lm.id === landmark.id
                      ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {lm.name.replace(' maydoni', '').replace(' majmuasi', '').replace(' masjidi', '').replace(' saroyi', '')}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
