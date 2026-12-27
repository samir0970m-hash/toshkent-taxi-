import { useState } from 'react';
import type { User } from 'firebase/auth';
import { ArrowLeft, ArrowRight, Check, Play, ShieldCheck, Sparkles, User as UserIcon } from 'lucide-react';
import {
  PLAYER_AGE_MAX,
  PLAYER_AGE_MIN,
  PLAYER_NAME_MAX,
  PLAYER_NAME_MIN,
  getAgeGroupLabelUz,
  getCharacterLabelUz,
  isKidAge,
  normalizePlayerName,
  validatePlayerAge,
  validatePlayerName,
  type CharacterGender,
} from '../game/profileRules';
import { CharacterPreview3D } from './CharacterPreview3D';

export type OnboardingStep = 'login' | 'gender' | 'name' | 'confirm';

interface AuthOnboardingModalProps {
  authReady: boolean;
  firebaseUser: User | null;
  initialName?: string;
  initialGender?: CharacterGender;
  initialAge?: number;
  busy?: boolean;
  errorMsg?: string | null;
  onGoogleLogin: () => void;
  onCompleteProfile: (name: string, gender: CharacterGender, age: number) => void;
  onSkipGuest: () => void;
}

export function AuthOnboardingModal({
  authReady,
  firebaseUser,
  initialName = '',
  initialGender = 'male',
  initialAge = 18,
  busy = false,
  errorMsg = null,
  onGoogleLogin,
  onCompleteProfile,
  onSkipGuest,
}: AuthOnboardingModalProps) {
  const [step, setStep] = useState<OnboardingStep>(firebaseUser ? 'gender' : 'login');
  const [gender, setGender] = useState<CharacterGender>(initialGender);
  const [ageInput, setAgeInput] = useState<string>(String(initialAge));
  const [nameInput, setNameInput] = useState<string>(
    initialName || (firebaseUser?.displayName ? normalizePlayerName(firebaseUser.displayName) : ''),
  );
  const [localError, setLocalError] = useState<string | null>(null);

  const parsedAge = Number(ageInput);
  const safeAge = Number.isFinite(parsedAge) ? Math.max(PLAYER_AGE_MIN, Math.min(PLAYER_AGE_MAX, Math.round(parsedAge))) : 18;
  const kidMode = isKidAge(safeAge);

  const activeStep: OnboardingStep = !firebaseUser && step !== 'login' ? 'login' : firebaseUser && step === 'login' ? 'gender' : step;

  const handleNextName = () => {
    const check = validatePlayerName(nameInput);
    if (!check.ok) {
      setLocalError(check.reason ?? 'Ism noto‘g‘ri.');
      return;
    }
    const ageCheck = validatePlayerAge(ageInput);
    if (!ageCheck.ok) {
      setLocalError(ageCheck.reason ?? 'Yosh noto‘g‘ri.');
      return;
    }
    setLocalError(null);
    setStep('confirm');
  };

  return (
    <div
      data-testid="auth-onboarding-overlay"
      className="fixed inset-0 z-40 flex items-center justify-center bg-gradient-to-b from-[#040914]/70 via-[#071123]/65 to-[#040914]/88 p-4 backdrop-blur-[3px]"
    >
      <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-sky-400/35 bg-[#081224]/92 text-white shadow-[0_0_80px_rgba(14,165,233,0.22)]">
        <div className="h-1 w-full bg-gradient-to-r from-sky-400 via-amber-300 to-fuchsia-400" />

        {activeStep === 'login' && (
          <div className="flex flex-col items-center px-6 py-9 text-center sm:px-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/35 bg-sky-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-sky-300">
              <Sparkles className="h-3.5 w-3.5" />
              O‘zbekiston & Ispaniya 3D
            </div>
            <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">
              TOSHKENT <span className="text-amber-300">TAXI 3D</span>
            </h1>
            <p className="mt-2.5 max-w-md text-xs text-slate-300 sm:text-sm">
              Haqiqiy 3D avtomobillar, Istirohat bog‘i, Toshkent · Samarqand · Buxoro · Xiva · Ispaniya va Google bulutli saqlash!
            </p>

            <button
              type="button"
              data-testid="google-signin-btn"
              disabled={!authReady || busy}
              onClick={onGoogleLogin}
              className="mt-7 inline-flex w-full max-w-sm items-center justify-center gap-3 rounded-2xl border border-white/20 bg-white px-6 py-3.5 text-sm font-black tracking-wide text-slate-900 shadow-lg transition hover:scale-[1.02] hover:bg-amber-200 disabled:opacity-50 cursor-pointer"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
                <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
              </svg>
              {busy ? 'Kirilmoqda...' : 'CONTINUE WITH GOOGLE'}
            </button>

            <button
              type="button"
              data-testid="skip-guest-btn"
              onClick={onSkipGuest}
              className="mt-3 text-xs font-semibold text-slate-400 underline-offset-4 transition hover:text-sky-300 hover:underline cursor-pointer"
            >
              Hozircha kirishsiz davom etish
            </button>

            <div className="mt-5 inline-flex items-center gap-1.5 text-[11px] text-emerald-300/85">
              <ShieldCheck className="h-3.5 w-3.5" />
              Pul, mashinalar, uylar va yoshingiz Google akkauntda xavfsiz saqlanadi
            </div>

            {errorMsg && (
              <div className="mt-3 rounded-xl border border-rose-500/40 bg-rose-950/60 px-4 py-2 text-xs text-rose-200">
                {errorMsg}
              </div>
            )}
          </div>
        )}

        {activeStep === 'gender' && (
          <div className="px-6 py-6 sm:px-8">
            <div className="text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-sky-300">
                1 / 3 · Personaj tanlash
              </p>
              <h2 className="mt-1.5 text-xl font-black tracking-tight sm:text-2xl">
                O‘YINDA QAYSI PERSONAJ BO‘LISHNI XOHLAYSIZ?
              </h2>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {(['male', 'female'] as CharacterGender[]).map((g) => {
                const selected = gender === g;
                return (
                  <button
                    key={g}
                    type="button"
                    data-testid={`select-gender-${g}`}
                    onClick={() => setGender(g)}
                    className={`relative flex flex-col items-center rounded-2xl border p-3 transition cursor-pointer ${
                      selected
                        ? 'border-sky-400 bg-sky-500/12 shadow-[0_0_28px_rgba(56,189,248,0.28)]'
                        : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                    }`}
                  >
                    {selected && (
                      <span className="absolute right-3 top-3 inline-flex h-6 w-6 items-center justify-center rounded-full bg-sky-400 text-slate-950">
                        <Check className="h-3.5 w-3.5 stroke-[3]" />
                      </span>
                    )}
                    <CharacterPreview3D gender={g} anim="Walk" active={selected} height={210} />
                    <div className="mt-2 text-base font-black tracking-wide">
                      {g === 'male' ? 'O‘G‘IL BOLA' : 'QIZ BOLA'}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                data-testid="gender-next-btn"
                onClick={() => {
                  if (!nameInput && firebaseUser?.displayName) {
                    setNameInput(normalizePlayerName(firebaseUser.displayName));
                  }
                  setStep('name');
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-300 px-6 py-2.5 text-sm font-black text-slate-950 transition hover:bg-amber-200 cursor-pointer"
              >
                Davom etish
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {activeStep === 'name' && (
          <div className="px-6 py-7 sm:px-9">
            <p className="text-center text-[11px] font-bold uppercase tracking-[0.2em] text-sky-300">
              2 / 3 · Ism va yosh
            </p>
            <h2 className="mt-1.5 text-center text-xl font-black tracking-tight sm:text-2xl">
              ISMINGIZ VA YOSHINGIZNI KIRITING
            </h2>
            <p className="mt-1 text-center text-xs text-slate-400">
              12 yosh va undan kichiklar uchun o‘yinda kichkina bola personaji beriladi.
            </p>

            <div className="mx-auto mt-6 max-w-sm space-y-4">
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  O‘yindagi ism ({PLAYER_NAME_MIN}–{PLAYER_NAME_MAX})
                </label>
                <div className="relative">
                  <UserIcon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-300" />
                  <input
                    type="text"
                    data-testid="player-name-input"
                    value={nameInput}
                    maxLength={PLAYER_NAME_MAX}
                    onChange={(e) => {
                      setNameInput(e.target.value);
                      setLocalError(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleNextName();
                    }}
                    placeholder="Masalan: Samir_UZ"
                    className="w-full rounded-xl border border-sky-400/40 bg-[#040a17] py-3 pl-10 pr-4 text-sm font-bold text-white outline-none focus:border-amber-300"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Yoshingiz ({PLAYER_AGE_MIN}–{PLAYER_AGE_MAX})
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    data-testid="player-age-input"
                    min={PLAYER_AGE_MIN}
                    max={PLAYER_AGE_MAX}
                    value={ageInput}
                    onChange={(e) => {
                      setAgeInput(e.target.value);
                      setLocalError(null);
                    }}
                    className="w-28 rounded-xl border border-sky-400/40 bg-[#040a17] px-3.5 py-2.5 text-center text-sm font-black text-white outline-none focus:border-amber-300"
                  />
                  <div
                    className={`flex-1 rounded-xl border px-3 py-2 text-xs font-bold ${
                      kidMode
                        ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200'
                        : 'border-sky-400/35 bg-sky-500/10 text-sky-200'
                    }`}
                  >
                    {getAgeGroupLabelUz(safeAge)}
                  </div>
                </div>
              </div>

              {localError && <div className="text-xs font-semibold text-rose-300">{localError}</div>}
            </div>

            <div className="mt-7 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep('gender')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-slate-200 hover:bg-white/10 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                Orqaga
              </button>
              <button
                type="button"
                data-testid="name-next-btn"
                onClick={handleNextName}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-300 px-6 py-2.5 text-sm font-black text-slate-950 transition hover:bg-amber-200 cursor-pointer"
              >
                Tasdiqlash
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {activeStep === 'confirm' && (
          <div className="px-6 py-7 text-center sm:px-9">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-300">
              3 / 3 · Tayyor!
            </p>
            <h2 className="mt-1.5 text-2xl font-black tracking-tight">
              {normalizePlayerName(nameInput)}
            </h2>
            <p className="text-xs text-slate-300">
              {getCharacterLabelUz(gender)} · {safeAge} yosh · {getAgeGroupLabelUz(safeAge)}
            </p>

            <div
              className="mx-auto mt-3 max-w-xs transition-transform"
              style={{ transform: kidMode ? 'scale(0.82)' : 'scale(1)' }}
            >
              <CharacterPreview3D gender={gender} anim="Idle" active height={220} />
            </div>

            {errorMsg && (
              <div className="mt-2 rounded-xl border border-rose-500/40 bg-rose-950/60 px-4 py-2 text-xs text-rose-200">
                {errorMsg}
              </div>
            )}

            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setStep('name')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-xs font-bold text-slate-200 hover:bg-white/10 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                Tahrirlash
              </button>
              <button
                type="button"
                data-testid="start-game-confirm-btn"
                disabled={busy}
                onClick={() => onCompleteProfile(normalizePlayerName(nameInput), gender, safeAge)}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-sky-400 px-8 py-3 text-sm font-black tracking-wide text-slate-950 shadow-[0_0_24px_rgba(52,211,153,0.4)] transition hover:scale-[1.03] disabled:opacity-60 cursor-pointer"
              >
                <Play className="h-4 w-4 fill-slate-950" />
                {busy ? 'Saqlanmoqda...' : 'START GAME'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
