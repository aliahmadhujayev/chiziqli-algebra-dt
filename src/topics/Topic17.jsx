import { useMemo, useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, SectionTitle, TipBox } from '../components/MathBlock';
import { MathTex, RichMath } from '../components/MathTex';
import MiniQuiz from '../components/MiniQuiz';
import OdeGraph from '../components/OdeGraph';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import { fmtNum, toLatexFrac } from '../utils/mathHelpers';

/* -------------------------------------------------------------------------- */
/*  Yordamchi matematik funksiyalar                                           */
/* -------------------------------------------------------------------------- */

function signedOdeTerm(coef, sym, isFirst = false) {
  if (Math.abs(coef) < 1e-9) return '';
  const absV = Math.abs(coef);
  const cStr = Math.abs(absV - 1) < 1e-9 && sym ? '' : toLatexFrac(absV);
  if (isFirst) return `${coef < 0 ? '-' : ''}${cStr}${sym}`;
  return `${coef < 0 ? ' - ' : ' + '}${cStr}${sym}`;
}

function formatCubicOdeTex(a3, a2, a1, a0) {
  const parts = [];
  const push = (c, sym) => {
    const s = signedOdeTerm(c, sym, parts.length === 0);
    if (s) parts.push(s);
  };
  push(a3, "y'''");
  push(a2, "y''");
  push(a1, "y'");
  push(a0, 'y');
  return `${parts.length ? parts.join('') : '0'} = 0`;
}

function formatCubicCharTex(b, c, d) {
  const parts = ['k^3'];
  const s2 = signedOdeTerm(b, 'k^2', false);
  const s1 = signedOdeTerm(c, 'k', false);
  const s0 = signedOdeTerm(d, '', false);
  if (s2) parts.push(s2);
  if (s1) parts.push(s1);
  if (s0) parts.push(s0);
  return `${parts.join('')} = 0`;
}

function expPowerTex(r) {
  if (Math.abs(r) < 1e-7) return '';
  if (Math.abs(r - 1) < 1e-7) return 'e^{x}';
  if (Math.abs(r + 1) < 1e-7) return 'e^{-x}';
  return `e^{${toLatexFrac(r)}x}`;
}

function snapNearInt(x) {
  const r = Math.round(x);
  return Math.abs(x - r) < 1e-6 ? r : x;
}

