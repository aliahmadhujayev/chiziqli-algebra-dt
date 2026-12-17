import { useEffect, useRef, useState } from 'react';
import {
  Send,
  Mic,
  MicOff,
  Volume2,
  Square,
  ImagePlus,
  X,
  Calculator,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import { RichMath } from './MathTex';
import { useLanguage } from '../context/LanguageContext';
import { useProgress } from '../utils/progressStore';
import { callAiUstoz, cleanLatexForSpeech } from '../utils/aiClient';
import { compressImageFile } from '../utils/imageUtils';
import { getTopicNumber } from '../data/topics';

const SPEECH_LANG_MAP = {
  uz: 'uz-UZ',
  ru: 'ru-RU',
  en: 'en-US',
};

function TeacherAvatar({ state = 'idle', size = 48 }) {
  const isListening = state === 'listening';
  const isThinking = state === 'thinking';
  const isSpeaking = state === 'speaking';

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      {/* Tinglash to'lqinlari */}
      {isListening && (
        <>
          <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/50" />
          <span className="absolute -inset-1 animate-pulse rounded-full border-2 border-emerald-400/70" />
        </>
      )}

      {/* O'ylash aylanuvchi halqasi */}
      {isThinking && (
        <span className="absolute -inset-1 animate-spin rounded-full border-2 border-dashed border-amber-400" />
      )}

      {/* Gapirish nurlanishi */}
      {isSpeaking && (
        <span className="absolute -inset-1 animate-pulse rounded-full border-2 border-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.75)]" />
      )}

      <svg
        viewBox="0 0 64 64"
        className="relative h-full w-full drop-shadow-sm"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="avatarGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4f46e5" />
            <stop offset="100%" stopColor="#0ea5e9" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="30" fill="url(#avatarGrad)" />
        {/* Akademik qalpoqcha */}
        <polygon points="32,8 50,16 32,24 14,16" fill="#fbbf24" />
        <rect x="22" y="20" width="20" height="5" rx="2" fill="#f59e0b" />
        {/* Yuz */}
        <circle cx="32" cy="36" r="14" fill="#fde68a" />
        {/* Ko'zoynak va ko'zlar */}
        <circle cx="26.5" cy="34.5" r="3.6" fill="#ffffff" stroke="#1e293b" strokeWidth="1.5" />
        <circle cx="37.5" cy="34.5" r="3.6" fill="#ffffff" stroke="#1e293b" strokeWidth="1.5" />
        <line x1="30.1" y1="34.5" x2="33.9" y2="34.5" stroke="#1e293b" strokeWidth="1.5" />
        <circle cx="26.5" cy="34.5" r="1.4" fill="#0f172a" />
        <circle cx="37.5" cy="34.5" r="1.4" fill="#0f172a" />
        {/* Og'iz: gapirish mimikasi */}
        {isSpeaking ? (
          <ellipse cx="32" cy="42.5" rx="3.5" ry="2.6" fill="#be123c" className="animate-pulse" />
        ) : isThinking ? (
          <line x1="29" y1="42.5" x2="35" y2="41.5" stroke="#78350f" strokeWidth="2" strokeLinecap="round" />
        ) : (
          <path
            d="M 27.5 41.5 Q 32 45 36.5 41.5"
            fill="none"
            stroke="#78350f"
            strokeWidth="2"
            strokeLinecap="round"
          />
        )}
      </svg>

      {/* Gapirish equalizer chiziqchalari */}
      {isSpeaking && (
        <span className="absolute -right-1 -bottom-1 flex items-end gap-0.5 rounded-full bg-slate-900 px-1.5 py-1 shadow">
          <span className="h-2 w-0.5 animate-bounce bg-cyan-400" style={{ animationDelay: '0ms' }} />
          <span className="h-3 w-0.5 animate-bounce bg-emerald-400" style={{ animationDelay: '120ms' }} />
          <span className="h-2 w-0.5 animate-bounce bg-cyan-400" style={{ animationDelay: '240ms' }} />
        </span>
      )}
    </div>
  );
}

