import { Eye, Plane, SkipForward } from 'lucide-react';
import { getFlightPhaseLabelUz, type CabinCameraView } from '../game/flightRules';

interface FlightCabinOverlayProps {
  flightPhase: string;
  flightCode: string;
  origin: string;
  destination: string;
  progress: number;
  altitudeM: number;
  speedKmh: number;
  cabinView: CabinCameraView;
  onChangeView: (view: CabinCameraView) => void;
  onSkip: () => void;
}

export function FlightCabinOverlay({
  flightPhase,
  flightCode,
  origin,
  destination,
  progress,
  altitudeM,
  speedKmh,
  cabinView,
  onChangeView,
  onSkip,
}: FlightCabinOverlayProps) {
  if (flightPhase === 'idle') return null;

  const pct = Math.max(2, Math.min(100, Math.round(progress * 100)));

  return (
    <div
      data-testid="flight-cabin-overlay"
      className="pointer-events-none fixed inset-0 z-40 flex flex-col justify-between p-4"
    >
      {/* Top Flight Info Strip */}
      <div
        className="mx-auto w-full max-w-2xl rounded-2xl border border-sky-400/50 px-5 py-3 shadow-2xl"
        style={{ backgroundColor: 'rgba(7, 16, 32, 0.90)' }}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Plane className="h-5 w-5 text-sky-400 shrink-0" />
            <div>
              <div className="text-xs font-black tracking-wide text-amber-300 uppercase">
                {flightCode} · {origin} → {destination}
              </div>
              <div className="text-sm font-bold text-white">
                {getFlightPhaseLabelUz(flightPhase as Parameters<typeof getFlightPhaseLabelUz>[0])}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4 text-right font-mono tabular-nums">
            <div>
              <div className="text-[10px] text-slate-400 uppercase">Balandlik</div>
              <div className="text-sm font-black text-sky-300">{altitudeM} m</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400 uppercase">Tezlik</div>
              <div className="text-sm font-black text-emerald-300">{speedKmh} km/s</div>
            </div>
          </div>
        </div>

        {/* Route progress bar with sliding airplane icon */}
        <div className="relative mt-3 h-2 w-full rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-500 to-amber-400 transition-all duration-150"
            style={{ width: `${pct}%` }}
          />
          <Plane
            className="absolute -top-2 h-5 w-5 text-white drop-shadow"
            style={{ left: `calc(${pct}% - 10px)` }}
          />
        </div>
      </div>

      {/* Bottom Compact Cabin View Switcher Dock */}
      <div
        className="pointer-events-auto mx-auto flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/15 px-3 py-2 shadow-2xl"
        style={{ backgroundColor: 'rgba(9, 18, 34, 0.92)' }}
      >
        {(
          [
            { id: 'aisle', label: 'Salon ichi' },
            { id: 'window_left', label: 'Chap oyna (qanot)' },
            { id: 'window_right', label: 'O‘ng oyna' },
          ] as Array<{ id: CabinCameraView; label: string }>
        ).map((v) => (
          <button
            key={v.id}
            type="button"
            data-testid={`cabin-view-${v.id}`}
            onClick={() => onChangeView(v.id)}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer transition ${
              cabinView === v.id
                ? 'bg-sky-500 text-slate-950'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>{v.label}</span>
          </button>
        ))}
        <button
          type="button"
          data-testid="cabin-skip-btn"
          onClick={onSkip}
          className="flex items-center gap-1.5 rounded-xl border border-amber-400/50 bg-amber-500/20 px-3.5 py-2 text-xs font-bold text-amber-200 hover:bg-amber-500/35 cursor-pointer"
        >
          <SkipForward className="h-3.5 w-3.5" />
          <span>O‘tkazish</span>
        </button>
      </div>
    </div>
  );
}
