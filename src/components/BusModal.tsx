import { Bus, MapPin, Navigation, X } from 'lucide-react';
import { BUS_STOPS } from '../game/lifeSimCatalog';
import { formatSom } from '../game/rules';
import type { BusStopId } from '../game/types';

interface BusModalProps {
  money: number;
  onSelectStop: (stopId: BusStopId) => void;
  onClose: () => void;
}

export function BusModal({ money, onSelectStop, onClose }: BusModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Avtobus bekatlari"
      data-testid="bus-modal"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-emerald-400/35 bg-[#0d1726]/95 text-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-gradient-to-r from-emerald-500/20 to-transparent">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300">
              <Bus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold">Avtobus va Lokatsiyalar</h2>
              <p className="text-xs text-slate-300">
                Manzilni tanlang — avtobus eshiklari yopilib, yo‘l bo‘ylab olib boradi
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="w-8 h-8 rounded-lg hover:bg-white/10 text-slate-300 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>Qulay jamoat transporti bekatlari</span>
            <span className="font-mono font-bold text-[#facc15]">Balans: {formatSom(money)}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {BUS_STOPS.map((stop) => {
              const canAfford = money >= stop.fare;
              return (
                <button
                  key={stop.id}
                  type="button"
                  disabled={!canAfford}
                  data-testid={`bus-stop-${stop.id}`}
                  onClick={() => onSelectStop(stop.id)}
                  className={`text-left rounded-xl border p-3.5 transition-colors ${
                    canAfford
                      ? 'border-white/12 bg-slate-900/90 hover:border-emerald-400/70 hover:bg-emerald-950/35 cursor-pointer'
                      : 'border-white/5 bg-slate-900/40 opacity-55 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-950 shrink-0"
                        style={{ backgroundColor: stop.color }}
                      >
                        <MapPin className="w-4 h-4" />
                      </span>
                      <div>
                        <div className="text-sm font-extrabold text-white leading-tight">{stop.name}</div>
                        <div className="text-[11px] text-slate-300 mt-0.5">{stop.subtitle}</div>
                      </div>
                    </div>
                    <span className="font-mono text-[11px] font-bold text-[#facc15] whitespace-nowrap">
                      {formatSom(stop.fare)}
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-bold text-emerald-300">
                    <Navigation className="w-3 h-3" />
                    <span>Avtobusga o‘tirish</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
