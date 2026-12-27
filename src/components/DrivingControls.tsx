import React, { useEffect, useRef, useState } from 'react';

export type SteerControlMode = 'wheel' | 'buttons';

const STEER_MODE_KEY = 'toshkent_taxi_steer_mode_v1';

interface DrivingControlsProps {
  hudSpeedKmh: number;
  hudGear: string;
  hudFuel: number;
  hudIsDrifting: boolean;
  playerMode: string;
  targetDistance: number;
  targetName?: string | null;
  isMafiaActive: boolean;
  speedZone: 'normal' | 'sport' | 'redline';
  formatDistance: (m: number) => string;
  onSetTouch: (part: Partial<{ throttle: number; steer: number; drift: boolean }>) => void;
  onHorn: () => void;
  onToggleEnterExit: () => void;
  onRouteGasStation: () => void;
}

export function DrivingControls({
  hudSpeedKmh,
  hudGear,
  hudFuel,
  playerMode,
  targetDistance,
  targetName,
  isMafiaActive,
  speedZone,
  formatDistance,
  onSetTouch,
  onHorn,
  onToggleEnterExit,
  onRouteGasStation,
}: DrivingControlsProps) {
  const [steerMode, setSteerMode] = useState<SteerControlMode>(() => {
    try {
      const saved = window.localStorage.getItem(STEER_MODE_KEY);
      return saved === 'buttons' ? 'buttons' : 'wheel';
    } catch {
      return 'wheel';
    }
  });
  const [wheelAngleDeg, setWheelAngleDeg] = useState(0);
  const [gasPressed, setGasPressed] = useState(false);
  const [brakePressed, setBrakePressed] = useState(false);
  const [handbrakePressed, setHandbrakePressed] = useState(false);

  const wheelRef = useRef<HTMLDivElement | null>(null);
  const activePointerRef = useRef<number | null>(null);
  const startAngleRef = useRef(0);
  const baseAngleRef = useRef(0);

  useEffect(() => {
    try {
      window.localStorage.setItem(STEER_MODE_KEY, steerMode);
    } catch {
      // Ignore storage failures
    }
    if (steerMode === 'buttons') {
      setWheelAngleDeg(0);
      onSetTouch({ steer: 0 });
    }
  }, [steerMode]);

  const computePointerAngle = (clientX: number, clientY: number): number => {
    const el = wheelRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  };

  const handleWheelDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    activePointerRef.current = e.pointerId;
    startAngleRef.current = computePointerAngle(e.clientX, e.clientY);
    baseAngleRef.current = wheelAngleDeg;
  };

  const handleWheelMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerRef.current !== e.pointerId) return;
    const cur = computePointerAngle(e.clientX, e.clientY);
    let delta = cur - startAngleRef.current;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    const clamped = Math.max(-110, Math.min(110, baseAngleRef.current + delta));
    setWheelAngleDeg(clamped);
    // Negative steer in engine turns right; positive steer turns left
    onSetTouch({ steer: -clamped / 110 });
  };

  const releaseWheel = () => {
    activePointerRef.current = null;
    setWheelAngleDeg(0);
    onSetTouch({ steer: 0 });
  };

  return (
    <div
      className="hud-touch-controls items-end justify-between w-full pointer-events-auto gap-2 pb-0.5"
      data-testid="touch-controls"
    >
      {/* Left Cluster: Switchable Steering Wheel (Rol) or Arrow Buttons (Tugma) + Utility Pills */}
      <div className="flex flex-col items-start gap-1.5">
        <div className="flex items-center gap-1.5">
          <div className="flex rounded-lg border border-white/15 bg-[#0b1423]/90 p-0.5">
            <button
              type="button"
              data-testid="steer-mode-wheel"
              onClick={() => setSteerMode('wheel')}
              className={`px-2 py-0.5 rounded text-[10px] font-bold transition-colors cursor-pointer ${
                steerMode === 'wheel' ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              Rol
            </button>
            <button
              type="button"
              data-testid="steer-mode-buttons"
              onClick={() => setSteerMode('buttons')}
              className={`px-2 py-0.5 rounded text-[10px] font-bold transition-colors cursor-pointer ${
                steerMode === 'buttons' ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              Tugma
            </button>
          </div>
          <button
            type="button"
            aria-label="Signal"
            onClick={onHorn}
            className="h-7 px-2.5 rounded-lg bg-[#0b1423]/90 border border-white/20 text-[#facc15] text-[10px] font-extrabold active:scale-95 cursor-pointer"
          >
            BIP
          </button>
          <button
            type="button"
            aria-label="Mashinadan tushish yoki chiqish"
            onClick={onToggleEnterExit}
            className="h-7 px-2.5 rounded-lg bg-teal-900/90 border border-teal-300/35 text-teal-100 text-[10px] font-extrabold active:scale-95 cursor-pointer"
          >
            {playerMode === 'driving' ? 'TUSH' : 'KIR'}
          </button>
        </div>

        {steerMode === 'wheel' ? (
          <div
            ref={wheelRef}
            data-testid="steering-wheel"
            onPointerDown={handleWheelDown}
            onPointerMove={handleWheelMove}
            onPointerUp={releaseWheel}
            onPointerCancel={releaseWheel}
            className="w-28 h-28 sm:w-32 sm:h-32 select-none touch-none flex items-center justify-center cursor-grab active:cursor-grabbing"
          >
            <svg
              viewBox="0 0 120 120"
              className="w-full h-full drop-shadow-[0_6px_16px_rgba(0,0,0,0.65)]"
              style={{
                transform: `rotate(${wheelAngleDeg}deg)`,
                transition: activePointerRef.current === null ? 'transform 160ms ease-out' : 'none',
              }}
              aria-label="Rul"
            >
              {/* Outer glass backing */}
              <circle cx="60" cy="60" r="54" fill="rgba(11,20,35,0.38)" stroke="rgba(255,255,255,0.18)" strokeWidth="2" />
              {/* Rim */}
              <circle cx="60" cy="60" r="46" fill="none" stroke="#1e293b" strokeWidth="12" />
              <circle cx="60" cy="60" r="46" fill="none" stroke="#e2e8f0" strokeOpacity="0.45" strokeWidth="2" />
              {/* Top center sport marker */}
              <rect x="56" y="8" width="8" height="12" rx="2" fill="#facc15" />
              {/* Spokes */}
              <path d="M16 58 L46 58 L46 66 L16 66 Z" fill="#334155" stroke="#94a3b8" strokeOpacity="0.4" strokeWidth="1" />
              <path d="M74 58 L104 58 L104 66 L74 66 Z" fill="#334155" stroke="#94a3b8" strokeOpacity="0.4" strokeWidth="1" />
              <path d="M55 72 L65 72 L63 105 L57 105 Z" fill="#334155" stroke="#94a3b8" strokeOpacity="0.4" strokeWidth="1" />
              {/* Center Hub */}
              <circle cx="60" cy="60" r="16" fill="#0f172a" stroke="#64748b" strokeWidth="2.5" />
              <circle cx="60" cy="60" r="6" fill="#facc15" />
            </svg>
          </div>
        ) : (
          <div className="flex items-center gap-2 pb-1">
            <button
              type="button"
              aria-label="Chapga burilish"
              onPointerDown={() => onSetTouch({ steer: 1 })}
              onPointerUp={() => onSetTouch({ steer: 0 })}
              onPointerLeave={() => onSetTouch({ steer: 0 })}
              className="w-16 h-16 rounded-2xl bg-[#0b1423]/78 border border-white/25 text-white text-3xl font-bold active:bg-slate-700 backdrop-blur-sm shadow-lg"
            >
              ‹
            </button>
            <button
              type="button"
              aria-label="O‘ngga burilish"
              onPointerDown={() => onSetTouch({ steer: -1 })}
              onPointerUp={() => onSetTouch({ steer: 0 })}
              onPointerLeave={() => onSetTouch({ steer: 0 })}
              className="w-16 h-16 rounded-2xl bg-[#0b1423]/78 border border-white/25 text-white text-3xl font-bold active:bg-slate-700 backdrop-blur-sm shadow-lg"
            >
              ›
            </button>
          </div>
        )}
      </div>

      {/* Center Compact Landscape Speed & Fuel Strip */}
      <div
        className="hud-landscape-speed items-center gap-2 rounded-lg px-3 py-1.5 border border-white/15 text-xs font-mono text-white mb-1"
        style={{ backgroundColor: 'rgba(11, 20, 35, 0.86)' }}
      >
        <span
          className={`text-base font-extrabold tabular-nums ${
            speedZone === 'redline'
              ? 'led-numeral-glow-redline'
              : speedZone === 'sport'
                ? 'led-numeral-glow-sport'
                : 'led-numeral-glow'
          }`}
        >
          {hudSpeedKmh}
        </span>
        <span className="text-slate-400">KM/S</span>
        <span
          className="font-bold"
          style={{
            color: hudGear === 'R' ? '#fca5a5' : '#fde047',
            textShadow: hudGear === 'R' ? '0 0 8px #ef4444' : '0 0 8px #f59e0b',
          }}
        >
          {hudGear}
        </span>
        <span className="text-slate-600">·</span>
        <button
          type="button"
          onClick={onRouteGasStation}
          className={`font-bold cursor-pointer ${
            hudFuel < 25 ? 'text-rose-400 animate-pulse' : 'text-emerald-300'
          }`}
        >
          ⛽ {Math.round(hudFuel)}%
        </button>
        {targetName && (
          <>
            <span className="text-slate-600">·</span>
            <span className={isMafiaActive ? 'text-rose-300 font-bold' : 'text-teal-300'}>
              {formatDistance(targetDistance)}
            </span>
          </>
        )}
      </div>

      {/* Right Cluster: Authentic (P) Handbrake + Wide TORMOZ Pedal + Tall GAZ Pedal */}
      <div className="relative flex flex-col items-end gap-2 select-none">
        {/* Handbrake / Drift circular (P) button positioned cleanly above pedals */}
        <button
          type="button"
          data-testid="pedal-handbrake"
          aria-label="Qo‘l tormozi (Drift)"
          onPointerDown={() => {
            setHandbrakePressed(true);
            onSetTouch({ drift: true });
          }}
          onPointerUp={() => {
            setHandbrakePressed(false);
            onSetTouch({ drift: false });
          }}
          onPointerLeave={() => {
            setHandbrakePressed(false);
            onSetTouch({ drift: false });
          }}
          className={`mr-14 w-13 h-13 rounded-full border-2 flex items-center justify-center backdrop-blur-sm transition-transform cursor-pointer shadow-lg ${
            handbrakePressed
              ? 'border-amber-300 bg-amber-500/40 scale-95'
              : 'border-white/55 bg-slate-950/35 hover:bg-slate-900/50'
          }`}
        >
          <svg viewBox="0 0 40 40" className="w-8 h-8" aria-hidden="true">
            <path d="M9 12 A14 14 0 0 0 9 28" fill="none" stroke="white" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M31 12 A14 14 0 0 1 31 28" fill="none" stroke="white" strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="20" cy="20" r="10" fill="none" stroke="white" strokeWidth="2.5" />
            <text x="20" y="24.5" textAnchor="middle" fill="white" fontSize="13" fontWeight="900">
              P
            </text>
          </svg>
        </button>

        {/* Pedals row: Wide TORMOZ (left) + Tall GAZ (right) */}
        <div className="flex items-end gap-2.5">
          {/* Brake / Reverse Pedal (vertical tread bars inside wide rounded plate) */}
          <button
            type="button"
            data-testid="pedal-brake"
            aria-label="Tormoz / Orqaga"
            onPointerDown={() => {
              setBrakePressed(true);
              onSetTouch({ throttle: -1 });
            }}
            onPointerUp={() => {
              setBrakePressed(false);
              onSetTouch({ throttle: 0 });
            }}
            onPointerLeave={() => {
              setBrakePressed(false);
              onSetTouch({ throttle: 0 });
            }}
            className={`w-24 h-16 rounded-2xl border-2 flex items-center justify-center backdrop-blur-sm transition-transform cursor-pointer shadow-lg ${
              brakePressed
                ? 'border-rose-300 bg-rose-600/45 scale-95'
                : 'border-white/50 bg-slate-950/32 hover:bg-slate-900/45'
            }`}
          >
            <div className="w-12 h-7 rounded-md bg-white/95 flex items-center justify-center gap-1 px-1 shadow">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <span key={i} className="w-0.5 h-4 rounded-full bg-slate-900" />
              ))}
            </div>
          </button>

          {/* Gas Pedal (tall vertical plate with horizontal tread bars) */}
          <button
            type="button"
            data-testid="pedal-gas"
            aria-label="Gaz"
            onPointerDown={() => {
              setGasPressed(true);
              onSetTouch({ throttle: 1 });
            }}
            onPointerUp={() => {
              setGasPressed(false);
              onSetTouch({ throttle: 0 });
            }}
            onPointerLeave={() => {
              setGasPressed(false);
              onSetTouch({ throttle: 0 });
            }}
            className={`w-16 h-28 rounded-2xl border-2 flex items-center justify-center backdrop-blur-sm transition-transform cursor-pointer shadow-lg ${
              gasPressed
                ? 'border-emerald-300 bg-emerald-500/45 scale-95'
                : 'border-white/55 bg-slate-950/32 hover:bg-slate-900/45'
            }`}
          >
            <div className="w-7 h-14 rounded-md bg-white/95 flex flex-col items-center justify-center gap-1 py-1 shadow">
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <span key={i} className="w-4 h-0.5 rounded-full bg-slate-900" />
              ))}
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
