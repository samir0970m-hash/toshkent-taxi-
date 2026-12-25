import React from 'react';
import { AlertTriangle, Lock, ShieldAlert, Sparkles, UtensilsCrossed } from 'lucide-react';
import { formatJailTimer } from '../game/prisonAndWorldRules';
import type { HudSnapshot } from '../game/types';

interface PrisonOverlayProps {
  hud: HudSnapshot;
  onClaimMeal: () => void;
  onAttemptEscape: () => void;
}

export const PrisonOverlay: React.FC<PrisonOverlayProps> = ({
  hud,
  onClaimMeal,
  onAttemptEscape,
}) => {
  if (hud.jailStage === 'none') return null;

  if (hud.jailStage === 'wanted') {
    return (
      <div
        data-testid="prison-wanted-banner"
        className="pointer-events-none fixed top-20 left-1/2 z-40 -translate-x-1/2 rounded-xl border-2 border-rose-500 px-5 py-2.5 shadow-2xl"
        style={{ backgroundColor: 'rgba(28, 8, 16, 0.94)' }}
      >
        <div className="flex items-center gap-2.5">
          <span className="h-3 w-3 rounded-full bg-rose-500 animate-ping" />
          <ShieldAlert className="h-5 w-5 text-sky-400" />
          <div>
            <div className="text-xs font-black tracking-wider text-rose-300 uppercase">
              QIDIRILMOQDA! · YPX Politsiya quvyapti
            </div>
            <div className="text-[11px] text-slate-200">{hud.jailCrimeLabel || 'Qonun buzilishi'}</div>
          </div>
          <span className="h-3 w-3 rounded-full bg-sky-400 animate-ping" />
        </div>
      </div>
    );
  }

  if (hud.jailStage === 'arresting' || hud.jailStage === 'transporting' || hud.jailStage === 'escorting') {
    const label =
      hud.jailStage === 'arresting'
        ? 'Qo‘llar orqaga qayirilib kishanlanmoqda... (Shiq!)'
        : hud.jailStage === 'transporting'
          ? 'Politsiya mashinasida Qamoqxonaga olib ketilmoqda...'
          : 'Qo‘riqchi kameraga olib bormoqda...';
    return (
      <div
        data-testid="prison-cutscene-banner"
        className="pointer-events-none fixed inset-x-0 bottom-24 z-40 flex justify-center px-4"
      >
        <div
          className="rounded-xl border-2 border-sky-400/80 px-6 py-3 text-center shadow-2xl"
          style={{ backgroundColor: 'rgba(9, 18, 36, 0.94)' }}
        >
          <div className="flex items-center justify-center gap-2 text-sm font-black text-amber-300">
            <Lock className="h-4 w-4 text-rose-400" />
            <span>{label}</span>
          </div>
          <div className="mt-1 text-xs text-slate-300">
            {hud.jailCrimeLabel} · Jazo muddati: {hud.jailSeverity === 'serious' ? '5 daqiqa' : '1 daqiqa'}
          </div>
        </div>
      </div>
    );
  }

  if (hud.jailStage === 'released') {
    return (
      <div
        data-testid="prison-released-banner"
        className="pointer-events-none fixed top-24 left-1/2 z-40 -translate-x-1/2 rounded-xl border-2 border-emerald-400 px-6 py-3 text-center shadow-2xl"
        style={{ backgroundColor: 'rgba(6, 36, 26, 0.95)' }}
      >
        <div className="flex items-center justify-center gap-2 text-base font-black text-emerald-300">
          <Sparkles className="h-5 w-5 text-amber-300 animate-spin" />
          <span>OZODLIK! Kamera eshigi ochildi!</span>
        </div>
        <div className="text-xs text-emerald-100 mt-0.5">Qonunga rioya qiling va yaxshi haydang.</div>
      </div>
    );
  }

  // jailed
  const mealReady = hud.jailMealCooldownSec <= 0;
  return (
    <div
      data-testid="prison-jailed-panel"
      className="fixed bottom-6 left-1/2 z-40 w-[92vw] max-w-md -translate-x-1/2 rounded-2xl border-2 border-rose-500/80 p-4 text-white shadow-2xl"
      style={{ backgroundColor: 'rgba(13, 18, 30, 0.96)' }}
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-rose-400">
            <Lock className="h-4 w-4" />
            <span>Qamoqxona · {hud.jailSeverity === 'serious' ? 'Og‘ir jinoyat' : 'Kichik huquqbuzarlik'}</span>
          </div>
          <div className="text-[11px] text-slate-300 mt-0.5">{hud.jailCrimeLabel}</div>
        </div>
        <div className="rounded-xl bg-slate-900 border border-rose-400/50 px-3 py-1.5 text-center">
          <div className="text-[9px] uppercase text-slate-400">Qolgan vaqt</div>
          <div className="font-mono text-xl font-black text-amber-300 tabular-nums">
            {formatJailTimer(hud.jailRemainingSec)}
          </div>
        </div>
      </div>

      {hud.jailEscapeAlert && (
        <div className="mt-2.5 flex items-center gap-2 rounded-lg bg-rose-600/30 border border-rose-400 px-3 py-1.5 text-xs font-bold text-rose-200 animate-pulse">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>Qo‘riqchilar yugurib kelmoqda! Qochish taqiqlangan (+20s)!</span>
        </div>
      )}

      <div className="mt-2.5 text-[10px] text-amber-200/90 bg-amber-500/10 border border-amber-400/30 rounded-lg px-2.5 py-1.5">
        Cheklov: qamoqda o‘tirgan vaqtda ish, biznes va pul yig‘ish mumkin emas.
      </div>

      <div className="mt-3 flex gap-2">
        <button
          type="button"
          data-testid="prison-meal-btn"
          disabled={!mealReady}
          onClick={onClaimMeal}
          className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-700 disabled:text-slate-400 px-3 py-2 text-xs font-black text-slate-950 cursor-pointer"
        >
          <UtensilsCrossed className="h-3.5 w-3.5" />
          <span>{mealReady ? `Kunlik ovqat (${hud.jailMealsClaimed})` : `Ovqat (${Math.ceil(hud.jailMealCooldownSec)}s)`}</span>
        </button>
        <button
          type="button"
          data-testid="prison-escape-btn"
          onClick={onAttemptEscape}
          className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-rose-600/80 hover:bg-rose-500 border border-rose-300/40 px-3 py-2 text-xs font-bold text-white cursor-pointer"
        >
          <AlertTriangle className="h-3.5 w-3.5" />
          <span>Qochishga urinish</span>
        </button>
      </div>
    </div>
  );
};
