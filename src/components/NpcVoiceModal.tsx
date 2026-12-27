import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Send, ShieldAlert, Volume2, VolumeX, X, Loader2 } from 'lucide-react';
import { detectInsultText, NPC_INSULT_REACTIONS } from '../game/prisonAndWorldRules';
import type { AiNpcProfile } from '../game/npcs';
import type { TimeOfDay } from '../game/types';

interface ChatMessage {
  role: 'user' | 'npc';
  text: string;
}

interface NpcVoiceModalProps {
  npc: AiNpcProfile;
  cityName: string;
  timeOfDay: TimeOfDay;
  onClose: () => void;
  onSpeakingChange?: (speaking: boolean) => void;
  onInsultNpc?: (npcName: string, line: string) => void;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionInstance) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as Record<string, unknown>;
  return (w.SpeechRecognition || w.webkitSpeechRecognition || null) as (new () => SpeechRecognitionInstance) | null;
}

export function NpcVoiceModal({
  npc,
  cityName,
  timeOfDay,
  onClose,
  onSpeakingChange,
  onInsultNpc,
}: NpcVoiceModalProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([{ role: 'npc', text: npc.greeting }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [volume, setVolume] = useState(0.85);
  const [voiceMuted, setVoiceMuted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [micAvailable, setMicAvailable] = useState(true);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recogRef = useRef<SpeechRecognitionInstance | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setSpeaking(false);
    onSpeakingChange?.(false);
  };

  const stopListening = () => {
    if (recogRef.current) {
      try {
        recogRef.current.abort();
      } catch {
        // ignore
      }
      recogRef.current = null;
    }
    setListening(false);
  };

  const playNpcVoice = async (text: string) => {
    if (voiceMuted || !text.trim()) return;
    stopAudio();
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: text.slice(0, 250),
          voice: npc.voice,
          style: npc.voiceStyle,
        }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
      if (!data.audioBase64) return;
      const src = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
      const el = new Audio(src);
      el.volume = volume;
      audioRef.current = el;
      setSpeaking(true);
      onSpeakingChange?.(true);
      el.onended = () => {
        setSpeaking(false);
        onSpeakingChange?.(false);
        audioRef.current = null;
      };
      el.onerror = () => {
        setSpeaking(false);
        onSpeakingChange?.(false);
        audioRef.current = null;
      };
      await el.play().catch(() => {
        setSpeaking(false);
        onSpeakingChange?.(false);
      });
    } catch {
      setSpeaking(false);
      onSpeakingChange?.(false);
    }
  };

  useEffect(() => {
    setMicAvailable(Boolean(getSpeechRecognitionCtor()));
    void playNpcVoice(npc.greeting);
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyX' || e.code === 'Escape') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (e.code === 'KeyX' && tag === 'INPUT') return;
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      stopListening();
      stopAudio();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [npc.id]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = voiceMuted ? 0 : volume;
  }, [volume, voiceMuted]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (textRaw: string) => {
    const text = textRaw.trim();
    if (!text || loading) return;
    setErrorMsg(null);
    setInput('');
    const nextHistory = [...messages, { role: 'user' as const, text }];
    setMessages(nextHistory);
    stopAudio();

    if (detectInsultText(text)) {
      const reaction = NPC_INSULT_REACTIONS[Math.floor(Math.random() * NPC_INSULT_REACTIONS.length)];
      setMessages((prev) => [...prev, { role: 'npc', text: reaction }]);
      setErrorMsg('Politsiya (102) chaqirildi! Qo‘lga olish boshlanmoqda...');
      void playNpcVoice(reaction);
      window.setTimeout(() => {
        onInsultNpc?.(npc.name, text);
        onClose();
      }, 950);
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/npc-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          npc: {
            name: npc.name,
            age: npc.age,
            profession: npc.profession,
            district: npc.district,
            personality: npc.personality,
            backstory: npc.backstory,
          },
          cityName,
          timeOfDay,
          history: nextHistory.slice(-10),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        setErrorMsg(data.error || 'AI javob bera olmadi. Matn yoki keyinroq qayta urinib ko‘ring.');
        return;
      }
      setMessages((prev) => [...prev, { role: 'npc', text: data.reply! }]);
      void playNpcVoice(data.reply);
    } catch {
      setErrorMsg('Server bilan aloqa uzildi. O‘yin davom etmoqda.');
    } finally {
      setLoading(false);
    }
  };

  const toggleMic = () => {
    if (listening) {
      stopListening();
      return;
    }
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setMicAvailable(false);
      setErrorMsg('Brauzer mikrofonni qo‘llamaydi. Matn orqali yozishingiz mumkin.');
      return;
    }
    setErrorMsg(null);
    stopAudio();
    const recog = new Ctor();
    recog.lang = 'uz-UZ';
    recog.interimResults = false;
    recog.maxAlternatives = 1;
    recog.onresult = (ev) => {
      const transcript = ev.results?.[0]?.[0]?.transcript || '';
      if (transcript.trim()) {
        void sendMessage(transcript.trim());
      }
    };
    recog.onerror = (ev) => {
      setListening(false);
      recogRef.current = null;
      if (ev.error === 'not-allowed' || ev.error === 'permission-denied') {
        setErrorMsg('Mikrofon ruxsati berilmadi. Matn orqali gaplashishingiz mumkin.');
      } else {
        setErrorMsg('Ovoz aniqlanmadi. Qayta bosing yoki matn yozing.');
      }
    };
    recog.onend = () => {
      setListening(false);
      recogRef.current = null;
    };
    recogRef.current = recog;
    try {
      recog.start();
      setListening(true);
    } catch {
      setListening(false);
      setErrorMsg('Mikrofonni ishga tushirib bo‘lmadi.');
    }
  };

  return (
    <div className="fixed inset-x-0 bottom-3 z-50 flex justify-center px-3 pointer-events-none">
      <div className="pointer-events-auto w-full max-w-lg rounded-2xl border border-amber-400/35 bg-slate-950/95 shadow-2xl overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-slate-900/90 px-4 py-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-amber-300 truncate">{npc.name}</h3>
              <span className="text-[11px] font-semibold text-teal-300">
                {npc.age} yosh
              </span>
              {speaking && (
                <span className="text-[11px] font-semibold text-emerald-400">
                  ● Gapirmoqda
                </span>
              )}
              {listening && (
                <span className="text-[11px] font-semibold text-rose-400">
                  ● Tinglamoqda
                </span>
              )}
            </div>
            <p className="text-xs text-slate-300 truncate">
              {npc.profession} · {npc.district}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (!voiceMuted) stopAudio();
                setVoiceMuted((v) => !v);
              }}
              aria-label={voiceMuted ? 'Ovozni yoqish' : 'Ovozni o‘chirish'}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-slate-800 hover:bg-slate-700 transition cursor-pointer"
            >
              {voiceMuted ? <VolumeX className="h-4 w-4 text-rose-400" /> : <Volume2 className="h-4 w-4 text-amber-300" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 items-center gap-1.5 rounded-xl border border-rose-400/40 bg-rose-600/90 px-3 text-xs font-bold text-white hover:bg-rose-500 transition cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              <span>[X] Yakunlash</span>
            </button>
          </div>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="max-h-56 overflow-y-auto px-4 py-3 space-y-2.5">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[86%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-amber-500 text-slate-950 font-medium'
                    : 'bg-slate-800 text-slate-100 border border-white/10'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-xs text-slate-400 px-1">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-300" />
              <span>{npc.name} o‘ylab javob bermoqda...</span>
            </div>
          )}
          {errorMsg && (
            <div className="rounded-xl border border-rose-400/35 bg-rose-950/60 px-3 py-2 text-xs text-rose-200">
              {errorMsg}
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="border-t border-white/10 bg-slate-900/80 px-3.5 py-2.5 space-y-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleMic}
              disabled={loading || !micAvailable}
              className={`flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition cursor-pointer disabled:opacity-50 ${
                listening
                  ? 'bg-rose-600 text-white border border-rose-300'
                  : 'bg-teal-600 hover:bg-teal-500 text-white'
              }`}
              title={micAvailable ? 'Mikrofon orqali gapirish' : 'Brauzer mikrofonni qo‘llamaydi'}
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              <span>{listening ? 'To‘xtatish' : 'Gapirish'}</span>
            </button>

            <form
              className="flex flex-1 items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(input);
              }}
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Savolingizni yozing yoki mikrofonni bosing..."
                maxLength={400}
                className="h-10 w-full rounded-xl border border-white/15 bg-slate-950 px-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Yuborish"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-slate-950 hover:bg-amber-300 transition cursor-pointer disabled:opacity-45"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>

          <div className="flex items-center justify-between gap-3 text-[11px] text-slate-400 px-0.5">
            <button
              type="button"
              data-testid="npc-insult-btn"
              onClick={() => void sendMessage('Ey ahmoq, yo‘qol!')}
              disabled={loading}
              className="flex items-center gap-1 rounded-lg border border-rose-500/45 bg-rose-950/60 px-2.5 py-1 text-[10px] font-bold text-rose-300 hover:bg-rose-800/70 cursor-pointer disabled:opacity-50"
            >
              <ShieldAlert className="h-3 w-3" />
              <span>So‘kinish (102)</span>
            </button>
            <div className="flex items-center gap-2">
              <span>Ovoz</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={voiceMuted ? 0 : volume}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setVolume(v);
                  if (v > 0 && voiceMuted) setVoiceMuted(false);
                }}
                className="h-1.5 w-24 accent-amber-400 cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
