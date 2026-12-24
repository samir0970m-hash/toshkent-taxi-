import { useEffect, useMemo, useState } from 'react';
import {
  Car,
  Check,
  CheckCircle2,
  ClipboardCopy,
  CreditCard,
  Download,
  FileCode2,
  FileJson,
  Gift,
  Image as ImageIcon,
  MapPin,
  Navigation,
  Package,
  Power,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Star,
  Utensils,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import { formatSom } from '../game/rules';
import type { SaveState } from '../game/types';
import {
  USER_MEDIA_GALLERY,
  YANDEX_EATS_MENU,
  YANDEX_LAVKA_ITEMS,
  YANDEX_PLACES,
  YANDEX_TARIFFS,
  buildProjectIndexManifest,
  buildProjectIndexMarkdown,
  calculateYandexFare,
  generateYandexDriverOrders,
  type YandexIncomingOrder,
  type YandexMediaItem,
  type YandexPaymentMethod,
  type YandexPlace,
  type YandexTariffId,
} from '../game/yandexRules';

type TopTab = 'customer' | 'driver' | 'media' | 'export';
type CustomerService = 'taxi' | 'eats' | 'lavka' | 'delivery';

interface YandexAppModalProps {
  save: SaveState;
  playerName: string;
  cityName: string;
  activeCarName: string;
  playerX: number;
  playerZ: number;
  onSpendMoney: (amount: number, method: YandexPaymentMethod, meta: { label: string; health?: number; hunger?: number; energy?: number; fridgeAdd?: number; xp?: number }) => boolean;
  onEarnMoney: (amount: number, xp: number, label: string) => void;
  onSetGps: (x: number, z: number, label: string) => void;
  onRideToPlace: (place: YandexPlace) => void;
  onClose: () => void;
}

function downloadTextFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function YandexAppModal({
  save,
  playerName,
  cityName,
  activeCarName,
  playerX,
  playerZ,
  onSpendMoney,
  onEarnMoney,
  onSetGps,
  onRideToPlace,
  onClose,
}: YandexAppModalProps) {
  const [tab, setTab] = useState<TopTab>('customer');
  const [service, setService] = useState<CustomerService>('taxi');

  // Customer Taxi state
  const [selectedTariff, setSelectedTariff] = useState<YandexTariffId>('start');
  const [destId, setDestId] = useState<string>(YANDEX_PLACES[5]?.id ?? YANDEX_PLACES[0].id);
  const [payment, setPayment] = useState<YandexPaymentMethod>('cash');
  const [promo, setPromo] = useState('');
  const [rideStatus, setRideStatus] = useState<'idle' | 'searching' | 'arriving' | 'done'>('idle');
  const [rideProgress, setRideProgress] = useState(0);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Delivery sender state
  const [parcelText, setParcelText] = useState('Hujjatlar va sovg‘a qutisi');

  // Driver (Yandex Pro) state
  const [driverOnline, setDriverOnline] = useState(true);
  const [orderSeed, setOrderSeed] = useState(1);
  const [activeOrder, setActiveOrder] = useState<YandexIncomingOrder | null>(null);
  const [shiftEarned, setShiftEarned] = useState(0);
  const [shiftTrips, setShiftTrips] = useState(0);
  const [history, setHistory] = useState<Array<{ id: string; text: string; amount: number }>>([]);

  // Media gallery state
  const [mediaFilter, setMediaFilter] = useState<'all' | 'gif' | 'matiz' | 'city' | 'cars'>('all');
  const [lightboxItem, setLightboxItem] = useState<YandexMediaItem | null>(null);

  // Export state
  const [copied, setCopied] = useState(false);

  const destPlace = useMemo(
    () => YANDEX_PLACES.find((p) => p.id === destId) ?? YANDEX_PLACES[0],
    [destId],
  );
  const activeTariffSpec = useMemo(
    () => YANDEX_TARIFFS.find((t) => t.id === selectedTariff) ?? YANDEX_TARIFFS[0],
    [selectedTariff],
  );
  const rideDist = useMemo(
    () => Math.max(180, Math.min(2000, Math.round(Math.hypot(destPlace.x - playerX, destPlace.z - playerZ)))),
    [destPlace, playerX, playerZ],
  );
  const fareCalc = useMemo(
    () => calculateYandexFare(selectedTariff, rideDist, 1.15, promo),
    [selectedTariff, rideDist, promo],
  );

  const incomingOrders = useMemo(
    () => generateYandexDriverOrders(orderSeed, playerX, playerZ, 4),
    [orderSeed, playerX, playerZ],
  );

  const filteredMedia = useMemo(
    () => (mediaFilter === 'all' ? USER_MEDIA_GALLERY : USER_MEDIA_GALLERY.filter((m) => m.category === mediaFilter)),
    [mediaFilter],
  );

  const indexSummary = useMemo(
    () => ({ money: save.money, activeCar: activeCarName, playerName, cityName }),
    [save.money, activeCarName, playerName, cityName],
  );

  // Animate ride search -> driver arrival -> arrive at destination
  useEffect(() => {
    if (rideStatus !== 'searching' && rideStatus !== 'arriving') return;
    const id = window.setInterval(() => {
      setRideProgress((prev) => {
        const next = Math.min(100, prev + 25);
        if (next >= 50 && rideStatus === 'searching') {
          setRideStatus('arriving');
        }
        if (next >= 100) {
          window.clearInterval(id);
          setRideStatus('done');
          onRideToPlace(destPlace);
          setStatusNotice(`Siz ${destPlace.name} ga yetkazildingiz!`);
        }
        return next;
      });
    }, 360);
    return () => window.clearInterval(id);
  }, [rideStatus, destPlace, onRideToPlace]);

  const handleBookRide = () => {
    const ok = onSpendMoney(fareCalc.finalFare, payment, {
      label: `Yandex Go (${activeTariffSpec.name}) → ${destPlace.name}`,
      xp: 20,
    });
    if (!ok) {
      setStatusNotice('Mablag‘ yetarli emas! Boshqa to‘lov turini tanlang yoki zakaz olib pul ishlang.');
      return;
    }
    setStatusNotice(`Haydovchi qidirilmoqda (${activeTariffSpec.carLabel})...`);
    setRideProgress(15);
    setRideStatus('searching');
    setHistory((prev) => [
      { id: `ride_${Date.now()}`, text: `Taksi → ${destPlace.name}`, amount: -fareCalc.finalFare },
      ...prev.slice(0, 9),
    ]);
  };

  const handleOrderEats = (item: (typeof YANDEX_EATS_MENU)[number]) => {
    const ok = onSpendMoney(item.price, payment, {
      label: `Yandex Eats: ${item.name}`,
      health: item.healthRestore,
      hunger: item.hungerRestore,
      energy: item.energyRestore,
      xp: 15,
    });
    if (!ok) {
      setStatusNotice('Ovqat zakazi uchun mablag‘ yetarli emas.');
      return;
    }
    setStatusNotice(`✅ ${item.name} yetkazildi! (+${item.hungerRestore}% to‘qlik, +${item.energyRestore}% energiya)`);
    setHistory((prev) => [{ id: `eats_${Date.now()}`, text: item.name, amount: -item.price }, ...prev.slice(0, 9)]);
  };

  const handleOrderLavka = (item: (typeof YANDEX_LAVKA_ITEMS)[number]) => {
    const ok = onSpendMoney(item.price, payment, {
      label: `Yandex Lavka: ${item.name}`,
      energy: item.energyRestore ?? 0,
      fridgeAdd: item.fridgeAdd ?? 0,
      xp: 12,
    });
    if (!ok) {
      setStatusNotice('Lavka xaridi uchun mablag‘ yetarli emas.');
      return;
    }
    setStatusNotice(`🛒 ${item.name} yetkazildi!`);
    setHistory((prev) => [{ id: `lavka_${Date.now()}`, text: item.name, amount: -item.price }, ...prev.slice(0, 9)]);
  };

  const handleSendDelivery = () => {
    const calc = calculateYandexFare('delivery', rideDist, 1.0, promo);
    const ok = onSpendMoney(calc.finalFare, payment, {
      label: `Yandex Dostavka → ${destPlace.name}`,
      xp: 30,
    });
    if (!ok) {
      setStatusNotice('Dostavka yuborish uchun mablag‘ yetarli emas.');
      return;
    }
    setStatusNotice(`📦 "${parcelText}" kuryer orqali ${destPlace.name} ga yuborildi! (+30 XP)`);
    setHistory((prev) => [
      { id: `del_${Date.now()}`, text: `Posilka → ${destPlace.name}`, amount: -calc.finalFare },
      ...prev.slice(0, 9),
    ]);
  };

  const handleAcceptDriverOrder = (order: YandexIncomingOrder) => {
    setActiveOrder(order);
    onSetGps(order.pickupX, order.pickupZ, `Yandex Pro: ${order.pickupLabel}`);
    setStatusNotice(`Zakaz qabul qilindi! GPS → ${order.pickupLabel}`);
  };

  const handleCompleteDriverOrder = () => {
    if (!activeOrder) return;
    onEarnMoney(activeOrder.fare, activeOrder.xpReward, `Yandex Pro: ${activeOrder.dropoffLabel}`);
    setShiftEarned((v) => v + activeOrder.fare);
    setShiftTrips((v) => v + 1);
    setHistory((prev) => [
      { id: `drv_${Date.now()}`, text: `Zakaz: ${activeOrder.dropoffLabel}`, amount: activeOrder.fare },
      ...prev.slice(0, 9),
    ]);
    setStatusNotice(`🎉 Topshirildi! +${formatSom(activeOrder.fare)} · +${activeOrder.xpReward} XP`);
    setActiveOrder(null);
    setOrderSeed((s) => s + 1);
  };

  const handleDownloadMd = () => {
    downloadTextFile('toshkent-taxi-3d-index.md', buildProjectIndexMarkdown(indexSummary), 'text/markdown;charset=utf-8');
    setStatusNotice('toshkent-taxi-3d-index.md yuklab olindi!');
  };

  const handleDownloadJson = () => {
    downloadTextFile(
      'toshkent-taxi-3d-manifest.json',
      JSON.stringify(buildProjectIndexManifest(indexSummary), null, 2),
      'application/json;charset=utf-8',
    );
    setStatusNotice('toshkent-taxi-3d-manifest.json yuklab olindi!');
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(buildProjectIndexMarkdown(indexSummary));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
      setStatusNotice('Index matni nusxalandi — boshqa AI ga tashlashingiz mumkin!');
    } catch {
      setStatusNotice('Nusxalashda xatolik — .md faylni yuklab oling.');
    }
  };

  return (
    <div
      data-testid="yandex-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-4 backdrop-blur-sm"
    >
      <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-[28px] border-2 border-[#ffcc00]/65 bg-[#121214] text-white shadow-[0_0_70px_rgba(255,204,0,0.22)]">
        {/* Authentic Yandex Go Yellow Header */}
        <div className="flex items-center justify-between bg-[#ffcc00] px-5 py-3.5 text-[#141414]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#141414] text-lg font-black text-[#ffcc00] shadow">
              Y
            </div>
            <div>
              <div className="text-lg font-black leading-none tracking-tight">Yandex Go · Pro</div>
              <div className="mt-0.5 text-[11px] font-bold opacity-80">
                {cityName} · Hamyon: {formatSom(save.money)} · Karta: {formatSom(save.bankBalance ?? 0)}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden rounded-full bg-[#141414] px-3 py-1 text-[11px] font-black text-[#ffcc00] sm:inline-flex items-center gap-1">
              <Sparkles className="h-3 w-3" /> Plus +5% keshbek
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Yopish"
              className="rounded-xl bg-[#141414]/15 p-2 text-[#141414] hover:bg-[#141414]/25 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Main 4-tab Navigation */}
        <div className="grid grid-cols-4 gap-1.5 border-b border-white/10 bg-[#1a1a1e] p-2 text-xs font-black">
          <button
            type="button"
            data-testid="yandex-tab-customer"
            onClick={() => setTab('customer')}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 transition cursor-pointer ${
              tab === 'customer' ? 'bg-[#ffcc00] text-[#141414]' : 'bg-white/5 text-slate-200 hover:bg-white/10'
            }`}
          >
            <Car className="h-4 w-4" />
            <span>Zakaz berish</span>
          </button>
          <button
            type="button"
            data-testid="yandex-tab-driver"
            onClick={() => setTab('driver')}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 transition cursor-pointer ${
              tab === 'driver' ? 'bg-[#ffcc00] text-[#141414]' : 'bg-white/5 text-slate-200 hover:bg-white/10'
            }`}
          >
            <Navigation className="h-4 w-4" />
            <span>Zakaz olish</span>
          </button>
          <button
            type="button"
            data-testid="yandex-tab-media"
            onClick={() => setTab('media')}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 transition cursor-pointer ${
              tab === 'media' ? 'bg-[#ffcc00] text-[#141414]' : 'bg-white/5 text-slate-200 hover:bg-white/10'
            }`}
          >
            <ImageIcon className="h-4 w-4" />
            <span>Media ({USER_MEDIA_GALLERY.length})</span>
          </button>
          <button
            type="button"
            data-testid="yandex-tab-export"
            onClick={() => setTab('export')}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 transition cursor-pointer ${
              tab === 'export' ? 'bg-[#ffcc00] text-[#141414]' : 'bg-white/5 text-slate-200 hover:bg-white/10'
            }`}
          >
            <FileCode2 className="h-4 w-4" />
            <span>AI Index</span>
          </button>
        </div>

        {/* Status banner */}
        {statusNotice && (
          <div className="flex items-center justify-between border-b border-emerald-500/30 bg-emerald-950/60 px-4 py-2 text-xs font-bold text-emerald-200">
            <span>{statusNotice}</span>
            <button type="button" onClick={() => setStatusNotice(null)} className="text-emerald-300 hover:text-white cursor-pointer">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {/* === TAB 1: CUSTOMER (ZAKAZ BERISH) === */}
          {tab === 'customer' && (
            <div className="space-y-4">
              {/* Service Pills */}
              <div className="grid grid-cols-4 gap-2">
                {(
                  [
                    { id: 'taxi', label: 'Taksi', icon: Car },
                    { id: 'eats', label: 'Eats', icon: Utensils },
                    { id: 'lavka', label: 'Lavka', icon: ShoppingBag },
                    { id: 'delivery', label: 'Dostavka', icon: Package },
                  ] as const
                ).map((s) => {
                  const Icon = s.icon;
                  const active = service === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setService(s.id)}
                      className={`flex flex-col items-center gap-1 rounded-2xl border p-2.5 text-xs font-bold transition cursor-pointer ${
                        active
                          ? 'border-[#ffcc00] bg-[#ffcc00]/15 text-[#ffcc00]'
                          : 'border-white/10 bg-[#1c1c21] text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      <span>{s.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Payment + Promo shared row */}
              <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/10 bg-[#1a1a1f] p-3">
                <span className="text-[11px] font-bold text-slate-400">To‘lov:</span>
                {(['cash', 'card', 'plus'] as YandexPaymentMethod[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPayment(m)}
                    className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                      payment === m ? 'bg-[#ffcc00] text-[#141414]' : 'bg-white/5 text-slate-300'
                    }`}
                  >
                    {m === 'cash' ? <Wallet className="h-3 w-3" /> : m === 'card' ? <CreditCard className="h-3 w-3" /> : <Gift className="h-3 w-3" />}
                    {m === 'cash' ? 'Naqd' : m === 'card' ? 'Karta' : 'Plus'}
                  </button>
                ))}
                <input
                  type="text"
                  value={promo}
                  onChange={(e) => setPromo(e.target.value)}
                  placeholder="Promo: TOSHKENT"
                  className="ml-auto w-40 rounded-lg border border-white/15 bg-black/40 px-2.5 py-1 text-xs font-semibold text-white placeholder-slate-500 focus:border-[#ffcc00] focus:outline-none"
                />
              </div>

              {service === 'taxi' && (
                <div className="grid gap-4 lg:grid-cols-5">
                  <div className="space-y-3 lg:col-span-3">
                    <label className="block">
                      <span className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        <MapPin className="h-3.5 w-3.5 text-[#ffcc00]" /> Qayerga boramiz?
                      </span>
                      <select
                        value={destId}
                        onChange={(e) => {
                          setDestId(e.target.value);
                          setRideStatus('idle');
                          setRideProgress(0);
                        }}
                        className="w-full rounded-xl border border-white/15 bg-[#1c1c21] px-3 py-2.5 text-sm font-bold text-white focus:border-[#ffcc00] focus:outline-none"
                      >
                        {YANDEX_PLACES.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.cityLabel} — {p.name}
                          </option>
                        ))}
                      </select>
                    </label>

                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {YANDEX_TARIFFS.map((t) => {
                        const calc = calculateYandexFare(t.id, rideDist, 1.15, promo);
                        const active = selectedTariff === t.id;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setSelectedTariff(t.id)}
                            className={`overflow-hidden rounded-2xl border p-2 text-left transition cursor-pointer ${
                              active
                                ? 'border-[#ffcc00] bg-[#ffcc00]/12 shadow-lg'
                                : 'border-white/10 bg-[#1c1c21] hover:border-white/25'
                            }`}
                          >
                            <img
                              src={t.previewImg}
                              alt={t.name}
                              className="h-14 w-full rounded-xl object-cover"
                            />
                            <div className="mt-1.5 flex items-center justify-between">
                              <span className="text-xs font-black">{t.name}</span>
                              <span className="text-[10px] font-bold text-[#ffcc00]">{t.etaMin} daq</span>
                            </div>
                            <div className="text-[11px] font-extrabold text-emerald-300 tabular-nums">
                              {formatSom(calc.finalFare)}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#1a1a1f] p-4 lg:col-span-2">
                    <div>
                      <img
                        src={activeTariffSpec.previewImg}
                        alt={activeTariffSpec.name}
                        className="h-32 w-full rounded-xl object-cover border border-white/10"
                      />
                      <div className="mt-3 text-base font-black">{activeTariffSpec.name} · {activeTariffSpec.etaMin} daqiqa</div>
                      <div className="text-xs text-slate-400">{activeTariffSpec.carLabel}</div>
                      <div className="mt-3 space-y-1 text-xs">
                        <div className="flex justify-between text-slate-300">
                          <span>Manzil</span>
                          <span className="font-bold text-white">{destPlace.name}</span>
                        </div>
                        <div className="flex justify-between text-slate-300">
                          <span>Masofa</span>
                          <span className="font-mono font-bold">{rideDist} m</span>
                        </div>
                        {fareCalc.appliedPromo && (
                          <div className="flex justify-between text-emerald-300">
                            <span>Promo ({fareCalc.appliedPromo})</span>
                            <span>-{formatSom(fareCalc.discount)}</span>
                          </div>
                        )}
                        <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-black text-[#ffcc00]">
                          <span>Jami</span>
                          <span className="tabular-nums">{formatSom(fareCalc.finalFare)}</span>
                        </div>
                        <div className="text-right text-[10px] text-teal-300">
                          +{formatSom(fareCalc.cashback)} Plus keshbek
                        </div>
                      </div>
                    </div>

                    {rideStatus === 'searching' || rideStatus === 'arriving' ? (
                      <div className="mt-4 space-y-2">
                        <div className="text-xs font-bold text-[#ffcc00]">
                          {rideStatus === 'searching' ? 'Haydovchi qidirilmoqda...' : 'Mashina yetib keldi, olib ketmoqda!'}
                        </div>
                        <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full bg-[#ffcc00] transition-all duration-300"
                            style={{ width: `${rideProgress}%` }}
                          />
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        data-testid="yandex-book-ride-btn"
                        onClick={handleBookRide}
                        className="mt-4 w-full rounded-2xl bg-[#ffcc00] py-3 text-sm font-black text-[#141414] transition hover:bg-[#ffd633] cursor-pointer"
                      >
                        Zakaz berish — {formatSom(fareCalc.finalFare)}
                      </button>
                    )}
                  </div>
                </div>
              )}

              {service === 'eats' && (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {YANDEX_EATS_MENU.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#1c1c21] p-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#ffcc00]/15 text-2xl">
                        {item.emoji}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-sm font-black">{item.name}</span>
                          <span className="rounded bg-[#ffcc00]/20 px-1.5 py-0.5 text-[9px] font-black text-[#ffcc00]">
                            {item.badge}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {item.vendor} · {item.etaMin} daq · +{item.hungerRestore}% to‘qlik
                        </div>
                        <div className="text-xs font-extrabold text-emerald-300 tabular-nums">{formatSom(item.price)}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleOrderEats(item)}
                        className="rounded-xl bg-[#ffcc00] px-3 py-2 text-xs font-black text-[#141414] hover:bg-[#ffd633] cursor-pointer"
                      >
                        Olish
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {service === 'lavka' && (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {YANDEX_LAVKA_ITEMS.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#1c1c21] p-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-500/15 text-2xl">
                        {item.emoji}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-black">{item.name}</div>
                        <div className="text-[11px] text-slate-400">{item.description}</div>
                        <div className="text-xs font-extrabold text-amber-300 tabular-nums">{formatSom(item.price)}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleOrderLavka(item)}
                        className="rounded-xl bg-sky-400 px-3 py-2 text-xs font-black text-slate-950 hover:bg-sky-300 cursor-pointer"
                      >
                        Sotib olish
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {service === 'delivery' && (
                <div className="rounded-2xl border border-white/10 bg-[#1c1c21] p-4 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-black text-orange-300">
                    <Package className="h-5 w-5" /> Yandex Dostavka · Tezkor posilka
                  </div>
                  <input
                    type="text"
                    value={parcelText}
                    onChange={(e) => setParcelText(e.target.value)}
                    placeholder="Posilka tavsifi..."
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white"
                  />
                  <select
                    value={destId}
                    onChange={(e) => setDestId(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white"
                  >
                    {YANDEX_PLACES.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.cityLabel} — {p.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleSendDelivery}
                    className="w-full rounded-xl bg-orange-400 py-2.5 text-sm font-black text-slate-950 hover:bg-orange-300 cursor-pointer"
                  >
                    Kuryer chaqirish ({formatSom(calculateYandexFare('delivery', rideDist, 1.0, promo).finalFare)})
                  </button>
                </div>
              )}
            </div>
          )}

          {/* === TAB 2: DRIVER (ZAKAZ OLISH / YANDEX PRO) === */}
          {tab === 'driver' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#1a1a1f] p-3.5">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    data-testid="yandex-driver-toggle"
                    onClick={() => setDriverOnline((v) => !v)}
                    className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-black transition cursor-pointer ${
                      driverOnline ? 'bg-emerald-500 text-slate-950' : 'bg-slate-700 text-slate-200'
                    }`}
                  >
                    <Power className="h-4 w-4" />
                    {driverOnline ? 'LINIYADA (ONLAYN)' : 'OFLAYN'}
                  </button>
                  <div className="text-xs">
                    <div className="font-black text-[#ffcc00]">Bugungi daromad: {formatSom(shiftEarned)}</div>
                    <div className="text-slate-400 flex items-center gap-1">
                      <Star className="h-3 w-3 text-[#ffcc00]" /> {save.rating.toFixed(1)} · {shiftTrips} ta zakaz
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setOrderSeed((s) => s + 1)}
                  className="flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-bold hover:bg-white/20 cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Yangilash
                </button>
              </div>

              {activeOrder && (
                <div className="rounded-2xl border-2 border-[#ffcc00] bg-[#ffcc00]/10 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase tracking-wider text-[#ffcc00]">
                      Faol zakaz · {activeOrder.passengerName}
                    </span>
                    <span className="text-sm font-black text-emerald-300">{formatSom(activeOrder.fare)}</span>
                  </div>
                  <div className="text-sm font-bold">
                    {activeOrder.pickupLabel} → {activeOrder.dropoffLabel}
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onSetGps(activeOrder.dropoffX, activeOrder.dropoffZ, activeOrder.dropoffLabel)}
                      className="flex items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-black text-slate-950 cursor-pointer"
                    >
                      <Navigation className="h-3.5 w-3.5" /> GPS Manzil
                    </button>
                    <button
                      type="button"
                      data-testid="yandex-complete-order-btn"
                      onClick={handleCompleteDriverOrder}
                      className="flex items-center gap-1.5 rounded-xl bg-emerald-400 px-4 py-2 text-xs font-black text-slate-950 cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Topshirdim (+{formatSom(activeOrder.fare)})
                    </button>
                  </div>
                </div>
              )}

              {driverOnline ? (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {incomingOrders.map((o) => (
                    <div key={o.id} className="rounded-2xl border border-white/10 bg-[#1c1c21] p-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#ffcc00]/20 px-2 py-0.5 text-[10px] font-black uppercase text-[#ffcc00]">
                          <Zap className="h-3 w-3" /> {o.kind} · x{o.surge.toFixed(2)}
                        </span>
                        <span className="text-sm font-black text-emerald-300 tabular-nums">{formatSom(o.fare)}</span>
                      </div>
                      <div className="text-xs font-bold text-white">
                        {o.pickupLabel} → <span className="text-[#ffcc00]">{o.dropoffLabel}</span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {o.passengerName} · {o.distanceMeters} m · {o.note}
                      </div>
                      <button
                        type="button"
                        data-testid="yandex-accept-order-btn"
                        disabled={Boolean(activeOrder)}
                        onClick={() => handleAcceptDriverOrder(o)}
                        className="w-full rounded-xl bg-[#ffcc00] py-2 text-xs font-black text-[#141414] hover:bg-[#ffd633] disabled:opacity-40 cursor-pointer"
                      >
                        Qabul qilish (+{o.xpReward} XP)
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-white/10 bg-[#1c1c21] p-6 text-center text-sm text-slate-400">
                  Zakazlarni olish uchun <span className="font-bold text-white">LINIYADA (ONLAYN)</span> tugmasini bosing.
                </div>
              )}

              {history.length > 0 && (
                <div className="rounded-2xl border border-white/10 bg-[#1a1a1f] p-3">
                  <div className="mb-2 text-[11px] font-black uppercase tracking-wider text-slate-400">Oxirgi amallar</div>
                  <div className="space-y-1 text-xs">
                    {history.slice(0, 5).map((h) => (
                      <div key={h.id} className="flex justify-between">
                        <span className="text-slate-300">{h.text}</span>
                        <span className={`font-mono font-bold ${h.amount >= 0 ? 'text-emerald-300' : 'text-amber-300'}`}>
                          {h.amount >= 0 ? '+' : ''}{formatSom(h.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* === TAB 3: USER ATTACHED MEDIA (GIFS + PHOTOS) === */}
          {tab === 'media' && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'all', label: 'Barchasi' },
                    { id: 'gif', label: 'GIF Animatsiyalar (5)' },
                    { id: 'matiz', label: 'Daewoo Matiz' },
                    { id: 'city', label: 'Toshkent City' },
                    { id: 'cars', label: 'Avtomobillar' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setMediaFilter(f.id)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer ${
                      mediaFilter === f.id ? 'bg-[#ffcc00] text-[#141414]' : 'bg-white/10 text-slate-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {filteredMedia.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setLightboxItem(m)}
                    className="group overflow-hidden rounded-2xl border border-white/10 bg-[#1c1c21] text-left transition hover:border-[#ffcc00] cursor-pointer"
                  >
                    <div className="relative h-36 w-full overflow-hidden bg-black/40">
                      <img src={m.src} alt={m.title} className="h-full w-full object-cover transition group-hover:scale-105" />
                      {m.category === 'gif' && (
                        <span className="absolute right-2 top-2 rounded bg-[#ffcc00] px-1.5 py-0.5 text-[9px] font-black text-[#141414]">
                          GIF
                        </span>
                      )}
                    </div>
                    <div className="p-2.5">
                      <div className="truncate text-xs font-black">{m.title}</div>
                      <div className="truncate text-[10px] text-slate-400">{m.caption}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* === TAB 4: AI PROJECT INDEX EXPORT === */}
          {tab === 'export' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-sky-400/35 bg-sky-950/35 p-4">
                <h3 className="text-base font-black text-white">Boshqa AI uchun loyiha Indexi va fayllari</h3>
                <p className="mt-1 text-xs text-slate-300">
                  Quyidagi tugmalar orqali o‘yinning barcha modullari, shaharlari, mashinalari, media fayllari va tayyor promptni bitta fayl qilib yuklab oling yoki chatdagi <span className="font-bold text-[#ffcc00]">GitHub</span> tugmasi orqali butun kodni to‘liq eksport qiling.
                </p>
                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <button
                    type="button"
                    data-testid="export-index-md-btn"
                    onClick={handleDownloadMd}
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#ffcc00] px-4 py-3 text-xs font-black text-[#141414] hover:bg-[#ffd633] cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                    Index (.md) yuklash
                  </button>
                  <button
                    type="button"
                    data-testid="export-index-json-btn"
                    onClick={handleDownloadJson}
                    className="flex items-center justify-center gap-2 rounded-xl bg-sky-400 px-4 py-3 text-xs font-black text-slate-950 hover:bg-sky-300 cursor-pointer"
                  >
                    <FileJson className="h-4 w-4" />
                    Manifest (.json)
                  </button>
                  <button
                    type="button"
                    data-testid="copy-ai-prompt-btn"
                    onClick={() => void handleCopyPrompt()}
                    className="flex items-center justify-center gap-2 rounded-xl bg-emerald-400 px-4 py-3 text-xs font-black text-slate-950 hover:bg-emerald-300 cursor-pointer"
                  >
                    {copied ? <Check className="h-4 w-4" /> : <ClipboardCopy className="h-4 w-4" />}
                    {copied ? 'Nusxalandi!' : 'AI uchun nusxalash'}
                  </button>
                </div>
              </div>
              <pre className="max-h-72 overflow-auto rounded-2xl border border-white/10 bg-black/50 p-4 text-[11px] leading-relaxed text-slate-200 whitespace-pre-wrap">
                {buildProjectIndexMarkdown(indexSummary)}
              </pre>
            </div>
          )}
        </div>
      </div>

      {/* Fullscreen Lightbox for user media */}
      {lightboxItem && (
        <div
          onClick={() => setLightboxItem(null)}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-6 backdrop-blur-sm"
        >
          <div onClick={(e) => e.stopPropagation()} className="max-w-3xl overflow-hidden rounded-3xl border border-[#ffcc00]/60 bg-[#141418] shadow-2xl">
            <img src={lightboxItem.src} alt={lightboxItem.title} className="max-h-[72vh] w-full object-contain bg-black" />
            <div className="flex items-center justify-between px-5 py-3">
              <div>
                <div className="text-sm font-black text-white">{lightboxItem.title}</div>
                <div className="text-xs text-slate-400">{lightboxItem.caption}</div>
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                className="rounded-xl bg-[#ffcc00] px-4 py-2 text-xs font-black text-[#141414] cursor-pointer"
              >
                Yopish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
