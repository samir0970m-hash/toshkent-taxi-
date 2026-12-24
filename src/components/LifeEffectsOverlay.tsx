import { useEffect, useState } from 'react';
import { Award, BookOpen, Bus, Heart, Moon, ShieldAlert, Sparkles, Sun } from 'lucide-react';
import type { FloatingTextEvent } from '../game/types';

interface LifeEffectsOverlayProps {
  floatingTexts: FloatingTextEvent[];
  confettiId: number;
  bankAlert: boolean;
  heartBurstId?: number;
  weddingBurstId?: number;
  bookGlowId?: number;
  diplomaBurstId?: number;
  isSleeping?: boolean;
  sleepProgress?: number;
  busRideActive?: boolean;
  busRideLabel?: string;
  busRideProgress?: number;
}

interface ConfettiPiece {
  id: number;
  left: string;
  color: string;
  dx: string;
  rot: string;
  delay: string;
  size: number;
  star: boolean;
}

const CONFETTI_COLORS = ['#facc15', '#10b981', '#38bdf8', '#f43f5e', '#a855f7', '#fb923c'];
const PETAL_COLORS = ['#fb7185', '#f472b6', '#fda4af', '#fef08a', '#ffffff'];

export function LifeEffectsOverlay({
  floatingTexts,
  confettiId,
  bankAlert,
  heartBurstId = 0,
  weddingBurstId = 0,
  bookGlowId = 0,
  diplomaBurstId = 0,
  isSleeping = false,
  sleepProgress = 0,
  busRideActive = false,
  busRideLabel = '',
  busRideProgress = 0,
}: LifeEffectsOverlayProps) {
  const [confettiPieces, setConfettiPieces] = useState<ConfettiPiece[]>([]);
  const [hearts, setHearts] = useState<Array<{ id: number; left: string; delay: string; size: number }>>([]);
  const [petals, setPetals] = useState<Array<{ id: number; left: string; color: string; dx: string; rot: string; delay: string }>>([]);
  const [showWeddingBanner, setShowWeddingBanner] = useState(false);
  const [showBookGlow, setShowBookGlow] = useState(false);
  const [showDiploma, setShowDiploma] = useState(false);

  useEffect(() => {
    if (!confettiId) return;
    const pieces: ConfettiPiece[] = Array.from({ length: 28 }, (_, i) => {
      const dx = (Math.random() - 0.5) * 260;
      const rot = (Math.random() > 0.5 ? 1 : -1) * (320 + Math.random() * 480);
      return {
        id: confettiId * 100 + i,
        left: `${6 + Math.random() * 88}%`,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        dx: `${Math.round(dx)}px`,
        rot: `${Math.round(rot)}deg`,
        delay: `${(Math.random() * 0.35).toFixed(2)}s`,
        size: 7 + Math.floor(Math.random() * 7),
        star: i % 4 === 0,
      };
    });
    setConfettiPieces(pieces);
    const timer = window.setTimeout(() => setConfettiPieces([]), 2600);
    return () => window.clearTimeout(timer);
  }, [confettiId]);

  useEffect(() => {
    if (!heartBurstId) return;
    setHearts(
      Array.from({ length: 12 }, (_, i) => ({
        id: heartBurstId * 100 + i,
        left: `${28 + Math.random() * 44}%`,
        delay: `${(i * 0.08).toFixed(2)}s`,
        size: 16 + Math.floor(Math.random() * 14),
      })),
    );
    const t = window.setTimeout(() => setHearts([]), 2100);
    return () => window.clearTimeout(t);
  }, [heartBurstId]);

  useEffect(() => {
    if (!weddingBurstId) return;
    setPetals(
      Array.from({ length: 36 }, (_, i) => ({
        id: weddingBurstId * 100 + i,
        left: `${4 + Math.random() * 92}%`,
        color: PETAL_COLORS[i % PETAL_COLORS.length],
        dx: `${Math.round((Math.random() - 0.5) * 240)}px`,
        rot: `${Math.round((Math.random() > 0.5 ? 1 : -1) * (240 + Math.random() * 420))}deg`,
        delay: `${(Math.random() * 0.6).toFixed(2)}s`,
      })),
    );
    setShowWeddingBanner(true);
    const t = window.setTimeout(() => {
      setPetals([]);
      setShowWeddingBanner(false);
    }, 3400);
    return () => window.clearTimeout(t);
  }, [weddingBurstId]);

  useEffect(() => {
    if (!bookGlowId) return;
    setShowBookGlow(true);
    const t = window.setTimeout(() => setShowBookGlow(false), 1800);
    return () => window.clearTimeout(t);
  }, [bookGlowId]);

  useEffect(() => {
    if (!diplomaBurstId) return;
    setShowDiploma(true);
    const t = window.setTimeout(() => setShowDiploma(false), 3200);
    return () => window.clearTimeout(t);
  }, [diplomaBurstId]);

  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true">
      {/* Bank red flashing security warning overlay */}
      {bankAlert && (
        <div
          className="anim-bank-alert fixed inset-0 flex items-start justify-center pt-20"
          data-testid="bank-alert-overlay"
        >
          <div className="flex items-center gap-2 rounded-xl border border-rose-400 bg-rose-950/95 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-rose-100 shadow-2xl animate-pulse">
            <ShieldAlert className="h-4 w-4 text-rose-400" />
            <span>Ogohlantirish! Xavfsizlik buzildi — qo‘riqchilar yaqinlashmoqda!</span>
          </div>
        </div>
      )}

      {/* Golden Book Knowledge Glow */}
      {showBookGlow && (
        <div className="fixed inset-0 flex items-center justify-center bg-amber-300/10 transition-opacity duration-500">
          <div className="flex items-center gap-2.5 rounded-2xl border border-amber-300/70 bg-slate-950/90 px-5 py-3 text-amber-200 shadow-2xl">
            <BookOpen className="h-6 w-6 text-amber-300" />
            <div>
              <div className="text-sm font-extrabold">Bilim va XP oshdi!</div>
              <div className="text-[11px] text-amber-100/80">Yangi sahifalar muvaffaqiyatli o‘qildi</div>
            </div>
            <Sparkles className="h-5 w-5 text-amber-300" />
          </div>
        </div>
      )}

      {/* Diploma Certificate Animated Reveal */}
      {showDiploma && (
        <div className="fixed inset-x-0 top-20 flex justify-center px-4">
          <div className="rounded-2xl border-2 border-amber-300 bg-gradient-to-b from-amber-50 to-amber-100 px-6 py-4 text-center text-slate-900 shadow-2xl">
            <Award className="mx-auto h-9 w-9 text-amber-600" />
            <div className="mt-1 text-[11px] font-bold uppercase tracking-widest text-amber-700">
              Rasmiy Sertifikat
            </div>
            <div className="text-lg font-extrabold">Toshkent Universiteti Diplomi</div>
            <div className="text-xs text-slate-600">Barcha kasblar ochildi! Tabriklaymiz!</div>
          </div>
        </div>
      )}

      {/* Wedding Banner */}
      {showWeddingBanner && (
        <div className="fixed inset-x-0 top-20 flex justify-center px-4">
          <div className="rounded-2xl border-2 border-pink-300 bg-gradient-to-r from-rose-950/95 via-pink-900/95 to-rose-950/95 px-6 py-3.5 text-center text-white shadow-2xl">
            <div className="flex items-center justify-center gap-2 text-lg font-extrabold text-pink-200">
              <Heart className="h-5 w-5 fill-pink-400 text-pink-400" />
              Nikoh muborak bo‘lsin!
              <Heart className="h-5 w-5 fill-pink-400 text-pink-400" />
            </div>
            <div className="mt-0.5 text-xs text-pink-100/85">Baxtli oila hayoti boshlandi — barchamiz qarsak chalamiz!</div>
          </div>
        </div>
      )}

      {/* Floating Hearts */}
      {hearts.map((h) => (
        <div
          key={h.id}
          className="anim-float-text fixed bottom-1/3"
          style={{ left: h.left, animationDelay: h.delay }}
        >
          <Heart
            className="fill-rose-500 text-rose-400 drop-shadow-lg"
            style={{ width: h.size, height: h.size }}
          />
        </div>
      ))}

      {/* Wedding Flower Petal Shower */}
      {petals.map((p) => (
        <div
          key={p.id}
          className="anim-confetti fixed top-0"
          style={
            {
              left: p.left,
              animationDelay: p.delay,
              '--cf-dx': p.dx,
              '--cf-rot': p.rot,
            } as React.CSSProperties
          }
        >
          <span
            className="block h-3 w-4 rounded-full opacity-90"
            style={{ backgroundColor: p.color }}
          />
        </div>
      ))}

      {/* Floating +HP / +Money / Score texts */}
      {floatingTexts.map((ev, idx) => {
        const toneClass =
          ev.tone === 'hp'
            ? 'text-emerald-300 border-emerald-400/50 bg-emerald-950/85'
            : ev.tone === 'money'
              ? 'text-[#facc15] border-amber-400/50 bg-slate-950/85'
              : ev.tone === 'score'
                ? 'text-sky-300 border-sky-400/50 bg-slate-950/85'
                : 'text-rose-300 border-rose-400/60 bg-rose-950/90';

        const topOffset = 34 + (idx % 3) * 6;
        return (
          <div
            key={ev.id}
            className={`anim-float-text fixed left-1/2 rounded-full border px-3.5 py-1 text-sm sm:text-base font-extrabold shadow-xl tabular-nums ${toneClass}`}
            style={{ top: `${topOffset}%` }}
            data-testid={`floating-text-${ev.tone}`}
          >
            {ev.text}
          </div>
        );
      })}

      {/* Confetti / Star Burst on achievements & rewards */}
      {confettiPieces.map((p) => (
        <div
          key={p.id}
          className="anim-confetti fixed top-0 flex items-center justify-center"
          style={
            {
              left: p.left,
              animationDelay: p.delay,
              '--cf-dx': p.dx,
              '--cf-rot': p.rot,
            } as React.CSSProperties
          }
        >
          {p.star ? (
            <Sparkles className="h-4 w-4" style={{ color: p.color }} />
          ) : (
            <span
              className="block rounded-sm"
              style={{
                width: `${p.size}px`,
                height: `${Math.max(4, Math.round(p.size * 0.55))}px`,
                backgroundColor: p.color,
              }}
            />
          )}
        </div>
      ))}

      {/* Sleep Dark Fade & Fast-Clock Overlay */}
      {isSleeping && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 text-white transition-opacity duration-300"
          style={{ opacity: Math.min(0.95, Math.sin(sleepProgress * Math.PI) * 1.15) }}
        >
          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full border border-indigo-400/50 bg-indigo-950/80 shadow-xl">
            {sleepProgress < 0.55 ? (
              <Moon className="h-8 w-8 text-indigo-300" />
            ) : (
              <Sun className="h-8 w-8 text-amber-300" />
            )}
          </div>
          <div className="text-lg font-extrabold tracking-tight">
            {sleepProgress < 0.65 ? 'Shirin uyqu... Vaqt tez o‘tmoqda' : 'Tong otdi! Energiya 100% tiklandi'}
          </div>
          <div className="mt-3 h-2 w-56 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-indigo-400 transition-all duration-100"
              style={{ width: `${Math.round(sleepProgress * 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* Bus Ride Smooth Loading Screen Transition */}
      {busRideActive && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#061224]/95 text-white"
          data-testid="bus-ride-overlay"
        >
          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/50 bg-emerald-950/70 shadow-xl">
            <Bus className="h-9 w-9 text-emerald-300" />
          </div>
          <div className="text-xs font-bold uppercase tracking-widest text-emerald-300">
            Avtobus yo‘lda
          </div>
          <div className="mt-1 text-xl font-extrabold">{busRideLabel || 'Manzilga yetkazilmoqda...'}</div>
          <div className="mt-4 h-2.5 w-64 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all duration-100"
              style={{ width: `${Math.round(busRideProgress * 100)}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
