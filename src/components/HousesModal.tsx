import { MapPin, X } from 'lucide-react';
import { HOUSES } from '../game/data';
import { formatSom, getHousesBonusMultiplier } from '../game/rules';
import type { HouseId, SaveState } from '../game/types';

interface HousesModalProps {
  save: SaveState;
  onClose: () => void;
  onBuyHouse: (houseId: HouseId) => void;
  onEnterHouse: (houseId: HouseId) => void;
  onLocateHouse: (x: number, z: number, label: string) => void;
}

export function HousesModal({
  save,
  onClose,
  onBuyHouse,
  onEnterHouse,
  onLocateHouse,
}: HousesModalProps) {
  const totalBonusPercent = Math.round((getHousesBonusMultiplier(save.ownedHouses) - 1) * 100);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#050b14]/78">
      <div
        className="w-full max-w-3xl max-h-[86vh] flex flex-col rounded-xl border border-white/15 shadow-2xl text-white overflow-hidden"
        style={{ backgroundColor: '#0e192b' }}
        role="dialog"
        aria-label="Toshkent uylari"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div>
            <h2
              className="text-xl sm:text-2xl font-bold text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Uylar — Toshkent ko‘chmas mulki
            </h2>
            <p className="text-xs text-slate-300 mt-0.5 tabular-nums">
              Balans: <span className="text-[#facc15] font-bold">{formatSom(save.money)}</span>
              {' · '}
              Egalik: {save.ownedHouses.length}/{HOUSES.length} uy
              {' · '}
              Jami bonus: <span className="text-teal-300 font-bold">+{totalBonusPercent}%</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Uylar oynasini yopish"
            className="w-9 h-9 rounded-lg border border-white/15 flex items-center justify-center text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto toshkent-scroll flex flex-col gap-3">
          {HOUSES.map((house) => {
            const owned = save.ownedHouses.includes(house.id);
            const canAfford = save.money >= house.price;
            const roofHex = `#${house.roofColor.toString(16).padStart(6, '0')}`;

            return (
              <div
                key={house.id}
                className={`rounded-lg p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  owned
                    ? 'border-[#facc15]/60 bg-[#16253f]'
                    : 'border-white/10 bg-[#0b1526]'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className="w-12 h-12 rounded-lg flex items-center justify-center shrink-0 border border-white/15"
                    style={{ backgroundColor: roofHex }}
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="#ffffff" strokeWidth="2">
                      <path d="M3 10.5L12 3l9 7.5" />
                      <path d="M5 9.5V20h14V9.5" />
                      <path d="M10 20v-6h4v6" />
                    </svg>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base font-bold text-white">{house.name}</h3>
                      <span className="text-xs text-teal-300 font-semibold">
                        +{house.tripBonusPercent}% safar daromadi
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-0.5">
                      {house.district} · {house.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:shrink-0 justify-end">
                  <button
                    type="button"
                    onClick={() => onLocateHouse(house.x, house.z, house.name)}
                    className="px-3 py-2 rounded-md border border-white/15 text-xs font-semibold text-slate-200 hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <MapPin className="w-3.5 h-3.5 text-sky-300" />
                    GPS
                  </button>

                  {owned ? (
                    <button
                      type="button"
                      onClick={() => onEnterHouse(house.id)}
                      className="px-3.5 py-2 rounded-md bg-teal-500 hover:bg-teal-400 text-[#052320] text-xs font-bold cursor-pointer whitespace-nowrap"
                    >
                      Ichiga kirish
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onBuyHouse(house.id)}
                      className={`px-4 py-2 rounded-md text-xs font-bold tabular-nums cursor-pointer whitespace-nowrap ${
                        canAfford
                          ? 'bg-[#facc15] hover:bg-[#fde047] text-[#0f172a]'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {formatSom(house.price)}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
