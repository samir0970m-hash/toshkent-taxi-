import React, { useState } from 'react';
import { Award, Calendar, CheckCircle2, Flame, Landmark, X } from 'lucide-react';
import { ACHIEVEMENT_SPECS, DAILY_QUEST_SPEC, SAMARKAND_LANDMARKS, SEASON_SPECS } from '../game/lifeCatalog';
import { getLevelFromXp, isDailyQuestReady } from '../game/lifeRules';
import { formatSom } from '../game/rules';
import type { SaveState, SeasonId } from '../game/types';

interface LifeHubModalProps {
  save: SaveState;
  onClose: () => void;
  onClaimDailyQuest: () => void;
  onChangeSeason: (season: SeasonId) => void;
  onOpenLandmark: (landmarkId: string) => void;
  onNavigateLandmark: (landmarkId: 'registon' | 'gur_emir' | 'bibi_xonim') => void;
}

const SEASON_KEYS: SeasonId[] = ['spring', 'summer', 'autumn', 'winter'];

export const LifeHubModal: React.FC<LifeHubModalProps> = ({
  save,
  onClose,
  onClaimDailyQuest,
  onChangeSeason,
  onOpenLandmark,
  onNavigateLandmark,
}) => {
  const [tab, setTab] = useState<'progress' | 'achievements' | 'seasons'>('progress');
  const lvl = getLevelFromXp(save.xp ?? 0);
  const questReady = isDailyQuestReady(save);
  const unlockedAch = new Set(save.achievements ?? []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-amber-400/30 bg-slate-950/95 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div>
            <h2 className="text-lg font-extrabold text-white">Hayot Progressi & Mavsumlar</h2>
            <p className="text-xs text-amber-300">Daraja {lvl.level} · {save.xp ?? 0} XP</p>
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

        <div className="flex gap-1 border-b border-white/10 bg-slate-900/70 px-5 py-2">
          {[
            { id: 'progress', label: 'Progress & Kunlik' },
            { id: 'achievements', label: 'Yutuqlar' },
            { id: 'seasons', label: 'Mavsumlar & Samarqand' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as 'progress' | 'achievements' | 'seasons')}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                tab === t.id ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:bg-white/10'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="space-y-4 p-5">
          {tab === 'progress' && (
            <>
              <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="flex items-center gap-1.5 text-white">
                    <Flame className="h-4 w-4 text-amber-400" /> Level {lvl.level}
                  </span>
                  <span className="tabular-nums text-amber-300">
                    {lvl.intoLevel} / {lvl.needed} XP
                  </span>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-amber-400 transition-all" style={{ width: `${Math.round(lvl.ratio * 100)}%` }} />
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-4">
                <div>
                  <div className="text-sm font-bold text-white">{DAILY_QUEST_SPEC.title}</div>
                  <div className="text-xs text-slate-300">{DAILY_QUEST_SPEC.description}</div>
                  <div className="mt-1 text-[11px] font-semibold text-emerald-300">
                    Mukofot: {formatSom(DAILY_QUEST_SPEC.rewardMoney)} + {DAILY_QUEST_SPEC.rewardXp} XP
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!questReady}
                  onClick={onClaimDailyQuest}
                  className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold ${
                    save.dailyQuestClaimed
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : questReady
                        ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                        : 'bg-white/10 text-slate-400'
                  }`}
                >
                  {save.dailyQuestClaimed ? 'Olingan' : questReady ? 'Olish!' : 'Bajarilmagan'}
                </button>
              </div>
            </>
          )}

          {tab === 'achievements' && (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {ACHIEVEMENT_SPECS.map((ach) => {
                const done = unlockedAch.has(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`rounded-xl border p-3 ${
                      done ? 'border-amber-400/50 bg-amber-500/10' : 'border-white/10 bg-white/[0.03]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-xs font-bold text-white">
                        {done ? <CheckCircle2 className="h-4 w-4 text-amber-400" /> : <Award className="h-4 w-4 text-slate-500" />}
                        {ach.title}
                      </span>
                      <span className="text-[10px] font-bold text-emerald-300">+{ach.rewardXp} XP</span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-300">{ach.description}</p>
                    <div className="mt-1 text-[10px] font-semibold text-amber-200">{formatSom(ach.rewardMoney)}</div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'seasons' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {SEASON_KEYS.map((key) => {
                  const s = SEASON_SPECS[key];
                  const active = (save.season ?? 'spring') === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => onChangeSeason(key)}
                      className={`rounded-xl border p-3 text-left transition ${
                        active ? 'border-amber-400 bg-amber-500/15' : 'border-white/10 bg-white/[0.04] hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                        <Calendar className="h-3.5 w-3.5" style={{ color: s.accent }} /> {s.label}
                      </div>
                      <div className="mt-1 text-[10px] text-slate-300">Ferma ×{s.farmMultiplier.toFixed(2)}</div>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2 border-t border-white/10 pt-3">
                <div className="text-xs font-bold text-cyan-300">Samarqand tarixiy obidalari</div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {SAMARKAND_LANDMARKS.map((lm) => (
                    <div key={lm.id} className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                        <Landmark className="h-3.5 w-3.5 text-cyan-300" />
                        <span className="truncate">{lm.name.split(' (')[0]}</span>
                      </div>
                      <div className="mt-2 flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => onOpenLandmark(lm.id)}
                          className="flex-1 rounded-md bg-white/10 py-1 text-[10px] font-bold text-slate-100 hover:bg-white/20"
                        >
                          Ma’lumot
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigateLandmark(lm.id as 'registon' | 'gur_emir' | 'bibi_xonim')}
                          className="flex-1 rounded-md bg-cyan-500/80 py-1 text-[10px] font-bold text-slate-950 hover:bg-cyan-400"
                        >
                          GPS
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
