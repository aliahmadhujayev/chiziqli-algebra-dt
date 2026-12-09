import {
  addMatrices,
  det2,
  det3,
  invertMatrix,
  matrixToLatex,
  multiplyMatrices,
  rrefWithSteps,
  toLatexFrac,
  transposeMatrix,
} from './mathHelpers.js';

export const DIFFICULTY_META = {
  easy: { id: 'easy', label: 'Oson', badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200' },
  medium: { id: 'medium', label: "O'rta", badgeClass: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200' },
  hard: { id: 'hard', label: 'Qiyin', badgeClass: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200' },
};

const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const randNonZero = (min, max) => {
  let val = 0;
  while (val === 0) val = randInt(min, max);
  return val;
};

const pick = (arr) => arr[randInt(0, arr.length - 1)];

function makeProblem(topicId, difficulty, payload) {
  return {
    id: `gen-${topicId}-${difficulty}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    topicId,
    difficulty,
    difficultyLabel: DIFFICULTY_META[difficulty]?.label || "O'rta",
    ...payload,
  };
}

function genTopic1(difficulty) {
  if (difficulty === 'easy') {
    const A = [[randInt(-5, 5), randInt(-5, 5)], [randInt(-5, 5), randInt(-5, 5)]];
    const B = [[randInt(-5, 5), randInt(-5, 5)], [randInt(-5, 5), randInt(-5, 5)]];
    const k = pick([2, 3, -2]);
    const scaledB = B.map((r) => r.map((v) => k * v));
    const C = addMatrices(A, scaledB);
    const i = randInt(0, 1);
    const j = randInt(0, 1);
    const ans = C[i][j];
    const signStr = k >= 0 ? `+ ${k}B` : `- ${Math.abs(k)}B`;
    return makeProblem(1, difficulty, {
      conceptTag: "Matritsalar ustida chiziqli amallar",
      formulaHint: 'C_{ij} = A_{ij} + k \\cdot B_{ij}',
      question: `Berilgan $A = ${matrixToLatex(A)}$ va $B = ${matrixToLatex(B)}$ matritsalar uchun $C = A ${signStr}$ matritsaning $c_{${i + 1}${j + 1}}$ elementini toping.`,
      answerPlaceholder: 'Masalan: -7',
      expectedAnswers: [String(ans)],
      numericValue: ans,
      canonicalAnswer: `$c_{${i + 1}${j + 1}} = ${ans}$`,
      steps: [
        `Chiziqli kombinatsiya har bir mos element ustida bajariladi: $c_{${i + 1}${j + 1}} = a_{${i + 1}${j + 1}} ${k >= 0 ? '+' : '-'} ${Math.abs(k)}\\cdot b_{${i + 1}${j + 1}}$.`,
        `Qiymatlarni qo'yamiz: $a_{${i + 1}${j + 1}} = ${A[i][j]}$, $b_{${i + 1}${j + 1}} = ${B[i][j]}$.`,
        `Hisoblash: $c_{${i + 1}${j + 1}} = ${A[i][j]} + (${k})\\cdot(${B[i][j]}) = ${ans}$.`,
      ],
    });
  }

  if (difficulty === 'medium') {
    const A = [[randInt(-4, 4), randInt(-4, 4)], [randInt(-4, 4), randInt(-4, 4)]];
    const B = [[randInt(-4, 4), randInt(-4, 4)], [randInt(-4, 4), randInt(-4, 4)]];
    const P = multiplyMatrices(A, B);
    const i = randInt(0, 1);
    const j = randInt(0, 1);
    const ans = P[i][j];
    return makeProblem(1, difficulty, {
      conceptTag: "Matritsalarni ko'paytirish (satr × ustun)",
      formulaHint: '(AB)_{ij} = \\sum_{s=1}^{n} a_{is} b_{sj}',
      question: `$A = ${matrixToLatex(A)}$ va $B = ${matrixToLatex(B)}$ matritsalarning ko'paytmasi $P = A \\cdot B$ dagi $p_{${i + 1}${j + 1}}$ elementini hisoblang.`,
      answerPlaceholder: 'Butun son kiriting',
      expectedAnswers: [String(ans)],
      numericValue: ans,
      canonicalAnswer: `$p_{${i + 1}${j + 1}} = ${ans}$`,
      steps: [
        `$p_{${i + 1}${j + 1}}$ ni topish uchun $A$ ning ${i + 1}-satrini $B$ ning ${j + 1}-ustuniga skalyar ko'paytiramiz.`,
        `$p_{${i + 1}${j + 1}} = (${A[i][0]})\\cdot(${B[0][j]}) + (${A[i][1]})\\cdot(${B[1][j]}) = ${A[i][0] * B[0][j]} + (${A[i][1] * B[1][j]}) = ${ans}$.`,
        `To'liq ko'paytma: $A\\cdot B = ${matrixToLatex(P)}$.`,
      ],
    });
  }

  const A = [
    [randInt(-3, 3), randInt(-3, 3), randInt(-3, 3)],
    [randInt(-3, 3), randInt(-3, 3), randInt(-3, 3)],
  ];
  const At = transposeMatrix(A);
  const P = multiplyMatrices(A, At);
  const trace = P[0][0] + P[1][1];
  return makeProblem(1, difficulty, {
    conceptTag: "Transponirlash va matritsa izi (trace)",
    formulaHint: '\\operatorname{tr}(A A^T) = \\sum_{i,j} a_{ij}^2',
    question: `$A = ${matrixToLatex(A)}$ matritsa uchun $G = A \\cdot A^T$ matritsa izini ($\\operatorname{tr}(G) = g_{11} + g_{22}$) toping.`,
    answerPlaceholder: 'Butun son kiriting',
    expectedAnswers: [String(trace)],
    numericValue: trace,
    canonicalAnswer: `$\\operatorname{tr}(A A^T) = ${trace}$`,
    steps: [
      `Transponirlangan matritsa: $A^T = ${matrixToLatex(At)}$.`,
      `$G = A A^T = ${matrixToLatex(P)}$ bo'ladi.`,
      `Matritsa izi bosh diagonal yig'indisiga teng: $\\operatorname{tr}(G) = ${P[0][0]} + ${P[1][1]} = ${trace}$.`,
    ],
  });
}

function genTopic2(difficulty) {
  if (difficulty === 'easy') {
    const M = [[randNonZero(-6, 6), randInt(-5, 5)], [randInt(-5, 5), randNonZero(-6, 6)]];
    const d = det2(M);
    return makeProblem(2, difficulty, {
      conceptTag: '2-tartibli determinant',
      formulaHint: '\\det\\begin{pmatrix}a & b\\\\ c & d\\end{pmatrix} = ad - bc',
      question: `$A = ${matrixToLatex(M)}$ matritsaning determinantini hisoblang.`,
      answerPlaceholder: 'Masalan: 11',
      expectedAnswers: [String(d)],
      numericValue: d,
      canonicalAnswer: `$\\det(A) = ${d}$`,
      steps: [
        `Formula: $\\det(A) = a_{11}a_{22} - a_{12}a_{21}$.`,
        `$\\det(A) = (${M[0][0]})\\cdot(${M[1][1]}) - (${M[0][1]})\\cdot(${M[1][0]}) = ${M[0][0] * M[1][1]} - (${M[0][1] * M[1][0]}) = ${d}$.`,
      ],
    });
  }

  if (difficulty === 'medium') {
    const M = [
      [randNonZero(-4, 4), 0, randInt(-4, 4)],
      [randInt(-4, 4), randNonZero(-4, 4), randInt(-4, 4)],
      [randInt(-4, 4), randInt(-4, 4), randNonZero(-4, 4)],
    ];
    const d = det3(M);
    const m11 = det2([[M[1][1], M[1][2]], [M[2][1], M[2][2]]]);
    const m13 = det2([[M[1][0], M[1][1]], [M[2][0], M[2][1]]]);
    return makeProblem(2, difficulty, {
      conceptTag: "3-tartibli determinant (Laplas yoyilmasi)",
      formulaHint: '\\det(A) = \\sum_{j=1}^3 a_{1j} A_{1j}',
      question: `1-satr bo'yicha Laplas yoyilmasidan foydalanib $\\det ${matrixToLatex(M)}$ ni hisoblang.`,
      answerPlaceholder: 'Butun son kiriting',
      expectedAnswers: [String(d)],
      numericValue: d,
      canonicalAnswer: `$\\det(A) = ${d}$`,
      steps: [
        `1-satrda nol borligi uchun yoyilma qulay: $\\det(A) = (${M[0][0]})\\cdot M_{11} - 0 + (${M[0][2]})\\cdot M_{13}$.`,
        `Minorlar: $M_{11} = ${m11}$, $M_{13} = ${m13}$.`,
        `$\\det(A) = (${M[0][0]})\\cdot(${m11}) + (${M[0][2]})\\cdot(${m13}) = ${d}$.`,
      ],
    });
  }

  const M = [
    [randInt(-3, 4), randInt(-3, 4), randInt(-3, 4)],
    [randInt(-3, 4), randInt(-3, 4), randInt(-3, 4)],
    [randInt(-3, 4), randInt(-3, 4), randInt(-3, 4)],
  ];
  const r = randInt(1, 3);
  const c = randInt(1, 3);
  const sub = M.filter((_, idx) => idx !== r - 1).map((row) => row.filter((_, jdx) => jdx !== c - 1));
  const minor = det2(sub);
  const sign = (r + c) % 2 === 0 ? 1 : -1;
  const cofactor = sign * minor;
  return makeProblem(2, difficulty, {
    conceptTag: "Algebraik to'ldiruvchi",
    formulaHint: 'A_{ij} = (-1)^{i+j} M_{ij}',
    question: `$B = ${matrixToLatex(M)}$ matritsaning $b_{${r}${c}}$ elementiga mos $A_{${r}${c}}$ algebraik to'ldiruvchisini toping.`,
    answerPlaceholder: 'Butun son kiriting',
    expectedAnswers: [String(cofactor)],
    numericValue: cofactor,
    canonicalAnswer: `$A_{${r}${c}} = ${cofactor}$`,
    steps: [
      `${r}-satr va ${c}-ustunni o'chirib $M_{${r}${c}}$ minorni tuzamiz: $M_{${r}${c}} = \\det${matrixToLatex(sub)} = ${minor}$.`,
      `Ishora koeffitsiyenti: $(-1)^{${r}+${c}} = ${sign}$.`,
      `$A_{${r}${c}} = (${sign}) \\cdot (${minor}) = ${cofactor}$.`,
    ],
  });
}

