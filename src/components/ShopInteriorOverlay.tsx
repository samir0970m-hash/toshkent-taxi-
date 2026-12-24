import React from 'react';
import { LogOut, ShoppingCart } from 'lucide-react';
import { SHOP_LOCATIONS } from '../game/data';

interface ShopInteriorOverlayProps {
  shopId: string | null;
  onOpenCounter: () => void;
  onExit: () => void;
}

export const ShopInteriorOverlay: React.FC<ShopInteriorOverlayProps> = ({
  shopId,
  onOpenCounter,
  onExit,
}) => {
  const shop = SHOP_LOCATIONS.find((s) => s.id === shopId) ?? SHOP_LOCATIONS[0];

  return (
    <div className="pointer-events-none fixed inset-x-0 top-16 z-30 flex justify-end px-3 sm:px-4">
      <div className="pointer-events-auto flex items-center gap-2 rounded-2xl border border-emerald-400/40 bg-slate-950/90 px-3 py-2 text-white shadow-xl">
        <div className="pr-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
            3D Magazin · Naqd / Karta
          </div>
          <div className="text-sm font-extrabold leading-tight">{shop.name}</div>
        </div>
        <button
          onClick={onOpenCounter}
          className="flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-500"
        >
          <ShoppingCart className="h-3.5 w-3.5" />
          Kassa
        </button>
        <button
          onClick={onExit}
          className="flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-red-500"
          data-testid="exit-shop-btn"
        >
          <LogOut className="h-3.5 w-3.5" />
          Chiqish
        </button>
      </div>
    </div>
  );
};
