import {
  CreditCard,
  LogOut,
  Pill,
  RotateCw,
  ShieldAlert,
  Shirt,
  Utensils,
} from 'lucide-react';
import type { PlayerMode } from '../game/types';

interface InteriorActionBarProps {
  mode: PlayerMode;
  mirrorOrbit: boolean;
  bankAlert: boolean;
  onOpenBank: () => void;
  onTriggerBankAlert: () => void;
  onOpenCafe: () => void;
  onOpenClothing: () => void;
  onToggleMirrorOrbit: () => void;
  onOpenPharmacy: () => void;
  onExit: () => void;
}

export function InteriorActionBar({
  mode,
  mirrorOrbit,
  bankAlert,
  onOpenBank,
  onTriggerBankAlert,
  onOpenCafe,
  onOpenClothing,
  onToggleMirrorOrbit,
  onOpenPharmacy,
  onExit,
}: InteriorActionBarProps) {
  if (
    mode !== 'in_bank' &&
    mode !== 'in_cafe' &&
    mode !== 'in_clothing' &&
    mode !== 'in_pharmacy'
  ) {
    return null;
  }

  const meta =
    mode === 'in_bank'
      ? { tag: '3D Bank · Avto eshik', title: 'Kapitalbank', border: 'border-sky-400/45', tagColor: 'text-sky-300' }
      : mode === 'in_cafe'
        ? { tag: '3D Kafe · Issiq taomlar', title: 'Milliy Kafe', border: 'border-amber-400/45', tagColor: 'text-amber-300' }
        : mode === 'in_clothing'
          ? { tag: '3D Butik · Oyna 360°', title: 'Moda Butik', border: 'border-pink-400/45', tagColor: 'text-pink-300' }
          : { tag: '3D Dorixona · Sog‘liq', title: 'Apteka 24/7', border: 'border-emerald-400/45', tagColor: 'text-emerald-300' };

  return (
    <div className="pointer-events-none fixed inset-x-0 top-16 z-30 flex justify-end px-3 sm:px-4">
      <div
        className={`pointer-events-auto flex flex-wrap items-center gap-2 rounded-2xl border ${meta.border} bg-slate-950/90 px-3 py-2 text-white shadow-xl`}
        data-testid={`interior-bar-${mode}`}
      >
        <div className="pr-1">
          <div className={`text-[10px] font-bold uppercase tracking-wider ${meta.tagColor}`}>
            {meta.tag}
          </div>
          <div className="text-sm font-extrabold leading-tight">{meta.title}</div>
        </div>

        {mode === 'in_bank' && (
          <>
            <button
              type="button"
              onClick={onOpenBank}
              data-testid="interior-open-bank-btn"
              className="flex items-center gap-1 rounded-lg bg-sky-500 px-2.5 py-1.5 text-[11px] font-bold text-[#041421] hover:bg-sky-400 cursor-pointer"
            >
              <CreditCard className="h-3.5 w-3.5" />
              Kassa / Karta
            </button>
            <button
              type="button"
              onClick={onTriggerBankAlert}
              data-testid="interior-bank-vault-btn"
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold cursor-pointer ${
                bankAlert
                  ? 'bg-rose-600 text-white animate-pulse'
                  : 'bg-rose-950/90 border border-rose-500/50 text-rose-200 hover:bg-rose-900'
              }`}
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              {bankAlert ? 'Bekor qilish' : 'Seyf'}
            </button>
          </>
        )}

        {mode === 'in_cafe' && (
          <button
            type="button"
            onClick={onOpenCafe}
            data-testid="interior-open-cafe-btn"
            className="flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-amber-400 cursor-pointer"
          >
            <Utensils className="h-3.5 w-3.5" />
            Menyu
          </button>
        )}

        {mode === 'in_clothing' && (
          <>
            <button
              type="button"
              onClick={onOpenClothing}
              data-testid="interior-open-clothing-btn"
              className="flex items-center gap-1 rounded-lg bg-pink-500 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-pink-400 cursor-pointer"
            >
              <Shirt className="h-3.5 w-3.5" />
              Kiyimlar
            </button>
            <button
              type="button"
              onClick={onToggleMirrorOrbit}
              data-testid="interior-mirror-orbit-btn"
              className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold cursor-pointer ${
                mirrorOrbit
                  ? 'border-pink-300 bg-pink-500/30 text-pink-100'
                  : 'border-white/20 bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <RotateCw className={`h-3.5 w-3.5 ${mirrorOrbit ? 'animate-spin' : ''}`} />
              Oyna 360°
            </button>
          </>
        )}

        {mode === 'in_pharmacy' && (
          <button
            type="button"
            onClick={onOpenPharmacy}
            data-testid="interior-open-pharmacy-btn"
            className="flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1.5 text-[11px] font-bold text-[#052320] hover:bg-emerald-400 cursor-pointer"
          >
            <Pill className="h-3.5 w-3.5" />
            Dorilar
          </button>
        )}

        <button
          type="button"
          onClick={onExit}
          data-testid="exit-life-interior-btn"
          className="flex items-center gap-1 rounded-lg bg-red-600/95 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-red-500 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          Chiqish
        </button>
      </div>
    </div>
  );
}
