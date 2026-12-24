import React, { useEffect, useRef, useState } from 'react';
import { Palette, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatSom } from '../game/rules';

interface ArtStudioModalProps {
  soldCount: number;
  onSellArt: (strokeScore: number) => { earned: number; xpEarned: number };
  onClose: () => void;
}

const BRUSH_COLORS = ['#f8fafc', '#facc15', '#38bdf8', '#22c55e', '#f97316', '#ec4899', '#ef4444', '#a78bfa'];

export const ArtStudioModal: React.FC<ArtStudioModalProps> = ({ soldCount, onSellArt, onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const [color, setColor] = useState(BRUSH_COLORS[1]);
  const [size, setSize] = useState(6);
  const [strokes, setStrokes] = useState(0);
  const [saleBanner, setSaleBanner] = useState<string | null>(null);

  useEffect(() => {
    const c = canvasRef.current;
    const ctx = c?.getContext('2d');
    if (c && ctx) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, c.width, c.height);
    }
  }, []);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current!;
    const rect = c.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * c.width,
      y: ((e.clientY - rect.top) / rect.height) * c.height,
    };
  };

  const handleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    drawingRef.current = true;
    lastPosRef.current = getCoords(e);
    setStrokes((s) => s + 1);
    setSaleBanner(null);
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    const prev = lastPosRef.current;
    const next = getCoords(e);
    if (ctx && prev) {
      ctx.strokeStyle = color;
      ctx.lineWidth = size;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(next.x, next.y);
      ctx.stroke();
    }
    lastPosRef.current = next;
  };

  const handleUp = () => {
    drawingRef.current = false;
    lastPosRef.current = null;
  };

  const handleClear = () => {
    const c = canvasRef.current;
    const ctx = c?.getContext('2d');
    if (c && ctx) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, c.width, c.height);
    }
    setStrokes(0);
    setSaleBanner(null);
  };

  const handleSell = () => {
    if (strokes < 1) return;
    const res = onSellArt(Math.min(10, strokes));
    setSaleBanner(`Sotildi! +${formatSom(res.earned)} · +${res.xpEarned} XP · +15 Moda`);
    handleClear();
    setSaleBanner(`Sotildi! +${formatSom(res.earned)} · +${res.xpEarned} XP · +15 Moda`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-pink-400/35 bg-slate-950/95 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Palette className="h-5 w-5 text-pink-300" />
            <div>
              <h2 className="text-base font-extrabold text-white">Rasm studiyasi</h2>
              <p className="text-[11px] text-slate-400">Sotilgan asarlar: {soldCount} ta</p>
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

        <div className="space-y-3 p-4">
          <canvas
            ref={canvasRef}
            width={480}
            height={260}
            onPointerDown={handleDown}
            onPointerMove={handleMove}
            onPointerUp={handleUp}
            onPointerLeave={handleUp}
            className="w-full cursor-crosshair touch-none rounded-xl border border-white/15 bg-slate-900"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {BRUSH_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setColor(hex)}
                  className={`h-6 w-6 rounded-full border-2 ${
                    color === hex ? 'scale-110 border-white' : 'border-white/20'
                  }`}
                  style={{ backgroundColor: hex }}
                  aria-label={hex}
                />
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              {[3, 6, 12].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  className={`rounded-lg px-2 py-1 text-[11px] font-bold ${
                    size === s ? 'bg-pink-400 text-slate-950' : 'bg-white/10 text-slate-300'
                  }`}
                >
                  {s}px
                </button>
              ))}
              <button
                type="button"
                onClick={handleClear}
                className="rounded-lg bg-white/10 p-1.5 text-slate-300 hover:bg-white/20"
                aria-label="Tozalash"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {saleBanner && (
            <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/20 px-3 py-2 text-center text-xs font-bold text-emerald-200">
              {saleBanner}
            </div>
          )}

          <button
            type="button"
            disabled={strokes < 1}
            onClick={handleSell}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-pink-400 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-pink-300 disabled:opacity-40"
          >
            <ShoppingBag className="h-4 w-4" /> Bozorda sotish
          </button>
        </div>
      </div>
    </div>
  );
};
