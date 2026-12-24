import React, { useEffect, useRef, useState } from 'react';
import { Gavel, PartyPopper, Trophy, X } from 'lucide-react';
import { AUCTION_LOTS } from '../game/worldExpansionCatalog';
import { formatSom } from '../game/rules';

interface AuctionModalProps {
  money: number;
  ownedLotIds: string[];
  onWinLot: (lotId: string, bidAmount: number) => boolean;
  onClose: () => void;
}

export const AuctionModal: React.FC<AuctionModalProps> = ({
  money,
  ownedLotIds,
  onWinLot,
  onClose,
}) => {
  const [lotIdx, setLotIdx] = useState(0);
  const lot = AUCTION_LOTS[lotIdx] ?? AUCTION_LOTS[0];

  const [currentBid, setCurrentBid] = useState(lot.startPrice);
  const [displayBid, setDisplayBid] = useState(lot.startPrice);
  const [highestBidder, setHighestBidder] = useState<'none' | 'player' | 'rival'>('none');
  const [secondsLeft, setSecondsLeft] = useState(14);
  const [resultMsg, setResultMsg] = useState<string | null>(null);
  const [wonBurst, setWonBurst] = useState(false);
  const displayRef = useRef(lot.startPrice);

  useEffect(() => {
    setCurrentBid(lot.startPrice);
    setDisplayBid(lot.startPrice);
    displayRef.current = lot.startPrice;
    setHighestBidder('none');
    setSecondsLeft(14);
    setResultMsg(null);
    setWonBurst(false);
  }, [lot]);

  // Smooth rapid number tween animation for live auction price
  useEffect(() => {
    let raf = 0;
    const startVal = displayRef.current;
    const targetVal = currentBid;
    const startTime = performance.now();
    const duration = 360;
    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(startVal + (targetVal - startVal) * eased);
      displayRef.current = val;
      setDisplayBid(val);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [currentBid]);

  // Countdown + occasional AI rival outbid
  useEffect(() => {
    if (resultMsg) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (highestBidder === 'player') {
            const ok = onWinLot(lot.id, currentBid);
            if (ok) {
              setWonBurst(true);
              setResultMsg(`Tabriklaymiz! "${lot.title}" sizga nasib etdi!`);
            } else {
              setResultMsg('Hisobingizda mablag‘ yetarli emas.');
            }
          } else {
            setResultMsg('Auksion tugadi — bu safar raqib g‘olib bo‘ldi.');
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [currentBid, highestBidder, lot, onWinLot, resultMsg]);

  const placeBid = (inc: number) => {
    if (resultMsg) return;
    const next = currentBid + inc;
    if (money < next) {
      setResultMsg('Bu narx uchun mablag‘ yetarli emas.');
      return;
    }
    setCurrentBid(next);
    setHighestBidder('player');
    setSecondsLeft((s) => Math.max(s, 7));

    // Rival may counter-bid briefly if bid is still low
    if (next < lot.startPrice + 90000 && Math.random() < 0.45) {
      window.setTimeout(() => {
        setCurrentBid((prev) => {
          if (prev !== next) return prev;
          setHighestBidder('rival');
          return prev + 15000;
        });
      }, 1100);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-amber-400/35 bg-slate-950/95 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Gavel className="h-5 w-5 text-amber-300" />
            <div>
              <h2 className="text-base font-extrabold text-white">Auksion uyi</h2>
              <p className="text-[11px] text-slate-400">Balans: {formatSom(money)}</p>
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

        <div className="space-y-4 p-5">
          <div className="flex flex-wrap gap-1.5">
            {AUCTION_LOTS.map((l, i) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLotIdx(i)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                  i === lotIdx
                    ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                    : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {l.title.split(' ').slice(0, 2).join(' ')}
                {ownedLotIds.includes(l.id) ? ' ✓' : ''}
              </button>
            ))}
          </div>

          <div
            className="rounded-2xl border border-white/15 p-4 text-center"
            style={{ background: `linear-gradient(135deg, ${lot.accent}22, rgba(15,23,42,0.9))` }}
          >
            <div className="text-sm font-extrabold text-white">{lot.title}</div>
            <p className="mt-1 text-xs text-slate-300">{lot.description}</p>
            <div className="mt-3 text-3xl font-black tabular-nums tracking-tight text-amber-300">
              {formatSom(displayBid)}
            </div>
            <div className="mt-1 text-[11px] font-semibold text-slate-300">
              {highestBidder === 'player'
                ? 'Siz yetakchisiz!'
                : highestBidder === 'rival'
                  ? 'Raqib narxni oshirdi'
                  : 'Boshlang‘ich narx'}{' '}
              · {secondsLeft}s qoldi
            </div>
          </div>

          {resultMsg ? (
            <div
              className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-xs font-bold ${
                wonBurst
                  ? 'border-emerald-400/40 bg-emerald-500/20 text-emerald-200'
                  : 'border-white/15 bg-white/5 text-slate-200'
              }`}
            >
              {wonBurst ? <PartyPopper className="h-4 w-4 text-amber-300" /> : <Trophy className="h-4 w-4" />}
              <span>{resultMsg}</span>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {[20000, 50000, 100000].map((inc) => (
                <button
                  key={inc}
                  type="button"
                  onClick={() => placeBid(inc)}
                  className="rounded-xl border border-amber-400/40 bg-amber-400/15 py-2.5 text-xs font-extrabold text-amber-200 transition hover:bg-amber-400 hover:text-slate-950"
                >
                  +{formatSom(inc).replace(' so‘m', '')}
                </button>
              ))}
            </div>
          )}

          {resultMsg && (
            <button
              type="button"
              onClick={() => {
                setCurrentBid(lot.startPrice);
                displayRef.current = lot.startPrice;
                setDisplayBid(lot.startPrice);
                setHighestBidder('none');
                setSecondsLeft(14);
                setResultMsg(null);
                setWonBurst(false);
              }}
              className="w-full rounded-xl bg-amber-400 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300"
            >
              Qayta boshlash
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
