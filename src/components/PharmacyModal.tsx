import { HeartPulse, Pill, X } from 'lucide-react';
import { PHARMACY_ITEMS } from '../game/data';
import { formatSom } from '../game/rules';
import type { PharmacyItemId, SaveState } from '../game/types';

interface PharmacyModalProps {
  save: SaveState;
  onBuyMedicine: (itemId: PharmacyItemId) => void;
  onClose: () => void;
}

export function PharmacyModal({ save, onBuyMedicine, onClose }: PharmacyModalProps) {
  const hp = Math.max(0, Math.min(100, Math.round(save.health ?? 78)));

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-3 bg-[#050b14]/80">
      <div
        className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-xl border border-emerald-400/40 shadow-2xl text-white overflow-hidden"
        style={{ backgroundColor: '#0c211d' }}
        role="dialog"
        aria-label="Apteka 24/7"
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 bg-[#081714]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center">
              <Pill className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <h2
                className="text-xl sm:text-2xl font-bold text-white leading-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Apteka 24/7 — Sog‘liq
              </h2>
              <p className="text-xs text-emerald-200/80 mt-0.5 tabular-nums">
                Naqd: <span className="text-[#facc15] font-bold">{formatSom(save.money)}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Dorixonani yopish"
            className="w-9 h-9 rounded-lg border border-white/15 flex items-center justify-center text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Health Bar */}
        <div className="px-5 py-3 bg-[#0a1c19] border-b border-white/10">
          <div className="flex items-center justify-between text-xs font-bold mb-1.5">
            <span className="flex items-center gap-1.5 text-emerald-300">
              <HeartPulse className="w-4 h-4" />
              Sog‘liq darajasi (HP)
            </span>
            <span className="font-mono text-sm text-white tabular-nums" data-testid="pharmacy-hp-value">
              {hp}%
            </span>
          </div>
          <div className="h-3.5 w-full rounded-full bg-slate-900 border border-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 via-emerald-400 to-lime-300 transition-all duration-700 ease-out"
              style={{ width: `${hp}%` }}
            />
          </div>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto toshkent-scroll grid grid-cols-1 sm:grid-cols-2 gap-3">
          {PHARMACY_ITEMS.map((item) => {
            const canBuy = save.money >= item.price;
            return (
              <div
                key={item.id}
                className="rounded-lg p-4 border border-white/12 bg-[#122e28] flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="rounded bg-emerald-500/20 border border-emerald-400/40 px-2 py-0.5 text-[11px] font-bold text-emerald-300">
                      +{item.healAmount} HP
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white">{item.name}</h3>
                  <p className="text-[11px] text-emerald-100/75 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                  <span className="text-xs font-bold text-[#facc15] tabular-nums">
                    {formatSom(item.price)}
                  </span>
                  <button
                    type="button"
                    disabled={!canBuy}
                    data-testid={`pharmacy-buy-${item.id}`}
                    onClick={() => onBuyMedicine(item.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer ${
                      canBuy
                        ? 'bg-emerald-500 hover:bg-emerald-400 text-[#052320]'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    Ichish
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