function genTopic3(difficulty) {
  if (difficulty === 'easy') {
    const detChoice = pick([-2, -1, 1, 2]);
    // [a b; c d] with ad - bc = detChoice
    const a = randNonZero(-3, 3);
    const b = randNonZero(-3, 3);
    const c = 1;
    const d = (detChoice + b * c) / a;
    if (!Number.isInteger(d)) {
      const M = [[1, randInt(1, 3)], [0, detChoice]];
      const inv = invertMatrix(M).inverse;
      const ans = inv[0][1];
      return makeProblem(3, difficulty, {
        conceptTag: '2×2 teskari matritsa formulasi',
        formulaHint: 'A^{-1} = \\frac{1}{\\det A} \\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}',
        question: `$A = ${matrixToLatex(M)}$ matritsa uchun teskari matritsa $A^{-1}$ ning $(1,2)$-elementi $(A^{-1})_{12}$ ni toping.`,
        answerPlaceholder: 'Son yoki kasr (masalan: -1/2)',
        expectedAnswers: [toLatexFrac(ans), String(ans)],
        numericValue: ans,
        canonicalAnswer: `$(A^{-1})_{12} = ${toLatexFrac(ans)}$`,
        steps: [
          `Determinant: $\\det(A) = ${detChoice}$.`,
          `$A^{-1} = \\frac{1}{${detChoice}} \\begin{pmatrix} ${M[1][1]} & ${-M[0][1]} \\\\ ${-M[1][0]} & ${M[0][0]} \\end{pmatrix}$.`,
          `Shuning uchun $(A^{-1})_{12} = ${toLatexFrac(ans)}$.`,
        ],
      });
    }
    const M = [[a, b], [c, d]];
    const inv = invertMatrix(M).inverse;
    const ans = inv[0][0];
    return makeProblem(3, difficulty, {
      conceptTag: '2×2 teskari matritsa formulasi',
      formulaHint: 'A^{-1} = \\frac{1}{\\det A} \\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}',
      question: `$A = ${matrixToLatex(M)}$ matritsaga teskari $A^{-1}$ matritsaning $(1,1)$-elementini toping.`,
      answerPlaceholder: 'Son yoki kasr',
      expectedAnswers: [toLatexFrac(ans), String(ans)],
      numericValue: ans,
      canonicalAnswer: `$(A^{-1})_{11} = ${toLatexFrac(ans)}$`,
      steps: [
        `$\\det(A) = (${a})(${d}) - (${b})(${c}) = ${detChoice}$.`,
        `$A^{-1}$ dagi $(1,1)$-element: $\\frac{a_{22}}{\\det(A)} = \\frac{${d}}{${detChoice}} = ${toLatexFrac(ans)}$.`,
      ],
    });
  }

  if (difficulty === 'medium') {
    const targetRank = pick([1, 2]);
    const r1 = [randNonZero(-3, 3), randInt(-3, 3), randNonZero(-3, 3), randInt(-3, 3)];
    const r2 = targetRank === 1
      ? r1.map((v) => v * 2)
      : [randNonZero(-2, 3), randNonZero(-3, 3), randInt(-2, 3), randInt(-3, 3)];
    const k1 = randInt(-2, 2);
    const k2 = randNonZero(-2, 2);
    const r3 = r1.map((v, idx) => k1 * v + k2 * r2[idx]);
    const M = [r1, r2, r3];
    const { rank, steps } = rrefWithSteps(M);
    return makeProblem(3, difficulty, {
      conceptTag: 'Gauss usuli bilan matritsa rangi',
      formulaHint: '\\operatorname{rank}(A) = \\text{RREF dagi nol bo\'lmagan satrlar soni}',
      question: `Gauss-Jordan usuli yordamida $A = ${matrixToLatex(M)}$ matritsaning rangini $\\operatorname{rank}(A)$ toping.`,
      answerPlaceholder: '1, 2 yoki 3',
      expectedAnswers: [String(rank)],
      numericValue: rank,
      canonicalAnswer: `$\\operatorname{rank}(A) = ${rank}$`,
      steps: [
        ...steps.slice(0, 3).map((s) => `${s.desc}: $${matrixToLatex(s.matrix)}$`),
        `Zinapoyasimon shaklda nol bo'lmagan satrlar soni ${rank} ta, demak $\\operatorname{rank}(A) = ${rank}$.`,
      ],
    });
  }

  // Hard: upper triangular 3x3 inverse element
  const a = pick([1, 2]);
  const d = pick([1, -1, 2]);
  const f = pick([1, 2]);
  const b = randNonZero(-3, 3);
  const c = randInt(-3, 3);
  const e = randNonZero(-3, 3);
  const M = [
    [a, b, c],
    [0, d, e],
    [0, 0, f],
  ];
  const invRes = invertMatrix(M);
  const val = invRes.inverse[0][2];
  return makeProblem(3, difficulty, {
    conceptTag: 'Teskari matritsa (3×3 qo‘shma matritsa / Gauss-Jordan)',
    formulaHint: '[A \\mid E] \\sim [E \\mid A^{-1}]',
    question: `Yuqori uchburchakli $A = ${matrixToLatex(M)}$ matritsaning teskarisi $A^{-1}$ dagi $(1,3)$-elementni toping.`,
    answerPlaceholder: 'Masalan: -3/2',
    expectedAnswers: [toLatexFrac(val), String(val)],
    numericValue: val,
    canonicalAnswer: `$(A^{-1})_{13} = ${toLatexFrac(val)}$`,
    steps: [
      `Determinant: $\\det(A) = ${a}\\cdot(${d})\\cdot${f} = ${invRes.det}$.`,
      `Algebraik to'ldiruvchi $A_{31} = \\det\\begin{pmatrix}${b} & ${c}\\\\ ${d} & ${e}\\end{pmatrix} = ${b * e - c * d}$.`,
      `$(A^{-1})_{13} = \\frac{A_{31}}{\\det(A)} = \\frac{${b * e - c * d}}{${invRes.det}} = ${toLatexFrac(val)}$.`,
    ],
  });
}

