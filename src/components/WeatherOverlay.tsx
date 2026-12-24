import type { WeatherMode } from '../game/types';

interface WeatherOverlayProps {
  weather: WeatherMode;
  lightningFlash: number;
  inInterior: boolean;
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

export function WeatherOverlay({ weather, lightningFlash, inInterior }: WeatherOverlayProps) {
  if (inInterior || weather === 'clear') return null;

  if (weather === 'rain') {
    return (
      <div
        className="pointer-events-none fixed inset-0 z-[5] overflow-hidden"
        aria-hidden="true"
        data-testid="weather-overlay-rain"
      >
        {/* Subtle storm cloud vignette */}
        <div
          className="fixed inset-0"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(15,28,48,0) 48%, rgba(12,26,46,0.44) 100%)',
          }}
        />

        {/* Slanted falling viewport rain streaks */}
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

        {/* Lightning sky flash */}
        {lightningFlash > 0.03 && (
          <div
            className="fixed inset-0 bg-sky-100"
            style={{ opacity: Math.min(0.45, lightningFlash * 0.45) }}
          />
        )}
      </div>
    );
  }

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[5] overflow-hidden"
      aria-hidden="true"
      data-testid="weather-overlay-snow"
    >
      {/* Crisp icy frost vignette around corners */}
      <div
        className="fixed inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(224,242,254,0) 52%, rgba(206,232,252,0.38) 100%)',
          boxShadow: 'inset 0 0 85px rgba(226,242,255,0.42)',
        }}
      />

      {/* Soft drifting foreground bokeh snow orbs */}
      {SNOW_ORBS.map((o) => (
        <span
          key={o.id}
          className="anim-hud-snow fixed -top-10 rounded-full bg-white/75 blur-[1px]"
          style={{
            left: o.left,
            width: `${o.size}px`,
            height: `${o.size}px`,
            animationDelay: o.delay,
            animationDuration: o.dur,
          }}
        />
      ))}
    </div>
  );
}
