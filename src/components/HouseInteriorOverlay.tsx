import React, { useState } from 'react';
import { Bed, BookOpen, DoorOpen, Download, Lightbulb, Refrigerator, ShoppingBag, Tv, LogOut, ChevronDown, ChevronUp } from 'lucide-react';
import { FURNITURE_ITEMS, HOUSES } from '../game/data';
import { formatSom } from '../game/rules';
import type { FurnitureId, HouseId, InteriorObjectState } from '../game/types';

interface HouseInteriorOverlayProps {
  houseId: HouseId | null;
  interiorState: InteriorObjectState;
  ownedFurniture: FurnitureId[];
  fridgeStock: number;
  carriedFood: number;
  money: number;
  onToggleTv: () => void;
  onToggleLights: () => void;
  onToggleFridge: () => void;
  onToggleWardrobe: () => void;
  onRestBed: () => void;
  onRestockFridge: () => void;
  onPlaceFoodInFridge: () => void;
  onBuyFurniture: (id: FurnitureId) => void;
  onOpenBooks?: () => void;
  onExportHouseGlb?: () => void;
  onExit: () => void;
}

export const HouseInteriorOverlay: React.FC<HouseInteriorOverlayProps> = ({
  houseId,
  interiorState,
  ownedFurniture,
  fridgeStock,
  carriedFood,
  money,
  onToggleTv,
  onToggleLights,
  onToggleFridge,
  onToggleWardrobe,
  onRestBed,
  onRestockFridge,
  onPlaceFoodInFridge,
  onBuyFurniture,
  onOpenBooks,
  onExportHouseGlb,
  onExit,
}) => {
  const [shopOpen, setShopOpen] = useState(false);
  const house = HOUSES.find((h) => h.id === houseId);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-16 z-30 flex flex-col items-end gap-2 px-3 sm:px-4">
      <div className="pointer-events-auto w-64 rounded-2xl border border-amber-400/40 bg-slate-950/90 p-3 text-white shadow-xl">
        <div className="mb-2 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
              3D Uy ichi
            </div>
            <div className="text-sm font-extrabold leading-tight">
              {house?.name ?? 'Uy'}
            </div>
          </div>
          <button
            onClick={onExit}
            className="flex items-center gap-1 rounded-lg bg-red-600/90 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-red-500"
            data-testid="exit-house-btn"
          >
            <LogOut className="h-3.5 w-3.5" />
            Chiqish
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1.5 text-[11px] font-bold">
          <button
            onClick={onToggleTv}
            className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 transition ${
              interiorState.tvOn
                ? 'border-sky-400/60 bg-sky-500/20 text-sky-200'
                : 'border-slate-700 bg-slate-800/80 text-slate-300'
            }`}
          >
            <Tv className="h-3.5 w-3.5" />
            TV {interiorState.tvOn ? 'Yoq.' : 'O‘ch.'}
          </button>
          <button
            onClick={onToggleLights}
            className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 transition ${
              interiorState.lightsOn
                ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                : 'border-slate-700 bg-slate-800/80 text-slate-300'
            }`}
          >
            <Lightbulb className="h-3.5 w-3.5" />
            Chiroq {interiorState.lightsOn ? 'Yoq.' : 'O‘ch.'}
          </button>
          <button
            onClick={onToggleFridge}
            className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 transition ${
              interiorState.fridgeOpen
                ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                : 'border-slate-700 bg-slate-800/80 text-slate-300'
            }`}
          >
            <Refrigerator className="h-3.5 w-3.5" />
            Muzlatgich
          </button>
          <button
            onClick={onToggleWardrobe}
            className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 transition ${
              interiorState.wardrobeOpen
                ? 'border-orange-400/60 bg-orange-500/20 text-orange-200'
                : 'border-slate-700 bg-slate-800/80 text-slate-300'
            }`}
          >
            <DoorOpen className="h-3.5 w-3.5" />
            Shkaf
          </button>
        </div>

        <button
          onClick={onRestBed}
          data-testid="sleep-bed-btn"
          className="mt-1.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600/95 py-1.5 text-[11px] font-bold text-white hover:bg-indigo-500 cursor-pointer"
        >
          <Bed className="h-3.5 w-3.5" />
          Yotish (Uxlash · 100% energiya)
        </button>

        {onOpenBooks && (
          <button
            onClick={onOpenBooks}
            data-testid="house-bookshelf-btn"
            className="mt-1.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-600/90 py-1.5 text-[11px] font-bold text-white hover:bg-amber-500 cursor-pointer"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Kitob javoni (XP)
          </button>
        )}

        {onExportHouseGlb && (
          <button
            onClick={onExportHouseGlb}
            data-testid="house-export-glb-btn"
            className="mt-1.5 flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-950/60 py-1.5 text-[11px] font-bold text-emerald-200 hover:bg-emerald-900/70 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Uy GLB eksport
          </button>
        )}

        <button
          onClick={onPlaceFoodInFridge}
          disabled={carriedFood <= 0}
          data-testid="place-food-fridge-btn"
          className={`mt-1.5 flex w-full items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-bold cursor-pointer ${
            carriedFood > 0
              ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
          }`}
        >
          <Refrigerator className="h-3.5 w-3.5" />
          Qo‘ldagi ovqatni joylash ({carriedFood})
        </button>

        <button
          onClick={onRestockFridge}
          disabled={fridgeStock >= 10 || money < 20000}
          data-testid="restock-fridge-btn"
          className={`mt-1.5 flex w-full items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-bold cursor-pointer ${
            fridgeStock < 10 && money >= 20000
              ? 'bg-sky-600/90 text-white hover:bg-sky-500'
              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
          }`}
        >
          <Refrigerator className="h-3.5 w-3.5" />
          Oziq-ovqat solish ({fridgeStock}/10)
        </button>

        {/* Collapsible 3D Furniture Store */}
        <button
          onClick={() => setShopOpen((v) => !v)}
          className="mt-2 flex w-full items-center justify-between rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] font-bold text-amber-300 hover:bg-slate-800"
        >
          <span className="flex items-center gap-1.5">
            <ShoppingBag className="h-3.5 w-3.5" />
            Mebel do‘koni ({ownedFurniture.length}/{FURNITURE_ITEMS.length})
          </span>
          {shopOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>

        {shopOpen && (
          <div className="mt-2 max-h-48 space-y-1.5 overflow-y-auto pr-0.5">
            {FURNITURE_ITEMS.map((item) => {
              const owned = ownedFurniture.includes(item.id);
              const canBuy = !owned && money >= item.price;
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/90 px-2 py-1.5"
                >
                  <div className="min-w-0 pr-2">
                    <div className="truncate text-[11px] font-bold text-white">{item.name}</div>
                    <div className="font-mono text-[10px] text-amber-300">{formatSom(item.price)}</div>
                  </div>
                  {owned ? (
                    <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                      Bor
                    </span>
                  ) : (
                    <button
                      disabled={!canBuy}
                      onClick={() => onBuyFurniture(item.id)}
                      className={`rounded px-2 py-1 text-[10px] font-bold ${
                        canBuy
                          ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                          : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      Olish
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
