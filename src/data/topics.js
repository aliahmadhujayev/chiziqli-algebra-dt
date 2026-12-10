export const SECTIONS = [
  {
    id: 'linear-algebra',
    number: 1,
    title: "1-bo'lim: Chiziqli algebra",
    shortTitle: 'Chiziqli algebra',
    description:
      "Matritsalar, determinantlar, chiziqli tenglamalar sistemalari, vektor fazolari va chiziqli operatorlarning vizual hamda nazariy asoslari.",
    accent: 'indigo',
  },
  {
    id: 'differential-equations',
    number: 2,
    title: "2-bo'lim: Differensial tenglamalar",
    shortTitle: 'Differensial tenglamalar',
    description:
      "Birinchi va yuqori tartibli oddiy differensial tenglamalar, ularni yechish usullari hamda differensial tenglamalar sistemalari.",
    accent: 'emerald',
  },
];

export const TOPIC_STATUS = {
  READY: 'ready',
  COMING_SOON: 'coming_soon',
};

export const TOPICS = [
  // 1-bo'lim: Chiziqli algebra (1–9)
  {
    id: 1,
    number: 1,
    sectionId: 'linear-algebra',
    title: 'Matritsalar nazariyasi',
    shortDesc: "Matritsa turlari, qo'shish, songa ko'paytirish, ko'paytirish va transponirlash.",
    status: TOPIC_STATUS.READY,
  },
  {
    id: 2,
    number: 2,
    sectionId: 'linear-algebra',
    title: 'Determinantlar nazariyasi (Laplas teoremasi)',
    shortDesc: "2- va 3-tartibli determinantlar, minor, algebraik to'ldiruvchi va Laplas yoyilmasi.",
    status: TOPIC_STATUS.READY,
  },
  {
    id: 3,
    number: 3,
    sectionId: 'linear-algebra',
    title: 'Matritsa rangi va teskari matritsa',
    shortDesc: "Elementar almashtirishlar, Gauss usuli bilan rang topish va teskari matritsa qurish.",
    status: TOPIC_STATUS.READY,
  },
  {
    id: 4,
    number: 4,
    sectionId: 'linear-algebra',
    title: 'Chiziqli algebraik tenglamalar sistemasi',
    shortDesc: "Kramer qoidasi, matritsa usuli, Gauss usuli va Kroneker-Kapelli teoremasi.",
    status: TOPIC_STATUS.READY,
  },
  {
    id: 5,
    number: 5,
    sectionId: 'linear-algebra',
    title: 'Bir jinsli chiziqli tenglamalar sistemasi',
    shortDesc: "Trivial va notrivial yechimlar, fundamental yechimlar sistemasi (FYS).",
    status: TOPIC_STATUS.READY,
  },
  {
    id: 6,
    number: 6,
    sectionId: 'linear-algebra',
    title: 'Vektorlar nazariyasi elementlari',
    shortDesc: "Vektorlar ustida amallar, skalyar, vektor va aralash ko'paytmalar geometriyasi.",
    status: TOPIC_STATUS.READY,
  },
  {
    id: 7,
    number: 7,
    sectionId: 'linear-algebra',
    title: 'Chiziqli fazo. Yevklid fazosi',
    shortDesc: "Bazis, o'lcham, koordinatalar, ortogonallik va Gram-Shmidt ortogonallashtirish jarayoni.",
    status: TOPIC_STATUS.READY,
  },
  {
    id: 8,
    number: 8,
    sectionId: 'linear-algebra',
    title: 'Chiziqli operatorlar va ularning xossalari',
    shortDesc: "Operator matritsasi, xos qiymatlar, xos vektorlar va diagonalizatsiya.",
    status: TOPIC_STATUS.READY,
  },
  {
    id: 16,
    number: 9,
    sectionId: 'linear-algebra',
    title: "Fazoda tekisliklar va to'g'ri chiziqlar",
    shortDesc:
      "2D/3D koordinatalar, tekislik tenglamasi, normal vektor, masofa va burchak hisoblash.",
    status: TOPIC_STATUS.READY,
  },

  // 2-bo'lim: Differensial tenglamalar (10–17)
  {
    id: 9,
    number: 10,
    sectionId: 'differential-equations',
    title: 'Differensial tenglamalar nazariyasiga kirish',
    shortDesc: "Asosiy tushunchalar, tartib, umumiy va xususiy yechimlar, Koshi masalasi va izoklinlar.",
    status: TOPIC_STATUS.READY,
  },
  {
    id: 10,
    number: 11,
    sectionId: 'differential-equations',
    title: "O'zgaruvchilari ajralgan va bir jinsli 1-tartibli tenglamalar",
    shortDesc: "O'zgaruvchilarni ajratish usuli, bir jinsli funksiyalar va y = u·x almashtirish.",
    status: TOPIC_STATUS.READY,
  },
  {
    id: 11,
    number: 12,
    sectionId: 'differential-equations',
    title: 'Birinchi tartibli chiziqli va Bernulli tenglamalari',
    shortDesc: "Bernulli usuli (y = u·v), variatsiya usuli va chiziqli tenglamalarga keltirish.",
    status: TOPIC_STATUS.READY,
  },
  {
    id: 12,
    number: 13,
    sectionId: 'differential-equations',
    title: 'Ikkinchi tartibli differensial tenglamalar',
    shortDesc: "Tartibni pasaytirish, o'zgarmas koeffitsiyentli bir jinsli va bir jinsli bo'lmagan tenglamalar.",
    status: TOPIC_STATUS.READY,
  },
  {
    id: 13,
    number: 14,
    sectionId: 'differential-equations',
    title: "To'la differensialli tenglamalar",
    shortDesc: "To'la differensial sharti (∂P/∂y = ∂Q/∂x) va integrallovchi ko'paytuvchi usuli.",
    status: TOPIC_STATUS.READY,
  },
  {
    id: 14,
    number: 15,
    sectionId: 'differential-equations',
    title: 'Hosilaga nisbatan yechilmagan tenglamalar',
    shortDesc: "Parametr kiritish usuli, Lagranj va Klero tenglamalari, maxsus yechimlar.",
    status: TOPIC_STATUS.READY,
  },
  {
    id: 15,
    number: 16,
    sectionId: 'differential-equations',
    title: 'Oddiy differensial tenglamalar sistemasi',
    shortDesc: "Normal sistema, eliminatsiya usuli, xos qiymatlar orqali yechish va faza portreti.",
    status: TOPIC_STATUS.READY,
  },
  {
    id: 17,
    number: 17,
    sectionId: 'differential-equations',
    title: "Yuqori tartibli o'zgarmas koeffitsiyentli chiziqli DT",
    shortDesc:
      "n-tartibli xarakteristik tenglama, karrali va kompleks ildizlar, fundamental yechimlar sistemasi va Vronskiy determinanti.",
    status: TOPIC_STATUS.READY,
  },
];

export const getTopicById = (id) => TOPICS.find((topic) => topic.id === id);

export const getTopicNumber = (topicOrId) => {
  if (topicOrId && typeof topicOrId === 'object') {
    return topicOrId.number ?? topicOrId.id;
  }
  const found = TOPICS.find((topic) => topic.id === Number(topicOrId));
  return found ? found.number : Number(topicOrId) || 1;
};
