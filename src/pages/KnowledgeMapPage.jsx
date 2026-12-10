import { useMemo, useState } from 'react';
import {
  Map,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ArrowRight,
  CheckCircle2,
  Clock,
  Circle,
  GitBranch,
} from 'lucide-react';
import { TOPICS, SECTIONS, getTopicNumber } from '../data/topics';
import { useProgress } from '../utils/progressStore';

const NODE_W = 166;
const NODE_H = 68;

const NODE_POSITIONS = {
  // 1-bo'lim: Chiziqli algebra asosiy zanjiri
  1: { x: 105, y: 110, short: 'Matritsalar' },
  2: { x: 315, y: 110, short: 'Determinantlar' },
  3: { x: 525, y: 110, short: 'Rang & Teskari' },
  4: { x: 735, y: 110, short: 'ChATS (Kramer/Gauss)' },
  5: { x: 965, y: 110, short: 'Bir jinsli ChATS' },

  // Vektor, fazo va chiziqli operatorlar tarmog'i
  6: { x: 105, y: 265, short: 'Vektorlar' },
  7: { x: 345, y: 235, short: 'Yevklid fazosi' },
  16: { x: 345, y: 340, short: "Tekislik va to'g'ri chiziq" },
  8: { x: 645, y: 245, short: 'Chiziqli operatorlar' },

  // 2-bo'lim: Differensial tenglamalar tarmog'i
  9: { x: 105, y: 485, short: 'DT ga kirish' },
  10: { x: 315, y: 485, short: 'Ajraluvchi & Bir jinsli' },
  11: { x: 525, y: 485, short: 'Chiziqli & Bernulli' },
  14: { x: 525, y: 595, short: 'Lagranj & Klero' },
  12: { x: 755, y: 440, short: '2-tartibli DT' },
  13: { x: 755, y: 555, short: "To'la differensial" },
  17: { x: 990, y: 540, short: 'Yuqori tartibli DT' },
  15: { x: 990, y: 405, short: 'ODT sistemalari' },
};

const EDGES = [
  // Chiziqli algebra
  { from: 1, to: 2 },
  { from: 2, to: 3 },
  { from: 3, to: 4 },
  { from: 4, to: 5 },
  { from: 3, to: 8, dashed: true },
  { from: 4, to: 8, dashed: true },
  // Vektor va fazo
  { from: 6, to: 7 },
  { from: 6, to: 16 },
  { from: 7, to: 8 },
  { from: 8, to: 15 },
  // Differensial tenglamalar
  { from: 9, to: 10 },
  { from: 10, to: 11 },
  { from: 10, to: 14 },
  { from: 11, to: 12 },
  { from: 11, to: 13 },
  { from: 12, to: 15 },
  { from: 12, to: 17 },
  { from: 17, to: 15, dashed: true },
  { from: 13, to: 15 },
  { from: 14, to: 15, dashed: true },
];

function getTopicStatus(topicId, progress) {
  const quiz = progress?.quizResults?.[topicId];
  const visited = Boolean(progress?.visitedTopics?.[topicId]);
  const completed = Boolean(progress?.completedTopics?.[topicId]);

  if (quiz && quiz.percentage >= 80) {
    return {
      key: 'mastered',
      label: `O'zlashtirilgan (${quiz.percentage}%)`,
      pct: quiz.percentage,
      fillClass: 'fill-emerald-50 dark:fill-emerald-950/90',
      strokeClass: 'stroke-emerald-500 dark:stroke-emerald-400',
      badgeBg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200',
      dotColor: 'bg-emerald-500',
      pillColor: '#10b981',
    };
  }

  if (quiz || visited || completed) {
    const pct = quiz?.percentage ?? 25;
    const isMedium = quiz && quiz.percentage >= 50;
    return {
      key: 'in_progress',
      label: quiz ? `Jarayonda (${quiz.percentage}%)` : 'Jarayonda (ko‘rilgan)',
      pct,
      fillClass: isMedium
        ? 'fill-sky-50 dark:fill-sky-950/90'
        : 'fill-amber-50 dark:fill-amber-950/80',
      strokeClass: isMedium
        ? 'stroke-sky-500 dark:stroke-sky-400'
        : 'stroke-amber-500 dark:stroke-amber-400',
      badgeBg: isMedium
        ? 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200'
        : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200',
      dotColor: isMedium ? 'bg-sky-500' : 'bg-amber-500',
      pillColor: isMedium ? '#0ea5e9' : '#f59e0b',
    };
  }

  return {
    key: 'not_started',
    label: 'Boshlanmagan',
    pct: 0,
    fillClass: 'fill-white dark:fill-slate-900',
    strokeClass: 'stroke-slate-300 dark:stroke-slate-700',
    badgeBg: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    dotColor: 'bg-slate-400',
    pillColor: '#94a3b8',
  };
}