function FormattedMathReply({ text }) {
  const lines = String(text || '').split('\n');
  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {lines.map((line, i) =>
        line.trim() ? (
          <p key={i}>
            <RichMath text={line} />
          </p>
        ) : (
          <div key={i} className="h-1" />
        ),
      )}
    </div>
  );
}

export default function FloatingAiTutor({
  currentTopic = null,
  projectorMode = false,
  onOpenOfflineCalculator,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [avatarState, setAvatarState] = useState('idle'); // 'idle' | 'listening' | 'thinking' | 'speaking'
  const [input, setInput] = useState('');
  const [pendingImage, setPendingImage] = useState(null);
  const [speakingMsgId, setSpeakingMsgId] = useState(null);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        "Assalomu alaykum! Men Qo'qon universitetining AI Ustoziman. Istagan formula, matritsa yoki differensial tenglama haqida yozing, ovozda so'rang yoki rasm yuklang — sodda qilib tushuntirib beraman!",
    },
  ]);
  const [fallbackNotice, setFallbackNotice] = useState(null);

  const { lang } = useLanguage();
  const progress = useProgress();
  const recognitionRef = useRef(null);
  const fileInputRef = useRef(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (window.__pendingAiOpen) {
      setIsOpen(true);
      if (window.__pendingAiPrompt) {
        setInput(window.__pendingAiPrompt);
      }
      window.__pendingAiOpen = false;
      window.__pendingAiPrompt = '';
    }
    const onOpenEvent = (event) => {
      setIsOpen(true);
      const customPrompt = event?.detail?.prompt;
      if (customPrompt) {
        setInput(customPrompt);
      }
      window.__pendingAiOpen = false;
      window.__pendingAiPrompt = '';
    };
    window.addEventListener('open-ai-ustoz', onOpenEvent);
    return () => window.removeEventListener('open-ai-ustoz', onOpenEvent);
  }, []);

  useEffect(() => {
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen, fallbackNotice]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const stateLabel =
    avatarState === 'listening'
      ? 'Tinglayapman...'
      : avatarState === 'thinking'
        ? "O'ylayapman..."
        : avatarState === 'speaking'
          ? 'Tushuntiryapman...'
          : currentTopic
            ? `${getTopicNumber(currentTopic)}-mavzu yordamchisi`
            : 'Tayyor · Savol bering';

  const handleToggleVoiceInput = () => {
    const SpeechRec =
      typeof window !== 'undefined' &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);

    if (!SpeechRec) {
      setFallbackNotice({
        code: 'SPEECH_UNSUPPORTED',
        error:
          "Brauzeringiz ovozli kiritishni (Web Speech API) qo'llab-quvvatlamaydi. Iltimos, Chrome/Edge brauzeridan foydalaning yoki savolni yozing.",
      });
      return;
    }

    if (avatarState === 'listening' && recognitionRef.current) {
      recognitionRef.current.stop();
      setAvatarState('idle');
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = SPEECH_LANG_MAP[lang] || 'uz-UZ';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setAvatarState('listening');
    recognition.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    recognition.onerror = () => setAvatarState('idle');
    recognition.onend = () => setAvatarState((cur) => (cur === 'listening' ? 'idle' : cur));

    recognitionRef.current = recognition;
    recognition.start();
  };

  const handleSpeak = (msgId, text) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    if (speakingMsgId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
      setAvatarState('idle');
      return;
    }

    window.speechSynthesis.cancel();
    const cleanText = cleanLatexForSpeech(text);
    const utter = new SpeechSynthesisUtterance(cleanText);
    utter.lang = SPEECH_LANG_MAP[lang] || 'uz-UZ';
    utter.rate = 0.98;
    utter.onstart = () => {
      setSpeakingMsgId(msgId);
      setAvatarState('speaking');
    };
    utter.onend = () => {
      setSpeakingMsgId(null);
      setAvatarState('idle');
    };
    utter.onerror = () => {
      setSpeakingMsgId(null);
      setAvatarState('idle');
    };
    window.speechSynthesis.speak(utter);
  };

  const handleAttachImage = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 1600, 0.84);
      setPendingImage(compressed);
      setFallbackNotice(null);
    } catch (err) {
      setFallbackNotice({ code: 'IMAGE_ERROR', error: err.message });
    }
  };

  const handleSend = async (customText) => {
    const textToSend = (customText ?? input).trim();
    if (!textToSend && !pendingImage) return;
    if (avatarState === 'thinking') return;

    setFallbackNotice(null);
    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: textToSend || 'Rasmdagi masalani tushuntirib bering.',
      imageUrl: pendingImage?.dataUrl,
    };

    const imageSnapshot = pendingImage;
    setMessages((prev) => [...prev, userMsg]);
    if (!customText) setInput('');
    setPendingImage(null);
    setAvatarState('thinking');

    const payload = imageSnapshot
      ? {
          mode: 'photo',
          imageBase64: imageSnapshot.base64,
          mediaType: imageSnapshot.mediaType,
          prompt: textToSend,
          lang,
        }
      : {
          mode: 'chat',
          message: textToSend,
          history: messages
            .filter((m) => m.id !== 'welcome')
            .slice(-8)
            .map((m) => ({ role: m.role, content: m.content })),
          topicTitle: currentTopic ? `${getTopicNumber(currentTopic)}. ${currentTopic.title}` : '',
          lang,
          weakConcepts: (progress.mistakes || []).slice(0, 4),
        };

    const res = await callAiUstoz(payload);
    setAvatarState('idle');

    if (!res.ok) {
      setFallbackNotice({ code: res.code, error: res.error });
      return;
    }

    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: res.reply,
      },
    ]);
  };

  return (
    <>
      {/* Qalqib chiquvchi asosiy tugma (sukutda faqat logo, ustiga kelganda kengayadi) */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className={`group print:hidden fixed right-3 bottom-3 sm:right-4 sm:bottom-4 z-40 flex items-center rounded-full border border-indigo-400/50 bg-slate-900/95 text-white shadow-xl backdrop-blur-md transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-indigo-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
            projectorMode
              ? 'p-1.5 text-xs hover:pr-3.5 focus-visible:pr-3.5'
              : 'p-1.5 text-sm hover:pr-4 focus-visible:pr-4'
          }`}
          aria-label="AI Ustozni ochish"
          title="AI Ustoz"
        >
          <TeacherAvatar state={avatarState} size={projectorMode ? 32 : 36} />
          <div className="max-w-0 overflow-hidden whitespace-nowrap text-left opacity-0 transition-all duration-300 ease-out group-hover:ml-2.5 group-hover:max-w-[200px] group-hover:opacity-100 group-focus-visible:ml-2.5 group-focus-visible:max-w-[200px] group-focus-visible:opacity-100">
            <p className="font-extrabold leading-tight">AI Ustoz</p>
            {!projectorMode && (
              <p className="text-[11px] font-medium text-cyan-300">Savol bering · Ovoz/Rasm</p>
            )}
          </div>
        </button>
      )}

      {/* AI Ustoz chat oynasi */}
      {isOpen && (
        <div
          className="print:hidden fixed left-2 right-2 bottom-2 sm:left-auto sm:right-4 sm:bottom-4 z-50 flex h-[78vh] max-h-[540px] w-auto sm:w-full max-w-md flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
          role="dialog"
          aria-label="AI Ustoz bilan jonli suhbat"
        >
          {/* Sarlavha + Jonli Avatar */}
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 px-4 py-3 text-white dark:border-slate-800">
            <div className="flex min-w-0 items-center gap-3">
              <TeacherAvatar state={avatarState} size={44} />
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-sm font-extrabold">
                  <span>AI Ustoz</span>
                  <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                </p>
                <p className="truncate text-xs font-medium text-cyan-200">{stateLabel}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
              aria-label="Yopish"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Xabarlar maydoni */}
          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              const isThisSpeaking = speakingMsgId === msg.id;

              return (
                <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 ${
                      isUser
                        ? 'bg-indigo-600 text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-100'
                    }`}
                  >
                    {msg.imageUrl && (
                      <img
                        src={msg.imageUrl}
                        alt="Yuklangan masala rasmi"
                        className="mb-2 max-h-40 rounded-lg border border-white/20 object-contain"
                      />
                    )}

                    {isUser ? (
                      <p className="text-sm font-medium">{msg.content}</p>
                    ) : (
                      <>
                        <FormattedMathReply text={msg.content} />
                        <div className="mt-2 flex items-center justify-end border-t border-slate-200/70 pt-1.5 dark:border-slate-700/70">
                          <button
                            type="button"
                            onClick={() => handleSpeak(msg.id, msg.content)}
                            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                              isThisSpeaking
                                ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-200'
                                : 'text-indigo-600 hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-indigo-950/60'
                            }`}
                          >
                            {isThisSpeaking ? (
                              <>
                                <Square className="h-3 w-3" />
                                <span>To&apos;xtatish</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="h-3.5 w-3.5" />
                                <span>Ovozda eshitish</span>
                              </>
                            )}
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              );
            })}

            {avatarState === 'thinking' && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-800 dark:border-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-200">
                  AI Ustoz javob tayyorlamoqda...
                </div>
              </div>
            )}

            {/* Zaxira (Fallback) yo'riqnomasi + Offline Kalkulyator tugmasi */}
            {fallbackNotice && (
              <div className="space-y-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-100">
                <div className="flex items-start gap-2 font-bold">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  <p>{fallbackNotice.error}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    onOpenOfflineCalculator?.();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
                >
                  <Calculator className="h-3.5 w-3.5" />
                  <span>Offline Kalkulyatorga o&apos;tish →</span>
                </button>
              </div>
            )}
          </div>

          {/* Tezkor savol chiplari */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-slate-100 bg-slate-50/70 px-3 py-2 dark:border-slate-800 dark:bg-slate-800/30">
            <button
              type="button"
              onClick={() =>
                handleSend(
                  currentTopic
                    ? `${currentTopic.title} mavzusini eng sodda misol bilan tushuntirib bering.`
                    : "Determinant va teskari matritsa farqini sodda qilib tushuntiring.",
                )
              }
              className="shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              Sodda tushuntirish
            </button>
            <button
              type="button"
              onClick={() =>
                handleSend("Laplas teoremasi bo'yicha 3x3 determinantni qanday tez hisoblaymiz?")
              }
              className="shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              Misol yechish
            </button>
          </div>

          {/* Biriktirilgan rasm preview */}
          {pendingImage && (
            <div className="flex items-center justify-between border-t border-slate-200 bg-indigo-50/60 px-3 py-2 text-xs dark:border-slate-800 dark:bg-indigo-950/30">
              <div className="flex items-center gap-2">
                <img
                  src={pendingImage.dataUrl}
                  alt="Preview"
                  className="h-9 w-9 rounded object-cover"
                />
                <span className="font-bold text-indigo-900 dark:text-indigo-200">
                  Rasm tayyor ({pendingImage.approxKb} KB)
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPendingImage(null)}
                className="rounded p-1 text-slate-500 hover:text-rose-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Kiritish paneli */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-1.5 border-t border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAttachImage}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              title="Rasm yuklash"
              aria-label="Rasm yuklash"
            >
              <ImagePlus className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleToggleVoiceInput}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition ${
                avatarState === 'listening'
                  ? 'border-emerald-500 bg-emerald-500 text-white'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
              title="Ovoz bilan savol berish"
              aria-label="Ovoz bilan savol berish"
            >
              {avatarState === 'listening' ? (
                <MicOff className="h-4 w-4" />
              ) : (
                <Mic className="h-4 w-4" />
              )}
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Savolingizni yozing..."
              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />

            <button
              type="submit"
              disabled={avatarState === 'thinking' || (!input.trim() && !pendingImage)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white transition hover:bg-indigo-700 disabled:opacity-40"
              aria-label="Yuborish"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