function genTopic4(difficulty) {
  if (difficulty === 'easy' || difficulty === 'medium') {
    const x0 = randInt(-4, 4);
    const y0 = randInt(-4, 4);
    const a11 = randNonZero(-3, 3);
    const a12 = randNonZero(-3, 3);
    const a21 = randNonZero(-3, 3);
    let a22 = randNonZero(-3, 3);
    while (a11 * a22 - a12 * a21 === 0) a22 = randNonZero(-4, 4);
    const b1 = a11 * x0 + a12 * y0;
    const b2 = a21 * x0 + a22 * y0;
    const D = det2([[a11, a12], [a21, a22]]);
    const Dx = det2([[b1, a12], [b2, a22]]);
    const Dy = det2([[a11, b1], [a21, b2]]);
    const askSum = difficulty === 'medium';
    const ans = askSum ? x0 + y0 : x0;
    return makeProblem(4, difficulty, {
      conceptTag: 'Kramer qoidasi',
      formulaHint: 'x = \\frac{\\Delta_x}{\\Delta},\\quad y = \\frac{\\Delta_y}{\\Delta}',
      question: `Sistema berilgan: $$\\begin{cases} ${a11}x ${a12 >= 0 ? '+' : '-'} ${Math.abs(a12)}y = ${b1} \\\\ ${a21}x ${a22 >= 0 ? '+' : '-'} ${Math.abs(a22)}y = ${b2} \\end{cases}$$ ${askSum ? '$x + y$ yig‘indini toping.' : '$x$ noma’lumni toping.'}`,
      answerPlaceholder: 'Butun son kiriting',
      expectedAnswers: [String(ans)],
      numericValue: ans,
      canonicalAnswer: askSum ? `$x + y = ${x0} + (${y0}) = ${ans}$` : `$x = ${x0}$`,
      steps: [
        `Asosiy determinant: $\\Delta = \\det\\begin{pmatrix}${a11} & ${a12}\\\\ ${a21} & ${a22}\\end{pmatrix} = ${D}$.`,
        `$\\Delta_x = ${Dx} \\Rightarrow x = \\frac{${Dx}}{${D}} = ${x0}$; $\\Delta_y = ${Dy} \\Rightarrow y = \\frac{${Dy}}{${D}} = ${y0}$.`,
        askSum ? `Yig'indi: $x + y = ${x0} + (${y0}) = ${ans}$.` : `Javob: $x = ${x0}$.`,
      ],
    });
  }

  // Hard 3x3 triangular-like integer system
  const x = randInt(-3, 3);
  const y = randInt(-3, 3);
  const z = randInt(-3, 3);
  const A = [
    [1, randInt(-2, 2), randInt(-2, 2)],
    [0, 1, randInt(-2, 2)],
    [randNonZero(-2, 2), 1, 2],
  ];
  const B = [
    A[0][0] * x + A[0][1] * y + A[0][2] * z,
    A[1][1] * y + A[1][2] * z,
    A[2][0] * x + A[2][1] * y + A[2][2] * z,
  ];
  // ensure non-singular
  if (det3(A) === 0) A[2][2] += 1;
  const BFixed = [
    A[0][0] * x + A[0][1] * y + A[0][2] * z,
    A[1][1] * y + A[1][2] * z,
    A[2][0] * x + A[2][1] * y + A[2][2] * z,
  ];
  const ans = x + y + z;
  return makeProblem(4, difficulty, {
    conceptTag: 'Gauss usuli va Kroneker-Kapelli teoremasi',
    formulaHint: '\\operatorname{rank}(A) = \\operatorname{rank}(\\tilde{A}) = n',
    question: `Kengaytirilgan matritsa $[A \\mid B] = ${matrixToLatex(A.map((r, i) => [...r, BFixed[i]]))}$ bo‘lgan ChATS yechimi $(x, y, z)$ uchun $x + y + z$ ni toping.`,
    answerPlaceholder: 'Butun son kiriting',
    expectedAnswers: [String(ans)],
    numericValue: ans,
    canonicalAnswer: `$x + y + z = ${ans}$`,
    steps: [
      `Sistemani Gauss usuli bilan zinapoya ko'rinishga keltirib teskari yurish bajaramiz.`,
      `Yagona yechim: $(x, y, z) = (${x}, ${y}, ${z})$.`,
      `Yig'indi: $x + y + z = ${x} + (${y}) + (${z}) = ${ans}$.`,
    ],
  });
}

function genTopic5(difficulty) {
  if (difficulty === 'easy') {
    const r = pick([1, 2]);
    const n = 4;
    const nullity = n - r;
    const row1 = [1, randInt(-2, 2), randInt(-2, 2), randInt(-2, 2)];
    const row2 = r === 1 ? row1.map((v) => v * 2) : [0, 1, randInt(-2, 2), randInt(-2, 2)];
    const row3 = row1.map((v, i) => v + row2[i]);
    const M = [row1, row2, row3];
    return makeProblem(5, difficulty, {
      conceptTag: "Fundamental yechimlar sistemasi (FYS) o'lchami",
      formulaHint: 'k = n - \\operatorname{rank}(A)',
      question: `$A\\vec{x} = \\vec{0}$ bir jinsli sistemaning matritsasi $A = ${matrixToLatex(M)}$ ($n = 4$ noma’lum) bo‘lsa, FYS dagi vektorlar sonini (yechimlar fazosi o‘lchamini) toping.`,
      answerPlaceholder: '1, 2 yoki 3',
      expectedAnswers: [String(nullity)],
      numericValue: nullity,
      canonicalAnswer: `$k = n - r = 4 - ${r} = ${nullity}$`,
      steps: [
        `3-satr 1- va 2-satrlar yig'indisi bo'lgani uchun chiziqli bog'liq.`,
        `$\\operatorname{rank}(A) = ${r}$, noma'lumlar soni $n = 4$.`,
        `Erkin o'zgaruvchilar (FYS bazis vektorlari) soni: $k = 4 - ${r} = ${nullity}$.`,
      ],
    });
  }

  const a = randNonZero(-4, 4);
  const b = randNonZero(-4, 4);
  const c = randNonZero(-4, 4);
  // [a b; c k] has nontrivial iff ak - bc = 0 => k = bc/a; make c multiple of a
  const kAns = b * c;
  return makeProblem(5, difficulty, {
    conceptTag: 'Notrivial yechim mavjudlik sharti',
    formulaHint: '\\det(A) = 0',
    question: `$\\begin{cases} ${a}x + ${b}y = 0 \\\\ ${a * c}x + ky = 0 \\end{cases}$ bir jinsli sistema notrivial (nol bo‘lmagan) yechimga ega bo‘lishi uchun $k$ nechaga teng bo‘lishi kerak?`,
    answerPlaceholder: 'Butun son kiriting',
    expectedAnswers: [String(kAns)],
    numericValue: kAns,
    canonicalAnswer: `$k = ${kAns}$`,
    steps: [
      `Bir jinsli kvadrat sistema notrivial yechimga ega bo'lishi uchun $\\det(A) = 0$ bo'lishi shart.`,
      `$\\det\\begin{pmatrix} ${a} & ${b} \\\\ ${a * c} & k \\end{pmatrix} = ${a}k - (${b})(${a * c}) = 0$.`,
      `Bundan $k = \\frac{${b * a * c}}{${a}} = ${kAns}$.`,
    ],
  });
}

function genTopic6(difficulty) {
  if (difficulty === 'easy') {
    const a = [randInt(-4, 4), randInt(-4, 4), randInt(-4, 4)];
    const b = [randInt(-4, 4), randInt(-4, 4), randInt(-4, 4)];
    const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    return makeProblem(6, difficulty, {
      conceptTag: "Vektorlarning skalyar ko'paytmasi",
      formulaHint: '\\vec{a}\\cdot\\vec{b} = a_x b_x + a_y b_y + a_z b_z',
      question: `$\\vec{a} = (${a.join(', ')}) $ va $\\vec{b} = (${b.join(', ')})$ vektorlarning skalyar ko‘paytmasi $\\vec{a}\\cdot\\vec{b}$ ni hisoblang.`,
      answerPlaceholder: 'Butun son kiriting',
      expectedAnswers: [String(dot)],
      numericValue: dot,
      canonicalAnswer: `$\\vec{a}\\cdot\\vec{b} = ${dot}$`,
      steps: [
        `Mos koordinatalarni ko'paytirib qo'shamiz:`,
        `$\\vec{a}\\cdot\\vec{b} = (${a[0]})(${b[0]}) + (${a[1]})(${b[1]}) + (${a[2]})(${b[2]}) = ${dot}$.`,
      ],
    });
  }

  if (difficulty === 'medium') {
    const a = [randNonZero(-4, 4), randInt(-4, 4), 0];
    const b = [randInt(-4, 4), randNonZero(-4, 4), 0];
    const kz = a[0] * b[1] - a[1] * b[0];
    const area = Math.abs(kz);
    return makeProblem(6, difficulty, {
      conceptTag: "Vektor ko'paytma va parallelogramm yuzi",
      formulaHint: 'S = |\\vec{a} \\times \\vec{b}|',
      question: `$\\vec{a} = (${a[0]}, ${a[1]}, 0)$ va $\\vec{b} = (${b[0]}, ${b[1]}, 0)$ vektorlarga qurilgan parallelogramm yuzini toping.`,
      answerPlaceholder: 'Musbat son kiriting',
      expectedAnswers: [String(area)],
      numericValue: area,
      canonicalAnswer: `$S = ${area}$`,
      steps: [
        `$\\vec{a} \\times \\vec{b} = (0,\\; 0,\\; ${a[0]}\\cdot(${b[1]}) - (${a[1]})\\cdot${b[0]}) = (0,\\; 0,\\; ${kz})$.`,
        `Parallelogramm yuzi vektor ko'paytma moduliga teng: $S = |${kz}| = ${area}$.`,
      ],
    });
  }

  const a = [randNonZero(-3, 3), randInt(-3, 3), randInt(-2, 2)];
  const b = [randInt(-3, 3), randNonZero(-3, 3), randInt(-2, 2)];
  const c = [randInt(-2, 2), randInt(-2, 2), randNonZero(-3, 3)];
  const mixed = det3([a, b, c]);
  const vol = Math.abs(mixed);
  return makeProblem(6, difficulty, {
    conceptTag: "Aralash ko'paytma va parallelepiped hajmi",
    formulaHint: 'V = |(\\vec{a}, \\vec{b}, \\vec{c})| = |\\det[\\vec{a};\\vec{b};\\vec{c}]|',
    question: `$\\vec{a}=(${a.join(',')})$, $\\vec{b}=(${b.join(',')})$, $\\vec{c}=(${c.join(',')})$ vektorlarga qurilgan parallelepiped hajmini toping.`,
    answerPlaceholder: 'Nomanfiy son',
    expectedAnswers: [String(vol)],
    numericValue: vol,
    canonicalAnswer: `$V = ${vol}$`,
    steps: [
      `Aralash ko'paytma vektor koordinatalaridan tuzilgan determinantga teng: $\\det${matrixToLatex([a, b, c])} = ${mixed}$.`,
      `Hajm modul bilan olinadi: $V = |${mixed}| = ${vol}$.`,
    ],
  });
}

