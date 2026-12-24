import { useState } from 'react';
import { Award, BookOpen, CheckCircle2, GraduationCap, Sparkles, X } from 'lucide-react';
import { DIPLOMA_EXAM_QUESTIONS, LIBRARY_BOOKS, type BookSpec } from '../game/lifeSimCatalog';
import type { BookId, SaveState } from '../game/types';

interface SchoolModalProps {
  save: SaveState;
  onReadBook: (bookId: BookId) => void;
  onSubmitExam: (answers: number[]) => { passed: boolean; score: number; total: number };
  onClose: () => void;
}

export function SchoolModal({ save, onReadBook, onSubmitExam, onClose }: SchoolModalProps) {
  const [tab, setTab] = useState<'classroom' | 'books' | 'exam'>('books');
  const [openBook, setOpenBook] = useState<BookSpec | null>(null);
  const [pageIdx, setPageIdx] = useState(0);
  const [examStep, setExamStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [examResult, setExamResult] = useState<{ passed: boolean; score: number; total: number } | null>(null);

  const readSet = new Set<BookId>(save.readBooks ?? []);

  const handleOpenBook = (book: BookSpec) => {
    setOpenBook(book);
    setPageIdx(0);
    onReadBook(book.id);
  };

  const handleAnswer = (optIdx: number) => {
    const next = [...answers, optIdx];
    setAnswers(next);
    if (examStep + 1 >= DIPLOMA_EXAM_QUESTIONS.length) {
      const res = onSubmitExam(next);
      setExamResult(res);
    } else {
      setExamStep(examStep + 1);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Maktab, Universitet va Kutubxona"
      data-testid="school-modal"
    >
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border border-amber-400/35 bg-[#0d1726]/95 text-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-gradient-to-r from-amber-500/20 to-transparent">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold">Maktab · Universitet · Kutubxona</h2>
              <p className="text-xs text-slate-300">
                Bilim XP: <strong className="text-amber-300">{save.knowledgeXp ?? 0}</strong> ·{' '}
                {save.hasDiploma ? (
                  <span className="text-emerald-300 font-bold">Diplom mavjud</span>
                ) : (
                  <span>Diplom olinmagan</span>
                )}
              </p>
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

        {/* Tabs */}
        <div className="grid grid-cols-3 gap-2 px-5 pt-4">
          {([
            { id: 'classroom', label: 'Sinf xonasi' },
            { id: 'books', label: 'Kitoblar' },
            { id: 'exam', label: 'Diplom imtihoni' },
          ] as const).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                setOpenBook(null);
              }}
              className={`py-2 rounded-xl border text-xs font-extrabold cursor-pointer ${
                tab === t.id
                  ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                  : 'border-white/10 bg-slate-900 text-slate-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'classroom' && (
            <div className="rounded-xl border border-emerald-400/35 bg-[#064e3b]/45 p-5 space-y-4">
              <div className="rounded-lg border-4 border-amber-800/80 bg-[#064e3b] p-4 text-emerald-100 font-mono text-xs leading-relaxed">
                <div className="text-amber-300 font-bold mb-1">
                  O‘qituvchi doskaga yozmoqda... ✍️
                </div>
                <p>1. Bilim — muvaffaqiyat kaliti.</p>
                <p>2. Kitob o‘qib XP to‘plang va diplom imtihonini topshiring.</p>
                <p>3. Diplom shifokor, o‘qituvchi va politsiya kasblarini ochadi.</p>
              </div>
              <p className="text-xs text-slate-200">
                Universitet binosi yonida o‘qituvchi doska oldida dars o‘tmoqda. Kitoblar bo‘limida bilim oshiring!
              </p>
            </div>
          )}

          {tab === 'books' && !openBook && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {LIBRARY_BOOKS.map((book) => {
                const isRead = readSet.has(book.id);
                return (
                  <button
                    key={book.id}
                    type="button"
                    data-testid={`book-card-${book.id}`}
                    onClick={() => handleOpenBook(book)}
                    className="text-left rounded-xl border border-white/12 bg-slate-900/90 hover:border-amber-400/60 p-3.5 transition-colors cursor-pointer"
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className="w-10 h-12 rounded-md flex items-center justify-center text-white shrink-0 shadow"
                        style={{ backgroundColor: book.coverColor }}
                      >
                        <BookOpen className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-extrabold text-white leading-tight">{book.title}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{book.author}</div>
                        <div className="mt-1.5 flex items-center gap-2 text-[10px] font-bold">
                          <span className="text-amber-300">+{book.xpReward} XP</span>
                          {isRead && (
                            <span className="text-emerald-300 flex items-center gap-0.5">
                              <CheckCircle2 className="w-3 h-3" /> O‘qilgan
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {tab === 'books' && openBook && (
            <div className="rounded-xl border border-amber-400/50 bg-[#172133] p-5 space-y-4 shadow-xl" data-testid="book-reader">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-amber-300 font-extrabold text-sm">
                  <Sparkles className="w-4 h-4 animate-pulse" />
                  <span>{openBook.title}</span>
                </div>
                <span className="text-[11px] font-mono text-emerald-300">
                  +{openBook.xpReward} Bilim XP!
                </span>
              </div>
              <div className="rounded-lg bg-[#fef9e7] text-slate-900 p-5 min-h-[110px] font-serif text-sm leading-relaxed shadow-inner transition-all">
                {openBook.pages[pageIdx]}
              </div>
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setPageIdx((p) => (p + 1) % openBook.pages.length)}
                  className="px-4 py-2 rounded-lg bg-amber-400 text-slate-950 font-extrabold text-xs cursor-pointer"
                >
                  Sahifa varaqlash ({pageIdx + 1}/{openBook.pages.length})
                </button>
                <button
                  type="button"
                  onClick={() => setOpenBook(null)}
                  className="px-3 py-2 rounded-lg border border-white/15 text-xs font-bold text-slate-200 cursor-pointer"
                >
                  Javonga qaytish
                </button>
              </div>
            </div>
          )}

          {tab === 'exam' && (
            <div className="space-y-4">
              {save.hasDiploma && !examResult ? (
                <div className="rounded-2xl border-2 border-amber-400/70 bg-gradient-to-br from-[#fef3c7] to-[#fde68a] text-slate-900 p-6 text-center space-y-2 shadow-2xl">
                  <Award className="w-10 h-10 text-amber-700 mx-auto" />
                  <div className="text-xs uppercase font-bold tracking-widest text-amber-800">
                    O‘zbekiston Ta’lim Sertifikati
                  </div>
                  <div className="text-xl font-black">RASMIY DIPLOM</div>
                  <p className="text-xs text-amber-900">
                    Ushbu diplom egasi barcha davlat kasblariga ariza topshirish huquqiga ega!
                  </p>
                </div>
              ) : examResult ? (
                <div
                  className={`rounded-2xl border-2 p-6 text-center space-y-3 ${
                    examResult.passed
                      ? 'border-emerald-400 bg-emerald-950/55 text-emerald-100'
                      : 'border-rose-400 bg-rose-950/55 text-rose-100'
                  }`}
                >
                  <Award className="w-10 h-10 mx-auto" />
                  <div className="text-lg font-extrabold">
                    {examResult.passed ? 'Tabriklaymiz! Diplom berildi! 👏' : 'Afsus, qayta urinib ko‘ring'}
                  </div>
                  <div className="font-mono text-sm">
                    Natija: {examResult.score}/{examResult.total}
                  </div>
                  {!examResult.passed && (
                    <button
                      type="button"
                      onClick={() => {
                        setExamStep(0);
                        setAnswers([]);
                        setExamResult(null);
                      }}
                      className="px-4 py-2 rounded-lg bg-[#facc15] text-slate-950 font-extrabold text-xs cursor-pointer"
                    >
                      Qayta topshirish
                    </button>
                  )}
                </div>
              ) : (
                <div className="rounded-xl border border-white/12 bg-slate-900/90 p-5 space-y-3">
                  <div className="text-xs font-mono text-amber-300">
                    Savol {examStep + 1} / {DIPLOMA_EXAM_QUESTIONS.length}
                  </div>
                  <h3 className="text-sm font-extrabold text-white">
                    {DIPLOMA_EXAM_QUESTIONS[examStep].question}
                  </h3>
                  <div className="space-y-2">
                    {DIPLOMA_EXAM_QUESTIONS[examStep].options.map((opt, idx) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleAnswer(idx)}
                        className="w-full text-left px-3.5 py-2.5 rounded-lg border border-white/12 bg-slate-800 hover:border-amber-400/70 hover:bg-amber-500/15 text-xs font-semibold cursor-pointer"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
