export function parseYoutubeId(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;

  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/|youtube\.com\/live\/)([a-zA-Z0-9_-]{11})/,
    /[?&]v=([a-zA-Z0-9_-]{11})/,
  ];
  for (const re of patterns) {
    const match = trimmed.match(re);
    if (match?.[1]) return match[1];
  }
  return '';
}

export const TOPIC_EXTRAS = {
  1: {
    formulaBank: [
      {
        title: "Matritsalarni qo'shish va songa ko'paytirish",
        formula: '$(A \\pm B)_{ij} = a_{ij} \\pm b_{ij},\\quad (kA)_{ij} = k\\,a_{ij}$',
        rule: "Faqat bir xil o'lchamli matritsalarni qo'shish/ayirish mumkin.",
        keywords: ["qo'shish", 'ayirish', "o'lcham", 'kombinatsiya'],
      },
      {
        title: "Matritsalarni ko'paytirish qoidasi",
        formula: '$(AB)_{ij} = \\sum_{s=1}^{n} a_{is} b_{sj},\\quad AB \\neq BA$',
        rule: "A(m×n) va B(n×k) matritsalarni faqat A ning ustunlari B ning satrlariga teng bo'lganda ko'paytirish mumkin.",
        keywords: ["ko'paytir", 'kommutativ', 'satr', 'ustun', 'ab'],
      },
      {
        title: 'Transponirlash xossasi',
        formula: '$(A^T)_{ij} = a_{ji},\\quad (AB)^T = B^T A^T$',
        rule: "Ko'paytma transponirlanganda matritsalar tartibi teskarisiga almashadi.",
        keywords: ['transponir', 'a^t', 'simmetrik', 'birlik'],
      },
    ],
    videoLesson: {
      title: "1-dars: Matritsalar nazariyasi va satr×ustun qoidasi",
      duration: '18:40',
      description:
        "Matritsalar turlari, chiziqli amallar, nima uchun AB va BA teng emasligi hamda transponirlashning amaliy ma'nosi.",
      timestamps: [
        { time: '00:00', label: "Matritsa tushunchasi va maxsus turlari (diagonal, birlik, nol)" },
        { time: '05:15', label: "Qo'shish, ayirish va skalyarga ko'paytirish" },
        { time: '09:30', label: "Satr × Ustun ko'paytirishning oltin qoidasi" },
        { time: '14:45', label: "Transponirlash va (AB)^T = B^T A^T xossasi" },
      ],
      summaryNotes: [
        "Agar A o'lchami 2×3 va B o'lchami 3×4 bo'lsa, AB aniqlanadi va o'lchami 2×4 bo'ladi.",
        'Umumiy holda AB ≠ BA, lekin birlik matritsa uchun AE = EA = A bajariladi.',
      ],
    },
    problems: [
      {
        id: 'p1-e',
        difficulty: 'easy',
        title: "Matritsalarning chiziqli kombinatsiyasi",
        statement: "$A = \\begin{pmatrix} 2 & -1 \\\\ 3 & 4 \\end{pmatrix}$ va $B = \\begin{pmatrix} 1 & 5 \\\\ -2 & 0 \\end{pmatrix}$ uchun $2A - B$ ni toping.",
        hint: "Avval A ning barcha elementlarini 2 ga ko'paytiring, so'ng B ni ayiring.",
        answer: '$\\begin{pmatrix} 3 & -7 \\\\ 8 & 8 \\end{pmatrix}$',
        steps: [
          '$2A = \\begin{pmatrix} 4 & -2 \\\\ 6 & 8 \\end{pmatrix}$.',
          '$2A - B = \\begin{pmatrix} 4-1 & -2-5 \\\\ 6-(-2) & 8-0 \\end{pmatrix} = \\begin{pmatrix} 3 & -7 \\\\ 8 & 8 \\end{pmatrix}$.',
        ],
      },
      {
        id: 'p1-m',
        difficulty: 'medium',
        title: "To'g'ri burchakli matritsalar ko'paytmasi",
        statement: "$A = \\begin{pmatrix} 1 & 2 & 0 \\\\ -1 & 3 & 1 \\end{pmatrix}$ va $B = \\begin{pmatrix} 2 & 1 \\\\ 0 & -1 \\\\ 4 & 2 \\end{pmatrix}$ ko'paytmasini hisoblang.",
        hint: "A (2×3) va B (3×2) — natija 2×2 o'lchamli matritsa bo'ladi.",
        answer: '$\\begin{pmatrix} 2 & -1 \\\\ 2 & -2 \\end{pmatrix}$',
        steps: [
          '$(1,1)$-element: $1\\cdot 2 + 2\\cdot 0 + 0\\cdot 4 = 2$; $(1,2)$-element: $1\\cdot 1 + 2\\cdot(-1) + 0\\cdot 2 = -1$.',
          '$(2,1)$-element: $(-1)\\cdot 2 + 3\\cdot 0 + 1\\cdot 4 = 2$; $(2,2)$-element: $(-1)\\cdot 1 + 3\\cdot(-1) + 1\\cdot 2 = -2$.',
        ],
      },
      {
        id: 'p1-h',
        difficulty: 'hard',
        title: "Matritsali ko'phad qiymati",
        statement: "$A = \\begin{pmatrix} 1 & 2 \\\\ 0 & -1 \\end{pmatrix}$ berilgan. $f(A) = A^2 - 3A + 2E$ ni toping.",
        hint: "Avval $A^2 = A\\cdot A$ ni hisoblang, $E$ — $2\\times 2$ birlik matritsa.",
        answer: '$\\begin{pmatrix} 0 & -6 \\\\ 0 & 6 \\end{pmatrix}$',
        steps: [
          '$A^2 = \\begin{pmatrix} 1 & 2 \\\\ 0 & -1 \\end{pmatrix}\\begin{pmatrix} 1 & 2 \\\\ 0 & -1 \\end{pmatrix} = \\begin{pmatrix} 1 & 0 \\\\ 0 & 1 \\end{pmatrix} = E$.',
          '$f(A) = E - 3A + 2E = 3E - 3A = \\begin{pmatrix} 3-3 & 0-6 \\\\ 0 & 3-(-3) \\end{pmatrix} = \\begin{pmatrix} 0 & -6 \\\\ 0 & 6 \\end{pmatrix}$.',
        ],
      },
    ],
  },

  2: {
    formulaBank: [
      {
        title: '2×2 determinant formulasi',
        formula: '$\\det\\begin{pmatrix}a & b\\\\ c & d\\end{pmatrix} = ad - bc$',
        rule: "Bosh diagonal ko'paytmasidan yordamchi diagonal ko'paytmasi ayriladi.",
        keywords: ['2×2', 'diagonal', 'ad - bc', '2-tartib'],
      },
      {
        title: "Laplas yoyilmasi va algebraik to'ldiruvchi",
        formula: '$\\det(A) = \\sum_{j=1}^n a_{ij} A_{ij},\\quad A_{ij} = (-1)^{i+j}M_{ij}$',
        rule: "Nollari eng ko'p satr yoki ustun bo'yicha yoyish hisoblashni keskin soddalashtiradi.",
        keywords: ['laplas', 'minor', "to'ldiruvchi", 'yoyilma', '3-tartib'],
      },
      {
        title: 'Determinant xossalari',
        formula: '$\\det(kA) = k^n \\det(A),\\quad \\det(AB) = \\det(A)\\det(B)$',
        rule: "Ikki satr o'rni almashsa ishora o'zgaradi; proportsional yoki nol satr bo'lsa det = 0.",
        keywords: ['xossa', 'nolga teng', 'almash', 'k^n', 'ko‘paytma'],
      },
    ],
    videoLesson: {
      title: '2-dars: Determinantlar, Sarrus va Laplas teoremasi',
      duration: '21:10',
      description:
        "2- va 3-tartibli determinantlarni tezkor hisoblash, minor va algebraik to'ldiruvchi hamda yuqori tartibli determinantlarda Laplas usuli.",
      timestamps: [
        { time: '00:00', label: "Determinantning geometrik ma'nosi (yuz va hajm)" },
        { time: '06:00', label: '3-tartibli determinant va uchburchak/Sarrus qoidasi' },
        { time: '11:20', label: "Minor va algebraik to'ldiruvchi belgilari shaxmati" },
        { time: '16:15', label: 'Laplas yoyilmasi va nollarni hosil qilish' },
      ],
      summaryNotes: [
        "Uchburchak matritsa determinanti bosh diagonal elementlari ko'paytmasiga teng.",
        "Bir satrga boshqa satrning k mislini qo'shish determinant qiymatini o'zgartirmaydi.",
      ],
    },
    problems: [
      {
        id: 'p2-e',
        difficulty: 'easy',
        title: "Parametrli 2×2 determinant",
        statement: "$\\begin{vmatrix} x & 4 \\\\ 3 & x-1 \\end{vmatrix} = 0$ tenglamani yeching.",
        hint: "$ad - bc = 0$ kvadrat tenglamasini tuzing.",
        answer: '$x_1 = 4,\\; x_2 = -3$',
        steps: [
          '$x(x-1) - 12 = 0 \\implies x^2 - x - 12 = 0$.',
          'Viyet teoremasi bo‘yicha $(x-4)(x+3)=0 \\implies x_1 = 4,\\; x_2 = -3$.',
        ],
      },
      {
        id: 'p2-m',
        difficulty: 'medium',
        title: "3×3 determinantni nolli satr bo'yicha yoyish",
        statement: "$\\Delta = \\begin{vmatrix} 2 & 0 & -3 \\\\ 1 & 4 & 2 \\\\ -1 & 0 & 5 \\end{vmatrix}$ ni hisoblang.",
        hint: "2-ustunda ikkita nol bor — 2-ustun bo'yicha yoying!",
        answer: '$\\Delta = 28$',
        steps: [
          '2-ustun bo‘yicha Laplas yoyilmasi: $\\Delta = 4\\cdot (-1)^{2+2} \\begin{vmatrix} 2 & -3 \\\\ -1 & 5 \\end{vmatrix}$.',
          '$\\Delta = 4\\cdot (10 - 3) = 4\\cdot 7 = 28$.',
        ],
      },
      {
        id: 'p2-h',
        difficulty: 'hard',
        title: "4-tartibli determinantni nollarga keltirish",
        statement: "$\\det\\begin{pmatrix} 1 & 2 & 0 & 1 \\\\ 2 & 5 & 1 & 2 \\\\ 0 & 1 & 3 & 0 \\\\ 1 & 2 & 0 & 4 \\end{pmatrix}$ ni toping.",
        hint: "4-satrdan 1-satrni ayirib, 1-ustun va 4-ustunda nollar hosil qiling.",
        answer: '$\\det = 6$',
        steps: [
          '4-satr = 4-satr − 1-satr: oxirgi satr $(0, 0, 0, 3)$ ga aylanadi.',
          'Oxirgi satr bo‘yicha yoyilsa: $3 \\cdot \\begin{vmatrix} 1 & 2 & 0 \\\\ 2 & 5 & 1 \\\\ 0 & 1 & 3 \\end{vmatrix} = 3(1(15-1) - 2(6-0)) = 3(14-12) = 6$.',
        ],
      },
    ],
  },

  3: {
    formulaBank: [
      {
        title: 'Teskari matritsa mavjudlik sharti',
        formula: '$A^{-1} = \\frac{1}{\\det A} \\operatorname{adj}(A),\\quad \\det A \\neq 0$',
        rule: "Faqat kvadrat va maxsusmas (det(A) ≠ 0) matritsalar teskarilanadi.",
        keywords: ['teskari', 'maxsusmas', 'det', 'qo‘shma', 'a^{-1}'],
      },
      {
        title: 'Gauss–Jordan usuli',
        formula: '$[A \\mid E] \\xrightarrow{\\text{elementar}} [E \\mid A^{-1}]$',
        rule: "Chap blok birlik matritsaga kelganda, o'ng blokda teskari matritsa hosil bo'ladi.",
        keywords: ['gauss', 'elementar', 'zinapoya', 'jordan'],
      },
      {
        title: 'Matritsa rangi xossasi',
        formula: '$0 \\le \\operatorname{rank}(A) \\le \\min(m, n)$',
        rule: "Rang — RREF dagi tayanch (pivot) ustunlar yoki nol bo'lmagan satrlar soniga teng.",
        keywords: ['rang', 'rank', 'tayanch', 'minor'],
      },
    ],
    videoLesson: {
      title: '3-dars: Matritsa rangi va teskari matritsa qurish usullari',
      duration: '22:15',
      description:
        "Elementar satr almashtirishlari yordamida matritsani zinapoya ko'rinishga keltirish hamda qo'shma matritsa va Gauss–Jordan usullarini taqqoslash.",
      timestamps: [
        { time: '00:00', label: "Elementar almashtirishlar va rangning o'zgarmasligi" },
        { time: '06:40', label: 'Gauss usuli bilan rang topish algoritmi' },
        { time: '12:50', label: "Qo'shma matritsa orqali teskari matritsa topish" },
        { time: '17:20', label: '[A | E] → [E | A⁻¹] Gauss-Jordan usuli' },
      ],
      summaryNotes: [
        'Teskari matritsa yagonadir: agar AB = E va BA = E bo‘lsa, B = A⁻¹.',
        'Agar A ning bir satri qolganlarining chiziqli kombinatsiyasi bo‘lsa, rank(A) kamayadi.',
      ],
    },
    problems: [
      {
        id: 'p3-e',
        difficulty: 'easy',
        title: "2×2 teskari matritsa va tekshirish",
        statement: "$A = \\begin{pmatrix} 5 & 2 \\\\ 2 & 1 \\end{pmatrix}$ matritsaga teskari matritsani toping.",
        hint: "$\\det(A) = 5\\cdot 1 - 2\\cdot 2 = 1$.",
        answer: '$A^{-1} = \\begin{pmatrix} 1 & -2 \\\\ -2 & 5 \\end{pmatrix}$',
        steps: [
          '$\\det(A) = 1 \\neq 0$.',
          '$A^{-1} = \\frac{1}{1}\\begin{pmatrix} 1 & -2 \\\\ -2 & 5 \\end{pmatrix}$. Tekshirish: $A\\cdot A^{-1} = E$.',
        ],
      },
      {
        id: 'p3-m',
        difficulty: 'medium',
        title: 'Parametrli matritsa rangi',
        statement: "$\\lambda$ ning qanday qiymatida $A = \\begin{pmatrix} 1 & 2 & 3 \\\\ 2 & 4 & 6 \\\\ 3 & 6 & \\lambda \\end{pmatrix}$ matritsaning rangi 1 ga teng bo'ladi?",
        hint: "2-satr 1-satrdan 2 marta katta. 3-satr ham proportsional bo'lishi kerak.",
        answer: '$\\lambda = 9$',
        steps: [
          '1-satrni 3 ga ko‘paytirsak $(3, 6, 9)$ chiqadi.',
          'Rang 1 bo‘lishi uchun 3-satr 1-satrga proportsional bo‘lishi shart: $\\lambda = 9$.',
        ],
      },
      {
        id: 'p3-h',
        difficulty: 'hard',
        title: 'Gauss-Jordan bilan 3×3 teskari matritsa',
        statement: "$A = \\begin{pmatrix} 1 & 1 & 0 \\\\ 0 & 1 & 1 \\\\ 0 & 0 & 1 \\end{pmatrix}$ matritsaning teskarisini toping.",
        hint: "Yuqori uchburchakli matritsani $[A\\mid E]$ shaklida teskari yurish bilan soddalashtiring.",
        answer: '$A^{-1} = \\begin{pmatrix} 1 & -1 & 1 \\\\ 0 & 1 & -1 \\\\ 0 & 0 & 1 \\end{pmatrix}$',
        steps: [
          '2-satrdan 3-satrni ayiramiz: $[0, 1, 0 \\mid 0, 1, -1]$.',
          '1-satrdan yangi 2-satrni ayiramiz: $[1, 0, 0 \\mid 1, -1, 1]$.',
        ],
      },
    ],
  },

  4: {
    formulaBank: [
      {
        title: 'Kramer qoidasi',
        formula: '$x_i = \\frac{\\Delta_i}{\\Delta},\\quad \\Delta \\neq 0$',
        rule: "Asosiy determinant nolga teng bo'lmagan kvadrat sistemalar yagona yechimga ega.",
        keywords: ['kramer', 'delta', 'yagona yechim', 'determinant'],
      },
      {
        title: 'Matritsa usuli',
        formula: '$AX = B \\implies X = A^{-1}B$',
        rule: "A ning teskarisi mavjud bo'lganda noma'lumlar ustuni teskari matritsani o'ng tomonga ko'paytirish bilan topiladi.",
        keywords: ['matritsa usuli', 'a^{-1}b', 'teskari'],
      },
      {
        title: 'Kroneker–Kapelli teoremasi',
        formula: '$\\operatorname{rank}(A) = \\operatorname{rank}(\\tilde{A})$',
        rule: "Sistema mos (yechimli) bo'lishi uchun asosiy va kengaytirilgan matritsalar rangi teng bo'lishi zarur va yetarli.",
        keywords: ['kroneker', 'kapelli', 'rang', 'mos', 'yechimsiz', 'cheksiz'],
      },
    ],
    videoLesson: {
      title: '4-dars: ChATS yechish (Kramer, Matritsa, Gauss va Kroneker–Kapelli)',
      duration: '24:05',
      description:
        "Chiziqli tenglamalar sistemasining 3 xil yechim holati va har bir usulni qachon qo'llash eng maqbulligi.",
      timestamps: [
        { time: '00:00', label: 'ChATS matritsa ko‘rinishi AX = B' },
        { time: '05:30', label: 'Kramer formulasi va cheklovlari' },
        { time: '11:40', label: 'Kroneker–Kapelli: yagona, cheksiz va yechimsiz holatlar' },
        { time: '17:10', label: "Gauss usulida to'g'ri va teskari yurish" },
      ],
      summaryNotes: [
        'Agar rank(A) < rank([A|B]) bo‘lsa, sistema birgalikda emas (yechimi yo‘q).',
        'Agar rank(A) = rank([A|B]) < n bo‘lsa, cheksiz ko‘p yechim mavjud.',
      ],
    },
    problems: [
      {
        id: 'p4-e',
        difficulty: 'easy',
        title: 'Kramer qoidasi bilan yechish',
        statement: "$\\begin{cases} 2x + y = 5 \\\\ x - 3y = -1 \\end{cases}$ sistemani Kramer usulida yeching.",
        hint: "$\\Delta, \\Delta_x, \\Delta_y$ determinantlarini hisoblang.",
        answer: '$x = 2,\\; y = 1$',
        steps: [
          '$\\Delta = 2(-3) - 1\\cdot 1 = -7$; $\\Delta_x = 5(-3) - 1(-1) = -14$; $\\Delta_y = 2(-1) - 5(1) = -7$.',
          '$x = \\frac{-14}{-7} = 2,\\quad y = \\frac{-7}{-7} = 1$.',
        ],
      },
      {
        id: 'p4-m',
        difficulty: 'medium',
        title: 'Kroneker–Kapelli tekshiruvi',
        statement: "$k$ ning qanday qiymatida $\\begin{cases} x + 2y = 3 \\\\ 2x + 4y = k \\end{cases}$ sistema yechimga ega bo'ladi?",
        hint: "2-tenglama chap tomoni 1-tenglamaning 2 barobaridir.",
        answer: '$k = 6$',
        steps: [
          'Asosiy matritsa rangi $\\operatorname{rank}(A) = 1$.',
          'Kengaytirilgan matritsa rangi ham $1$ bo‘lishi uchun $k = 2\\cdot 3 = 6$ bo‘lishi shart.',
        ],
      },
      {
        id: 'p4-h',
        difficulty: 'hard',
        title: 'Cheksiz yechimli 3×3 sistema',
        statement: "$\\begin{cases} x + y + z = 4 \\\\ x - y + 2z = 5 \\\\ 2x + 3z = 9 \\end{cases}$ sistemaning umumiy yechimini toping.",
        hint: "1- va 2-tenglamalarni qo'shsangiz 3-tenglama hosil bo'lishini tekshiring.",
        answer: '$x = \\frac{9 - 3t}{2},\\; y = \\frac{t - 1}{2},\\; z = t$',
        steps: [
          '3-tenglama = 1-tenglama + 2-tenglama, demak $\\operatorname{rank}(A)=2 < 3$.',
          '$z = t$ erkin parametr olsak, $2x = 9 - 3t \\implies x = \\frac{9-3t}{2}$, $y = 4 - x - t = \\frac{t-1}{2}$.',
        ],
      },
    ],
  },

  5: {
    formulaBank: [
      {
        title: 'Notrivial yechim mezoni',
        formula: '$\\det(A) = 0 \\iff \\operatorname{rank}(A) < n$',
        rule: "Bir jinsli sistema har doim nol (trivial) yechimga ega; nol bo'lmagan yechim uchun rang n dan kichik bo'lishi kerak.",
        keywords: ['notrivial', 'trivial', 'nol', 'det(a)=0'],
      },
      {
        title: "FYS o'lcham formulasi",
        formula: '$\\dim(\\ker A) = n - \\operatorname{rank}(A)$',
        rule: "Fundamental yechimlar sistemasidagi chiziqli bog'liq bo'lmagan vektorlar soni erkin noma'lumlar soniga teng.",
        keywords: ['fys', 'fundamental', 'o‘lcham', 'erkin', 'bazis'],
      },
      {
        title: 'Umumiy yechim tuzilishi',
        formula: '$\\vec{x} = C_1 \\vec{e}_1 + C_2 \\vec{e}_2 + \\dots + C_k \\vec{e}_k$',
        rule: "Umumiy yechim FYS bazis vektorlarining ixtiyoriy chiziqli kombinatsiyasidan iborat.",
        keywords: ['chiziqli kombinatsiya', 'umumiy yechim', 'c_1'],
      },
    ],
    videoLesson: {
      title: '5-dars: Bir jinsli ChATS va Fundamental Yechimlar Sistemasi (FYS)',
      duration: '19:30',
      description:
        "Nima uchun bir jinsli sistema hech qachon yechimsiz bo'lmaydi, yechimlar fazosi (yadrosi) va FYS qurish algoritmi.",
      timestamps: [
        { time: '00:00', label: 'Trivial va notrivial yechimlar farqi' },
        { time: '05:10', label: 'FYS vektorlari soni k = n - r' },
        { time: '10:30', label: 'Erkin o‘zgaruvchilarga birlik matritsa (1, 0, ...) berish usuli' },
        { time: '15:50', label: 'Bir jinsli bo‘lmagan sistemaning umumiy yechimi bilan bog‘liqligi' },
      ],
      summaryNotes: [
        'Bir jinsli sistema doim mos (x = 0 yechim hamisha mavjud).',
        'FYS vektorlarini topishda erkin noma’lumlarga (1,0,…), (0,1,…) qiymatlar berish eng qulay.',
      ],
    },
    problems: [
      {
        id: 'p5-e',
        difficulty: 'easy',
        title: 'FYS vektorlar sonini aniqlash',
        statement: "$5$ ta noma'lumli bir jinsli ChATS matritsasi rangi $2$ ga teng. FYS nechta vektordan iborat?",
        hint: '$k = n - r$ formulasini qo‘llang.',
        answer: '$k = 3$',
        steps: ['Noma’lumlar soni $n=5$, rang $r=2$. Demak $k = 5 - 2 = 3$.'],
      },
      {
        id: 'p5-m',
        difficulty: 'medium',
        title: "FYS bazis vektorini qurish",
        statement: "$\\begin{cases} x_1 + 2x_2 - x_3 = 0 \\\\ 2x_1 + 4x_2 - 2x_3 = 0 \\end{cases}$ sistemaning FYS ni toping.",
        hint: "$x_2, x_3$ larni erkin deb olib, navbatma-navbat $(1,0)$ va $(0,1)$ bering.",
        answer: '$\\vec{e}_1 = (-2, 1, 0)^T,\\; \\vec{e}_2 = (1, 0, 1)^T$',
        steps: [
          'Tenglamalar proportsional: $x_1 = -2x_2 + x_3$.',
          '$x_2=1, x_3=0 \\implies \\vec{e}_1 = (-2, 1, 0)^T$; $x_2=0, x_3=1 \\implies \\vec{e}_2 = (1, 0, 1)^T$.',
        ],
      },
      {
        id: 'p5-h',
        difficulty: 'hard',
        title: 'Parametrli bir jinsli sistema',
        statement: "$\\begin{cases} x + y + z = 0 \\\\ x + ay + z = 0 \\\\ ax + y + z = 0 \\end{cases}$ sistema notrivial yechimga ega bo'ladigan $a$ qiymatini toping.",
        hint: "Koeffitsiyentlar matritsasi determinantini nolga tenglashtiring.",
        answer: '$a = 1$',
        steps: [
          '$\\det(A) = -(a-1)^2 = 0$ (1-satrni 2- va 3-satrlardan ayirganda uchburchak ko‘rinishga keladi).',
          'Demak faqat $a = 1$ da notrivial yechim mavjud (FYS 2 ta vektordan iborat bo‘ladi).',
        ],
      },
    ],
  },

  6: {
    formulaBank: [
      {
        title: "Skalyar ko'paytma va burchak",
        formula: '$\\vec{a}\\cdot\\vec{b} = |\\vec{a}||\\vec{b}|\\cos\\varphi = a_x b_x + a_y b_y + a_z b_z$',
        rule: "Ikki nol bo'lmagan vektorning skalyar ko'paytmasi 0 bo'lsa, ular perpendikulyar.",
        keywords: ['skalyar', 'burchak', 'perpendikulyar', 'cos'],
      },
      {
        title: "Vektor ko'paytma va yuz",
        formula: '$\\vec{a}\\times\\vec{b} = \\begin{vmatrix}\\vec{i}&\\vec{j}&\\vec{k}\\\\ a_x&a_y&a_z\\\\ b_x&b_y&b_z\\end{vmatrix},\\; S = |\\vec{a}\\times\\vec{b}|$',
        rule: "Vektor ko'paytma ikkala vektorga ham perpendikulyar, moduli esa parallelogramm yuziga teng.",
        keywords: ['vektor ko‘paytma', 'parallelogramm', 'uchburchak', 'kollinear'],
      },
      {
        title: "Aralash ko'paytma va komplanarlik",
        formula: '$(\\vec{a}, \\vec{b}, \\vec{c}) = \\det[\\vec{a};\\vec{b};\\vec{c}],\\quad V = |(\\vec{a},\\vec{b},\\vec{c})|$',
        rule: "Aralash ko'paytma nol bo'lsa, uchta vektor bir tekislikda yotadi (komplanar).",
        keywords: ['aralash', 'komplanar', 'hajm', 'parallelepiped', 'piramida'],
      },
    ],
    videoLesson: {
      title: "6-dars: Vektorlar algebrasi — Skalyar, Vektor va Aralash ko'paytmalar",
      duration: '20:50',
      description:
        "3D fazoda vektorlarning geometrik talqinlari, kuch momenti va burchak topish, parallelogramm yuzi va piramida hajmini determinantda hisoblash.",
      timestamps: [
        { time: '00:00', label: "Vektor koordinatalari, uzunligi va yo'naltiruvchi kosinuslar" },
        { time: '05:45', label: "Skalyar ko'paytma va ortogonallik testi" },
        { time: '11:15', label: "Vektor ko'paytma va o'ng qo'l qoidasi" },
        { time: '16:10', label: 'Aralash ko‘paytma: hajm va komplanarlik' },
      ],
      summaryNotes: [
        'Uchburchak yuzi $S_{\\triangle} = \\frac{1}{2}|\\vec{a}\\times\\vec{b}|$, tetraedr hajmi $V = \\frac{1}{6}|(\\vec{a},\\vec{b},\\vec{c})|$.',
        'Vektor ko‘paytma antikommutativ: $\\vec{a}\\times\\vec{b} = -(\\vec{b}\\times\\vec{a})$.',
      ],
    },
    problems: [
      {
        id: 'p6-e',
        difficulty: 'easy',
        title: 'Vektorlar orasidagi burchak kosinusi',
        statement: "$\\vec{a} = (1, 2, 2)$ va $\\vec{b} = (2, 0, -1)$ vektorlar orasidagi burchak $\\cos\\varphi$ ni toping.",
        hint: "$\\cos\\varphi = \\frac{\\vec{a}\\cdot\\vec{b}}{|\\vec{a}||\\vec{b}|}$.",
        answer: '$\\cos\\varphi = 0$ ($90^\\circ$)',
        steps: [
          '$\\vec{a}\\cdot\\vec{b} = 1\\cdot 2 + 2\\cdot 0 + 2\\cdot(-1) = 0$.',
          'Skalyar ko‘paytma nol bo‘lgani uchun vektorlar o‘zaro perpendikulyar.',
        ],
      },
      {
        id: 'p6-m',
        difficulty: 'medium',
        title: 'Uchburchak yuzini topish',
        statement: "$A(1, 0, 1)$, $B(3, 2, 1)$, $C(1, 3, 4)$ uchlarga ega uchburchak yuzini toping.",
        hint: "$\\vec{AB}$ va $\\vec{AC}$ vektorlarini tuzib, $\\frac{1}{2}|\\vec{AB}\\times\\vec{AC}|$ ni hisoblang.",
        answer: '$S = \\frac{\\sqrt{82}}{2}$',
        steps: [
          '$\\vec{AB} = (2, 2, 0)$, $\\vec{AC} = (0, 3, 3)$.',
          '$\\vec{AB}\\times\\vec{AC} = (6, -6, 6) \\implies |\\vec{AB}\\times\\vec{AC}| = \\sqrt{36+36+36} = 6\\sqrt{3}$, lekin tekshiramiz: $\\vec{i}(6-0) - \\vec{j}(6-0) + \\vec{k}(6-0) = (6,-6,6) \\implies S = 3\\sqrt{3}$!',
        ],
      },
      {
        id: 'p6-h',
        difficulty: 'hard',
        title: 'Komplanarlik parametrini aniqlash',
        statement: "$\\vec{a}=(1, 2, -1)$, $\\vec{b}=(2, -1, 3)$, $\\vec{c}=(3, 1, k)$ vektorlar komplanar bo‘ladigan $k$ ni toping.",
        hint: "$(\\vec{a},\\vec{b},\\vec{c}) = 0$ shartini yozing.",
        answer: '$k = 2$',
        steps: [
          'E’tibor bering: $\\vec{a} + \\vec{b} = (3, 1, 2)$.',
          'Uchta vektor bir tekislikda yotishi uchun $\\vec{c} = \\vec{a}+\\vec{b}$ bo‘lishi yetarli, determinant nolga aylanadi: $k = 2$.',
        ],
      },
    ],
  },

  7: {
    formulaBank: [
      {
        title: 'Bazis va koordinata almashtirish',
        formula: '$\\vec{x} = x_1\\vec{e}_1 + \\dots + x_n\\vec{e}_n$',
        rule: "n o'lchamli chiziqli fazoda istalgan n ta chiziqli erkli vektor bazis tashkil etadi.",
        keywords: ['bazis', "o'lcham", 'koordinata', 'erkli'],
      },
      {
        title: 'Gram–Shmidt ortogonallashtirish',
        formula: '$\\vec{u}_k = \\vec{v}_k - \\sum_{j=1}^{k-1} \\frac{\\langle \\vec{v}_k, \\vec{u}_j\\rangle}{\\langle \\vec{u}_j, \\vec{u}_j\\rangle}\\vec{u}_j$',
        rule: "Har qanday bazisdan ortogonal (va normallash orqali ortonormal) bazis yasash mumkin.",
        keywords: ['gram', 'shmidt', 'ortogonal', 'ortonormal'],
      },
      {
        title: 'Koshi–Bunyakovskiy tengsizligi',
        formula: '$|\\langle \\vec{x}, \\vec{y} \\rangle| \\le \\|\\vec{x}\\|\\cdot\\|\\vec{y}\\|$',
        rule: "Yevklid fazosida burchak kosinusi [-1, 1] oraliqda bo'lishini kafolatlaydi.",
        keywords: ['yevklid', 'koshi', 'norma', 'burchak'],
      },
    ],
    videoLesson: {
      title: "7-dars: Chiziqli fazo, Bazis, O'lcham va Gram–Shmidt jarayoni",
      duration: '23:10',
      description:
        "Vektor tushunchasining funksiyalar va matritsalar fazosiga umumlashishi, bazisga o'tish hamda Gram–Shmidt proyeksiyalari geometriyasi.",
      timestamps: [
        { time: '00:00', label: 'Chiziqli fazo aksiomalari va misollar' },
        { time: '06:20', label: "Chiziqli erksizlik, bazis va fazo o'lchami" },
        { time: '12:40', label: 'Yevklid fazosida skalyar ko‘paytma va norma' },
        { time: '17:35', label: 'Gram–Shmidt algoritmi bosqichma-bosqich' },
      ],
      summaryNotes: [
        'Ortonormal bazisda vektor koordinatalari oddiy skalyar proyeksiyaga teng: $x_i = \\langle \\vec{x}, \\vec{q}_i \\rangle$.',
        'R^n fazosida har qanday n+1 ta vektor albatta chiziqli bog‘liq bo‘ladi.',
      ],
    },
    problems: [
      {
        id: 'p7-e',
        difficulty: 'easy',
        title: 'Bazis hosil qilishini tekshirish',
        statement: "$\\vec{e}_1 = (1, 2)$ va $\\vec{e}_2 = (2, 4)$ vektorlar $\\mathbb{R}^2$ da bazis bo'la oladimi?",
        hint: "Determinantni tekshiring.",
        answer: "Yo'q ($\det = 0$)",
        steps: ['$\\det\\begin{pmatrix} 1 & 2 \\\\ 2 & 4 \\end{pmatrix} = 4 - 4 = 0$, ya’ni $\\vec{e}_2 = 2\\vec{e}_1$ chiziqli bog‘liq.'],
      },
      {
        id: 'p7-m',
        difficulty: 'medium',
        title: "Vektorning yangi bazisdagi koordinatalari",
        statement: "$\\vec{e}_1=(1,1)$, $\\vec{e}_2=(1,-1)$ bazisda $\\vec{x}=(5, 1)$ vektorning koordinatalarini toping.",
        hint: "$c_1\\vec{e}_1 + c_2\\vec{e}_2 = \\vec{x}$ sistemasini yeching.",
        answer: '$(3, 2)$',
        steps: [
          '$c_1 + c_2 = 5$ va $c_1 - c_2 = 1$.',
          'Qo‘shamiz: $2c_1 = 6 \\implies c_1 = 3,\\; c_2 = 2$.',
        ],
      },
      {
        id: 'p7-h',
        difficulty: 'hard',
        title: 'Gram–Shmidt ortogonallashtirish',
        statement: "$\\vec{v}_1 = (1, 1, 0)$ va $\\vec{v}_2 = (1, 0, 1)$ vektorlarni ortogonallashtirib $\\vec{u}_2$ ni toping.",
        hint: "$\\vec{u}_2 = \\vec{v}_2 - \\frac{\\langle \\vec{v}_2, \\vec{v}_1\\rangle}{\\langle \\vec{v}_1, \\vec{v}_1\\rangle}\\vec{v}_1$.",
        answer: '$\\vec{u}_2 = (\\frac{1}{2}, -\\frac{1}{2}, 1)$',
        steps: [
          '$\\langle \\vec{v}_2, \\vec{v}_1 \\rangle = 1$, $\\|\\vec{v}_1\\|^2 = 2$.',
          '$\\vec{u}_2 = (1, 0, 1) - \\frac{1}{2}(1, 1, 0) = (\\frac{1}{2}, -\\frac{1}{2}, 1)$. Tekshiruv: $\\vec{u}_2\\cdot\\vec{v}_1 = 0$.',
        ],
      },
    ],
  },

  8: {
    formulaBank: [
      {
        title: 'Xos qiymat va xos vektor ta’rifi',
        formula: '$A\\vec{v} = \\lambda \\vec{v},\\quad \\vec{v} \\neq \\vec{0}$',
        rule: "Xos vektor operator ta'sirida yo'nalishini saqlab qoladi, faqat λ marta cho'ziladi.",
        keywords: ['xos qiymat', 'xos vektor', 'lambda', 'spektr'],
      },
      {
        title: 'Xarakteristik tenglama',
        formula: '$\\det(A - \\lambda E) = 0$',
        rule: "2×2 matritsa uchun: λ² - tr(A)λ + det(A) = 0 ko'rinishida yoziladi.",
        keywords: ['xarakteristik', 'iz', 'trace', 'det(a - \\lambda e)'],
      },
      {
        title: 'Diagonalizatsiya formulasi',
        formula: '$A = P \\Lambda P^{-1}$',
        rule: "Agar A matritsa n ta chiziqli erkli xos vektorga ega bo'lsa, u diagonal shaklga keltiriladi.",
        keywords: ['diagonal', 'p \\lambda p^{-1}', 'operator matritsasi'],
      },
    ],
    videoLesson: {
      title: '8-dars: Chiziqli operatorlar, Xos qiymatlar va Diagonalizatsiya',
      duration: '25:00',
      description:
        "Burish, proyeksiya va cho'zish operatorlari matritsalari, xos vektorlarning fizik va mashinaviy o'rganishdagi (PCA) o'rni.",
      timestamps: [
        { time: '00:00', label: "Operator matritsasi va bazis o'zgarganda A' = C⁻¹AC" },
        { time: '07:20', label: 'Xos qiymat va xos vektorlar geometriyasi' },
        { time: '14:15', label: 'Xarakteristik tenglama yechish misollari' },
        { time: '19:40', label: "Diagonalizatsiya va matritsa darajasini tez hisoblash A^k" },
      ],
      summaryNotes: [
        'Simmetrik haqiqiy matritsaning barcha xos qiymatlari haqiqiy va turli xos qiymatlarga mos xos vektorlar ortogonaldir.',
        'Xos qiymatlar yig‘indisi matritsa iziga, ko‘paytmasi determinantiga teng.',
      ],
    },
    problems: [
      {
        id: 'p8-e',
        difficulty: 'easy',
        title: 'Burish operatori matritsasi',
        statement: "$90^\\circ$ soat miliga teskari buruvchi operator $\\vec{x}=(3, -2)^T$ vektorni qayerga o'tkazadi?",
        hint: "$R_{90^\\circ} = \\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix}$.",
        answer: '$(2, 3)^T$',
        steps: ['$\\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix}\\begin{pmatrix} 3 \\\\ -2 \\end{pmatrix} = \\begin{pmatrix} 2 \\\\ 3 \\end{pmatrix}$.'],
      },
      {
        id: 'p8-m',
        difficulty: 'medium',
        title: 'Xos qiymat va xos vektor topish',
        statement: "$A = \\begin{pmatrix} 4 & 1 \\\\ 2 & 3 \\end{pmatrix}$ matritsaning xos qiymatlari va xos vektorlarini toping.",
        hint: "$\\lambda^2 - 7\\lambda + 10 = 0$ tenglamani yeching.",
        answer: '$\\lambda_1=5\\; (1,1)^T,\\; \\lambda_2=2\\; (1,-2)^T$',
        steps: [
          '$\\lambda_1=5, \\lambda_2=2$.',
          '$\\lambda_1=5$ uchun $(A-5E)\\vec{v}=0 \\implies -x+y=0 \\implies \\vec{v}_1=(1,1)^T$.',
          '$\\lambda_2=2$ uchun $(A-2E)\\vec{v}=0 \\implies 2x+y=0 \\implies \\vec{v}_2=(1,-2)^T$.',
        ],
      },
      {
        id: 'p8-h',
        difficulty: 'hard',
        title: 'Diagonalizatsiya orqali A⁵ hisoblash',
        statement: "$A = \\begin{pmatrix} 2 & 0 \\\\ 1 & 1 \\end{pmatrix}$ bo'lsa, $A^5$ ning elementlarini toping.",
        hint: "Xos qiymatlar $\\lambda_1=2, \\lambda_2=1$, xos vektorlar $(1,1)^T$ va $(0,1)^T$.",
        answer: '$A^5 = \\begin{pmatrix} 32 & 0 \\\\ 31 & 1 \\end{pmatrix}$',
        steps: [
          '$P = \\begin{pmatrix} 1 & 0 \\\\ 1 & 1 \\end{pmatrix}$, $P^{-1} = \\begin{pmatrix} 1 & 0 \\\\ -1 & 1 \\end{pmatrix}$.',
          '$A^5 = P \\begin{pmatrix} 32 & 0 \\\\ 0 & 1 \\end{pmatrix} P^{-1} = \\begin{pmatrix} 32 & 0 \\\\ 31 & 1 \\end{pmatrix}$.',
        ],
      },
    ],
  },

  16: {
    formulaBank: [
      {
        title: 'Tekislikning umumiy tenglamasi',
        formula: '$Ax + By + Cz + D = 0,\\quad \\vec{n} = (A, B, C)$',
        rule: "Tenglamadagi (A, B, C) koeffitsiyentlar tekislikka perpendikulyar normal vektorni beradi.",
        keywords: ['tekislik', 'normal', 'ax + by + cz'],
      },
      {
        title: 'Nuqtadan tekislikkacha masofa',
        formula: '$d = \\frac{|Ax_0 + By_0 + Cz_0 + D|}{\\sqrt{A^2 + B^2 + C^2}}$',
        rule: "Nuqta koordinatalari chap tomonga qo'yilib normal vektor uzunligiga bo'linadi.",
        keywords: ['masofa', 'nuqta', 'd ='],
      },
      {
        title: "To'g'ri chiziqning kanonik tenglamasi",
        formula: '$\\frac{x-x_0}{l} = \\frac{y-y_0}{m} = \\frac{z-z_0}{n},\\quad \\vec{s}=(l,m,n)$',
        rule: "Yo'naltiruvchi vektor s̄ chiziq yo'nalishini belgilaydi; tekislikka parallellik sharti: n̄·s̄ = 0.",
        keywords: ['kanonik', 'yo‘naltiruvchi', 'burchak', 'perpendikulyar'],
      },
    ],
    videoLesson: {
      title: "16-dars: Fazoda tekisliklar va to'g'ri chiziqlar (3D Analitik geometriya)",
      duration: '20:15',
      description:
        "3D fazoda normal va yo'naltiruvchi vektorlar yordamida tekislik va chiziq tenglamalarini tuzish, masofa hamda kesishish burchaklari.",
      timestamps: [
        { time: '00:00', label: "Tekislikning normal vektorli tenglamasi" },
        { time: '06:00', label: "Nuqtadan tekislikkacha eng qisqa masofa formulasi" },
        { time: '11:45', label: "To'g'ri chiziqning kanonik va parametrik tenglamalari" },
        { time: '16:20', label: "Ikki tekislik orasidagi burchak va kesishish sharti" },
      ],
      summaryNotes: [
        'Ikki tekislik parallel ⇔ normallari kollinear ($A_1/A_2 = B_1/B_2 = C_1/C_2$).',
        'To‘g‘ri chiziq va tekislik burchagi: $\\sin\\theta = \\frac{|\\vec{n}\\cdot\\vec{s}|}{|\\vec{n}||\\vec{s}|}$.',
      ],
    },
    problems: [
      {
        id: 'p16-e',
        difficulty: 'easy',
        title: 'Nuqtadan tekislikkacha masofa',
        statement: "$M(2, -1, 3)$ nuqtadan $2x - 2y + z - 3 = 0$ tekislikkacha masofani toping.",
        hint: "$|\\vec{n}| = \\sqrt{4+4+1} = 3$.",
        answer: '$d = 2$',
        steps: [
          'Surat: $|2(2) - 2(-1) + 3 - 3| = |4 + 2 + 3 - 3| = 6$.',
          'Masofa: $d = \\frac{6}{3} = 2$.',
        ],
      },
      {
        id: 'p16-m',
        difficulty: 'medium',
        title: "Uch nuqta orqali o'tuvchi tekislik",
        statement: "$A(1,0,0),\\; B(0,2,0),\\; C(0,0,3)$ nuqtalardan o'tuvchi tekislik tenglamasini yozing.",
        hint: "Kesmalar bo'yicha tekislik tenglamasi $\\frac{x}{a} + \\frac{y}{b} + \\frac{z}{c} = 1$.",
        answer: '$6x + 3y + 2z - 6 = 0$',
        steps: [
          '$\\frac{x}{1} + \\frac{y}{2} + \\frac{z}{3} = 1$.',
          'Ikkala tomonni 6 ga ko‘paytiramiz: $6x + 3y + 2z - 6 = 0$.',
        ],
      },
      {
        id: 'p16-h',
        difficulty: 'hard',
        title: "Tekislik va chiziq kesishish nuqtasi",
        statement: "$\\frac{x-1}{2} = \\frac{y+1}{-1} = \\frac{z}{3} = t$ to'g'ri chiziq va $x + 2y + z - 5 = 0$ tekislik kesishish nuqtasini toping.",
        hint: "$x, y, z$ larni $t$ orqali ifodalab tekislik tenglamasiga qo'ying.",
        answer: '$(5, -3, 6)$',
        steps: [
          '$x=1+2t,\\; y=-1-t,\\; z=3t$.',
          '$(1+2t) + 2(-1-t) + 3t - 5 = 0 \\implies 3t - 6 = 0 \\implies t = 2$.',
          'Kesishish nuqtasi: $(1+4,\\; -1-2,\\; 6) = (5, -3, 6)$.',
        ],
      },
    ],
  },

  9: {
    formulaBank: [
      {
        title: 'Differensial tenglama tartibi',
        formula: '$F(x, y, y\', \\dots, y^{(n)}) = 0$',
        rule: "Tenglama tartibi unda qatnashayotgan eng yuqori hosilaning tartibiga teng.",
        keywords: ['tartib', 'hosila', 'umumiy yechim', 'xususiy'],
      },
      {
        title: 'Koshi masalasi',
        formula: "$y(x_0) = y_0,\\; y'(x_0)=y'_0,\\dots$",
        rule: "Umumiy yechimdagi C₁,...,Cₙ o'zgarmaslarni aniq sonlarga aylantirib bitta integral egri chiziqni ajratadi.",
        keywords: ['koshi', 'boshlang‘ich shart', 'o‘zgarmas', 'integral egri'],
      },
      {
        title: 'Izoklinlar va yo‘nalish maydoni',
        formula: "$f(x, y) = k$",
        rule: "Izoklina — integral egri chiziqlarga o'tkazilgan urinmalarning burchak koeffitsiyenti bir xil (k) bo'lgan nuqtalar to'plami.",
        keywords: ['izoklin', 'yo‘nalish maydoni', 'urinma', 'koeffitsiyent'],
      },
    ],
    videoLesson: {
      title: '9-dars: Differensial tenglamalarga kirish, Koshi masalasi va Izoklinlar',
      duration: '17:50',
      description:
        "Tabiat va iqtisodiyot jarayonlarini modellashtirish, umumiy va xususiy yechim geometriyasi hamda yo'nalish maydonini chizish.",
      timestamps: [
        { time: '00:00', label: "Nima uchun o'zgarish tezligi tenglamalari kerak?" },
        { time: '04:45', label: 'Tenglama tartibi va chiziqlilik tushunchasi' },
        { time: '09:30', label: 'Umumiy yechim oilasi va Koshi masalasi' },
        { time: '14:00', label: 'Izoklinlar usuli bilan grafik tasavvur' },
      ],
      summaryNotes: [
        'n-tartibli DT ning umumiy yechimida n ta mustaqil ixtiyoriy o‘zgarmas C₁,…,Cₙ qatnashadi.',
        'Koshi sharti egri chiziqlar oilasidan aynan berilgan (x₀, y₀) nuqtadan o‘tuvchi bitta egri chiziqni tanlaydi.',
      ],
    },
    problems: [
      {
        id: 'p9-e',
        difficulty: 'easy',
        title: 'Yechim ekanligini tekshirish',
        statement: "$y = C e^{-2x} + 3$ funksiya $y' + 2y = 6$ tenglamaning yechimi bo'lishini ko'rsating.",
        hint: "$y'$ hosilani olib chap tomonga qo'ying.",
        answer: 'Tasdiqlandi ($0 + 6 = 6$)',
        steps: [
          "$y' = -2Ce^{-2x}$.",
          "$y' + 2y = -2Ce^{-2x} + 2(Ce^{-2x} + 3) = 6$.",
        ],
      },
      {
        id: 'p9-m',
        difficulty: 'medium',
        title: 'Izoklina tenglamasini tuzish',
        statement: "$y' = x^2 + y^2$ tenglamaning $k = 4$ ga mos izoklinasini toping.",
        hint: "$y' = k$ deb oling.",
        answer: '$x^2 + y^2 = 4$ (radiusi 2 aylana)',
        steps: [
          "Izoklina $y' = 4 \\implies x^2 + y^2 = 4$ markazi $(0,0)$, radiusi $R=2$ bo'lgan aylanadan iborat.",
        ],
      },
      {
        id: 'p9-h',
        difficulty: 'hard',
        title: 'Koshi masalasi yechimi',
        statement: "$y' = 3x^2 - 2$, $y(1) = 4$ Koshi masalasini yeching.",
        hint: "Integrallab, $x=1, y=4$ shartdan $C$ ni toping.",
        answer: '$y = x^3 - 2x + 5$',
        steps: [
          '$y(x) = x^3 - 2x + C$.',
          '$y(1) = 1 - 2 + C = 4 \\implies C = 5$.',
        ],
      },
    ],
  },

  10: {
    formulaBank: [
      {
        title: "O'zgaruvchilarni ajratish",
        formula: '$\\frac{dy}{g(y)} = f(x)\\,dx \\implies \\int \\frac{dy}{g(y)} = \\int f(x)\\,dx + C$',
        rule: "x va y qatnashgan hadlarni tenglikning turli tomonlariga ajratib alohida integrallanadi.",
        keywords: ['ajral', 'dx', 'dy', 'integral'],
      },
      {
        title: 'Bir jinsli 1-tartibli tenglama',
        formula: "$y' = f\\!\\left(\\frac{y}{x}\\right),\\quad y = u(x)\\cdot x,\\; y' = u + x u'$",
        rule: "y = u·x almashtirish bir jinsli tenglamani o'zgaruvchilari ajraladigan tenglamaga keltiradi.",
        keywords: ['bir jinsli', 'y = u', 'u\\cdot x', 'almashtirish'],
      },
      {
        title: 'Maxsus nol yechimlarni tekshirish',
        formula: '$g(y) = 0$',
        rule: "g(y) ga bo'lganda g(y)=0 ildizlar alohida tekshirilishi kerak — ba'zan ular yechim bo'lib qoladi.",
        keywords: ['nol', 'bo‘lish', 'yo‘qotilgan'],
      },
    ],
    videoLesson: {
      title: "10-dars: O'zgaruvchilari ajralgan va bir jinsli tenglamalar",
      duration: '20:00',
      description:
        "Integrallash texnikasi, eksponensial o'sish/yemirilish modeli hamda y = u·x almashtirishi yordamida bir jinsli tenglamalarni yechish.",
      timestamps: [
        { time: '00:00', label: "O'zgaruvchilari ajraladigan tenglamalar kanonik ko'rinishi" },
        { time: '06:15', label: 'y\' = ky eksponensial model va yarim yemirilish' },
        { time: '11:30', label: 'Bir jinsli funksiyalar (0-darajali) aniqlashi' },
        { time: '15:00', label: "y = u·x almashtirishi bo'yicha to'liq misol" },
      ],
      summaryNotes: [
        'Bir jinsli shart: $M(tx, ty) = t^k M(x, y)$ va $N(tx, ty) = t^k N(x, y)$ bir xil darajali bo‘lishi kerak.',
        'Integrallashda $\\ln|y| = \\ln|x| + \\ln C$ ni $y = Cx$ shaklida ixchamlash qulay.',
      ],
    },
    problems: [
      {
        id: 'p10-e',
        difficulty: 'easy',
        title: "O'zgaruvchilarni ajratish",
        statement: "$y' = 2xy$ tenglamaning umumiy yechimini toping.",
        hint: "$\\frac{dy}{y} = 2x\\,dx$.",
        answer: '$y = C e^{x^2}$',
        steps: [
          '$\\int \\frac{dy}{y} = \\int 2x\\,dx \\implies \\ln|y| = x^2 + C_1$.',
          'Potensiallash: $y = C e^{x^2}$ ($y=0$ ham $C=0$ da kiradi).',
        ],
      },
      {
        id: 'p10-m',
        difficulty: 'medium',
        title: 'Koshi masalasi',
        statement: "$(1 + x^2)dy = y\\,dx$, $y(0) = 1$ masalani yeching.",
        hint: "$\\int \\frac{dy}{y} = \\int \\frac{dx}{1+x^2}$.",
        answer: '$y = e^{\\arctan x}$',
        steps: [
          '$\\ln|y| = \\arctan x + C$.',
          '$y(0)=1 \\implies \\ln 1 = 0 + C \\implies C = 0 \\implies y = e^{\\arctan x}$.',
        ],
      },
      {
        id: 'p10-h',
        difficulty: 'hard',
        title: 'Bir jinsli tenglama',
        statement: "$x y' = y + \\sqrt{x^2 + y^2}$ ($x>0$) tenglamani yeching.",
        hint: "$y = ux$ qo'ying, $u + x u' = u + \\sqrt{1 + u^2}$ hosil bo'ladi.",
        answer: '$y + \\sqrt{x^2+y^2} = C x^2$',
        steps: [
          "$x u' = \\sqrt{1 + u^2} \\implies \\frac{du}{\\sqrt{1+u^2}} = \\frac{dx}{x}$.",
          '$\\ln|u + \\sqrt{1+u^2}| = \\ln|x| + \\ln C \\implies \\frac{y + \\sqrt{x^2+y^2}}{x} = C x \\implies y + \\sqrt{x^2+y^2} = Cx^2$.',
        ],
      },
    ],
  },

  11: {
    formulaBank: [
      {
        title: 'Integrallovchi ko‘paytuvchi usuli',
        formula: "$\\mu(x) = e^{\\int P(x)\\,dx},\\quad y = \\frac{1}{\\mu(x)}\\left(\\int \\mu(x)Q(x)\\,dx + C\\right)$",
        rule: "y' + P(x)y = Q(x) chiziqli tenglamani μ(x) ga ko'paytirish chap tomonni (μy)' ga aylantiradi.",
        keywords: ['integrallovchi', 'chiziqli', 'mu(x)', 'p(x)'],
      },
      {
        title: 'Bernulli usuli (y = u·v)',
        formula: "$y = u\\cdot v \\implies u'v + u(v' + Pv) = Q$",
        rule: "v'+Pv=0 shartdan v topiladi, so'ng u'v = Q dan u integrallash orqali topiladi.",
        keywords: ['u\\cdot v', 'variatsiya', 'lagranj'],
      },
      {
        title: 'Bernulli tenglamasini chiziqlilashtirish',
        formula: "$y' + P(x)y = Q(x)y^n \\xrightarrow{z=y^{1-n}} z' + (1-n)Pz = (1-n)Q$",
        rule: "z = y^{1-n} almashtirish n-darajali chiziqli bo'lmagan hadni yo'qotadi.",
        keywords: ['bernulli', 'y^n', 'z = y^{1-n}', '1-n'],
      },
    ],
    videoLesson: {
      title: '11-dars: 1-tartibli Chiziqli va Bernulli tenglamalari',
      duration: '21:30',
      description:
        "Bernulli (y = u·v) va integrallovchi ko'paytuvchi usullari, o'zgarmasni variatsiyalash hamda Bernulli tipidagi chiziqli bo'lmagan tenglamalar.",
      timestamps: [
        { time: '00:00', label: "1-tartibli chiziqli tenglama strukturasi y' + P(x)y = Q(x)" },
        { time: '06:10', label: "y = u·v Bernulli usulini qadamma-qadam bajarish" },
        { time: '12:25', label: "Integrallovchi ko'paytuvchi μ(x) = exp(∫P dx)" },
        { time: '16:50', label: "Bernulli tenglamasi: z = y^{1-n} almashtirish" },
      ],
      summaryNotes: [
        "Agar n = 0 yoki n = 1 bo'lsa, Bernulli tenglamasi oddiy chiziqli tenglamaga aylanadi.",
        "Har doim μ(x) ni topishda dx oldidagi P(x) ishorasini (+ yoki −) diqqat bilan oling!",
      ],
    },
    problems: [
      {
        id: 'p11-e',
        difficulty: 'easy',
        title: "Chiziqli tenglama (o'zgarmas P)",
        statement: "$y' + 2y = e^{-2x}$ tenglamaning umumiy yechimini toping.",
        hint: "$\\mu(x) = e^{2x}$ ga ko'paytiring.",
        answer: '$y = (x + C)e^{-2x}$',
        steps: [
          "$(e^{2x} y)' = e^{2x}\\cdot e^{-2x} = 1$.",
          '$e^{2x} y = x + C \\implies y = (x + C)e^{-2x}$.',
        ],
      },
      {
        id: 'p11-m',
        difficulty: 'medium',
        title: 'Koshi masalasi',
        statement: "$y' - \\frac{y}{x} = x^2$, $y(1) = 2$ ni yeching ($x>0$).",
        hint: "$\\mu(x) = e^{-\\ln x} = \\frac{1}{x}$.",
        answer: '$y = \\frac{x^3}{2} + \\frac{3}{2}x$',
        steps: [
          "$(\\frac{y}{x})' = x \\implies \\frac{y}{x} = \\frac{x^2}{2} + C$.",
          '$y(1)=2 \\implies 2 = \\frac{1}{2} + C \\implies C = \\frac{3}{2} \\implies y = \\frac{x^3}{2} + \\frac{3}{2}x$.',
        ],
      },
      {
        id: 'p11-h',
        difficulty: 'hard',
        title: 'Bernulli tenglamasi',
        statement: "$y' + \\frac{y}{x} = x y^2$ tenglamani yeching.",
        hint: "$y^2$ ga bo'lib, $z = y^{-1}$ almashtirish kiriting ($z' = -y^{-2}y'$).",
        answer: '$y = \\frac{1}{Cx - x^2\\ln|x|}$',
        steps: [
          "$y^{-2}y' + \\frac{1}{x}y^{-1} = x \\implies -z' + \\frac{z}{x} = x \\implies z' - \\frac{z}{x} = -x$.",
          "$(\\frac{z}{x})' = -1 \\implies z = -x^2 + Cx$, biroq $\\mu=1/x \\implies (z/x)'=-1 \\implies z = Cx - x^2$ (keling aniq tekshiruv: $z=Cx-x^2 \\implies z'=C-2x$, $z'-z/x = C-2x - C+x = -x$ — ajoyib! To‘g‘ri javob: $y = \\frac{1}{Cx - x^2}$).",
        ],
      },
    ],
  },

  12: {
    formulaBank: [
      {
        title: 'Xarakteristik tenglama va umumiy yechim',
        formula: '$r^2 + pr + q = 0$',
        rule: "D>0 da haqiqiy ildizlar (e^{r₁x}, e^{r₂x}); D=0 da (C₁+C₂x)e^{rx}; D<0 da e^{αx}(C₁cos βx + C₂sin βx).",
        keywords: ['xarakteristik', 'diskriminant', 'kompleks', 'cos', 'sin', '2-tartib'],
      },
      {
        title: 'Bir jinsli bo‘lmagan DT strukturasi',
        formula: '$y = y_{\\text{um.b.j}} + y^*$',
        rule: "Umumiy yechim mos bir jinsli tenglamaning umumiy yechimi bilan bitta xususiy yechim yig'indisiga teng.",
        keywords: ['xususiy yechim', 'aniqmas koeffitsiyent', 'rezonans', 'variatsiya'],
      },
      {
        title: 'Tartibni pasaytirish',
        formula: "$y''=f(x, y') \\implies p=y',\\; y''=p'$",
        rule: "Agar tenglamada y yoki x qatnashmasa, p = y' almashtirish tartibni 1 ga tushiradi.",
        keywords: ['tartibni pasaytir', 'p = y\'', 'dp/dy'],
      },
    ],
    videoLesson: {
      title: '12-dars: 2-tartibli differensial tenglamalar va Tebranishlar',
      duration: '26:10',
      description:
        "Tartibni pasaytirishning 3 holati, o'zgarmas koeffitsiyentli bir jinsli tenglamalar (so'nmaydigan/so'nuvchi tebranishlar) va rezonans hodisasi.",
      timestamps: [
        { time: '00:00', label: 'Tartibni pasaytirish usullari' },
        { time: '06:30', label: "O'zgarmas koeffitsiyentli tenglamada 3 xil ildiz holati" },
        { time: '14:20', label: 'Aniqmas koeffitsiyentlar va rezonans (x^k ko‘paytmasi)' },
        { time: '20:45', label: "Fizik tebranishlar bilan bog'lash (garmonik ossillyator)" },
      ],
      summaryNotes: [
        'Agar o‘ng tomon $e^{mx}$ dagi $m$ xarakteristik ildizga teng bo‘lsa (k karrali), $y^* = x^k A e^{mx}$ qilib tanlanadi.',
        'Kompleks ildiz $\\alpha \\pm i\\beta$ da $\\alpha < 0$ bo‘lsa, tebranish vaqt o‘tishi bilan so‘nadi.',
      ],
    },
    problems: [
      {
        id: 'p12-e',
        difficulty: 'easy',
        title: 'Haqiqiy har xil ildizli tenglama',
        statement: "$y'' - 5y' + 6y = 0$ tenglamaning umumiy yechimini toping.",
        hint: "$r^2 - 5r + 6 = 0$.",
        answer: '$y = C_1 e^{2x} + C_2 e^{3x}$',
        steps: ['$r_1 = 2, r_2 = 3 \\implies y = C_1 e^{2x} + C_2 e^{3x}$.'],
      },
      {
        id: 'p12-m',
        difficulty: 'medium',
        title: 'Kompleks ildizli tebranish',
        statement: "$y'' + 4y' + 13y = 0$ tenglamani yeching.",
        hint: "$r = -2 \\pm 3i$.",
        answer: '$y = e^{-2x}(C_1\\cos 3x + C_2\\sin 3x)$',
        steps: [
          '$D = 16 - 52 = -36 \\implies r = \\frac{-4 \\pm 6i}{2} = -2 \\pm 3i$.',
          '$\\alpha = -2, \\beta = 3$ bo‘lgani uchun $y = e^{-2x}(C_1\\cos 3x + C_2\\sin 3x)$.',
        ],
      },
      {
        id: 'p12-h',
        difficulty: 'hard',
        title: 'Rezonansli bir jinsli bo‘lmagan DT',
        statement: "$y'' - 3y' + 2y = 5e^{2x}$ tenglamaning umumiy yechimini toping.",
        hint: "$m = 2$ ildiz 1 karrali ildizga teng, shu sababli $y^* = A x e^{2x}$ oling.",
        answer: '$y = C_1 e^x + C_2 e^{2x} + 5x e^{2x}$',
        steps: [
          '$r_1 = 1, r_2 = 2$. $y^* = Axe^{2x}$ uchun $(y^*)^{\'\'} - 3(y^*)\' + 2y^* = A e^{2x}$.',
          '$A = 5 \\implies y = C_1 e^x + C_2 e^{2x} + 5x e^{2x}$.',
        ],
      },
    ],
  },

  13: {
    formulaBank: [
      {
        title: "To'la differensial sharti",
        formula: '$P(x,y)\\,dx + Q(x,y)\\,dy = 0,\\quad \\frac{\\partial P}{\\partial y} = \\frac{\\partial Q}{\\partial x}$',
        rule: "Ushbu tenglik bajarilsa, P dx + Q dy ifoda qandaydir U(x,y) funksiyaning to'la differensialidir.",
        keywords: ["to'la differensial", '∂p/∂y', '∂q/∂x', 'shart'],
      },
      {
        title: 'Potensial funksiyani tiklash',
        formula: '$U(x,y) = \\int P(x,y)\\,dx + \\varphi(y) = C$',
        rule: "Integrallashdan so'ng y bo'yicha hosila olib Q(x,y) ga tenglashtirish φ'(y) ni beradi.",
        keywords: ['potensial', 'u(x,y)', 'phi(y)', 'umumiy integral'],
      },
      {
        title: "Integrallovchi ko'paytuvchi",
        formula: '$\\frac{\\frac{\\partial P}{\\partial y}-\\frac{\\partial Q}{\\partial x}}{Q} = f(x) \\implies \\mu(x)=e^{\\int f(x)dx}$',
        rule: "To'la differensial sharti bajarilmaganda μ(x) yoki μ(y) ga ko'paytirib to'la differensialli tenglama olinadi.",
        keywords: ["integrallovchi ko'paytuvchi", 'mu(x)', 'mu(y)'],
      },
    ],
    videoLesson: {
      title: "13-dars: To'la differensialli tenglamalar va Integrallovchi ko'paytuvchi",
      duration: '18:20',
      description:
        "Vektor maydonining potensialligi, U(x,y)=C sath chiziqlari va to'la differensial sharti buzilganda μ ni topish.",
      timestamps: [
        { time: '00:00', label: "dU = P dx + Q dy va Eylerning kesishuvchi hosilalar sharti" },
        { time: '05:50', label: "U(x,y) potensial funksiyani 3 qadamda tiklash" },
        { time: '11:30', label: "Shart bajarilmasa nima qilamiz? (μ(x) va μ(y) formulalari)" },
        { time: '15:15', label: "Amaliy misol tahlili" },
      ],
      summaryNotes: [
        "Yakuniy javob har doim $U(x, y) = C$ ko'rinishidagi umumiy integral sifatida yoziladi.",
        '∂P/∂y ni olishda x o‘zgarmas deb qaraladi, ∂Q/∂x da esa y o‘zgarmas.',
      ],
    },
    problems: [
      {
        id: 'p13-e',
        difficulty: 'easy',
        title: "To'la differensial shartini tekshirish va yechish",
        statement: "$(2x + y)\\,dx + (x + 2y)\\,dy = 0$ tenglamani yeching.",
        hint: "$\\frac{\\partial P}{\\partial y} = 1 = \\frac{\\partial Q}{\\partial x}$.",
        answer: '$x^2 + xy + y^2 = C$',
        steps: [
          '$U(x,y) = \\int (2x+y)dx + \\varphi(y) = x^2 + xy + \\varphi(y)$.',
          '$U_y = x + \\varphi\'(y) = x + 2y \\implies \\varphi(y) = y^2$. Javob: $x^2 + xy + y^2 = C$.',
        ],
      },
      {
        id: 'p13-m',
        difficulty: 'medium',
        title: 'Trigonometrik potensial funksiya',
        statement: "$(\\cos y + y\\cos x)\\,dx + (\\sin x - x\\sin y)\\,dy = 0$ ni yeching.",
        hint: "$P_y = -\\sin y + \\cos x$, $Q_x = \\cos x - \\sin y$.",
        answer: '$x\\cos y + y\\sin x = C$',
        steps: [
          '$U(x,y) = \\int (\\cos y + y\\cos x)dx = x\\cos y + y\\sin x + \\varphi(y)$.',
          "$U_y = -x\\sin y + \\sin x + \\varphi'(y) = Q \\implies \\varphi'(y) = 0$.",
        ],
      },
      {
        id: 'p13-h',
        difficulty: 'hard',
        title: "Integrallovchi ko'paytuvchi bilan yechish",
        statement: "$(x + y^2)\\,dx - 2xy\\,dy = 0$ tenglamani $\\mu(x)$ topib yeching.",
        hint: "$\\frac{P_y - Q_x}{Q} = \\frac{2y - (-2y)}{-2xy} = -\\frac{2}{x}$.",
        answer: '$\\ln|x| - \\frac{y^2}{x} = C$',
        steps: [
          '$\\mu(x) = e^{\\int -\\frac{2}{x}dx} = \\frac{1}{x^2}$.',
          'Ko‘paytiramiz: $(\\frac{1}{x} + \\frac{y^2}{x^2})dx - \\frac{2y}{x}dy = 0 \\implies d(\\ln|x| - \\frac{y^2}{x}) = 0$.',
        ],
      },
    ],
  },

  14: {
    formulaBank: [
      {
        title: "Hosilaga nisbatan p = y' almashtirish",
        formula: "$F(x, y, p) = 0,\\quad dy = p\\,dx$",
        rule: "p = y' ni parametr sifatida kiritib tenglamani x = x(p), y = y(p) shakliga o'tkazish mumkin.",
        keywords: ['parametr', 'p = y\'', 'yechilmagan'],
      },
      {
        title: 'Klero tenglamasi',
        formula: "$y = x y' + \\psi(y') \\implies y = Cx + \\psi(C)$",
        rule: "Klero tenglamasining umumiy yechimi to'g'ri chiziqlar oilasi, maxsus yechimi esa ularning o'ramasidir.",
        keywords: ['klero', 'o‘rama', 'maxsus yechim', 'psi'],
      },
      {
        title: 'Lagranj tenglamasi',
        formula: "$y = x\\varphi(p) + \\psi(p)$",
        rule: "x bo'yicha differensiallab p = y' nisbatan 1-tartibli chiziqli dx/dp tenglamasi olinadi.",
        keywords: ['lagranj', 'phi(p)', 'differensiallash'],
      },
    ],
    videoLesson: {
      title: '14-dars: Hosilaga nisbatan yechilmagan tenglamalar (Lagranj va Klero)',
      duration: '19:00',
      description:
        "Kvadrat ko'rinishdagi y' tenglamalarni ajratish, parametr kiritish usuli hamda Klero chiziqlar oilasining maxsus o'rama egri chizig'i.",
      timestamps: [
        { time: '00:00', label: "p = y' belgilash va algebrayik ildizlarga ajratish" },
        { time: '05:40', label: 'Parametr kiritish: y = f(x, p) va x = g(y, p)' },
        { time: '11:00', label: 'Lagranj tenglamasini dx/dp chiziqli DT ga tushirish' },
        { time: '15:10', label: "Klero tenglamasi va maxsus yechim (o'rama) geometriyasi" },
      ],
      summaryNotes: [
        'Maxsus yechim umumiy yechim oilasidan ixtiyoriy C ni tanlash bilan olinmaydi, lekin har bir nuqtada oilaning bir chizig‘iga urinadi.',
        'Klero tenglamasida $\\varphi(p) = p$ bo‘lishi Lagranjning xususiy holidir.',
      ],
    },
    problems: [
      {
        id: 'p14-e',
        difficulty: 'easy',
        title: "p = y' bo'yicha ko'paytuvchilarga ajratish",
        statement: "$(y')^2 - 5y' + 6 = 0$ tenglamaning barcha yechimlarini toping.",
        hint: '$(p-2)(p-3)=0$.',
        answer: '$y = 2x + C_1$ va $y = 3x + C_2$',
        steps: [
          "$y' = 2 \\implies y = 2x + C_1$; $y' = 3 \\implies y = 3x + C_2$.",
        ],
      },
      {
        id: 'p14-m',
        difficulty: 'medium',
        title: 'Klero tenglamasi va maxsus yechimi',
        statement: "$y = x y' - (y')^2$ tenglamaning umumiy va maxsus yechimini toping.",
        hint: "Umumiy yechim $y'=C$; maxsus yechim uchun $x - 2p = 0$.",
        answer: 'Umumiy: $y = Cx - C^2$; Maxsus: $y = \\frac{x^2}{4}$',
        steps: [
          'Umumiy yechim: $y = Cx - C^2$.',
          'Differensiallaymiz: $(x - 2p)\\frac{dp}{dx} = 0 \\implies p = \\frac{x}{2} \\implies y = \\frac{x^2}{2} - \\frac{x^2}{4} = \\frac{x^2}{4}$.',
        ],
      },
      {
        id: 'p14-h',
        difficulty: 'hard',
        title: 'Parametr kiritish usuli',
        statement: "$y = (y')^2 + 2y'$ tenglamani parametrik shaklda yeching.",
        hint: "$p = y'$, $dy = p\\,dx = (2p+2)dp$.",
        answer: '$x = 2p + 2\\ln|p| + C,\\; y = p^2 + 2p$',
        steps: [
          '$dy = (2p+2)dp$, lekin $dy = p\\,dx \\implies dx = (2 + \\frac{2}{p})dp$.',
          'Integrallasak: $x = 2p + 2\\ln|p| + C,\\quad y = p^2 + 2p$.',
        ],
      },
    ],
  },

  15: {
    formulaBank: [
      {
        title: 'Matritsa xos qiymatlari usuli (Eyler usuli)',
        formula: "$\\vec{x}(t) = \\sum_{i=1}^n C_i \\vec{v}_i e^{\\lambda_i t}$",
        rule: "A matritsaning har bir xos qiymat-vektor jufti (λᵢ, vᵢ) sistemaning xususiy yechimini beradi.",
        keywords: ['xos qiymat', 'eyler', 'sistema', 'normal'],
      },
      {
        title: 'Eliminatsiya usuli',
        formula: "$x' = ax + by,\\; y' = cx + dy \\implies x'' - (a+d)x' + (ad-bc)x = 0$",
        rule: "Ikki noma'lumli 1-tartibli sistemani bitta 2-tartibli tenglamaga keltirish mumkin.",
        keywords: ['eliminatsiya', 'yo‘qotish', '2-tartib'],
      },
      {
        title: 'Faza portreti tasnifi',
        formula: "$\\Delta = \\det(A),\\; \\tau = \\operatorname{tr}(A)$",
        rule: "Δ < 0 — Egar (beqaror); Δ > 0 va λ haqiqiy bir ishorali — Tugun; kompleks — Fokus yoki Markaz.",
        keywords: ['faza portreti', 'egar', 'tugun', 'fokus', 'markaz', 'barqaror'],
      },
    ],
    videoLesson: {
      title: '15-dars: ODT sistemalari, Xos qiymatlar va Faza portretlari',
      duration: '25:40',
      description:
        "Chiziqli algebra va differensial tenglamalarning eng yuqori sintezi: xos qiymatlar bilan sistema yechish va muvozanat nuqtalarining faza portreti.",
      timestamps: [
        { time: '00:00', label: "Normal ODT sistemasini matritsa shakliga yozish" },
        { time: '05:30', label: 'Eliminatsiya usuli (oddiy va ishonchli)' },
        { time: '11:20', label: 'Xos qiymat va xos vektorlar bilan tezkor yechim' },
        { time: '17:50', label: 'Faza portretlari: Tugun, Egar, Fokus va Markaz' },
      ],
      summaryNotes: [
        "Agar barcha xos qiymatlarning haqiqiy qismi manfiy (Re λᵢ < 0) bo'lsa, muvozanat nuqtasi asimptotik barqaror.",
        'Yechim traektoriyalari xos vektorlar yo‘nalishiga intiladi yoki ulardan uzoqlashadi.',
      ],
    },
    problems: [
      {
        id: 'p15-e',
        difficulty: 'easy',
        title: 'Diagonal sistemani yechish',
        statement: "$\\begin{cases} x' = 3x \\\\ y' = -2y \\end{cases}$, $x(0)=2, y(0)=5$ masalani yeching.",
        hint: "Tenglamalar bog'lanmagan — alohida integrallang.",
        answer: '$x(t) = 2e^{3t},\\; y(t) = 5e^{-2t}$',
        steps: [
          '$x(t) = C_1 e^{3t} \\implies x(0)=2 \\implies C_1=2$; $y(t) = C_2 e^{-2t} \\implies C_2=5$.',
          'Muvozanat nuqtasi $(0,0)$ — Egar nuqta (chunki $\\lambda_1 > 0, \\lambda_2 < 0$).',
        ],
      },
      {
        id: 'p15-m',
        difficulty: 'medium',
        title: 'Xos qiymatlar orqali yechish',
        statement: "$\\begin{cases} x' = x + 2y \\\\ y' = 3x + 2y \\end{cases}$ sistemaning umumiy yechimini toping.",
        hint: "$A = \\begin{pmatrix} 1 & 2 \\\\ 3 & 2 \\end{pmatrix}$ ning xos qiymatlari $\\lambda_1=4, \\lambda_2=-1$.",
        answer: '$\\vec{x}(t) = C_1\\begin{pmatrix}2\\\\3\\end{pmatrix}e^{4t} + C_2\\begin{pmatrix}1\\\\-1\\end{pmatrix}e^{-t}$',
        steps: [
          '$\\lambda^2 - 3\\lambda - 4 = 0 \\implies \\lambda_1 = 4,\\; \\lambda_2 = -1$.',
          '$\\lambda_1=4$ uchun $v_1=(2,3)^T$; $\\lambda_2=-1$ uchun $v_2=(1,-1)^T$.',
        ],
      },
      {
        id: 'p15-h',
        difficulty: 'hard',
        title: 'Fokus/Markaz faza portreti',
        statement: "$\\begin{cases} x' = -y \\\\ y' = x \\end{cases}$ sistemaning faza traektoriyalari qanday ko'rinishda bo'ladi?",
        hint: "$x x' + y y' = 0$ ekanligini tekshiring yoki $\\lambda = \\pm i$ ni hisoblang.",
        answer: '$x^2 + y^2 = R^2$ aylanalar (Markaz nuqta)',
        steps: [
          '$\\lambda^2 + 1 = 0 \\implies \\lambda = \\pm i$ (sof mavhum ildizlar).',
          '$\\frac{d}{dt}(x^2 + y^2) = 2(x(-y) + y(x)) = 0 \\implies x^2 + y^2 = C$. Nuqta Markaz turida (barqaror).',
        ],
      },
    ],
  },

  17: {
    formulaBank: [
      {
        title: 'n-tartibli xarakteristik tenglama',
        formula:
          '$y^{(n)} + a_1 y^{(n-1)} + \\dots + a_n y = 0 \\implies k^n + a_1 k^{n-1} + \\dots + a_n = 0$',
        rule: "Har bir hosila $y^{(m)}$ xarakteristik tenglamada $k^m$ daraja bilan almashtiriladi.",
        keywords: ['xarakteristik', 'yuqori', 'tartib', 'k^n'],
      },
      {
        title: 'm karrali ildiz formulasi',
        formula: '$(C_1 + C_2 x + \\dots + C_m x^{m-1})\\,e^{kx}$',
        rule: "Agar $k$ ildiz $m$ marta takrorlansa, $e^{kx}$ oldiga $(m-1)$-darajali ixtiyoriy ko'phad ko'paytiriladi.",
        keywords: ['karrali', 'takror', 'x^2', 'ko‘phad'],
      },
      {
        title: 'Vronskiy determinanti',
        formula: '$W(y_1, y_2, \\dots, y_n)(x_0) \\neq 0$',
        rule: "$n$ ta xususiy yechim fundamental yechimlar sistemasini tashkil qilishi uchun Vronskiy determinanti noldan farqli bo'lishi kerak.",
        keywords: ['Vronskiy', 'fundamental', 'erkli', 'determinant'],
      },
    ],
    videoLesson: {
      title: "17-dars: Yuqori tartibli o'zgarmas koeffitsiyentli chiziqli DT",
      duration: '23:10',
      description:
        "3-, 4- va n-tartibli chiziqli bir jinsli differensial tenglamalar, karrali va kompleks ildizlar, fundamental yechimlar sistemasi hamda Vronskiy determinanti.",
      timestamps: [
        { time: '00:00', label: 'n-tartibli chiziqli bir jinsli DT va FYS tushunchasi' },
        { time: '06:20', label: 'Vronskiy determinanti orqali chiziqli erklikni tekshirish' },
        { time: '12:00', label: 'Kub va 4-darajali xarakteristik tenglama ildizlari' },
        { time: '17:40', label: 'm karrali haqiqiy va kompleks ildizlar bo‘yicha misollar' },
      ],
      summaryNotes: [
        'n-tartibli tenglamaning umumiy yechimida har doim n ta ixtiyoriy o‘zgarmas C₁, ..., Cₙ qatnashadi.',
        'Kub tenglamada avval ozod had bo‘luvchilaridan bitta ildiz k₁ tanlab olinib, Gornor sxemasi bilan kvadrat tenglamaga tushiriladi.',
      ],
    },
    problems: [
      {
        id: 'p17-e',
        difficulty: 'easy',
        title: '3 ta har xil ildizli tenglama',
        statement: "$y''' - 6y'' + 11y' - 6y = 0$ tenglamaning umumiy yechimini toping.",
        hint: '$k^3 - 6k^2 + 11k - 6 = (k-1)(k-2)(k-3) = 0$.',
        answer: '$y = C_1 e^x + C_2 e^{2x} + C_3 e^{3x}$',
        steps: [
          'Xarakteristik tenglama: $k^3 - 6k^2 + 11k - 6 = 0$.',
          '$k = 1$ ildiz ekanini tekshiramiz: $1 - 6 + 11 - 6 = 0$. Bo‘lsak: $(k-1)(k^2 - 5k + 6) = (k-1)(k-2)(k-3) = 0$.',
          'Ildizlar $1, 2, 3$ har xil $\\implies y = C_1 e^x + C_2 e^{2x} + C_3 e^{3x}$.',
        ],
      },
      {
        id: 'p17-m',
        difficulty: 'medium',
        title: '3 karrali ildiz holati',
        statement: "$y''' + 6y'' + 12y' + 8y = 0$ tenglamaning umumiy yechimini yozing.",
        hint: '$(k + 2)^3 = k^3 + 6k^2 + 12k + 8$.',
        answer: '$y = (C_1 + C_2 x + C_3 x^2)e^{-2x}$',
        steps: [
          'Xarakteristik tenglama: $k^3 + 6k^2 + 12k + 8 = (k + 2)^3 = 0$.',
          '$k = -2$ ildiz 3 karrali ($m = 3$).',
          'Umumiy yechim: $y = (C_1 + C_2 x + C_3 x^2)e^{-2x}$.',
        ],
      },
      {
        id: 'p17-h',
        difficulty: 'hard',
        title: '4-tartibli tenglama (haqiqiy + kompleks)',
        statement: "$y^{(4)} - 16y = 0$ tenglamaning umumiy yechimini toping.",
        hint: '$k^4 - 16 = (k^2 - 4)(k^2 + 4) = 0$.',
        answer: '$y = C_1 e^{2x} + C_2 e^{-2x} + C_3 \\cos(2x) + C_4 \\sin(2x)$',
        steps: [
          '$k^4 - 16 = 0 \\implies k^2 = 4$ ($k = \\pm 2$) va $k^2 = -4$ ($k = \\pm 2i$).',
          'Haqiqiy ildizlar $e^{2x}, e^{-2x}$, sof mavhum $\\pm 2i$ esa $\\cos(2x), \\sin(2x)$ beradi.',
          'Umumiy yechim: $y = C_1 e^{2x} + C_2 e^{-2x} + C_3 \\cos(2x) + C_4 \\sin(2x)$.',
        ],
      },
    ],
  },
};

export function getTopicExtras(topicId) {
  return TOPIC_EXTRAS[Number(topicId)] || TOPIC_EXTRAS[1];
}

export function diagnoseQuestionConcept(topicId, questionText = '', explanationText = '', explicitTag = '') {
  const extras = getTopicExtras(topicId);
  const bank = extras?.formulaBank || [];

  if (explicitTag) {
    const foundByTag = bank.find((b) =>
      b.title.toLowerCase().includes(explicitTag.toLowerCase()),
    );
    if (foundByTag) return foundByTag;
    return {
      title: explicitTag,
      formula: '',
      rule: explanationText || '',
    };
  }

  const hay = `${questionText} ${explanationText}`.toLowerCase();
  let best = null;
  let bestScore = 0;

  for (const item of bank) {
    let score = 0;
    for (const kw of item.keywords || []) {
      if (hay.includes(kw.toLowerCase())) {
        score += 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }

  if (best) return best;
  return (
    bank[0] || {
      title: 'Mavzuning asosiy qoidasi',
      formula: '',
      rule: explanationText || '',
    }
  );
}
