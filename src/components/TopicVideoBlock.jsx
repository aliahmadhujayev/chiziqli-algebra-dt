import { useEffect, useState } from 'react';
import {
  PlayCircle,
  Clock,
  Youtube,
  Save,
  Trash2,
  ExternalLink,
  BookMarked,
  Check,
} from 'lucide-react';
import { getTopicExtras, parseYoutubeId } from '../data/topicExtras';
import { RichMath } from './MathTex';
import { setTopicVideoUrl, useProgress } from '../utils/progressStore';
import { useAuth } from '../context/AuthContext';

export default function TopicVideoBlock({ topic }) {
  const extras = getTopicExtras(topic?.id);
  const video = extras?.videoLesson;
  const progress = useProgress();
  const { isTeacher } = useAuth();

  const savedUrl = progress.topicVideos?.[topic?.id] || '';
  const youtubeId = parseYoutubeId(savedUrl || video?.defaultYoutubeId || '');

  const [urlInput, setUrlInput] = useState(savedUrl);
  const [savedNotice, setSavedNotice] = useState(false);
  const [urlError, setUrlError] = useState('');

  useEffect(() => {
    setUrlInput(savedUrl);
    setUrlError('');
  }, [savedUrl, topic?.id]);

  if (!video) return null;

  const handleSaveUrl = (e) => {
    e.preventDefault();
    const trimmed = urlInput.trim();
    if (!trimmed) {
      setUrlError('');
      setTopicVideoUrl(topic.id, '');
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
      return;
    }
    const parsed = parseYoutubeId(trimmed);
    if (!parsed) {
      setUrlError("To'g'ri YouTube video havolasi (watch?v=..., youtu.be/..., shorts/...) yoki 11 belgili video ID kiriting.");
      return;
    }
    setUrlError('');
    setTopicVideoUrl(topic.id, trimmed);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleClearUrl = () => {
    setUrlInput('');
    setUrlError('');
    setTopicVideoUrl(topic.id, '');
  };

  const searchQuery = encodeURIComponent(`${topic.title} dars ma'ruza`);

  return (
    <section className="mt-8 rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/70 via-white to-slate-50 p-5 shadow-sm dark:border-indigo-900/60 dark:from-indigo-950/30 dark:via-slate-900 dark:to-slate-900 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-indigo-100 pb-4 dark:border-slate-800">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-100 px-3 py-1 text-xs font-extrabold text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">
            <PlayCircle className="h-3.5 w-3.5" />
            <span>Video dars va vaqt belgili konspekt</span>
          </div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
            {video.title}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">{video.description}</p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
          <Clock className="h-3.5 w-3.5 text-indigo-500" />
          <span>{video.duration}</span>
        </span>
      </div>

      {/* Moslashuvchan YouTube embed pleyer + vaqt belgilari */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-3">
          {youtubeId ? (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-black shadow-sm dark:border-slate-800 aspect-video">
              <iframe
                title={video.title}
                src={`https://www.youtube-nocookie.com/embed/${youtubeId}`}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="flex aspect-video flex-col items-center justify-center rounded-xl border-2 border-dashed border-indigo-200 bg-white/90 p-6 text-center dark:border-indigo-900/70 dark:bg-slate-950/70">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
                <Youtube className="h-7 w-7" />
              </div>
              <p className="mt-3 text-base font-extrabold text-slate-900 dark:text-white">
                Video ma&apos;ruza pleyeri tayyor
              </p>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {isTeacher
                  ? "O'qituvchi sifatida quyidagi maydonga istalgan YouTube havolasi yoki video ID sini kiritib saqlang — talabalar shu yerda tomosha qiladi."
                  : "O'qituvchi ushbu mavzuga YouTube video havolasini qo'shganda dars videosi shu oynada ochiladi. Ungacha konspekt va formulalarni ko'rib chiqishingiz mumkin."}
              </p>
              <a
                href={`https://www.youtube.com/results?search_query=${searchQuery}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>YouTube&apos;dan mavzu bo&apos;yicha dars izlash</span>
              </a>
            </div>
          )}

          {/* O'qituvchi rejimida YouTube URL/ID qo'shish */}
          {isTeacher && (
            <form
              onSubmit={handleSaveUrl}
              className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 dark:border-amber-900/60 dark:bg-amber-950/30"
            >
              <p className="text-xs font-extrabold text-amber-900 dark:text-amber-200">
                O&apos;qituvchi boshqaruvi: Mavzu uchun YouTube video havolasi
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <input
                  type="text"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://youtube.com/watch?v=... yoki 11 belgili ID"
                  className="min-w-0 flex-1 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
                >
                  {savedNotice ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
                  <span>{savedNotice ? 'Saqlandi' : 'Saqlash'}</span>
                </button>
                {savedUrl && (
                  <button
                    type="button"
                    onClick={handleClearUrl}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:bg-slate-900 dark:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>O&apos;chirish</span>
                  </button>
                )}
              </div>
              {urlError && (
                <p className="mt-2 text-xs font-bold text-rose-600 dark:text-rose-400">
                  {urlError}
                </p>
              )}
            </form>
          )}
        </div>

        {/* Vaqt belgili reja va qisqa konspekt */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-5 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950/60">
          <div>
            <h4 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Clock className="h-3.5 w-3.5 text-indigo-500" />
              <span>Dars bo&apos;limlari (Timestamplar)</span>
            </h4>
            <ul className="mt-3.5 space-y-2.5">
              {video.timestamps.map((item) => (
                <li
                  key={item.time}
                  className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-sm leading-relaxed dark:border-slate-800 dark:bg-slate-900"
                >
                  <span className="mt-0.5 shrink-0 rounded-md bg-indigo-100 px-2 py-0.5 font-mono text-xs font-bold text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">
                    {item.time}
                  </span>
                  <span className="font-medium leading-relaxed text-slate-700 dark:text-slate-200">
                    {item.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
            <h4 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <BookMarked className="h-3.5 w-3.5 text-emerald-500" />
              <span>Qisqa konspekt eslatmalari</span>
            </h4>
            <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {video.summaryNotes.map((note, idx) => (
                <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                  <span>
                    <RichMath text={note} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
