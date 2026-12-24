import { Check, RotateCw, Shirt, X } from 'lucide-react';
import { OUTFITS } from '../game/data';
import { formatSom } from '../game/rules';
import type { OutfitId, SaveState } from '../game/types';

interface ClothingModalProps {
  save: SaveState;
  mirrorOrbit: boolean;
  onSelectOrBuy: (outfitId: OutfitId) => void;
  onToggleMirrorOrbit: () => void;
  onClose: () => void;
}

export function ClothingModal({
  save,
  mirrorOrbit,
  onSelectOrBuy,
  onToggleMirrorOrbit,
  onClose,
}: ClothingModalProps) {
  const owned = save.ownedOutfits ?? ['classic_dark'];
  const active = save.activeOutfit ?? 'classic_dark';

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-3 bg-[#050b14]/80">
      <div
        className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-xl border border-pink-400/40 shadow-2xl text-white overflow-hidden"
        style={{ backgroundColor: '#1f1024' }}
        role="dialog"
        aria-label="Moda Butik"
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 bg-[#140a18]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-pink-500/20 border border-pink-400/50 flex items-center justify-center">
              <Shirt className="w-5 h-5 text-pink-300" />
            </div>
            <div>
              <h2
                className="text-xl sm:text-2xl font-bold text-white leading-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Moda Butik — Kiyimlar
              </h2>
              <p className="text-xs text-pink-200/80 mt-0.5 tabular-nums">
                Naqd: <span className="text-[#facc15] font-bold">{formatSom(save.money)}</span>
                {' · '}
                Tanlanganda qahramon ustida fade-in/out almashadi
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Kiyim do‘konini yopish"
            className="w-9 h-9 rounded-lg border border-white/15 flex items-center justify-center text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto toshkent-scroll grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {OUTFITS.map((outfit) => {
            const isOwned = owned.includes(outfit.id);
            const isActive = active === outfit.id;
            const canBuy = isOwned || save.money >= outfit.price;

            return (
              <div
                key={outfit.id}
                className={`rounded-lg p-4 border flex flex-col justify-between gap-3 ${
                  isActive
                    ? 'border-pink-400 bg-pink-950/45'
                    : 'border-white/12 bg-[#2b1733]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="w-8 h-8 rounded-lg border-2 border-white/30 shadow-inner"
                      style={{ backgroundColor: outfit.cssSwatch }}
                    />
                    {isActive ? (
                      <span className="inline-flex items-center gap-1 rounded bg-pink-500/25 border border-pink-400/50 px-2 py-0.5 text-[10px] font-bold text-pink-200">
                        <Check className="w-3 h-3" />
                        Kiyilgan
                      </span>
                    ) : isOwned ? (
                      <span className="rounded bg-emerald-500/20 border border-emerald-400/40 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                        Sotib olingan
                      </span>
                    ) : null}
                  </div>
                  <h3 className="text-sm font-bold text-white">{outfit.name}</h3>
                  <p className="text-[11px] text-pink-100/70 leading-relaxed">{outfit.description}</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                  <span className="text-xs font-bold text-[#facc15] tabular-nums">
                    {isOwned ? 'Bepul' : formatSom(outfit.price)}
                  </span>
                  <button
                    type="button"
                    disabled={!canBuy || isActive}
                    data-testid={`outfit-btn-${outfit.id}`}
                    onClick={() => onSelectOrBuy(outfit.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer ${
                      isActive
                        ? 'bg-pink-900/50 text-pink-200 cursor-default'
                        : canBuy
                          ? 'bg-pink-500 hover:bg-pink-400 text-white'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {isActive ? 'Faol' : isOwned ? 'Kiyish' : 'Olish'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="px-5 py-3 border-t border-white/10 bg-[#140a18] flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              onToggleMirrorOrbit();
              onClose();
            }}
            data-testid="clothing-mirror-btn"
            className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 cursor-pointer ${
              mirrorOrbit
                ? 'bg-pink-500 text-white'
                : 'bg-pink-500/20 border border-pink-400/50 text-pink-100 hover:bg-pink-500/35'
            }`}
          >
            <RotateCw className={`w-4 h-4 ${mirrorOrbit ? 'animate-spin' : ''}`} />
            <span>Oyna oldida aylanish (360°)</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer"
          >
            Yopish
          </button>
        </div>
      </div>
    </div>
  );
}
