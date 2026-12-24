import { formatSom } from '../game/rules';
import { PWAInstallButton } from './PWAInstallButton';

interface TitleScreenProps {
  money: number;
  activeCarName: string;
  completedTrips: number;
  onStart: () => void;
  onOpenGarage: () => void;
}

export function TitleScreen({
  money,
  activeCarName,
  completedTrips,
  onStart,
  onOpenGarage,
}: TitleScreenProps) {
  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between pointer-events-none">
      {/* Measured contrast scrim over upper sky only — leaves live 3D Tashkent centerpiece bright and open */}
      <div
        className="w-full pt-8 sm:pt-10 pb-16 sm:pb-20 px-5 sm:px-12 flex flex-col items-start"
        style={{
          background:
            'linear-gradient(180deg, rgba(11, 20, 35, 0.72) 0%, rgba(11, 20, 35, 0.34) 55%, rgba(11, 20, 35, 0) 100%)',
        }}
      >
        {/* Bespoke SVG Emblem Lockup: Turquoise Chorsu dome silhouette + Golden Taxi Checker Crest */}
        <svg
          viewBox="0 0 460 120"
          className="w-[260px] sm:w-[440px] h-auto drop-shadow-[0_6px_18px_rgba(0,0,0,0.45)]"
          role="img"
          aria-label="Toshkent Taxi 3D"
        >
          {/* Emblem icon on left */}
          <g transform="translate(8, 12)">
            {/* Turquoise dome arch inspired by Chorsu Bozori */}
            <path
              d="M46 10 C22 10 8 30 8 54 L8 82 L84 82 L84 54 C84 30 70 10 46 10 Z"
              fill="#0c2038"
              stroke="#14b8a6"
              strokeWidth="3.5"
            />
            <path
              d="M46 16 C28 16 16 32 16 52 L76 52 C76 32 64 16 46 16 Z"
              fill="#0891b2"
            />
            <path
              d="M46 16 C39 16 34 32 34 52 L58 52 C58 32 53 16 46 16 Z"
              fill="#22d3ee"
              opacity="0.65"
            />
            {/* Finial */}
            <line x1="46" y1="10" x2="46" y2="2" stroke="#facc15" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="46" cy="3" r="3" fill="#facc15" />
            {/* Gold taxi checker band */}
            <rect x="12" y="54" width="68" height="22" rx="3" fill="#facc15" />
            <rect x="16" y="58" width="8" height="7" fill="#0f172a" />
            <rect x="24" y="65" width="8" height="7" fill="#0f172a" />
            <rect x="60" y="58" width="8" height="7" fill="#0f172a" />
            <rect x="68" y="65" width="8" height="7" fill="#0f172a" />
            <text
              x="46"
              y="70"
              textAnchor="middle"
              fill="#0f172a"
              fontFamily="Outfit, sans-serif"
              fontWeight="800"
              fontSize="11"
            >
              01
            </text>
          </g>

          {/* Wordmark */}
          <text
            x="112"
            y="58"
            fill="#ffffff"
            fontFamily="Outfit, sans-serif"
            fontWeight="800"
            fontSize="44"
            letterSpacing="-0.5"
          >
            Toshkent
          </text>
          <text
            x="114"
            y="94"
            fill="#facc15"
            fontFamily="Outfit, sans-serif"
            fontWeight="800"
            fontSize="30"
            letterSpacing="3"
          >
            TAXI 3D
          </text>
        </svg>

        {completedTrips > 0 && (
          <div className="mt-2 ml-1 text-sm text-slate-200/95 tabular-nums flex items-center gap-2 font-medium drop-shadow">
            <span>{activeCarName}</span>
            <span aria-hidden="true">·</span>
            <span>{formatSom(money)}</span>
            <span aria-hidden="true">·</span>
            <span>{completedTrips} safar</span>
          </div>
        )}

        <div className="mt-5 ml-1 flex flex-wrap items-center gap-3 pointer-events-auto">
          <button
            type="button"
            data-start="true"
            onClick={onStart}
            className="px-8 py-3 rounded-lg bg-[#facc15] hover:bg-[#fde047] active:scale-[0.98] text-[#0f172a] font-bold text-base sm:text-lg tracking-wide shadow-[0_8px_28px_rgba(0,0,0,0.45)] transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap shrink-0"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {completedTrips > 0 ? 'Davom etish' : 'O‘ynash'}
          </button>

          <button
            type="button"
            data-testid="title-garage-btn"
            onClick={onOpenGarage}
            className="px-6 py-3 rounded-lg bg-[#0e192b]/90 hover:bg-[#162742] border border-white/25 text-white font-bold text-base sm:text-lg tracking-wide shadow-[0_8px_28px_rgba(0,0,0,0.4)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Mashina bo‘limi
          </button>

          <PWAInstallButton />
        </div>
      </div>

      {/* Single flat, borderless control hint line in bottom safe margin */}
      <div
        className="w-full pb-5 pt-12 px-6 text-center text-xs sm:text-sm text-white font-medium tracking-wide drop-shadow"
        style={{
          background:
            'linear-gradient(0deg, rgba(8, 15, 28, 0.88) 0%, rgba(8, 15, 28, 0.42) 55%, rgba(8, 15, 28, 0) 100%)',
        }}
      >
        WASD / ↑↓←→ Haydash · Space Drift · E Qabul / Tushirish · H Signal · G Garaj · U Uylar · Tab Xarita
      </div>
    </div>
  );
}
