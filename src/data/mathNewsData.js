export const NEWS_REFRESH_INTERVAL_MS = 48 * 60 * 60 * 1000; // 2 kun (48 soat)

export const UNSOLVED_PROBLEMS = [
  {
    id: 'matrix-omega',
    isClassic: true,
    topicRefId: 1,
    prize: 'Algoritmik rekord muammosi',
    year: '1969 — hozirgacha',
    status: {
      uz: 'Javobi topilmagan',
      ru: 'Нерешённая проблема',
      en: 'Unsolved',
    },
    title: {
      uz: 'Matritsa ko‘paytirishning minimal murakkabligi (ω = 2 muammosi)',
      ru: 'Минимальная сложность умножения матриц (гипотеза ω = 2)',
      en: 'Optimal Matrix Multiplication Exponent (ω = 2 Conjecture)',
    },
    formula: 'T(n) = O(n^{\\omega}), \\quad \\omega \\stackrel{?}{=} 2 \\quad (\\text{hozirgi rekord: } \\omega \\approx 2.3713)',
    summary: {
      uz: "Ikkita n×n matritsani oddiy ta'rif bo'yicha ko'paytirish O(n³) amal talab qiladi. Shtrassen (1969) buni O(n^2.807) gacha tushirdi. Biroq sun'iy intellekt (AlphaTensor) va zamonaviy algebraik usullar bilan ham ω = 2 ga yetish mumkinmi — hali isbotlanmagan.",
      ru: 'Обычное умножение двух матриц n×n требует O(n³) операций. Штрассен снизил оценку до O(n^2.807), а ИИ (AlphaTensor) и алгебраические методы довели её до ≈ 2.3713. Достижим ли предел ω = 2 — неизвестно.',
      en: 'Standard multiplication of two n×n matrices takes O(n³) operations. Despite breakthroughs down to ω ≈ 2.3713 (including AI-assisted searches like AlphaTensor), whether ω = 2 is achievable remains open.',
    },
    whyImportant: {
      uz: "Zamonaviy neyron tarmoqlar va LLM modellari 90% dan ortiq vaqtini matritsalarni ko'paytirishga sarflaydi.",
      ru: 'Современные нейросети и LLM тратят более 90% вычислений именно на умножение матриц.',
      en: 'Modern neural networks and LLMs spend most of their compute budget on matrix multiplication.',
    },
  },
  {
    id: 'navier-stokes',
    isClassic: true,
    topicRefId: 15,
    prize: '$1,000,000 (Millennium Prize)',
    year: '1822 — hozirgacha',
    status: {
      uz: 'Javobi topilmagan',
      ru: 'Нерешённая проблема',
      en: 'Unsolved',
    },
    title: {
      uz: 'Navier–Stokes tenglamalarining silliq yechimi mavjudligi',
      ru: 'Существование и гладкость решений уравнений Навье–Стокса',
      en: 'Navier–Stokes Existence and Smoothness',
    },
    formula: '\\frac{\\partial \\mathbf{u}}{\\partial t} + (\\mathbf{u} \\cdot \\nabla)\\mathbf{u} = -\\nabla p + \\nu \\Delta \\mathbf{u} + \\mathbf{f}, \\quad \\nabla \\cdot \\mathbf{u} = 0',
    summary: {
      uz: "3 o'lchamli fazoda suyuqlik va gazlar harakatini ifodalovchi xususiy hosilali differensial tenglamalar sistemasi har qanday silliq boshlang'ich shartda cheksiz vaqt davomida uzluksiz silliq yechimga ega bo'ladimi yoki portlash (singulyarlik) yuz beradimi?",
      ru: 'Всегда ли система дифференциальных уравнений в частных производных, описывающая движение 3D жидкости или газа, имеет гладкое глобальное решение без «взрывов» скорости?',
      en: 'Do smooth, physically reasonable solutions to the 3D Navier–Stokes differential equations always exist for all time, or can singularities develop in finite time?',
    },
    whyImportant: {
      uz: "Aviatsiya, ob-havo bashorati, okean oqimlari va AI fizika modellarining (PINN) yuragi hisoblanadi.",
      ru: 'Лежит в основе аэродинамики, прогноза погоды и физически информированных нейросетей (PINN).',
      en: 'Fundamental to aerodynamics, weather modeling, and Physics-Informed Neural Networks (PINNs).',
    },
  },
  {
    id: 'jacobian-conjecture',
    isClassic: true,
    topicRefId: 2,
    prize: 'Smale 16-muammosi',
    year: '1939 — hozirgacha',
    status: {
      uz: 'Javobi topilmagan',
      ru: 'Нерешённая проблема',
      en: 'Unsolved',
    },
    title: {
      uz: 'Yakovian gipotezasi (Determinant = const ≠ 0)',
      ru: 'Гипотеза Якобиана (определитель Якоби = const ≠ 0)',
      en: 'The Jacobian Conjecture',
    },
    formula: 'F: \\mathbb{C}^n \\to \\mathbb{C}^n, \\quad \\det\\left(\\frac{\\partial F_i}{\\partial x_j}\\right) = c \\neq 0 \\;\\stackrel{?}{\\Longrightarrow}\\; F^{-1} \\text{ polinomial}',
    summary: {
      uz: "Agar n ta o'zgaruvchili polinomial akslantirishning Yakobi matritsasi determinanti barcha nuqtalarda bir xil nol bo'lmagan songa teng bo'lsa, uning teskari akslantirishi ham albatta polinomial bo'ladimi? Hatto n = 2 holati uchun ham to'liq isbot topilmagan.",
      ru: 'Если определитель матрицы Якоби полиномиального отображения равен ненулевой константе всюду, обязательно ли обратное отображение также является полиномом? Не доказано даже для n = 2.',
      en: 'If a polynomial map F: Cⁿ → Cⁿ has a nonzero constant Jacobian determinant everywhere, must F have a polynomial inverse? Still open even for n = 2.',
    },
    whyImportant: {
      uz: "Determinantlar nazariyasi, algebraik geometriya va qaytariluvchi neyron arxitekturalar (Normalizing Flows) bilan bevosita bog'liq.",
      ru: 'Связана с теорией определителей, алгебраической геометрией и обратимыми нейросетями.',
      en: 'Directly connected to determinant theory, algebraic geometry, and invertible neural architectures.',
    },
  },
  {
    id: 'invariant-subspace',
    isClassic: true,
    topicRefId: 8,
    prize: 'Funksional tahlilning bosh muammosi',
    year: 'XX asr — hozirgacha',
    status: {
      uz: 'Javobi topilmagan',
      ru: 'Нерешённая проблема',
      en: 'Unsolved',
    },
    title: {
      uz: 'Invariant qism fazo muammosi (Hilbert fazosida chiziqli operatorlar)',
      ru: 'Проблема инвариантного подпространства в гильбертовом пространстве',
      en: 'Invariant Subspace Problem (Hilbert Spaces)',
    },
    formula: 'T: H \\to H \\;(\\text{chegaralangan chiziqli}), \\quad \\exists\\, M \\subset H \\;(\\{0\\} \\neq M \\neq H): \\; T(M) \\subseteq M \\;?',
    summary: {
      uz: "Chekli o'lchamli fazoda har bir chiziqli operator xos vektor (yoki invariant qism fazo) ga ega. Ammo cheksiz o'lchamli ajraladigan Hilbert fazosida har qanday chegaralangan chiziqli operator kamida bitta nontrivial yopiq invariant qism fazoga egami?",
      ru: 'В конечномерном пространстве каждый линейный оператор имеет инвариантное подпространство. Верно ли это для любого ограниченного линейного оператора в сепарабельном гильбертовом пространстве?',
      en: 'Every linear operator on a finite-dimensional complex space has invariant subspaces. Does every bounded linear operator on a separable infinite-dimensional Hilbert space have a non-trivial closed invariant subspace?',
    },
    whyImportant: {
      uz: "Kvant mexanikasi, cheksiz o'lchamli operatorlar spektri va Yevklid/Hilbert fazolari nazariyasining markaziy masalasi.",
      ru: 'Ключевая задача квантовой механики, спектральной теории операторов и бесконечномерных пространств.',
      en: 'Central to quantum mechanics, spectral theory of linear operators, and Hilbert spaces.',
    },
  },
  {
    id: 'riemann-hypothesis',
    isClassic: true,
    topicRefId: 8,
    prize: '$1,000,000 (Millennium Prize)',
    year: '1859 — hozirgacha',
    status: {
      uz: 'Javobi topilmagan',
      ru: 'Нерешённая проблема',
      en: 'Unsolved',
    },
    title: {
      uz: 'Riman gipotezasi va Gilbert–Poya operator spektri',
      ru: 'Гипотеза Римана и спектральный подход Гильберта–Пойа',
      en: 'Riemann Hypothesis & Hilbert–Pólya Spectral Conjecture',
    },
    formula: '\\zeta(s) = \\sum_{n=1}^{\\infty} \\frac{1}{n^s} = 0 \\;\\Longrightarrow\\; \\operatorname{Re}(s) = \\frac{1}{2}',
    summary: {
      uz: "Riman dzeta-funksiyasining barcha notrivial nollari Re(s) = 1/2 to'g'ri chizig'ida yotadimi? Gilbert–Poya gipotezasiga ko'ra, bu nollar biror o'z-o'ziga qo'shma chiziqli operatorning xos qiymatlariga mos kelishi kutiladi.",
      ru: 'Все ли нетривиальные нули дзета-функции Римана лежат на прямой Re(s) = 1/2? Подход Гильберта–Пойа связывает их с собственными значениями некоторого линейного оператора.',
      en: 'Do all non-trivial zeros of the Riemann zeta function have real part 1/2? The Hilbert–Pólya conjecture proposes they correspond to eigenvalues of a self-adjoint linear operator.',
    },
    whyImportant: {
      uz: "Tub sonlar taqsimoti, zamonaviy kriptografiya xavfsizligi va tasodifiy matritsalar nazariyasi bilan chambarchas bog'liq.",
      ru: 'Определяет распределение простых чисел, основы криптографии и теорию случайных матриц.',
      en: 'Governs prime number distribution, cryptography foundations, and random matrix theory.',
    },
  },
  {
    id: 'p-vs-np',
    isClassic: true,
    topicRefId: 4,
    prize: '$1,000,000 (Millennium Prize)',
    year: '1971 — hozirgacha',
    status: {
      uz: 'Javobi topilmagan',
      ru: 'Нерешённая проблема',
      en: 'Unsolved',
    },
    title: {
      uz: 'P = NP muammosi (Yechish va tekshirish tezligi tengmi?)',
      ru: 'Проблема P vs NP (равенство классов сложности)',
      en: 'P vs NP Problem',
    },
    formula: '\\mathbf{P} \\stackrel{?}{=} \\mathbf{NP}',
    summary: {
      uz: "Agar biror murakkab algebraik yoki kombinator masalaning tayyor javobini polinomial vaqtda tekshirish mumkin bo'lsa, o'sha masalaning o'zini ham polinomial vaqtda (tez) yechish algoritmi mavjudmi?",
      ru: 'Если правильность решения задачи можно быстро проверить за полиномиальное время, можно ли её так же быстро решить?',
      en: 'If a solution to a problem can be verified quickly in polynomial time, can the problem itself also be solved in polynomial time?',
    },
    whyImportant: {
      uz: "Sun'iy intellekt optimizatsiyasi, kriptografiya va murakkab sistemalarni yechish chegaralarini belgilaydi.",
      ru: 'Определяет фундаментальные пределы оптимизации в ИИ, криптографии и вычислительной математики.',
      en: 'Defines fundamental limits of AI optimization, cryptography, and computational algebra.',
    },
  },
];

