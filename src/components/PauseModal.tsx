import { formatSom } from '../game/rules';

interface PauseModalProps {
  money: number;
  completedTrips: number;
  rating: number;
  onResume: () => void;
  onRestart: () => void;
  onTitle: () => void;
}

export function PauseModal({
  money,
  completedTrips,
  rating,
  onResume,
  onRestart,
  onTitle,
}: PauseModalProps) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#060c16]/70">
      <div
        className="w-full max-w-sm rounded-xl border border-white/15 p-6 shadow-2xl text-white"
        style={{ backgroundColor: '#0e192b' }}
        role="dialog"
        aria-label="O‘yin to‘xtatildi"
      >
        <h2
          className="text-2xl font-bold text-white"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Pauza
        </h2>

        <div className="mt-4 grid grid-cols-3 gap-2 text-center border-y border-white/10 py-3">
          <div>
            <div className="text-[10px] text-slate-400 font-semibold">BALANS</div>
            <div className="text-xs font-bold text-[#facc15] tabular-nums mt-0.5">
              {formatSom(money).replace(' so‘m', '')}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-slate-400 font-semibold">SAFARLAR</div>
            <div className="text-sm font-bold text-white tabular-nums mt-0.5">{completedTrips}</div>
          </div>
          <div>
            <div className="text-[10px] text-slate-400 font-semibold">REYTING</div>
            <div className="text-sm font-bold text-teal-300 tabular-nums mt-0.5">
              {rating.toFixed(1)} ★
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full py-2.5 rounded-lg bg-[#facc15] hover:bg-[#fde047] text-[#0f172a] font-bold text-sm cursor-pointer"
          >
            Davom etish
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="w-full py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm border border-white/10 cursor-pointer"
          >
            Markazga qaytish
          </button>
          <button
            type="button"
            onClick={onTitle}
            className="w-full py-2.5 rounded-lg bg-transparent hover:bg-slate-800/60 text-slate-300 font-medium text-sm border border-white/10 cursor-pointer"
          >
            Bosh sahifa
          </button>
        </div>
      </div>
    </div>
  );
}
