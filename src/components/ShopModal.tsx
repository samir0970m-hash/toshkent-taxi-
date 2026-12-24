import { useRef, useState } from 'react';
import {
  Banknote,
  Car,
  Check,
  CreditCard,
  MapPin,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import { SERVICE_LOCATIONS, SHOP_ITEMS } from '../game/data';
import { formatCardNumberInput, isValidUzCardNumber } from '../game/multiplayerRules';
import { formatSom, type ShopPaymentMethod } from '../game/rules';
import type { SaveState, ShopItemId } from '../game/types';

interface ShopModalProps {
  save: SaveState;
  cart: ShopItemId[];
  onCartChange: (next: ShopItemId[]) => void;
  onBuy: (itemId: ShopItemId, paymentMethod: ShopPaymentMethod) => void;
  onCheckoutCart: (
    items: ShopItemId[],
    paymentMethod: ShopPaymentMethod,
    cardNumber: string,
  ) => Promise<{ ok: boolean; reason?: string }>;
  onLocateShop: (x: number, z: number, label: string) => void;
  onClose: () => void;
}

interface FlyOrb {
  id: number;
  startX: number;
  startY: number;
  dx: number;
  dy: number;
  color: string;
}

export function ShopModal({
  save,
  cart,
  onCartChange,
  onBuy,
  onCheckoutCart,
  onLocateShop,
  onClose,
}: ShopModalProps) {
  const [paymentMethod, setPaymentMethod] = useState<ShopPaymentMethod>('cash');
  const [cardInput, setCardInput] = useState<string>(() =>
    save.cardNumber ? formatCardNumberInput(save.cardNumber) : '',
  );
  const [lastPaidMsg, setLastPaidMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);
  const [plusOneTick, setPlusOneTick] = useState(0);
  const [flyOrbs, setFlyOrbs] = useState<FlyOrb[]>([]);
  const [payAnim, setPayAnim] = useState<{ label: string; method: ShopPaymentMethod; cardLabel?: string } | null>(null);
  const cartBtnRef = useRef<HTMLDivElement | null>(null);
  const orbSeqRef = useRef(0);

  const cardBalance = save.bankBalance ?? 0;
  const activeBalance = paymentMethod === 'card' ? cardBalance : save.money;
  const cardReady = paymentMethod !== 'card' || isValidUzCardNumber(cardInput);

  const cartTotal = cart.reduce((sum, id) => {
    const item = SHOP_ITEMS.find((i) => i.id === id);
    return sum + (item?.price ?? 0);
  }, 0);

  const triggerPaySuccess = (label: string, method: ShopPaymentMethod, cardLabel?: string) => {
    setPayAnim({ label, method, cardLabel });
    window.setTimeout(() => setPayAnim(null), 1950);
  };

  const handleAddToCart = (
    itemId: ShopItemId,
    color: string,
    e: React.MouseEvent<HTMLButtonElement>,
  ) => {
    const item = SHOP_ITEMS.find((i) => i.id === itemId);
    if (!item) return;
    if (!item.consumable && (save.inventory.includes(itemId) || cart.includes(itemId))) return;

    const src = e.currentTarget.getBoundingClientRect();
    const dst = cartBtnRef.current?.getBoundingClientRect();
    if (dst) {
      const id = ++orbSeqRef.current;
      const startX = src.left + src.width / 2;
      const startY = src.top + src.height / 2;
      setFlyOrbs((prev) => [
        ...prev,
        {
          id,
          startX,
          startY,
          dx: dst.left + dst.width / 2 - startX,
          dy: dst.top + dst.height / 2 - startY,
          color,
        },
      ]);
      window.setTimeout(() => {
        setFlyOrbs((prev) => prev.filter((o) => o.id !== id));
      }, 720);
    }

    onCartChange([...cart, itemId]);
    setPlusOneTick((v) => v + 1);
    setErrorMsg(null);
    setLastPaidMsg(`${item.name} savatchaga qo‘shildi`);
  };

  const handlePurchase = (itemId: ShopItemId, itemName: string) => {
    if (paymentMethod === 'card' && !isValidUzCardNumber(cardInput)) {
      setErrorMsg('16 xonali karta raqamini kiriting (8600 XXXX XXXX XXXX)');
      return;
    }
    setErrorMsg(null);
    onBuy(itemId, paymentMethod);
    setLastPaidMsg(
      paymentMethod === 'card'
        ? `${itemName} — kartadan to‘landi`
        : `${itemName} — naqd to‘landi`,
    );
    triggerPaySuccess(itemName, paymentMethod, paymentMethod === 'card' ? cardInput : undefined);
  };

  const handleCheckoutCart = async () => {
    if (cart.length === 0 || checkingOut) return;
    if (paymentMethod === 'card' && !isValidUzCardNumber(cardInput)) {
      setErrorMsg('16 xonali karta raqamini kiriting (8600 XXXX XXXX XXXX)');
      return;
    }
    if (activeBalance < cartTotal) {
      setErrorMsg(paymentMethod === 'card' ? 'Kartada mablag‘ yetarli emas' : 'Naqd pul yetarli emas');
      return;
    }
    setCheckingOut(true);
    setErrorMsg(null);
    const count = cart.length;
    const res = await onCheckoutCart(cart, paymentMethod, cardInput);
    setCheckingOut(false);
    if (!res.ok) {
      setErrorMsg(res.reason ?? 'To‘lov amalga oshmadi');
      return;
    }
    onCartChange([]);
    setLastPaidMsg(`${count} ta mahsulot — To‘landi!`);
    triggerPaySuccess(`${count} ta mahsulot`, paymentMethod, paymentMethod === 'card' ? cardInput : undefined);
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-3 bg-[#050b14]/80">
      {/* Fly-to-cart animated shrinking orbs */}
      {flyOrbs.map((orb) => (
        <span
          key={orb.id}
          className="anim-fly-cart pointer-events-none fixed z-50 w-5 h-5 rounded-full shadow-lg border-2 border-white"
          style={
            {
              left: `${orb.startX - 10}px`,
              top: `${orb.startY - 10}px`,
              backgroundColor: orb.color,
              '--fly-x': `${Math.round(orb.dx)}px`,
              '--fly-y': `${Math.round(orb.dy)}px`,
            } as React.CSSProperties
          }
          aria-hidden="true"
        />
      ))}

      <div
        className="relative w-full max-w-4xl max-h-[90vh] flex flex-col rounded-xl border border-emerald-400/35 shadow-2xl text-white overflow-hidden"
        style={{ backgroundColor: '#0c1c22' }}
        role="dialog"
        aria-label="Korzinka Magazin"
      >
        {/* Spinning card + green SVG checkmark success overlay */}
        {payAnim && (
          <div
            data-testid="shop-pay-success"
            className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-4 bg-[#061318]/92 backdrop-blur-sm p-6 text-center"
          >
            {payAnim.method === 'card' && (
              <div className="anim-card-spin w-56 h-34 rounded-2xl bg-gradient-to-br from-sky-500 via-blue-600 to-indigo-800 border border-white/30 shadow-2xl p-4 flex flex-col justify-between text-left">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold tracking-widest text-white/90">
                    UZCARD / HUMO
                  </span>
                  <CreditCard className="w-5 h-5 text-white/90" />
                </div>
                <div className="font-mono text-sm tracking-widest text-white">
                  {payAnim.cardLabel || save.cardNumber || '8600 •••• •••• 4291'}
                </div>
                <div className="text-[10px] font-semibold uppercase text-sky-100/80">
                  Kapitalbank · Korzinka POS
                </div>
              </div>
            )}

            <div className="anim-check-circle w-20 h-20 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center">
              <svg className="w-11 h-11" viewBox="0 0 52 52" fill="none">
                <path
                  d="M14 27 L23 36 L39 17"
                  stroke="#34d399"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="anim-check-draw"
                />
              </svg>
            </div>
            <div>
              <div className="text-xl font-extrabold text-emerald-300">
                Muvaffaqiyatli to‘lov!
              </div>
              <div className="text-xs text-slate-300 mt-1">
                {payAnim.label} — {payAnim.method === 'card' ? 'kartadan' : 'naqd'} yechildi
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 bg-[#081519]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-600/25 border border-emerald-400/50 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <h2
                className="text-xl sm:text-2xl font-bold text-white leading-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Korzinka Magazin — Kassa
              </h2>
              <p className="text-xs text-slate-300 mt-0.5 tabular-nums">
                Naqd: <span className="text-[#facc15] font-bold">{formatSom(save.money)}</span>
                {' · '}
                Karta: <span className="text-sky-300 font-bold">{formatSom(cardBalance)}</span>
                {' · '}
                Energetik: <span className="text-emerald-300 font-bold">{save.energyBoostTrips ?? 0} safar</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Cart badge target for fly-to-cart orbs */}
            <div
              ref={cartBtnRef}
              data-testid="shop-cart-badge"
              className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-400/40 bg-emerald-950/70 text-xs font-bold text-emerald-200"
            >
              <ShoppingCart className="w-4 h-4 text-emerald-300" />
              <span className="tabular-nums">{cart.length}</span>
              {plusOneTick > 0 && (
                <span
                  key={plusOneTick}
                  className="pointer-events-none absolute -top-3 -right-1 rounded-full bg-[#facc15] px-1.5 py-0.5 text-[10px] font-black text-slate-950 shadow animate-bounce"
                >
                  +1
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                onLocateShop(
                  SERVICE_LOCATIONS.shop.x,
                  SERVICE_LOCATIONS.shop.z,
                  SERVICE_LOCATIONS.shop.name,
                )
              }
              className="hidden sm:flex px-3 py-1.5 rounded-lg border border-white/15 text-xs font-semibold text-slate-200 hover:bg-slate-800 items-center gap-1.5 cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 text-emerald-300" />
              <span>GPS</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Magazinni yopish"
              className="w-9 h-9 rounded-lg border border-white/15 flex items-center justify-center text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Payment Method Bar: Cash vs Bank Card */}
        <div className="px-4 sm:px-5 py-2.5 bg-[#091b21] border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-300 mr-1">To‘lov turi:</span>
            <button
              type="button"
              data-testid="pay-method-cash"
              onClick={() => {
                setPaymentMethod('cash');
                setLastPaidMsg(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 border transition-colors cursor-pointer ${
                paymentMethod === 'cash'
                  ? 'bg-[#facc15] border-[#facc15] text-[#0f172a]'
                  : 'bg-slate-900/70 border-white/15 text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Banknote className="w-3.5 h-3.5" />
              <span>Naqd ({formatSom(save.money)})</span>
            </button>
            <button
              type="button"
              data-testid="pay-method-card"
              onClick={() => {
                setPaymentMethod('card');
                setLastPaidMsg(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 border transition-colors cursor-pointer ${
                paymentMethod === 'card'
                  ? 'bg-sky-500 border-sky-400 text-[#041421]'
                  : 'bg-slate-900/70 border-white/15 text-slate-200 hover:bg-slate-800'
              }`}
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Karta ({formatSom(cardBalance)})</span>
            </button>
          </div>
          {paymentMethod === 'card' && (
            <div className="flex items-center gap-2">
              <label htmlFor="shop-card-input" className="text-[11px] font-semibold text-sky-200 shrink-0">
                Karta:
              </label>
              <input
                id="shop-card-input"
                type="text"
                inputMode="numeric"
                value={cardInput}
                onChange={(e) => {
                  setCardInput(formatCardNumberInput(e.target.value));
                  setErrorMsg(null);
                }}
                placeholder="8600 XXXX XXXX XXXX"
                data-testid="shop-card-input"
                className="w-44 rounded-md border border-sky-400/45 bg-slate-950 px-2.5 py-1 font-mono text-xs text-white placeholder-slate-500 focus:border-sky-300 focus:outline-none"
              />
            </div>
          )}

          {errorMsg ? (
            <span className="text-xs font-bold text-rose-300">{errorMsg}</span>
          ) : lastPaidMsg ? (
            <span className="text-xs font-semibold text-emerald-300">{lastPaidMsg}</span>
          ) : paymentMethod === 'card' && cardBalance === 0 ? (
            <span className="text-[11px] text-amber-300">
              Kartani Kapitalbankda to‘ldirishingiz mumkin
            </span>
          ) : null}
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto toshkent-scroll grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {SHOP_ITEMS.map((item) => {
            const owned = !item.consumable && save.inventory.includes(item.id);
            const inCart = !item.consumable && cart.includes(item.id);
            const canAfford = activeBalance >= item.price;

            return (
              <div
                key={item.id}
                className={`rounded-lg p-4 border flex flex-col justify-between gap-3 ${
                  owned
                    ? 'border-emerald-400/60 bg-emerald-950/35'
                    : 'border-white/12 bg-[#10262e]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-[11px] font-bold text-emerald-300 bg-emerald-950/70 border border-emerald-500/35 rounded px-2 py-0.5">
                      {item.effectLabel}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white leading-snug">{item.name}</h3>
                    <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-white/10">
                  <span className="text-xs font-bold text-[#facc15] tabular-nums">
                    {formatSom(item.price)}
                  </span>
                  {owned ? (
                    <span className="px-3 py-1.5 rounded-md bg-emerald-900/50 border border-emerald-400/40 text-emerald-300 text-xs font-bold flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" />
                      <span>Olingan</span>
                    </span>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={inCart}
                        title="Savatchaga qo‘shish"
                        data-testid={`shop-add-cart-${item.id}`}
                        onClick={(e) => handleAddToCart(item.id, item.color, e)}
                        className={`p-1.5 rounded-md border text-xs font-bold cursor-pointer ${
                          inCart
                            ? 'border-emerald-400/40 bg-emerald-900/50 text-emerald-300 cursor-default'
                            : 'border-white/20 bg-white/10 hover:bg-emerald-500/30 text-white'
                        }`}
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => handlePurchase(item.id, item.name)}
                        className={`px-2.5 py-1.5 rounded-md text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer ${
                          canAfford
                            ? paymentMethod === 'card'
                              ? 'bg-sky-500 hover:bg-sky-400 text-[#041421]'
                              : 'bg-[#facc15] hover:bg-[#fde047] text-[#0f172a]'
                            : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        {paymentMethod === 'card' && <CreditCard className="w-3.5 h-3.5" />}
                        <span>{paymentMethod === 'card' ? 'Karta' : 'Olish'}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer with Cart Checkout */}
        <div className="px-5 py-3 border-t border-white/10 bg-[#081519] flex flex-wrap items-center justify-between gap-3">
          {cart.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-emerald-200 tabular-nums">
                Savatcha ({cart.length}): {formatSom(cartTotal)}
              </span>
              <button
                type="button"
                onClick={() => onCartChange([])}
                className="p-1.5 rounded-md border border-white/15 text-slate-300 hover:text-rose-300 cursor-pointer"
                aria-label="Savatchani tozalash"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={activeBalance < cartTotal || !cardReady || checkingOut}
                data-testid="shop-checkout-cart-btn"
                onClick={() => void handleCheckoutCart()}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                  activeBalance >= cartTotal && cardReady && !checkingOut
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-[#052320]'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                {checkingOut
                  ? 'To‘lanmoqda...'
                  : `Savatchani to‘lash (${paymentMethod === 'card' ? 'Karta' : 'Naqd'})`}
              </button>
            </div>
          ) : (
            <span className="text-xs text-slate-300">
              Mahsulotni savatchaga qo‘shing yoki darhol naqd/karta bilan to‘lang.
            </span>
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#052320] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Car className="w-4 h-4" />
            <span>Mashinaga qaytish</span>
          </button>
        </div>
      </div>
    </div>
  );
}