function genTopic7(difficulty) {
  if (difficulty === 'easy') {
    const v = [randInt(-4, 4), randInt(-4, 4), randInt(-4, 4)];
    const normSq = v[0] ** 2 + v[1] ** 2 + v[2] ** 2;
    return makeProblem(7, difficulty, {
      conceptTag: 'Yevklid normasi',
      formulaHint: '\\|\\vec{v}\\|^2 = v_1^2 + v_2^2 + v_3^2',
      question: `Yevklid fazosida $\\vec{v} = (${v.join(', ')})$ vektor uzunligining kvadratini $\\|\\vec{v}\\|^2$ toping.`,
      answerPlaceholder: 'Butun son',
      expectedAnswers: [String(normSq)],
      numericValue: normSq,
      canonicalAnswer: `$\\|\\vec{v}\\|^2 = ${normSq}$`,
      steps: [
        `Norma kvadrati vektorning o'ziga skalyar ko'paytmasidir:`,
        `$\\|\\vec{v}\\|^2 = (${v[0]})^2 + (${v[1]})^2 + (${v[2]})^2 = ${normSq}$.`,
      ],
    });
  }

  if (difficulty === 'medium') {
    // Gram-Schmidt projection scalar (u . v)/(v . v)
    const v1 = [1, randInt(1, 2), 0];
    const norm1Sq = v1[0] ** 2 + v1[1] ** 2;
    const coeff = pick([-2, -1, 1, 2, 3]);
    const orthoPart = [-v1[1], v1[0], randInt(-2, 2)];
    const v2 = [
      coeff * v1[0] + orthoPart[0],
      coeff * v1[1] + orthoPart[1],
      coeff * v1[2] + orthoPart[2],
    ];
    return makeProblem(7, difficulty, {
      conceptTag: 'Gram–Shmidt ortogonallashtirish koeffitsiyenti',
      formulaHint: '\\lambda = \\frac{\\langle \\vec{v}_2, \\vec{v}_1 \\rangle}{\\langle \\vec{v}_1, \\vec{v}_1 \\rangle}',
      question: `Gram–Shmidt jarayonida $\\vec{v}_1 = (${v1.join(', ')})$ va $\\vec{v}_2 = (${v2.join(', ')})$ vektorlar uchun $\\vec{u}_2 = \\vec{v}_2 - \\lambda \\vec{v}_1$ ortogonal vektor topilmoqda. $\\lambda$ koeffitsiyentini hisoblang.`,
      answerPlaceholder: 'Butun son',
      expectedAnswers: [String(coeff)],
      numericValue: coeff,
      canonicalAnswer: `$\\lambda = ${coeff}$`,
      steps: [
        `$\\langle \\vec{v}_2, \\vec{v}_1 \\rangle = ${v2[0]}\\cdot${v1[0]} + ${v2[1]}\\cdot${v1[1]} + ${v2[2]}\\cdot${v1[2]} = ${coeff * norm1Sq}$.`,
        `$\\|\\vec{v}_1\\|^2 = ${norm1Sq}$.`,
        `$\\lambda = \\frac{${coeff * norm1Sq}}{${norm1Sq}} = ${coeff}$.`,
      ],
    });
  }

  const a1 = randNonZero(-4, 4);
  const a2 = randNonZero(-4, 4);
  const b1 = randNonZero(-4, 4);
  const tAns = randInt(-5, 5);
  const rhs = -(a1 * b1 + a2 * tAns); // so a1*b1 + a2*t + rhs = 0 => c3=1, a3=rhs
  return makeProblem(7, difficulty, {
    conceptTag: 'Ortogonallik sharti',
    formulaHint: '\\vec{a} \\perp \\vec{b} \\iff \\langle \\vec{a}, \\vec{b} \\rangle = 0',
    question: `$\\vec{a} = (${a1}, ${a2}, ${rhs})$ va $\\vec{b} = (${b1}, t, 1)$ vektorlar o‘zaro ortogonal bo‘lishi uchun $t$ parametrini toping.`,
    answerPlaceholder: 'Son kiriting',
    expectedAnswers: [String(tAns)],
    numericValue: tAns,
    canonicalAnswer: `$t = ${tAns}$`,
    steps: [
      `Ortogonallik sharti: $\\vec{a}\\cdot\\vec{b} = 0$.`,
      `$(${a1})(${b1}) + (${a2})t + (${rhs}) = 0 \\implies ${a2}t = ${a2 * tAns} \\implies t = ${tAns}$.`,
    ],
  });
}

function genTopic8(difficulty) {
  const l1 = randInt(-3, 4);
  let l2 = randInt(-3, 4);
  while (l2 === l1) l2 = randInt(-3, 4);
  const b = randNonZero(-3, 3);
  // Upper triangular or conjugate
  const A = [[l1, b], [0, l2]];
  const maxEig = Math.max(l1, l2);

  if (difficulty === 'easy') {
    const x = [randInt(-3, 3), randInt(-3, 3)];
    const y0 = A[0][0] * x[0] + A[0][1] * x[1];
    return makeProblem(8, difficulty, {
      conceptTag: 'Chiziqli operator tasviri',
      formulaHint: '\\vec{y} = A\\vec{x}',
      question: `Matritsasi $A = ${matrixToLatex(A)}$ bo‘lgan chiziqli operator $\\vec{x} = (${x[0]}, ${x[1]})^T$ vektorni $\\vec{y} = (y_1, y_2)^T$ ga o‘tkazadi. $y_1$ koordinatani toping.`,
      answerPlaceholder: 'Butun son',
      expectedAnswers: [String(y0)],
      numericValue: y0,
      canonicalAnswer: `$y_1 = ${y0}$`,
      steps: [
        `$y_1 = a_{11}x_1 + a_{12}x_2 = (${A[0][0]})(${x[0]}) + (${A[0][1]})(${x[1]}) = ${y0}$.`,
      ],
    });
  }

  // Construct non-triangular matrix with eigenvalues l1, l2 via P * diag(l1, l2) * P^{-1} with P=[[1,1],[0,1]]
  // [1 1; 0 1] [l1 0; 0 l2] [1 -1; 0 1] = [l1 l2-l1; 0 l2]; or P=[[1,0],[1,1]] => [l1 0; l1-l2 l2]
  // Better: P=[[1, 1],[1, 2]] det=1, P^-1 = [[2, -1],[-1, 1]]
  const P = [[1, 1], [1, 2]];
  const Pinv = [[2, -1], [-1, 1]];
  const M = multiplyMatrices(multiplyMatrices(P, [[l1, 0], [0, l2]]), Pinv);
  const tr = M[0][0] + M[1][1];
  const dt = det2(M);

  if (difficulty === 'medium') {
    return makeProblem(8, difficulty, {
      conceptTag: 'Xarakteristik tenglama va xos qiymatlar',
      formulaHint: '\\det(A - \\lambda E) = \\lambda^2 - \\operatorname{tr}(A)\\lambda + \\det(A) = 0',
      question: `$A = ${matrixToLatex(M)}$ operatorning katta xos qiymatini ($\\max(\\lambda_1, \\lambda_2)$) toping.`,
      answerPlaceholder: 'Butun son',
      expectedAnswers: [String(maxEig)],
      numericValue: maxEig,
      canonicalAnswer: `$\\lambda_{\\max} = ${maxEig}$`,
      steps: [
        `Xarakteristik tenglama: $\\lambda^2 - (${tr})\\lambda + (${dt}) = 0$.`,
        `Kvadrat tenglama ildizlari: $\\lambda_1 = ${l1}$, $\\lambda_2 = ${l2}$.`,
        `Eng katta xos qiymat: $${maxEig}$.`,
      ],
    });
  }

  // Hard: trace + det combo or eigenvector ratio
  const minEig = Math.min(l1, l2);
  const diff = maxEig - minEig;
  return makeProblem(8, difficulty, {
    conceptTag: 'Xos qiymatlar spektri',
    formulaHint: '\\det(A - \\lambda E) = 0',
    question: `$A = ${matrixToLatex(M)}$ matritsaning xos qiymatlari $\\lambda_1 > \\lambda_2$ uchun $\\lambda_1 - \\lambda_2$ ayirmani toping.`,
    answerPlaceholder: 'Musbat butun son',
    expectedAnswers: [String(diff)],
    numericValue: diff,
    canonicalAnswer: `$\\lambda_1 - \\lambda_2 = ${maxEig} - (${minEig}) = ${diff}$`,
    steps: [
      `$\\operatorname{tr}(A) = ${tr}$, $\\det(A) = ${dt}$.`,
      `$\\lambda^2 - (${tr})\\lambda + (${dt}) = 0 \\implies \\lambda_1 = ${maxEig},\\; \\lambda_2 = ${minEig}$.`,
      `Ayirma: $${maxEig} - (${minEig}) = ${diff}$.`,
    ],
  });
}

