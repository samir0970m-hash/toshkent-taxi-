import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BatteryCharging,
  Bell,
  Car,
  Check,
  Copy,
  CreditCard,
  Home,
  Map as MapIcon,
  MessageCircle,
  Mic,
  MicOff,
  Moon,
  Navigation,
  Phone,
  PhoneOff,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
  User,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
  Wifi,
  X,
} from 'lucide-react';
import {
  SMARTPHONE_POIS,
  type SmartphonePoi,
} from '../game/cityFacilitiesRules';
import type { DirectMessage, FriendInvite, FriendRecord } from '../game/multiplayerRules';
import type { ChatMessage, HudSnapshot, SaveState } from '../game/types';
import { formatSom } from '../game/rules';
import { CAR_MAP, HOUSES } from '../game/data';

type PhoneAppId =
  | 'home'
  | 'map'
  | 'friends'
  | 'call'
  | 'messages'
  | 'profile'
  | 'bank'
  | 'cars'
  | 'houses'
  | 'quests'
  | 'settings';

export interface SmartphoneModalProps {
  hud: HudSnapshot;
  save: SaveState;
  userEmail?: string | null;
  friends: FriendRecord[];
  invites: FriendInvite[];
  chatMessages: ChatMessage[];
  directMessages: DirectMessage[];
  activeCallPeer: { displayId: string; username: string; state: 'calling' | 'ringing' | 'connected' } | null;
  micMuted: boolean;
  onClose: () => void;
  onToggleDayNight: () => void;
  onCycleWeather: () => void;
  onCycleVisualFilter: () => void;
  onToggleMute: () => void;
  onSetGps: (x: number, z: number, label: string) => void;
  onClearGps: () => void;
  onSearchFriend: (displayId: string) => Promise<{ found: boolean; player?: FriendRecord; reason?: string }>;
  onInviteFriend: (toDisplayId: string) => void;
  onRespondInvite: (fromDisplayId: string, accept: boolean) => void;
  onToggleShareLocation: (share: boolean) => void;
  onSendChat: (text: string) => void;
  onSendDm: (toDisplayId: string, text: string) => void;
  onStartVoiceCall: (friend: FriendRecord) => void;
  onAcceptVoiceCall: () => void;
  onEndVoiceCall: () => void;
  onToggleMicMute: () => void;
  onOpenModal: (modal: 'garage' | 'houses' | 'bank' | 'yandex') => void;
  onStartAmbulance: () => void;
}

const APP_TILES: Array<{ id: PhoneAppId; label: string; color: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'map', label: 'GPS Xarita', color: 'from-sky-500 to-blue-600', icon: MapIcon },
  { id: 'friends', label: 'Do‘stlar', color: 'from-emerald-500 to-teal-600', icon: Users },
  { id: 'call', label: 'Qo‘ng‘iroq', color: 'from-green-500 to-emerald-600', icon: Phone },
  { id: 'messages', label: 'Xabarlar', color: 'from-amber-400 to-orange-500', icon: MessageCircle },
  { id: 'profile', label: 'Profil', color: 'from-indigo-500 to-violet-600', icon: User },
  { id: 'bank', label: 'Bank', color: 'from-cyan-500 to-sky-600', icon: CreditCard },
  { id: 'cars', label: 'Avto', color: 'from-yellow-400 to-amber-500', icon: Car },
  { id: 'houses', label: 'Uylar', color: 'from-teal-500 to-emerald-600', icon: Home },
  { id: 'quests', label: 'Vazifalar', color: 'from-rose-500 to-pink-600', icon: Target },
  { id: 'settings', label: 'Sozlama', color: 'from-slate-500 to-slate-700', icon: Settings },
];

