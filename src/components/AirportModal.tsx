import { Plane, X } from 'lucide-react';
import { AIRPORT_FLIGHTS } from '../game/flightRules';
import { formatSom } from '../game/rules';
import type { FastTravelCityId } from '../game/types';

interface AirportModalProps {
  currentRegion: string;
  playerMoney: number;
  onBookFlight: (cityId: FastTravelCityId) => void;
  onClose: () => void;
}

export function AirportModal({
  currentRegion,
  playerMoney,
  onBookFlight,
  onClose,
}: AirportModalProps) {
  return (
    <div
      data-testid="airport-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-sky-400/50 text-slate-100 shadow-2xl overflow-hidden"
        style={{ backgroundColor: 'rgba(9, 18, 34, 0.98)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-slate-900/90 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/20 border border-sky-400/40 text-sky-300">
              <Plane className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-black tracking-wide text-white">
                Toshkent Xalqaro Aeroporti
              </h2>
              <p className="text-xs text-sky-200/80">
                Hozirgi shahar: {currentRegion} · Balans: {formatSom(playerMoney)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-slate-800 hover:bg-slate-700 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Routes grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-5 max-h-[68vh] overflow-y-auto">
          {AIRPORT_FLIGHTS.map((flight) => {
            const isCurrent =
              currentRegion.toLowerCase().includes(flight.id) ||
              (flight.id === 'fargona' && currentRegion.toLowerCase().includes('farg'));
            const canAfford = playerMoney >= flight.priceSom;
            return (
              <div
                key={flight.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-slate-900/85 p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-lg">{flight.emoji}</span>
                      <span className="text-sm font-black text-white">{flight.cityName}</span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{flight.airportName}</div>
                    <div className="text-[11px] text-slate-300 mt-1">{flight.subtitle}</div>
                  </div>
                  <span
                    className="rounded-md px-2 py-0.5 text-[10px] font-black text-slate-950 shrink-0"
                    style={{ backgroundColor: flight.accent }}
                  >
                    {flight.flightCode}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                  <div>
                    <div className="text-xs font-extrabold text-amber-300">
                      {formatSom(flight.priceSom)}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {flight.distanceKm.toLocaleString('uz-UZ')} km · ~{flight.durationSec}s
                    </div>
                  </div>
                  <button
                    type="button"
                    data-testid={`airport-fly-${flight.id}`}
                    disabled={isCurrent || !canAfford}
                    onClick={() => onBookFlight(flight.id)}
                    className="rounded-xl bg-sky-500 hover:bg-sky-400 disabled:bg-slate-700 disabled:text-slate-400 px-3.5 py-2 text-xs font-black text-slate-950 cursor-pointer transition"
                  >
                    {isCurrent ? 'Shu yerdasiz' : !canAfford ? 'Pul yetmaydi' : 'Uchish'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
