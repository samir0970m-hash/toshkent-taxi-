import { useEffect, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  CreditCard,
  Landmark,
  MapPin,
  ShieldAlert,
  X,
} from 'lucide-react';
import { MAX_LOAN_DEBT_SOM, SERVICE_LOCATIONS } from '../game/data';
import { formatSom } from '../game/rules';
import type { SaveState } from '../game/types';

interface BankModalProps {
  save: SaveState;
  onDeposit: (amount: number) => void;
  onWithdraw: (amount: number) => void;
  onTakeLoan: (amount: number) => void;
  onRepayLoan: (amount: number) => void;
  onIssueCard: (fullName: string, pin: string) => void;
  onTriggerAlert: () => void;
  onLocateBank: (x: number, z: number, label: string) => void;
  onClose: () => void;
}

export function BankModal({
  save,
  onDeposit,
  onWithdraw,
  onTakeLoan,
  onRepayLoan,
  onIssueCard,
  onTriggerAlert,
  onLocateBank,
  onClose,
}: BankModalProps) {
  const [issuing, setIssuing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showCardReveal, setShowCardReveal] = useState(false);
  const [fullName, setFullName] = useState(save.cardHolder || '');
  const [pin, setPin] = useState('');
  const [formErr, setFormErr] = useState<string | null>(null);

  const bankBalance = save.bankBalance ?? 0;
  const loanDebt = save.loanDebt ?? 0;
  const loanAvail = Math.max(0, MAX_LOAN_DEBT_SOM - loanDebt);
  const hasCard = Boolean(save.hasBankCard);

  useEffect(() => {
    if (!issuing) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => Math.min(100, prev + 9));
    }, 80);
    return () => window.clearInterval(timer);
  }, [issuing]);

  useEffect(() => {
    if (issuing && progress >= 100) {
      setIssuing(false);
      setShowCardReveal(true);
      onIssueCard(fullName.trim() || 'Haydovchi', pin || '1234');
    }
  }, [issuing, progress, onIssueCard, fullName, pin]);

  const startCardCreation = () => {
    if (hasCard || issuing || save.money < 25000) return;
    if (fullName.trim().length < 2) {
      setFormErr('Ism-familiyangizni kiriting');
      return;
    }
    if (!/^\d{4}$/.test(pin)) {
      setFormErr('4 xonali PIN kod kiriting');
      return;
    }
    setFormErr(null);
    setProgress(0);
    setShowCardReveal(false);
    setIssuing(true);
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-3 bg-[#050b14]/80">
      <div
        className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-xl border border-sky-400/35 shadow-2xl text-white overflow-hidden"
        style={{ backgroundColor: '#0c1a2e' }}
        role="dialog"
        aria-label="Kapitalbank"
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 bg-[#081221]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-sky-500/20 border border-sky-400/50 flex items-center justify-center">
              <Landmark className="w-5 h-5 text-sky-300" />
            </div>
            <div>
              <h2
                className="text-xl sm:text-2xl font-bold text-white leading-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Kapitalbank — Toshkent
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Omonatga har safarda <span className="text-emerald-300 font-bold">+5% foyda</span> qo‘shiladi
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onLocateBank(
                  SERVICE_LOCATIONS.bank.x,
                  SERVICE_LOCATIONS.bank.z,
                  SERVICE_LOCATIONS.bank.name,
                )
              }
              className="hidden sm:flex px-3 py-1.5 rounded-lg border border-white/15 text-xs font-semibold text-slate-200 hover:bg-slate-800 items-center gap-1.5 cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 text-sky-300" />
              <span>GPS</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Bankni yopish"
              className="w-9 h-9 rounded-lg border border-white/15 flex items-center justify-center text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-5 overflow-y-auto toshkent-scroll space-y-4">
          {/* Card Issuance Progress & 3D Spinning Card Reveal */}
          <div className="rounded-xl border border-sky-400/35 bg-[#0a1d35] p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-2 flex-1 w-full">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <CreditCard className="w-4 h-4 text-sky-300" />
                <span>Uzcard / Humo Bank Kartasi</span>
              </div>

              {issuing ? (
                <div className="space-y-1.5" data-testid="bank-card-progress">
                  <div className="flex items-center justify-between text-xs text-sky-200 font-semibold">
                    <span>Yangi karta yaratilmoqda...</span>
                    <span className="font-mono tabular-nums">{Math.min(100, progress)}%</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-900 overflow-hidden border border-sky-400/30">
                    <div
                      className="h-full bg-gradient-to-r from-sky-500 via-cyan-300 to-emerald-400 transition-all duration-100"
                      style={{ width: `${Math.min(100, progress)}%` }}
                    />
                  </div>
                </div>
              ) : hasCard || showCardReveal ? (
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Kartangiz faol — 3D karta stol ustida ham aylanib turibdi!</span>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-xs text-slate-300">
                    Korzinka va Kafeda tez to‘lash uchun yangi plastik karta oching (25 000 so‘m).
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        setFormErr(null);
                      }}
                      placeholder="Ism-familiya"
                      data-testid="bank-fullname-input"
                      maxLength={32}
                      className="sm:col-span-2 rounded-lg border border-sky-400/35 bg-slate-950 px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:border-sky-300 focus:outline-none"
                    />
                    <input
                      type="password"
                      inputMode="numeric"
                      value={pin}
                      onChange={(e) => {
                        setPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                        setFormErr(null);
                      }}
                      placeholder="PIN (4 raqam)"
                      data-testid="bank-pin-input"
                      maxLength={4}
                      className="rounded-lg border border-sky-400/35 bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-white placeholder-slate-500 focus:border-sky-300 focus:outline-none"
                    />
                  </div>
                  {formErr && <p className="text-[11px] font-bold text-rose-300">{formErr}</p>}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {!hasCard && !issuing && (
                  <button
                    type="button"
                    disabled={save.money < 25000}
                    data-testid="bank-issue-card-btn"
                    onClick={startCardCreation}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                      save.money >= 25000
                        ? 'bg-sky-500 hover:bg-sky-400 text-[#041421]'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    Yangi karta ochish (25 000 so‘m)
                  </button>
                )}

                <button
                  type="button"
                  data-testid="bank-trigger-alert-btn"
                  onClick={() => {
                    onTriggerAlert();
                    onClose();
                  }}
                  className="px-3 py-2 rounded-lg border border-rose-500/50 bg-rose-950/70 hover:bg-rose-900 text-rose-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                  <span>Xavfsizlik sinovi (Alert)</span>
                </button>
              </div>
            </div>

            {(hasCard || showCardReveal) && (
              <div
                data-testid="bank-3d-card"
                className="anim-card-spin-slow shrink-0 w-52 h-30 rounded-xl bg-gradient-to-br from-sky-500 via-blue-700 to-indigo-900 border border-white/30 shadow-2xl p-3 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold tracking-widest text-white/90">
                    KAPITALBANK
                  </span>
                  <CreditCard className="w-4 h-4 text-amber-300" />
                </div>
                <div className="font-mono text-xs tracking-wider text-white">
                  {save.cardNumber || '8600 4921 4412 7781'}
                </div>
                <div className="flex items-center justify-between text-[9px] text-sky-100/90 uppercase font-semibold">
                  <span className="truncate max-w-[115px]">{save.cardHolder || 'HAYDOVCHI'}</span>
                  <span>12/29</span>
                </div>
              </div>
            )}
          </div>

          {/* Balances Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-lg border border-white/12 bg-[#091526] p-3.5">
              <div className="text-[11px] text-slate-400">Qo‘ldagi naqd pul</div>
              <div className="text-lg font-extrabold text-[#facc15] tabular-nums mt-1">
                {formatSom(save.money)}
              </div>
            </div>
            <div className="rounded-lg border border-sky-400/30 bg-[#0b1f38] p-3.5">
              <div className="text-[11px] text-sky-300">Bankdagi omonat (+5%)</div>
              <div className="text-lg font-extrabold text-white tabular-nums mt-1">
                {formatSom(bankBalance)}
              </div>
            </div>
            <div className="rounded-lg border border-rose-400/30 bg-[#231420] p-3.5">
              <div className="text-[11px] text-rose-300">Kredit qarzi</div>
              <div className="text-lg font-extrabold text-rose-200 tabular-nums mt-1">
                {formatSom(loanDebt)}
              </div>
            </div>
          </div>

          {/* Deposit / Withdraw */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-lg border border-white/12 bg-[#10223b] p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <ArrowUpRight className="w-4 h-4 text-emerald-400" />
                <span>Bankka pul qo‘yish (Omonat)</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[100000, 500000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    disabled={save.money < amt}
                    onClick={() => onDeposit(amt)}
                    className={`py-2 rounded-md text-xs font-bold tabular-nums cursor-pointer ${
                      save.money >= amt
                        ? 'bg-emerald-500 hover:bg-emerald-400 text-[#052320]'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    +{amt / 1000}k
                  </button>
                ))}
                <button
                  type="button"
                  disabled={save.money <= 0}
                  onClick={() => onDeposit(save.money)}
                  className={`py-2 rounded-md text-xs font-bold cursor-pointer ${
                    save.money > 0
                      ? 'bg-[#facc15] hover:bg-[#fde047] text-[#0f172a]'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  Hammasi
                </button>
              </div>
            </div>

            <div className="rounded-lg border border-white/12 bg-[#10223b] p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <ArrowDownLeft className="w-4 h-4 text-sky-400" />
                <span>Omonatdan pul yechish</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[100000, 500000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    disabled={bankBalance < amt}
                    onClick={() => onWithdraw(amt)}
                    className={`py-2 rounded-md text-xs font-bold tabular-nums cursor-pointer ${
                      bankBalance >= amt
                        ? 'bg-sky-500 hover:bg-sky-400 text-[#041d2e]'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    -{amt / 1000}k
                  </button>
                ))}
                <button
                  type="button"
                  disabled={bankBalance <= 0}
                  onClick={() => onWithdraw(bankBalance)}
                  className={`py-2 rounded-md text-xs font-bold cursor-pointer ${
                    bankBalance > 0
                      ? 'bg-sky-400 hover:bg-sky-300 text-[#041d2e]'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  Hammasi
                </button>
              </div>
            </div>
          </div>

          {/* Loans */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-lg border border-white/12 bg-[#1a1f36] p-4 space-y-3">
              <div className="text-sm font-bold text-white">
                Kredit olish (Limit: {formatSom(loanAvail)})
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[500000, 1000000, 2000000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    disabled={loanAvail < amt}
                    onClick={() => onTakeLoan(amt)}
                    className={`py-2 rounded-md text-xs font-bold tabular-nums cursor-pointer ${
                      loanAvail >= amt
                        ? 'bg-[#facc15] hover:bg-[#fde047] text-[#0f172a]'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    +{amt >= 1000000 ? `${amt / 1000000} mln` : `${amt / 1000}k`}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-white/12 bg-[#1f1928] p-4 space-y-3">
              <div className="text-sm font-bold text-white">
                Kreditni to‘lash
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={loanDebt <= 0 || save.money < Math.min(loanDebt, 500000)}
                  onClick={() => onRepayLoan(500000)}
                  className={`py-2 rounded-md text-xs font-bold cursor-pointer ${
                    loanDebt > 0 && save.money >= Math.min(loanDebt, 500000)
                      ? 'bg-rose-500 hover:bg-rose-400 text-white'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  500k to‘lash
                </button>
                <button
                  type="button"
                  disabled={loanDebt <= 0 || save.money <= 0}
                  onClick={() => onRepayLoan(Math.min(loanDebt, save.money))}
                  className={`py-2 rounded-md text-xs font-bold cursor-pointer ${
                    loanDebt > 0 && save.money > 0
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-[#052320]'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  Qarzni yopish
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
