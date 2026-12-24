import { useEffect, useMemo, useRef } from 'react';
import {
  SPEEDOMETER_MAX_KMH,
  SPEEDOMETER_START_DEG,
  SPEEDOMETER_SWEEP_DEG,
  getSpeedZone,
  getSpeedZoneColors,
  speedToArcProgress,
  speedToNeedleAngle,
  stepNeedlePhysics,
} from '../game/speedometer';

interface SpeedometerGaugeProps {
  speedKmh: number;
  gear: string;
  isDrifting: boolean;
}

const CX = 100;
const CY = 84;
const R_ARC = 72;
const R_TICK_OUT = 68;
const R_TICK_MAJOR_IN = 56;
const R_TICK_MINOR_IN = 61;
const R_LABEL = 45;

function polarPoint(cx: number, cy: number, radius: number, angleDegFromTop: number) {
  const rad = ((angleDegFromTop - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

function describeArc(cx: number, cy: number, radius: number, startDeg: number, endDeg: number) {
  const start = polarPoint(cx, cy, radius, startDeg);
  const end = polarPoint(cx, cy, radius, endDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

const ARC_PATH = describeArc(
  CX,
  CY,
  R_ARC,
  SPEEDOMETER_START_DEG,
  SPEEDOMETER_START_DEG + SPEEDOMETER_SWEEP_DEG,
);
const REDLINE_PATH = describeArc(
  CX,
  CY,
  R_ARC,
  speedToNeedleAngle(140),
  speedToNeedleAngle(SPEEDOMETER_MAX_KMH),
);
const ARC_LENGTH = 2 * Math.PI * R_ARC * (SPEEDOMETER_SWEEP_DEG / 360);

export function SpeedometerGauge({ speedKmh, gear, isDrifting }: SpeedometerGaugeProps) {
  const needleRef = useRef<SVGGElement | null>(null);
  const progressArcRef = useRef<SVGPathElement | null>(null);
  const ledDigitsRef = useRef<HTMLSpanElement | null>(null);
  const targetSpeedRef = useRef(speedKmh);
  const animStateRef = useRef({ value: speedKmh, velocity: 0, lastTs: 0 });

  targetSpeedRef.current = speedKmh;

  const zone = getSpeedZone(speedKmh, isDrifting);
  const colors = getSpeedZoneColors(zone);
  const gearIsAlert = gear === 'R';

  const ticks = useMemo(() => {
    const items: Array<{
      value: number;
      major: boolean;
      redline: boolean;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      lx: number;
      ly: number;
    }> = [];
    for (let v = 0; v <= SPEEDOMETER_MAX_KMH; v += 10) {
      const angle = speedToNeedleAngle(v);
      const major = v % 20 === 0;
      const p1 = polarPoint(CX, CY, R_TICK_OUT, angle);
      const p2 = polarPoint(CX, CY, major ? R_TICK_MAJOR_IN : R_TICK_MINOR_IN, angle);
      const lp = polarPoint(CX, CY, R_LABEL, angle);
      items.push({
        value: v,
        major,
        redline: v >= 140,
        x1: p1.x,
        y1: p1.y,
        x2: p2.x,
        y2: p2.y,
        lx: lp.x,
        ly: lp.y,
      });
    }
    return items;
  }, []);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;

    const applyVisual = (displaySpeed: number, jitterDeg: number) => {
      const angle = speedToNeedleAngle(Math.max(0, displaySpeed)) + jitterDeg;
      if (needleRef.current) {
        needleRef.current.setAttribute('transform', `rotate(${angle.toFixed(2)} ${CX} ${CY})`);
      }
      if (progressArcRef.current) {
        const progress = speedToArcProgress(Math.max(0, displaySpeed));
        const offset = ARC_LENGTH * (1 - progress);
        progressArcRef.current.setAttribute('stroke-dashoffset', offset.toFixed(2));
      }
      if (ledDigitsRef.current) {
        const shown = Math.round(Math.max(0, Math.min(SPEEDOMETER_MAX_KMH, displaySpeed)));
        ledDigitsRef.current.textContent = String(shown);
      }
    };

    const tick = (ts: number) => {
      const st = animStateRef.current;
      const dt = st.lastTs ? (ts - st.lastTs) / 1000 : 1 / 60;
      st.lastTs = ts;

      const target = targetSpeedRef.current;
      if (prefersReduced) {
        st.value = target;
        st.velocity = 0;
        applyVisual(target, 0);
        return;
      }

      const next = stepNeedlePhysics(st.value, st.velocity, target, dt);
      st.value = next.value;
      st.velocity = next.velocity;

      // Subtle engine needle tremor near redline
      const tremor =
        st.value > 135 ? Math.sin(ts * 0.045) * Math.min(1.1, (st.value - 135) * 0.025) : 0;

      applyVisual(st.value, tremor);

      if (st.value !== target || st.velocity !== 0 || st.value > 135) {
        rafId = requestAnimationFrame(tick);
      } else {
        st.lastTs = 0;
      }
    };

    if (prefersReduced) {
      animStateRef.current.value = targetSpeedRef.current;
      animStateRef.current.velocity = 0;
      applyVisual(targetSpeedRef.current, 0);
      return;
    }

    applyVisual(animStateRef.current.value, 0);
    animStateRef.current.lastTs = 0;
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [speedKmh]);

  const initialAngle = speedToNeedleAngle(speedKmh);
  const initialOffset = ARC_LENGTH * (1 - speedToArcProgress(speedKmh));
  const ledShadow = `0 0 4px ${colors.core}, 0 0 10px ${colors.glow}, 0 0 18px ${colors.glow}`;
  const gearColor = gearIsAlert ? '#fca5a5' : isDrifting ? '#fde047' : '#facc15';
  const gearGlow = gearIsAlert ? '#ef4444' : '#f59e0b';

  return (
    <div
      className="relative flex flex-col items-center rounded-2xl px-2.5 pt-2 pb-2 border border-white/15 shadow-[0_10px_30px_rgba(0,0,0,0.6)] w-[186px] select-none overflow-hidden"
      style={{
        background:
          'radial-gradient(circle at 50% 42%, rgba(20, 35, 58, 0.94) 0%, rgba(7, 13, 24, 0.94) 72%)',
        backdropFilter: 'blur(8px)',
      }}
      data-testid="hud-speedometer"
    >
      {/* Subtle curved bezel glass sheen */}
      <div
        className="pointer-events-none absolute inset-0 rounded-2xl"
        style={{
          background:
            'linear-gradient(155deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.01) 38%, rgba(0,0,0,0.22) 100%)',
        }}
        aria-hidden="true"
      />

      <svg
        viewBox="0 0 200 156"
        className="relative w-full h-auto overflow-visible"
        role="img"
        aria-label={`Tezlik: ${Math.round(speedKmh)} km/s`}
      >
        <defs>
          <filter id="speed-arc-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="speed-needle-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id="speed-hub-grad" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#64748b" />
            <stop offset="55%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#090e18" />
          </radialGradient>
          <linearGradient id="speed-needle-grad" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#dc2626" />
            <stop offset="55%" stopColor={zone === 'normal' ? '#ff6b2c' : colors.glow} />
            <stop offset="100%" stopColor="#fff7ed" />
          </linearGradient>
        </defs>

        {/* Outer metallic dial ring */}
        <circle
          cx={CX}
          cy={CY}
          r={79}
          fill="none"
          stroke="rgba(148, 163, 184, 0.24)"
          strokeWidth="1.5"
        />

        {/* Recessed track arc */}
        <path
          d={ARC_PATH}
          fill="none"
          stroke="rgba(30, 41, 59, 0.9)"
          strokeWidth="8"
          strokeLinecap="round"
        />

        {/* Subtle redline warning arc band */}
        <path
          d={REDLINE_PATH}
          fill="none"
          stroke="rgba(239, 68, 68, 0.34)"
          strokeWidth="8"
          strokeLinecap="round"
        />

        {/* Dynamic illuminated active speed arc */}
        <path
          ref={progressArcRef}
          d={ARC_PATH}
          fill="none"
          stroke={colors.arc}
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeDasharray={ARC_LENGTH.toFixed(2)}
          strokeDashoffset={initialOffset.toFixed(2)}
          filter="url(#speed-arc-glow)"
          style={{ transition: 'stroke 220ms ease' }}
        />

        {/* Major & minor dial ticks and labels */}
        {ticks.map((t) => (
          <g key={t.value}>
            <line
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke={t.redline ? '#f87171' : t.major ? '#e2e8f0' : 'rgba(148, 163, 184, 0.45)'}
              strokeWidth={t.major ? '2.2' : '1.2'}
              strokeLinecap="round"
            />
            {t.major && (
              <text
                x={t.lx}
                y={t.ly}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="9.2"
                fontWeight="700"
                fill={t.redline ? '#fca5a5' : '#cbd5e1'}
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                {t.value}
              </text>
            )}
          </g>
        ))}

        {/* Smooth spring-damped needle assembly */}
        <g ref={needleRef} transform={`rotate(${initialAngle.toFixed(2)} ${CX} ${CY})`}>
          {/* Tail counterweight */}
          <polygon
            points={`${CX - 3.6},${CY} ${CX + 3.6},${CY} ${CX + 2},${CY + 12} ${CX - 2},${CY + 12}`}
            fill="#475569"
          />
          {/* Glowing main needle blade */}
          <polygon
            points={`${CX - 3.4},${CY + 2} ${CX + 3.4},${CY + 2} ${CX + 1.0},${CY - 62} ${CX - 1.0},${CY - 62}`}
            fill="url(#speed-needle-grad)"
            filter="url(#speed-needle-glow)"
          />
        </g>

        {/* Central brushed metal hub cap */}
        <circle cx={CX} cy={CY} r="9.5" fill="url(#speed-hub-grad)" stroke="rgba(226,232,240,0.34)" strokeWidth="1" />
        <circle cx={CX} cy={CY} r="3.4" fill={colors.glow} style={{ transition: 'fill 220ms ease' }} />

        {/* Recessed digital LED panel window */}
        <foreignObject x="46" y="112" width="108" height="42">
          <div className="w-full h-full flex flex-col items-center justify-center rounded-lg border border-white/15 bg-[#040912]/95 shadow-inner led-panel-scanline px-1.5">
            <div className="relative flex items-baseline justify-center w-full leading-none">
              <div className="relative font-mono font-extrabold text-[25px] tracking-[0.06em] tabular-nums leading-none">
                <span
                  aria-hidden="true"
                  className="select-none"
                  style={{ color: colors.ghost, opacity: 0.72 }}
                >
                  888
                </span>
                <span
                  ref={ledDigitsRef}
                  data-testid="hud-speed"
                  className="absolute right-0 top-0 transition-colors duration-200"
                  style={{
                    color: colors.core,
                    textShadow: ledShadow,
                  }}
                />
              </div>
            </div>
            <span className="mt-0.5 text-[8px] font-bold tracking-[0.2em] text-slate-400">
              KM/S
            </span>
          </div>
        </foreignObject>
      </svg>

      {/* Bottom Gear & Drift LED bar */}
      <div className="relative mt-0.5 w-full flex items-center justify-between px-2 text-[10px] font-mono">
        <span className="text-slate-400 font-semibold tracking-wider">UZATMA</span>
        {isDrifting && (
          <span
            className="text-[9px] font-black tracking-widest text-amber-300"
            style={{ textShadow: '0 0 8px #f59e0b' }}
          >
            DRIFT
          </span>
        )}
        <span
          className="text-sm font-black tabular-nums leading-none"
          style={{
            color: gearColor,
            textShadow: `0 0 6px ${gearColor}, 0 0 14px ${gearGlow}`,
          }}
        >
          {gear}
        </span>
      </div>
    </div>
  );
}
