import { useEffect, useRef, useState } from 'react';
import {
  FlaskConical,
  FileText,
  Printer,
  Download,
  Code2,
  BookOpen,
  Box,
  Sigma,
  Sparkles,
} from 'lucide-react';
import { RichMath } from '../components/MathTex';
import MathLab3D from '../components/MathLab3D';
import MathExperimentsPanel from '../components/MathExperimentsPanel';
import { TOPICS, getTopicNumber } from '../data/topics';
import { awardXp, unlockAchievement, useProgress } from '../utils/progressStore';

const STORAGE_KEY = 'chiziqli-algebra-research-draft-v1';

const TEMPLATES = [
  {
    id: 'matrix',
    label: 'Matritsa tahlili maqolasi',
    title: "Chiziqli akslantirishlar va xos qiymatlar spektri tahlili",
    body: `# 1. Kirish va muammo qo'yilishi

Zamonaviy ma'lumotlar tahlili va kompyuter grafikasida chiziqli operatorlarning geometrik xossalari matritsa spektri orqali aniqlanadi. Berilgan kvadrat matritsa uchun asosiy xarakteristik tenglama quyidagicha yoziladi:

$$\\det(A - \\lambda E) = 0$$

## 2. Asosiy hisoblash natijalari

Agar $A = \\begin{pmatrix} 4 & 1 \\\\ 2 & 3 \\end{pmatrix}$ matritsa berilgan bo'lsa, uning izi va determinanti:

$$\\operatorname{tr}(A) = 7,\\quad \\det(A) = 10$$

Bundan $\\lambda^2 - 7\\lambda + 10 = 0$ kvadrat tenglama hosil bo'lib, xos qiymatlar $\\lambda_1 = 5$ va $\\lambda_2 = 2$ topiladi.

## 3. Xulosa

- Xos vektorlar bazisida operator matritsasi diagonal ko'rinishga keladi: $A = P\\Lambda P^{-1}$.
- Matritsa darajalarini $A^n = P\\Lambda^n P^{-1}$ formulasi bilan tez hisoblash mumkin.`,
  },
  {
    id: 'ode',
    label: 'Differensial tenglamalar modeli',
    title: "So'nuvchi garmonik tebranishlarning differensial modeli",
    body: `# 1. Fizik-matematik model

Muhit qarshiligi mavjud bo'lgan mexanik tebranish jarayoni ikkinchi tartibli chiziqli differensial tenglama bilan modellashtiriladi:

$$y'' + 2\\alpha y' + \\omega_0^2 y = 0$$

## 2. Xarakteristik tahlil

Xarakteristik tenglama $r^2 + 2\\alpha r + \\omega_0^2 = 0$ ning diskriminanti $D = 4(\\alpha^2 - \\omega_0^2)$ bo'ladi. Kichik so'nishda ($\\alpha < \\omega_0$) ildizlar kompleksdir:

$$r_{1,2} = -\\alpha \\pm i\\sqrt{\\omega_0^2 - \\alpha^2}$$

Umumiy yechim esa vaqt o'tishi bilan amplitudasi kamayuvchi garmonik qonunga bo'ysunadi:

$$y(t) = e^{-\\alpha t}\\left(C_1 \\cos \\omega t + C_2 \\sin \\omega t\\right)$$

## 3. Barqarorlik xulosasi

- $\\alpha > 0$ bo'lganda barcha yechimlar $t \\to \\infty$ da nol muvozanat nuqtasiga intiladi.
- Faza tekisligida bu jarayon barqaror fokus (ichkariga o'raluvchi spiral) hosil qiladi.`,
  },
  {
    id: 'theorem',
    label: 'Teorema va isbot konspekti',
    title: "Kroneker–Kapelli teoremasi va ChATS moslik sharti",
    body: `# Teorema (Kroneker–Kapelli)

$AX = B$ chiziqli algebraik tenglamalar sistemasi birgalikda (mos) bo'lishi uchun asosiy matritsa rangi kengaytirilgan matritsa rangiga teng bo'lishi zarur va yetarlidir:

$$\\operatorname{rank}(A) = \\operatorname{rank}(\\tilde{A})$$

## Isbot g'oyasi

- Sistemani ustun vektorlarning chiziqli kombinatsiyasi sifatida yozamiz: $x_1\\vec{a}_1 + x_2\\vec{a}_2 + \\dots + x_n\\vec{a}_n = \\vec{b}$.
- Agar yechim mavjud bo'lsa, $\\vec{b}$ ustun vektor $A$ ustunlarining chiziqli qobig'iga tegishli bo'ladi, shu sababli $\\tilde{A} = [A\\mid \\vec{b}]$ ning rangi oshmaydi.
- Aksincha, ranglar teng bo'lsa, $\\vec{b}$ tayanch ustunlar orqali chiziqli ifodalanadi va sistema kamida bitta yechimga ega bo'ladi.

## Amaliy xulosa

- Agar $r = n$ bo'lsa — yagona yechim; agar $r < n$ bo'lsa — $n - r$ ta erkin o'zgaruvchili cheksiz ko'p yechim mavjud.`,
  },
];