function genTopic16(difficulty) {
  const normals = [[1, 2, 2, 3], [2, 3, 6, 7], [3, 4, 0, 5], [2, -2, 1, 3]];
  const [A, B, C, normLen] = pick(normals);
  const m = [randInt(-3, 3), randInt(-3, 3), randInt(-3, 3)];
  const k = pick([1, 2, 3]);
  // Pick D so A*m0 + B*m1 + C*m2 + D = k * normLen
  const D = k * normLen - (A * m[0] + B * m[1] + C * m[2]);

  if (difficulty === 'easy' || difficulty === 'hard') {
    return makeProblem(16, difficulty, {
      conceptTag: 'Nuqtadan tekislikkacha masofa',
      formulaHint: 'd = \\frac{|Ax_0 + By_0 + Cz_0 + D|}{\\sqrt{A^2 + B^2 + C^2}}',
      question: `$M(${m.join(', ')}) $ nuqtadan $${A}x ${B >= 0 ? '+' : '-'} ${Math.abs(B)}y ${C >= 0 ? '+' : '-'} ${Math.abs(C)}z ${D >= 0 ? '+' : '-'} ${Math.abs(D)} = 0$ tekislikkacha bo‘lgan $d$ masofani toping.`,
      answerPlaceholder: 'Butun son',
      expectedAnswers: [String(k)],
      numericValue: k,
      canonicalAnswer: `$d = ${k}$`,
      steps: [
        `Normal vektor uzunligi: $|\\vec{n}| = \\sqrt{${A}^2 + (${B})^2 + (${C})^2} = ${normLen}$.`,
        `Surat: $|${A}(${m[0]}) + (${B})(${m[1]}) + (${C})(${m[2]}) + (${D})| = ${k * normLen}$.`,
        `$d = \\frac{${k * normLen}}{${normLen}} = ${k}$.`,
      ],
    });
  }

  // Medium: Find D parameter for plane passing through M with normal (A,B,C)
  const dVal = -(A * m[0] + B * m[1] + C * m[2]);
  return makeProblem(16, difficulty, {
    conceptTag: 'Nuqta va normal bo‘yicha tekislik tenglamasi',
    formulaHint: 'A(x-x_0) + B(y-y_0) + C(z-z_0) = 0',
    question: `$M_0(${m.join(', ')}) $ nuqtadan o‘tuvchi va normal vektori $\\vec{n} = (${A}, ${B}, ${C})$ bo‘lgan tekislik tenglamasi $${A}x ${B >= 0 ? '+' : '-'} ${Math.abs(B)}y ${C >= 0 ? '+' : '-'} ${Math.abs(C)}z + D = 0$ dagi $D$ ozod hadni toping.`,
    answerPlaceholder: 'Butun son',
    expectedAnswers: [String(dVal)],
    numericValue: dVal,
    canonicalAnswer: `$D = ${dVal}$`,
    steps: [
      `Nuqta koordinatalari tekislik tenglamasini qanoatlantirishi kerak.`,
      `$D = -(${A}\\cdot(${m[0]}) + ${B}\\cdot(${m[1]}) + ${C}\\cdot(${m[2]})) = ${dVal}$.`,
    ],
  });
}

function genTopic9(difficulty) {
  if (difficulty === 'easy') {
    const order = pick([1, 2, 3, 4]);
    const eqMap = {
      1: "y' + 3xy = \\sin x",
      2: "y'' - 4y' + 5y = e^x",
      3: "y''' + xy'' - y = 0",
      4: "y^{(4)} - 2y'' + y = \\cos x",
    };
    return makeProblem(9, difficulty, {
      conceptTag: 'Differensial tenglama tartibi',
      formulaHint: '\\text{Tartib} = \\text{eng yuqori hosila darajasi}',
      question: `$${eqMap[order]}$ differensial tenglamaning tartibi nechaga teng?`,
      answerPlaceholder: '1, 2, 3 yoki 4',
      expectedAnswers: [String(order)],
      numericValue: order,
      canonicalAnswer: `${order}-tartibli`,
      steps: [
        `Tenglamada qatnashayotgan eng yuqori tartibli hosila ${order}-hosila bo'lgani uchun tenglama tartibi $${order}$ ga teng.`,
      ],
    });
  }

  if (difficulty === 'medium') {
    const a = randNonZero(-3, 3);
    const b = randNonZero(-3, 3);
    const x0 = randInt(-3, 3);
    const y0 = randInt(-3, 3);
    const slope = a * x0 + b * y0;
    return makeProblem(9, difficulty, {
      conceptTag: "Yo'nalish maydoni va urinma burchak koeffitsiyenti",
      formulaHint: "k = y'(x_0)",
      question: `$y' = ${a}x ${b >= 0 ? '+' : '-'} ${Math.abs(b)}y$ tenglamaning integral egri chizig‘i $M(${x0}, ${y0})$ nuqtadan o‘tsa, shu nuqtadagi urinmaning burchak koeffitsiyenti $y'(${x0})$ ni toping.`,
      answerPlaceholder: 'Butun son',
      expectedAnswers: [String(slope)],
      numericValue: slope,
      canonicalAnswer: `$y'(${x0}) = ${slope}$`,
      steps: [
        `Nuqta koordinatalarini tenglamaning o'ng tomoniga qo'yamiz:`,
        `$y'(${x0}) = ${a}\\cdot(${x0}) + (${b})\\cdot(${y0}) = ${slope}$.`,
      ],
    });
  }

  // Hard: Cauchy problem y' = 2ax, y(x0)=y0 -> find C or y(x1)
  const a = randNonZero(-3, 3);
  const x0 = pick([0, 1]);
  const y0 = randInt(-4, 6);
  const C = y0 - a * x0 * x0;
  const x1 = 2;
  const y1 = a * x1 * x1 + C;
  return makeProblem(9, difficulty, {
    conceptTag: 'Koshi masalasi (xususiy yechim)',
    formulaHint: "y(x) = \\int f(x)\\,dx + C,\\quad y(x_0) = y_0",
    question: `Koshi masalasini yeching: $y' = ${2 * a}x$, $y(${x0}) = ${y0}$. Topilgan xususiy yechim uchun $y(2)$ qiymatini hisoblang.`,
    answerPlaceholder: 'Butun son',
    expectedAnswers: [String(y1)],
    numericValue: y1,
    canonicalAnswer: `$y(2) = ${y1}$`,
    steps: [
      `Integrallaymiz: $y(x) = ${a}x^2 + C$.`,
      `Koshi sharti $y(${x0}) = ${y0} \\implies ${a * x0 * x0} + C = ${y0} \\implies C = ${C}$.`,
      `Xususiy yechim $y(x) = ${a}x^2 ${C >= 0 ? '+' : '-'} ${Math.abs(C)}$. Demak $y(2) = ${a}\\cdot 4 + (${C}) = ${y1}$.`,
    ],
  });
}

function genTopic10(difficulty) {
  if (difficulty === 'easy') {
    const a = randNonZero(-3, 3);
    const y0 = randInt(-3, 5);
    const y2 = a * 8 + y0; // integral of 3ax^2 dx = a x^3 + C
    return makeProblem(10, difficulty, {
      conceptTag: "O'zgaruvchilari ajraladigan tenglama",
      formulaHint: '\\int dy = \\int f(x)\\,dx',
      question: `$y' = ${3 * a}x^2$ va $y(0) = ${y0}$ bo‘lsa, $y(2)$ ni toping.`,
      answerPlaceholder: 'Butun son',
      expectedAnswers: [String(y2)],
      numericValue: y2,
      canonicalAnswer: `$y(2) = ${y2}$`,
      steps: [
        `$dy = ${3 * a}x^2\\,dx \\implies y = ${a}x^3 + C$.`,
        `$y(0) = ${y0} \\implies C = ${y0}$.`,
        `$y(2) = ${a}\\cdot 2^3 + (${y0}) = ${y2}$.`,
      ],
    });
  }

  // Medium/Hard: y dy = k x dx => y^2 - k x^2 = C
  const k = randNonZero(1, 4);
  const x0 = randInt(1, 2);
  const y0 = randInt(2, 4);
  const C = y0 * y0 - k * x0 * x0;
  return makeProblem(10, difficulty, {
    conceptTag: "O'zgaruvchilarni ajratish (implicit integral)",
    formulaHint: '\\int y\\,dy = \\int k x\\,dx',
    question: `$y\\,y' = ${k}x$ tenglamaning $y(${x0}) = ${y0}$ shartni qanoatlantiruvchi xususiy integrali $y^2 - ${k}x^2 = C$ ko‘rinishda bo‘lsa, $C$ o‘zgarmasni toping.`,
    answerPlaceholder: 'Butun son',
    expectedAnswers: [String(C)],
    numericValue: C,
    canonicalAnswer: `$C = ${C}$`,
    steps: [
      `$y\\,dy = ${k}x\\,dx \\implies \\frac{y^2}{2} = \\frac{${k}x^2}{2} + C_1 \\implies y^2 - ${k}x^2 = C$.`,
      `$x = ${x0},\\; y = ${y0}$ qo'yamiz: $C = ${y0}^2 - ${k}\\cdot ${x0}^2 = ${y0 * y0} - ${k * x0 * x0} = ${C}$.`,
    ],
  });
}

