import { useState } from 'react';
import { Banknote, CheckCircle2, CreditCard, Flame, Receipt, Utensils, X } from 'lucide-react';
import { CAFE_ITEMS } from '../game/data';
import { formatSom, type ShopPaymentMethod } from '../game/rules';
import type { CafeItemId, SaveState } from '../game/types';

interface CafeModalProps {
  save: SaveState;
  onOrder: (itemId: CafeItemId, paymentMethod: ShopPaymentMethod) => void;
  onClose: () => void;
}

interface ReceiptData {
  orderNo: number;
  itemName: string;
  price: number;
  method: ShopPaymentMethod;
  hpGain: number;
  time: string;
}

export function CafeModal({ save, onOrder, onClose }: CafeModalProps) {
  const [paymentMethod, setPaymentMethod] = useState<ShopPaymentMethod>('cash');
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  const cardBalance = save.bankBalance ?? 0;
  const activeBalance = paymentMethod === 'card' ? cardBalance : save.money;

  const handleOrder = (itemId: CafeItemId) => {
    const spec = CAFE_ITEMS.find((i) => i.id === itemId);
    if (!spec || activeBalance < spec.price) return;
    onOrder(itemId, paymentMethod);
    const now = new Date();
    setReceipt({
      orderNo: Math.floor(100 + Math.random() * 900),
      itemName: spec.name,
      price: spec.price,
      method: paymentMethod,
      hpGain: spec.healthRestore,
      time: now.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }),
    });
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-3 bg-[#050b14]/80">
      <div
        className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-xl border border-amber-400/40 shadow-2xl text-white overflow-hidden relative"
        style={{ backgroundColor: '#1f160e' }}
        role="dialog"
        aria-label="Milliy Kafe"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 bg-[#140e09]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-500/20 border border-amber-400/50 flex items-center justify-center">
              <Utensils className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h2
                className="text-xl sm:text-2xl font-bold text-white leading-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Milliy Kafe — Buyurtma
              </h2>
              <p className="text-xs text-amber-200/80 mt-0.5 tabular-nums">
                Naqd: <span className="text-[#facc15] font-bold">{formatSom(save.money)}</span>
                {' · '}
                Karta: <span className="text-sky-300 font-bold">{formatSom(cardBalance)}</span>
                {' · '}
                Sog‘liq: <span className="text-emerald-300 font-bold">{Math.round(save.health ?? 78)}%</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Kafeni yopish"
            className="w-9 h-9 rounded-lg border border-white/15 flex items-center justify-center text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Payment Toggle */}
        <div className="px-5 py-2.5 bg-[#19110a] border-b border-white/10 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-amber-100/80 mr-1">To‘lov turi:</span>
          <button
            type="button"
            onClick={() => setPaymentMethod('cash')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 border cursor-pointer ${
              paymentMethod === 'cash'
                ? 'bg-[#facc15] border-[#facc15] text-slate-950'
                : 'bg-black/30 border-white/15 text-slate-200'
            }`}
          >
            <Banknote className="w-3.5 h-3.5" />
            Naqd
          </button>
          <button
            type="button"
            onClick={() => setPaymentMethod('card')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 border cursor-pointer ${
              paymentMethod === 'card'
                ? 'bg-sky-500 border-sky-400 text-[#041421]'
                : 'bg-black/30 border-white/15 text-slate-200'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            Karta
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto toshkent-scroll grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CAFE_ITEMS.map((item) => {
              const canAfford = activeBalance >= item.price;
              return (
                <div
                  key={item.id}
                  className="rounded-lg p-3.5 border border-white/12 bg-[#2b1e13] flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <div className="flex items-center gap-1.5">
                        {item.steam && (
                          <span className="inline-flex items-center gap-0.5 rounded bg-amber-500/20 border border-amber-400/40 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                            <Flame className="w-3 h-3" />
                            Issiq bug‘
                          </span>
                        )}
                        <span className="rounded bg-emerald-500/20 border border-emerald-400/40 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                          +{item.healthRestore} HP
                        </span>
                      </div>
                    </div>
                    <h3 className="text-sm font-bold text-white">{item.name}</h3>
                    <p className="text-[11px] text-amber-100/70 leading-relaxed">{item.description}</p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-white/10">
                    <span className="text-xs font-bold text-[#facc15] tabular-nums">
                      {formatSom(item.price)}
                    </span>
                    <button
                      type="button"
                      disabled={!canAfford}
                      data-testid={`cafe-buy-${item.id}`}
                      onClick={() => handleOrder(item.id)}
                      className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer ${
                        canAfford
                          ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      Buyurtma
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Animated Thermal Receipt Slot */}
          <div className="flex flex-col items-center">
            <div className="w-full h-3 rounded-full bg-black border border-white/15 shadow-inner mb-1" />
            {receipt ? (
              <div
                key={receipt.orderNo}
                data-testid="cafe-receipt"
                className="anim-receipt-slide w-[92%] rounded-b-lg bg-[#f8f5ec] text-slate-900 p-4 shadow-2xl border-x border-b border-dashed border-slate-400 font-mono text-[11px]"
              >
                <div className="text-center border-b border-dashed border-slate-400 pb-2">
                  <div className="flex items-center justify-center gap-1 font-extrabold text-xs">
                    <Receipt className="w-3.5 h-3.5" />
                    <span>MILLIY KAFE</span>
                  </div>
                  <div className="text-[10px] text-slate-500">Chek #{receipt.orderNo} · {receipt.time}</div>
                </div>
                <div className="py-2.5 space-y-1.5 border-b border-dashed border-slate-400">
                  <div className="flex justify-between font-bold">
                    <span>{receipt.itemName}</span>
                    <span>1x</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>To‘lov:</span>
                    <span>{receipt.method === 'card' ? 'Uzcard / Humo' : 'Naqd'}</span>
                  </div>
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>Sog‘liq:</span>
                    <span>+{receipt.hpGain} HP</span>
                  </div>
                </div>
                <div className="pt-2 flex justify-between text-sm font-extrabold">
                  <span>JAMI:</span>
                  <span>{formatSom(receipt.price)}</span>
                </div>
                <div className="mt-2.5 flex items-center justify-center gap-1 text-[10px] font-bold text-emerald-700">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Yoqimli ishtaha! Bug‘ chiqmoqda</span>
                </div>
              </div>
            ) : (
              <div className="w-full rounded-lg border border-dashed border-white/15 bg-black/25 p-5 text-center text-xs text-amber-100/60 mt-2">
                Taom buyurtma qiling — chek qog‘oz shu yerda chiqadi va stolga bug‘li taom keladi.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
