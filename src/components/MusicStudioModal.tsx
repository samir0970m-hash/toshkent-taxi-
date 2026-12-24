import React, { useEffect, useRef, useState } from 'react';
import { Music2, X } from 'lucide-react';
import { INSTRUMENT_SPECS } from '../game/worldExpansionCatalog';
import type { InstrumentId } from '../game/types';

interface MusicStudioModalProps {
  onMusicActiveChange: (active: boolean) => void;
  onClose: () => void;
}

interface NoteParticle {
  id: number;
  left: number;
  glyph: string;
}

export const MusicStudioModal: React.FC<MusicStudioModalProps> = ({
  onMusicActiveChange,
  onClose,
}) => {
  const [selectedId, setSelectedId] = useState<InstrumentId>('dutor');
  const [notes, setNotes] = useState<NoteParticle[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const noteIdRef = useRef(1);
  const idleTimerRef = useRef<number | null>(null);

  const spec = INSTRUMENT_SPECS.find((i) => i.id === selectedId) ?? INSTRUMENT_SPECS[0];
  const musicCbRef = useRef(onMusicActiveChange);
  musicCbRef.current = onMusicActiveChange;

  useEffect(() => {
    return () => {
      musicCbRef.current(false);
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      audioCtxRef.current?.close().catch(() => {});
    };
  }, []);

  const playNote = (freq: number) => {
    try {
      if (!audioCtxRef.current) {
        const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        audioCtxRef.current = new Ctx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') void ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = spec.wave;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.58);
    } catch {
      // ignore audio init error
    }

    const id = noteIdRef.current++;
    const glyph = id % 2 === 0 ? '♪' : '♫';
    const left = 15 + ((id * 19) % 70);
    setNotes((prev) => [...prev.slice(-10), { id, left, glyph }]);
    window.setTimeout(() => {
      setNotes((prev) => prev.filter((n) => n.id !== id));
    }, 1400);

    onMusicActiveChange(true);
    if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    idleTimerRef.current = window.setTimeout(() => onMusicActiveChange(false), 3200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-sky-400/35 bg-slate-950/95 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Music2 className="h-5 w-5 text-sky-300" />
            <div>
              <h2 className="text-base font-extrabold text-white">Musiqa Studiyasi</h2>
              <p className="text-[11px] text-slate-400">Chaling — atrofdagi odamlar tinglab qoladi</p>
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

        <div className="relative space-y-4 p-5">
          <div className="pointer-events-none absolute inset-x-0 top-2 h-16 overflow-hidden">
            {notes.map((n) => (
              <span
                key={n.id}
                className="absolute bottom-0 animate-bounce text-xl font-bold text-amber-300"
                style={{ left: `${n.left}%` }}
              >
                {n.glyph}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            {INSTRUMENT_SPECS.map((inst) => (
              <button
                key={inst.id}
                type="button"
                onClick={() => setSelectedId(inst.id)}
                className={`rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
                  inst.id === selectedId
                    ? 'border-sky-300 bg-sky-400/20 text-white'
                    : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {inst.name}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2">
            {spec.freqs.map((freq, idx) => (
              <button
                key={spec.labels[idx]}
                type="button"
                onClick={() => playNote(freq)}
                className="rounded-xl border border-white/15 py-5 text-sm font-black text-white shadow transition active:scale-95"
                style={{ background: `linear-gradient(180deg, ${spec.accent}44, ${spec.accent}18)` }}
              >
                {spec.labels[idx]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