function buildEdgePath(fromPos, toPos) {
  const dx = toPos.x - fromPos.x;
  const dy = toPos.y - fromPos.y;
  const startX = Math.abs(dx) >= Math.abs(dy) ? fromPos.x + (dx >= 0 ? NODE_W / 2 : -NODE_W / 2) : fromPos.x;
  const startY = Math.abs(dx) >= Math.abs(dy) ? fromPos.y : fromPos.y + (dy >= 0 ? NODE_H / 2 : -NODE_H / 2);
  const endX = Math.abs(dx) >= Math.abs(dy) ? toPos.x - (dx >= 0 ? NODE_W / 2 : -NODE_W / 2) : toPos.x;
  const endY = Math.abs(dx) >= Math.abs(dy) ? toPos.y : toPos.y - (dy >= 0 ? NODE_H / 2 : -NODE_H / 2);

  const cx1 = startX + (endX - startX) * 0.48;
  const cy1 = startY;
  const cx2 = endX - (endX - startX) * 0.48;
  const cy2 = endY;
  return `M ${startX} ${startY} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${endX} ${endY}`;
}

export default function KnowledgeMapPage({ onSelectTopic }) {
  const progress = useProgress();
  const [zoom, setZoom] = useState(1);
  const [hoveredId, setHoveredId] = useState(1);

  const topicMap = useMemo(() => {
    const map = {};
    TOPICS.forEach((item) => {
      map[item.id] = item;
    });
    return map;
  }, []);

  const stats = useMemo(() => {
    let mastered = 0;
    let inProgress = 0;
    let notStarted = 0;
    TOPICS.forEach((item) => {
      const st = getTopicStatus(item.id, progress);
      if (st.key === 'mastered') mastered += 1;
      else if (st.key === 'in_progress') inProgress += 1;
      else notStarted += 1;
    });
    return { mastered, inProgress, notStarted };
  }, [progress]);

  const activeTopic = topicMap[hoveredId] || TOPICS[0];
  const activeStatus = getTopicStatus(activeTopic.id, progress);
  const activeSection = SECTIONS.find((s) => s.id === activeTopic.sectionId);
  const prerequisites = EDGES.filter((e) => e.to === activeTopic.id).map((e) => topicMap[e.from]).filter(Boolean);
  const unlocks = EDGES.filter((e) => e.from === activeTopic.id).map((e) => topicMap[e.to]).filter(Boolean);

  return (
    <div className="space-y-6">
      {/* Yuqori sarlavha va boshqaruv paneli */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
              <Map className="h-3.5 w-3.5" />
              <span>Matematik bilim xaritasi</span>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
              {TOPICS.length} ta mavzuning mantiqiy bog&apos;liqlik grafi
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Har bir tugun ustiga olib borsangiz bog&apos;liqliklar ko&apos;rinadi, bossangiz esa to&apos;g&apos;ridan-to&apos;g&apos;ri o&apos;sha darsga o&apos;tasiz.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.15).toFixed(2))))}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              aria-label="Kichiklashtirish"
            >
              <ZoomOut className="h-4 w-4" />
              <span>-</span>
            </button>
            <span className="min-w-[54px] text-center text-xs font-extrabold text-slate-700 dark:text-slate-200">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              aria-label="Kattalashtirish"
            >
              <ZoomIn className="h-4 w-4" />
              <span>+</span>
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Ranglar afsonasi */}
        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-4 text-xs font-bold dark:border-slate-800">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-200">
            <CheckCircle2 className="h-3.5 w-3.5" />
            O&apos;zlashtirilgan (&ge;80%): {stats.mastered} ta
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-sky-800 dark:border-sky-800/60 dark:bg-sky-950/50 dark:text-sky-200">
            <Clock className="h-3.5 w-3.5" />
            Jarayonda (ko&apos;rilgan / &lt;80%): {stats.inProgress} ta
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            <Circle className="h-3.5 w-3.5" />
            Boshlanmagan: {stats.notStarted} ta
          </span>
        </div>
      </section>

      {/* Interaktiv SVG graf konteyneri */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="overflow-auto p-3 sm:p-5">
          <div
            style={{
              width: `${Math.round(1120 * zoom)}px`,
              minWidth: '100%',
              transition: 'width 180ms ease',
            }}
          >
            <svg
              viewBox="0 0 1120 660"
              className="h-auto w-full select-none rounded-xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900/90"
              role="img"
              aria-label={`${TOPICS.length} ta mavzu bilim xaritasi grafi`}
            >
              <defs>
                <pattern id="kmap-grid" width="28" height="28" patternUnits="userSpaceOnUse">
                  <path
                    d="M 28 0 L 0 0 0 28"
                    fill="none"
                    stroke="currentColor"
                    className="text-slate-100 dark:text-slate-800/70"
                    strokeWidth="1"
                  />
                </pattern>
                <marker
                  id="kmap-arrow"
                  viewBox="0 0 10 10"
                  refX="8.5"
                  refY="5"
                  markerWidth="6.5"
                  markerHeight="6.5"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#94a3b8" />
                </marker>
                <marker
                  id="kmap-arrow-active"
                  viewBox="0 0 10 10"
                  refX="8.5"
                  refY="5"
                  markerWidth="7.5"
                  markerHeight="7.5"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#4f46e5" />
                </marker>
              </defs>

              <rect width="1120" height="660" fill="url(#kmap-grid)" />

              {/* Bo'lim zonalari */}
              <rect
                x="14"
                y="16"
                width="1092"
                height="378"
                rx="16"
                fill="none"
                stroke="#6366f1"
                strokeOpacity="0.22"
                strokeDasharray="6 6"
              />
              <text
                x="28"
                y="40"
                className="fill-indigo-600 text-[12px] font-extrabold uppercase tracking-wider dark:fill-indigo-400"
              >
                1-bo&apos;lim: Chiziqli algebra va fazo geometriyasi
              </text>

              <rect
                x="14"
                y="408"
                width="1092"
                height="236"
                rx="16"
                fill="none"
                stroke="#10b981"
                strokeOpacity="0.22"
                strokeDasharray="6 6"
              />
              <text
                x="28"
                y="432"
                className="fill-emerald-600 text-[12px] font-extrabold uppercase tracking-wider dark:fill-emerald-400"
              >
                2-bo&apos;lim: Differensial tenglamalar va sistemalar
              </text>

              {/* Yo'nalish chiziqlari (Edges) */}
              {EDGES.map((edge, idx) => {
                const fromPos = NODE_POSITIONS[edge.from];
                const toPos = NODE_POSITIONS[edge.to];
                if (!fromPos || !toPos) return null;
                const isConnected = edge.from === hoveredId || edge.to === hoveredId;
                return (
                  <path
                    key={`${edge.from}-${edge.to}-${idx}`}
                    d={buildEdgePath(fromPos, toPos)}
                    fill="none"
                    stroke={isConnected ? '#4f46e5' : '#94a3b8'}
                    strokeOpacity={isConnected ? 0.95 : 0.48}
                    strokeWidth={isConnected ? 3 : 2}
                    strokeDasharray={edge.dashed ? '6 5' : undefined}
                    markerEnd={isConnected ? 'url(#kmap-arrow-active)' : 'url(#kmap-arrow)'}
                  />
                );
              })}

              {/* Mavzu tugunlari (Nodes) */}
              {TOPICS.map((topic) => {
                const pos = NODE_POSITIONS[topic.id];
                if (!pos) return null;
                const st = getTopicStatus(topic.id, progress);
                const isHovered = hoveredId === topic.id;
                const isNeighbor = EDGES.some(
                  (e) => (e.from === hoveredId && e.to === topic.id) || (e.to === hoveredId && e.from === topic.id),
                );
                const left = pos.x - NODE_W / 2;
                const top = pos.y - NODE_H / 2;

                return (
                  <g
                    key={topic.id}
                    transform={`translate(${left}, ${top})`}
                    onMouseEnter={() => setHoveredId(topic.id)}
                    onFocus={() => setHoveredId(topic.id)}
                    onClick={() => onSelectTopic?.(topic.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectTopic?.(topic.id);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={`${getTopicNumber(topic)}-mavzu: ${topic.title} (${st.label})`}
                    className="cursor-pointer focus:outline-none"
                  >
                    <rect
                      width={NODE_W}
                      height={NODE_H}
                      rx="14"
                      className={`${st.fillClass} ${st.strokeClass} transition-all`}
                      strokeWidth={isHovered ? 3.5 : isNeighbor ? 2.5 : 2}
                      style={{
                        filter: isHovered ? 'drop-shadow(0 8px 16px rgba(79,70,229,0.22))' : undefined,
                      }}
                    />

                    {/* Mavzu raqami nishoni */}
                    <rect
                      x="10"
                      y="10"
                      width="48"
                      height="20"
                      rx="6"
                      fill={topic.sectionId === 'linear-algebra' ? '#4f46e5' : '#059669'}
                    />
                    <text
                      x="34"
                      y="24"
                      textAnchor="middle"
                      className="fill-white text-[10px] font-extrabold"
                    >
                      {getTopicNumber(topic)}-mavzu
                    </text>

                    {/* Status nuqtasi va foizi */}
                    <circle cx={NODE_W - 18} cy="20" r="5" fill={st.pillColor} />
                    {st.pct > 0 && (
                      <text
                        x={NODE_W - 28}
                        y="24"
                        textAnchor="end"
                        className="fill-slate-600 text-[10px] font-bold dark:fill-slate-300"
                      >
                        {st.pct}%
                      </text>
                    )}

                    {/* Qisqa nom */}
                    <text
                      x="10"
                      y="50"
                      className="fill-slate-900 text-[12px] font-bold dark:fill-white"
                    >
                      {pos.short}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </section>

      {/* Tanlangan / Ustiga olib borilgan tugun tafsiloti */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-extrabold text-white">
                {getTopicNumber(activeTopic)}-mavzu
              </span>
              {activeSection && (
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {activeSection.shortTitle}
                </span>
              )}
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${activeStatus.badgeBg}`}>
                <span className={`h-2 w-2 rounded-full ${activeStatus.dotColor}`} />
                {activeStatus.label}
              </span>
            </div>

            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              {activeTopic.title}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">{activeTopic.shortDesc}</p>

            <div className="flex flex-wrap gap-4 pt-1 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex flex-wrap items-center gap-1.5">
                <GitBranch className="h-3.5 w-3.5 text-indigo-500" />
                <span className="font-bold">Tayanch mavzular:</span>
                {prerequisites.length > 0 ? (
                  prerequisites.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onSelectTopic?.(p.id)}
                      className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold hover:bg-indigo-100 dark:bg-slate-800 dark:hover:bg-indigo-950"
                    >
                      {getTopicNumber(p)}. {NODE_POSITIONS[p.id]?.short || p.title}
                    </button>
                  ))
                ) : (
                  <span>Boshlang&apos;ich tayanch mavzu</span>
                )}
              </div>

              {unlocks.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <ArrowRight className="h-3.5 w-3.5 text-emerald-500" />
                  <span className="font-bold">Keyingi bosqichlar:</span>
                  {unlocks.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => onSelectTopic?.(u.id)}
                      className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold hover:bg-emerald-100 dark:bg-slate-800 dark:hover:bg-emerald-950"
                    >
                      {getTopicNumber(u)}. {NODE_POSITIONS[u.id]?.short || u.title}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelectTopic?.(activeTopic.id)}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <span>Mavzuni ochish</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
