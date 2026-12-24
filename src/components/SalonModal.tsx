import { useEffect, useRef, useState } from 'react';
import { RotateCw, Scissors, Sparkles, X } from 'lucide-react';
import { OUTFITS } from '../game/data';
import { SALON_FACE_CARE_COST } from '../game/lifeSimCatalog';
import { formatSom } from '../game/rules';
import {
  FACE_SHAPES,
  HAIR_COLORS,
  HAIR_STYLES,
  SKIN_TONES,
} from '../game/worldExpansionCatalog';
import type { AvatarCustomization, OutfitId, SaveState } from '../game/types';

interface SalonModalProps {
  save: SaveState;
  value: AvatarCustomization;
  onChangeAvatar: (next: AvatarCustomization) => void;
  onSelectOutfit: (outfitId: OutfitId) => void;
  onBuyFaceCare: () => void;
  onOrbitToggle: (active: boolean) => void;
  onClose: () => void;
}

export function SalonModal({
  save,
  value,
  onChangeAvatar,
  onSelectOutfit,
  onBuyFaceCare,
  onOrbitToggle,
  onClose,
}: SalonModalProps) {
  const [orbit, setOrbit] = useState(true);
  const [flash, setFlash] = useState(false);
  const orbitRef = useRef(onOrbitToggle);
  orbitRef.current = onOrbitToggle;

  useEffect(() => {
    orbitRef.current(true);
    return () => orbitRef.current(false);
  }, []);

  const triggerUpdate = (next: AvatarCustomization) => {
    onChangeAvatar(next);
    setFlash(true);
    window.setTimeout(() => setFlash(false), 320);
  };

  return (
    <div
      className="fixed inset-y-4 right-4 z-50 w-[min(92vw,370px)] rounded-2xl border border-pink-400/40 bg-[#0d1726]/95 text-white shadow-2xl flex flex-col overflow-hidden"
      role="dialog"
      aria-label="Sartaroshxona va Go‘zallik saloni"
      data-testid="salon-modal"
    >
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/10 bg-gradient-to-r from-pink-500/20 to-transparent">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-pink-500/20 border border-pink-400/40 flex items-center justify-center text-pink-300">
            <Scissors className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold leading-tight">Sartaroshxona · Salon</h2>
            <p className="text-[11px] text-slate-300">3D ko‘rinish darhol yangilanadi</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Yopish"
          className="w-8 h-8 rounded-lg hover:bg-white/10 text-slate-300 flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {flash && (
          <div className="rounded-lg border border-pink-400/60 bg-pink-500/20 px-3 py-1.5 text-center text-xs font-bold text-pink-200">
            Yangi qiyofa 3D modelda qo‘llandi!
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            const next = !orbit;
            setOrbit(next);
            onOrbitToggle(next);
          }}
          className={`w-full py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer ${
            orbit
              ? 'border-pink-400/60 bg-pink-500/20 text-pink-200'
              : 'border-white/15 bg-slate-900 text-slate-300'
          }`}
        >
          <RotateCw className="w-3.5 h-3.5" />
          <span>{orbit ? 'Oyna atrofida aylanish: Faol' : 'Oyna atrofida aylanish: O‘chiq'}</span>
        </button>

        {/* Hair Style */}
        <div className="space-y-1.5">
          <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-pink-300">
            Soch turmagi
          </h3>
          <div className="grid grid-cols-2 gap-1.5">
            {HAIR_STYLES.map((hs) => (
              <button
                key={hs.id}
                type="button"
                onClick={() => triggerUpdate({ ...value, hairStyle: hs.id })}
                className={`px-2.5 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
                  value.hairStyle === hs.id
                    ? 'border-pink-400 bg-pink-500/25 text-white'
                    : 'border-white/10 bg-slate-900 text-slate-300 hover:border-white/25'
                }`}
              >
                {hs.label}
              </button>
            ))}
          </div>
        </div>

        {/* Hair Color */}
        <div className="space-y-1.5">
          <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-pink-300">
            Soch rangi
          </h3>
          <div className="flex flex-wrap gap-2">
            {HAIR_COLORS.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => triggerUpdate({ ...value, hairColor: hex })}
                className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                  value.hairColor === hex ? 'border-white scale-110' : 'border-white/20'
                }`}
                style={{ backgroundColor: hex }}
                aria-label={`Soch rangi ${hex}`}
              />
            ))}
          </div>
        </div>

        {/* Face Shape & Skin Tone */}
        <div className="space-y-1.5">
          <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
            Yuz tuzilishi va teri rangi
          </h3>
          <div className="grid grid-cols-3 gap-1.5">
            {FACE_SHAPES.map((fs) => (
              <button
                key={fs.id}
                type="button"
                onClick={() => triggerUpdate({ ...value, faceShape: fs.id })}
                className={`px-2 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                  value.faceShape === fs.id
                    ? 'border-amber-400 bg-amber-500/20 text-white'
                    : 'border-white/10 bg-slate-900 text-slate-300'
                }`}
              >
                {fs.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {SKIN_TONES.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => triggerUpdate({ ...value, skinTone: hex })}
                className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                  value.skinTone === hex ? 'border-amber-300 scale-110' : 'border-white/20'
                }`}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        </div>

        {/* Facial Care */}
        <button
          type="button"
          disabled={Boolean(save.facialCare) || save.money < SALON_FACE_CARE_COST}
          onClick={onBuyFaceCare}
          className={`w-full py-2.5 px-3 rounded-xl border text-xs font-extrabold flex items-center justify-between cursor-pointer ${
            save.facialCare
              ? 'border-emerald-400/50 bg-emerald-950/50 text-emerald-300 cursor-default'
              : save.money >= SALON_FACE_CARE_COST
                ? 'border-pink-400/60 bg-pink-500/25 hover:bg-pink-500/35 text-white'
                : 'border-white/10 bg-slate-900 text-slate-500 cursor-not-allowed'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-pink-300" />
            <span>Yuz parvarishi (Glow)</span>
          </span>
          <span className="font-mono">
            {save.facialCare ? 'Faol' : formatSom(SALON_FACE_CARE_COST)}
          </span>
        </button>

        {/* Quick Outfit Switch */}
        <div className="space-y-1.5">
          <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-sky-300">
            Kiyim-kechak
          </h3>
          <div className="grid grid-cols-2 gap-1.5">
            {OUTFITS.slice(0, 6).map((o) => {
              const owned = (save.ownedOutfits ?? ['classic_dark']).includes(o.id);
              const active = save.activeOutfit === o.id;
              return (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => onSelectOutfit(o.id)}
                  className={`px-2 py-2 rounded-lg border text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer ${
                    active
                      ? 'border-[#facc15] bg-amber-500/20 text-white'
                      : 'border-white/10 bg-slate-900 text-slate-300'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full shrink-0 border border-white/30"
                    style={{ backgroundColor: o.cssSwatch }}
                  />
                  <span className="truncate">{o.name}</span>
                  {!owned && <span className="ml-auto text-[9px] text-[#facc15]">{Math.round(o.price / 1000)}k</span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