function solveCubicChar(a3, a2, a1, a0) {
  const b = a2 / a3;
  const c = a1 / a3;
  const d = a0 / a3;

  // Depressed cubic: k = t - b/3 -> t^3 + p*t + q = 0
  const p = c - (b * b) / 3;
  const q = (2 * b * b * b) / 27 - (b * c) / 3 + d;
  const disc = (q * q) / 4 + (p * p * p) / 27;

  let r1;
  if (Math.abs(p) < 1e-10 && Math.abs(q) < 1e-10) {
    r1 = -b / 3;
  } else if (disc > 1e-11) {
    const sq = Math.sqrt(disc);
    const t1 = Math.cbrt(-q / 2 + sq) + Math.cbrt(-q / 2 - sq);
    r1 = t1 - b / 3;
  } else {
    const r = Math.sqrt(Math.max(0, -(p * p * p) / 27));
    const cosArg = r > 1e-12 ? Math.min(1, Math.max(-1, -q / (2 * r))) : 0;
    const phi = Math.acos(cosArg);
    const t1 = 2 * Math.cbrt(r) * Math.cos(phi / 3);
    r1 = t1 - b / 3;
  }

  // Agar butun ildiz juda yaqin bo'lsa va qoldiq 0 ga yaqin bo'lsa, aniqlashtiramiz
  const candInt = Math.round(r1);
  if (Math.abs(candInt ** 3 + b * candInt ** 2 + c * candInt + d) < 1e-6) {
    r1 = candInt;
  } else {
    r1 = snapNearInt(r1);
  }

  // Kvadrat qoldiq: k^2 + B*k + C = 0
  const B = b + r1;
  const C = c + B * r1;
  let D2 = B * B - 4 * C;
  if (Math.abs(D2) < 1e-6) D2 = 0;

  if (D2 >= 0) {
    const sq2 = Math.sqrt(D2);
    const r2 = snapNearInt((-B + sq2) / 2);
    const r3 = snapNearInt((-B - sq2) / 2);
    const roots = [r1, r2, r3].sort((u, v) => u - v);

    const eq12 = Math.abs(roots[0] - roots[1]) < 1e-4;
    const eq23 = Math.abs(roots[1] - roots[2]) < 1e-4;

    if (eq12 && eq23) {
      const k = roots[0];
      const eStr = expPowerTex(k);
      const yTex = eStr
        ? `(C_1 + C_2 x + C_3 x^2)\\,${eStr}`
        : `C_1 + C_2 x + C_3 x^2`;
      return {
        type: 'triple',
        roots,
        yTex,
        evalFn: (x, c1, c2, c3) => (c1 + c2 * x + c3 * x * x) * Math.exp(k * x),
        basisDesc: `3 karrali ildiz k = ${fmtNum(k)} bo'lgani uchun x va x^2 ko'paytuvchilari qo'shildi`,
      };
    }

    if (eq12 || eq23) {
      const rep = eq12 ? roots[0] : roots[1];
      const simp = eq12 ? roots[2] : roots[0];
      const eRep = expPowerTex(rep) || '1';
      const eSimp = expPowerTex(simp);
      const repPart = expPowerTex(rep) ? `(C_1 + C_2 x)\\,${eRep}` : `C_1 + C_2 x`;
      const simpPart = eSimp ? `C_3\\,${eSimp}` : 'C_3';
      return {
        type: 'double',
        roots,
        rep,
        simp,
        yTex: `${repPart} + ${simpPart}`,
        evalFn: (x, c1, c2, c3) => (c1 + c2 * x) * Math.exp(rep * x) + c3 * Math.exp(simp * x),
        basisDesc: `k = ${fmtNum(rep)} ildiz 2 karrali (C_1 + C_2 x), k = ${fmtNum(simp)} esa oddiy ildiz`,
      };
    }

    const term = (idx, rootVal) => {
      const e = expPowerTex(rootVal);
      return e ? `C_${idx}\\,${e}` : `C_${idx}`;
    };
    return {
      type: 'distinct',
      roots,
      yTex: `${term(1, roots[0])} + ${term(2, roots[1])} + ${term(3, roots[2])}`,
      evalFn: (x, c1, c2, c3) =>
        c1 * Math.exp(roots[0] * x) + c2 * Math.exp(roots[1] * x) + c3 * Math.exp(roots[2] * x),
      basisDesc: '3 ta har xil haqiqiy ildizga 3 ta chiziqli erkli eksponenta mos keladi',
    };
  }

  // 1 ta haqiqiy + 2 ta kompleks ildiz: alpha +/- i*beta
  const alpha = snapNearInt(-B / 2);
  const beta = snapNearInt(Math.sqrt(-D2) / 2);
  const eReal = expPowerTex(r1);
  const eAlpha = expPowerTex(alpha);
  const bStr = Math.abs(beta - 1) < 1e-6 ? 'x' : `${toLatexFrac(beta)}x`;
  const trigPart = `C_2\\cos(${bStr}) + C_3\\sin(${bStr})`;
  const oscPart = eAlpha ? `${eAlpha}\\big(${trigPart}\\big)` : trigPart;
  const realPart = eReal ? `C_1\\,${eReal}` : 'C_1';

  return {
    type: 'complex',
    r1,
    alpha,
    beta,
    yTex: `${realPart} + ${oscPart}`,
    evalFn: (x, c1, c2, c3) =>
      c1 * Math.exp(r1 * x) +
      Math.exp(alpha * x) * (c2 * Math.cos(beta * x) + c3 * Math.sin(beta * x)),
    basisDesc: `Kompleks juft ildizlar (${fmtNum(alpha)} ± ${fmtNum(beta)}i) tebranuvchi cos va sin hadlarini beradi`,
  };
}

function buildCurve(evalFn, xMin, xMax, steps = 160) {
  const pts = [];
  const dx = (xMax - xMin) / steps;
  for (let i = 0; i <= steps; i += 1) {
    const x = xMin + i * dx;
    const y = evalFn(x);
    if (Number.isFinite(y) && Math.abs(y) <= 30) {
      pts.push({ x, y });
    }
  }
  return pts;
}

