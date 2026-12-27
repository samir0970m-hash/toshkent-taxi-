import type { WeatherMode } from '../game/types';

interface WeatherOverlayProps {
  weather: WeatherMode;
  lightningFlash: number;
  inInterior: boolean;
  rainLevel?: number;
  snowLevel?: number;
}

const RAIN_STREAKS = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  left: `${(i * 3.7 + (i % 5) * 1.1) % 100}%`,
  height: 46 + (i % 4) * 18,
  delay: `${((i * 0.17) % 1.1).toFixed(2)}s`,
  dur: `${(0.48 + (i % 5) * 0.07).toFixed(2)}s`,
  opacity: 0.18 + (i % 3) * 0.09,
}));

const SNOW_ORBS = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  left: `${(i * 5.2 + 2) % 98}%`,
  size: 5 + (i % 4) * 4,
  delay: `${((i * 0.43) % 4.5).toFixed(2)}s`,
  dur: `${(4.2 + (i % 5) * 0.9).toFixed(2)}s`,
}));

export function WeatherOverlay({
  weather,
  lightningFlash,
  inInterior,
  rainLevel = 0,
  snowLevel = 0,
}: WeatherOverlayProps) {
  if (inInterior) return null;
  if (weather === 'clear' && rainLevel < 0.04 && snowLevel < 0.04) return null;

  const isRain = weather === 'rain';
  const isSnow = weather === 'snow';
  const accumPct = Math.round(Math.max(rainLevel, snowLevel) * 100);
  const showSnowEdge = snowLevel > 0.05;
  const showRainBadge = rainLevel > 0.05 && rainLevel >= snowLevel;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[5] overflow-hidden"
      aria-hidden="true"
      data-testid={isRain ? 'weather-overlay-rain' : isSnow ? 'weather-overlay-snow' : 'weather-overlay-lingering'}
    >
      {/* Active Rain Storm */}
      {isRain && (
        <>
          <div
            className="fixed inset-0"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(15,28,48,0) 48%, rgba(12,26,46,0.44) 100%)',
            }}
          />
          {RAIN_STREAKS.map((s) => (
            <span
              key={s.id}
              className="anim-hud-rain fixed -top-24 w-[1.5px] rounded-full bg-gradient-to-b from-transparent via-sky-200/80 to-sky-100"
              style={{
                left: s.left,
                height: `${s.height}px`,
                opacity: s.opacity,
                animationDelay: s.delay,
                animationDuration: s.dur,
              }}
            />
          ))}
          {lightningFlash > 0.03 && (
            <div
              className="fixed inset-0 bg-sky-100"
              style={{ opacity: Math.min(0.45, lightningFlash * 0.45) }}
            />
          )}
        </>
      )}

      {/* Active Snowfall */}
      {isSnow && (
        <>
          <div
            className="fixed inset-0"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(224,242,254,0) 52%, rgba(206,232,252,0.38) 100%)',
              boxShadow: 'inset 0 0 85px rgba(226,242,255,0.42)',
            }}
          />
          {SNOW_ORBS.map((o) => (
            <span
              key={o.id}
              className="anim-hud-snow fixed -top-10 rounded-full bg-white/75"
              style={{
                left: o.left,
                width: `${o.size}px`,
                height: `${o.size}px`,
                animationDelay: o.delay,
                animationDuration: o.dur,
              }}
            />
          ))}
        </>
      )}

      {/* Progressive bottom frost bank when snow accumulates */}
      {showSnowEdge && (
        <div
          className="fixed inset-x-0 bottom-0 transition-opacity duration-300"
          style={{
            height: `${Math.round(18 + snowLevel * 44)}px`,
            opacity: Math.min(0.62, snowLevel * 0.62),
            background:
              'linear-gradient(to top, rgba(240, 249, 255, 0.85), rgba(224, 242, 254, 0.2), transparent)',
          }}
        />
      )}

      {/* Subtle top-left surface moisture / snow layer indicator */}
      {accumPct >= 6 && (
        <div
          data-testid="weather-accum-badge"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 rounded-lg border border-white/20 px-3 py-1 text-[10px] font-bold text-slate-100 shadow-lg"
          style={{ backgroundColor: showRainBadge ? 'rgba(12, 34, 58, 0.82)' : 'rgba(22, 42, 66, 0.84)' }}
        >
          {showRainBadge ? `Ko‘lmaklar / Namlik: ${accumPct}%` : `Qor qatlami: ${accumPct}%`}
        </div>
      )}
    </div>
  );
}

