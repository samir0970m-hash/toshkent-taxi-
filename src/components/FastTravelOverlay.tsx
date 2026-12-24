import React, { useState } from 'react';
import { Compass, MapPin, X } from 'lucide-react';
import { FAST_TRAVEL_DESTINATIONS } from '../game/worldExpansionCatalog';
import type { FastTravelCityId } from '../game/types';

interface FastTravelOverlayProps {
  currentRegion: string;
  onTravel: (cityId: FastTravelCityId) => void;
  onClose: () => void;
}

export const FastTravelOverlay: React.FC<FastTravelOverlayProps> = ({
  currentRegion,
  onTravel,
  onClose,
}) => {
  const [loadingCity, setLoadingCity] = useState<string | null>(null);

  const handleSelect = (cityId: FastTravelCityId, name: string) => {
    setLoadingCity(name);
    window.setTimeout(() => {
      onTravel(cityId);
      setLoadingCity(null);
      onClose();
    }, 650);
  };

  if (loadingCity) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/95 text-center text-white backdrop-blur-md">
        <Compass className="h-12 w-12 animate-spin text-amber-300" style={{ animationDuration: '2s' }} />
        <div className="mt-4 text-xl font-black tracking-tight">{loadingCity}ga yo‘l olindi...</div>
        <div className="mt-1 text-xs text-slate-400">Shahar xaritasi va binolar tayyorlanmoqda</div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-amber-400/30 bg-slate-950/95 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Compass className="h-5 w-5 text-amber-300" />
            <div>
              <h2 className="text-base font-extrabold text-white">Tez sayohat</h2>
              <p className="text-[11px] text-slate-400">Hozirgi hudud: {currentRegion}</p>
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

        <div className="grid gap-2.5 p-4 sm:grid-cols-2">
          {FAST_TRAVEL_DESTINATIONS.map((city) => {
            const active = currentRegion === city.name;
            return (
              <button
                key={city.id}
                type="button"
                onClick={() => handleSelect(city.id, city.name)}
                className="flex flex-col items-start gap-1 rounded-xl border border-white/10 bg-white/[0.04] p-3.5 text-left transition hover:border-amber-400/50 hover:bg-white/[0.09]"
              >
                <div className="flex w-full items-center justify-between">
                  <span className="flex items-center gap-1.5 text-sm font-black text-white">
                    <MapPin className="h-4 w-4" style={{ color: city.accent }} />
                    {city.name}
                  </span>
                  {active && (
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">Shu yerdasiz</span>
                  )}
                </div>
                <span className="text-[11px] text-slate-400">{city.subtitle}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
