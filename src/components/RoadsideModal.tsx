import { useState } from 'react';
import {
  AlertTriangle,
  Banknote,
  CheckCircle2,
  CreditCard,
  Fuel,
  PhoneCall,
  Truck,
  X,
} from 'lucide-react';
import {
  ROADSIDE_SERVICES,
  computeRoadsideCost,
  getDispatchProgress,
  type RoadsidePaymentMethod,
} from '../game/roadsideRules';
import { formatSom } from '../game/rules';
import type { RoadsideServiceType, RoadsideSnapshot, SaveState } from '../game/types';

interface RoadsideModalProps {
  fuel: number;
  save: SaveState;
  roadside: RoadsideSnapshot;
  onRequest: (type: RoadsideServiceType) => { ok: boolean; reason?: string };
  onCancel: () => void;
  onPay: (method: RoadsidePaymentMethod) => { ok: boolean; reason?: string };
  onClose: () => void;
}

export function RoadsideModal({
  fuel,
  save,
  roadside,
  onRequest,
  onCancel,
  onPay,
  onClose,
}: RoadsideModalProps) {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fuelCost = computeRoadsideCost('fuel', fuel);
  const towCost = computeRoadsideCost('tow', fuel);
  const progress = Math.round(getDispatchProgress(roadside) * 100);
  const refuelPct = Math.round(roadside.refuelProgress * 100);

  const handleDispatch = (type: RoadsideServiceType) => {
    setErrorMsg(null);
    const res = onRequest(type);
    if (!res.ok) setErrorMsg(res.reason ?? 'Xatolik yuz berdi.');
  };

  const handlePay = (method: RoadsidePaymentMethod) => {
    setErrorMsg(null);
    const res = onPay(method);
    if (!res.ok) {
      setErrorMsg(res.reason ?? 'To‘lov amalga oshmadi.');
      return;
    }
    onClose();
  };

  const isWaiting =
    roadside.stage === 'dispatched' ||
    roadside.stage === 'arriving' ||
    roadside.stage === 'towing';
  const isWorkingFuel = roadside.stage === 'working' && roadside.serviceType === 'fuel';
  const isWorkingTow =
    (roadside.stage === 'working' && roadside.serviceType === 'tow') ||
    roadside.stage === 'unloading';
  const isPay = roadside.stage === 'awaiting_payment';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Yordam chaqirish"
      data-testid="roadside-modal"
    >
      <div className="w-full max-w-md rounded-2xl border border-amber-400/35 bg-[#0d1726]/95 text-white shadow-2xl overflow-hidden">
        {/* Phone header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-gradient-to-r from-amber-500/20 via-orange-500/10 to-transparent">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center text-amber-300">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold leading-tight tracking-tight">
                Yordam chaqirish
              </h2>
              <p className="text-xs text-slate-300 font-medium">
                Favqulodda yo‘l xizmati · <span className="text-amber-300 font-mono">1054</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            data-testid="roadside-close-btn"
            className="w-8 h-8 rounded-lg hover:bg-white/10 text-slate-300 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Fuel + balances strip */}
          <div className="rounded-xl border border-white/10 bg-slate-900/75 p-3 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                <Fuel className={`w-3.5 h-3.5 ${fuel <= 0 ? 'text-rose-400' : 'text-amber-300'}`} />
                Yoqilg‘i holati
              </span>
              <span
                className={`font-mono font-extrabold tabular-nums ${
                  fuel <= 0 ? 'text-rose-400' : fuel < 25 ? 'text-amber-300' : 'text-emerald-300'
                }`}
              >
                {Math.round(fuel)}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  fuel <= 0
                    ? 'bg-rose-500'
                    : fuel < 25
                      ? 'bg-amber-400'
                      : 'bg-emerald-400'
                }`}
                style={{ width: `${Math.max(0, Math.min(100, Math.round(fuel)))}%` }}
              />
            </div>
            <div className="flex items-center justify-between pt-1 text-[11px] text-slate-300 tabular-nums">
              <span>Naqd: <strong className="text-[#facc15]">{formatSom(save.money)}</strong></span>
              <span>
                Karta:{' '}
                <strong className={save.hasBankCard ? 'text-sky-300' : 'text-slate-500'}>
                  {save.hasBankCard ? formatSom(save.bankBalance ?? 0) : 'Yo‘q'}
                </strong>
              </span>
            </div>
          </div>

          {fuel <= 0 && roadside.stage === 'idle' && (
            <div className="flex items-center gap-2.5 rounded-xl border border-rose-500/45 bg-rose-950/55 px-3.5 py-2.5 text-xs text-rose-200 font-semibold">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>Benzin tugadi! Dvigatel to‘xtab, tutayapti. Tezda yordam chaqiring.</span>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-xl border border-rose-500/50 bg-rose-950/60 px-3.5 py-2 text-xs text-rose-200 font-semibold">
              {errorMsg}
            </div>
          )}

          {/* IDLE: Choose Fuel Truck or Tow Truck */}
          {roadside.stage === 'idle' && (
            <div className="space-y-3">
              <button
                type="button"
                data-testid="roadside-call-fuel-btn"
                onClick={() => handleDispatch('fuel')}
                className="w-full text-left rounded-xl border border-amber-400/30 bg-slate-900/90 hover:bg-amber-500/15 hover:border-amber-400/70 p-3.5 transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-amber-400/20 text-amber-300 flex items-center justify-center shrink-0">
                      <Fuel className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-extrabold text-white">
                        {ROADSIDE_SERVICES.fuel.label}
                      </div>
                      <div className="text-[11px] text-amber-300 font-mono">
                        ~{ROADSIDE_SERVICES.fuel.etaSeconds} soniya · Joyida 100% quyadi
                      </div>
                    </div>
                  </div>
                  <div className="text-sm font-extrabold text-[#facc15] tabular-nums whitespace-nowrap">
                    {formatSom(fuelCost)}
                  </div>
                </div>
                <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                  {ROADSIDE_SERVICES.fuel.description}
                </p>
              </button>

              <button
                type="button"
                data-testid="roadside-call-tow-btn"
                onClick={() => handleDispatch('tow')}
                className="w-full text-left rounded-xl border border-orange-400/30 bg-slate-900/90 hover:bg-orange-500/15 hover:border-orange-400/70 p-3.5 transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-orange-400/20 text-orange-300 flex items-center justify-center shrink-0">
                      <Truck className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-extrabold text-white">
                        {ROADSIDE_SERVICES.tow.label}
                      </div>
                      <div className="text-[11px] text-orange-300 font-mono whitespace-nowrap">
                        ~{ROADSIDE_SERVICES.tow.etaSeconds} soniya · Shoxobchaga eltadi
                      </div>
                    </div>
                  </div>
                  <div className="text-sm font-extrabold text-[#facc15] tabular-nums whitespace-nowrap">
                    {formatSom(towCost)}
                  </div>
                </div>
                <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                  {ROADSIDE_SERVICES.tow.description}
                </p>
              </button>
            </div>
          )}

          {/* DISPATCHED / ARRIVING / TOWING */}
          {isWaiting && (
            <div className="space-y-3 rounded-xl border border-amber-400/35 bg-amber-500/10 p-4" data-testid="roadside-waiting-panel">
              <div className="flex items-center justify-between text-sm font-extrabold text-amber-200">
                <span>
                  {roadside.stage === 'towing'
                    ? `Shoxobchaga olib borilmoqda...`
                    : 'Yordam yo‘lda...'}
                </span>
                <span className="font-mono text-xs text-white tabular-nums">
                  {roadside.stage === 'towing'
                    ? `${roadside.distanceMeters} m`
                    : `${Math.ceil(roadside.etaSeconds)} s`}
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-900 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-300"
                  style={{
                    width: `${roadside.stage === 'towing' ? 68 : Math.max(8, progress)}%`,
                  }}
                />
              </div>
              <p className="text-xs text-slate-200">
                {roadside.serviceType === 'tow'
                  ? `Evakuator ${roadside.targetStationName || 'benzin shoxobchasi'} yo‘nalishida harakatlanmoqda.`
                  : 'Benzovoz yo‘l bo‘ylab yaqinlashmoqda. Signal ovozini kuting.'}
              </p>
              {(roadside.stage === 'dispatched' || roadside.stage === 'arriving') && (
                <button
                  type="button"
                  onClick={onCancel}
                  className="w-full py-2 rounded-lg border border-white/15 bg-slate-900/80 hover:bg-slate-800 text-xs font-bold text-slate-200 cursor-pointer"
                >
                  Chaqiruvni bekor qilish
                </button>
              )}
            </div>
          )}

          {/* WORKING: Fueling animation */}
          {isWorkingFuel && (
            <div className="space-y-2.5 rounded-xl border border-emerald-400/45 bg-emerald-950/50 p-4">
              <div className="flex items-center justify-between text-sm font-extrabold text-emerald-300">
                <span>+Fuel Benzin quyilmoqda...</span>
                <span className="font-mono tabular-nums">{refuelPct}%</span>
              </div>
              <div className="h-3 rounded-full bg-slate-900 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-lime-300 transition-all duration-200"
                  style={{ width: `${Math.max(5, refuelPct)}%` }}
                />
              </div>
              <p className="text-xs text-emerald-100/90">
                Benzovoz xodimi shlangni uladi. Bak to‘lishini kuting...
              </p>
            </div>
          )}

          {/* WORKING: Tow loading / unloading */}
          {isWorkingTow && (
            <div className="space-y-2 rounded-xl border border-orange-400/45 bg-orange-950/50 p-4">
              <div className="text-sm font-extrabold text-orange-300">
                {roadside.stage === 'unloading'
                  ? 'Mashina platformadan tushirilmoqda...'
                  : 'Mashina evakuatorga yuklanmoqda...'}
              </div>
              <p className="text-xs text-orange-100/90">
                Gidravlik platforma ishlayapti. Bir necha soniya kuting.
              </p>
            </div>
          )}

          {/* AWAITING PAYMENT */}
          {isPay && (
            <div className="space-y-3 rounded-xl border border-emerald-400/45 bg-emerald-950/40 p-4" data-testid="roadside-payment-panel">
              <div className="flex items-center gap-2 text-emerald-300 font-extrabold text-sm">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Xizmat bajarildi! To‘lov qiling</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-900/80 px-3 py-2 text-sm">
                <span className="text-slate-300">
                  {roadside.serviceType === 'tow' ? 'Evakuator xizmati' : 'Benzin yetkazish'}
                </span>
                <span className="font-mono font-extrabold text-[#facc15] tabular-nums">
                  {formatSom(roadside.cost)}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  data-testid="roadside-pay-cash-btn"
                  onClick={() => handlePay('cash')}
                  className="py-2.5 px-3 rounded-xl bg-[#facc15] hover:bg-[#fde047] text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Banknote className="w-4 h-4" />
                  <span>Naqd to‘lash</span>
                </button>
                <button
                  type="button"
                  data-testid="roadside-pay-card-btn"
                  onClick={() => handlePay('card')}
                  className="py-2.5 px-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Karta bilan</span>
                </button>
              </div>
            </div>
          )}

          {roadside.stage === 'departing' && (
            <div className="rounded-xl border border-emerald-400/40 bg-emerald-950/40 p-3.5 text-xs text-emerald-200 font-semibold text-center">
              To‘lov qabul qilindi! Yordam mashinasi jo‘nab ketmoqda.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
