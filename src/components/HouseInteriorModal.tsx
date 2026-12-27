import { Car, Coffee, Home, Tv, X } from 'lucide-react';
import { CAR_MAP, CAR_PHOTOS, HOUSES, INTERIOR_MEDIA_GALLERY, SHOP_MAP } from '../game/data';
import { formatSom } from '../game/rules';
import type { HouseId, SaveState } from '../game/types';

interface HouseInteriorModalProps {
  houseId: HouseId;
  save: SaveState;
  onRest: () => void;
  onClose: () => void;
}

export function HouseInteriorModal({
  houseId,
  save,
  onRest,
  onClose,
}: HouseInteriorModalProps) {
  const house = HOUSES.find((h) => h.id === houseId) ?? HOUSES[0];
  const carSpec = CAR_MAP[save.activeCar];
  const carPhoto = CAR_PHOTOS[save.activeCar];

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-3 bg-[#050b14]/84">
      <div
        className="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-xl border border-amber-400/45 shadow-2xl text-white overflow-hidden"
        style={{ backgroundColor: '#1a1410' }}
        role="dialog"
        aria-label={`${house.name} ichki xonasi`}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-amber-200/15 bg-[#120d0a]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-500/20 border border-amber-400/45 flex items-center justify-center">
              <Home className="w-5 h-5 text-[#facc15]" />
            </div>
            <div>
              <h2
                className="text-xl sm:text-2xl font-bold text-white leading-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {house.name} — Ichki xona
              </h2>
              <p className="text-xs text-amber-200/80 mt-0.5">
                {house.district} · +{house.tripBonusPercent}% safar daromadi
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Uydan chiqish"
            className="w-9 h-9 rounded-lg border border-white/15 flex items-center justify-center text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto toshkent-scroll space-y-4">
          {/* Stylized Uzbek Living Room Scene */}
          <div className="relative rounded-xl border border-amber-300/25 overflow-hidden bg-gradient-to-b from-[#3d2b1f] via-[#2c1e15] to-[#59241e] p-5 min-h-[210px] grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            {/* Window showing Tashkent skyline & your car */}
            <div className="rounded-lg border-4 border-[#6b4423] bg-gradient-to-b from-sky-400 via-sky-200 to-amber-100 p-3 text-slate-900 shadow-inner">
              <div className="text-[10px] font-bold uppercase tracking-wider text-sky-900/80 mb-1">
                Derazadan hovli ko‘rinishi
              </div>
              <div className="h-28 bg-white/85 rounded-md border border-slate-300/60 flex items-center justify-center overflow-hidden p-1.5">
                {carPhoto ? (
                  <img src={carPhoto} alt={carSpec?.name ?? 'Mashina'} className="w-full h-full object-contain" />
                ) : (
                  <Car className="w-12 h-12 text-slate-700" />
                )}
              </div>
              <div className="mt-1.5 text-xs font-bold text-slate-900 flex items-center justify-between">
                <span>{carSpec?.name}</span>
                <span className="text-emerald-700">Hovlida tayyor</span>
              </div>
            </div>

            {/* Warm Uzbek Mehmonxona (Dasturxon & TV) */}
            <div className="space-y-3">
              <div className="rounded-lg bg-[#111827] border-2 border-slate-600 p-3 flex items-center gap-3">
                <Tv className="w-8 h-8 text-sky-300 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-white">Toshkent TV — Jonli</div>
                  <div className="text-[11px] text-slate-300 mt-0.5 tabular-nums">
                    Balans: {formatSom(save.money)} · Reyting: {save.rating.toFixed(1)}★
                  </div>
                </div>
              </div>

              <div className="rounded-lg bg-[#7f1d1d]/70 border border-amber-300/35 p-3">
                <div className="text-xs font-bold text-[#facc15] mb-1">
                  Dasturxon va uy jihozlari
                </div>
                <p className="text-[11px] text-amber-100/90 leading-relaxed">
                  Issiq ko‘k choy, patir non va yumshoq ko‘rpachalar. Bu yerda biroz dam olib, reytingingiz va energiyangizni tiklashingiz mumkin!
                </p>
              </div>
            </div>
          </div>

          {/* Attached 3D Furniture & Tashkent Relief Art Showcase */}
          <div className="rounded-lg border border-amber-300/25 bg-[#231914] p-4">
            <h3 className="text-sm font-bold text-amber-100 mb-2.5">
              Uy jihozlari va 3D dekoratsiyalar
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-lg border border-white/10 bg-[#f4f4f5] p-2 text-slate-900">
                <div className="h-24 flex items-center justify-center overflow-hidden">
                  <img
                    src={INTERIOR_MEDIA_GALLERY.wardrobe[0].src}
                    alt="Zamonaviy 3-qavatli shkaf"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="mt-1.5 text-[11px] font-bold flex items-center justify-between">
                  <span>Zamonaviy shkaf</span>
                  <span className="text-[10px] text-emerald-700">3D tortmali</span>
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#f4f4f5] p-2 text-slate-900">
                <div className="h-24 flex items-center justify-center overflow-hidden">
                  <img
                    src={INTERIOR_MEDIA_GALLERY.kitchen[0].src}
                    alt="U-shaklli oshxona garnituri"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="mt-1.5 text-[11px] font-bold flex items-center justify-between">
                  <span>Oshxona garnituri</span>
                  <span className="text-[10px] text-amber-700">Animatsiyali</span>
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#f4f4f5] p-2 text-slate-900">
                <div className="h-24 flex items-center justify-center overflow-hidden">
                  <img
                    src={INTERIOR_MEDIA_GALLERY.terraprinter[0].src}
                    alt="Toshkent 3D relyef"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="mt-1.5 text-[11px] font-bold flex items-center justify-between">
                  <span>Toshkent relyefi</span>
                  <span className="text-[10px] text-sky-700">Devor pannosi</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bought Shop Items Showcase */}
          <div className="rounded-lg border border-white/12 bg-[#231914] p-4">
            <h3 className="text-sm font-bold text-amber-100 mb-2.5">
              Magazindan olingan buyumlar ({save.inventory.length})
            </h3>
            {save.inventory.length === 0 ? (
              <p className="text-xs text-slate-400">
                Hali magazindan buyum olmagansiz. Korzinka Magazinga kirib xarid qiling!
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {save.inventory.map((id) => {
                  const item = SHOP_MAP[id];
                  if (!item) return null;
                  return (
                    <span
                      key={id}
                      className="px-3 py-1.5 rounded-md border border-white/15 bg-[#120e0b] text-xs font-semibold text-white flex items-center gap-2"
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span>{item.name}</span>
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={onRest}
              className="px-5 py-2.5 rounded-lg bg-[#facc15] hover:bg-[#fde047] text-[#0f172a] text-sm font-bold flex items-center gap-2 cursor-pointer"
            >
              <Coffee className="w-4 h-4" />
              <span>Choy ichib dam olish (+Reyting &amp; Energiya)</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold flex items-center gap-2 cursor-pointer"
            >
              <Car className="w-4 h-4" />
              <span>Mashinaga chiqish</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