const FORMULA_BUTTONS = [
  { label: 'Matritsa', tex: '\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}' },
  { label: 'Determinant', tex: '\\det(A) = \\sum_{j=1}^n a_{ij}A_{ij}' },
  { label: 'Integral', tex: '\\int_{a}^{b} f(x)\\,dx' },
  { label: 'Limit', tex: '\\lim_{x \\to \\infty} \\left(1 + \\frac{1}{x}\\right)^x = e' },
  { label: 'Kasr', tex: '\\frac{a}{b}' },
  { label: 'Xos qiymat', tex: 'A\\vec{v} = \\lambda\\vec{v}' },
];

function renderMarkdownBlocks(markdownText) {
  const lines = String(markdownText || '').split('\n');
  const blocks = [];
  let mathBuffer = null;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed.startsWith('$$') && trimmed.endsWith('$$') && trimmed.length > 4) {
      blocks.push({ type: 'math', content: trimmed });
      continue;
    }

    if (trimmed === '$$') {
      if (mathBuffer === null) {
        mathBuffer = [];
      } else {
        blocks.push({ type: 'math', content: `$$\n${mathBuffer.join('\n')}\n$$` });
        mathBuffer = null;
      }
      continue;
    }

    if (mathBuffer !== null) {
      mathBuffer.push(line);
      continue;
    }

    if (trimmed.startsWith('# ')) {
      blocks.push({ type: 'h1', content: trimmed.slice(2) });
    } else if (trimmed.startsWith('## ')) {
      blocks.push({ type: 'h2', content: trimmed.slice(3) });
    } else if (trimmed.startsWith('- ')) {
      blocks.push({ type: 'li', content: trimmed.slice(2) });
    } else if (trimmed) {
      blocks.push({ type: 'p', content: line });
    }
  }

  return blocks;
}