function genTopic11(difficulty) {
  if (difficulty === 'easy') {
    const n = pick([2, 3, 4, -1]);
    return makeProblem(11, difficulty, {
      conceptTag: 'Bernulli almashtirishi',
      formulaHint: "z = y^{1-n}",
      question: `$y' + p(x)y = q(x)y^{${n}}$ Bernulli tenglamasini chiziqli ko‘rinishga keltirish uchun $z = y^k$ almashtirish qilinadi. $k = 1 - n$ darajani toping.`,
      answerPlaceholder: 'Butun son',
      expectedAnswers: [String(1 - n)],
      numericValue: 1 - n,
      canonicalAnswer: `$k = ${1 - n}$`,
      steps: [
        `Bernulli tenglamasi uchun standart almashtirish $z = y^{1 - n}$.`,
        `$n = ${n}$ bo'lgani uchun $k = 1 - (${n}) = ${1 - n}$.`,
      ],
    });
  }

  // Integrating factor & linear Cauchy: y' + (k/x) y = c x^m => mu(x) = x^k
  const k = pick([1, 2]);
  const m = pick([1, 2]);
  const powTotal = k + m + 1; // (x^k y)' = c x^(k+m) => x^k y = c/(k+m+1) * x^(k+m+1) + C
  const cCoeff = powTotal * pick([1, 2]);
  const q = cCoeff / powTotal;
  const y1 = randInt(1, 4);
  const C = y1 - q;
  // at x=2: 2^k * y(2) = q * 2^(k+m+1) + C => use easy fraction or make C divisible by 2^k!
  const y2 = (q * 2 ** powTotal + C) / 2 ** k;
  if (difficulty === 'medium') {
    return makeProblem(11, difficulty, {
      conceptTag: "Integrallovchi ko'paytuvchi",
      formulaHint: '\\mu(x) = e^{\\int p(x)\\,dx}',
      question: `$y' + \\frac{${k}}{x}y = x$ ($x>0$) chiziqli tenglama uchun integrallovchi ko‘paytuvchi $\\mu(x)$ ning $x = 3$ dagi qiymatini toping ($\\mu(1)=1$).`,
      answerPlaceholder: 'Butun son',
      expectedAnswers: [String(3 ** k)],
      numericValue: 3 ** k,
      canonicalAnswer: `$\\mu(3) = ${3 ** k}$`,
      steps: [
        `$\\mu(x) = e^{\\int \\frac{${k}}{x}\\,dx} = e^{${k}\\ln x} = x^{${k}}$.`,
        `$\\mu(3) = 3^{${k}} = ${3 ** k}$.`,
      ],
    });
  }

  return makeProblem(11, difficulty, {
    conceptTag: '1-tartibli chiziqli DT Koshi masalasi',
    formulaHint: '(\\mu(x) y)\' = \\mu(x) q(x)',
    question: `$y' + \\frac{${k}}{x}y = ${cCoeff}x^{${m}}$ ($x>0$) tenglamaning $y(1) = ${y1}$ shartni qanoatlantiruvchi yechimi uchun $y(2)$ ni toping.`,
    answerPlaceholder: 'Son yoki kasr',
    expectedAnswers: [toLatexFrac(y2), String(y2)],
    numericValue: y2,
    canonicalAnswer: `$y(2) = ${toLatexFrac(y2)}$`,
    steps: [
      `Integrallovchi ko'paytuvchi $\\mu(x) = x^{${k}}$ ga ko'paytiramiz: $(x^{${k}}y)' = ${cCoeff}x^{${k + m}}$.`,
      `Integrallash: $x^{${k}}y = ${q}x^{${powTotal}} + C$.`,
      `$y(1) = ${y1} \\implies C = ${y1} - ${q} = ${C}$. Demak $y(2) = \\frac{${q}\\cdot ${2 ** powTotal} + (${C})}{${2 ** k}} = ${toLatexFrac(y2)}$.`,
    ],
  });
}

function genTopic12(difficulty) {
  const r1 = randInt(-3, 4);
  let r2 = randInt(-3, 4);
  while (r2 === r1) r2 = randInt(-3, 4);
  const p = -(r1 + r2);
  const q = r1 * r2;
  const eqLatex = `y'' ${p === 0 ? '' : `${p > 0 ? '+' : '-'} ${Math.abs(p)}y'`} ${q === 0 ? '' : `${q > 0 ? '+' : '-'} ${Math.abs(q)}y`}`;

  if (difficulty === 'easy') {
    const ans = Math.max(r1, r2);
    return makeProblem(12, difficulty, {
      conceptTag: 'Xarakteristik tenglama ildizlari',
      formulaHint: 'r^2 + p r + q = 0',
      question: `$${eqLatex} = 0$ bir jinsli tenglama xarakteristik tenglamasining katta ildizini toping.`,
      answerPlaceholder: 'Butun son',
      expectedAnswers: [String(ans)],
      numericValue: ans,
      canonicalAnswer: `$r_{\\max} = ${ans}$`,
      steps: [
        `Xarakteristik tenglama: $r^2 ${p === 0 ? '' : `${p > 0 ? '+' : '-'} ${Math.abs(p)}r`} ${q === 0 ? '' : `${q > 0 ? '+' : '-'} ${Math.abs(q)}`} = 0$.`,
        `Kvadrat tenglama ildizlari: $r_1 = ${r1}$, $r_2 = ${r2}$. Katta ildiz: $${ans}$.`,
      ],
    });
  }

  if (difficulty === 'medium') {
    // y(0) = c1 + c2, y'(0) = r1 c1 + r2 c2
    const c1 = randInt(-3, 3);
    const c2 = randInt(-3, 3);
    const y0 = c1 + c2;
    const yp0 = r1 * c1 + r2 * c2;
    const ans = c1;
    // Wait, if r1/r2 unordered, let's specify larger root r_max!
    const rMax = Math.max(r1, r2);
    const rMin = Math.min(r1, r2);
    const cMax = rMax === r1 ? c1 : c2;
    return makeProblem(12, difficulty, {
      conceptTag: '2-tartibli DT Koshi masalasi',
      formulaHint: 'y = C_1 e^{r_1 x} + C_2 e^{r_2 x}',
      question: `$${eqLatex} = 0$ tenglama uchun $y(0) = ${y0}$, $y'(0) = ${yp0}$ shartlar berilgan. Katta ildiz $r_1 = ${rMax}$ oldidagi $C_1$ koeffitsiyentni toping.`,
      answerPlaceholder: 'Butun son',
      expectedAnswers: [String(cMax)],
      numericValue: cMax,
      canonicalAnswer: `$C_1 = ${cMax}$`,
      steps: [
        `Umumiy yechim: $y = C_1 e^{${rMax}x} + C_2 e^{${rMin}x}$.`,
        `Sistema: $C_1 + C_2 = ${y0}$ va $${rMax}C_1 + (${rMin})C_2 = ${yp0}$.`,
        `Bundan $C_1 = ${cMax}$.`,
      ],
    });
  }

  // Hard: undetermined coefficients y'' + py' + qy = K e^{mx}
  let m = randInt(-2, 3);
  while (m === r1 || m === r2) m += 1;
  const denom = m * m + p * m + q;
  const A = randNonZero(-3, 3);
  const K = A * denom;
  return makeProblem(12, difficulty, {
    conceptTag: "Aniqmas koeffitsiyentlar usuli (xususiy yechim)",
    formulaHint: 'y^* = A e^{mx},\\quad A = \\frac{K}{m^2 + pm + q}',
    question: `$${eqLatex} = ${K}e^{${m}x}$ bir jinsli bo'lmagan tenglamaning $y^* = A e^{${m}x}$ ko‘rinishdagi xususiy yechimi uchun $A$ koeffitsiyentni toping.`,
    answerPlaceholder: 'Butun son',
    expectedAnswers: [String(A)],
    numericValue: A,
    canonicalAnswer: `$A = ${A}$`,
    steps: [
      `$m = ${m}$ xarakteristik ildiz emas ($${m}^2 + (${p})(${m}) + (${q}) = ${denom} \\neq 0$).`,
      `$y^* = A e^{${m}x}$ ni tenglamaga qo'ysak: $A(${denom}) = ${K} \\implies A = ${A}$.`,
    ],
  });
}

