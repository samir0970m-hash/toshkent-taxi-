import React, { useState } from 'react';
import { Fuel, Wallet, X, CheckCircle2 } from 'lucide-react';
import { GAS_STATIONS, TANK_LITERS } from '../game/data';
import { calculateRefuelCost, formatSom } from '../game/rules';

interface GasStationModalProps {
  stationId: string;
  fuel: number;
  money: number;
  onRefuel: (addPercent: number, pricePerLiter: number, label: string) => void;
  onClose: () => void;
}

const FUEL_TYPES = [
  { id: 'ai92', label: 'AI-92', offset: 0, badge: 'bg-emerald-500' },
  { id: 'ai95', label: 'AI-95', offset: 1800, badge: 'bg-sky-500' },
  { id: 'metan', label: 'Metan', offset: -5500, badge: 'bg-amber-500' },
] as const;

export const GasStationModal: React.FC<GasStationModalProps> = ({
  stationId,
  fuel,
  money,
  onRefuel,
  onClose,
}) => {
  const station = GAS_STATIONS.find((s) => s.id === stationId) ?? GAS_STATIONS[0];
  const [fuelTypeIdx, setFuelTypeIdx] = useState(0);
  const selectedType = FUEL_TYPES[fuelTypeIdx];
  const pricePerLiter = Math.max(3900, station.pricePerLiter + selectedType.offset);
  const currentLiters = Math.round((fuel / 100) * TANK_LITERS);
  const missingPercent = Math.max(0, 100 - fuel);

  const options = [
    { label: '+25%', percent: Math.min(25, missingPercent) },
    { label: '+50%', percent: Math.min(50, missingPercent) },
    { label: 'To‘liq to‘ldirish', percent: missingPercent },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4"
      onClick={onClose}
      data-testid="gas-station-modal"
    >
      <div
        className="w-full max-w-md rounded-2xl border border-amber-400/40 bg-slate-900 p-5 text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400">
              <Fuel className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold tracking-tight">{station.name}</h2>
              <p className="text-xs text-slate-400">Avtomobil yoqilg‘i shaxobchasi</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg bg-slate-800 p-2 text-slate-300 hover:bg-slate-700 hover:text-white"
            aria-label="Yopish"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Fuel tank gauge */}
        <div className="mb-4 rounded-xl border border-slate-700/80 bg-slate-950/70 p-3.5">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-300">Bak darajasi</span>
            <span className="font-mono font-bold text-amber-300">
              {Math.round(fuel)}% ({currentLiters}/{TANK_LITERS} L)
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full transition-all duration-300 ${
                fuel < 20 ? 'bg-red-500' : fuel < 50 ? 'bg-amber-400' : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.max(0, Math.min(100, fuel))}%` }}
            />
          </div>
          <div className="mt-2.5 flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <Wallet className="h-3.5 w-3.5 text-emerald-400" />
              Balans:
            </span>
            <span className="font-mono font-bold text-emerald-300">{formatSom(money)}</span>
          </div>
        </div>

        {/* Fuel grade selector */}
        <div className="mb-4 grid grid-cols-3 gap-2">
          {FUEL_TYPES.map((ft, idx) => {
            const p = Math.max(3900, station.pricePerLiter + ft.offset);
            const active = idx === fuelTypeIdx;
            return (
              <button
                key={ft.id}
                onClick={() => setFuelTypeIdx(idx)}
                className={`rounded-xl border px-2.5 py-2 text-center transition ${
                  active
                    ? 'border-amber-400 bg-amber-500/20 text-white'
                    : 'border-slate-700 bg-slate-800/80 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <div className="text-xs font-extrabold">{ft.label}</div>
                <div className="mt-0.5 font-mono text-[10px] text-amber-300">
                  {formatSom(p)}/L
                </div>
              </button>
            );
          })}
        </div>

        {/* Refuel buttons */}
        {missingPercent <= 0.5 ? (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 py-3 text-sm font-bold text-emerald-300">
            <CheckCircle2 className="h-5 w-5" />
            Bak to‘liq!
          </div>
        ) : (
          <div className="space-y-2">
            {options.map((opt) => {
              const refuelInfo = calculateRefuelCost(fuel, opt.percent, pricePerLiter);
              const disabled = opt.percent <= 0 || money < refuelInfo.cost;
              return (
                <button
                  key={opt.label}
                  disabled={disabled}
                  onClick={() => onRefuel(opt.percent, pricePerLiter, selectedType.label)}
                  className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-bold transition ${
                    disabled
                      ? 'cursor-not-allowed bg-slate-800/60 text-slate-500'
                      : 'bg-amber-500 text-slate-950 hover:bg-amber-400 active:scale-[0.99]'
                  }`}
                >
                  <span>
                    {opt.label} ({selectedType.label})
                  </span>
                  <span className="font-mono text-xs font-extrabold">
                    {formatSom(refuelInfo.cost)}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
