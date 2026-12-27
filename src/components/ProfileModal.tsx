import { useState } from 'react';
import { CheckCircle2, Cloud, Download, LogOut, Save, ShieldCheck, User as UserIcon, X } from 'lucide-react';
import {
  PLAYER_AGE_MAX,
  PLAYER_AGE_MIN,
  PLAYER_NAME_MAX,
  formatShortPlayerId,
  getAgeGroupLabelUz,
  getCharacterLabelUz,
  isKidAge,
  validatePlayerAge,
  validatePlayerName,
  type CharacterGender,
} from '../game/profileRules';

interface ProfileModalProps {
  userId: string;
  googleEmail: string | null;
  photoURL: string | null;
  playerName: string;
  characterType: CharacterGender;
  playerAge: number;
  isGoogleLinked: boolean;
  cloudSyncedLabel?: string;
  onSaveProfile: (nextName: string, nextGender: CharacterGender, nextAge: number) => Promise<void>;
  onSyncCloudNow?: () => Promise<void>;
  onExportCharacterGlb: (gender: CharacterGender) => void;
  onLogout: () => void;
  onGoogleLogin: () => void;
  onClose: () => void;
}

export function ProfileModal({
  userId,
  googleEmail,
  photoURL,
  playerName,
  characterType,
  playerAge,
  isGoogleLinked,
  cloudSyncedLabel,
  onSaveProfile,
  onSyncCloudNow,
  onExportCharacterGlb,
  onLogout,
  onGoogleLogin,
  onClose,
}: ProfileModalProps) {
  const [nameDraft, setNameDraft] = useState(playerName);
  const [genderDraft, setGenderDraft] = useState<CharacterGender>(characterType);
  const [ageDraft, setAgeDraft] = useState<string>(String(playerAge));
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const numericAge = Number(ageDraft);
  const safeAge = Number.isFinite(numericAge)
    ? Math.max(PLAYER_AGE_MIN, Math.min(PLAYER_AGE_MAX, Math.round(numericAge)))
    : playerAge;
  const kidMode = isKidAge(safeAge);

  const handleSave = async () => {
    const check = validatePlayerName(nameDraft);
    if (!check.ok) {
      setErr(check.reason ?? 'Ism noto‘g‘ri.');
      return;
    }
    const ageCheck = validatePlayerAge(ageDraft);
    if (!ageCheck.ok) {
      setErr(ageCheck.reason ?? 'Yosh noto‘g‘ri.');
      return;
    }
    setErr(null);
    setSaving(true);
    try {
      await onSaveProfile(nameDraft.trim(), genderDraft, ageCheck.age ?? 18);
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 1800);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Saqlashda xatolik yuz berdi.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      data-testid="profile-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-sky-400/35 bg-[#0a1426] text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <UserIcon className="h-5 w-5 text-sky-300" />
            <h2 className="text-base font-black tracking-tight">O‘yinchi profili</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="rounded-lg bg-white/10 p-1.5 text-slate-300 hover:bg-white/20 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
            {photoURL ? (
              <img
                src={photoURL}
                alt={playerName}
                className="h-14 w-14 rounded-full border-2 border-sky-400/70 object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-sky-400/70 bg-sky-500/20 text-xl font-black text-sky-200">
                {(playerName[0] ?? 'O').toUpperCase()}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="truncate text-base font-black">{playerName}</div>
              <div className="text-[11px] font-bold text-amber-300">
                ID: {formatShortPlayerId(userId)} · {playerAge} yosh · {getCharacterLabelUz(characterType)}
              </div>
              <div className="mt-0.5 flex items-center gap-1 text-[11px] text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  {isGoogleLinked
                    ? `Google ulangan (${googleEmail ?? 'tasdiqlangan'})`
                    : 'Mahalliy rejim (Google ulansa bulutda saqlanadi)'}
                </span>
              </div>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              O‘yindagi ism
            </label>
            <input
              type="text"
              data-testid="profile-name-input"
              maxLength={PLAYER_NAME_MAX}
              value={nameDraft}
              onChange={(e) => {
                setNameDraft(e.target.value);
                setErr(null);
              }}
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#050b18] px-3.5 py-2.5 text-sm font-bold text-white outline-none focus:border-sky-400"
            />
          </div>

          {/* Age input */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Yoshingiz (12 yosh va undan kichik = Kichkina bola 3D)
            </label>
            <div className="mt-1.5 flex items-center gap-2.5">
              <input
                type="number"
                data-testid="profile-age-input"
                min={PLAYER_AGE_MIN}
                max={PLAYER_AGE_MAX}
                value={ageDraft}
                onChange={(e) => {
                  setAgeDraft(e.target.value);
                  setErr(null);
                }}
                className="w-24 rounded-xl border border-white/15 bg-[#050b18] px-3 py-2 text-center text-sm font-black text-white outline-none focus:border-sky-400"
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

          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              3D Personaj turi
            </label>
            <div className="mt-1.5 grid grid-cols-2 gap-2.5">
              {(['male', 'female'] as CharacterGender[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  data-testid={`profile-gender-${g}`}
                  onClick={() => setGenderDraft(g)}
                  className={`rounded-xl border px-3 py-2.5 text-xs font-black transition cursor-pointer ${
                    genderDraft === g
                      ? 'border-sky-400 bg-sky-500/20 text-sky-100'
                      : 'border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/25'
                  }`}
                >
                  {getCharacterLabelUz(g)}
                </button>
              ))}
            </div>
          </div>

          {err && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-950/60 px-3 py-2 text-xs text-rose-200">
              {err}
            </div>
          )}

          {savedNotice && (
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              Profil va yoshingiz saqlandi!
            </div>
          )}

          <div className="flex gap-2">
            <button
              type="button"
              data-testid="profile-save-btn"
              disabled={saving}
              onClick={() => void handleSave()}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-300 py-2.5 text-xs font-black text-slate-950 hover:bg-amber-200 disabled:opacity-50 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Saqlanmoqda...' : 'Saqlash'}
            </button>
            {isGoogleLinked && onSyncCloudNow && (
              <button
                type="button"
                disabled={syncing}
                onClick={async () => {
                  setSyncing(true);
                  await onSyncCloudNow();
                  setSyncing(false);
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-sky-400/40 bg-sky-500/15 px-3 py-2.5 text-xs font-bold text-sky-200 hover:bg-sky-500/25 cursor-pointer"
              >
                <Cloud className="h-4 w-4" />
                {syncing ? '...' : 'Bulut'}
              </button>
            )}
            <button
              type="button"
              data-testid="profile-export-glb-btn"
              onClick={() => onExportCharacterGlb(genderDraft)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3 py-2.5 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              GLB
            </button>
          </div>

          {cloudSyncedLabel && (
            <div className="text-center text-[11px] text-emerald-300/80">{cloudSyncedLabel}</div>
          )}

          <div className="border-t border-white/10 pt-3">
            {isGoogleLinked ? (
              <button
                type="button"
                data-testid="profile-logout-btn"
                onClick={onLogout}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-400/35 bg-rose-500/15 py-2.5 text-xs font-extrabold text-rose-200 hover:bg-rose-500/25 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Akkauntdan chiqish (Logout)
              </button>
            ) : (
              <button
                type="button"
                onClick={onGoogleLogin}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-white py-2.5 text-xs font-black text-slate-900 hover:bg-amber-100 cursor-pointer"
              >
                Google akkauntni ulash
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
