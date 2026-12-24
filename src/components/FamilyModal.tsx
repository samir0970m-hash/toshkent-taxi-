import { useState } from 'react';
import {
  Baby,
  Coffee,
  Footprints,
  Heart,
  MessageCircle,
  Music,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  RELATIONSHIP_STAGE_LABELS,
  getFamilyState,
  type FamilyActionType,
} from '../game/lifeSimRules';
import type { SaveState } from '../game/types';

interface FamilyModalProps {
  save: SaveState;
  onAction: (npcId: string, action: FamilyActionType) => void;
  onPropose: (npcId: string) => void;
  onWelcomeChild: () => void;
  onGrowChildren: () => void;
  onClose: () => void;
}

export function FamilyModal({
  save,
  onAction,
  onPropose,
  onWelcomeChild,
  onGrowChildren,
  onClose,
}: FamilyModalProps) {
  const family = getFamilyState(save);
  const [selectedId, setSelectedId] = useState(
    family.activePartnerId ?? family.relations[0]?.npcId ?? 'madina',
  );
  const [animBanner, setAnimBanner] = useState<string | null>(null);

  const partner =
    family.relations.find((r) => r.npcId === selectedId) ?? family.relations[0];
  const isMarried = Boolean(family.marriedToId);
  const isSpouse = family.marriedToId === partner.npcId;

  const fireAction = (action: FamilyActionType, label: string) => {
    onAction(partner.npcId, action);
    setAnimBanner(`${partner.name} bilan ${label}!`);
    window.setTimeout(() => setAnimBanner(null), 1600);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Munosabatlar va Oila"
      data-testid="family-modal"
    >
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border border-rose-400/35 bg-[#0d1726]/95 text-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-gradient-to-r from-rose-500/20 to-transparent">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-400/40 flex items-center justify-center text-rose-300">
              <Heart className="w-5 h-5 fill-rose-400/40" />
            </div>
            <div>
              <h2 className="text-base font-extrabold">Munosabatlar va Oila</h2>
              <p className="text-xs text-slate-300">
                Do‘stlik → Yaqin do‘stlik → Sevgi → Nikoh va farzandlar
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

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {animBanner && (
            <div className="rounded-xl border border-rose-400/50 bg-rose-500/20 px-4 py-2 text-center text-xs font-extrabold text-rose-200 animate-pulse">
              ❤️ {animBanner}
            </div>
          )}

          {/* Candidates row */}
          <div className="grid grid-cols-3 gap-2">
            {family.relations.map((rel) => {
              const active = rel.npcId === partner.npcId;
              return (
                <button
                  key={rel.npcId}
                  type="button"
                  onClick={() => setSelectedId(rel.npcId)}
                  className={`rounded-xl border p-2.5 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-rose-400 bg-rose-500/20'
                      : 'border-white/10 bg-slate-900 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-black text-slate-950 shrink-0"
                      style={{ backgroundColor: rel.avatarColor }}
                    >
                      {rel.name[0]}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold truncate">{rel.name}</div>
                      <div className="text-[10px] text-rose-300 font-semibold">
                        {RELATIONSHIP_STAGE_LABELS[rel.stage]}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Partner Progress Card */}
          <div className="rounded-xl border border-white/12 bg-slate-900/85 p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-base font-extrabold text-white flex items-center gap-2">
                  <span>{partner.name}</span>
                  <span className="rounded-md bg-rose-500/25 border border-rose-400/40 px-2 py-0.5 text-[10px] font-bold text-rose-200">
                    {RELATIONSHIP_STAGE_LABELS[partner.stage]}
                  </span>
                </div>
                <p className="text-xs text-slate-400">{partner.role} · Uchrashuvlar: {partner.datesCount}</p>
              </div>
              <div className="text-right font-mono">
                <div className="text-lg font-black text-rose-400 tabular-nums">{partner.affinity}%</div>
                <div className="text-[10px] text-slate-400">Yurak darajasi</div>
              </div>
            </div>

            <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-pink-500 via-rose-400 to-amber-300 transition-all duration-500"
                style={{ width: `${Math.min(100, partner.affinity)}%` }}
              />
            </div>

            <div className="text-xs text-slate-300 italic">
              Oxirgi harakat: {partner.lastAction}
            </div>

            {/* Respectful Interaction Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
              <button
                type="button"
                data-testid="family-greet-btn"
                onClick={() => fireAction('greet', 'salomlashdingiz')}
                className="py-2 px-2.5 rounded-lg border border-white/10 bg-slate-800 hover:border-rose-400/50 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Users className="w-3.5 h-3.5 text-sky-300" />
                Salomlashish
              </button>
              <button
                type="button"
                data-testid="family-chat-btn"
                onClick={() => fireAction('chat', 'suhbat qurdik')}
                className="py-2 px-2.5 rounded-lg border border-white/10 bg-slate-800 hover:border-rose-400/50 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5 text-emerald-300" />
                Suhbat
              </button>
              <button
                type="button"
                onClick={() => fireAction('date_cafe', 'kafega bordingiz')}
                className="py-2 px-2.5 rounded-lg border border-white/10 bg-slate-800 hover:border-amber-400/50 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Coffee className="w-3.5 h-3.5 text-amber-300" />
                Kafega taklif
              </button>
              <button
                type="button"
                onClick={() => fireAction('walk', 'sayr qildingiz')}
                className="py-2 px-2.5 rounded-lg border border-white/10 bg-slate-800 hover:border-teal-400/50 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Footprints className="w-3.5 h-3.5 text-teal-300" />
                Sayr qilish
              </button>
              <button
                type="button"
                onClick={() => fireAction('hold_hands', 'qo‘l ushlashib yurdingiz')}
                className="py-2 px-2.5 rounded-lg border border-white/10 bg-slate-800 hover:border-pink-400/50 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Heart className="w-3.5 h-3.5 text-pink-300" />
                Qo‘l ushlash
              </button>
              <button
                type="button"
                onClick={() => fireAction('dance', 'raqsga tushdingiz')}
                className="py-2 px-2.5 rounded-lg border border-white/10 bg-slate-800 hover:border-purple-400/50 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Music className="w-3.5 h-3.5 text-purple-300" />
                Birga raqs
              </button>
            </div>

            {!isMarried && (
              <button
                type="button"
                data-testid="family-propose-btn"
                disabled={partner.affinity < 80}
                onClick={() => onPropose(partner.npcId)}
                className={`w-full py-2.5 rounded-xl font-extrabold text-xs flex items-center justify-center gap-2 cursor-pointer ${
                  partner.affinity >= 80
                    ? 'bg-gradient-to-r from-rose-500 to-amber-400 text-slate-950 hover:opacity-95'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {partner.affinity >= 80
                    ? 'Uzuk taqdim etish (Turmush taklifi!)'
                    : `Turmush taklifi uchun 80% kerak (${partner.affinity}%)`}
                </span>
              </button>
            )}
          </div>

          {/* Home Family & Children */}
          {isMarried && (
            <div className="rounded-xl border border-emerald-400/35 bg-emerald-950/35 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-sm font-extrabold text-emerald-300 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  <span>
                    Sizning oilangiz {isSpouse ? `(${partner.name} bilan)` : ''}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onWelcomeChild}
                  disabled={family.children.length >= 3}
                  className="px-3 py-1.5 rounded-lg bg-[#facc15] hover:bg-[#fde047] text-slate-950 text-xs font-extrabold disabled:opacity-40 cursor-pointer flex items-center gap-1"
                >
                  <Baby className="w-3.5 h-3.5" />
                  Farzand ({family.children.length}/3)
                </button>
              </div>

              {family.children.length > 0 && (
                <div className="space-y-2">
                  {family.children.map((ch) => (
                    <div
                      key={ch.id}
                      className="rounded-lg bg-slate-900/80 border border-white/10 px-3 py-2 flex items-center justify-between gap-3"
                    >
                      <div className="text-xs">
                        <span className="font-bold text-white">{ch.name}</span>{' '}
                        <span className="text-emerald-300">
                          · {ch.stage === 'baby' ? 'Chaqaloq' : ch.stage === 'kid' ? 'Bola' : 'O‘smir'}
                        </span>
                      </div>
                      <div className="flex-1 max-w-[140px] h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-emerald-400 transition-all duration-500"
                          style={{ width: `${ch.growth}%` }}
                        />
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={onGrowChildren}
                    className="w-full py-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 text-xs font-bold cursor-pointer"
                  >
                    Vaqt o‘tkazish (o‘sish animatsiyasi)
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