function genTopic13(difficulty) {
  if (difficulty === 'easy') {
    const a = randNonZero(-4, 4);
    const b = randNonZero(-4, 4);
    const c = randNonZero(-4, 4);
    const diff = b - c;
    return makeProblem(13, difficulty, {
      conceptTag: "To'la differensial sharti",
      formulaHint: '\\frac{\\partial P}{\\partial y} = \\frac{\\partial Q}{\\partial x}',
      question: `$(${a}x^2 ${b >= 0 ? '+' : '-'} ${Math.abs(b)}y)\\,dx + (${c}x + 2y^2)\\,dy = 0$ tenglama uchun $\\frac{\\partial P}{\\partial y} - \\frac{\\partial Q}{\\partial x}$ ayirmani hisoblang.`,
      answerPlaceholder: 'Butun son',
      expectedAnswers: [String(diff)],
      numericValue: diff,
      canonicalAnswer: `$${b} - (${c}) = ${diff}$`,
      steps: [
        `$P(x,y) = ${a}x^2 + (${b})y \\implies \\frac{\\partial P}{\\partial y} = ${b}$.`,
        `$Q(x,y) = ${c}x + 2y^2 \\implies \\frac{\\partial Q}{\\partial x} = ${c}$.`,
        `Ayirma: $${b} - (${c}) = ${diff}$.`,
      ],
    });
  }

  const a = randNonZero(-4, 4);
  const b = randNonZero(-3, 3);
  const kAns = a; // d/dy(2 a x y + b y^2) = 2ax + 2by; d/dx(k x^2 + 2 b x y) = 2kx + 2by => k = a
  if (difficulty === 'medium') {
    return makeProblem(13, difficulty, {
      conceptTag: "To'la differensialli tenglama parametri",
      formulaHint: '\\frac{\\partial P}{\\partial y} = \\frac{\\partial Q}{\\partial x}',
      question: `$(${2 * a}xy + ${b}y^2)\\,dx + (kx^2 + ${2 * b}xy)\\,dy = 0$ tenglama to‘la differensialli bo‘lishi uchun $k$ nechaga teng bo‘lishi kerak?`,
      answerPlaceholder: 'Butun son',
      expectedAnswers: [String(kAns)],
      numericValue: kAns,
      canonicalAnswer: `$k = ${kAns}$`,
      steps: [
        `$\\frac{\\partial P}{\\partial y} = ${2 * a}x + ${2 * b}y$, $\\frac{\\partial Q}{\\partial x} = 2kx + ${2 * b}y$.`,
        `Shartga ko'ra $2k = ${2 * a} \\implies k = ${kAns}$.`,
      ],
    });
  }

  const c1 = randNonZero(-3, 3);
  const c2 = randNonZero(-3, 3);
  // U(x,y) = c1 x^2 y + c2 y^2 => P = 2 c1 x y, Q = c1 x^2 + 2 c2 y
  const x1 = 2;
  const y1 = 3;
  const uVal = c1 * x1 * x1 * y1 + c2 * y1 * y1;
  return makeProblem(13, difficulty, {
    conceptTag: 'Potensial funksiya U(x, y)',
    formulaHint: 'U(x,y) = \\int P\\,dx + \\varphi(y)',
    question: `$(${2 * c1}xy)\\,dx + (${c1}x^2 ${c2 >= 0 ? '+' : '-'} ${Math.abs(2 * c2)}y)\\,dy = 0$ to‘la differensialli tenglama uchun $U(0,0)=0$ bo‘lgan $U(x,y)$ potensial funksiyaning $U(2, 3)$ qiymatini toping.`,
    answerPlaceholder: 'Butun son',
    expectedAnswers: [String(uVal)],
    numericValue: uVal,
    canonicalAnswer: `$U(2,3) = ${uVal}$`,
    steps: [
      `$U(x,y) = \\int ${2 * c1}xy\\,dx + \\varphi(y) = ${c1}x^2 y + \\varphi(y)$.`,
      `$\\frac{\\partial U}{\\partial y} = ${c1}x^2 + \\varphi'(y) = ${c1}x^2 + (${2 * c2}y) \\implies \\varphi(y) = ${c2}y^2$.`,
      `$U(2,3) = ${c1}\\cdot 4 \\cdot 3 + ${c2}\\cdot 9 = ${uVal}$.`,
    ],
  });
}

function genTopic14(difficulty) {
  if (difficulty === 'easy') {
    const r1 = randInt(-3, 4);
    let r2 = randInt(-3, 4);
    while (r2 === r1) r2 = randInt(-3, 4);
    const sum = r1 + r2;
    const prod = r1 * r2;
    const maxR = Math.max(r1, r2);
    return makeProblem(14, difficulty, {
      conceptTag: "Hosilaga nisbatan kvadrat tenglama (p = y')",
      formulaHint: "p = y',\\quad p^2 - (r_1+r_2)p + r_1 r_2 = 0",
      question: `$(y')^2 ${sum === 0 ? '' : `${-sum > 0 ? '+' : '-'} ${Math.abs(sum)}y'`} ${prod === 0 ? '' : `${prod > 0 ? '+' : '-'} ${Math.abs(prod)}`} = 0$ tenglamadan $p = y'$ ning katta qiymatini toping.`,
      answerPlaceholder: 'Butun son',
      expectedAnswers: [String(maxR)],
      numericValue: maxR,
      canonicalAnswer: `$p_{\\max} = ${maxR}$`,
      steps: [
        `$p = y'$ deb belgilab yechamiz: $(p - (${r1}))(p - (${r2})) = 0$.`,
        `Katta ildiz: $p = ${maxR}$.`,
      ],
    });
  }

  if (difficulty === 'medium') {
    const a = randNonZero(-3, 3);
    const c = randInt(1, 3);
    const x1 = randInt(1, 4);
    const yVal = c * x1 + a * c * c;
    return makeProblem(14, difficulty, {
      conceptTag: 'Klero tenglamasi umumiy yechimi',
      formulaHint: "y = x y' + \\psi(y') \\implies y = Cx + \\psi(C)",
      question: `$y = x y' ${a >= 0 ? '+' : '-'} ${Math.abs(a)}(y')^2$ Klero tenglamasining $C = ${c}$ chiziqli yechim oilasidagi a'zosi uchun $y(${x1})$ ni toping.`,
      answerPlaceholder: 'Butun son',
      expectedAnswers: [String(yVal)],
      numericValue: yVal,
      canonicalAnswer: `$y(${x1}) = ${yVal}$`,
      steps: [
        `Klero tenglamasining umumiy yechimi $y'$ ni $C$ ga almashtirish bilan olinadi: $y = Cx + (${a})C^2$.`,
        `$C = ${c},\\; x = ${x1}$ uchun $y(${x1}) = ${c}\\cdot${x1} + (${a})\\cdot${c * c} = ${yVal}$.`,
      ],
    });
  }

  // Hard: singular solution y = x p - a p^2 => envelope y = x^2/(4a)
  const a = pick([1, 2, 3]);
  const x1 = 2 * a * pick([1, 2]);
  const ySing = (x1 * x1) / (4 * a);
  return makeProblem(14, difficulty, {
    conceptTag: 'Klero tenglamasi maxsus yechimi (diskriminant egri chiziq)',
    formulaHint: 'F(x, y, p) = 0,\\; \\frac{\\partial F}{\\partial p} = 0',
    question: `$y = x y' - ${a}(y')^2$ Klero tenglamasining maxsus (o‘ram) yechimi $y_{\\text{maxsus}}(x)$ uchun $y_{\\text{maxsus}}(${x1})$ qiymatini toping.`,
    answerPlaceholder: 'Butun son',
    expectedAnswers: [String(ySing)],
    numericValue: ySing,
    canonicalAnswer: `$y_{\\text{maxsus}}(${x1}) = ${ySing}$`,
    steps: [
      `$p = y'$ bo'yicha differensiallaymiz: $x - ${2 * a}p = 0 \\implies p = \\frac{x}{${2 * a}}$.`,
      `Tenglamaga qo'yamiz: $y_{\\text{maxsus}} = x\\cdot\\frac{x}{${2 * a}} - ${a}\\left(\\frac{x}{${2 * a}}\\right)^2 = \\frac{x^2}{${4 * a}}$.`,
      `$x = ${x1}$ uchun $y = \\frac{${x1 * x1}}{${4 * a}} = ${ySing}$.`,
    ],
  });
}