/* -------------------------------------------------------------------------- */
/*  1-TAB: Sodda tushuntirish                                                 */
/* -------------------------------------------------------------------------- */

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Yuqori tartibli chiziqli bir jinsli DT nima?</SectionTitle>
      <p className="text-base leading-relaxed text-slate-700 dark:text-slate-300">
        12-mavzuda biz 2-tartibli tenglamalarni (<MathTex math="y'' + py' + qy = 0" />) ko&apos;rdik.
        Agar tenglamada <MathTex math="y'''" />, <MathTex math="y^{(4)}" /> yoki umumiy{' '}
        <MathTex math="n" />-tartibli hosila qatnashsa va koeffitsiyentlar o&apos;zgarmas sonlar
        bo&apos;lsa, bunday tenglama{' '}
        <strong>o&apos;zgarmas koeffitsiyentli yuqori tartibli chiziqli bir jinsli tenglama</strong>{' '}
        deyiladi.
      </p>

      <div className="rounded-2xl border-2 border-indigo-200 bg-indigo-50/70 p-5 text-center dark:border-indigo-800/70 dark:bg-indigo-950/30">
        <p className="mb-1 text-xs font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
          Umumiy ko&apos;rinish va Xarakteristik tenglama
        </p>
        <MathTex
          math="y^{(n)} + a_1 y^{(n-1)} + \dots + a_{n-1} y' + a_n y = 0 \quad \Longrightarrow \quad k^n + a_1 k^{n-1} + \dots + a_{n-1} k + a_n = 0"
          block
          className="my-2 text-base font-extrabold text-indigo-900 dark:text-indigo-100 sm:text-xl"
        />
        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
          Har bir <MathTex math="m" />-tartibli hosila <MathTex math="y^{(m)}" /> shunchaki{' '}
          <MathTex math="k^m" /> daraja bilan almashtiriladi! Umumiy yechimda roppa-rosa{' '}
          <strong>
            <MathTex math="n" /> ta
          </strong>{' '}
          ixtiyoriy o&apos;zgarmas <MathTex math="C_1, C_2, \dots, C_n" /> bo&apos;ladi.
        </p>
      </div>

      <SectionTitle>Ildiz turiga qarab umumiy yechimni tuzishning 3 qoidasi</SectionTitle>
      <div className="grid gap-4 lg:grid-cols-3">
        <FormulaCard
          title="1) Oddiy haqiqiy ildiz (1 karrali)"
          tex="k_j \in \mathbb{R} \;\Longrightarrow\; C_j e^{k_j x}"
          note="Har bir alohida takrorlanmagan haqiqiy ildiz bitta eksponensial had beradi."
          accent="indigo"
        />
        <FormulaCard
          title="2) m karrali haqiqiy ildiz"
          tex="k_1=\dots=k_m=k \;\Longrightarrow\; (C_1 + C_2 x + \dots + C_m x^{m-1})e^{kx}"
          note="Agar ildiz $m$ marta takrorlansa, $1, x, x^2, \dots, x^{m-1}$ ko'phadi ko'paytiriladi!"
          accent="emerald"
        />
        <FormulaCard
          title="3) Kompleks juft ildiz (m karrali)"
          tex="\alpha \pm i\beta \;\Longrightarrow\; e^{\alpha x}\big(P_{m-1}(x)\cos\beta x + Q_{m-1}(x)\sin\beta x\big)"
          note="Oddiy kompleks juftda ($m=1$): $e^{\alpha x}(C_1\cos\beta x + C_2\sin\beta x)$. $m=2$ bo'lsa $C_1+C_2 x$ ga ko'paytiriladi."
          accent="amber"
        />
      </div>

      <SectionTitle>Fundamental yechimlar sistemasi va Vronskiy determinanti</SectionTitle>
      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="Fundamental yechimlar sistemasi (FYS)"
          tex="y = C_1 y_1(x) + C_2 y_2(x) + \dots + C_n y_n(x)"
          note="Chiziqli erkli (mustaqil) $n$ ta xususiy yechimlar to'plami tenglamaning barcha yechimlar fazosiga bazis bo'ladi."
          accent="indigo"
        />
        <FormulaCard
          title="Vronskiy determinanti (Chiziqli erklik sharti)"
          tex="W(x) = \begin{vmatrix} y_1 & y_2 & \dots & y_n \\ y_1' & y_2' & \dots & y_n' \\ \vdots & \vdots & \ddots & \vdots \\ y_1^{(n-1)} & y_2^{(n-1)} & \dots & y_n^{(n-1)} \end{vmatrix} \neq 0"
          note="2-mavzudagi determinant aynan shu yerda ishlaydi: agar $W(x_0) \neq 0$ bo'lsa, yechimlar chiziqli erkli!"
          accent="rose"
        />
      </div>

      <TipBox title="Superpozitsiya va bir jinsli bo'lmagan holat">
        <span>
          Agar o&apos;ng tomonda nol o&apos;rniga <MathTex math="f(x)" /> tursa (
          <MathTex math="L[y] = f(x)" />), umumiy yechim avvalgi kabi tuziladi:{' '}
          <MathTex math="y_{\text{um}} = y_{\text{bj}} + y_{\text{xus}}" /> — ya&apos;ni bir jinsli
          tenglamaning umumiy yechimiga bitta xususiy yechim qo&apos;shiladi.
        </span>
      </TipBox>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  2-TAB: Interaktiv vizual qadamlar                                         */
