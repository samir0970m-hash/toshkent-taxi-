import { useEffect, useMemo, useRef } from 'react';
import {
  SPEEDOMETER_MAX_KMH,
  SPEEDOMETER_START_DEG,
  SPEEDOMETER_SWEEP_DEG,
  TACHOMETER_MAX_RPM,
  TACHOMETER_REDLINE_RPM,
  TACHOMETER_START_DEG,
  TACHOMETER_SWEEP_DEG,
  computeTargetRpm,
  getRpmZone,
  getSpeedZone,
  getSpeedZoneColors,
  rpmToArcProgress,
  rpmToNeedleAngle,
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

const TCX = 76;
const TCY = 74;
const TR_ARC = 56;
const TR_TICK_OUT = 53;
const TR_TICK_MAJOR_IN = 43;
const TR_TICK_MINOR_IN = 47;
const TR_LABEL = 34;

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

const SPEED_ARC_PATH = describeArc(
  CX,
  CY,
  R_ARC,
  SPEEDOMETER_START_DEG,
  SPEEDOMETER_START_DEG + SPEEDOMETER_SWEEP_DEG,
);
const SPEED_REDLINE_PATH = describeArc(
  CX,
  CY,
  R_ARC,
  speedToNeedleAngle(140),
  speedToNeedleAngle(SPEEDOMETER_MAX_KMH),
);
const SPEED_ARC_LENGTH = 2 * Math.PI * R_ARC * (SPEEDOMETER_SWEEP_DEG / 360);

const TACH_ARC_PATH = describeArc(
  TCX,
  TCY,
  TR_ARC,
  TACHOMETER_START_DEG,
  TACHOMETER_START_DEG + TACHOMETER_SWEEP_DEG,
);
const TACH_REDLINE_PATH = describeArc(
  TCX,
  TCY,
  TR_ARC,
  rpmToNeedleAngle(TACHOMETER_REDLINE_RPM),
  rpmToNeedleAngle(TACHOMETER_MAX_RPM),
);
const TACH_ARC_LENGTH = 2 * Math.PI * TR_ARC * (TACHOMETER_SWEEP_DEG / 360);

export function SpeedometerGauge({ speedKmh, gear, isDrifting }: SpeedometerGaugeProps) {
  const speedNeedleRef = useRef<SVGGElement | null>(null);
  const speedArcRef = useRef<SVGPathElement | null>(null);
  const ledDigitsRef = useRef<HTMLSpanElement | null>(null);

  const tachNeedleRef = useRef<SVGGElement | null>(null);
  const tachArcRef = useRef<SVGPathElement | null>(null);
  const rpmDigitsRef = useRef<HTMLSpanElement | null>(null);

  const targetRpm = computeTargetRpm(speedKmh, gear, isDrifting);
  const targetsRef = useRef({ speed: speedKmh, rpm: targetRpm });
  targetsRef.current = { speed: speedKmh, rpm: targetRpm };

  const animRef = useRef({
    speedVal: speedKmh,
    speedVel: 0,
    rpmVal: targetRpm,
    rpmVel: 0,
    lastTs: 0,
  });

  const speedZone = getSpeedZone(speedKmh, isDrifting);
  const colors = getSpeedZoneColors(speedZone);
  const rpmZone = getRpmZone(targetRpm);
  const rpmColors = getSpeedZoneColors(rpmZone);
  const gearIsAlert = gear === 'R';

  const speedTicks = useMemo(() => {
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

  const tachTicks = useMemo(() => {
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
    for (let v = 0; v <= TACHOMETER_MAX_RPM * 2; v += 1) {
      const rpm = v / 2;
      const angle = rpmToNeedleAngle(rpm);
      const major = v % 2 === 0;
      const p1 = polarPoint(TCX, TCY, TR_TICK_OUT, angle);
      const p2 = polarPoint(TCX, TCY, major ? TR_TICK_MAJOR_IN : TR_TICK_MINOR_IN, angle);
      const lp = polarPoint(TCX, TCY, TR_LABEL, angle);
      items.push({
        value: rpm,
        major,
        redline: rpm >= TACHOMETER_REDLINE_RPM,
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

    const applyVisual = (displaySpeed: number, speedJitter: number, displayRpm: number, rpmJitter: number) => {
      const speedAngle = speedToNeedleAngle(Math.max(0, displaySpeed)) + speedJitter;
      if (speedNeedleRef.current) {
        speedNeedleRef.current.setAttribute('transform', `rotate(${speedAngle.toFixed(2)} ${CX} ${CY})`);
      }
      if (speedArcRef.current) {
        const progress = speedToArcProgress(Math.max(0, displaySpeed));
        speedArcRef.current.setAttribute('stroke-dashoffset', (SPEED_ARC_LENGTH * (1 - progress)).toFixed(2));
      }
      if (ledDigitsRef.current) {
        const shown = Math.round(Math.max(0, Math.min(999, displaySpeed)));
        ledDigitsRef.current.textContent = String(shown);
      }

      const tachAngle = rpmToNeedleAngle(Math.max(0, displayRpm)) + rpmJitter;
      if (tachNeedleRef.current) {
        tachNeedleRef.current.setAttribute('transform', `rotate(${tachAngle.toFixed(2)} ${TCX} ${TCY})`);
      }
      if (tachArcRef.current) {
        const rpmProgress = rpmToArcProgress(Math.max(0, displayRpm));
        tachArcRef.current.setAttribute('stroke-dashoffset', (TACH_ARC_LENGTH * (1 - rpmProgress)).toFixed(2));
      }
      if (rpmDigitsRef.current) {
        rpmDigitsRef.current.textContent = displayRpm.toFixed(1);
      }
    };

    const tick = (ts: number) => {
      const st = animRef.current;
      const dt = st.lastTs ? (ts - st.lastTs) / 1000 : 1 / 60;
      st.lastTs = ts;

      const { speed: tSpeed, rpm: tRpm } = targetsRef.current;
      if (prefersReduced) {
        st.speedVal = tSpeed;
        st.speedVel = 0;
        st.rpmVal = tRpm;
        st.rpmVel = 0;
        applyVisual(tSpeed, 0, tRpm, 0);
        return;
      }

      const nextSpeed = stepNeedlePhysics(st.speedVal, st.speedVel, tSpeed, dt, 74, 12.5, SPEEDOMETER_MAX_KMH);
      const nextRpm = stepNeedlePhysics(st.rpmVal, st.rpmVel, tRpm, dt, 108, 12.2, TACHOMETER_MAX_RPM);

      st.speedVal = nextSpeed.value;
      st.speedVel = nextSpeed.velocity;
      st.rpmVal = nextRpm.value;
      st.rpmVel = nextRpm.velocity;

      const speedTremor =
        st.speedVal > 135 ? Math.sin(ts * 0.048) * Math.min(1.2, (st.speedVal - 135) * 0.028) : 0;
      const rpmTremor =
        st.rpmVal > 6.2
          ? Math.sin(ts * 0.068) * Math.min(1.85, (st.rpmVal - 6.2) * 1.15)
          : Math.sin(ts * 0.015) * 0.14;

      applyVisual(st.speedVal, speedTremor, st.rpmVal, rpmTremor);

      const keepGoing =
        st.speedVal !== tSpeed ||
        st.speedVel !== 0 ||
        st.rpmVal !== tRpm ||
        st.rpmVel !== 0 ||
        st.speedVal > 135 ||
        st.rpmVal > 0.7;

      if (keepGoing) {
        rafId = requestAnimationFrame(tick);
      } else {
        st.lastTs = 0;
      }
    };

    if (prefersReduced) {
      animRef.current.speedVal = targetsRef.current.speed;
      animRef.current.speedVel = 0;
      animRef.current.rpmVal = targetsRef.current.rpm;
      animRef.current.rpmVel = 0;
      applyVisual(targetsRef.current.speed, 0, targetsRef.current.rpm, 0);
      return;
    }

    applyVisual(animRef.current.speedVal, 0, animRef.current.rpmVal, 0);
    animRef.current.lastTs = 0;
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [speedKmh, gear, isDrifting]);

  const initialSpeedAngle = speedToNeedleAngle(speedKmh);
  const initialSpeedOffset = SPEED_ARC_LENGTH * (1 - speedToArcProgress(speedKmh));
  const initialRpmAngle = rpmToNeedleAngle(targetRpm);
  const initialRpmOffset = TACH_ARC_LENGTH * (1 - rpmToArcProgress(targetRpm));
  const ledShadow = `0 0 4px ${colors.core}, 0 0 10px ${colors.glow}, 0 0 18px ${colors.glow}`;
  const gearColor = gearIsAlert ? '#fca5a5' : isDrifting ? '#fde047' : '#facc15';
  const gearGlow = gearIsAlert ? '#ef4444' : '#f59e0b';

  return (
    <div
      className="relative flex items-end gap-2 rounded-2xl px-2.5 pt-2 pb-2 border border-white/15 shadow-[0_12px_32px_rgba(0,0,0,0.68)] select-none overflow-hidden"
      style={{
        background:
          'radial-gradient(circle at 60% 42%, rgba(20, 35, 58, 0.96) 0%, rgba(6, 12, 22, 0.97) 75%)',
      }}
      data-testid="hud-speedometer"
    >
      <div
        className="pointer-events-none absolute inset-0 rounded-2xl"
        style={{
          background:
            'linear-gradient(155deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.01) 36%, rgba(0,0,0,0.22) 100%)',
        }}
        aria-hidden="true"
      />

      <div
        className="relative hidden sm:flex flex-col items-center w-[124px] shrink-0"
        data-testid="hud-tachometer"
      >
        <svg
          viewBox="0 0 152 138"
          className="relative w-full h-auto overflow-visible"
          role="img"
          aria-label={`Dvigatel aylanishi: ${(targetRpm * 1000).toFixed(0)} RPM`}
        >
          <defs>
            <linearGradient id="tach-needle-grad" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="65%" stopColor={rpmZone === 'redline' ? '#ef4444' : '#fde047'} />
              <stop offset="100%" stopColor="#fffbeb" />
            </linearGradient>
            <radialGradient id="tach-hub-grad" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#64748b" />
              <stop offset="60%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#090e18" />
            </radialGradient>
          </defs>

          <circle cx={TCX} cy={TCY} r={62} fill="none" stroke="rgba(148,163,184,0.22)" strokeWidth="1.4" />
          <path d={TACH_ARC_PATH} fill="none" stroke="rgba(30,41,59,0.92)" strokeWidth="6.5" strokeLinecap="round" />
          <path d={TACH_REDLINE_PATH} fill="none" stroke="rgba(239,68,68,0.42)" strokeWidth="6.5" strokeLinecap="round" />
          <path
            ref={tachArcRef}
            d={TACH_ARC_PATH}
            fill="none"
            stroke={rpmColors.arc}
            strokeWidth="5.2"
            strokeLinecap="round"
            strokeDasharray={TACH_ARC_LENGTH.toFixed(2)}
            strokeDashoffset={initialRpmOffset.toFixed(2)}
            style={{ transition: 'stroke 180ms ease' }}
          />

          {tachTicks.map((t) => (
            <g key={t.value}>
              <line
                x1={t.x1}
                y1={t.y1}
                x2={t.x2}
                y2={t.y2}
                stroke={t.redline ? '#f87171' : t.major ? '#e2e8f0' : 'rgba(148,163,184,0.45)'}
                strokeWidth={t.major ? '2' : '1.1'}
                strokeLinecap="round"
              />
              {t.major && (
                <text
                  x={t.lx}
                  y={t.ly}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="8.5"
                  fontWeight="700"
                  fill={t.redline ? '#fca5a5' : '#cbd5e1'}
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {t.value}
                </text>
              )}
            </g>
          ))}

          <g ref={tachNeedleRef} transform={`rotate(${initialRpmAngle.toFixed(2)} ${TCX} ${TCY})`}>
            <polygon
              points={`${TCX - 2.8},${TCY} ${TCX + 2.8},${TCY} ${TCX + 1.6},${TCY + 9} ${TCX - 1.6},${TCY + 9}`}
              fill="#475569"
            />
            <polygon
              points={`${TCX - 2.6},${TCY + 1.5} ${TCX + 2.6},${TCY + 1.5} ${TCX + 0.8},${TCY - 48} ${TCX - 0.8},${TCY - 48}`}
              fill="url(#tach-needle-grad)"
            />
          </g>

          <circle cx={TCX} cy={TCY} r="7.5" fill="url(#tach-hub-grad)" stroke="rgba(226,232,240,0.34)" strokeWidth="0.9" />
          <circle cx={TCX} cy={TCY} r="2.8" fill={rpmColors.glow} />

          <foreignObject x="36" y="96" width="80" height="36">
            <div className="w-full h-full flex flex-col items-center justify-center rounded-md border border-white/15 bg-[#040912]/95 px-1">
              <span
                ref={rpmDigitsRef}
                data-testid="hud-rpm"
                className="font-mono font-extrabold text-[15px] leading-none tabular-nums"
                style={{ color: rpmColors.core, textShadow: `0 0 8px ${rpmColors.glow}` }}
              >
                {targetRpm.toFixed(1)}
              </span>
              <span className="mt-0.5 text-[7px] font-bold tracking-[0.14em] text-slate-400">
                RPM ×1000
              </span>
            </div>
          </foreignObject>
        </svg>

        <div className="w-full flex items-center justify-between px-1.5 text-[9px] font-mono text-slate-400">
          <span className="font-bold tracking-wider">TAXO</span>
          <span className={rpmZone === 'redline' ? 'text-rose-400 font-black' : 'text-teal-300 font-bold'}>
            {rpmZone === 'redline' ? 'RED' : 'OK'}
          </span>
        </div>
      </div>

      <div className="relative flex flex-col items-center w-[158px] shrink-0">
        <svg
          viewBox="0 0 200 156"
          className="relative w-full h-auto overflow-visible"
          role="img"
          aria-label={`Tezlik: ${Math.round(speedKmh)} km/s`}
        >
          <defs>
            <radialGradient id="speed-hub-grad" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#64748b" />
              <stop offset="55%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#090e18" />
            </radialGradient>
            <linearGradient id="speed-needle-grad" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#dc2626" />
              <stop offset="55%" stopColor={speedZone === 'normal' ? '#ff6b2c' : colors.glow} />
              <stop offset="100%" stopColor="#fff7ed" />
            </linearGradient>
          </defs>

          <circle cx={CX} cy={CY} r={79} fill="none" stroke="rgba(148, 163, 184, 0.24)" strokeWidth="1.5" />
          <path d={SPEED_ARC_PATH} fill="none" stroke="rgba(30, 41, 59, 0.9)" strokeWidth="8" strokeLinecap="round" />
          <path d={SPEED_REDLINE_PATH} fill="none" stroke="rgba(239, 68, 68, 0.36)" strokeWidth="8" strokeLinecap="round" />
          <path
            ref={speedArcRef}
            d={SPEED_ARC_PATH}
            fill="none"
            stroke={colors.arc}
            strokeWidth="6.5"
            strokeLinecap="round"
            strokeDasharray={SPEED_ARC_LENGTH.toFixed(2)}
            strokeDashoffset={initialSpeedOffset.toFixed(2)}
            style={{ transition: 'stroke 200ms ease' }}
          />

          {speedTicks.map((t) => (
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
                  fontSize="8.8"
                  fontWeight="700"
                  fill={t.redline ? '#fca5a5' : '#cbd5e1'}
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {t.value}
                </text>
              )}
            </g>
          ))}

          <g ref={speedNeedleRef} transform={`rotate(${initialSpeedAngle.toFixed(2)} ${CX} ${CY})`}>
            <polygon
              points={`${CX - 3.6},${CY} ${CX + 3.6},${CY} ${CX + 2},${CY + 12} ${CX - 2},${CY + 12}`}
              fill="#475569"
            />
            <polygon
              points={`${CX - 3.4},${CY + 2} ${CX + 3.4},${CY + 2} ${CX + 1.0},${CY - 62} ${CX - 1.0},${CY - 62}`}
              fill="url(#speed-needle-grad)"
            />
          </g>

          <circle cx={CX} cy={CY} r="9.5" fill="url(#speed-hub-grad)" stroke="rgba(226,232,240,0.34)" strokeWidth="1" />
          <circle cx={CX} cy={CY} r="3.4" fill={colors.glow} style={{ transition: 'fill 200ms ease' }} />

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

        <div className="relative mt-0.5 w-full flex items-center justify-between px-1.5 text-[10px] font-mono">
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
    </div>
  );
}
