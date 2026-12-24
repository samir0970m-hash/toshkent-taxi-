import React, { useState } from 'react';
import { Gift, Sparkles, X } from 'lucide-react';
import { WHEEL_PRIZES, WHEEL_SPIN_COST } from '../game/worldExpansionCatalog';
import { formatSom } from '../game/rules';

interface LuckyWheelModalProps {
  money: number;
  onSpin: () => { ok: boolean; reason?: string; prizeIndex: number; label: string };
  onClose: () => void;
}

export const LuckyWheelModal: React.FC<LuckyWheelModalProps> = ({ money, onSpin, onClose }) => {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [prizeLabel, setPrizeLabel] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const count = WHEEL_PRIZES.length;
  const sliceDeg = 360 / count;

  const handleSpin = () => {
    if (spinning) return;
    setErrMsg(null);
    setPrizeLabel(null);
    const res = onSpin();
    if (!res.ok) {
      setErrMsg(res.reason || 'Mablag‘ yetarli emas');
      return;
    }
    setSpinning(true);
    const targetSliceCenter = res.prizeIndex * sliceDeg + sliceDeg / 2;
    const nextRot = rotation + 360 * 5 + (360 - targetSliceCenter - (rotation % 360));
    setRotation(nextRot);
    window.setTimeout(() => {
      setSpinning(false);
      setPrizeLabel(res.label);
    }, 3200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-amber-400/35 bg-slate-950/95 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Gift className="h-5 w-5 text-amber-300" />
            <div>
              <h2 className="text-base font-extrabold text-white">Omad g‘ildiragi</h2>
              <p className="text-[11px] text-slate-400">
                Narxi: {formatSom(WHEEL_SPIN_COST)} · Balans: {formatSom(money)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-white/10 p-1.5 text-slate-300 hover:bg-white/20"
            aria-label="Yopish"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-col items-center gap-4 p-5">
          <div className="relative h-60 w-60">
            {/* Pointer */}
            <div className="absolute -top-2 left-1/2 z-10 h-0 w-0 -translate-x-1/2 border-x-[10px] border-t-[18px] border-x-transparent border-t-amber-300 drop-shadow" />
            <svg
              viewBox="0 0 200 200"
              className="h-full w-full drop-shadow-xl"
              style={{
                transform: `rotate(${rotation}deg)`,
                transition: spinning ? 'transform 3.1s cubic-bezier(0.14, 0.85, 0.22, 1)' : 'none',
              }}
            >
              {WHEEL_PRIZES.map((prize, idx) => {
                const startA = ((idx * sliceDeg - 90) * Math.PI) / 180;
                const endA = (((idx + 1) * sliceDeg - 90) * Math.PI) / 180;
                const x1 = 100 + 96 * Math.cos(startA);
                const y1 = 100 + 96 * Math.sin(startA);
                const x2 = 100 + 96 * Math.cos(endA);
                const y2 = 100 + 96 * Math.sin(endA);
                const midA = ((idx * sliceDeg + sliceDeg / 2 - 90) * Math.PI) / 180;
                const tx = 100 + 62 * Math.cos(midA);
                const ty = 100 + 62 * Math.sin(midA);
                return (
                  <g key={prize.id}>
                    <path
                      d={`M100,100 L${x1},${y1} A96,96 0 0,1 ${x2},${y2} Z`}
                      fill={prize.color}
                      stroke="#0f172a"
                      strokeWidth="2"
                    />
                    <text
                      x={tx}
                      y={ty}
                      fill="#ffffff"
                      fontSize="8.2"
                      fontWeight="bold"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      transform={`rotate(${idx * sliceDeg + sliceDeg / 2}, ${tx}, ${ty})`}
                    >
                      {prize.label}
                    </text>
                  </g>
                );
              })}
              <circle cx="100" cy="100" r="18" fill="#0f172a" stroke="#facc15" strokeWidth="3" />
            </svg>
          </div>

          {prizeLabel && (
            <div className="flex items-center gap-2 rounded-xl border border-amber-300/40 bg-amber-400/20 px-4 py-2 text-sm font-black text-amber-200 shadow-lg">
              <Sparkles className="h-4 w-4 text-amber-300" />
              Yutuq: {prizeLabel}!
            </div>
          )}
          {errMsg && <div className="text-xs font-bold text-rose-300">{errMsg}</div>}

          <button
            type="button"
            disabled={spinning}
            onClick={handleSpin}
            className="w-full rounded-xl bg-amber-400 py-2.5 text-sm font-extrabold text-slate-950 transition hover:bg-amber-300 disabled:opacity-50"
          >
            {spinning ? 'Aylanmoqda...' : `Aylantirish (${formatSom(WHEEL_SPIN_COST)})`}
          </button>
        </div>
      </div>
    </div>
  );
};