/* -------------------------------------------------------------------------- */

const VISUAL_PRESETS = [
  {
    id: 'distinct3',
    label: '1. Uchta har xil ildiz',
    eqTex: "y''' - 6y'' + 11y' - 6y = 0",
    charTex: 'k^3 - 6k^2 + 11k - 6 = (k-1)(k-2)(k-3) = 0',
    rootsTex: 'k_1 = 1, \\quad k_2 = 2, \\quad k_3 = 3',
    basisTex: 'y_1 = e^{x}, \\quad y_2 = e^{2x}, \\quad y_3 = e^{3x}',
    wronskianTex: 'W(0) = \\begin{vmatrix} 1 & 1 & 1 \\\\ 1 & 2 & 3 \\\\ 1 & 4 & 9 \\end{vmatrix} = 2 \\neq 0',
    generalTex: 'y = C_1 e^x + C_2 e^{2x} + C_3 e^{3x}',
    evalFn: (x, c1, c2, c3) => c1 * Math.exp(x) + c2 * Math.exp(2 * x) + c3 * Math.exp(3 * x),
    xMin: -2.2,
    xMax: 1.4,
    yMin: -8,
    yMax: 14,
    defC: [1, -0.5, 0.2],
  },
  {
    id: 'triple',
    label: '2. Uch karrali ildiz',
    eqTex: "y''' - 3y'' + 3y' - y = 0",
    charTex: 'k^3 - 3k^2 + 3k - 1 = (k - 1)^3 = 0',
    rootsTex: 'k_1 = k_2 = k_3 = 1 \\quad (\\text{karralik } m=3)',
    basisTex: 'y_1 = e^x, \\quad y_2 = x e^x, \\quad y_3 = x^2 e^x',
    wronskianTex: 'W(0) = \\begin{vmatrix} 1 & 0 & 0 \\\\ 1 & 1 & 0 \\\\ 1 & 2 & 2 \\end{vmatrix} = 2 \\neq 0',
    generalTex: 'y = (C_1 + C_2 x + C_3 x^2)\\,e^x',
    evalFn: (x, c1, c2, c3) => (c1 + c2 * x + c3 * x * x) * Math.exp(x),
    xMin: -2.5,
    xMax: 1.8,
    yMin: -8,
    yMax: 14,
    defC: [1, 1, 0.5],
  },
  {
    id: 'mixed_complex',
    label: '3. Haqiqiy + Kompleks ildiz',
    eqTex: "y''' + y'' + 4y' + 4y = 0",
    charTex: '(k + 1)(k^2 + 4) = 0',
    rootsTex: 'k_1 = -1, \\quad k_{2,3} = \\pm 2i \\;(\\alpha=0, \\beta=2)',
    basisTex: 'y_1 = e^{-x}, \\quad y_2 = \\cos(2x), \\quad y_3 = \\sin(2x)',
    wronskianTex: 'W(0) = \\begin{vmatrix} 1 & 1 & 0 \\\\ -1 & 0 & 2 \\\\ 1 & -4 & 0 \\end{vmatrix} = 10 \\neq 0',
    generalTex: 'y = C_1 e^{-x} + C_2 \\cos(2x) + C_3 \\sin(2x)',
    evalFn: (x, c1, c2, c3) => c1 * Math.exp(-x) + c2 * Math.cos(2 * x) + c3 * Math.sin(2 * x),
    xMin: -1.5,
    xMax: 4.5,
    yMin: -6,
    yMax: 6,
    defC: [1.5, 1.2, 0.8],
  },
  {
    id: 'order4',
    label: '4. 4-tartibli (y⁽⁴⁾ - y = 0)',
    eqTex: 'y^{(4)} - y = 0',
    charTex: 'k^4 - 1 = (k - 1)(k + 1)(k^2 + 1) = 0',
    rootsTex: 'k_1 = 1,\\; k_2 = -1,\\; k_{3,4} = \\pm i',
    basisTex: 'y_1 = e^x,\\; y_2 = e^{-x},\\; y_3 = \\cos x,\\; y_4 = \\sin x',
    wronskianTex: 'W(0) \\neq 0 \\quad (4 \\text{ ta chiziqli erkli yechim})',
    generalTex: 'y = C_1 e^x + C_2 e^{-x} + C_3 \\cos x + C_4 \\sin x',
    evalFn: (x, c1, c2, c3) =>
      c1 * Math.exp(x) + c2 * Math.exp(-x) + c3 * Math.cos(x) + c4Const(c1, c2) * Math.sin(x),
    xMin: -2.2,
    xMax: 2.2,
    yMin: -8,
    yMax: 10,
    defC: [0.4, 0.6, 1.5],
  },
];