export function SmartphoneModal(props: SmartphoneModalProps) {
  const {
    hud,
    save,
    userEmail,
    friends,
    invites,
    chatMessages,
    directMessages,
    activeCallPeer,
    micMuted,
    onClose,
    onToggleDayNight,
    onCycleWeather,
    onCycleVisualFilter,
    onToggleMute,
    onSetGps,
    onClearGps,
    onSearchFriend,
    onInviteFriend,
    onRespondInvite,
    onToggleShareLocation,
    onSendChat,
    onSendDm,
    onStartVoiceCall,
    onAcceptVoiceCall,
    onEndVoiceCall,
    onToggleMicMute,
    onOpenModal,
    onStartAmbulance,
  } = props;

  const [app, setApp] = useState<PhoneAppId>(activeCallPeer ? 'call' : 'home');
  const [searchId, setSearchId] = useState('');
  const [searchStatus, setSearchStatus] = useState<string | null>(null);
  const [searchResult, setSearchResult] = useState<FriendRecord | null>(null);
  const [copiedId, setCopiedId] = useState(false);
  const [msgText, setMsgText] = useState('');
  const [selectedDmFriend, setSelectedDmFriend] = useState<FriendRecord | null>(null);
  const mapCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (activeCallPeer) setApp('call');
  }, [activeCallPeer]);

  // Draw live GPS mini-map canvas
  useEffect(() => {
    if (app !== 'map') return;
    const canvas = mapCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = hud.timeOfDay === 'night' ? '#071222' : '#0f2338';
    ctx.fillRect(0, 0, w, h);

    // Coordinate projection centered on Toshkent (±560m) with dynamic clamp for outer cities
    const toScreen = (wx: number, wz: number) => {
      const clampedX = Math.max(-560, Math.min(560, wx));
      const clampedZ = Math.max(-560, Math.min(560, wz));
      return {
        sx: w / 2 + (clampedX / 580) * (w / 2 - 14),
        sy: h / 2 + (clampedZ / 580) * (h / 2 - 14),
      };
    };

    // Toshkent road grid
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 2;
    for (const r of [-520, -390, -260, -130, 0, 130, 260, 390, 520]) {
      const a = toScreen(r, -560);
      const b = toScreen(r, 560);
      ctx.beginPath();
      ctx.moveTo(a.sx, a.sy);
      ctx.lineTo(b.sx, b.sy);
      ctx.stroke();

      const c = toScreen(-560, r);
      const d = toScreen(560, r);
      ctx.beginPath();
      ctx.moveTo(c.sx, c.sy);
      ctx.lineTo(d.sx, d.sy);
      ctx.stroke();
    }

    // Active GPS route line
    const pPt = toScreen(hud.playerX, hud.playerZ);
    if (hud.customGps) {
      const tPt = toScreen(hud.customGps.x, hud.customGps.z);
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(pPt.sx, pPt.sy);
      ctx.lineTo(tPt.sx, pPt.sy);
      ctx.lineTo(tPt.sx, tPt.sy);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // POIs
    for (const poi of SMARTPHONE_POIS) {
      if (Math.abs(poi.x) > 650 || Math.abs(poi.z) > 650) continue;
      const pt = toScreen(poi.x, poi.z);
      ctx.fillStyle = poi.color;
      ctx.beginPath();
      ctx.arc(pt.sx, pt.sy, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Friends with location sharing
    for (const fr of friends) {
      if (!fr.online || !fr.shareLocation || fr.x === undefined || fr.z === undefined) continue;
      const fp = toScreen(fr.x, fr.z);
      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.arc(fp.sx, fp.sy, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ecfdf5';
      ctx.font = 'bold 9px system-ui, sans-serif';
      ctx.fillText(fr.username.slice(0, 8), fp.sx + 7, fp.sy + 3);
    }

    // Player marker
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(pPt.sx, pPt.sy, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.stroke();
  }, [app, hud.playerX, hud.playerZ, hud.customGps, hud.timeOfDay, friends]);

  const handleCopyId = () => {
    try {
      void navigator.clipboard?.writeText(hud.playerDisplayId);
    } catch {
      // ignore clipboard errors
    }
    setCopiedId(true);
    window.setTimeout(() => setCopiedId(false), 1600);
  };

  const handleFriendSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchId.trim()) return;
    setSearchStatus('Qidirilmoqda...');
    setSearchResult(null);
    const res = await onSearchFriend(searchId.trim());
    if (res.found && res.player) {
      setSearchResult(res.player);
      setSearchStatus(null);
    } else {
      setSearchStatus(res.reason ?? 'Topilmadi');
    }
  };

  const handleRoutePoi = (poi: SmartphonePoi) => {
    onSetGps(poi.x, poi.z, poi.label);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = msgText.trim();
    if (!clean) return;
    if (selectedDmFriend) onSendDm(selectedDmFriend.displayId, clean);
    else onSendChat(clean);
    setMsgText('');
  };

  const nowStr = new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' });
  const activeCar = CAR_MAP[save.activeCar];
  const isNight = hud.timeOfDay === 'night';

  return (
    <div
      data-testid="smartphone-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      style={{ backgroundColor: 'rgba(2, 6, 23, 0.72)' }}
    >
      <div className="relative w-full max-w-[356px] h-[640px] max-h-[92vh] rounded-[42px] border-[6px] border-slate-700 bg-[#0b1320] shadow-[0_24px_80px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden">
        {/* Status bar + dynamic island */}
        <div className="px-5 pt-2.5 pb-1.5 flex items-center justify-between text-[11px] font-bold text-slate-200 bg-[#0b1320]">
          <span>{nowStr}</span>
          <div className="w-20 h-4 rounded-full bg-black border border-slate-800" />
          <div className="flex items-center gap-1.5">
            <Wifi className="w-3 h-3 text-emerald-400" />
            <BatteryCharging className="w-3.5 h-3.5 text-emerald-400" />
          </div>
        </div>

        {/* App header */}
        <div className="px-4 py-2 flex items-center justify-between border-b border-white/10 bg-[#0f1a2e]">
          <div className="flex items-center gap-2">
            {app !== 'home' ? (
              <button
                type="button"
                onClick={() => setApp('home')}
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
                aria-label="Orqaga"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            ) : (
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
            )}
            <span className="text-sm font-extrabold text-white tracking-tight">
              {app === 'home' ? 'Toshkent OS' : APP_TILES.find((t) => t.id === app)?.label}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              data-testid="phone-day-night-btn"
              onClick={onToggleDayNight}
              className="h-7 px-2 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold text-amber-200 flex items-center gap-1 cursor-pointer"
            >
              {isNight ? <Moon className="w-3.5 h-3.5 text-sky-300" /> : <Sun className="w-3.5 h-3.5 text-amber-300" />}
              <span>{isNight ? 'Tun' : 'Kun'}</span>
            </button>
            <button
              type="button"
              data-testid="phone-close-btn"
              onClick={onClose}
              className="w-7 h-7 rounded-full bg-white/10 hover:bg-rose-500/40 flex items-center justify-center text-slate-200 cursor-pointer"
              aria-label="Telefonni yopish"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-3.5 text-slate-100 space-y-3">
          {app === 'home' && (
            <>
              <div className="rounded-2xl border border-sky-400/25 bg-[#11223a] p-3 flex items-center justify-between">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-sky-300 font-bold">Mening ID raqamim</div>
                  <div className="text-base font-black text-white font-mono">{hud.playerDisplayId}</div>
                  <div className="text-[11px] text-slate-300">
                    {hud.onlineCount}/50 o‘yinchi onlayn · {hud.cityName}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyId}
                  className="px-2.5 py-1.5 rounded-xl bg-sky-500/20 border border-sky-400/40 text-sky-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  {copiedId ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedId ? 'Nusxa!' : 'ID'}</span>
                </button>
              </div>

              {invites.length > 0 && (
                <button
                  type="button"
                  onClick={() => setApp('friends')}
                  className="w-full rounded-xl border border-emerald-400/50 bg-emerald-950/60 px-3 py-2 text-xs font-bold text-emerald-200 flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <Bell className="w-3.5 h-3.5" />
                    {invites.length} ta yangi do‘stlik taklifi
                  </span>
                  <span>Ochish →</span>
                </button>
              )}

              <div className="grid grid-cols-3 gap-2.5">
                {APP_TILES.map((tile) => {
                  const Icon = tile.icon;
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      data-testid={`phone-app-${tile.id}`}
                      onClick={() => setApp(tile.id)}
                      className="flex flex-col items-center gap-1.5 p-2 rounded-2xl hover:bg-white/5 transition-colors cursor-pointer"
                    >
                      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${tile.color} flex items-center justify-center shadow-lg`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <span className="text-[11px] font-semibold text-slate-200 leading-tight text-center">{tile.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  onOpenModal('yandex');
                }}
                className="w-full py-2.5 rounded-2xl bg-[#ffcc00] text-[#141414] font-black text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="w-5 h-5 rounded bg-[#141414] text-[#ffcc00] flex items-center justify-center text-[11px]">Y</span>
                Yandex Go · Buyurtmalar
              </button>
            </>
          )}

          {app === 'map' && (
            <div className="space-y-2.5">
              <canvas
                ref={mapCanvasRef}
                width={312}
                height={220}
                className="w-full rounded-2xl border border-sky-400/30"
              />
              {hud.customGps && (
                <div className="rounded-xl bg-cyan-950/70 border border-cyan-400/40 px-3 py-2 flex items-center justify-between text-xs">
                  <div className="truncate pr-2">
                    <span className="text-cyan-300 font-bold">GPS: </span>
                    <span className="text-white">{hud.customGps.label}</span>
                  </div>
                  <button
                    type="button"
                    onClick={onClearGps}
                    className="text-cyan-200 hover:text-white font-bold cursor-pointer shrink-0"
                  >
                    Tozalash
                  </button>
                </div>
              )}
              <div className="space-y-1.5 max-h-[250px] overflow-y-auto pr-1">
                {SMARTPHONE_POIS.map((poi) => (
                  <button
                    key={poi.id}
                    type="button"
                    onClick={() => handleRoutePoi(poi)}
                    className="w-full px-3 py-2 rounded-xl border border-white/10 bg-[#122036] hover:border-sky-400/60 flex items-center justify-between text-xs cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <span>{poi.emoji}</span>
                      <span className="font-semibold text-white">{poi.label}</span>
                    </span>
                    <Navigation className="w-3.5 h-3.5 text-sky-300" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {app === 'friends' && (
            <div className="space-y-3">
              <form onSubmit={handleFriendSearch} className="flex gap-1.5">
                <input
                  value={searchId}
                  onChange={(e) => setSearchId(e.target.value)}
                  placeholder="UZ-123456 bo‘yicha qidirish"
                  className="flex-1 rounded-xl bg-[#122036] border border-white/15 px-3 py-2 text-xs text-white placeholder:text-slate-400 outline-none focus:border-emerald-400"
                />
                <button
                  type="submit"
                  className="px-3 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs flex items-center cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                </button>
              </form>
              {searchStatus && <div className="text-[11px] text-amber-300">{searchStatus}</div>}
              {searchResult && (
                <div className="rounded-xl border border-emerald-400/40 bg-emerald-950/40 p-2.5 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-white">{searchResult.username}</div>
                    <div className="text-[10px] text-emerald-300 font-mono">{searchResult.displayId}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onInviteFriend(searchResult.displayId);
                      setSearchStatus(`Taklif yuborildi: ${searchResult.displayId}`);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    Taklif
                  </button>
                </div>
              )}

              {invites.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10px] uppercase font-bold text-amber-300">Kiruvchi takliflar</div>
                  {invites.map((inv) => (
                    <div key={inv.id} className="rounded-xl bg-[#122036] border border-amber-400/30 p-2.5 flex items-center justify-between text-xs">
                      <div>
                        <div className="font-bold text-white">{inv.fromUsername}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{inv.fromDisplayId}</div>
                      </div>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => onRespondInvite(inv.fromDisplayId, true)}
                          className="px-2 py-1 rounded bg-emerald-500 text-slate-950 font-bold cursor-pointer"
                        >
                          OK
                        </button>
                        <button
                          type="button"
                          onClick={() => onRespondInvite(inv.fromDisplayId, false)}
                          className="px-2 py-1 rounded bg-rose-500/30 text-rose-200 font-bold cursor-pointer"
                        >
                          Yo‘q
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-1.5">
                <div className="text-[10px] uppercase font-bold text-slate-400">
                  Do‘stlar ro‘yxati ({friends.length})
                </div>
                {friends.length === 0 ? (
                  <div className="rounded-xl border border-white/10 bg-[#122036] p-3 text-xs text-slate-400 text-center">
                    Hozircha do‘stlar yo‘q. Yuqorida do‘stingizning <span className="font-mono text-white">UZ-xxxxxx</span> ID raqamini qidiring.
                  </div>
                ) : (
                  friends.map((fr) => (
                    <div key={fr.displayId} className="rounded-xl border border-white/10 bg-[#122036] p-2.5 flex items-center justify-between text-xs">
                      <div>
                        <div className="font-bold text-white flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${fr.online ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                          {fr.username}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">{fr.displayId}</div>
                      </div>
                      <div className="flex items-center gap-1">
                        {fr.online && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedDmFriend(fr);
                                setApp('messages');
                              }}
                              className="p-1.5 rounded-lg bg-amber-500/20 text-amber-300 cursor-pointer"
                              title="Xabar"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onStartVoiceCall(fr)}
                              className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 cursor-pointer"
                              title="Ovozli qo‘ng‘iroq"
                            >
                              <Phone className="w-3.5 h-3.5" />
                            </button>
                            {fr.shareLocation && fr.x !== undefined && fr.z !== undefined && (
                              <button
                                type="button"
                                onClick={() => {
                                  onSetGps(fr.x!, fr.z!, `Do‘st: ${fr.username}`);
                                  setApp('map');
                                }}
                                className="p-1.5 rounded-lg bg-sky-500/20 text-sky-300 cursor-pointer"
                                title="GPS marshrut"
                              >
                                <Navigation className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {app === 'call' && (
            <div className="h-full flex flex-col items-center justify-center text-center gap-4 py-8">
              {activeCallPeer ? (
                <>
                  <div className="w-20 h-20 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center">
                    <Phone className="w-9 h-9 text-emerald-300" />
                  </div>
                  <div>
                    <div className="text-lg font-black text-white">{activeCallPeer.username}</div>
                    <div className="text-xs font-mono text-slate-400">{activeCallPeer.displayId}</div>
                    <div className="text-xs text-emerald-300 font-bold mt-1">
                      {activeCallPeer.state === 'calling'
                        ? 'Qo‘ng‘iroq qilinmoqda...'
                        : activeCallPeer.state === 'ringing'
                          ? 'Kiruvchi ovozli qo‘ng‘iroq'
                          : 'WebRTC Ovozli aloqa faol'}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 mt-2">
                    {activeCallPeer.state === 'ringing' && (
                      <button
                        type="button"
                        onClick={onAcceptVoiceCall}
                        className="w-14 h-14 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center cursor-pointer"
                      >
                        <Phone className="w-6 h-6" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={onToggleMicMute}
                      className={`w-12 h-12 rounded-full flex items-center justify-center cursor-pointer ${micMuted ? 'bg-amber-500/30 text-amber-200' : 'bg-white/15 text-white'}`}
                    >
                      {micMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                    </button>
                    <button
                      type="button"
                      onClick={onEndVoiceCall}
                      className="w-14 h-14 rounded-full bg-rose-600 text-white flex items-center justify-center cursor-pointer"
                    >
                      <PhoneOff className="w-6 h-6" />
                    </button>
                  </div>
                </>
              ) : (
                <div className="space-y-2 text-xs text-slate-300">
                  <Phone className="w-10 h-10 text-emerald-400 mx-auto" />
                  <div className="font-bold text-white text-sm">Ovozli Chat (WebRTC)</div>
                  <p className="text-slate-400">
                    Do‘stlar bo‘limidan onlayn do‘stingizni tanlab jonli ovozli qo‘ng‘iroq qiling.
                  </p>
                  <button
                    type="button"
                    onClick={() => setApp('friends')}
                    className="mt-2 px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold cursor-pointer"
                  >
                    Do‘stlarni ochish
                  </button>
                </div>
              )}
            </div>
          )}

          {app === 'messages' && (
            <div className="flex flex-col h-[460px] gap-2">
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setSelectedDmFriend(null)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 cursor-pointer ${
                    !selectedDmFriend ? 'bg-amber-400 text-slate-950' : 'bg-[#122036] text-slate-300'
                  }`}
                >
                  Umumiy chat
                </button>
                {friends.map((fr) => (
                  <button
                    key={fr.displayId}
                    type="button"
                    onClick={() => setSelectedDmFriend(fr)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 cursor-pointer ${
                      selectedDmFriend?.displayId === fr.displayId ? 'bg-emerald-400 text-slate-950' : 'bg-[#122036] text-slate-300'
                    }`}
                  >
                    {fr.username}
                  </button>
                ))}
              </div>
              <div className="flex-1 overflow-y-auto space-y-1.5 rounded-xl bg-[#0e192a] border border-white/10 p-2.5">
                {selectedDmFriend
                  ? directMessages
                      .filter(
                        (m) =>
                          (m.fromDisplayId === selectedDmFriend.displayId || m.toDisplayId === selectedDmFriend.displayId),
                      )
                      .map((m) => (
                        <div key={m.id} className="text-xs">
                          <span className="font-bold text-emerald-300">{m.fromUsername}: </span>
                          <span className="text-slate-100">{m.text}</span>
                        </div>
                      ))
                  : chatMessages.slice(-24).map((m) => (
                      <div key={m.id} className="text-xs">
                        <span className="font-bold text-amber-300">{m.sender}: </span>
                        <span className="text-slate-100">{m.text}</span>
                      </div>
                    ))}
              </div>
              <form onSubmit={handleSendMessage} className="flex gap-1.5">
                <input
                  value={msgText}
                  onChange={(e) => setMsgText(e.target.value)}
                  placeholder="Xabar yozing..."
                  className="flex-1 rounded-xl bg-[#122036] border border-white/15 px-3 py-2 text-xs text-white outline-none focus:border-amber-400"
                />
                <button type="submit" className="px-3 rounded-xl bg-amber-400 text-slate-950 cursor-pointer">
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          )}

          {app === 'profile' && (
            <div className="space-y-3 text-xs">
              <div className="rounded-2xl bg-[#122036] border border-white/10 p-3.5 space-y-1.5">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span className="font-bold text-white text-sm">{save.avatarCustom?.hairStyle ? 'O‘yinchi Profili' : 'Haydovchi'}</span>
                </div>
                <div className="font-mono text-sky-300 font-black text-base">{hud.playerDisplayId}</div>
                <div className="text-slate-300">{userEmail ? `Google: ${userEmail}` : 'Mehmon / Mahalliy profil'}</div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-[#122036] p-3 border border-white/10">
                  <div className="text-[10px] text-slate-400">XP daraja</div>
                  <div className="text-base font-black text-amber-300">{hud.xp} XP</div>
                </div>
                <div className="rounded-xl bg-[#122036] p-3 border border-white/10">
                  <div className="text-[10px] text-slate-400">Safarlar</div>
                  <div className="text-base font-black text-emerald-300">{hud.completedTrips}</div>
                </div>
                <div className="rounded-xl bg-[#122036] p-3 border border-white/10">
                  <div className="text-[10px] text-slate-400">Reyting</div>
                  <div className="text-base font-black text-sky-300">★ {hud.rating.toFixed(1)}</div>
                </div>
                <div className="rounded-xl bg-[#122036] p-3 border border-white/10">
                  <div className="text-[10px] text-slate-400">Futbol hisobi</div>
                  <div className="text-base font-black text-white">
                    {hud.footballScoreBlue} : {hud.footballScoreRed}
                  </div>
                </div>
              </div>
            </div>
          )}

          {app === 'bank' && (
            <div className="space-y-3 text-xs">
              <div className="rounded-2xl bg-gradient-to-br from-sky-600 to-indigo-700 p-4 text-white shadow-lg">
                <div className="text-[10px] uppercase opacity-80">Uzcard · Asosiy karta</div>
                <div className="text-lg font-black mt-1">{formatSom(save.bankBalance)}</div>
                <div className="font-mono text-xs opacity-90 mt-3">{hud.cardNumber || '8600 **** **** ****'}</div>
              </div>
              <div className="rounded-xl bg-[#122036] border border-white/10 p-3 flex justify-between">
                <span className="text-slate-300">Naqd pul</span>
                <span className="font-bold text-amber-300">{formatSom(save.money)}</span>
              </div>
              <div className="rounded-xl bg-[#122036] border border-white/10 p-3 flex justify-between">
                <span className="text-slate-300">Kredit / Qarz</span>
                <span className="font-bold text-rose-300">{formatSom(save.loanDebt)}</span>
              </div>
              <button
                type="button"
                onClick={() => onOpenModal('bank')}
                className="w-full py-2.5 rounded-xl bg-sky-500 text-slate-950 font-black cursor-pointer"
              >
                To‘liq Bank ilovasini ochish
              </button>
            </div>
          )}

          {app === 'cars' && (
            <div className="space-y-2.5 text-xs">
              <div className="rounded-2xl bg-[#122036] border border-amber-400/30 p-3 space-y-2">
                <div className="font-black text-white text-sm">{activeCar?.name ?? hud.activeCarName}</div>
                <div className="flex justify-between text-slate-300">
                  <span>Yonilg‘i: <b className="text-emerald-300">{Math.round(hud.fuel)}%</b></span>
                  <span>Tozalik: <b className="text-sky-300">{Math.round(100 - hud.carDirt)}%</b></span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onSetGps(65, 65, 'AquaLux Avtomobil Yuvish');
                    setApp('map');
                  }}
                  className="py-2 rounded-xl bg-sky-500/20 border border-sky-400/50 text-sky-200 font-bold cursor-pointer"
                >
                  🧼 Avtoyuvish GPS
                </button>
                <button
                  type="button"
                  onClick={() => onOpenModal('garage')}
                  className="py-2 rounded-xl bg-amber-400 text-slate-950 font-bold cursor-pointer"
                >
                  Garaj & Tyuning
                </button>
              </div>
              <div className="space-y-1">
                {save.ownedCars.map((cid) => (
                  <div key={cid} className="rounded-xl bg-[#122036] border border-white/10 px-3 py-2 flex justify-between">
                    <span className="font-semibold text-white">{CAR_MAP[cid]?.name ?? cid}</span>
                    <span className="text-emerald-300">{cid === save.activeCar ? 'Faol' : 'Garajda'}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {app === 'houses' && (
            <div className="space-y-2.5 text-xs">
              {save.ownedHouses.length === 0 ? (
                <div className="rounded-xl bg-[#122036] p-3 text-slate-400 text-center">Hali uy sotib olinmagan.</div>
              ) : (
                save.ownedHouses.map((hid) => (
                  <div key={hid} className="rounded-xl bg-[#122036] border border-white/10 p-3 flex justify-between items-center">
                    <span className="font-bold text-white">{HOUSES.find((h) => h.id === hid)?.name ?? hid}</span>
                    <span className="text-emerald-300">Mulk</span>
                  </div>
                ))
              )}
              <button
                type="button"
                onClick={() => onOpenModal('houses')}
                className="w-full py-2.5 rounded-xl bg-teal-400 text-slate-950 font-black cursor-pointer"
              >
                Ko‘chmas mulk katalogi
              </button>
            </div>
          )}

          {app === 'quests' && (
            <div className="space-y-2 text-xs">
              {[
                { label: 'AquaLux Avtoyuvishga boring', done: hud.carDirt < 5, x: 65, z: 65 },
                { label: 'Futbol stadionida gol uring', done: hud.footballScoreBlue + hud.footballScoreRed > 0, x: -65, z: 86 },
                { label: 'Toshkent Aeroportiga boring', done: false, x: 325, z: 455 },
                { label: 'Kasalxona (103) bemorni olib boring', done: hud.ambulanceActive, x: -65, z: 195 },
              ].map((q) => (
                <button
                  key={q.label}
                  type="button"
                  onClick={() => {
                    if (q.label.includes('103')) onStartAmbulance();
                    onSetGps(q.x, q.z, q.label);
                    setApp('map');
                  }}
                  className="w-full rounded-xl bg-[#122036] border border-white/10 hover:border-amber-400/50 p-3 flex items-center justify-between text-left cursor-pointer"
                >
                  <span className={q.done ? 'text-emerald-300 font-semibold' : 'text-white font-semibold'}>{q.label}</span>
                  <span>{q.done ? '✅' : '→'}</span>
                </button>
              ))}
            </div>
          )}

          {app === 'settings' && (
            <div className="space-y-2 text-xs">
              <button
                type="button"
                onClick={onToggleDayNight}
                className="w-full rounded-xl bg-[#122036] border border-white/10 p-3 flex items-center justify-between cursor-pointer"
              >
                <span className="flex items-center gap-2 font-bold text-white">
                  {isNight ? <Moon className="w-4 h-4 text-sky-300" /> : <Sun className="w-4 h-4 text-amber-300" />}
                  Tun / Kun rejimi
                </span>
                <span className="text-amber-300 font-bold">{isNight ? 'Tun' : 'Kunduz'}</span>
              </button>
              <button
                type="button"
                onClick={onCycleWeather}
                className="w-full rounded-xl bg-[#122036] border border-white/10 p-3 flex items-center justify-between cursor-pointer"
              >
                <span className="font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-sky-300" />
                  Ob-havo
                </span>
                <span className="text-sky-300 font-bold">{hud.weather}</span>
              </button>
              <button
                type="button"
                onClick={onCycleVisualFilter}
                className="w-full rounded-xl bg-[#122036] border border-white/10 p-3 flex items-center justify-between cursor-pointer"
              >
                <span className="font-bold text-white">Vizual filtr</span>
                <span className="text-amber-200 font-bold">{hud.visualFilter}</span>
              </button>
              <button
                type="button"
                onClick={onToggleMute}
                className="w-full rounded-xl bg-[#122036] border border-white/10 p-3 flex items-center justify-between cursor-pointer"
              >
                <span className="font-bold text-white flex items-center gap-2">
                  {hud.muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
                  Ovoz effektlari
                </span>
                <span className={hud.muted ? 'text-rose-300 font-bold' : 'text-emerald-300 font-bold'}>
                  {hud.muted ? 'O‘chiq' : 'Yoqiq'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onToggleShareLocation(!hud.shareLocationWithFriends)}
                className="w-full rounded-xl bg-[#122036] border border-white/10 p-3 flex items-center justify-between cursor-pointer"
              >
                <span className="font-bold text-white">Do‘stlarga GPS ulashish</span>
                <span className={hud.shareLocationWithFriends ? 'text-emerald-300 font-bold' : 'text-slate-400 font-bold'}>
                  {hud.shareLocationWithFriends ? 'Yoqiq' : 'O‘chiq'}
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Home indicator bar */}
        <div className="py-2.5 flex justify-center bg-[#0b1320] border-t border-white/5">
          <button
            type="button"
            onClick={() => setApp('home')}
            aria-label="Bosh ekran"
            className="w-28 h-1.5 rounded-full bg-slate-500/80 hover:bg-slate-300 cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}