export const FALLBACK_AI_ALGEBRA_NEWS = [
  {
    id: 'fallback-alphatensor',
    date: 'Ilmiy yangilik',
    tag: 'AI + Matritsa algebrasi',
    title: {
      uz: "Sun'iy intellekt yordamida matritsalarni ko'paytirishning yanada tez algoritmlari topilmoqda",
      ru: 'Искусственный интеллект находит более быстрые алгоритмы умножения матриц',
      en: 'AI Discovers Faster Matrix Multiplication Tensor Decompositions',
    },
    summary: {
      uz: "Reinforcement Learning modellari (AlphaTensor va AlphaEvolve yo'nalishi) matritsa ko'paytirishni 3-o'lchamli tenzor rangi masalasi sifatida yechib, 4×4 va 5×5 matritsalarda klassik Shtrassen usulidan ham kamroq ko'paytirish amallarini topdi.",
      ru: 'Модели обучения с подкреплением решают задачу умножения матриц как разложение тензора, открывая схемы с меньшим числом умножений, чем классический алгоритм Штрассена.',
      en: 'Reinforcement learning agents frame matrix multiplication as tensor rank decomposition, finding algorithms with fewer scalar multiplications than Strassen.',
    },
    formula: 'C = A \\cdot B, \\quad \\operatorname{rank}(\\mathcal{T}_n) < n^3',
    sourceLabel: 'DeepMind / arXiv tadqiqotlari',
    sourceUrl: 'https://arxiv.org/search/?query=matrix+multiplication+reinforcement+learning&searchtype=all',
  },
  {
    id: 'fallback-pinn',
    date: 'Ilmiy yangilik',
    tag: 'AI + Differensial tenglamalar',
    title: {
      uz: 'Physics-Informed Neural Networks (PINN): Neyron tarmoqlar differensial tenglamalarni yechmoqda',
      ru: 'PINN: Нейронные сети решают дифференциальные уравнения напрямую',
      en: 'Physics-Informed Neural Networks (PINNs) for Differential Equations',
    },
    summary: {
      uz: "Oddiy va xususiy hosilali differensial tenglamalarni yo'qotish funksiyasiga (loss function) bevosita kiritish orqali AI tarmoqlari murakkab chegaraviy masalalarni to'rsiz (mesh-free) yechishda keng qo'llanilmoqda.",
      ru: 'Включение дифференциальных уравнений в функцию потерь позволяет нейросетям решать сложные краевые задачи без разбиения сетки.',
      en: 'Embedding differential equations directly into neural network loss functions enables mesh-free solvers for complex ODE and PDE systems.',
    },
    formula: '\\mathcal{L} = \\mathcal{L}_{\\text{data}} + \\lambda \\left\\| \\frac{dy}{dt} - f(t, y) \\right\\|^2',
    sourceLabel: 'arXiv cs.LG / math.NA',
    sourceUrl: 'https://arxiv.org/search/?query=physics-informed+neural+networks+differential+equations&searchtype=all',
  },
  {
    id: 'fallback-lora',
    date: 'Ilmiy yangilik',
    tag: 'Matritsa rangi + AI',
    title: {
      uz: "Past rangli matritsalar (LoRA) katta AI modellarini o'qitish xarajatini 100 barobar kamaytirdi",
      ru: 'Низкоранговая адаптация матриц (LoRA) ускорила обучение больших моделей ИИ',
      en: 'Low-Rank Matrix Adaptation (LoRA) Transforms Large Model Fine-Tuning',
    },
    summary: {
      uz: "Chiziqli algebradagi matritsa rangi (3-mavzu) tushunchasi asosida milliardlab parametrli og'irlik matritsasi W ni ikkita kichik rangli matritsa ko'paytmasi (ΔW = B·A, r ≪ d) ko'rinishida yangilash zamonaviy AI standartiga aylandi.",
      ru: 'Идея ранга матрицы из линейной алгебры легла в основу LoRA: обновление весов заменяется произведением двух узких матриц малого ранга ΔW = B·A.',
      en: 'Built directly on linear algebra matrix rank, LoRA updates huge weight matrices via low-rank decompositions ΔW = B·A (rank r ≪ d).',
    },
    formula: 'W_{\\text{new}} = W_0 + \\Delta W = W_0 + B \\cdot A, \\quad \\operatorname{rank}(BA) \\le r',
    sourceLabel: 'arXiv cs.LG',
    sourceUrl: 'https://arxiv.org/abs/2106.09685',
  },
];
