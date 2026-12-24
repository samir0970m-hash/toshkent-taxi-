import React, { useEffect, useState } from 'react';
import { Crown, MessageSquare, Send, Shield, Sparkles, Star, Trophy, X } from 'lucide-react';
import { formatSom } from '../game/rules';
import { CLAN_COLORS, CLAN_EMBLEMS } from '../game/worldExpansionCatalog';
import type { ChatMessage, ClanEmblemId, ClanInfo, LeaderboardEntry } from '../game/types';

interface SocialModalProps {
  messages: ChatMessage[];
  leaderboard: LeaderboardEntry[];
  localName: string;
  localWealth: number;
  localXp: number;
  localStyleScore: number;
  localClan: ClanInfo | null;
  onSaveClan: (clan: ClanInfo | null) => void;
  onClose: () => void;
  onSendChat: (text: string) => void;
}

export const SocialModal: React.FC<SocialModalProps> = ({
  messages,
  leaderboard,
  localName,
  localWealth,
  localXp,
  localStyleScore,
  localClan,
  onSaveClan,
  onClose,
  onSendChat,
}) => {
  const [tab, setTab] = useState<'chat' | 'leaderboard' | 'fashion' | 'clan'>('chat');
  const [draft, setDraft] = useState('');
  const [remoteBoard, setRemoteBoard] = useState<LeaderboardEntry[]>(leaderboard);
  const [fashionBoard, setFashionBoard] = useState<LeaderboardEntry[]>([]);
  const [clanName, setClanName] = useState(localClan?.name ?? '');
  const [clanColor, setClanColor] = useState(localClan?.color ?? CLAN_COLORS[0]);
  const [clanEmblem, setClanEmblem] = useState<ClanEmblemId>(localClan?.emblem ?? 'crown');

  useEffect(() => {
    setRemoteBoard(leaderboard);
  }, [leaderboard]);

  useEffect(() => {
    fetch('/api/multiplayer/leaderboard')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.leaderboard)) setRemoteBoard(data.leaderboard);
        if (data && Array.isArray(data.fashionLeaderboard)) setFashionBoard(data.fashionLeaderboard);
      })
      .catch(() => {
        // offline fallback uses local row
      });
  }, [tab]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean) return;
    onSendChat(clean);
    setDraft('');
  };

  const handleClanSave = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = clanName.trim().slice(0, 18);
    if (!clean) return;
    onSaveClan({ name: clean, color: clanColor, emblem: clanEmblem });
  };

  const wealthRows = remoteBoard.length
    ? remoteBoard
    : [
        {
          playerId: 'local',
          username: localName,
          wealth: localWealth,
          xp: localXp,
          styleScore: localStyleScore,
          clanName: localClan?.name,
          clanColor: localClan?.color,
          clanEmblem: localClan?.emblem,
        },
      ];

  const styleRows = (fashionBoard.length ? fashionBoard : wealthRows)
    .slice()
    .sort((a, b) => (b.styleScore ?? 0) - (a.styleScore ?? 0));

  const getEmblemSymbol = (id?: ClanEmblemId) =>
    CLAN_EMBLEMS.find((e) => e.id === id)?.symbol ?? '♛';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
      <div className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-indigo-400/30 bg-slate-950/95 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'chat' as const, label: 'Chat', icon: MessageSquare, active: 'bg-indigo-500 text-white' },
              { id: 'leaderboard' as const, label: 'Reyting', icon: Trophy, active: 'bg-amber-400 text-slate-950' },
              { id: 'fashion' as const, label: 'Moda', icon: Sparkles, active: 'bg-pink-400 text-slate-950' },
              { id: 'clan' as const, label: 'Klan', icon: Shield, active: 'bg-cyan-400 text-slate-950' },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold ${
                    tab === t.id ? t.active : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" /> {t.label}
                </button>
              );
            })}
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

        {tab === 'chat' && (
          <div className="flex flex-1 flex-col overflow-hidden p-4">
            <div className="flex-1 space-y-2 overflow-y-auto pr-1">
              {messages.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-400">
                  Hali xabar yo‘q. Haydovchilarga salom yo‘llang!
                </div>
              ) : (
                messages.map((m) => (
                  <div key={m.id} className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2">
                    <div className="text-[11px] font-bold text-indigo-300">{m.sender}</div>
                    <div className="text-xs text-slate-100">{m.text}</div>
                  </div>
                ))
              )}
            </div>
            <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
              <input
                type="text"
                maxLength={180}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Xabar yozing..."
                className="flex-1 rounded-xl border border-white/15 bg-slate-900 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-indigo-400 focus:outline-none"
              />
              <button
                type="submit"
                className="flex items-center gap-1 rounded-xl bg-indigo-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-400"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        )}

        {tab === 'leaderboard' && (
          <div className="flex-1 space-y-2 overflow-y-auto p-4">
            {wealthRows.map((row, idx) => (
              <div
                key={`${row.playerId}_${idx}`}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-400/20 text-xs font-extrabold tabular-nums text-amber-300">
                    {idx + 1}
                  </span>
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                      <span style={row.clanColor ? { color: row.clanColor } : undefined}>{row.username}</span>
                      {row.clanName && (
                        <span
                          className="rounded px-1.5 py-0.5 text-[9px] font-bold text-slate-950"
                          style={{ backgroundColor: row.clanColor || '#facc15' }}
                        >
                          {getEmblemSymbol(row.clanEmblem as ClanEmblemId | undefined)} {row.clanName}
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-400">{row.xp} XP</div>
                  </div>
                </div>
                <span className="text-xs font-extrabold tabular-nums text-emerald-300">{formatSom(row.wealth)}</span>
              </div>
            ))}
          </div>
        )}

        {tab === 'fashion' && (
          <div className="flex-1 space-y-2 overflow-y-auto p-4">
            <div className="mb-2 rounded-xl border border-pink-400/25 bg-pink-500/10 px-3 py-2 text-[11px] text-pink-200">
              Sizning moda ballingiz: <strong>{localStyleScore}</strong> (kiyim, mashina, uy, tatu, auksion va rasmlar)
            </div>
            {styleRows.map((row, idx) => (
              <div
                key={`${row.playerId}_f_${idx}`}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5"
              >
                <div className="flex items-center gap-2.5">
                  {idx === 0 ? (
                    <Crown className="h-5 w-5 animate-bounce text-amber-300" style={{ animationDuration: '2s' }} />
                  ) : idx < 3 ? (
                    <Star className="h-4 w-4 animate-spin text-pink-300" style={{ animationDuration: '6s' }} />
                  ) : (
                    <span className="w-5 text-center text-xs font-bold text-slate-400">{idx + 1}</span>
                  )}
                  <span className="text-xs font-bold text-white" style={row.clanColor ? { color: row.clanColor } : undefined}>
                    {row.username}
                  </span>
                </div>
                <span className="text-xs font-black tabular-nums text-pink-300">
                  {row.styleScore ?? localStyleScore} ⭐
                </span>
              </div>
            ))}
          </div>
        )}

        {tab === 'clan' && (
          <form onSubmit={handleClanSave} className="space-y-3.5 p-4 text-xs">
            <div className="rounded-xl border border-cyan-400/25 bg-cyan-500/10 px-3 py-2 text-[11px] text-cyan-200">
              {localClan
                ? `Hozirgi jamoangiz: ${getEmblemSymbol(localClan.emblem)} ${localClan.name}`
                : 'O‘z jamoangizni tuzing — onlayn xaritada nomingiz jamoa rangida ko‘rinadi.'}
            </div>

            <div>
              <label className="mb-1 block font-bold text-slate-300">Jamoa nomi</label>
              <input
                type="text"
                maxLength={18}
                value={clanName}
                onChange={(e) => setClanName(e.target.value)}
                placeholder="Masalan: Registon Bo‘rilari"
                className="w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <div className="mb-1.5 font-bold text-slate-300">Belgi (logo)</div>
              <div className="grid grid-cols-4 gap-2">
                {CLAN_EMBLEMS.map((emb) => (
                  <button
                    key={emb.id}
                    type="button"
                    onClick={() => setClanEmblem(emb.id)}
                    className={`rounded-xl border py-2 text-center font-bold ${
                      clanEmblem === emb.id
                        ? 'border-cyan-300 bg-cyan-400/20 text-white'
                        : 'border-white/10 bg-white/5 text-slate-300'
                    }`}
                  >
                    <div className="text-base">{emb.symbol}</div>
                    <div className="text-[10px]">{emb.label}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 font-bold text-slate-300">Jamoa rangi</div>
              <div className="flex flex-wrap gap-2">
                {CLAN_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setClanColor(hex)}
                    className={`h-7 w-7 rounded-full border-2 ${
                      clanColor === hex ? 'scale-110 border-white' : 'border-white/20'
                    }`}
                    style={{ backgroundColor: hex }}
                    aria-label={hex}
                  />
                ))}
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                className="flex-1 rounded-xl bg-cyan-400 py-2 font-extrabold text-slate-950 hover:bg-cyan-300"
              >
                Saqlash
              </button>
              {localClan && (
                <button
                  type="button"
                  onClick={() => {
                    onSaveClan(null);
                    setClanName('');
                  }}
                  className="rounded-xl border border-rose-400/35 bg-rose-500/15 px-3 py-2 font-bold text-rose-200 hover:bg-rose-500/25"
                >
                  Chiqish
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