function c4Const(c1, c2) {
  return (c1 - c2) * 0.5;
}

function VisualSteps() {
  const [presetId, setPresetId] = useState(VISUAL_PRESETS[0].id);
  const preset = VISUAL_PRESETS.find((p) => p.id === presetId) || VISUAL_PRESETS[0];

  const [c1, setC1] = useState(preset.defC[0]);
  const [c2, setC2] = useState(preset.defC[1]);
  const [c3, setC3] = useState(preset.defC[2]);
  const [stepIdx, setStepIdx] = useState(0);

  const handleSelectPreset = (p) => {
    setPresetId(p.id);
    setC1(p.defC[0]);
    setC2(p.defC[1]);
    setC3(p.defC[2]);
    setStepIdx(0);
  };

  const mainPts = useMemo(
    () => buildCurve((x) => preset.evalFn(x, c1, c2, c3), preset.xMin, preset.xMax),
    [preset, c1, c2, c3],
  );

  const steps = [
    {
      title: '1-qadam: Xarakteristik ko‘phadni yozish',
      tex: `${preset.eqTex} \\quad \\Longrightarrow \\quad ${preset.charTex}`,
      desc: "Har bir hosila tartibi o'rniga k ning mos darajasi qo'yiladi va tenglama ko'paytuvchilarga ajratiladi.",
    },
    {
      title: '2-qadam: Ildizlarni va karralikni topish',
      tex: preset.rootsTex,
      desc: "Haqiqiy oddiy, takrorlangan (karrali) va kompleks qo'shma ildizlar alohida ajratiladi.",
    },
    {
      title: '3-qadam: Fundamental yechimlar va Vronskiy tekshiruvi',
      tex: `${preset.basisTex} \\qquad ${preset.wronskianTex}`,
      desc: "Vronskiy determinanti W(0) ≠ 0 ekani yechimlarning chiziqli erkli ekanini isbotlaydi.",
    },
    {
      title: '4-qadam: Umumiy yechim formulasi',
      tex: preset.generalTex,
      desc: "C₁, C₂, C₃ slayderlarini o'zgartirib, turli xususiy yechim egri chiziqlari qanday o'zgarishini kuzating!",
    },
  ];

  const cur = steps[stepIdx] || steps[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {VISUAL_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => handleSelectPreset(p)}
            className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition sm:text-sm ${
              p.id === presetId
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <div className="flex flex-wrap gap-2">
            {steps.map((s, idx) => (
              <button
                key={s.title}
                type="button"
                onClick={() => setStepIdx(idx)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  stepIdx === idx
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {idx + 1}-qadam
              </button>
            ))}
          </div>

          <div className="rounded-2xl border-2 border-indigo-200 bg-indigo-50/60 p-5 dark:border-indigo-800 dark:bg-indigo-950/30">
            <p className="text-sm font-extrabold text-indigo-800 dark:text-indigo-200">{cur.title}</p>
            <div className="my-3 overflow-x-auto rounded-xl bg-white p-3.5 text-center shadow-sm dark:bg-slate-900">
              <MathTex math={cur.tex} block className="text-base font-bold sm:text-lg" />
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300">{cur.desc}</p>
          </div>

          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Ixtiyoriy o&apos;zgarmaslar (<MathTex math="C_1, C_2, C_3" />)
            </p>
            {[
              { label: 'C₁', val: c1, set: setC1 },
              { label: 'C₂', val: c2, set: setC2 },
              { label: 'C₃', val: c3, set: setC3 },
            ].map((item) => (
              <label key={item.label} className="flex items-center gap-3 text-sm font-bold">
                <span className="w-8 text-indigo-700 dark:text-indigo-300">{item.label}</span>
                <input
                  type="range"
                  min="-3"
                  max="3"
                  step="0.1"
                  value={item.val}
                  onChange={(e) => item.set(Number(e.target.value))}
                  className="flex-1 accent-indigo-600"
                />
                <span className="w-12 text-right font-mono text-xs">{fmtNum(item.val)}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6">
          <OdeGraph
            xMin={preset.xMin}
            xMax={preset.xMax}
            yMin={preset.yMin}
            yMax={preset.yMax}
            curves={[{ color: '#4f46e5', strokeWidth: 3.4, points: mainPts }]}
            points={[{ x: 0, y: preset.evalFn(0, c1, c2, c3), color: '#ef4444', label: 'y(0)' }]}
            caption={`${preset.label} — jonli integral egri chiziq`}
          />
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  3-TAB: Mini-test                                                          */
/* -------------------------------------------------------------------------- */

const QUIZ_QUESTIONS = [
  {
    id: 'q1',
    conceptTag: 'Yuqori tartibli xarakteristik tenglama',
    question: "$y''' - 2y'' - y' + 2y = 0$ tenglamaning xarakteristik tenglamasi qaysi?",
    options: [
      { id: 'a', label: '$k^3 - 2k^2 - k + 2 = 0$' },
      { id: 'b', label: '$k^3 - 2k^2 + k - 2 = 0$' },
      { id: 'c', label: '$3k - 2k - k + 2 = 0$' },
      { id: 'd', label: '$k^2 - 2k - 1 = 0$' },
    ],
    correctId: 'a',
    explanation: "Har bir hosila tartibi $k$ ning darajasiga aylanadi: $y''' \\to k^3,\\; y'' \\to k^2,\\; y' \\to k,\\; y \\to 1$.",
  },
  {
    id: 'q2',
    conceptTag: 'm karrali ildiz formulasi',
    question: "Agar 3-tartibli tenglamaning xarakteristik ildizlari $k_1 = k_2 = k_3 = 2$ (3 karrali) bo'lsa, umumiy yechim qanday yoziladi?",
    options: [
      { id: 'a', label: '$y = (C_1 + C_2 + C_3)e^{2x}$' },
      { id: 'b', label: '$y = (C_1 + C_2 x + C_3 x^2)e^{2x}$' },
      { id: 'c', label: '$y = C_1 e^{2x} + C_2 e^{4x} + C_3 e^{6x}$' },
      { id: 'd', label: '$y = (C_1 x + C_2 x^2 + C_3 x^3)e^{2x}$' },
    ],
    correctId: 'b',
    explanation: "$m = 3$ karrali $k$ ildizga $(C_1 + C_2 x + C_3 x^2)e^{kx}$ ko'phadli had mos keladi.",
  },
  {
    id: 'q3',
    conceptTag: 'Kompleks va haqiqiy ildizlar kombinatsiyasi',
    question: "$y^{(4)} - 16y = 0$ tenglama xarakteristik tenglamasi $k^4 - 16 = 0$ ning ildizlari qaysilar?",
    options: [
      { id: 'a', label: 'Faqat $k = \\pm 2$' },
      { id: 'b', label: '$k = 2$ (4 karrali)' },
      { id: 'c', label: '$k_{1,2} = \\pm 2$ va $k_{3,4} = \\pm 2i$' },
      { id: 'd', label: '$k_{1,2} = \\pm 4$ va $k_{3,4} = \\pm 4i$' },
    ],
    correctId: 'c',
    explanation: "$k^4 - 16 = (k^2 - 4)(k^2 + 4) = (k-2)(k+2)(k^2+4) = 0 \\implies \\pm 2,\\; \\pm 2i$.",
  },
  {
    id: 'q4',
    conceptTag: 'Vronskiy determinanti',
    question: "Fundamental yechimlar sistemasini tashkil qiluvchi $y_1, \\dots, y_n$ funksiyalar chiziqli erkli bo'lishi uchun Vronskiy determinanti $W(x)$ qanday shartni bajarishi kerak?",
    options: [
      { id: 'a', label: '$W(x) \\equiv 0$ barcha nuqtalarda' },
      { id: 'b', label: 'Hech bo‘lmaganda biror $x_0$ nuqtada $W(x_0) \\neq 0$' },
      { id: 'c', label: '$W(x) = 1$ doimiy son' },
      { id: 'd', label: '$W(x) < 0$ bo‘lishi shart' },
    ],
    correctId: 'b',
    explanation: "Bir jinsli chiziqli DT yechimlari chiziqli erkli bo'lishi uchun $W(x_0) \\neq 0$ bo'lishi zarur va yetarlidir.",
  },
  {
    id: 'q5',
    conceptTag: 'Ixtiyoriy o‘zgarmaslar soni',
    question: "5-tartibli chiziqli differensial tenglamaning umumiy yechimida nechta mustaqil ixtiyoriy o'zgarmas ($C_i$) bo'ladi?",
    options: [
      { id: 'a', label: '2 ta' },
      { id: 'b', label: '4 ta' },
      { id: 'c', label: '5 ta' },
      { id: 'd', label: 'Cheksiz ko‘p' },
    ],
    correctId: 'c',
    explanation: "$n$-tartibli tenglamaning umumiy yechimi $n$ ta chiziqli erkli yechim kombinatsiyasi bo'lib, $n$ ta $C_1, \\dots, C_n$ o'zgarmas saqlaydi.",
  },
];

/* -------------------------------------------------------------------------- */
/*  4-TAB: AI Ustoz (3-tartibli tenglama kalkulyatori)                       */
/* -------------------------------------------------------------------------- */

function AiTutor() {
  const [a3Input, setA3Input] = useState('1');
  const [a2Input, setA2Input] = useState('-6');
  const [a1Input, setA1Input] = useState('11');
  const [a0Input, setA0Input] = useState('-6');
  const [submitted, setSubmitted] = useState({ a3: 1, a2: -6, a1: 11, a0: -6 });
  const [error, setError] = useState('');

  const applyPreset = (a3, a2, a1, a0) => {
    setA3Input(String(a3));
    setA2Input(String(a2));
    setA1Input(String(a1));
    setA0Input(String(a0));
    setError('');
    setSubmitted({ a3, a2, a1, a0 });
  };

  const handleSolve = (e) => {
    e.preventDefault();
    const a3 = Number(a3Input);
    const a2 = Number(a2Input);
    const a1 = Number(a1Input);
    const a0 = Number(a0Input);
    if (![a3, a2, a1, a0].every(Number.isFinite)) {
      setError('Barcha koeffitsiyentlar haqiqiy son bo‘lishi kerak.');
      return;
    }
    if (Math.abs(a3) < 1e-9) {
      setError("3-tartibli tenglama bo'lishi uchun y''' oldidagi koeffitsiyent (a₃) nolga teng bo'lmasin!");
      return;
    }
    setError('');
    setSubmitted({ a3, a2, a1, a0 });
  };

  const analysis = useMemo(() => {
    if (!submitted) return null;
    const { a3, a2, a1, a0 } = submitted;
    const b = a2 / a3;
    const c = a1 / a3;
    const d = a0 / a3;
    const eqTex = formatCubicOdeTex(a3, a2, a1, a0);
    const charTex = formatCubicCharTex(b, c, d);
    const sol = solveCubicChar(a3, a2, a1, a0);

    const rootsLine =
      sol.type === 'complex'
        ? `k_1 = ${fmtNum(sol.r1)}, \\qquad k_{2,3} = ${fmtNum(sol.alpha)} \\pm ${fmtNum(sol.beta)}i`
        : `k_1 = ${fmtNum(sol.roots[0])}, \\qquad k_2 = ${fmtNum(sol.roots[1])}, \\qquad k_3 = ${fmtNum(sol.roots[2])}`;

    const steps = [
      {
        title: '1-qadam: Normallashtirilgan xarakteristik tenglamani tuzish',
        desc: "Tenglamaning barcha hadlarini a₃ ga bo'lib, y⁽ᵐ⁾ → kᵐ almashtirish bajaramiz:",
        formula: `${eqTex} \\quad \\Longrightarrow \\quad ${charTex}`,
      },
      {
        title: '2-qadam: Kub xarakteristik tenglama ildizlarini topish',
        desc: sol.basisDesc,
        formula: rootsLine,
      },
      {
        title: '3-qadam: Umumiy yechimni yozish',
        desc: '3 ta chiziqli erkli fundamental yechimdan umumiy yechim tuziladi:',
        formula: `y(x) = ${sol.yTex}`,
      },
    ];

    const pts = buildCurve((x) => sol.evalFn(x, 1, 0.5, -0.3), -2, 2);

    return {
      steps,
      pts,
      y0: sol.evalFn(0, 1, 0.5, -0.3),
      projectorNote: `«Diqqat qiling: 3-tartibli tenglama bo'lgani uchun xarakteristik tenglama kub darajali chiqadi va umumiy yechimda albatta 3 ta mustaqil o'zgarmas ($C_1, C_2, C_3$) qatnashadi. Natija: $y = ${sol.yTex}$.»`,
    };
  }, [submitted]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-900/60 dark:bg-indigo-950/30">
        <p className="text-sm font-bold text-indigo-900 dark:text-indigo-200">
          3-tartibli o&apos;zgarmas koeffitsiyentli chiziqli DT kalkulyatori
        </p>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          Koeffitsiyentlarni kiriting: kub xarakteristik tenglama avtomatik yechilib, karrali yoki
          kompleks ildizlarga mos umumiy yechim chiqariladi.
        </p>
      </div>

      <form
        onSubmit={handleSolve}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-wrap items-center gap-2 text-base font-bold">
          <input
            type="number"
            step="any"
            value={a3Input}
            onChange={(e) => setA3Input(e.target.value)}
            className="w-16 rounded-lg border border-indigo-300 bg-indigo-50/50 px-2 py-1.5 text-center font-extrabold dark:border-indigo-700 dark:bg-slate-800 dark:text-white"
            aria-label="a3 koeffitsiyenti"
          />
          <MathTex math="y''' +" />
          <input
            type="number"
            step="any"
            value={a2Input}
            onChange={(e) => setA2Input(e.target.value)}
            className="w-16 rounded-lg border border-indigo-300 bg-indigo-50/50 px-2 py-1.5 text-center font-extrabold dark:border-indigo-700 dark:bg-slate-800 dark:text-white"
            aria-label="a2 koeffitsiyenti"
          />
          <MathTex math="y'' +" />
          <input
            type="number"
            step="any"
            value={a1Input}
            onChange={(e) => setA1Input(e.target.value)}
            className="w-16 rounded-lg border border-indigo-300 bg-indigo-50/50 px-2 py-1.5 text-center font-extrabold dark:border-indigo-700 dark:bg-slate-800 dark:text-white"
            aria-label="a1 koeffitsiyenti"
          />
          <MathTex math="y' +" />
          <input
            type="number"
            step="any"
            value={a0Input}
            onChange={(e) => setA0Input(e.target.value)}
            className="w-16 rounded-lg border border-indigo-300 bg-indigo-50/50 px-2 py-1.5 text-center font-extrabold dark:border-indigo-700 dark:bg-slate-800 dark:text-white"
            aria-label="a0 koeffitsiyenti"
          />
          <MathTex math="y = 0" />
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300">
            {error}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => applyPreset(1, -6, 11, -6)}
            className="rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-extrabold text-indigo-800 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-200"
          >
            3 har xil ildiz (1, 2, 3)
          </button>
          <button
            type="button"
            onClick={() => applyPreset(1, -3, 3, -1)}
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-extrabold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
          >
            3 karrali ildiz (k=1)
          </button>
          <button
            type="button"
            onClick={() => applyPreset(1, 1, 4, 4)}
            className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-extrabold text-amber-800 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
          >
            Haqiqiy + Kompleks (-1, ±2i)
          </button>
          <button
            type="button"
            onClick={() => applyPreset(1, -4, 5, -2)}
            className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-extrabold text-sky-800 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-200"
          >
            2 karrali + 1 oddiy (1, 1, 2)
          </button>
          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-indigo-700"
          >
            ✨ Yech va tushuntir!
          </button>
        </div>
      </form>

      {analysis && (
        <div className="space-y-6">
          <div className="grid gap-5 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <TeachingSteps steps={analysis.steps} />
            </div>
            <div className="lg:col-span-2">
              <OdeGraph
                xMin={-2}
                xMax={2}
                yMin={-10}
                yMax={15}
                curves={[{ color: '#4f46e5', strokeWidth: 3.4, points: analysis.pts }]}
                points={[{ x: 0, y: analysis.y0, color: '#ef4444', label: `y(0)=${fmtNum(analysis.y0)}` }]}
                caption="Namuna xususiy yechim grafigi (C₁=1, C₂=0.5, C₃=-0.3)"
              />
            </div>
          </div>

          <TipBox title="Proyektorda nima deyish kerak?">
            <RichMath text={analysis.projectorNote} />
          </TipBox>
        </div>
      )}

      <AiAskPills
        faqs={[
          {
            q: 'Nega 3 karrali ildizda $1, x, x^2$ ko‘paytuvchilari olinadi?',
            a: 'Agar faqat $e^{kx}$ va $xe^{kx}$ olinsa, 3-tartibli tenglama uchun faqat 2 ta mustaqil yechim bo‘lib qoladi. $x^2 e^{kx}$ qo‘shilganda Vronskiy determinanti $W(0) = 2 \\neq 0$ chiqib, 3 ta chiziqli erkli yechim hosil bo‘ladi.',
          },
          {
            q: 'Kub xarakteristik tenglama ildizlarini qo‘lda qanday topish oson?',
            a: "Avval ozod had $a_0$ ning bo'luvchilaridan ($\\pm 1, \\pm 2, \\dots$) bitta ildiz $k_1$ ni tanlab topamiz, so'ngra ko'phadni $(k - k_1)$ ga bo'lib oddiy kvadrat tenglamaga tushiramiz (Gornor sxemasi).",
          },
        ]}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Asosiy sahifa                                                             */
/* -------------------------------------------------------------------------- */

export default function Topic17({ onSelectTopic }) {
  const topic = getTopicById(17);
  return (
    <TopicLayout
      topic={topic}
      onSelectTopic={onSelectTopic}
      tabsContent={{
        explanation: <Explanation />,
        visual: <VisualSteps />,
        quiz: <MiniQuiz questions={QUIZ_QUESTIONS} />,
        ai: <AiTutor />,
      }}
    />
  );
}
