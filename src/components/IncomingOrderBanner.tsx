import React, { useEffect, useState } from 'react';
import { Check, Home, Navigation, Utensils, X, Car } from 'lucide-react';
import type { YandexIncomingOrder } from '../game/yandexRules';

interface IncomingOrderBannerProps {
  order: YandexIncomingOrder;
  durationSec?: number;
  onAccept: (order: YandexIncomingOrder) => void;
  onDecline: (order: YandexIncomingOrder) => void;
}

function formatSomNoDecimals(n: number): string {
  return `${Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} so‘m`;
}

function formatKm(meters: number): string {
  const km = Math.max(0.2, meters / 1000);
  return `${km.toFixed(1).replace('.', ',')} km`;
}

export function IncomingOrderBanner({
  order,
  durationSec = 25,
  onAccept,
  onDecline,
}: IncomingOrderBannerProps) {
  const [remaining, setRemaining] = useState(durationSec);

  useEffect(() => {
    setRemaining(durationSec);
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 0.25) {
          window.clearInterval(id);
          onDecline(order);
          return 0;
        }
        return prev - 0.25;
      });
    }, 250);
    return () => window.clearInterval(id);
  }, [order.id, durationSec]);

  const progressPct = Math.max(0, Math.min(100, (remaining / durationSec) * 100));
  const isFood = order.kind === 'eats' || order.kind === 'market';
  const orderCode = `#${Math.abs(order.fare % 9000) + 1000}`;
  const pickupKm = formatKm(Math.max(400, Math.round(order.distanceMeters * 0.45)));
  const dropKm = formatKm(Math.max(500, Math.round(order.distanceMeters * 0.55)));
  const etaMin = Math.max(4, Math.min(18, Math.round(order.distanceMeters / 220)));

  return (
    <div
      data-testid="incoming-order-banner"
      className="fixed top-14 sm:top-16 left-1/2 -translate-x-1/2 z-40 w-[min(94vw,590px)] rounded-2xl border border-white/15 bg-[#101318]/94 text-white shadow-[0_14px_45px_rgba(0,0,0,0.72)] backdrop-blur-md overflow-hidden pointer-events-auto"
    >
      {/* Top Shrinking Countdown Progress Bar */}
      <div className="h-1.5 w-full bg-slate-800/90">
        <div
          className="h-full bg-gradient-to-r from-orange-500 via-amber-400 to-orange-500 transition-[width] duration-200 ease-linear"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="p-3 sm:p-3.5 flex items-stretch gap-3 sm:gap-4">
        {/* Left Info + Route Timeline */}
        <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
          {/* Header Row: Pill + Order Code */}
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-black tracking-wide uppercase ${
                isFood ? 'bg-orange-500 text-slate-950' : 'bg-yellow-400 text-slate-950'
              }`}
            >
              {isFood ? <Utensils className="w-3 h-3" /> : <Car className="w-3 h-3" />}
              {isFood ? 'OVQAT' : 'TAXI'}
            </span>
            <span className="font-mono text-xs font-bold text-slate-300">{orderCode}</span>
          </div>

          {/* Route Distances + Timeline Icons */}
          <div className="space-y-1">
            <div className="flex items-center justify-between px-10 text-[11px] font-bold text-slate-200 tabular-nums">
              <span>{pickupKm}</span>
              <span>{dropKm}</span>
            </div>
            <div className="flex items-center gap-0">
              <span className="w-7 h-7 rounded-full bg-sky-500 flex items-center justify-center shrink-0 shadow">
                <Navigation className="w-3.5 h-3.5 text-white fill-white rotate-12" />
              </span>
              <span className="flex-1 h-[2px] bg-slate-500/70" />
              <span
                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 shadow ${
                  isFood ? 'bg-orange-500' : 'bg-yellow-400'
                }`}
              >
                {isFood ? (
                  <Utensils className="w-3.5 h-3.5 text-slate-950" />
                ) : (
                  <Car className="w-3.5 h-3.5 text-slate-950" />
                )}
              </span>
              <span className="flex-1 h-[3px] bg-gradient-to-r from-amber-400 to-emerald-400" />
              <span className="w-7 h-7 rounded-full bg-emerald-500 flex items-center justify-center shrink-0 shadow">
                <Home className="w-3.5 h-3.5 text-white" />
              </span>
            </div>
          </div>

          {/* Addresses */}
          <div className="space-y-0.5 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-white truncate">
              <span className={isFood ? 'text-orange-400' : 'text-yellow-300'}>●</span>
              <span className="truncate">{order.pickupLabel}</span>
            </div>
            <div className="flex items-center gap-1.5 font-semibold text-slate-200 truncate">
              <Home className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="truncate">{order.dropoffLabel}</span>
            </div>
            <div className="text-[11px] text-slate-400 truncate">
              {order.passengerName} · {order.payment === 'card' ? 'Karta' : order.payment === 'plus' ? 'Plus' : 'Naqd'} ·{' '}
              <span className="text-amber-300 font-semibold">{etaMin} daqiqada yetkazish</span>
            </div>
          </div>
        </div>

        {/* Right Payout & Glowing Actions */}
        <div className="w-[155px] sm:w-[180px] shrink-0 pl-3 border-l border-white/10 flex flex-col justify-between items-stretch text-right">
          <div>
            <div className="text-lg sm:text-xl font-black text-orange-400 leading-none tabular-nums">
              {formatSomNoDecimals(order.fare)}
            </div>
            <div className="text-[10px] text-slate-400 font-semibold mt-0.5">
              kafolatlangan to‘lov
            </div>
          </div>

          <div className="flex flex-col gap-1.5 mt-2">
            <button
              type="button"
              data-testid="order-accept-btn"
              onClick={() => onAccept(order)}
              className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-500 to-green-400 hover:from-emerald-400 hover:to-green-300 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-[0_0_24px_rgba(34,197,94,0.65)] active:scale-95 transition-all cursor-pointer"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              QABUL QILISH
            </button>
            <button
              type="button"
              data-testid="order-decline-btn"
              onClick={() => onDecline(order)}
              className="w-full py-1.5 px-3 rounded-xl border border-white/15 bg-[#1a202c] hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Rad etish
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