function genTopic15(difficulty) {
  const l1 = randInt(-3, 4);
  let l2 = randInt(-3, 4);
  while (l2 === l1) l2 = randInt(-3, 4);
  const P = [[1, 1], [1, 2]];
  const Pinv = [[2, -1], [-1, 1]];
  const A = multiplyMatrices(multiplyMatrices(P, [[l1, 0], [0, l2]]), Pinv);
  const tr = A[0][0] + A[1][1];
  const dt = det2(A);

  if (difficulty === 'easy') {
    return makeProblem(15, difficulty, {
      conceptTag: 'ODT sistemasi matritsasi izi',
      formulaHint: '\\lambda_1 + \\lambda_2 = \\operatorname{tr}(A)',
      question: `$\\dot{\\vec{x}} = A\\vec{x}$ normal sistemaning matritsasi $A = ${matrixToLatex(A)}$ bo‘lsa, xos qiymatlar yig‘indisi $\\lambda_1 + \\lambda_2$ ni toping.`,
      answerPlaceholder: 'Butun son',
      expectedAnswers: [String(tr)],
      numericValue: tr,
      canonicalAnswer: `$\\lambda_1 + \\lambda_2 = ${tr}$`,
      steps: [
        `Xos qiymatlar yig'indisi matritsa iziga teng: $\\operatorname{tr}(A) = ${A[0][0]} + (${A[1][1]}) = ${tr}$.`,
      ],
    });
  }

  if (difficulty === 'medium') {
    const maxL = Math.max(l1, l2);
    return makeProblem(15, difficulty, {
      conceptTag: 'Xos qiymatlar orqali ODT sistemasi yechimi',
      formulaHint: '\\det(A - \\lambda E) = 0',
      question: `$\\begin{cases} x' = ${A[0][0]}x ${A[0][1] >= 0 ? '+' : '-'} ${Math.abs(A[0][1])}y \\\\ y' = ${A[1][0]}x ${A[1][1] >= 0 ? '+' : '-'} ${Math.abs(A[1][1])}y \\end{cases}$ sistemaning katta xarakteristik ildizi $\\lambda_{\\max}$ ni toping.`,
      answerPlaceholder: 'Butun son',
      expectedAnswers: [String(maxL)],
      numericValue: maxL,
      canonicalAnswer: `$\\lambda_{\\max} = ${maxL}$`,
      steps: [
        `Sistema matritsasi: $A = ${matrixToLatex(A)}$.`,
        `Xarakteristik tenglama: $\\lambda^2 - (${tr})\\lambda + (${dt}) = 0 \\implies \\lambda_1 = ${l1},\\; \\lambda_2 = ${l2}$.`,
        `Eng katta ildiz: $${maxL}$.`,
      ],
    });
  }

  return makeProblem(15, difficulty, {
    conceptTag: 'Muvozanat nuqtasi determinanti (faza portreti)',
    formulaHint: '\\det(A) = \\lambda_1 \\cdot \\lambda_2',
    question: `$\\dot{\\vec{x}} = ${matrixToLatex(A)}\\vec{x}$ sistemada muvozanat nuqtasi turini aniqlash uchun $\\det(A) = \\lambda_1\\lambda_2$ qiymatini hisoblang.`,
    answerPlaceholder: 'Butun son',
    expectedAnswers: [String(dt)],
    numericValue: dt,
    canonicalAnswer: `$\\det(A) = ${dt}$ (${dt < 0 ? 'egar nuqta' : 'tugun'})`,
    steps: [
      `$\\det(A) = (${A[0][0]})(${A[1][1]}) - (${A[0][1]})(${A[1][0]}) = ${dt}$.`,
      dt < 0 ? `Determinant manfiy ($\\lambda_1\\lambda_2 < 0$) — muvozanat nuqtasi Egar (Saddle).` : `Determinant musbat — tugun turi iz va diskriminant ishorasiga ko'ra aniqlanadi.`,
    ],
  });
}

function genTopic17(difficulty) {
  const r1 = pick([-2, -1, 1, 2, 3]);
  const r2 = pick([-3, -1, 0, 2, 4].filter((v) => v !== r1));
  const r3 = pick([-2, 1, 3, 5].filter((v) => v !== r1 && v !== r2));

  // (k - r1)(k - r2)(k - r3) = k^3 + b*k^2 + c*k + d
  const b = -(r1 + r2 + r3);
  const c = r1 * r2 + r1 * r3 + r2 * r3;
  const d = -(r1 * r2 * r3);

  const fmtTerm = (coef, sym) => {
    if (coef === 0) return '';
    const sign = coef > 0 ? ' + ' : ' - ';
    const mag = Math.abs(coef) === 1 && sym ? '' : String(Math.abs(coef));
    return `${sign}${mag}${sym}`;
  };
  const odeTex = `y'''${fmtTerm(b, "y''")}${fmtTerm(c, "y'")}${fmtTerm(d, 'y')} = 0`;

  if (difficulty === 'easy') {
    const order = pick([3, 4, 5, 6]);
    return makeProblem(17, difficulty, {
      conceptTag: "Yuqori tartibli DTda o'zgarmaslar soni",
      formulaHint: "n-tartibli DT umumiy yechimida n ta C_i bo'ladi",
      question: `$${order}$-tartibli chiziqli bir jinsli differensial tenglamaning umumiy yechimida nechta ixtiyoriy o'zgarmas $C_i$ qatnashadi?`,
      answerPlaceholder: 'Natural son',
      expectedAnswers: [String(order)],
      numericValue: order,
      canonicalAnswer: `$${order}$ ta`,
      steps: [
        `Tenglamaning tartibi $n = ${order}$.`,
        `Fundamental yechimlar sistemasi $${order}$ ta chiziqli erkli yechimdan iborat bo'lgani uchun umumiy yechimda $${order}$ ta o'zgarmas $C_1, \\dots, C_${order}$ qatnashadi.`,
      ],
    });
  }

  if (difficulty === 'medium') {
    const maxR = Math.max(r1, r2, r3);
    return makeProblem(17, difficulty, {
      conceptTag: 'Kub xarakteristik tenglama ildizi',
      formulaHint: 'k^3 + b k^2 + c k + d = 0',
      question: `$${odeTex}$ tenglama xarakteristik tenglamasining ildizlari $${r1}, ${r2}, ${r3}$ dan eng kattasini toping.`,
      answerPlaceholder: 'Butun son',
      expectedAnswers: [String(maxR)],
      numericValue: maxR,
      canonicalAnswer: `$k_{\\max} = ${maxR}$`,
      steps: [
        `Xarakteristik tenglama: $(k - (${r1}))(k - (${r2}))(k - (${r3})) = 0$.`,
        `Ildizlar: $k_1=${r1},\\; k_2=${r2},\\; k_3=${r3}$. Eng kattasi: $${maxR}$.`,
      ],
    });
  }

  // hard: 3 karrali ildiz yoki barcha ildizlar yig'indisi (-b)
  const sumRoots = r1 + r2 + r3;
  return makeProblem(17, difficulty, {
    conceptTag: 'Vieta formulasi va kub xarakteristik ildizlar yig‘indisi',
    formulaHint: 'k_1 + k_2 + k_3 = -a_2 / a_3',
    question: `$${odeTex}$ tenglama xarakteristik tenglamasining barcha ildizlari yig'indisi $k_1 + k_2 + k_3$ ni hisoblang.`,
    answerPlaceholder: 'Butun son',
    expectedAnswers: [String(sumRoots)],
    numericValue: sumRoots,
    canonicalAnswer: `$k_1 + k_2 + k_3 = ${sumRoots}$`,
    steps: [
      `Xarakteristik tenglama: $k^3 ${fmtTerm(b, 'k^2')}${fmtTerm(c, 'k')}${fmtTerm(d, '')} = 0$.`,
      `Vieta teoremasiga ko'ra $k_1 + k_2 + k_3 = -(${b}) = ${sumRoots}$.`,
    ],
  });
}

const GENERATORS = {
  1: genTopic1,
  2: genTopic2,
  3: genTopic3,
  4: genTopic4,
  5: genTopic5,
  6: genTopic6,
  7: genTopic7,
  8: genTopic8,
  9: genTopic9,
  10: genTopic10,
  11: genTopic11,
  12: genTopic12,
  13: genTopic13,
  14: genTopic14,
  15: genTopic15,
  16: genTopic16,
  17: genTopic17,
};

export function generateProblem(topicId, difficulty = 'medium') {
  const fn = GENERATORS[Number(topicId)] || genTopic1;
  const safeDiff = DIFFICULTY_META[difficulty] ? difficulty : 'medium';
  return fn(safeDiff);
}

function parseUserNumber(raw) {
  const cleaned = String(raw || '')
    .trim()
    .replace(/−/g, '-')
    .replace(/,/g, '.')
    .replace(/\s+/g, '');
  if (!cleaned) return null;

  const fracMatch = cleaned.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
  if (fracMatch) {
    const num = Number(fracMatch[1]);
    const den = Number(fracMatch[2]);
    if (Number.isFinite(num) && Number.isFinite(den) && den !== 0) {
      return num / den;
    }
  }

  const val = Number(cleaned);
  return Number.isFinite(val) ? val : null;
}

export function checkGeneratedAnswer(problem, userInput) {
  if (!problem || !userInput || !userInput.trim()) {
    return { valid: false, correct: false };
  }

  const normalized = userInput
    .trim()
    .toLowerCase()
    .replace(/−/g, '-')
    .replace(/,/g, '.')
    .replace(/\s+/g, '');

  const expectedNormalized = (problem.expectedAnswers || []).map((a) =>
    String(a).trim().toLowerCase().replace(/\s+/g, ''),
  );

  if (expectedNormalized.includes(normalized)) {
    return { valid: true, correct: true };
  }

  if (typeof problem.numericValue === 'number' && Number.isFinite(problem.numericValue)) {
    const parsed = parseUserNumber(userInput);
    if (parsed !== null) {
      const correct = Math.abs(parsed - problem.numericValue) <= 0.015;
      return { valid: true, correct };
    }
  }

  return { valid: true, correct: false };
}