function buildLatexDocument(title, author, body) {
  const convertedBody = String(body || '')
    .replace(/^# (.+)$/gm, '\\section{$1}')
    .replace(/^## (.+)$/gm, '\\subsection{$1}')
    .replace(/^- (.+)$/gm, '\\textbullet\\ $1\\\\');

  return `\\documentclass[12pt,a4paper]{article}
\\usepackage[utf8]{inputenc}
\\usepackage{amsmath,amssymb,amsthm}
\\usepackage{geometry}
\\geometry{margin=2.5cm}

\\title{${title}}
\\author{${author} \\\\ Qo'qon Universiteti}
\\date{\\today}

\\begin{document}
\\maketitle

${convertedBody}

\\end{document}
`;
}

function downloadTextFile(filename, content, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function ResearchLabPage({ projectorMode = false }) {
  const progress = useProgress();
  const [tab, setTab] = useState('article'); // 'article' | '3d'
  const [labTopicId, setLabTopicId] = useState(6);
  const [activeTemplateId, setActiveTemplateId] = useState('matrix');
  const [actionToast, setActionToast] = useState('');

  const [title, setTitle] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      return saved?.title || TEMPLATES[0].title;
    } catch {
      return TEMPLATES[0].title;
    }
  });

  const [author, setAuthor] = useState(progress.studentName || 'Talaba');
  const [authorEdited, setAuthorEdited] = useState(false);
  const [markdown, setMarkdown] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      return saved?.markdown || TEMPLATES[0].body;
    } catch {
      return TEMPLATES[0].body;
    }
  });

  const editorRef = useRef(null);
  const cursorRangeRef = useRef(null);
  const hasAwardedExportRef = useRef(false);
  const toastTimerRef = useRef(null);

  const showToast = (msg) => {
    setActionToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setActionToast(''), 2600);
  };

  useEffect(() => {
    if (!authorEdited && progress.studentName && progress.studentName !== 'Siz (Talaba)') {
      setAuthor(progress.studentName);
    }
  }, [progress.studentName, authorEdited]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ title, markdown }));
    } catch {
      // ignore
    }
  }, [title, markdown]);

  const handleLoadTemplate = (tpl) => {
    setActiveTemplateId(tpl.id);
    setTitle(tpl.title);
    setMarkdown(tpl.body);
    cursorRangeRef.current = null;
    showToast(`«${tpl.label}» shabloni yuklandi`);
  };

  const syncCursorRange = () => {
    const el = editorRef.current;
    if (!el) return;
    cursorRangeRef.current = {
      start: el.selectionStart ?? markdown.length,
      end: el.selectionEnd ?? markdown.length,
    };
  };

  const handleInsertFormula = (fb) => {
    const tex = typeof fb === 'string' ? fb : fb.tex;
    const label = typeof fb === 'string' ? 'Formula' : fb.label;
    const el = editorRef.current;
    const range = cursorRangeRef.current;

    if (!el || !range) {
      const blockSnippet = `\n\n$$\n${tex}\n$$`;
      setMarkdown((prev) => `${prev.trimEnd()}${blockSnippet}`);
      showToast(`«${label}» formulasi maqola oxiriga qo'shildi`);
      return;
    }

    const snippet = ` $${tex}$ `;
    const { start, end } = range;
    const next = markdown.slice(0, start) + snippet + markdown.slice(end);
    const nextPos = start + snippet.length;
    setMarkdown(next);
    cursorRangeRef.current = { start: nextPos, end: nextPos };
    showToast(`«${label}» formulasi kursor o'rniga qo'shildi`);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(nextPos, nextPos);
    }, 10);
  };

  const rewardFirstExport = () => {
    unlockAchievement('researcher');
    if (!hasAwardedExportRef.current) {
      hasAwardedExportRef.current = true;
      awardXp(25);
      return ' (+25 XP va «Ilmiy tadqiqotchi» yutug‘i!)';
    }
    return '';
  };

  const handleExportMd = () => {
    const bonusNote = rewardFirstExport();
    downloadTextFile(
      'ilmiy-maqola.md',
      `# ${title}\n\nMuallif: ${author} (Qo'qon Universiteti)\n\n${markdown}\n`,
      'text/markdown;charset=utf-8',
    );
    showToast(`ilmiy-maqola.md yuklab olindi${bonusNote}`);
  };

  const handleExportTex = () => {
    const bonusNote = rewardFirstExport();
    downloadTextFile(
      'ilmiy-maqola.tex',
      buildLatexDocument(title, author, markdown),
      'application/x-tex;charset=utf-8',
    );
    showToast(`ilmiy-maqola.tex yuklab olindi${bonusNote}`);
  };

  const handlePrintPdf = () => {
    const bonusNote = rewardFirstExport();
    showToast(`PDF bosma oynasi ochildi${bonusNote}`);
    window.print();
  };

  const previewBlocks = renderMarkdownBlocks(markdown);

  return (
    <div className="space-y-6">
      {/* Yuqori sarlavha va ichki bo'lim tanlovi */}
      <section className="print:hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-cyan-50 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-cyan-800 dark:bg-cyan-950 dark:text-cyan-200">
              <FlaskConical className="h-3.5 w-3.5" />
              <span>Ilmiy Tadqiqot &amp; Laboratoriya Markazi</span>
            </div>
            <h1 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
              Ilmiy Maqola Muharriri va 3D Tajriba Laboratoriyasi
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Markdown + KaTeX da mini-izlanishlar yozing, PDF/LaTeX formatda eksport qiling yoki katta ekranli 3D simulyatsiya o&apos;tkazing.
            </p>
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setTab('article')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-extrabold transition ${
                tab === 'article'
                  ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-900 dark:text-indigo-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              <FileText className="h-4 w-4" />
              <span>Maqola Muharriri</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('3d')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-extrabold transition ${
                tab === '3d'
                  ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-900 dark:text-indigo-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              <Box className="h-4 w-4" />
              <span>3D Tajribalar</span>
            </button>
          </div>
        </div>
      </section>

      {tab === 'article' ? (
        <div className="space-y-5">
          {/* Shablonlar, formulalar va eksport paneli */}
          <section className="print:hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-slate-600 dark:text-slate-300">
                  <BookOpen className="h-3.5 w-3.5 text-indigo-500" />
                  <span>Shablonlar:</span>
                </span>
                {TEMPLATES.map((tpl) => {
                  const isActive = activeTemplateId === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => handleLoadTemplate(tpl)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                        isActive
                          ? 'border-indigo-500 bg-indigo-600 text-white shadow-sm'
                          : 'border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200'
                      }`}
                    >
                      {tpl.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrintPdf}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-rose-700"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>PDF (Bosma)</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportMd}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-extrabold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>.MD</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportTex}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-indigo-700"
                >
                  <Code2 className="h-3.5 w-3.5" />
                  <span>.TEX (LaTeX)</span>
                </button>
              </div>
            </div>

            {/* Tezkor KaTeX tugmalari */}
            <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-200 pt-3 dark:border-slate-800">
              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-slate-500">
                <Sigma className="h-3.5 w-3.5 text-emerald-500" />
                <span>Formula qo&apos;shish:</span>
              </span>
              {FORMULA_BUTTONS.map((fb) => (
                <button
                  key={fb.label}
                  type="button"
                  onClick={() => handleInsertFormula(fb)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-emerald-50 hover:border-emerald-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  + {fb.label}
                </button>
              ))}
            </div>

            {actionToast && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
                {actionToast}
              </div>
            )}
          </section>

          {/* Ikki panelli muharrir va jonli ko'rinish */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 print:block">
            {/* Chap: Markdown + LaTeX manba */}
            <section className="print:hidden flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Maqola sarlavhasi"
                  className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-extrabold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                <input
                  type="text"
                  value={author}
                  onChange={(e) => {
                    setAuthorEdited(true);
                    setAuthor(e.target.value);
                  }}
                  placeholder="Muallif ismi"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <textarea
                ref={editorRef}
                value={markdown}
                onChange={(e) => {
                  setMarkdown(e.target.value);
                  syncCursorRange();
                }}
                onClick={syncCursorRange}
                onKeyUp={syncCursorRange}
                onSelect={syncCursorRange}
                rows={18}
                className="w-full flex-1 resize-y rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                aria-label="Markdown va LaTeX muharriri"
              />
            </section>

            {/* O'ng: Real vaqtdagi akademik KaTeX ko'rinishi (PDF bosma uchun asosiy oyna) */}
            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 print:border-0 print:bg-white print:p-0 print:text-slate-900 print:shadow-none sm:p-8">
              <header className="border-b border-slate-200 pb-4 text-center dark:border-slate-800 print:border-slate-300">
                <p className="text-[11px] font-extrabold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 print:text-indigo-700">
                  QO&apos;QON UNIVERSITETI · ILMIY MAQOLA KONSPEKTI
                </p>
                <h2 className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white print:text-slate-900 sm:text-2xl">
                  {title}
                </h2>
                <p className="mt-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 print:text-slate-700">
                  Muallif: {author} · <Sparkles className="inline h-3 w-3 text-amber-500" /> KaTeX Akademik Format
                </p>
              </header>

              <div className="mt-5 space-y-3.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200 print:text-slate-900">
                {previewBlocks.map((blk, idx) => {
                  if (blk.type === 'h1') {
                    return (
                      <h3 key={idx} className="pt-2 text-lg font-extrabold text-slate-900 dark:text-white print:text-slate-900">
                        <RichMath text={blk.content} />
                      </h3>
                    );
                  }
                  if (blk.type === 'h2') {
                    return (
                      <h4 key={idx} className="pt-1 text-base font-bold text-indigo-800 dark:text-indigo-300 print:text-indigo-900">
                        <RichMath text={blk.content} />
                      </h4>
                    );
                  }
                  if (blk.type === 'li') {
                    return (
                      <div key={idx} className="flex items-start gap-2 pl-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                        <span>
                          <RichMath text={blk.content} />
                        </span>
                      </div>
                    );
                  }
                  if (blk.type === 'math') {
                    return (
                      <div key={idx} className="my-3 overflow-x-auto rounded-xl bg-slate-50 px-4 py-3 text-center dark:bg-slate-950 print:bg-slate-100">
                        <RichMath text={blk.content} />
                      </div>
                    );
                  }
                  return (
                    <p key={idx}>
                      <RichMath text={blk.content} />
                    </p>
                  );
                })}
              </div>
            </article>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <span className="text-sm font-extrabold text-slate-800 dark:text-slate-200">
              Mavzu kontekstini tanlang:
            </span>
            <select
              value={labTopicId}
              onChange={(e) => setLabTopicId(Number(e.target.value))}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              {TOPICS.map((tp) => (
                <option key={tp.id} value={tp.id}>
                  {getTopicNumber(tp)}. {tp.title}
                </option>
              ))}
            </select>
          </div>
          <MathLab3D topicId={labTopicId} projectorMode={projectorMode} />
          <MathExperimentsPanel topicId={labTopicId} />
        </div>
      )}
    </div>
  );
}
