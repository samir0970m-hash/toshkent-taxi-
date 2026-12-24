import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, ChevronLeft, ChevronRight, GraduationCap, Lock, Play, ShieldAlert, X } from 'lucide-react';
import { DIPLOMA_COST_SOM, JOB_QUIZ_BANK, JOB_SPECS } from '../game/lifeCatalog';
import { formatSom } from '../game/rules';
import type { JobId, JobSpec, SaveState } from '../game/types';

interface JobCenterModalProps {
  save: SaveState;
  onClose: () => void;
  onBuyDiploma: () => void;
  onFinishTest: (jobId: JobId, passed: boolean) => void;
  onNavigateGps?: () => void;
}

type JudgeMood = 'watch' | 'evaluate' | 'nod' | 'shake';

export const JobCenterModal: React.FC<JobCenterModalProps> = ({
  save,
  onClose,
  onBuyDiploma,
  onFinishTest,
  onNavigateGps,
}) => {
  const [activeTest, setActiveTest] = useState<JobSpec | null>(null);
  const [judgeMood, setJudgeMood] = useState<JudgeMood>('watch');
  const [resultMsg, setResultMsg] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'queue' | 'grid'>('queue');
  const [queueIdx, setQueueIdx] = useState(0);

  // Bus mini-test state
  const [busLane, setBusLane] = useState(1);
  const [busProgress, setBusProgress] = useState(0);
  const [busHits, setBusHits] = useState(0);
  const [obstacleLane, setObstacleLane] = useState(0);

  // Metro timing mini-test state
  const [metroPos, setMetroPos] = useState(0);
  const [metroDir, setMetroDir] = useState(1);
  const [metroStopsHit, setMetroStopsHit] = useState(0);
  const [metroAttempts, setMetroAttempts] = useState(0);

  // Farm mini-test state
  const [farmStep, setFarmStep] = useState(0);

  // Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizCorrect, setQuizCorrect] = useState(0);

  const finishWithJudge = (job: JobSpec, passed: boolean, msg: string) => {
    setJudgeMood(passed ? 'nod' : 'shake');
    setResultMsg(msg);
    onFinishTest(job.id, passed);
    window.setTimeout(() => {
      if (passed) {
        setActiveTest(null);
      }
      setJudgeMood('watch');
    }, 1450);
  };

  // Metro slider oscillation
  useEffect(() => {
    if (!activeTest || activeTest.testType !== 'metro_timing' || resultMsg) return;
    const id = window.setInterval(() => {
      setMetroPos((prev) => {
        const next = prev + metroDir * 3.8;
        if (next >= 100) {
          setMetroDir(-1);
          return 100;
        }
        if (next <= 0) {
          setMetroDir(1);
          return 0;
        }
        return next;
      });
    }, 45);
    return () => window.clearInterval(id);
  }, [activeTest, metroDir, resultMsg]);

  // Bus lane tick
  useEffect(() => {
    if (!activeTest || activeTest.testType !== 'bus_drive' || resultMsg) return;
    const id = window.setInterval(() => {
      setBusProgress((p) => {
        const next = p + 10;
        if (busLane === obstacleLane) {
          setBusHits((h) => h + 1);
        }
        setObstacleLane(Math.floor(Math.random() * 3));
        if (next >= 100) {
          const passed = busHits + (busLane === obstacleLane ? 1 : 0) <= 1;
          finishWithJudge(
            activeTest,
            passed,
            passed ? 'Ishga qabul qilindingiz! Sudya bahosi: A’lo!' : 'To‘siqlarga urildingiz. Qayta urinib ko‘ring.',
          );
          return 100;
        }
        return next;
      });
    }, 680);
    return () => window.clearInterval(id);
  }, [activeTest, busLane, obstacleLane, busHits, resultMsg]);

  const startTest = (job: JobSpec) => {
    setResultMsg(null);
    setJudgeMood('evaluate');
    setBusLane(1);
    setBusProgress(0);
    setBusHits(0);
    setObstacleLane(0);
    setMetroPos(0);
    setMetroDir(1);
    setMetroStopsHit(0);
    setMetroAttempts(0);
    setFarmStep(0);
    setQuizIndex(0);
    setQuizCorrect(0);
    setActiveTest(job);
  };

  const handleMetroStop = () => {
    if (!activeTest) return;
    const inZone = metroPos >= 38 && metroPos <= 62;
    const nextHit = metroStopsHit + (inZone ? 1 : 0);
    const nextAtt = metroAttempts + 1;
    setMetroStopsHit(nextHit);
    setMetroAttempts(nextAtt);
    if (nextAtt >= 2) {
      const passed = nextHit >= 1;
      finishWithJudge(
        activeTest,
        passed,
        passed ? 'Ishga qabul qilindingiz! Metro bekatiga aniq to‘xtadingiz!' : 'Bekatdan o‘tib ketdingiz. Qayta urining.',
      );
    }
  };

  const handleQuizAnswer = (idx: number) => {
    if (!activeTest) return;
    const bank = JOB_QUIZ_BANK[activeTest.id as 'taxi' | 'police_officer' | 'doctor' | 'teacher'] ?? JOB_QUIZ_BANK.taxi;
    const q = bank[quizIndex];
    const ok = idx === q.correctIndex;
    const nextCorrect = quizCorrect + (ok ? 1 : 0);
    setQuizCorrect(nextCorrect);
    if (quizIndex + 1 >= bank.length) {
      const passed = nextCorrect >= bank.length;
      finishWithJudge(
        activeTest,
        passed,
        passed ? 'Ishga qabul qilindingiz! Barcha savollar to‘g‘ri!' : 'Ayrim javoblar noto‘g‘ri. Yana sinab ko‘ring.',
      );
    } else {
      setQuizIndex(quizIndex + 1);
    }
  };

  const handleFarmStep = (expectedStep: number) => {
    if (!activeTest) return;
    if (farmStep === expectedStep) {
      if (farmStep === 3) {
        finishWithJudge(activeTest, true, 'Ishga qabul qilindingiz! Dehqonchilik sinovi muvaffaqiyatli!');
      } else {
        setFarmStep(farmStep + 1);
      }
    } else {
      finishWithJudge(activeTest, false, 'Tartib noto‘g‘ri: Haydash → Ekish → Sug‘orish → Yig‘ish.');
    }
  };

  const unlocked = new Set(save.unlockedJobs ?? ['taxi']);
  const judgeText =
    judgeMood === 'nod'
      ? 'Tasdiqlandi! Ishga qabul qilindingiz.'
      : judgeMood === 'shake'
        ? 'Afsus, bu safar o‘tmadingiz.'
        : judgeMood === 'evaluate'
          ? 'Diqqat bilan kuzatib boryapman...'
          : 'Kasb tanlang va amaliy sinov topshiring.';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
      <div className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-sky-400/30 bg-slate-950/95 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-white">YPX · Ish Markazi</h2>
            <p className="text-xs text-slate-400">Kasb tanlang, sudya kuzatuvida sinovdan o‘ting va maosh oling</p>
          </div>
          <div className="flex items-center gap-2">
            {onNavigateGps && (
              <button
                type="button"
                onClick={onNavigateGps}
                className="rounded-lg border border-sky-400/30 bg-sky-500/10 px-2.5 py-1.5 text-xs font-semibold text-sky-300 hover:bg-sky-500/20"
              >
                GPS yo‘nalish
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-white/10 p-1.5 text-slate-300 hover:bg-white/20"
              aria-label="Yopish"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Animated Judge NPC Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-slate-900/80 px-5 py-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-full border-2 border-sky-400/50 bg-slate-800 transition-transform duration-300 ${
                judgeMood === 'nod'
                  ? 'translate-y-1 scale-105 border-emerald-400'
                  : judgeMood === 'shake'
                    ? '-translate-x-1 border-rose-400'
                    : ''
              }`}
            >
              <svg viewBox="0 0 48 48" className="h-10 w-10">
                <circle cx="24" cy="18" r="9" fill="#e6b89c" />
                <path d="M14 14 Q24 6 34 14 L34 12 Q24 4 14 12 Z" fill="#1e3a8a" />
                <circle cx="20.5" cy="17.5" r="1.4" fill="#0f172a" />
                <circle cx="27.5" cy="17.5" r="1.4" fill="#0f172a" />
                <path
                  d={judgeMood === 'nod' ? 'M20 22 Q24 26 28 22' : judgeMood === 'shake' ? 'M20 24 Q24 21 28 24' : 'M20 23 L28 23'}
                  stroke="#0f172a"
                  strokeWidth="1.8"
                  fill="none"
                  strokeLinecap="round"
                />
                <path d="M12 42 C12 31 36 31 36 42" fill="#1d4ed8" />
                <rect x="21" y="31" width="6" height="8" rx="1" fill="#facc15" />
              </svg>
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-sky-300">Tekshiruvchi Sudya NPC</div>
              <div className="text-sm font-medium text-slate-100">{judgeText}</div>
            </div>
          </div>

          <button
            type="button"
            disabled={Boolean(save.hasDiploma)}
            onClick={onBuyDiploma}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
              save.hasDiploma
                ? 'border border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                : 'border border-amber-400/40 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
            }`}
          >
            <GraduationCap className="h-4 w-4" />
            {save.hasDiploma ? 'Diplom mavjud' : `Diplom (${formatSom(DIPLOMA_COST_SOM)})`}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {!activeTest ? (
            <div className="space-y-4">
              {/* View Mode Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold text-slate-300">
                  {viewMode === 'queue'
                    ? `Navbat bilan tanlash: ${queueIdx + 1} / ${JOB_SPECS.length}`
                    : `Barcha kasblar (${JOB_SPECS.length} ta)`}
                </div>
                <div className="flex rounded-lg border border-white/10 bg-slate-900 p-0.5 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setViewMode('queue')}
                    className={`rounded-md px-3 py-1 transition cursor-pointer ${
                      viewMode === 'queue' ? 'bg-sky-500 text-slate-950' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Navbat bilan
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    className={`rounded-md px-3 py-1 transition cursor-pointer ${
                      viewMode === 'grid' ? 'bg-sky-500 text-slate-950' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Barchasi
                  </button>
                </div>
              </div>

              {viewMode === 'queue' ? (
                (() => {
                  const job = JOB_SPECS[queueIdx % JOB_SPECS.length];
                  const isActive = save.activeJobId === job.id;
                  const isUnlocked = unlocked.has(job.id);
                  const lockedDiploma = job.requiresDiploma && !save.hasDiploma;
                  return (
                    <div className="space-y-3">
                      <div
                        className={`rounded-2xl border p-5 transition ${
                          isActive
                            ? 'border-emerald-400/60 bg-emerald-500/10'
                            : 'border-sky-400/25 bg-white/[0.04]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                              #{queueIdx + 1} · {job.department}
                            </div>
                            <h3 className="mt-0.5 text-xl font-extrabold text-white">{job.title}</h3>
                          </div>
                          <span className="rounded-lg bg-amber-400/20 px-3 py-1 text-sm font-extrabold tabular-nums text-amber-300">
                            {formatSom(job.salary)}
                          </span>
                        </div>
                        <p className="mt-3 text-sm leading-relaxed text-slate-200">{job.description}</p>
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
                          <div className="flex items-center gap-3 text-xs">
                            <span className="font-bold text-sky-300">+{job.xpReward} XP</span>
                            <span className="text-slate-400">
                              {job.requiresDiploma ? 'Diplom talab etiladi' : 'Diplom shart emas'}
                            </span>
                            {isUnlocked && (
                              <span className="font-bold text-emerald-300">Ochilgan</span>
                            )}
                          </div>
                          <button
                            type="button"
                            disabled={lockedDiploma}
                            onClick={() => startTest(job)}
                            className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition cursor-pointer ${
                              lockedDiploma
                                ? 'cursor-not-allowed bg-slate-800 text-slate-500'
                                : isActive
                                  ? 'bg-emerald-500/25 text-emerald-200 hover:bg-emerald-500/35'
                                  : 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                            }`}
                          >
                            {lockedDiploma ? (
                              <>
                                <Lock className="h-3.5 w-3.5" /> Diplom kerak
                              </>
                            ) : isUnlocked ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5" /> Qayta sinov
                              </>
                            ) : (
                              <>
                                <Play className="h-3.5 w-3.5" /> Sinov topshirish
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Queue stepper & dots */}
                      <div className="flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setQueueIdx((i) => (i - 1 + JOB_SPECS.length) % JOB_SPECS.length)}
                          className="flex items-center gap-1 rounded-xl border border-white/15 bg-slate-900 px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800 cursor-pointer"
                        >
                          <ChevronLeft className="h-4 w-4" /> Oldingi
                        </button>
                        <div className="flex items-center gap-1.5">
                          {JOB_SPECS.map((s, idx) => (
                            <button
                              key={s.id}
                              type="button"
                              aria-label={s.title}
                              onClick={() => setQueueIdx(idx)}
                              className={`h-2.5 rounded-full transition-all cursor-pointer ${
                                idx === queueIdx ? 'w-7 bg-sky-400' : 'w-2.5 bg-slate-600 hover:bg-slate-400'
                              }`}
                            />
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => setQueueIdx((i) => (i + 1) % JOB_SPECS.length)}
                          className="flex items-center gap-1 rounded-xl border border-white/15 bg-slate-900 px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800 cursor-pointer"
                        >
                          Keyingi <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {JOB_SPECS.map((job) => {
                    const isActive = save.activeJobId === job.id;
                    const isUnlocked = unlocked.has(job.id);
                    const lockedDiploma = job.requiresDiploma && !save.hasDiploma;
                    return (
                      <div
                        key={job.id}
                        className={`flex flex-col justify-between rounded-xl border p-3.5 transition ${
                          isActive ? 'border-emerald-400/60 bg-emerald-500/10' : 'border-white/10 bg-white/[0.04]'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-sm font-bold text-white">{job.title}</div>
                              <div className="text-[11px] text-slate-400">{job.department}</div>
                            </div>
                            <span className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-bold tabular-nums text-amber-300">
                              {formatSom(job.salary)}
                            </span>
                          </div>
                          <p className="mt-2 text-xs text-slate-300">{job.description}</p>
                        </div>
                        <div className="mt-3 flex items-center justify-between">
                          <span className="text-[11px] font-semibold text-sky-300">+{job.xpReward} XP</span>
                          <button
                            type="button"
                            disabled={lockedDiploma}
                            onClick={() => startTest(job)}
                            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                              lockedDiploma
                                ? 'cursor-not-allowed bg-slate-800 text-slate-500'
                                : isActive
                                  ? 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                                  : 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                            }`}
                          >
                            {lockedDiploma ? (
                              <>
                                <Lock className="h-3.5 w-3.5" /> Diplom kerak
                              </>
                            ) : isUnlocked ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5" /> Qayta sinov
                              </>
                            ) : (
                              <>
                                <Play className="h-3.5 w-3.5" /> Sinov topshirish
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4 rounded-xl border border-white/10 bg-slate-900/70 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-white">{activeTest.title} — Amaliy sinov</div>
                  <div className="text-xs text-slate-400">{activeTest.department}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTest(null);
                    setResultMsg(null);
                    setJudgeMood('watch');
                  }}
                  className="text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Bekor qilish
                </button>
              </div>

              {resultMsg && (
                <div
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold ${
                    judgeMood === 'nod'
                      ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                      : 'border-rose-400/50 bg-rose-500/15 text-rose-200'
                  }`}
                >
                  {judgeMood === 'nod' ? <Award className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
                  {resultMsg}
                </div>
              )}

              {activeTest.testType === 'bus_drive' && (
                <div className="space-y-3">
                  <div className="flex justify-between text-xs text-slate-300">
                    <span>Masofa: {busProgress}%</span>
                    <span>Urilishlar: {busHits} / 1 ruxsat</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[0, 1, 2].map((lane) => (
                      <button
                        key={lane}
                        type="button"
                        onClick={() => setBusLane(lane)}
                        className={`flex h-24 flex-col items-center justify-between rounded-xl border p-2 transition ${
                          busLane === lane ? 'border-sky-400 bg-sky-500/20' : 'border-white/10 bg-slate-800/80'
                        }`}
                      >
                        <div className={`h-5 w-10 rounded ${obstacleLane === lane ? 'bg-rose-500' : 'bg-white/5'}`} />
                        <div className={`h-6 w-12 rounded-md ${busLane === lane ? 'bg-amber-400' : 'bg-transparent'}`} />
                      </button>
                    ))}
                  </div>
                  <p className="text-center text-xs text-slate-400">Qizil to‘siqdan qochish uchun bo‘sh yo‘lakka bosing!</p>
                </div>
              )}

              {activeTest.testType === 'metro_timing' && (
                <div className="space-y-3">
                  <div className="relative h-8 overflow-hidden rounded-full bg-slate-800">
                    <div className="absolute inset-y-0 left-[38%] right-[38%] bg-emerald-500/40" />
                    <div
                      className="absolute inset-y-1 w-4 -translate-x-1/2 rounded-full bg-amber-400 shadow-lg"
                      style={{ left: `${metroPos}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span>Urinish: {metroAttempts}/2 · To‘g‘ri to‘xtash: {metroStopsHit}</span>
                    <button
                      type="button"
                      onClick={handleMetroStop}
                      className="rounded-lg bg-emerald-500 px-4 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                    >
                      Bekatda to‘xtash!
                    </button>
                  </div>
                </div>
              )}

              {activeTest.testType === 'farm_cycle' && (
                <div className="space-y-3">
                  <p className="text-xs text-slate-300">Dehqonchilik bosqichlarini to‘g‘ri tartibda bosing ({farmStep}/4):</p>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { step: 2, label: '3. Sug‘orish' },
                      { step: 0, label: '1. Yer haydash' },
                      { step: 3, label: '4. Hosil yig‘ish' },
                      { step: 1, label: '2. Urug‘ ekish' },
                    ].map((btn) => (
                      <button
                        key={btn.step}
                        type="button"
                        onClick={() => handleFarmStep(btn.step)}
                        className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                          btn.step < farmStep
                            ? 'border-emerald-400/40 bg-emerald-500/20 text-emerald-300'
                            : 'border-white/10 bg-white/5 text-white hover:bg-white/10'
                        }`}
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeTest.testType === 'quiz' && (() => {
                const bank =
                  JOB_QUIZ_BANK[activeTest.id as 'taxi' | 'police_officer' | 'doctor' | 'teacher'] ?? JOB_QUIZ_BANK.taxi;
                const q = bank[quizIndex];
                return (
                  <div className="space-y-3">
                    <div className="text-xs text-sky-300">
                      Savol {quizIndex + 1} / {bank.length}
                    </div>
                    <div className="text-sm font-bold text-white">{q.question}</div>
                    <div className="grid grid-cols-1 gap-2">
                      {q.options.map((opt, idx) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => handleQuizAnswer(idx)}
                          className="rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-left text-xs font-semibold text-slate-100 hover:border-sky-400 hover:bg-sky-500/15"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
