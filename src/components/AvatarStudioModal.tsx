import React, { useEffect } from 'react';
import { Check, RotateCw, Sparkles, X } from 'lucide-react';
import {
  BODY_BUILDS,
  DEFAULT_AVATAR_CUSTOM,
  FACE_SHAPES,
  HAIR_COLORS,
  HAIR_STYLES,
  SKIN_TONES,
  TATTOO_OPTIONS,
} from '../game/worldExpansionCatalog';
import type { AvatarCustomization } from '../game/types';

interface AvatarStudioModalProps {
  value: AvatarCustomization;
  styleScore: number;
  onChange: (next: AvatarCustomization) => void;
  onOrbitToggle: (active: boolean) => void;
  onClose: () => void;
}

export const AvatarStudioModal: React.FC<AvatarStudioModalProps> = ({
  value,
  styleScore,
  onChange,
  onOrbitToggle,
  onClose,
}) => {
  const custom = value ?? DEFAULT_AVATAR_CUSTOM;
  const orbitRef = React.useRef(onOrbitToggle);
  orbitRef.current = onOrbitToggle;

  useEffect(() => {
    orbitRef.current(true);
    return () => orbitRef.current(false);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-end p-4 sm:p-6">
      <div className="pointer-events-auto flex max-h-[86vh] w-full max-w-sm flex-col overflow-hidden rounded-2xl border border-amber-400/35 bg-slate-950/92 text-slate-100 shadow-2xl backdrop-blur-md">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-300" />
            <div>
              <h2 className="text-sm font-extrabold text-white">Xarakter Studiyasi</h2>
              <p className="text-[11px] text-amber-300">Moda balli: {styleScore} ⭐</p>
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

        <div className="flex-1 space-y-4 overflow-y-auto p-4 text-xs">
          <div className="flex items-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-500/10 px-3 py-2 text-[11px] text-cyan-200">
            <RotateCw className="h-3.5 w-3.5 animate-spin" style={{ animationDuration: '6s' }} />
            <span>Kamera xarakteringiz atrofida aylanmoqda</span>
          </div>

          <div>
            <div className="mb-1.5 font-bold uppercase tracking-wider text-slate-400">Yuz shakli</div>
            <div className="grid grid-cols-3 gap-1.5">
              {FACE_SHAPES.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onChange({ ...custom, faceShape: f.id })}
                  className={`rounded-lg border py-1.5 font-semibold transition ${
                    custom.faceShape === f.id
                      ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 font-bold uppercase tracking-wider text-slate-400">Soch / Bosh kiyim</div>
            <div className="grid grid-cols-2 gap-1.5">
              {HAIR_STYLES.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => onChange({ ...custom, hairStyle: h.id })}
                  className={`rounded-lg border py-1.5 font-semibold transition ${
                    custom.hairStyle === h.id
                      ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {h.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 font-bold uppercase tracking-wider text-slate-400">Soch rangi</div>
            <div className="flex flex-wrap gap-2">
              {HAIR_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => onChange({ ...custom, hairColor: hex })}
                  className={`h-7 w-7 rounded-full border-2 transition ${
                    custom.hairColor === hex ? 'scale-110 border-amber-300' : 'border-white/20'
                  }`}
                  style={{ backgroundColor: hex }}
                  aria-label={hex}
                />
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 font-bold uppercase tracking-wider text-slate-400">Teri rangi</div>
            <div className="flex flex-wrap gap-2">
              {SKIN_TONES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => onChange({ ...custom, skinTone: hex })}
                  className={`h-7 w-7 rounded-full border-2 transition ${
                    custom.skinTone === hex ? 'scale-110 border-amber-300' : 'border-white/20'
                  }`}
                  style={{ backgroundColor: hex }}
                  aria-label={hex}
                />
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 font-bold uppercase tracking-wider text-slate-400">Tana tuzilishi</div>
            <div className="grid grid-cols-3 gap-1.5">
              {BODY_BUILDS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => onChange({ ...custom, bodyBuild: b.id })}
                  className={`rounded-lg border py-1.5 font-semibold transition ${
                    custom.bodyBuild === b.id
                      ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 font-bold uppercase tracking-wider text-slate-400">Tatu (+35 moda balli)</div>
            <div className="grid grid-cols-2 gap-1.5">
              {TATTOO_OPTIONS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onChange({ ...custom, tattoo: t.id })}
                  className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 font-semibold transition ${
                    custom.tattoo === t.id
                      ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: t.swatch }} />
                  <span>{t.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            onClick={onClose}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-400 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300"
          >
            <Check className="h-4 w-4" /> Saqlash va qaytish
          </button>
        </div>
      </div>
    </div>
  );
};
